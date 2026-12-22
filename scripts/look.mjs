/**
 * node scripts/look.mjs <plot> [name] [zoom=x,y,w,h in 0..1] [query]: one clean picture of one building at .shots/<name>.jpg.
 * query can hold hour=0..1 and share=0..1 (how much of the campaign has been told).
 */
import { launch, open } from './browser.mjs';
const [plot, name = plot, zoom = '', query = ''] = process.argv.slice(2), [x, y, w, h] = zoom ? zoom.split(',').map(Number) : [0, 0, 1, 1];
const browser = await launch();
try {
  const page = await open(browser, 'desktop', { viewport: { width: 1000, height: 1000 }, deviceScaleFactor: zoom ? 2 : 1 });
  await page.goto(`${process.env.BASE ?? 'http://127.0.0.1:5170'}/?still=${plot}&${query}`, { waitUntil: 'load' });
  await page.waitForSelector('[data-still=ready]', { state: 'attached', timeout: 25000 }).catch(async () => { throw new Error(['Nothing was drawn.', ...new Set(page.problems), JSON.stringify(await page.evaluate(() => ({ ...document.querySelector('[data-stage]')?.dataset, html: document.documentElement.className })))].join('\n')); });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `.shots/${name}.jpg`, type: 'jpeg', quality: 88, clip: { x: x * 1000, y: y * 1000, width: w * 1000, height: h * 1000 } });
  if (page.problems.length) console.log([...new Set(page.problems)].join('\n'));
} finally { await browser.close(); }
