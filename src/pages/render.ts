import { caseStudy } from './case.ts';
import { home } from './home.ts';
import { html } from './html.ts';
import { person, share, shell, site, type Page } from './layout.ts';
import { quick } from './quick.ts';

export function routes(): string[] {
  return ['/', '/quick', ...site.campaigns.map((c) => `/campaign/${c.slug}`)];
}
export const siteUrl = site.url;

export function notFound(): Page {
  return shell({
    path: '/404', status: 404, noindex: true, title: `Wrong address, ${person.name}`, description: 'There is nobody at this address.',
    image: share('home'), imageAlt: '', bodyClass: 'quick', style: 'quick',
    body: html`<main id="main" class="sheet"><h1>Nobody lives here</h1><p class="pitch">The address is wrong, or they have moved.</p><p class="actions"><a class="button" href="/">Back to the street</a> <a class="button plain" href="/quick">The quick version</a></p></main>`,
  });
}

export function render(url: string): Page {
  const path = url.replace(/index\.html$/, '').replace(/(.)\/$/, '$1') || '/';
  if (path === '/') return home();
  if (path === '/quick') return quick();
  const slug = /^\/campaign\/([\w-]+)$/.exec(path)?.[1];
  return (slug && caseStudy(slug)) || notFound();
}
