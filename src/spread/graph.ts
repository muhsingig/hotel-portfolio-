/**
 * The spread of light.
 *
 * Every window is a home. Homes are linked only when two people share an
 * interest, either through the wall (they are neighbours) or because one
 * follows the other. Light travels along those links and nowhere else, so
 * every lit window can say who it heard from and why.
 *
 * Everything here is pure: `spread` turns a graph into a list of timed steps,
 * and `litAt` is a function of time. Playing backwards is just a smaller time.
 */

export interface Home {
  id: number;
  col: number;
  row: number;
  /** Bitmask: bit n is set when the person cares about interest n. */
  interests: number;
  kind: 'creator' | 'neighbour';
}

export interface Link {
  to: number;
  /** Index of the shared interest that carries the light. */
  why: number;
  via: 'wall' | 'follow';
  distance: number;
}

export interface Graph {
  homes: Home[];
  links: Link[][];
}

export interface Step {
  home: number;
  /** Seconds after the start at which this window begins to glow. */
  at: number;
  /** The home the light came from, or -1 when it started here. */
  from: number;
  /** The shared interest, or -1 when it started here. */
  why: number;
}

/** Small, fast, repeatable random numbers. */
export function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sharedInterest(a: Home, b: Home): number {
  const both = a.interests & b.interests;
  return both === 0 ? -1 : 31 - Math.clz32(both & -both);
}

export interface GraphOptions {
  /** How far, in windows, a follow can reach. 0 means neighbours only. */
  reach?: number;
  /** Longest gap a follow may jump between rows. Defaults to `reach`. */
  reachRows?: number;
}

export function buildGraph(homes: Home[], options: GraphOptions = {}): Graph {
  const reach = options.reach ?? 0;
  const reachRows = options.reachRows ?? reach;
  const links: Link[][] = homes.map(() => []);
  for (let i = 0; i < homes.length; i++) {
    for (let j = i + 1; j < homes.length; j++) {
      const a = homes[i]!;
      const b = homes[j]!;
      const dx = Math.abs(a.col - b.col);
      const dy = Math.abs(a.row - b.row);
      const wall = dx <= 1 && dy <= 1;
      if (!wall && (dx > reach || dy > reachRows)) continue;
      const why = sharedInterest(a, b);
      if (why < 0) continue;
      const via = wall ? 'wall' : 'follow';
      const distance = Math.hypot(dx, dy);
      links[i]!.push({ to: j, why, via, distance });
      links[j]!.push({ to: i, why, via, distance });
    }
  }
  return { homes, links };
}

export interface Source {
  home: number;
  at: number;
}

export interface SpreadOptions {
  /** Seconds for light to pass through one wall. */
  wall?: number;
  /** Seconds for a follow to notice, before distance is added. */
  follow?: number;
  /** Homes that must not light (for example, not yet part of the story). */
  only?: (home: Home) => boolean;
  seed?: number;
}

/** Shortest-time spread from the given sources. Unreachable homes stay dark. */
export function spread(graph: Graph, sources: Source[], options: SpreadOptions = {}): Step[] {
  const wall = options.wall ?? 0.09;
  const follow = options.follow ?? 0.3;
  const rnd = random(options.seed ?? 7);
  const slowness = graph.homes.map(() => 0.75 + rnd() * 0.6);
  const best = new Map<number, Step>();
  const done = new Set<number>();
  const queue: Step[] = sources.map((s) => ({ home: s.home, at: s.at, from: -1, why: -1 }));
  for (const s of queue) {
    const known = best.get(s.home);
    if (!known || s.at < known.at) best.set(s.home, s);
  }
  while (queue.length > 0) {
    let pick = 0;
    for (let i = 1; i < queue.length; i++) if (queue[i]!.at < queue[pick]!.at) pick = i;
    const step = queue.splice(pick, 1)[0]!;
    if (done.has(step.home)) continue;
    done.add(step.home);
    for (const link of graph.links[step.home]!) {
      const next = graph.homes[link.to]!;
      if (done.has(link.to) || (options.only && !options.only(next))) continue;
      const cost =
        (link.via === 'wall' ? wall * link.distance : follow + wall * link.distance) *
        slowness[link.to]!;
      const at = step.at + cost;
      const known = best.get(link.to);
      if (known && known.at <= at) continue;
      const candidate: Step = { home: link.to, at, from: step.home, why: link.why };
      best.set(link.to, candidate);
      queue.push(candidate);
    }
  }
  return [...best.values()].filter((s) => done.has(s.home)).sort((a, b) => a.at - b.at);
}

export function lastStep(steps: Step[]): number {
  return steps.reduce((max, s) => Math.max(max, s.at), 0);
}

/** Stretch or squeeze a spread so that it finishes exactly on time. */
export function fitTo(steps: Step[], seconds: number, start = 0): Step[] {
  const end = lastStep(steps) || 1;
  return steps.map((s) => ({ ...s, at: start + (s.at / end) * (seconds - start) }));
}

/**
 * Write how lit each home is (0 to 1) at time `t` into `out`.
 * A pure function of time, so it can be replayed, scrubbed and reversed.
 */
export function litAt(steps: Step[], t: number, out: Float32Array, fade = 0.45): number {
  let lit = 0;
  for (const s of steps) {
    const x = Math.min(1, Math.max(0, (t - s.at) / fade));
    const v = x * x * (3 - 2 * x);
    if (v > (out[s.home] ?? 0)) out[s.home] = v;
    if (v > 0.5) lit++;
  }
  return lit;
}
