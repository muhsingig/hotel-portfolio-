import { W, H, C, TAU, shape, limb, rect, oval, cut, at, fade, mix, darker, lighter, ramp, inOut, settle, wave, lerp, rng } from '../lib.js';
import { SKIN, frontBust, walker, hair, flat, forearm, pinch, turbanFront, beardFront } from '../people.js';
import { cam, scroll } from './face.js';

export const films = {};
const SHIRT = '#FFF3DC', GOLD = '#FFC766';
/** Shirt front for the walker: collar, placket, pocket, cuffs are elsewhere. */
const shirtDetail = (k) => (h, { sh, hy }) => {
  k.paper(h, shape([[-20, sh - 14, 1], [18, sh - 8, 1], [34, sh + 16, 1], [12, sh + 14], [-24, sh + 4]]), '#FFFAEC', { shadow: 3, edge: 0.4 });
  k.line(h, [[24, sh + 14], [42, sh + 90], [48, sh + 150], [40, hy + 30]], '#A98B72', 2, 0.55);
};
/** One long evening street, built once and scrolled. */
export function shopStreet(k, L, seed = 1) {
  return k.layer((c) => {
    const goods = [
      (x) => { for (let j = 0; j < 3; j++) { k.paper(c, rect(x + 16, 560 + j * 58, 178, 8, 2), '#8F5C3A', { shadow: 3 }); for (let i = 0; i < 6; i++) k.paper(c, i % 2 ? shape([[x + 20 + i * 29, 560 + j * 58], [x + 26 + i * 29, 536 + j * 58], [x + 38 + i * 29, 536 + j * 58], [x + 44 + i * 29, 560 + j * 58]]) : oval(x + 32 + i * 29, 549 + j * 58, 11), [C.coral, C.butter, C.brick, C.pistachio][(i + j) % 4], { shadow: 3, edge: 0.3 }); } },
      (x) => { for (let i = 0; i < 3; i++) { const q = x + 40 + i * 62, col = [C.pistachio, C.coral, '#3E7C80'][i]; k.line(c, [[q, 590], [q, 700]], '#6B4A3A', 4); k.paper(c, shape([[q - 22, 500], [q, 490], [q + 22, 500], [q + 19, 560], [q + 30, 640, 1], [q - 30, 640, 1], [q - 19, 560]]), col, { shadow: 6, edge: 0.3, to: darker(col, 0.3), dir: [q - 20, 0, q + 20, 0] }); k.paper(c, oval(q, 482, 6, 7), '#8F5C3A', { shadow: 2 }); } },
      (x) => { for (let i = 0; i < 7; i++) k.line(c, [[x + 24 + i * 27, 500], [x + 24 + i * 27, 540 + (i % 3) * 26]], '#8F5C3A', 2); for (let i = 0; i < 7; i++) k.paper(c, shape([[x + 24 + i * 27, 536 + (i % 3) * 26], [x + 36 + i * 27, 566 + (i % 3) * 26], [x + 24 + i * 27, 580 + (i % 3) * 26], [x + 12 + i * 27, 566 + (i % 3) * 26]]), [C.butter, C.coral, C.cream][i % 3], { shadow: 4, edge: 0.4 }); k.paper(c, rect(x + 20, 650, 170, 60, 4), C.brick, { shadow: 6, edge: 0.3 }); },
    ];
    const n = Math.round(L / 280), cols = [['#2F6C73', C.coral], ['#8C5148', C.butter], ['#3D7A6C', C.cream], ['#27606A', '#E3A95C'], ['#9A5A4C', C.pistachio]];
    for (let i = 0; i < n; i++) {
      const x = i * (L / n), w = L / n, [wall, awn] = cols[(i + seed) % 5], top = 196 + ((i * 37) % 60);
      k.paper(c, rect(x + 1, top, w - 2, 640, 0), wall, { shadow: 0, edge: 0.15, to: darker(wall, 0.35), dir: [0, top, 0, 800] });
      for (let j = 0; j < 2; j++) { const wx = x + 38 + j * 120, on = (i + j) % 3 !== 1; k.paper(c, rect(wx, top + 46, 70, 104, 34), '#0E333E', { shadow: 5, edge: 0.3 }); c.fillStyle = on ? k.lin(c, 0, top + 50, 0, top + 146, '#FFC98A', '#FFE0A0') : '#16434E'; c.fill(rect(wx + 7, top + 53, 56, 90, 28)); k.paper(c, rect(wx + 32, top + 50, 5, 96, 1), '#0E333E', { shadow: 2 }); k.paper(c, rect(wx - 6, top + 148, 82, 9, 2), lighter(wall, 0.25), { shadow: 5 }); }
      k.paper(c, rect(x - 2, top - 12, w + 4, 16, 2), lighter(wall, 0.2), { shadow: 6, edge: 0.4 });
      k.paper(c, rect(x + 22, 462, 212, 252, 4), '#0E333E', { shadow: 8, edge: 0.3 }); c.fillStyle = k.lin(c, 0, 470, 0, 710, '#FFD88C', '#F7A964'); c.fillRect(x + 30, 470, 196, 236);
      c.save(); c.clip(rect(x + 30, 470, 196, 236)); goods[i % 3](x + 24); c.restore();
      for (let j = 0; j < 7; j++) k.paper(c, shape([[x + 20 + j * 31, 418, 1], [x + 51 + j * 31, 418, 1], [x + 47 + j * 33 - 8, 486, 1], [x + 31 + j * 33 - 8, 498], [x + 14 + j * 33 - 8, 486, 1]]), j % 2 ? '#FFF1D6' : awn, { shadow: 7, edge: 0.3, to: darker(j % 2 ? '#FFF1D6' : awn, 0.3), dir: [0, 418, 0, 500] });
      k.glow(c, x + 128, 600, 125, GOLD, 0.45);
    }
  }, 0, 120, L, 720);
}
const pavement = (k) => k.layer((c) => { k.paper(c, rect(-40, 782, 640, 30, 2), '#6E8C88', { shadow: 10, edge: 0.5, to: '#3E6468', dir: [0, 782, 0, 812] }); k.paper(c, rect(-40, 806, 640, 260, 0), '#2B5A62', { shadow: 8, edge: 0.3, to: '#0F3742', dir: [0, 806, 0, 960] }); });

/** A close view of a shirt collar, sleeve and cuff. Used for the button. */
films['one-shirt-five-tuesdays/01'] = {
  poster: 2.05, bitrate: 302000,
  make(k) {
    const L = 1400, street = shopStreet(k, L), pave = pavement(k), skin = SKIN.tan;
    const sky = k.layer((c) => { k.skyAt(c, 0, 420, '#2B6A73', '#8FAE9C', '#FFC08A'); });
    const blurStreet = k.layer((c) => { k.put(c, sky); k.put(c, street, -140, 0); k.put(c, pave); }, 0, 0, W, H, 9);
    const bank = k.layer((c) => {
      k.put(c, sky); k.skyline(c, { y: 500, h: [130, 290], w: [70, 120], color: '#4A7F80', seed: 14, lit: 0.2, shadow: 6 });
      k.paper(c, cut([30, 330], [310, 210], [590, 330]), '#D9A77E', { shadow: 14, edge: 0.5, to: '#A86A55', dir: [300, 210, 300, 330] }); k.paper(c, cut([96, 316], [310, 226], [524, 316]), '#B77F66', { shadow: 0, edge: 0.3 }); k.paper(c, oval(310, 288, 22), GOLD, { shadow: 5, edge: 0.6, to: '#C07A3E', dir: [295, 270, 325, 305] }); k.paper(c, oval(310, 288, 14), '#F2B95C', { shadow: 0, edge: 0.4 });
      k.paper(c, rect(40, 326, 540, 34, 2), '#E3B48A', { shadow: 10, edge: 0.5 }); k.paper(c, rect(60, 360, 500, 440, 0), '#6E3D3C', { shadow: 0, edge: 0 });
      k.paper(c, rect(250, 470, 120, 330, 4), '#2A1B22', { shadow: 0 }); c.fillStyle = k.lin(c, 0, 476, 0, 800, '#FFD88C', '#F0985A'); c.fillRect(258, 478, 104, 330); k.paper(c, rect(307, 478, 6, 330, 0), '#5A3230', { shadow: 3 }); k.glow(c, 310, 640, 260, GOLD, 0.5);
      for (const x of [66, 170, 400, 504]) { k.paper(c, rect(x, 372, 48, 420, 3), '#E6BA92', { shadow: 12, edge: 0.4, to: '#9C5F50', dir: [x + 48, 0, x, 0] }); for (let i = 1; i < 4; i++) k.line(c, [[x + i * 12, 380], [x + i * 12, 780]], '#9C5F50', 2, 0.4); k.paper(c, rect(x - 7, 360, 62, 18, 3), '#F0CBA2', { shadow: 6, edge: 0.5 }); }
      k.paper(c, rect(-20, 772, 620, 14, 2), '#C08E72', { shadow: 6, edge: 0.5 }); k.put(c, pave);
    });
    const look = (t) => ({ bulk: 1.85, skin, coat: SHIRT, coatTo: '#D9B592', pants: '#27424E', hem: 30, sleeve: 0.93, shoe: '#3A2426', leg: 41, belly: 56, nod: wave(t, 1.3) * 0.012, torso: shirtDetail(k), hair: (g) => { hair.beard(k, g); hair.turban(k, g, { color: C.coral }); }, face: { ear: false } });
    return (c, t) => {
      const cut1 = 3.05, cut2 = 6.0;
      if (t < cut1) {
        const x = -(t + 1) * 172;
        cam(c, 1.02, 270, 700, () => {
          k.put(c, sky); k.glow(c, 420, 330, 330, C.apricot, 0.5); scroll(k, c, street, x); k.put(c, pave);
          const u = (((262 - x) % 280) + 280) % 280, near = 0.5 + 0.5 * Math.cos(((u - 128) / 280) * TAU);
          k.beam(c, cut([150, 812], [390, 812], [470, 960], [40, 960]), '#FF9E4F', 0.16 + near * 0.16, 24); k.soft(c, oval(256, 872, 150, 13), '#08161D', 0.75, 8);
          k.figure(c, (g) => at(g, 256, 878, 0.74, 0, () => walker(k, g, { ...look(t), phase: t / 1.24, stride: 0.31, swing: 0.34 })), { rim: [[-5, -4, '#FFD79A', 0.5 + near * 0.4, 2], [4, -4, '#FFE9C4', 0.5, 2]] });
          for (const [px, sp] of [[180, 2.1], [760, 2.1]]) { const lx = ((px + x * sp) % 1300 + 1300) % 1300 - 200; k.paper(c, rect(lx, 90, 16, 900, 3), '#0B2A34', { shadow: 14, edge: 0.3 }); k.paper(c, shape([[lx - 22, 90, 1], [lx + 38, 90, 1], [lx + 26, 40, 1], [lx - 10, 40, 1]]), '#FFE3A0', { shadow: 0, edge: 0.4 }); k.glow(c, lx + 8, 70, 190, GOLD, 0.7); }
        });
      } else if (t < cut2) {
        const q = t - cut1, sit = settle(q, 0.25, 1.15), ground = 872, nodh = ramp(q, 1.5, 2) * 0.16 - ramp(q, 2.4, 2.8) * 0.2;
        cam(c, 1.04 + q * 0.014, 270, 640, () => {
          k.put(c, bank);
          k.soft(c, oval(290, 878, 220, 14), '#08161D', 0.7, 9);
          for (const x of [120, 420]) { k.paper(c, rect(x, 748, 16, 124, 3), '#0E333E', { shadow: 6, edge: 0.3 }); }
          k.paper(c, rect(86, 620, 384, 24, 5), '#B5714B', { shadow: 10, edge: 0.5, to: '#6E3A32', dir: [470, 0, 86, 0] }); k.paper(c, rect(86, 660, 384, 24, 5), '#B5714B', { shadow: 10, edge: 0.5, to: '#6E3A32', dir: [470, 0, 86, 0] });
          k.paper(c, rect(76, 736, 404, 20, 5), '#C98358', { shadow: 12, edge: 0.6, to: '#7A4236', dir: [480, 0, 76, 0] });
          const p = (a, b) => lerp(a, b, sit);
          k.figure(c, (g) => at(g, p(300, 226), ground, 0.76, 0, () => walker(k, g, { ...look(t), nod: nodh, pose: [p(0.06, 1.5), p(0.05, 1.52), p(-0.05, 1.36), p(0.05, 1.3)], hem: p(30, 46), hemMax: 118, arms: [p(0, 0.62) + wave(t, 2.6) * 0.012, p(0.2, 0.95), p(0.1, 0.5), p(0.2, 1.05)] })), { rim: [[5, -4, '#FFD79A', 0.95, 2.2], [-3, -4, '#FFE9C4', 0.4, 2]], shadow: 8 });
          // The gap that is not there: three calm buttons.
          k.paper(c, rect(-20, 940, 600, 40, 0), '#0B2A34', { shadow: 10 });
        });
      } else {
        const q = t - cut2, press = inOut(q, 0.7, 1.1, 1.25, 1.6), done = ramp(q, 1.2, 1.5), leave = ramp(q, 1.9, 2.7), sway = wave(t, 3) * 2;
        k.put(c, blurStreet); k.fill(c, '#0F3540', 0.3); k.glow(c, 420, 240, 430, GOLD, 0.6);
        for (const [x, y, r] of [[80, 170, 34], [190, 90, 22], [330, 190, 40], [470, 120, 30], [60, 330, 24], [500, 330, 36]]) { c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.34; c.fillStyle = '#FFB866'; c.fill(oval(x + Math.sin(t + x) * 2, y, r)); c.restore(); }
        // His knee, where the arm rests.
        k.figure(c, (g) => { k.paper(g, shape([[-60, 740], [90, 700], [280, 706], [430, 748], [540, 830], [620, 1050, 1], [-60, 1050, 1]]), '#2F5361', { shadow: 0, edge: 0, to: '#142F3A', dir: [400, 700, 200, 960] }); k.line(g, [[60, 740], [260, 760], [420, 840]], '#0E2730', 3, 0.5); }, { rim: [[3, -7, '#FFD79A', 0.7, 3]], shadow: 14 });
        k.figure(c, (g) => at(g, 440, 590 + sway, 1.75, -0.34, () => {
          k.paper(g, limb([[4, 0, 26], [-20, 1, 27], [-60, 2, 29]]), skin, { shadow: 0, edge: 0 });
          k.paper(g, shape([[-6, -22], [16, -31], [44, -34], [66, -24], [72, 0], [62, 24], [34, 32], [8, 27], [-8, 22]]), skin, { shadow: 0, edge: 0.1 });
          for (const [y, l, r, n] of [[24, 84, 11, 0.12], [9, 96, 12, 0.06], [-7, 99, 12.4, 0.02], [-22, 90, 12, 0]]) k.paper(g, limb([[48, y, r + 1], [74, y + 4, r], [l, y + 18, r - 1.4], [l - 14, y + 30, r - 2.6]]), darker(skin, n), { shadow: 3, edge: 0.16, edgeWidth: 1.2 });
          k.paper(g, limb([[10, -24, 13], [40, -40, 11], [66, -38, 9]]), lighter(skin, 0.05), { shadow: 4, edge: 0.18 });
          k.paper(g, limb([[-16, -29, 3], [-13, 0, 3.6], [-16, 30, 3]]), '#D5DDD2', { shadow: 3, edge: 0.7 });
          k.paper(g, shape([[-82, -34], [-200, -46], [-420, -70, 1], [-420, 110, 1], [-200, 58], [-82, 36]]), SHIRT, { shadow: 0, edge: 0.2, to: '#B98A72', dir: [-100, -40, -140, 70] });
          for (const l of [[[-96, -26], [-130, -8], [-190, -14]], [[-94, 14], [-140, 26], [-220, 18]], [[-110, 2], [-170, 8], [-260, -4]]]) k.line(g, l, '#A67E68', 2.2, 0.45);
          k.paper(g, shape([[-26, -34, 1], [-92, -38, 1], [-96, 0], [-92, 40, 1], [-26, 36, 1], [-22, 0]]), '#FFF9EA', { shadow: 5, edge: 0.5, to: '#CFA389', dir: [-40, -36, -60, 40] });
          const gap = (1 - done) * 12; k.paper(g, shape([[-26, 4 + gap, 1], [-92, 5 + gap, 1], [-92, 40, 1], [-26, 36, 1]]), '#F3DFC0', { shadow: 4 + gap * 0.5, edge: 0.6 });
          k.line(g, [[-30, -29], [-89, -33]], '#B8937A', 1.2, 0.6); k.line(g, [[-31, -30], [-28, 0], [-31, 32]], '#B8937A', 1.2, 0.6);
          k.paper(g, oval(-60, -4 + done * 10 - press * 2, 8.6), '#E9CFA6', { shadow: 4, edge: 0.7, edgeWidth: 1.4 }); for (const [a, b] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) k.paper(g, oval(-60 + a, -4 + done * 10 - press * 2 + b, 1.1), '#6B4A3A', { shadow: 0, edge: 0, grain: 0 });
        }), { rim: [[3, -6, '#FFD79A', 0.85, 2.4]], shadow: 20 });
        if (leave < 1) {
          const px = 342 + leave * 130 + press * -4, py = 602 + sway - leave * 330 + press * 8;
          const place = (fn) => at(c, px, py, 1.62, 2.18 - leave * 0.3, () => { c.translate(-96, -8); fn(); }, 1);
          place(() => { c.scale(1, -1); forearm(k, c, 330, 28, 46, SHIRT, { from: -46, to: '#B98A72', dir: [-60, -40, -60, 50] }); k.paper(c, limb([[0, 0, 19], [-60, 2, 23]]), skin, { shadow: 0, edge: 0 }); k.paper(c, shape([[-44, -32, 1], [-90, -36, 1], [-90, 36, 1], [-44, 32, 1]]), '#FFF9EA', { shadow: 5, edge: 0.5 }); pinch.back(k, c, skin); pinch.front(k, c, skin); });
        }
        k.glow(c, 440, 330, 520, GOLD, 0.2);
      }
      for (const cp of [cut1, cut2]) k.fill(c, '#FFE9C4', Math.max(0, 1 - Math.abs(t - cp) * 7) * 0.55);
    };
  },
};

films['one-shirt-five-tuesdays/02'] = {
  poster: 3.95,
  make(k) {
    const skin = SKIN.light;
    const room = k.layer((c) => {
      k.sky(c, '#174A55', '#1E5A65', '#174A55'); for (let i = 0; i < 9; i++) k.paper(c, rect(i * 64 - 6, -20, 26, 1000, 0), fade('#2F6C73', 0.45), { shadow: 0, edge: 0.1 });
      k.glow(c, 60, 170, 420, GOLD, 0.6); k.paper(c, rect(-20, 846, 600, 160, 0), '#7A4236', { shadow: 12, edge: 0.4, to: '#3A2228', dir: [0, 846, 0, 960] });
      // Lamp and shelf.
      k.line(c, [[64, -10], [64, 118]], '#0B2730', 3); k.paper(c, shape([[20, 172, 1], [40, 126], [64, 114], [88, 126], [108, 172, 1]]), C.coral, { shadow: 10, edge: 0.4 }); k.paper(c, oval(64, 174, 16, 11), '#FFF3CE', { shadow: 0, edge: 0 });
      // Mirror frame.
      k.paper(c, shape([[176, 860, 1], [176, 270], [220, 130], [336, 78], [452, 130], [496, 270], [496, 860, 1]]), '#C98A52', { shadow: 24, edge: 0.6, to: '#6E3F31', dir: [180, 100, 500, 800] });
      for (let i = 0; i < 15; i++) { const a = Math.PI * (1.04 + i * 0.0657); k.paper(c, oval(336 + Math.cos(a) * 150, 262 + Math.sin(a) * 172, 5), '#E8B271', { shadow: 2, edge: 0.4 }); }
    });
    const glassP = shape([[196, 846, 1], [196, 276], [236, 148], [336, 100], [436, 148], [476, 276], [476, 846, 1]]);
    const glass = k.layer((c) => {
      c.save(); c.clip(glassP); c.fillStyle = k.lin(c, 196, 100, 476, 846, '#5D9490', '#3E7C80', '#1E5560'); c.fillRect(0, 0, W, H); k.grain(c, glassP, 0.5);
      k.paper(c, rect(388, 230, 70, 170, 34), '#174A55', { shadow: 6 }); c.fillStyle = k.lin(c, 0, 236, 0, 396, '#E9836A', '#FFC98A'); c.fill(rect(395, 238, 56, 154, 28)); k.paper(c, rect(420, 234, 5, 160, 1), '#174A55', { shadow: 3 }); c.restore();
    });
    const tram = k.layer((c) => {
      const body = '#D8685A';
      k.paper(c, rect(-60, 306, 900, 470, 26), body, { shadow: 20, edge: 0.4, to: C.brick, dir: [0, 306, 0, 776] }); k.paper(c, rect(-60, 296, 900, 40, 18), '#F2DDB4', { shadow: 10, edge: 0.5 }); k.paper(c, rect(-60, 600, 900, 26, 0), '#F2DDB4', { shadow: 3, edge: 0.4 });
      for (const x of [16, 130, 452, 566, 680]) { k.paper(c, rect(x, 366, 98, 196, 12), '#5A2A2C', { shadow: 6, edge: 0.3 }); c.fillStyle = k.lin(c, 0, 372, 0, 556, '#FFE2A0', '#FFC074'); c.fill(rect(x + 7, 373, 84, 182, 8)); k.glow(c, x + 49, 460, 96, GOLD, 0.35); k.paper(c, rect(x + 7, 418, 84, 6, 0), '#5A2A2C', { shadow: 2 }); }
      const rider = (x, y, col, h) => { c.save(); c.clip(rect(x - 42, 424, 84, 131, 4)); k.paper(c, shape([[x - 34, 560], [x - 30, y + 40], [x, y + 26], [x + 30, y + 40], [x + 34, 560]]), col, { shadow: 4 }); k.paper(c, oval(x, y, 19, 23), '#6B4436', { shadow: 3 }); k.paper(c, h, '#1F2129', { shadow: 2 }); c.restore(); };
      rider(65, 474, '#3E7C80', shape([[44, 480], [46, 452], [66, 446], [86, 456], [86, 476], [66, 462]])); rider(179, 482, '#7FA06C', shape([[158, 500], [158, 462], [180, 452], [202, 464], [202, 500], [194, 470], [166, 470]])); rider(501, 470, '#E3A95C', shape([[480, 474], [484, 448], [504, 444], [522, 456], [522, 472], [502, 460]]));
      // Door and step.
      k.paper(c, rect(262, 352, 158, 424, 8), '#4A2226', { shadow: 6, edge: 0.4 }); c.fillStyle = k.lin(c, 0, 360, 0, 770, '#FFE2A0', '#F7A964', '#B8623F'); c.fillRect(272, 362, 138, 414); k.paper(c, rect(272, 700, 138, 12, 0), '#7A4236', { shadow: 5, edge: 0.4 }); k.paper(c, rect(306, 420, 70, 8, 3), '#7A4236', { shadow: 3 });
      k.paper(c, rect(254, 770, 174, 16, 4), '#2A1B22', { shadow: 8, edge: 0.5 }); k.paper(c, rect(-60, 776, 320, 40, 4), '#2A1B22', { shadow: 0, edge: 0.2 }); k.paper(c, rect(424, 776, 420, 40, 4), '#2A1B22', { shadow: 0, edge: 0.2 });
      for (const x of [90, 190, 520, 620]) { k.paper(c, oval(x, 824, 32), '#15191F', { shadow: 6, edge: 0.4 }); k.paper(c, oval(x, 824, 12), '#6E8C88', { shadow: 2, edge: 0.4 }); }
    }, -60, 280, 900, 600);
    const stop = k.layer((c) => { k.skyAt(c, 0, 420, '#1E5560', '#7FA39A', '#FFB27A', '#F4906F'); k.skyline(c, { y: 420, h: [120, 260], w: [70, 120], color: '#3A7278', seed: 44, lit: 0.34, shadow: 7 }); for (const [y, w] of [[206, 3], [226, 2]]) k.line(c, [[-20, y], [270, y + 10], [560, y - 4]], '#0B2730', w); k.paper(c, rect(-40, 740, 640, 300, 0), '#0F3742', { shadow: 0, edge: 0 }); k.paper(c, rect(-40, 846, 640, 200, 0), '#2B5A62', { shadow: 0, edge: 0.4, to: '#0F3742', dir: [0, 846, 0, 960] }); k.paper(c, rect(-40, 852, 640, 7, 0), '#B7C4BC', { shadow: 3 }); });
    return (c, t) => {
      const CUT = 5.75;
      if (t < CUT) {
        const r1 = ramp(t, 2.6, 3.2), r2 = ramp(t, 3.9, 4.5), roll = r1 + r2, tug = inOut(t, 2.5, 2.8, 3.0, 3.4) + inOut(t, 3.8, 4.1, 4.3, 4.7), br = wave(t, 3) * 1.3, shrug = inOut(t, 0.9, 1.3, 1.7, 2.1);
        cam(c, 1 + 0.05 * ramp(t, 0, 5.5), 330, 460, () => {
          k.put(c, room); k.put(c, glass);
          c.save(); c.clip(glassP);
          frontBust(k, c, {
            x: 336, y: 372 - shrug * 3, s: 1.42, tilt: -0.05 + wave(t, 4) * 0.015 - r2 * 0.05, skin, coat: SHIRT, coatTo: '#B9957F', breath: br, dir: [-60, 60, 80, 150], rim: [[-4, -4, '#FFD79A', 0.8, 2]], face: { turn: -5 },
            body: shape([[-19, 68, 1], [0, 96], [19, 68, 1], [42, 80], [70, 94], [84, 128], [78, 230], [84, 350, 1], [-84, 350, 1], [-78, 230], [-84, 128], [-70, 94], [-42, 80]]),
            hairBack: (g) => k.paper(g, shape([[0, -68], [34, -58], [50, -26], [50, 14], [44, 42, 1], [-44, 42, 1], [-50, 14], [-50, -26], [-34, -58]]), '#1F2129', { shadow: 0, edge: 0 }),
            over: (g) => { k.paper(g, shape([[-20, 64, 1], [0, 96, 1], [-16, 108, 1], [-34, 78, 1]]), '#FFFAEC', { shadow: 3, edge: 0.5 }); k.paper(g, shape([[20, 64, 1], [0, 96, 1], [16, 108, 1], [34, 78, 1]]), '#FFFAEC', { shadow: 3, edge: 0.5 }); k.line(g, [[0, 98], [2, 200], [0, 340]], '#A98B72', 1.6, 0.6); for (let i = 0; i < 6; i++) k.paper(g, oval(-4, 120 + i * 38, 2.8), '#D9B88F', { shadow: 1, edge: 0.4 }); },
            hairFront: (g) => { k.paper(g, shape([[12, -54, 1], [-8, -46], [-28, -26], [-37, 8], [-43, 38, 1], [-50, 10], [-48, -34], [-28, -62], [4, -68]]), '#1F2129', { shadow: 2, edge: 0.1 }); k.paper(g, shape([[8, -56, 1], [24, -44], [34, -20], [37, 8], [43, 38, 1], [50, 10], [48, -34], [30, -62], [2, -68]]), '#1F2129', { shadow: 2, edge: 0.1 }); for (const l of [[[4, -62], [-24, -44], [-40, 6]], [[14, -62], [36, -40], [43, 4]]]) k.line(g, l, '#8A6A5C', 0.9, 0.5); },
          });
          // Arm across the front; the sleeve starts far too long.
          const ay = 640 + br - shrug * 34, wx = 306, end = lerp(250, 338, roll / 2);
          k.figure(c, (g) => { g.translate(336, ay); g.rotate(-0.1 + shrug * 0.12); g.translate(-336, -ay);
            if (roll > 0.15) { k.paper(g, limb([[wx + 30, ay, 15], [wx - 30, ay, 12.5]]), skin, { shadow: 0, edge: 0 }); at(g, wx - 24, ay, 0.62, Math.PI, () => { flat(k, g, skin, { nail: false }); }, 1); }
            k.paper(g, shape([[446, 560], [462, 610], [456, 660], [430, 678], [end + 50, ay + 27], [end, ay + 26 + (1 - Math.min(1, roll)) * 10], [end - (1 - Math.min(1, roll)) * 14, ay + 8], [end, ay - 23], [end + 60, ay - 25], [406, 610], [412, 560]]), SHIRT, { shadow: 0, edge: 0.2, to: '#B68E79', dir: [300, 600, 340, 680] });
            for (const l of [[[end + 20, ay - 14], [end + 50, ay + 4], [end + 84, ay - 8]], [[end + 24, ay + 14], [end + 60, ay + 12], [end + 100, ay + 20]], [[426, 590], [414, 630], [436, 660]]]) k.line(g, l, '#A67E68', 1.8, 0.5);
            const cuffs = Math.max(0.001, Math.min(1, roll)); if (roll > 0.05) { k.paper(g, rect(end - 7, ay - 28, 24 * cuffs, 57, 8), '#FFFAEC', { shadow: 5, edge: 0.6, to: '#D2AF93', dir: [0, ay - 28, 0, ay + 28] }); if (roll > 1.05) k.paper(g, rect(end - 11, ay - 31, 26 * (roll - 1), 63, 9), '#FFFAEC', { shadow: 6, edge: 0.6, to: '#D2AF93', dir: [0, ay - 30, 0, ay + 30] }); }
          }, { rim: [[-3, -5, '#FFD79A', 0.8, 2]], shadow: 14 });
          // The helping hand.
          k.figure(c, (g) => { const hx = lerp(end + 8, end + 26, tug * 0.4) - 4, hy = ay - 30 + (1 - Math.max(ramp(t, 1.9, 2.5) * (1 - ramp(t, 4.9, 5.5)), 0)) * 260; at(g, hx, hy, 0.62, 0.62, () => { g.translate(-92, -6); k.paper(g, limb([[-30, 0, 24], [-120, 26, 30], [-210, 84, 36]]), SHIRT, { shadow: 0, edge: 0.2, to: '#B68E79', dir: [0, -30, 0, 60] }); k.paper(g, limb([[0, 0, 18], [-40, 2, 20]]), skin, { shadow: 0, edge: 0 }); k.paper(g, rect(-50, -26, 24, 54, 8), '#FFFAEC', { shadow: 4, edge: 0.6 }); pinch.back(k, g, skin); pinch.front(k, g, skin); }); }, { rim: [[-3, -4, '#FFD79A', 0.7, 2]], shadow: 8 });
          k.beam(c, cut([210, 860], [330, 860], [440, 110], [380, 90]), '#FFF6E6', 0.12, 4); k.beam(c, cut([352, 860], [380, 860], [466, 240], [452, 200]), '#FFF6E6', 0.1, 3);
          c.restore();
          // Her own shoulder and the back of her head, close to us.
          k.figure(c, (g) => at(g, 84, 640 - shrug * 6 + br, 2.5, -0.03 - r2 * 0.03, () => {
            k.paper(g, shape([[-26, 50], [26, 50], [40, 76], [78, 96], [98, 130], [100, 260, 1], [-120, 260, 1], [-110, 130], [-70, 92], [-40, 74]]), '#BFA38C', { shadow: 0, edge: 0, to: '#4A4A50', dir: [-60, 90, 90, 180] }); k.paper(g, shape([[-30, 54], [0, 62], [30, 54], [38, 74], [0, 84], [-38, 74]]), '#D8C0A2', { shadow: 3, edge: 0.3 });
            k.paper(g, shape([[0, -68], [36, -58], [54, -24], [54, 18], [48, 50, 1], [20, 58], [-20, 58], [-48, 50, 1], [-54, 18], [-54, -24], [-36, -58]]), '#1B1D25', { shadow: 5, edge: 0 }); for (const x of [-34, -18, 0, 18, 34]) k.line(g, [[x * 0.3, -62], [x, -20], [x * 1.08, 46]], '#8A6A5C', 0.9, 0.4);
          }), { tint: ['#3A2A34', 0.22], rim: [[-3, -7, '#FFC98A', 0.8, 3], [6, -3, '#9FC4B8', 0.5, 3]], shadow: 20 });
        });
      } else {
        const q = t - CUT, go = ramp(q, 0, 1.3), up = ramp(q, 1.25, 1.8), up2 = ramp(q, 1.75, 2.3), arrive = settle(q, -0.6, 0.2), ring = inOut(q, 2.4, 2.5, 3, 3.2);
        cam(c, 1.03, 300, 700, () => {
          k.put(c, stop); k.glow(c, 60, 400, 300, C.apricot, 0.5);
          c.save(); c.translate((1 - arrive) * 60, wave(t, 0.3) * ring * 1.2);
          k.put(c, tram);
          k.beam(c, cut([272, 786], [410, 786], [470, 960], [160, 960]), '#FF9E4F', 0.4, 14);
          const x = lerp(96, 262, go) + up * 52 + up2 * 26, lift = up * 58 + up2 * 14, S = 0.58, walking = 1 - ramp(q, 1.05, 1.3), ph = q / 0.92 + 0.1, f = ph * TAU, st = (p) => [Math.sin(p) * 0.32, 0.1 + 0.6 * Math.max(0, Math.cos(p + 0.35))];
          const [a1, b1] = st(f), [a2, b2] = st(f + Math.PI), hi = up * (1 - up2);
          const pose = [lerp(hi * 1.15 + (1 - up) * ramp(q, 1.1, 1.4) * 0.7, a1, walking), lerp(hi * 1.25 + (1 - up) * ramp(q, 1.1, 1.4) * 0.9, b1, walking), lerp(-0.12 * (1 - up2), a2, walking), lerp(0.1 + hi * 0.4, b2, walking)];
          k.soft(c, oval(x, 874 - lift, 70, 8), '#08161D', 0.6 * (1 - up), 6);
          k.figure(c, (g) => at(g, x, 880 - lift, S, 0, () => walker(k, g, {
            pose, skin, coat: SHIRT, coatTo: '#DDB996', pants: '#3D7A6C', flare: 0.95, hem: 26, sleeve: 0.42, shoe: C.brick, arms: [lerp(-a1 * 0.9, 0.5, up), 0.3 + up * 0.4, lerp(a1 * 0.9, 1.9, up), 0.3 + up * 0.35],
            torso: shirtDetail(k), hair: (h) => hair.bob(k, h), nod: -up2 * 0.06,
            scarf: (h, { sh, hy }) => { k.paper(h, limb([[10, sh + 6, 4], [-26, sh + 110, 4], [-46, hy - 6, 4]]), C.coral, { shadow: 2 }); k.paper(h, shape([[-88, hy - 16, 1], [-14, hy - 16, 1], [-8, hy + 74, 1], [-94, hy + 74, 1]]), C.coral, { shadow: 5, edge: 0.4, to: C.brick, dir: [-10, 0, -90, 0] }); },
          })), { rim: [[4, -4, '#FFE0A6', 0.9, 1.8], [-2, -3, '#FFC98A', 0.4, 1.6]] });
          k.paper(c, rect(404, 380, 8, 390, 4), '#E8B271', { shadow: 5, edge: 0.6 });
          c.restore();
        });
      }
      k.fill(c, '#FFE9C4', Math.max(0, 1 - Math.abs(t - CUT) * 7) * 0.55);
    };
  },
};

films['one-shirt-five-tuesdays/03'] = {
  poster: 4.6,
  make(k) {
    const skin = SKIN.tan, jacket = '#2A4F5C';
    const bg = k.layer((c) => {
      k.skyAt(c, 0, 760, '#0A2A35', '#17505B', '#8C4A44', '#E88A5E'); k.glow(c, 270, 560, 480, GOLD, 0.6);
      // Mandap: arch, drapes and marigolds.
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const X = (v) => 270 + s * v; k.paper(c, shape([[X(40 + i * 70), 196, 1], [X(118 + i * 70), 176, 1], [X(196 + i * 34), 420], [X(218 + i * 26), 820, 1], [X(180 + i * 26), 820, 1], [X(150 + i * 34), 440]]), i % 2 ? '#C95A4E' : '#E07A62', { shadow: 12, edge: 0.3, to: '#6E2F36', dir: [0, 180, 0, 820] }); }
      k.paper(c, shape([[-20, 150], [130, 190], [270, 150], [410, 190], [560, 150], [560, 214], [410, 246], [270, 214], [130, 246], [-20, 214]]), '#F2C27E', { shadow: 14, edge: 0.5, to: '#B8623F', dir: [0, 150, 0, 246] });
      const r = rng(5); for (let j = 0; j < 9; j++) { const x = 6 + j * 66, l = 6 + ((j * 5) % 4) * 3; for (let i = 0; i < l; i++) k.paper(c, oval(x + (r() - 0.5) * 3, 222 + i * 15 + Math.sin(j) * 8, 9.5, 8.5), i % 4 === 3 ? '#FFF1D6' : i % 2 ? '#F59A3C' : GOLD, { shadow: 3, edge: 0.3 }); }
    });
    const dancer = (c, x, y, s, o, t) => k.figure(c, (g) => at(g, x + wave(t, 1.8, o.ph) * 8, y - Math.abs(wave(t, 1.2, o.ph)) * 12, s, wave(t, 2.4, o.ph) * 0.05, () => {
      const a = wave(t, 1.2, o.ph) * 0.2, arm = (d, b) => k.paper(g, limb([[d * 34, 92, 15], [d * (74 + b * 10), 20 + b * 10, 11], [d * (52 - b * 40), -58, 8]]), o.top, { shadow: 0, edge: 0 });
      const hand = (d, b) => { for (const f of [-0.5, -0.15, 0.2, 0.55]) k.paper(g, limb([[d * (52 - b * 40), -58, 7], [d * (52 - b * 40) + Math.sin(f) * 27, -58 - Math.cos(f) * 27, 3.6]]), o.skin, { shadow: 0, edge: 0 }); };
      k.paper(g, o.skirt ? shape([[-34, 190], [34, 190], [84 + a * 60, 330], [142 + a * 90, 520, 1], [0, 545], [-142 + a * 90, 520, 1], [-84 + a * 60, 330]]) : shape([[-42, 180], [42, 180], [58, 340, 1], [40, 540, 1], [6, 540, 1], [0, 360], [-6, 540, 1], [-40, 540, 1], [-58, 340, 1]]), o.low, { shadow: 0, edge: 0.1, to: darker(o.low, 0.4), dir: [0, 200, 0, 540] });
      if (o.skirt) for (const v of [-0.6, -0.2, 0.2, 0.6]) k.line(g, [[v * 40, 200], [v * 110 + a * 40, 350], [v * 220 + a * 80, 520]], GOLD, 3, 0.35);
      k.paper(g, rect(-13, 40, 26, 40, 8), o.skin, { shadow: 0, edge: 0 }); k.paper(g, shape([[-46, 80], [0, 72], [46, 80], [44, 140], [36, 200], [-36, 200], [-44, 140]]), o.top, { shadow: 0, edge: 0.1 }); arm(-1, a); arm(1, -a); hand(-1, a); hand(1, -a);
      k.paper(g, oval(0, 0, 31, 40), o.skin, { shadow: 0, edge: 0 });
      if (o.skirt) { k.paper(g, shape([[0, -52], [36, -40], [42, 0], [34, 40], [46, 96], [28, 110], [20, 40], [28, -4], [0, -32], [-28, -4], [-20, 40], [-34, 40], [-42, 0], [-36, -40]]), '#1F2129', { shadow: 0, edge: 0 }); k.paper(g, shape([[30, 70], [58, 130], [88 + a * 70, 260], [108 + a * 110, 380, 1], [70 + a * 80, 360], [40, 220], [18, 90]]), o.veil, { shadow: 3, edge: 0.3 }); } else turbanFront(k, g, o.veil);
    }), { tint: ['#3A1F28', o.dark ?? 0.35], blur: o.blur, rim: [[0, -5, '#FFD79A', 0.95, 2], [o.side ?? 3, -2, '#FFB27A', 0.6, 2]], shadow: 8 });
    const crowd = [
      [96, 420, 0.62, { skirt: true, top: '#4F8A78', low: C.pistachio, veil: C.butter, skin: '#8A4E35', ph: 0 }], [452, 410, 0.64, { top: C.butter, low: '#8C5148', veil: C.pistachio, skin: '#A8663F', ph: 0.3, side: -3 }],
      [20, 470, 0.74, { top: '#C95A4E', low: '#4A2A32', veil: C.butter, skin: '#A8663F', ph: 0.55 }], [530, 474, 0.76, { skirt: true, top: C.coral, low: '#B8433C', veil: GOLD, skin: '#8A4E35', ph: 0.75, side: -3 }],
    ];
    return (c, t) => {
      const beat = (t / 0.75) % 1, clap = Math.max(0, 1 - Math.abs(beat - 0.5) * 3.4), open = 1 - ramp(clap, 0, 1), sway = wave(t, 3) * 7, look = inOut(t, 6.3, 6.9, 8.3, 9), side = inOut(t, 0.6, 1.1, 2.2, 2.8);
      cam(c, 1.01 + 0.05 * ramp(t, 5.8, 8.5), 270, 480, () => {
        k.put(c, bg); for (const [x, y, s, o] of crowd) dancer(c, x, y, s, o, t);
        // Strings of lights from the top of the pole.
        for (let j = 0; j < 9; j++) { const a = -0.05 + (j / 8) * (Math.PI + 0.1), ex = 270 + Math.cos(a) * 420, ey = 96 + Math.sin(a) * 20 + Math.abs(Math.cos(a)) * 90; const P = (u) => [lerp(270, ex, u), lerp(-24, ey, u) + Math.sin(u * Math.PI) * (30 + wave(t, 3.6, j * 0.13) * 3)]; k.line(c, [P(0), P(0.35), P(0.7), P(1)], '#0B2730', 1.6); for (let i = 1; i < 9; i++) { const [x, y] = P(i / 8.5), on = 0.65 + 0.35 * wave(t, 1.5, i * 0.33 + j * 0.2); k.glow(c, x, y + 4, 24, GOLD, on * 0.8); c.fillStyle = mix('#FFB866', '#FFF3CE', on); c.beginPath(); c.arc(x, y + 4, 4.2, 0, TAU); c.fill(); } }
        const br = -Math.abs(wave(t, 1.5)) * 5;
        frontBust(k, c, {
          x: 270 + sway, y: 470, s: 1.72, tilt: wave(t, 3) * 0.05 + side * 0.09 - look * 0.03, skin, coat: jacket, coatTo: '#10303B', breath: br, bulk: 1.16, dir: [-70, 60, 90, 160],
          rim: [[0, -6, '#FFE0A6', 0.9, 2.4], [-5, -2, '#FFB27A', 0.8, 2.4], [5, -2, '#FFB27A', 0.7, 2.4]], face: { mouth: false, turn: 5 - side * 9 },
          over: (g) => {
            k.paper(g, shape([[-26, 68, 1], [26, 68, 1], [34, 110], [22, 260, 1], [-22, 260, 1], [-34, 110]]), SHIRT, { shadow: 0, edge: 0.3, to: '#C99B7E', dir: [-30, 0, 34, 60] }); for (const d of [-1, 1]) { k.paper(g, shape([[d * 22, 62, 1], [0, 94, 1], [d * 18, 106, 1], [d * 38, 78, 1]]), '#FFFAEC', { shadow: 3, edge: 0.5 }); k.paper(g, shape([[d * 40, 76, 1], [d * 62, 92, 1], [d * 56, 120, 1], [d * 66, 132, 1], [d * 24, 262, 1], [d * 20, 200], [d * 30, 120]]), lighter(jacket, 0.08), { shadow: 5, edge: 0.35 }); } k.line(g, [[0, 98], [1, 170], [0, 250]], '#A98B72', 1.4, 0.6); for (let i = 0; i < 5; i++) k.paper(g, oval(-4, 114 + i * 26, 2.6), '#D9B88F', { shadow: 1, edge: 0.4 });
            k.paper(g, shape([[-88, 142, 1], [-66, 138, 1], [-70, 152, 1], [-86, 154, 1]]), GOLD, { shadow: 2, edge: 0.4 });
          },
          hairFront: (g) => { beardFront(k, g); turbanFront(k, g, C.pistachio); },
        });
        // Clapping, on the beat.
        for (const d of [-1, 1]) {
          const hx = 270 + sway + d * (13 + open * 62), hy = 800 + open * 16 + br;
          k.figure(c, (g) => at(g, hx, hy, 1.3, -Math.PI / 2 - d * (0.18 + open * 0.32), () => {
            k.paper(g, limb([[-34, 0, 30], [-120, 20, 42], [-240, 66, 54]]), jacket, { shadow: 0, edge: 0.2, to: '#10303B', dir: [0, -40, 0, 50] }); k.paper(g, limb([[4, 0, 18], [-34, 0, 21]]), skin, { shadow: 0, edge: 0 }); k.paper(g, rect(-44, -26, 20, 52, 7), '#FFF9EA', { shadow: 4, edge: 0.5 });
            flat(k, g, skin, { nail: false });
          }, d < 0 ? 1 : 1), { rim: [[0, -5, '#FFE0A6', 0.8, 2], [-d * 4, 0, '#FFB27A', 0.5, 2]], shadow: 12 });
        }
        k.glow(c, 270, 690, 170, GOLD, 0.25 * clap);
        const r = rng(31); for (let i = 0; i < 24; i++) { const u = (r() + (t + 9) / 9 * (1 + (i % 2))) % 1, x = r() * 560 - 10 + wave(t, 3, r()) * 16; at(c, x, u * 1040 - 40, 1, t * (i % 2 ? 1.4 : -1.1) + i, () => k.paper(c, shape([[-7, 0], [0, -5], [8, 0], [0, 5]]), i % 3 ? '#F59A3C' : C.coral, { shadow: 3, edge: 0.3, grain: 0 })); }
        // Friends close to the camera, out of focus.
        dancer(c, 24, 860, 1.5, { top: '#5A2A32', low: '#5A2A32', veil: C.brick, skin: '#5E3428', ph: 0.2, dark: 0.6, blur: 5 }, t); dancer(c, 532, 880, 1.5, { skirt: true, top: '#2A3A44', low: '#2A3A44', veil: '#8C3B34', skin: '#5E3428', ph: 0.6, dark: 0.6, blur: 5, side: -3 }, t);
      });
    };
  },
};
