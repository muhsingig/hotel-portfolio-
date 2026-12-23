/** Spells a name in windows: a small proportional pixel alphabet, 7 rows tall. */
import type { Home } from './graph.ts';
import { random } from './graph.ts';

const F: Record<string, string> = {
  A: '0110 1001 1001 1111 1001 1001 1001', B: '1110 1001 1001 1110 1001 1001 1110',
  C: '0110 1001 1000 1000 1000 1001 0110', D: '1110 1001 1001 1001 1001 1001 1110',
  E: '1111 1000 1000 1110 1000 1000 1111', F: '1111 1000 1000 1110 1000 1000 1000',
  G: '0110 1001 1000 1011 1001 1001 0110', H: '1001 1001 1001 1111 1001 1001 1001',
  I: '111 010 010 010 010 010 111', J: '0011 0001 0001 0001 0001 1001 0110',
  K: '1001 1001 1010 1100 1010 1001 1001', L: '1000 1000 1000 1000 1000 1000 1111',
  M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10101 10011 10001 10001',
  O: '0110 1001 1001 1001 1001 1001 0110', P: '1110 1001 1001 1110 1000 1000 1000',
  Q: '0110 1001 1001 1001 1001 1010 0101', R: '1110 1001 1001 1110 1010 1001 1001',
  S: '0111 1000 1000 0110 0001 0001 1110', T: '11111 00100 00100 00100 00100 00100 00100',
  U: '1001 1001 1001 1001 1001 1001 0110', V: '10001 10001 10001 10001 01010 01010 00100',
  W: '10001 10001 10001 10101 10101 11011 10001', X: '1001 1001 0110 0110 0110 1001 1001',
  Y: '10001 10001 01010 00100 00100 00100 00100', Z: '1111 0001 0010 0100 0100 1000 1111',
  '-': '000 000 000 111 000 000 000', "'": '1 1 0 0 0 0 0', '.': '0 0 0 0 0 0 1',
};

export interface NameGrid {
  cols: number;
  rows: number;
  /** Row 0 is the top floor. True where a window is part of a letter. */
  mask: boolean[];
}

export interface NameGridOptions {
  minCols?: number;
  /** The building keeps this height even for one short word, so the street around it stays in frame. */
  minRows?: number;
  side?: number;
  above?: number;
  below?: number;
  between?: number;
}

export function nameGrid(name: string, options: NameGridOptions = {}): NameGrid {
  const { minCols = 22, minRows = 22, side = 1, below = 4, between = 2 } = options;
  const words = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .split(/\s+/)
    .map((w) => [...w].filter((c) => F[c]))
    .filter((w) => w.length > 0);
  const glyphs = words.map((w) => w.map((c) => F[c]!.split(' ')));
  const widths = glyphs.map((w) => w.reduce((n, g) => n + g[0]!.length, 0) + w.length - 1);
  const cols = Math.max(minCols, ...widths.map((w) => w + side * 2));
  const tall = glyphs.length * 7 + Math.max(0, glyphs.length - 1) * between, least = options.above ?? 2;
  const rows = Math.max(minRows, least + below + tall);
  // Spare floors: a third above the name, the rest below, so it stays high and clear of the trees.
  const above = least + Math.floor((rows - least - below - tall) / 3);
  const mask = new Array<boolean>(cols * rows).fill(false);
  glyphs.forEach((word, line) => {
    let x = Math.floor((cols - widths[line]!) / 2);
    const y = above + line * (7 + between);
    for (const g of word) {
      g.forEach((bits, r) => {
        [...bits].forEach((bit, c) => {
          if (bit === '1') mask[(y + r) * cols + x + c] = true;
        });
      });
      x += g[0]!.length + 1;
    }
  });
  return { cols, rows, mask };
}

/** Interest 0 is the one the spelled-out neighbours share. Nobody else has it. */
export const NAME_INTEREST = 0;

export function nameHomes(grid: NameGrid, seed = 11): Home[] {
  const rnd = random(seed);
  return grid.mask.map((on, id) => ({
    id,
    col: id % grid.cols,
    row: Math.floor(id / grid.cols),
    kind: 'neighbour',
    // Everyone else has other interests, so the light has no reason to visit yet.
    interests: on ? 1 << NAME_INTEREST : (1 << (1 + Math.floor(rnd() * 5))) | (1 << (1 + Math.floor(rnd() * 5))),
  }));
}
