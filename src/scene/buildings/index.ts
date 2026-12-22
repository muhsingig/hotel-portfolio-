/** Which file draws which campaign. */
import type { Builder, P3 } from '../kit/builder.ts';
import type { Pane } from '../kit/windows.ts';
import { barni } from './barni.ts';
import { covered } from './covered.ts';
import { itwaar } from './itwaar.ts';
import { lalmitti } from './lalmitti.ts';
import { matinee } from './matinee.ts';
import { saanjh } from './saanjh.ts';

export interface Built { panes: Pane[]; lamp: P3 }

const BUILDINGS: Record<string, (b: Builder) => Built> = {
  'four-oclock-face': saanjh,
  'mess-food-rescue': barni,
  'one-shirt-five-tuesdays': itwaar,
  'where-it-went': covered,
  'come-when-its-raining': lalmitti,
  'nine-doors': matinee,
};

export const drawBuilding = (slug: string, b: Builder): Built => (BUILDINGS[slug] ?? saanjh)(b);
