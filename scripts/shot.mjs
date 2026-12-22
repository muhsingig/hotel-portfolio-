/**
 * node scripts/shot.mjs <url> <out-prefix> [sizes=phone,desktop] [js to run first] [wait ms]
 * Saves <out-prefix>-<size>.jpg. Prints page errors.
 */
import { launch, open } from './browser.mjs';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const [url, out, sizes = 'phone,desktop', js = '', wait = '1200'] = process.argv.slice(2);
mkdirSync(dirname(out), { recursive: true });
const browser = await launch();
await Promise.all(sizes.split(',').map(async (size) => {
  const page = await open(browser, size, size === 'desktop' ? {} : { deviceScaleFactor: 2 });
  await page.goto(url, { waitUntil: 'load' });
  if (js) { await page.waitForTimeout(800); await page.evaluate(js); }
  await page.waitForTimeout(+wait);
  await page.screenshot({ path: `${out}-${size}.jpg`, type: 'jpeg', quality: 85 });
  if (page.problems.length) console.log(size, page.problems.join('\n'));
}));
await browser.close();
