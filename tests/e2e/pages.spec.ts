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
  // The photo has the first screen for itself, so the box comes when somebody asks for it.
  await expect(row).toBeHidden();
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(row.locator('astro-island')).not.toHaveAttribute('ssr');
  await expect(row.locator('input')).toBeFocused();
  await row.locator('input').fill('15 pro');
  await expect(row.getByRole('option').first()).toBeVisible();
  expect(await row.locator('input').evaluate((e) => e.getBoundingClientRect().bottom)).toBeLessThan(180);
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
  // The answer opens everything for that iPhone right there: what fits it, what a repair costs and what it is worth.
  const yours = page.locator('[data-yours]');
  await expect(yours.locator('[data-found]')).toBeHidden();
  await mine.selectOption('iPhone 15 Pro');
  await expect(yours.getByRole('heading', { name: 'For your iPhone 15 Pro' })).toBeVisible();
  await expect(yours.locator('.p-card').first()).toBeVisible();
  await expect(yours.locator('.p-card').filter({ hasText: 'Snake-texture case' })).toHaveCount(0);
  await expect(yours.getByRole('link', { name: 'What a repair costs' })).toHaveAttribute('href', '/repair?model=iPhone+15+Pro');
  await expect(yours.getByRole('link', { name: 'What it is worth' })).toHaveAttribute('href', '/trade-in?model=iPhone+15+Pro');
  await yours.getByRole('button', { name: 'See all that fits' }).click();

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
  await mine.selectOption('Clear my choice');
  await expect(mine).toHaveValue('');
  await expect(mine.locator('option').first()).toHaveText('Choose your iPhone');
  await expect(page.locator('[data-my-phone]')).toBeHidden();
  await expect(page.locator('[data-found]')).toBeHidden();
});

test('the home page stays easy: one thing to do on the first screen, and no product twice', async ({ page }) => {
  await page.goto('/');
  const main = page.locator('main'), stage = main.locator('[data-stage]');
  // One button and the price on the phone. Something new belongs further down, or in the place of one of these.
  await expect(stage.locator('a:visible, button:visible, select:visible')).toHaveText([/^See the iPhones$/, 'iPhone 15 Pro$799']);
  await expect(stage.getByRole('radio')).toHaveCount(4);
  // The names of the brands pass by right below, then the one question, then one row of products. That is all of it.
  await expect(main.locator(':scope > section').nth(1)).toHaveAttribute('aria-label', 'Brands at iPhone World');
  await expect(main.getByRole('heading', { level: 2 })).toHaveText(['Which iPhone do you have?', 'In the shop today']);
  const products = await main.locator('.p-card .name a').evaluateAll((all) => all.map((a) => a.getAttribute('href')));
  expect(products.length).toBeGreaterThan(5);
  expect(new Set(products).size).toBe(products.length);
});

test('the four things the shop does: each has its own photo, its own sentence and one way on', async ({ page, isMobile }) => {
  await page.goto('/');
  const stage = page.locator('[data-stage]'), way = stage.locator('.btn:visible');
  const four = [['Buy an iPhone', 'See the iPhones', '/shop'], ['Accessories', 'Find what fits', '/shop?show=accessories'], ['Repairs', 'Book a repair', '/repair'], ['Trade in', 'Get an estimate', '/trade-in']];
  for (const [i, [name, button, href]] of four.entries()) {
    // With a finger on the photo on a phone, by its name everywhere else.
    if (!isMobile) await stage.getByText(name, { exact: true }).click();
    else if (i) await stage.locator('.scene:visible').tap({ position: { x: 300, y: 400 } });
    await expect(stage.getByRole('radio', { name })).toBeChecked();
    await expect(way).toHaveText(button);
    await expect(way).toHaveAttribute('href', href);
    const photo = stage.locator('.scene:visible img');
    await expect(photo).toHaveCount(1);
    await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBeGreaterThan(0);
  }
  // And with the arrows of a keyboard.
  await stage.getByRole('radio', { name: 'Trade in' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(way).toHaveText('Book a repair');
  if (isMobile) return;
  // In a narrow window on a computer the names are only lines, so a click on the photo goes on there too.
  await page.setViewportSize({ width: 520, height: 800 });
  await stage.locator('.scene:visible').click({ position: { x: 300, y: 480 } });
  await expect(way).toHaveText('Get an estimate');
});

test('nothing on the first screen lies on top of something else, on any size of screen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const [width, height] of [[320, 568], [360, 640], [390, 844], [600, 960], [820, 1180], [915, 412], [1024, 768], [1440, 900], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    const met = await page.locator('[data-stage]').evaluate((stage) => {
      const box = (s: string) => [...stage.querySelectorAll(s)].filter((e) => e.checkVisibility({ visibilityProperty: true })).map((e) => ({ s, r: e.getBoundingClientRect() }));
      const all = ['h1', '.say p', '.btn', '.point', '.names'].flatMap(box), bad: string[] = [];
      for (const [i, a] of all.entries()) for (const b of all.slice(i + 1)) if (a.r.left < b.r.right && b.r.left < a.r.right && a.r.top < b.r.bottom - 1 && b.r.top < a.r.bottom - 1) bad.push(`${a.s} and ${b.s}`);
      for (const a of all) if (a.r.right > innerWidth + 1) bad.push(`${a.s} too wide`);
      return bad;
    });
    expect(met, `${width} x ${height}`).toEqual([]);
  }
});

test('the row of products moves with its arrows, and says how far along it is', async ({ page, isMobile }) => {
  test.skip(isMobile, 'On a phone a finger does it');
  await page.goto('/');
  const row = page.locator('[data-slider]'), back = row.getByRole('button', { name: 'Previous products' }), on = row.getByRole('button', { name: 'Next products' });
  await expect(back).toBeDisabled();
  const last = row.locator('.p-card').last();
  await expect(last).not.toBeInViewport();
  await on.click();
  await expect(back).toBeEnabled();
  await expect(async () => { if (await on.isEnabled()) await on.click(); await expect(on).toBeDisabled({ timeout: 700 }); }).toPass();
  const end = (await last.boundingBox())!;
  expect(end.x + end.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  await expect(async () => { if (await back.isEnabled()) await back.click(); await expect(back).toBeDisabled({ timeout: 700 }); }).toPass();
});

test('next to a phone somebody sees what changes from their own, and what the old one takes off the price', async ({ page }) => {
  await page.goto('/shop/iphone-16-pro');
  const box = page.locator('[data-upgrade]'), mine = box.getByLabel('What changes from your iPhone?'), rows = box.locator('dl');
  await expect(rows).toBeHidden();
  await mine.selectOption('iPhone 13');
  await expect(rows).toContainText('8 hours more');
  await expect(rows).toContainText('0.2 inches larger');
  await expect(rows).toContainText('25 g heavier');
  await expect(rows).toContainText('Your Lightning cable does not fit this one');
  await expect(box).toContainText('In good condition your iPhone 13 is worth about $115 to $145, so this one is yours from about $754.');
  await box.getByRole('link', { name: 'Trade it in' }).click();
  await expect(page.locator('select[name=model]')).toHaveValue('iPhone 13');
  await expect(page.locator('select[name=wanted]')).toHaveValue('iPhone 16 Pro, 128GB');
  // Remembered, and never compared with itself. The shop has no value for every old phone, and then it says so.
  await page.goto('/shop/iphone-12');
  await expect(rows).toContainText('2 hours less');
  await mine.selectOption('iPhone 12');
  await expect(rows).toBeHidden();
  await expect(box).toContainText('This is the iPhone you have now.');
  await mine.selectOption('iPhone 12 mini');
  await expect(box).toContainText('Your iPhone 12 mini can pay part of it. We look at it in front of you and agree the price.');
  await page.goto('/shop/airpods-pro');
  await expect(box).toHaveCount(0);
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
