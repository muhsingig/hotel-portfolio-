/**
 * Collects simple hand-made shapes into one merged geometry, so that a whole
 * building is a single draw call. Convention for boxes and ledges: x is the
 * centre, y the underside, z the back; they grow up and towards the viewer.
 */
import { BufferAttribute, BufferGeometry, Color, Matrix4, ShapeUtils, Vector2, Vector3 } from 'three';

export const MAT = {
  stucco: 0, brick: 1, tile: 2, wood: 3, metal: 4, foliage: 5, fabric: 6, stone: 7, sign: 8, glow: 9, louvre: 10, letter: 11, hall: 12,
} as const;
export type Mat = (typeof MAT)[keyof typeof MAT];
export type P2 = readonly [number, number];
export type P3 = readonly [number, number, number];

/** Maps world x and y to window columns and rows, for light spill. */
export interface FacadeMap { x: number; top: number; col: number; row: number }

/** Size of one step in the packed positions: 2 mm, which reaches 65 units either way. */
export const UNIT = 0.002;
/** Shader side of the packing: `spot` is the position, `kind` the material and `swing` how much it moves in the air. */
export const UNPACK = /* glsl */ `vec3 spot = position.xyz * ${UNIT}; float kind = floor(position.w / 256.), swing = (position.w - kind * 256.) / 255.;`;

const NO_EDGE = [9, 9, 20, 20] as const;

class Pile {
  data = new Float32Array(1 << 16);
  n = 0;
  push(...v: number[]): void {
    if (this.n + v.length > this.data.length) {
      const bigger = new Float32Array(this.data.length * 2);
      bigger.set(this.data);
      this.data = bigger;
    }
    for (const x of v) this.data[this.n++] = x;
  }
  take(): Float32Array { return this.data.slice(0, this.n); }
}

export class Builder {
  facade: FacadeMap | null = null;
  /** Facades never show their backs, so back faces are skipped unless asked for. */
  backs = false;
  private pos = new Pile();
  private nor = new Pile();
  private col = new Pile();
  private mat = new Pile();
  private edge = new Pile();
  private fac = new Pile();
  private idx: number[] = [];
  private count = 0;
  private rgb: [number, number, number] = [255, 255, 255];
  private kind: Mat = MAT.stucco;
  private sway = 0;
  private tone = 128;
  private m = new Matrix4();
  private stack: Matrix4[] = [];
  private v = new Vector3();
  private c = new Color();

  get triangles(): number { return this.idx.length / 3; }

  /** Set the paint for everything that follows. `tone` shifts brightness a touch (-1 to 1). */
  paint(hex: string, kind: Mat = MAT.stucco, tone = 0): this {
    const h = this.c.set(hex).getHex();
    this.rgb = [(h >> 16) & 255, (h >> 8) & 255, h & 255];
    this.kind = kind;
    this.tone = Math.round(128 + tone * 127);
    return this;
  }

  at(x: number, y: number, z: number, ry = 0, s = 1, rz = 0): this {
    this.stack.push(this.m.clone());
    this.m.multiply(new Matrix4().makeTranslation(x, y, z));
    if (ry) this.m.multiply(new Matrix4().makeRotationY(ry));
    if (rz) this.m.multiply(new Matrix4().makeRotationZ(rz));
    if (s !== 1) this.m.multiply(new Matrix4().makeScale(s, s, s));
    return this;
  }
  pop(): this { this.m = this.stack.pop() ?? new Matrix4(); return this; }

  vert(x: number, y: number, z: number, nx: number, ny: number, nz: number,
    e: readonly [number, number, number, number] = NO_EDGE, uv?: P2): number {
    const p = this.v.set(x, y, z).applyMatrix4(this.m);
    this.pos.push(p.x, p.y, p.z);
    if (uv) this.fac.push(uv[0], uv[1]);
    else if (this.facade) {
      const f = this.facade;
      this.fac.push((p.x - f.x) / f.col, (f.top - p.y) / f.row);
    } else this.fac.push(-99, -99);
    const n = this.v.set(nx, ny, nz).transformDirection(this.m);
    this.nor.push(n.x, n.y, n.z);
    this.col.push(...this.rgb, this.tone);
    this.mat.push(this.kind, this.sway);
    this.edge.push(...e);
    return this.count++;
  }
  tri(a: number, b: number, c: number): void { this.idx.push(a, b, c); }

  /** Four corners, anticlockwise seen from outside. */
  quad(a: P3, b: P3, c: P3, d: P3, uv?: readonly [P2, P2, P2, P2]): void {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    const n = new Vector3(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx).normalize();
    const w = Math.hypot(ux, uy, uz), h = Math.hypot(vx, vy, vz);
    const i = this.vert(...a, n.x, n.y, n.z, [0, 0, w, h], uv?.[0]);
    this.vert(...b, n.x, n.y, n.z, [w, 0, w, h], uv?.[1]);
    this.vert(...c, n.x, n.y, n.z, [w, h, w, h], uv?.[2]);
    this.vert(...d, n.x, n.y, n.z, [0, h, w, h], uv?.[3]);
    this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }

  /** Flat front-facing panel. Its outline does not count as an edge. */
  panel(x0: number, y0: number, x1: number, y1: number, z: number): void {
    const i = this.vert(x0, y0, z, 0, 0, 1);
    this.vert(x1, y0, z, 0, 0, 1); this.vert(x1, y1, z, 0, 0, 1); this.vert(x0, y1, z, 0, 0, 1);
    this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number): this {
    const a = x - w / 2, b = x + w / 2, t = y + h, f = z + d;
    // We only ever see the street from the front, so thin bars are drawn as thin bars: no sides nobody could notice.
    const thin = !this.backs && this.stack.length === 0;
    this.quad([a, y, f], [b, y, f], [b, t, f], [a, t, f]);
    if (!thin || w > 0.05) this.quad([a, t, f], [b, t, f], [b, t, z], [a, t, z]);
    if (!thin || (w > 0.2 && d > 0.14)) this.quad([a, y, z], [b, y, z], [b, y, f], [a, y, f]);
    if (!thin || (h > 0.06 && d > 0.05)) { this.quad([a, y, z], [a, y, f], [a, t, f], [a, t, z]); this.quad([b, y, f], [b, y, z], [b, t, z], [b, t, f]); }
    if (this.backs) this.quad([b, y, z], [a, y, z], [a, t, z], [b, t, z]);
    return this;
  }

  /** A moulding: a profile of [out, up] points, bottom to top, run along x. */
  ledge(x0: number, x1: number, y: number, z: number, profile: readonly P2[]): void {
    for (let i = 0; i + 1 < profile.length; i++) {
      const [d0, h0] = profile[i]!, [d1, h1] = profile[i + 1]!;
      this.quad([x0, y + h0, z + d0], [x1, y + h0, z + d0], [x1, y + h1, z + d1], [x0, y + h1, z + d1]);
    }
    for (const [x, s] of [[x0, -1], [x1, 1]] as const) {
      const base = this.vert(x, y + profile[0]![1], z, s, 0, 0);
      for (const [d, h] of profile) this.vert(x, y + h, z + d, s, 0, 0);
      const top = this.vert(x, y + profile[profile.length - 1]![1], z, s, 0, 0);
      for (let i = base + 1; i < top; i++) this.idx.push(base, i, i + 1);
    }
  }

  /** Extrude an outline towards the viewer. Points run anticlockwise. */
  plate(outline: readonly P2[], z: number, d: number): void {
    const flat = outline.map(([x, y]) => new Vector2(x, y));
    const faces = ShapeUtils.triangulateShape(flat, []);
    const base = this.count;
    for (const [x, y] of outline) this.vert(x, y, z + d, 0, 0, 1);
    for (const f of faces) this.idx.push(base + f[0]!, base + f[1]!, base + f[2]!);
    outline.forEach(([x, y], i) => {
      const [u, w] = outline[(i + 1) % outline.length]!;
      this.quad([u, w, z + d], [x, y, z + d], [x, y, z], [u, w, z]);
    });
  }

  /** Spin a profile of [radius, height] points around a vertical axis. */
  lathe(x: number, y: number, z: number, profile: readonly P2[], seg = 12): void {
    const base = this.count, turn = this.backs ? Math.PI * 2 : Math.PI;
    if (!this.backs) seg = Math.max(3, Math.ceil(seg / 2));
    profile.forEach(([r, h], i) => {
      const a = profile[Math.max(0, i - 1)]!, b = profile[Math.min(profile.length - 1, i + 1)]!;
      const ny = a[0] - b[0], nr = b[1] - a[1], l = Math.hypot(ny, nr) || 1;
      for (let s = 0; s <= seg; s++) {
        const t = (s / seg) * turn, c = Math.cos(t), q = Math.sin(t);
        this.vert(x + c * r, y + h, z + q * r, (c * nr) / l, ny / l, (q * nr) / l);
      }
    });
    for (let i = 0; i + 1 < profile.length; i++) for (let s = 0; s < seg; s++) {
      const a = base + i * (seg + 1) + s, b = a + seg + 1;
      this.idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  cylinder(x: number, y: number, z: number, r: number, h: number, seg = 12): void {
    this.lathe(x, y, z, [[r, 0], [r, h]], seg);
    this.lathe(x, y + h, z, [[r, 0], [0, 0.0001]], seg);
  }

  ball(x: number, y: number, z: number, rx: number, ry = rx, rz = rx, seg = 10): void {
    const base = this.count, rows = Math.max(4, Math.round(seg * 0.6)), turn = this.backs ? Math.PI * 2 : Math.PI;
    if (!this.backs) seg = Math.max(4, Math.ceil(seg / 2));
    for (let i = 0; i <= rows; i++) for (let s = 0; s <= seg; s++) {
      const v = (i / rows) * Math.PI, u = (s / seg) * turn;
      const nx = Math.sin(v) * Math.cos(u), ny = Math.cos(v), nz = Math.sin(v) * Math.sin(u);
      this.vert(x + nx * rx, y + ny * ry, z + nz * rz, nx / rx, ny / ry, nz / rz);
    }
    for (let i = 0; i < rows; i++) for (let s = 0; s < seg; s++) {
      const a = base + i * (seg + 1) + s, b = a + seg + 1;
      this.idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }

  /** A round pipe, wire or branch through some points. `r` may taper. */
  tube(points: readonly P3[], r: number | readonly [number, number], seg = 5): void {
    const [r0, r1] = typeof r === 'number' ? [r, r] : r;
    const base = this.count, up = new Vector3(), side = new Vector3(), dir = new Vector3();
    points.forEach((p, i) => {
      const a = points[Math.max(0, i - 1)]!, b = points[Math.min(points.length - 1, i + 1)]!;
      dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      side.set(0, 0, 1).cross(dir);
      if (side.lengthSq() < 0.01) side.set(1, 0, 0);
      side.normalize(); up.copy(dir).cross(side);
      const rad = r0 + ((r1 - r0) * i) / (points.length - 1);
      for (let s = 0; s <= seg; s++) {
        const t = (s / seg) * Math.PI * 2, c = Math.cos(t), q = Math.sin(t);
        const nx = side.x * c + up.x * q, ny = side.y * c + up.y * q, nz = side.z * c + up.z * q;
        this.vert(p[0] + nx * rad, p[1] + ny * rad, p[2] + nz * rad, nx, ny, nz);
      }
    });
    for (let i = 0; i + 1 < points.length; i++) for (let s = 0; s < seg; s++) {
      const a = base + i * (seg + 1) + s, b = a + seg + 1;
      this.idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  /** A wire that sags between two points. */
  wire(a: P3, b: P3, sag: number, r = 0.015): void {
    const pts: P3[] = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]);
    }
    this.tube(pts, r, 4);
  }

  /** Hanging cloth with soft folds. It is pinned at the top and moves in the air. */
  cloth(x: number, top: number, z: number, w: number, h: number, folds = 2, amount = 1, taper = 0): this {
    const nx = w > 0.45 ? 5 : 3, ny = 3, base = this.count;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const u = i / nx, v = j / ny, a = u * Math.PI * 2 * folds;
      const f = 0.05 * (0.4 + v);
      this.sway = Math.round(v * v * 255 * Math.min(1, amount));
      const slope = Math.cos(a) * f * Math.PI * 2 * folds / w;
      this.vert(x + (u - 0.5) * w * (1 - taper * v), top - v * h, z + Math.sin(a) * f, -slope, 0.1, 1);
    }
    this.sway = 0;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = base + j * (nx + 1) + i, b = a + nx + 1;
      this.idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
    return this;
  }

  /** A clump of leaves. Normals point out from the middle, so it shades as a soft mass. */
  leaves(x: number, y: number, z: number, r: P3, n: number, size: number, rnd: () => number, inks: readonly string[], sway = 90): void {
    for (let i = 0; i < n; i++) {
      const u = rnd() * Math.PI * 2, v = Math.acos(2 * rnd() - 1), k = 0.55 + 0.45 * Math.cbrt(rnd());
      const nx = Math.sin(v) * Math.cos(u), ny = Math.cos(v), nz = Math.sin(v) * Math.sin(u);
      const px = x + nx * r[0] * k, py = y + ny * r[1] * k, pz = z + nz * r[2] * k;
      this.paint(inks[Math.floor(rnd() * inks.length)]!, MAT.foliage, (k - 0.85) * 1.6 + (rnd() - 0.5) * 0.25);
      this.sway = Math.round(sway * (0.6 + 0.4 * rnd()));
      const a = rnd() * Math.PI, s = size * (0.7 + rnd() * 0.6), ca = Math.cos(a) * s, sa = Math.sin(a) * s;
      const tilt = (rnd() - 0.5) * s, m = 0.45;
      const b = this.vert(px - ca, py - sa, pz - tilt, nx, ny, nz + 0.3);
      this.vert(px + sa * m, py - ca * m, pz, nx, ny, nz + 0.3);
      this.vert(px + ca, py + sa, pz + tilt, nx, ny, nz + 0.3);
      this.vert(px - sa * m, py + ca * m, pz, nx, ny, nz + 0.3);
      this.idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    this.sway = 0;
  }

  /**
   * One bay of wall with a real opening in it, and the reveal behind.
   * With `arch` the opening ends in a half circle.
   */
  wallWithOpening(x0: number, y0: number, x1: number, y1: number, z: number,
    ox0: number, oy0: number, ox1: number, oy1: number, deep: number, arch = false): void {
    if (oy0 > y0) this.panel(x0, y0, x1, oy0, z);
    const r = (ox1 - ox0) / 2, cx = (ox0 + ox1) / 2, spring = arch ? oy1 - r : oy1;
    this.panel(x0, oy0, ox0, spring, z); this.panel(ox1, oy0, x1, spring, z);
    if (!arch) this.panel(x0, oy1, x1, y1, z);
    const b = z - deep;
    this.quad([ox0, oy0, z], [ox1, oy0, z], [ox1, oy0, b], [ox0, oy0, b]);
    this.quad([ox0, oy0, z], [ox0, oy0, b], [ox0, spring, b], [ox0, spring, z]);
    this.quad([ox1, oy0, b], [ox1, oy0, z], [ox1, spring, z], [ox1, spring, b]);
    if (!arch) { this.quad([ox1, oy1, z], [ox0, oy1, z], [ox0, oy1, b], [ox1, oy1, b]); return; }
    const n = 10;
    let px = ox1, py = spring;
    this.panel(ox1, spring, x1, y1, z); this.panel(x0, spring, ox0, y1, z);
    for (let i = 1; i <= n; i++) {
      const a = (i / n) * Math.PI, qx = cx + Math.cos(a) * r, qy = spring + Math.sin(a) * r;
      const k = this.vert(px, py, z, 0, 0, 1);
      this.vert(px, y1, z, 0, 0, 1); this.vert(qx, y1, z, 0, 0, 1); this.vert(qx, qy, z, 0, 0, 1);
      this.idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
      this.quad([px, py, z], [qx, qy, z], [qx, qy, b], [px, py, b]);
      px = qx; py = qy;
    }
  }

  /** A raised band that follows a half circle. */
  archBand(cx: number, spring: number, z: number, r: number, thick: number, d: number, n = 10): void {
    const outline: P2[] = [];
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI; outline.push([cx + Math.cos(a) * (r + thick), spring + Math.sin(a) * (r + thick)]); }
    for (let i = n; i >= 0; i--) { const a = (i / n) * Math.PI; outline.push([cx + Math.cos(a) * r, spring + Math.sin(a) * r]); }
    this.plate(outline, z, d);
  }

  build(): BufferGeometry {
    const g = new BufferGeometry();
    // Packed small, because thin bars and leaves mean a lot of corners. `UNPACK` in the shader undoes this.
    const n = this.count, pos = new Int16Array(n * 4), nor = new Int8Array(n * 4), edge = new Uint16Array(n * 4);
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) {
        pos[i * 4 + k] = Math.round(this.pos.data[i * 3 + k]! / UNIT);
        nor[i * 4 + k] = Math.round(Math.max(-1, Math.min(1, this.nor.data[i * 3 + k]!)) * 127);
      }
      pos[i * 4 + 3] = this.mat.data[i * 2]! * 256 + this.mat.data[i * 2 + 1]!;
      for (let k = 0; k < 4; k++) edge[i * 4 + k] = Math.min(65535, Math.round(this.edge.data[i * 4 + k]! / UNIT));
    }
    g.setAttribute('position', new BufferAttribute(pos, 4));
    g.setAttribute('normal', new BufferAttribute(nor, 4, true));
    g.setAttribute('aColor', new BufferAttribute(Uint8Array.from(this.col.take()), 4, true));
    g.setAttribute('aEdge', new BufferAttribute(edge, 4));
    g.setAttribute('aFacade', new BufferAttribute(this.fac.take(), 2));
    g.setIndex(this.idx);
    return g;
  }
}
