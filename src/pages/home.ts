import { PLACES } from './places.ts';
import { campaignsOf, creatorsOf, short, sizeBand, SIZE_WORDS, type ShownCampaign } from '../content/public.ts';
import type { CastingBrief, CastingCreator, Creator } from '../content/types.ts';
import { creatorFilm, filmFiles, player } from './film.ts';
import { Html, html, json, raw } from './html.ts';
import { contactLinks, fill, lookingFor, mailto, media, person, sampleTag, share, shell, site, still, type Page } from './layout.ts';

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen'];
const count = (n: number) => WORDS[n] ?? String(n);

function bar(): Html {
  return html`<header class="bar" data-bar>
    <a class="bar-name" href="#top"><svg class="mark" viewBox="0 0 26 30" aria-hidden="true" data-mark><path d="M2 30V6h22v24z"/><path d="M0 4h26v3H0z"/>${
      Array.from({ length: 12 }, (_, i) => html`<rect x="${5 + (i % 3) * 6}" y="${9 + Math.floor(i / 3) * 5}" width="4" height="3.4"/>`)
    }</svg><span>${person.name}</span></a>
    <nav aria-label="Sections">
      <a href="#campaigns">Campaigns</a><a href="#creators">Creators</a><a href="#casting">Casting call</a><a href="#about">About</a><a href="/quick">Quick version</a>
    </nav>
    <a class="button small" href="#contact">Contact</a>
  </header>`;
}

/** A picture of the street behind the words, for visitors without 3D. Never downloaded by anyone else. */
function scenery(name: string): Html | undefined {
  const wide = still(`${name}-desktop`), tall = still(`${name}-phone`) ?? wide;
  return wide && tall ? html`<picture class="scenery" aria-hidden="true"><source media="(max-aspect-ratio: 4/5)" srcset="${raw(tall)}"><img src="${raw(wide)}" alt="" loading="lazy"></picture>` : undefined;
}

function street(): Html {
  const poster = still('dusk-desktop'), tall = still('dusk-phone');
  const lit = still('street-desktop'), litTall = still('street-phone');
  return html`<section class="street" id="top" data-station="street" aria-label="Introduction">
    ${poster && html`<picture class="poster" aria-hidden="true"><source media="(max-aspect-ratio: 4/5)" srcset="${raw(tall ?? poster)}" data-lit="${raw(litTall ?? lit ?? poster)}"><img src="${raw(poster)}" data-lit="${raw(lit ?? poster)}" alt="" fetchpriority="high"></picture>`}
    <div class="street-words">
      <h1>${person.name}</h1>
      <p class="title">${person.title}, ${person.city}</p>
      <p class="pitch">${person.pitch}</p>
    </div>
    <button class="first-window" type="button" data-first-window hidden><span>Tap the lit window</span></button>
    <div class="street-links">
      <a class="button" href="#campaigns">Meet the campaigns</a>
      <a class="button plain" href="/quick">The quick version</a>
    </div>
  </section>
  <section class="billboard" data-station="billboard" aria-label="What influence is">
    ${scenery('billboard')}
    <p class="strip big"><span>${site.street.statement}</span></p>
    <p class="strip"><span>${site.street.aside}</span></p>
  </section>`;
}

function building(c: ShownCampaign, index: number): Html {
  const id = `c-${c.slug}`;
  const picture = still(c.slug);
  return html`<article class="building${index % 2 ? ' right' : ''}" id="${id}" data-station="${c.slug}" aria-labelledby="${id}-name">
    ${picture && html`<img class="flat-picture" src="${raw(picture)}" alt="${c.buildingAlt}" width="960" height="1200" loading="lazy">`}
    <div class="card" data-campaign="${c.slug}">
      <p class="card-top"><span>${c.brand}</span><span>${c.field}, ${c.year}</span>${sampleTag(c.sample)}</p>
      <h3 id="${id}-name">${c.name}</h3>
      <p class="card-line">${c.line}</p>
      <p class="result"><strong>${c.headline.figure}</strong> ${c.headline.words}</p>
      <p class="role">${c.role}</p>
      <div class="actions">
        <a class="button" href="/campaign/${c.slug}" data-enter>Go inside<span class="unseen">: ${c.name}, the full story</span></a>
        <button class="button plain" type="button" data-play aria-expanded="false" aria-controls="${id}-player" hidden>Play the campaign</button>
      </div>
      <div class="player" id="${id}-player" data-player hidden>
        <p class="week" aria-live="polite"><strong data-week></strong> <span data-week-what></span></p>
        <label class="unseen" for="${id}-time">Time in the campaign</label>
        <input id="${id}-time" type="range" min="0" max="1000" value="0" data-time>
        <div class="player-buttons">
          <button type="button" data-toggle>Pause</button><button type="button" data-reverse>Rewind</button><button type="button" data-close>Close</button>
        </div>
      </div>
      <details><summary>Week by week, in words</summary><ol class="weeks">${c.weeks.map((w) => html`<li><strong>${w.label}.</strong> ${w.what}</li>`)}</ol></details>
    </div>
  </article>`;
}

function campaigns(): Html {
  return html`<section class="campaigns" id="campaigns" aria-labelledby="campaigns-title">
    <div class="opening" data-station="lane">
      <h2 class="strip big" id="campaigns-title"><span>${count(site.campaigns.length)} campaigns, ${count(site.campaigns.length).toLowerCase()} buildings</span></h2>
      <p class="strip"><span>Each light is a person. It only comes on when someone they trust said something.</span></p>
    </div>
    ${site.campaigns.map(building)}
  </section>`;
}

function creatorCard(c: Creator): Html {
  const { files, film } = creatorFilm(c.slug);
  const worked = campaignsOf(c, site.campaigns);
  return html`<article class="resident" id="r-${c.slug}" data-resident="${c.slug}" tabindex="-1">
    <div class="resident-window"><div class="curtain left" aria-hidden="true"></div><div class="curtain right" aria-hidden="true"></div>
      ${player(files, film?.alt ?? `A film by ${c.name}`)}</div>
    <div class="resident-words">
      <h3>${c.name}</h3>
      <p class="resident-top">${c.niche}, from ${c.city} ${sampleTag(c.sample)}</p>
      <p class="best">${c.best}</p>
      <dl><div><dt>Speaks</dt><dd>${c.languages.join(' and ')}</dd></div>
        <div><dt>Followers</dt><dd>${short(c.followers)}</dd></div>
        <div><dt>Average views</dt><dd>${short(c.averageViews)}</dd></div>
        <div><dt>Worked on</dt><dd>${worked.map((w, i) => html`${i > 0 && ', '}<a href="/campaign/${w.slug}">${w.name}</a>`)}</dd></div></dl>
      <a class="back-to-bells" href="#panel">Back to the bells</a>
    </div>
  </article>`;
}

function filter(name: string, label: string, options: [string, string][]): Html {
  return html`<label>${label}<select data-filter="${name}"><option value="">Everyone</option>${options.map(([v, t]) => html`<option value="${v}">${t}</option>`)}</select></label>`;
}

function creators(): Html {
  const unique = (list: string[]) => [...new Set(list)].sort().map((x): [string, string] => [x, x]);
  return html`<section class="bells" id="creators" data-station="bells" aria-labelledby="creators-title">
    <div class="bells-inner">
      <div class="bells-head"><h2 id="creators-title">Ring a bell</h2>
        <p>${count(site.creators.length)} creators I would let choose my dinner, my shirt or my evening. Press one and see who comes to the window.</p></div>
      <div class="intercom" id="panel">
        <div class="filters" data-filters hidden>
          ${filter('niche', 'Subject', unique(site.creators.map((c) => c.niche)))}
          ${filter('language', 'Language', unique(site.creators.flatMap((c) => c.languages)))}
          ${filter('size', 'Followers', Object.entries(SIZE_WORDS))}
        </div>
        <ul class="panel" data-panel>${site.creators.map((c) => html`<li>
          <a class="bell" href="#r-${c.slug}" data-bell="${c.slug}" data-niche="${c.niche}" data-language="${c.languages.join('|')}" data-size="${sizeBand(c.followers)}">
            <span class="plate"><b>${c.name}</b><small>${c.niche}, ${c.city}</small></span><span class="push" aria-hidden="true"></span></a></li>`)}</ul>
        <p class="nobody" data-nobody hidden role="status">Nobody by that description lives here. Try fewer filters.</p>
        <p class="fine">Average views: the last six posts at least a week old, without pinned or boosted ones.</p>
      </div>
      <div class="residents" data-residents aria-live="polite">${site.creators.map(creatorCard)}</div>
    </div>
  </section>`;
}

const WALLS = ['#F4796B', '#FFB27A', '#A9C99A', '#FFD680', '#7FB3B0', '#E9A79A'];
const CLOTHS = ['#123F4A', '#8C3B34', '#3F6B53', '#FFF6E6', '#B4552F'];
const SKINS = ['#8A5A44', '#A06B4F', '#6E4534', '#B07A5A'];
const FACE = '<path fill="SKIN" d="M33 46h14v14q-7 7-14 0z"/><path fill="SKIN" d="M27 32c0-10 6-16 13-16s13 6 13 16c0 12-6 21-13 21s-13-9-13-21z"/><path d="M32.5 34.5q2.5 1.8 5 0M42.5 34.5q2.5 1.8 5 0M37 45q3 2.2 6 0" fill="none" stroke="#1A1D24" stroke-width="1.5" stroke-linecap="round"/>';
const HAIR: Record<CastingCreator['look'], string> = {
  bun: '<circle cx="51" cy="13" r="8" fill="#1A1D24"/><path fill="#1A1D24" d="M25 35c-3-15 5-23 15-23s18 8 15 23c-2-7-5-11-9-13-6 4-14 5-18 4-2 3-3 6-3 9z"/><circle cx="26.5" cy="42" r="2" fill="#FFD680"/><circle cx="53.5" cy="42" r="2" fill="#FFD680"/>',
  short: '<path fill="#1A1D24" d="M26 31c-3-12 5-19 15-19s16 7 13 19c-1-4-3-7-5-8-7 2-14 1-18-1-3 2-4 5-5 9z"/><path d="M30 33h8v5h-8zM42 33h8v5h-8zM38 34.5h4" fill="none" stroke="#FFF6E6" stroke-width="1.6"/>',
  long: '<path fill="#1A1D24" d="M25 36c-1 9-1 18-5 26 5 2 9 1 11-1-3-8-4-16-3-25 3-5 7-9 12-13 3 6 8 9 12 11 1 10 0 19-3 27 3 2 7 2 11 0-4-8-4-17-5-26 1-15-6-23-15-23s-16 8-15 24z"/>',
  cap: '<path fill="#123F4A" d="M25 27c0-10 7-15 15-15s15 5 15 15l9 3c-2 3-8 3-12 2H26z"/><path fill="#1A1D24" d="M26 31h3l-1 7zM52 32h2l-1 6z"/><path d="M33 47q7 5 14 0" fill="none" stroke="#1A1D24" stroke-width="2.6" stroke-linecap="round"/>',
  curls: '<g fill="#1A1D24"><circle cx="28" cy="22" r="8"/><circle cx="37" cy="15" r="8.5"/><circle cx="47" cy="16" r="8.5"/><circle cx="54" cy="25" r="8"/><circle cx="24" cy="32" r="6.5"/><circle cx="56" cy="35" r="7"/><circle cx="23" cy="41" r="6"/><circle cx="57" cy="45" r="6"/></g>',
  grey: '<circle cx="40" cy="9" r="7" fill="#D9D2C4"/><path fill="#D9D2C4" d="M25 34c-3-14 5-22 15-22s18 8 15 22c-2-6-7-11-15-13-8 2-13 7-15 13z"/><path d="M29 32h9v6h-9zM42 32h9v6h-9zM38 34h4" fill="none" stroke="#1A1D24" stroke-width="1.5"/>',
  plait: '<path fill="#1A1D24" d="M25 35c-3-15 5-23 15-23s18 8 15 23c-2-6-7-11-15-13-8 2-13 7-15 13z"/><path fill="#1A1D24" d="M53 34c5 5 4 9 2 13 4 4 3 9 1 12 3 4 2 9-1 13-5-3-5-8-3-12-3-4-2-8 0-12-3-5-2-10 1-14z"/><circle cx="40" cy="26.5" r="1.8" fill="#8C3B34"/>',
  beard: '<path fill="#1A1D24" d="M26 30c-3-11 5-18 15-18s16 7 13 18c-2-5-5-7-9-8-6 2-12 1-15 0-2 2-3 5-4 8z"/><path fill="#1A1D24" d="M27 36c0 12 5 20 13 20s13-8 13-20c-3 6-7 7-13 6.5-6 .5-10-.5-13-6.5z"/><path d="M37 47h6" stroke="#B07A5A" stroke-width="2" stroke-linecap="round"/>',
  scarf: '<path fill="#F4796B" d="M22 40c-2-18 6-29 18-29s20 11 18 29c-1 9-6 17-9 22H31c-3-5-8-13-9-22zm6-6c0 10 5 19 12 19s12-9 12-19-5-15-12-15-12 5-12 15z"/>',
  two: '',
  screen: '',
};

/** A small drawn portrait. Accounts that are not a person get a phone on a tripod instead. */
function head(id: string, look: CastingCreator['look']): Html {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const pick = (list: string[], shift: number): string => list[(h >>> shift) % list.length]!;
  const body = (x: string, cloth: string): string => `<path fill="${cloth}" d="M${x}80c1-15 12-22 28-22s27 7 28 22z"/>`;
  const wall = pick(WALLS, 2);
  let art: string;
  if (look === 'screen') art = '<path d="M40 54 24 80M40 54l16 26M40 54v26" stroke="#1A1D24" stroke-width="3" stroke-linecap="round"/><rect x="27" y="10" width="26" height="45" rx="4" fill="#1A1D24"/><rect x="30" y="14" width="20" height="36" rx="1.5" fill="#FFF6E6"/><path fill="#F4796B" d="M30 38q10-12 20-3v15H30z"/><circle cx="43" cy="24" r="4" fill="#FFD680"/>';
  else if (look === 'two') art = `<g transform="translate(-13 9) scale(.86)">${body('12 ', '#123F4A')}${FACE.replaceAll('SKIN', SKINS[0]!)}${HAIR.plait}</g><g transform="translate(24 12) scale(.86)">${body('12 ', '#FFF6E6')}${FACE.replaceAll('SKIN', SKINS[1]!)}${HAIR.bun}</g>`;
  else art = `${body('12 ', CLOTHS.filter((c) => c !== wall)[(h >>> 5) % 5] ?? '#123F4A')}${FACE.replaceAll('SKIN', pick(SKINS, 13))}${HAIR[look]}`;
  return html`<svg class="head" viewBox="0 0 80 80" aria-hidden="true"><path fill="${wall}" d="M0 0h80v80H0z"/>${new Html(art)}</svg>`;
}

function brief(b: CastingBrief, index: number): Html {
  const byId = (id: string) => b.creators.find((c) => c.id === id)!;
  return html`<div class="brief" id="brief-${b.id}" data-brief="${b.id}"${index > 0 && raw(' data-later')}>
    <div class="memo">
      <h3>${b.title}</h3>${sampleTag(b.sample)}
      <dl><div><dt>From</dt><dd>${b.client}</dd></div><div><dt>Wants to</dt><dd>${b.goal}</dd></div><div><dt>Reach</dt><dd>${b.audience}</dd></div><div><dt>Has</dt><dd>${b.budget}</dd></div></dl>
      <p class="catch">${b.catch}</p>
    </div>
    <form data-casting>
      <fieldset><legend>Pick three. There is no score.</legend>
      <div class="lineup">${b.creators.map((c) => html`<div class="candidate">
        <input type="checkbox" id="${b.id}-${c.id}" name="pick" value="${c.id}">
        <label for="${b.id}-${c.id}">${head(b.id + c.id, c.look)}
          <span class="candidate-name"><b>${c.name}</b><span>${c.what}</span></span>
          <span class="facts"><span><b>${short(c.followers)}</b> followers</span><span><b>${short(c.averageViews)}</b> average views</span></span>
          <span class="more"><span><i>Who watches</i> ${c.audience}</span><span><i>Comments</i> ${c.comments}</span><span><i>Ads</i> ${c.ads}</span></span>
        </label></div>`)}</div></fieldset>
      <p class="tally" data-tally role="status" hidden></p>
      <button class="button" type="submit" data-reveal>Here’s who I’d call</button>
    </form>
    <div class="answer" data-answer tabindex="-1">
      <h4>Here’s who I’d call</h4>
      <ol class="calls">${b.mine.map((m) => html`<li>${head(b.id + m.id, byId(m.id).look)}<div><h5>${byId(m.id).name}</h5><p>${m.why}</p></div></li>`)}</ol>
      <div class="mistake"><h4>The tempting mistake: ${byId(b.mistake.id).name}</h4><p>${b.mistake.why}</p></div>
      <div class="yours" data-yours hidden><h4>About your three</h4><ul></ul></div>
      <details class="everyone"><summary>What I would say about all eight</summary><dl>${b.creators.map((c) => html`<div data-note="${c.id}"><dt>${c.name}</dt><dd>${c.note}</dd></div>`)}</dl></details>
      <p class="closing">${b.closing}</p>
    </div>
  </div>`;
}

function casting(): Html {
  return html`<section class="casting" id="casting" data-station="casting" aria-labelledby="casting-title">
    <div class="threshold" aria-hidden="true"><i></i></div>
    <div class="paper" data-slide>
      <div class="paper-head"><h2 id="casting-title">The casting call</h2><p>${site.casting.intro}</p></div>
      <div class="brief-tabs" data-tabs hidden>${site.casting.briefs.map((b, i) => html`<button type="button" data-tab="${b.id}" aria-pressed="${i === 0 ? 'true' : 'false'}">${b.title}</button>`)}</div>
      ${site.casting.briefs.map(brief)}
    </div>
  </section>`;
}

function rules(): Html {
  return html`<section class="lobby" id="rules" data-station="lobby" aria-labelledby="rules-title">
    <div class="notice"><div class="notice-paper">
      <h2 id="rules-title">House rules</h2>
      <p class="notice-sub">For everyone who works in this building, starting with me.</p>
      <ol>${site.rules.map((r) => html`<li><b>${r.rule}</b> <span>${r.because}</span></li>`)}</ol>
      ${sampleTag(site.rules.some((r) => r.sample))}
    </div></div>
    <div class="post">
      <h3>What comes in the post</h3>
      <div class="letterboxes">${site.services.map((s) => html`<details class="letterbox" name="post"><summary><span class="slot" aria-hidden="true"></span><span class="label">${s.name}</span></summary>
        <div class="letter"><p>${s.what}</p><p><b>You get:</b> ${s.get}</p></div></details>`)}</div>
    </div>
  </section>`;
}

function about(): Html {
  const a = site.about;
  const picture = still('flat');
  return html`<section class="flat" id="about" aria-labelledby="about-title">
    <div class="flat-view" data-station="flat">
      ${picture && html`<img class="flat-picture" src="${raw(picture)}" alt="A cutaway view into a small, warm flat with a cat, a radio, a wall of notes, a plant, steel tins and a notebook." width="1200" height="1000" loading="lazy">`}
      <div class="hotspots" data-hotspots>${a.objects.map((o) => html`<button type="button" class="hotspot" data-object="${o.id}" style="left:${PLACES[o.id]?.[0] ?? 50}%;top:${PLACES[o.id]?.[1] ?? 50}%" aria-pressed="false"><span>${o.name}</span></button>`)}</div>
      <div class="story" data-story aria-live="polite"><p>Six things in here have a story. Tap one.</p></div>
    </div>
    <div class="me">
      <div class="me-inner">
      <h2 id="about-title">My place</h2>
      ${media.portrait && html`<img class="portrait" src="${raw(media.portrait)}" alt="${a.portraitAlt}" width="640" height="800" loading="lazy">`}
      <div class="bio">${a.bio.map((p) => html`<p>${p}</p>`)}<p>Open to ${lookingFor}. ${sampleTag(a.sample)}</p></div>
      <ul class="object-stories">${a.objects.map((o) => html`<li data-object-story="${o.id}"><b>${o.name}.</b> ${o.story}</li>`)}</ul>
      <div class="before"><h3>Before this</h3><ol class="timeline">${a.timeline.map((t) => html`<li><span>${t.when}</span><b>${t.what}</b><em>${t.learned}</em></li>`)}</ol></div>
      <div class="kit"><h3>Industries</h3><p>${a.industries.join(', ')}</p><h3>Tools</h3><p>${a.tools.join(', ')}</p></div>
      </div>
    </div>
  </section>`;
}

function voices(): Html | false {
  return site.testimonials.length > 0 && html`<section class="voices" aria-labelledby="voices-title"><h2 id="voices-title">What the neighbours say</h2>
    ${site.testimonials.map((t) => html`<figure><blockquote>${t.quote}</blockquote><figcaption>${t.name}, ${t.role}</figcaption></figure>`)}</section>`;
}

function door(): Html {
  return html`<section class="door" id="contact" data-station="door" aria-labelledby="contact-title">
    ${scenery('dawn')}
    <div class="door-space"><button class="knock" type="button" data-knock hidden>Knock</button></div>
    <div class="doorstep">
      <h2 id="contact-title">Knock, or just write</h2>
      <p class="door-line">${site.contact.line}</p>
      <form data-contact>
        <fieldset><legend>What brings you here?</legend><div class="reasons">${site.contact.reasons.map((r, i) => html`<label><input type="radio" name="reason" value="${r.id}"${i === 0 && raw(' checked')} data-href="${raw(mailto(fill(r.subject), fill(r.body)))}"><span>${r.label}</span></label>`)}</div></fieldset>
        <a class="button" data-write href="${raw(mailto(fill(site.contact.reasons[0]!.subject), fill(site.contact.reasons[0]!.body)))}">Write the email</a>
      </form>
      ${contactLinks()}
      <p class="fine">Open to ${lookingFor}. In a hurry? <a href="/quick">The quick version</a> fits on one page.</p>
    </div>
  </section>`;
}

export function home(): Page {
  const data = {
    name: person.name, boards: site.street.boards,
    campaigns: site.campaigns.map((c) => ({
      slug: c.slug, confidential: c.confidential, weeks: c.weeks, creators: creatorsOf(site, c).map((x) => x.slug), total: c.creatorsTotal,
      films: c.story.films.map((f) => ({ creator: f.creator, ...filmFiles(c.slug, f.file) })),
    })),
  };
  const phone = still('dusk-phone');
  const desktop = still('dusk-desktop');
  return shell({
    path: '/', title: `${person.name}, ${person.title}`, description: `${person.pitch} ${person.summary}`,
    image: share('home'), imageAlt: `A miniature apartment building at dusk whose lit windows spell ${person.name}.`,
    bodyClass: 'home', style: 'home', entry: 'home',
    head: html`${phone && html`<link rel="preload" as="image" href="${raw(phone)}" media="(max-aspect-ratio: 4/5)" fetchpriority="high">`}${desktop && html`<link rel="preload" as="image" href="${raw(desktop)}" media="(min-aspect-ratio: 4/5)" fetchpriority="high">`}`,
    body: html`<div class="stage" aria-hidden="true" data-stage></div>
    ${bar()}
    <main id="main">${street()}${campaigns()}${creators()}${casting()}${rules()}${about()}${voices()}${door()}</main>
    <footer><p>${person.name}, ${person.city}. ${person.pitch}</p><p><button type="button" class="text-button" data-sound aria-pressed="false" hidden>Turn the street sounds on</button></p></footer>
    <script type="application/json" id="data">${json(data)}</script>`,
  });
}
