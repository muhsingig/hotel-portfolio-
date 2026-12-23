/** Looks in /public for films, stills and the portrait, so that dropping a file in a folder is enough. */
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

export interface MediaSet { video?: string; still?: string; captions?: string }
export interface Media {
  campaigns: Record<string, Record<string, MediaSet>>;
  creators: Record<string, Record<string, MediaSet>>;
  portrait?: string;
  files: string[];
}

const KIND: Record<string, keyof MediaSet> = {
  mp4: 'video', webm: 'video', jpg: 'still', jpeg: 'still', png: 'still', webp: 'still', avif: 'still', vtt: 'captions',
};

function folders(root: string, name: string): Record<string, Record<string, MediaSet>> {
  const base = join(root, name);
  const out: Record<string, Record<string, MediaSet>> = {};
  if (!existsSync(base)) return out;
  for (const slug of readdirSync(base).sort()) {
    if (!statSync(join(base, slug)).isDirectory()) continue;
    const set: Record<string, MediaSet> = {};
    for (const file of readdirSync(join(base, slug)).sort()) {
      const dot = file.lastIndexOf('.');
      const kind = KIND[file.slice(dot + 1).toLowerCase()];
      if (kind) (set[file.slice(0, dot)] ??= {})[kind] = `/${name}/${slug}/${encodeURIComponent(file)}`;
    }
    out[slug] = set;
  }
  return out;
}

export function readMedia(root: string): Media {
  const files = ['stills', 'og', 'casting'].flatMap((d) =>
    existsSync(join(root, d)) ? readdirSync(join(root, d)).map((f) => `/${d}/${f}`) : []);
  const portrait = ['jpg', 'jpeg', 'png', 'webp'].map((x) => `portrait.${x}`).find((f) => existsSync(join(root, f)));
  return { campaigns: folders(root, 'campaigns'), creators: folders(root, 'creators'), portrait: portrait && `/${portrait}`, files };
}
