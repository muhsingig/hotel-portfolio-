import { W, TAU, shape, limb, rect, oval, cut, at, ramp, inOut, wave, lerp, rng } from '../lib.js';
import { SKIN, walker, hair } from '../people.js';
import { cam, clock } from './face.js';

export const films = {};
const GOLD = '#FFC766';
films['suresh-iyer/film'] = {
  poster: 4.6, ones: true,
  make(k) {
    const CAR = 620, sky = k.layer((c) => {
      k.skyAt(c, 0, 560, '#0A2A35', '#154652', '#2F6E74', '#8FA08A'); const r = rng(6); for (let i = 0; i < 60; i++) { c.globalAlpha = 0.3 + r() * 0.6; c.fillStyle = '#FFF1D0'; c.beginPath(); c.arc(r() * W, r() * 330, 0.8 + r() * 1.5, 0, TAU); c.fill(); } c.globalAlpha = 1;
      k.paper(c, shape([[-60, 500], [60, 440], [190, 480], [320, 420], [460, 470], [620, 430], [620, 700, 1], [-60, 700, 1]]), '#1B4F5A', { shadow: 10, edge: 0.15 }); k.skyline(c, { y: 560, h: [20, 60], w: [40, 80], color: '#164450', seed: 7, lit: 0.12, shadow: 4, win: [6, 7] });
      k.paper(c, rect(-40, 556, 640, 260, 0), '#0C2C36', { shadow: 6, edge: 0.2 }); for (const y of [640, 654]) k.paper(c, rect(-40, y, 640, 4, 0), '#7FA6A0', { shadow: 3 });
    });
    const car = k.layer((c) => {
      k.paper(c, rect(4, 398, CAR - 10, 22, 11), '#5C8A88', { shadow: 6, edge: 0.4 }); k.paper(c, rect(0, 410, CAR - 4, 232, 14), '#8C3B34', { shadow: 12, edge: 0.4, to: '#4A2026', dir: [0, 410, 0, 640] }); k.paper(c, rect(0, 560, CAR - 4, 14, 0), '#F2C98C', { shadow: 2, edge: 0.4 }); k.paper(c, rect(CAR - 8, 440, 12, 190, 0), '#15191F', { shadow: 0 });
      const people = [1, 4, 6]; for (let i = 0; i < 7; i++) { if (i === 3) continue; const x = 22 + i * 84; k.paper(c, rect(x, 446, 64, 84, 9), '#3A1A20', { shadow: 4, edge: 0.4 }); c.fillStyle = k.lin(c, 0, 450, 0, 528, '#FFEBB4', '#FFBE68'); c.fill(rect(x + 5, 451, 54, 74, 6)); for (const y of [472, 494]) k.paper(c, rect(x + 5, y, 54, 2.6, 0), '#7A4236', { shadow: 0 }); if (people.includes(i)) { c.save(); c.clip(rect(x + 5, 451, 54, 74, 6)); k.paper(c, shape([[x + 10, 530], [x + 14, 512], [x + 32, 502], [x + 50, 512], [x + 54, 530]]), '#5A3230', { shadow: 0, edge: 0 }); k.paper(c, oval(x + 32, 488, 11, 13), '#5A3230', { shadow: 0, edge: 0 }); c.restore(); } }
      k.paper(c, rect(276, 434, 62, 200, 6), '#5A2529', { shadow: 5, edge: 0.4 }); k.paper(c, rect(288, 450, 38, 50, 5), '#FFD88C', { shadow: 0, edge: 0.3 });
      for (const x of [70, 130, 480, 540]) { k.paper(c, oval(x, 650, 19), '#0E1A20', { shadow: 4, edge: 0.4 }); k.paper(c, oval(x, 650, 7), '#5C8A88', { shadow: 0, edge: 0.3 }); } k.paper(c, rect(180, 640, 240, 12, 2), '#0E1A20', { shadow: 0 });
    }, 0, 380, CAR, 300);
    const platform = k.layer((c) => {
      k.paper(c, rect(-40, 676, 640, 26, 2), '#E3C08E', { shadow: 14, edge: 0.6, to: '#8C6A58', dir: [0, 676, 0, 702] }); k.paper(c, rect(-40, 700, 640, 320, 0), '#2F5F66', { shadow: 6, edge: 0.3, to: '#0F3540', dir: [0, 700, 0, 960] });
      for (let j = 0; j < 5; j++) { const y = 716 + j * j * 7 + j * 22; k.line(c, [[-20, y], [560, y]], '#0F3540', 2, 0.45); } for (let i = -6; i < 14; i++) k.line(c, [[270 + (i - 4) * 46, 702], [270 + (i - 4) * 110, 960]], '#0F3540', 2, 0.35);
    });
    const shelter = k.layer((c) => {
      k.paper(c, rect(38, 150, 20, 660, 3), '#0D303B', { shadow: 12, edge: 0.4, to: '#2F6C73', dir: [38, 0, 58, 0] }); k.paper(c, rect(28, 790, 40, 26, 3), '#0D303B', { shadow: 8, edge: 0.4 }); k.paper(c, rect(32, 236, 32, 12, 3), '#2F6C73', { shadow: 4, edge: 0.5 });
      c.save(); c.strokeStyle = '#0D303B'; c.lineWidth = 8; c.shadowColor = 'rgba(5,18,26,.5)'; c.shadowBlur = 8; c.shadowOffsetY = 4; for (const q of [70, 110]) { c.beginPath(); c.moveTo(56, 146 + q); c.quadraticCurveTo(58 + q * 0.2, 150, 56 + q, 142); c.stroke(); } c.restore();
      k.paper(c, cut([-40, -40], [580, -40], [580, 62], [-40, 118]), '#0D303B', { shadow: 20, edge: 0.3 }); for (let i = 0; i < 16; i++) { const x = -20 + i * 38, y = 114 - i * 3.45; k.paper(c, shape([[x, y - 8, 1], [x + 37, y - 11, 1], [x + 37, y + 16, 1], [x + 19, y + 34, 1], [x, y + 18, 1]]), i % 2 ? '#C8604F' : '#F2DDB4', { shadow: 7, edge: 0.4 }); }
      // Bench and a trunk nobody collected.
      k.paper(c, rect(392, 744, 150, 12, 3), '#A9683F', { shadow: 10, edge: 0.5 }); k.paper(c, rect(392, 700, 150, 10, 3), '#A9683F', { shadow: 8, edge: 0.5 }); k.paper(c, rect(392, 720, 150, 10, 3), '#A9683F', { shadow: 8, edge: 0.5 }); for (const x of [406, 516]) k.paper(c, rect(x, 696, 9, 108, 2), '#0D303B', { shadow: 5, edge: 0.4 });
      k.paper(c, rect(440, 700, 70, 44, 5), '#3D7A6C', { shadow: 8, edge: 0.5, to: '#174A55', dir: [510, 0, 440, 0] }); k.paper(c, rect(462, 692, 26, 10, 5), '#5A3230', { shadow: 3 }); for (const x of [452, 492]) k.paper(c, rect(x, 700, 7, 44, 0), '#D9A25C', { shadow: 2, edge: 0.3 });
    });
    const skin = SKIN.brown;
    return (c, t) => {
      // The train: in, a stop of exactly two seconds, out.
      const tr = (s) => { if (s < 3.1) { const u = Math.max(0, (3.1 - s) / 3.1); return -u * u * 1500; } if (s < 5.6) return 0; const u = (s - 5.6) / 3.4; return u * u * 1960; };
      const x = tr(t), door = inOut(t, 3.35, 3.8, 5.0, 5.5), speed = Math.abs(tr(t + 0.04) - tr(t - 0.04)) / 0.08;
      cam(c, 1.02 + 0.03 * ramp(t, 1, 5) * (1 - ramp(t, 7, 9)), 250, 560, () => {
        k.put(c, sky);
        const base = -150 + x, vib = Math.min(1, speed / 300) * wave(t, 0.23) * 1.2;
        for (let i = -3; i < 2; i++) { const cx = base + i * CAR + 60; if (cx < W + 40 && cx > -CAR - 40) k.put(c, car, cx, vib); }
        const dx = base + 60; if (door > 0) { c.save(); c.clip(rect(dx + 280, 438, 54, 196, 4)); c.fillStyle = k.lin(c, 0, 438, 0, 634, '#FFF1C4', '#FFB45E'); c.fillRect(dx + 280, 438, 54, 196); k.paper(c, rect(dx + 280 + door * 52, 438, 54, 196, 2), '#6E2E30', { shadow: 6, edge: 0.4 }); c.restore(); k.glow(c, dx + 307, 540, 200, GOLD, 0.7 * door); }
        const trainHere = inOut(t, 0.6, 2.2, 6.6, 8.4); k.glow(c, 270, 500, 330, GOLD, 0.2 * trainHere);
        k.put(c, platform);
        for (let i = -3; i < 2; i++) for (let j = 0; j < 7; j++) { if (j === 3) continue; const wx = base + 60 + i * CAR + 54 + j * 84; if (wx > -90 && wx < W + 90) k.beam(c, cut([wx - 27, 702], [wx + 27, 702], [wx + (wx - 270) * 0.34 + 40, 850], [wx + (wx - 270) * 0.34 - 40, 850]), '#FFA04F', 0.32, 6); }
        if (door > 0) k.beam(c, cut([dx + 281, 702], [dx + 334, 702], [dx + 400, 960], [dx + 236, 960]), '#FFB45E', 0.75 * door, 9);
        k.put(c, shelter);
        const hour = 11 + (42 + ramp(t, 2.9, 3.1)) / 60; at(c, 0, 0, 1, 0, () => { k.line(c, [[388, 60], [388, 128]], '#0D303B', 9); clock(k, c, 388, 214, 84, hour, { case: '#174A55' }); }); k.glow(c, 388, 214, 260, '#FFE2A8', 0.42);
        // The station master.
        const wave1 = inOut(t, 1.3, 1.9, 2.5, 3.1), sip = inOut(t, 3.9, 4.6, 5.0, 5.6), go = inOut(t, 5.7, 6.2, 7.4, 8.2), flagUp = Math.max(wave1, go), S = 0.66, coat = '#1F4753';
        k.soft(c, oval(200, 884, 100, 11), '#04141A', 0.8, 7);
        k.figure(c, (g) => at(g, 196, 888, S, 0, () => walker(k, g, {
          pose: [0.05, 0.04, -0.07, 0.03], bulk: 1.18, belly: 45, skin, coat, coatTo: '#0A222B', pants: '#16323D', hem: 58, sleeve: 0.93, shoe: '#0B1116', nod: 0.02 - sip * 0.14 + inOut(t, 4.7, 5, 5.4, 5.8) * 0.06, face: { ear: true },
          arms: [0.12 + sip * 0.78, 1.25 + sip * 1.12, lerp(0.22, 2.0 + wave(t, 0.8) * 0.12, flagUp), lerp(0.5, 0.35, flagUp)],
          hair: (h) => { hair.cap(k, h, { color: '#1B3D49' }); k.paper(h, shape([[24, 16.5, 1], [36, 12.5], [46, 17, 1], [40, 21.5], [30, 21]]), '#D9D6C6', { shadow: 1, edge: 0.3 }); },
          torso: (h, { sh, hy }) => { k.line(h, [[30, sh + 10], [50, sh + 120], [44, hy + 40]], '#0A222B', 2.4, 0.7); for (let i = 0; i < 4; i++) k.paper(h, oval(38 + Math.sin(i) * 3, sh + 56 + i * 44, 5), GOLD, { shadow: 2, edge: 0.5 }); k.paper(h, shape([[-26, sh - 12], [12, sh - 8], [30, sh + 6], [14, sh + 14], [-28, sh + 6]]), '#143540', { shadow: 3, edge: 0.4 }); },
          holdNear: (h) => { at(h, 40, 0, 2.3, -Math.PI / 2 + 1.37 + sip * 1.9 - sip * 0.42, () => { k.paper(h, shape([[-15, -26, 1], [15, -26, 1], [12, 2], [-12, 2]]), '#D5DDD2', { shadow: 3, edge: 0.7, to: '#7E9C9C', dir: [15, 0, -15, 0] }); }); },
          holdFar: (h) => { k.paper(h, limb([[-60, -4, 5], [40, 0, 5], [230, 4, 4.4]]), '#B5714B', { shadow: 3, edge: 0.4 }); const f = wave(t, 0.8) * 12 * (0.3 + flagUp), v = wave(t, 0.8, 0.25) * 14 * (0.3 + flagUp); k.paper(h, shape([[84, 8, 1], [228, 10, 1], [232 + f, 70 + v], [222 + f * 1.6, 146 + v, 1], [150 + f, 132 - v], [90 + f, 150, 1], [80 + f * 0.4, 70]]), '#5FA57A', { shadow: 4, edge: 0.4, to: '#2F6E58', dir: [100, 0, 220, 150] }); },
        })), { rim: [[5, -3, '#FFD79A', 0.55 + 0.45 * trainHere, 2.2], [2, -6, '#FFE9C4', 0.7, 2], [-3, -2, '#6B9A98', 0.35, 2]], shadow: 9 });
        k.steam(c, 288 - sip * 14, 566 - sip * 118, 90, t, 0.35, 7);
        // Low mist when the train leaves.
        for (let i = 0; i < 4; i++) { const u = (t / 9 + i / 4 + 1) % 1; c.save(); c.globalAlpha = 0.13; c.globalCompositeOperation = 'screen'; c.filter = `blur(${16 * k.S}px)`; c.fillStyle = '#CFE0D4'; c.fill(oval(u * 800 - 130, 690 + i * 8, 130, 15)); c.restore(); }
      });
    };
  },
};
