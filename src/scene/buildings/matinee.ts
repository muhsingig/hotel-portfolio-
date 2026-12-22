/** Nine doors: a cinema on a curved corner, with speed bands, portholes and a tower that is really a strip of film. */
import { random } from '../../spread/graph.ts';
import { MAT, type Builder, type P2, type P3 } from '../kit/builder.ts';
import { lettering } from '../kit/lettering.ts';
import { signUv, type BoardName } from '../kit/signs.ts';
import { airCon, awning, bird, cat, disc, INK, laundry, potPlant, tank } from '../props.ts';
import { scenery } from '../scenery.ts';
import { Elevation } from './elevation.ts';
import type { Built } from './index.ts';

type Rnd = () => number;
type Side = -1 | 1;
const CREAM = '#E6CC9F', PALE = '#F8E6C4', CORAL = '#E0695A', DEEP = '#BF4B3F', TEAL = '#1B5560', SHADE = '#D9BB8E';
const COL = 1.66, ROW = 1.68, BASE = 4.3, TOP = BASE + ROW * 7;
/** The plan of the front, measured outwards from the middle: tower, flat wing, then a quarter turn round the corner. */
const TOWER = COL, BEND = COL * 3, TURN = 3.2, EDGE = BEND + TURN, PROUD = 0.9;
const COLUMNS = [[COL * 4, EDGE], [BEND, COL * 4], [COL * 2, BEND], [COL, COL * 2]] as const;
const OPENINGS = [[6.88, 7.52], [5.24, 6.42], [3.5, 4.8], [1.84, 3.14]] as const;

const angle = (x: number): number => Math.asin(Math.min(1, Math.max(0, (x - BEND) / TURN)));
const depth = (x: number): number => TURN * (Math.cos(angle(x)) - 1);

/** Paint, a little deeper where the wall turns away from us: `n` is how squarely it faces the street. */
function turned(b: Builder, ink: string, n: number): void {
  const t = Math.pow(1 - Math.max(0, n), 0.8) * 0.55, end = [0x7c, 0x4a, 0x48];
  b.paint(`#${[0, 1, 2].map((i) => { const c = parseInt(ink.slice(1 + i * 2, 3 + i * 2), 16); return Math.round(c + (end[i]! - c) * t).toString(16).padStart(2, '0'); }).join('')}`);
}

/** Points along the front of one wing, `out` in front of the wall. */
interface Step { x: number; z: number; nx: number; nz: number }
function path(s: Side, out: number, from = TOWER, n = 8): Step[] {
  const list: Step[] = from < BEND ? [{ x: s * from, z: out, nx: 0, nz: 1 }] : [];
  for (let i = 0; i <= n; i++) { const a = (i / n) * (Math.PI / 2), q = Math.sin(a), c = Math.cos(a); list.push({ x: s * (BEND + (TURN + out) * q), z: TURN * (c - 1) + out * c, nx: s * q, nz: c }); }
  return list;
}
/** A moulding that follows the front of a wing round the corner. */
function band(b: Builder, s: Side, y: number, ink: string, profile: readonly P2[], from = TOWER, n = 8): void {
  for (let i = 0; i + 1 < profile.length; i++) {
    const [d0, h0] = profile[i]!, [d1, h1] = profile[i + 1]!, l = Math.hypot(d1 - d0, h1 - h0), up = (d0 - d1) / l, front = (h1 - h0) / l, lo = path(s, d0, from, n), hi = path(s, d1, from, n);
    const ids = lo.map((p, k) => { const q = hi[k]!; turned(b, ink, p.nz); const v = b.vert(p.x, y + h0, p.z, p.nx * front, up, p.nz * front); b.vert(q.x, y + h1, q.z, q.nx * front, up, q.nz * front); return v; });
    for (let k = 0; k + 1 < ids.length; k++) { const u = ids[k]!, v = ids[k + 1]!; b.tri(u, v, u + 1); b.tri(v, v + 1, u + 1); }
  }
}
const bent = (s: Side, x: number, y: number, back = 0): P3 => [s * x, y, depth(x) - back];
/** A piece of wall between two distances from the middle, shaded as one smooth curve. */
function wall(b: Builder, s: Side, ink: string, x0: number, x1: number, lo: (x: number) => number, hi: (x: number) => number): void {
  if (x1 - x0 < 0.001) return;
  const n = x0 >= BEND - 0.01 ? Math.max(1, Math.ceil((x1 - x0) / 0.36)) : 1; let last = -1;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n, a = angle(x); turned(b, ink, Math.cos(a)); const v = b.vert(...bent(s, x, lo(x)), s * Math.sin(a), 0, Math.cos(a)); b.vert(...bent(s, x, hi(x)), s * Math.sin(a), 0, Math.cos(a));
    if (last >= 0) { b.tri(last, v, last + 1); b.tri(v, v + 1, last + 1); }
    last = v;
  }
}
const flat = (y: number) => (): number => y;
function dot(b: Builder, x: number, y: number, z: number, r: number, n = 8): void {
  const ids = disc(x, y, r, n).map(([p, q]) => b.vert(p, q, z, 0, 0, 1)); for (let i = 1; i + 1 < n; i++) b.tri(ids[0]!, ids[i]!, ids[i + 1]!);
}

export function matinee(b: Builder): Built {
  const rnd = random(53), e = new Elevation(b, { cols: 10, rows: 7, col: COL, row: ROW, base: BASE, rnd });
  for (const s of [-1, 1] as const) {
    for (let r = 0; r < 7; r++) {
      const y = e.y(r);
      for (let k = 0; k < 4; k++) if (r === 0) porthole(b, e, s, k, y, rnd); else ribbon(b, e, s, k, r, y, rnd);
      // Speed bands under the windows and an eyebrow above them, all the way round.
      for (const h of r === 0 ? [0.08] : [0.06, 0.17, 0.28]) band(b, s, y + h, r % 2 ? CORAL : DEEP, [[0, 0], [0.055, 0.005], [0.055, 0.055], [0, 0.06]]);
      if (r) band(b, s, y + 1.45, CREAM, [[0.08, 0], [0.32, 0.03], [0.36, 0.07], [0.36, 0.13], [0, 0.17]]);
      if (r % 2 === 1) balcony(b, s, y, rnd);
    }
    b.paint(SHADE); b.quad([s * EDGE, 0, -TURN - 3], [s * EDGE, 0, -TURN], [s * EDGE, TOP + 0.8, -TURN], [s * EDGE, TOP + 0.8, -TURN - 3]);
    // Parapet: a step up where the corner turns.
    band(b, s, TOP - 0.02, CREAM, [[0.1, 0], [0.42, 0.05], [0.48, 0.12], [0.48, 0.2], [0.05, 0.24], [0.05, 0.72], [0.12, 0.74], [0.12, 0.84], [-0.3, 0.85]]);
    for (const h of [0.34, 0.48, 0.62]) band(b, s, TOP + h - 0.02, CORAL, [[0.05, 0], [0.1, 0.01], [0.1, 0.06], [0.05, 0.07]]);
    band(b, s, TOP + 0.82, CREAM, [[-0.12, 0], [-0.12, 0.34], [0, 0.36], [0, 0.46], [-0.6, 0.47]], BEND + 0.25);
    street(b, e, s, rnd);
  }
  tower(b, e, rnd);
  doors(b, e, rnd);
  marquee(b);
  b.facade = null;
  roof(b, rnd);
  const lamp = scenery(b, { seed: 97, half: EDGE, walls: ['#8FB3A6', '#E2B07E', '#D9A08A', '#A9BF92'], bloom: ['#F2B5A0', '#FFD680'], lampAt: 9.4, trees: [] });
  palm(b, -9.9, 0.12, 2.6, 8.2, 0.5, rnd); palm(b, 11.2, 0.12, 2.2, 7, -0.6, rnd); palm(b, -12.6, 0.12, 1.4, 6.2, -0.4, rnd);
  return { panes: e.panes, lamp };
}

/** One window of the ribbons: cream above and below, coral between, and curved when it stands on the corner. */
function ribbon(b: Builder, e: Elevation, s: Side, k: number, r: number, y: number, rnd: Rnd): void {
  const [x0, x1] = COLUMNS[k]!, [a, d] = OPENINGS[k]!, lo = y + 0.42, hi = lo + 1.0, back = depth(d) - 0.14, m = (a + d) / 2, c = s < 0 ? k : 9 - k;
  wall(b, s, CREAM, x0, x1, flat(y), flat(lo)); wall(b, s, CREAM, x0, x1, flat(hi), flat(y + ROW));
  wall(b, s, CORAL, x0, a, flat(lo), flat(hi)); wall(b, s, CORAL, d, x1, flat(lo), flat(hi));
  b.paint(SHADE);
  b.quad([s * a, lo, depth(a)], [s * a, lo, back], [s * a, hi, back], [s * a, hi, depth(a)]); b.quad([s * d, lo, back], [s * d, lo, depth(d)], [s * d, hi, depth(d)], [s * d, hi, back]);
  for (const h of [lo, hi]) { const p = [b.vert(s * a, h, depth(a), 0, 1, 0), b.vert(s * m, h, depth(m), 0, 1, 0), b.vert(s * d, h, depth(d), 0, 1, 0), b.vert(s * d, h, back, 0, 1, 0), b.vert(s * a, h, back, 0, 1, 0)] as const; b.tri(p[0], p[1], p[4]); b.tri(p[1], p[3], p[4]); b.tri(p[1], p[2], p[3]); }
  const who = rnd() < 0.45 ? Math.floor(rnd() * 16) : -1, cloth = rnd();
  e.panes.push({ x: s * m, y: (lo + hi) / 2, z: back + 0.02, w: d - a, h: 1, col: c, row: r, seed: rnd(), figure: who, curtain: who >= 0 ? (cloth < 0.7 ? 0 : 4) : Math.floor(cloth * 5), frame: 2 });
  if (k < 2) return;
  // The flat wings are where people keep their things.
  const luck = rnd(), x = s * m;
  if (luck < 0.2) awning(b, x - 0.72, x + 0.72, hi + 0.02, 0.04, 0.5, 0.2, [CORAL, SHADE]);
  else if (luck < 0.38) airCon(b, x + 0.2, y + 0.0, 0.07);
  else if (luck < 0.62) { b.paint(TEAL, MAT.wood).box(x, lo - 0.16, 0.06, 1.2, 0.17, 0.24); b.leaves(x, lo + 0.07, 0.2, [0.64, 0.13, 0.13], 62, 0.09, rnd, ['#5F8D5B', '#7FA96A', '#A3C08D', INK.coral, '#FFD680']); }
  else if (luck < 0.76) laundry(b, [x - 0.64, lo - 0.02, 0.5], [x + 0.64, lo - 0.02, 0.5], rnd, 0.95, 0.03);
}

/** The top floor looks out to sea through portholes. */
function porthole(b: Builder, e: Elevation, s: Side, k: number, y: number, rnd: Rnd): void {
  const [x0, x1] = COLUMNS[k]!, m = k === 0 ? 7.14 : (x0 + x1) / 2, rx = [0.34, 0.46, 0.52, 0.52][k]!, ry = 0.52, cy = y + 0.86, back = depth(m + rx) - 0.14, n = 20;
  const arc = (x: number): number => ry * Math.sqrt(Math.max(0, 1 - ((x - m) / rx) ** 2));
  wall(b, s, CREAM, x0, m - rx, flat(y), flat(y + ROW)); wall(b, s, CREAM, m + rx, x1, flat(y), flat(y + ROW));
  for (let i = 0; i < 10; i++) { const p = m - rx * Math.cos((i / 10) * Math.PI), q = m - rx * Math.cos(((i + 1) / 10) * Math.PI); wall(b, s, CREAM, p, q, flat(y), (x) => cy - arc(x)); wall(b, s, CREAM, p, q, (x) => cy + arc(x), flat(y + ROW)); }
  // The rim: a coral ring with some thickness, and the depth of the wall inside it.
  const at = (i: number, g: number, z: number): P3 => { const t = (i / n) * Math.PI * 2, x = m + Math.cos(t) * rx * g; return [s * x, cy + Math.sin(t) * (ry * g), z > -1 ? depth(x) + z : back]; };
  for (let i = 0; i < n; i++) {
    b.paint(CORAL); b.quad(at(i, 1, 0.09), at(i, 1.24, 0.09), at(i + 1, 1.24, 0.09), at(i + 1, 1, 0.09)); b.quad(at(i, 1.24, 0.09), at(i, 1.24, 0), at(i + 1, 1.24, 0), at(i + 1, 1.24, 0.09));
    b.paint(SHADE); b.quad(at(i, 1, -9), at(i, 1, 0.09), at(i + 1, 1, 0.09), at(i + 1, 1, -9));
  }
  e.panes.push({ x: s * m, y: cy, z: back + 0.02, w: rx * 2, h: ry * 2, col: s < 0 ? k : 9 - k, row: 0, seed: rnd(), figure: rnd() < 0.35 ? Math.floor(rnd() * 16) : -1, curtain: 2, frame: 2 });
}

/** A ship's rail round the corner, with somebody's washing on it. */
function balcony(b: Builder, s: Side, y: number, rnd: Rnd): void {
  const from = BEND + 0.02, out = 0.46;
  band(b, s, y - 0.1, CREAM, [[0.3, 0], [0.48, 0.04], [0.53, 0.09], [0.53, 0.2], [0, 0.21]], from);
  band(b, s, y + 0.13, CORAL, [[out - 0.02, 0], [out - 0.02, 0.13]], from);
  b.paint(TEAL, MAT.metal); for (const h of [0.34, 0.45, 0.58]) b.tube(path(s, out, from, 9).map((p) => [p.x, y + h, p.z] as const), h > 0.5 ? 0.035 : 0.02, 4);
  path(s, out, from, 9).slice(0, 9).forEach((p) => b.box(p.x, y + 0.1, p.z - 0.02, 0.04, 0.5, 0.04));
  b.box(s * from, y + 0.1, 0.06, 0.04, 0.5, out - 0.06);
  const what = rnd(); if (what < 0.5) laundry(b, [s < 0 ? -6.5 : 5.2, y + 0.6, 0.3], [s < 0 ? -5.2 : 6.5, y + 0.6, 0.3], rnd, 0.9, 0.01); else potPlant(b, s * 5.3, y + 0.1, 0.2, 1.5, rnd, INK.coral);
  potPlant(b, s * 6.7, y + 0.1, -0.12, 1.35, rnd, what > 0.7 ? '#FFD680' : undefined);
}

/** Three frames of film, one above the other, between two fins. */
function tower(b: Builder, e: Elevation, rnd: Rnd): void {
  const z = PROUD;
  for (const [r, film] of [[1, 0], [3, 1], [5, 2]] as const) {
    const o = e.bay(4, r, z, TEAL, MAT.stucco, { w: 1.6, h: 2.82, sill: 0.27, wide: 2, tall: 2, deep: 0.24, film, frame: 2 });
    b.paint(PALE); for (const s of [-1, 1]) b.box(s * 0.86, o.y0 - 0.1, z, 0.12, 3.02, 0.1); for (const y of [o.y0 - 0.12, o.y1]) b.box(0, y, z, 1.84, 0.12, 0.14);
    // Perforations. They light up with the campaign.
    b.paint('#FFC878', MAT.letter); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const x = s * 1.12, y = o.y0 - 0.16 + i * 0.56; b.panel(x - 0.085, y + 0.1, x + 0.085, y + 0.36, z + 0.04); }
  }
  // Below the film, two portholes over the marquee.
  const y = e.y(6), cy = y + 0.92, r = 0.42;
  for (const s of [-1, 1]) {
    b.paint(TEAL); const m = s * 0.62; b.panel(Math.min(s * TOWER, s * 1.04), y, Math.max(s * TOWER, s * 1.04), y + ROW, z); b.panel(Math.min(0, s * 0.2), y, Math.max(0, s * 0.2), y + ROW, z);
    for (let i = 0; i < 12; i++) {
      const p = m - r * Math.cos((i / 12) * Math.PI), q = m - r * Math.cos(((i + 1) / 12) * Math.PI), u = r * Math.sin((i / 12) * Math.PI), v = r * Math.sin(((i + 1) / 12) * Math.PI);
      b.quad([p, y, z], [q, y, z], [q, cy - v, z], [p, cy - u, z]); b.quad([p, cy + u, z], [q, cy + v, z], [q, y + ROW, z], [p, y + ROW, z]);
    }
    b.paint(PALE); const ring = (g: number): P2[] => disc(m, cy, r * g, 20), inner = ring(1), outer = ring(1.22);
    for (let i = 0; i < 20; i++) { const j = (i + 1) % 20, [a, c, d, f] = [inner[i]!, outer[i]!, outer[j]!, inner[j]!]; b.quad([...a, z + 0.09], [...c, z + 0.09], [...d, z + 0.09], [...f, z + 0.09]); b.quad([...a, z - 0.2], [...a, z + 0.09], [...f, z + 0.09], [...f, z - 0.2]); }
    e.panes.push({ x: m, y: cy, z: z - 0.18, w: r * 2, h: r * 2, col: s < 0 ? 4 : 5, row: 6, seed: rnd(), figure: s < 0 ? 5 : -1, curtain: 2, frame: 2 });
    b.paint(PALE); b.quad([s * TOWER, y, 0], [s * TOWER, y, z], [s * TOWER, TOP + 1, z], [s * TOWER, TOP + 1, 0]);
    // The fins, rounded at the top like the bow of a boat.
    const x = s * 1.5; b.paint(PALE, MAT.stucco, 0.05).box(x, BASE + 0.2, z, 0.3, TOP - BASE + 1.0, 0.55); b.plate(Array.from({ length: 9 }, (_, i) => [x + Math.cos((i / 8) * Math.PI) * 0.15, TOP + 1.2 + Math.sin((i / 8) * Math.PI) * 0.15] as const), z, 0.55);
    b.paint(CORAL); b.box(x, BASE + 0.2, z + 0.55, 0.09, TOP - BASE + 0.98, 0.05);
  }
  b.paint(TEAL).box(0, TOP, -0.6, TOWER * 2, 0.9, PROUD + 0.6); b.paint(PALE); b.box(0, TOP + 0.9, -0.7, TOWER * 2 + 0.1, 0.14, PROUD + 0.8);
  for (const h of [0.2, 0.42, 0.64]) b.box(0, TOP + h, z, 2.5, 0.09, 0.07);
}

/** Behind the marquee: porthole doors, brass, and a carpet that has seen better premieres. */
function doors(b: Builder, e: Elevation, rnd: Rnd): void {
  const z = -0.1;
  b.paint('#F2C79A').wallWithOpening(-2.1, 0, 2.1, BASE, z, -1.34, 0.26, 1.34, 2.86, 0.35);
  b.paint(INK.brass, MAT.metal); for (const s of [-1, 1]) b.box(s * 1.4, 0.26, z, 0.12, 2.66, 0.1); b.box(0, 2.86, z, 2.92, 0.1, 0.12);
  for (let i = 0; i < 4; i++) {
    const x = -1.005 + i * 0.67; b.paint(DEEP, MAT.wood).box(x, 0.26, z - 0.3, 0.64, 2.06, 0.08);
    b.paint(INK.brass, MAT.metal); b.plate(disc(x, 1.72, 0.235, 16), z - 0.22, 0.03); b.box(x, 0.3, z - 0.22, 0.54, 0.26, 0.025); b.box(x + (i % 2 ? -0.24 : 0.24), 0.86, z - 0.22, 0.045, 0.6, 0.06);
    b.paint('#FFD79A', MAT.letter); dot(b, x, 1.72, z - 0.17, 0.18, 14);
  }
  e.other(0, 2.6, z - 0.32, 2.68, 0.5, { open: true, frame: 2 });
  b.paint(INK.stone, MAT.stone); b.box(0, 0.12, -0.4, 3.6, 0.13, 1.5); b.box(0, 0, -0.4, 4.3, 0.125, 2);
  b.paint('#C8503F', MAT.fabric); b.quad([-0.95, 0.262, 1.1], [0.95, 0.262, 1.1], [0.95, 0.262, -0.1], [-0.95, 0.262, -0.1]); b.quad([-0.95, 0.14, 1.13], [0.95, 0.14, 1.13], [0.95, 0.26, 1.13], [-0.95, 0.26, 1.13]); b.quad([-0.95, 0.16, 4.9], [0.95, 0.16, 4.9], [0.95, 0.16, 1.6], [-0.95, 0.16, 1.6]);
  for (const s of [-1, 1]) {
    b.paint(CREAM, MAT.stucco); b.lathe(s * 1.88, 0.12, 0.55, [[0.3, 0], [0.3, 0.2], [0.2, 0.26], [0.2, 2.95], [0.3, 3.02], [0.3, 3.2]], 14); b.paint(CORAL); for (const y of [0.9, 1.05, 1.2]) b.lathe(s * 1.88, y, 0.55, [[0.205, 0], [0.225, 0.01], [0.225, 0.06], [0.205, 0.07]], 14);
    b.paint(INK.brass, MAT.metal); for (const q of [2.1, 3.7]) { b.lathe(s * 1.3, 0.12, q, [[0.17, 0], [0.16, 0.05], [0.035, 0.09], [0.035, 0.86], [0.075, 0.9], [0.07, 0.98], [0, 1.02]], 10); }
    b.paint(CORAL, MAT.fabric).wire([s * 1.3, 0.96, 2.1], [s * 1.3 + s * 0.02, 0.96, 3.7], 0.18, 0.04); b.wire([s * 1.3, 0.98, 2.12], [s * 2.5, 0.98, 2.12], 0.2, 0.04);
    b.paint(INK.brass, MAT.metal).lathe(s * 2.5, 0.12, 2.1, [[0.17, 0], [0.16, 0.05], [0.035, 0.09], [0.035, 0.86], [0.075, 0.9], [0.07, 0.98], [0, 1.02]], 10);
  }
  potPlant(b, -1.75, 0.13, 1.35, 2.1, rnd); potPlant(b, 1.75, 0.13, 1.35, 2.1, rnd);
}

/** The ground floor of a wing: posters on the flat part, a showcase round the corner. */
function street(b: Builder, e: Elevation, s: Side, rnd: Rnd): void {
  b.paint('#F2C79A'); wall(b, s, '#F2C79A', 2.1, BEND, flat(0), flat(BASE)); b.quad([s * 2.1, 0, -0.1], [s * 2.1, 0, 0], [s * 2.1, BASE, 0], [s * 2.1, BASE, -0.1]);
  const lo = 0.86, hi = 3.0, bays = [[5.16, 6.0], [6.12, 6.86], [6.98, 7.5]] as const;
  wall(b, s, '#F2C79A', BEND, EDGE, flat(0), flat(lo)); wall(b, s, '#F2C79A', BEND, EDGE, flat(hi), flat(BASE)); let last: number = BEND;
  for (const [i, [a, d]] of bays.entries()) {
    wall(b, s, CREAM, last, a, flat(lo), flat(hi)); last = d; const back = depth(d) - 0.12;
    b.paint(SHADE); b.quad([s * a, lo, depth(a)], [s * a, lo, back], [s * a, hi, back], [s * a, hi, depth(a)]); b.quad([s * a, lo, back], [s * d, lo, back], [s * d, lo, depth(d)], [s * a, lo, depth(a)]);
    e.other(s * (a + d) / 2, (lo + hi) / 2, back + 0.02, d - a, hi - lo, { open: true, frame: 2, curtain: i === 1 ? 0 : 2, figure: i === 0 ? (s < 0 ? 3 : 9) : -1 });
  }
  wall(b, s, CREAM, last, EDGE, flat(lo), flat(hi));
  band(b, s, 0.12, TEAL, [[0.08, 0], [0.08, 0.3], [0, 0.32]], 2.1); for (const h of [0.52, 0.64, 0.76]) band(b, s, h, CORAL, [[0, 0], [0.06, 0.01], [0.06, 0.06], [0, 0.07]], 2.1);
  band(b, s, 3.14, CREAM, [[0.1, 0], [0.62, 0.05], [0.7, 0.12], [0.7, 0.24], [0, 0.3]], BEND - 0.4); band(b, s, 3.2, CORAL, [[0.7, 0], [0.74, 0.01], [0.74, 0.09], [0.7, 0.1]], BEND - 0.4);
  band(b, s, BASE - 0.24, CREAM, [[0.06, 0], [0.2, 0.05], [0.24, 0.12], [0.24, 0.2], [0, 0.24]]);
  if (s < 0) { poster(b, -2.86, 0.9, 0.04, 0); poster(b, -4.26, 0.9, 0.04, 1); popcorn(b, -6.5, 0.12, 2.5, rnd); board(b, -3.56, 2.54, 0.3, 2.2, 0.5, 'tonight'); }
  else { poster(b, 2.58, 0.9, 0.04, 2); booth(b, e, 4.12, rnd); sandwich(b, 6.35, 2.3); }
}

function board(b: Builder, x: number, y: number, z: number, w: number, h: number, name: BoardName): void {
  b.paint(DEEP, MAT.wood).box(x, y - 0.06, z, w + 0.14, h + 0.12, 0.08); b.paint('#ffffff', MAT.sign).quad([x - w / 2, y, z + 0.12], [x + w / 2, y, z + 0.12], [x + w / 2, y + h, z + 0.12], [x - w / 2, y + h, z + 0.12], signUv(name));
}

/** A board on legs for people who read while they walk. */
function sandwich(b: Builder, x: number, z: number): void {
  b.paint(INK.wood, MAT.wood); for (const k of [-0.42, 0.42]) b.box(x + k, 0.12, z, 0.07, 1.62, 0.09);
  poster(b, x, 0.46, z + 0.04, 3, 0.78);
}

/** Four posters for one story. Not one of them gives the ending away. */
function poster(b: Builder, x: number, y: number, z: number, which: number, s = 1): void {
  b.at(x, y, z, 0, s); const w = 1.12, h = 1.5, p = (pts: P2[], ink: string, d = 0.1): void => { b.paint(ink, MAT.fabric).plate(pts, d, 0.012); }, box = (x0: number, y0: number, x1: number, y1: number): P2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  b.paint(INK.brass, MAT.metal).box(0, -0.08, 0, w + 0.18, h + 0.16, 0.08); p(box(-w / 2, 0, w / 2, h), ['#123F4A', '#9CC4A0', '#D9604F', '#F8E6C4'][which]!, 0.09);
  if (which === 0) { p(box(-0.28, 0.12, 0.3, 1.2), '#FFD680', 0.115); p([[-0.28, 0.12], [0.06, 0.0], [0.06, 1.08], [-0.28, 1.2]], '#E4705F', 0.14); p(disc(-0.02, 0.56, 0.035, 8), '#FFF6E6', 0.165); p([[-0.28, 0.1], [0.3, 0.1], [0.52, 0.02], [-0.1, 0.02]], '#A9C99A', 0.115); }
  else if (which === 1) { p(disc(0, 1.02, 0.26, 16), '#123F4A', 0.115); p(disc(0, 1.02, 0.12, 12), '#9CC4A0', 0.14); p(box(-0.055, 0.2, 0.055, 0.84), '#123F4A', 0.115); p(box(0.05, 0.22, 0.26, 0.31), '#123F4A', 0.115); p(box(0.05, 0.4, 0.2, 0.49), '#123F4A', 0.115); }
  else if (which === 2) { p(box(-0.4, 0.42, 0.4, 0.98), '#FFF6E6', 0.115); p([[-0.4, 0.98], [0, 0.62], [0.4, 0.98]], '#F2C79A', 0.14); p(disc(0, 0.68, 0.085, 10), '#BF4B3F', 0.165); }
  else for (let i = 0; i < 9; i++) p(box(-0.44 + (i % 3) * 0.31, 0.12 + Math.floor(i / 3) * 0.45, -0.2 + (i % 3) * 0.31, 0.5 + Math.floor(i / 3) * 0.45), i === 8 ? '#FFB347' : '#1F5F68', 0.115);
  b.pop();
}

/** The ticket booth has one window, one stool and one cat. */
function booth(b: Builder, e: Elevation, x: number, rnd: Rnd): void {
  const z = 1.5, w = 0.66;
  b.paint(CORAL).wallWithOpening(x - w, 0.12, x + w, 2.5, z, x - 0.5, 1.06, x + 0.5, 2.12, 0.14);
  for (const s of [-1, 1]) { const ring = (y: number): number => { let f = 0; for (let i = 0; i <= 4; i++) { const a = (i / 4) * (Math.PI / 2), v = b.vert(x + s * (w + Math.sin(a) * 0.3), y, z - 0.3 + Math.cos(a) * 0.3, s * Math.sin(a), 0, Math.cos(a)); if (!i) f = v; } return f; }; b.paint(CORAL); const u = ring(0.12), v = ring(2.5); for (let i = 0; i < 4; i++) { b.tri(u + i, u + i + 1, v + i); b.tri(u + i + 1, v + i + 1, v + i); } }
  e.other(x, 1.59, z - 0.12, 1, 1.06, { open: true, frame: 2, figure: 1 });
  b.paint(CREAM); for (const y of [0.3, 0.46, 0.62]) b.box(x, y, z, 1.4, 0.07, 0.05); b.box(x, 0.94, z - 0.02, 1.3, 0.09, 0.3); b.box(x, 2.12, z, 1.2, 0.07, 0.08);
  b.paint(CREAM); b.box(x, 2.5, z - 0.6, 2.1, 0.1, 0.78); b.paint(INK.brass, MAT.metal); b.box(x, 1.03, z + 0.12, 0.3, 0.035, 0.12);
  board(b, x, 2.66, z - 0.1, 1.76, 0.44, 'tickets');
  potPlant(b, x + 1.25, 0.13, z + 0.1, 1.7, rnd, INK.coral);
}

/** The canopy: a rounded tray with the film across the front and warm bulbs along both edges. */
function marquee(b: Builder): void {
  const y = 3.26, h = 1.14, half = 3.1, r = 1.35, z0 = 1.65, front: Step[] = [];
  const turn = (s: Side): Step[] => Array.from({ length: 8 }, (_, i) => { const a = (i / 7) * (Math.PI / 2), q = Math.cos(a), c = Math.sin(a); return { x: s * (half + q * r), z: z0 + c * r, nx: s * q, nz: c }; });
  front.push({ x: -half - r, z: 0, nx: -1, nz: 0 }, ...turn(-1), ...turn(1).reverse(), { x: half + r, z: 0, nx: 1, nz: 0 });
  const strip = (lo: number, hi: number, o0: number, o1: number, up = 0): void => { let last = -1; for (const p of front) { const v = b.vert(p.x + p.nx * o0, lo, p.z + p.nz * o0, p.nx, up, p.nz); b.vert(p.x + p.nx * o1, hi, p.z + p.nz * o1, p.nx, up, p.nz); if (last >= 0) { b.tri(last, v, last + 1); b.tri(v, v + 1, last + 1); } last = v; } };
  b.paint(PALE, MAT.metal); strip(y, y + h, 0, 0); b.paint(DEEP, MAT.metal);
  for (const k of [y - 0.04, y + h - 0.1]) { strip(k, k + 0.16, 0.09, 0.09); strip(k + 0.16, k + 0.161, 0.09, 0, 2); strip(k - 0.001, k, 0, 0.09, -2); }
  b.paint(CORAL, MAT.metal); for (const k of [0.3, 0.52, 0.74]) strip(y + k, y + k + 0.07, 0.03, 0.03);
  b.paint(SHADE, MAT.metal); b.quad([-half, y + h, z0 + r], [half, y + h, z0 + r], [half + r, y + h, 0], [-half - r, y + h, 0]);
  board(b, 0, y + 0.16, z0 + r + 0.02, 5.7, 0.82, 'film');
  // Bulbs. They are always simply on.
  const length = front.reduce<number[]>((l, p, i) => [...l, i ? l[i - 1]! + Math.hypot(p.x - front[i - 1]!.x, p.z - front[i - 1]!.z) : 0], []), total = length.at(-1)!, n = 44;
  b.paint('#FFD08A', MAT.glow);
  for (let i = 1; i < n; i++) { const d = (i / n) * total, k = Math.max(1, length.findIndex((l) => l >= d)), t = (d - length[k - 1]!) / (length[k]! - length[k - 1]!), p = front[k - 1]!, q = front[k]!, nx = p.nx + (q.nx - p.nx) * t, nz = p.nz + (q.nz - p.nz) * t; for (const u of [y + 0.04, y + h - 0.02]) dot(b, p.x + (q.x - p.x) * t + nx * 0.14, u, p.z + (q.z - p.z) * t + nz * 0.14, 0.075); }
}

function popcorn(b: Builder, x: number, y: number, z: number, rnd: Rnd): void {
  for (let i = 0; i < 7; i++) b.paint(i % 2 ? CREAM : '#C8503F', MAT.wood).box(x - 0.54 + i * 0.18, y + 0.42, z, 0.18, 0.62, 0.6);
  b.paint(INK.brass, MAT.metal); b.box(x, y + 1.04, z - 0.04, 1.36, 0.07, 0.7); for (const s of [-1, 1]) b.box(x + s * 0.6, y + 1.1, z + 0.5, 0.05, 0.78, 0.05);
  b.paint('#FFC878', MAT.glow, -0.4).box(x, y + 1.1, z + 0.02, 1.14, 0.76, 0.02); b.paint('#FFE2A0', MAT.glow); for (let i = 0; i < 34; i++) dot(b, x - 0.52 + rnd() * 1.04, y + 1.16 + rnd() * rnd() * 0.42, z + 0.06 + i * 0.004, 0.05 + rnd() * 0.025, 6);
  awning(b, x - 0.78, x + 0.78, y + 2.14, z - 0.1, 0.84, 0.2, ['#C8503F', PALE]);
  for (const k of [-0.36, 0.36]) { b.paint(TEAL, MAT.metal).plate(disc(x + k, y + 0.27, 0.27, 16), z + 0.6, 0.05); b.paint(INK.brass, MAT.metal); dot(b, x + k, y + 0.27, z + 0.69, 0.19, 12); b.paint(TEAL, MAT.metal); dot(b, x + k, y + 0.27, z + 0.73, 0.06); }
}

function roof(b: Builder, rnd: Rnd): void {
  const y = TOP + 0.6, sy = TOP + 1.72, z = -0.1;
  b.paint(SHADE); b.quad([-BEND, y, -0.1], [BEND, y, -0.1], [EDGE - 0.2, y, -TURN], [0.2 - EDGE, y, -TURN]);
  // The stepped crown stands behind the letters.
  for (const [w, lo, hi, d] of [[5.2, 0, 1.95, 0], [3.5, 1.95, 3.1, 0.12], [2.1, 3.1, 3.95, 0.24]] as const) { b.paint(CORAL).box(0, y + lo, -2.4 + d, w, hi - lo, 1.2); b.paint(PALE).box(0, y + hi - 0.02, -2.5 + d, w + 0.18, 0.14, 1.4); }
  b.paint(PALE); for (const x of [-0.75, -0.45, 0.45, 0.75]) b.box(x, y + 1.9, -0.98, 0.12, 1.98, 0.09); for (const s of [-1, 1]) for (const k of [1.25, 1.5]) b.box(s * k, y + 1.9, -1.1, 0.1, 1.12, 0.08);
  b.box(0, y + 1.9, -1, 0.42, 2.45, 0.3); b.plate(Array.from({ length: 9 }, (_, i) => [Math.cos((i / 8) * Math.PI) * 0.21, y + 4.35 + Math.sin((i / 8) * Math.PI) * 0.21] as const), -1, 0.3);
  b.paint('#FFC878', MAT.letter); for (let i = 0; i < 8; i++) dot(b, 0, y + 2.2 + i * 0.3, -0.66, 0.085);
  // The name, on a steel frame of its own.
  b.paint(TEAL, MAT.metal); b.box(0, sy - 0.12, z - 0.12, 15.6, 0.08, 0.14);
  // Slats behind the letters, so that they read against any sky.
  for (let i = 0; i < 7; i++) b.box(0, sy + 0.02 + i * 0.19, z - 0.13, 15.7 - Math.abs(i - 3) * 0.22, 0.14, 0.05);
  for (let i = 0; i < 12; i++) { const x = -7.4 + (i * 14.8) / 11; b.box(x, y, z - 0.17, 0.09, sy - y + 1.0, 0.01); if (Math.abs(x + 0.67) < 4.8) b.tube([[x, y + 0.35, z - 0.16], [x + 1.345, sy - 0.08, z - 0.16]], 0.025, 4); }
  lettering(b, 'nine-doors', 0, sy + 0.02, z, { height: 3, maxWidth: 15.2, depth: 0.26, face: '#FFF1D6', side: '#A63D33' });
  tank(b, -5.9, y, -3, 0.75, 1.0, '#A3C08D', 0.6); tank(b, 5.2, y, -3.2, 0.62, 0.9, TEAL, 0.6);
  bird(b, -6.95, sy + 1.22, 0.02, 1, '#3E5257', 1.1); bird(b, 5.0, sy + 1.2, 0.02, -1, '#3E5257', 1.1);
  cat(b, -3.62, 4.41, 2.42, 0.95); potPlant(b, -7.0, TOP + 0.7, -1.2, 1.8, rnd, INK.coral);
}

/** A sea-front palm, leaning the way the wind has always told it to. */
function palm(b: Builder, x: number, y: number, z: number, h: number, lean: number, rnd: Rnd): void {
  const top: P3 = [x + lean * 1.6, y + h, z], pts: P3[] = Array.from({ length: 8 }, (_, i) => { const t = i / 7; return [x + lean * 1.6 * t * t, y + h * t, z] as const; });
  b.paint('#A98B6C', MAT.wood).tube(pts, [0.24, 0.12], 7); b.paint('#7C644E', MAT.wood); for (let i = 1; i < 14; i++) { const t = i / 14; b.box(x + lean * 1.6 * t * t, y + h * t, z + 0.2 - t * 0.1, 0.42 - t * 0.18, 0.035, 0.03); }
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * Math.PI * 2 + rnd() * 0.3, reach = 1.9 + rnd() * 0.7, rise = 0.5 + rnd() * 0.7, cx = Math.cos(a), cz = Math.sin(a) * 0.6, droop = 1.3 + rnd() * 0.8; let px = top[0], py = top[1], pz = top[2];
    for (let k = 1; k <= 9; k++) {
      const t = k / 9, qx = top[0] + cx * reach * t, qy = top[1] + rise * Math.sin(t * 2.2) - droop * t * t, qz = top[2] + cz * reach * t, l = 0.62 * Math.sin(Math.min(1, t * 1.3 + 0.2) * 2.6) + 0.1;
      b.paint(['#5F8D5B', '#7FA96A', '#4B7A5C', '#8DB37A'][Math.floor(rnd() * 4)]!, MAT.foliage, (rnd() - 0.5) * 0.2);
      for (const s of [-1, 1]) { const u = b.vert(px, py, pz, cx * 0.4, 0.7, 0.5), v = b.vert(qx, qy, qz, cx * 0.4, 0.7, 0.5), w = b.vert(qx + cx * l * 0.45 - s * 0.1 * Math.abs(cz), qy - l * (s > 0 ? 0.95 : 0.35), qz + s * l * 0.4, cx * 0.6, 0.2, 0.7); b.tri(u, v, w); }
      px = qx; py = qy; pz = qz;
    }
  }
  b.paint('#B98A48', MAT.wood); for (let i = 0; i < 4; i++) b.ball(top[0] - 0.2 + i * 0.13, top[1] - 0.12 - (i % 2) * 0.08, top[2] + 0.16, 0.11, 0.13, 0.11, 6);
}
