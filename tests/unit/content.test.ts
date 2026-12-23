import { describe, expect, it } from 'vitest';
import { site } from '../../src/content/site.ts';
import { budgets, publicSite, rate, short, showResult } from '../../src/content/public.ts';

const shown = publicSite(site);
const slugs = new Set(site.campaigns.map((c) => c.slug));
const creators = new Set(site.creators.map((c) => c.slug));

describe('the content file', () => {
  it('only mentions campaigns and creators that exist', () => {
    for (const c of site.campaigns) {
      for (const f of c.story.films) expect(creators).toContain(f.creator);
      for (const w of c.weeks) for (const p of w.posts) expect(creators).toContain(p);
      for (const x of c.story.casting.chosen) if (x.creator) expect(creators).toContain(x.creator);
      expect(c.weeks.at(-1)?.lit).toBe(100);
    }
    for (const c of site.creators) for (const s of c.alsoWorkedOn ?? []) expect(slugs).toContain(s);
  });
  it('gives every creator at least one campaign', () => {
    for (const c of site.creators) {
      const worked = site.campaigns.filter((k) => c.alsoWorkedOn?.includes(k.slug) || k.story.casting.chosen.some((x) => x.creator === c.slug));
      expect(worked.length, c.name).toBeGreaterThan(0);
    }
  });
  it('covers six different fields', () => {
    expect(new Set(site.campaigns.map((c) => c.field)).size).toBe(6);
  });
  it('has complete casting calls: eight creators, three choices, one mistake', () => {
    expect(site.casting.briefs).toHaveLength(3);
    for (const b of site.casting.briefs) {
      const ids = b.creators.map((c) => c.id);
      expect(new Set(ids).size).toBe(8);
      expect(b.mine).toHaveLength(3);
      for (const m of [...b.mine, b.mistake]) expect(ids).toContain(m.id);
      expect(b.mine.map((m) => m.id)).not.toContain(b.mistake.id);
    }
  });
  it('explains every rate in words', () => {
    for (const c of site.campaigns) for (const r of c.story.results) if (r.kind === 'rate') expect(r.how.length).toBeGreaterThan(10);
  });
  it('matches each headline to a result on the results floor', () => {
    for (const c of shown.campaigns.filter((x) => !x.confidential)) {
      const figures = c.story.results.map((r) => r.figure).join(' ');
      for (const n of c.headline.figure.split(' to ')) expect(figures, c.name).toContain(n);
    }
  });
  it('uses the same spend at the front door as in every cost on the results floor', () => {
    for (const c of site.campaigns) {
      const costs = c.story.results.filter((r) => r.kind === 'rate' && r.show === 'rupees');
      for (const r of costs) expect(r.kind === 'rate' && r.top, c.name).toBe(c.spend?.amount);
    }
    expect(budgets(shown.campaigns)).toBe('₹1.6 lakh to ₹52 lakh a campaign');
  });
  it('keeps private details out of creator profiles', () => {
    expect(JSON.stringify(site.creators)).not.toMatch(/₹|\bfee\b|@|\+?\d{10}/i);
  });
  it('uses no em dashes and no emoji', () => {
    expect(JSON.stringify(site)).not.toMatch(/—|\p{Extended_Pictographic}/u);
  });
});

describe('confidential campaigns', () => {
  const secret = site.campaigns.filter((c) => c.confidential);
  it('exist, so that this is really tested', () => expect(secret.length).toBeGreaterThan(0));
  it('never let the client, creators, films or exact figures through', () => {
    for (const c of secret) {
      const out = shown.campaigns.find((x) => x.slug === c.slug)!;
      const text = JSON.stringify(out);
      expect(text).not.toContain(c.brand);
      expect(out.spend).toBeUndefined();
      expect(out.story.films).toEqual([]);
      expect(out.story.casting.chosen.every((x) => !('creator' in x))).toBe(true);
      for (const r of c.story.results) if (r.kind === 'count' && r.value > 1000) expect(text).not.toContain(String(r.value));
    }
  });
  it('drop a result that has no range', () => {
    expect(showResult({ kind: 'count', label: 'x', value: 5 }, true)).toBeNull();
  });
});

describe('figures', () => {
  it('are divided correctly', () => {
    expect(rate(1271, 4100, 'percent')).toBe('31%');
    expect(rate(160000, 612000, 'rupees')).toBe('₹0.26');
    expect(rate(424000, 30, 'number')).toBe('14,133');
  });
  it('are shortened as people say them', () => {
    expect([6200, 48000, 540000, 1900000].map(short)).toEqual(['6.2K', '48K', '540K', '1.9M']);
  });
});
