/** Four o'clock face: coral stucco, arched balconies, pistachio shutters, and a sun that never quite sets on the roof. */
import { random } from '../../spread/graph.ts';
import { CORNICE, HOOD, STRING } from '../house.ts';
import { MAT, type Builder, type P2 } from '../kit/builder.ts';
import { lettering } from '../kit/lettering.ts';
import { signUv } from '../kit/signs.ts';
import { airCon, awning, bird, cat, INK, laundry, potPlant, railing, scooter, tank } from '../props.ts';
import { scenery } from '../scenery.ts';
import type { Built } from './index.ts';
import { Elevation, shutters } from './elevation.ts';

const WALL = '#E2705F', DEEP = '#CF5F52', TRIM = '#FBE8C6', GREEN = '#8FB07F';

export function saanjh(b: Builder): Built {
  const rnd = random(17), half = 8.1, base = 3.7, z = 0;
  const e = new Elevation(b, { cols: 9, rows: 6, col: 1.8, row: 2.12, base, rnd }), top = e.top;
  const big = new Map([[2 * 9 + 4, 1], [5 * 9 + 2, 0], [5 * 9 + 4, 2], [5 * 9 + 6, 3]].map(([cell, film]) => [cell!, film!]));
  // Large windows cover their own row and the one above.
  const covered = new Set([...big.keys()].map((k) => k - 9));
  for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) {
    const cell = r * 9 + c, film = big.get(cell);
    if (covered.has(cell)) continue;
    if (film !== undefined) {
      const o = e.bay(c, r, z, WALL, MAT.stucco, { w: 1.34, h: 3.05, sill: 0.42, tall: 2, arch: true, deep: 0.32, film, frame: 2 });
      b.paint(TRIM); b.archBand(o.x, o.y1 - 0.67, z, 0.67, 0.15, 0.13, 14); for (const s of [-1, 1]) { b.box(o.x + s * 0.745, o.y0, z, 0.15, 3.05 - 0.67, 0.13); b.box(o.x + s * 0.745, o.y1 - 0.75, z, 0.24, 0.12, 0.18); }
      b.box(o.x, o.y1 - 0.02, z, 0.26, 0.34, 0.24);
      // Its own little balcony, round-bellied, with something in flower.
      const y = o.y0 - 0.16, d = 0.95;
      b.paint(TRIM, MAT.stucco, -0.03); b.ledge(o.x - 1.02, o.x + 1.02, y - 0.14, z, [[d - 0.2, 0], [d - 0.05, 0.05], [d, 0.12], [d + 0.04, 0.16], [d + 0.04, 0.24], [0, 0.26]]);
      for (const s of [-0.7, 0.7]) { b.at(o.x + s, y - 0.14, z, -Math.PI / 2); b.plate([[0, -0.6], [0.12, -0.5], [0.2, -0.26], [0.55, -0.12], [d - 0.2, -0.06], [d - 0.2, 0], [0, 0]], -0.07, 0.14); b.pop(); }
      railing(b, o.x - 0.98, o.x + 0.98, y + 0.12, z, d, 'turned', TRIM, 0.62);
      potPlant(b, o.x - 0.68, y + 0.12, z + 0.5, 1.5, rnd, INK.butter); potPlant(b, o.x + 0.7, y + 0.12, z + 0.5, 1.25, rnd, '#F2B5A0');
      continue;
    }
    const o = e.bay(c, r, z, WALL, MAT.stucco, { w: 0.84, h: 1.36, sill: 0.4, arch: r === 0, frame: 0 }, (rnd() - 0.5) * 0.06);
    b.paint(TRIM, MAT.stucco, -0.04);
    if (r === 0) { b.archBand(o.x, o.y1 - 0.42, z, 0.42, 0.09, 0.08); for (const s of [-1, 1]) b.box(o.x + s * 0.465, o.y0, z, 0.09, 0.94, 0.08); }
    else { for (const s of [-1, 1]) b.box(o.x + s * 0.455, o.y0, z, 0.07, 1.36, 0.07); b.ledge(o.x - 0.62, o.x + 0.62, o.y1 + 0.03, z, HOOD.map(([d, h]) => [d * 1.4, h * 1.5] as P2)); }
    b.box(o.x, o.y0 - 0.1, z - 0.08, 1.12, 0.1, 0.32);
    const luck = rnd();
    if (r > 0) shutters(b, o.x0 - 0.04, o.x1 + 0.04, o.y0, 1.36, z + 0.04, GREEN, luck < 0.08 ? 0 : 0.35 + rnd() * 0.3, 0.38);
    if (luck > 0.84) airCon(b, o.x + 0.1, o.y0 - 0.52, z);
    else if (luck > 0.6) { b.paint(INK.wood, MAT.wood).box(o.x, o.y0 - 0.02, z + 0.1, 0.86, 0.2, 0.26); b.leaves(o.x, o.y0 + 0.24, z + 0.24, [0.48, 0.15, 0.14], 60, 0.1, rnd, ['#5F8D5B', '#7FA96A', '#A3C08D', INK.butter, '#F2B5A0']); }
    else if (luck > 0.5) laundry(b, [o.x - 0.62, o.y0 - 0.02, z + 0.62], [o.x + 0.62, o.y0 - 0.02, z + 0.62], rnd, 1, 0.03);
  }
  // Corners, bands and the main cornice.
  for (const s of [-1, 1]) { b.paint(TRIM, MAT.stucco, -0.05); for (let y = base; y < top - 0.2; y += 0.53) b.box(s * (half - 0.16), y, z, 0.42, 0.47, 0.1 + 0.04 * (Math.round(y / 0.53) % 2)); }
  b.paint(TRIM, MAT.stucco, -0.04); b.ledge(-half - 0.05, half + 0.05, e.y(3) - 0.1, z, STRING); b.ledge(-half - 0.1, half + 0.1, e.y(0) - 0.12, z, STRING.map(([d, h]) => [d * 1.5, h * 1.3] as P2));
  b.ledge(-half - 0.25, half + 0.25, top - 0.04, z, CORNICE); for (let i = 0; i <= 26; i++) b.box(-half + 0.2 + ((half * 2 - 0.4) * i) / 26, top + 0.04, z, 0.18, 0.22, 0.54);
  e.sides(half, top + 0.4, z, 5, DEEP);
  ground(b, e, half, base, z, rnd);
  b.facade = null;
  roof(b, half, top + 0.6, rnd);
  const lamp = scenery(b, { seed: 71, half, bloom: ['#F6C15E', '#FFD680', '#F2A860'], lampAt: 4.35 });
  scooter(b, 6.4, 0.12, 4.1, INK.butter, 1.25);
  return { panes: e.panes, lamp };
}

function ground(b: Builder, e: Elevation, half: number, base: number, z: number, rnd: () => number): void {
  const wall = '#F0B48C';
  b.paint(TRIM); b.ledge(-half - 0.1, half + 0.1, base - 0.3, z, [[0.06, 0], [0.12, 0.08], [0.3, 0.14], [0.36, 0.22], [0.36, 0.3], [0, 0.34]]);
  // Five arches: chemist, chemist, door, tea, tea.
  const w = (half * 2) / 5;
  for (let i = 0; i < 5; i++) {
    const a = -half + i * w, m = a + w / 2, door = i === 2, ow = door ? 1.9 : 2.36;
    b.paint(wall, MAT.stucco).wallWithOpening(a, 0, a + w, base, z, m - ow / 2, door ? 0.24 : 0.7, m + ow / 2, 3.02, 0.5, true);
    b.paint(TRIM); b.archBand(m, 3.02 - ow / 2, z, ow / 2, 0.14, 0.12, 16); b.box(m, 2.98, z, 0.24, 0.4, 0.22);
    b.box(a, 0, z, 0.36, 2.2, 0.16); b.box(a, 2.2, z, 0.5, 0.18, 0.24); b.paint(INK.stone, MAT.stone).box(m, 0, z, w - 0.4, 0.2, 0.14);
    if (door) {
      b.paint('#3F6B52', MAT.wood); for (const s of [-1, 1]) { b.box(m + s * 0.48, 0.24, z - 0.42, 0.94, 1.85, 0.08); b.paint(GREEN, MAT.wood); for (const y of [0.42, 1.22]) b.box(m + s * 0.48, y, z - 0.34, 0.58, 0.64, 0.05); b.paint('#3F6B52', MAT.wood); }
      b.paint(INK.brass, MAT.metal); for (const s of [-1, 1]) b.ball(m + s * 0.1, 1.12, z - 0.3, 0.055);
      e.other(m, 2.52, z - 0.44, 1.9, 0.9, { open: true, frame: 1 });
      b.paint(INK.stone, MAT.stone); b.box(m, 0.12, z - 0.4, 2.6, 0.13, 1.3); b.box(m, 0, z - 0.4, 3.1, 0.13, 1.8);
      for (const s of [-1, 1]) potPlant(b, m + s * 1.36, 0.13, z + 0.7, 2.5, rnd, INK.butter);
    } else {
      e.other(m, 1.86, z - 0.42, 2.3, 2.3, { open: true, frame: i < 2 ? 1 : 2, curtain: 2, figure: i === 1 ? 3 : i === 3 ? 4 : -1 });
      b.paint(i < 2 ? '#3F6B52' : INK.teal, MAT.wood).box(m, 0.62, z - 0.3, ow + 0.1, 0.12, 0.5);
      // Bottles on the chemist's shelf, bun trays for the tea shop.
      for (let k = 0; k < 9; k++) {
        const x = m - 0.98 + k * 0.245;
        if (i < 2) { b.paint(['#F4796B', '#FFD680', '#A9C99A', '#FFF6E6', '#2F7387'][k % 5]!, MAT.metal); b.lathe(x, 0.74, z - 0.12, [[0.07, 0], [0.075, 0.16 + (k % 3) * 0.06], [0.03, 0.22 + (k % 3) * 0.06], [0.03, 0.3 + (k % 3) * 0.06], [0, 0.31 + (k % 3) * 0.06]], 8); }
        else if (k % 2 === 0) b.paint('#D98B4A', MAT.fabric).ball(x, 0.8, z - 0.1, 0.13, 0.09, 0.13, 8);
      }
    }
  }
  for (const [x, name, inks] of [[-half + w, 'chemist', ['#8FB07F', TRIM]], [half - w, 'tea', [INK.apricot, TRIM]]] as const) {
    awning(b, x - w + 0.35, x + w - 0.35, 2.86, z + 0.05, 1.25, 0.42, inks);
    b.paint(INK.wood, MAT.wood).box(x, 2.92, z + 0.16, 4.1, 0.66, 0.1); b.paint('#ffffff', MAT.sign).quad([x - 1.98, 2.97, z + 0.28], [x + 1.98, 2.97, z + 0.28], [x + 1.98, 3.53, z + 0.28], [x - 1.98, 3.53, z + 0.28], signUv(name));
  }
  for (const s of [-1, 1]) { const x = half - 3.2 + s * 0.9; b.paint(INK.teal, MAT.wood); b.cylinder(x, 0.6, z + 2.1, 0.36, 0.05, 14); b.box(x, 0.13, z + 2.07, 0.07, 0.5, 0.07); b.cylinder(x - 0.56, 0.42, z + 2.1, 0.18, 0.05, 10); b.box(x - 0.56, 0.13, z + 2.07, 0.05, 0.3, 0.05); }
}

function roof(b: Builder, half: number, y: number, rnd: () => number): void {
  const z = 0.2;
  b.paint('#EFA07C'); b.box(0, y, z - 0.3, half * 2, 0.8, 0.3); b.paint(TRIM); b.box(0, y + 0.8, z - 0.38, half * 2 + 0.2, 0.13, 0.5);
  for (let i = 0; i <= 8; i++) { const x = -half + 0.2 + ((half * 2 - 0.4) * i) / 8; b.box(x, y, z, 0.3, 0.86, 0.12); if (i === 0 || i === 8) b.lathe(x, y + 0.93, z - 0.13, [[0.15, 0], [0.09, 0.08], [0.23, 0.26], [0.22, 0.38], [0.1, 0.5], [0, 0.7]], 12); }
  // The four o'clock sun: half a disc with rays, and the name written across it.
  const cy = y + 0.9, arc = (r: number, n = 24): P2[] => Array.from({ length: n + 1 }, (_, i) => [Math.cos((i / n) * Math.PI) * r, Math.sin((i / n) * Math.PI) * r] as const);
  b.at(0, cy, -1.2);
  for (let i = 0; i < 15; i++) { const a = ((i + 0.5) / 15) * Math.PI, c = Math.cos(a), q = Math.sin(a), l = i % 2 ? 4.3 : 3.75; b.paint(i % 2 ? '#F6B878' : TRIM, MAT.metal); b.plate([[c * 2.75 + q * 0.13, q * 2.75 - c * 0.13], [c * l + q * 0.24, q * l - c * 0.24], [c * l - q * 0.24, q * l + c * 0.24], [c * 2.75 - q * 0.13, q * 2.75 + c * 0.13]], 0, 0.12); }
  b.paint('#FFD680', MAT.letter).plate(arc(2.6), 0, 0.2); b.paint('#F6A860', MAT.metal).plate(arc(2.75), -0.02, 0.12);
  b.pop();
  b.paint(INK.deepTeal, MAT.metal); for (const x of [-4.6, -2.3, 0, 2.3, 4.6]) { b.box(x, y, -0.86, 0.1, 1.2, 0.1); b.tube([[x, y + 1.1, -0.8], [x, y, -2]], 0.04); } b.box(0, y + 1.12, -0.9, 10.4, 0.12, 0.16);
  lettering(b, 'four-oclock-face', 0, y + 1.42, -0.85, { height: 3.7, maxWidth: 10.6, depth: 0.3, face: '#FFF1D6', side: '#B9473B' });
  tank(b, 6.2, y + 0.2, -2.6, 0.85, 1.15, INK.pistachio, 0.9); tank(b, -6.4, y + 0.2, -3, 0.7, 1, TRIM, 0.7);
  cat(b, 4.6, y + 0.93, z - 0.16, 0.95); for (const [x, f] of [[-6.6, 1], [-6, 1], [6.7, -1]] as const) bird(b, x, y + 0.93, z - 0.12, f, '#4F6B70', 1.2);
  potPlant(b, -4.4, y + 0.1, -0.4, 1.9, rnd, INK.butter);
}
