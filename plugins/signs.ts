/** Turns each rooftop sign into outlines, once, so the site never loads the sign fonts. */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import opentype from 'opentype.js';
import type { Site } from '../src/content/types.ts';
import { SIGN_FONTS } from '../src/content/lettering.ts';

/** Letters as flat number lists: 0 x y = move, 1 x y = line, 2 cx cy x y = curve, 3 = close. Height is about 1. */
export interface SignShape { width: number; letters: number[][] }

const require = createRequire(import.meta.url);

export async function signShapes(root: string): Promise<Record<string, SignShape>> {
  const file = pathToFileURL(join(root, 'src/content/site.ts')).href;
  const { site } = (await import(`${file}?t=${Date.now()}`)) as { site: Site };
  const out: Record<string, SignShape> = {};
  site.campaigns.forEach((campaign, index) => {
    const font = SIGN_FONTS[index % SIGN_FONTS.length]!;
    const bytes = readFileSync(require.resolve(font.file));
    const face = opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
    const text = font.caps ? campaign.sign.toUpperCase() : campaign.sign;
    let x = 0;
    const letters: number[][] = [];
    const round = (n: number) => Math.round(n * 1000) / 1000;
    for (const glyph of face.stringToGlyphs(text)) {
      const path = glyph.getPath(x, 0, 1);
      const list: number[] = [];
      let px = 0; let py = 0;
      for (const c of path.commands) {
        if (c.type === 'M') list.push(0, round(c.x), round(-c.y));
        else if (c.type === 'L') list.push(1, round(c.x), round(-c.y));
        else if (c.type === 'Q') list.push(2, round(c.x1), round(-c.y1), round(c.x), round(-c.y));
        else if (c.type === 'C') {
          // Close enough at rooftop distance: one quadratic for one cubic.
          list.push(2, round((3 * (c.x1 + c.x2) - px - c.x) / 4), round(-(3 * (c.y1 + c.y2) - py - c.y) / 4), round(c.x), round(-c.y));
        } else list.push(3);
        if (c.type !== 'Z') { px = c.x; py = c.y; }
      }
      if (list.length) letters.push(list);
      x += (glyph.advanceWidth ?? 0) / face.unitsPerEm + font.spacing;
    }
    out[campaign.slug] = { width: round(x - font.spacing), letters };
  });
  return out;
}
