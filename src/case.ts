import { manageEmbeds, manageFilms } from './ui/films.ts';

document.documentElement.classList.add('js');
if (document.referrer.startsWith(location.origin) && !location.hash) {
  document.body.classList.add('arriving');
  setTimeout(() => document.body.classList.remove('arriving'), 1300);
}
manageFilms();
manageEmbeds();

const lift = document.querySelector<HTMLElement>('[data-lift]');
const floors = [...document.querySelectorAll<HTMLElement>('[data-floor]')];
if (lift && floors.length) {
  const buttons = new Map([...lift.querySelectorAll<HTMLAnchorElement>('[data-to]')].map((a) => [a.dataset['to'], a]));
  const update = (): void => {
    const line = innerHeight * 0.45;
    let at = -1;
    floors.forEach((f, i) => { if (f.getBoundingClientRect().top <= line) at = i; });
    lift.classList.toggle('shown', at >= 0 && floors.at(-1)!.getBoundingClientRect().bottom > innerHeight * 0.4);
    floors.forEach((f, i) => {
      const button = buttons.get(f.dataset['floor']);
      button?.classList.toggle('here', i === at);
      if (i === at) button?.setAttribute('aria-current', 'true'); else button?.removeAttribute('aria-current');
    });
    lift.style.setProperty('--needle', `${-78 + (Math.max(0, at) / (floors.length - 1)) * 156}deg`);
  };
  let waiting = false;
  addEventListener('scroll', () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => { waiting = false; update(); });
  }, { passive: true });
  addEventListener('resize', update);
  update();
}
