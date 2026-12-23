import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './helpers';

const pages = ['/', '/shop', '/shop/iphone-18-pro', '/shop/airpods-pro-3', '/repair', '/trade-in', '/track', '/account', '/checkout', '/admin', '/not-a-page'];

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

test('the hero can be paused, and stands still for reduced motion', async ({ page }) => {
  await page.goto('/');
  const phone = page.locator('[data-phone]');
  const place = () => phone.evaluate((el) => { const r = el.getBoundingClientRect(); return `${r.x.toFixed(1)},${r.y.toFixed(1)}`; }); // where it is on screen
  await page.waitForTimeout(1800);
  const a = await place();
  await page.waitForTimeout(300);
  expect(await place()).not.toBe(a);
  await page.locator('[data-toggle]').click();
  await page.waitForTimeout(100);
  const b = await place();
  await page.waitForTimeout(300);
  expect(await place()).toBe(b);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await page.waitForTimeout(500);
  const c = await place();
  await page.waitForTimeout(400);
  expect(await place()).toBe(c);
});
