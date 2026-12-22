/** The workshop. Buildings are made here, off the main thread, so that scrolling never waits for a wall. */
import type { BufferAttribute } from 'three';
import { nameGrid } from '../spread/name.ts';
import { random } from '../spread/graph.ts';
import { drawBuilding } from './buildings/index.ts';
import { drawFlat } from './flat.ts';
import { buildDoors, buildHouse } from './house.ts';
import { Builder } from './kit/builder.ts';
import type { Drawn, Order, Packed } from './plan.ts';
import { buildBillboard, buildRoof } from './roof.ts';
import { buildNeighbours, buildStreet } from './street.ts';

function pack(b: Builder): Packed {
  const g = b.build();
  return {
    attributes: Object.entries(g.attributes).map(([name, a]) => ({ name, array: (a as BufferAttribute).array as Float32Array, size: a.itemSize, normalized: a.normalized })),
    index: Uint32Array.from(g.getIndex()!.array), triangles: b.triangles,
  };
}

function draw({ plot, name }: Order): Drawn {
  const b = new Builder();
  if (plot === 'home') {
    const house = buildHouse(b, nameGrid(name));
    buildRoof(b, house);
    const lamp = buildStreet(b, house.half);
    const around = new Builder(); buildNeighbours(around, house);
    const board = new Builder(); buildBillboard(board);
    const [left, right] = [-1, 1].map((s) => { const d = new Builder(); buildDoors(d, s as -1 | 1); return d; }) as [Builder, Builder];
    return { meshes: [{ name: 'street', geometry: pack(b) }, { name: 'around', geometry: pack(around) }, { name: 'billboard', geometry: pack(board) }, { name: 'left', geometry: pack(left) }, { name: 'right', geometry: pack(right) }], panes: house.panes, lamp, spots: [] };
  }
  if (plot === 'flat') {
    const { panes, lamp, spots } = drawFlat(b, random(91));
    return { meshes: [{ name: 'street', geometry: pack(b) }], panes, lamp, spots };
  }
  const { panes, lamp } = drawBuilding(plot, b);
  return { meshes: [{ name: 'street', geometry: pack(b) }], panes, lamp, spots: [] };
}

addEventListener('message', (e: MessageEvent<Order>) => {
  const drawn = draw(e.data), move: Transferable[] = [];
  for (const m of drawn.meshes) { move.push(m.geometry.index.buffer); for (const a of m.geometry.attributes) move.push(a.array.buffer); }
  (self as unknown as { postMessage(m: unknown, t: Transferable[]): void }).postMessage({ id: e.data.id, drawn }, move);
});
