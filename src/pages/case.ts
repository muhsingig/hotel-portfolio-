import { creatorsOf, rupees, short, type ShownCampaign } from '../content/public.ts';
import type { Basis } from '../content/types.ts';
import { embed, filmFiles, player } from './film.ts';
import { html, raw, type Html } from './html.ts';
import { contactLinks, fill, mailto, person, sampleTag, share, shell, site, still, type Page } from './layout.ts';

const FLOORS: [string, string, string][] = [
  ['G', 'ground', 'The brief'], ['1', 'audience', 'The audience'], ['2', 'casting', 'The casting'],
  ['3', 'idea', 'The idea'], ['4', 'content', 'The content'], ['5', 'results', 'The results'], ['R', 'rooftop', 'The rooftop'],
];

function floor(index: number, title: string, body: Html): Html {
  const [mark, id, name] = FLOORS[index]!;
  return html`<section class="floor floor-${id}" id="${id}" data-floor="${mark}" aria-labelledby="${id}-title">
    <p class="floor-mark" aria-hidden="true">${mark}</p>
    <div class="floor-body"><h2 id="${id}-title"><span class="unseen">${name}: </span>${title}</h2>${body}</div>
  </section>`;
}

export function caseStudy(slug: string): Page | null {
  const index = site.campaigns.findIndex((c) => c.slug === slug);
  const c: ShownCampaign | undefined = site.campaigns[index];
  if (!c) return null;
  const next = site.campaigns[(index + 1) % site.campaigns.length]!;
  const s = c.story;
  const creators = creatorsOf(site, c);
  const nameOf = (id: string) => site.creators.find((x) => x.slug === id)?.name ?? '';
  const picture = still(c.slug), small = still(`${c.slug}-small`);
  // The results floor opens with the same figure as the headline.
  const wanted = c.headline.figure.split(' to ').at(-1) ?? '';
  const first = s.results.find((r) => r.figure.startsWith(wanted)) ?? s.results[0];
  const rest = s.results.filter((r) => r !== first);
  return shell({
    path: `/campaign/${c.slug}`, title: `${c.name}, a campaign by ${person.name}`,
    description: `${c.line} ${c.headline.figure} ${c.headline.words}. ${c.brand}, ${c.year}.`,
    image: share(c.slug), imageAlt: c.buildingAlt, bodyClass: `case tone-${index % 6}`, style: 'case', entry: 'case',
    head: picture ? html`${small && html`<link rel="preload" as="image" href="${raw(small)}" media="(max-width: 859px)" fetchpriority="high">`}<link rel="preload" as="image" href="${raw(picture)}"${small && html` media="(min-width: 860px)"`} fetchpriority="high">` : undefined,
    body: html`<header class="case-bar"><a class="bar-name" href="/#c-${c.slug}">${person.name}</a><a href="/#c-${c.slug}" class="back">Back to the street</a><a class="button small" href="#contact">Contact</a></header>
    <main id="main">
      <p class="print-name"><b>${person.name}</b><span>${person.title}, ${person.city}. ${person.email}</span></p>
      <div class="doorway">
        <div class="doorway-words">
          <p class="card-top"><span>${c.brand}</span><span>${c.field}, ${c.year}</span>${sampleTag(c.sample)}</p>
          <h1>${c.name}</h1>
          <p class="lead">${c.line}</p>
          <p class="result"><strong>${c.headline.figure}</strong> ${c.headline.words}</p>
          <dl class="particulars"><div><dt>My role</dt><dd>${c.role}</dd></div><div><dt>When</dt><dd>${c.period}</dd></div><div><dt>Where</dt><dd>${c.city}</dd></div><div><dt>Creators</dt><dd>${c.creatorsTotal}</dd></div>${c.spend && html`<div><dt>Spent</dt><dd>${rupees(c.spend.amount)} on ${c.spend.on}, before my fee</dd></div>`}${c.confidential && html`<div><dt>Spent</dt><dd>${site.privateSpend}</dd></div>`}</dl>
        </div>
        ${picture && html`<picture class="doorway-frame">${small && html`<source media="(max-width: 859px)" srcset="${raw(small)}">`}<img class="doorway-picture" src="${raw(picture)}" alt="${c.buildingAlt}" width="960" height="1200" fetchpriority="high"></picture>`}
      </div>
      <nav class="lift" aria-label="Floors" data-lift>
        <p class="lift-dial" aria-hidden="true"><i data-needle></i></p>
        <ol>${FLOORS.map(([mark, id, name]) => html`<li><a href="#${id}" data-to="${mark}"><b>${mark}</b><span>${name}</span></a></li>`)}</ol>
      </nav>
      <div class="floors">
      ${floor(0, 'What they asked for, and what was wrong', html`<div class="two"><div><h3>The brief</h3><p class="quote">${s.brief.ask}</p></div><div><h3>The real problem</h3><p>${s.brief.problem}</p></div></div>`)}
      ${floor(1, 'Who they already trust', html`<p class="big-text">${s.audience.trust}</p><div class="two"><div><h3>Who we wanted</h3><p>${s.audience.who}</p></div><div><h3>How I know</h3><p>${s.audience.proof}</p></div></div>`)}
      ${floor(2, 'Who got the call', html`<p class="intro">${s.casting.intro}</p>
        <ul class="cast">${s.casting.chosen.map((x) => {
          const who = creators.find((k) => k.slug === x.creator);
          const film = s.films.find((f) => f.creator === x.creator) ?? s.films[0];
          const poster = film && filmFiles(c.slug, film.file)?.still;
          if (!who) return html`<li><div><h3>${x.who}</h3><p>${x.why}</p></div></li>`;
          return html`<li>${poster && html`<img src="${raw(poster)}" alt="" width="270" height="480" loading="lazy">`}<div><h3>${who.name}</h3><p class="fine">${who.niche}, ${who.city}. ${short(who.followers)} followers, ${short(who.averageViews)} average views.</p><p>${x.why}</p></div></li>`;
        })}</ul>
        ${s.casting.others && html`<p>${s.casting.others}</p>`}
        <div class="not-chosen"><h3>Who I did not call</h3><p>${s.casting.notChosen}</p></div>`)}
      ${floor(3, 'What we asked them to do', html`<p class="big-text">${s.idea.idea}</p><div class="two"><div><h3>The whole brief</h3><ul class="brief-list">${s.idea.brief.map((b) => html`<li>${b}</li>`)}</ul></div><div><h3>What was left to them</h3><p>${s.idea.freedom}</p></div></div>`)}
      ${floor(4, 'What they made', html`<p class="intro">${s.contentNote}</p>${s.films.length > 0 && html`<div class="reel" tabindex="0" role="group" aria-label="The videos. Scroll sideways for more.">${s.films.map((f) => html`<figure>${player(filmFiles(c.slug, f.file), f.alt)}<figcaption><b>${f.title}</b><span>${nameOf(f.creator)}</span>${embed(f)}</figcaption></figure>`)}</div>`}`)}
      ${floor(5, 'What it did', html`${first && html`<div class="first-result"><strong>${first.figure}</strong><div><h3>${first.label}</h3>${workings(first)}</div></div>`}
        <dl class="results">${rest.map((r) => html`<div><dt>${r.label}</dt><dd><strong>${r.figure}</strong>${workings(r)}</dd></div>`)}</dl>
        <p class="fine wide"><b>Period:</b> ${c.period}. ${s.resultsNote}</p>`)}
      ${floor(6, 'What I did, and what I would change', html`<div class="two"><div><h3>My part</h3><ul class="brief-list">${s.rooftop.mine.map((m) => html`<li>${m}</li>`)}</ul></div><div><h3>Next time</h3><p>${s.rooftop.differently}</p></div></div>`)}
      </div>
      <section class="way-out" id="contact" aria-labelledby="out-title">
        <h2 id="out-title">Something like this in mind?</h2>
        <p>What brings you here?</p>
        <ul class="about-what">${site.contact.reasons.map((r) => html`<li><a class="button" href="${raw(mailto(fill(r.subject), fill(r.body)))}">${r.label}</a></li>`)}</ul>
        ${contactLinks()}
        <a class="next" href="/campaign/${next.slug}"><span>Next door</span><b>${next.name}</b><small>${next.brand}</small></a>
      </section>
    </main>`,
  });
}

const BASIS: Record<Basis, string> = { organic: 'Organic, no ads', paid: 'From ads', 'organic and paid': 'Organic and ads together' };
function workings(r: { how?: string; working?: string; basis?: Basis; note?: string }): Html {
  return html`<div class="workings">${r.basis && html`<span class="basis">${BASIS[r.basis]}</span>`}${r.how && html`<p>${r.how[0]!.toUpperCase() + r.how.slice(1)}${r.working && html`: ${r.working}`}.</p>`}${r.note && html`<p>${r.note}</p>`}</div>`;
}
