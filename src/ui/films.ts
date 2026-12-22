/** Decides which films may play: three at once on a big screen, one on a phone. The rest are stills. */
export const reducedMotion = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const filmLimit = (): number => (matchMedia('(min-width: 900px)').matches ? 3 : 1);

const inView = new Map<HTMLVideoElement, number>();
const chosen = new Set<HTMLVideoElement>();
const stopped = new WeakSet<HTMLVideoElement>();
let reserved = 0;

/** The 3D windows also show films. They count towards the same limit. */
export function reserveFilms(n: number): void {
  if (n === reserved) return;
  reserved = n;
  decide();
}

function decide(): void {
  const room = Math.max(0, filmLimit() - reserved);
  const wanted = reducedMotion()
    ? []
    : [...inView].filter(([v, seen]) => seen > 0.55 && !stopped.has(v)).sort((a, b) => b[1] - a[1]).slice(0, room).map(([v]) => v);
  for (const video of inView.keys()) {
    if (wanted.includes(video)) {
      if (!video.paused) continue;
      chosen.add(video);
      void video.play().catch(() => undefined);
    } else if (chosen.has(video)) {
      chosen.delete(video);
      video.pause();
    }
  }
}

export function manageFilms(root: ParentNode = document): void {
  const watcher = new IntersectionObserver(
    (entries) => {
      for (const e of entries) inView.set(e.target as HTMLVideoElement, e.isIntersecting ? e.intersectionRatio : 0);
      decide();
    },
    { threshold: [0, 0.3, 0.56, 0.8, 1] },
  );
  for (const video of root.querySelectorAll<HTMLVideoElement>('video[data-film]')) {
    watcher.observe(video);
    // If the visitor pauses a film it stays paused; if they start one, the others make room.
    video.addEventListener('pause', () => { if (chosen.has(video) && !video.ended) { chosen.delete(video); stopped.add(video); } });
    video.addEventListener('play', () => {
      if (chosen.has(video)) return;
      stopped.delete(video);
      const others = [...chosen];
      const room = Math.max(1, filmLimit() - reserved);
      while (others.length >= room) { const old = others.shift()!; chosen.delete(old); old.pause(); }
      chosen.add(video);
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { for (const v of [...chosen]) { chosen.delete(v); v.pause(); } } else decide();
  });
}

/** Instagram and YouTube load only when asked. */
export function manageEmbeds(): void {
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-embed]')) {
    button.addEventListener('click', () => {
      const link = new URL(button.dataset['embed'] ?? '');
      const id = /(?:youtu\.be\/|shorts\/|v=|embed\/)([\w-]{6,})/.exec(link.href)?.[1];
      const frame = document.createElement('iframe');
      frame.src = /youtu/.test(link.hostname) && id
        ? `https://www.youtube-nocookie.com/embed/${id}`
        : `${link.origin}${link.pathname.replace(/\/?$/, '/')}embed`;
      frame.title = button.textContent ?? 'Video';
      frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
      const figure = button.closest('figure');
      figure?.querySelector('.film')?.replaceWith(frame);
      button.nextElementSibling?.remove();
      button.remove();
    });
  }
}
