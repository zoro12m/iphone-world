import { RECIPE } from '../../src/lib/photo-size';
import type { APIRequestContext, Page } from '@playwright/test';
import { asOwner, expect, newProduct, phoneNumber, shift, test } from './helpers';

const bag = [{ slug: 'snake-texture-case', name: 'Snake-texture case', price: 29, priceOnRequest: false, image: null, storage: null, color: null, hex: null, qty: 1 }];

for (const [name, path, filled] of [
  ['the empty bag', '/checkout', false], ['a link with every answer of the guide', '/choose?for=iPhone+15+Pro&need=phone&max=700', false], ['a full bag', '/checkout', true], ['the account', '/account', false], ['what fits an iPhone', '/shop?fits=iPhone+15', false], ['one part of the shop', '/shop?show=accessories&fits=iPhone+15', false],
] as const) {
  test(`${name} does not jump while it loads`, async ({ page }) => {
    if (filled) await page.addInitScript((lines) => localStorage.setItem('iw-bag', JSON.stringify(lines)), bag);
    // Google calls up to 0.1 good.
    expect(await shift(page, path)).toBeLessThan(0.1);
  });
}

test('a link to a part of the shop shows that part before any script has run', async ({ browser, baseURL }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false, baseURL })).newPage();
  const shown = page.locator('[data-grid] > li:visible');
  await page.goto('/shop?show=pre-owned');
  await expect(page.locator('h1')).toHaveText('Pre-owned iPhones');
  await expect(shown.filter({ hasText: 'MagSafe charger' })).toHaveCount(0);
  await expect(shown.first()).toBeVisible();
  await page.goto('/shop?fits=iPhone+15');
  await expect(page.locator('h1')).toHaveText('What fits your iPhone 15');
  // Something nobody has: the whole shop, not an empty page.
  await page.goto('/shop?show=nothing&fits=Nokia&q=magsafe');
  await expect(page.locator('h1')).toHaveText('iPhones and accessories');
  await expect(shown.filter({ hasText: 'MagSafe charger' })).toHaveCount(1);
  await page.context().close();
});

const answer = async (request: APIRequestContext, path: string, data: unknown, headers = {}) => {
  const r = await request.post(`/api/${path}`, { data: typeof data === 'string' ? data : JSON.stringify(data), headers: { 'Content-Type': 'application/json', ...headers } });
  return [r.status(), (await r.json()).message] as const;
};

test('what cannot be right is refused with a reason, never as a fault of ours', async ({ request }) => {
  const order = (over = {}) => ({ key: crypto.randomUUID(), name: 'Test Person', phone: phoneNumber(), payment_method: 'cod', city: 'Test town', address: 'Main street 2', expected_total: 32, items: [{ slug: 'snake-texture-case', qty: 1 }], ...over });
  const repair = (date: string) => ({ key: crypto.randomUUID(), name: 'Test Person', phone: phoneNumber(), model: 'iPhone 15', services: ['screen'], date });
  expect(await answer(request, 'orders', order(), { Origin: 'null' })).toEqual([403, 'This form can only be sent from our own site.']);
  expect((await answer(request, 'orders', order({ zone_id: Number.MAX_SAFE_INTEGER })))[0]).toBe(422);
  expect(await answer(request, 'repairs', repair('9999-12-31'))).toEqual([422, 'Choose a day in the next 12 months.']);
  // Signs that no database can keep fall away, and the rest is still found or not found.
  expect((await answer(request, 'track', { number: 'IW-A\u0000AAA', phone: '70111222' }))[0]).toBe(404);
  expect((await answer(request, 'messages', { name: 'Te\ud83dst', phone: phoneNumber(), body: 'Half a smile \ud83d and a zero \u0000 in it' }))[0]).toBe(200);
});

test('staff get a reason too, and the longest product fits', async ({ page }) => {
  await asOwner(page.request);
  const { request } = page;
  expect((await answer(request, 'staff/desk', { type: 'zone_delete', id: Number.MAX_SAFE_INTEGER }))[0]).toBe(422);
  expect((await request.get('/api/staff/stock?product=1e30')).status()).toBe(200);
  const fake = await request.post('/api/staff/photo', { data: Buffer.from('this is a text'), headers: { 'Content-Type': 'image/png', 'X-Photo': RECIPE } });
  expect([fake.status(), (await fake.json()).error]).toEqual([415, 'photo_type']);
  // Every sentence is one that staff understand.
  expect(await answer(request, 'staff/desk', { type: 'order', number: 'IW-NOPE00', status: 'eaten' })).toEqual([422, 'Check the form and try again.']);
  expect(await answer(request, 'orders', { ...{ key: crypto.randomUUID(), name: 'Test Person', phone: phoneNumber(), payment_method: 'pickup', expected_total: 29 }, items: [{ slug: 'x'.repeat(200), qty: 0 }] })).toEqual([422, 'Keep this under 120 characters.']);
  // As many colours and sizes as the form allows.
  const colors = Array.from({ length: 16 }, (_, i) => ({ name: `Colour with a long name ${i}`, hex: '#112233' }));
  const storage_options = Array.from({ length: 12 }, (_, i) => `${i + 1}TB`);
  const made = await newProduct(request, { colors, storage_options, description_en: 'Long text. '.repeat(180), pieces: storage_options.flatMap((storage) => colors.map((c) => ({ storage, color: c.name, quantity: 1 }))) });
  expect(made.stock).toBe(192);
});

test('two phones with the same name have titles of their own', async ({ page }) => {
  const of = async (slug: string) => { await page.goto(`/shop/${slug}`); return [await page.title(), await page.locator('meta[name=description]').getAttribute('content')]; };
  const fresh = await of('iphone-15-pro'), used = await of('iphone-15-pro-pre-owned');
  expect(fresh[0]).toBe('iPhone 15 Pro in Tripoli | iPhone World');
  expect(used[0]).toMatch(/^iPhone 15 Pro, pre-owned/);
  expect(used[1]).toMatch(/^iPhone 15 Pro, pre-owned/);
  const [one, other] = [await of('iphone-11-pre-owned'), await of('iphone-11-yellow-pre-owned')];
  expect(one[0]).not.toBe(other[0]);
});

test('a page that cannot be made says what to do', async ({ page }) => {
  const answered = await page.goto('/500');
  expect(answered!.status()).toBe(500);
  expect(answered!.headers()['x-frame-options']).toBe('DENY');
  await expect(page.getByRole('heading', { name: 'The shop is not answering' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Try again' })).toBeVisible();
});

test('everything to tap on the desk is large enough', async ({ page }) => {
  await asOwner(page.request);
  for (const area of ['Dashboard', 'Prices/delivery', 'Prices/codes', 'Stock', 'Products']) {
    await page.goto(`/admin#${area}`);
    await expect(page.locator('.dk h1')).toBeVisible();
    const small = await page.locator('.dk').evaluate((desk) => [...desk.querySelectorAll('a, button, input, select')].map((e) => e.closest('label') ?? e).filter((e) => {
      const { width, height } = e.getBoundingClientRect();
      return width > 1 && height > 1 && (width < 24 || height < 24);
    }).map((e) => e.textContent || e.getAttribute('aria-label')));
    expect(small, area).toEqual([]);
  }
});

test('a very long word breaks instead of pushing the page wide, and code in a name stays text', async ({ page }) => {
  await asOwner(page.request);
  const long = `${'x'.repeat(70)} <b>name</b>`;
  const product = await newProduct(page.request, { name_en: long, description_en: `https://example.test/${'w'.repeat(300)}`, colors: [{ name: 'Supercalifragilisticexpialidocioustitan', hex: '#112233' }], pieces: [{ color: 'Supercalifragilisticexpialidocioustitan', quantity: 5 }], specs: [{ label: 'L'.repeat(40), value: 'v'.repeat(120) }] });
  const key = crypto.randomUUID(), phone = phoneNumber();
  const placed = await page.request.post('/api/orders', { data: { key, name: 'محمد عبد الرحمن', phone, payment_method: 'cod', zone_id: 1, city: 'بيروت', address: 'ش'.repeat(140) + 'A'.repeat(140), notes: 'n'.repeat(400), expected_total: 23, items: [{ slug: product.slug, qty: 1, color: 'Supercalifragilisticexpialidocioustitan' }] } });
  expect(placed.status(), await placed.text()).toBe(200);
  const { number } = await placed.json();
  await page.addInitScript((line) => localStorage.setItem('iw-bag', JSON.stringify([line])), { slug: product.slug, name: long, price: 20, priceOnRequest: false, image: null, storage: null, color: 'Supercalifragilisticexpialidocioustitan', hex: '#112233', qty: 1 });
  await page.setViewportSize({ width: 320, height: 700 });
  const fits = async (what: string) => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth), { message: `${what} scrolls sideways` }).toBeLessThanOrEqual(0);
  await page.goto(`/shop/${product.slug}`);
  await expect(page.locator('h1')).toHaveText(long);
  await fits('the product');
  await page.goto('/checkout');
  await expect(page.locator('.lines li')).toHaveCount(1);
  await fits('the bag');
  await page.goto(`/track?ref=${number}`);
  await page.getByLabel('Phone number you gave us').fill(phone);
  await page.getByRole('button', { name: 'Find it' }).click();
  await expect(page.locator('.journey h2')).toBeVisible();
  await fits('the order');
  await page.goto(`/admin#Orders/${number}`);
  await expect(page.locator('.dk-pane h2')).toHaveText(number);
  await fits('the order on the desk');
});

/** Holds back every script that comes over the network, like a slow connection does. */
async function slowly(page: Page, path: string) {
  let release = () => {};
  const slow = new Promise<void>((done) => { release = done; });
  await page.route('**/_astro/*.js', async (route) => { await slow; await route.continue(); });
  await page.goto(path, { waitUntil: 'commit' });
  await page.waitForTimeout(300);
  return release;
}

for (const [path, fields] of [['/', ['q']], ['/track', ['number', 'phone']], ['/repair', ['name', 'phone', 'details']], ['/contact', ['name', 'body']]] as const)
  test(`no letter is lost while ${path} is still loading`, async ({ page }) => {
    const word = 'abcdefghijklmnopqrstuvwxyz';
    for (const name of fields) {
      const release = await slowly(page, path);
      const field = page.locator(`[name=${name}]:visible`).first();
      await field.click();
      // The scripts arrive in the middle of the word.
      setTimeout(release, 150);
      await page.keyboard.type(word, { delay: 18 });
      await page.waitForTimeout(300);
      await expect(field, name).toHaveValue(word);
      await page.unrouteAll({ behavior: 'ignoreErrors' });
    }
  });

test('filters and the phone picker keep what was chosen before they work', async ({ page }) => {
  let release = await slowly(page, '/shop');
  await page.locator('[data-shop] .tick', { hasText: '256GB' }).click();
  await page.getByLabel('In stock only').check();
  await page.locator('[data-search]').fill('iphone');
  await page.locator('[data-sort]').selectOption('low');
  release();
  await expect(page).toHaveURL(/q=iphone&size=256GB&stock=1&sort=low$/);
  await expect(page.locator('[data-sort]')).toHaveValue('low');
  await page.unrouteAll({ behavior: 'ignoreErrors' });

  release = await slowly(page, '/');
  await page.getByLabel('Which iPhone do you have?').selectOption('iPhone 17');
  release();
  await expect(page.getByRole('heading', { name: 'For your iPhone 17' })).toBeVisible();
  await expect(page.getByLabel('Which iPhone do you have?')).toHaveValue('iPhone 17');
  await page.unrouteAll({ behavior: 'ignoreErrors' });
});

for (const [path, label] of [['/repair', /^Which phone is it/], ['/trade-in', /^Your iPhone/], ['/choose', /^iPhone/]] as const)
  test(`the remembered iPhone never takes the place of the one just chosen on ${path}`, async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('iw-phone', 'iPhone 17');
      // Somebody chooses in the very moment the form starts to work.
      document.addEventListener('astro:hydrate', (e) => {
        const list = [...(e.target as Element).querySelectorAll('select')].find((s) => [...s.options].some((o) => o.text === 'iPhone 15'));
        if (!list) return;
        list.value = 'iPhone 15';
        list.dispatchEvent(new Event('change', { bubbles: true }));
      }, true);
    });
    await page.goto(path);
    await expect(page.locator('astro-island[ssr]:not([client=media]):not([client=visible])')).toHaveCount(0);
    await page.waitForTimeout(400);
    await expect(page.getByRole('combobox', { name: label })).toHaveValue('iPhone 15');
  });

test('a mistake that is found late does not take the cursor away from somebody who is typing', async ({ page }) => {
  await page.goto('/contact');
  await page.locator('[name=name]:visible').fill('Test Person');
  await page.locator('[name=phone]:visible').fill('12');
  await page.locator('[name=body]:visible').fill('Do you have it?');
  await page.route('**/api/messages', async (route) => { await new Promise((r) => setTimeout(r, 500)); await route.continue(); });
  await page.locator('main form button:not([type=button])').last().click();
  const body = page.locator('[name=body]:visible');
  await body.click();
  await page.keyboard.press('End');
  await page.keyboard.type(' I can come by today.', { delay: 60 });
  await expect(page.locator('[name=phone]:visible')).toHaveAttribute('aria-invalid', 'true');
  await expect(body).toHaveValue('Do you have it? I can come by today.');
  await expect(page.locator('[name=phone]:visible')).toHaveValue('12');
  await expect(body).toBeFocused();
  // Nobody has moved on: the cursor goes to the mistake, in the same moment it shows.
  await page.locator('main form button:not([type=button])').last().click();
  await expect(page.locator('[name=phone]:visible')).toBeFocused();
});

test.describe('text with more space', () => {
  test.use({ bypassCSP: true });
  test('still fits a phone when somebody gives letters, words and lines more space', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ['/', '/shop', '/shop/iphone-15-pro', '/repair', '/trade-in', '/track', '/contact', '/choose', '/privacy']) {
      await page.goto(path);
      await expect(page.locator('astro-island[ssr]:not([client=media]):not([client=visible])')).toHaveCount(0);
      // The distances of WCAG 1.4.12.
      await page.addStyleTag({ content: '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }' });
      expect(await page.evaluate(() => [getComputedStyle(document.body).letterSpacing !== 'normal', document.documentElement.scrollWidth - document.documentElement.clientWidth]), path).toEqual([true, 0]);
    }
  });
});

test('nothing is cut off for somebody whose phone shows larger letters', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.addInitScript((lines) => localStorage.setItem('iw-bag', JSON.stringify(lines)), bag);
  // A card without a price says it in words, which are longer than any price.
  await page.route('**/shop', async (route) => { const r = await route.fetch(); await route.fulfill({ response: r, body: (await r.text()).replace(/(<p class="price num"><strong>)[^<]*/, '$1Ask for price') }); });
  for (const path of ['/', '/shop', '/shop/iphone-15-pro', '/checkout', '/repair', '/trade-in', '/contact', '/track']) {
    await page.goto(path);
    // One and a half times as large, what most people who change it choose.
    await page.evaluate(() => { document.documentElement.style.fontSize = '150%'; });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: path }).toBeLessThanOrEqual(360);
  }
});
