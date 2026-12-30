import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './helpers';

const pages = ['/', '/shop', '/shop/iphone-15-pro', '/shop/iphone-12-pro-pre-owned', '/shop/airpods-pro', '/choose', '/choose?for=iPhone+15+Pro&need=phone&max=700', '/contact', '/credits', '/privacy', '/repair', '/trade-in', '/track', '/account', '/checkout', '/admin', '/not-a-page'];

for (const path of pages) {
  test(`${path} is accessible and fits the screen`, async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1')).toHaveCount(1);
    for (const width of info.project.name === 'phone' ? [320, 390] : [768, 1440, 1920]) {
      await page.setViewportSize({ width, height: 850 });
      // Measured once the page has settled: the browser can report the old width for a moment after a resize.
      // Against the width of the screen, because a phone makes its own window wider when something does not fit.
      await expect.poll(() => page.evaluate((screen) => Math.max(document.documentElement.scrollWidth, innerWidth) - screen, width), { message: `sideways scroll at ${width}px`, timeout: 3000 }).toBeLessThanOrEqual(0);
    }
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => `${n.target.join(' ')} (${n.any[0]?.message ?? ''})`).join(' | ')}`)).toEqual([]);
  });
}

test('the iPhone at the top of the shop is one that can be bought, at its price and in the colour of the picture', async ({ page }) => {
  await page.goto('/shop');
  const top = page.locator('[data-top]');
  await expect(top.getByRole('heading')).toHaveText('iPhone 16 Pro');
  const card = page.locator('[data-grid] > li', { has: page.locator('a[href="/shop/iphone-16-pro"]') });
  await expect(top.locator('p')).toHaveText((await card.locator('.price strong').textContent())!);
  expect(await top.locator('img').evaluate(async (img: HTMLImageElement) => { await img.decode(); return img.naturalWidth; })).toBeGreaterThan(0);
  await top.getByRole('link', { name: 'Choose yours' }).click();
  await expect(page).toHaveURL(/\/shop\/iphone-16-pro\?storage=128GB&colour=Natural\+titanium$/);
  await expect(page.getByRole('radio', { name: 'Natural titanium' })).toBeChecked();
  await expect(page.locator('.add')).toBeEnabled();
});

test('the light at the top of the shop goes on once, and not at all for people who asked for less motion', async ({ page }) => {
  const moving = () => page.locator('[data-top]').evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length);
  await page.goto('/shop');
  await expect.poll(moving).toBe(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/shop', { waitUntil: 'domcontentloaded' });
  expect(await moving()).toBe(0);
});

test('the parts of the shop: one tap, and its products are in view', async ({ page, isMobile }) => {
  await page.goto('/shop');
  const part = (name: string) => page.getByRole('radio', { name, exact: true });
  const line = page.locator('[data-part].on'), title = page.getByRole('heading', { level: 1 }), first = page.locator('[data-grid] > li:visible').first();
  await expect(part('Everything')).toBeChecked();
  await expect(line).toHaveText('Everything');
  await expect(part('Cases and protection')).toBeHidden(); // a kind of accessory, so not yet

  await part('Pre-owned iPhones').check();
  await expect(title).toHaveText('Pre-owned iPhones');
  await expect(page).toHaveURL('/shop?show=pre-owned');
  await expect(first).toBeInViewport({ ratio: 0.5 });
  await expect(line).toBeInViewport({ ratio: 0.99 });

  // Accessories have kinds. What makes no sense for them is not asked: a charger has no 256GB.
  await part('Accessories').check();
  await expect(title).toHaveText('Accessories');
  await part('Chargers and cables').check();
  await expect(title).toHaveText('Chargers and cables');
  await expect(line).toHaveText('Accessories');
  await expect(first).toBeInViewport({ ratio: 0.5 });
  if (isMobile) await page.getByRole('button', { name: /^Filters/ }).click();
  await expect(page.getByLabel('In stock only')).toBeVisible();
  await expect(page.getByRole('group', { name: 'Storage' })).toHaveCount(0);
  if (isMobile) await page.getByRole('button', { name: /^Show \d+ products/ }).click();

  // The same from a link, before and after the script.
  await page.goto('/shop?show=case');
  await expect(title).toHaveText('Cases and protection');
  await expect(line).toHaveText('Accessories');
  await expect(line).toBeInViewport({ ratio: 0.99 });
  await expect(part('Cases and protection')).toBeChecked();
});

test('the answers are not left under the phone keyboard', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Only phones have a keyboard on the screen');
  await page.goto('/');
  const row = page.locator('.look-row');
  await expect(row.locator('astro-island')).not.toHaveAttribute('ssr');
  await row.locator('input').fill('15 pro');
  await expect(row.getByRole('option').first()).toBeVisible();
  expect(await row.locator('input').evaluate((e) => e.getBoundingClientRect().bottom)).toBeLessThan(180);
});

test('on a phone the shop shows its search box when somebody asks for it, right above the products', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'A computer has room for it');
  await page.goto('/shop');
  const box = page.getByLabel('Search products'), open = page.getByRole('button', { name: 'Search', exact: true });
  await expect(box).toBeHidden();
  await page.evaluate(() => scrollTo(0, 1500));
  await open.click();
  await expect(box).toBeFocused();
  await page.keyboard.type('magsafe');
  await expect(box).toBeInViewport();
  await expect(page.locator('[data-grid] li:visible').first()).toBeInViewport();
  // A link with a word in it shows the word.
  await page.goto('/shop?q=case');
  await expect(box).toHaveValue('case');
  await expect(box).toBeVisible();
});

test('search stays in reach after scrolling down', async ({ page, isMobile }) => {
  await page.goto('/repair');
  await expect(page.locator(isMobile ? '.look-row astro-island' : '.look astro-island')).not.toHaveAttribute('ssr');
  await page.locator('footer').scrollIntoViewIfNeeded();
  const place = await page.evaluate(() => scrollY);
  if (isMobile) await page.getByRole('button', { name: 'Search', exact: true }).click();
  const box = page.locator('input[role=combobox]:visible');
  await expect(box).toBeInViewport();
  await box.fill('15 pro');
  await expect(page.getByRole('option').first()).toBeInViewport();
  expect(await page.evaluate(() => scrollY)).toBe(place);
});

test('the filters of the shop stay in reach, and work on a phone too', async ({ page, isMobile }) => {
  await page.goto('/shop?stock=1');
  await page.locator('[data-grid] > li:visible').nth(9).scrollIntoViewIfNeeded();
  await expect(page.locator('[data-fits]')).toBeInViewport();
  if (isMobile) await page.getByRole('button', { name: /^Filters/ }).click();
  const size = page.getByRole('checkbox', { name: '512GB' });
  await expect(size).toBeVisible();
  await size.check();
  if (isMobile) {
    await page.getByRole('button', { name: /^Show \d+ products/ }).click();
    await expect(size).toBeHidden();
    await expect(page.locator('[data-open]')).toHaveText('Filters2');
  }
  await expect(page).toHaveURL(/size=512GB/);
  await expect(page.locator('[data-grid] > li:visible').filter({ hasText: 'iPhone 16 Pro' })).toHaveCount(1);
  await expect(page.locator('[data-grid] > li:visible').filter({ hasText: 'AirPods' })).toHaveCount(0);
});

test('say which iPhone you have, and the shop shows what fits it', async ({ page, isMobile }) => {
  await page.goto('/');
  const mine = page.getByLabel('Which iPhone do you have?'), go = page.getByRole('button', { name: 'Show what fits' });
  // Without an answer the browser asks for it, and nothing opens.
  await go.click();
  await expect(mine).toBeFocused();
  await expect(page).toHaveURL('/');
  await expect(mine.locator('option').first()).toHaveText('Choose your iPhone');
  await mine.selectOption('iPhone 15 Pro');
  await go.click();

  await expect(page).toHaveURL('/shop?fits=iPhone+15+Pro');
  await expect(page.getByRole('heading', { name: 'What fits your iPhone 15 Pro' })).toBeVisible();
  // Other tests add products of their own, so this looks at ones that never change.
  const card = (name: string) => page.locator('[data-grid] > li', { has: page.getByRole('heading', { name, exact: true }) }).first();
  await expect(card('AirPods Pro')).toBeVisible();
  await expect(card('Snake-texture case')).toBeHidden();
  await expect(card('iPhone 16 Pro')).toBeHidden();
  // What is made for this phone comes before what fits every phone.
  await expect(page.locator('[data-grid] > li:visible').first()).toContainText('MagSafe charger');
  await page.getByRole('button', { name: 'Show the whole shop' }).click();
  await expect(card('Snake-texture case')).toBeVisible();
  await expect(page).toHaveURL('/shop');
  await page.getByRole('button', { name: 'Only what fits my iPhone 15 Pro' }).click();
  await expect(card('Snake-texture case')).toBeHidden();

  // Remembered on other pages, until they clear it.
  if (!isMobile) await expect(page.locator('[data-my-phone]')).toHaveText('What fits your iPhone 15 Pro');
  await page.goto('/repair');
  await expect(page.getByLabel('Which phone is it?')).toHaveValue('iPhone 15 Pro');
  await page.goto('/');
  await expect(mine).toHaveValue('iPhone 15 Pro');
  await expect(page.getByRole('heading', { name: 'For your iPhone 15 Pro' })).toBeVisible();
  await expect(page.locator('[data-fits-row] .p-card').first()).toContainText('Fits iPhone 15 Pro');
  await mine.selectOption('Clear my choice');
  await expect(mine).toHaveValue('');
  await expect(mine.locator('option').first()).toHaveText('Choose your iPhone');
  await expect(page.locator('[data-my-phone]')).toBeHidden();
  await expect(page.locator('[data-fits-row]').getByRole('heading', { name: 'Accessories' })).toBeVisible();
});

test('the home page stays easy: little to choose from on the first screen, and no product twice', async ({ page }) => {
  await page.goto('/');
  const main = page.locator('main');
  // Two ways in and one question. Something new belongs further down, or in the place of one of these.
  await expect(main.locator('[data-hero]').locator('a:visible, button:visible, select:visible, input:visible')).toHaveCount(4);
  // The owner wants the names of the brands to pass by right below. Then at once what the shop has today, and its parts in words.
  await expect(main.locator(':scope > section').nth(1)).toHaveAttribute('aria-label', 'Brands at iPhone World');
  const shelf = main.locator(':scope > section').nth(2);
  await expect(shelf.getByRole('heading', { level: 2 })).toHaveText('In the shop today');
  // An iPhone that can be bought comes first, and nothing on this shelf is sold out.
  await expect(shelf.locator('.p-card').first()).toContainText('iPhone');
  await expect(shelf.getByText('Sold out')).toHaveCount(0);
  const tiles = main.getByRole('navigation', { name: 'Browse the shop' }).getByRole('link');
  await expect(tiles).toHaveText(['New iPhones', 'Pre-owned iPhones', 'AirPods and audio', 'Chargers and cables', 'Cases and protection', 'On sale']);
  const width = page.viewportSize()!.width;
  for (const tile of await tiles.all()) { const box = (await tile.boundingBox())!; expect(box.x + box.width).toBeLessThanOrEqual(width); }
  const products = await main.locator('.p-card .name a').evaluateAll((all) => all.map((a) => a.getAttribute('href')));
  expect(products.length).toBeGreaterThan(8);
  expect(new Set(products).size).toBe(products.length);
  const links = await main.locator('a').evaluateAll((all) => all.map((a) => a.getAttribute('href')));
  // The way to a part of the shop is there as a word and next to its row. Nothing is there more often.
  for (const href of new Set(links)) expect(links.filter((x) => x === href).length, href!).toBeLessThanOrEqual(3);
});

test('the names of the brands pass by without an end, and one tap stops them', async ({ page, browser, baseURL }) => {
  await page.goto('/');
  const strip = page.getByRole('region', { name: 'Brands at iPhone World' }), belt = strip.locator('.belt');
  // Whoever listens to the page hears each name once.
  await expect(strip.getByRole('listitem')).toHaveText(['Apple', 'Samsung', 'Tecno']);
  const at = () => belt.evaluate((b) => new DOMMatrix(getComputedStyle(b).transform).e);
  const from = await at();
  await expect.poll(at).toBeLessThan(from - 5);
  // One round is wider than the screen, and the second one starts like the first: nobody sees where it begins again.
  const [first, again] = await belt.locator(':scope > div').evaluateAll((all) => all.map((d) => ({ wide: (d as HTMLElement).offsetWidth, says: (d as HTMLElement).innerText })));
  expect(first.wide).toBeGreaterThan(page.viewportSize()!.width);
  expect(again).toEqual(first);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);

  const stop = strip.getByRole('checkbox', { name: 'Stop the moving names' });
  await stop.focus();
  await page.keyboard.press('Space');
  await expect(belt).toHaveCSS('animation-play-state', 'paused');
  await strip.locator('.go').click();
  await expect(stop).not.toBeChecked();

  // Somebody who asked their device for less motion sees every name once, standing still.
  const calm = await browser.newPage({ baseURL, viewport: page.viewportSize(), reducedMotion: 'reduce' });
  await calm.goto('/');
  await expect(calm.locator('.belt span:visible')).toHaveText(['Apple', 'Samsung', 'Tecno']);
  await expect(calm.locator('.belt')).toHaveCSS('transform', 'none');
  await calm.close();
});

test('what is on top of a page also arrives first, so nothing pushes the words down', async ({ page }) => {
  for (const path of ['/', '/repair', '/trade-in', '/contact']) {
    await page.goto(path);
    const turned = await page.locator('main').evaluate((main) => [...main.querySelectorAll('*')].filter((e) => { const s = getComputedStyle(e); return s.flexDirection.endsWith('reverse') || Number(s.order) < 0; }).map((e) => e.className));
    expect(turned, path).toEqual([]);
  }
});
