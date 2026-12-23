/** The part every building shares: a wall divided into cells, each with a real opening and a home behind it. */
import { MAT, type Builder, type Mat } from '../kit/builder.ts';
import type { Pane } from '../kit/windows.ts';

export interface Opening {
  w: number; h: number;
  /** Height of the sill above the bottom of the cell. */
  sill: number;
  arch?: boolean;
  deep?: number;
  /** Shift the opening sideways within its cell. */
  dx?: number;
  /** How many rows it covers, counting upwards from its own row, and columns to the right. */
  tall?: number; wide?: number;
  /** Number of the large window, for creators and their films. */
  film?: number;
  frame?: number; figure?: number; curtain?: number;
}

export class Elevation {
  readonly panes: Pane[] = [];
  readonly left: number;
  readonly top: number;
  private b: Builder;
  readonly cols: number; readonly rows: number; readonly col: number; readonly row: number;
  private rnd: () => number;

  /** `base` is the height where row `rows - 1` begins. Call before drawing anything that should catch window light. */
  constructor(b: Builder, o: { cols: number; rows: number; col: number; row: number; base: number; rnd: () => number }) {
    this.b = b; this.cols = o.cols; this.rows = o.rows; this.col = o.col; this.row = o.row; this.rnd = o.rnd;
    this.left = (-o.cols * o.col) / 2; this.top = o.base + o.rows * o.row;
    b.facade = { x: this.left, top: this.top, col: o.col, row: o.row };
  }
  /** Middle of a column. */
  x(c: number): number { return this.left + (c + 0.5) * this.col; }
  /** Underside of a row. Row 0 is the top floor. */
  y(r: number): number { return this.top - (r + 1) * this.row; }

  /** Wall, opening and home for the cell at column c, row r. Returns the opening's edges. */
  bay(c: number, r: number, z: number, paint: string, kind: Mat, o: Opening, tone = 0): { x0: number; x1: number; y0: number; y1: number; x: number } {
    const { b } = this, wide = o.wide ?? 1, tall = o.tall ?? 1, a = this.left + c * this.col, e = a + wide * this.col, y = this.y(r), deep = o.deep ?? 0.2;
    const x = (a + e) / 2 + (o.dx ?? 0), x0 = x - o.w / 2, x1 = x + o.w / 2, y0 = y + o.sill, y1 = y0 + o.h, rnd = this.rnd;
    b.paint(paint, kind, tone);
    b.wallWithOpening(a, y, e, y + tall * this.row, z, x0, y0, x1, y1, deep, o.arch);
    const small = o.film === undefined;
    // The tall windows show whole people. The headstand and the cats only read in the small ones.
    const someone = o.figure ?? (rnd() < (small ? 0.42 : 1) ? (small ? Math.floor(rnd() * 16) : [3, 7, 9, 10, 11, 14][Math.floor(rnd() * 6)]!) : -1), cloth = rnd(), also: [number, number][] = [];
    for (let i = 0; i < wide; i++) for (let j = 0; j < tall; j++) if (i || j) also.push([c + i, r - j]);
    this.panes.push({
      x, y: (y0 + y1) / 2, z: z - deep + 0.02, w: o.w, h: o.h, col: c, row: r, seed: rnd(), figure: someone,
      curtain: o.curtain ?? (someone >= 0 ? (cloth < 0.6 ? 0 : cloth < 0.75 ? 4 : 2) : cloth < 0.45 ? 0 : cloth < 0.6 ? 1 : cloth < 0.72 ? 3 : cloth < 0.86 ? 4 : 2),
      frame: o.frame ?? 0, ...(o.film === undefined ? {} : { film: o.film }), ...(also.length ? { also } : {}),
    });
    return { x0, x1, y0, y1, x };
  }

  /** A shop front, a stair window or a fanlight. It is not anybody's home: lit when the shops are open, or always dark. */
  other(x: number, y: number, z: number, w: number, h: number, o: { open: boolean; curtain?: number; frame?: number; figure?: number }): void {
    this.panes.push({ x, y, z, w, h, col: o.open ? -2 : -1, row: -1, seed: this.rnd(), figure: o.figure ?? -1, curtain: o.curtain ?? 2, frame: o.frame ?? 2 });
  }

  /** The two side walls and a plain back, so nobody sees through the building. */
  sides(half: number, top: number, z: number, deep: number, paint: string, kind: Mat = MAT.stucco): void {
    const { b } = this; b.paint(paint, kind);
    b.quad([-half, 0, z - deep], [-half, 0, z], [-half, top, z], [-half, top, z - deep]);
    b.quad([half, 0, z], [half, 0, z - deep], [half, top, z - deep], [half, top, z]);
    b.quad([-half, top, z], [half, top, z], [half, top, z - deep], [-half, top, z - deep]);
  }
}

/** A pair of louvred shutters standing open at an angle, or shut when `open` is 0. */
export function shutters(b: Builder, x0: number, x1: number, y: number, h: number, z: number, paint: string, open = 0.4, w = (x1 - x0) / 2): void {
  b.paint(paint, MAT.louvre);
  for (const s of [-1, 1]) b.at(s < 0 ? x0 - 0.02 : x1 + 0.02, y, z + 0.05, s * -open).box(s * (w / 2 + 0.02), 0, 0, w, h, 0.05).pop();
}
