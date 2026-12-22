/** Everything around the house: road, trees, lamp, scooter, and quieter neighbours for wide screens. */
import { random } from '../spread/graph.ts';
import { Builder, MAT, type P3 } from './kit/builder.ts';
import type { House } from './house.ts';
import type { Pane } from './kit/windows.ts';
import { INK, potPlant, railing, scooter, streetLamp, tank, tree, bird, laundry, airCon } from './props.ts';

const ground = (b: Builder, x0: number, x1: number, z0: number, z1: number, y: number): void => b.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);

export function buildStreet(b: Builder, half: number): P3 {
  const rnd = random(31), X = 60, e = half - 11.36, kerb = 5.2, far = 21;
  b.paint('#D8BE9A', MAT.stone); ground(b, -X, X, -6, kerb, 0.12);
  b.paint('#B99C7C', MAT.stone); for (let x = -26; x < 24; x += 1.5) { b.box(x, 0.121, 1.7, 0.035, 0.004, kerb - 1.7); b.box(x, 0.131, far + 0.3, 0.05, 0.004, 14); } for (let z = far + 1.5; z < 36; z += 1.5) b.box(0, 0.131, z, 60, 0.004, 0.05); for (const z of [2.6, 3.8]) b.box(0, 0.121, z, 60, 0.004, 0.035);
  for (let x = -45; x < 24; x += 1.6) b.paint(Math.round(x / 1.6) % 2 ? INK.cream : INK.teal, MAT.stone).box(x + 0.8, 0, kerb, 1.58, 0.13, 0.22);
  b.paint(INK.road, MAT.stone); ground(b, -X, X, kerb, far, 0);
  b.paint('#F3E3C3', MAT.stone); for (let i = 0; i < 7; i++) b.box(0, 0.002, kerb + 1.1 + i * 2.05, 5.2, 0.006, 1.05);
  for (let x = -45; x < 24; x += 1.6) b.paint(Math.round(x / 1.6) % 2 ? INK.cream : INK.teal, MAT.stone).box(x + 0.8, 0, far, 1.58, 0.13, 0.22);
  b.paint('#E8C9A0', MAT.stone); ground(b, -X, X, far + 0.2, 60, 0.13);
  tree(b, -9.1 - e, 0.12, 3.4, 7.6, 2.1, rnd, [INK.coral, '#F0855F', '#E4604E']);
  tree(b, 9.3 + e, 0.12, 3.4, 7.0, 1.9, rnd, []);
  bird(b, 9.0 + e, 6.95, 4.2, 1, '#7FA96A', 1.2);
  scooter(b, 5.2, 0.12, 4.1, INK.pistachio, 1.25); scooter(b, -4.2, 0.12, 4.0, INK.coral, 1.2);
  b.paint(INK.wood, MAT.wood); b.box(-6.9, 0.55, 3.6, 2, 0.08, 0.6); for (const x of [-7.7, -6.1]) b.box(x, 0.12, 3.7, 0.1, 0.45, 0.4);
  // Bougainvillea close to the lens, out of focus.
  for (const x of [-34, -24.5, -13, -9.6, 9.4, 12.6]) {
    const s = 1 + rnd() * 0.35; b.leaves(x, 0.55 * s, 25.5, [2.3 * s, 1.1 * s, 0.9], 420, 0.2, rnd, ['#5F8D5B', '#7FA96A', '#4B7A5C', '#8DB37A'], 120);
    b.leaves(x, 0.95 * s, 25.8, [2.1 * s, 0.9 * s, 0.9], 150, 0.17, rnd, [INK.coral, '#F0855F', '#F2B5A0'], 120);
  }
  for (let i = 0; i < 70; i++) { // fallen petals
    const x = -9 + (rnd() - 0.5) * 9, z = 2 + rnd() * 9; b.paint(rnd() < 0.7 ? INK.coral : '#F0855F', MAT.foliage); b.at(x, z < 5.2 ? 0.135 : 0.015, z, rnd() * 3); ground(b, -0.07, 0.07, -0.04, 0.05, 0); b.pop();
  }
  b.paint('#66736F', MAT.metal); b.lathe(6.4, 0.006, 11, [[0.75, 0], [0.7, 0.012], [0, 0.013]], 18);
  return streetLamp(b, 3.6, 0.12, 4.6);
}

interface Plain { x: number; w: number; floors: number; tall: number; z: number; wall: string; trim: string; shutter: string; roof: 'tile' | 'flat'; seed: number }

/** A simpler building with larger, sleepy windows. */
function neighbour(b: Builder, o: Plain, panes: Pane[]): void {
  const rnd = random(o.seed), n = Math.round(o.w / 1.9), s = o.w / n, top = o.floors * o.tall + 0.6, x0 = o.x - o.w / 2, x1 = o.x + o.w / 2;
  for (let f = 0; f < o.floors; f++) for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * s, y = 0.6 + f * o.tall, hw = 0.46, h = o.tall * 0.58;
    b.paint(o.wall, MAT.stucco); b.wallWithOpening(x - s / 2, y, x + s / 2, y + o.tall, o.z, x - hw, y + 0.4, x + hw, y + 0.4 + h, 0.2, f === o.floors - 1);
    panes.push({ x, y: y + 0.4 + h / 2, z: o.z - 0.17, w: hw * 2, h, col: -1, row: -1, seed: rnd(), figure: -1, curtain: Math.floor(rnd() * 5), frame: 0 });
    b.paint(o.trim); b.box(x, y + 0.3, o.z, hw * 2 + 0.3, 0.1, 0.24); b.ledge(x - hw - 0.2, x + hw + 0.2, y + 0.46 + h, o.z, [[0.4, 0], [0.44, 0.03], [0.44, 0.1], [0, 0.17]]);
    if (f < o.floors - 1) { b.paint(o.shutter, MAT.louvre); for (const k of [-1, 1]) b.at(x + k * (hw + 0.03), y + 0.4, o.z + 0.04, k * -0.45).box(k * 0.17, 0, 0, 0.34, h, 0.05).pop(); }
    const luck = rnd();
    if (luck < 0.3) { b.paint(o.trim).box(x, y + 0.06, o.z, s * 0.86, 0.12, 0.8); railing(b, x - s * 0.42, x + s * 0.42, y + 0.18, o.z, 0.78, 'iron', INK.deepTeal, 0.6); potPlant(b, x - 0.3, y + 0.18, o.z + 0.4, 1.5, rnd, INK.coral); }
    else if (luck < 0.42) airCon(b, x + 0.2, y - 0.1, o.z);
    else if (luck < 0.55) laundry(b, [x - 0.7, y + 0.3, o.z + 0.6], [x + 0.7, y + 0.3, o.z + 0.6], rnd, 1.1, 0.03);
  }
  b.paint(o.wall); b.box(o.x, 0, o.z - 4, o.w, 0.6, 4); b.quad([x0, 0, o.z - 6], [x0, 0, o.z], [x0, top, o.z], [x0, top, o.z - 6]); b.quad([x1, 0, o.z], [x1, 0, o.z - 6], [x1, top, o.z - 6], [x1, top, o.z]);
  b.paint(o.trim); b.ledge(x0 - 0.15, x1 + 0.15, top - 0.05, o.z, [[0.1, 0], [0.2, 0.1], [0.4, 0.16], [0.4, 0.3], [0, 0.34]]);
  if (o.roof === 'tile') { b.paint('#C9694A', MAT.tile); b.quad([x0 - 0.3, top + 0.2, o.z + 0.7], [x1 + 0.3, top + 0.2, o.z + 0.7], [x1 - 0.8, top + 2.1, o.z - 3], [x0 + 0.8, top + 2.1, o.z - 3]); }
  else { b.paint(o.wall); b.box(o.x, top + 0.2, o.z - 0.3, o.w, 0.7, 0.3); b.paint(o.trim); b.box(o.x, top + 0.9, o.z - 0.36, o.w + 0.15, 0.12, 0.44); }
}

export function buildNeighbours(b: Builder, { half, panes }: House): void {
  const rnd = random(12), e = half - 11.36;
  neighbour(b, { x: -17.8 - e, w: 11.4, floors: 4, tall: 2.35, z: -0.4, wall: '#A9BF92', trim: INK.cream, shutter: INK.coral, roof: 'flat', seed: 3 }, panes);
  neighbour(b, { x: -29.2 - e, w: 10.6, floors: 2, tall: 2.6, z: 0.3, wall: '#F0C08A', trim: INK.cream, shutter: INK.teal, roof: 'tile', seed: 8 }, panes);
  neighbour(b, { x: -41 - e, w: 12, floors: 3, tall: 2.3, z: -0.8, wall: '#E08A72', trim: INK.cream, shutter: INK.pistachio, roof: 'flat', seed: 14 }, panes);
  neighbour(b, { x: 18 + e, w: 12, floors: 7, tall: 2.5, z: -0.6, wall: '#8FB3A6', trim: INK.cream, shutter: INK.apricot, roof: 'flat', seed: 21 }, panes);
  tank(b, -21.6 - e, 10.6, -2, 0.8, 1.1, INK.cream, 0.6); tank(b, -38 - e, 8, -2.2, 0.9, 1.2, INK.teal, 0.6);
  laundry(b, [-44 - e, 9.6, -2.4], [-39.4 - e, 9.6, -2.4], rnd, 1.6, 0.15);
  tree(b, -24.2 - e, 0.12, 3, 7.4, 2.3, rnd, []); tree(b, -36.2 - e, 0.12, 2.6, 6.6, 2.2, rnd, ['#F6C15E', INK.coral]);
}
