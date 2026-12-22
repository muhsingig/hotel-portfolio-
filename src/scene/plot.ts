/** One stretch of the street: its walls, its windows, its films and the light moving through them. */
import { BufferAttribute, BufferGeometry, Group, Mesh, type ShaderMaterial, type Texture, type WebGLRenderer, type Scene, type Object3D } from 'three';
import { campaignSteps } from '../spread/campaign.ts';
import { buildGraph, litAt, random, type Home, type Step } from '../spread/graph.ts';
import type { CampaignData } from './api.ts';
import { FilmWindow } from './films.ts';
import { Shade, type Area, type Light } from './kit/light.ts';
import { LitMap, solidMaterial } from './kit/solid.ts';
import { windowsMesh, type Pane } from './kit/windows.ts';
import type { Drawn, Packed, PlotPlan } from './plan.ts';

export function unpack(p: Packed): BufferGeometry {
  const g = new BufferGeometry();
  for (const a of p.attributes) g.setAttribute(a.name, new BufferAttribute(a.array, a.size, a.normalized));
  g.setIndex(new BufferAttribute(p.index, 1));
  return g;
}

/** `n` windows as far from each other as possible, always the same ones. */
function apart(panes: Pane[], n: number): Pane[] {
  const out = panes.slice(0, 1), away = (p: Pane): number => Math.min(...out.map((o) => Math.hypot(o.col - p.col, o.row - p.row)));
  while (out.length < Math.min(n, panes.length)) out.push(panes.reduce((best, p) => (away(p) > away(best) ? p : best)));
  return out;
}

export class Plot {
  readonly group = new Group();
  readonly levels: Float32Array;
  readonly parts: Record<string, Mesh> = {};
  readonly shade: Shade;
  readonly films: FilmWindow[] = [];
  readonly drawn: Drawn;
  readonly homes: number;
  readonly x: number;
  readonly triangles: number;
  steps: Step[] = [];
  private lit: LitMap;
  private wide: Pane[];
  private material: ShaderMaterial;
  private windows: Mesh<BufferGeometry, ShaderMaterial>;
  private area: { all: Area; facade: Area };
  private light: Light;

  constructor(plan: PlotPlan, x: number, drawn: Drawn, light: Light, signs: Texture, area: { all: Area; facade: Area }, shadowSize: number) {
    this.drawn = drawn; this.x = x; this.light = light; this.area = area;
    this.lit = new LitMap(plan.cols, plan.rows);
    this.wide = drawn.panes.filter((p) => p.also && p.col >= 0);
    this.levels = new Float32Array(plan.cols * plan.rows);
    this.homes = drawn.panes.filter((p) => p.col >= 0).length;
    this.shade = new Shade(light, shadowSize, [drawn.lamp[0] + x, drawn.lamp[1], drawn.lamp[2]], x);
    this.material = solidMaterial(this.shade, this.lit, signs);
    for (const m of drawn.meshes) { const mesh = new Mesh(unpack(m.geometry), this.material); mesh.frustumCulled = false; this.parts[m.name] = mesh; this.group.add(mesh); }
    this.triangles = drawn.meshes.reduce((n, m) => n + m.geometry.triangles, 0);
    this.windows = windowsMesh(drawn.panes, this.shade, this.lit);
    this.windows.frustumCulled = false;
    this.group.add(this.windows);
    this.group.position.x = x;
  }

  /** Give the building its people: creators in the large windows, their communities around them. */
  settle(campaign: CampaignData, cols: number): void {
    const { panes } = this.drawn, rnd = random(41);
    let big = panes.filter((p) => p.film !== undefined && p.col >= 0).sort((a, b) => a.film! - b.film!);
    // A private campaign shows no films. Somebody still spoke first, so a few well-spaced homes start the talk.
    if (big.length === 0) big = apart(panes.filter((p) => p.col >= 0), 7);
    const id = (p: { col: number; row: number }): number => p.row * cols + p.col;
    const ids = new Map<number, number>(), homes: Home[] = [];
    const voice = new Map(big.map((p, i) => [p, 1 << i]));
    for (const p of panes) {
      if (p.col < 0) continue;
      const near = [...big].sort((a, b) => Math.hypot(a.col - p.col, a.row - p.row) - Math.hypot(b.col - p.col, b.row - p.row));
      // Most people live near somebody they already listen to; a few follow someone from further away.
      const mine = voice.get(p) ?? (voice.get(near[0]!)! | (rnd() < 0.45 && near[1] ? voice.get(near[1])! : 0));
      ids.set(id(p), homes.length);
      homes.push({ id: homes.length, col: p.col, row: p.row, kind: voice.has(p) ? 'creator' : 'neighbour', interests: mine });
    }
    const graph = buildGraph(homes, { reach: 4 }), windowOf = [...ids.keys()];
    // Named creators take the first large windows; everyone else who posted shares the rest.
    const named = new Map(campaign.creators.slice(0, big.length).map((c, i) => [c, ids.get(id(big[i]!))!]));
    let spare = big.map((p) => ids.get(id(p))!).filter((h) => ![...named.values()].includes(h));
    const quiet = campaign.weeks.filter((w) => w.posts.length === 0).length;
    const weeks = campaign.weeks.map((w, i) => {
      let posts = w.posts.map((c) => named.get(c)).filter((h): h is number => h !== undefined);
      if (posts.length === 0 && spare.length) { const n = Math.max(1, Math.ceil(spare.length / Math.max(1, quiet))); posts = spare.slice(0, n); spare = spare.slice(n); }
      if (i === 0 && posts.length === 0) posts = [ids.get(id(big[0]!))!];
      return { posts, lit: w.lit / 100 };
    });
    this.steps = campaignSteps(graph, weeks).map((s) => ({ ...s, home: windowOf[s.home]!, from: s.from < 0 ? -1 : windowOf[s.from]! }));
    campaign.films.forEach((film, i) => {
      const home = named.get(film.creator), pane = big.find((p) => ids.get(id(p)) === home) ?? big[i];
      if (!pane || this.films.length >= 4 || (!film.still && !film.video)) return;
      const w = new FilmWindow(pane, film, this.shade.uniforms, this.lit);
      this.films.push(w); this.group.add(w.mesh);
    });
  }

  /** Light the building as it was at `time` (0 to 1). Returns the share that glows. */
  show(time: number): number {
    this.levels.fill(0);
    const on = litAt(this.steps, time, this.levels, 0.035);
    this.set(this.levels);
    return on / Math.max(1, this.homes);
  }
  set(levels: Float32Array): void {
    for (const p of this.wide) for (const [c, r] of p.also!) levels[r * this.lit.size.x + c] = levels[p.row * this.lit.size.x + p.col]!;
    this.lit.set(levels);
  }

  /** Draw the shadows again if the sun has changed sides. */
  settleShade(renderer: WebGLRenderer, scene: Scene, others: Object3D[]): void {
    if (this.shade.side === this.light.side) return;
    const shown = others.map((o) => o.visible);
    for (const o of others) o.visible = false;
    const was = this.group.visible; this.group.visible = true; this.windows.visible = false;
    for (const f of this.films) f.mesh.visible = false;
    this.shade.bake(renderer, scene, this.area.all, this.area.facade);
    this.windows.visible = true; for (const f of this.films) f.mesh.visible = true;
    this.group.visible = was;
    others.forEach((o, i) => { o.visible = shown[i]!; });
  }

  dispose(): void {
    for (const m of Object.values(this.parts)) m.geometry.dispose();
    for (const f of this.films) f.dispose();
    this.windows.geometry.dispose(); this.windows.material.dispose(); this.material.dispose();
    this.lit.texture.dispose(); this.shade.dispose(); this.group.removeFromParent();
  }
}
