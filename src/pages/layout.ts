import { site as content } from '../content/site.ts';
import { publicSite } from '../content/public.ts';
import media from 'virtual:media';
import { html, json, raw, type Html } from './html.ts';

export const site = publicSite(content);
export const person = site.person;
export { media };

export interface Page { status: number; html: string; style: string; entry?: string }

export interface Shell {
  path: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  body: Html;
  bodyClass: string;
  head?: Html;
  style: string;
  entry?: string;
  status?: number;
  noindex?: boolean;
}

export function shell(p: Shell): Page {
  const url = site.url + p.path;
  const links = [person.linkedin, person.instagram].filter((l) => l.startsWith('http'));
  const who = {
    '@context': 'https://schema.org', '@type': 'Person', name: person.name, jobTitle: person.title,
    description: person.pitch, url: site.url, address: { '@type': 'PostalAddress', addressLocality: person.city },
    ...(links.length ? { sameAs: links } : {}),
  };
  const page = html`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${p.title}</title>
<meta name="description" content="${p.description}">
${p.noindex ? html`<meta name="robots" content="noindex">` : html`<link rel="canonical" href="${raw(url)}">`}
<meta name="theme-color" content="#123F4A">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${person.name}">
<meta property="og:title" content="${p.title}">
<meta property="og:description" content="${p.description}">
<meta property="og:url" content="${raw(url)}">
<meta property="og:image" content="${raw(site.url + p.image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${p.imageAlt}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/shrikhand.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/albert.woff2" as="font" type="font/woff2" crossorigin>
${p.head}
<script type="application/ld+json">${json(who)}</script>
<!--assets-->
</head>
<body class="${p.bodyClass}">
<a class="skip" href="#main">Skip to the content</a>
${p.body}
</body>
</html>`;
  return { status: p.status ?? 200, html: page.text, style: p.style, entry: p.entry };
}

/** The small tag that stays on an item until it is replaced with real work. */
export const sampleTag = (sample: boolean): Html | false =>
  sample && html`<span class="sample" title="Invented for this website. To be replaced with real work.">Sample</span>`;

export const lookingFor =
  person.lookingFor === 'both' ? 'full-time roles and freelance projects'
  : person.lookingFor === 'full-time' ? 'full-time roles' : 'freelance projects';

export const mailto = (subject = '', body = ''): string => {
  const query = [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`].filter(Boolean);
  return `mailto:${person.email}${query.length ? `?${query.join('&')}` : ''}`;
};

export const fill = (text: string): string =>
  text.replaceAll('{name}', person.name).replaceAll('{first}', person.name.split(' ')[0] ?? person.name);

/** Email, LinkedIn, Instagram and WhatsApp as ordinary links. */
export function contactLinks(): Html {
  const list: [string, string, string][] = [
    ['Email', person.email, `mailto:${person.email}`],
    ['LinkedIn', 'LinkedIn', person.linkedin],
    ['Instagram', 'Instagram', person.instagram],
  ];
  if (person.whatsapp) list.push(['WhatsApp', 'WhatsApp', `https://wa.me/${person.whatsapp.replace(/\D/g, '')}`]);
  return html`<ul class="links">${list
    .filter(([, , href]) => href)
    .map(([, text, href]) => href === '#'
      // Still the placeholder from site.ts. It must not throw people back to the top of the page.
      ? html`<li><a role="link" aria-disabled="true" title="This link has not been added yet">${text}</a></li>`
      : html`<li><a href="${raw(href)}"${href.startsWith('http') && raw(' rel=noopener')}>${text}</a></li>`)}</ul>`;
}

const versioned = (path: string): string => path;
export const still = (name: string): string | undefined =>
  ['webp', 'jpg'].map((x) => `/stills/${name}.${x}`).filter((f) => media.files.includes(f)).map(versioned)[0];
export const share = (name: string): string => `/og/${name}.jpg`;
