import { expect, test, type Page } from '@playwright/test';
import { site } from '../../src/content/site.ts';

const lit = (page: Page) => page.locator('[data-stage]').getAttribute('data-lit').then(Number);
const arrive = async (page: Page, path = '/') => {
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  await page.goto(path);
  await expect(page.locator('html')).toHaveClass(/has-scene/, { timeout: 25_000 });
  return problems;
};
const to = (page: Page, selector: string) => page.evaluate((s) => document.querySelector(s)?.scrollIntoView({ behavior: 'instant', block: 'center' }), selector);

test('the name is text from the start, before any 3D', async ({ page }) => {
  await page.route('**/*.js', (r) => r.abort());
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(site.person.name);
  await expect(page.getByRole('link', { name: 'Meet the campaigns' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'The quick version' }).first()).toBeVisible();
});

test('the light spreads by itself, and more is lit the further you go', async ({ page }) => {
  const problems = await arrive(page);
  const start = await lit(page);
  await expect.poll(() => lit(page), { timeout: 15_000 }).toBeGreaterThan(start);
  const readings = [await lit(page)];
  for (const s of ['#c-one-shirt-five-tuesdays', '#c-nine-doors', '#about', '#contact']) {
    await to(page, s);
    await page.waitForTimeout(1200);
    readings.push(await lit(page));
  }
  expect(readings).toEqual([...readings].sort((a, b) => a - b));
  expect(readings.at(-1)).toBeGreaterThan(readings[0]!);
  await to(page, '[data-knock]');
  await page.locator('[data-knock]').click();
  await expect.poll(() => lit(page), { timeout: 12_000 }).toBe(1);
  expect(problems).toEqual([]);
});

test('a campaign plays, pauses, rewinds and can be dragged', async ({ page }) => {
  await arrive(page);
  const card = page.locator('[data-campaign="four-oclock-face"]');
  await to(page, '#c-four-oclock-face .card');
  await card.getByRole('button', { name: 'Play the campaign' }).click();
  const slider = card.getByRole('slider');
  await expect.poll(async () => +(await slider.inputValue()), { timeout: 15_000 }).toBeGreaterThan(150);
  await expect(card.locator('[data-week]')).toContainText('Week');
  await card.getByRole('button', { name: 'Pause' }).click();
  const held = +(await slider.inputValue());
  await page.waitForTimeout(500);
  expect(+(await slider.inputValue())).toBe(held);
  await card.getByRole('button', { name: 'Rewind' }).click();
  await expect.poll(async () => +(await slider.inputValue()), { timeout: 15_000 }).toBeLessThan(held);
  await slider.fill('900');
  await expect(card.locator('[data-week]')).toContainText('5 and 6');
  await expect(card.getByRole('link', { name: 'Go inside', exact: true })).toHaveAttribute('href', '/campaign/four-oclock-face');
  await card.getByRole('button', { name: 'Close' }).click();
  await expect(card.getByRole('link', { name: /Go inside/ })).toBeVisible();
});

test('going inside opens the case study', async ({ page }) => {
  await arrive(page);
  await to(page, '#c-four-oclock-face .card');
  await page.locator('#c-four-oclock-face .actions [data-enter]').click();
  await expect(page).toHaveURL(/campaign\/four-oclock-face/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Four O');
});

test('bells: ring, filter, and nobody home', async ({ page }) => {
  await page.goto('/?flat');
  await page.locator('[data-bell="devika-naik"]').click();
  await expect(page.locator('#r-devika-naik')).toBeVisible();
  await expect(page.locator('.resident:visible')).toHaveCount(1);
  await page.getByRole('combobox', { name: 'Subject' }).selectOption('Food');
  await expect(page.locator('[data-bell]:visible')).toHaveCount(3);
  await page.getByRole('combobox', { name: 'Language' }).selectOption('Mizo');
  await expect(page.locator('[data-nobody]')).toBeVisible();
});

test('the casting call works with a keyboard and gives an answer', async ({ page }) => {
  await page.goto('/?flat');
  await page.getByRole('button', { name: 'The night bus' }).click();
  const brief = page.locator('#brief-night-bus');
  for (const id of ['rhea', 'amma', 'sixty']) { await brief.locator(`#night-bus-${id}`).focus(); await page.keyboard.press('Space'); }
  await expect(brief.locator('#night-bus-arjun')).toBeDisabled();
  await brief.getByRole('button', { name: /call/ }).focus();
  await page.keyboard.press('Enter');
  await expect(brief.locator('.calls li')).toHaveCount(3);
  await expect(brief.locator('.calls')).toBeVisible();
  await expect(brief.locator('[data-yours] li')).toHaveCount(3);
  await expect(brief.locator('.mistake')).toContainText('Safe Streets Daily');
});

test('contact: the email changes with the reason, and the links need no knocking', async ({ page }) => {
  await page.goto('/?flat');
  const write = page.locator('[data-write]');
  const before = await write.getAttribute('href');
  await page.locator('.reasons label', { hasText: 'A role to fill' }).click();
  const after = await write.getAttribute('href');
  expect(after).not.toBe(before);
  expect(decodeURIComponent(after!)).toContain(`Hello ${site.person.name.split(' ')[0]}`);
  await expect(page.locator('.doorstep .links a').first()).toBeVisible();
});

test('never more films at once than allowed, and the page always scrolls', async ({ page }, info) => {
  await arrive(page);
  const limit = info.project.name === 'phone' ? 1 : 3;
  let last = -1;
  for (let i = 0; i < 26; i++) {
    await page.mouse.move(200, 420);
    await page.mouse.wheel(0, 900);
    // A slow machine may answer late, but every turn of the wheel must move the page.
    const from = last;
    await page.waitForFunction((y) => scrollY > y || scrollY + innerHeight >= document.documentElement.scrollHeight - 4, from, { timeout: 3000 });
    await page.waitForTimeout(260);
    const now = await page.evaluate(() => ({ y: scrollY, end: scrollY + innerHeight >= document.documentElement.scrollHeight - 4, playing: [...document.querySelectorAll('video')].filter((v) => !v.paused).length + Number(document.querySelector<HTMLElement>('[data-stage]')?.dataset['films'] ?? 0) }));
    expect(now.playing).toBeLessThanOrEqual(limit);
    if (!now.end) expect(now.y).toBeGreaterThan(last);
    last = now.y;
  }
});

test('reduced motion: scenes are already lit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await arrive(page);
  expect(await lit(page)).toBeGreaterThan(0.1);
  await expect(page.locator('[data-first-window]')).toBeHidden();
});

test('without WebGL everything is still there', async ({ page }) => {
  await page.goto('/?flat');
  await expect(page.locator('html')).toHaveClass(/no-scene/);
  for (const id of ['campaigns', 'creators', 'casting', 'rules', 'about', 'contact']) await expect(page.locator(`#${id}`)).toBeVisible();
  await expect(page.locator('.building .flat-picture')).toHaveCount(6);
  await expect(page.locator('.building .flat-picture').first()).toBeVisible();
});

test('a browser that cannot draw 3D gets the pictures', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext as (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) => unknown;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) { return kind.startsWith('webgl') ? null : real.call(this, kind, ...rest); } as typeof HTMLCanvasElement.prototype.getContext;
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/no-scene/);
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(page.locator('#contact .scenery img')).toBeVisible();
  expect(problems).toEqual([]);
});

test('there is a way to reach me at once, and at the closed door', async ({ page }, info) => {
  await arrive(page);
  // On a phone the name fills the first screen, so the menu waits for a small scroll.
  if (info.project.name === 'phone') await page.evaluate(() => scrollTo({ top: innerHeight * 0.25, behavior: 'instant' }));
  await page.locator('[data-bar]').getByRole('link', { name: 'Contact' }).click();
  await expect(page.locator('.doormat').getByRole('link', { name: 'hello@example.com' })).toBeInViewport({ timeout: 8000 });
  await expect(page.locator('[data-knock]')).toBeInViewport();
});

test('knocking shows you in, and the keyboard is never left nowhere', async ({ page }) => {
  await arrive(page);
  await to(page, '[data-knock]');
  await page.locator('[data-knock]').focus();
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => document.activeElement?.id)).toBe('contact-title');
  await expect(page.locator('[data-write]')).toBeInViewport({ timeout: 12_000 });
});

test('the word on the door never covers another section', async ({ page }) => {
  await arrive(page);
  const over = () => page.evaluate(() => {
    const k = document.querySelector('[data-knock]')!, r = k.getBoundingClientRect(), d = document.querySelector('.door')!.getBoundingClientRect();
    return getComputedStyle(k).opacity !== '0' && r.top < innerHeight && r.bottom > 0 && r.top < d.top;
  });
  await to(page, '[data-knock]');
  await expect(page.locator('[data-knock]')).toHaveClass(/pinned/, { timeout: 8000 });
  // Back up the page, slowly, the way a person reads it again.
  for (let i = 0; i < 12; i++) {
    await page.evaluate(() => scrollBy({ top: -innerHeight * 0.3, behavior: 'instant' }));
    await page.waitForTimeout(150);
    expect(await over()).toBe(false);
  }
});

test('escape closes the player', async ({ page }) => {
  await arrive(page);
  const card = page.locator('[data-campaign="four-oclock-face"]');
  await to(page, '#c-four-oclock-face .card');
  await card.getByRole('button', { name: 'Play the campaign' }).click();
  await page.keyboard.press('Escape');
  await expect(card.locator('[data-player]')).toBeHidden();
  await expect(card.getByRole('button', { name: 'Play the campaign' })).toBeFocused();
});

test('the flat comes into view when the keyboard arrives in it', async ({ page }, info) => {
  test.skip(info.project.name === 'phone', 'phones have no Tab key');
  await arrive(page);
  await page.locator('.letterbox summary').last().focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-object]:focus')).toBeInViewport();
  await expect.poll(() => page.evaluate(() => Math.abs(document.querySelector('.flat-view')!.getBoundingClientRect().top))).toBeLessThan(90);
});
