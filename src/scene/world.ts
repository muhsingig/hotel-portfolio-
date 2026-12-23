/**
 * The whole street. It follows the page: every `[data-station]` element is a
 * place to look, and scrolling moves the camera from one to the next while the
 * evening goes by. Buildings are made just before they are needed.
 */
import gsap from 'gsap';
import { AdditiveBlending, GLSL3, Group, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Vector4, WebGLRenderer, type Object3D } from 'three';
import { weekAt } from '../spread/campaign.ts';
import { buildGraph, fitTo, litAt, spread } from '../spread/graph.ts';
import { nameGrid, nameHomes } from '../spread/name.ts';
import { filmLimit, reducedMotion } from '../ui/films.ts';
import type { Showing, StreetData, World, WorldHooks } from './api.ts';
import { aim, between, ease, fit, project, type Box, type Free, type Shot } from './camera.ts';
import { Light, type Area } from './kit/light.ts';
import { Lens } from './kit/post.ts';
import { signSheet } from './kit/signs.ts';
import { Sky } from './kit/sky.ts';
import { Leaves } from './leaves.ts';
import { FLAT, HINGE, homePlan, PLANS, SPACING, type Drawn, type Order, type PlotPlan } from './plan.ts';
import { Plot } from './plot.ts';

/** The hour of the evening at each stop: 0 is golden hour, 0.45 deep night, 1 first light. */
const HOURS: Record<string, number> = { street: 0, billboard: 0.09, lane: 0.16, flat: 0.6, door: 0.78 };
const PLAY_SECONDS = 15;
/** How many device pixels we draw per CSS pixel, best first. */
const SCALES = [1.75, 1.5, 1.25, 1, 0.85, 0.7];

interface Station { id: string; el: HTMLElement; top: number; height: number; card: HTMLElement | null }

export async function createWorld(stage: HTMLElement, data: StreetData, context: WebGL2RenderingContext, hooks: WorldHooks): Promise<World> {
  const query = new URLSearchParams(location.search), still = query.get('still'), calm = reducedMotion() || still !== null;
  const posing = still && !['street', 'billboard', 'dawn'].includes(still) ? still : 'home';
  if (still) document.documentElement.classList.add('still');
  const canvas = context.canvas as HTMLCanvasElement;
  stage.append(canvas);
  const renderer = new WebGLRenderer({ canvas, context });
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  const scene = new Scene(), camera = new PerspectiveCamera(), light = new Light(), sky = new Sky(light), leaves = new Leaves(light), lens = new Lens(Number(query.get('aa') ?? 2));
  scene.add(sky.mesh);
  lens.overlay = leaves.mesh;
  const signs = await signSheet(data.boards);

  /* ---- The plan ---- */
  const grid = nameGrid(data.name), home = homePlan(grid.cols, grid.rows), slugs = data.campaigns.map((c) => c.slug);
  const planOf = (id: string): PlotPlan => (id === 'home' ? home : id === 'flat' ? FLAT : (PLANS[id] ?? PLANS['four-oclock-face']!));
  const at = (id: string): number => (id === 'home' ? 0 : id === 'flat' ? home.half + 40 + slugs.length * SPACING + 60 : home.half + 34.6 + slugs.indexOf(id) * SPACING);
  slugs.forEach((slug, i) => { HOURS[slug] = 0.21 + (0.36 * i) / Math.max(1, slugs.length - 1); });

  /* ---- The workshop ---- */
  const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
  const waiting = new Map<number, (d: Drawn) => void>(), plots = new Map<string, Plot>(), asked = new Set<string>();
  let orders = 0, broken: ((e: Error) => void) | undefined;
  worker.addEventListener('message', (e: MessageEvent<{ id: number; drawn: Drawn }>) => { waiting.get(e.data.id)?.(e.data.drawn); waiting.delete(e.data.id); });
  worker.addEventListener('error', (e) => broken?.(new Error(e.message || 'The workshop could not start.')));
  const order = (plot: string): Promise<Drawn> => new Promise((done, fail) => {
    broken = fail; const id = ++orders; waiting.set(id, done);
    worker.postMessage({ id, plot, name: data.name } satisfies Order);
  });
  const fresh: Plot[] = [];
  async function want(id: string): Promise<void> {
    if (asked.has(id)) return;
    asked.add(id);
    const drawn = await order(id), plan = planOf(id), x = at(id);
    if (!asked.has(id)) return;
    const wide = id === 'home' ? 46 : 15.5, right = id === 'home' ? 24 : 15.5;
    const all: Area = { x0: x - wide, x1: x + right, y0: 0, y1: plan.top + 4, z0: id === 'flat' ? -9 : -8, z1: 12 };
    const facade: Area = { x0: x - plan.half - 1.6, x1: x + plan.half + 1.6, y0: -1, y1: plan.top + 2, z0: id === 'flat' ? -7 : -4, z1: 3 };
    const p = new Plot(plan, x, drawn, light, signs, { all, facade }, id === 'home' && !small() ? 4096 : 2048);
    const campaign = data.campaigns.find((c) => c.slug === id);
    if (campaign) p.settle(campaign, plan.cols);
    if (id === 'home') furnish(p);
    if (id === 'come-when-its-raining') p.group.add(rain());
    if (id === 'flat') p.shade.uniforms.uRoom!.value = 1.15;
    // The graphics driver prepares the materials in the background, so that nobody's scrolling waits for them.
    await Promise.all([lens.prepare(renderer, p.group, camera, scene), p.shade.prepare(renderer, Object.values(p.parts)[0]!.geometry)]);
    if (!asked.has(id)) { p.dispose(); return; }
    p.group.visible = false;
    scene.add(p.group); plots.set(id, p); fresh.push(p);
    dirty = 3;
  }
  function forget(id: string): void {
    const p = plots.get(id);
    if (p) { p.dispose(); plots.delete(id); }
    asked.delete(id);
  }

  /* ---- The hero: neighbours who spell a name ---- */
  const homes = nameHomes(grid), graph = buildGraph(homes, { reach: 6, reachRows: 3 });
  const middle = (h: (typeof homes)[number]): number => Math.hypot(h.col - grid.cols / 2, h.row - grid.rows * 0.62);
  const first = homes.filter((h) => grid.mask[h.id]).reduce((a, h) => (middle(h) < middle(a) ? h : a));
  const steps = fitTo(spread(graph, [{ home: first.id, at: 0 }]), 4.2);
  /** `?still=street&dark` is the first picture people see: one window lit, and nobody has said anything yet. */
  const settled = calm && !query.has('dark');
  let nameTime = settled ? 99 : 0, begun = settled, nameShare = 0;
  const visitors = new Set<number>();
  /** Everyone else in the building lights when the front door opens, nearest the door first. */
  const fromDoor = homes.map((h) => Math.hypot(h.col - (grid.cols - 1) / 2, h.row - grid.rows) / Math.hypot(grid.cols / 2, grid.rows));

  const billboard = new Group();
  let pour: Mesh<PlaneGeometry, ShaderMaterial> | undefined, halo: Mesh<PlaneGeometry, ShaderMaterial> | undefined;
  function furnish(p: Plot): void {
    p.shade.uniforms.uLane!.value = 1;
    const { left, right, billboard: board } = p.parts;
    if (left && right) for (const [leaf, s] of [[left, -1], [right, 1]] as const) leaf.position.set(s * HINGE.x, HINGE.y, HINGE.z);
    if (board) { billboard.add(board); p.group.add(billboard); }
    const glow = (w: number, h: number, shape: string): Mesh<PlaneGeometry, ShaderMaterial> => {
      const m = new Mesh(new PlaneGeometry(w, h), new ShaderMaterial({
        glslVersion: GLSL3, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uOn: { value: 0 } },
        vertexShader: 'out vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `precision highp float; in vec2 vUv; out vec4 color; uniform float uOn; void main(){ vec2 p = vUv; float a = ${shape}; color = vec4(vec3(1., .66, .3) * a * uOn, 1.); }`,
      }));
      m.renderOrder = 6; m.visible = false; p.group.add(m);
      return m;
    };
    pour = glow(9, 8.5, 'smoothstep(.5, .0, abs(p.x - .5) / (.24 + .76 * (1. - p.y))) * smoothstep(0., .55, p.y) * .85');
    pour.rotation.x = -Math.PI / 2; pour.position.set(0, 0.34, 4.6);
    halo = glow(11, 11, 'pow(max(0., 1. - length(p - .5) * 2.), 2.2) * .55');
    halo.position.set(0, 1.9, 1.6);
  }

  /** It is the rainy season outside one of the buildings. Two sheets of thin, slanting, steady rain. */
  function rain(): Mesh<PlaneGeometry, ShaderMaterial> {
    const m = new Mesh(new PlaneGeometry(30, 34), new ShaderMaterial({
      glslVersion: GLSL3, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uTime: light.uniforms.uTime!, uAmbient: light.uniforms.uAmbient! },
      vertexShader: 'out vec2 vP; out vec2 vUv; void main(){ vUv = uv; vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `precision highp float; in vec2 vP, vUv; out vec4 color; uniform float uTime; uniform vec3 uAmbient;
        float sheet(vec2 p, float w, float speed, float seed) {
          p.x += p.y * .09; float c = floor(p.x / w), r = fract(sin(c * 127.1 + seed) * 4375.5), y = p.y * .11 + uTime * speed * (.8 + r * .4) + r * 7., k = fract(sin(floor(y) * 31.7 + c * 11.3) * 917.3);
          float line = 1. - smoothstep(.0, .5, abs(fract(p.x / w) - .5) * w / .022); return line * smoothstep(.62, .7, fract(y)) * smoothstep(1., .9, fract(y)) * step(.45, k); }
        void main(){ float a = sheet(vP, .34, 2.1, 1.) * .55 + sheet(vP + 3., .21, 1.6, 5.) * .3; a *= smoothstep(0., .1, vUv.x) * smoothstep(1., .9, vUv.x) * smoothstep(1., .8, vUv.y);
          color = vec4((uAmbient * 1.4 + vec3(.1, .13, .14)) * a, 1.); }`,
    }));
    m.position.set(0, 15.5, 6.5); m.renderOrder = 7;
    return m;
  }

  /* ---- Campaigns: scrolling tells the story once, "Play" tells it again ---- */
  const told = new Map(slugs.map((s) => [s, calm ? 1 : 0]));
  let playing: { slug: string; at: { time: number }; run: gsap.core.Tween; said: string; tell: Showing['onChange'] } | null = null;
  const heading = (run: gsap.core.Tween): -1 | 0 | 1 => (!run.isActive() ? 0 : run.reversed() ? -1 : 1);

  /* ---- Layout ---- */
  let W = 1, H = 1, view = 1, stations: Station[] = [], dirty = 3;
  const small = (): boolean => W / H < 0.9;
  function measure(): void {
    W = stage.clientWidth || innerWidth; H = stage.clientHeight || innerHeight; view = innerHeight;
    stations = [...document.querySelectorAll<HTMLElement>('[data-station]')]
      .filter((el) => !['bells', 'casting', 'lobby'].includes(el.dataset['station']!))
      .map((el) => { const r = el.getBoundingClientRect(); return { id: el.dataset['station']!, el, top: r.top + scrollY, height: r.height, card: el.querySelector<HTMLElement>('.card') }; });
    const e = home.half - 11.36;
    if (small()) { billboard.position.set(-8.15 - e, home.crown + 3.4, -9); billboard.scale.setScalar(0.82); }
    else { billboard.position.set(-17.6 - e, 14.1, -7); billboard.scale.setScalar(1.12); }
    leaves.setSize(W / H);
    const home_ = plots.get('home'); if (home_) home_.shade.side = -1;
    dirty = 3;
  }
  let scale = 1;
  function resize(): void {
    const w = Math.max(2, Math.round(W * scale)), h = Math.max(2, Math.round(H * scale));
    if (canvas.width !== w || canvas.height !== h) { renderer.setSize(w, h, false); lens.setSize(w, h); }
    dirty = 3;
  }

  /* ---- Shots ---- */
  const plotBox = (id: string): Box => { const p = planOf(id), x = at(id); return { x0: x - p.half - 0.35, x1: x + p.half + 0.35, y0: -0.7, y1: p.top }; };
  const across = (a: number, b: number, c: number, d: number): Free => ({ left: a * W, right: b * W, top: c, bottom: d });
  const rect = (selector: string): DOMRect | undefined => document.querySelector(selector)?.getBoundingClientRect();
  let words = 0, links = 0;
  function hero(): Shot {
    const box: Box = { x0: -home.half - 0.55, x1: home.half + 0.55, y0: -1.1, y1: home.top };
    if (!small()) return fit({ ...box, y0: -2.2, y1: home.top + 0.4 }, across(0.49, 0.985, 6, view - 4), W, H);
    const top = scrollY;
    words = (rect('.street-words')?.bottom ?? 170) + top; links = (rect('.street-links')?.top ?? view - 70) + top;
    return fit(box, across(0, 1, words + 4, links - 6), W, H);
  }
  function shotOf(s: Station, p: number): Shot {
    if (s.id === 'street') return hero();
    if (s.id === 'billboard') {
      const k = billboard.scale.x, { x, y } = billboard.position, m = 4.6 * k;
      const board = fit({ x0: x - m, x1: x + m, y0: y - 1.2 * k, y1: y + 3.6 * k }, small() ? across(0.03, 0.97, 90, view * 0.52) : across(0.47, 0.9, 110, view * 0.72), W, H, 110, 0.5);
      const pane = plots.get('home')?.drawn.panes.filter((q) => q.col >= 0 && q.figure >= 0 && q.figure !== 5 && q.curtain !== 1 && grid.mask[q.row * grid.cols + q.col]).sort((a, b) => Math.hypot(a.col - first.col, a.row - first.row) - Math.hypot(b.col - first.col, b.row - first.row))[0];
      const wx = pane?.x ?? 0, wy = pane?.y ?? 12, r = small() ? 1.75 : 1.9;
      const window_ = fit({ x0: wx - r, x1: wx + r, y0: wy - r * 0.8, y1: wy + r * 0.8 }, small() ? across(0, 1, 70, view * 0.62) : across(0.12, 0.62, 80, view * 0.92), W, H, 60, 0.5);
      return between(board, window_, ease((p - 0.44) / 0.4));
    }
    if (s.id === 'lane') {
      const x = at(slugs[0] ?? 'home'), high = small() ? 30 : 23, half = small() ? 11 : 18;
      const a = fit({ x0: home.half - 4, x1: home.half - 4 + half * 2, y0: -2, y1: high }, across(0, 1, 60, view), W, H);
      const b = fit({ x0: x - half, x1: x + half, y0: -2, y1: high }, across(0, 1, 60, view), W, H);
      return between(a, b, ease(p));
    }
    if (s.id === 'flat') {
      const story = s.el.querySelector<HTMLElement>('.story')?.offsetHeight ?? 90;
      if (small()) { // A phone stands closer and strolls from the sofa to the kitchen.
        const wide = 6.9, x = at('flat') - FLAT.half + 0.1 + (FLAT.half * 2 - 0.2 - wide) * ease((p - 0.12) / 0.76);
        return fit({ x0: x, x1: x + wide, y0: -0.25, y1: FLAT.top }, across(0, 1, 60, view - story - 30), W, H, 26, 0.5);
      }
      return fit({ x0: at('flat') - FLAT.half, x1: at('flat') + FLAT.half, y0: -0.25, y1: FLAT.top }, across(0.03, 0.97, 64, view - story * 0.5 - 26), W, H, 26, 0.5);
    }
    if (s.id === 'door') {
      const near = fit({ x0: -2.6, x1: 2.6, y0: -0.6, y1: 4.7 }, small() ? across(0, 1, 60, view * 0.93) : across(0.25, 0.75, 60, view * 0.96), W, H, 60, 0.35);
      const step = s.el.querySelector<HTMLElement>('.doorstep')?.getBoundingClientRect(), cover = step ? Math.min(view, Math.max(view * 0.44, step.top)) : view;
      const far = small() ? fit({ x0: -home.half - 0.6, x1: home.half + 0.6, y0: -1.2, y1: home.top }, across(0, 1, 64, cover), W, H)
        : fit({ x0: -home.half - 0.6, x1: home.half + 0.6, y0: -2.2, y1: home.top + 0.4 }, across(0.49, 0.985, 60, view - 4), W, H);
      return between(near, far, ease((dawn - 1.05) / 3.6));
    }
    // A campaign building. The card covers the bottom of a phone and one side of a larger screen.
    const card = s.card, cw = card?.offsetWidth ?? 0, ch = card?.offsetHeight ?? 0;
    let free: Free;
    if (small()) free = across(0, 1, 66, Math.max(view * 0.4, view - ch - 16));
    else if (s.el.classList.contains('right')) free = { left: W * 0.015, right: W - cw - W * 0.045, top: 74, bottom: view * 0.955 };
    else free = { left: cw + W * 0.045, right: W * 0.985, top: 74, bottom: view * 0.955 };
    const shot = fit(plotBox(s.id), free, W, H);
    // A slow step closer while you read.
    const k = 1 - 0.035 * ease(p), cx = at(s.id), cy = planOf(s.id).top * 0.42;
    return { ...shot, w: shot.w * k, h: shot.h * k, x: cx - (cx - shot.x) * k, y: cy - (cy - shot.y) * k };
  }

  /* ---- Following the page ---- */
  /** Scripted moments run on GSAP: seconds since the knock, and how far through a front door we are. */
  const door = { time: still === 'dawn' ? 9 : 0 };
  /** `opened` is seconds since the knock. `dawn` runs along with it, or with the scroll of people who walk past the door: for them the lights still come on, but the door stays shut. */
  let opened = door.time, dawn = 0, wet = 0, pinned = false, knocked = false, entering: { slug: string; from: Shot; near: number } | null = null;
  let shot: Shot | null = null, hour = 0, current = '', covered = false, shaken = [0, 0], pointer = [0, 0], shownStation = '';
  let objectsShown = false;

  function follow(y: number): { target: Shot; hour: number; near: string[]; open: boolean } {
    const open = stations.some((s) => s.top < y + view && s.top + s.height > y);
    let i = 0;
    while (i + 1 < stations.length && stations[i + 1]!.top - y < view) i++;
    // `i` is the last station that has entered the screen from below.
    const s = stations[i]!, prev = stations[i - 1];
    const enter = (y + view - s.top) / view, hold = Math.max(1, s.height - view), p = Math.min(1, Math.max(0, (y - s.top) / hold));
    current = s.id;
    const near = [prev?.id, s.id, stations[i + 1]?.id].filter((x): x is string => !!x);
    const mine = HOURS[s.id] ?? 0.3, joined = prev && Math.abs(prev.top + prev.height - s.top) < view;
    if (!prev || enter >= 1 || !joined) return { target: shotOf(s, p), hour: mine, near, open };
    const t = calm ? (enter > 0.5 ? 1 : 0) : ease(enter);
    if (t < 0.5) current = prev.id;
    return { target: between(shotOf(prev, 1), shotOf(s, 0), t), hour: (HOURS[prev.id] ?? 0.3) + (mine - (HOURS[prev.id] ?? 0.3)) * t, near, open };
  }
  function tell(y: number): void {
    for (const s of stations) if (told.has(s.id)) {
      const t = calm ? 1 : Math.min(1, Math.max(0, (y + view * 0.45 - s.top) / Math.max(1, s.height - view * 0.75)));
      told.set(s.id, t);
    }
  }

  /* ---- Drawing ---- */
  const levels = new Float32Array(homes.length), frame = new Vector4();
  let time = calm ? 7 : 0, last = 0, share = -1, films = -1, readied = false, lastDraw = 0, slow = 0, lastScroll = scrollY;

  function light_(): void {
    const homePlot = plots.get('home');
    levels.fill(0);
    const on = litAt(steps, nameTime, levels); levels[first.id] = 1; nameShare = Math.max(1, on) / steps.length;
    for (const v of visitors) levels[v] = Math.max(levels[v]!, 1);
    if (dawn > 0.8) for (let i = 0; i < levels.length; i++) levels[i] = Math.max(levels[i]!, ease((dawn - 0.8 - fromDoor[i]! * 0.7) / 0.4));
    let lit = 0; for (const l of levels) lit += l > 0.5 ? 1 : 0;
    let total = homes.length;
    homePlot?.set(levels);
    if (homePlot) { homePlot.shade.uniforms.uShops!.value = ease((dawn - 0.8) / 0.5); homePlot.shade.uniforms.uSignOn!.value = 1; }
    for (const slug of slugs) {
      const p = plots.get(slug), n = p?.homes ?? 44, t = still && query.has('share') ? Number(query.get('share')) : dawn > 0.8 ? 1 : playing?.slug === slug ? playing.at.time : told.get(slug)!;
      const part = p ? p.show(t) : t;
      if (p) { const news = ease(t * 6); p.shade.uniforms.uSignOn!.value = 0.3 + 0.7 * news; p.shade.uniforms.uShops!.value = 0.35 + 0.65 * news; }
      lit += (dawn > 1.6 ? 1 : part) * n; total += n;
    }
    const flat = plots.get('flat');
    if (flat) { flat.levels.fill(0); for (const p of flat.drawn.panes) if (p.col >= 0) flat.levels[p.row * FLAT.cols + p.col] = 1; for (let c = 3; c < 7; c++) flat.levels[2 * FLAT.cols + c] = 0.8; flat.set(flat.levels); }
    const now = dawn > 2 ? 1 : Math.min(1, lit / total);
    if (Math.abs(now - share) > 0.002 || (now === 1 && share !== 1)) { share = now; stage.dataset['lit'] = now.toFixed(3); hooks.lit(now); }
  }
  function screen(): void {
    const limit = calm ? 0 : filmLimit(); let n = 0;
    for (const [id, p] of plots) for (const f of p.films) {
      if (!covered && id === current && n < limit && f.canPlay && told.get(id)! > 0.1) { f.play(); n++; } else f.pause();
    }
    if (n !== films) { films = n; stage.dataset['films'] = String(n); hooks.films(n); }
  }
  function draw(s: Shot): void {
    const [ex, ey] = calm ? [0, 0] : [(Math.sin(time * 0.13) * 0.016 + shaken[0]! * 0.05) * s.far, (Math.sin(time * 0.09 + 1) * 0.008 + shaken[1]! * 0.028) * s.far];
    aim(camera, s, ex, ey);
    for (const p of plots.values()) p.group.visible = p.x + 48 > s.x && p.x - 26 < s.x + s.w && (p.x > 0 ? p.x - 16 < s.x + s.w && p.x + 16 > s.x : p.x + 25 > s.x);
    const around = plots.get('home')?.parts['around']; if (around) around.visible = s.x < -home.half - 1.2 || s.x + s.w > home.half + 1.2;
    // The sky is far away: it hardly moves when we do, and it does not grow when we step closer.
    const sh = 26 + s.h * 0.34, sw = (sh * W) / H, ground = -s.y / s.h;
    frame.set(s.x * 0.1 - 20, -ground * sh, sw, sh); sky.update(frame, ex + s.x * 0.12);
    // No stars above the building where it rains.
    wet += (Number((still ? posing : current) === 'come-when-its-raining') - wet) * (calm || still ? 1 : 0.06); sky.mesh.material.uniforms.uStars!.value *= 1 - wet;
    const u = light.uniforms;
    u.uTime!.value = time;
    // The sun goes down as the name goes up: the shadow of the street climbs while the windows fill.
    u.uShadeLine!.value = light.mood.shadeLine + Math.min(1, nameShare) * 11 * (1 - ease(hour / 0.2));
    for (const p of plots.values()) p.shade.update();
    const beside = current === 'street' ? 1 - ease(scrollY / (view * 0.6)) : current === 'door' ? ease((dawn - 2.5) / 2) : 0;
    leaves.update(-shaken[0]! * 0.05 - (ex / s.w) * 0.8, -shaken[1]! * 0.05, still ? Number(still === 'street' || still === 'dawn') : beside);
    lens.warmth = (1 - ease(hour / 0.34)) * 0.9 + ease((hour - 0.8) / 0.2) * 0.45;
    lens.focus.set(small() ? 0.08 : 0.1, 0.97, 0.16, 0.8);
    lens.render(renderer, scene, camera, light.mood.exposure, time);
  }

  /** Buildings we need now, or will in a moment. A phone keeps fewer. */
  function keep(stops: readonly string[]): string[] {
    if (still) return [posing];
    const out = new Set<string>();
    for (const id of stops) {
      if (id === 'lane') { out.add('home'); if (slugs[0]) out.add(slugs[0]); }
      else out.add(id === 'door' || id === 'street' || id === 'billboard' ? 'home' : id);
    }
    const i = slugs.indexOf(current);
    if (i >= 0 && !small()) for (const n of [i + 1, i - 1]) if (slugs[n]) out.add(slugs[n]);
    if (current === 'lane' && !small() && slugs[1]) out.add(slugs[1]);
    return [...out];
  }
  /** Close enough not to throw away: one more stop than we would make, so nothing is made twice. */
  function near(slug: string, stops: readonly string[]): boolean {
    const i = slugs.indexOf(slug), here = slugs.indexOf(current);
    return keep(stops).includes(slug) || (here >= 0 && Math.abs(i - here) <= 2) || (here < 0 && current !== 'flat' && current !== 'door' && i <= 1);
  }

  function tick(now: number): void {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000), gap = now - last; last = now;
    if (document.hidden) return;
    if (!calm) time += dt;
    if (begun && nameTime < 99) nameTime += dt;
    opened = door.time;
    const y = scrollY, end = stations.at(-1)!, past = end.id === 'door' ? Math.min(1, Math.max(0, (y - end.top - view * 0.14) / Math.max(1, end.height - view * 1.3))) : 0;
    dawn = Math.max(opened, calm ? Math.round(past) * 9 : past * 4.8);
    const moved = Math.abs(y - lastScroll) > 0.4; lastScroll = y;
    const f = follow(y);
    covered = !f.open;
    tell(y);
    if (playing) {
      const s = playing, week = weekAt(s.at.time, data.campaigns.find((c) => c.slug === s.slug)!.weeks.length), going = heading(s.run), key = `${s.at.time.toFixed(4)} ${going}`;
      if (key !== s.said) { s.said = key; s.tell(s.at.time, week, going); }
    }
    // Make what is near, forget what is far.
    for (const id of keep(f.near)) void want(id);
    if (!still) for (const slug of slugs) if (asked.has(slug) && !near(slug, f.near)) forget(slug);
    screen();
    if (covered && readied) { if (pinned) { pinned = false; hooks.door(null); } return; }

    // Where we are looking.
    let target = f.target, goal = f.hour;
    if (current === 'door') goal += (1 - goal) * ease(dawn / 3.6);
    if (entering) {
      const p = planOf(entering.slug), [dx, dy, dw] = p.door, x = at(entering.slug) + dx;
      target = between(entering.from, fit({ x0: x - dw * 0.55, x1: x + dw * 0.55, y0: dy - 1.3, y1: dy + 1.3 }, across(0, 1, 0, view), W, H, 60, 0.5), entering.near);
    }
    if (calm && shownStation !== current && readied && !still) {
      // Reduced motion: no travelling. The picture changes with a soft crossfade.
      shownStation = current; canvas.style.transition = 'none'; canvas.style.opacity = '0';
      requestAnimationFrame(() => { canvas.style.transition = 'opacity .5s'; canvas.style.opacity = ''; });
      dirty = 3;
    }
    if (still) [target, goal] = posed(still);
    const far = shot && Math.abs(shot.x + shot.w / 2 - target.x - target.w / 2) > 60;
    if (!shot || calm || far || entering) { shot = target; hour = goal; }
    else { const k = 1 - Math.exp(-dt * 8); shot = between(shot, target, k); hour += (goal - hour) * k; }
    shaken = [shaken[0]! + (pointer[0]! - shaken[0]!) * 0.05, shaken[1]! + (pointer[1]! - shaken[1]!) * 0.05];
    light.setHour(hour);
    light_();

    const home_ = plots.get('home');
    if (home_) {
      const swing = ease((opened - 0.3) / 1.3), { left, right } = home_.parts;
      if (left) left.rotation.y = swing * 1.75; if (right) right.rotation.y = -swing * 1.75;
      home_.shade.uniforms.uDoor!.value = swing;
      for (const m of [pour, halo]) if (m) { m.visible = swing > 0; m.material.uniforms.uOn!.value = swing * (1 - 0.35 * ease((opened - 1.5) / 3)); }
    }
    for (const p of plots.values()) if (p.shade.side !== light.side && (p === home_ || p.group.visible || fresh.includes(p))) {
      p.settleShade(renderer, scene, [sky.mesh, ...[...plots.values()].filter((o) => o !== p).map((o) => o.group as Object3D)]); dirty = 3;
    }
    fresh.length = 0;
    if (!readied) { if (home_ || (plots.size > 0 && (still || !f.near.includes('street')))) {
      if (!tuning) { tuning = true; void tune().then(() => { readied = true; hooks.ready(); shownStation = current; if (!calm) setTimeout(begin, 2000); }); }
    } return; }

    // Nothing is drawn faster than it changes: a still street is redrawn thirty times a second.
    const busy = moved || (!!playing && playing.run.isActive()) || !!entering || (begun && nameTime < 6) || (knocked && opened < 6) || Math.abs(target.w - shot.w) > 0.02 || Math.abs(target.x - shot.x) > 0.02;
    if (calm && dirty <= 0) return;
    if (!busy && dirty <= 0 && now - lastDraw < 31) return;
    dirty--; lastDraw = now;
    draw(shot);
    if (still && dirty <= 0) {
      const p = plots.get('flat'), s = shot;
      if (p) stage.dataset['places'] = JSON.stringify(Object.fromEntries(p.drawn.spots.map((o) => { const q = project(s, [o.at[0] + p.x, o.at[1], o.at[2]], 0, 0, 100, 100); return [o.id, [Math.round(q.x * 10) / 10, Math.round(q.y * 10) / 10]]; })));
      stage.dataset['still'] = 'ready';
    }
    if (busy && gap > 23 && gap < 200) { if (++slow > 24 && scale > SCALES.at(-1)!) { slow = 0; scale = SCALES.find((s) => s < scale) ?? scale; resize(); } } else if (busy) slow = Math.max(0, slow - 0.5);

    if (!begun && current === 'street') { const q = plots.get('home')!.drawn.panes.find((o) => o.col === first.col && o.row === first.row)!; const { x, y: py } = project(shot, [q.x, q.y, q.z], 0, 0, W, H); hooks.firstWindow({ x, y: py }); }
    // The word Knock is nailed to the door, wherever the camera goes.
    const at_ = current === 'door' && !knocked && dawn < 1.5 ? project(shot, [0, 1.85, 0.42], 0, 0, W, H) : null;
    // Only while its own part of the page is behind it: other sections slide over the door, never under the word.
    const own = at_ && rect('.door'), there = own && own.top < at_.y - 40 && own.bottom > at_.y + 40 ? at_ : null;
    if (there || pinned) { pinned = !!there; hooks.door(there); }
    if (current === 'flat') {
      const p = plots.get('flat'), spots: Record<string, { x: number; y: number; shown: boolean }> = {};
      if (p) { const top = document.querySelector('.hotspots')?.getBoundingClientRect().top ?? 0; for (const o of p.drawn.spots) { const q = project(shot, [o.at[0] + p.x, o.at[1], o.at[2]], 0, 0, W, H); spots[o.id] = { x: Math.min(W - 58, Math.max(58, q.x)), y: q.y - top, shown: q.x > 36 && q.x < W - 36 }; } hooks.objects(spots); objectsShown = true; }
    } else if (objectsShown) { objectsShown = false; hooks.objects({}); }
  }

  /** Measure this machine before anyone sees it struggle, and choose a sharpness it can keep up with. */
  let tuning = false;
  async function tune(): Promise<void> {
    const asked_ = query.get('scale');
    scale = Math.min(devicePixelRatio * (small() ? 1 : 1.1), small() ? 1.75 : 1.5);
    if (asked_) { scale = Number(asked_); resize(); return; }
    if (still) { scale = devicePixelRatio; resize(); return; }
    const gl = renderer.getContext(), px = new Uint8Array(4), finish = (): void => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const probe = Math.min(scale, 1), wanted = scale, breath = (): Promise<number> => new Promise(requestAnimationFrame); scale = probe; resize();
    // The first pictures are slow on every machine while the shaders are made. Of the rest, the quickest is the honest one.
    for (let i = 0; i < 2; i++) { await breath(); draw(shot!); finish(); }
    let each = Infinity;
    for (let i = 0; i < 5; i++) { await breath(); const from = performance.now(); draw(shot!); finish(); each = Math.min(each, performance.now() - from); }
    scale = SCALES.find((k) => k <= wanted + 0.01 && each * (0.3 + 0.7 * (k / probe) ** 2) < 14) ?? SCALES.at(-1)!;
    stage.dataset['draw'] = `${each.toFixed(1)}ms at ${probe}, chose ${scale}`;
    resize();
  }

  /** Poses for the still pictures: `?still=<slug>` and friends. */
  function posed(id: string): [Shot, number] {
    const whole = across(0, 1, 0, H), hours = query.get('hour');
    if (id === 'street') { hour = Number(hours ?? 0.02); return [small() ? hero() : fit({ x0: -home.half - 0.55, x1: home.half + 0.55, y0: -2.2, y1: home.top + 0.4 }, across(0.49, 0.985, 6, H - 4), W, H), Number(hours ?? 0.02)]; }
    if (id === 'dawn') { hour = 1; return [hero(), 1]; }
    if (id === 'billboard') return [shotOf(stations.find((s) => s.id === id)!, 0), HOURS['billboard']!];
    if (id === 'flat') return [fit({ x0: at('flat') - FLAT.half, x1: at('flat') + FLAT.half, y0: -0.25, y1: FLAT.top }, whole, W, H, 26, 0.5), 0.6];
    void want(id);
    const side = query.get('side') === 'right' ? across(0.46, 0.99, 10, H * 0.97) : across(0.02, 0.98, H * 0.02, H * 0.97);
    return [fit(plotBox(id), side, W, H), Number(hours ?? HOURS[id] ?? 0.3)];
  }

  function begin(): void { if (!begun) { begun = true; nameTime = 0; hooks.firstWindow(null); } }
  function knock(): void {
    if (knocked) return;
    knocked = true; begin(); nameTime = 99; dirty = 3;
    if (calm) door.time = 9; else gsap.to(door, { time: 9, duration: 9, ease: 'none' });
  }

  measure();
  scale = 1; resize();
  if (stations.length === 0) throw new Error('There is nothing to look at on this page.');
  hour = HOURS[stations[0]!.id] ?? 0; light.setHour(hour);
  const again = (): void => { measure(); resize(); };
  addEventListener('resize', again);
  new ResizeObserver(() => { const w = stage.clientWidth, h = stage.clientHeight; if (w !== W || h !== H) again(); else measure(); }).observe(document.querySelector('main') ?? stage);
  if (matchMedia('(pointer: fine)').matches && !calm) addEventListener('pointermove', (e) => { pointer = [e.clientX / W - 0.5, 0.5 - e.clientY / view]; }, { passive: true });
  addEventListener('scroll', () => { dirty = Math.max(dirty, 1); }, { passive: true });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stage.classList.remove('ready'); });
  void want(posing);
  if (calm) hooks.firstWindow(null);
  last = performance.now();
  requestAnimationFrame(tick);

  if (query.has('bench')) Object.assign(window, { inside: { renderer, scene, lens, plots } });
  if (query.has('bench')) (window as unknown as { bench: (n: number) => number }).bench = (n) => {
    const gl = renderer.getContext(), px = new Uint8Array(4), a = performance.now();
    for (let i = 0; i < n; i++) { draw(shot!); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
    return (performance.now() - a) / n;
  };

  return {
    begin, knock,
    show(slug, onChange) {
      if (!told.has(slug)) return null;
      playing?.run.kill();
      const at = { time: calm ? 1 : 0 }, run = gsap.to(at, { time: 1, duration: PLAY_SECONDS, ease: 'none', paused: calm });
      if (calm) run.progress(1);
      const s = (playing = { slug, at, run, said: '', tell: onChange });
      dirty = 3;
      return {
        get time() { return at.time; }, set time(t: number) { run.progress(Math.min(1, Math.max(0, t))); dirty = 3; },
        get direction() { return heading(run); }, set direction(d) { if (d > 0) run.play(); else if (d < 0) run.reverse(); else run.pause(); dirty = 3; },
        onChange,
        close() { run.kill(); if (playing === s) { playing = null; dirty = 3; } },
      };
    },
    ring(slug) { let n = 0; for (const c of slug) n = (n * 31 + c.charCodeAt(0)) >>> 0; visitors.add(n % homes.length); },
    look() { /* the story card changes; the flat itself stays as it is */ },
    enter(slug) {
      if (!shot) return Promise.resolve();
      const step = (entering = { slug, from: shot, near: 0 });
      return new Promise((done) => { gsap.to(step, { near: 1, duration: 0.75, ease: 'power2.in', onComplete: done }); setTimeout(done, 1300); });
    },
  };
}
