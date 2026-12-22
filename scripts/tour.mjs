/**
 * node scripts/tour.mjs <base url> <out folder> <size> <path> [selector,selector...]
 * Screenshots a page with each selector scrolled to the top. "#id@0.5" adds half a screen.
 */
import { mkdirSync } from 'node:fs';
import { launch, open } from './browser.mjs';
const [base, out, size, path = '/', list = ''] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await launch();
const page = await open(browser, size, size === 'desktop' ? {} : { deviceScaleFactor: 1.5 });
await page.goto(base + path, { waitUntil: 'load' });
await page.waitForTimeout(+(process.env.WAIT ?? 1200));
for (const item of list ? list.split(',') : ['body']) {
  const [selector, offset = '0'] = item.split('@');
  await page.evaluate(([s, o]) => { const e = document.querySelector(s); window.scrollTo({ top: e.getBoundingClientRect().top + scrollY + o * innerHeight, behavior: 'instant' }); }, [selector, +offset]);
  await page.waitForTimeout(+(process.env.PAUSE ?? 900));
  await page.screenshot({ path: `${out}/${size}-${item.replace(/[^\w-]/g, '')}.jpg`, type: 'jpeg', quality: 80 });
}
console.log(JSON.stringify(await page.evaluate(() => ({ ...document.querySelector('[data-stage]')?.dataset, scene: document.documentElement.className }))));
if (page.problems.length) console.log([...new Set(page.problems)].join('\n'));
await browser.close();
