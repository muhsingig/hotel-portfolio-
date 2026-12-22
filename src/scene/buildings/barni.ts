/** Mess food rescue: a wooden chawl with open galleries, a student mess downstairs and a very large jar of mango pickle on the roof. */
import { random } from '../../spread/graph.ts';
import { MAT, type Builder, type P2, type P3 } from '../kit/builder.ts';
import { lettering } from '../kit/lettering.ts';
import { signUv, type BoardName } from '../kit/signs.ts';
import { antenna, bird, cat, disc, INK, laundry, potPlant } from '../props.ts';
import { scenery } from '../scenery.ts';
import { Elevation } from './elevation.ts';
import type { Built } from './index.ts';

type Rnd = () => number;
const MUSTARD = '#DDA23C', SAGE = '#8FA97C', TIMBER = '#8A5230', DARK = '#5E3823', LACE = '#F6DDA8', STEEL = '#9DB0AC', DOOR = '#4F7A5E';
const CLAY = ['#B9583A', '#C76A45', '#A94F37', '#D07C50', '#BE6240'];
const COL = 1.76, FLOOR = 2.95, BASE = 3.4, HALF = 7.92, DEEP = 1.3;
/** Large windows as floor, column and number. Floor 0 is the top one. */
const LARGE = [[1, 5, 0], [2, 1, 1], [0, 2, 2], [2, 7, 3]] as const;

const large = (f: number, c: number): number | undefined => LARGE.find(([p, q]) => p === f && q === c)?.[2];
const mixed = (a: string, b: string, t: number): string => `#${[1, 3, 5].map((i) => { const p = parseInt(a.slice(i, i + 2), 16), q = parseInt(b.slice(i, i + 2), 16); return Math.round(p + (q - p) * Math.min(1, Math.max(0, t))).toString(16).padStart(2, '0'); }).join('')}`;

export function barni(b: Builder): Built {
  const rnd = random(29), e = new Elevation(b, { cols: 9, rows: 6, col: COL, row: FLOOR / 2, base: BASE, rnd });
  /** Old timber sags between its ends, each floor in its own way. */
  const sag = (f: number, x: number): number => -[0.1, 0.17, 0.12][f]! * Math.cos((x / HALF) * 1.4 + [0.6, -0.4, 0.3][f]!) + 0.07;
  const floor = (f: number): number => BASE + (2 - f) * FLOOR;
  for (let f = 0; f < 3; f++) {
    for (let c = 0; c < 9; c++) if (large(f, c) === undefined) home(b, e, f, c, floor(f), rnd); else bigWindow(b, e, f, c, floor(f), rnd);
    gallery(b, f, floor(f), (x) => floor(f) + sag(f, x), (x) => (f === 0 ? floor(0) + FLOOR : floor(f - 1) + sag(f - 1, x)), rnd);
  }
  e.sides(HALF, e.top, 0, 5, '#B98236');
  b.paint(DARK, MAT.wood); for (const s of [-1, 1]) b.box(s * (HALF - 0.02), 0, 0, 0.3, e.top, 0.1);
  mess(b, e, rnd);
  b.facade = null;
  roof(b, e.top, rnd);
  const lamp = scenery(b, { seed: 23, half: HALF, walls: ['#A9BF92', '#D9A08A', '#C99A6A', '#8FB3A6'], bloom: ['#F4796B', '#FFB27A', '#E9705C'], lampAt: -7.3, trees: [1] });
  return { panes: e.panes, lamp };
}

/** One room: a door or a window on the gallery, and the small window of its sleeping loft above, let to somebody else. */
function home(b: Builder, e: Elevation, f: number, c: number, y: number, rnd: Rnd): void {
  const x = e.x(c), a = x - COL / 2, z = a + COL, door = (c + f) % 2 === 0, split = y + 2.02;
  const paint = [MUSTARD, '#E3AE4E', '#D2923A', '#A9B07A', '#DDA23C'][Math.floor(rnd() * 5)]!, wood = [DOOR, '#7A9A6C', '#2F6B70', '#B5563C'][Math.floor(rnd() * 4)]!;
  const w = door ? 0.86 : 0.94, y0 = y + (door ? 0.03 : 0.7), y1 = y + 1.86, h = y1 - y0;
  b.paint(paint, MAT.stucco, (rnd() - 0.5) * 0.08);
  b.wallWithOpening(a, y, z, split, 0, x - w / 2, y0, x + w / 2, y1, 0.2);
  b.wallWithOpening(a, split, z, y + FLOOR, 0, x - 0.5, y + 2.18, x + 0.5, y + 2.66, 0.18);
  const who = rnd() < 0.5 ? Math.floor(rnd() * 16) : -1, r = f * 2 + 1;
  e.panes.push({ x, y: (y0 + y1) / 2, z: -0.18, w, h, col: c, row: r, seed: rnd(), figure: who, curtain: who >= 0 ? 0 : Math.floor(rnd() * 5), frame: 1 });
  e.panes.push({ x, y: y + 2.42, z: -0.16, w: 1, h: 0.48, col: c, row: r - 1, seed: rnd(), figure: -1, curtain: rnd() < 0.5 ? 2 : 0, frame: 1 });
  // Timber surrounds, one board across both windows.
  b.paint(TIMBER, MAT.wood);
  for (const s of [-1, 1]) { b.box(x + s * (w / 2 + 0.05), y0, 0, 0.1, h, 0.07); b.box(x + s * 0.55, y + 2.18, 0, 0.1, 0.48, 0.06); }
  b.box(x, y1, 0, w + 0.36, 0.13, 0.12); b.box(x, y + 2.66, 0, 1.24, 0.09, 0.1); b.box(x, y + 2.1, 0, 1.24, 0.08, 0.12);
  if (!door) b.box(x, y0 - 0.09, -0.1, w + 0.24, 0.09, 0.26);
  for (const s of [-1, 1]) {
    const open = 0.55 + rnd() * 0.5, lw = w * 0.46;
    b.paint(wood, door ? MAT.wood : MAT.louvre).at(x + s * (w / 2 + 0.03), y0, 0.08, s * -open).box(s * (lw / 2 + 0.02), 0, 0, lw, h, 0.05);
    if (door) { b.paint(wood, MAT.wood, 0.3); for (const [k, t] of [[0.14, 0.62], [0.92, 0.74]] as const) b.box(s * (lw / 2 + 0.02), k, 0.05, lw - 0.16, t, 0.03); }
    b.pop();
  }
  if (door && rnd() < 0.7) garland(b, x, y1 + 0.02, 0.15, w + 0.3);
}

/** A flat round spot facing the street. */
function dot(b: Builder, x: number, y: number, z: number, r: number, n = 8): void {
  const ids = disc(x, y, r, n).map(([p, q]) => b.vert(p, q, z, 0, 0.2, 1)); for (let i = 1; i + 1 < n; i++) b.tri(ids[0]!, ids[i]!, ids[i + 1]!);
}
/** Marigolds over the door. */
function garland(b: Builder, x: number, y: number, z: number, w: number): void {
  for (let i = 0; i <= 10; i++) { const t = i / 10; b.paint(i % 3 === 1 ? '#FFD680' : '#F08A3C', MAT.foliage); dot(b, x + (t - 0.5) * w, y - 0.02 - Math.abs(Math.sin(t * Math.PI * 2)) * 0.13, z + (i % 2) * 0.03, 0.062); }
}

/** Somebody closed in their stretch of the gallery with a tall window. Nobody has asked them about the permit. */
function bigWindow(b: Builder, e: Elevation, f: number, c: number, y: number, rnd: Rnd): void {
  const film = large(f, c)!, z = 1.38, a = e.x(c) - COL / 2, d = a + COL, wood = ['#5E8A6C', '#C8604A', '#2F6F74', '#5E8A6C'][film]!;
  const o = e.bay(c, f * 2 + 1, z, wood, MAT.wood, { w: 1.44, h: 2.56, sill: 0.17, tall: 2, deep: 0.18, film, frame: 1 });
  b.paint(wood, MAT.wood, -0.1); b.quad([a, y, 0], [a, y, z], [a, y + FLOOR, z], [a, y + FLOOR, 0]); b.quad([d, y, z], [d, y, 0], [d, y + FLOOR, 0], [d, y + FLOOR, z]);
  b.paint(LACE, MAT.wood);
  for (const s of [-1, 1]) b.box(o.x + s * 0.79, y - 0.06, z, 0.14, FLOOR - 0.02, 0.09);
  b.box(o.x, o.y1 + 0.01, z, 1.72, 0.12, 0.12); b.box(o.x, o.y0 - 0.1, z, 1.72, 0.1, 0.14);
  tiles(b, o.x - 1.06, o.x + 1.06, [o.y1 + 0.13, z + 0.4], [o.y1 + 0.34, z], 1, rnd, 0.265);
  // A flower box, hung low so that the view stays open.
  b.paint(TIMBER, MAT.wood).box(o.x, y - 0.24, z + 0.12, 1.3, 0.24, 0.26); for (const s of [-1, 1]) b.box(o.x + s * 0.5, y - 0.4, z, 0.07, 0.2, 0.3);
  b.leaves(o.x, y + 0.08, z + 0.28, [0.68, 0.14, 0.16], 84, 0.1, rnd, ['#5F8D5B', '#7FA96A', '#A3C08D', INK.coral, '#FFD680', '#F2B5A0']);
}

/** Boards, rail, posts and lace of one gallery. `at` is its floor and `over` the floor above, both a little bent. */
function gallery(b: Builder, f: number, y: number, at: (x: number) => number, over: (x: number) => number, rnd: Rnd): void {
  const N = 18, W = HALF + 0.1, step = (W * 2) / N;
  for (let i = 0; i < N; i++) {
    const p = -W + i * step, q = p + step, u = at(p), v = at(q);
    b.paint('#A9764A', MAT.wood, (rnd() - 0.5) * 0.12); b.quad([p, u, DEEP], [q, v, DEEP], [q, v, 0], [p, u, 0]);
    b.paint(TIMBER, MAT.wood, (rnd() - 0.5) * 0.1); b.quad([p, u - 0.17, 0], [q, v - 0.17, 0], [q, v - 0.17, DEEP], [p, u - 0.17, DEEP]);
    b.quad([p, u - 0.19, DEEP + 0.03], [q, v - 0.19, DEEP + 0.03], [q, v + 0.02, DEEP + 0.03], [p, u + 0.02, DEEP + 0.03]);
  }
  const post = (i: number): boolean => large(f, i) === undefined && large(f, i - 1) === undefined, front = DEEP - 0.12;
  for (let i = 0; i <= 9; i++) {
    const x = i === 0 ? -HALF + 0.02 : i === 9 ? HALF - 0.02 : -HALF + i * COL;
    if (!post(i)) continue;
    const u = at(x), top = over(x) - 0.17, h = top - u, lean = (rnd() - 0.5) * 0.025;
    b.at(x, u, front, 0, 1, lean); b.paint(SAGE, MAT.wood);
    b.box(0, 0, -0.1, 0.2, 0.7, 0.2); b.box(0, h - 0.42, -0.1, 0.19, 0.42, 0.2); b.box(0, h - 0.5, -0.12, 0.26, 0.07, 0.24);
    const s = h - 1.2; b.lathe(0, 0.7, 0, [[0.1, 0], [0.12, 0.04], [0.06, 0.1], [0.1, s * 0.2], [0.105, s * 0.3], [0.07, s * 0.62], [0.055, s * 0.82], [0.1, s * 0.92], [0.06, s]], 6);
    b.pop();
    // Carved brackets: a leaf curling out to each side.
    b.paint(LACE, MAT.wood);
    for (const k of [-1, 1]) {
      if ((i === 0 && k < 0) || (i === 9 && k > 0)) continue;
      const shape: P2[] = [[0.1, -0.02], [0.1, -0.62], [0.18, -0.58], [0.17, -0.4], [0.3, -0.3], [0.42, -0.27], [0.46, -0.13], [0.62, -0.1], [0.62, -0.02]];
      b.plate((k > 0 ? shape : shape.map(([p, q]) => [-p, q] as const).reverse()).map(([p, q]) => [x + p, top + q] as const).reverse(), front - 0.03, 0.06);
    }
  }
  for (let c = 0; c < 9; c++) {
    if (large(f, c) !== undefined) continue;
    const x0 = -HALF + c * COL + 0.1, x1 = x0 + COL - 0.2, m = (x0 + x1) / 2, u = at(m), w = x1 - x0, rail = u + 0.64, slope = Math.atan2(at(x1) - at(x0), w);
    b.at(m, u, 0, 0, 1, slope);
    b.paint(TIMBER, MAT.wood); b.box(0, 0.6, front - 0.07, w, 0.08, 0.15); b.box(0, 0.08, front - 0.04, w, 0.06, 0.08);
    b.paint(SAGE, MAT.wood);
    if (f === 0) for (let i = 0; i < 9; i++) b.lathe(-w / 2 + (w * (i + 0.5)) / 9, 0.14, front, [[0.03, 0], [0.055, 0.1], [0.025, 0.2], [0.05, 0.32], [0.03, 0.46]], 6);
    else if (f === 1) for (let i = 0; i < 3; i++) { const p = -w / 2 + (w * (i + 0.5)) / 3, t = Math.atan2(0.46, w / 3); for (const s of [-1, 1]) b.at(p, 0.37, front - 0.02 + s * 0.012, 0, 1, s * t).box(0, -0.028, 0, Math.hypot(0.46, w / 3) - 0.04, 0.056, 0.035).pop(); dot(b, p, 0.37, front + 0.05, 0.075); }
    else for (let i = 0; i < 7; i++) { const p = -w / 2 + (w * (i + 0.5)) / 7, k = w / 14; b.plate([[p - k * 0.86, 0.14], [p + k * 0.86, 0.14], [p + k * 0.35, 0.31], [p + k * 0.86, 0.42], [p + k * 0.86, 0.6], [p - k * 0.86, 0.6], [p - k * 0.86, 0.42], [p - k * 0.35, 0.31]], front - 0.02, 0.035); }
    b.pop();
    // Life on the gallery.
    const luck = rnd(), free = (k: number): boolean => k >= 0 && k < 9 && large(f, k) === undefined;
    if (luck < 0.34) laundry(b, [x0, u + 2.36, 0.42], [x1, u + 2.36, 0.42], rnd, 1.05, 0.05);
    else if (luck < 0.5) quilt(b, m + (rnd() - 0.5) * 0.4, rail + 0.03, DEEP + 0.06, rnd);
    else if (luck < 0.66) for (let i = 0; i < 3; i++) barrel(b, m - 0.4 + i * 0.34, u + 0.68, front - 0.02, 0.62 + (i % 2) * 0.2);
    else if (luck < 0.86) { potPlant(b, m - 0.34, u, 0.8, 1.7, rnd, INK.coral); potPlant(b, m + 0.42, u, 0.8, 1.45, rnd, rnd() < 0.5 ? '#FFD680' : undefined); }
    else for (let i = 0; i < 2; i++) brass(b, m - 0.2 + i * 0.44, u + 0.68, front, 0.9 - i * 0.2);
    if (free(c + 1) && c % 3 === 1) { b.paint(DARK, MAT.metal).box(x0 + 0.17, over(x0) - 0.72, 0.62, 0.02, 0.55, 0.02); b.lathe(x0 + 0.17, over(x0) - 0.76, 0.63, [[0.15, 0], [0.05, 0.1], [0.03, 0.14]], 8); b.paint('#FFD9A0', MAT.glow).ball(x0 + 0.17, over(x0) - 0.79, 0.63, 0.07, 0.07, 0.07, 6); }
  }
  // Fretwork hanging from the boards above, cut by hand and slightly uneven.
  for (let c = 0; c < 9; c++) {
    if (large(f, c) !== undefined) continue;
    const p = -HALF + c * COL + 0.02, n = 7, w = (COL - 0.04) / n, line: P2[] = [];
    const t = (x: number): number => over(x) - 0.18;
    line.push([p + n * w, t(p + n * w)], [p, t(p)]);
    for (let i = 0; i < n; i++) { const q = p + i * w; line.push([q, t(q) - 0.05], [q + w * 0.25, t(q) - 0.16], [q + w * 0.5, t(q) - 0.21 - (i % 2) * 0.03], [q + w * 0.75, t(q) - 0.16]); }
    line.push([p + n * w, t(p + n * w) - 0.06]);
    b.paint(LACE, MAT.wood).plate(line, DEEP - 0.02, 0.035);
  }
  if (f === 1) cat(b, -3.3, y + 0.68 + 0.02, DEEP - 0.14, 0.62);
}

/** A quilt put out to air over the rail, sewn from whatever was left. */
function quilt(b: Builder, x: number, y: number, z: number, rnd: Rnd): void {
  const inks = rnd() < 0.5 ? ['#FFC06A', '#FFF0D0', '#F4796B'] : ['#FFE9C0', '#F4796B', '#C9DDA8'], n = 5;
  for (let i = 0; i < n; i++) { b.paint(inks[i % 3]!, MAT.fabric, 0.25); b.quad([x - 0.42 + i * 0.168, y - 0.58 - (i % 2) * 0.02, z], [x - 0.42 + (i + 1) * 0.168, y - 0.58 - (i % 2) * 0.02, z], [x - 0.42 + (i + 1) * 0.168, y + 0.04, z], [x - 0.42 + i * 0.168, y + 0.04, z]); b.quad([x - 0.42 + i * 0.168, y + 0.04, z], [x - 0.42 + (i + 1) * 0.168, y + 0.04, z], [x - 0.42 + (i + 1) * 0.168, y + 0.04, z - 0.26], [x - 0.42 + i * 0.168, y + 0.04, z - 0.26]); }
  b.paint('#C8503F', MAT.fabric).box(x, y - 0.6, z + 0.03, 0.86, 0.05, 0.01);
}

/** A pickle jar of the ordinary size: brown shoulders, cream belly. */
function barrel(b: Builder, x: number, y: number, z: number, s: number): void {
  b.paint('#F3E2BE', MAT.metal).lathe(x, y, z, [[0.12 * s, 0], [0.17 * s, 0.05 * s], [0.18 * s, 0.24 * s]], 8);
  b.paint('#8C4A26', MAT.metal).lathe(x, y + 0.24 * s, z, [[0.18 * s, 0], [0.16 * s, 0.1 * s], [0.1 * s, 0.17 * s], [0.12 * s, 0.2 * s], [0.12 * s, 0.24 * s], [0.05 * s, 0.28 * s], [0.04 * s, 0.33 * s], [0, 0.35 * s]], 8);
}
function brass(b: Builder, x: number, y: number, z: number, s: number): void {
  b.paint('#E0A040', MAT.metal).lathe(x, y, z, [[0.1 * s, 0], [0.2 * s, 0.08 * s], [0.23 * s, 0.18 * s], [0.18 * s, 0.3 * s], [0.1 * s, 0.36 * s], [0.1 * s, 0.4 * s], [0.16 * s, 0.45 * s]], 12);
}
/** Lunch, in floors, like the building. */
function tiffin(b: Builder, x: number, y: number, z: number, s: number, tiers = 4): void {
  b.paint(STEEL, MAT.metal); const p: P2[] = [];
  for (let i = 0; i < tiers; i++) p.push([0.15 * s, i * 0.15 * s], [0.16 * s, i * 0.15 * s + 0.02 * s], [0.16 * s, i * 0.15 * s + 0.12 * s], [0.145 * s, i * 0.15 * s + 0.14 * s]);
  const h = tiers * 0.15 * s; p.push([0.12 * s, h + 0.03 * s], [0, h + 0.05 * s]); b.lathe(x, y, z, p, 8);
  b.paint('#5F7672', MAT.metal); for (let i = 1; i <= tiers; i++) b.box(x, y + i * 0.15 * s - 0.022 * s, z + 0.165 * s, 0.27 * s, 0.022 * s, 0.01); for (const k of [-1, 1]) b.box(x + k * 0.18 * s, y, z, 0.03 * s, h + 0.1 * s, 0.03); b.box(x, y + h + 0.08 * s, z, 0.38 * s, 0.035 * s, 0.05);
}
function bicycle(b: Builder, x: number, y: number, z: number, colour: string, lean = 0): void {
  b.at(x, y, z, 0, 1, lean);
  for (const w of [-0.62, 0.62]) {
    b.paint('#2B3A3C', MAT.metal).tube(Array.from({ length: 17 }, (_, i) => [w + Math.cos((i / 8) * Math.PI) * 0.4, 0.42 + Math.sin((i / 8) * Math.PI) * 0.4, 0] as const), 0.03, 4);
    b.paint(STEEL, MAT.metal); for (let i = 0; i < 5; i++) b.at(w, 0.42, 0, 0, 1, (i / 5) * Math.PI).box(0, -0.006, -0.005, 0.76, 0.012, 0.01).pop();
  }
  const seat: P3 = [-0.2, 1.0, 0], crank: P3 = [-0.08, 0.42, 0.02], head: P3 = [0.44, 0.98, 0];
  b.paint(colour, MAT.metal); for (const [p, q] of [[seat, crank], [seat, head], [crank, head], [[-0.62, 0.42, 0], crank], [[-0.62, 0.42, 0], seat], [[0.62, 0.42, 0], [0.41, 1.12, 0]]] as [P3, P3][]) b.tube([p, q], 0.03, 5);
  b.paint('#2B3A3C', MAT.metal); b.tube([[0.41, 1.12, 0], [0.5, 1.16, 0.1], [0.34, 1.13, 0.24]], 0.025, 4); b.ball(-0.24, 1.06, 0, 0.17, 0.05, 0.1, 8); b.box(-0.08, 0.38, 0.03, 0.16, 0.03, 0.06);
  b.box(-0.66, 0.88, -0.1, 0.5, 0.03, 0.24);
  b.pop();
}

/** Barrel tiles between two edges, given as [y, z] of the lower and the upper one. */
function tiles(b: Builder, x0: number, x1: number, lower: P2, upper: P2, courses: number, rnd: Rnd, pitch = 0.4, bend: (x: number) => number = () => 0, inset = 0): void {
  for (let k = 0; k < courses; k++) {
    const s = k / courses, t = Math.min(1, (k + 1.15) / courses), a = x0 + inset * s, w = x1 - x0 - inset * 2 * s, n = Math.round(w / pitch), p = w / n;
    const y0 = lower[0] + (upper[0] - lower[0]) * s + 0.05, z0 = lower[1] + (upper[1] - lower[1]) * s, y1 = lower[0] + (upper[0] - lower[0]) * t, z1 = lower[1] + (upper[1] - lower[1]) * t;
    for (let i = 0; i < n; i++) {
      const x = a + (i + 0.5) * p, odd = rnd(), lift = bend(x) + (rnd() - 0.5) * 0.025;
      b.paint(odd < 0.05 ? '#8C4030' : odd > 0.95 ? '#E0A070' : CLAY[Math.floor(rnd() * 5)]!, MAT.tile, (rnd() - 0.5) * 0.12);
      const ring = (y: number, z: number): number => { let first = 0; for (let j = 0; j <= 3; j++) { const g = (j / 3) * Math.PI, c = Math.cos(g), q = Math.sin(g); const v = b.vert(x + c * p * 0.5, y + lift + q * p * 0.36, z, c, q * 0.8 + 0.3, 0.45); if (j === 0) first = v; } return first; };
      const u = ring(y0, z0), v = ring(y1, z1);
      for (let j = 0; j < 3; j++) { b.tri(u + j, u + j + 1, v + j); b.tri(u + j + 1, v + j + 1, v + j); }
      const mid = b.vert(x, y0 + lift - 0.03, z0 + 0.012, 0, 0, 1); let last = -1;
      for (let j = 0; j <= 3; j++) { const g = (j / 3) * Math.PI, q = b.vert(x + Math.cos(g) * p * 0.5, y0 + lift + Math.sin(g) * p * 0.36, z0 + 0.012, 0, 0, 1); if (last >= 0) b.tri(mid, last, q); last = q; }
    }
  }
}

function board(b: Builder, x: number, y: number, z: number, w: number, name: BoardName, tilt = 0): void {
  const h = w / 3.56; b.at(x, y, z, 0, 1, tilt);
  b.paint(DARK, MAT.wood).box(0, -0.07, 0, w + 0.16, h + 0.14, 0.08);
  b.paint('#ffffff', MAT.sign).quad([-w / 2, 0, 0.12], [w / 2, 0, 0.12], [w / 2, h, 0.12], [-w / 2, h, 0.12], signUv(name)); b.pop();
}

function mess(b: Builder, e: Elevation, rnd: Rnd): void {
  const wall = '#B9C08C';
  // The front door, up one step worn hollow by three generations.
  b.paint(MUSTARD, MAT.stucco).wallWithOpening(-1.4, 0, 1.4, BASE, 0, -0.92, 0.24, 0.92, 2.78, 0.4);
  b.paint(TIMBER, MAT.wood); for (const s of [-1, 1]) b.box(s * 1.01, 0.12, 0, 0.18, 2.7, 0.14); b.box(0, 2.78, 0, 2.3, 0.2, 0.2);
  for (const s of [-1, 1]) {
    b.paint('#2F6B70', MAT.wood).box(s * 0.46, 0.24, -0.34, 0.9, 1.86, 0.08);
    b.paint('#FFD680', MAT.wood); for (const [y, h] of [[0.4, 0.5], [1.04, 0.42], [1.58, 0.4]] as const) b.box(s * 0.46, y, -0.26, 0.6, h, 0.03);
    b.paint('#C8604A', MAT.wood); for (const [y, h] of [[0.48, 0.34], [1.12, 0.26], [1.66, 0.24]] as const) b.box(s * 0.46, y, -0.23, 0.44, h, 0.03);
    b.paint(INK.brass, MAT.metal).ball(s * 0.09, 1.2, -0.2, 0.05, 0.05, 0.05, 6);
  }
  e.other(0, 2.44, -0.36, 1.84, 0.64, { open: true, frame: 1 }); garland(b, 0, 2.8, 0.24, 2);
  b.paint(INK.stone, MAT.stone); b.box(0, 0.12, -0.3, 2.3, 0.13, 1.1); b.box(0, 0, -0.3, 2.9, 0.13, 1.7);
  for (const s of [-1, 1] as const) {
    const left = s < 0;
    for (const k of [0, 1]) {
      const a = left ? -HALF + k * 3.26 : 1.4 + k * 3.26, d = a + 3.26, m = (a + d) / 2;
      b.paint(wall, MAT.stucco).wallWithOpening(a, 0, d, BASE, 0, m - 1.32, 0.92, m + 1.32, 2.6, 0.45);
      e.other(m, 1.76, -0.4, 2.64, 1.68, { open: true, frame: 1, curtain: 2, figure: [3, 4, 1, 7][(left ? 0 : 2) + k]! });
      b.paint(TIMBER, MAT.wood).box(m, 0.82, -0.3, 2.9, 0.12, 0.62); b.box(m, 2.6, 0, 2.8, 0.12, 0.1);
      b.paint(left ? '#B5563C' : '#2F6B70', MAT.wood); for (let i = 0; i < 9; i++) b.box(m - 1.28 + i * 0.32, 0.14, 0, 0.29, 0.66, 0.05);
      if (left) { for (let i = 0; i < 5; i++) tiffin(b, m - 1.0 + i * 0.5, 0.94, 0.06, 0.92 - (i % 3) * 0.12, 4 - (i % 3)); }
      else if (k === 0) { for (let i = 0; i < 3; i++) { b.paint(i === 1 ? '#E0A040' : STEEL, MAT.metal).lathe(m - 0.8 + i * 0.8, 0.94, 0.02, [[0.2, 0], [0.31, 0.07], [0.32, 0.3], [0.37, 0.33], [0.3, 0.36], [0.06, 0.44], [0.06, 0.5], [0, 0.51]], 14); } }
      else for (let i = 0; i < 5; i++) barrel(b, m - 0.96 + i * 0.48, 0.94, 0.06, 1.05);
      // Ladles on their nail rail.
      b.paint(STEEL, MAT.metal); for (let i = 0; i < 5; i++) { const x = m - 0.9 + i * 0.45, l = 0.3 + (i % 3) * 0.07; b.box(x, 2.56 - l, 0.02, 0.025, l, 0.025); b.ball(x, 2.53 - l, 0.04, 0.07, 0.06, 0.04, 6); }
    }
    // Stout posts that carry the galleries, and a lean-to roof over the pavement.
    for (const x of [s * 1.5, s * 4.66, s * 7.78]) {
      b.paint(INK.stone, MAT.stone).box(x, 0.12, 0.98, 0.42, 0.26, 0.42); b.paint(TIMBER, MAT.wood).box(x, 0.38, 1.06, 0.24, 2.5, 0.24); b.box(x, 2.3, 1.02, 0.34, 0.1, 0.32);
      b.paint(DARK, MAT.wood); for (const k of [-1, 1]) if (Math.abs(x + k * 0.5) < HALF) b.at(x + k * 0.1, 2.36, 1.12, 0, 1, k * -0.8).box(0, 0, 0, 0.12, 0.72, 0.12).pop();
    }
    const m = s * 4.66; b.paint(DARK, MAT.wood).box(m, 2.86, 1.06, 6.7, 0.18, 0.26);
    tiles(b, m - 3.5, m + 3.5, [2.76, 2.2], [3.18, 1.36], 2, rnd, 0.4, (x) => Math.sin(x * 1.3) * 0.02);
    b.paint(LACE, MAT.wood); for (let i = 0; i < 22; i++) { const x = m - 3.36 + i * 0.32; b.plate([[x - 0.15, 2.8], [x - 0.15, 2.7], [x, 2.58], [x + 0.15, 2.7], [x + 0.15, 2.8]], 2.14, 0.03); }
    board(b, m + s * 0.05, 2.62, 2.26, 2.7, left ? 'mess' : 'meals', s * 0.012);
  }
  // Out on the pavement: benches for the queue, two bicycles, and lunch on its way to somebody.
  b.paint(TIMBER, MAT.wood); b.box(4.0, 0.52, 2.5, 2.3, 0.07, 0.4); for (const k of [-0.95, 0.95]) b.box(4 + k, 0.13, 2.6, 0.08, 0.4, 0.2);
  b.paint(STEEL, MAT.metal); for (const k of [-0.7, 0.05, 0.75]) b.lathe(4 + k, 0.59, 2.7, [[0.17, 0], [0.22, 0.04], [0.2, 0.04]], 12); tiffin(b, 4.4, 0.59, 2.7, 0.8, 3);
  bicycle(b, -4.9, 0.12, 2.5, '#C8503F', 0.03); for (let i = 0; i < 2; i++) tiffin(b, -5.72 + i * 0.32, 1.02, 2.5, 0.8, 3 - i);
  bicycle(b, 6.6, 0.12, 2.3, '#2F7387', -0.03);
  crate(b, -2.6, 0.12, 2.2, rnd); crate(b, -3.3, 0.12, 2.05, rnd);
  potPlant(b, -1.34, 0.13, 1.7, 2.2, rnd, INK.coral); potPlant(b, 1.34, 0.13, 1.7, 2.2, rnd, '#FFD680');
}

/** A crate of mangoes in straw. */
function crate(b: Builder, x: number, y: number, z: number, rnd: Rnd): void {
  b.paint('#B98A58', MAT.wood); for (let i = 0; i < 3; i++) b.box(x, y + i * 0.15, z, 0.62, 0.12, 0.42); for (const k of [-0.28, 0.28]) b.box(x + k, y, z + 0.42, 0.07, 0.44, 0.03);
  for (let i = 0; i < 9; i++) { b.paint(['#FFB347', '#FFD06A', '#F78F3C', '#C9CC6A'][Math.floor(rnd() * 4)]!, MAT.foliage); b.ball(x - 0.22 + (i % 4) * 0.15 + (i > 3 ? 0.07 : 0), y + 0.48 + (i > 3 ? 0.1 : 0) + (i > 6 ? 0.08 : 0), z + 0.24, 0.1, 0.085, 0.09, 7); }
}

function roof(b: Builder, y: number, rnd: Rnd): void {
  const lower: P2 = [y + 0.02, 1.95], upper: P2 = [y + 2.15, -2.5], bend = (x: number): number => -0.13 * Math.cos((x + 1.2) * 0.24) + 0.1 + Math.sin(x * 0.9) * 0.025;
  b.paint(DARK, MAT.wood); b.box(0, y - 0.18, 1.2, 16.6, 0.22, 0.6); b.quad([-8.4, y - 0.02, 1.9], [8.4, y - 0.02, 1.9], [7.5, upper[0] - 0.1, -2.5], [-7.5, upper[0] - 0.1, -2.5]);
  tiles(b, -8.5, 8.5, lower, upper, 8, rnd, 0.4, bend, 0.9);
  b.paint('#D98A5E', MAT.tile); for (let i = 0; i < 22; i++) { const x = -7.3 + i * 0.695; b.at(x, upper[0] + 0.1 + bend(x), -2.45, 0, 1, (rnd() - 0.5) * 0.06).ball(0, 0, 0, 0.39, 0.17, 0.2, 7); b.pop(); }
  // Lace along the eaves.
  b.paint(LACE, MAT.wood); for (let i = 0; i < 48; i++) { const x = -8.3 + i * 0.353, t = y + bend(x) + 0.02; b.plate([[x - 0.17, t], [x - 0.17, t - 0.14], [x - 0.08, t - 0.2], [x, t - 0.32], [x + 0.08, t - 0.2], [x + 0.17, t - 0.14], [x + 0.17, t]], 1.86, 0.035); }
  // The sign stands on its own timber legs along the eaves.
  const sy = y + 0.75, sz = 1.0; b.paint(DARK, MAT.wood); b.box(0, sy - 0.16, sz - 0.02, 14.4, 0.12, 0.2);
  for (const x of [-6.8, -4.1, -1.4, 1.4, 4.1, 6.8]) { b.box(x, sy - 0.6, sz - 0.02, 0.13, 0.5, 0.13); b.box(x, sy - 0.1, sz - 0.16, 0.11, 1.05, 0.1); }
  b.box(0, sy + 0.95, sz - 0.18, 14, 0.09, 0.08);
  lettering(b, 'mess-food-rescue', 0, sy, sz, { height: 3, maxWidth: 14.2, depth: 0.26, face: '#FFF0C8', side: '#B5432F' });
  b.at(-3.3, y + 1.02, -1.2, 0, 1.12); jar(b, 0, 0, 0, rnd); b.pop();
  // The quiet end: a patch of tarpaulin, an aerial with a kite in it, and small jars learning from the big one.
  const slope = (z: number): number => lower[0] + ((lower[1] - z) / (lower[1] - upper[1])) * (upper[0] - lower[0]);
  b.paint('#2F7387', MAT.fabric); b.quad([4.1, slope(-0.2) + 0.24, -0.2], [6.5, slope(-0.2) + 0.2, -0.2], [6.3, slope(-2.2) + 0.24, -2.2], [4.3, slope(-2.2) + 0.26, -2.2]);
  b.paint(INK.brick, MAT.brick); for (const [x, z] of [[4.4, -0.4], [6.2, -0.5], [5.2, -1.9]] as const) b.box(x, slope(z) + 0.24, z, 0.36, 0.14, 0.2);
  antenna(b, 6.9, y + 1.9, -2.3, 2.3); b.paint(INK.coral, MAT.fabric).plate([[6.55, y + 3.1], [6.95, y + 3.5], [6.6, y + 3.95], [6.2, y + 3.55]], -2.15, 0.02); b.paint('#FFD680', MAT.fabric).plate([[6.55, y + 3.1], [6.66, y + 2.86], [6.44, y + 2.88]], -2.15, 0.02);
  b.paint('#D8C7A8', MAT.wood).wire([6.58, y + 3.1, -2.14], [4.2, y + 2.3, -2.2], 0.2, 0.012);
  b.paint(TIMBER, MAT.wood); b.box(2.2, y + 2.1, -2.5, 3.4, 0.1, 0.5); for (const x of [0.7, 3.7]) b.box(x, y + 1.6, -2.4, 0.1, 0.5, 0.3);
  for (let i = 0; i < 6; i++) barrel(b, 0.8 + i * 0.56, y + 2.2, -2.2, 1.35 + (i % 3) * 0.22);
  bird(b, 5.1, y + 2.42, -2.4, -1, '#3E5257', 1.2); bird(b, -6.6, y + 2.36, -2.4, 1, '#3E5257', 1.2);
}

/** Two metres of mango pickle under cloth. It glows once the building has heard about it. */
function jar(b: Builder, x: number, y: number, z: number, rnd: Rnd): void {
  b.paint(TIMBER, MAT.wood); b.box(x, y - 0.16, z - 1.4, 4.1, 0.16, 2.9); for (const k of [-1.7, 0, 1.7]) b.box(x + k, y - 0.9, z + 1.2, 0.18, 0.76, 0.18);
  const body: P2[] = [[1.3, 0], [1.58, 0.08], [1.74, 0.3], [1.8, 0.75], [1.8, 2.3], [1.72, 2.65], [1.5, 2.95], [1.28, 3.12], [1.26, 3.4]], fill = 2.42, seg = 18;
  // The body: oil below, warm air above, darker and greener where the glass turns away.
  const ink = (t: number, h: number): string => {
    const edge = Math.pow(Math.abs(Math.cos(t)), 3);
    return h <= fill ? mixed(mixed('#7E2A0E', '#D8761E', h / fill), '#4A2410', edge * 0.75) : mixed('#E7B878', '#5F7F6C', edge * 0.9);
  };
  const rings: P2[] = [body[0]!, body[1]!, body[2]!, body[3]!, [1.8, 1.4], [1.8, fill], [1.795, fill + 0.02], body[5]!, body[6]!, body[7]!, body[8]!], ids: number[] = [];
  rings.forEach(([r, h]) => { for (let s = 0; s <= seg; s++) { const t = (s / seg) * Math.PI; b.paint(ink(t, h), MAT.letter); const v = b.vert(x + Math.cos(t) * r, y + h, z + Math.sin(t) * r, Math.cos(t), 0, Math.sin(t)); if (s === 0) ids.push(v); } });
  for (let i = 0; i + 1 < ids.length; i++) for (let s = 0; s < seg; s++) { const p = ids[i]! + s, q = ids[i + 1]! + s; b.tri(p, q, p + 1); b.tri(p + 1, q, q + 1); }
  // A patch lying on the glass at angle t and height h.
  const patch = (t: number, h: number, shape: readonly P2[], colour: string, out = 0.02, turn = 0): void => { b.at(x + Math.cos(t) * 1.8, y + h, z + Math.sin(t) * 1.8, Math.PI / 2 - t, 1, turn); b.paint(colour, MAT.letter).plate(shape, 0, out); b.pop(); };
  for (let i = 0; i < 46; i++) {
    const row = Math.floor(i / 8), t = 0.32 + (((i % 8) + (row % 2) * 0.5 + rnd() * 0.35) / 8.2) * 2.6, h = 0.34 + row * 0.35 + rnd() * 0.1, s = 0.17 + rnd() * 0.08, turn = rnd() * 6.28;
    const cut: P2[] = [[-s * 1.3, -s * 0.5], [-s * 0.2, -s * 0.8], [s * 1.1, -s * 0.55], [s * 1.25, s * 0.3], [s * 0.2, s * 0.85], [-s * 1.1, s * 0.6]];
    const flesh = ['#F0A22C', '#E98A22', '#F6B840', '#DE7420'][Math.floor(rnd() * 4)]!;
    patch(t, h, cut, flesh, 0.03, turn); patch(t, h, [cut[0]!, cut[1]!, cut[2]!, [s, -s * 0.3], [-s * 0.2, -s * 0.52], [-s * 1.1, -s * 0.24]], rnd() < 0.6 ? '#7C8A2C' : '#9A5A1C', 0.05, turn);
  }
  for (let i = 0; i < 40; i++) { const k = 0.022 + rnd() * 0.02; const t = 0.4 + rnd() * 2.35, h = 0.2 + rnd() * 2.1; b.paint(rnd() < 0.5 ? '#FFC24A' : '#5A1808', MAT.letter); b.at(x + Math.cos(t) * 1.88, y + h, z + Math.sin(t) * 1.88, Math.PI / 2 - t); dot(b, 0, 0, 0, k * 1.2, 6); b.pop(); }
  for (const [t, h, turn] of [[1.0, 1.5, 0.5], [2.1, 0.8, -0.7], [1.75, 1.95, 0.2]] as const) patch(t, h, [[-0.42, 0], [-0.1, -0.1], [0.28, -0.04], [0.46, 0.12], [0.24, 0.1], [-0.1, 0.05]], '#C22A14', 0.08, turn);
  // Light on the glass.
  for (const [t, h, w, l] of [[2.44, 0.7, 0.05, 1.6], [2.28, 1.6, 0.026, 0.7], [0.6, 0.9, 0.03, 1.1]] as const) patch(t, h, [[-w, 0], [0, -w], [w, 0], [w, l], [0, l + w], [-w, l]], '#FFDFA4', 0.1);
  // Cloth lid, checked, tied with string, a little too generous.
  const lid: P2[] = [[1.72, 2.62], [1.6, 2.86], [1.42, 3.08], [1.31, 3.22], [1.38, 3.36], [1.36, 3.56], [1.16, 3.76], [0.76, 3.88], [0, 3.94]], n = 26;
  const at = (i: number, s: number): P3 => { const [r, h] = lid[i]!, t = (s / n) * Math.PI, wave = i < 3 ? (3 - i) / 3 : 0, k = r + Math.sin(t * 13) * 0.1 * wave; return [x + Math.cos(t) * k, y + h - Math.cos(t * 7 + 1) * 0.07 * wave, z + Math.sin(t) * k]; };
  for (let i = 0; i + 1 < lid.length; i++) for (let s = 0; s < n; s++) {
    const check = (i % 2) + (Math.floor(s / 2) % 2), fade = Math.abs(Math.cos(((s + 0.5) / n) * Math.PI)); b.paint(mixed(['#D9A878', '#A9503A', '#7E2A1E'][check]!, '#3A1414', fade * fade * 0.6 + i * 0.045), MAT.letter);
    b.quad(at(i, s), at(i, s + 1), at(i + 1, s + 1), at(i + 1, s));
  }
  b.paint('#D9B070', MAT.letter); b.tube(Array.from({ length: 15 }, (_, s) => [x + Math.cos((s / 14) * Math.PI) * 1.36, y + 3.24 + Math.sin(s * 1.7) * 0.012, z + Math.sin((s / 14) * Math.PI) * 1.36] as const), 0.055, 5);
  for (const k of [-1, 1]) { b.tube([[x + 0.25, y + 3.24, z + 1.42], [x + 0.25 + k * 0.28, y + 3.42, z + 1.5], [x + 0.25 + k * 0.42, y + 3.24, z + 1.5], [x + 0.25, y + 3.22, z + 1.44]], 0.035, 4); b.tube([[x + 0.25, y + 3.22, z + 1.44], [x + 0.25 + k * 0.12, y + 2.95, z + 1.62], [x + 0.25 + k * 0.2, y + 2.7, z + 1.78]], 0.035, 4); }
  bird(b, x - 0.5, y + 3.86, z + 0.2, 1, '#3E5257', 1.35);
}
