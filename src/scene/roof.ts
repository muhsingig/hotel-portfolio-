/** The crown: parapet, stepped centrepiece, tank, washing, and the audience that is not looking. */
import { random } from '../spread/graph.ts';
import { Builder, MAT, type P2 } from './kit/builder.ts';
import { signUv } from './kit/signs.ts';
import type { House } from './house.ts';
import { antenna, bird, cat, INK, laundry, potPlant, tank } from './props.ts';

export function buildRoof(b: Builder, house: House): void {
  const rnd = random(77), y = house.top + 0.58, h = house.half, e = h - 11.36, mid = 4.3, z = 0.42;
  // Wings: a low parapet with round openings, coping and ball finials.
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -h - 0.05 : mid, x1 = s < 0 ? -mid : h + 0.05, w = x1 - x0, n = 5;
    b.paint('#F0A571', MAT.stucco); b.box((x0 + x1) / 2, y, z - 0.3, w, 0.86, 0.3);
    b.paint(INK.cream); b.box((x0 + x1) / 2, y + 0.86, z - 0.38, w + 0.16, 0.12, 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + 0.24 + ((w - 0.48) * i) / n; b.paint(INK.cream).box(x, y, z, 0.34, 0.9, 0.12);
      if (i < n) { const cx = x + (w - 0.48) / n / 2; b.paint('#E4735C').box(cx, y + 0.16, z, 0.72, 0.52, 0.04); b.paint(INK.cream); b.archBand(cx, y + 0.24, z, 0.2, 0.07, 0.1, 10); b.box(cx, y + 0.2, z, 0.54, 0.06, 0.1); }
      if (i === (s < 0 ? 0 : n) || i === (s < 0 ? n : 0)) b.lathe(x, y + 0.98, z - 0.14, [[0.14, 0], [0.08, 0.08], [0.21, 0.24], [0.2, 0.36], [0.1, 0.46], [0.03, 0.56], [0, 0.66]], 12);
    }
  }
  // Centrepiece: three steps, a rising sun and the name of the house.
  const steps: P2[] = [[-mid, 0], [mid, 0], [mid, 1.35], [3.35, 1.35], [3.35, 1.95], [2.35, 1.95], [2.35, 2.55], [-2.35, 2.55], [-2.35, 1.95], [-3.35, 1.95], [-3.35, 1.35], [-mid, 1.35]];
  b.at(0, y, 0); b.paint('#E4735C').plate(steps, z - 0.5, 0.62);
  b.paint(INK.cream); for (const [x, w, t] of [[3.83, 1.14, 1.35], [2.85, 1.2, 1.95]] as const) for (const s of [-1, 1]) b.box(s * x, t, z - 0.56, w, 0.13, 0.8);
  b.box(0, 2.55, z - 0.56, 4.96, 0.15, 0.84); b.box(0, 2.7, z - 0.4, 3.4, 0.12, 0.6);
  for (const s of [-1, 1]) for (const x of [4.12, 3.86, 3.6]) b.box(s * x, 0, z + 0.12, 0.13, 1.35, 0.09);
  b.paint('#F6C987'); b.plate([...Array.from({ length: 13 }, (_, i) => [Math.cos((i / 12) * Math.PI) * 0.62, 1.06 + Math.sin((i / 12) * Math.PI) * 0.62] as const)], z + 0.12, 0.16);
  for (let i = 0; i < 11; i++) { const a = ((i + 0.5) / 11) * Math.PI, c = Math.cos(a), q = Math.sin(a), l = 1.36 + (i % 2) * 0.14; b.paint(i % 2 ? INK.cream : '#F6B878'); b.plate([[c * 0.72 + q * 0.055, 1.06 + q * 0.72 - c * 0.055], [c * l + q * 0.12, 1.06 + q * l - c * 0.12], [c * l - q * 0.12, 1.06 + q * l + c * 0.12], [c * 0.72 - q * 0.055, 1.06 + q * 0.72 + c * 0.055]], z + 0.12, 0.1); }
  b.paint(INK.cream).box(0, 0.12, z + 0.12, 5.9, 0.92, 0.1);
  b.paint('#ffffff', MAT.sign).quad([-2.85, 0.18, z + 0.235], [2.85, 0.18, z + 0.235], [2.85, 0.98, z + 0.235], [-2.85, 0.98, z + 0.235], signUv('plaque'));
  b.pop();
  // Behind: the water tank everyone is proud of, and somebody's Monday.
  tank(b, 0, y + 1.9, -2.2, 0.95, 1.25, INK.pistachio, 0.9);
  tank(b, 6.0, y + 0.4, -2.4, 0.85, 1.15, '#F2D9A6', 1.1);
  b.paint(INK.teal, MAT.metal); for (const x of [7.35 + e, 10.7 + e]) b.box(x, y, -1.4, 0.07, 2.3, 0.07);
  laundry(b, [7.4 + e, y + 2.22, -1.36], [10.7 + e, y + 2.22, -1.36], rnd, 1.75, 0.12);
  antenna(b, 11 + e, y, -2.4, 2.9);
  for (const [x, s] of [[-10.7 - e, 1.7], [-5.4, 1.5], [5.2, 1.5]] as const) potPlant(b, x, y + 0.1, -0.5, s * 1.3, rnd, INK.coral);
  cat(b, -7.9 - e, y + 0.98, z - 0.16, 1.15);
  const flock = ['#4F6B70', '#6B8486', '#3F5D63', '#7FA96A'];
  for (const [i, x] of [6.5, 7.1, 8.5, 9.0, 9.5].entries()) bird(b, x + e, y + 0.98, z - 0.12, 1, flock[i % 4]!, 1.35);
  bird(b, -2.9, y + 2.08, z - 0.1, 1, flock[0]!, 1.35); bird(b, 1.9, y + 2.82, z, 1, flock[2]!, 1.3);
}

/** The billboard is its own object, so the layout can place it where the sky is free. */
export function buildBillboard(b: Builder): void {
  const w = 8.2, h = 2.9; b.backs = true;
  b.paint(INK.deepTeal, MAT.metal); for (const x of [-3, -1, 1, 3]) { b.box(x, -2.6, -0.3, 0.16, 2.7, 0.16); b.tube([[x, -2.5, -1.4], [x, 1.8, -0.2]], 0.05); }
  for (const s of [-1, 1]) b.tube([[s * 3, -2.4, -0.2], [s, -0.1, -0.2]], 0.045);
  b.paint(INK.wood, MAT.wood).box(0, -0.12, -0.12, w + 0.36, h + 0.24, 0.16); b.paint(INK.cream, MAT.wood);
  for (const y of [-0.16, h + 0.02]) b.box(0, y, -0.08, w + 0.44, 0.16, 0.24); for (const s of [-1, 1]) b.box(s * (w / 2 + 0.1), -0.1, -0.08, 0.16, h + 0.2, 0.24);
  b.paint('#ffffff', MAT.sign).quad([-w / 2, 0, 0.06], [w / 2, 0, 0.06], [w / 2, h, 0.06], [-w / 2, h, 0.06], signUv('billboard'));
  b.paint(INK.stone, MAT.wood).box(0, -0.42, 0.1, w + 0.3, 0.09, 0.6);
  for (let i = 0; i < 4; i++) { const x = -3 + i * 2; b.paint(INK.deepTeal, MAT.metal).tube([[x, h + 0.1, 0], [x, h + 0.42, 0.3], [x, h + 0.42, 0.8]], 0.035); b.ball(x, h + 0.42, 0.85, 0.16, 0.1, 0.13, 8); b.paint('#FFD9A0', MAT.glow).ball(x, h + 0.35, 0.86, 0.1, 0.05, 0.08, 8); }
  for (const [i, x] of [-2.4, -1.9, 2.5].entries()) bird(b, x, h + 0.18, 0.02, i === 2 ? 1 : -1, '#3F5D63', 1.5);
  b.backs = false;
}
