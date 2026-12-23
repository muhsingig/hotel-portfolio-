/** What the page may ask of the 3D street. The page works without any of it. */
import type { Week } from '../content/types.ts';

export interface CampaignData {
  slug: string;
  confidential: boolean;
  weeks: Week[];
  creators: string[];
  total: number;
  films: { creator: string; video?: string; still?: string }[];
}
export interface StreetData { name: string; boards: Record<string, string>; campaigns: CampaignData[] }

/** A campaign spreading through its building. `time` runs from 0 to 1. */
export interface Showing {
  time: number;
  /** 1 forwards, -1 backwards, 0 held still. */
  direction: -1 | 0 | 1;
  onChange: (time: number, week: number, direction: -1 | 0 | 1) => void;
  close(): void;
}

export interface World {
  /** Starts the name. Safe to call more than once. */
  begin(): void;
  show(slug: string, onChange: Showing['onChange']): Showing | null;
  /** Someone rang a bell: a window answers. */
  ring(slug: string): void;
  look(object: string | null): void;
  knock(): void;
  /** Moves to the front door. Resolves when it is time to go in. */
  enter(slug: string): Promise<void>;
}

export interface WorldHooks {
  ready(): void;
  /** Where the first lit window is, in page pixels, or null once it is no longer needed. */
  firstWindow(point: { x: number; y: number } | null): void;
  /** Where the front door is on the screen, or null when it is out of sight or already open. */
  door(point: { x: number; y: number } | null): void;
  /** Where the things in the flat are, in viewport pixels. */
  objects(points: Record<string, { x: number; y: number; shown: boolean }>): void;
  /** How much of the neighbourhood is lit, 0 to 1. */
  lit(share: number): void;
  films(playing: number): void;
}
