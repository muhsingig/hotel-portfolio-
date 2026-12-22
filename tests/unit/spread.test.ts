import { describe, expect, it } from 'vitest';
import { buildGraph, fitTo, lastStep, litAt, spread, type Home } from '../../src/spread/graph.ts';
import { nameGrid, nameHomes } from '../../src/spread/name.ts';

const row = (interests: number[]): Home[] =>
  interests.map((i, id) => ({ id, col: id, row: 0, interests: i, kind: 'neighbour' }));

describe('the graph', () => {
  it('links neighbours only when they share an interest', () => {
    const g = buildGraph(row([0b001, 0b011, 0b100]));
    expect(g.links[0]).toMatchObject([{ to: 1, why: 0, via: 'wall' }]);
    expect(g.links[1]!.map((l) => l.to)).toEqual([0]);
    expect(g.links[2]).toEqual([]);
  });
  it('lets a follow jump over people who do not care', () => {
    const g = buildGraph(row([0b1, 0b10, 0b1]), { reach: 2 });
    expect(g.links[0]).toMatchObject([{ to: 2, via: 'follow' }]);
  });
});

describe('the spread', () => {
  const g = buildGraph(row([1, 1, 1, 2, 1]));
  const steps = spread(g, [{ home: 0, at: 0 }]);
  it('reaches everyone it can and nobody else', () => {
    expect(steps.map((s) => s.home).sort()).toEqual([0, 1, 2]);
  });
  it('gives every light a reason', () => {
    for (const s of steps.slice(1)) {
      const link = g.links[s.from]!.find((l) => l.to === s.home);
      expect(link?.why).toBe(s.why);
      expect(steps.find((x) => x.home === s.from)!.at).toBeLessThan(s.at);
    }
  });
  it('can be replayed, held and reversed', () => {
    const at = (t: number) => { const out = new Float32Array(5); litAt(steps, t, out); return [...out]; };
    const end = lastStep(steps) + 1;
    const forwards = [0, 0.1, 0.2, end].map(at);
    const backwards = [end, 0.2, 0.1, 0].map(at).reverse();
    expect(backwards).toEqual(forwards);
    expect(at(end)).toEqual([1, 1, 1, 0, 0]);
    expect(at(0)).toEqual([0, 0, 0, 0, 0]);
  });
  it('can be fitted to a length of time', () => {
    expect(lastStep(fitTo(steps, 4))).toBeCloseTo(4);
  });
});

describe('the name', () => {
  for (const name of ['Alex Rowe', 'Priya', 'Maximiliana Venkataraghavan', 'Zoë D’Souza-Li', 'Wm. Q. Jinx']) {
    it(`spells ${name}, exactly, through shared interests`, () => {
      const grid = nameGrid(name);
      const homes = nameHomes(grid);
      const g = buildGraph(homes, { reach: 7, reachRows: 5 });
      const first = grid.mask.indexOf(true);
      const steps = spread(g, [{ home: first, at: 0 }]);
      const lit = new Set(steps.map((s) => s.home));
      expect(grid.mask.map((_, i) => lit.has(i))).toEqual(grid.mask);
    });
  }
});
