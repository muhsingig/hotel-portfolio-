import { W, H, C, TAU, shape, limb, rect, oval, cut, at, fade, mix, ramp, inOut, wave, lerp, rng } from '../lib.js';
import { SKIN, bust, frontBust, walker, hair, flat, forearm } from '../people.js';

export const films = {};

/** Repeats a wide layer sideways for ever. */
export const scroll = (k, c, l, x) => { const o = ((x % l.w) + l.w) % l.w; k.put(c, l, o); k.put(c, l, o - l.w); if (o + l.w < W) k.put(c, l, o + l.w); };
export function clock(k, c, x, y, r, hours, o = {}) {
  k.paper(c, oval(x, y, r * 1.14), o.case ?? C.brick, { shadow: 14, edge: 0.4 });
  k.paper(c, oval(x, y, r), '#FFF1D6', { shadow: 0, edge: 0, to: '#F2CFA0', dir: [x - r, y - r, x + r, y + r] });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, q = i % 3 ? 0.86 : 0.78; k.line(c, [[x + Math.sin(a) * r * 0.92, y - Math.cos(a) * r * 0.92], [x + Math.sin(a) * r * q, y - Math.cos(a) * r * q]], C.ink, i % 3 ? r * 0.03 : r * 0.06, 0.85); }
  const hand = (a, l, w) => k.paper(c, limb([[x - Math.sin(a) * r * 0.14, y + Math.cos(a) * r * 0.14, w], [x + Math.sin(a) * l, y - Math.cos(a) * l, w * 0.6]]), C.ink, { shadow: 3, edge: 0, grain: 0 });
  hand((hours / 12) * TAU, r * 0.52, r * 0.055); hand((hours % 1) * TAU, r * 0.76, r * 0.04);
  k.paper(c, oval(x, y, r * 0.08), C.coral, { shadow: 0, edge: 0 });
}
export const cam = (c, s, fx, fy, fn) => { c.save(); c.translate(fx, fy); c.scale(s, s); c.translate(-fx, -fy); fn(); c.restore(); };

films['four-oclock-face/01'] = {
  poster: 7.6,
  make(k) {
    const skies = [['#6FB0AC', '#F6DDA8', '#FFB184'], ['#58A5A8', '#A9D6C2', '#FFF0C0'], ['#5E9A98', '#E8C08C', '#FFB27A', '#FFD680']].map((s) => k.layer((c) => k.skyAt(c, 236, 690, ...s)));
    const L = 1240;
    const far = k.layer((c) => k.skyline(c, { x0: 0, x1: L - 60, y: 640, h: [60, 190], w: [44, 90], color: '#6F9A97', seed: 3, lit: 0.05, shadow: 4, win: [7, 9] }), 0, 300, L, 560);
    const mid = k.layer((c) => {
      k.skyline(c, { x0: 0, x1: L - 110, y: 730, h: [70, 210], w: [80, 150], color: '#2F6A70', seed: 8, lit: 0.2, shadow: 9, win: [13, 17] });
      const r = rng(4); for (let i = 0; i < 13; i++) { const x = 40 + i * 94, y = 700 + r() * 30, s = 34 + r() * 26; k.line(c, [[x, y + 90], [x, y]], '#27424A', 6); k.paper(c, shape([[x - s, y + 6], [x - s * 0.7, y - s * 0.7], [x, y - s * 1.1], [x + s * 0.8, y - s * 0.6], [x + s, y + 8], [x, y + s * 0.5]]), mix('#3F7A66', C.pistachio, r() * 0.6), { shadow: 7 }); }
    }, 0, 380, L, 480);
    const near = k.layer((c) => { for (const x of [200, 820]) { k.paper(c, rect(x, 150, 17, 800, 2), '#173641', { shadow: 10 }); k.paper(c, rect(x - 60, 262, 140, 9, 2), '#173641', { shadow: 6 }); for (const d of [-48, 0, 64]) k.paper(c, oval(x + d, 256, 6, 8), '#E8D8B8', { shadow: 2 }); } }, 0, 140, L, 800);
    const wall = k.layer((c) => {
      const p = new Path2D(); p.rect(-60, -60, 660, 1100); p.roundRect(44, 236, 452, 520, 46);
      c.save(); c.shadowColor = 'rgba(5,18,26,.6)'; c.shadowBlur = 24; c.shadowOffsetY = 10; c.fillStyle = k.lin(c, 0, 0, 0, H, '#1D535D', '#123F4A', '#0E333E'); c.fill(p, 'evenodd'); c.restore();
      c.save(); c.clip(p, 'evenodd'); k.grain(c, rect(-60, -60, 660, 1100), 0.6); c.restore();
      const f = new Path2D(); f.roundRect(26, 218, 488, 556, 58); f.roundRect(50, 242, 440, 508, 40);
      c.save(); c.shadowColor = 'rgba(5,18,26,.5)'; c.shadowBlur = 14; c.shadowOffsetY = 6; c.fillStyle = k.lin(c, 26, 218, 514, 774, '#4B8686', '#1F545E'); c.fill(f, 'evenodd'); c.restore();
      for (const [x, y] of [[36, 300], [36, 500], [36, 690], [504, 300], [504, 500], [504, 690]]) k.paper(c, oval(x, y, 4), '#8FB3AC', { shadow: 2, grain: 0 });
      k.paper(c, rect(-20, 24, 600, 13, 6), '#7FA6A2', { shadow: 12, edge: 0.5 });
      k.paper(c, rect(-20, 812, 600, 200, 4), '#0F3640', { shadow: 14, edge: 0.2 });
    });
    const bars = k.layer((c) => { for (const y of [352, 640]) k.paper(c, rect(40, y, 460, 10, 5), '#2A626B', { shadow: 8, edge: 0.5 }); });
    const handle = (c, x, a) => at(c, x, 34, 1, a, () => { k.paper(c, rect(-6, -2, 12, 78, 3), '#8C3B34', { shadow: 6 }); const p = new Path2D(); p.moveTo(0, 66); p.lineTo(34, 122); p.lineTo(-34, 122); p.closePath(); c.save(); c.lineWidth = 10; c.lineJoin = 'round'; c.shadowColor = 'rgba(5,18,26,.45)'; c.shadowBlur = 10; c.shadowOffsetY = 5; c.strokeStyle = '#EBD9B8'; c.stroke(p); c.restore(); });
    return (c, t) => {
      const p = ramp(t, 0.9, 6.6), hour = lerp(8, 16, p), x = t + 1;
      const zoom = 1 + 0.13 * ramp(t, 5.6, 8.4), jolt = wave(t, 0.75) * 0.9 + wave(t, 2.1) * 0.8;
      const noon = 1 - Math.abs(p * 2 - 1), rim = mix(mix('#FFE2B0', '#FFB27A', p), '#FFF6E6', noon * 0.5);
      cam(c, zoom, 235, 520, () => {
        k.put(c, skies[0]); k.put(c, skies[1], 0, 0, ramp(p, 0.05, 0.5)); k.put(c, skies[2], 0, 0, ramp(p, 0.66, 0.97));
        const sx = lerp(96, 210, p), sy = 470 - Math.sin(lerp(0.3, 2.75, p)) * 190; k.glow(c, sx, sy, 260, p > 0.6 ? '#FFB27A' : '#FFE9BD', 0.75); k.paper(c, oval(sx, sy, 36), '#FFF4D8', { shadow: 0, edge: 0 });
        scroll(k, c, far, x * 16); scroll(k, c, mid, x * 62);
        k.fill(c, p < 0.5 ? '#FFD9A0' : '#F4796B', 0.24 * (1 - noon), 'soft-light');
        k.glow(c, 120, 640, 330, rim, 0.35);
        scroll(k, c, near, x * 420);
        c.save(); c.translate(0, jolt * 0.6); k.put(c, bars, 0, 0);
        k.put(c, wall); k.beam(c, cut([60, 760], [330, 760], [520, 960], [140, 960]), rim, 0.2 + 0.14 * p, 16);
        for (const [hx, ph] of [[250, 0], [350, 0.16], [450, 0.3]]) handle(c, hx, wave(t, 1.9, ph) * 0.09);
        clock(k, c, 112, 128, 60, hour);
        bust(k, c, {
          x: 352, y: 512 + jolt, s: 2.5, flip: -1, nod: 0.02 + wave(t, 4.5) * 0.012 - 0.05 * ramp(t, 6, 7.4), skin: SKIN.brown, coat: '#EE7566', coatTo: '#6E2F36', breath: wave(t, 3) * 1.6,
          rim: [[-6, -3, rim, 0.95, 2.4], [4, -4, '#5E9A98', 0.3, 3]],
          hair: (g) => { hair.bun(k, g, { flowers: true }); k.paper(g, limb([[-5, 13, 1.5], [-5, 20, 4], [-5, 27, 2.2]]), C.butter, { shadow: 1.5, edge: 0.5, edgeWidth: 1 }); },
          front: (g) => {
            k.paper(g, shape([[16, 72], [36, 92], [46, 128], [36, 170], [20, 210], [2, 262, 1], [-46, 262, 1], [-24, 190], [-2, 150], [6, 116], [-10, 92], [-34, 80], [-22, 70], [-2, 80]]), '#FFD98E', { shadow: 5, edge: 0.3, edgeWidth: 1, to: '#B9744A', dir: [46, 80, -40, 200] });
            for (const l of [[[14, 84], [28, 122], [14, 176], [-8, 250]], [[2, 88], [18, 122], [2, 172], [-22, 250]]]) k.line(g, l, '#A65A3C', 1, 0.5);
          },
        });
        c.restore();
      });
    };
  },
};

films['four-oclock-face/02'] = {
  poster: 4.35,
  make(k) {
    const skies = [['#5FA7A8', '#F6D9A2', '#FFA97C'], ['#4F9FA3', '#A9D3BC', '#FFEFBD'], ['#C48A78', '#F39A78', '#FFB87E', '#FFD680']].map((s) => k.layer((c) => k.skyAt(c, 150, 660, ...s)));
    const city = k.layer((c) => { k.skyline(c, { y: 640, h: [50, 150], w: [50, 100], color: '#6A9B95', seed: 31, lit: 0.06, shadow: 5, win: [8, 10] }); });
    const city2 = k.layer((c) => { k.skyline(c, { y: 730, h: [60, 150], w: [90, 150], color: '#2D6A70', seed: 17, lit: 0.18, shadow: 9, win: [14, 18] }); for (const x of [70, 430]) { k.paper(c, rect(x, 566, 46, 42, 6), '#1D4A53', { shadow: 6 }); k.paper(c, rect(x - 3, 560, 52, 8, 4), '#2F6C73', { shadow: 3 }); } });
    const rail = k.layer((c) => {
      const col = '#123F4A';
      for (let i = 0; i < 9; i++) { const x = 6 + i * 66; k.paper(c, rect(x - 3, 716, 6, 260, 2), col, { shadow: 6 }); c.save(); c.strokeStyle = col; c.lineWidth = 5; c.shadowColor = 'rgba(5,18,26,.4)'; c.shadowBlur = 8; c.shadowOffsetY = 4; c.beginPath(); c.arc(x + 33, 790, 21, 0, TAU); c.moveTo(x + 6, 870); c.quadraticCurveTo(x + 33, 820, x + 60, 870); c.stroke(); c.restore(); }
      k.paper(c, rect(-20, 700, 600, 20, 6), '#1D5560', { shadow: 12, edge: 0.5 });
    });
    const arch = k.layer((c) => {
      const p = new Path2D(); p.rect(-60, -60, 660, 1100); p.moveTo(34, 1040); p.lineTo(34, 330); p.bezierCurveTo(34, 210, 140, 170, 270, 150); p.bezierCurveTo(400, 170, 506, 210, 506, 330); p.lineTo(506, 1040); p.closePath();
      c.save(); c.shadowColor = 'rgba(5,18,26,.55)'; c.shadowBlur = 26; c.shadowOffsetY = 10; c.fillStyle = k.lin(c, 0, 0, 0, H, '#174A55', '#1D5661', '#123F4A'); c.fill(p, 'evenodd'); c.restore();
      c.save(); c.clip(p, 'evenodd'); k.grain(c, rect(-60, -60, 660, 1100), 0.7); c.restore();
      c.save(); c.strokeStyle = fade('#7FB0A8', 0.55); c.lineWidth = 5; c.beginPath(); c.moveTo(24, 960); c.lineTo(24, 328); c.bezierCurveTo(24, 200, 136, 160, 270, 139); c.bezierCurveTo(404, 160, 516, 200, 516, 328); c.lineTo(516, 960); c.stroke(); c.restore();
    });
    const plant = (c, x, y, s, sway) => { for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.14 + 0.12 * i) + sway * (0.5 + (i % 3) * 0.3); at(c, x, y, s, a, () => k.paper(c, shape([[0, 0, 1], [34, -13], [74, -11], [104, 0, 1], [72, 12], [30, 10]]), mix('#4F8A6C', C.pistachio, (i % 3) / 2.4), { shadow: 5, edge: 0.25, to: '#235048', dir: [100, 0, 0, 0] })); } k.paper(c, shape([[x - 34 * s, y - 6, 1], [x + 34 * s, y - 6, 1], [x + 26 * s, y + 70 * s, 1], [x - 26 * s, y + 70 * s, 1]]), C.brick, { shadow: 9, to: '#4E2428', dir: [x - 30, 0, x + 40, 0] }); };
    const skin = SKIN.tan;
    return (c, t) => {
      const p = ramp(t, 0.3, 8.2) * 0.5 + (t + 0.4) / 9.4 * 0.5, noon = Math.max(0, 1 - Math.abs(p * 2 - 1) * 1.35);
      k.put(c, skies[0]); k.put(c, skies[1], 0, 0, ramp(p, 0.12, 0.45)); k.put(c, skies[2], 0, 0, ramp(p, 0.55, 0.88));
      const a = lerp(Math.PI * 1.08, -0.08 * Math.PI, p), sx = 270 + Math.cos(a) * 176, sy = 520 - Math.sin(a) * 160, low = Math.abs(p * 2 - 1);
      const sun = mix('#FFF3CE', p > 0.5 ? '#FFA06C' : '#FFC183', low);
      k.glow(c, sx, sy, 380, sun, 0.8); k.paper(c, oval(sx, sy, 104), sun, { shadow: 0, edge: 0.3 });
      k.put(c, city, 0, 2); k.glow(c, sx, 620, 260, sun, 0.3); k.put(c, city2);
      k.line(c, [[30, 430], [180, 452], [360, 452], [510, 424]], '#1D3F48', 2);
      for (const [x, col, w, l] of [[84, C.coral, 40, 66], [140, C.cream, 34, 52], [408, C.butter, 44, 74], [462, C.pistachio, 34, 56]]) at(c, x, 446 - Math.abs(x - 270) * 0.035, 1, wave(t, 3.4, x / 300) * 0.05, () => k.paper(c, shape([[-w / 2, 0, 1], [w / 2, 0, 1], [w / 2 + wave(t, 2.6, x / 90) * 3, l, 1], [-w / 2 + wave(t, 2.6, x / 90) * 3, l + 3, 1]]), mix(col, C.dusk, 0.2), { shadow: 6 }));
      k.put(c, rail);
      const side = Math.cos(a), br = wave(t, 3.2) * 1.8;
      const pat = Math.max(inOut(t, 3.7, 4.05, 4.2, 4.5), inOut(t, 4.6, 4.9, 5.1, 5.6)), arrive = inOut(t, 2.9, 3.7, 5.3, 6.2);
      const rim = [[side * 6, -5 - noon * 3, mix(sun, '#FFE0A8', 0.4), 0.95, 2.2], [-side * 3, -3, '#FFE9C4', 0.35 + noon * 0.4, 2]];
      frontBust(k, c, {
        x: 270 - pat * 3, y: 560, s: 2.35, tilt: 0.03 + wave(t, 5) * 0.012 - pat * 0.05, skin, coat: C.pistachio, coatTo: '#3F7566', breath: br, rim, dir: side > 0 ? [40, 0, -40, 20] : [-40, 0, 40, 20],
        hairBack: (g) => k.paper(g, shape([[0, -66], [28, -60], [43, -38], [43, -4], [36, 24], [22, 42], [-30, 50], [-42, 24], [-43, -4], [-43, -38], [-28, -60]]), '#1F2129', { shadow: 0, edge: 0 }),
        over: (g) => {
          k.line(g, [[-19, 71], [0, 99], [19, 71]], C.butter, 3.2, 0.9); for (let i = 0; i < 6; i++) k.paper(g, oval(0, 110 + i * 14, 2.4), C.butter, { shadow: 1, edge: 0.4 });
          for (let i = 0; i < 26; i++) { const x = -96 + (i % 9) * 24 + ((i / 9) | 0) * 9, y = 112 + ((i / 9) | 0) * 30; if (Math.abs(x) > 12) k.paper(g, oval(x, y, 2.6, 3.8, 0.5), '#E7F0D2', { shadow: 0, edge: 0, grain: 0 }); }
        },
        face: { lips: '#A64238', lash: 3 },
        hairFront: (g) => {
          const ink = '#1F2129';
          k.paper(g, shape([[0, -52, 1], [-16, -44], [-30, -22], [-35, 6], [-42, 4], [-46, -26], [-32, -58], [0, -68]]), ink, { shadow: 2, edge: 0.08, edgeWidth: 1 }); k.paper(g, shape([[0, -52, 1], [16, -44], [30, -22], [35, 6], [42, 4], [46, -26], [32, -58], [0, -68]]), ink, { shadow: 2, edge: 0.08, edgeWidth: 1 });
          for (const s of [-1, 1]) { k.line(g, [[s * 2, -60], [s * 24, -48], [s * 38, -18]], '#8A6A5C', 0.9, 0.5); k.paper(g, oval(s * 38, 16, 3), C.butter, { shadow: 1, edge: 0.5 }); at(g, s * 38, 19, 1, wave(t, 1.8, s) * 0.08, () => k.paper(g, shape([[-3, 0], [3, 0], [8, 12, 1], [0, 15], [-8, 12, 1]]), C.butter, { shadow: 2, edge: 0.5, edgeWidth: 1, to: '#C98346', dir: [-8, 0, 8, 0] })); }
          k.paper(g, oval(0, -26, 3.6), '#B83E35', { shadow: 0, edge: 0 });
        },
      });
      // Braid over the shoulder.
      k.figure(c, (g) => {
        const X = (u) => 196 - Math.sin(u * 2.6) * 26 + wave(t, 3.2, u * 0.2) * 1.5, Y = (u) => 640 + u * 270 + br, R = (u) => 22 - u * 6 + Math.abs(Math.sin(u * 22)) * 2.6;
        k.paper(g, limb(Array.from({ length: 23 }, (_, i) => [X(i / 22), Y(i / 22), R(i / 22)])), '#20222B', { shadow: 0, edge: 0 });
        for (let i = 0; i < 8; i++) { const u = (i + 0.3) / 8, x = X(u), y = Y(u), w = R(u); k.line(g, [[x - w * 0.95, y - 6], [x - w * 0.1, y + 8], [x + 2, y + 24]], '#8A6A5C', 1.6, 0.55); k.line(g, [[x + w * 0.95, y + 8], [x + w * 0.2, y + 20], [x - 2, y + 36]], '#8A6A5C', 1.6, 0.55); }
        k.paper(g, rect(X(0.97) - 14, Y(0.97), 28, 12, 4), C.coral, { shadow: 3, edge: 0.4 });
      }, { rim: rim.map(([a1, b1, q, z, f]) => [a1 * 0.5, b1 * 0.4, q, z * 0.7, f]), shadow: 9 });
      // Mother's verdict.
      if (arrive > 0) at(c, lerp(660, 412, arrive) - pat * 26, 668 - arrive * 40 + pat * -8, 1.02, Math.PI + 0.32 + pat * 0.06, () => { forearm(k, c, 330, 22, 36, C.coral, { from: -58, to: C.brick, dir: [-60, -30, -60, 40] }); forearm(k, c, 60, 17, 20, SKIN.brown); for (const [i, col] of [C.butter, C.pistachio, C.butter, C.coral].entries()) k.paper(c, rect(-32 - i * 9, -23, 6.4, 46, 3), col, { shadow: 3, edge: 0.5 }); flat(k, c, SKIN.brown); });
      k.put(c, arch);
      plant(c, 62, 838, 1.05, wave(t, 4) * 0.03); plant(c, 492, 862, 0.92, wave(t, 4, 0.4) * 0.03);
      // Ceiling fan, turning slowly and doing very little.
      k.paper(c, rect(264, -20, 12, 70, 3), '#D8C7A4', { shadow: 6 });
      const fa = t * 1.75; const blades = [0, 1, 2].map((i) => fa + (i * TAU) / 3).sort((x, y) => Math.sin(x) - Math.sin(y));
      for (const b of blades) { const X = (r, d) => [270 + Math.cos(b) * r - Math.sin(b) * d, 66 + (Math.sin(b) * r + Math.cos(b) * d) * 0.24]; k.paper(c, shape([[...X(26, -10), 1], X(110, -26), X(238, -24), X(246, 0), X(238, 24), X(110, 24), [...X(26, 10), 1]]), mix('#EBD9B4', '#8E6A4E', 0.35 + Math.sin(b) * 0.3), { shadow: 12, edge: 0.4 }); }
      k.paper(c, oval(270, 62, 38, 19), '#F2E2C0', { shadow: 10, edge: 0.4, to: '#A98760', dir: [240, 50, 300, 80] }); k.paper(c, oval(270, 72, 20, 8), C.brick, { shadow: 3 });
      k.glow(c, sx, sy, 520, sun, 0.16);
    };
  },
};

films['four-oclock-face/03'] = {
  poster: 7.7,
  make(k) {
    const P = 330, lit = '#F4EBC6';
    const ward = k.layer((c) => {
      for (let i = 0; i < 4; i++) {
        const x = i * P + 40; k.paper(c, rect(x, 250, 236, 300, 8), '#0D2F39', { shadow: 12, edge: 0.3 });
        c.save(); c.clip(rect(x + 12, 262, 212, 276, 4)); c.fillStyle = k.lin(c, 0, 262, 0, 540, '#FFF1C9', '#E9D79F', '#A9BE94'); c.fillRect(x, 250, 240, 300); k.grain(c, rect(x, 250, 240, 300), 0.5);
        const d = '#5C7F72';
        if (i === 0) { k.paper(c, rect(x + 20, 450, 190, 24, 8), d, { shadow: 6 }); k.paper(c, shape([[x + 40, 450], [x + 70, 426], [x + 150, 430], [x + 200, 446], [x + 200, 458], [x + 40, 458]]), '#7FA08C', { shadow: 5 }); k.paper(c, oval(x + 46, 436, 17, 15), '#6B5A4C', { shadow: 3 }); k.line(c, [[x + 178, 540], [x + 178, 300]], d, 4); k.paper(c, rect(x + 166, 300, 24, 42, 6), '#F9D6A0', { shadow: 4 }); }
        if (i === 1) { k.paper(c, rect(x + 30, 330, 70, 190, 4), '#7FA08C', { shadow: 6 }); for (let j = 0; j < 4; j++) k.line(c, [[x + 36, 370 + j * 40], [x + 94, 370 + j * 40]], d, 3); k.paper(c, shape([[x + 130, 540], [x + 134, 440], [x + 150, 410], [x + 184, 408], [x + 204, 440], [x + 210, 540]]), d, { shadow: 6 }); k.paper(c, oval(x + 168, 384, 22, 25), '#4B4A46', { shadow: 4 }); }
        if (i === 2) { for (let j = 0; j < 5; j++) k.paper(c, shape([[x + 10 + j * 44, 250, 1], [x + 50 + j * 44, 250, 1], [x + 52 + j * 44, 400], [x + 46 + j * 44, 545, 1], [x + 12 + j * 44, 545, 1]]), j % 2 ? '#B9CDA3' : '#A9C99A', { shadow: 6 }); }
        if (i === 3) { k.paper(c, rect(x + 20, 470, 190, 12, 3), d, { shadow: 6 }); k.paper(c, rect(x + 40, 426, 40, 44, 5), C.coral, { shadow: 4 }); for (let j = 0; j < 4; j++) k.line(c, [[x + 60, 426], [x + 40 + j * 14, 372 - (j % 2) * 16]], '#4F7F63', 4); for (let j = 0; j < 4; j++) k.paper(c, oval(x + 40 + j * 14, 368 - (j % 2) * 16, 10), j % 2 ? C.butter : '#F9A78E', { shadow: 3 }); k.paper(c, oval(x + 160, 330, 28), '#FFF6E6', { shadow: 5 }); k.line(c, [[x + 160, 330], [x + 160, 314]], C.ink, 3); k.line(c, [[x + 160, 330], [x + 150, 338]], C.ink, 3); }
        c.restore();
        k.paper(c, rect(x + 114, 256, 8, 286, 2), '#0D2F39', { shadow: 4 }); k.paper(c, rect(x - 10, 544, 256, 16, 4), '#2F6C73', { shadow: 8, edge: 0.4 });
        k.glow(c, x + 118, 400, 158, lit, 0.3);
      }
    }, 0, 200, P * 4, 420);
    const pool = k.layer((c) => { for (let i = 0; i < 4; i++) { const x = i * P + 40; k.beam(c, cut([x + 20, 800], [x + 216, 800], [x + 196, 960], [x - 10, 960]), lit, 0.36, 12); } }, 0, 760, P * 4, 220);
    const wall = k.layer((c) => { k.sky(c, '#0C2B35', '#164852', '#1B525C'); k.paper(c, rect(-20, 590, 600, 14, 2), '#2F6C73', { shadow: 5 }); k.paper(c, rect(-20, 604, 600, 210, 0), '#1C5862', { shadow: 0, edge: 0 }); k.paper(c, rect(-20, 800, 600, 220, 0), '#0F3742', { shadow: 10, edge: 0.4, to: '#0A2630', dir: [0, 800, 0, 960] }); });
    const tubes = k.layer((c) => { for (let i = 0; i < 3; i++) { const x = i * 440 + 110; k.glow(c, x + 110, 118, 215, '#EAF0CF', 0.5); k.paper(c, rect(x, 96, 220, 16, 4), '#2F6C73', { shadow: 8 }); k.paper(c, rect(x + 10, 110, 200, 9, 4), '#FBF7DD', { shadow: 0, edge: 0 }); } }, 0, 0, 1320, 380);
    const dawn = k.layer((c) => { k.sky(c, '#3F7E84', '#9DBBA4', '#FBD59C', '#FFB27A', '#F4796B'); for (const [x, y, w] of [[-30, 210, 260], [300, 150, 300], [220, 330, 240]]) k.paper(c, shape([[x, y], [x + w * 0.3, y - 20], [x + w * 0.7, y - 14], [x + w, y + 3], [x + w * 0.6, y + 14], [x + w * 0.2, y + 14]]), fade('#FFE3BC', 0.5), { shadow: 0, edge: 0.2 }); });
    const town = k.layer((c) => { k.skyline(c, { y: 760, h: [50, 170], w: [60, 120], color: '#B9785F', vary: 0.3, seed: 6, lit: 0.04, shadow: 6, win: [9, 12] }); });
    const trees = k.layer((c) => { k.paper(c, shape([[-60, 790], [80, 740], [240, 772], [420, 742], [620, 780], [620, 1020, 1], [-60, 1020, 1]]), '#2C5F5C', { shadow: 12 }); const r = rng(8); for (let i = 0; i < 6; i++) { const x = i * 24 - 20, y = 560 + r() * 170; k.paper(c, shape([[x - 60, y + 20], [x - 44, y - 36], [x, y - 60], [x + 46, y - 30], [x + 58, y + 26], [x, y + 50]]), mix('#2C5F5C', C.pistachio, 0.1 + r() * 0.35), { shadow: 9 }); } });
    const skin = SKIN.tan;
    const scrub = '#7FB5A2';
    return (c, t) => {
      const out = ramp(t, 5.7, 6.5);
      if (out < 1) {
        const S = 0.68, ph = t / 1.2, x = -t * 156 - 200;
        cam(c, 1 + 0.03 * ramp(t, 0, 6), 270, 700, () => {
          k.put(c, wall); scroll(k, c, tubes, x * 1.0); scroll(k, c, ward, x); scroll(k, c, pool, x);
          const u = (((270 - x - 158) / P) % 1 + 1) % 1, near = 0.5 + 0.5 * Math.cos(u * TAU);
          k.soft(c, oval(262, 866, 120, 13), '#04161D', 0.7, 8);
          k.figure(c, (g) => at(g, 262, 872, S, 0, () => walker(k, g, {
            phase: ph, stride: 0.33, swing: 0.3, skin, coat: scrub, coatTo: '#386B68', pants: '#5E968A', hem: 70, sleeve: 0.15, shoe: '#EFE6D2', nod: 0.07 + wave(t, 1.2) * 0.012,
            hair: (h) => hair.bun(k, h), face: { ear: true },
            torso: (h, { sh, hy }) => { k.paper(h, rect(8, sh + 66, 22, 30, 3), '#FFF6E6', { shadow: 2 }); k.line(h, [[4, sh - 6], [16, sh + 40], [19, sh + 66]], C.coral, 4); k.line(h, [[-20, hy + 6], [30, hy + 8]], '#2F5F5C', 3, 0.5); },
            holdFar: undefined,
            scarf: (h, { sh, hy }) => { k.paper(h, limb([[-14, sh + 6, 5], [-34, sh + 110, 5], [-40, hy - 6, 5]]), '#6E3A34', { shadow: 3 }); k.paper(h, shape([[-80, hy - 26], [-10, hy - 32], [0, hy + 50], [-14, hy + 66], [-80, hy + 62], [-92, hy + 20]]), C.brick, { shadow: 5, edge: 0.25 }); },
          })), { tint: ['#0B2A35', 0.42 - near * 0.24], rim: [[-1, -5, lit, 0.5 + near * 0.5, 1.8], [4, -3, lit, 0.35 + near * 0.4, 2]] });
        });
      }
      if (out > 0) {
        c.save(); if (out < 1) { c.beginPath(); const w = 640 * out; c.rect(270 - w / 2, -10, w, 1000); c.clip(); }
        const rise = ramp(t, 5.8, 9), sun = [372, 600 - rise * 96];
        cam(c, 1.06 - rise * 0.05, 270, 520, () => {
          k.put(c, dawn); k.glow(c, ...sun, 430, '#FFE2A8', 0.85); k.paper(c, oval(...sun, 74), '#FFF3D2', { shadow: 0, edge: 0 });
          for (let i = 0; i < 5; i++) { const bx = 80 + i * 46 + t * 13, by = 250 + (i % 2) * 26 + i * 9 - t * 5, f = 5 + wave(t, 0.7, i * 0.23) * 5; k.line(c, [[bx - 13, by - f], [bx - 5, by - f * 0.3], [bx, by + 2], [bx + 5, by - f * 0.3], [bx + 13, by - f]], '#24505A', 3); }
          k.put(c, town, -rise * 6); k.glow(c, sun[0], 660, 300, C.apricot, 0.5); k.put(c, trees, -rise * 14);
          bust(k, c, {
            x: 196, y: 560, s: 2.6, nod: -0.05 - rise * 0.05, skin, coat: scrub, coatTo: '#234F55', breath: wave(t, 2.8) * 2.6 - rise * 3, rim: [[7, -4, '#FFE0A6', 1, 2.6], [-3, -4, '#8DB9A8', 0.3, 3]],
            hair: (g) => { hair.bun(k, g); k.line(g, [[28, -40], [38, -26], [36, -10], [40 + wave(t, 1.7) * 2, 0]], '#1F2129', 1.6); k.paper(g, oval(-6, 14, 2.6), C.butter, { shadow: 1, edge: 0.5 }); },
            over: (g) => { k.line(g, [[14, 72], [28, 110], [24, 160]], C.coral, 4); k.paper(g, rect(10, 158, 28, 38, 4), '#FFF6E6', { shadow: 4 }); k.paper(g, oval(24, 172, 7), '#D9A37E', { shadow: 0, edge: 0 }); },
            front: (g) => k.paper(g, limb([[-52, 92, 6], [-46, 140, 6.5], [-30, 260, 6.5]]), C.brick, { shadow: 4, edge: 0.3 }),
          });
        });
        k.glow(c, ...sun, 560, '#FFD9A0', 0.24); c.restore();
        if (out < 1) for (const s of [-1, 1]) { const x = 270 + s * 320 * out; k.beam(c, rect(x - 30, -20, 60, 1000), '#FFE9BD', 0.8 * (1 - out * 0.6), 22); k.paper(c, rect(s > 0 ? x : x - 26, -20, 26, 1000, 0), '#2F6C73', { shadow: 16, edge: 0.5 }); }
      }
    };
  },
};
