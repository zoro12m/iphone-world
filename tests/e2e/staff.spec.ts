import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import { choose, expect, phoneNumber, signIn, test } from './helpers';

const open = (page: Page, area: string) => page.locator('.dk-side nav').getByRole('link', { name: area }).click();
/** A product of its own, so tests that sell never touch each other's stock. */
async function newProduct(page: Page, over: object = {}) {
  const name = `Test case ${crypto.randomUUID().slice(0, 8)}`;
  const product = { name_en: name, description_en: '', brand: '', category_id: null, price: 20, compare_at_price: null, cost_price: 12, pieces: [{ quantity: 5 }], low_stock_threshold: 1, active: true, featured: false, best_seller: false, preorder: false, price_on_request: false, condition: 'new', storage_options: [], storage_prices: {}, colors: [], images: [], specs: [], compatible_models: [], ...over };
  expect((await page.request.post('/api/staff/desk', { data: { type: 'product', id: null, product } })).ok()).toBe(true);
  const { products } = await (await page.request.get('/api/staff/desk')).json();
  return { ...products.find((p: { name_en: string }) => p.name_en === name), product } as { id: number; slug: string; name_en: string; stock: number; product: object };
}

test('staff move an order along, and the customer sees it without staff names', async ({ page, request }) => {
  const phone = phoneNumber();
  const order = await (await request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Desk Test', phone, payment_method: 'pickup', items: [{ slug: 'usb-c-power-adapter', qty: 1, storage: null, color: null }] } })).json();
  expect(order.number).toMatch(/^IW-/);

  await signIn(page);
  await open(page, 'Orders');
  const row = page.locator('.dk-list > li', { hasText: order.number });
  await row.locator('summary').click();
  await row.getByRole('button', { name: 'Confirm the order' }).click();
  await expect(row.locator('.dk-status')).toHaveText('Confirmed');
  const seen = await (await request.post('/api/track', { data: { number: order.number, phone } })).text();
  expect(seen).toContain('confirmed');
  expect(seen).not.toContain('Test owner');

  // A new product goes live, and its private cost stays private.
  const name = `Test stand ${Date.now()}`;
  await open(page, 'Products');
  await page.getByRole('button', { name: 'Add a product' }).click();
  const editor = page.locator('.dk-edit');
  await editor.getByLabel('Name', { exact: true }).fill(name);
  await editor.getByLabel('Price in $').fill('19.5');
  await editor.getByLabel('Your cost (private)').fill('7.77');
  await editor.locator('input[type=file]').setInputFiles('public/icon-512.png');
  await expect(editor.locator('.dk-photos img')).toHaveCount(1);
  await editor.getByRole('button', { name: 'Save product' }).click();
  await expect(editor).toHaveCount(0);
  const shop = await request.get(`/shop/${name.toLowerCase().replaceAll(' ', '-')}`);
  expect(shop.status()).toBe(200);
  const html = await shop.text();
  expect(html).toContain(name);
  expect(html).not.toContain('7.77');
  expect(html).not.toContain('cost_price');
});

test('new orders are there as soon as staff look, and never disturb someone who is typing', async ({ page, request }) => {
  const order = async () => (await (await request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Just Now', phone: phoneNumber(), payment_method: 'pickup', items: [{ slug: 'usb-c-cable', qty: 1, storage: null, color: null }] } })).json()).number as string;
  const comeBack = () => page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); });
  await signIn(page);
  const first = await order();
  await open(page, 'Orders');
  await expect(page.locator('.dk-list > li', { hasText: first })).toBeVisible();
  const second = await order();
  await comeBack();
  await expect(page.locator('.dk-list > li', { hasText: second })).toBeVisible();

  await open(page, 'Settings');
  const address = page.getByLabel(/^Address/);
  await address.fill('Half a sentence');
  let asked = 0;
  page.on('request', (r) => { if (r.url().endsWith('/api/staff/desk')) asked++; });
  await comeBack();
  await page.waitForTimeout(400);
  expect(asked).toBe(0);
  await expect(address).toHaveValue('Half a sentence');
});

test('the desk is closed to everyone else', async ({ request, baseURL }) => {
  expect((await request.get('/api/staff/desk')).status()).toBe(401);
  const forged = btoa(JSON.stringify({ id: 1, exp: Date.now() + 1e7 })).replace(/=+$/, '');
  expect((await request.get('/api/staff/desk', { headers: { Cookie: `iw_staff=${forged}.${'A'.repeat(43)}` } })).status()).toBe(401);
  expect((await request.post('/api/staff/photo', { data: 'x', headers: { 'Content-Type': 'image/png' } })).status()).toBe(401);
  expect((await request.post('/api/messages', { data: { name: 'Somebody', phone: '70123456', body: 'Hello there' }, headers: { Origin: 'https://elsewhere.example' } })).status()).toBe(403);
  expect((await request.get('/api/activity')).status()).toBe(401);
  expect(baseURL).toBeTruthy();
});

test('too many tries are slowed down, for that visitor only', async ({ request }) => {
  const answers = await Promise.all(Array.from({ length: 14 }, () => request.post('/api/trade-ins', { data: {}, headers: { 'CF-Connecting-IP': '203.0.113.9' } })));
  expect(answers.map((a) => a.status())).toContain(429);
  expect((await request.post('/api/trade-ins', { data: {}, headers: { 'CF-Connecting-IP': '203.0.113.10' } })).status()).toBe(422);
});

test('every piece in or out is in the stock book, and the shop follows', async ({ page, request }) => {
  await signIn(page);
  const p = await newProduct(page);
  await page.reload();
  await open(page, 'Stock');
  const row = page.locator('.dk-stock > li', { hasText: p.name_en });
  const move = page.locator('.dk-move');

  await row.getByRole('button', { name: /^Sell/ }).click();
  await move.getByLabel('How many did you sell?').fill('9');
  await move.getByRole('button', { name: 'Save' }).click();
  await expect(move.locator('.error')).toHaveText('You only have 5 in stock.');
  await move.getByLabel('How many did you sell?').fill('4');
  await move.getByLabel('Price for one, in $').fill('18');
  await move.getByLabel('Note (optional)').fill('IMEI 490154203237518');
  await expect(move.locator('.dk-after')).toContainText('5 becomes 1');
  await move.getByRole('button', { name: 'Save' }).click();
  await expect(move).toHaveCount(0);
  await expect(row.locator('.dk-count')).toHaveText('1running low');

  await row.getByRole('button', { name: /^Receive/ }).click();
  await move.getByLabel('How many came in?').fill('10');
  await move.getByLabel('What one cost you, in $').fill('11');
  await move.getByRole('button', { name: 'Save' }).click();
  await expect(row.locator('.dk-count')).toHaveText('11in stock');

  // The IMEI finds the sale again, with who sold it.
  await page.getByPlaceholder('Product, colour, IMEI, supplier or order').fill('490154203237518');
  await expect(page.locator('.dk-book tbody tr')).toHaveCount(1);
  await expect(page.locator('.dk-book tbody tr')).toContainText('Sold at the counter');
  await expect(page.locator('.dk-book tbody tr')).toContainText('Test owner');

  // Saving the product from an editor that was opened earlier never brings old stock back.
  const stale = await page.request.post('/api/staff/desk', { data: { type: 'product', id: p.id, product: { ...p.product, stock: 500, pieces: [{ quantity: 500 }] } } });
  expect(stale.ok()).toBe(true);
  const { products } = await (await page.request.get('/api/staff/desk')).json();
  expect(products.find((x: { id: number }) => x.id === p.id).stock).toBe(11);
  expect((await request.get(`/shop/${p.slug}`)).status()).toBe(200);

  await open(page, 'Dashboard');
  await expect(page.locator('.dk-figures')).toContainText('At the counter');
  await expect.poll(async () => Number((await page.locator('.dk-figures li', { hasText: 'At the counter' }).locator('b').textContent())!.replace(/[^\d.]/g, ''))).toBeGreaterThanOrEqual(72);
  await expect(page.locator('.dk-chart .sr td').last()).toContainText('$');
});

test('each colour and size is counted on its own, and whoever waits for one hears about that one', async ({ page, request }) => {
  await signIn(page);
  const p = await newProduct(page, { storage_options: ['128GB', '256GB'], storage_prices: { '256GB': 30 }, colors: [{ name: 'Black', hex: '#1c1c1c' }, { name: 'Blue', hex: '#4a5a78' }], pieces: [{ storage: '128GB', color: 'Black', quantity: 1 }] });
  expect(p.stock).toBe(1);
  const phone = phoneNumber();
  expect((await request.post('/api/stock-alerts', { data: { slug: p.slug, phone, storage: '256GB', color: 'Blue' } })).ok()).toBe(true);
  await page.reload();
  await open(page, 'Stock');
  const row = page.locator('.dk-stock > li', { hasText: p.name_en });
  const move = page.locator('.dk-move');
  const waits = page.locator('.dk-people li', { hasText: `${p.name_en}, 256GB, Blue` });
  await expect(row.locator('.dk-shelf li')).toHaveText(['Black128GB 1256GB 0', 'Blue128GB 0256GB 0']);
  // A black one in stock is no news for somebody who waits for a blue one.
  await expect(waits).toHaveCount(1);
  await expect(waits.getByRole('link', { name: /message/i })).toHaveCount(0);

  // One delivery with two of them.
  await row.getByRole('button', { name: /^Receive/ }).click();
  await move.getByRole('button', { name: 'Save' }).click();
  await expect(move.locator('.error')).toHaveText('Enter how many came in.');
  await move.getByLabel('256GB, Blue').fill('2');
  await move.getByLabel('128GB, Blue').fill('1');
  await expect(move.locator('.dk-after')).toContainText('1 becomes 4');
  expect((await new AxeBuilder({ page }).include('.dk-move').analyze()).violations).toEqual([]);
  await move.getByRole('button', { name: 'Save' }).click();
  await expect(move).toHaveCount(0);
  await expect(row.locator('.dk-shelf li')).toHaveText(['Black128GB 1256GB 0', 'Blue128GB 1256GB 2']);
  await expect(waits.locator('a[href*="wa.me"]')).toHaveAttribute('href', /256GB%2C%20Blue/);

  // A sale has to say which one, and knows its price and how many there are.
  await row.getByRole('button', { name: /^Sell/ }).click();
  await move.getByRole('button', { name: 'Save' }).click();
  await expect(move.locator('.error')).toHaveText('Choose which one.');
  await expect(move.getByLabel('256GB, Black')).toHaveCount(0);
  await move.getByLabel('256GB, Blue').check();
  await expect(move.getByLabel('Price for one, in $')).toHaveValue('30');
  await move.getByLabel('How many did you sell?').fill('3');
  await move.getByRole('button', { name: 'Save' }).click();
  await expect(move.locator('.error')).toHaveText('You only have 2 in stock.');
  await move.getByLabel('How many did you sell?').fill('1');
  await expect(move.locator('.dk-after')).toHaveText('256GB, Blue: 2 becomes 1');
  await move.getByRole('button', { name: 'Save' }).click();
  await expect(move).toHaveCount(0);

  // A count only changes what was filled in.
  await row.getByRole('button', { name: /^Other/ }).click();
  await move.getByLabel('128GB, Black').fill('0');
  await move.getByRole('button', { name: 'Save' }).click();
  await expect(move).toHaveCount(0);
  await expect(row.locator('.dk-shelf li')).toHaveText(['Black128GB 0256GB 0', 'Blue128GB 1256GB 1']);
  await expect(row.locator('.dk-count')).toContainText('2');

  await page.getByPlaceholder('Product, colour, IMEI, supplier or order').fill(p.name_en);
  await expect(page.locator('.dk-book tbody tr')).toHaveCount(5);
  await expect(page.locator('.dk-book tbody tr').first()).toContainText('128GB, Black');
  await expect(page.locator('.dk-book tbody tr').nth(1)).toContainText('256GB, Blue');

  // The shop opens on a blue one now.
  await page.goto(`/shop/${p.slug}`);
  await expect(page.locator('.buy legend').first()).toContainText('Blue');
  await expect(page.locator('.swatch').first()).toHaveAttribute('data-gone', 'true');
});

test('colours are counted when a product is added, and keep their pieces under a new name', async ({ page, request }) => {
  await signIn(page);
  await open(page, 'Products');
  const name = `Test phone ${crypto.randomUUID().slice(0, 8)}`;
  const edit = page.locator('.dk-edit');
  await page.getByRole('button', { name: 'Add a product' }).click();
  await edit.getByLabel('Name', { exact: true }).fill(name);
  await edit.getByLabel('Price in $').fill('500');
  for (const [i, colour] of ['Black', 'Blue'].entries()) {
    await edit.getByRole('button', { name: 'Add a colour' }).click();
    await edit.getByLabel('Colour name').nth(i).fill(colour);
  }
  await edit.getByLabel('Black', { exact: true }).fill('2');
  await edit.getByLabel('Blue', { exact: true }).fill('3');
  await expect(edit.locator('.dk-fixed')).toContainText('5');
  await edit.getByRole('button', { name: 'Save product' }).click();
  await expect(edit).toHaveCount(0);

  const pieces = async () => {
    const { products } = await (await page.request.get('/api/staff/desk')).json();
    const p = products.find((x: { name_en: string }) => x.name_en === name);
    return p && { id: p.id, slug: p.slug, stock: p.stock, blue: p.pieces.find((x: { color: string }) => x.color === 'Blue')?.stock ?? 0, navy: p.pieces.find((x: { color: string }) => x.color === 'Navy')?.stock ?? 0 };
  };
  expect(await pieces()).toMatchObject({ stock: 5, blue: 3, navy: 0 });

  const row = page.locator('.dk-products button', { hasText: name });
  await row.click();
  await edit.getByLabel('Colour name').nth(1).fill('Navy');
  await expect(edit.getByText('not of a size and colour on this list')).toHaveCount(0);
  await edit.getByRole('button', { name: 'Save product' }).click();
  await expect(edit).toHaveCount(0);
  expect(await pieces()).toMatchObject({ stock: 5, blue: 0, navy: 3 });

  // A colour that leaves the list leaves its pieces on the shelf, and the shop stops selling them.
  await row.click();
  await edit.getByLabel('Colour name').nth(1).locator('..').getByRole('button').click();
  await expect(edit.getByText('3 pieces in stock are not of a size and colour on this list')).toBeVisible();
  await edit.getByLabel('Colour name').nth(0).fill('Black');
  await edit.getByRole('button', { name: 'Save product' }).click();
  await expect(edit).toHaveCount(0);
  const now = (await pieces())!;
  expect(now).toMatchObject({ stock: 5, navy: 3 });
  await open(page, 'Stock');
  await expect(page.locator('.dk-stock > li', { hasText: name }).locator('[data-loose]')).toHaveText('Navy, not in the shop 3');
  await page.goto(`/shop/${now.slug}`);
  await expect(page.locator('.buy-stock')).toHaveText('In stock, two left');

  expect((await page.request.post('/api/staff/desk', { data: { type: 'product_delete', id: now.id } })).ok()).toBe(true);
  expect(await pieces()).toBeUndefined();
  expect((await request.get(`/shop/${now.slug}`)).status()).toBe(404);
});

test('shop details typed in Settings show on the site', async ({ page, request }) => {
  await signIn(page);
  await open(page, 'Settings');
  await page.getByLabel('Phone number to show').fill('70 555 123');
  await page.getByLabel('WhatsApp number').fill('70 555 123');
  await page.getByLabel('Instagram link').fill('not a link');
  await page.getByRole('button', { name: 'Save shop details' }).click();
  await expect(page.locator('.field .error')).toHaveText('Paste the full link, starting with https.');
  await page.getByLabel('Instagram link').fill('instagram.com/test-shop');
  await page.getByLabel('Opening hours').fill('Monday to Friday 10:00 to 19:00');
  await page.getByRole('button', { name: 'Save shop details' }).click();
  await expect(page.getByText('Saved. The site shows it now.')).toBeVisible();
  const html = await (await request.get('/contact')).text();
  expect(html).toContain('70 555 123');
  expect(html).toContain('Monday to Friday 10:00 to 19:00');
  expect(html).toContain('https://instagram.com/test-shop');
  await page.goto('/');
  // In the first screen, and in the corner once that one has scrolled away.
  const chat = page.getByRole('link', { name: 'Message us on WhatsApp' });
  await expect(chat).toHaveCount(1);
  await expect(chat).toHaveAttribute('href', /^https:\/\/wa\.me\/96170555123\?/);
  await page.locator('footer').scrollIntoViewIfNeeded();
  await expect(page.locator('[data-chat]').getByRole('link')).toBeVisible();
  // Ordering by chat: the message says which one, and links to it.
  await page.goto('/shop/iphone-15-pro');
  await choose(page, '512GB');
  await page.locator('.swatch', { hasText: 'Black titanium' }).locator('input').check();
  const message = async (link: Locator) => new URL((await link.getAttribute('href'))!).searchParams.get('text')!;
  const order = await message(page.getByRole('link', { name: 'Order on WhatsApp' }));
  expect(order).toContain('iPhone 15 Pro, 512GB, Black titanium, $999');
  expect(order).toContain('/shop/iphone-15-pro?colour=Black+titanium');
  await page.locator('.add').click();
  await page.goto('/checkout');
  await choose(page, 'In the city');
  await expect.poll(() => message(page.getByRole('link', { name: 'Order on WhatsApp instead' }))).toMatch(/1 x iPhone 15 Pro, 512GB, Black titanium, \$999\n.*\/shop\/iphone-15-pro\nDeliver to: In the city$/);
});

test('staff have their own account, and a new password ends every other visit', async ({ page, browser, baseURL }) => {
  await signIn(page);
  await open(page, 'Settings');
  const who = { email: `staff-${crypto.randomUUID().slice(0, 8)}@example.test`, password: 'first-password' };
  await page.getByRole('button', { name: 'Add someone' }).click();
  const form = page.locator('.dk-account');
  await form.getByLabel('Name').fill('Rana');
  await form.getByLabel('Email').fill(who.email);
  await form.getByLabel('Password').fill(who.password);
  await form.getByRole('button', { name: 'Add account' }).click();
  await expect(page.locator('.dk-team')).toContainText(who.email);

  const visitor = { baseURL, extraHTTPHeaders: { 'CF-Connecting-IP': `2001:db8::${crypto.randomUUID().slice(0, 4)}` } };
  const [first, second] = [await browser.newContext(visitor), await browser.newContext(visitor)];
  const [here, there] = [await first.newPage(), await second.newPage()];
  await signIn(here, who);
  await signIn(there, who);
  // Staff do the work of the shop. Who works there, and making accounts, is for the owner.
  const seen = await (await first.request.get('/api/staff/desk')).json();
  expect(seen.team).toEqual([]);
  expect(JSON.stringify(seen)).not.toContain('password');
  expect((await first.request.post('/api/staff/desk', { data: { type: 'account', id: null, name: 'Mine', email: 'mine@example.test', role: 'owner', active: true, password: 'long-enough-1' } })).status()).toBe(403);

  await open(here, 'Settings');
  await expect(here.getByRole('heading', { name: 'Who works here' })).toHaveCount(0);
  await here.getByLabel('Password now').fill('wrong-password');
  await here.getByLabel('New password').fill('second-password');
  await here.getByRole('button', { name: 'Change password' }).click();
  await expect(here.locator('.field .error')).toHaveText('That is not your current password.');
  await here.getByLabel('Password now').fill(who.password);
  await here.getByRole('button', { name: 'Change password' }).click();
  await expect(here.getByText('Your password is changed.')).toBeVisible();
  expect((await first.request.get('/api/staff/desk')).status()).toBe(200);
  expect((await second.request.get('/api/staff/desk')).status()).toBe(401);
  await first.close();
  await second.close();
});

test('promo codes and delivery areas can be added and taken away', async ({ page, request }) => {
  await signIn(page);
  await open(page, 'Prices');
  const code = `T${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  const form = page.locator('.dk-addline', { has: page.getByRole('button', { name: 'Add code' }) });
  await form.getByLabel('Code').fill(code);
  await form.getByLabel('How many percent').fill('150');
  await form.getByRole('button', { name: 'Add code' }).click();
  await expect(form.locator('.error')).toHaveText('A percentage cannot be more than 100.');
  await form.getByLabel('How many percent').fill('10');
  await form.getByRole('button', { name: 'Add code' }).click();
  const row = page.locator('tr', { hasText: code });
  await expect(row).toContainText('10%');
  const bag = { payment_method: 'pickup', items: [{ slug: 'magsafe-charger', qty: 1, storage: null, color: null }], promo_code: code };
  const quote = await (await request.post('/api/quote', { data: bag })).json();
  expect(Number(quote.discount)).toBeGreaterThan(0);
  page.once('dialog', (d) => d.accept());
  await row.getByRole('button', { name: `Delete ${code}` }).click();
  await expect(row).toHaveCount(0);
  expect((await request.post('/api/quote', { data: bag })).status()).not.toBe(200);
});

const areas = ['Dashboard', 'Orders', 'Repairs', 'Trade-ins', 'Messages', 'Stock', 'Products', 'Prices', 'Customers', 'Settings'];
for (const width of [360, 1280]) {
  test(`the desk is accessible and fits at ${width}px`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 850 });
    await signIn(page);
    for (const area of areas) {
      await page.evaluate((a) => { location.hash = a; }, area);
      await expect(page.getByRole('heading', { level: 1, name: area })).toBeVisible();
      await page.waitForLoadState('networkidle');
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth), { message: `${area} scrolls sideways` }).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(violations.map((v) => `${area}: ${v.id}: ${v.nodes.slice(0, 4).map((n) => `${n.target.join(' ')} (${n.any[0]?.message ?? ''})`).join(' | ')}`)).toEqual([]);
    }
  });
}

test('links of the old shop still lead somewhere', async ({ request }) => {
  const to = async (path: string) => { const r = await request.get(path, { maxRedirects: 0 }); return [r.status(), r.headers().location ?? null]; };
  expect(await to('/product/iphone-15-pro?ref=chat')).toEqual([308, '/shop/iphone-15-pro?ref=chat']);
  expect(await to('/ar/product/iphone-15-pro')).toEqual([308, '/shop/iphone-15-pro']);
  expect(await to('/en')).toEqual([308, '/']);
  expect(await to('/cart')).toEqual([308, '/checkout']);
  expect(await to('/deals')).toEqual([308, '/shop?show=deals']);
  expect(await to('/shop?model=iPhone+15+Pro&category=accessories')).toEqual([308, '/shop?show=accessories&fits=iPhone+15+Pro']);
  expect(await to('/admin/login')).toEqual([308, '/admin']);
  expect(await to('/admin/orders/5')).toEqual([308, '/admin']);
  for (const page of ['/admin', '/shop', '/track', '/contact', '/privacy']) expect((await to(page))[0], page).toBe(200);
  expect((await to('/argentina'))[0]).toBe(404);
});
