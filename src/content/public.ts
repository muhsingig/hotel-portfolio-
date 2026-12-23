/** Turns the content file into what may be shown. Confidential names and figures stop here. */
import type { Basis, Campaign, Creator, Result, Site } from './types.ts';

export interface ShownResult {
  label: string;
  figure: string;
  /** The sum in words, and the sum in numbers. */
  how?: string;
  working?: string;
  basis?: Basis;
  note?: string;
}

export type ShownCampaign = Omit<Campaign, 'brandWhenPrivate' | 'headline' | 'story'> & {
  headline: { figure: string; words: string };
  story: Omit<Campaign['story'], 'results'> & { results: ShownResult[] };
};

export type ShownSite = Omit<Site, 'campaigns' | 'testimonials'> & {
  campaigns: ShownCampaign[];
  testimonials: Site['testimonials'];
};

const grouped = new Intl.NumberFormat('en-GB');
export const number = (n: number): string => grouped.format(n);

/** 6200 becomes 6.2K, 540000 becomes 540K, 1900000 becomes 1.9M. */
export function short(n: number): string {
  if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${+(n / 1_000).toFixed(n < 10_000 ? 1 : 0)}K`;
  return String(n);
}

/** 1150000 becomes ₹11.5 lakh. */
export function rupees(n: number): string {
  if (n >= 10_000_000) return `₹${+(n / 10_000_000).toFixed(2)} crore`;
  return n >= 100_000 ? `₹${+(n / 100_000).toFixed(2)} lakh` : `₹${number(n)}`;
}

/** The smallest and largest campaign, for people who want to know the scale. */
export function budgets(campaigns: Pick<ShownCampaign, 'spend'>[]): string {
  const all = campaigns.flatMap((c) => (c.spend ? [c.spend.amount] : []));
  return all.length < 2 ? '' : `${rupees(Math.min(...all))} to ${rupees(Math.max(...all))} a campaign`;
}

export function rate(top: number, bottom: number, show: 'percent' | 'rupees' | 'number'): string {
  const value = top / bottom;
  if (show === 'percent') return `${+(value * 100).toFixed(1)}%`;
  if (show === 'number') return number(Math.round(value));
  return `₹${value < 10 ? value.toFixed(2) : number(Math.round(value))}`;
}

export function showResult(result: Result, confidential: boolean): ShownResult | null {
  const shared = { label: result.label, basis: result.basis };
  if (confidential) {
    if (!result.range) return null;
    return { ...shared, figure: result.range, how: result.kind === 'rate' ? result.how : undefined, note: result.note };
  }
  if (result.kind === 'rate') {
    return {
      ...shared,
      figure: rate(result.top, result.bottom, result.show),
      how: result.how,
      working: `${number(result.top)} ÷ ${number(result.bottom)}`,
      note: result.note,
    };
  }
  return { ...shared, figure: `${result.before ?? ''}${number(result.value)}${result.after ?? ''}`, note: result.note };
}

export function showCampaign(c: Campaign): ShownCampaign {
  const { brandWhenPrivate, headline, story, ...rest } = c;
  const results = story.results.map((r) => showResult(r, c.confidential)).filter((r) => r !== null);
  return {
    ...rest,
    spend: c.confidential ? undefined : c.spend,
    brand: c.confidential ? brandWhenPrivate : c.brand,
    headline: c.confidential
      ? { figure: headline.figureWhenPrivate ?? 'Private', words: headline.wordsWhenPrivate ?? 'results shared on a call' }
      : { figure: headline.figure, words: headline.words },
    weeks: c.confidential ? c.weeks.map((w) => ({ ...w, posts: [] })) : c.weeks,
    story: {
      ...story,
      results,
      // Public posts would name the client, so a private campaign shows no creators and no films.
      films: c.confidential ? [] : story.films,
      casting: {
        ...story.casting,
        chosen: c.confidential
          ? story.casting.chosen.map((x) => ({ who: x.who ?? 'A creator', why: x.why }))
          : story.casting.chosen,
      },
    },
  };
}

export function publicSite(site: Site): ShownSite {
  return {
    ...site,
    campaigns: site.campaigns.map(showCampaign),
    testimonials: site.testimonials.filter((t) => !t.sample),
  };
}

export function creatorsOf(site: Pick<Site, 'creators'>, campaign: Pick<ShownCampaign, 'story'>): Creator[] {
  return campaign.story.casting.chosen
    .map((c) => site.creators.find((x) => x.slug === c.creator))
    .filter((c) => c !== undefined);
}

export function campaignsOf<T extends Pick<ShownCampaign, 'story' | 'slug'>>(creator: Creator, campaigns: T[]): T[] {
  return campaigns.filter(
    (c) => creator.alsoWorkedOn?.includes(c.slug) || c.story.casting.chosen.some((x) => x.creator === creator.slug));
}

export type SizeBand = 'small' | 'medium' | 'large';
export const sizeBand = (followers: number): SizeBand =>
  followers < 50_000 ? 'small' : followers < 150_000 ? 'medium' : 'large';
export const SIZE_WORDS: Record<SizeBand, string> = {
  small: 'Under 50K', medium: '50K to 150K', large: 'Over 150K',
};
