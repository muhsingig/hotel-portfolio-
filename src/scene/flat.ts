/** The specialist's own flat, cut open like a doll's house, with the neighbours' windows above, below and beside it. */
import { Elevation } from './buildings/elevation.ts';
import { MAT, type Builder, type P3 } from './kit/builder.ts';
import type { Pane } from './kit/windows.ts';
import type { Spot } from './plan.ts';
import { airCon, cat, INK, laundry, potPlant } from './props.ts';

const WALL = '#D9755A', PLASTER = '#F3BE8C', TRIM = '#FFF1D6', TIMBER = '#8A5233';
/** The room: from left to right, floor to ceiling, and how far back it goes. */
const L = -5.85, R = 5.85, FLOOR = 0.34, CEIL = 6.7, BACK = -4.4, FRONT = -0.35, SPLIT = 1.75;

export function drawFlat(b: Builder, rnd: () => number): { panes: Pane[]; lamp: P3; spots: Spot[] } {
  const e = new Elevation(b, { cols: 10, rows: 5, col: 3.1, row: 7.2, base: -14.4, rnd });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) {
    if (r === 2 && c >= 3 && c <= 6) continue;
    const o = e.bay(c, r, 0, WALL, MAT.brick, { w: 1.72, h: 3.3, sill: 1.6, deep: 0.3, frame: 2 }), pane = e.panes.at(-1)!;
    // It is late. About half of the neighbours are still up.
    if (rnd() < 0.42) { pane.col = -1; pane.row = -1; }
    b.paint(TRIM, MAT.stucco); b.box(o.x, o.y1, 0, 2.2, 0.26, 0.16); b.box(o.x, o.y0 - 0.18, -0.1, 2.3, 0.18, 0.44); for (const s of [-1, 1]) b.box(o.x + s * 0.95, o.y0, 0, 0.18, 3.3, 0.1);
    const luck = rnd();
    if (luck > 0.8) airCon(b, o.x + 0.2, o.y0 - 1.05, 0.02); else if (luck > 0.55) { potPlant(b, o.x - 0.5, o.y0, 0.16, 1.5, rnd, INK.coral); potPlant(b, o.x + 0.35, o.y0, 0.16, 1.2, rnd, INK.butter); } else if (luck > 0.35) laundry(b, [o.x - 1.1, o.y0 - 0.1, 0.7], [o.x + 1.1, o.y0 - 0.1, 0.7], rnd, 1.8, 0.05);
  }
  b.facade = null;
  // The cut: thick cream edges, as if somebody had sawn the wall away.
  b.paint('#FFDDB0', MAT.wood); b.box(0, CEIL, FRONT - 0.1, 12.4, 0.5, 0.62); b.box(0, 0, FRONT - 0.1, 12.4, FLOOR, 0.62);
  for (const s of [-1, 1]) b.box(s * 6.02, FLOOR, FRONT - 0.1, 0.36, CEIL - FLOOR, 0.62);
  shell(b);
  const lamp: P3 = [-2.2, 4.9, -1.5];
  living(b, lamp, rnd);
  kitchen(b, rnd);
  return {
    panes: e.panes, lamp,
    spots: [
      { id: 'cat', at: [0.72, 6.05, -3.4] }, { id: 'radio', at: [0.62, 3.55, -3.2] }, { id: 'notes', at: [-4.85, 4.3, BACK] },
      { id: 'plant', at: [-1.25, 5.1, -3.8] }, { id: 'steel', at: [4.35, 4.55, -3.8] }, { id: 'ledger', at: [3.5, 2.25, -1.2] },
    ],
  };
}

function shell(b: Builder): void {
  const mid = 2.35;
  b.paint(PLASTER, MAT.stucco); b.quad([L, mid, BACK], [SPLIT, mid, BACK], [SPLIT, CEIL, BACK], [L, CEIL, BACK]);
  b.paint('#2F7387', MAT.wood); b.quad([L, FLOOR, BACK], [SPLIT, FLOOR, BACK], [SPLIT, mid, BACK], [L, mid, BACK]);
  b.paint(TRIM, MAT.wood); b.box((L + SPLIT) / 2, mid - 0.05, BACK, SPLIT - L, 0.12, 0.09); b.box((L + SPLIT) / 2, FLOOR, BACK, SPLIT - L, 0.22, 0.09);
  b.paint('#EDB07E', MAT.stucco); b.quad([L, FLOOR, FRONT], [L, FLOOR, BACK], [L, CEIL, BACK], [L, CEIL, FRONT]);
  b.paint('#CFE0BE', MAT.stucco); b.quad([SPLIT, FLOOR, BACK], [R, FLOOR, BACK], [R, CEIL, BACK], [SPLIT, CEIL, BACK]); b.quad([R, FLOOR, BACK], [R, FLOOR, FRONT], [R, CEIL, FRONT], [R, CEIL, BACK]);
  b.paint('#F7DDB6', MAT.stucco); b.quad([L, CEIL, BACK], [R, CEIL, BACK], [R, CEIL, FRONT], [L, CEIL, FRONT]);
  // The wall between the rooms, with a round-headed way through.
  b.paint(TRIM, MAT.stucco); b.box(SPLIT, FLOOR, BACK + 1.3, 0.22, CEIL - FLOOR, 1.3); b.box(SPLIT, 5.2, FRONT - 0.4, 0.22, CEIL - 5.2, 2.75);
  // Cement tiles in three colours; the kitchen has its own.
  const n = 15, d = 6, w = (R - L) / n, t = (FRONT - BACK) / d;
  for (let i = 0; i < n; i++) for (let j = 0; j < d; j++) {
    const x = L + i * w, z = BACK + j * t, k = (i + j) % 2, cook = x + w / 2 > SPLIT;
    b.paint(cook ? (k ? '#FFF6E6' : '#8FB07F') : k ? '#F6DDB4' : '#C9674F', MAT.stone); b.quad([x, FLOOR + 0.01, z + t], [x + w, FLOOR + 0.01, z + t], [x + w, FLOOR + 0.01, z], [x, FLOOR + 0.01, z]);
  }
}

function living(b: Builder, lamp: P3, rnd: () => number): void {
  // A big window with the night in it.
  const x0 = -3.95, x1 = -1.25, y0 = 2.6, y1 = 5.65, z = BACK;
  b.paint('#143F49', MAT.metal); b.quad([x0, y0, z + 0.03], [x1, y0, z + 0.03], [x1, y1, z + 0.03], [x0, y1, z + 0.03]);
  b.paint('#1F5964', MAT.metal); for (const [x, w, h] of [[-3.6, 0.6, 1.2], [-3.05, 0.42, 1.7], [-2.5, 0.7, 0.9], [-1.95, 0.4, 1.45], [-1.5, 0.42, 1.05]] as const) b.box(x, y0, z + 0.05, w, h, 0.02);
  b.paint('#FFD88F', MAT.glow); for (let i = 0; i < 17; i++) b.box(-3.8 + rnd() * 2.4, y0 + 0.15 + rnd() * 0.95, z + 0.09, 0.055, 0.075, 0.01);
  b.paint('#FFF1D6', MAT.glow).ball(-1.85, 5.05, z + 0.07, 0.2, 0.2, 0.02);
  b.paint(TRIM, MAT.wood); b.box(-2.6, y1, z + 0.02, 3, 0.16, 0.2); b.box(-2.6, y0 - 0.16, z + 0.02, 3.2, 0.16, 0.5); for (const x of [x0 - 0.06, -2.6, x1 + 0.06]) b.box(x, y0, z + 0.06, 0.13, y1 - y0, 0.12); b.box(-2.6, 4.5, z + 0.06, 2.7, 0.09, 0.1);
  b.paint(INK.wood, MAT.wood); b.box(-2.6, 5.95, z + 0.24, 3.9, 0.07, 0.07);
  b.paint('#F2B5A0', MAT.fabric); b.cloth(-4.02, 5.96, z + 0.27, 0.62, 4, 4, 0.25); b.cloth(-0.98, 5.96, z + 0.27, 0.52, 4, 3, 0.25);
  // The money plant lives in a bottle on the sill and has gone round the window looking for money.
  b.paint('#7FB0A8', MAT.metal); b.lathe(-1.55, y0, z + 0.36, [[0.11, 0], [0.13, 0.12], [0.12, 0.3], [0.045, 0.42], [0.045, 0.52]], 10);
  const vine: P3[] = [[-1.55, 3.1, z + 0.36], [-1.3, 3.6, z + 0.36], [-1.22, 4.4, z + 0.34], [-1.3, 5.2, z + 0.34], [-1.7, 5.78, z + 0.34], [-2.5, 5.74, z + 0.36], [-3.2, 5.82, z + 0.36], [-3.7, 5.6, z + 0.36], [-3.85, 5, z + 0.36]];
  b.paint('#5F8D5B', MAT.foliage); b.tube(vine, 0.022, 4);
  for (let i = 0; i + 1 < vine.length; i++) { const p = vine[i]!, q = vine[i + 1]!; b.leaves((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, z + 0.42, [Math.abs(p[0] - q[0]) / 2 + 0.12, Math.abs(p[1] - q[1]) / 2 + 0.1, 0.06], 15, 0.17, rnd, ['#6E9F5C', '#8DB36E', '#A9C99A'], 30); }
  // Comments worth keeping.
  const papers = ['#FFF6E6', '#FFD680', '#F2B5A0', '#CFE0BE', '#FFF6E6', '#F6C15E'];
  b.paint('#C99764', MAT.wood).box(-4.98, 3.05, z, 1.16, 2.2, 0.06);
  for (let i = 0; i < 17; i++) {
    const c = i % 3, r = Math.floor(i / 3), x = -5.34 + c * 0.36 + (rnd() - 0.5) * 0.08, y = 3.2 + r * 0.335;
    b.at(x, y, z + 0.08 + (i % 2) * 0.012, 0, 1, (rnd() - 0.5) * 0.3); b.paint(papers[i % 6]!, MAT.fabric); b.panel(-0.15, 0, 0.15, 0.26, 0);
    b.paint('#9A8E86', MAT.fabric); for (let k = 0; k < 3; k++) b.panel(-0.11, 0.06 + k * 0.06, k === 0 ? 0.03 : 0.11, 0.075 + k * 0.06, 0.006); b.paint(INK.coral, MAT.metal).ball(0, 0.235, 0.02, 0.022); b.pop();
  }
  // Sofa, cushions, a rug, slippers.
  b.paint('#C8503F', MAT.fabric); b.box(-2.65, FLOOR + 0.02, -0.75, 4.4, 0.02, 2.1); b.paint(INK.butter, MAT.fabric); b.box(-2.65, FLOOR + 0.045, -0.95, 3.9, 0.01, 0.1); b.box(-2.65, FLOOR + 0.045, -2.55, 3.9, 0.01, 0.1);
  b.paint('#1F6672', MAT.fabric); b.box(-2.65, 0.62, -2.2, 3.5, 0.62, 1.35); b.box(-2.65, 1.15, -3.2, 3.5, 1.2, 0.42);
  for (const s of [-1, 1]) { b.box(-2.65 + s * 1.82, 0.62, -2.2, 0.36, 1.05, 1.4); b.tube([[-2.65 + s * 1.82, 1.68, -3.5], [-2.65 + s * 1.82, 1.68, -2.16]], 0.22, 8); }
  for (const x of [-3.5, -1.8]) { b.paint('#2A7884', MAT.fabric); b.box(x, 1.2, -2.12, 1.62, 0.26, 1.2); }
  for (const [x, c, t] of [[-3.85, INK.coral, 0.2], [-3.2, INK.butter, -0.16], [-1.4, '#F2B5A0', -0.2]] as const) { b.at(x, 1.46, -2.72, 0, 1, t); b.paint(c, MAT.fabric); b.ball(0, 0.36, 0, 0.42, 0.4, 0.17, 10); b.pop(); }
  b.paint(TIMBER, MAT.wood); for (const x of [-4.3, -1]) b.box(x, FLOOR, -2.1, 0.12, 0.3, 0.12);
  b.paint('#F6DDB4', MAT.fabric); b.at(-1, 1.7, -2.04, 0, 1, -0.05); b.cloth(0, 0.24, 0.02, 0.8, 1.15, 3, 0.15); b.pop();
  for (const s of [0, 0.42]) { b.paint('#8C3B34', MAT.fabric); b.ball(-4.7 + s, FLOOR + 0.06, -0.8, 0.14, 0.06, 0.26, 8); }
  // Low table with tea and too many remote controls.
  b.paint(TIMBER, MAT.wood); b.cylinder(-2.7, 1.12, -1.05, 0.78, 0.07, 18); for (const s of [-0.5, 0.5]) b.box(-2.7 + s, FLOOR, -1.05, 0.08, 0.8, 0.08);
  glass(b, -2.9, 1.19, -0.8); b.paint(INK.teal, MAT.metal); b.box(-2.4, 1.19, -0.9, 0.42, 0.05, 0.16); b.paint('#FFF6E6', MAT.metal); b.box(-2.5, 1.19, -1.25, 0.5, 0.03, 0.34);
  // The lamp over it all.
  b.paint(TIMBER, MAT.metal); b.box(lamp[0], 5.35, lamp[2], 0.03, CEIL - 5.35, 0.03); b.paint(INK.coral, MAT.fabric); b.lathe(lamp[0], 4.86, lamp[2], [[0.74, 0], [0.62, 0.22], [0.3, 0.46], [0.08, 0.52]], 16); b.paint('#FFE7B8', MAT.glow).ball(lamp[0], 4.9, lamp[2], 0.2);
  // A bookcase with the radio on it, and the owner of the flat on top.
  const bx = 0.62, bz = -3.05, bw = 1.72, h = 5.35; b.paint('#A9724C', MAT.wood); b.box(bx, FLOOR, BACK + 0.12, bw, h - FLOOR, 0.05); for (const s of [-1, 1]) b.box(bx + s * bw / 2, FLOOR, bz, 0.1, h - FLOOR, 1.1); for (const y of [0.34, 1.35, 2.3, 3.15, 4.3, 5.3]) b.box(bx, y, bz, bw + 0.1, 0.1, 1.1);
  const inks = [INK.coral, INK.teal, INK.butter, '#8FB07F', '#FFF6E6', '#F2B5A0', '#C8503F', '#2F7387'];
  for (const [y, room] of [[0.44, 0.78], [1.45, 0.72], [2.4, 0.62], [4.4, 0.74]] as const) for (let x = -0.74, i = 0; x < 0.7; i++) {
    const w = 0.08 + rnd() * 0.09, t = room * (0.72 + rnd() * 0.26); if (y > 4 && x > 0.05) break; b.paint(inks[Math.floor(rnd() * 8)]!, MAT.fabric); b.at(bx + x + w / 2, y, bz - 0.1, 0, 1, rnd() < 0.12 ? -0.14 : 0); b.box(0, 0, 0, w, t, 0.7); b.pop(); x += w + 0.012;
  }
  b.paint('#E3A04A', MAT.metal); b.lathe(bx + 0.42, 4.4, bz - 0.15, [[0.16, 0], [0.24, 0.16], [0.12, 0.34], [0.16, 0.44]], 12);
  b.paint('#C8503F', MAT.wood); b.box(bx, 3.25, bz - 0.05, 1.18, 0.66, 0.5); b.paint('#FFF1D6', MAT.fabric); b.box(bx - 0.2, 3.34, bz + 0.46, 0.62, 0.48, 0.03); b.paint('#C99764', MAT.metal); for (let i = 0; i < 6; i++) b.box(bx - 0.2, 3.38 + i * 0.075, bz + 0.495, 0.56, 0.02, 0.01);
  b.paint('#FFD88F', MAT.glow); b.box(bx + 0.35, 3.64, bz + 0.46, 0.32, 0.14, 0.02); b.paint(INK.brass, MAT.metal); b.ball(bx + 0.26, 3.46, bz + 0.5, 0.065, 0.065, 0.04); b.ball(bx + 0.45, 3.46, bz + 0.5, 0.065, 0.065, 0.04); b.tube([[bx + 0.5, 3.9, bz - 0.2], [bx + 0.72, 4.26, bz - 0.2]], 0.014, 4); b.tube([[bx - 0.4, 3.91, bz - 0.2], [bx - 0.3, 4.02, bz - 0.2], [bx + 0.2, 4.02, bz - 0.2], [bx + 0.3, 3.91, bz - 0.2]], 0.022, 4);
  cat(b, bx + 0.02, 5.4, bz - 0.35, 1.15);
}

function glass(b: Builder, x: number, y: number, z: number): void {
  b.paint('#C98A56', MAT.metal); b.lathe(x, y, z, [[0.075, 0], [0.095, 0.2]], 10); b.paint('#FFE7D2', MAT.metal); b.lathe(x, y + 0.2, z, [[0.095, 0], [0.105, 0.09], [0.09, 0.09]], 10);
}

function kitchen(b: Builder, rnd: () => number): void {
  const x0 = SPLIT + 0.3, z = BACK;
  // Tiles, counter, and doors that do not quite match.
  for (let i = 0; i < 11; i++) for (let j = 0; j < 4; j++) { b.paint((i + j) % 2 ? '#FFF6E6' : '#8CBFC4', MAT.metal, (rnd() - 0.5) * 0.1); const a = x0 + 0.02 + i * 0.342, y = 2.32 + j * 0.34; b.quad([a, y, z + 0.03], [a + 0.325, y, z + 0.03], [a + 0.325, y + 0.325, z + 0.03], [a, y + 0.325, z + 0.03]); }
  b.paint('#F6E6C8', MAT.stone); b.box(3.4, 2.16, z + 1.05, 2.72, 0.14, 1.1); b.paint('#2F7387', MAT.wood); b.box(3.4, FLOOR + 0.2, z + 0.95, 2.64, 1.64, 0.95);
  for (let i = 0; i < 3; i++) { const x = 2.52 + i * 0.88; b.paint(i === 1 ? INK.coral : '#3B8596', MAT.wood); b.box(x, FLOOR + 0.3, z + 1.9, 0.79, 1.42, 0.05); b.paint(INK.brass, MAT.metal); b.ball(x + 0.3, 1.62, z + 1.97, 0.045); }
  // Two rings, a kettle, and a pan that is always out.
  b.paint('#D9D6CC', MAT.metal); b.box(2.95, 2.3, z + 0.9, 1.3, 0.12, 0.7); b.paint(INK.coral, MAT.metal); b.lathe(2.68, 2.44, z + 0.6, [[0.2, 0], [0.27, 0.1], [0.22, 0.32], [0.09, 0.4], [0, 0.42]], 12); b.tube([[2.5, 2.8, z + 0.6], [2.52, 3, z + 0.6], [2.84, 3, z + 0.6], [2.86, 2.8, z + 0.6]], 0.025, 5); b.tube([[2.9, 2.6, z + 0.6], [3.06, 2.78, z + 0.6]], 0.035, 5);
  b.paint('#3A3F45', MAT.metal); b.lathe(3.3, 2.44, z + 0.6, [[0.24, 0], [0.28, 0.12]], 12); b.tube([[3.55, 2.54, z + 0.7], [3.92, 2.62, z + 0.95]], 0.03, 5);
  // The steel tins. Cables, SIM cards, microphones.
  b.paint('#A9724C', MAT.wood); b.box(4.05, 4.02, z + 0.62, 2.9, 0.1, 0.6); for (const s of [-1, 1]) b.box(4.05 + s * 1.2, 3.72, z + 0.2, 0.08, 0.32, 0.12);
  [0.3, 0.27, 0.24].forEach((r, i) => { const x = 3.62 + i * 0.68; b.paint('#E4E8E4', MAT.metal); b.lathe(x, 4.12, z + 0.32, [[r, 0], [r, 0.52 - i * 0.05], [r * 1.05, 0.53 - i * 0.05], [r * 1.05, 0.62 - i * 0.05], [r * 0.4, 0.68 - i * 0.05], [0, 0.69 - i * 0.05]], 16); b.paint(papersInk[i]!, MAT.fabric); b.box(x, 4.26, z + 0.32 + r, r * 1.1, 0.2, 0.012); });
  b.paint('#1A1D24', MAT.fabric); b.tube([[3.7, 4.72, z + 0.5], [3.84, 4.9, z + 0.6], [3.96, 4.62, z + 0.66], [3.93, 4.2, z + 0.66]], 0.02, 4);
  b.paint(INK.brass, MAT.metal); b.lathe(2.85, 4.12, z + 0.32, [[0.15, 0], [0.2, 0.2], [0.13, 0.32], [0.16, 0.4]], 12); potPlant(b, 5.35, 4.12, z + 0.32, 1.1, rnd, INK.coral);
  // Ladles on a rail.
  b.paint('#D9D6CC', MAT.metal); b.tube([[2.3, 3.62, z + 0.14], [3.5, 3.62, z + 0.14]], 0.02, 4); for (let i = 0; i < 4; i++) { const x = 2.45 + i * 0.29; b.box(x, 3.12 - (i % 2) * 0.06, z + 0.14, 0.03, 0.5 + (i % 2) * 0.06, 0.03); b.ball(x, 3.08 - (i % 2) * 0.06, z + 0.17, 0.085, 0.085, 0.05); }
  // A fridge with opinions stuck to it.
  b.paint(INK.butter, MAT.metal); b.box(5.32, FLOOR + 0.12, z + 0.9, 0.98, 3.05, 1.2); b.paint('#F6C15E', MAT.metal); b.box(5.32, 2.42, z + 2.1, 0.99, 0.05, 0.02); b.paint('#D9D6CC', MAT.metal); b.box(4.94, 2.62, z + 2.12, 0.06, 0.5, 0.06); b.box(4.94, 1.6, z + 2.12, 0.06, 0.62, 0.06);
  for (const [x, y, c] of [[5.25, 2.75, '#FFF6E6'], [5.52, 2.95, INK.coral], [5.4, 1.9, '#CFE0BE']] as const) { b.at(x, y, z + 2.14, 0, 1, (rnd() - 0.5) * 0.4); b.paint(c, MAT.fabric); b.panel(-0.12, -0.1, 0.12, 0.14, 0); b.pop(); }
  // The table where the notebook lives, open at page four.
  const tx = 3.5, tz = -1.15; b.paint('#A9724C', MAT.wood); b.cylinder(tx, 1.92, tz, 1.02, 0.09, 22); b.lathe(tx, FLOOR, tz, [[0.46, 0], [0.4, 0.08], [0.1, 0.2], [0.09, 1.4], [0.3, 1.58]], 12);
  b.at(tx - 0.08, 2.03, tz + 0.18, 0.18); b.paint('#8C3B34', MAT.fabric); b.box(0, 0, 0.3, 0.98, 0.035, 0.64); b.paint('#FFF9EC', MAT.fabric); for (const s of [-1, 1]) { b.box(s * 0.235, 0.035, 0.28, 0.45, 0.05, 0.58); b.paint('#A8A29A', MAT.fabric); for (let k = 0; k < 6; k++) b.box(s * 0.235, 0.086, 0.2 - k * 0.075, 0.34, 0.004, 0.014); b.paint('#FFF9EC', MAT.fabric); } b.paint(INK.coral, MAT.wood); b.at(0.32, 0.1, 0.12, 0.7); b.box(0, 0, 0, 0.5, 0.04, 0.04); b.pop(); b.pop();
  glass(b, tx + 0.58, 2.01, tz + 0.2);
  for (const s of [-1, 1]) { const x = tx + s * 1.35; b.paint(s < 0 ? INK.coral : INK.teal, MAT.wood); b.cylinder(x, 1.25, tz - 0.1, 0.36, 0.08, 14); for (const q of [-1, 1]) b.box(x + q * 0.24, FLOOR, tz - 0.06, 0.06, 0.92, 0.06); b.box(x, 0.74, tz - 0.06, 0.5, 0.05, 0.05); }
  // Bunting-like tea towels drying by the arch, and a bare bulb.
  b.paint(TIMBER, MAT.metal); b.box(3.5, 5.75, -1.6, 0.025, CEIL - 5.75, 0.025); b.paint('#8FB07F', MAT.metal); b.lathe(3.5, 5.5, -1.6, [[0.4, 0], [0.34, 0.12], [0.1, 0.3]], 14); b.paint('#FFE7B8', MAT.glow).ball(3.5, 5.5, -1.6, 0.13);
}
const papersInk = [INK.butter, INK.coral, '#FFF6E6'];
