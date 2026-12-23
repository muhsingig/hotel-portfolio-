import type { Film } from '../content/types.ts';
import { html, raw, type Html } from './html.ts';
import { media, site } from './layout.ts';

export const filmFiles = (campaign: string, file: string) => media.campaigns[campaign]?.[file];

/** A creator's own file wins; otherwise their film from a campaign is used. */
export function creatorFilm(slug: string) {
  const own = Object.values(media.creators[slug] ?? {}).find((m) => m.video);
  const creator = site.creators.find((c) => c.slug === slug);
  const film = creator && site.campaigns.find((c) => c.slug === creator.film.campaign)?.story.films.find((f) => f.file === creator.film.file);
  return { files: own ?? (creator && filmFiles(creator.film.campaign, creator.film.file)), film };
}

/** A vertical film. It shows a still until it is on screen and it is its turn to play. */
export function player(files: { video?: string; still?: string; captions?: string } | undefined, label: string): Html {
  if (!files?.video) {
    return files?.still
      ? html`<img class="film" src="${raw(files.still)}" alt="${label}" width="540" height="960" loading="lazy">`
      : html`<div class="film film-missing" role="img" aria-label="${label}"></div>`;
  }
  return html`<div class="film-box"><video class="film" data-film muted loop playsinline controls preload="none" width="540" height="960"
    ${files.still && html`poster="${raw(files.still)}"`} aria-label="${label}">
    <source src="${raw(files.video)}" type="video/${files.video.endsWith('webm') ? 'webm' : 'mp4'}">
    ${files.captions && html`<track kind="captions" srclang="en" label="English" src="${raw(files.captions)}" default>`}
  </video></div>`;
}

export function embed(film: Film): Html | false {
  if (!film.link) return false;
  const where = /youtu/.test(film.link) ? 'YouTube' : 'Instagram';
  return html`<button class="text-button" type="button" data-embed="${raw(film.link)}">Watch it on ${where}</button>
    <span class="fine">Loads from ${where}, and only if you press this.</span>`;
}
