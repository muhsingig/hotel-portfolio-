/**
 * The elevation: a symmetrical Bombay apartment house seen square on. Floors
 * that spell the name stay calm; the floors between them carry deep balconies.
 */
import { random } from '../spread/graph.ts';
import type { NameGrid } from '../spread/name.ts';
import { Builder, MAT, type P2 } from './kit/builder.ts';
import { signUv } from './kit/signs.ts';
import type { Pane } from './kit/windows.ts';
import { airCon, awning, INK, laundry, potPlant, railing } from './props.ts';

export const ROW = 1.14, GROUND = 3.6, WIN = { w: 0.66, h: 0.87, sill: 0.16 } as const;
const PROUD = 0.42;

export interface House { half: number; top: number; panes: Pane[]; bay: (col: number) => number }

export const CORNICE: P2[] = [[0.1, 0], [0.16, 0.08], [0.3, 0.12], [0.36, 0.24], [0.62, 0.3], [0.78, 0.4], [0.78, 0.5], [0.86, 0.54], [0.86, 0.62], [0, 0.66]];
export const STRING: P2[] = [[0.05, 0], [0.14, 0.03], [0.2, 0.08], [0.2, 0.13], [0, 0.16]];
export const HOOD: P2[] = [[0.2, 0], [0.23, 0.02], [0.23, 0.05], [0, 0.09]];

export function buildHouse(b: Builder, grid: NameGrid, seed = 5): House {
  const { cols, rows, mask } = grid, rnd = random(seed), panes: Pane[] = [];
  const left = -cols / 2, half = cols / 2 + 0.36, top = GROUND + rows * ROW;
  const mid = Math.round(cols * 0.32);
  const zone = (c: number): 0 | 1 | 2 => { const k = Math.min(c, cols - 1 - c); return k < 2 ? 2 : k >= mid ? 1 : 0; };
  const bay = (c: number): number => (zone(c) === 0 ? 0 : PROUD);
  const calm = Array.from({ length: rows }, (_, r) => mask.slice(r * cols, (r + 1) * cols).some(Boolean));
  const floor = (r: number): number => GROUND + (rows - 1 - r) * ROW;
  const edge = (c: number): number => (c <= 0 ? -half : c >= cols ? half : left + c);
  b.facade = { x: left, top, col: 1, row: ROW };

  const plaster = ['#DF7060', '#EBA377', '#E79A70'] as const;
  /** Surrounds are a paler plaster, not cream: cream around every pane would drown the letters. */
  const surround = ['#EBA892', '#F3C7A0', '#F0BD96'] as const;
  const wood = ['#86A877', '#7DA47A', '#9ABA8C'] as const;
  const balconied = new Set<number>();
  /** First and last column of each balcony on a floor. */
  const balconies: { r: number; a: number; z: number; big: boolean }[] = [];
  let storey = 0;
  for (let r = 0; r < rows; r++) {
    if (calm[r]) { storey = 0; continue; }
    storey++;
    const inner = [2, mid - 1] as const, spans: [number, number][] = storey % 2 === 0
      ? [[mid, cols - 1 - mid], [0, 1], [cols - 2, cols - 1]]
      : [[inner[0] + 1, inner[1] - 1], [cols - 1 - inner[1] + 1, cols - 1 - inner[0] - 1]];
    for (const [a, z] of spans) { balconies.push({ r, a, z, big: a === mid }); for (let c = a; c <= z; c++) balconied.add(r * cols + c); }
  }

  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const z = bay(c), y = floor(r), x = left + c + 0.5, k = zone(c), letter = mask[r * cols + c]!, id = r * cols + c;
    const arch = r === 0 || (!calm[r] && k === 1), x0 = edge(c), x1 = edge(c + 1);
    b.paint(plaster[k], MAT.stucco, (rnd() - 0.5) * 0.05);
    const ox0 = x - WIN.w / 2, ox1 = x + WIN.w / 2, oy0 = y + WIN.sill, oy1 = oy0 + WIN.h;
    b.wallWithOpening(x0, y, x1, y + ROW, z, ox0, oy0, ox1, oy1, 0.17, arch);
    // Raised surround.
    b.paint(surround[k], MAT.stucco);
    const spring = arch ? oy1 - WIN.w / 2 : oy1;
    for (const s of [-1, 1]) b.box(x + s * (WIN.w / 2 + 0.025), oy0, z, 0.05, spring - oy0, 0.05);
    if (arch) { b.archBand(x, spring, z, WIN.w / 2, 0.075, 0.07); b.box(x, oy1 - 0.02, z, 0.1, 0.13, 0.12); }
    else b.box(x, oy1, z, WIN.w + 0.1, 0.045, 0.07);
    b.box(x, y + WIN.sill - 0.065, z - 0.1, WIN.w + 0.14, 0.055, 0.22);
    if (!arch && k === 0) b.ledge(x - 0.46, x + 0.46, y + WIN.sill + WIN.h + 0.02, z, HOOD);

    const shut = !letter && k === 0 && rnd() < 0.16;
    if (k === 0) {
      b.paint(wood[Math.floor(rnd() * 3)]!, MAT.louvre, (rnd() - 0.5) * 0.12);
      if (shut) { for (const s of [-1, 1]) b.box(x + s * 0.165, oy0, z - 0.05, 0.32, WIN.h - 0.01, 0.05); }
      else for (const s of [-1, 1]) {
        const tired = !letter && rnd() < 0.03 ? s * 0.13 : 0;
        b.at(x + s * (WIN.w / 2 + 0.05), oy0, z + 0.05, s * -0.4, 1, tired).box(s * 0.075, 0, 0, 0.15, WIN.h, 0.035).pop();
      }
    }
    const people = rnd(), figure = people < (letter ? 0.36 : 0.3) ? Math.floor(rnd() * 16) : -1, cur = rnd();
    panes.push({ x, y: oy0 + WIN.h / 2, z: z - 0.15, w: WIN.w, h: WIN.h, col: c, row: r, seed: rnd(), figure,
      curtain: figure >= 0 ? (cur < 0.6 ? 0 : cur < 0.75 ? 4 : 2) : cur < 0.42 ? 0 : cur < 0.58 ? 1 : cur < 0.72 ? 3 : cur < 0.86 ? 4 : 2, frame: k === 0 ? 0 : k === 1 ? 2 : 1 });

    if (letter || balconied.has(id) || shut) continue;
    // Everyday life, only where no letter needs the space.
    const luck = rnd();
    if (luck < 0.1) {
      const iron = k === 1 ? INK.teal : INK.deepTeal;
      b.paint(INK.cream).box(x, y + 0.02, z, 0.94, 0.09, 0.36); railing(b, x - 0.46, x + 0.46, y + 0.11, z, 0.35, 'iron', iron, 0.36);
      if (rnd() < 0.7) for (const s of [-0.24, 0.2]) potPlant(b, x + s, y + 0.11, z + 0.17, 0.75, rnd, rnd() < 0.5 ? INK.coral : undefined);
    } else if (luck < 0.2) { // window box
      b.paint(INK.wood, MAT.wood).box(x, y + 0.02, z, 0.72, 0.16, 0.24);
      b.leaves(x, y + 0.24, z + 0.16, [0.4, 0.13, 0.13], 46, 0.085, rnd, ['#5F8D5B', '#7FA96A', '#A3C08D', INK.coral, '#F6C15E']);
    } else if (luck < 0.235) airCon(b, x + 0.02, y - 0.02, z);
    else if (luck < 0.27 && c > 0 && c < cols - 1) {
      b.paint(INK.wood, MAT.wood); for (const s of [-0.4, 0.4]) b.box(x + s, y + 0.12, z, 0.03, 0.03, 0.5);
      laundry(b, [x - 0.42, y + 0.14, z + 0.48], [x + 0.42, y + 0.14, z + 0.48], rnd, 0.7, 0.02);
    }
  }

  for (const { r, a, z: end, big } of balconies) {
    const y = floor(r), z = bay(a), x0 = left + a + 0.04, x1 = left + end + 0.96, d = big ? 0.98 : 0.8, m = (x0 + x1) / 2, turned = zone(a) !== 0;
    b.paint(INK.cream, MAT.stucco, -0.04);
    b.ledge(x0 - 0.05, x1 + 0.05, y - 0.13, z, [[d - 0.12, 0], [d - 0.05, 0.03], [d, 0.08], [d + 0.04, 0.1], [d + 0.04, 0.17], [0, 0.18]]);
    const n = Math.round((x1 - x0) / 0.98);
    for (let i = 0; i <= n; i++) {
      b.at(x0 + 0.07 + ((x1 - x0 - 0.14) * i) / n, y - 0.13, z, -Math.PI / 2);
      b.plate([[0, -0.42], [0.1, -0.36], [0.17, -0.2], [0.42, -0.1], [d - 0.16, -0.06], [d - 0.16, 0], [0, 0]], -0.05, 0.1);
      b.pop();
    }
    railing(b, x0, x1, y + 0.05, z, d, turned ? 'turned' : 'iron', turned ? INK.cream : INK.teal, turned ? 0.45 : 0.5);
    for (let x = x0 + 0.3; x < x1 - 0.2; x += 0.5 + rnd() * 1.1) potPlant(b, x, y + 0.05, z + d * 0.55, 1.05 + rnd() * 0.5, rnd, rnd() < 0.45 ? (rnd() < 0.5 ? INK.coral : '#F6C15E') : undefined);
    if (!turned || rnd() < 0.4) laundry(b, [x0 + 0.15, y + 0.98, z + d * 0.72], [x1 - 0.15, y + 0.98, z + d * 0.72], rnd, 1.1, 0.05);
    if (big) for (const s of [-1, 1]) { b.paint(INK.wood, MAT.wood); const cx = m + s * 0.55; b.box(cx, y + 0.27, z + 0.4, 0.34, 0.04, 0.3); b.box(cx + s * 0.15, y + 0.29, z + 0.4, 0.04, 0.36, 0.3); }
  }

  // Bands where the character of the floors changes, and fluted strips where the wall steps forward.
  for (let r = 1; r < rows; r++) if (calm[r] !== calm[r - 1]) {
    const y = floor(r) + ROW - 0.1;
    b.paint(INK.cream, MAT.stucco, -0.05);
    for (let c = 0; c < cols; c++) if (c === 0 || bay(c) !== bay(c - 1)) {
      let e = c; while (e + 1 < cols && bay(e + 1) === bay(c)) e++;
      b.ledge(edge(c) - (c ? 0.02 : 0.1), edge(e + 1) + (e < cols - 1 ? 0.02 : 0.1), y, bay(c), STRING);
    }
  }
  for (let c = 0; c <= cols; c++) {
    const p = c === 0 ? -1 : bay(c - 1), q = c === cols ? -1 : bay(c);
    if (p === q) continue;
    const x = edge(c), hi = Math.max(p, q), s = q > p ? 1 : -1;
    b.paint(plaster[zone(Math.min(cols - 1, Math.max(0, q > p ? c : c - 1)))], MAT.stucco);
    const lo = Math.min(p, q) < 0 ? hi - 3 : Math.min(p, q);
    if (s > 0) b.quad([x, GROUND, lo], [x, GROUND, hi], [x, top, hi], [x, top, lo]); else b.quad([x, GROUND, hi], [x, GROUND, lo], [x, top, lo], [x, top, hi]);
    b.paint(INK.cream, MAT.stucco, -0.05); b.box(x + s * 0.075, GROUND, hi, 0.13, top - GROUND, 0.1); b.box(x + s * 0.075, GROUND, hi + 0.1, 0.05, top - GROUND, 0.05);
    if (c > 0 && c < cols) { // a drainpipe in the corner, with collars
      b.paint(INK.pistachio, MAT.metal).tube([[x - s * 0.09, top - 0.1, lo + 0.1], [x - s * 0.09, 0.3, lo + 0.1]], 0.05, 7);
      for (let y = GROUND + 1; y < top; y += 2.28) b.box(x - s * 0.09, y, lo, 0.17, 0.07, 0.17);
    }
  }
  // The main cornice, with brackets.
  b.paint(INK.cream);
  b.ledge(-half - 0.3, half + 0.3, top - 0.06, PROUD - 0.02, CORNICE);
  for (let i = 0; i <= cols * 2; i++) b.box(-half + 0.1 + ((half * 2 - 0.2) * i) / (cols * 2), top + 0.02, PROUD, 0.15, 0.2, 0.52);
  buildGroundFloor(b, half, panes, rnd);
  b.facade = null;
  return { half, top, panes, bay };
}

function buildGroundFloor(b: Builder, half: number, panes: Pane[], rnd: () => number): void {
  const z = PROUD, H = GROUND, base = '#E9B184';
  b.paint(INK.cream); b.ledge(-half - 0.12, half + 0.12, H - 0.3, z, [[0.06, 0], [0.12, 0.08], [0.3, 0.14], [0.36, 0.22], [0.36, 0.3], [0, 0.34]]);
  // The front door.
  b.paint(base).wallWithOpening(-1.9, 0, 1.9, H, z, -1.05, 0.3, 1.05, 3.05, 0.6, true);
  b.paint(INK.cream); b.archBand(0, 2, z, 1.05, 0.2, 0.16, 16); for (const s of [-1, 1]) b.box(s * 1.15, 0, z, 0.2, 2, 0.16); b.box(0, 2.98, z, 0.26, 0.42, 0.26);
  // The hall behind the door: tiled floor, a lamp, a coat and somebody's umbrella. Dark until someone knocks.
  b.paint('#FFD9A0', MAT.hall); b.quad([-1.05, 0.3, z - 2.6], [1.05, 0.3, z - 2.6], [1.05, 3.05, z - 2.6], [-1.05, 3.05, z - 2.6]);
  b.paint('#F0B070', MAT.hall); b.quad([-1.05, 0.3, z - 0.6], [-1.05, 0.3, z - 2.6], [-1.05, 3.05, z - 2.6], [-1.05, 3.05, z - 0.6]); b.quad([1.05, 0.3, z - 2.6], [1.05, 0.3, z - 0.6], [1.05, 3.05, z - 0.6], [1.05, 3.05, z - 2.6]);
  b.paint('#C98A56', MAT.hall); b.quad([-1.05, 0.3, z - 0.6], [1.05, 0.3, z - 0.6], [1.05, 0.3, z - 2.6], [-1.05, 0.3, z - 2.6]);
  // Stairs going up to the left, a round lamp, and the cat, who heard you coming.
  b.paint('#E0A060', MAT.hall); for (let i = 0; i < 7; i++) b.box(0.62 - i * 0.24, 0.3, z - 2.56, 0.25, 0.17 * (i + 1), 0.34);
  b.paint('#8A4A30', MAT.hall); for (let i = 0; i < 7; i++) b.box(0.62 - i * 0.24, 0.3 + 0.17 * (i + 1), z - 2.2, 0.035, 0.5, 0.035);
  b.tube([[0.8, 0.98, z - 2.18], [-0.95, 2.02, z - 2.18]], 0.035); b.box(0.82, 0.3, z - 2.24, 0.09, 0.78, 0.09); b.ball(0.82, 1.14, z - 2.2, 0.08);
  b.box(0.2, 2.5, z - 1.6, 0.025, 0.55, 0.025); b.paint('#FFF6E6', MAT.hall).ball(0.2, 2.36, z - 1.6, 0.2);
  b.paint('#8A4A30', MAT.hall); b.ball(-0.42, 0.52, z - 0.95, 0.15, 0.22, 0.13); b.ball(-0.42, 0.8, z - 0.9, 0.115, 0.105, 0.1);
  for (const s of [-1, 1]) b.plate([[-0.42 + s * 0.105, 0.82], [-0.42 + s * 0.09, 0.98], [-0.42 + s * 0.02, 0.89]], z - 0.88, 0.03);
  b.tube([[-0.3, 0.36, z - 0.92], [-0.12, 0.36, z - 0.86], [-0.06, 0.5, z - 0.86]], 0.035);
  panes.push({ x: 0, y: 2.52, z: z - 0.55, w: 2.1, h: 1.0, col: -1, row: -1, seed: 0.4, figure: -1, curtain: 2, frame: 2 });
  b.paint(INK.stone, MAT.stone); b.box(0, 0.15, z - 0.6, 3, 0.15, 1.4); b.box(0, 0, z - 0.6, 3.7, 0.15, 2);
  for (const s of [-1, 1]) potPlant(b, s * 1.55, 0.15, z + 0.75, 2.6, rnd, INK.coral);
  for (const s of [-1, 1] as const) {
    const a = s * 1.9, c = s * half, x0 = Math.min(a, c), x1 = Math.max(a, c), m = (x0 + x1) / 2, w = x1 - x0;
    b.paint(base); b.wallWithOpening(x0, 0, x1, H, z, x0 + 0.7, 0.72, x1 - 0.7, 2.3, 0.4);
    b.paint(s < 0 ? INK.teal : '#6E9463', MAT.wood); b.box(m, 0.62, z - 0.2, w - 1.3, 0.14, 0.42);
    for (let i = 0; i <= 4; i++) b.box(x0 + 0.7 + ((w - 1.4) * i) / 4, 0.72, z - 0.36, 0.12, 1.6, 0.2);
    for (let i = 0; i < 6; i++) b.box(m - w * 0.36 + (w * 0.72 * i) / 5, 0.12, z, (w * 0.72) / 5 - 0.14, 0.42, 0.06);
    for (let i = 0; i < 4; i++) panes.push({ x: x0 + 0.7 + ((w - 1.4) * (i + 0.5)) / 4, y: 1.52, z: z - 0.34, w: (w - 1.4) / 4 - 0.1, h: 1.58, col: -1, row: -1, seed: rnd(), figure: -1, curtain: i % 3 === 0 ? 1 : 2, frame: s < 0 ? 2 : 1 });
    awning(b, x0 + 0.45, x1 - 0.45, 2.56, z, 1.5, 0.5, s < 0 ? [INK.coral, INK.cream] : [INK.pistachio, INK.cream]);
    b.paint(INK.wood, MAT.wood).box(m, 2.6, z, 5.4, 0.7, 0.1);
    b.paint('#ffffff', MAT.sign).quad([m - 2.62, 2.65, z + 0.13], [m + 2.62, 2.65, z + 0.13], [m + 2.62, 3.25, z + 0.13], [m - 2.62, 3.25, z + 0.13], signUv(s < 0 ? 'shop' : 'tailor'));
    // Goods on the pavement.
    if (s < 0) for (let i = 0; i < 5; i++) {
      const x = x0 + 1.3 + i * 1.15; b.paint(INK.wood, MAT.wood); b.box(x, 0.15, z + 0.5, 0.92, 0.36, 0.6); b.paint('#E7D2A8', MAT.wood).box(x, 0.5, z + 0.5, 0.98, 0.07, 0.66);
      b.paint(['#F2A03D', '#E9705C', '#7FA96A', '#F6C15E', '#C8503F'][i]!, MAT.foliage); for (let k = 0; k < 14; k++) b.ball(x - 0.36 + (k % 5) * 0.18, 0.62 + Math.floor(k / 5) * 0.09, z + 0.95 - Math.floor(k / 5) * 0.16, 0.1, 0.1, 0.1, 6);
    } else for (let i = 0; i < 3; i++) {
      const x = x0 + 1.7 + i * 2.1; b.paint(i === 1 ? INK.coral : INK.teal, MAT.wood); b.cylinder(x, 0.62, z + 0.9, 0.34, 0.05, 14); b.box(x, 0.15, z + 0.87, 0.07, 0.5, 0.07);
      for (const k of [-0.62, 0.62]) { b.cylinder(x + k, 0.42, z + 0.9, 0.19, 0.05, 10); for (const q of [-0.12, 0.12]) b.box(x + k + q, 0.15, z + 0.9, 0.04, 0.3, 0.04); }
    }
  }
}

/** One leaf of the front door, hinged at x = 0 so that it can swing. `s` is -1 for the left leaf and 1 for the right. */
export function buildDoors(b: Builder, s: -1 | 1): void {
  const m = -s * 0.522, w = 1.04;
  b.backs = true;
  b.paint(INK.teal, MAT.wood).box(m, 0, -0.04, w, 1.72, 0.08);
  for (const [y, h] of [[0.12, 0.5], [0.72, 0.86]] as const) {
    b.paint('#17505A', MAT.wood).box(m, y, 0.035, 0.74, h, 0.02);
    b.paint('#2E7A80', MAT.wood).box(m, y + 0.06, 0.04, 0.62, h - 0.12, 0.05);
  }
  b.paint(INK.brass, MAT.metal); b.ball(-s * 0.95, 0.86, 0.11, 0.05); b.box(m, 0.02, 0.04, w - 0.1, 0.09, 0.02);
  if (s > 0) { b.box(m, 0.64, 0.05, 0.36, 0.07, 0.03); return; }                                   // letterbox
  b.ball(m, 1.36, 0.1, 0.06); b.tube(Array.from({ length: 9 }, (_, i) => { const a = -0.2 - (i / 8) * 2.74; return [m + Math.cos(a) * 0.11, 1.33 + Math.sin(a) * 0.15, 0.12] as const; }), 0.022, 6);  // knocker
}
