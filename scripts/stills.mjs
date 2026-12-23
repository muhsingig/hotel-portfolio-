/**
 * node scripts/stills.mjs [name ...]: photographs the real 3D street for the places that show a flat picture:
 * the first paint, the case studies, the version without WebGL and the share images.
 * Names: street, billboard, dawn, flat, og-home, a campaign slug. Without names it makes everything. Needs the dev server (npm run dev).
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from './browser.mjs';

const root = join(import.meta.dirname, '..'), base = process.env.BASE ?? 'http://127.0.0.1:5173', want = process.argv.slice(2);
const [{ publicSite }, content] = await Promise.all([import('../src/content/public.ts'), import('../src/content/site.ts')]);
const site = publicSite(content.site);
const slugs = site.campaigns.map((c) => c.slug), wanted = (n) => !want.length || want.includes(n);
for (const d of ['stills', 'og']) mkdirSync(join(root, 'public', d), { recursive: true });
const file = (p) => join(root, 'public', p), font = (f) => `data:font/woff2;base64,${readFileSync(file(`fonts/${f}`)).toString('base64')}`;
const kb = (b) => `${Math.round(b.length / 1024)} KB`;

const browser = await launch();
/** One photograph of the street, as PNG bytes. */
async function shoot(plot, width, height, scale, query = '') {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale }), page = await context.newPage();
  await page.routeWebSocket(/.*/, () => {});
  await page.goto(`${base}/?still=${plot}${query}`, { waitUntil: 'load' });
  await page.waitForSelector('[data-still=ready]', { state: 'attached', timeout: 45000 });
  await page.addStyleTag({ content: '.bar { visibility: hidden !important; }' }); // only the street belongs in the picture
  await page.waitForTimeout(900); // the films' own stills fade in
  const png = await page.screenshot({ type: 'png' }), places = await page.getAttribute('[data-stage]', 'data-places');
  await context.close();
  return { png, places };
}
const lab = await browser.newPage();
/** PNG in, smaller picture out. */
const pack = async (png, type, quality, width = 0) => Buffer.from(await lab.evaluate(async ([d, t, q, w]) => {
  const i = new Image(); i.src = `data:image/png;base64,${d}`; await i.decode();
  const c = document.createElement('canvas'); c.width = w || i.naturalWidth; c.height = Math.round((c.width * i.naturalHeight) / i.naturalWidth);
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height);
  return c.toDataURL(t, q).split(',')[1];
}, [png.toString('base64'), type, quality, width]), 'base64');
const esc = (s) => String(s).replace(/(\w)'(\w)/g, '$1’$2').replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** A share image: the photograph with words on cut paper, 1200 by 630. */
async function card(name, png, title, line, width = 530, top = 50) {
  await lab.setViewportSize({ width: 1200, height: 630 });
  await lab.setContent(`<style>@font-face{font-family:S;src:url(${font('shrikhand.woff2')})}@font-face{font-family:A;src:url(${font('albert.woff2')});font-weight:100 900}
    body{margin:0;width:1200px;height:630px;background:url(data:image/png;base64,${png.toString('base64')}) center/cover;font-family:A;color:#1A1D24}
    div{position:absolute;left:56px;top:${top}%;transform:translateY(-50%);width:${width}px}
    h1{font:400 66px/1.32 S;margin:0 0 18px}p{font-size:30px;line-height:1.55;font-weight:550;margin:0}
    span{background:#FFF6E6;box-decoration-break:clone;-webkit-box-decoration-break:clone;padding:5px 16px}p span{padding:5px 14px}</style>
    <div><h1><span>${esc(title)}</span></h1><p><span>${esc(line)}</span></p></div>`);
  await lab.evaluate(() => document.fonts.ready);
  const jpg = await lab.screenshot({ type: 'jpeg', quality: 86 });
  writeFileSync(file(`og/${name}.jpg`), jpg); console.log(`og/${name}.jpg`, kb(jpg));
}

try {
  // Two of each: one lit window for the first paint, the whole name for visitors without 3D.
  if (wanted('street')) for (const [n, w, h, s, q] of [['street-phone', 412, 892, 2, ''], ['street-desktop', 1600, 1000, 1, ''], ['dusk-phone', 412, 892, 2, '&dark'], ['dusk-desktop', 1600, 1000, 1, '&dark']]) {
    const { png } = await shoot('street', w, h, s, q), out = await pack(png, 'image/webp', n.endsWith('phone') ? 0.68 : 0.74);
    writeFileSync(file(`stills/${n}.webp`), out); console.log(`stills/${n}.webp`, kb(out));
  }
  for (const n of ['billboard', 'dawn']) if (wanted(n)) for (const [k, w, h, s] of [['phone', 412, 760, 1.6], ['desktop', 1600, 1000, 1]]) {
    const { png } = await shoot(n, w, h, s), out = await pack(png, 'image/webp', 0.74);
    writeFileSync(file(`stills/${n}-${k}.webp`), out); console.log(`stills/${n}-${k}.webp`, kb(out));
  }
  if (wanted('flat')) {
    const { png, places } = await shoot('flat', 1200, 1000, 1), out = await pack(png, 'image/webp', 0.8);
    writeFileSync(file('stills/flat.webp'), out); console.log('stills/flat.webp', kb(out));
    writeFileSync(join(root, 'src/pages/places.ts'), `/** Where the six objects are in stills/flat.webp, in percent. Written by scripts/stills.mjs. */\nexport const PLACES: Record<string, [number, number]> = ${places};\n`);
  }
  for (const slug of slugs) if (wanted(slug)) {
    const c = site.campaigns.find((x) => x.slug === slug);
    const { png } = await shoot(slug, 960, 1200, 1), out = await pack(png, 'image/webp', 0.8);
    writeFileSync(file(`stills/${slug}-small.webp`), await pack(png, 'image/webp', 0.72, 640)); // for phones
    writeFileSync(file(`stills/${slug}.webp`), out); console.log(`stills/${slug}.webp`, kb(out));
    await card(slug, (await shoot(slug, 1200, 630, 1.5, '&side=right')).png, c.name, `${c.headline.figure} ${c.headline.words}`);
  }
  if (wanted('og-home')) await card('home', (await shoot('street', 1200, 630, 1.5, '&hour=0.12')).png, site.person.name, `${site.person.title}, ${site.person.city}`, 420, 36);
} finally { await browser.close(); }
