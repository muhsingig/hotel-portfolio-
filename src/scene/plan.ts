/** The plan of the street: what stands where. Positions are in metres or so; the hero building is at 0. */
import type { P3 } from './kit/builder.ts';
import type { Pane } from './kit/windows.ts';

/** Everything the camera has to know about a building before it exists. */
export interface PlotPlan {
  /** Half the width and the full height to show, sign included. */
  half: number; top: number;
  /** Size of the light map. Every pane with col >= 0 is a home at (col, row), row 0 on top. */
  cols: number; rows: number;
  /** Middle of the front door: x, height of its middle, and width. */
  door: readonly [number, number, number];
}

export const PLANS: Record<string, PlotPlan> = {
  'four-oclock-face': { half: 8.6, top: 22.2, cols: 9, rows: 6, door: [0, 1.5, 2.2] },
  'mess-food-rescue': { half: 8.4, top: 18, cols: 9, rows: 6, door: [0, 1.4, 2] },
  'one-shirt-five-tuesdays': { half: 8, top: 20, cols: 9, rows: 6, door: [0, 1.6, 2] },
  'where-it-went': { half: 8.4, top: 21, cols: 10, rows: 7, door: [0, 1.4, 2.4] },
  'come-when-its-raining': { half: 8.9, top: 19.6, cols: 9, rows: 5, door: [0, 1.5, 2] },
  'nine-doors': { half: 8.6, top: 21, cols: 10, rows: 7, door: [0, 1.5, 2.6] },
};
export const SPACING = 30;
export const FLAT: PlotPlan = { half: 6.3, top: 7.4, cols: 10, rows: 5, door: [0, 1, 1] };
/** Where the front door is hinged, on both sides of the middle. */
export const HINGE = { x: 1.05, y: 0.3, z: -0.14 } as const;
/** The hero building grows with the name. `crown` is where the roof begins. */
export function homePlan(cols: number, rows: number): PlotPlan & { crown: number } {
  const crown = 3.6 + rows * 1.14;
  return { half: cols / 2 + 0.36, crown, top: crown + 4.5, cols, rows, door: [0, 1.6, 2.2] };
}

export interface Spot { id: string; at: P3 }

/** What the workshop sends back for one plot. */
export interface Drawn {
  meshes: { name: string; geometry: Packed }[];
  panes: Pane[];
  lamp: P3;
  /** Things in the flat that can be tapped. */
  spots: Spot[];
}
export interface Packed { attributes: { name: string; array: Float32Array | Int8Array | Uint8Array; size: number; normalized: boolean }[]; index: Uint32Array; triangles: number }
export interface Order { id: number; plot: string; name: string }
