/** where-it-went: not drawn yet. */
import type { Builder } from '../kit/builder.ts';
import type { Built } from './index.ts';
import { saanjh } from './saanjh.ts';

export function covered(b: Builder): Built {
  return saanjh(b);
}
