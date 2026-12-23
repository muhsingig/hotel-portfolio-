import { reducedMotion } from './films.ts';

const NUMBERS = ['none', 'one', 'two', 'three'];

export function casting(): void {
  const section = document.querySelector<HTMLElement>('#casting');
  if (!section) return;
  const briefs = [...section.querySelectorAll<HTMLElement>('[data-brief]')];
  const tabs = section.querySelector<HTMLElement>('[data-tabs]')!;
  const buttons = [...tabs.querySelectorAll<HTMLButtonElement>('[data-tab]')];
  tabs.hidden = false;
  const open = (id: string): void => {
    for (const b of briefs) b.hidden = b.dataset['brief'] !== id;
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset['tab'] === id));
  };
  for (const b of buttons) b.addEventListener('click', () => open(b.dataset['tab'] ?? ''));
  open(briefs[0]?.dataset['brief'] ?? '');
  briefs.forEach(wire);

  // The brief slides out from under the door the first time you see it.
  const paper = section.querySelector<HTMLElement>('[data-slide]');
  if (paper && !reducedMotion()) {
    paper.classList.add('waiting');
    const watch = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { paper.classList.remove('waiting'); watch.disconnect(); }
    }, { rootMargin: '0px 0px -22% 0px' });
    watch.observe(section);
  }
}

function wire(brief: HTMLElement): void {
  const form = brief.querySelector<HTMLFormElement>('[data-casting]')!;
  const boxes = [...form.querySelectorAll<HTMLInputElement>('input[type=checkbox]')];
  const reveal = form.querySelector<HTMLButtonElement>('[data-reveal]')!;
  const tally = form.querySelector<HTMLElement>('[data-tally]')!;
  const answer = brief.querySelector<HTMLElement>('[data-answer]')!;
  const yours = brief.querySelector<HTMLElement>('[data-yours]')!;
  const picked = (): HTMLInputElement[] => boxes.filter((b) => b.checked);

  const update = (): void => {
    const n = picked().length;
    for (const b of boxes) b.disabled = n >= 3 && !b.checked;
    tally.hidden = n === 0;
    tally.textContent = n === 3 ? 'Three. Untick one to swap, or compare.' : `You have picked ${NUMBERS[n]}. ${3 - n} to go.`;
    reveal.setAttribute('aria-disabled', String(n !== 3));
    if (answer.classList.contains('told')) compare();
  };

  const compare = (): void => {
    const list = yours.querySelector('ul')!;
    list.replaceChildren(...picked().map((b) => {
      const note = brief.querySelector(`[data-note="${b.value}"]`);
      const item = document.createElement('li');
      const name = document.createElement('b');
      name.textContent = `${note?.querySelector('dt')?.textContent ?? ''}. `;
      item.append(name, note?.querySelector('dd')?.textContent ?? '');
      return item;
    }));
    yours.hidden = list.children.length === 0;
  };

  for (const b of boxes) b.addEventListener('change', update);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (picked().length !== 3) {
      tally.hidden = false;
      tally.textContent = `Pick three first. You have ${NUMBERS[picked().length]}.`;
      return;
    }
    answer.classList.add('told');
    compare();
    answer.focus({ preventScroll: true });
    answer.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  });
  update();
}
