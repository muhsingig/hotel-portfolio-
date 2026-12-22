/** Opens a real, GPU-backed Chrome so that WebGL screenshots and timings are honest. */
import { chromium } from '@playwright/test';
export const launch = () =>
  chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--hide-scrollbars'],
  });
export const SIZES = { phone: [390, 844, 3, true], tablet: [768, 1024, 2, true], desktop: [1440, 900, 1, false] };
export async function open(browser, size, extra = {}) {
  const [width, height, deviceScaleFactor, touch] = SIZES[size];
  const context = await browser.newContext({
    viewport: { width, height }, deviceScaleFactor, hasTouch: touch, isMobile: touch, ...extra,
  });
  const page = await context.newPage();
  // Other people may be saving files. Do not let the dev server reload the page half way through a picture.
  await page.routeWebSocket(/.*/, () => {});
  page.problems = [];
  page.on('pageerror', (e) => page.problems.push('error: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') page.problems.push(m.type() + ': ' + m.text().slice(0, 1500)); });
  return page;
}
