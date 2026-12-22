/** A small cut-paper toolkit: smooth shapes, gouache grain, soft shadows, rim light and bloom. */
export const W = 540, H = 960;
export const C = {
  coral: '#F4796B', apricot: '#FFB27A', pistachio: '#A9C99A', butter: '#FFD680',
  teal: '#123F4A', cream: '#FFF6E6', ink: '#1A1D24', brick: '#8C3B34',
  night: '#0B2730', dusk: '#1E5560', sea: '#3E7C80', steel: '#A9B7B6',
};
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
/** 0 before a, 1 after b, eased between. */
export const ramp = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
export const inOut = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
/** Lands with a small overshoot, like a hand-moved puppet. */
export const settle = (t, a, b) => { const k = clamp((t - a) / (b - a)); if (k === 0 || k === 1) return k; const s = 1.4, u = k - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
/** The part after the point, always 0 to 1. `%` goes negative when the loop looks back before zero. */
export const cycle = (x) => x - Math.floor(x);
export const wave = (t, period, phase = 0) => Math.sin((t / period + phase) * TAU);

const rgb = (h) => { const n = parseInt(h.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
export const fade = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };
export const lighter = (h, k = 0.2) => mix(h, C.cream, k);
export const darker = (h, k = 0.2) => mix(h, C.night, k);

export const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Smooth curve through points. A third value of 1 makes that point a sharp corner. */
export function shape(pts, closed = true, p = new Path2D()) {
  const n = pts.length, at = (i) => pts[(i + n) % n];
  const dir = (i) => {
    if (at(i)[2]) return null;
    if (!closed && (i === 0 || i === n - 1)) return null;
    const a = at(i - 1), b = at(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i), b = at(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.36, da = dir(i), db = dir(closed ? (i + 1) % n : i + 1);
    const c1 = da ? [a[0] + da[0] * l, a[1] + da[1] * l] : [lerp(a[0], b[0], 0.3), lerp(a[1], b[1], 0.3)];
    const c2 = db ? [b[0] - db[0] * l, b[1] - db[1] * l] : [lerp(b[0], a[0], 0.3), lerp(b[1], a[1], 0.3)];
    p.bezierCurveTo(...c1, ...c2, b[0], b[1]);
  }
  if (closed) p.closePath();
  return p;
}
/** A soft tapering limb: points are [x, y, radius]. */
export function limb(pts, p = new Path2D()) {
  const s = [], n = pts.length;
  const tan = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  for (let i = 0; i < n - 1; i++) {
    const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ta = tan(i), tb = tan(i + 1);
    for (let j = i ? 1 : 0; j <= 12; j++) {
      const u = j / 12, u2 = u * u, u3 = u2 * u, h1 = 2 * u3 - 3 * u2 + 1, h2 = u3 - 2 * u2 + u, h3 = -2 * u3 + 3 * u2, h4 = u3 - u2;
      s.push([h1 * a[0] + h2 * ta[0] * l + h3 * b[0] + h4 * tb[0] * l, h1 * a[1] + h2 * ta[1] * l + h3 * b[1] + h4 * tb[1] * l, lerp(a[2], b[2], u2 * (3 - 2 * u))]);
    }
  }
  const L = [], R = [];
  s.forEach((q, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; L.push([q[0] + nx * q[2], q[1] + ny * q[2], nx, ny]); R.push([q[0] - nx * q[2], q[1] - ny * q[2]]); });
  const e = s.at(-1), a0 = s[0], ae = Math.atan2(L.at(-1)[3], L.at(-1)[2]), as = Math.atan2(L[0][3], L[0][2]);
  L.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])));
  p.arc(e[0], e[1], e[2], ae, ae - Math.PI, true);
  R.reverse().forEach((q) => p.lineTo(q[0], q[1]));
  p.arc(a0[0], a0[1], a0[2], as + Math.PI, as, true);
  p.closePath();
  return p;
}
export const rect = (x, y, w, h, r = 3) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const oval = (x, y, rx, ry = rx, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; };
/** Straight-cut shape. */
export const cut = (...pts) => { const p = new Path2D(); pts.forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q))); p.closePath(); return p; };
export const at = (c, x, y, s, rot, fn, flip = 1) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s * flip, s); fn(c); c.restore(); };

function noiseTile(n, seed) {
  const r = rng(seed), a = new Float32Array(n * n);
  for (const [cell, amp] of [[128, 0.34], [32, 0.24], [8, 0.2]]) {
    const m = n / cell, g = Float32Array.from({ length: m * m }, r);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const fx = x / cell, fy = y / cell, x0 = fx | 0, y0 = fy | 0, u = fx - x0, v = fy - y0, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v), q = (i, j) => g[((j + y0) % m) * m + ((i + x0) % m)];
      a[y * n + x] += (lerp(lerp(q(0, 0), q(1, 0), su), lerp(q(0, 1), q(1, 1), su), sv) - 0.5) * amp;
    }
  }
  const cv = new OffscreenCanvas(n, n), c = cv.getContext('2d'), im = c.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const v = clamp(0.5 + a[i] * 0.95 + (r() - 0.5) * 0.3) * 255; im.data.set([v, v, v, 255], i * 4); }
  c.putImageData(im, 0, 0);
  // Dry-brush streaks and paper fibres.
  c.globalAlpha = 0.07;
  for (let i = 0; i < 500; i++) { const x = r() * n, y = r() * n, l = 20 + r() * 90, b = (r() - 0.5) * 0.7; c.strokeStyle = r() > 0.5 ? '#fff' : '#000'; c.lineWidth = 0.6 + r() * 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); c.stroke(); }
  return cv;
}
const TILE = noiseTile(512, 7);
const GRAIN = (() => { const n = 256, r = rng(3), cv = new OffscreenCanvas(n, n), c = cv.getContext('2d'), im = c.createImageData(n, n); for (let i = 0; i < n * n; i++) { const v = 128 + (r() + r() - 1) * 90; im.data.set([v, v, v, 255], i * 4); } c.putImageData(im, 0, 0); return cv; })();

export class Kit {
  constructor(S = 1, w = W, h = H) { this.S = S; this.w = w; this.h = h; this.pool = []; this.depth = 0; }
  /** Current drawing scale in device pixels, so blurs grow with the thing they belong to. */
  px(c) { const m = c.getTransform(); return Math.hypot(m.a, m.b); }
  canvas(w = this.w, h = this.h) { const cv = new OffscreenCanvas(Math.ceil(w * this.S), Math.ceil(h * this.S)), c = cv.getContext('2d'); c.scale(this.S, this.S); return c; }
  /** Paint something once and reuse it. Covers x0..x0+w, y0..y0+h. */
  layer(fn, x0 = 0, y0 = 0, w = this.w, h = this.h, blur = 0) {
    let c = this.canvas(w, h); c.translate(-x0, -y0); fn(c);
    if (blur) { const d = this.canvas(w, h); d.filter = `blur(${blur * this.S}px)`; d.drawImage(c.canvas, 0, 0, w, h); d.filter = 'none'; c = d; }
    return { cv: c.canvas, x0, y0, w, h };
  }
  put(c, l, dx = 0, dy = 0, a = 1) { if (a <= 0.002) return; const o = c.globalAlpha; c.globalAlpha = o * a; c.drawImage(l.cv, l.x0 + dx, l.y0 + dy, l.w, l.h); c.globalAlpha = o; }
  lin(c, x0, y0, x1, y1, ...stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => (Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (stops.length - 1), s))); return g; }
  /**
   * One piece of cut paper.
   * o.to: second colour, o.dir: [x0,y0,x1,y1] gradient line, o.shadow: depth in px, o.edge: light cut edge, o.grain
   */
  paper(c, p, color, o = {}) {
    const S = this.px(c), { shadow = 8, edge = 0.22, grain = 0.6 } = o;
    c.save();
    if (shadow) { c.shadowColor = `rgba(5,18,26,${o.shade ?? 0.42})`; c.shadowBlur = shadow * 1.7 * S; c.shadowOffsetY = shadow * 0.55 * S; c.shadowOffsetX = (o.sx ?? 0.15) * shadow * S; }
    c.fillStyle = o.to ? this.lin(c, ...o.dir, color, o.to) : color;
    c.fill(p);
    c.shadowColor = 'transparent';
    if (grain) this.grain(c, p, grain);
    if (edge) { c.clip(p); c.globalAlpha *= edge; c.strokeStyle = C.cream; c.lineWidth = o.edgeWidth ?? 2; c.stroke(p); }
    c.restore();
  }
  grain(c, p, a = 0.6) { c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha *= a; c.fillStyle = c.createPattern(TILE, 'repeat'); c.fill(p); c.restore(); }
  temp() { let c = this.pool[this.depth]; if (!c) c = this.pool[this.depth] = this.canvas(); this.depth++; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.clearRect(0, 0, c.canvas.width, c.canvas.height); return c; }
  /**
   * Draw a figure as one silhouette, then light its edge.
   * o.rim: list of [dx, dy, colour, strength, softness]; the light comes from the direction (dx, dy).
   * o.tint: [colour, amount] washes the whole figure, o.wash: fn(ctx) painted only on the figure.
   */
  figure(c, fn, o = {}) {
    const S = this.S, d0 = this.depth, g = this.temp(), m = c.getTransform();
    g.setTransform(m); fn(g);
    if (o.tint) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = o.tint[1]; g.fillStyle = o.tint[0]; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }
    if (o.wash) { g.save(); g.globalCompositeOperation = 'source-atop'; o.wash(g); g.restore(); }
    for (const [dx, dy, col, a = 0.8, soft = 1.2] of o.rim ?? []) {
      const e = this.temp();
      e.drawImage(g.canvas, 0, 0); e.globalCompositeOperation = 'destination-out'; e.filter = `blur(${soft * S}px)`; e.drawImage(g.canvas, -dx * S, -dy * S); e.filter = 'none';
      e.globalCompositeOperation = 'source-in'; e.fillStyle = col; e.fillRect(0, 0, e.canvas.width, e.canvas.height);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.drawImage(e.canvas, 0, 0); g.restore();
      this.depth--;
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= o.alpha ?? 1;
    if (o.blur) c.filter = `blur(${o.blur * S}px)`;
    if (o.shadow) { c.shadowColor = `rgba(5,18,26,${o.shade ?? 0.5})`; c.shadowBlur = o.shadow * 1.6 * S; c.shadowOffsetX = (o.sx ?? 0) * S; c.shadowOffsetY = (o.sy ?? o.shadow * 0.5) * S; }
    c.drawImage(g.canvas, 0, 0); c.restore();
    this.depth = d0;
  }
  glow(c, x, y, r, col, a = 0.6, mode = 'screen') { if (a <= 0.003) return; c.save(); c.globalCompositeOperation = mode; c.globalAlpha *= a; const [cr, , cb] = rgb(col), far = cr - cb > 55 ? mix(col, '#F0702A', 0.55) : col, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, fade(col, 1)); g.addColorStop(0.22, fade(mix(col, far, 0.5), 0.55)); g.addColorStop(0.55, fade(far, 0.18)); g.addColorStop(1, fade(far, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  /** A slanted beam of light. */
  beam(c, p, col, a = 0.3, blur = 10) { c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha *= a; c.filter = `blur(${blur * this.px(c)}px)`; c.fillStyle = col; c.fill(p); c.restore(); }
  soft(c, p, col, a = 0.4, blur = 8, mode = 'multiply') { c.save(); c.globalCompositeOperation = mode; c.globalAlpha *= a; c.filter = `blur(${blur * this.px(c)}px)`; c.fillStyle = col; c.fill(p); c.restore(); }
  fill(c, col, a = 1, mode = 'source-over') { if (a <= 0.002) return; c.save(); c.globalCompositeOperation = mode; c.globalAlpha *= a; c.fillStyle = col; c.fillRect(-60, -60, this.w + 120, this.h + 120); c.restore(); }
  /** Sky whose colours run between two heights, so the horizon colour sits on the horizon. */
  skyAt(c, y0, y1, ...stops) { c.save(); c.fillStyle = this.lin(c, 0, y0, 0, y1, ...stops); c.fillRect(-60, -60, this.w + 120, this.h + 120); c.restore(); const p = new Path2D(); p.rect(-60, -60, this.w + 120, this.h + 120); this.grain(c, p, 0.45); }
  sky(c, ...stops) { c.save(); c.fillStyle = this.lin(c, 0, 0, 0, this.h, ...stops); c.fillRect(-60, -60, this.w + 120, this.h + 120); c.restore(); const p = new Path2D(); p.rect(-60, -60, this.w + 120, this.h + 120); this.grain(c, p, 0.45); }
  line(c, pts, col, w = 2, a = 1) { c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(shape(pts, false)); c.restore(); }
  steam(c, x, y, h, t, a = 0.4, w = 10) {
    c.save(); c.globalCompositeOperation = 'screen'; c.filter = `blur(${w * 0.42 * this.px(c)}px)`; c.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const ph = (t / 4.5 + i / 3) % 1, up = ((ph + 1) % 1), y0 = y - up * h * 0.55, len = h * 0.5, life = Math.sin(up * Math.PI);
      const pts = []; for (let j = 0; j <= 5; j++) pts.push([x + (i - 1) * w * 0.9 + Math.sin(j * 1.15 + i * 2 + up * 5) * w * (0.35 + j * 0.16), y0 - (len * j) / 5]);
      c.globalAlpha = a * life; c.strokeStyle = C.cream; c.lineWidth = w * (0.6 + up * 0.7); c.stroke(shape(pts, false));
    }
    c.restore();
  }
  /** Row of paper buildings with some lit windows. */
  skyline(c, o) {
    const r = rng(o.seed ?? 1); let x = o.x0 ?? -80;
    while (x < (o.x1 ?? this.w + 80)) {
      const w = lerp(o.w?.[0] ?? 50, o.w?.[1] ?? 110, r()), h = lerp(o.h?.[0] ?? 80, o.h?.[1] ?? 220, r()), y = o.y - h, col = mix(o.color, r() > 0.5 ? C.sea : C.brick, r() * (o.vary ?? 0.12));
      const p = new Path2D(); p.rect(x, y, w, h + (o.down ?? 300)); const kind = r();
      if (kind > 0.62) { p.rect(x + w * 0.2, y - 13, w * 0.24, 14); p.rect(x + w * 0.25, y - 18, 3, 8); }
      else if (kind > 0.4) { p.moveTo(x - 4, y); p.lineTo(x + w / 2, y - 18 - r() * 12); p.lineTo(x + w + 4, y); p.closePath(); }
      else if (kind > 0.22) { p.rect(x + w * 0.6, y - 34, 2.4, 36); p.rect(x + w * 0.6 - 9, y - 30, 20, 2); p.rect(x + w * 0.6 - 6, y - 24, 14, 2); }
      this.paper(c, p, col, { shadow: o.shadow ?? 7, edge: o.edge ?? 0.1, to: darker(col, 0.35), dir: [0, y, 0, y + 260] });
      const cw = o.win?.[0] ?? 11, ch = o.win?.[1] ?? 15, nx = Math.floor((w - 12) / (cw + 9));
      for (let j = 0; j * (ch + 13) < h + (o.winDown ?? 40); j++) for (let i = 0; i < nx; i++) {
        const lit = r() < (o.lit ?? 0.3), wx = x + (w - nx * (cw + 9) + 9) / 2 + i * (cw + 9), wy = y + 14 + j * (ch + 13), warm = mix(C.butter, C.apricot, r());
        c.fillStyle = lit ? warm : darker(col, 0.35); c.globalAlpha = lit ? 0.7 + r() * 0.3 : 0.5; c.fillRect(wx, wy, cw, ch); c.globalAlpha = 1;
        if (lit) { c.fillStyle = fade(col, 0.45); c.fillRect(wx + cw / 2 - 0.7, wy, 1.4, ch); }
      }
      x += w + (o.gap ?? -4) + r() * (o.gapVary ?? 6);
    }
  }
  /** Bloom, corner shade and a still layer of paper grain over everything. */
  finish(c, o = {}) {
    const S = this.S, w = c.canvas.width, h = c.canvas.height;
    if (!this.b) this.b = new OffscreenCanvas(w >> 2, h >> 2).getContext('2d');
    const b = this.b; b.globalCompositeOperation = 'copy'; b.filter = `blur(${5 * S}px) contrast(1.5) brightness(.85)`; b.drawImage(c.canvas, 0, 0, w >> 2, h >> 2); b.filter = 'none';
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'copy'; c.filter = `saturate(${o.saturate ?? 1.22}) contrast(${o.contrast ?? 1.07})`; c.drawImage(c.canvas, 0, 0); c.filter = 'none';
    c.globalCompositeOperation = 'screen'; c.globalAlpha = o.bloom ?? 0.26; c.drawImage(b.canvas, 0, 0, w, h);
    c.globalCompositeOperation = 'multiply'; c.globalAlpha = o.vignette ?? 0.55; const g = c.createRadialGradient(w / 2, h * 0.47, h * 0.28, w / 2, h / 2, h * 0.68); g.addColorStop(0, '#fff'); g.addColorStop(1, '#2b4a55'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'soft-light'; c.globalAlpha = o.grain ?? 0.3; c.scale(S, S); c.fillStyle = c.createPattern(GRAIN, 'repeat'); c.fillRect(0, 0, w, h);
    c.restore();
  }
}
