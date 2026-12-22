/** One shirt, five Tuesdays: a red brick walk-up, a tailor at street level, and an iron staircase that everybody has moved into. */
import signs from 'virtual:signs';
import { random } from '../../spread/graph.ts';
import { STRING } from '../house.ts';
import { MAT, type Builder, type P2, type P3 } from '../kit/builder.ts';
import { lettering } from '../kit/lettering.ts';
import { signUv, type BoardName } from '../kit/signs.ts';
import { airCon, awning, bird, cat, disc, INK, potPlant, railing } from '../props.ts';
import { scenery } from '../scenery.ts';
import type { Built } from './index.ts';
import { Elevation } from './elevation.ts';

const SLUG = 'one-shirt-five-tuesdays', BRICK = '#B9503C', PAINTED = '#D58A68', TRIM = '#FFF0D8', IRON = '#1B5560', TIMBER = '#7F9F72', SHIRT = '#FFF3DC', THREAD = '#C8432F';
const HALF = 7.83, BASE = 3.5, BAYS = 6;
type Rnd = () => number;

export function itwaar(b: Builder): Built {
  const rnd = random(29), z = 0, e = new Elevation(b, { cols: 9, rows: 6, col: 1.74, row: 1.86, base: BASE, rnd }), top = e.top, edge = e.left + BAYS * e.col;
  const big = new Map([[3 * 9 + 1, 0], [3 * 9 + 4, 1], [5 * 9 + 1, 2], [5 * 9 + 4, 3]]);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) {
    const film = big.get(r * 9 + c);
    if (big.has((r + 1) * 9 + c)) continue;
    if (film !== undefined) { large(b, e, c, r, z, film, rnd); continue; }
    if (c >= BAYS) { stairBay(b, e, c, r, z, rnd); continue; }
    // Small arched windows at the very top, then room for the washing line, then tall sashes.
    const o = e.bay(c, r, z, BRICK, MAT.brick, r === 0 ? { w: 0.84, h: 1, sill: 0.72, arch: true } : r === 1 ? { w: 0.86, h: 1.24, sill: 0.1 } : { w: 0.86, h: 1.44, sill: 0.14 }, (rnd() - 0.5) * 0.05);
    b.paint(TRIM, MAT.stucco, -0.03);
    if (r === 0) { b.archBand(o.x, o.y1 - 0.42, z, 0.42, 0.13, 0.08); b.box(o.x, o.y1 - 0.03, z, 0.17, 0.22, 0.13); } else if (r > 1) lintel(b, o.x, o.y1, z, 0.86); else b.box(o.x, o.y1, z, 1.02, 0.13, 0.07);
    sill(b, o.x, o.y0, z, 0.86);
    const luck = rnd();
    if (r > 1 && luck > 0.8) windowBox(b, o.x, o.y0, z, rnd);
    else if (r > 1 && r < 5 && luck > 0.68) airCon(b, o.x + 0.06, o.y0 - 0.58, z);
  }
  // Corners in white stone, long and short; bands; and brick corbels under the parapet.
  b.paint(TRIM, MAT.stucco, -0.05);
  for (const [x, s] of [[-HALF, 1], [edge, -1], [HALF, -1]] as const) for (let y = BASE + 0.03, i = 0; y < top - 0.2; y += 0.465, i++) { const w = i % 2 ? 0.26 : 0.4; b.box(x + (s * w) / 2 - s * 0.03, y, z, w, 0.4, 0.09); }
  for (const r of [1, 3]) b.ledge(-HALF - 0.04, edge + 0.02, e.y(r) - 0.09, z, STRING.map(([d, h]) => [d * 0.9, h] as P2));
  b.ledge(-HALF - 0.1, HALF + 0.1, BASE - 0.16, z, [[0.06, 0], [0.12, 0.06], [0.26, 0.12], [0.3, 0.2], [0.3, 0.26], [0, 0.3]]);
  b.paint('#A94836', MAT.brick); b.box((edge - HALF) / 2, top, z - 0.3, edge + HALF, 1.02, 0.36);
  for (let i = 0; i < 27; i++) b.box(-HALF + 0.22 + i * 0.386, top + 0.1, z + 0.06, 0.19, 0.24, 0.2);
  b.box((edge - HALF) / 2, top + 0.34, z + 0.06, edge + HALF, 0.12, 0.26); for (let i = 0; i < 9; i++) b.box(-HALF + 0.72 + i * 1.13, top + 0.54, z + 0.06, 0.78, 0.36, 0.05);
  b.paint(TRIM, MAT.stucco); b.box((edge - HALF) / 2, top + 1.02, z - 0.4, edge + HALF + 0.2, 0.13, 0.62);
  b.paint(PAINTED, MAT.brick); b.box((edge + HALF) / 2, top, z - 0.3, HALF - edge, 0.24, 0.32); b.paint(TRIM); b.box((edge + HALF) / 2 + 0.06, top + 0.24, z - 0.36, HALF - edge - 0.06, 0.1, 0.5);
  e.sides(HALF, top, z, 5, '#9C4534', MAT.brick);
  washing(b, e, z);
  stairs(b, e, z, rnd);
  ground(b, e, z, rnd);
  b.facade = null;
  roof(b, top, edge);
  const lamp = scenery(b, { seed: 43, half: HALF, walls: ['#A9BF92', '#E2B07E', '#8FB3A6', '#D98E72', '#E7C08C'], bloom: ['#F4A08C', '#F2B5A0', '#FFD680'], lampAt: HALF + 0.75 });
  return { panes: e.panes, lamp };
}

/** A flat arch of white stone, wider at the top, with its middle block standing proud. */
function lintel(b: Builder, x: number, y: number, z: number, w: number, h = 0.25): void {
  const u = w / 2 + 0.04, v = u + 0.12;
  b.plate([[x - u, y + 0.01], [x + u, y + 0.01], [x + v, y + h], [x - v, y + h]], z, 0.08);
  b.plate([[x - 0.07, y - 0.03], [x + 0.07, y - 0.03], [x + 0.11, y + h + 0.05], [x - 0.11, y + h + 0.05]], z, 0.13);
}
const sill = (b: Builder, x: number, y: number, z: number, w: number): void => { b.box(x, y - 0.1, z - 0.06, w + 0.26, 0.1, 0.26); for (const s of [-1, 1]) b.box(x + s * (w / 2 - 0.02), y - 0.2, z, 0.1, 0.1, 0.12); };
function windowBox(b: Builder, x: number, y: number, z: number, rnd: Rnd): void {
  b.paint(IRON, MAT.wood).box(x, y, z + 0.08, 0.84, 0.17, 0.24);
  b.leaves(x, y + 0.24, z + 0.22, [0.44, 0.14, 0.13], 44, 0.1, rnd, ['#5F8D5B', '#7FA96A', '#A3C08D', INK.coral, '#F2B5A0']);
}

function large(b: Builder, e: Elevation, c: number, r: number, z: number, film: number, rnd: Rnd): void {
  const w = 1.42, h = 2.94, o = e.bay(c, r, z, BRICK, MAT.brick, { w, h, sill: 0.34, tall: 2, deep: 0.3, film, frame: 2 });
  b.paint(TRIM, MAT.stucco, -0.02);
  for (const s of [-1, 1]) { b.box(o.x + s * (w / 2 + 0.07), o.y0, z, 0.14, h, 0.12); b.box(o.x + s * (w / 2 + 0.07), o.y1 - 0.02, z, 0.24, 0.34, 0.2); }
  b.box(o.x, o.y1, z, w, 0.24, 0.12); b.plate([[o.x - 0.12, o.y1 - 0.05], [o.x + 0.12, o.y1 - 0.05], [o.x + 0.18, o.y1 + 0.3], [o.x - 0.18, o.y1 + 0.3]], z + 0.03, 0.17);
  b.ledge(o.x - w / 2 - 0.26, o.x + w / 2 + 0.26, o.y1 + 0.3, z, [[0.14, 0], [0.26, 0.05], [0.26, 0.11], [0, 0.15]]);
  // A shallow iron balcony, low enough to see over.
  const y = o.y0 - 0.12; b.box(o.x, y, z - 0.05, w + 0.44, 0.12, 0.62); for (const s of [-1, 1]) b.box(o.x + s * 0.68, y - 0.17, z, 0.13, 0.17, 0.4);
  railing(b, o.x - w / 2 - 0.16, o.x + w / 2 + 0.16, y + 0.12, z, 0.52, 'iron', IRON, 0.42);
  potPlant(b, o.x + (film % 2 ? -0.72 : 0.72), y + 0.12, z + 0.28, 0.76, rnd, film % 2 ? INK.butter : INK.coral);
}

/* ---- The washing line: the same shirt, five times, in five sizes ---- */
function washing(b: Builder, e: Elevation, z: number): void {
  const y = e.y(0) + 0.6, x0 = -HALF + 0.3, x1 = e.x(BAYS - 1) + 0.72, out = z + 0.5;
  b.paint(IRON, MAT.metal); for (const x of [x0, x1]) { b.box(x, y - 0.03, z, 0.07, 0.07, 0.6); b.plate(disc(x, y, 0.1, 10), z + 0.48, 0.1); b.box(x, y - 0.3, z, 0.05, 0.3, 0.05); }
  b.paint('#E9D7B4', MAT.wood).wire([x0, y, out], [x1, y, out], 0.07, 0.018);
  // They hang between the windows, so that nobody loses their evening.
  [0.74, 0.86, 0.98, 1.1, 1.24].forEach((s, i) => { const x = (e.x(i) + e.x(i + 1)) / 2, t = (x - x0) / (x1 - x0); shirt(b, x, y - 0.28 * t * (1 - t), out + 0.02, s); });
}
function shirt(b: Builder, x: number, y: number, z: number, s: number): void {
  const w = 0.72 * s, h = 0.42 + 0.64 * s, dim = '#DDBB8E', long = 0.5 + 0.38 * s;
  b.paint('#D9B98C', MAT.fabric).cloth(x, y - 0.02, z - 0.07, w * 0.6, h * 0.3, 1, 0.3);
  for (const k of [-1, 1]) {
    b.at(x + k * w * 0.38, y - 0.03, z - 0.03, 0, 1, k * 0.26); b.paint('#F3DDB8', MAT.fabric).cloth(0, 0, 0, 0.27 * s, long, 1, 0.5, 0.2);
    b.paint(dim, MAT.fabric).cloth(0, -long + 0.1, 0.055, 0.225 * s, 0.1, 1, 0.5); b.pop();
  }
  b.paint(SHIRT, MAT.fabric).cloth(x, y, z + 0.04, w, h, 2);
  // Collar, button band, one pocket.
  b.paint('#FFFAEC', MAT.fabric); for (const k of [-1, 1]) b.plate(k < 0 ? [[x - 0.2 * s, y + 0.06], [x - 0.02, y - 0.09], [x - 0.14 * s, y - 0.23 * s]] : [[x + 0.02, y - 0.09], [x + 0.2 * s, y + 0.06], [x + 0.14 * s, y - 0.23 * s]], z + 0.12, 0.03);
  b.paint(dim, MAT.fabric).cloth(x, y - 0.12, z + 0.12, 0.06, h - 0.14, 0, 1); b.cloth(x + w * 0.27, y - h * 0.32, z + 0.12, 0.19 * s, 0.2 * s, 0, 0.12);
  b.paint(THREAD, MAT.wood); for (const k of [-1, 1]) b.box(x + k * w * 0.4, y - 0.08, z + 0.11, 0.05, 0.17, 0.05);
}

/* ---- The staircase ---- */
const landing = (e: Elevation, r: number): readonly [number, number] => (r % 2 ? [e.x(6) - 0.75, e.x(6) + 0.66] : [e.x(8) - 0.66, e.x(8) + 0.75]);
function stairBay(b: Builder, e: Elevation, c: number, r: number, z: number, rnd: Rnd): void {
  const door = (r % 2 ? 6 : 8) === c, o = e.bay(c, r, z, PAINTED, MAT.brick, door ? { w: 0.84, h: 1.5, sill: 0.06, frame: 2 } : { w: 0.8, h: 1.16, sill: 0.42 }, (rnd() - 0.5) * 0.05);
  b.paint(TRIM, MAT.stucco, -0.03); lintel(b, o.x, o.y1, z, door ? 0.84 : 0.8, 0.19);
  if (!door) sill(b, o.x, o.y0, z, 0.8);
  if (!door && c !== 7 && rnd() > 0.45) windowBox(b, o.x, o.y0, z, rnd);
}
function flight(b: Builder, a: P2, c: P2, z: number, d: number): void {
  const n = Math.round((c[1] - a[1]) / 0.2), dx = c[0] - a[0], dy = c[1] - a[1], s = Math.sign(dx), rail = 0.62;
  b.paint(IRON, MAT.metal);
  for (const q of [z, z + d]) b.plate(s > 0 ? [[a[0], a[1] - 0.12], [c[0], c[1] - 0.12], [c[0], c[1] + 0.02], [a[0], a[1] + 0.02]] : [[c[0], c[1] - 0.12], [a[0], a[1] - 0.12], [a[0], a[1] + 0.02], [c[0], c[1] + 0.02]], q, 0.04);
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; b.paint('#2F7387', MAT.metal).box(a[0] + dx * t, a[1] + dy * t - 0.01, z + 0.05, Math.abs(dx) / n + 0.03, 0.035, d - 0.05); if (i % 2) b.paint(IRON, MAT.metal).box(a[0] + dx * t, a[1] + dy * t, z + d + 0.01, 0.022, rail, 0.025); }
  b.paint(IRON, MAT.metal).tube([[a[0], a[1] + rail, z + d + 0.02], [c[0], c[1] + rail, z + d + 0.02]], 0.032); b.tube([[a[0], a[1] + rail * 0.5, z + d + 0.02], [c[0], c[1] + rail * 0.5, z + d + 0.02]], 0.014, 4);
}
function stairs(b: Builder, e: Elevation, z: number, rnd: Rnd): void {
  const deep = 1.12, w = 0.46;
  for (let r = 5; r >= 0; r--) {
    const [x0, x1] = landing(e, r), y = e.y(r) + 0.02, m = (x0 + x1) / 2;
    b.paint(IRON, MAT.metal); b.box(m, y - 0.06, z + 0.03, x1 - x0, 0.06, deep); b.box(m, y - 0.11, z + deep - 0.02, x1 - x0 + 0.04, 0.15, 0.05);
    // No brackets on the lowest one: they would stand in front of the shop sign.
    if (r < 5) for (const x of [x0 + 0.1, x1 - 0.1]) b.tube([[x, y - 0.62, z + 0.04], [x, y - 0.08, z + deep - 0.1]], 0.03);
    railing(b, x0, x1, y, z, deep, 'iron', IRON, 0.6);
    if (r > 0) { const [u0, u1] = landing(e, r - 1), right = r % 2 === 1; flight(b, [right ? x1 : x0, y], [right ? u0 : u1, e.y(r - 1) + 0.02], right ? z + 0.6 : z + 0.1, w); }
  }
  // From the pavement to the first landing, in one go.
  flight(b, [HALF - 0.42, 0.13], [landing(e, 5)[1], e.y(5) + 0.02], z + 0.75, 0.6);
  b.paint(IRON, MAT.metal); b.box(HALF - 0.42, 0.12, z + 1.36, 0.09, 0.95, 0.09); b.ball(HALF - 0.42, 1.12, z + 1.4, 0.08);
  // What everybody keeps outside. None of it is allowed.
  const at = (r: number): { x: number; y: number } => { const [p, q] = landing(e, r); return { x: (p + q) / 2, y: e.y(r) + 0.04 }; };
  const l5 = at(5), l4 = at(4), l3 = at(3), l2 = at(2), l1 = at(1), l0 = at(0), f = z + 0.82;
  for (const [k, s, ink] of [[-0.5, 1.5, INK.coral], [-0.15, 1.1, ''], [0.48, 1.7, INK.butter]] as const) potPlant(b, l5.x + k, l5.y, f - 0.1, s, rnd, ink || undefined);
  stool(b, l4.x - 0.32, l4.y, f, INK.butter); potPlant(b, l4.x + 0.42, l4.y, f, 1.9, rnd); b.paint(INK.cream, MAT.metal); b.lathe(l4.x - 0.32, l4.y + 0.4, f, [[0.05, 0], [0.06, 0.12], [0, 0.121]], 8);
  for (let i = 0; i < 4; i++) potPlant(b, l3.x - 0.52 + i * 0.34, l3.y, f, 0.95 + rnd() * 0.5, rnd, [INK.butter, undefined, '#F2B5A0', undefined][i]);
  cat(b, l2.x + 0.08, l2.y + 0.6, z + deep - 0.02, 0.62); potPlant(b, l2.x - 0.45, l2.y, f - 0.1, 1.3, rnd, INK.coral);
  stool(b, l1.x + 0.36, l1.y, f, INK.coral); potPlant(b, l1.x - 0.44, l1.y, f, 1.7, rnd, INK.butter);
  potPlant(b, l0.x + 0.5, l0.y, f, 1.3, rnd, '#F2B5A0'); potPlant(b, l0.x + 0.12, l0.y, f, 1, rnd);
  // Rugs over the railings.
  const rug = (x: number, y: number, inks: readonly string[], w0: number): void => inks.forEach((ink, i) => { b.paint(ink, MAT.fabric).cloth(x, y + 0.63 - i * 0.115, z + deep + 0.01, w0, 0.125, 1, 0); });
  rug(l3.x + 0.3, l3.y, [INK.coral, INK.cream, INK.coral, INK.butter], 0.5); rug(l0.x - 0.36, l0.y, [INK.pistachio, INK.cream, INK.pistachio], 0.42);
  // The ladder to the pigeons.
  const lx = l0.x - 0.5; b.paint(IRON, MAT.metal); for (const s of [-1, 1]) b.box(lx + s * 0.15, l0.y, z + 0.12, 0.04, 2.35, 0.04); for (let y = 0.2; y < 2.3; y += 0.24) b.box(lx, l0.y + y, z + 0.12, 0.3, 0.035, 0.04);
}
function stool(b: Builder, x: number, y: number, z: number, ink: string): void {
  b.paint(ink, MAT.wood); b.box(x, y + 0.34, z - 0.14, 0.34, 0.05, 0.28); for (const s of [-1, 1]) b.box(x + s * 0.13, y, z - 0.02, 0.045, 0.34, 0.06); b.box(x, y + 0.13, z, 0.26, 0.035, 0.03);
}

/* ---- Street level ---- */
function board(b: Builder, name: BoardName, x: number, y: number, z: number, w: number, h: number): void {
  b.paint(INK.wood, MAT.wood).box(x, y - 0.05, z, w + 0.14, h + 0.1, 0.08); b.paint('#ffffff', MAT.sign).quad([x - w / 2, y, z + 0.12], [x + w / 2, y, z + 0.12], [x + w / 2, y + h, z + 0.12], [x - w / 2, y + h, z + 0.12], signUv(name));
}
function ground(b: Builder, e: Elevation, z: number, rnd: Rnd): void {
  const wall = '#E2AE84', L = -HALF, a = -1.4, c = 1.4, bottom = 0.72, head = 2.62;
  // The tailor. Three panes between turned posts, and everything the family is behind with.
  const x0 = L + 0.42, x1 = a - 0.3, w = (x1 - x0) / 3;
  b.paint(wall).wallWithOpening(L, 0, a, BASE, z, x0, bottom, x1, head, 0.62);
  b.paint(TIMBER, MAT.wood); b.box((x0 + x1) / 2, 0.12, z, x1 - x0 + 0.3, bottom - 0.12, 0.1); b.box((x0 + x1) / 2, bottom - 0.04, z - 0.5, x1 - x0 + 0.36, 0.1, 0.72); b.box((x0 + x1) / 2, head, z, x1 - x0 + 0.3, 0.12, 0.1);
  for (let i = 0; i <= 3; i++) b.box(x0 + i * w, bottom, z - 0.02, i % 3 ? 0.09 : 0.16, head - bottom, 0.12);
  b.paint('#92B084', MAT.wood); for (let i = 0; i < 3; i++) b.box(x0 + (i + 0.5) * w, 0.24, z + 0.1, w - 0.34, 0.3, 0.035);
  for (let i = 0; i < 3; i++) e.other(x0 + (i + 0.5) * w, (bottom + head) / 2, z - 0.58, w, head - bottom, { open: true, frame: 1, curtain: 2, figure: i === 1 ? 4 : -1 });
  tailor(b, x0, w, bottom + 0.07, z - 0.24);
  awning(b, L + 0.12, a - 0.05, 2.78, z + 0.05, 1.5, 0.5, [INK.coral, TRIM]);
  b.paint(IRON, MAT.metal); for (const x of [L + 0.2, a - 0.13]) b.tube([[x, 1.75, z + 0.03], [x, 2.24, z + 1.46]], 0.022);
  board(b, 'tailors', (L + a) / 2, 2.72, z + 0.1, 3.5, 0.6);
  // The front door, up two steps, with a fanlight and a boot scraper nobody has ever used.
  b.paint(wall).wallWithOpening(a, 0, c, BASE, z, -0.92, 0.26, 0.92, 3.08, 0.5, true);
  b.paint(TRIM); b.archBand(0, 2.16, z, 0.92, 0.17, 0.13, 16); for (const s of [-1, 1]) { b.box(s * 1.02, 0.26, z, 0.2, 1.9, 0.13); b.box(s * 1.02, 2.1, z, 0.28, 0.12, 0.19); } b.box(0, 3.02, z, 0.24, 0.34, 0.22);
  const DOOR = '#E3A23F'; b.paint(DOOR, MAT.wood); for (const s of [-1, 1]) { b.paint(DOOR, MAT.wood).box(s * 0.455, 0.26, z - 0.42, 0.89, 1.86, 0.08); b.paint('#F0BB62', MAT.wood); b.box(s * 0.455, 0.42, z - 0.34, 0.56, 0.5, 0.045); b.box(s * 0.455, 1.06, z - 0.34, 0.56, 0.86, 0.045); }
  b.paint(IRON, MAT.metal); for (const s of [-1, 1]) b.ball(s * 0.1, 1.05, z - 0.3, 0.05); b.box(0, 2.1, z - 0.44, 1.84, 0.09, 0.16);
  e.other(0, 2.63, z - 0.44, 1.84, 0.88, { open: true, frame: 2 });
  b.paint(INK.stone, MAT.stone); b.box(0, 0.12, z - 0.4, 2.3, 0.15, 1.15); b.box(0, 0, z - 0.4, 2.8, 0.14, 1.7);
  for (const s of [-1, 1]) potPlant(b, s * 1.22, 0.14, z + 0.6, 2.1, rnd, INK.coral);
  // Copies, squeezed in under the first landing, and the cupboard under the stairs.
  const k0 = c + 0.35, k1 = 4.35, m = (k0 + k1) / 2;
  b.paint(wall).wallWithOpening(c, 0, k1 + 0.2, BASE, z, k0, 0.95, k1, 2.42, 0.5); b.paint(wall).wallWithOpening(k1 + 0.2, 0, HALF, BASE, z, 5.35, 1, 6.2, 2.1, 0.3);
  e.other(m, 1.685, z - 0.46, k1 - k0, 1.47, { open: true, frame: 2, curtain: 2, figure: 2 }); e.other(5.775, 1.55, z - 0.28, 0.85, 1.1, { open: true, frame: 1, curtain: 1 });
  b.paint(INK.teal, MAT.wood); b.box(m, 0.86, z - 0.4, k1 - k0 + 0.2, 0.1, 0.7); b.box(m, 0.12, z, k1 - k0 + 0.1, 0.74, 0.08); b.paint('#2F7387', MAT.wood); for (const s of [-1, 1]) b.box(m + s * 0.64, 0.24, z + 0.08, 1.02, 0.5, 0.04);
  b.paint('#E9DFC8', MAT.metal); b.box(m + 0.62, 0.96, z - 0.36, 0.86, 0.34, 0.4); b.box(m + 0.62, 1.3, z - 0.34, 0.92, 0.08, 0.36); b.paint('#5C7A7A', MAT.metal).box(m + 0.5, 1.12, z + 0.04, 0.5, 0.06, 0.03); b.paint('#FFFFFF', MAT.fabric).box(m + 0.5, 1.05, z + 0.04, 0.4, 0.02, 0.2);
  for (let i = 0; i < 3; i++) b.paint([INK.cream, '#F2B5A0', INK.butter][i]!, MAT.fabric).box(m - 0.72 + i * 0.36, 0.96, z - 0.2, 0.28, 0.1 + i * 0.07, 0.3);
  b.paint(TRIM); b.box(5.775, 0.92, z, 1.05, 0.08, 0.16); board(b, 'copies', m, 2.55, z + 0.05, 2.35, 0.6);
  // The woman who irons for the whole building, on her break.
  press(b, 3.15, 0.12, z + 2.9); bicycle(b, 6.15, 0.12, z + 2.2);
}

/** Bolts of cloth, two shirts on stands with one sleeve each, and the machine that has never missed a Monday. */
function tailor(b: Builder, x0: number, w: number, y: number, z: number): void {
  const dyes = [INK.coral, INK.butter, INK.teal, '#F2B5A0', INK.pistachio, INK.cream, INK.apricot];
  const roll = (x: number, h: number, ink: string): void => { b.paint(ink, MAT.fabric).lathe(x, y, z, [[0.105, 0], [0.11, h]], 8); b.lathe(x, y + h, z, [[0.11, 0], [0, 0.001]], 8); b.paint(INK.wood, MAT.wood).lathe(x, y + h, z, [[0.035, 0], [0.035, 0.09], [0, 0.091]], 6); };
  for (let i = 0; i < 6; i++) roll(x0 + 0.24 + i * 0.245, 0.62 + ((i * 7) % 5) * 0.12, dyes[i % dyes.length]!);
  // The machine: a black swan neck on an oak table, with a coral shirt halfway through it.
  const m = x0 + w * 1.5, t = y + 0.36, INKED = '#23292E';
  b.paint(INK.wood, MAT.wood); b.box(m, t - 0.08, z - 0.12, 1.4, 0.08, 0.36); for (const s of [-1, 1]) b.box(m + s * 0.6, y, z, 0.07, 0.3, 0.07);
  b.paint(INKED, MAT.metal); b.box(m + 0.05, t, z - 0.02, 0.86, 0.09, 0.2);
  b.plate([[m + 0.22, t + 0.08], [m + 0.44, t + 0.08], [m + 0.42, t + 0.58], [m + 0.3, t + 0.66], [m - 0.3, t + 0.62], [m - 0.38, t + 0.52], [m - 0.38, t + 0.24], [m - 0.26, t + 0.24], [m - 0.24, t + 0.42], [m + 0.14, t + 0.44]], z, 0.17);
  b.paint(INK.brass, MAT.metal); b.plate(disc(m + 0.54, t + 0.48, 0.17, 14), z + 0.02, 0.1); b.box(m - 0.32, t + 0.09, z + 0.07, 0.025, 0.17, 0.03); b.box(m + 0.02, t + 0.52, z + 0.17, 0.42, 0.035, 0.02); b.paint(INK.coral, MAT.fabric).lathe(m + 0.04, t + 0.64, z + 0.08, [[0.05, 0], [0.05, 0.12], [0, 0.121]], 8);
  b.paint(SHIRT, MAT.fabric); b.cloth(m - 0.46, t + 0.05, z + 0.24, 0.5, 0.42, 2, 0.4); b.box(m - 0.42, t, z - 0.02, 0.5, 0.045, 0.26);
  // Two shirts on stands. One sleeve each, so far.
  for (const [k, ink] of [[0.24, SHIRT], [0.76, SHIRT]] as const) {
    const x = x0 + w * (2 + k), s = k < 0.5 ? 1 : 1.2; b.paint(INK.wood, MAT.wood); b.box(x, y, z + 0.02, 0.05, 0.4, 0.05); b.box(x, y, z - 0.08, 0.36, 0.05, 0.24); b.lathe(x, y + 0.3 + 0.86, z, [[0.07, 0], [0.09, 0.06], [0.03, 0.14], [0, 0.17]], 8);
    b.paint(ink, MAT.fabric).lathe(x, y + 0.3, z, [[0.24 * s, 0], [0.22 * s, 0.24], [0.27 * s, 0.6], [0.2 * s, 0.76], [0.08, 0.87]], 14);
    const h = k < 0.5 ? -1 : 1; b.at(x + h * 0.23 * s, y + 1.03, z + 0.05, 0, 1, h * 0.28).plate([[-0.08, -0.62], [0.08, -0.62], [0.1, 0], [-0.1, 0]], 0, 0.1); b.pop();
    b.paint(THREAD, MAT.fabric); for (let i = 0; i < 5; i++) b.box(x, y + 0.42 + i * 0.12, z + 0.27 * s, 0.03, 0.06, 0.02);
  }
}
function press(b: Builder, x: number, y: number, z: number): void {
  b.paint(INK.teal, MAT.wood); b.box(x, y + 0.74, z - 0.3, 1.7, 0.07, 0.62); for (const s of [-1, 1]) { b.box(x + s * 0.76, y, z + 0.2, 0.08, 0.74, 0.08); } b.box(x, y + 0.26, z - 0.2, 1.5, 0.05, 0.45);
  b.paint('#EBD5B2', MAT.fabric); b.box(x, y + 0.81, z - 0.28, 1.62, 0.05, 0.6); b.box(x, y + 0.5, z + 0.33, 1.6, 0.31, 0.02);
  for (let i = 0; i < 6; i++) b.paint([SHIRT, '#EBD5B2'][i % 2]!, MAT.fabric).box(x - 0.52 + (i % 3) * 0.012, y + 0.86 + i * 0.065, z - 0.16, 0.46, 0.058, 0.36);
  for (let i = 0; i < 3; i++) b.paint([INK.coral, INK.butter, INK.pistachio][i]!, MAT.fabric).box(x - 0.4 + i * 0.42, y + 0.31, z - 0.12, 0.36, 0.13 + i * 0.05, 0.3);
  b.paint(INK.brass, MAT.metal).plate([[x + 0.12, y + 0.87], [x + 0.56, y + 0.87], [x + 0.56, y + 1.05], [x + 0.32, y + 1.05]], z - 0.1, 0.22); b.paint(INK.wood, MAT.wood).tube([[x + 0.3, y + 1.05, z], [x + 0.32, y + 1.17, z], [x + 0.54, y + 1.17, z], [x + 0.54, y + 1.05, z]], 0.028);
}
function ring(b: Builder, x: number, y: number, z: number, r: number, t: number): void {
  const p: P3[] = Array.from({ length: 17 }, (_, i) => [x + Math.cos((i / 8) * Math.PI) * r, y + Math.sin((i / 8) * Math.PI) * r, z]); b.tube(p, t, 4);
}
function bicycle(b: Builder, x: number, y: number, z: number): void {
  b.paint('#2A3A3C', MAT.metal); for (const s of [-1, 1]) { ring(b, x + s * 0.58, y + 0.38, z, 0.36, 0.03); b.paint('#C9B79A', MAT.metal); for (let i = 0; i < 4; i++) b.at(x + s * 0.58, y + 0.38, z, 0, 1, (i / 4) * Math.PI).box(0, -0.34, 0, 0.012, 0.68, 0.01).pop(); b.paint('#2A3A3C', MAT.metal); }
  b.paint(INK.coral, MAT.metal); const h = y + 0.38, g = [[-0.58, 0], [-0.08, 0], [0.36, 0.44], [-0.26, 0.46]] as const, p = g.map(([u, v]) => [x + u, h + v, z] as P3);
  b.tube([p[0]!, p[1]!, p[2]!, p[3]!, p[0]!], 0.028, 5); b.tube([p[1]!, [x - 0.3, h + 0.58, z]], 0.026, 5); b.tube([[x + 0.58, h, z], [x + 0.32, h + 0.62, z]], 0.026, 5);
  b.paint(INK.wood, MAT.fabric).ball(x - 0.32, h + 0.6, z, 0.15, 0.05, 0.08, 8); b.paint('#2A3A3C', MAT.metal).tube([[x + 0.5, h + 0.7, z + 0.05], [x + 0.32, h + 0.66, z], [x + 0.24, h + 0.7, z + 0.12]], 0.024, 5);
  b.paint('#C99B5E', MAT.wood); b.plate([[x + 0.42, h + 0.32], [x + 0.78, h + 0.32], [x + 0.84, h + 0.58], [x + 0.38, h + 0.58]], z - 0.08, 0.22); b.paint(SHIRT, MAT.fabric).ball(x + 0.61, h + 0.58, z + 0.03, 0.18, 0.09, 0.1, 8);
}

/* ---- The roof: a clothes rail, one very large shirt, and the pigeons' own address ---- */
function roof(b: Builder, y: number, edge: number): void {
  const X = -1.35, Y = y + 0.72, Z = -1.15, face = '#D6AC7E', shade = '#B88A5E', pale = '#EBC99C';
  b.at(X, Y, Z);
  b.paint(INK.brass, MAT.metal).tube([[-5.45, -0.7, 0.05], [-5.45, 3.95, 0.05], [-5.36, 4.2, 0.05], [-5.1, 4.3, 0.05], [5.1, 4.3, 0.05], [5.36, 4.2, 0.05], [5.45, 3.95, 0.05], [5.45, -0.7, 0.05]], 0.085, 7);
  for (const s of [-1, 1]) { b.tube([[s * 5.45, 1.5, 0.05], [s * 5.45, -0.7, -1.4]], 0.05); b.lathe(s * 5.45, -0.7, 0.05, [[0.3, 0], [0.3, 0.1], [0.12, 0.2]], 10); }
  // The hanger: a hook over the rail and two wooden shoulders showing in the collar.
  const hook: P3[] = [[0, 3.3, 0.05]]; for (let i = 0; i <= 9; i++) { const a = -0.5 * Math.PI + (i / 9) * 1.45 * Math.PI; hook.push([Math.cos(a) * 0.19, 4.32 + Math.sin(a) * 0.2, 0.05]); }
  b.paint(IRON, MAT.metal).tube(hook, 0.05, 6);
  b.paint('#A5663D', MAT.wood).plate([[-1.6, 3], [1.6, 3], [0.2, 3.72], [-0.2, 3.72]], 0, 0.1);
  // Inside of the collar, then the shirt itself.
  b.paint(shade, MAT.letter).plate([[-0.8, 3.1], [0.8, 3.1], [0.86, 3.86], [0.6, 3.98], [-0.6, 3.98], [-0.86, 3.86]], -0.06, 0.05);
  const half: P2[] = [[3.12, -0.6], [3.12, 0.72], [4.76, 0.34], [5.12, 2.3], [2.7, 3.55], [0.88, 3.88], [0.42, 3.3]];
  b.paint(face, MAT.letter).plate([...half, [0, 2.95], ...[...half].reverse().map(([u, v]) => [-u, v] as P2)], 0.1, 0.16);
  const f = 0.3, flat = (ink: string, pts: readonly P2[], z = f): void => b.paint(ink, MAT.letter).plate(pts, z - 0.02, 0.02), both = (ink: string, pts: readonly P2[], z = f): void => { flat(ink, pts, z); flat(ink, [...pts].reverse().map(([u, v]) => [-u, v] as P2), z); };
  // Soft folds, sleeve hems, button band, collar.
  both(shade, [[3.12, -0.6], [3.12, 0.72], [2.74, 0.3], [2.86, -0.6]]); both(shade, [[3.12, 0.74], [3.9, 0.55], [3.24, 1.5], [3, 2.4]]); both(pale, [[2.62, 3.42], [3.1, 2.4], [2.8, 3.46]]);
  both(pale, [[4.48, 0.42], [4.76, 0.35], [5.1, 2.29], [4.84, 2.43]]); flat(pale, [[-0.2, -0.6], [0.2, -0.6], [0.2, 2.98], [0, 2.86], [-0.2, 2.98]]);
  both('#F5D6A8', [[0.03, 2.9], [0.98, 2.62], [1.12, 3.5], [0.86, 3.96], [0.62, 3.6]], f + 0.06);
  for (const v of [0.62, -0.02, 3.02 - 0.34]) b.paint(IRON, MAT.metal).plate(disc(0, v, 0.1, 10), f + 0.02, 0.05);
  const seam = (p: P2, q: P2): void => { const n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.2); for (let i = 0; i < n; i++) dash(b, p[0] + ((q[0] - p[0]) * (i + 0.5)) / n, p[1] + ((q[1] - p[1]) * (i + 0.5)) / n, Math.atan2(q[1] - p[1], q[0] - p[0]), f + 0.035, 0.12, 0.03); };
  b.paint(THREAD, MAT.letter); for (const s of [-1, 1]) { seam([s * 4.57, 0.55], [s * 4.89, 2.28]); seam([s * 0.27, -0.2], [s * 0.27, 0.86]); }
  b.pop();
  const word = { height: 2.3, maxWidth: 8.3 }, wy = Y + 0.98, wz = Z + f + 0.06;
  lettering(b, SLUG, X, wy, wz, { ...word, depth: 0.13, face: '#A5301F', side: '#7E2A20' });
  b.paint(THREAD, MAT.letter); stitches(b, X, wy, wz - 0.02, word, 0.1);
  // The needle, still on its thread.
  b.paint(THREAD, MAT.letter).wire([X + 4.1, wy + 0.1, wz + 0.12], [X + 5.07, wy + 0.4, wz + 0.12], 0.34, 0.024);
  b.paint('#F0CF96', MAT.letter).tube([[X + 5.09, wy + 0.44, wz + 0.12], [X + 5.05, wy + 0.3, wz + 0.12], [X + 5.02, wy - 1.35, wz + 0.12]], [0.075, 0.012], 5);
  loft(b, (edge + HALF) / 2 + 0.55, y + 0.05, -1.2);
  for (const [x, s] of [[-7.3, 1], [-6.75, -1]] as const) bird(b, x, y + 1.15, -0.1, s, '#5C767A', 1.15);
}
/** One running stitch, turned to follow the seam. */
function dash(b: Builder, x: number, y: number, a: number, z: number, l: number, w: number): void {
  const c = (Math.cos(a) * l) / 2, s = (Math.sin(a) * l) / 2, u = (-Math.sin(a) * w) / 2, v = (Math.cos(a) * w) / 2;
  b.quad([x - c - u, y - s - v, z], [x + c - u, y + s - v, z], [x + c + u, y + s + v, z], [x - c + u, y - s + v, z]);
}
/** Follow the outside of every letter of the sign with small stitches. */
function stitches(b: Builder, x: number, y: number, z: number, o: { height: number; maxWidth: number }, off: number): void {
  const sign = signs[SLUG]; if (!sign) return;
  const k = Math.min(o.height, o.maxWidth / sign.width), step = 0.215;
  for (const list of sign.letters) {
    const rings: P2[][] = []; let now: P2[] = [];
    const at = (i: number): P2 => [x + list[i]! * k - (sign.width * k) / 2, y + list[i + 1]! * k];
    for (let i = 0; i < list.length;) {
      const op = list[i];
      if (op === 0) { now = [at(i + 1)]; rings.push(now); i += 3; } else if (op === 1) { now.push(at(i + 1)); i += 3; }
      else if (op === 2) { const p = now[now.length - 1]!, c = at(i + 1), q = at(i + 3); for (let j = 1; j <= 4; j++) { const t = j / 4, s = 1 - t; now.push([s * s * p[0] + 2 * s * t * c[0] + t * t * q[0], s * s * p[1] + 2 * s * t * c[1] + t * t * q[1]]); } i += 5; } else i++;
    }
    const area = (r: P2[]): number => r.reduce((n, [u, v], i) => { const [p, q] = r[(i + 1) % r.length]!; return n + u * q - p * v; }, 0) / 2;
    const outer = rings.reduce((p, r) => (Math.abs(area(r)) > Math.abs(area(p)) ? r : p), rings[0] ?? []), turn = Math.sign(area(outer));
    let left = step / 2;
    outer.forEach(([u, v], i) => {
      const [p, q] = outer[(i + 1) % outer.length]!, l = Math.hypot(p - u, q - v), a = Math.atan2(q - v, p - u);
      for (; left < l; left += step) dash(b, u + Math.cos(a) * left + Math.sin(a) * turn * off, v + Math.sin(a) * left - Math.cos(a) * turn * off, a, z, 0.125, 0.036);
      left -= l;
    });
  }
}
function loft(b: Builder, x: number, y: number, z: number): void {
  const w = 2.5, h = 1.35, y0 = y + 0.55;
  b.paint(INK.wood, MAT.wood); for (const s of [-1, 1]) b.box(x + s * 1.05, y, z + 0.7, 0.12, 0.6, 0.12);
  b.paint(TIMBER, MAT.louvre).box(x, y0, z, w, h, 0.9); b.paint(TRIM, MAT.wood); for (const s of [-1, 1]) b.box(x + s * (w / 2 - 0.05), y0, z + 0.9, 0.12, h, 0.05); b.box(x, y0 - 0.06, z, w + 0.24, 0.08, 1.25);
  b.box(x, y0 + 0.62, z + 0.9, w, 0.06, 0.2);
  for (let i = 0; i < 8; i++) { const cx = x - 0.87 + (i % 4) * 0.58, cy = y0 + (i < 4 ? 0.06 : 0.72), hole: P2[] = [[cx - 0.17, cy], [cx + 0.17, cy]]; for (let j = 0; j <= 6; j++) hole.push([cx + Math.cos((j / 6) * Math.PI) * 0.17, cy + 0.26 + Math.sin((j / 6) * Math.PI) * 0.17]); b.paint(i % 3 === 1 ? '#F2B56A' : '#5B3B2E', i % 3 === 1 ? MAT.letter : MAT.wood).plate(hole, z + 0.9, 0.035); }
  b.paint(INK.coral, MAT.tile); b.quad([x - w / 2 - 0.2, y0 + h - 0.05, z + 1.2], [x + w / 2 + 0.2, y0 + h - 0.05, z + 1.2], [x + w / 2 + 0.05, y0 + h + 0.62, z + 0.2], [x - w / 2 - 0.05, y0 + h + 0.62, z + 0.2]); b.box(x, y0 + h - 0.12, z + 1.16, w + 0.4, 0.08, 0.05);
  for (const [k, u, s, ink] of [[-0.87, 0, 1, '#E9DFC8'], [0.29, 0, -1, '#6B8386'], [0.87, 0.67, -1, '#8FA3A0']] as const) bird(b, x + k, y0 + 0.04 + u, z + 1.05, s, ink, 1.15);
  bird(b, x - 0.5, y0 + h + 0.6, z + 0.25, 1, '#6B8386', 1.2); bird(b, x + 0.75, y0 + h + 0.6, z + 0.25, -1, '#E9DFC8', 1.2);
  // A pole with a bar, for anyone waiting to land.
  b.paint(INK.wood, MAT.wood); b.box(x + 1.05, y0 + h, z + 0.1, 0.06, 1.5, 0.06); b.box(x + 0.85, y0 + h + 1.42, z + 0.12, 0.9, 0.05, 0.05); bird(b, x + 0.6, y0 + h + 1.47, z + 0.14, 1, '#4F6B70', 1.1);
}
