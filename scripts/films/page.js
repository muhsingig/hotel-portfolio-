import { Output, Mp4OutputFormat, BufferTarget, EncodedVideoPacketSource, EncodedPacket } from '/node_modules/mediabunny/dist/bundles/mediabunny.min.mjs';
import { Kit, W, H, ramp } from './lib.js';
import { headshot, headshots, headshotSheet } from './scenes/headshots.js';
const FPS = 24, CROSS = 0.75, REST = 0.42;
const GROUPS = ['face', 'mess', 'shirt', 'rain', 'doors', 'station', 'portrait'];
const mods = await Promise.all(GROUPS.map((g) => import(`./scenes/${g}.js`).catch((e) => (console.error(g, e.message), {}))));
const films = Object.assign({}, ...mods.map((m) => m.films ?? {})), portrait = mods.at(-1).portrait;

function studio(id, S = 1) {
  const film = films[id]; if (!film) throw new Error('No scene for ' + id);
  const k = new Kit(S), dur = film.dur ?? 9, draw = film.make(k), main = k.canvas(), next = k.canvas();
  const paint = (c, t) => { c.setTransform(S, 0, 0, S, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); draw(c, t); k.finish(c, film.finish); };
  /**
   * The last moments melt into the first ones, so the loop has no seam. The melt ends a little early: the encoder needs
   * that rest to sharpen the opening picture again before the film starts over.
   */
  const frame = (t) => {
    paint(main, t);
    const a = ramp(t, dur - REST - CROSS, dur - REST);
    if (a > 0) { paint(next, t - dur); main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = a; main.drawImage(next.canvas, 0, 0); main.restore(); }
    return main.canvas;
  };
  return { film, dur, frame };
}
const b64 = async (blob) => { const a = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); };
const jpg = (cv, quality) => cv.convertToBlob({ type: 'image/jpeg', quality }).then(b64);

window.sheet = (id, times) => {
  const { dur, frame } = studio(id), ts = times ?? [dur / 6, dur / 2, (dur * 5) / 6], w = 432, h = 768, s = new OffscreenCanvas(w * ts.length, h), c = s.getContext('2d');
  ts.forEach((t, i) => c.drawImage(frame(t), i * w, 0, w - 4, h));
  return jpg(s, 0.9);
};
window.encode = async (id) => {
  const { film, dur, frame } = studio(id), step = film.ones ? 1 : 2, n = Math.round(dur * FPS);
  const cv = new OffscreenCanvas(W, H), c = cv.getContext('2d');
  const target = new BufferTarget(), output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target });
  const source = new EncodedVideoPacketSource('avc');
  output.addVideoTrack(source, { frameRate: FPS });
  await output.start();
  // An encoder starts poor and saves up bits. It gets a second of its opening picture first, which is thrown away, so that
  // its real first frame is sharp. The last moments are a second short run for the same reason: they show the opening
  // picture again, and must be as crisp as frame one or the loop would blink.
  const us = (i) => Math.round((i * 1e6) / FPS), tail = 2 * Math.round(((dur - REST) * FPS) / 2) - 2;
  const run = async (from, to, bitrate) => {
    const packets = []; let failed, meta;
    const encoder = new VideoEncoder({ output: (chunk, own) => packets.push([chunk, own]), error: (e) => (failed = e) });
    encoder.configure({ codec: 'avc1.64001f', width: W, height: H, framerate: FPS, bitrate, bitrateMode: 'variable', latencyMode: 'quality', avc: { format: 'avc' } });
    c.drawImage(frame(from / FPS), 0, 0);
    for (let i = from - FPS; i < to; i++) {
      if (i > from && i % step === 0) c.drawImage(frame(i / FPS), 0, 0);
      const picture = new VideoFrame(cv, { timestamp: us(i + FPS), duration: us(1) });
      encoder.encode(picture, { keyFrame: i === from - FPS || i === from }); picture.close();
      while (encoder.encodeQueueSize > 4 && !failed) await new Promise((r) => setTimeout(r, 2));
      if (failed) throw failed;
    }
    await encoder.flush(); encoder.close();
    let size = 0;
    for (const [chunk, own] of packets) {
      if (own?.decoderConfig) meta = own;
      if (chunk.timestamp < us(from + FPS)) continue;
      size += chunk.byteLength;
      await source.add(EncodedPacket.fromEncodedChunk(chunk).clone({ timestamp: (chunk.timestamp - us(FPS)) / 1e6, duration: 1 / FPS }), meta);
    }
    return Math.round(size / 1024);
  };
  const bitrate = film.bitrate ?? 330_000, parts = [await run(0, tail, bitrate), await run(tail, n, bitrate)];
  await output.finalize();
  const poster = studio(id).frame(film.poster ?? dur / 2);
  return { dur, parts, mp4: await b64(new Blob([target.buffer])), jpg: await jpg(poster, 0.82) };
};
window.portrait = async () => jpg(portrait(), 0.76);
window.heads = headshots; window.headshot = (id) => jpg(headshot(id), 0.8); window.headSheet = () => jpg(headshotSheet(), 0.9);
window.check = async (url) => {
  const v = document.createElement('video'); v.muted = true; v.src = URL.createObjectURL(await (await fetch(url)).blob()); // a blob can be seeked, our tiny server cannot
  document.body.append(v);
  const wait = (e) => new Promise((ok, no) => { v.addEventListener(e, ok, { once: true }); v.addEventListener('error', () => no(new Error('cannot play')), { once: true }); });
  await wait('loadeddata');
  // 'seeked' can come before the new picture is ready to draw, so wait for the picture itself.
  const seek = async (t) => { const shown = new Promise((r) => v.requestVideoFrameCallback((_, m) => r(m.mediaTime))); v.currentTime = t; await wait('seeked'); return Promise.race([shown, new Promise((r) => setTimeout(r, 1500, -1))]); };
  const grab = async (t) => { await seek(t); const c = new OffscreenCanvas(54, 96).getContext('2d'); c.drawImage(v, 0, 0, 54, 96); return c.getImageData(0, 0, 54, 96).data; };
  const a = await grab(0.02), b = await grab(v.duration - 0.02), m = await grab(v.duration / 2), a2 = await grab(0.105), b2 = await grab(v.duration - 0.105), diff = (x, y) => { let s = 0; for (let i = 0; i < x.length; i++) s += Math.abs(x[i] - y[i]); return +(s / x.length).toFixed(2); };
  // A strip from the finished file: first frame, four on the way, last frame.
  const strip = new OffscreenCanvas(6 * 304, 540), sc = strip.getContext('2d');
  for (let i = 0; i < 6; i++) { await seek(i === 5 ? v.duration - 0.01 : 0.02 + (v.duration * i) / 5); sc.drawImage(v, i * 304, 0, 302, 540); }
  v.currentTime = 0; v.playbackRate = 4; await v.play(); await new Promise((r) => setTimeout(r, 500)); const played = v.currentTime > 0.3; v.remove();
  return { strip: await jpg(strip, 0.88), size: `${v.videoWidth}x${v.videoHeight}`, dur: +v.duration.toFixed(2), played, seam: diff(a, b), step: Math.max(diff(a, a2), diff(b, b2)), midChange: diff(a, m) };
};
window.ready = true;
