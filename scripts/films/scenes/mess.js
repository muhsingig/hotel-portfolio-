import { C, TAU, shape, limb, rect, oval, cut, at, fade, mix, darker, lighter, ramp, inOut, settle, wave, cycle, lerp, rng } from '../lib.js';
import { SKIN, bust, hair, flat, forearm, wrap, pinch } from '../people.js';
import { cam } from './face.js';

export const films = {};
const GOLD = '#FFC766';

/** The pickle jar: origin at the middle of its base, about 200 tall. */
export function jar(k, c) {
  const body = shape([[-50, 0, 1], [50, 0, 1], [62, -22], [62, -120], [42, -150], [40, -166, 1], [-40, -166, 1], [-42, -150], [-62, -120], [-62, -22]]);
  k.paper(c, body, '#7FA39A', { shadow: 14, edge: 0.5, to: '#3C6A6C', dir: [62, 0, -62, 0] });
  c.save(); c.clip(body); const r = rng(5);
  k.paper(c, shape([[-70, 10], [70, 10], [70, -112], [20, -118], [-30, -112], [-70, -117]]), '#C2542F', { shadow: 0, edge: 0, to: '#7A2E22', dir: [60, 0, -60, 0] });
  for (let i = 0; i < 26; i++) k.paper(c, shape([[-9, -5], [5, -9], [11, 3], [-3, 9]].map(([x, y]) => [x * 1.2 + (r() - 0.5) * 112, y * 1.2 - 8 - r() * 96])), ['#B8432C', '#D9772E', '#C95A2A', '#6F7F3E', '#E39A3E'][i % 5], { shadow: 2, edge: 0.3, edgeWidth: 1 });
  c.restore();
  k.paper(c, rect(-44, -92, 88, 50, 5), '#FFF1D6', { shadow: 3, edge: 0.4 }); k.paper(c, shape([[-2, -52], [-20, -62], [-16, -78], [2, -83], [20, -74], [16, -58]]), '#8FAE5A', { shadow: 0, edge: 0.3 }); k.line(c, [[2, -83], [6, -89]], '#5C5530', 2.5);
  k.soft(c, shape([[40, -20], [52, -24], [52, -116], [42, -124]]), '#FFF6E6', 0.55, 3, 'screen');
}
export const lid = (k, c) => { k.paper(c, rect(-47, -28, 94, 28, 6), C.coral, { shadow: 8, edge: 0.45, to: C.brick, dir: [47, 0, -47, 0] }); for (let i = 0; i < 9; i++) k.line(c, [[-38 + i * 9.5, -21], [-38 + i * 9.5, -6]], '#7B302C', 2, 0.6); };

films['mess-food-rescue/01'] = {
  poster: 7.5,
  make(k) {
    const room = k.layer((c) => {
      k.sky(c, '#123F4A', '#1B525C', '#23606A');
      // Forty-one days, scratched on the wall.
      const r = rng(2); for (let i = 0; i < 9; i++) { const gx = 52 + (i % 3) * 66, gy = 92 + ((i / 3) | 0) * 62; for (let j = 0; j < (i === 8 ? 1 : 4); j++) k.line(c, [[gx + j * 10 + r() * 2, gy + r() * 3], [gx + j * 10 + r() * 3 - 1, gy + 34 + r() * 4]], '#CFE0C8', 3, 0.7); if (i < 8) k.line(c, [[gx - 6, gy + 28], [gx + 38, gy + 6]], '#CFE0C8', 3, 0.7); }
      // Window with the evening in it.
      k.paper(c, rect(316, 58, 196, 250, 6), '#0E333E', { shadow: 14, edge: 0.3 }); c.save(); c.clip(rect(328, 70, 172, 226, 3)); c.fillStyle = k.lin(c, 0, 70, 0, 296, '#E9836A', '#FFB27A', '#FFE0A0'); c.fillRect(320, 60, 190, 250); k.paper(c, oval(430, 214, 30), '#FFF4D8', { shadow: 0, edge: 0 }); k.skyline(c, { x0: 310, x1: 510, y: 300, h: [24, 70], w: [30, 54], color: '#A5604F', seed: 5, lit: 0.1, shadow: 3, win: [5, 7] }); c.restore();
      k.paper(c, rect(410, 64, 8, 238, 2), '#0E333E', { shadow: 5 }); k.paper(c, rect(322, 176, 184, 8, 2), '#0E333E', { shadow: 5 }); k.paper(c, rect(304, 300, 220, 16, 3), '#2F6C73', { shadow: 10, edge: 0.4 });
      k.beam(c, cut([328, 300], [500, 300], [420, 960], [-60, 960]), '#FF8E48', 0.2, 26);
    });
    const table = k.layer((c) => {
      k.paper(c, rect(-40, 520, 640, 480, 2), '#A9483F', { shadow: 18, edge: 0.4, to: '#53262C', dir: [540, 520, 0, 960] });
      for (let i = -1; i < 9; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) { const y0 = 528 + j * j * 5 + j * 32, y1 = 528 + (j + 1) ** 2 * 5 + (j + 1) * 32, sp = (y) => 0.72 + (y - 520) / 900, X = (n, y) => 270 + (n * 74 - 260) * sp(y); k.paper(c, cut([X(i, y0), y0], [X(i + 1, y0), y0], [X(i + 1, y1), y1], [X(i, y1), y1]), fade('#F0A27E', 0.4), { shadow: 0, edge: 0 }); }
    });
    const plate = k.layer((c) => {
      k.soft(c, oval(262, 760, 250, 120), '#1A0F16', 0.7, 16);
      k.paper(c, oval(270, 732, 246, 122), '#B9C6C2', { shadow: 6, edge: 0.7, to: '#5D7F84', dir: [480, 640, 60, 820] });
      k.paper(c, oval(270, 728, 226, 108), '#7E9C9C', { shadow: 0, edge: 0.3, to: '#C9D3CB', dir: [480, 640, 60, 820] });
      k.paper(c, oval(270, 736, 214, 98), '#A7B8B5', { shadow: 0, edge: 0.4, to: '#6F9090', dir: [480, 640, 60, 820] });
      for (const s of [0.72, 0.5]) { c.strokeStyle = fade('#EAF0E6', 0.35); c.lineWidth = 2; c.stroke(oval(270, 738, 214 * s, 98 * s)); }
    });
    const dalShape = shape([[238, 752], [300, 700], [390, 694], [452, 730], [440, 776], [370, 812], [286, 806]]);
    const riceShape = shape([[96, 742], [112, 704], [142, 684], [160, 650], [196, 634], [230, 646], [254, 676], [282, 704], [296, 744], [262, 778], [190, 790], [124, 774]]);
    const rice = (warm) => k.layer((c) => {
      k.paper(c, riceShape, warm ? '#FFF2D2' : '#DDE2D4', { shadow: 9, edge: 0.5, to: warm ? '#EFC386' : '#8FA8A2', dir: [280, 640, 110, 780] });
      const r = rng(9); c.save(); c.clip(riceShape); for (let i = 0; i < 150; i++) k.paper(c, oval(90 + r() * 210, 636 + r() * 156, 6.5, 2.7, r() * 3), warm ? mix('#FFFDF2', '#F6D49C', r()) : mix('#F1F3E8', '#A9BAB0', r()), { shadow: 1.6, edge: 0, grain: 0 }); c.restore();
    });
    const pale = rice(false), warm = rice(true);
    const skin = SKIN.brown, shirt = '#5E968A';
    const glass = k.layer((c) => { k.paper(c, shape([[62, 470, 1], [142, 470, 1], [134, 606, 1], [70, 606, 1]]), '#AEBDB8', { shadow: 12, edge: 0.6, to: '#4E7378', dir: [142, 0, 62, 0] }); k.paper(c, oval(102, 470, 40, 11), '#D5DDD2', { shadow: 0, edge: 0.6 }); k.paper(c, oval(102, 472, 34, 8), '#5D8388', { shadow: 0, edge: 0 }); k.line(c, [[68, 520], [102, 527], [138, 520]], '#EAF0E6', 2, 0.6); });
    const hand = (c, x, y, s, rot, held) => at(c, x, y, s, rot, () => { forearm(k, c, 420, 26, 44, shirt, { from: -40, to: darker(shirt, 0.5), dir: [-60, -40, -60, 50] }); k.paper(c, rect(-62, -30, 26, 60, 8), lighter(shirt, 0.12), { shadow: 5, edge: 0.4 }); held(); }, -1);
    return (c, t) => {
      const g = ramp(t, 5.7, 7), push = 1 + 0.06 * ramp(t, 4, 8.2);
      cam(c, push, 230, 740, () => {
        k.put(c, room); k.put(c, table); k.put(c, glass);
        at(c, 392, 588, 1.14, 0, () => jar(k, c));
        // Lid: a twist, another twist, off it goes.
        const tw = inOut(t, 1.1, 1.5, 1.6, 1.8) + inOut(t, 1.8, 2.15, 2.2, 2.35), off = ramp(t, 2.3, 3.1), reach = ramp(t, 0.5, 1.1);
        const lx = 392 + off * 210, ly = 398 - Math.sin(Math.min(off, 1) * 1.7) * 70;
        if (off < 1) at(c, lx, ly, 1.14, off * 0.5, () => lid(k, c));
        if (reach > 0 && off < 1) hand(c, lerp(700, 462, reach) + off * 210 - tw * 9, ly - 30 + tw * 6, 0.98, -0.42 - tw * 0.1 - off * 0.3, () => { wrap.back(k, c, skin); wrap.front(k, c, skin, 36); });
        k.put(c, plate);
        // Dal so thin you can see the plate.
        c.save(); c.globalAlpha = lerp(0.62, 0.95, g); k.paper(c, dalShape, mix('#D8CB8E', '#F7B23F', g), { shadow: 0, edge: 0.45, to: mix('#B9BD93', '#D97B2B', g), dir: [450, 700, 240, 800] }); c.restore();
        k.soft(c, shape([[330, 716], [400, 710], [430, 732], [380, 728]]), '#FFF6E6', 0.5, 4, 'screen');
        if (g > 0) { c.save(); c.clip(oval(270, 732, 246, 122)); k.glow(c, 250, 720, 330, '#FFB347', 0.6 * g, 'soft-light'); k.fill(c, '#EFA94A', 0.8 * g, 'color'); k.fill(c, '#FFE2A0', 0.55 * g, 'soft-light'); c.restore(); }
        k.put(c, pale); k.put(c, warm, 0, 0, g);
        // Pickle lands on the rice.
        const drop = settle(t, 5.35, 5.75);
        if (t > 5.35) at(c, 206, 652, drop, 0, () => { k.paper(c, shape([[-52, 16], [-40, -10], [-8, -24], [30, -16], [54, 10], [40, 30], [16, 26], [8, 50], [-6, 28], [-34, 32]]), '#D2572E', { shadow: 8, edge: 0.4, to: '#8A2F22', dir: [50, -20, -50, 30] }); const r = rng(6); for (let i = 0; i < 9; i++) k.paper(c, shape([[-10, -6], [6, -10], [12, 3], [-3, 9]].map(([x, y]) => [x + (r() - 0.5) * 70, y + (r() - 0.5) * 30])), [GOLD, '#F08A3C', C.coral, '#7F8B45'][i % 4], { shadow: 3, edge: 0.4, edgeWidth: 1 }); });
        if (g > 0) { k.glow(c, 230, 690, 120 + 420 * g, GOLD, 0.55 * g); const r = rng(14); for (let i = 0; i < 16; i++) { const a = r() * TAU, d = (0.2 + r() * 0.8) * 230, u = cycle(t * 0.22 + r()); k.glow(c, 240 + Math.cos(a) * d, 690 + Math.sin(a) * d * 0.5 - u * 120, 9 + r() * 8, '#FFE3A0', g * Math.sin(u * Math.PI) * 0.9); } }
        k.steam(c, 230, 640, 260, t, 0.1 + 0.42 * g, 17);
        // Spoon: into the jar, across, and down.
        const q = [[3.0, 690, 330], [3.7, 412, 372], [4.1, 404, 410], [4.6, 404, 330], [5.15, 214, 560], [5.4, 212, 612], [5.75, 230, 566], [6.6, 700, 380]];
        if (t > q[0][0] && t < q.at(-1)[0]) {
          const i = q.findIndex((v, n) => t < q[n + 1]?.[0]), u = ramp(t, q[i][0], q[i + 1][0]), x = lerp(q[i][1], q[i + 1][1], u), y = lerp(q[i][2], q[i + 1][2], u), tip = inOut(t, 5.2, 5.4, 5.6, 6) * 0.7 - inOut(t, 3.4, 3.8, 4.2, 4.6) * 0.3;
          at(c, x, y, 1, -tip, () => {
            hand(c, 214, -62, 0.96, -0.06, () => pinch.back(k, c, skin));
            k.paper(c, limb([[176, -72, 6], [90, -40, 4.4], [26, -8, 5]]), '#D5DDD2', { shadow: 6, edge: 0.6, to: '#7E9C9C', dir: [0, -40, 10, 0] }); k.paper(c, oval(0, 4, 32, 15, -0.36), '#C6D0C8', { shadow: 6, edge: 0.6 });
            if (t > 4.05 && t < 5.4) k.paper(c, shape([[-28, 4], [-16, -20], [8, -24], [26, -10], [22, 6], [-4, 14]]), '#D2572E', { shadow: 5, edge: 0.45, to: '#8A2F22', dir: [20, -20, -20, 10] });
            hand(c, 214, -62, 0.96, -0.06, () => {}); hand(c, 214, -62, 0.96, -0.06, () => { pinch.back(k, c, skin); });
            at(c, 214, -62, 0.96, -0.06, () => pinch.front(k, c, skin), -1);
          });
        }
      });
      k.fill(c, '#3C6470', 0.5 * (1 - g), 'saturation'); k.fill(c, '#0F3A48', 0.22 * (1 - g), 'multiply');
      k.glow(c, 420, 190, 420, '#FFC98A', 0.35);
    };
  },
};

films['mess-food-rescue/02'] = {
  poster: 7.2,
  make(k) {
    const room = k.layer((c) => {
      k.sky(c, '#0F3540', '#1A4F5A', '#2B6A70');
      for (let i = 0; i < 3; i++) { const x = -30 + i * 200; k.paper(c, rect(x, 210, 160, 230, 80), '#0E333E', { shadow: 10, edge: 0.3 }); c.save(); c.clip(rect(x + 10, 220, 140, 210, 70)); c.fillStyle = k.lin(c, 0, 220, 0, 430, '#D96C5E', '#FFAA78', '#FFD890'); c.fillRect(x, 200, 170, 250); k.skyline(c, { x0: x, x1: x + 150, y: 440, h: [30, 80], w: [30, 60], color: '#9A5A50', seed: i + 3, lit: 0.12, shadow: 3, win: [5, 7] }); c.restore(); k.paper(c, rect(x + 77, 216, 6, 220, 2), '#0E333E', { shadow: 4 }); }
      k.paper(c, rect(-20, 470, 600, 12, 2), '#3E7C80', { shadow: 6 });
    });
    const skins = [SKIN.deep, SKIN.tan, SKIN.brown, SKIN.light], tops = ['#C95F55', '#4F8A78', '#E3A95C', '#3E7C80'];
    const pal = (c, x, y, s, i, t) => {
      const go = 0.35 + 0.65 * ramp(t, 5.7, 6.3), calm = inOut(t, 0, 0.1, 2.2, 3), hop = Math.abs(wave(t, 0.9, i * 0.21)) * (ramp(t, 5.8, 6.2) * 26 + 4), up = lerp(0.35, 1, Math.max(go * ramp(t, 2.6, 3.4), 0.55 * (1 - calm)));
      k.figure(c, (g) => at(g, x, y - hop, s, 0, () => {
        const arm = (d, ph) => { const a = lerp(0.9, 2.72, up) + wave(t, 0.9, ph) * 0.24 * up, ex = d * (78 + Math.sin(a) * 74), ey = 118 + Math.cos(a) * 74, b = a + 0.18 + wave(t, 0.9, ph + 0.1) * 0.22 * up, wx = ex + d * Math.sin(b) * 82, wy = ey + Math.cos(b) * 82; k.paper(g, limb([[ex, ey, 14], [wx, wy, 10]]), skins[i], { shadow: 0, edge: 0.1 }); for (const f of [-0.5, -0.2, 0.08, 0.36]) k.paper(g, limb([[wx, wy, 9], [wx + d * Math.sin(b + f) * 32, wy + Math.cos(b + f) * 32, 4.6]]), skins[i], { shadow: 0, edge: 0.1 }); k.paper(g, limb([[d * 70, 112, 26], [ex, ey, 19]]), tops[i], { shadow: 0, edge: 0, grain: 0 }); };
        neck(g, skins[i]); k.paper(g, shape([[-20, 72, 1], [0, 90], [20, 72, 1], [62, 86], [88, 108], [88, 320, 1], [-88, 320, 1], [-88, 108], [-62, 86]]), tops[i], { shadow: 3, edge: 0.14, to: darker(tops[i], 0.5), dir: [-80, 90, 80, 240] });
        arm(-1, i * 0.27); arm(1, i * 0.27 + 0.4);
        if (i % 2) k.paper(g, shape([[0, -68], [36, -56], [48, -18], [46, 40], [30, 62], [-30, 62], [-46, 40], [-48, -18], [-36, -56]]), '#1F2129', { shadow: 0, edge: 0 });
        at(g, 0, 0, 1, wave(t, 0.9, i * 0.3) * 0.08, () => {
          k.paper(g, shape([[0, -56], [30, -44], [35, -8], [24, 32], [0, 48], [-24, 32], [-35, -8], [-30, -44]]), skins[i], { shadow: 3, edge: 0 });
          for (const s of [-1, 1]) k.line(g, [[s * 8, -4], [s * 15, -8], [s * 22, -4]], '#241C20', 3); const m = 4 + 9 * up; k.paper(g, shape([[-13, 18, 1], [0, 21], [13, 18, 1], [8, 18 + m], [-8, 18 + m]]), '#5A2226', { shadow: 0, edge: 0 });
          k.paper(g, i % 2 ? shape([[0, -50, 1], [-20, -36], [-36, 4], [-44, -10], [-34, -52], [0, -68], [34, -52], [44, -10], [36, 4], [20, -36]]) : shape([[-37, -10, 1], [-32, -28], [0, -36], [30, -30], [37, -10, 1], [46, -34], [28, -66], [-10, -72], [-42, -52]]), '#1F2129', { shadow: 2, edge: 0.1 });
        });
      }), { tint: ['#0D2E3A', 0.36], rim: [[0, -5, '#FFC98A', 0.95, 2], [-3, -2, '#FFB27A', 0.5, 2]], shadow: 8 });
    };
    const neck = (g, s) => k.paper(g, rect(-16, 30, 32, 62, 8), darker(s, 0.25), { shadow: 0, edge: 0 });
    const lamp = (c, x, l, a) => at(c, x, -10, 1, a, () => { k.line(c, [[0, 0], [0, l]], '#0B2730', 3); k.paper(c, shape([[-40, l + 34, 1], [-24, l + 8], [0, l - 4], [24, l + 8], [40, l + 34, 1]]), C.coral, { shadow: 9, edge: 0.4, to: C.brick, dir: [-40, 0, 40, 0] }); k.paper(c, oval(0, l + 36, 15, 11), '#FFF3CE', { shadow: 0, edge: 0 }); k.glow(c, 0, l + 46, 200, GOLD, 0.55); });
    const tray = k.layer((c) => {
      k.paper(c, rect(-40, 800, 640, 200, 2), '#8C3B34', { shadow: 18, edge: 0.5, to: '#3F2228', dir: [0, 800, 0, 960] });
      k.paper(c, shape([[214, 806], [506, 806], [530, 818], [556, 900], [540, 916], [180, 916], [168, 900], [198, 816]]), '#B3C1BC', { shadow: 12, edge: 0.7, to: '#64868A', dir: [520, 800, 200, 920] });
      const well = (p) => k.paper(c, p, '#7F9C9C', { shadow: 0, edge: 0.4, to: '#BFCBC4', dir: [500, 800, 200, 910] });
      well(shape([[222, 818], [336, 818], [338, 852], [212, 852]])); well(shape([[352, 818], [500, 818], [510, 852], [354, 852]])); well(shape([[206, 864], [364, 864], [366, 902], [194, 902]])); well(shape([[380, 864], [514, 864], [528, 902], [382, 902]]));
      const r = rng(4); for (let i = 0; i < 34; i++) { const x = 226 + r() * 110, y = 842 - r() * 34 * (1 - Math.abs(x - 281) / 70); k.paper(c, shape([[x - 13, y], [x - 3, y - 8], [x + 12, y - 2], [x + 4, y + 7]]), mix('#C9D3A0', '#8FAA7C', r()), { shadow: 3, edge: 0.4, edgeWidth: 1 }); }
      k.paper(c, shape([[366, 844], [380, 818], [430, 800], [478, 818], [494, 846]]), '#F6EBD0', { shadow: 5, edge: 0.5 }); k.paper(c, oval(286, 884, 66, 13), '#D9B25A', { shadow: 0, edge: 0.4 }); k.paper(c, oval(452, 880, 50, 16), '#E8C48E', { shadow: 5, edge: 0.4 }); for (const x of [430, 452, 474]) k.paper(c, oval(x, 878, 5, 3), '#A36A3A', { shadow: 0, edge: 0 });
    });
    const skin = SKIN.tan;
    return (c, t) => {
      const win = ramp(t, 5.8, 6.3), nod = wave(t, 0.8) * 0.018 + wave(t, 2.1) * 0.02, slide = settle(t, 3.1, 4.3), bounce = Math.abs(wave(t, 0.9)) * win * 12;
      cam(c, 1.02 + 0.03 * win, 230, 560, () => {
        k.put(c, room); lamp(c, 92, 62, wave(t, 4.2) * 0.03); lamp(c, 312, 38, wave(t, 3.8, 0.3) * 0.03); lamp(c, 490, 74, wave(t, 4.5, 0.6) * 0.03);
        k.glow(c, 330, 420, 360, GOLD, 0.16 + 0.24 * win);
        pal(c, 500, 500, 0.8, 0, t); pal(c, 366, 478, 0.78, 1, t); pal(c, 432, 578, 0.98, 2, t); pal(c, 552, 640, 1.04, 3, t);
        if (win > 0) { const r = rng(77); for (let i = 0; i < 26; i++) { const x = r() * 540, v = 0.35 + r() * 0.3, y = (cycle(r() + (t - 5.8) * v)) * 900 - 60, s = 5 + r() * 6; at(c, x + wave(t, 1.6, r()) * 14, y, 1, t * 3 + i, () => k.paper(c, rect(-s, -s / 2, s * 2, s * (0.4 + 0.6 * Math.abs(wave(t, 0.8, r()))), 1), [C.coral, C.butter, C.pistachio, C.cream][i % 4], { shadow: 3, edge: 0, grain: 0 })); } }
        k.put(c, tray);
        const jx = lerp(690, 478, slide); at(c, jx, 812, 0.78, (1 - slide) * 0.12, () => { jar(k, c); at(c, 0, -164, 1, 0, () => lid(k, c)); }); k.glow(c, jx, 740, 190, GOLD, 0.5 * slide);
        bust(k, c, {
          x: 150, y: 470 - bounce, s: 2.12, nod: -0.08 + nod - win * 0.07, skin, coat: C.butter, coatTo: '#B4633F', breath: wave(t, 1.6) * 1.6, rim: [[5, -5, '#FFD79A', 0.95, 2.2], [-3, -5, '#FFB27A', 0.45, 2.4]],
          hair: (g) => { hair.tail(k, g, { swing: wave(t, 0.9) * 5 + win * wave(t, 0.45) * 8 }); k.line(g, [[24, -32], [20, -20], [22, -8]], '#1F2129', 1.8); c.lineWidth = 2; g.save(); g.strokeStyle = '#3A2A2C'; g.lineWidth = 2.2; g.beginPath(); g.roundRect(23, -13, 19, 17, 7); g.moveTo(23, -8); g.lineTo(-4, -9); g.stroke(); g.restore(); k.soft(g, rect(24, -12, 17, 15, 6), '#FFF6E6', 0.3, 1, 'screen'); },
          over: (g) => { k.line(g, [[12, 74], [-6, 84], [-30, 72]], C.coral, 5); for (let i = 0; i < 4; i++) k.paper(g, rect(-110, 118 + i * 30, 156, 9, 2), fade(C.coral, 0.75), { shadow: 0, edge: 0 }); },
        });
        // The spoon is a microphone.
        const mx = 286 + wave(t, 1.6) * 2, my = 560 - bounce + wave(t, 0.8) * 2;
        k.figure(c, (g) => {
          at(g, mx + 6, my + 74, 0.86, -Math.PI / 2 + 0.34, () => { k.paper(g, limb([[-20, 0, 24], [-130, 6, 34], [-280, 30, 44], [-470, 90, 60]]), C.butter, { shadow: 0, edge: 0.2, to: '#B4633F', dir: [0, -40, 0, 50] }); k.paper(g, limb([[20, 0, 17], [-34, 2, 22]]), skin, { shadow: 0, edge: 0 }); });
          at(g, mx, my, 1, 0.22, () => { k.paper(g, limb([[0, 78, 5], [0, 20, 4.4], [0, -34, 5.4]]), '#D5DDD2', { shadow: 4, edge: 0.6 }); k.paper(g, oval(0, -58, 19, 29), '#DCE3D8', { shadow: 5, edge: 0.7, to: '#7E9C9C', dir: [16, -80, -14, -30] }); k.paper(g, oval(1, -57, 12.5, 21), '#8FA9A6', { shadow: 0, edge: 0.3 }); });
          at(g, mx - 44, my + 22, 0.82, 0.12, () => { wrap.front(k, g, skin, 22); }); at(g, mx - 30, my - 6, 0.8, 0.1, () => k.paper(g, limb([[6, 2, 12], [30, -10, 11], [44, -26, 8.6]]), skin, { shadow: 4, edge: 0.2 }));
        }, { rim: [[4, -4, '#FFD79A', 0.8, 2]], shadow: 12 });
      });
    };
  },
};

films['mess-food-rescue/03'] = {
  poster: 7.35,
  make(k) {
    const sari = '#F4796B', skin = SKIN.brown;
    const room = k.layer((c) => {
      k.sky(c, '#174A55', '#21606A', '#2B6D74'); for (let i = 0; i < 40; i++) { const x = 20 + (i % 8) * 72 + (((i / 8) | 0) % 2) * 36, y = 24 + ((i / 8) | 0) * 62; at(c, x, y, 1, 0, () => { for (let j = 0; j < 4; j++) k.paper(c, oval(Math.cos(j * 1.57) * 7, Math.sin(j * 1.57) * 7, 5, 3, j * 1.57), fade('#7FB0A8', 0.4), { shadow: 0, edge: 0 }); }); }
      k.glow(c, 470, 60, 460, GOLD, 0.55);
    });
    const trunkBack = k.layer((c) => {
      // Lid, lined with old flowered cloth.
      k.paper(c, shape([[62, 130, 1], [478, 130, 1], [500, 366, 1], [40, 366, 1]]), '#2F6C73', { shadow: 18, edge: 0.5, to: '#174A55', dir: [500, 130, 40, 360] });
      const lin = shape([[82, 148, 1], [458, 148, 1], [476, 352, 1], [64, 352, 1]]); k.paper(c, lin, '#F2C79A', { shadow: 0, edge: 0.4, to: '#B9705A', dir: [470, 150, 70, 350] });
      c.save(); c.clip(lin); for (let i = 0; i < 48; i++) { const x = 70 + (i % 8) * 54 + (((i / 8) | 0) % 2) * 27, y = 164 + ((i / 8) | 0) * 38; for (let j = 0; j < 5; j++) k.paper(c, oval(x + Math.cos(j * 1.256) * 6, y + Math.sin(j * 1.256) * 6, 4.6), fade(i % 2 ? C.coral : '#7FA06C', 0.75), { shadow: 0, edge: 0, grain: 0 }); k.paper(c, oval(x, y, 2.6), C.butter, { shadow: 0, edge: 0, grain: 0 }); } c.restore();
      k.soft(c, rect(50, 330, 440, 50), '#1A1D24', 0.5, 12);
      k.paper(c, shape([[40, 366, 1], [500, 366, 1], [520, 440, 1], [20, 440, 1]]), '#0D2B35', { shadow: 0, edge: 0 });
    });
    const shirts = k.layer((c) => {
      const pile = (x, w, cols, y0) => cols.forEach((col, i) => { const y = y0 - i * 21; k.paper(c, shape([[x, y + 22], [x + 3, y + 3], [x + 14, y], [x + w - 14, y - 2], [x + w - 2, y + 4], [x + w, y + 22]]), col, { shadow: 6, edge: 0.45, to: darker(col, 0.4), dir: [x + w, 0, x, 0] }); k.line(c, [[x + 8, y + 12], [x + w * 0.5, y + 14], [x + w - 8, y + 11]], darker(col, 0.45), 1.6, 0.5); });
      pile(40, 140, ['#7FA69A', C.cream, '#D88A62', C.pistachio, '#F2D9A8'], 436); pile(366, 136, [C.cream, '#3E7C80', C.butter, '#C95F55'], 436);
      k.paper(c, shape([[390, 372, 1], [420, 352], [434, 366], [448, 352], [480, 370, 1], [474, 384, 1], [396, 384, 1]]), '#DB7468', { shadow: 4, edge: 0.5 });
    });
    const trunkFront = k.layer((c) => {
      k.paper(c, shape([[20, 432, 1], [520, 432, 1], [508, 640, 1], [32, 640, 1]]), '#2A6871', { shadow: 16, edge: 0.6, to: '#143F4A', dir: [520, 440, 30, 640] });
      k.paper(c, rect(16, 424, 508, 20, 4), '#4B8686', { shadow: 6, edge: 0.6 });
      for (const x of [86, 440]) { k.paper(c, rect(x, 436, 20, 200, 2), '#D9A25C', { shadow: 5, edge: 0.5, to: '#8F5C3A', dir: [0, 430, 0, 640] }); for (const y of [460, 540, 618]) k.paper(c, oval(x + 10, y, 4), '#FFE3A8', { shadow: 2, edge: 0, grain: 0 }); }
      k.paper(c, rect(242, 430, 56, 58, 6), '#E3B069', { shadow: 7, edge: 0.6, to: '#94603B', dir: [298, 430, 242, 490] }); k.paper(c, oval(270, 462, 7), '#2A1D1C', { shadow: 0, edge: 0 }); k.paper(c, rect(267, 462, 6, 16, 2), '#2A1D1C', { shadow: 0, edge: 0 });
    });
    const table = k.layer((c) => { k.paper(c, rect(-40, 632, 640, 400, 2), '#A5583F', { shadow: 16, edge: 0.5, to: '#4C2A2C', dir: [540, 630, 0, 960] }); for (let i = 0; i < 5; i++) k.line(c, [[-20, 690 + i * 62], [200, 686 + i * 62], [380, 694 + i * 62], [560, 688 + i * 62]], '#4C2A2C', 2.5, 0.4);
      k.paper(c, cut([44, 690], [150, 672], [172, 722], [62, 742]), '#D8CDB6', { shadow: 6, edge: 0.4 }); k.paper(c, cut([40, 684], [146, 666], [166, 712], [58, 732]), '#EDE2CB', { shadow: 6, edge: 0.5 }); for (let i = 0; i < 5; i++) k.line(c, [[60 + i * 3, 692 + i * 8], [140 + i * 3, 679 + i * 8]], '#4A5354', i ? 2.4 : 5, 0.45);
      k.paper(c, oval(452, 694, 30, 28), '#E3B069', { shadow: 10, edge: 0.4, to: '#94603B', dir: [480, 670, 430, 720] }); for (let i = 0; i < 6; i++) { k.line(c, [[425 + i * 3, 680 + i * 6], [450, 672 + i * 7], [479 - i * 2, 690 + i * 5]], '#8F5C3A', 1.6, 0.6); } k.line(c, [[430, 716], [400, 728], [380, 716], [352, 730]], '#D9A25C', 3);
    });
    const X = 270, Y = 868;
    /** A cloth flap that folds from lying flat to lying across the jar. s: side, u: 0 flat, 1 folded. */
    const flap = (c, s, u, col, deco) => {
      const top = Y - 214, x = (a, b) => X + s * lerp(a, b, u), p = shape([[X + s * 58, Y + 10, 1], [x(210, -40), lerp(Y + 24, Y + 4, u), 1], [x(222, -58), lerp(Y - 70, Y - 110, u)], [x(200, -34), lerp(Y - 118, top + 16, u), 1], [X + s * lerp(74, 50, u), lerp(Y - 96, top, u), 1], [X + s * 70, Y - 60]]);
      k.paper(c, p, col, { shadow: 11, edge: 0.5, to: darker(col, 0.32), dir: [X + 200, 0, X - 200, 0] }); c.save(); c.clip(p); deco(c, s, u); c.restore();
    };
    const news = (c, s, u) => { const r = rng(s + 5); c.save(); c.translate(X + s * lerp(140, 10, u), Y - 60); c.transform(1, 0.05 * s, 0, 1, 0, 0); for (let i = 0; i < 15; i++) for (const q of [-1, 1]) k.paper(c, rect(q * 38 - 32, -160 + i * 15, 40 + r() * 24, i % 6 === 0 ? 8 : 4, 1), fade('#4A5354', i % 6 === 0 ? 0.6 : 0.34), { shadow: 0, edge: 0, grain: 0 }); c.restore(); };
    const towelDeco = (c, s, u) => { for (let i = 0; i < 4; i++) k.paper(c, rect(X + s * lerp(120, -10, u) - 150, Y - 190 + i * 54, 300, i % 2 ? 7 : 16, 1), fade(i % 2 ? C.cream : '#4F8A6C', 0.8), { shadow: 0, edge: 0, grain: 0 }); };
    const bundle = (c, x, y, s, a) => at(c, x, y, s, a, () => {
      const p = shape([[-70, 0, 1], [70, 0, 1], [80, -40], [76, -140], [48, -188], [18, -202], [-18, -202], [-50, -188], [-76, -140], [-80, -40]]);
      k.paper(c, p, C.pistachio, { shadow: 16, edge: 0.5, to: '#4F8370', dir: [80, 0, -80, 0] }); c.save(); c.clip(p); for (const [yy, h, col] of [[-40, 16, '#4F8A6C'], [-60, 7, C.cream], [-136, 16, '#4F8A6C'], [-156, 7, C.cream]]) k.paper(c, shape([[-90, yy + 6], [0, yy + 14], [90, yy + 6], [90, yy + 6 + h], [0, yy + 14 + h], [-90, yy + 6 + h]]), fade(col, 0.85), { shadow: 0, edge: 0, grain: 0 }); c.restore();
      k.line(c, [[-6, -198], [-30, -120], [-26, -10]], '#3F6F5E', 2.5, 0.5); k.line(c, [[8, -198], [40, -130], [38, -20]], '#3F6F5E', 2.5, 0.4);
      for (const d of [-1, 1]) k.paper(c, shape([[0, -200], [d * 22, -224], [d * 62, -236], [d * 58, -206], [d * 26, -192]]), lighter(C.pistachio, 0.12), { shadow: 7, edge: 0.5, to: '#5E9478', dir: [40, 0, -40, 0] });
      k.paper(c, oval(0, -202, 17, 14), C.pistachio, { shadow: 6, edge: 0.5 });
    });
    /** Our own hands, coming up from the bottom corners. */
    const mine = (c, s, x, y, rot) => at(c, x, y, 1.18, rot, () => {
      k.paper(c, limb([[-54, 2, 27], [-190, 8, 44], [-380, 6, 62]]), sari, { shadow: 10, edge: 0.3, to: '#7E3436', dir: [0, -50, 0, 60] }); k.paper(c, limb([[-50, -26, 4], [-50, 0, 5], [-50, 28, 4]]), C.butter, { shadow: 3, edge: 0.4 });
      k.paper(c, limb([[2, 0, 17.5], [-30, 1, 19.5], [-58, 2, 21]]), skin, { shadow: 4, edge: 0.14 }); for (const [i, col] of [C.butter, '#C7443E', C.butter, '#4F8A6C'].entries()) k.paper(c, limb([[-20 - i * 7, -21, 2.6], [-17 - i * 7, 0, 2.8], [-20 - i * 7, 22, 2.6]]), col, { shadow: 2.5, edge: 0.5, edgeWidth: 1 });
      flat(k, c, skin);
    }, s < 0 ? 1 : -1);
    return (c, t) => {
      const n1 = ramp(t, 0.5, 1.3), n2 = ramp(t, 1.2, 2.0), w1 = ramp(t, 3.2, 4.0), w2 = ramp(t, 3.9, 4.7), towelIn = ramp(t, 2.4, 3.1), tied = ramp(t, 4.9, 5.5), lift = ramp(t, 5.8, 6.9), inTo = ramp(t, 6.7, 7.3), pat = inOut(t, 7.6, 7.85, 7.9, 8.1) + inOut(t, 8.1, 8.3, 8.35, 8.55);
      cam(c, 1 + 0.04 * ramp(t, 5.8, 8.6), 270, 420, () => {
        k.put(c, room); k.put(c, trunkBack);
        const bx = 270, by = lerp(Y + 6, 420, lift) - Math.sin(lift * Math.PI) * 50 + inTo * 74, bs = lerp(1, 0.78, lift);
        const wrapped = t > 5.2;
        if (wrapped && lift > 0.6) bundle(c, bx, by, bs, Math.sin(lift * Math.PI) * 0.04);
        k.put(c, shirts); k.put(c, trunkFront); k.put(c, table);
        k.soft(c, oval(X, Y + 12, 120, 20), '#1A0F16', 0.7 * (1 - lift), 10);
        if (!wrapped) {
          const done = n2 >= 1;
          if (towelIn > 0) { c.save(); c.translate(0, (1 - towelIn) * 200); k.paper(c, shape([[60, 838, 1], [480, 834, 1], [500, 912, 1], [40, 916, 1]]), C.pistachio, { shadow: 7, edge: 0.5, to: '#5E9478', dir: [500, 0, 40, 0] }); c.restore(); }
          if (!done) k.paper(c, shape([[214, 836, 1], [326, 836, 1], [340, 890, 1], [200, 890, 1]]), '#EDE2CB', { shadow: 5, edge: 0.4 });
          at(c, X, Y, 1.05, 0, () => { jar(k, c); at(c, 0, -164, 1, 0, () => lid(k, c)); });
          flap(c, -1, n1, '#EDE2CB', news); flap(c, 1, n2, '#F5EBD4', news);
          if (n2 > 0.9) k.paper(c, shape([[X - 44, Y - 206, 1], [X - 30, Y - 244], [X - 6, Y - 226], [X + 14, Y - 250], [X + 44, Y - 206, 1]]), '#E3D7BE', { shadow: 6, edge: 0.5 });
          if (towelIn > 0.98 || w1 > 0) { flap(c, -1, w1, C.pistachio, towelDeco); flap(c, 1, w2, '#B7D3A6', towelDeco); }
          if (tied > 0) { c.save(); c.globalAlpha = ramp(t, 4.95, 5.2); bundle(c, X, Y + 6, 1, 0); c.restore(); }
        } else if (lift <= 0.6) bundle(c, bx, by, bs, Math.sin(lift * Math.PI) * 0.04);
        // Where each hand is, and when.
        const path = (keys) => { let i = keys.findIndex((q, n) => t < (keys[n + 1]?.[0] ?? 99)); if (i < 0) i = 0; const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], u = b === a ? 0 : ramp(t, a[0], b[0]); return [1, 2, 3].map((q) => lerp(a[q], b[q], u)); };
        const L = path([[-1, 70, 960, -0.75], [0.4, 84, 868, -0.55], [1.3, 190, 818, -0.5], [2.1, 120, 930, -0.7], [2.5, 20, 1080, -0.8], [3.1, 84, 868, -0.55], [4.0, 192, 818, -0.5], [4.6, 176, 800, -0.6], [5.2, 206, 726, -0.7], [5.7, 158, 800, -0.75], [6.9, 172, 420, -1.05], [7.3, 164, 486, -0.9], [7.6, 150, 392, -0.55], [8.7, 150, 400, -0.6], [9.6, 70, 960, -0.75]]);
        const R = path([[-1, 470, 960, 0.75], [1.0, 470, 880, 0.6], [2.0, 350, 806, 0.5], [2.5, 520, 1080, 0.8], [3.7, 460, 872, 0.58], [4.7, 348, 806, 0.5], [5.2, 334, 726, 0.7], [5.7, 382, 800, 0.75], [6.9, 368, 420, 1.05], [7.3, 430, 520, 0.9], [8.7, 470, 800, 0.8], [9.6, 470, 960, 0.75]]);
        mine(c, -1, L[0], L[1] + pat * 14, L[2]); mine(c, 1, R[0], R[1], R[2]);
      });
      k.glow(c, 440, 150, 520, GOLD, 0.22);
    };
  },
};
