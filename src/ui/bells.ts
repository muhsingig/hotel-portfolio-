import { reducedMotion } from './films.ts';
import { ring } from './sound.ts';

export function bells(onRing: (slug: string) => void): void {
  const panel = document.querySelector<HTMLElement>('[data-panel]');
  const filters = document.querySelector<HTMLElement>('[data-filters]');
  const nobody = document.querySelector<HTMLElement>('[data-nobody]');
  if (!panel || !filters || !nobody) return;
  const buttons = [...panel.querySelectorAll<HTMLAnchorElement>('[data-bell]')];
  const residents = [...document.querySelectorAll<HTMLElement>('[data-resident]')];

  const show = (slug: string, move: boolean): void => {
    for (const b of buttons) {
      if (b.dataset['bell'] === slug) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    }
    for (const r of residents) {
      const here = r.dataset['resident'] === slug;
      r.classList.toggle('home-now', here);
      if (!here) { r.querySelector('video')?.pause(); r.classList.remove('opening-now'); continue; }
      if (!move) continue;
      r.classList.remove('opening-now');
      void r.offsetWidth;
      r.classList.add('opening-now');
      const box = r.getBoundingClientRect();
      if (box.top < 60 || box.top > innerHeight * 0.55) r.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
      r.focus({ preventScroll: true });
    }
  };

  for (const b of buttons) {
    b.addEventListener('click', (e) => {
      e.preventDefault();
      b.classList.add('rung');
      setTimeout(() => b.classList.remove('rung'), 260);
      ring();
      show(b.dataset['bell'] ?? '', true);
      onRing(b.dataset['bell'] ?? '');
    });
  }
  show(buttons[0]?.dataset['bell'] ?? '', false);

  filters.hidden = false;
  const selects = [...filters.querySelectorAll<HTMLSelectElement>('[data-filter]')];
  const apply = (): void => {
    let left = 0;
    for (const b of buttons) {
      const fits = selects.every((s) => !s.value || (b.dataset[s.dataset['filter'] ?? ''] ?? '').split('|').includes(s.value));
      b.parentElement!.hidden = !fits;
      if (fits) left++;
    }
    nobody.hidden = left > 0;
    // Whoever is at the window has to fit the filters too.
    const now = buttons.find((b) => b.hasAttribute('aria-current')), next = buttons.find((b) => !b.parentElement!.hidden);
    if (now?.parentElement!.hidden && next) show(next.dataset['bell'] ?? '', false);
  };
  for (const s of selects) s.addEventListener('change', apply);
  apply();
}
