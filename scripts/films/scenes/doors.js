import { W, H, C, TAU, shape, limb, rect, oval, cut, at, fade, mix, darker, lighter, ramp, inOut, wave, cycle, lerp, rng } from '../lib.js';
import { SKIN, bust, walker, hair, forearm, wrap, pinch } from '../people.js';
import { cam } from './face.js';

export const films = {};
const GOLD = '#FFC766';

/** An old key with a brass tag. Origin at the top of the ring, hanging down, about 150 long. */
export function key(k, c, o = {}) {
  const a = '#E9B85E', b = '#8F5C3A', tag = o.tag ?? 0;
  const p = new Path2D(); p.ellipse(0, 22, 25, 23, 0, 0, TAU); p.ellipse(0, 22, 14, 12.5, 0, 0, TAU, true);
  k.paper(c, p, a, { shadow: 7, edge: 0.7, to: b, dir: [22, 0, -22, 40] });
  k.paper(c, rect(-9, 43, 18, 9, 3), a, { shadow: 3, edge: 0.6 }); k.paper(c, rect(-5, 48, 10, 98, 3), a, { shadow: 5, edge: 0.7, to: b, dir: [5, 0, -5, 0] });
  k.paper(c, cut([-4, 108], [-31, 108], [-31, 120], [-22, 120], [-22, 126], [-31, 126], [-31, 140], [-4, 140]), a, { shadow: 5, edge: 0.7, to: b, dir: [-4, 100, -31, 140] });
  at(c, 8, 26, 1, -0.95 + tag, () => { k.line(c, [[0, 0], [6, 14], [4, 26]], '#C98A52', 2.4); k.paper(c, oval(5, 52, 27), '#F2CF86', { shadow: 6, edge: 0.7, to: '#A8703F', dir: [28, 30, -20, 76] }); k.paper(c, oval(5, 31, 4), '#5A3634', { shadow: 0, edge: 0, grain: 0 }); c.save(); c.translate(5, 53); c.rotate(0.95 - tag); c.translate(-5, -57); c.strokeStyle = '#4A2A28'; c.lineWidth = 4.4; c.lineCap = 'round'; c.beginPath(); c.arc(5, 49, 7.4, 0, TAU); c.moveTo(12.4, 50); c.quadraticCurveTo(12.4, 63, 2, 67); c.stroke(); c.restore(); });
}

films['nine-doors/01'] = {
  poster: 7.6, bitrate: 314000,
  make(k) {
    const stairs = k.layer((c) => {
      k.sky(c, '#0B2730', '#143F4A', '#1C5059');
      k.paper(c, rect(312, 70, 150, 236, 74), '#0A212A', { shadow: 12, edge: 0.3 }); c.fillStyle = k.lin(c, 0, 80, 0, 300, '#2F6E74', '#7FA69A'); c.fill(rect(322, 80, 130, 216, 64)); k.paper(c, oval(414, 140, 20), '#FFF1D0', { shadow: 0, edge: 0 }); k.paper(c, rect(384, 76, 6, 226, 1), '#0A212A', { shadow: 3 }); k.paper(c, rect(318, 190, 138, 6, 1), '#0A212A', { shadow: 3 });
      k.paper(c, cut([-60, 640], [620, 136], [620, 160], [-60, 664]), '#1F535E', { shadow: 6, edge: 0.15 });
    });
    const front = k.layer((c) => {
      for (let i = 11; i >= 0; i--) { const x = -40 + i * 54, y = 900 - i * 40; k.paper(c, rect(x, y, 700, 500, 0), mix('#7E4A40', '#2A2A33', i / 13), { shadow: 9, edge: 0 }); k.paper(c, rect(x - 6, y - 5, 700, 11, 2), mix('#E09A6E', '#4A4048', i / 12), { shadow: 5, edge: 0.4 }); }
    });
    const rail = k.layer((c) => { for (let i = -1; i < 13; i++) { const x = -20 + i * 54, y = 930 - i * 40; k.paper(c, shape([[x - 4, y - 170], [x + 4, y - 170], [x + 8, y - 120], [x + 3, y - 80], [x + 8, y - 40], [x + 5, y + 90], [x - 5, y + 90], [x - 8, y - 40], [x - 3, y - 80], [x - 8, y - 120]]), '#091E26', { shadow: 5, edge: 0.2 }); } k.paper(c, cut([-60, 796], [620, 292], [620, 316], [-60, 820]), '#4E2C2C', { shadow: 10, edge: 0.5, to: '#1B2A32', dir: [0, 700, 620, 300] }); });
    const doors = k.layer((c) => {
      k.sky(c, '#0A212A', '#123A45', '#0E2F39');
      for (let i = 0; i < 16; i++) k.paper(c, rect(420 - i * 26, 1000 - i * 60, 700, 14, 0), '#1C4F5A', { shadow: 4, edge: 0.1 });
    }, 0, 0, W, H, 3);
    const door = [0, 1].map((on) => k.layer((c) => { k.paper(c, rect(4, 4, 64, 116, 32), on ? '#5A3230' : '#16404B', { shadow: 6, edge: 0.3 }); if (on) { c.fillStyle = k.lin(c, 0, 6, 0, 118, '#FFE2A0', '#F0985A'); c.fill(rect(12, 12, 48, 106, 24)); } else k.paper(c, rect(12, 12, 48, 106, 24), '#0F333D', { shadow: 0, edge: 0.2 }); k.paper(c, oval(52, 70, 2.6), on ? '#7A4236' : '#2F6C73', { shadow: 0, edge: 0, grain: 0 }); }, 0, 0, 74, 124, 1.6));
    const skin = SKIN.tan, coat = '#8C4A3E', paper = '#F2DDB4';
    return (c, t) => {
      const CUT = 3.0;
      if (t < CUT) {
        cam(c, 1.03 + (t + 1) * 0.018, 250, 560, () => {
          const flick = 1 - 0.35 * inOut(t, 1.1, 1.14, 1.18, 1.24);
          k.put(c, stairs); k.beam(c, cut([330, 290], [450, 290], [300, 900], [-60, 900]), '#7FA69A', 0.22, 26);
          k.line(c, [[182, -10], [182, 196]], '#071A21', 3); k.put(c, front);
          k.paper(c, shape([[146, 226, 1], [162, 200], [182, 190], [202, 200], [218, 226, 1]]), C.coral, { shadow: 8, edge: 0.4 }); k.paper(c, oval(182, 230, 12), '#FFF3CE', { shadow: 0, edge: 0 });
          k.glow(c, 182, 240, 420, GOLD, 0.7 * flick); k.beam(c, cut([150, 236], [214, 236], [470, 960], [-90, 960]), '#FF9E4F', 0.3 * flick, 24);
          const open = ramp(t, 0.9, 1.7);
          k.figure(c, (g) => at(g, 208, 744, 0.62, 0, () => walker(k, g, {
            pose: [0.42, 0.72, -0.04, 0.03], skin, coat, coatTo: '#4A2A30', pants: '#1F3C48', hem: 60, sleeve: 0.9, shoe: '#120F14', nod: 0.3 + wave(t, 3) * 0.02, arms: [0.42, 1.32 + open * 0.12, 0.62, 1.15],
            hair: (h) => { hair.short(k, h); k.paper(h, shape([[24, 18, 1], [40, 15.5], [43, 18.4, 1], [36, 21]]), '#24252C', { shadow: 0, edge: 0 }); },
            torso: (h, { sh }) => k.line(h, [[24, sh + 6], [40, sh + 110], [34, sh + 260]], '#4A2A30', 2.4, 0.6),
            scarf: (h, { sh }) => k.paper(h, shape([[-30, sh - 16], [4, sh - 8], [26, sh - 4], [30, sh + 16], [0, sh + 20], [-34, sh + 8]]), C.butter, { shadow: 4, edge: 0.3 }),
          })), { rim: [[-2, -6, '#FFD79A', 0.95 * flick, 2], [5, -2, '#8DB9A8', 0.45, 2]], shadow: 8 });
          at(c, 322, 398, 0.7, -0.12, () => { k.paper(c, rect(-38, -26, 76, 52, 2), paper, { shadow: 7, edge: 0.6 }); k.paper(c, cut([-38, -26], [38, -26], [0, lerp(6, -58, open)]), lighter(paper, 0.3), { shadow: 4, edge: 0.6 }); if (open < 0.4) k.paper(c, oval(0, 2, 7), C.brick, { shadow: 2, edge: 0.4 }); });
          k.glow(c, 322, 390, 90, GOLD, 0.5 * open);
          k.put(c, rail);
        });
      } else {
        const q = t - CUT, rise = ramp(q, 0.3, 2.1), turn = wave(t, 2.8) * 0.09 * (1 - rise * 0.3) + (1 - rise) * 0.2, hush = ramp(q, 3.1, 4.2), kx = 392, ky = lerp(690, 268, rise) + wave(t, 3.4) * 2.5;
        cam(c, 1.02 + 0.04 * ramp(q, 0, 5.5), 330, 380, () => {
          k.put(c, doors, wave(t, 9) * 3 - q * 1.5);
          for (let i = 0; i < 8; i++) { const x = 296 + (i % 2) * 122 + ((i >> 1) % 2) * 12 - q * 1.5, y = 80 + (i >> 1) * 178, on = ramp(q, 3.1 + i * 0.16, 3.25 + i * 0.16); k.put(c, door[0], x, y); k.put(c, door[1], x, y, on); k.glow(c, x + 37, y + 64, 110, GOLD, 0.42 * on); }
          k.beam(c, cut([460, -40], [600, -40], [430, 760], [220, 760]), '#FF9E4F', 0.4, 22); k.beam(c, cut([486, -40], [560, -40], [420, 620], [308, 620]), '#FFE2A8', 0.24, 14);
          const r = rng(4); for (let i = 0; i < 24; i++) { const u = cycle(r() + t * 0.03 * (1 + r())), x = lerp(480, 270, u) + (r() - 0.5) * 130 + wave(t, 4, r()) * 6; k.glow(c, x, u * 680, 5 + r() * 4, '#FFE2A8', 0.65 * Math.sin(u * Math.PI)); }
          bust(k, c, {
            x: 104, y: 432, s: 2.35, nod: lerp(0.3, -0.13, rise) + wave(t, 4) * 0.008, skin, coat, coatTo: '#2A1E28', breath: wave(t, 3) * 2 * (1 - hush * 0.7), rim: [[6, -5, '#FFD79A', 1, 2.6], [3, 7, '#FFB27A', 0.4 * (1 - rise), 4]], tint: ['#0C2A35', 0.2],
            hair: (g) => { hair.short(k, g); k.paper(g, shape([[23, 18.5, 1], [34, 15], [43.4, 17.6, 1], [38, 20.4]]), '#24252C', { shadow: 0, edge: 0 }); },
            over: (g) => k.line(g, [[26, 84], [48, 130], [46, 250]], '#2A1E28', 2.4, 0.6),
            front: (g) => { k.paper(g, shape([[18, 60], [32, 78], [26, 98], [-6, 104], [-40, 92], [-46, 74], [-30, 62], [-10, 74]]), C.butter, { shadow: 5, edge: 0.3, to: '#A5643F', dir: [30, 70, -40, 90] }); k.paper(g, shape([[22, 88], [38, 104], [40, 150], [34, 196, 1], [14, 196, 1], [16, 140], [6, 100]]), '#FFD98E', { shadow: 5, edge: 0.3, to: '#A5643F', dir: [40, 100, 10, 190] }); },
          });
          // Envelope waiting below, held open.
          const ey = 800 + rise * 34; at(c, 300, ey, 1.18, -0.08, () => {
            k.paper(c, cut([-120, -70], [120, -70], [0, -168]), '#E3C393', { shadow: 10, edge: 0.6, to: '#B57F5C', dir: [60, -160, -60, -70] }); k.paper(c, rect(-120, -72, 240, 150, 3), '#C99A6C', { shadow: 12, edge: 0.4 });
            k.paper(c, cut([-120, -72], [0, 22], [-120, 78]), paper, { shadow: 5, edge: 0.5, to: '#C79A72', dir: [0, 0, -120, 0] }); k.paper(c, cut([120, -72], [0, 22], [120, 78]), '#FBE9C6', { shadow: 5, edge: 0.6 }); k.paper(c, cut([-120, 78], [120, 78], [0, -10]), '#F7E2BB', { shadow: 6, edge: 0.6, to: '#D3A77C', dir: [100, 0, -100, 78] });
            k.paper(c, shape([[88, 40], [108, 38], [112, 62], [90, 64]]), fade(C.brick, 0.75), { shadow: 0, edge: 0.3 });
          });
          k.glow(c, 306, ey - 70, 130, GOLD, 0.5 * (1 - rise));
          at(c, 178, ey + 44, 1.24, -0.5, () => { forearm(k, c, 380, 28, 46, coat, { from: -44, to: '#3A2229', dir: [-60, -40, -60, 50] }); k.paper(c, limb([[0, 0, 19], [-52, 2, 22]]), skin, { shadow: 0, edge: 0 }); k.paper(c, limb([[14, -20, 13], [44, -38, 11], [74, -36, 9]]), skin, { shadow: 5, edge: 0.2 }); k.paper(c, shape([[-14, -19], [18, -24], [44, -20], [50, 2], [44, 24], [14, 26], [-14, 18]]), skin, { shadow: 3, edge: 0.14 }); });
          // The key goes up into the light.
          const px = kx + 4, py = ky - 6, place = (fn) => at(c, px, py, 1.12, -1.27, () => { c.translate(-97, 6); fn(); }, 1);
          place(() => { c.scale(1, -1); forearm(k, c, 620, 26, 50, coat, { from: -52, bow: -10, to: '#3A2229', dir: [40, -20, -300, 40] }); k.paper(c, limb([[0, 0, 19], [-60, 2, 22]]), skin, { shadow: 0, edge: 0 }); pinch.back(k, c, skin); });
          at(c, kx, ky, 1.32, turn, () => key(k, c, { tag: wave(t, 2.1) * 0.12 + 0.25 }));
          place(() => { c.scale(1, -1); pinch.front(k, c, skin); });
          const gl = inOut(q, 1.9, 2.2, 2.3, 2.8) + inOut(q, 4.3, 4.5, 4.6, 5); k.glow(c, kx - 6, ky + 50, 60 + gl * 90, '#FFE9BD', 0.35 * rise + gl * 0.6);
          k.glow(c, 430, 60, 460, GOLD, 0.28);
        });
      }
      k.fill(c, '#04141A', Math.max(0, 1 - Math.abs(t - CUT) * 5) * 0.9);
    };
  },
};

films['nine-doors/02'] = {
  poster: 5.1,
  make(k) {
    const night = k.layer((c) => {
      k.skyAt(c, 60, 620, '#0E3340', '#1D5560', '#4F8482', '#C98A72'); k.paper(c, oval(120, 150, 26), '#FFF1D0', { shadow: 0, edge: 0 }); k.glow(c, 120, 150, 130, '#FFE9BD', 0.4);
      k.skyline(c, { y: 640, h: [240, 330], w: [60, 100], color: '#2A636B', seed: 8, lit: 0.04, shadow: 6 });
      // The building across the street: every window dark.
      k.paper(c, rect(150, 176, 300, 560, 2), '#1B4C57', { shadow: 18, edge: 0.3, to: '#123A45', dir: [450, 176, 150, 700] }); k.paper(c, rect(140, 164, 320, 18, 2), '#2F6C73', { shadow: 6, edge: 0.4 }); k.paper(c, rect(390, 128, 40, 38, 3), '#174450', { shadow: 5, edge: 0.3 });
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = 172 + i * 68, y = 206 + j * 104; k.paper(c, rect(x, y, 48, 70, 3), '#0D2F39', { shadow: 5, edge: 0.3 }); k.paper(c, rect(x + 22, y + 2, 4, 66, 0), '#1F535E', { shadow: 0 }); k.paper(c, rect(x - 4, y + 70, 56, 7, 2), '#2F6C73', { shadow: 4, edge: 0.3 }); if ((i * 3 + j) % 5 === 1) k.paper(c, shape([[x - 2, y + 70], [x + 8, y + 56], [x + 26, y + 60], [x + 42, y + 54], [x + 50, y + 70]]), '#2F6E58', { shadow: 3 }); }
    });
    const litWin = k.layer((c) => {
      const x = 308, y = 206; k.paper(c, rect(x, y, 48, 70, 3), '#5A3230', { shadow: 3, edge: 0.5 }); c.fillStyle = k.lin(c, 0, y, 0, y + 70, '#FFEDBE', '#FFB866'); c.fillRect(x + 3, y + 3, 42, 64);
      c.save(); c.clip(rect(x + 3, y + 3, 42, 64, 1)); k.paper(c, shape([[x + 8, y + 72], [x + 10, y + 48], [x + 18, y + 41], [x + 32, y + 41], [x + 40, y + 48], [x + 42, y + 72]]), '#4A2A30', { shadow: 0, edge: 0 }); k.paper(c, oval(x + 25, y + 31, 8.4, 10), '#4A2A30', { shadow: 0, edge: 0 }); c.restore(); k.paper(c, rect(x + 22, y + 2, 4, 66, 0), '#5A3230', { shadow: 0 });
    });
    const room = k.layer((c) => {
      const p = new Path2D(); p.rect(-60, -60, 660, 1100); p.rect(66, 74, 408, 600);
      c.save(); c.shadowColor = 'rgba(5,18,26,.6)'; c.shadowBlur = 22; c.shadowOffsetY = 8; c.fillStyle = k.lin(c, 540, 500, 0, 0, '#A8604A', '#5A3A40', '#1E3A44'); c.fill(p, 'evenodd'); c.restore(); c.save(); c.clip(p, 'evenodd'); k.grain(c, rect(-60, -60, 660, 1100), 0.7); c.restore();
      const f = new Path2D(); f.rect(50, 58, 440, 632); f.rect(68, 76, 404, 596); c.save(); c.shadowColor = 'rgba(5,18,26,.5)'; c.shadowBlur = 12; c.fillStyle = k.lin(c, 490, 600, 50, 60, '#C98358', '#4A3A40'); c.fill(f, 'evenodd'); c.restore();
      k.paper(c, rect(264, 70, 12, 606, 1), '#6E4440', { shadow: 6, edge: 0.4 }); k.paper(c, rect(62, 340, 416, 10, 1), '#6E4440', { shadow: 6, edge: 0.4 }); k.paper(c, rect(34, 676, 472, 20, 3), '#B5714B', { shadow: 12, edge: 0.5 }); k.paper(c, rect(20, 40, 500, 10, 5), '#D9A25C', { shadow: 8, edge: 0.6 });
    });
    const desk = k.layer((c) => {
      k.paper(c, rect(-40, 826, 640, 200, 2), '#A9583F', { shadow: 18, edge: 0.6, to: '#4A2428', dir: [470, 826, 60, 960] });
      k.paper(c, cut([330, 868], [470, 856], [492, 906], [344, 922]), '#EAD3AC', { shadow: 7, edge: 0.6 }); k.paper(c, cut([330, 868], [470, 856], [408, 896]), '#F7E6C4', { shadow: 4, edge: 0.6 });
      k.paper(c, shape([[26, 822, 1], [84, 822, 1], [80, 862], [55, 870], [30, 862]]), '#3E7C80', { shadow: 9, edge: 0.5, to: '#143F4A', dir: [84, 0, 26, 0] });
    });
    const lamp = (c) => { k.paper(c, oval(452, 846, 52, 12), '#2A1B22', { shadow: 9, edge: 0.5 }); k.line(c, [[452, 842], [470, 740], [446, 640], [420, 594]], '#D9A25C', 8); k.line(c, [[453, 842], [471, 740], [447, 640], [421, 594]], '#FFE3A8', 2, 0.6); k.paper(c, shape([[376, 640, 1], [386, 588], [414, 556], [446, 562], [486, 606, 1], [430, 636]]), '#3D7A6C', { shadow: 12, edge: 0.5, to: '#174A55', dir: [400, 640, 460, 560] }); k.paper(c, shape([[380, 640, 1], [430, 636], [484, 608, 1], [452, 634], [410, 648]]), '#FFF3CE', { shadow: 0, edge: 0 }); };
    const curtain = (c, x, w, s, t) => { const n = 7; for (let i = 0; i < n; i++) { const a = x + (i / n) * w * s, b = x + ((i + 1.25) / n) * w * s, v = wave(t, 2.6, i * 0.12) * 3; k.paper(c, shape([[a, 44, 1], [b, 44, 1], [b + v, 380], [b - v, 730, 1], [a - v, 734, 1], [a + v, 380]]), mix('#D0604F', '#7A3038', ((i * 3) % n) / n), { shadow: 9, edge: 0.18, to: '#5A242E', dir: [420, 560, 60, 100] }); k.paper(c, oval((a + b) / 2, 44, 6), '#E8B271', { shadow: 3, edge: 0.5 }); } };
    const skin = SKIN.brown;
    return (c, t) => {
      const on = t < 3.5 ? 0 : t < 3.58 ? 0.8 : t < 3.7 ? 0.2 : 1, notice = ramp(t, 4.3, 5), drop = ramp(t, 4.5, 5.4), pull = ramp(t, 6.4, 8.0), letGo = ramp(t, 8.1, 8.9), br = wave(t, 3) * 1.6;
      cam(c, 1.02 + 0.05 * inOut(t, 3, 5.5, 6.4, 8.4), 332, 330, () => {
        k.put(c, night); if (on) { k.put(c, litWin, 0, 0, on); k.glow(c, 332, 240, 150, GOLD, 0.85 * on); k.beam(c, cut([310, 280], [356, 280], [400, 700], [260, 700]), '#FF9E4F', 0.12 * on, 16); }
        k.put(c, room);
        curtain(c, 40, lerp(74, 298, pull), 1, t); const cw = lerp(66, 176, pull); curtain(c, 504, cw, -1, t);
        k.glow(c, 424, 690, 420, GOLD, 0.8); k.beam(c, cut([384, 640], [482, 610], [600, 960], [150, 960]), '#FFB45E', 0.4, 18);
        k.put(c, desk); k.beam(c, oval(400, 880, 170, 34), '#FFB45E', 0.5, 16);
        k.steam(c, 55, 806, 130, t, 0.3, 8);
        bust(k, c, {
          x: 140, y: 540, s: 2.3, nod: lerp(0.24, -0.06, notice) + wave(t, 4.2) * 0.012, skin, coat: '#3E6F72', coatTo: '#13262F', breath: br, rim: [[5, 5, '#FFD08A', 1, 2.8], [7, -1, '#FFB27A', 0.6, 3], [-3, -5, '#6B9A98', 0.35, 3]],
          hair: (g) => { hair.short(k, g, { color: '#23242B' }); hair.beard(k, g, { color: '#23242B' }); g.save(); g.strokeStyle = '#D9A25C'; g.lineWidth = 1.8; g.beginPath(); g.arc(33, -5, 9, 0, TAU); g.moveTo(24, -7); g.lineTo(-4, -8); g.stroke(); g.restore(); },
          over: (g) => { k.line(g, [[24, 80], [44, 120], [40, 250]], '#13262F', 2.2, 0.6); }, front: (g) => k.paper(g, shape([[14, 66, 1], [34, 88], [30, 104, 1], [2, 92], [-32, 84], [-30, 68], [-8, 78]]), '#5C908C', { shadow: 4, edge: 0.3 }),
        });
        // The letter, lit from the far side, lowered when the window comes on.
        const lx = 300 - drop * 10, ly = 690 + drop * 74 + ramp(t, 5.6, 6.4) * 230 + br, la = -0.14 + drop * 0.34 + wave(t, 3.7) * 0.012;
        const arm2 = (pull > 0 ? ramp(t, 5.8, 6.4) : 0) * (1 - letGo);
        at(c, lx, ly, 1, la, () => {
          const p = shape([[-70, -96, 1], [0, -101], [72, -95, 1], [75, 0], [70, 96, 1], [2, 90], [-72, 97, 1], [-67, 0]]); k.paper(c, p, '#FFEFCB', { shadow: 13, edge: 0.7, to: '#D9A277', dir: [70, 20, -70, -40] });
          for (let i = 0; i < 10; i++) k.line(c, [[-52, -72 + i * 15.5], [-20 + (i % 3) * 5, -74 + i * 15.5], [i === 9 ? -8 : 50 - (i * 17) % 22, -72 + i * 15.5]], '#6B4A3A', 2.2, 0.55); k.line(c, [[-68, 0], [0, -4], [74, 0]], '#C08E6A', 1.4, 0.5);
        });
        const hand = (x, y, r, s = 1.05) => at(c, x, y, s, r, () => { forearm(k, c, 360, 28, 52, '#3E6F72', { from: -44, to: '#13262F', dir: [-40, -30, -200, 50] }); k.paper(c, limb([[0, 0, 18], [-50, 2, 21]]), skin, { shadow: 0, edge: 0 }); k.paper(c, rect(-60, -29, 22, 58, 7), '#5C908C', { shadow: 5, edge: 0.4 }); pinch.back(k, c, skin); pinch.front(k, c, skin); });
        hand(lx - 144, ly + 74 + drop * 8, -0.28);
        if (arm2 > 0) { const ex = 504 - cw, hx = lerp(330, ex + 6, arm2), hy = lerp(960, 560, arm2); at(c, hx, hy, 1.15, -0.92 - pull * 0.26, () => { c.translate(-86, 0); forearm(k, c, 560, 28, 58, '#3E6F72', { from: -44, bow: 14, to: '#13262F', dir: [40, -30, -300, 60] }); k.paper(c, limb([[0, 0, 18], [-50, 2, 21]]), skin, { shadow: 0, edge: 0 }); k.paper(c, rect(-60, -29, 22, 58, 7), '#5C908C', { shadow: 5, edge: 0.4 }); wrap.front(k, c, skin, 26); }); }
        lamp(c); k.glow(c, 430, 650, 210, '#FFE6B8', 0.55);
      });
    };
  },
};

films['nine-doors/03'] = {
  poster: 7.55, bitrate: 312000,
  make(k) {
    const PINS = [[96, 128], [262, 96], [430, 140], [76, 318], [226, 288], [404, 322], [92, 520], [452, 512]], sketch = [
      (c) => { k.paper(c, rect(-19, -30, 38, 66, 19), '#8C3B34', { shadow: 0, edge: 0.3 }); k.paper(c, oval(9, 8, 3), GOLD, { shadow: 0, edge: 0 }); },
      (c) => { c.translate(0, -30); c.scale(0.44, 0.44); key(k, c, {}); },
      (c) => { k.paper(c, rect(-34, -24, 68, 48, 2), '#F2C79A', { shadow: 2, edge: 0.4 }); k.paper(c, cut([-34, -24], [34, -24], [0, 8]), '#FFE3BC', { shadow: 2, edge: 0.5 }); k.paper(c, oval(0, 6, 6), C.brick, { shadow: 0, edge: 0 }); },
      (c) => { k.line(c, [[-38, 26], [-14, 4], [6, 14], [34, -26]], '#3E7C80', 5); k.line(c, [[-30, -22], [0, -8], [38, 20]], '#7FA06C', 4); k.line(c, [[24, -20], [32, -28]], C.coral, 4); k.line(c, [[32, -20], [24, -28]], C.coral, 4); },
      (c) => { k.paper(c, rect(-44, -36, 88, 62, 0), '#16434E', { shadow: 0, edge: 0 }); for (let i = 0; i < 9; i++) k.paper(c, rect(-32 + (i % 3) * 24, -30 + ((i / 3) | 0) * 18, 14, 12, 1), i === 4 ? '#FFD680' : '#0D2F39', { shadow: 0, edge: 0 }); },
      (c) => { k.paper(c, shape([[-34, 0, 1], [0, -20], [34, 0, 1], [0, 18]]), '#FFF6E6', { shadow: 0, edge: 0 }); k.line(c, [[-34, 0], [0, -20], [34, 0]], C.ink, 3); k.line(c, [[-34, 0], [0, 18], [34, 0]], C.ink, 2); k.paper(c, oval(0, -1, 11), '#3E7C80', { shadow: 0, edge: 0 }); k.paper(c, oval(0, -1, 5), C.ink, { shadow: 0, edge: 0 }); },
      (c) => { k.paper(c, shape([[-22, 38], [-20, 12], [0, 2], [20, 12], [22, 38]]), '#4A5A5C', { shadow: 0, edge: 0 }); k.paper(c, oval(0, -12, 13, 16), '#4A5A5C', { shadow: 0, edge: 0 }); },
      (c) => { for (let i = 0; i < 5; i++) k.paper(c, rect(-34 + i * 13, 22 - i * 11, 14, 14 + i * 11, 0), '#8C5D50', { shadow: 0, edge: 0.3 }); },
    ];
    const wall = k.layer((c) => {
      k.sky(c, '#5E4038', '#7A4E40', '#4A3436'); k.paper(c, rect(18, 40, 504, 690, 4), '#A8704A', { shadow: 18, edge: 0.5, to: '#7A4A38', dir: [400, 40, 60, 730] }); const b = rng(3); for (let i = 0; i < 260; i++) { c.fillStyle = fade(b() > 0.5 ? '#6E4232' : '#D09A6A', 0.4); c.beginPath(); c.arc(24 + b() * 492, 46 + b() * 678, 1 + b() * 2, 0, TAU); c.fill(); }
      const fr = new Path2D(); fr.rect(8, 30, 524, 710); fr.rect(26, 48, 488, 674); c.save(); c.shadowColor = 'rgba(5,18,26,.5)'; c.shadowBlur = 12; c.shadowOffsetY = 5; c.fillStyle = '#5A3230'; c.fill(fr, 'evenodd'); c.restore();
      const r = rng(21), scrap = (x, y, w, h, a, col) => at(c, x, y, 1, a, () => { k.paper(c, rect(-w / 2, -h / 2, w, h, 1), col, { shadow: 7, edge: 0.5, to: darker(col, 0.18), dir: [w / 2, -h / 2, -w / 2, h / 2] }); });
      for (const [x, y] of [[170, 190], [340, 210], [170, 420], [330, 440], [300, 590], [180, 600], [470, 420], [50, 420]]) { scrap(x, y, 70 + r() * 26, 60 + r() * 34, (r() - 0.5) * 0.3, ['#DCC7A0', '#C9B48E', '#B9C4AE'][(r() * 3) | 0]); for (let i = 0; i < 4; i++) k.line(c, [[x - 26, y - 16 + i * 10], [x + 24 - ((i * 13) % 20), y - 17 + i * 10]], '#6B5A4C', 2, 0.35); }
      PINS.forEach(([x, y], i) => at(c, x, y + 44, 1, (r() - 0.5) * 0.18, () => { const w = 104 + (i % 3) * 8, h = 110 + (i % 2) * 12; k.paper(c, rect(-w / 2, -h / 2, w, h, 2), i % 3 === 1 ? '#FFE9BD' : '#FFF6E6', { shadow: 10, edge: 0.6, to: '#E3C093', dir: [w / 2, -h / 2, -w / 2, h / 2] }); at(c, 0, 4, 1, 0, () => sketch[i](c)); }));
    });
    const skin = SKIN.light, lampC = [470, 20];
    return (c, t) => {
      const back = ramp(t, 0.6, 2.2), tilt = inOut(t, 3.0, 3.9, 5.4, 6.0), reach = ramp(t, 5.3, 6.1), move = ramp(t, 6.4, 7.3), done = ramp(t, 7.9, 8.8), nodY = inOut(t, 7.5, 7.7, 7.8, 8.05), flick = 1 + wave(t, 1.1) * 0.02;
      const A = [404, 322], B = [226, 288], free = [lerp(A[0], B[0], move), lerp(A[1], B[1], move) - Math.sin(move * Math.PI) * 26], br = wave(t, 3.2) * 1.8;
      cam(c, 1.16 - 0.14 * back + 0.05 * ramp(t, 5.4, 7), 300, 360, () => {
        k.put(c, wall); k.glow(c, ...lampC, 560, GOLD, 0.75 * flick); k.beam(c, cut([410, -30], [540, -30], [560, 800], [-60, 800]), '#FFB45E', 0.26 * flick, 40);
        const str = (a, b, sag = 12) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag]; c.save(); c.shadowColor = 'rgba(5,18,26,.5)'; c.shadowBlur = 5 * k.S; c.shadowOffsetY = 6 * k.S; k.line(c, [a, m, b], '#D9483C', 3.2); c.restore(); };
        for (const [a, b] of [[0, 1], [1, 2], [0, 3], [3, 4], [1, 4], [2, 5], [3, 6], [5, 7]]) str(PINS[a], PINS[b], 6 + ((a * 5 + b * 3) % 9)); str(PINS[6], free, 14 + Math.sin(move * Math.PI) * 30); str(PINS[7], free, 10 + Math.sin(move * Math.PI) * 22);
        const pin = (x, y, col, lift = 0) => { k.soft(c, oval(x + 4, y + 9 + lift, 7, 5), '#1A0F16', 0.6, 3); k.paper(c, oval(x, y - lift, 9), col, { shadow: 3, edge: 0.5, to: darker(col, 0.4), dir: [x + 6, y - 8, x - 6, y + 8] }); k.paper(c, oval(x + 2.6, y - 3 - lift, 2.6), '#FFF6E6', { shadow: 0, edge: 0, grain: 0 }); };
        PINS.forEach(([x, y], i) => pin(x, y, [C.butter, C.pistachio, C.butter, '#3E8C84', C.pistachio, C.butter, '#3E8C84', C.butter][i])); pin(...free, C.coral, inOut(t, 6.2, 6.4, 7.2, 7.4) * 6);
        // Her arm: from the shoulder up to the pin, seen from behind.
        const rest = [470, 960], hx = lerp(rest[0], free[0] + 6, reach * (1 - done)), hy = lerp(rest[1], free[1] + 8, reach * (1 - done)) + nodY * 3, sx = 372, sy = 760, ex = lerp(462, 474, reach) - move * 34 * (1 - done), ey = lerp(900, 590, reach * (1 - done));
        const coat = '#5E9A82', rim = [[5, -6, '#FFD79A', 0.95, 2.6], [-3, -4, '#8DB9A8', 0.25, 3]];
        const armDraw = () => k.figure(c, (g) => { const an = Math.atan2(hy - ey, hx - ex), wx = hx - Math.cos(an) * 84, wy = hy - Math.sin(an) * 84; at(g, hx, hy, 0.86, an + 0.12, () => { g.translate(-96, -6); k.paper(g, limb([[0, 0, 18], [-60, 0, 22]]), skin, { shadow: 0, edge: 0 }); pinch.back(k, g, skin); pinch.front(k, g, skin, { nail: false }); }); k.paper(g, limb([[ex, ey, 34], [lerp(ex, wx, 0.55), lerp(ey, wy, 0.55), 29], [wx - Math.cos(an) * 10, wy - Math.sin(an) * 10, 23]]), coat, { shadow: 0, edge: 0, to: '#2A5A58', dir: [ex + 40, ey - 40, ex - 60, ey + 80] }); k.paper(g, limb([[sx, sy + 30, 54], [ex, ey, 34]]), coat, { shadow: 0, edge: 0, to: '#2A5A58', dir: [ex + 40, ey - 40, sx - 40, sy + 60] }); at(g, wx - Math.cos(an) * 6, wy - Math.sin(an) * 6, 1, an, () => k.paper(g, rect(-10, -27, 17, 54, 7), lighter(coat, 0.18), { shadow: 4, edge: 0.4 })); }, { rim, shadow: 16 });
        if (reach > 0) armDraw();
        k.figure(c, (g) => at(g, 262, 660 + br - back * 10, 2.28, 0, () => {
          k.paper(g, rect(-18, 20, 36, 70, 6), darker(skin, 0.3), { shadow: 0, edge: 0 });
          k.paper(g, shape([[-24, 52], [0, 62], [24, 52], [30, 68], [62, 78], [92, 98], [108, 140], [112, 260, 1], [-112, 260, 1], [-108, 140], [-92, 98], [-62, 78], [-30, 66]]), coat, { shadow: 0, edge: 0, to: '#1F4A4E', dir: [90, 60, -90, 170] }); k.line(g, [[0, 74], [2, 160], [0, 250]], '#1F4A4E', 1.6, 0.6); for (const l of [[[-70, 110], [-60, 150], [-66, 220]], [[72, 112], [60, 152], [66, 220]]]) k.line(g, l, '#1F4A4E', 1.6, 0.5);
        }), { rim, shadow: 18 });
        k.figure(c, (g) => at(g, 262, 650 + br - back * 10 + nodY * 4, 2.28, -tilt * 0.24 + wave(t, 5) * 0.012, () => {
          for (const s of [-1, 1]) k.paper(g, oval(s * 39, 2, 6, 11), skin, { shadow: 2, edge: 0.2 });
          const h = '#20222B'; k.paper(g, shape([[0, -68], [30, -61], [44, -38], [45, -6], [38, 22], [22, 38], [0, 44], [-22, 38], [-38, 22], [-45, -6], [-44, -38], [-30, -61]]), h, { shadow: 2, edge: 0 });
          for (const x of [-34, -20, -6, 8, 22, 34]) k.line(g, [[x * 0.9, 24 - Math.abs(x) * 0.3], [x * 0.95, -16], [x * 0.25 + 3, -52]], '#8A6A5C', 0.9, 0.5);
          k.paper(g, shape([[-20, -58], [-26, -78], [-8, -94], [16, -92], [28, -74], [20, -57], [0, -52]]), h, { shadow: 4, edge: 0.06 }); for (const l of [[[-18, -64], [2, -86], [22, -72]], [[-12, -58], [4, -76], [18, -62]]]) k.line(g, l, '#8A6A5C', 0.9, 0.5);
          k.paper(g, limb([[-34, -88, 2.4], [34, -58, 2.4]]), GOLD, { shadow: 3, edge: 0.5 }); k.paper(g, limb([[-34, -88, 3], [-31, -86.7, 3]]), '#C9554A', { shadow: 1, edge: 0.4 }); k.paper(g, shape([[33, -61, 1], [44, -53.6, 1], [31.6, -56.6, 1]]), '#F2DDB4', { shadow: 1, edge: 0.3 }); k.paper(g, shape([[40, -56.6, 1], [44, -53.6, 1], [39.6, -55, 1]]), C.ink, { shadow: 0, edge: 0 });
        }), { rim, shadow: 12 });
        // Mug of cold tea and a lamp edge, close to us.
        k.paper(c, rect(-40, 912, 640, 100, 2), '#5A2F30', { shadow: 14, edge: 0.5 }); k.paper(c, shape([[52, 838, 1], [118, 838, 1], [114, 906], [104, 916], [66, 916], [56, 906]]), C.coral, { shadow: 10, edge: 0.5, to: C.brick, dir: [118, 0, 52, 0] }); k.paper(c, oval(85, 838, 33, 7), '#F9A28E', { shadow: 0, edge: 0.4 }); k.paper(c, oval(85, 839, 27, 5), '#4A2428', { shadow: 0, edge: 0 }); for (let i = 0; i < 3; i++) k.paper(c, rect(420 - i * 6, 896 - i * 15, 130, 14, 2), ['#3E7C80', C.butter, C.brick][i], { shadow: 6, edge: 0.4 });
      });
    };
  },
};
