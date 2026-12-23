import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { site } from '../../src/content/site.ts';

const routes = ['/?flat', '/quick', ...site.campaigns.map((c) => `/campaign/${c.slug}`)];

for (const route of routes) {
  test(`${route} is sound, accessible and fits the screen`, async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(route);
    await expect(page.locator('h1')).toHaveCount(1);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(wide).toBeLessThanOrEqual(0);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 4).join(' | ')}`)).toEqual([]);
    expect(problems).toEqual([]);
  });
}

test('every page has its own link preview', async ({ request }) => {
  const seen = new Set<string>();
  for (const c of site.campaigns) {
    const html = await (await request.get(`/campaign/${c.slug}`)).text();
    const image = /property="og:image" content="([^"]+)"/.exec(html)?.[1] ?? '';
    seen.add(image);
    const file = await request.get(new URL(image).pathname);
    expect(file.headers()['content-type']).toContain('image/jpeg');
  }
  expect(seen.size).toBe(site.campaigns.length);
});

test('the confidential client is nowhere in what is published', async ({ request }) => {
  const secret = site.campaigns.filter((c) => c.confidential);
  const home = await (await request.get('/')).text();
  const scripts = [...home.matchAll(/(?:src|href)="(\/assets\/[^"]+\.js)"/g)].map((m) => m[1]!);
  const pages = [home, ...(await Promise.all([...scripts, '/quick', ...secret.map((c) => `/campaign/${c.slug}`)].map(async (u) => (await request.get(u)).text())))];
  for (const c of secret) for (const text of pages) expect(text).not.toContain(c.brand);
});

test('a wrong address gets a kind answer', async ({ page }) => {
  const response = await page.goto('/campaign/nothing-here');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('link', { name: 'Back to the street' })).toBeVisible();
});

test('the quick version never loads 3D and prints on one page', async ({ page }, info) => {
  const files: string[] = [];
  page.on('request', (r) => files.push(r.url()));
  await page.goto('/quick', { waitUntil: 'networkidle' });
  const scripts = await Promise.all(files.filter((f) => f.endsWith('.js')).map(async (f) => (await page.request.get(f)).text()));
  expect(scripts.join('')).not.toContain('WebGLRenderer');
  expect(scripts.join('').length).toBeLessThan(5000);
  if (info.project.name === 'desktop') {
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    expect(pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g)).toHaveLength(1);
  }
});

test('the lift follows you and takes you to a floor', async ({ page }) => {
  await page.goto('/campaign/four-oclock-face');
  await page.locator('#ground').scrollIntoViewIfNeeded();
  await page.evaluate(() => document.querySelector('#results')?.scrollIntoView({ behavior: 'instant' }));
  await expect(page.locator('[data-to="5"]')).toHaveAttribute('aria-current', 'true');
  await page.locator('[data-to="G"]').click();
  await expect(page.locator('[data-to="G"]')).toHaveAttribute('aria-current', 'true');
});

test('a case study loads one building picture, beside the words on desktop and above them on phones', async ({ page }, info) => {
  const phone = info.project.name === 'phone', got: string[] = [];
  page.on('request', (r) => { if (r.url().includes('/stills/')) got.push(new URL(r.url()).pathname); });
  await page.goto('/campaign/nine-doors');
  await page.waitForLoadState('networkidle');
  expect([...new Set(got)]).toEqual([phone ? '/stills/nine-doors-small.webp' : '/stills/nine-doors.webp']);
  const picture = (await page.locator('.doorway-picture').boundingBox())!, words = (await page.locator('.doorway-words').boundingBox())!;
  if (phone) expect(picture.y).toBeLessThan(words.y);
  else expect(picture.x).toBeGreaterThanOrEqual(words.x + words.width - 1);
});
