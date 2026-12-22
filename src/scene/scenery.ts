/** The ground, trees and quiet houses around each campaign building, so the street never has a gap. */
import { random } from '../spread/graph.ts';
import { MAT, type Builder, type P3 } from './kit/builder.ts';
import { INK, streetLamp, tree } from './props.ts';

export const KERB = 5.2, FAR = 21;
const ground = (b: Builder, x0: number, x1: number, z0: number, z1: number, y: number): void => b.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);

export interface SceneryOptions {
  seed: number;
  /** Half the width of the building in the middle. */
  half: number;
  /** Colours for the plain houses behind. */
  walls?: readonly string[];
  bloom?: readonly string[];
  lampAt?: number;
  /** Leave trees out on one side when the building needs the room. */
  trees?: readonly (-1 | 1)[];
}

/** Draws 30 units of street around x = 0 and returns where the lamp is. */
export function scenery(b: Builder, o: SceneryOptions): P3 {
  const rnd = random(o.seed), X = 15.02;
  b.paint('#D8BE9A', MAT.stone); ground(b, -X, X, -14, KERB, 0.12);
  b.paint('#B99C7C', MAT.stone);
  for (let x = -14.25; x < X; x += 1.5) { b.box(x, 0.121, 1.7, 0.035, 0.004, KERB - 1.7); b.box(x, 0.131, FAR + 0.3, 0.05, 0.004, 14); }
  for (const z of [2.6, 3.8]) b.box(0, 0.121, z, X * 2, 0.004, 0.035);
  for (let z = FAR + 1.5; z < 36; z += 1.5) b.box(0, 0.131, z, X * 2, 0.004, 0.05);
  for (let i = 0; i < 20; i++) { const x = -14.25 + i * 1.5; b.paint(i % 2 ? INK.cream : INK.teal, MAT.stone); b.box(x, 0, KERB, 1.48, 0.13, 0.22); b.box(x, 0, FAR, 1.48, 0.13, 0.22); }
  b.paint(INK.road, MAT.stone); ground(b, -X, X, KERB, FAR, 0);
  b.paint('#F3E3C3', MAT.stone); for (let i = 0; i < 6; i++) b.box(-12.5 + i * 5, 0.002, 12.6, 2.2, 0.006, 0.22);
  b.paint('#E8C9A0', MAT.stone); ground(b, -X, X, FAR + 0.2, 60, 0.13);
  // Quiet houses behind, half lost in the evening air. Their few windows are painted on.
  const walls = o.walls ?? ['#D98E72', '#A9BF92', '#E2B07E', '#8FB3A6', '#D9A08A'];
  for (let x = -16 + rnd() * 2, i = 0; x < 16; i++) {
    const w = 4.2 + rnd() * 3.6, h = 6 + rnd() * 6.5, z = -13 - (i % 2) * 5, m = x + w / 2;
    b.paint(walls[i % walls.length]!, MAT.stucco); b.box(m, 0, z - 3, w, h, 3); b.paint(INK.cream, MAT.stucco, -0.2).box(m, h, z - 3.1, w + 0.3, 0.25, 3.3);
    b.paint('#3D5F63', MAT.wood); for (let wy = 1.2; wy < h - 1.6; wy += 2.1) for (let wx = x + 0.9; wx < x + w - 0.6; wx += 1.5) b.box(wx, wy, z, 0.72, 1.15, 0.04);
    if (rnd() < 0.6) { b.paint(rnd() < 0.5 ? INK.teal : INK.pistachio, MAT.metal); b.cylinder(m + 0.6, h + 0.7, z - 1.2, 0.62, 1, 12); b.paint(INK.stone).box(m + 0.6, h + 0.2, z - 1.6, 1.1, 0.5, 0.8); }
    x += w + 0.2 + rnd();
  }
  for (const s of o.trees ?? [-1, 1]) tree(b, s * (o.half + 2.3), 0.12, 2.2 + rnd(), 6.4 + rnd() * 1.4, 1.8 + rnd() * 0.3, rnd, s < 0 ? (o.bloom ?? []) : []);
  for (const x of [-11 - rnd() * 3, 10.5 + rnd() * 3]) {
    const s = 0.9 + rnd() * 0.35; b.leaves(x, 0.5 * s, 25.5, [2.2 * s, 1 * s, 0.9], 300, 0.2, rnd, ['#5F8D5B', '#7FA96A', '#4B7A5C', '#8DB37A'], 120);
    b.leaves(x, 0.9 * s, 25.8, [2 * s, 0.8 * s, 0.9], 110, 0.17, rnd, o.bloom?.length ? o.bloom : [INK.coral, '#F2B5A0'], 120);
  }
  return streetLamp(b, o.lampAt ?? o.half + 0.4, 0.12, 4.5);
}
