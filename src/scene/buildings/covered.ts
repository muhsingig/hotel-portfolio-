/** Where it went: a concrete block from the seventies that can keep a secret. Its name, its scooters and its birdcage are all under wraps. */
import { random } from '../../spread/graph.ts';
import { MAT, type Builder, type Mat, type P2, type P3 } from '../kit/builder.ts';
import { airCon, antenna, bird, disc, INK, laundry, potPlant, tank } from '../props.ts';
import { scenery } from '../scenery.ts';
import type { Built } from './index.ts';
import { Elevation } from './elevation.ts';

const CONCRETE = '#C3B496', PALE = '#DDCDAE', WALL = '#B7A688', LATTICE = '#A3C795', LATTICE2 = '#8FB886', IRON = '#245A5F', ROPE = '#F3DDB0', PAPER = '#C99A63';
const PANELS = ['#E2B565', '#D98468', '#7FA9A0', '#E7C494', '#D9986B'];
const HALF = 8.2, BASE = 3.3, WALLZ = -0.4, FRONT = 0.76, TOWER = -4.1, TW = 1.02;
type Rnd = () => number;

export function covered(b: Builder): Built {
  const rnd = random(53), e = new Elevation(b, { cols: 10, rows: 7, col: 1.64, row: 1.8, base: BASE, rnd }), top = e.top;
  for (let r = 0; r < 7; r++) for (let c = 0; c < 10; c++) {
    if (c === 3) continue;
    // The stair tower stands in front of column 2, so the flat beside it has both.
    const tower = c === 2, drawn = rnd(), nosy = drawn > 0.86;
    const o = e.bay(c, r, WALLZ, WALL, MAT.stucco, { w: 1.12, h: 1.26, sill: 0.3, deep: 0.16, ...(tower ? { wide: 2, dx: 0.82 } : {}), curtain: nosy ? 4 : drawn > 0.55 ? 1 : 3, figure: nosy ? Math.floor(rnd() * 16) : -1, frame: drawn > 0.4 ? 0 : 2 }, (rnd() - 0.5) * 0.06);
    b.paint(PALE, MAT.stucco, -0.05).box(o.x, o.y0 - 0.07, WALLZ, 1.28, 0.07, 0.12);
    balcony(b, tower ? 3 : c, r, e, rnd);
  }
  slabs(b, e);
  tower(b, e, top);
  // Round corners, all the way up.
  b.paint(CONCRETE, MAT.stucco); for (const s of [-1, 1]) b.cylinder(s * (HALF - 0.3), 0.12, FRONT - 0.42, 0.27, top - 0.12, 14);
  e.sides(HALF, top, WALLZ, 5, '#A39478');
  ground(b, e, rnd);
  b.facade = null;
  roof(b, top, rnd);
  const lamp = scenery(b, { seed: 87, half: HALF, walls: ['#E2B07E', '#D98E72', '#8FB3A6', '#D9A08A', '#A9BF92'], bloom: ['#FFD680', '#F6C15E'], lampAt: HALF + 0.55 });
  return { panes: e.panes, lamp };
}

/* ---- Balconies: lattice for some, a painted panel for the others ---- */
const screened = (c: number, r: number): boolean => (((c + 1 + 2 * r) % 4) + 4) % 4 < 2;
function balcony(b: Builder, c: number, r: number, e: Elevation, rnd: Rnd): void {
  const y0 = e.y(r) + 0.16, y1 = e.y(r) + e.row - 0.1, x0 = c === 0 ? -HALF + 0.56 : c === 3 ? TOWER + TW : e.left + c * e.col, x1 = c === 9 ? HALF - 0.56 : c === 1 ? TOWER - TW : e.left + (c + 1) * e.col, m = (x0 + x1) / 2;
  if (screened(c, r)) { jaali(b, x0, x1, y0, y1, FRONT - 0.2, 0.16, r + c); return; }
  const h = 0.58, ink = PANELS[(c * 3 + r * 2) % PANELS.length]!;
  b.paint(ink, MAT.stucco, (rnd() - 0.5) * 0.1).box(m, y0 - 0.02, FRONT - 0.2, x1 - x0, h, 0.14);
  // Ribs pressed into the panel, some of them in the old colour.
  b.paint(ink, MAT.stucco, -0.16); const n = Math.round((x1 - x0) / 0.27); for (let i = 0; i < n; i++) b.box(x0 + ((i + 0.5) * (x1 - x0)) / n, y0 + 0.06, FRONT - 0.06, 0.1, h - 0.16, 0.035);
  b.paint(PALE, MAT.stucco).box(m, y0 + h - 0.02, FRONT - 0.26, x1 - x0, 0.09, 0.27);
  const luck = rnd(), t = y0 + h + 0.07, f = FRONT - 0.13;
  if (luck < 0.3) { potPlant(b, m - 0.42, t, f, 1, rnd, [INK.coral, INK.butter][r % 2]); potPlant(b, m - 0.08, t, f, 0.75, rnd); }
  else if (luck < 0.45) { b.leaves(m + 0.2, t + 0.02, f + 0.05, [0.42, 0.13, 0.13], 40, 0.1, rnd, ['#5F8D5B', '#7FA96A', '#4B7A5C']); b.leaves(m + 0.32, t - 0.3, f + 0.2, [0.17, 0.32, 0.06], 34, 0.1, rnd, ['#5F8D5B', '#7FA96A', '#8DB37A', INK.butter]); }
  else if (luck < 0.62) laundry(b, [x0 + 0.08, y1 - 0.12, FRONT - 0.3], [x1 - 0.08, y1 - 0.12, FRONT - 0.3], rnd, 0.92, 0.03);
  else if (luck < 0.74) cage(b, m + 0.3, y1, FRONT - 0.32);
  else if (luck < 0.86) { b.paint(INK.coral, MAT.fabric).cloth(m - 0.2, t + 0.01, FRONT + 0.03, 0.62, 0.42, 2, 0.4); b.paint(INK.cream, MAT.fabric).cloth(m - 0.2, t - 0.3, FRONT + 0.05, 0.62, 0.06, 2, 0.4); }
  else airCon(b, m + 0.2, t - 0.02, FRONT - 0.28);
}
/** A birdcage with its night cloth on. */
function cage(b: Builder, x: number, top: number, z: number): void {
  b.paint(IRON, MAT.metal).box(x, top - 0.16, z, 0.02, 0.18, 0.02); b.paint('#D98468', MAT.fabric).lathe(x, top - 0.66, z, [[0.2, 0], [0.19, 0.1], [0.18, 0.3], [0.12, 0.44], [0.03, 0.51], [0, 0.52]], 12); b.paint(INK.butter, MAT.fabric).lathe(x, top - 0.68, z, [[0.215, 0], [0.205, 0.06]], 12);
}
/** Breeze blocks: a square of concrete with a round hole and a small four-pointed star held inside. */
function jaali(b: Builder, x0: number, x1: number, y0: number, y1: number, z: number, d: number, seed: number): void {
  const nx = Math.max(1, Math.round((x1 - x0) / 0.54)), ny = Math.round((y1 - y0) / 0.52), w = (x1 - x0) / nx, h = (y1 - y0) / ny, f = z + d;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const x = x0 + (i + 0.5) * w, y = y0 + (j + 0.5) * h, k = (i * 7 + j * 5 + seed * 3) % 9;
    b.paint(k === 4 ? LATTICE2 : LATTICE, MAT.stucco, ((k % 5) - 2) * 0.035);
    pierced(b, x - w / 2 + 0.012, y - h / 2 + 0.012, x + w / 2 - 0.012, y + h / 2 - 0.012, f, x, y, Math.min(w, h) * 0.4, 0.12, 4);
    const s = Math.min(w, h) * 0.4, q = s * 0.17; b.paint(LATTICE, MAT.stucco, -0.06);
    for (const [u, v] of [[1, 0], [0, 1]] as const) { const i0 = b.vert(x - u * s - 0, y - v * s, f - 0.05, 0, 0, 1); b.vert(x + v * q, y - u * q, f - 0.05, 0, 0, 1); b.vert(x + u * s, y + v * s, f - 0.05, 0, 0, 1); b.vert(x - v * q, y + u * q, f - 0.05, 0, 0, 1); b.tri(i0, i0 + 1, i0 + 2); b.tri(i0, i0 + 2, i0 + 3); }
  }
}
/** A flat panel with a round hole in it, and the thickness of the hole. */
function pierced(b: Builder, x0: number, y0: number, x1: number, y1: number, z: number, cx: number, cy: number, r: number, deep: number, n = 24, turn = 0): void {
  const rim = (a: number): P2 => { const c = Math.cos(a), s = Math.sin(a), k = Math.min(c > 1e-6 ? (x1 - cx) / c : c < -1e-6 ? (x0 - cx) / c : 1e9, s > 1e-6 ? (y1 - cy) / s : s < -1e-6 ? (y0 - cy) / s : 1e9); return [cx + c * k, cy + s * k]; };
  const angles = [...Array.from({ length: n }, (_, i) => turn + (i / n) * Math.PI * 2), ...[[x1, y1], [x0, y1], [x0, y0], [x1, y0]].map(([x, y]) => (Math.atan2(y! - cy, x! - cx) + Math.PI * 2) % (Math.PI * 2))].map((a) => a % (Math.PI * 2)).sort((p, q) => p - q).filter((a, i, all) => i === 0 || a - all[i - 1]! > 1e-3);
  angles.forEach((a, i) => {
    const q = angles[(i + 1) % angles.length]!, A = rim(a), B = rim(q), u: P2 = [cx + Math.cos(a) * r, cy + Math.sin(a) * r], v: P2 = [cx + Math.cos(q) * r, cy + Math.sin(q) * r];
    const k = b.vert(u[0], u[1], z, 0, 0, 1); b.vert(A[0], A[1], z, 0, 0, 1); b.vert(B[0], B[1], z, 0, 0, 1); b.vert(v[0], v[1], z, 0, 0, 1); b.tri(k, k + 1, k + 2); b.tri(k, k + 2, k + 3);
    b.quad([u[0], u[1], z], [v[0], v[1], z], [v[0], v[1], z - deep], [u[0], u[1], z - deep]);
  });
}
function hoop(b: Builder, cx: number, cy: number, z: number, r: number, thick: number, d: number, n = 24): void {
  for (let i = 0; i < n; i++) {
    const p = (i / n) * Math.PI * 2, q = ((i + 1) / n) * Math.PI * 2, at = (a: number, k: number, w: number): P3 => [cx + Math.cos(a) * k, cy + Math.sin(a) * k, w];
    b.quad(at(p, r, z + d), at(p, r + thick, z + d), at(q, r + thick, z + d), at(q, r, z + d)); b.quad(at(p, r + thick, z), at(q, r + thick, z), at(q, r + thick, z + d), at(p, r + thick, z + d)); b.quad(at(q, r, z), at(p, r, z), at(p, r, z + d), at(q, r, z + d));
  }
}

function slabs(b: Builder, e: Elevation): void {
  // One long concrete tray per floor, with corners rounded off as if by a thumb.
  for (let r = -1; r < 7; r++) {
    const y = e.y(r) - 0.1, thick = r === 6 ? 0.34 : 0.26, u = r === 6 ? y - 0.08 : y, out = r === 6 ? 0.12 : 0.06;
    for (const [x0, x1, s] of [[-HALF, TOWER - TW + 0.2, -1], [TOWER + TW - 0.2, HALF, 1]] as const) {
      const a = s < 0 ? x0 + 0.36 : x0, c = s < 0 ? x1 : x1 - 0.36;
      b.paint(PALE, MAT.stucco, -0.02).box((a + c) / 2, u, WALLZ, c - a, thick, FRONT + out - WALLZ);
      b.paint(PALE, MAT.stucco, -0.24).lathe(s < 0 ? a : c, u, FRONT + out - 0.5, [[0, 0], [0.5, 0], [0.5, thick], [0, thick + 0.001]], 20);
    }
  }
}

/* ---- The stair tower and its round windows ---- */
function tower(b: Builder, e: Elevation, top: number): void {
  const z = 1.02, R = 0.36, crown = top + 2.75, x0 = TOWER - TW + R, x1 = TOWER + TW - R, r = 0.5;
  for (let i = 0; i < 7; i++) {
    const y = e.y(i), c = y + 0.92; b.paint(CONCRETE, MAT.stucco, i % 2 ? 0.02 : -0.03); pierced(b, x0, y, x1, y + e.row, z, TOWER, c, r > (x1 - x0) / 2 - 0.05 ? (x1 - x0) / 2 - 0.05 : r, 0.3);
    port(b, e, TOWER, c, z, i);
  }
  // Round edges in plan, round shoulders on top, and one last window for the tank room.
  b.paint(CONCRETE, MAT.stucco); for (const s of [-1, 1]) { edge(b, TOWER + s * (TW - R), BASE - 0.1, z - R, R, crown - BASE - 0.55, s); b.quad(...(s > 0 ? [[TOWER + TW, BASE, z - R], [TOWER + TW, BASE, WALLZ], [TOWER + TW, top, WALLZ], [TOWER + TW, top, z - R]] : [[TOWER - TW, BASE, WALLZ], [TOWER - TW, BASE, z - R], [TOWER - TW, top, z - R], [TOWER - TW, top, WALLZ]]) as [P3, P3, P3, P3]); }
  b.panel(x0, BASE - 0.1, x1, BASE, z);
  const cap: P2[] = [[TOWER - TW, top], [TOWER + TW, top]]; for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); cap.push([TOWER + TW - 0.8 + Math.cos(a) * 0.8, crown - 0.8 + Math.sin(a) * 0.8]); } for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 + (i / 8) * (Math.PI / 2); cap.push([TOWER - TW + 0.8 + Math.cos(a) * 0.8, crown - 0.8 + Math.sin(a) * 0.8]); }
  b.paint(CONCRETE, MAT.stucco, 0.03).plate(cap, -0.9, 0.9 + z + 0.03);
  // Three painted stripes run over the shoulder, a fashion of 1974.
  ['#D98468', '#E2B565', '#7FA9A0'].forEach((ink, i) => { b.paint(ink, MAT.stucco); arch(b, TOWER, crown - 0.95 - i * 0.02, z + 0.03, 0.84 - i * 0.15, 0.1, top + 0.1, 0.035); });
  b.paint('#F2BE74', MAT.letter).plate(disc(TOWER, crown - 1.05, 0.36, 24), z + 0.03, 0.03); b.paint(PALE, MAT.stucco); hoop(b, TOWER, crown - 1.05, z + 0.03, 0.34, 0.09, 0.12); b.paint(IRON, MAT.metal); b.box(TOWER, crown - 1.41, z + 0.07, 0.035, 0.72, 0.03); b.box(TOWER, crown - 1.07, z + 0.07, 0.72, 0.035, 0.03);
  antenna(b, TOWER + 0.35, crown - 0.05, 0.1, 1.15); bird(b, TOWER - 0.32, crown - 0.02, 0.4, 1, '#5C767A', 1.1);
}
/** A quarter-round edge, so that nothing pokes into the hole beside it. */
function edge(b: Builder, x: number, y: number, z: number, r: number, h: number, side: number): void {
  let last = -1;
  for (let i = 0; i <= 5; i++) { const a = (i / 5) * (Math.PI / 2), c = Math.sin(a) * side, q = Math.cos(a), k = b.vert(x + c * r, y, z + q * r, c, 0, q); b.vert(x + c * r, y + h, z + q * r, c, 0, q); if (last >= 0) { b.tri(last, k, k + 1); b.tri(last, k + 1, last + 1); } last = k; }
}
function arch(b: Builder, x: number, y: number, z: number, r: number, t: number, foot: number, d: number): void {
  b.archBand(x, y, z, r - t, t, d, 16); for (const s of [-1, 1]) b.box(x + s * (r - t / 2), foot, z, t, y - foot, d);
}
function port(b: Builder, e: Elevation, x: number, y: number, z: number, i: number): void {
  e.other(x, y, z - 0.28, 1.3, 1.3, { open: true, frame: 2, curtain: 2, figure: i === 3 ? 7 : i === 5 ? 2 : -1 });
  b.paint(PALE, MAT.stucco); hoop(b, x, y, z, 0.6, 0.11, 0.13); b.paint(LATTICE, MAT.stucco); hoop(b, x, y, z - 0.06, 0.52, 0.09, 0.11);
}

/* ---- Street level: a lobby, parking under the house, and the man who knows everything ---- */
function ground(b: Builder, e: Elevation, rnd: Rnd): void {
  const y1 = BASE - 0.1, back = -1.7, tiles = '#7FA9A0';
  // Under the tower and to its left: a wall of the same lattice, lit from the yard.
  b.paint(WALL).box((TOWER - TW - HALF) / 2, 0.12, WALLZ - 0.1, HALF + TOWER - TW, y1, 0.1); b.paint(CONCRETE).box((TOWER - TW - HALF) / 2, 0.12, -0.3, HALF + TOWER - TW, 0.7, 0.4);
  e.other((TOWER - TW - HALF) / 2 + 0.2, 1.9, WALLZ + 0.05, 2.2, 1.7, { open: true, frame: 2, curtain: 3 });
  jaali(b, -HALF + 0.56, TOWER - TW, 0.86, y1 - 0.1, -0.12, 0.16, 5);
  b.paint(CONCRETE, MAT.stucco); const t0 = TOWER - TW + 0.36, t1 = TOWER + TW - 0.36; b.box(TOWER, 0.12, 0.3, t1 - t0, y1 - 0.12, 0.72); for (const s of [-1, 1]) b.cylinder(TOWER + s * (TW - 0.36), 0.12, 0.66, 0.36, y1, 14);
  b.paint(IRON, MAT.wood); b.box(TOWER, 0.24, 1.02, 0.98, 1.96, 0.05); b.paint('#2F7387', MAT.wood); for (const y of [0.4, 1.28]) b.box(TOWER, y, 1.07, 0.7, 0.72, 0.035); b.paint(INK.brass, MAT.metal).ball(TOWER + 0.36, 1.2, 1.14, 0.045); b.paint(PALE).box(TOWER, 2.28, 1.02, 1.3, 0.1, 0.4); b.paint(INK.stone, MAT.stone).box(TOWER, 0.12, 1.02, 1.3, 0.12, 0.5);
  // The lobby: glass doors whose handles make a circle when shut.
  const L = TOWER + TW, R = 1.75; b.paint(PALE); b.wallWithOpening(L, 0, R, BASE, 0, -1.16, 0.26, 1.16, 2.62, 0.4);
  e.other(-0.58, 1.44, -0.34, 1.16, 2.36, { open: true, frame: 2, curtain: 3 }); e.other(0.58, 1.44, -0.34, 1.16, 2.36, { open: true, frame: 2, curtain: 3, figure: 1 });
  b.paint('#7A4B33', MAT.wood); for (const x of [-1.11, 0, 1.11]) b.box(x, 0.26, -0.3, x ? 0.12 : 0.16, 2.36, 0.1); for (const y of [0.26, 2.5]) b.box(0, y, -0.3, 2.3, 0.14, 0.1); b.paint(INK.brass, MAT.metal); hoop(b, 0, 1.3, -0.18, 0.26, 0.07, 0.05, 20); b.paint('#7A4B33', MAT.wood).box(0, 1, -0.18, 0.03, 0.6, 0.07);
  // A canopy like a folded sheet of paper.
  b.paint('#D98468', MAT.stucco); b.plate([[-1.85, 2.84], [-0.62, 2.7], [0, 2.86], [0.62, 2.7], [1.85, 2.84], [1.85, 3.02], [0.62, 2.88], [0, 3.04], [-0.62, 2.88], [-1.85, 3.02]], 0.05, 1.6);
  b.paint(PALE, MAT.stucco); b.plate([[-1.85, 2.98], [-0.62, 2.84], [0, 3], [0.62, 2.84], [1.85, 2.98], [1.85, 3.06], [0.62, 2.92], [0, 3.08], [-0.62, 2.92], [-1.85, 3.06]], 0.05, 1.68); b.paint(INK.cream, MAT.metal); for (const s of [-1, 1]) b.tube([[s * 1.5, 0.13, 1.45], [s * 1.5, 2.8, 1.45]], 0.04, 6);
  b.paint('#FFE0A8', MAT.glow).ball(0, 2.7, 0.9, 0.13, 0.12, 0.13);
  b.paint(INK.stone, MAT.stone); b.box(0, 0.12, -0.3, 2.7, 0.15, 1.3); b.box(0, 0, -0.3, 3.2, 0.14, 1.9);
  for (const s of [-1, 1]) potPlant(b, s * 1.5, 0.14, 0.85, 1.9, rnd, INK.butter);
  // The name plate has been wrapped as well, in brown paper and string.
  const px = -2.2; parcel(b, px, 1.35, 0.03, 0.98, 0.62); for (let i = 0; i < 6; i++) b.paint(i === 4 ? INK.coral : tiles, MAT.wood).box(px - 0.32 + (i % 3) * 0.32, 0.62 + Math.floor(i / 3) * 0.3, 0.02, 0.28, 0.26, 0.12);
  parking(b, e, R, y1, back, tiles); cabin(b, e, -6.55, 2.1, rnd);
}
function parking(b: Builder, e: Elevation, x0: number, y1: number, back: number, tiles: string): void {
  const m = (x0 + HALF) / 2, w = HALF - x0;
  b.paint('#C9AE86', MAT.stucco).box(m, 0.12, back - 0.1, w, y1, 0.1); b.paint(tiles, MAT.stucco, -0.05).box(m, 0.12, back, w, 1.05, 0.04); b.paint(PALE).box(m, 1.17, back, w, 0.07, 0.06);
  b.paint('#A39478', MAT.stucco).box(x0 + 0.1, 0.12, back, 0.2, y1, -back); b.paint('#8E8068', MAT.stone).quad([x0, y1 - 0.02, back], [HALF, y1 - 0.02, back], [HALF, y1 - 0.02, FRONT - 0.1], [x0, y1 - 0.02, FRONT - 0.1]);
  e.other(m + 1.75, 2.02, back + 0.05, 1.3, 0.8, { open: true, frame: 1, curtain: 1 }); e.other(m - 1.55, 2.02, back + 0.05, 1.3, 0.8, { open: true, frame: 1, curtain: 1 });
  // Tube lights, and round columns with a painted foot so that nobody drives into them twice.
  b.paint('#FFE9C0', MAT.glow); for (const k of [-1.9, 1.3]) b.box(m + k, y1 - 0.17, -0.5, 1.1, 0.06, 0.07);
  for (const x of [x0 + 0.34, m + 0.02]) { b.paint(PALE, MAT.stucco).cylinder(x, 0.12, -0.05, 0.26, y1, 14); [INK.coral, INK.cream, INK.coral].forEach((ink, i) => { b.paint(ink, MAT.stucco); b.lathe(x, 0.3 + i * 0.22, -0.05, [[0.275, 0], [0.275, 0.22]], 14); }); }
  asleep(b, x0 + 1.72, 0.12, 0.9, '#D7C08E', '#BFA470', 1.12); asleep(b, HALF - 1.55, 0.12, 0.9, '#8DB5AE', '#6E9A95', 1.12);
}
/** A scooter with its cover on. Its mirrors stick up like ears. */
function asleep(b: Builder, x: number, y: number, z: number, ink: string, fold: string, s: number): void {
  b.at(x, y, z, 0, s);
  for (const k of [-0.7, 0.72]) { b.paint('#2A3A3C', MAT.metal).plate(disc(k, 0.27, 0.27, 14), -0.04, 0.12); b.paint(INK.cream, MAT.metal).plate(disc(k, 0.27, 0.13, 10), 0.08, 0.02); }
  const body: P2[] = [[-1.08, 0.26], [-0.86, 0.17], [-0.6, 0.27], [-0.3, 0.16], [0, 0.26], [0.32, 0.15], [0.6, 0.25], [0.88, 0.16], [1.06, 0.28], [0.98, 0.6], [0.86, 0.92], [0.84, 1.07], [0.9, 1.2], [0.86, 1.28], [0.77, 1.28], [0.7, 1.15], [0.58, 1.13], [0.5, 1.16], [0.44, 1.29], [0.35, 1.29], [0.31, 1.2], [0.36, 1.05], [0.26, 0.86], [-0.1, 0.84], [-0.5, 0.95], [-0.9, 0.92], [-1.06, 0.72]];
  b.paint(ink, MAT.fabric).plate(body, -0.2, 0.46);
  b.paint(fold, MAT.fabric); for (const p of [[[-0.72, 0.3], [-0.6, 0.3], [-0.42, 0.88]], [[0.3, 0.2], [0.42, 0.22], [0.52, 1.12]], [[-0.02, 0.28], [0.08, 0.26], [0.02, 0.8]], [[0.82, 0.24], [0.9, 0.26], [0.7, 1.05]]] as P2[][]) b.plate(p, 0.26, 0.035);
  b.paint(ROPE, MAT.fabric).tube([[-1.07, 0.52, 0.29], [-0.4, 0.47, 0.32], [0.3, 0.49, 0.32], [1.0, 0.54, 0.29]], 0.022, 4); bow(b, -0.12, 0.48, 0.34, 0.5); b.pop();
}
function bow(b: Builder, x: number, y: number, z: number, s: number): void {
  for (const k of [-1, 1]) {
    const loop: P3[] = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI * 2, u = 0.24 * (1 - Math.cos(a)), v = 0.15 * Math.sin(a); return [x + k * (u * 0.94 - v * 0.25) * s, y + (v + u * 0.42) * s, z + 0.05 * s * Math.sin(a / 2)]; });
    b.tube(loop, 0.05 * s, 5); b.tube([[x, y, z], [x + k * 0.1 * s, y - 0.22 * s, z + 0.03], [x + k * 0.27 * s, y - 0.44 * s, z + 0.02]], [0.05 * s, 0.038 * s], 5);
  }
  b.ball(x, y, z + 0.02, 0.095 * s, 0.085 * s, 0.08 * s, 8);
}
function parcel(b: Builder, x: number, y: number, z: number, w: number, h: number): void {
  b.paint(PAPER, MAT.fabric).box(x, y, z, w, h, 0.1); b.paint('#B4844F', MAT.fabric); b.plate([[x - w / 2, y + h], [x, y + h * 0.62], [x + w / 2, y + h]], z + 0.1, 0.03);
  b.paint(ROPE, MAT.fabric); b.box(x, y, z + 0.135, 0.035, h, 0.025); b.box(x, y + h * 0.48, z + 0.135, w, 0.035, 0.025); bow(b, x, y + h * 0.5, z + 0.17, 0.42);
}
function cabin(b: Builder, e: Elevation, x: number, z: number, rnd: Rnd): void {
  const w = 1.5, h = 2.05, y = 0.12, d = 1.1, box = (ink: string, kind: Mat, ...a: [number, number, number, number, number, number]): void => { b.paint(ink, kind).box(...a); };
  box('#E2B565', MAT.wood, x, y, z, w, 0.98, d); box('#E2B565', MAT.wood, x, y + 1.72, z, w, h - 1.72, d); for (const s of [-1, 1]) box('#E2B565', MAT.wood, x + s * (w / 2 - 0.07), y + 0.98, z, 0.14, 0.74, d);
  e.other(x, y + 1.35, z + 0.12, w - 0.28, 0.74, { open: true, frame: 2 }); for (let i = 0; i < 5; i++) box(i % 2 ? INK.cream : INK.coral, MAT.wood, x - w / 2 + 0.15 + i * 0.3, y + 0.12, z + d, 0.29, 0.68, 0.03);
  // Inside: his flask, his radio, and a face behind the newspaper.
  b.paint('#7A4B33', MAT.fabric).ball(x - 0.16, y + 1.42, z + 0.4, 0.13, 0.15, 0.12, 12); b.paint(IRON, MAT.fabric); b.ball(x - 0.16, y + 1.54, z + 0.4, 0.155, 0.07, 0.14, 10); b.box(x - 0.16, y + 1.49, z + 0.42, 0.3, 0.03, 0.16); b.ball(x - 0.16, y + 1.05, z + 0.36, 0.28, 0.24, 0.16, 12);
  b.paint(INK.cream, MAT.fabric).plate([[x - 0.44, y + 1], [x - 0.16, y + 0.96], [x + 0.12, y + 1], [x + 0.12, y + 1.36], [x - 0.16, y + 1.32], [x - 0.44, y + 1.36]], z + 0.66, 0.03); b.paint('#B9AB92', MAT.fabric); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.box(x - 0.16 + s * 0.14, y + 1.05 + i * 0.065, z + 0.69, 0.2, 0.02, 0.025);
  box(PALE, MAT.wood, x, y + 0.94, z + 0.7, w + 0.14, 0.07, d - 0.5); b.paint('#2F7387', MAT.metal).lathe(x + 0.36, y + 1.01, z + 1.0, [[0.075, 0], [0.075, 0.24], [0.05, 0.28], [0.055, 0.37], [0, 0.38]], 10);
  b.paint(LATTICE, MAT.metal); b.ledge(x - w / 2 - 0.16, x + w / 2 + 0.16, y + h, z - 0.1, [[d + 0.32, 0], [d + 0.32, 0.07], [d, 0.2], [0.5, 0.28], [0, 0.28]]);
  // His chair, with a cushion, and the dog who does the actual watching.
  const cx = x + 1.42, cz = z + 0.75; b.paint(INK.coral, MAT.metal); b.box(cx, y + 0.42, cz - 0.24, 0.56, 0.06, 0.5); b.box(cx, y + 0.56, cz - 0.26, 0.56, 0.5, 0.06); for (const s of [-1, 1]) { b.box(cx + s * 0.26, y, cz + 0.2, 0.05, 0.44, 0.05); b.box(cx + s * 0.27, y + 0.66, cz - 0.22, 0.05, 0.05, 0.44); b.box(cx + s * 0.27, y + 0.44, cz + 0.18, 0.05, 0.24, 0.05); }
  b.paint(INK.butter, MAT.fabric).ball(cx, y + 0.52, cz, 0.23, 0.07, 0.2, 10); dog(b, x + 0.35, y, z + 1.75, 1.05); potPlant(b, x - 0.98, y, z + 0.7, 1.7, rnd, INK.coral);
}
/** Asleep since the monsoon. One ear is on duty. */
function dog(b: Builder, x: number, y: number, z: number, s: number): void {
  const fur = '#C98F55', pale = '#F0D3A4', dark = '#7E5233'; b.at(x, y, z, 0, s);
  b.paint(fur, MAT.fabric).ball(0, 0.2, 0, 0.5, 0.21, 0.26, 14); b.ball(0.3, 0.22, 0, 0.25, 0.22, 0.25, 12); b.ball(-0.52, 0.14, 0.14, 0.19, 0.14, 0.17, 12);
  b.paint(pale, MAT.fabric).ball(-0.7, 0.09, 0.2, 0.13, 0.07, 0.09, 10); b.ball(-0.05, 0.12, 0.17, 0.32, 0.11, 0.12, 10); b.paint(dark, MAT.fabric).ball(-0.82, 0.11, 0.22, 0.035, 0.03, 0.03, 6);
  b.plate([[-0.5, 0.24], [-0.4, 0.22], [-0.36, 0.42]], 0.12, 0.05); b.plate([[-0.62, 0.22], [-0.52, 0.24], [-0.68, 0.06]], 0.3, 0.03); b.tube([[-0.6, 0.16, 0.325], [-0.55, 0.145, 0.33], [-0.5, 0.16, 0.325]], 0.011, 4);
  b.paint(fur, MAT.fabric).tube([[0.5, 0.18, 0.05], [0.66, 0.08, 0.18], [0.5, 0.05, 0.32], [0.24, 0.05, 0.36]], [0.055, 0.035], 6); b.tube([[-0.2, 0.06, 0.2], [-0.5, 0.045, 0.34], [-0.62, 0.04, 0.36]], [0.06, 0.045], 6); b.pop();
}

/* ---- The roof, and the thing on it that we are not going to talk about ---- */
function roof(b: Builder, y: number, rnd: Rnd): void {
  const X = 2.35, z = FRONT - 0.6;
  // A low parapet with its own strip of lattice.
  const x0 = TOWER + TW, x1 = HALF - 0.35, base = y + 0.14; b.paint(CONCRETE); b.box((x0 + x1) / 2, base, z, x1 - x0, 0.62, 0.3); b.box((TOWER - TW - HALF + 0.35) / 2, base, z, HALF - 0.35 + TOWER - TW, 0.62, 0.3);
  b.paint(PALE); b.box((x0 + x1) / 2, base + 0.62, z - 0.06, x1 - x0 + 0.1, 0.1, 0.44); b.box((TOWER - TW - HALF + 0.35) / 2, base + 0.62, z - 0.06, HALF - 0.35 + TOWER - TW, 0.1, 0.44);
  for (const s of [-1, 1]) { b.paint(CONCRETE).cylinder(s * (HALF - 0.38), base, z, 0.3, 0.62, 12); b.paint(PALE).cylinder(s * (HALF - 0.38), base + 0.62, z, 0.36, 0.1, 12); }
  b.paint(LATTICE); for (let i = 0; i < 14; i++) b.plate(disc(x0 + 0.5 + i * 0.77, base + 0.31, 0.2, 10), z + 0.3, 0.035); for (let i = 0; i < 3; i++) b.plate(disc(-7.4 + i * 0.85, base + 0.31, 0.2, 10), z + 0.3, 0.035);
  // The frame that carries the sign.
  const foot = y + 0.1, low = y + 1.46; b.paint(IRON, MAT.metal); for (const k of [-4.1, -2, 0, 2, 4.1]) { b.box(X + k, foot, -1.5, 0.1, 3.2, 0.1); b.tube([[X + k, low + 1.6, -1.5], [X + k, foot, -2.7]], 0.045); } b.box(X, low - 0.14, -1.46, 9.5, 0.1, 0.14);
  tarpaulin(b, X, low, -1.35, 4.75, 2.75);
  tank(b, -6.9, y + 0.1, -2.4, 0.72, 1.05, '#7FA9A0', 0.75); potPlant(b, 7.35, y + 0.86, -0.12, 1.2, rnd, INK.coral);
  laundry(b, [-6.1, y + 1.75, -1], [-5.2, y + 1.75, -1], rnd, 1.1, 0.02);
}
/** Something is under here. It has six lumps, glows a little, and that is all anyone is saying. */
function tarpaulin(b: Builder, X: number, Y: number, Z: number, W: number, H: number): void {
  const lumps = [[-3.75, 0.52, 1], [-2.35, 0.62, 0.72], [-0.95, 0.5, 0.88], [0.55, 0.68, 0.7], [2.1, 0.56, 0.96], [3.6, 0.5, 0.74]] as const, nx = 76, ny = 20;
  const lump = (x: number): number => lumps.reduce((m, [c, w, h]) => Math.max(m, h * Math.exp(-Math.pow(Math.abs(x - c) / w, 4))), 0);
  const ties = [-3.05, -0.2, 2.85], bands = [0.3, 0.7];
  const topAt = (x: number): number => H * (0.74 + 0.26 * lump(x)) - 0.1 * Math.pow(Math.abs(x) / W, 6) * H, hem = (x: number): number => -0.1 - 0.1 * Math.abs(Math.sin(x * 2.1 + 0.6)) - 0.05 * Math.sin(x * 5.3);
  const pinch = (x: number, v: number): number => Math.min(1, ties.reduce((m, t) => m + Math.exp(-Math.pow((x - t) / 0.13, 2)), 0) + bands.reduce((m, t) => m + Math.exp(-Math.pow((v - t) / 0.05, 2)), 0) * 0.7);
  const swell = (x: number, v: number): number => { const s = lump(x), u = Math.pow(Math.sin(Math.min(1, v * 1.06) * Math.PI), 0.6); return 0.22 + s * 0.42 * u + 0.05 * Math.sin(x * 3.1 + v * 9) + 0.035 * Math.sin(x * 8.7 - v * 5) - pinch(x, v) * (0.13 + s * 0.14); };
  const point = (i: number, j: number): P3 => { const u = i / nx, v = j / ny, x = (u * 2 - 1) * W, lo = hem(x), hi = topAt(x); return [X + x * (1 - 0.03 * Math.sin(v * Math.PI)), Y + lo + (hi - lo) * v, Z + (v >= 1 ? 0.02 : swell(x, v) * Math.min(1, (1 - v) * 7))]; };
  const mix = (p: string, q: string, t: number): string => `#${[1, 3, 5].map((k) => Math.round(parseInt(p.slice(k, k + 2), 16) * (1 - t) + parseInt(q.slice(k, k + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`;
  let first = -1;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const p = point(i, j), l = point(Math.max(0, i - 1), j), r = point(Math.min(nx, i + 1), j), d = point(i, Math.max(0, j - 1)), t = point(i, Math.min(ny, j + 1));
    const sx = (r[2] - l[2]) / Math.max(0.01, r[0] - l[0]), sy = (t[2] - d[2]) / Math.max(0.01, t[1] - d[1]), x = ((i / nx) * 2 - 1) * W, v = j / ny, glow = Math.pow(lump(x), 1.5) * Math.sin(Math.min(1, v * 1.05) * Math.PI);
    b.paint(mix('#1F5A67', '#C98F52', Math.max(0, glow - pinch(x, v) * 0.4) * 0.62), MAT.letter, Math.max(-0.85, Math.min(0.7, sx * 0.62 - sy * 0.24 - pinch(x, v) * 0.34)));
    const k = b.vert(...p, -sx, -sy, 1); if (first < 0) first = k;
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = first + j * (nx + 1) + i, c = a + nx + 1; b.tri(a, a + 1, c + 1); b.tri(a, c + 1, c); }
  // Rope, over everything and round again, with one very good bow.
  const over = (x: number, v: number): P3 => { const lo = hem(x), hi = topAt(x); return [X + x * (1 - 0.03 * Math.sin(v * Math.PI)), Y + lo + (hi - lo) * v, Z + swell(x, v) * Math.min(1, (1 - v) * 7) + 0.05]; };
  b.paint('#C9A878', MAT.letter); for (const x of ties) b.tube(Array.from({ length: 15 }, (_, i) => over(x, i / 14)), 0.045, 5); for (const v of bands) b.tube(Array.from({ length: 49 }, (_, i) => over((i / 24 - 1) * (W - 0.02), v)), 0.04, 5);
  b.at(X - 0.2, Y + 1, Z + 0.78); bow(b, 0, 0, 0, 1.9); b.pop(); for (const x of [-3.05, 2.85]) { const p = over(x, 0); b.tube([p, [p[0] + 0.1, p[1] - 0.3, p[2]], [p[0] - 0.05, p[1] - 0.62, p[2] + 0.05]], 0.035, 5); }
  // Where it wore through, somebody has mended it. Twice.
  const patch = (x: number, v: number, w: number, ink: string, turn: number): void => { const [px, py, pz] = over(x, v); b.at(px, py, pz + 0.04, 0, 1, turn); b.paint(ink, MAT.letter).plate([[-w, -w * 0.8], [w, -w * 0.8], [w, w * 0.8], [-w, w * 0.8]], 0, 0.02); b.paint(ROPE, MAT.letter); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.box(-w * 0.72 + i * w * 0.48, s * w * 0.8 - 0.045, 0.04, 0.025, 0.09, 0.01); b.pop(); };
  patch(-1.6, 0.17, 0.24, '#C9684F', 0.12); patch(3.6, 0.5, 0.21, '#D2A455', -0.15);
  bird(b, X + 2.1, Y + topAt(2.1) - 0.03, Z + 0.05, -1, '#E9DFC8', 1.25); bird(b, X - 3.6, Y + topAt(-3.6) - 0.03, Z + 0.05, 1, '#5C767A', 1.25);
}
