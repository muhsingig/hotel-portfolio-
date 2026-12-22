/** Come when it's raining: a blue-tiled seaside block under a big clay roof, with every umbrella in town drying on it. */
import { random } from '../../spread/graph.ts';
import { MAT, type Builder, type P3 } from '../kit/builder.ts';
import { lettering } from '../kit/lettering.ts';
import { signUv } from '../kit/signs.ts';
import { bird, cat, INK, laundry, potPlant, scooter } from '../props.ts';
import { scenery } from '../scenery.ts';
import type { Built } from './index.ts';
import { Elevation, shutters } from './elevation.ts';

const WHITE = '#F1EFE2', BLUE = '#3E86A0', DEEP = '#22647D', CLAY = '#C8623F', TIMBER = '#8A5233';

/** An open umbrella, seen from the front and a little above. */
function umbrella(b: Builder, x: number, y: number, z: number, r: number, inks: readonly [string, string], tip = 0): void {
  b.at(x, y, z, 0, 1, tip);
  const n = 6;
  for (let i = 0; i < n; i++) {
    b.paint(inks[i % 2]!, MAT.fabric);
    const a = Math.PI * (1 - i / n), c = Math.PI * (1 - (i + 1) / n), rib = (t: number, k: number): P3 => [Math.cos(t) * r * Math.sin(k), Math.cos(k) * r * 0.7, Math.sin(t) * r * 0.5 * Math.sin(k)];
    for (let j = 0; j < 4; j++) { const k0 = (j / 4) * 1.5, k1 = ((j + 1) / 4) * 1.5; b.quad(rib(a, k1), rib(c, k1), rib(c, k0), rib(a, k0)); }
  }
  b.paint(TIMBER, MAT.wood); b.box(0, -r * 0.62, 0, 0.05 * r + 0.02, r * 1.36, 0.05); b.tube([[0, -r * 0.62, 0], [0.05 * r, -r * 0.76, 0], [0.16 * r, -r * 0.76, 0], [0.2 * r, -r * 0.64, 0]], 0.03 * r + 0.01);
  b.pop();
}

function palm(b: Builder, x: number, z: number, h: number, lean: number, rnd: () => number): void {
  const top: P3 = [x + lean, h, z]; b.paint('#9A7B5E', MAT.wood); b.tube([[x, 0, z], [x + lean * 0.2, h * 0.35, z], [x + lean * 0.55, h * 0.7, z], top], [0.24, 0.13], 7);
  for (let i = 0; i < 13; i++) {
    const a = -0.35 + (i / 12) * (Math.PI + 0.7), l = 2.5 + rnd() * 0.7, d = Math.sin(i * 2.4) * 0.8; let px = top[0], py = top[1], w = 0.1;
    b.paint(i % 3 ? '#5F8D5B' : '#86AD6A', MAT.foliage, (rnd() - 0.5) * 0.2);
    for (let k = 1; k <= 5; k++) {
      const t = k / 5, nx = top[0] + Math.cos(a) * l * t, ny = top[1] + Math.sin(a) * l * t * 0.62 - t * t * 1.55, nw = 0.42 * Math.sin(Math.PI * Math.min(0.97, t * 0.85 + 0.12)), z1 = z + d * t;
      b.quad([px, py - w, z1], [nx, ny - nw, z1 + 0.05], [nx, ny + nw * 0.35, z1 + 0.05], [px, py + w * 0.35, z1]); px = nx; py = ny; w = nw;
    }
  }
  b.paint('#D98B4A', MAT.wood); for (const s of [-1, 0, 1]) b.ball(top[0] + s * 0.2, top[1] - 0.22, z + 0.22, 0.16);
}

export function lalmitti(b: Builder): Built {
  const rnd = random(29), half = 8.1, base = 3.3, z = 0;
  const e = new Elevation(b, { cols: 9, rows: 5, col: 1.8, row: 1.76, base, rnd }), top = e.top;
  // Creators live in the tall timber bays: one over the door, two high under the eaves.
  const big = new Map([[4 * 9 + 4, 0], [2 * 9 + 1, 1], [2 * 9 + 7, 2]]), covered = new Set([...big.keys()].map((k) => k - 9));
  const holes: [number, number, number, number][] = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) {
    const cell = r * 9 + c, film = big.get(cell);
    if (covered.has(cell)) continue;
    if (film !== undefined) {
      const o = e.bay(c, r, z, WHITE, MAT.stucco, { w: 1.4, h: 2.86, sill: 0.4, tall: 2, deep: 0.26, film, frame: 2 });
      holes.push([o.x0 - 0.3, o.x1 + 0.3, o.y0 - 0.5, o.y1 + 0.5]);
      b.paint(TIMBER, MAT.wood); for (const s of [-1, 1]) b.box(o.x + s * 0.79, o.y0 - 0.1, z, 0.17, 3.1, 0.24); b.box(o.x, o.y1, z, 1.86, 0.17, 0.28);
      // A little clay hood of its own, on brackets.
      b.paint(CLAY, MAT.tile); b.quad([o.x - 1.15, o.y1 + 0.12, z + 0.72], [o.x + 1.15, o.y1 + 0.12, z + 0.72], [o.x + 0.9, o.y1 + 0.52, z + 0.02], [o.x - 0.9, o.y1 + 0.52, z + 0.02]);
      b.paint(TIMBER, MAT.wood); b.box(o.x, o.y1 + 0.05, z + 0.62, 2.3, 0.08, 0.1);
      b.box(o.x, o.y0 - 0.2, z, 2.1, 0.12, 0.92); for (const s of [-1, -0.5, 0, 0.5, 1]) b.box(o.x + s * 0.98, o.y0 - 0.08, z + 0.82, 0.07, 0.56, 0.07); b.box(o.x, o.y0 + 0.44, z + 0.8, 2.06, 0.07, 0.1);
      for (let i = 0; i < 9; i++) b.box(o.x - 0.86 + i * 0.215, o.y0 - 0.08, z + 0.84, 0.03, 0.54, 0.03);
      b.leaves(o.x - 0.7, o.y0 + 0.44, z + 0.88, [0.36, 0.17, 0.14], 60, 0.1, rnd, ['#5F8D5B', '#86AD6A', INK.coral, '#F2B5A0']);
      continue;
    }
    const o = e.bay(c, r, z, WHITE, MAT.stucco, { w: 0.8, h: 1.12, sill: 0.36, deep: 0.16, frame: 1 }, (rnd() - 0.5) * 0.05), luck = rnd();
    holes.push([o.x0 - 0.5, o.x1 + 0.5, o.y0 - 0.2, o.y1 + 0.18]);
    b.paint(DEEP, MAT.wood); b.box(o.x, o.y1, z, 0.98, 0.09, 0.09); b.box(o.x, o.y0 - 0.09, z - 0.06, 1.04, 0.09, 0.26); for (const s of [-1, 1]) b.box(o.x + s * 0.44, o.y0, z, 0.08, 1.12, 0.07);
    shutters(b, o.x0 - 0.06, o.x1 + 0.06, o.y0, 1.12, z + 0.05, c % 4 === 2 ? DEEP : TIMBER, luck < 0.07 ? 0 : 0.3 + rnd() * 0.5, 0.37);
    if (luck > 0.82) umbrella(b, o.x + 0.06, o.y0 + 0.12, z + 0.6, 0.62, luck > 0.93 ? [INK.butter, '#F6C15E'] : luck > 0.88 ? [INK.coral, INK.cream] : [INK.pistachio, '#8FB07F'], 0.35);
    else if (luck > 0.64) { b.paint(BLUE, MAT.wood).box(o.x, o.y0 - 0.02, z + 0.08, 0.8, 0.17, 0.24); b.leaves(o.x, o.y0 + 0.22, z + 0.22, [0.42, 0.14, 0.13], 46, 0.1, rnd, ['#5F8D5B', '#7FA96A', INK.coral, INK.butter]); }
    else if (luck > 0.52) laundry(b, [o.x - 0.6, o.y0 - 0.04, z + 0.55], [o.x + 0.6, o.y0 - 0.04, z + 0.55], rnd, 0.9, 0.03);
  }
  // Blue flowers on every tile between the windows. Each is one small square standing on its corner.
  const clear = (x: number, y: number): boolean => !holes.some(([a, c, d, f]) => x > a && x < c && y > d && y < f);
  for (let j = 0; ; j++) {
    const y = base + 0.2 + j * 0.3; if (y > top - 0.15) break;
    for (let i = 0; i < 53; i++) {
      const x = -half + 0.24 + i * 0.3; if (!clear(x, y)) continue;
      const d = (i + j) % 2 ? 0.115 : 0.05; b.paint((i + j) % 2 ? BLUE : DEEP, MAT.metal, (rnd() - 0.5) * 0.16);
      b.quad([x - d, y, z + 0.02], [x, y - d, z + 0.02], [x + d, y, z + 0.02], [x, y + d, z + 0.02]);
    }
  }
  b.paint(DEEP, MAT.metal); for (const s of [-1, 1]) b.box(s * (half - 0.05), base, z, 0.2, top - base, 0.12);
  b.paint(BLUE, MAT.metal); b.box(0, e.y(1) - 0.07, z, half * 2 + 0.1, 0.13, 0.09); b.box(0, base - 0.05, z, half * 2 + 0.2, 0.16, 0.14);
  e.sides(half, top, z, 5, '#D5DDD6');
  veranda(b, e, half, base, z, rnd);
  b.facade = null;
  roof(b, half, top, rnd);
  const lamp = scenery(b, { seed: 47, half, trees: [], lampAt: 3.5, bloom: [INK.coral, '#F2B5A0'], walls: ['#A9BF92', '#D9A08A', '#8FB3A6', '#E2B07E'] });
  palm(b, -10.6, 2.6, 10.6, 1.3, rnd); palm(b, -12.6, 0.4, 8, -0.7, rnd); palm(b, 10.9, 2.2, 9.2, -0.9, rnd);
  scooter(b, -6.6, 0.12, 4.3, INK.pistachio, 1.2);
  return { panes: e.panes, lamp };
}

function veranda(b: Builder, e: Elevation, half: number, base: number, z: number, rnd: () => number): void {
  // Ground floor in shade, a boardwalk in front and a low clay roof on timber posts.
  const w = (half * 2) / 5, out = 2.3;
  for (let i = 0; i < 5; i++) {
    const a = -half + i * w, m = a + w / 2, door = i === 2, ow = door ? 1.8 : 2.2;
    b.paint('#E9C08E', MAT.stucco).wallWithOpening(a, 0, a + w, base, z, m - ow / 2, door ? 0.4 : 0.95, m + ow / 2, 2.55, 0.35);
    if (door) {
      b.paint(BLUE, MAT.wood); for (const s of [-1, 1]) { b.box(m + s * 0.455, 0.4, z - 0.32, 0.88, 2.12, 0.08); b.paint('#6FA9BC', MAT.wood); for (const y of [0.55, 1.5]) b.box(m + s * 0.455, y, z - 0.24, 0.54, 0.76, 0.05); b.paint(BLUE, MAT.wood); }
      b.paint(INK.brass, MAT.metal); b.ball(m - 0.12, 1.4, z - 0.16, 0.06); b.ball(m + 0.12, 1.4, z - 0.16, 0.06);
    } else { e.other(m, 1.75, z - 0.3, 2.16, 1.58, { open: true, frame: 1, curtain: i % 2 ? 0 : 4, figure: i === 1 ? 9 : i === 4 ? 1 : -1 }); b.paint(TIMBER, MAT.wood); b.box(m, 0.84, z, 2.5, 0.12, 0.2); b.box(m, 2.55, z, 2.5, 0.12, 0.12); }
  }
  b.paint('#A9724C', MAT.wood); b.box(0, 0.12, z, half * 2 + 0.6, 0.24, out); b.box(0, 0.12, z + out, 3, 0.12, 0.5);
  b.paint(CLAY, MAT.tile); b.quad([-half - 0.6, 2.72, z + out + 0.35], [half + 0.6, 2.72, z + out + 0.35], [half + 0.2, 3.42, z + 0.1], [-half - 0.2, 3.42, z + 0.1]);
  b.paint(TIMBER, MAT.wood); b.box(0, 2.6, z + out + 0.2, half * 2 + 1.1, 0.14, 0.14);
  for (let i = 0; i <= 5; i++) { const x = -half + i * w; b.box(x, 0.36, z + out - 0.14, 0.17, 2.3, 0.17); b.box(x, 2.2, z + out - 0.16, 0.44, 0.13, 0.2); b.box(x, 0.36, z + out - 0.17, 0.27, 0.3, 0.24); }
  for (const i of [0, 1, 3, 4]) { const m = -half + (i + 0.5) * w; b.box(m, 1.02, z + out - 0.1, w - 0.2, 0.09, 0.1); for (let k = 0; k < 11; k++) b.box(m - 1.35 + k * 0.27, 0.36, z + out - 0.08, 0.05, 0.68, 0.05); }
  // Name boards hang from the eaves.
  for (const [x, name] of [[-half + w * 1, 'rooms'], [half - w * 1, 'fish']] as const) {
    b.paint(TIMBER, MAT.wood).box(x, 1.86, z + out + 0.42, 2.5, 0.7, 0.07); for (const s of [-1, 1]) b.box(x + s * 0.95, 2.52, z + out + 0.42, 0.03, 0.2, 0.03);
    b.paint('#ffffff', MAT.sign).quad([x - 1.19, 1.91, z + out + 0.53], [x + 1.19, 1.91, z + out + 0.53], [x + 1.19, 2.51, z + out + 0.53], [x - 1.19, 2.51, z + out + 0.53], signUv(name));
  }
  // Buckets under the leaks, umbrellas by the door, and somebody's boat that never leaves.
  b.paint(INK.coral, MAT.metal); b.lathe(-1.45, 0.36, z + 1.5, [[0.2, 0], [0.28, 0.42], [0.3, 0.42]], 12); b.paint(INK.butter, MAT.metal); b.lathe(4.1, 0.12, z + 3.2, [[0.24, 0], [0.33, 0.5], [0.35, 0.5]], 12);
  umbrella(b, 1.75, 0.78, z + 2.75, 0.75, [INK.butter, INK.cream], -0.3); umbrella(b, -2.55, 0.74, z + 3, 0.68, [INK.coral, '#E9705C'], 0.4);
  b.at(5.9, 0.12, z + 3.5, 0.05); b.paint(BLUE, MAT.wood); b.plate([[-1.5, 0.55], [-1.15, 0.12], [-0.6, 0], [0.7, 0], [1.25, 0.14], [1.75, 0.72], [1.3, 0.6], [0, 0.5], [-1.1, 0.5]], 0, 0.5); b.paint(INK.cream, MAT.wood); b.box(0.05, 0.4, 0.5, 2.6, 0.08, 0.04); b.paint(INK.butter, MAT.fabric); b.ball(-0.4, 0.56, 0.2, 0.62, 0.2, 0.3); b.pop();
  potPlant(b, -7.6, 0.36, z + 1.9, 1.7, rnd, INK.coral); potPlant(b, 7.7, 0.36, z + 1.9, 1.9, rnd, INK.butter);
}

function roof(b: Builder, half: number, y: number, rnd: () => number): void {
  const w = half + 0.75, front = 1.15, up = 2.5, back = -2.6, rw = half - 1.9;
  b.paint(TIMBER, MAT.wood); b.box(0, y - 0.05, -0.1, half * 2 + 0.9, 0.16, 1); for (let i = 0; i <= 22; i++) b.box(-half - 0.35 + (i * (half * 2 + 0.7)) / 22, y - 0.16, 0, 0.12, 0.12, 1.05);
  b.paint(CLAY, MAT.tile);
  const n = 7; for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n, wa = w + (rw - w) * t, wc = w + (rw - w) * u, step = 0.05; b.paint(CLAY, MAT.tile, (rnd() - 0.5) * 0.16); b.quad([-wa, y + 0.08 + up * t, front + (back - front) * t + step], [wa, y + 0.08 + up * t, front + (back - front) * t + step], [wc, y + 0.08 + up * u, front + (back - front) * u], [-wc, y + 0.08 + up * u, front + (back - front) * u]); }
  for (const s of [-1, 1]) b.quad([s * w, y + 0.08, front], [s * w, y + 0.08, back * 2], [s * rw, y + up + 0.08, back], [s * rw, y + up + 0.08, back]);
  b.paint('#DE7D55', MAT.metal); b.tube([[-rw, y + up + 0.12, back], [rw, y + up + 0.12, back]], 0.16, 6); for (const s of [-1, 1]) { b.tube([[s * rw, y + up + 0.12, back], [s * w, y + 0.14, front]], 0.13, 6); b.lathe(s * rw, y + up + 0.2, back, [[0.12, 0], [0.2, 0.2], [0.08, 0.36], [0, 0.6]], 8); }
  // Two attic windows with hats on.
  for (const s of [-1, 1]) {
    const x = s * 5.5, z = 0.35; b.paint(WHITE); b.box(x, y + 0.42, z - 1.4, 1.5, 1.05, 1.4); b.paint(DEEP, MAT.wood); b.box(x, y + 0.58, z, 0.98, 0.84, 0.05); b.paint('#FFD88F', MAT.glow); for (const q of [-1, 1]) b.box(x + q * 0.22, y + 0.66, z + 0.05, 0.36, 0.68, 0.03);
    b.paint(CLAY, MAT.tile); b.plate([[x - 1.02, y + 1.44], [x + 1.02, y + 1.44], [x, y + 2.1]], z - 1.4, 1.6);
  }
  // The sign stands under an umbrella, which is the whole campaign in one picture.
  const sy = y + up + 0.45, sz = back + 0.6;
  b.paint(TIMBER, MAT.wood); for (const x of [-3.6, -1.2, 1.2, 3.6]) b.box(x, y + 1.6, sz - 0.2, 0.12, 1.5, 0.12); b.box(0, sy - 0.12, sz - 0.18, 8.6, 0.13, 0.18);
  lettering(b, 'come-when-its-raining', 0, sy + 0.06, sz, { height: 1.75, maxWidth: 8.2, depth: 0.28, face: '#FFF1D6', side: '#22647D' });
  const R = 4.9, uy = sy + 1.95, ribs = 8;
  for (let i = 0; i < ribs; i++) {
    b.paint(i % 2 ? WHITE : INK.coral, MAT.letter);
    const a = Math.PI * (1 - i / ribs), c = Math.PI * (1 - (i + 1) / ribs), P = (t: number, k: number): P3 => [Math.cos(t) * R * Math.sin(k), uy + Math.cos(k) * R * 0.5, sz - 0.5 + Math.sin(t) * 1.6 * Math.sin(k)];
    for (let j = 0; j < 6; j++) { const k0 = (j / 6) * 1.5708, k1 = ((j + 1) / 6) * 1.5708; b.quad(P(a, k1), P(c, k1), P(c, k0), P(a, k0)); }
    // The scalloped edge.
    const p = P(a, 1.5708), q = P(c, 1.5708), m: P3 = [(p[0] + q[0]) / 2, p[1] + 0.2, (p[2] + q[2]) / 2 + 0.02]; b.paint('#22647D', MAT.metal); b.tube([p, m, q], 0.045, 4);
  }
  b.paint('#22647D', MAT.metal); b.box(0, uy + R * 0.5 - 0.05, sz - 0.5, 0.14, 0.55, 0.14); b.box(0, y + up, sz - 0.62, 0.12, uy - y - up + 1.6, 0.12);
  for (const [x, f] of [[-6.1, 1], [5.6, -1]] as const) bird(b, x, y + up + 0.27 - (Math.abs(x) > rw ? 0.05 : 0), back + 0.1, f, '#E9E4D6', 1.2);
  cat(b, -3.1, y + 1.02, 0.1, 0.9);
}
