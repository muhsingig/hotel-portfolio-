import type { Showing, StreetData, World } from './scene/api.ts';
import { bells } from './ui/bells.ts';
import { casting } from './ui/casting.ts';
import { manageFilms, reducedMotion, reserveFilms } from './ui/films.ts';
import { knockSound, soundSwitch } from './ui/sound.ts';

const root = document.documentElement;
const $ = <T extends HTMLElement>(selector: string, from: ParentNode = document): T | null => from.querySelector<T>(selector);
root.classList.add('js');

const data = JSON.parse($('#data')?.textContent ?? '{}') as StreetData;
let world: World | undefined;

/* ---- The bar, and its tiny building that lights up as you go ---- */
const bar = $('[data-bar]')!;
const mark = [...document.querySelectorAll('[data-mark] rect')];
const order = [7, 4, 10, 3, 8, 1, 6, 11, 5, 0, 9, 2];
const onScroll = (): void => {
  bar.classList.toggle('shown', scrollY > innerHeight * (innerWidth > 860 ? 0.7 : 0.2));
  bar.classList.toggle('top', scrollY < 40);
  const progress = scrollY / Math.max(1, root.scrollHeight - innerHeight);
  order.forEach((window, i) => mark[window]?.classList.toggle('lit', i === 0 || progress >= i / (order.length - 0.6)));
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---- Sections that work with or without the 3D street ---- */
manageFilms();
casting();
soundSwitch();
bells((slug) => world?.ring(slug));

const reasons = [...document.querySelectorAll<HTMLInputElement>('[name=reason]')];
const write = $<HTMLAnchorElement>('[data-write]');
for (const r of reasons) r.addEventListener('change', () => { if (write && r.checked) write.href = r.dataset['href'] ?? write.href; });

const story = $('[data-story]');
const spots = [...document.querySelectorAll<HTMLButtonElement>('[data-object]')];
for (const spot of spots) {
  // With the keyboard you can arrive here before the flat does. Bring it into view.
  spot.addEventListener('focus', () => {
    const room = spot.closest<HTMLElement>('.flat-view'), box = room?.getBoundingClientRect();
    if (room && box && spot.matches(':focus-visible') && (box.top > 80 || box.bottom < innerHeight)) room.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
  spot.addEventListener('click', () => {
    const id = spot.dataset['object'] ?? '';
    for (const s of spots) s.setAttribute('aria-pressed', String(s === spot));
    const words = $(`[data-object-story="${id}"]`);
    if (story && words) {
      const p = document.createElement('p');
      p.append(...[...words.cloneNode(true).childNodes]);
      story.replaceChildren(p);
    }
    world?.look(id);
  });
}

/* ---- Play the campaign ---- */
let current: { showing: Showing; close(): void } | undefined;
function player(card: HTMLElement): void {
  const slug = card.dataset['campaign'] ?? '';
  const campaign = data.campaigns.find((c) => c.slug === slug);
  const start = $<HTMLButtonElement>('[data-play]', card);
  const panel = $('[data-player]', card);
  if (!campaign || !start || !panel) return;
  const time = $<HTMLInputElement>('[data-time]', panel)!;
  const toggle = $<HTMLButtonElement>('[data-toggle]', panel)!;
  const label = $('[data-week]', panel)!;
  const what = $('[data-week-what]', panel)!;
  let week = -1;
  start.hidden = false;
  const close = (): void => {
    current?.showing.close();
    current = undefined;
    panel.hidden = true;
    card.classList.remove('playing');
    start.setAttribute('aria-expanded', 'false');
  };
  const showing = (): Showing | undefined => (card.classList.contains('playing') ? current?.showing : undefined);
  start.addEventListener('click', () => {
    current?.close();
    week = -1;
    panel.hidden = false;
    card.classList.add('playing');
    start.setAttribute('aria-expanded', 'true');
    const s = world?.show(slug, (t, w, direction) => {
      time.value = String(Math.round(t * 1000));
      time.setAttribute('aria-valuetext', campaign.weeks[w]?.label ?? 'Before it began');
      toggle.textContent = direction !== 0 ? 'Pause' : t >= 1 ? 'Play again' : 'Play';
      if (w === week) return;
      week = w;
      label.textContent = campaign.weeks[w] ? `${campaign.weeks[w].label}.` : 'Before.';
      what.textContent = campaign.weeks[w]?.what ?? 'A dark building. Nobody has said anything yet.';
    });
    if (s) current = { showing: s, close };
    toggle.focus({ preventScroll: true });
  });
  toggle.addEventListener('click', () => {
    const s = showing();
    if (!s) return;
    if (s.direction !== 0) { s.direction = 0; time.value = String(Math.round(s.time * 1000)); }
    else { if (s.time >= 1) s.time = 0; s.direction = 1; }
  });
  $('[data-reverse]', panel)?.addEventListener('click', () => { const s = showing(); if (s) s.direction = -1; });
  time.addEventListener('input', () => { const s = showing(); if (s) { s.direction = 0; s.time = +time.value / 1000; } });
  const leave = (): void => { close(); start.focus({ preventScroll: true }); };
  $('[data-close]', panel)?.addEventListener('click', leave);
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') leave(); });
}

/* ---- The 3D street ---- */
/** One graphics context, made once: asking "can you?" separately would cost a slow machine half a second. */
const paint = (): WebGL2RenderingContext | null => {
  try { return document.createElement('canvas').getContext('webgl2', { alpha: false, antialias: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true }); } catch { return null; }
};

function flatVersion(): void {
  root.classList.remove('has-scene');
  root.classList.add('no-scene');
  // Nobody will spread the light here, so show the street with the name already lit.
  for (const e of document.querySelectorAll<HTMLElement>('.poster [data-lit]')) e.setAttribute(e.tagName === 'SOURCE' ? 'srcset' : 'src', e.dataset['lit']!);
}

async function raise(): Promise<void> {
  const stage = $('[data-stage]')!;
  const first = $<HTMLButtonElement>('[data-first-window]');
  const code = import('./scene/world.ts'), context = paint();
  if (!context) { flatVersion(); return; }
  world = await (await code).createWorld(stage, data, context, {
    ready() { stage.classList.add('ready'); root.classList.add('has-scene'); },
    firstWindow(point) {
      if (!first) return;
      if (!point && document.activeElement === first) $('.street-words a')?.focus({ preventScroll: true });
      first.hidden = !point;
      if (point) first.style.transform = `translate(${point.x}px, ${point.y}px)`;
    },
    door(point) {
      const knock = $('[data-knock]');
      knock?.classList.toggle('pinned', !!point);
      if (knock) knock.style.transform = point ? `translate(${point.x}px, ${point.y}px) translate(-50%, -50%)` : '';
    },
    objects(points) {
      for (const s of spots) {
        const p = points[s.dataset['object'] ?? ''];
        s.style.visibility = p && !p.shown ? 'hidden' : '';
        if (p) s.style.left = s.style.top = '0';
        if (p) s.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
      }
    },
    lit() { /* the bar shows progress by scroll, so that it works without 3D too */ },
    films: reserveFilms,
  });
  first?.addEventListener('click', () => world?.begin());
  document.querySelectorAll<HTMLElement>('[data-campaign]').forEach(player);
  const knock = $<HTMLButtonElement>('[data-knock]');
  if (knock) {
    knock.hidden = false;
    knock.addEventListener('click', () => {
      knockSound();
      world?.knock();
      const title = $('#contact-title')!, from = scrollY;
      title.textContent = 'Come in';
      title.focus({ preventScroll: true });
      knock.hidden = true;
      knock.parentElement?.classList.add('open');
      // From now on Contact leads past the open door, straight to the card.
      for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href="#contact"]')) a.href = '#doorstep';
      // Everyone gets to see the street light up. Then, unless you have already moved, you are shown in.
      setTimeout(() => {
        if (Math.abs(scrollY - from) < 24) $('[data-doorstep]')?.scrollIntoView({ block: 'end', behavior: reducedMotion() ? 'auto' : 'smooth' });
      }, reducedMotion() ? 900 : 5200);
    });
  }
  // The note by the door leaves before it can slide over the word on the door.
  const note = $('.doormat');
  if (note) new IntersectionObserver(([e]) => { if (e) note.parentElement?.classList.toggle('passed', e.boundingClientRect.top < innerHeight * 0.62); }, { rootMargin: '-62% 0px 0px 0px', threshold: [0, 1] }).observe(note);
  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-enter]')) {
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || reducedMotion() || !world) return;
      e.preventDefault();
      const slug = link.closest<HTMLElement>('[data-campaign]')?.dataset['campaign'] ?? '';
      void world.enter(slug).then(() => { location.href = link.href; });
    });
  }
  if (!reducedMotion() && matchMedia('(pointer: fine)').matches) {
    const { default: Lenis } = await import('lenis');
    new Lenis({ autoRaf: true, anchors: true, lerp: 0.12 });
  }
}

if ('WebGL2RenderingContext' in window && !new URLSearchParams(location.search).has('flat')) {
  const go = (): void => void raise().catch((error: unknown) => { console.warn('The 3D street could not be drawn.', error); flatVersion(); });
  // Let the words and the first picture arrive before the heavy part begins.
  const soon = (): void => { if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 900 }); else setTimeout(go, 200); };
  if (document.readyState === 'complete') soon(); else addEventListener('load', soon, { once: true });
} else flatVersion();
