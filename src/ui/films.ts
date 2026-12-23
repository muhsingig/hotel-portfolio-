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

const ICONS = {
  play: '<path d="M8 5.2v13.6L19 12z"/>', pause: '<path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/>',
  quiet: '<path d="M4 9.5v5h3.6L12 18.6V5.4L7.6 9.5z"/><path d="m15 9.6 4.8 4.8m0-4.8L15 14.4" fill="none" stroke="currentColor" stroke-width="2"/>',
  loud: '<path d="M4 9.5v5h3.6L12 18.6V5.4L7.6 9.5z"/><path d="M15 9a4.2 4.2 0 0 1 0 6m2.4-8.6a8 8 0 0 1 0 11.2" fill="none" stroke="currentColor" stroke-width="2"/>',
};
/** Chrome, Firefox and Safari each say in their own way whether a film has any sound. */
function hasSound(v: HTMLVideoElement): boolean {
  const x = v as HTMLVideoElement & { webkitAudioDecodedByteCount?: number; mozHasAudio?: boolean; audioTracks?: { length: number } };
  return !!(x.webkitAudioDecodedByteCount || x.mozHasAudio || x.audioTracks?.length);
}

/** Our own small keys in place of the browser's bar. Without this script the browser's bar stays. */
function keys(video: HTMLVideoElement): void {
  const box = video.closest('.film-box');
  if (!box) return;
  video.controls = false;
  const key = (name: string): HTMLButtonElement => {
    const b = document.createElement('button'); b.type = 'button'; b.className = `film-key ${name}`; box.append(b); return b;
  };
  const set = (b: HTMLButtonElement, icon: keyof typeof ICONS, label: string): void => {
    b.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">${ICONS[icon]}</svg>`;
    b.setAttribute('aria-label', `${label}: ${video.getAttribute('aria-label') ?? 'film'}`);
  };
  const play = key('play'), sound = key('sound');
  sound.hidden = true;
  const show = (): void => { set(play, video.paused ? 'play' : 'pause', video.paused ? 'Play' : 'Pause'); set(sound, video.muted ? 'quiet' : 'loud', video.muted ? 'Turn sound on' : 'Turn sound off'); };
  const toggle = (): void => { if (video.paused) void video.play().catch(() => undefined); else video.pause(); };
  play.addEventListener('click', toggle);
  video.addEventListener('click', toggle);
  sound.addEventListener('click', () => { video.muted = !video.muted; });
  for (const e of ['play', 'pause', 'volumechange']) video.addEventListener(e, show);
  const listen = (): void => { if (hasSound(video)) { sound.hidden = false; video.removeEventListener('timeupdate', listen); } };
  video.addEventListener('timeupdate', listen);
  // Captions on our own strip of paper, above the keys. The browser's would sit on top of them.
  const track = video.querySelector('track')?.track;
  if (track) {
    const words = document.createElement('p'); words.className = 'film-words'; box.append(words);
    track.mode = 'hidden';
    track.addEventListener('cuechange', () => {
      const line = document.createElement('span'); line.textContent = [...(track.activeCues ?? [])].map((c) => (c as VTTCue).text.replace(/<[^>]+>/g, '')).join(' ');
      words.replaceChildren(...(line.textContent ? [line] : []));
    });
  }
  show();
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
    keys(video);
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
