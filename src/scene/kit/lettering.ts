/** Rooftop lettering: outlines made at build time, cut out here in three dimensions. */
import { ShapePath, ShapeUtils, type Vector2 } from 'three';
import signs from 'virtual:signs';
import { MAT, type Builder } from './builder.ts';

/**
 * Stand the sign of a campaign up at (x = middle, y = underside of the letters, z = back).
 * Returns its real width. The faces glow once the building has heard the news.
 */
export function lettering(b: Builder, slug: string, x: number, y: number, z: number, o: { height: number; maxWidth?: number; depth?: number; face: string; side: string; tilt?: number }): number {
  const sign = signs[slug];
  if (!sign) return 0;
  const k = Math.min(o.height, (o.maxWidth ?? Infinity) / sign.width), width = sign.width * k, d = o.depth ?? 0.28;
  b.at(x, y, z, 0, 1, o.tilt ?? 0);
  for (const list of sign.letters) {
    const path = new ShapePath();
    const at = (i: number): [number, number] => [list[i]! * k - width / 2, list[i + 1]! * k];
    for (let i = 0; i < list.length;) {
      const op = list[i];
      if (op === 0) { path.moveTo(...at(i + 1)); i += 3; }
      else if (op === 1) { path.lineTo(...at(i + 1)); i += 3; }
      else if (op === 2) { path.quadraticCurveTo(...at(i + 1), ...at(i + 3)); i += 5; }
      else i++;
    }
    for (const shape of path.toShapes()) {
      const clean = (pts: Vector2[]): Vector2[] => (pts.length > 1 && pts[0]!.distanceTo(pts[pts.length - 1]!) < 1e-4 ? pts.slice(0, -1) : pts);
      let outer = clean(shape.getPoints(5)); const holes = shape.holes.map((h) => clean(h.getPoints(5)));
      if (ShapeUtils.isClockWise(outer)) outer = outer.reverse();
      for (const h of holes) if (!ShapeUtils.isClockWise(h)) h.reverse();
      b.paint(o.face, MAT.letter);
      const all = [outer, ...holes].flat(), first = all.map((p) => b.vert(p.x, p.y, d, 0, 0, 1))[0] ?? 0;
      for (const f of ShapeUtils.triangulateShape(outer, holes)) b.tri(first + f[0]!, first + f[1]!, first + f[2]!);
      b.paint(o.side, MAT.metal);
      for (const ring of [outer, ...holes]) ring.forEach((p, i) => {
        const q = ring[(i + 1) % ring.length]!;
        b.quad([q.x, q.y, d], [p.x, p.y, d], [p.x, p.y, 0], [q.x, q.y, 0]);
      });
    }
  }
  b.pop();
  return width;
}
