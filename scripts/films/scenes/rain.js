import { W, H, C, TAU, shape, limb, rect, oval, cut, at, fade, mix, darker, lighter, ramp, inOut, settle, wave, cycle, lerp, rng } from '../lib.js';
import { SKIN, bust, frontBust, hair, forearm, wrap, pinch } from '../people.js';
import { cam } from './face.js';

export const films = {};
const GOLD = '#FFC766';

/** Slanted strokes of rain that repeat every loop second. */
export function rain(k, c, t, o = {}) {
  const r = rng(o.seed ?? 3), n = o.n ?? 90, sl = o.slant ?? -0.14, speed = o.speed ?? 2;
  c.save(); if (o.clip) c.clip(o.clip); c.lineCap = 'round'; c.strokeStyle = o.color ?? '#DDEBDD';
  for (let i = 0; i < n; i++) { const x = r() * 700 - 60, l = (o.len ?? 34) * (0.6 + r() * 0.8), y = (cycle(r() + t * speed * (0.85 + r() * 0.3))) * (H + 120) - 80; c.globalAlpha = (o.a ?? 0.4) * (0.4 + r() * 0.6); c.lineWidth = (o.w ?? 1.6) * (0.7 + r() * 0.6); c.beginPath(); c.moveTo(x, y); c.lineTo(x + sl * l, y + l); c.stroke(); }
  c.restore();
}
function frond(k, c, x, y, len, a, droop, col, sh = 5) {
  const P = (u) => [x + Math.cos(a) * len * u, y + Math.sin(a) * len * u + droop * u * u], up = [], dn = [];
  for (let i = 0; i <= 11; i++) { const u = i / 11, [px, py] = P(u), w = Math.sin(Math.min(1, u * 1.15 + 0.08) * Math.PI) * len * 0.15 + 1; up.push([px, py - w * 0.4]); if (i < 11) { const [qx, qy] = P(u + 0.05); dn.push([qx + Math.cos(a) * w * 0.25, qy + w * 1.25, 1], [px, py + w * 0.3, 1]); } }
  k.paper(c, shape([...up.slice(0, -1), [...P(1.03), 1], ...dn.reverse()]), col, { shadow: sh, edge: 0.22, to: darker(col, 0.35), dir: [x, y - 40, x, y + len * 0.6] });
  k.line(c, [P(0), P(0.35), P(0.7), P(1)], lighter(col, 0.25), 1.6, 0.4);
}
/** A coconut palm. gust bends everything. */
export function palm(k, c, x, y, h, lean, gust, col, o = {}) {
  const tx = x + lean + gust * 26, ty = y - h, trunk = limb([[x, y, h * 0.032], [x + lean * 0.3 + gust * 6, y - h * 0.5, h * 0.024], [tx, ty, h * 0.018]]);
  k.paper(c, trunk, o.trunk ?? darker(col, 0.4), { shadow: 6, edge: 0.2 });
  const L = h * 0.47; for (const [a, d] of [[-2.95, 0.6], [-0.2, 0.6], [-2.55, 0.5], [-0.6, 0.5], [2.95, 0.8], [0.18, 0.8], [-2.05, 0.45], [-1.1, 0.45]]) frond(k, c, tx, ty, L * (0.8 + Math.abs((a * 7) % 1) * 0.18), a + gust * (0.12 + 0.05 * Math.sin(a * 3)), L * d, mix(col, C.pistachio, Math.abs((a * 3) % 1) * 0.35), o.sh);
  for (const d of [-7, 2, 9]) k.paper(c, oval(tx + d, ty + 9, h * 0.017), '#6B4A35', { shadow: 2 });
}

films['come-when-its-raining/01'] = {
  poster: 5.6, bitrate: 340000,
  make(k) {
    const sky = k.layer((c) => {
      k.skyAt(c, 60, 640, '#24565E', '#4F8482', '#A7BE9F', '#F0CB92'); const r = rng(2);
      for (let i = 0; i < 9; i++) { const x = r() * 560 - 120, y = 90 + i * 34, w = 220 + r() * 260; k.paper(c, shape([[x, y], [x + w * 0.2, y - 30], [x + w * 0.5, y - 40], [x + w * 0.8, y - 22], [x + w, y + 6], [x + w * 0.6, y + 18], [x + w * 0.2, y + 16]]), mix('#1F4F58', '#6B9A90', i / 9), { shadow: 9, edge: 0.12 }); }
      k.paper(c, rect(-20, 560, 600, 200, 0), '#5C908C', { shadow: 0, edge: 0.3 }); for (let i = 0; i < 9; i++) k.line(c, [[40 + i * 60, 574 + i * 5], [110 + i * 50, 574 + i * 5]], '#F0CB92', 2, 0.4);
    });
    const hill = k.layer((c) => { k.paper(c, shape([[-60, 600], [60, 556], [200, 582], [330, 620], [620, 640], [620, 1000, 1], [-60, 1000, 1]]), '#2F6E68', { shadow: 10, edge: 0.2 }); const r = rng(9); for (let i = 0; i < 26; i++) { const x = r() * 330 - 40, y = 590 + r() * 60; k.paper(c, shape([[x - 30, y + 10], [x - 20, y - 18], [x, y - 28], [x + 22, y - 16], [x + 30, y + 10]]), mix('#2A635E', '#5C927A', r()), { shadow: 5, edge: 0.15 }); } });
    const roof = k.layer((c) => {
      // The tin roof next door.
      k.paper(c, rect(96, 770, 400, 190, 0), '#5B3A36', { shadow: 8, edge: 0.1 }); k.paper(c, rect(318, 806, 76, 80, 3), '#2A1B22', { shadow: 0 }); c.fillStyle = k.lin(c, 0, 812, 0, 880, '#FFD88C', '#F0985A'); c.fillRect(325, 813, 62, 66); k.paper(c, rect(353, 812, 5, 70, 0), '#2A1B22', { shadow: 0 }); k.glow(c, 356, 846, 120, GOLD, 0.6);
      const n = 19; for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n, X0 = lerp(150, 470, u), X1 = lerp(150, 470, v), Y0 = lerp(56, 534, u), Y1 = lerp(56, 534, v); k.paper(c, cut([X0, 640], [X1 + 1, 640], [Y1 + 1, 784], [Y0, 784]), i % 2 ? '#8FA9A2' : '#5F8481', { shadow: 0, edge: 0.12, to: i % 2 ? '#C08E72' : '#8C5D50', dir: [300, 640, 300, 790] }); }
      k.paper(c, cut([146, 632], [474, 632], [476, 646], [144, 646]), '#A9BCB2', { shadow: 5, edge: 0.4 }); const r = rng(3); for (let i = 0; i < 12; i++) { const x = 130 + r() * 350, y = 690 + r() * 80; k.paper(c, shape([[x, y], [x + 9, y - 6], [x + 14, y + 14], [x + 11, y + 34], [x + 3, y + 26]]), fade('#7E4030', 0.32), { shadow: 0, edge: 0 }); }
    });
    const frame = k.layer((c) => {
      const dark = '#0B2A34';
      k.paper(c, cut([-20, -20], [560, -20], [560, 96], [-20, 132]), dark, { shadow: 22, edge: 0.2, to: '#143F4A', dir: [0, 0, 0, 130] }); for (let i = 0; i < 12; i++) k.paper(c, cut([i * 50 - 14, 98 + (11 - i) * 3], [i * 50 + 12, 98 + (11 - i) * 3], [i * 50 + 10, 136 + (11 - i) * 3], [i * 50 - 1, 144 + (11 - i) * 3], [i * 50 - 12, 136 + (11 - i) * 3]), i % 2 ? '#174A55' : '#123F4A', { shadow: 7, edge: 0.25 });
      k.paper(c, rect(-20, 90, 74, 900, 2), dark, { shadow: 22, edge: 0.3, to: '#1C5560', dir: [54, 0, -10, 0] }); k.paper(c, rect(-20, 200, 84, 20, 3), '#1C5560', { shadow: 6, edge: 0.4 });
      k.paper(c, rect(-20, 846, 600, 30, 4), '#7A4A3C', { shadow: 20, edge: 0.6, to: '#2A2A30', dir: [540, 0, 0, 0] }); k.paper(c, rect(-20, 872, 600, 120, 0), dark, { shadow: 6, edge: 0.2 });
      for (let i = 0; i < 8; i++) k.paper(c, shape([[84 + i * 62, 886], [96 + i * 62, 910], [88 + i * 62, 940], [94 + i * 62, 970, 1], [68 + i * 62, 970, 1], [74 + i * 62, 940], [66 + i * 62, 910], [78 + i * 62, 886]]), '#174A55', { shadow: 6, edge: 0.3 });
    });
    const skin = SKIN.brown;
    return (c, t) => {
      const hard = ramp(t, 2.8, 3.6) * (1 - 0.45 * ramp(t, 7.4, 8.8)), gust = wave(t, 4.5) * 0.3 + wave(t, 1.7) * 0.12 + hard * 0.55, down = ramp(t, 3.5, 4.5), gone = ramp(t, 4.8, 5.8), warm = 0.55 + 0.2 * wave(t, 3) + inOut(t, 5.9, 6.6, 8.2, 9) * 0.7;
      cam(c, 1.02 + 0.03 * ramp(t, 0, 5) * (1 - ramp(t, 7.5, 9)), 330, 760, () => {
        k.put(c, sky); palm(k, c, 420, 660, 250, 26, gust * 0.7, '#3E7D70', { sh: 4 }); palm(k, c, 494, 670, 190, -14, gust * 0.6, '#3E7D70', { sh: 4 }); k.put(c, hill);
        rain(k, c, t, { n: 70, a: 0.25 + hard * 0.12, len: 22, w: 1.1, speed: 1.4, seed: 5, slant: -0.1 - hard * 0.14 });
        palm(k, c, 128, 800, 470, 46, gust, '#245A56'); palm(k, c, 404, 800, 360, 62, gust * 0.9 + 0.05, '#2A655E');
        k.put(c, roof);
        // Splashes on the tin and water off its edge.
        const r = rng(8); c.save(); c.strokeStyle = '#EEF3E2'; c.fillStyle = '#EEF3E2'; c.lineCap = 'round';
        for (let i = 0; i < 46; i++) { const u = cycle(t * 2.2 + r()), q = Math.floor(t * 2.2 + r()), v = rng(q * 97 + i)(), x = lerp(80, 510, v), y = 650 + rng(q * 31 + i * 7)() * 128; c.globalAlpha = (1 - u) * (0.45 + hard * 0.4); c.lineWidth = 1.6; const s = 3 + u * 9; for (const d of [-1, 0, 1]) { c.beginPath(); c.moveTo(x + d * s * 0.5, y - s * 0.4); c.lineTo(x + d * s, y - s * (0.9 - Math.abs(d) * 0.3)); c.stroke(); } }
        for (let i = 0; i < 20; i++) { const x = 66 + i * 24.5, u = cycle(t * 2.6 + r()); c.globalAlpha = 0.28 + hard * 0.3; c.lineWidth = 1.6 + hard; c.beginPath(); c.moveTo(x, 786); c.lineTo(x - 2, 786 + 80); c.stroke(); c.globalAlpha = 0.8; c.beginPath(); c.ellipse(x - u * 2, 786 + u * 90, 1.8, 5, 0, 0, TAU); c.fill(); }
        c.restore();
        rain(k, c, t, { n: 120, a: 0.36 + hard * 0.26, len: 46 + hard * 26, w: 1.7, speed: 2, seed: 11, slant: -0.12 - hard * 0.16 });
        k.put(c, frame);
        c.save(); c.fillStyle = '#EEF3E2'; for (let i = 0; i < 12; i++) { const x = i * 50 - 1, y0 = 144 + (11 - i) * 3, u = cycle(t * (1.1 + hard * 0.5) + i * 0.37), f = Math.max(0, u - 0.35) / 0.65; c.globalAlpha = 0.9; c.beginPath(); c.ellipse(x, y0 + 2 + f * f * 560, 2.6, u < 0.35 ? 3 + u * 8 : 8, 0, 0, TAU); if (y0 + f * f * 560 < 840) c.fill(); } c.restore();
        // Kitchen light from the right, and the tea.
        k.beam(c, cut([580, 700], [580, 990], [40, 990], [250, 860]), '#FF8E48', 0.42 * warm, 26); k.glow(c, 600, 800, 330, GOLD, 0.65 * warm);
        const cx = 388, cy = 848 - (1 - down) * 120, tilt = -(1 - down) * 0.06;
        if (down > 0.96) k.soft(c, oval(cx - 16, 852, 62, 7), '#0B1A20', 0.6, 5);
        k.steam(c, cx - 6, cy - 78, 170, t, 0.5, 12);
        const hand = (part) => at(c, cx + 40 + gone * 240, cy - 34 - gone * 26, 0.98, 0.12, () => { if (part) { forearm(k, c, 320, 27, 48, C.coral, { from: -42, to: C.brick, dir: [-60, -40, -60, 50] }); k.paper(c, limb([[0, 0, 18], [-46, 2, 21]]), skin, { shadow: 0, edge: 0 }); k.paper(c, limb([[-24, -22, 3], [-21, 0, 3.4], [-24, 23, 3]]), GOLD, { shadow: 3, edge: 0.5 }); wrap.back(k, c, skin); } else wrap.front(k, c, skin, 30); }, -1);
        if (gone < 1) hand(true);
        at(c, cx, cy, 1, tilt, () => {
          k.paper(c, shape([[42, -62], [70, -60], [70, -28], [38, -22], [38, -31], [58, -36], [58, -50], [42, -52]]), C.butter, { shadow: 5, edge: 0.4 });
          k.paper(c, shape([[-46, -78, 1], [46, -78, 1], [42, -34], [26, -4], [0, 0], [-26, -4], [-42, -34]]), C.butter, { shadow: 10, edge: 0.5, to: '#9C6A4A', dir: [46, 0, -46, 0] }); k.paper(c, oval(0, -78, 46, 9), '#FFE9BB', { shadow: 0, edge: 0.5 }); k.paper(c, oval(0, -76, 39, 6), '#7A3E28', { shadow: 0, edge: 0 }); k.line(c, [[-43, -46], [0, -40], [43, -46]], C.coral, 4, 0.9);
        });
        if (gone < 1) hand(false);
        k.glow(c, 560, 830, 420, GOLD, 0.2 * warm);
      });
    };
  },
};

films['come-when-its-raining/02'] = {
  poster: 7.35, bitrate: 340000,
  make(k) {
    const bg = k.layer((c) => {
      k.skyAt(c, 0, 470, '#1F4F58', '#4F8482', '#F2A77E', '#FFD890'); k.glow(c, 330, 440, 330, '#FFE2A8', 0.9); const r = rng(12);
      for (let i = 0; i < 8; i++) { const x = r() * 520 - 140, y = 60 + i * 38, w = 260 + r() * 240; k.paper(c, shape([[x, y], [x + w * 0.16, y - 34], [x + w * 0.42, y - 50], [x + w * 0.7, y - 34], [x + w, y + 4], [x + w * 0.62, y + 17], [x + w * 0.2, y + 14]]), mix('#1C4A54', '#D98C74', Math.max(0, i - 3) / 5), { shadow: 10, edge: 0.2 }); }
      k.paper(c, rect(-40, 452, 640, 200, 0), '#3E8286', { shadow: 0, edge: 0.6, to: '#1E5560', dir: [0, 452, 0, 620] });
      for (let i = 0; i < 26; i++) { const y = 460 + i * 5.4, w = 16 + r() * 52, x = 330 + (r() - 0.5) * (60 + i * 11); k.line(c, [[x - w / 2, y], [x, y + 1.5], [x + w / 2, y]], '#FFE2A8', 2.6, 0.75 - i * 0.02); }
    });
    const land = k.layer((c) => {
      k.paper(c, shape([[-60, 640], [100, 604], [300, 592], [470, 600], [620, 628], [620, 1020, 1], [-60, 1020, 1]]), '#E0AE80', { shadow: 9, edge: 0.6, to: '#B4704E', dir: [300, 590, 300, 700] });
      k.paper(c, shape([[-60, 520], [60, 508], [170, 556], [236, 620], [190, 720], [-60, 780]]), '#2F6E58', { shadow: 12, edge: 0.3 }); k.paper(c, shape([[620, 540], [520, 560], [430, 612], [420, 690], [620, 780]]), '#2A6552', { shadow: 12, edge: 0.3 });
      k.paper(c, shape([[290, 622], [326, 616], [362, 622], [392, 668], [480, 740], [600, 850], [680, 1020, 1], [-140, 1020, 1], [-60, 850], [120, 740], [250, 668]]), '#A84A38', { shadow: 8, edge: 0.35, to: '#6E2C2C', dir: [300, 616, 300, 960] });
      const r = rng(6); for (let i = 0; i < 40; i++) { const y = 660 + r() * 290, s = (y - 560) / 400, x = 300 + (r() - 0.5) * 560 * s; k.paper(c, shape([[x - 30 * s, y], [x, y - 6 * s], [x + 34 * s, y + 1], [x, y + 7 * s]]), fade(i % 2 ? '#D8745A' : '#7E3230', 0.5), { shadow: 0, edge: 0 }); }
      for (const [x, y, w] of [[350, 668, 40], [220, 716, 52]]) k.paper(c, oval(x, y, w, w * 0.17), '#7FA6A0', { shadow: 0, edge: 0.5, to: '#F2B98C', dir: [x - w, 0, x + w, 0] });
      // Grass either side.
      for (let i = 0; i < 90; i++) { const left = i % 2, y = 600 + r() * 330, s = (y - 480) / 330, x = left ? r() * (210 - (y - 600) * 0.55) - 30 : 560 - r() * (150 - (y - 600) * 0.3); const h = 40 * s, g = mix('#2F6E58', C.pistachio, r() * 0.6); for (const d of [-1, 0, 1]) k.paper(c, shape([[x + d * 4 * s - 3 * s, y, 1], [x + d * 9 * s - 2 * s, y - h * 0.55], [x + d * 17 * s + (r() - 0.5) * 6, y - h * (1.1 - Math.abs(d) * 0.3), 1], [x + d * 10 * s + 2 * s, y - h * 0.45], [x + d * 4 * s + 3 * s, y, 1]]), g, { shadow: 2, edge: 0.15 }); }
    });
    const puddle = shape([[36, 846], [120, 812], [270, 802], [430, 812], [512, 848], [440, 892], [270, 904], [100, 890]]);
    /** A raincoat with a person in it. Origin at the feet. hop 0..1 */
    const coat = (g, o) => {
      const { h, col, w, skin, boots, arms = [0.5, 0.5], tuck = 0 } = o, hd = o.head, top = -h, legTop = -h * 0.3, d = (n) => darker(col, n);
      for (const s of [-1, 1]) { const fx = s * w * 0.3 + s * tuck * 6, fy = -tuck * h * 0.09; k.paper(g, limb([[s * w * 0.22, legTop, w * 0.15], [s * w * 0.25 + s * tuck * 8, (legTop + fy) / 2 - tuck * 4, w * 0.13], [fx, fy - 16, w * 0.12]]), '#27424E', { shadow: 0, edge: 0.1 }); k.paper(g, shape([[fx - w * 0.16, fy - h * 0.13, 1], [fx + w * 0.16, fy - h * 0.13, 1], [fx + w * 0.17, fy - 8], [fx + s * w * 0.1 + w * 0.17, fy, 1], [fx + s * w * 0.1 - w * 0.17, fy, 1], [fx - w * 0.17, fy - 8]]), boots, { shadow: 3, edge: 0.4, to: darker(boots, 0.4), dir: [w * 0.4, 0, -w * 0.4, 0] }); }
      const arm = (s, a) => { const sx = s * w * 0.34, sy = top + hd * 1.32, L = h * 0.31, ex = sx + s * Math.sin(a) * L, ey = sy + Math.cos(a) * L; k.paper(g, oval(ex + s * Math.sin(a) * w * 0.17, ey + Math.cos(a) * w * 0.17, w * 0.1), skin, { shadow: 0, edge: 0 }); k.paper(g, limb([[sx, sy, w * 0.13], [(sx + ex) / 2, (sy + ey) / 2 + 3, w * 0.15], [ex, ey, w * 0.16]]), mix(col, C.night, 0.08), { shadow: 4, edge: 0.3 }); };
      arm(-1, arms[0]); arm(1, arms[1]);
      k.paper(g, shape([[-w * 0.24, top + hd * 1.02], [0, top + hd * 0.92], [w * 0.24, top + hd * 1.02], [w * 0.42, top + hd * 1.5], [w * 0.52, legTop - h * 0.05], [w * 0.62, legTop + h * 0.075, 1], [0, legTop + h * 0.1], [-w * 0.62, legTop + h * 0.075, 1], [-w * 0.52, legTop - h * 0.05], [-w * 0.42, top + hd * 1.5]]), col, { shadow: 6, edge: 0.35, to: d(0.42), dir: [w * 0.5, 0, -w * 0.6, 0] });
      k.line(g, [[0, top + hd], [2, legTop + h * 0.08]], d(0.5), 2, 0.6); for (let i = 0; i < 3; i++) k.paper(g, oval(7, top + hd * 1.35 + i * h * 0.12, w * 0.028), C.cream, { shadow: 1, edge: 0.4, grain: 0 }); for (const s of [-1, 1]) k.paper(g, rect(s * w * 0.3 - w * 0.1, legTop - h * 0.1, w * 0.2, h * 0.02, 2), d(0.3), { shadow: 2, edge: 0.4 });
      // Hood and face.
      k.paper(g, shape([[0, top - hd * 0.12], [hd * 0.4, top + hd * 0.02], [hd * 0.55, top + hd * 0.48], [hd * 0.42, top + hd * 0.98], [0, top + hd * 1.14], [-hd * 0.42, top + hd * 0.98], [-hd * 0.55, top + hd * 0.48], [-hd * 0.4, top + hd * 0.02]]), col, { shadow: 6, edge: 0.4, to: d(0.4), dir: [hd * 0.5, 0, -hd * 0.5, 0] });
      at(g, 0, top + hd * 0.55, hd / 124, o.tilt ?? 0, () => { k.paper(g, oval(0, -2, 45, 52), d(0.65), { shadow: 0, edge: 0 }); k.paper(g, shape([[0, -50], [30, -38], [38, -4], [28, 34], [0, 46], [-28, 34], [-38, -4], [-30, -38]]), skin, { shadow: 0, edge: 0 }); k.paper(g, shape([[-37, -10, 1], [-30, -38], [0, -50], [30, -38], [37, -10, 1], [16, -30], [-10, -26]]), '#1F2129', { shadow: 2, edge: 0 }); for (const s of [-1, 1]) { k.soft(g, oval(s * 21, 13, 9, 7), C.coral, 0.6, 4); k.line(g, [[s * 9, -1], [s * 16, -5], [s * 23, -1]], '#241C20', 3.4); } const m = 5 + (o.joy ?? 0) * 10; k.paper(g, shape([[-12, 18, 1], [0, 21], [12, 18, 1], [7, 18 + m], [-7, 18 + m]]), '#7A2C2C', { shadow: 0, edge: 0 }); if (o.beard) {
        // A beard round the jaw, with the cheeks and the smile left clear.
        k.paper(g, shape([[-39, 2, 1], [-31, 14], [-23, 25], [-12, 33], [0, 35], [12, 33], [23, 25], [31, 14], [39, 2, 1], [36, 30], [20, 50], [0, 56], [-20, 50], [-36, 30]]), '#24252C', { shadow: 1, edge: 0 });
        k.paper(g, shape([[0, 11], [9, 10], [19, 17, 1], [8, 16.5], [0, 15], [-8, 16.5], [-19, 17, 1], [-9, 10]]), '#24252C', { shadow: 0, edge: 0 });
      } });
    };
    return (c, t) => {
      const all = ramp(t, 5.7, 6.2), look = inOut(t, 2.6, 3.2, 5.4, 6);
      const hop = (p, ph) => { const u = cycle(t / p + ph); return u < 0.62 ? Math.sin((u / 0.62) * Math.PI) : -0.16 * Math.sin(((u - 0.62) / 0.38) * Math.PI); }, land1 = (p, ph) => { const u = cycle(t / p + ph); return u < 0.62 ? u + 0.38 : u - 0.62; };
      cam(c, 1.02 + 0.04 * ramp(t, 5.6, 7), 280, 720, () => {
        k.put(c, bg); for (let i = 0; i < 4; i++) { const u = cycle(t / 4.5 + i / 4); k.line(c, [[-20, 474 + u * u * 70 + i], [120, 470 + u * u * 72], [260, 477 + u * u * 70], [420, 471 + u * u * 72], [560, 476 + u * u * 70]], '#E9F0DC', 1.5 + u * 3, 0.5 * Math.sin(u * Math.PI)); }
        const gust = wave(t, 4.5) * 0.3 + wave(t, 1.8) * 0.1; palm(k, c, 60, 560, 330, -10, gust, '#2F6E60'); palm(k, c, 492, 580, 270, 24, gust * 0.9, '#36766A'); k.put(c, land);
        rain(k, c, t, { n: 60, a: 0.3, len: 26, w: 1.2, speed: 1.6, seed: 5 });
        k.paper(c, puddle, '#6F9C98', { shadow: 0, edge: 0.6, to: '#F2B98C', dir: [60, 800, 500, 900] });
        const S = [
          { x: 160, h: 390, w: 132, head: 86, col: '#3E8C84', skin: '#A8663F', boots: C.butter, beard: true, p: 0.98, ph: 0.1 }, { x: 402, h: 352, w: 122, head: 80, col: C.coral, skin: '#C28257', boots: '#2F6C73', p: 0.9, ph: 0.5 }, { x: 284, h: 222, w: 104, head: 78, col: C.butter, skin: '#B87850', boots: C.brick, p: 0.72, ph: 0 },
        ];
        c.save(); c.clip(puddle); for (const o of S) { const j = o.h < 300 ? hop(o.p, o.ph) * 46 : hop(o.p, o.ph) * 40 * all; c.save(); c.globalAlpha = 0.32; c.filter = `blur(${3 * k.S}px)`; at(c, o.x, 858 + Math.max(0, j), 1, 0, () => { c.scale(1, -0.6); k.paper(c, shape([[-o.w * 0.6, -o.h * 0.25], [-o.w * 0.3, -o.h], [o.w * 0.3, -o.h], [o.w * 0.6, -o.h * 0.25], [o.w * 0.3, 0], [-o.w * 0.3, 0]]), darker(o.col, 0.3), { shadow: 0, edge: 0 }); }); c.restore(); }
        c.strokeStyle = '#FFF1D6'; for (const o of S) { const kid = o.h < 300, u = land1(o.p, o.ph), a = (1 - u) * (kid ? 1 : all); if (a > 0.02) for (const q of [0, 0.22]) { const v = Math.max(0, u - q); c.globalAlpha = a * 0.7; c.lineWidth = 2.6; c.beginPath(); c.ellipse(o.x, 860, 30 + v * 170, (30 + v * 170) * 0.2, 0, 0, TAU); c.stroke(); } }
        const rr = rng(6); for (let i = 0; i < 16; i++) { const u = cycle(t * 1.5 + rr()), x = 70 + rr() * 410, y = 826 + rr() * 60; c.globalAlpha = (1 - u) * 0.5; c.lineWidth = 1.4; c.beginPath(); c.ellipse(x, y, 3 + u * 15, 1 + u * 3.2, 0, 0, TAU); c.stroke(); } c.restore();
        S.forEach((o) => {
          const kid = o.h < 300, j = kid ? hop(o.p, o.ph) : hop(o.p, o.ph) * all, up = Math.max(0, j), sq = Math.min(0, j), y = 862 - up * (kid ? 58 : 48), hold = kid ? 0 : all, s = o.x < 284 ? 1 : -1;
          k.soft(c, oval(o.x, 862, o.w * (0.5 - up * 0.14), 8), '#2A1B22', 0.55, 5);
          k.figure(c, (g) => { g.save(); g.translate(o.x + (kid ? wave(t, 3.6) * 8 : 0), y); g.rotate(kid ? wave(t, 1.44) * 0.07 : wave(t, 3.2, o.ph) * 0.012 - s * look * -0.02); g.scale(1 - sq * 0.35, 1 + sq * 0.6);
            const idle = 0.28 + wave(t, 2.8, o.ph) * 0.03, raise = kid ? 1.3 + up * 0.9 : lerp(idle, 2.2 + up * 0.35, hold); coat(g, { ...o, arms: kid ? [raise, raise] : [raise, lerp(idle + (s < 0 ? look * 0.5 : 0), raise, hold)], tuck: up, joy: kid ? 0.5 + up * 0.5 : 0.12 + 0.88 * hold, tilt: kid ? 0 : s * (0.05 + look * 0.16) * (1 - hold) }); g.restore(); }, { rim: [[4, -5, '#FFE0A6', 0.9, 2.2], [-3, -4, '#FFC98A', 0.35, 2]], shadow: 5 });
          const u = land1(o.p, o.ph), a = kid ? 1 : all; if (a > 0.3 && u < 0.62) { const r = rng(o.x), v = u / 0.62; for (let i = 0; i < 22; i++) { const d = r() < 0.5 ? -1 : 1, vx = d * (40 + r() * 110), vy = 30 + r() * 76, px = o.x + vx * v * 1.1 + d * (o.w * 0.34), py = 866 - vy * v * (1 - v) * 3.6, q = (1 - v * 0.75) * (2 + r() * 4); k.paper(c, oval(px, py, q * 0.7, q * 1.25, d * v), i % 3 ? '#CFE0D4' : '#F2C9A0', { shadow: 1, edge: 0.4, grain: 0 }); } }
        });
        rain(k, c, t, { n: 60, a: 0.42, len: 46, w: 1.8, speed: 2, seed: 17 }); k.glow(c, 330, 450, 420, '#FFD9A0', 0.3);
      });
    };
  },
};

films['come-when-its-raining/03'] = {
  poster: 7.3,
  make(k) {
    const room = k.layer((c) => {
      k.sky(c, '#8C5A48', '#9A6650', '#6E4440'); for (let i = 0; i < 6; i++) k.line(c, [[-10, 120 + i * 130], [550, 116 + i * 130]], '#5A3634', 2, 0.25);
      k.paper(c, rect(160, 120, 220, 300, 6), '#5A3634', { shadow: 14, edge: 0.4 });
      k.paper(c, rect(424, 230, 90, 116, 4), '#D9A25C', { shadow: 10, edge: 0.5 }); k.paper(c, rect(434, 240, 70, 96, 2), '#F2DDB4', { shadow: 0 }); k.paper(c, shape([[440, 330], [452, 292], [470, 300], [486, 276], [500, 330]]), '#7FA06C', { shadow: 2 }); k.paper(c, oval(484, 262, 8), C.coral, { shadow: 2 });
      k.paper(c, rect(24, 300, 104, 9, 2), '#5A3634', { shadow: 8, edge: 0.4 }); for (const [x, h, col] of [[34, 44, '#7FA69A'], [62, 58, C.coral], [94, 38, C.butter]]) k.paper(c, shape([[x, 300, 1], [x - 2, 300 - h * 0.6], [x + 6, 300 - h], [x + 16, 300 - h], [x + 24, 300 - h * 0.6], [x + 22, 300, 1]]), col, { shadow: 5, edge: 0.4 });
    });
    const night = k.layer((c) => { c.save(); c.clip(rect(172, 132, 196, 276, 3)); c.fillStyle = k.lin(c, 0, 130, 0, 410, '#16434E', '#2F6E74', '#5C908C'); c.fillRect(160, 120, 220, 300); k.skyline(c, { x0: 160, x1: 380, y: 420, h: [30, 70], w: [40, 70], color: '#123F4A', seed: 3, lit: 0, shadow: 3 }); palm(k, c, 312, 430, 190, 14, 0.3, '#123F4A', { sh: 3 }); c.restore(); });
    const panes = k.layer((c) => { k.paper(c, rect(265, 126, 9, 288, 1), '#3A2428', { shadow: 5, edge: 0.3 }); k.paper(c, rect(166, 256, 208, 9, 1), '#3A2428', { shadow: 5, edge: 0.3 }); k.paper(c, rect(148, 414, 244, 16, 3), '#6E4440', { shadow: 9, edge: 0.4 }); });
    const table = k.layer((c) => {
      k.paper(c, shape([[-60, 700], [80, 668], [270, 660], [460, 668], [600, 700], [600, 1020, 1], [-60, 1020, 1]]), '#A9583F', { shadow: 18, edge: 0.5, to: '#4A2428', dir: [270, 660, 270, 960] });
      for (let i = 0; i < 4; i++) k.line(c, [[-30, 742 + i * 58], [140, 726 + i * 60], [400, 726 + i * 60], [570, 742 + i * 58]], '#4A2428', 2.4, 0.4);
      const bowl = (x, y, s, col) => { k.soft(c, oval(x, y + 16 * s, 56 * s, 13 * s), '#1A0F16', 0.6, 6); k.paper(c, shape([[x - 48 * s, y - 12 * s, 1], [x + 48 * s, y - 12 * s, 1], [x + 38 * s, y + 13 * s], [x, y + 22 * s], [x - 38 * s, y + 13 * s]]), '#D9C9A8', { shadow: 5, edge: 0.5, to: '#8C5D50', dir: [x, y - 20, x, y + 24] }); k.paper(c, oval(x, y - 12 * s, 48 * s, 12 * s), '#F2E2C0', { shadow: 0, edge: 0.6 }); k.paper(c, oval(x, y - 11 * s, 40 * s, 8.6 * s), col, { shadow: 0, edge: 0.2 }); };
      bowl(176, 734, 0.84, '#E3A34C'); bowl(368, 736, 0.84, '#C2542F'); bowl(186, 846, 1.1, '#F2E2C0'); bowl(360, 850, 1.1, '#E3A34C');
    });
    const dark = '#0C2732';
    const people = [
      { x: 172, y: 500, s: 1.16, skin: '#C98A62', coat: '#4F8A78', from: 0, side: 'front', hair: 'long', at: 3.0, ph: 0 },
      { x: 366, y: 486, s: 1.22, skin: '#B87850', coat: '#D9A25C', from: 1, side: 'front', hair: 'short', at: 3.4, ph: 0.3 },
      { x: 268, y: 560, s: 0.92, skin: '#C98A62', coat: C.coral, from: 0, side: 'front', hair: 'kid', at: 3.8, ph: 0.6 },
    ];
    return (c, t) => {
      const off = t < 0.9 ? 0 : t < 0.98 ? 1 : t < 1.08 ? 0.3 : 1, spark = inOut(t, 1.95, 2.02, 2.3, 2.7), lit = settle(t, 2.35, 3.0), fl = 1 + wave(t, 0.53) * 0.035 + wave(t, 0.31) * 0.025 + wave(t, 1.3) * 0.03, candle = lit * fl, sing = ramp(t, 6.0, 6.8), sway = wave(t, 2.4) * sing;
      cam(c, 1.02 + 0.05 * ramp(t, 2.4, 8), 270, 620, () => {
        k.put(c, room); k.put(c, night); rain(k, c, t, { clip: rect(172, 132, 196, 276, 3), n: 90, a: 0.55, len: 26, w: 1.3, speed: 1.7 }); if (inOut(t, 4.9, 4.95, 5, 5.25) > 0) { c.save(); c.clip(rect(172, 132, 196, 276, 3)); k.fill(c, '#DDEBDD', inOut(t, 4.9, 4.95, 5, 5.25) * 0.5, 'screen'); c.restore(); } k.put(c, panes);
        k.line(c, [[270, -20], [270, 56]], '#2A1B22', 3); k.paper(c, shape([[234, 92, 1], [250, 62], [270, 52], [290, 62], [306, 92, 1]]), '#6E8C88', { shadow: 6, edge: 0.4 }); k.paper(c, oval(270, 96, 13), mix('#FFF3CE', '#54686A', off), { shadow: 0, edge: 0.3 }); k.glow(c, 270, 130, 460, GOLD, 0.7 * (1 - off));
        const glowRim = (dx, a = 0.95) => [[dx, 5, '#FFC98A', a * lit, 3], [dx * 0.5, 3, '#FFE6B8', a * lit * 0.8, 1.4]];
        // Behind the table first; the table hides them from the chest down.
        for (const o of people) {
          const inn = settle(t, o.at, o.at + 0.9); if (inn <= 0) continue; const x = o.x + (o.from ? 1 : -1) * (1 - inn) * 260 + sway * 7, dx = o.x < 270 ? 5 : o.x > 270 ? -5 : 0, tilt = wave(t, 2.4) * sing * 0.07 + (o.x < 250 ? 0.05 : o.x > 290 ? -0.05 : 0);
          c.save(); c.globalAlpha = Math.min(1, inn * 1.6);
          frontBust(k, c, { x, y: o.y + (1 - inn) * 20, s: o.s, tilt, skin: o.skin, coat: o.coat, coatTo: darker(o.coat, 0.75), dir: [0, 180, 0, 60], breath: wave(t, 2.6, o.ph) * 1.5, rim: glowRim(dx, 0.7), face: { turn: o.x < 250 ? 6 : o.x > 290 ? -6 : 0, mouth: sing < 0.3, side: 0.1 },
            hairBack: (g) => { if (o.hair === 'long') k.paper(g, shape([[0, -68], [38, -54], [50, -14], [50, 50], [40, 92], [-40, 92], [-50, 50], [-50, -14], [-38, -54]]), '#1F2129', { shadow: 0, edge: 0 }); if (o.hair === 'kid') for (const s of [-1, 1]) k.paper(g, shape([[s * 34, -44], [s * 54, -40], [s * 62, -10], [s * 52, 14, 1], [s * 44, -8], [s * 34, -26]]), '#1F2129', { shadow: 0, edge: 0 }); },
            hairFront: (g) => {
              const h = '#1F2129'; if (sing >= 0.3) k.paper(g, oval(o.x < 250 ? 6 : o.x > 290 ? -6 : 0, 26, 5.5, 4 + 4 * Math.abs(wave(t, 1.2, o.ph))), '#5A2226', { shadow: 0, edge: 0 });
              if (o.hair === 'short') { k.paper(g, shape([[-37, -2, 1], [-31, -24], [-10, -34], [18, -30], [31, -24], [37, -2, 1], [46, -30], [32, -62], [0, -72], [-34, -60], [-46, -30]]), h, { shadow: 2, edge: 0.08 }); }
              else { k.paper(g, shape([[0, -52, 1], [-18, -40], [-33, -10], [-37, 14], [-47, 10], [-47, -30], [-30, -62], [0, -69]]), h, { shadow: 2, edge: 0.08 }); k.paper(g, shape([[0, -52, 1], [18, -40], [33, -10], [37, 14], [47, 10], [47, -30], [30, -62], [0, -69]]), h, { shadow: 2, edge: 0.08 }); if (o.hair === 'kid') for (const s of [-1, 1]) k.paper(g, oval(s * 38, -40, 6), C.butter, { shadow: 1, edge: 0.4 }); }
            } });
          c.restore();
        }
        k.put(c, table);
        // The dark, with a hole in it where the candle is.
        const D = (a) => { c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; const g = c.createRadialGradient(270, 650, 0, 270, 650, 190 + 380 * candle), q = lit * 1.0; g.addColorStop(0, mix('#1C4652', '#FFE6BC', q)); g.addColorStop(0.35, mix('#1C4652', '#E59A6A', q * 0.95)); g.addColorStop(0.7, mix('#1C4652', '#6A4A4C', q * 0.8)); g.addColorStop(1, '#1C4652'); c.fillStyle = g; c.fillRect(-40, -40, W + 80, H + 80); c.restore(); };
        D(off); k.fill(c, '#0C2732', 0.42 * off * (1 - lit * 0.75));
        // People at the ends of the table: profiles, darker, lit on the side of the flame.
        for (const o of [{ x: 34, y: 540, s: 1.86, flip: 1, at: 4.2, skin: '#A8663F', coat: '#8C3B34', h: 'bun' }, { x: 512, y: 520, s: 1.94, flip: -1, at: 4.6, skin: '#8A4E35', coat: '#2F5F66', h: 'short' }]) {
          const inn = settle(t, o.at, o.at + 1); if (inn <= 0) continue; const x = o.x - o.flip * (1 - inn) * 260 + sway * 6;
          bust(k, c, { x, y: o.y, s: o.s, flip: o.flip, nod: 0.06 - sing * 0.12 + wave(t, 2.4, 0.1) * 0.04 * sing, skin: darker(o.skin, 0.12), coat: o.coat, coatTo: dark, breath: wave(t, 2.8, o.x / 500) * 1.6, tint: [dark, 0.34], rim: glowRim(o.flip * 7, 1), hair: (g) => { if (o.h === 'bun') { hair.bun(k, g, { color: '#6E7472' }); k.paper(g, oval(-6, 15, 3), GOLD, { shadow: 1, edge: 0.4 }); } else { hair.short(k, g); hair.beard(k, g, { color: '#3A3B40' }); } } });
        }
        // Candle in a steel cup.
        k.soft(c, oval(270, 780, 46, 9), '#1A0F16', 0.6, 6); k.paper(c, shape([[240, 742, 1], [300, 742, 1], [294, 782], [270, 788], [246, 782]]), '#B9C6C2', { shadow: 7, edge: 0.6, to: '#5D7F84', dir: [270, 740, 270, 790] }); k.paper(c, rect(257, 664, 26, 84, 5), '#FFF1D6', { shadow: 5, edge: 0.5, to: '#E3A97C', dir: [0, 664, 0, 748] }); k.paper(c, shape([[257, 672], [262, 664], [283, 668], [283, 690], [279, 702], [275, 688], [262, 684]]), '#FFF9EA', { shadow: 2, edge: 0.4 }); k.line(c, [[270, 666], [270, 656]], '#2A1B22', 2.6);
        // Until it is lit, the candle sits in the dark like everything else.
        if (off > 0 && lit < 1) { const dim = 0.74 * off * (1 - lit) * (1 - spark * 0.45); for (const p of [shape([[240, 742, 1], [300, 742, 1], [294, 782], [270, 788], [246, 782]]), rect(256, 663, 31, 86, 5)]) k.paper(c, p, fade('#0B2430', dim), { shadow: 0, edge: 0, grain: 0 }); }
        if (off > 0) { const hx = 330 + (1 - ramp(t, 1.3, 1.9)) * 260 + ramp(t, 2.7, 3.3) * 300, hy = 640; if (hx < 600) at(c, hx, hy, 0.86, 0.24, () => { c.translate(-96, -6); forearm(k, c, 330, 24, 40, '#4F8A78', { from: -40, to: dark, dir: [40, 0, -160, 0] }); k.paper(c, limb([[0, 0, 17], [-46, 2, 20]]), SKIN.brown, { shadow: 0, edge: 0 }); pinch.back(k, c, SKIN.brown); k.paper(c, limb([[92, 6, 2], [134, -8, 2]]), '#E9CFA6', { shadow: 2, edge: 0.3 }); pinch.front(k, c, SKIN.brown); if (spark > 0) { k.paper(c, shape([[128, -6], [134, -26 * spark - 8, 1], [142, -8], [136, 0]]), '#FFE08A', { shadow: 0, edge: 0 }); } }, -1); k.glow(c, 278, 626, 220, GOLD, spark * 0.85); }
        if (lit > 0) { const f = lit * (1 + wave(t, 0.41) * 0.07), lean = wave(t, 0.9) * 2.4 + wave(t, 0.37); k.glow(c, 270, 636, 90, '#FFE6B8', 0.95 * candle); k.glow(c, 270, 640, 360, GOLD, 0.62 * candle); k.paper(c, shape([[270, 660], [259, 646], [262 + lean * 0.4, 628], [270 + lean, 628 - 26 * f, 1], [278 + lean * 0.4, 628], [281, 646]]), '#FFC04D', { shadow: 0, edge: 0, grain: 0 }); k.paper(c, shape([[270, 660], [264, 648], [270 + lean * 0.5, 638 - 12 * f, 1], [276, 648]]), '#FFF6DA', { shadow: 0, edge: 0, grain: 0 }); k.beam(c, oval(270, 716, 210, 40), '#FF9E4F', 0.35 * candle, 24); }
        k.steam(c, 186, 824, 110, t, 0.2 * lit, 8); k.steam(c, 360, 828, 110, t + 1, 0.2 * lit, 8);
      });
    };
  },
};
