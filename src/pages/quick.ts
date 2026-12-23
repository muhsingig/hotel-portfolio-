import { budgets, short } from '../content/public.ts';
import { html, raw } from './html.ts';
import { lookingFor, person, sampleTag, share, shell, site, type Page } from './layout.ts';

/** The three campaigns on the one-page version: the first three that are not confidential. */
const top = site.campaigns.filter((c) => !c.confidential).slice(0, 3);
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

export function quick(): Page {
  const a = site.about;
  const anySample = [...top, ...site.creators, a].some((x) => x.sample);
  return shell({
    path: '/quick', title: `${person.name}: the quick version`,
    description: `${person.title} in ${person.city}. Three campaigns with results, experience and contact, on one page.`,
    image: share('home'), imageAlt: `A miniature apartment building at dusk whose lit windows spell ${person.name}.`,
    bodyClass: 'quick', style: 'quick', entry: 'quick',
    body: html`<main id="main" class="sheet">
      <header>
        <div><h1>${person.name}</h1><p class="title">${person.title}, ${person.city}. Open to ${lookingFor}.</p></div>
        <address><a href="mailto:${raw(person.email)}">${person.email}</a>${person.whatsapp && html`<a href="https://wa.me/${raw(person.whatsapp)}">WhatsApp +${person.whatsapp}</a>`}${person.linkedin.startsWith('http') ? html`<a href="${raw(person.linkedin)}">${bare(person.linkedin)}</a>` : html`<a role="link" aria-disabled="true" title="This link has not been added yet">LinkedIn</a>`}<a href="/" class="site-link">${bare(site.url)}</a></address>
      </header>
      <p class="pitch">${person.pitch} <span>${person.summary}</span></p>
      <section class="work" aria-labelledby="q-work"><h2 id="q-work">Three campaigns</h2>${top.map((c) => html`<article><p class="figure"><strong>${c.headline.figure}</strong> ${c.headline.words}</p><h3><a href="/campaign/${c.slug}">${c.name}</a></h3><p class="fine">${c.brand}. ${c.field}, ${c.year}. ${sampleTag(c.sample)}</p><p>${c.line}</p><p class="fine">${c.role}.</p></article>`)}</section>
      <section class="past" aria-labelledby="q-past"><h2 id="q-past">Experience</h2><ol>${a.timeline.map((t) => html`<li><span>${t.when}</span> ${t.what}</li>`)}</ol></section>
      <section class="facts" aria-labelledby="q-facts"><h2 id="q-facts">Practical</h2><dl>${a.practical.map((f) => html`<div><dt>${f.label}</dt><dd>${f.value}</dd></div>`)}${budgets(site.campaigns) && html`<div><dt>Budgets</dt><dd>${budgets(site.campaigns)}, before my fee</dd></div>`}</dl></section>
      <section class="who" aria-labelledby="q-who"><h2 id="q-who">Creators I have worked with</h2><ul>${site.creators.map((c) => html`<li><b>${c.name}</b> ${c.niche.toLowerCase()}, ${short(c.averageViews)} average views</li>`)}</ul></section>
      <section class="can" aria-labelledby="q-can"><h2 id="q-can">What I do</h2><p>${site.services.map((s) => s.name).join(', ')}.</p><h2>Industries and tools</h2><p>${a.industries.join(', ')}. ${a.tools.join(', ').replace(/, A (?=[^,]*$)/, ' and a ')}.</p></section>
      ${anySample && html`<p class="fine sample-note">Items marked Sample, and all creators and experience on this page, are invented placeholders.</p>`}
      <p class="screen-only actions"><a class="button" href="mailto:${raw(person.email)}">Write to me</a><button class="button plain" type="button" data-print>Print or save as PDF</button><a class="button plain" href="/">Walk the whole street</a></p>
    </main>`,
  });
}
