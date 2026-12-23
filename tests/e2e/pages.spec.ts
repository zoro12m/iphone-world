import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './helpers';

const pages = ['/', '/shop', '/shop/iphone-15-pro', '/shop/airpods-pro', '/contact', '/credits', '/privacy', '/repair', '/trade-in', '/track', '/account', '/checkout', '/admin', '/not-a-page'];

for (const path of pages) {
  test(`${path} is accessible and fits the screen`, async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1')).toHaveCount(1);
    for (const width of info.project.name === 'phone' ? [320, 393] : [768, 1440, 1920]) {
      await page.setViewportSize({ width, height: 850 });
      // Measured once the page has settled: the browser can report the old width for a moment after a resize.
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth), { message: `sideways scroll at ${width}px`, timeout: 3000 }).toBeLessThanOrEqual(0);
    }
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => `${n.target.join(' ')} (${n.any[0]?.message ?? ''})`).join(' | ')}`)).toEqual([]);
  });
}

test('the hero swings over the question, never over the answer, and can be paused', async ({ page }) => {
  await page.goto('/');
  const phone = page.locator('[data-phone]');
  const place = () => phone.evaluate((el) => { const r = el.getBoundingClientRect(); return `${Math.round(r.x)},${Math.round(r.y)}`; }); // where it is on screen
  const question = page.locator('[data-question][data-on=true]');
  const rest = await place();
  const first = await question.textContent();
  await expect.poll(place, { intervals: [50] }).not.toBe(rest);
  await page.locator('[data-toggle]').click();
  // Pausing lets the swing finish: a new question, fully readable, and the phones back in their place.
  await expect(question).not.toHaveText(first!);
  await expect.poll(place).toBe(rest);
  await expect(page.locator('[data-ask]')).toHaveCSS('clip-path', 'none');
  await page.waitForTimeout(5000);
  expect(await place()).toBe(rest);
});

test('the hero stands still for people who asked for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const place = () => page.locator('[data-phone]').evaluate((el) => el.getBoundingClientRect().x);
  const rest = await place();
  await expect(page.locator('[data-toggle]')).toBeHidden();
  await page.waitForTimeout(4000);
  expect(await place()).toBe(rest);
});

test('the answers are not left under the phone keyboard', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Only phones have a keyboard on the screen');
  await page.goto('/');
  await expect(page.locator('[data-asker] astro-island')).not.toHaveAttribute('ssr');
  await page.locator('[data-asker] input').fill('15 pro');
  await expect(page.locator('[data-asker]').getByRole('option').first()).toBeVisible();
  await expect.poll(() => page.locator('[data-asker] input').evaluate((e) => e.getBoundingClientRect().bottom)).toBeLessThan(180);
});
