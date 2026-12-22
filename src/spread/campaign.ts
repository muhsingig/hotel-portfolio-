/**
 * How a campaign fills its building, week by week. A creator lights when they
 * post. After that, light reaches people only along links, in the order in
 * which it could truly have got there, and at the pace the campaign reported.
 */
import { spread, type Graph, type Source, type Step } from './graph.ts';

export interface CampaignWeek {
  /** Homes of the creators who post this week. */
  posts: readonly number[];
  /** Share of the building lit by the end of the week, 0 to 1. */
  lit: number;
}

/** Steps with `at` between 0 (before it began) and 1 (the last day). */
export function campaignSteps(graph: Graph, weeks: readonly CampaignWeek[], seed = 7): Step[] {
  const total = graph.homes.length, span = 1 / Math.max(1, weeks.length);
  const out: Step[] = [], known = new Map<number, Step>(), sources: Source[] = [];
  weeks.forEach((week, w) => {
    const start = w * span, posting = week.posts.filter((home) => !known.has(home));
    posting.forEach((home, i) => {
      const step: Step = { home, at: start + span * (0.04 + (0.3 * i) / posting.length), from: -1, why: -1 };
      known.set(home, step); out.push(step);
    });
    // Everyone lit so far can pass it on, but this week's voices are the loudest.
    for (const home of week.posts) sources.push({ home, at: w * 0.2 });
    const room = Math.max(0, Math.round(week.lit * total) - known.size);
    const queue = spread(graph, sources, { seed: seed + w }).filter((s) => !known.has(s.home));
    // A home may only follow someone who is already lit, so take them in the order the light travels.
    const next = queue.slice(0, room), first = Math.max(...posting.map((home) => known.get(home)!.at), start) + span * 0.06, last = start + span * 0.96;
    next.forEach((s, i) => {
      const step: Step = { ...s, at: first + ((last - first) * (i + 1)) / next.length };
      known.set(s.home, step); out.push(step);
    });
  });
  return out.sort((a, b) => a.at - b.at);
}

/** Which week a moment belongs to, or -1 before the first post. */
export const weekAt = (time: number, weeks: number): number => (time <= 0 ? -1 : Math.min(weeks - 1, Math.floor(time * weeks)));
