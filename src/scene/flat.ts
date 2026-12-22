/** The specialist's own flat, cut open like a doll's house. */
import type { Builder, P3 } from './kit/builder.ts';
import type { Pane } from './kit/windows.ts';
import type { Spot } from './plan.ts';
export function drawFlat(b: Builder, _rnd: () => number): { panes: Pane[]; lamp: P3; spots: Spot[] } {
  b.box(0, 0, -6, 12, 8, 0.2);
  return { panes: [], lamp: [0, 5, -1], spots: [] };
}
