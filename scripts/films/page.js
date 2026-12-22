import { Output, Mp4OutputFormat, BufferTarget, CanvasSource } from '/node_modules/mediabunny/dist/bundles/mediabunny.min.mjs';
import { Kit, W, H, ramp } from './lib.js';
const FPS = 24, CROSS = 0.8;
const GROUPS = ['face', 'mess', 'shirt', 'rain', 'doors', 'station', 'portrait'];
const mods = await Promise.all(GROUPS.map((g) => import(`./scenes/${g}.js`).catch((e) => (console.error(g, e.message), {}))));
const films = Object.assign({}, ...mods.map((m) => m.films ?? {})), portrait = mods.at(-1).portrait;

function studio(id, S = 1) {
  const film = films[id]; if (!film) throw new Error('No scene for ' + id);
  const k = new Kit(S), dur = film.dur ?? 9, draw = film.make(k), main = k.canvas(), next = k.canvas();
  const paint = (c, t) => { c.setTransform(S, 0, 0, S, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); draw(c, t); k.finish(c, film.finish); };
  /** The last moments melt into the first ones, so the loop has no seam. */
  const frame = (t) => {
    paint(main, t);
    const a = ramp(t, dur - CROSS, dur - 1 / FPS);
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
  const source = new CanvasSource(cv, { codec: 'avc', bitrate: film.bitrate ?? 360_000, bitrateMode: 'variable', latencyMode: 'quality', keyFrameInterval: 10 });
  output.addVideoTrack(source, { frameRate: FPS });
  await output.start();
  for (let i = 0; i < n; i++) { if (i % step === 0) c.drawImage(frame(i / FPS), 0, 0); await source.add(i / FPS, 1 / FPS); }
  await output.finalize();
  const poster = studio(id).frame(film.poster ?? dur / 2);
  return { dur, mp4: await b64(new Blob([target.buffer])), jpg: await jpg(poster, 0.82) };
};
window.portrait = async () => jpg(portrait(), 0.84);
window.check = async (url) => {
  const v = document.createElement('video'); v.muted = true; v.src = url; document.body.append(v);
  const wait = (e) => new Promise((ok, no) => { v.addEventListener(e, ok, { once: true }); v.addEventListener('error', () => no(new Error('cannot play')), { once: true }); });
  await wait('loadeddata');
  const grab = async (t) => { v.currentTime = t; await wait('seeked'); const c = new OffscreenCanvas(54, 96).getContext('2d'); c.drawImage(v, 0, 0, 54, 96); return c.getImageData(0, 0, 54, 96).data; };
  const a = await grab(0.001), b = await grab(v.duration - 0.02), m = await grab(v.duration / 2), diff = (x, y) => { let s = 0; for (let i = 0; i < x.length; i++) s += Math.abs(x[i] - y[i]); return +(s / x.length).toFixed(2); };
  v.currentTime = 0; v.playbackRate = 4; await v.play(); await new Promise((r) => setTimeout(r, 500)); const played = v.currentTime > 0.3; v.remove();
  return { size: `${v.videoWidth}x${v.videoHeight}`, dur: +v.duration.toFixed(2), played, seam: diff(a, b), midChange: diff(a, m) };
};
window.ready = true;
