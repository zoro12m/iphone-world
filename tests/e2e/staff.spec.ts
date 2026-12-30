import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import { choose, expect, newProduct, phoneNumber, signIn, test } from './helpers';

const open = (page: Page, area: string) => page.locator('.dk-side nav').getByRole('link', { name: area }).click();
const tab = (page: Page, name: string) => page.locator('.dk-tabs').getByRole('link', { name }).click();

test('staff move an order along, and the customer sees it without staff names', async ({ page, request }) => {
  const phone = phoneNumber();
  const order = await (await request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Desk Test', phone, payment_method: 'pickup', expected_total: 25, items: [{ slug: 'usb-c-power-adapter', qty: 1, storage: null, color: null }] } })).json();
  expect(order.number).toMatch(/^IW-/);

  await signIn(page);
  await open(page, 'Orders');
  const row = page.locator('.dk-list > li', { hasText: order.number });
  await row.getByRole('link').click();
  await page.locator('.dk-pane').getByRole('button', { name: 'Confirm the order' }).click();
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
  await editor.locator('input[type=file][accept^=image]').setInputFiles('public/icon-512.png');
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

test('a photo from an iPhone arrives small, and lists show a smaller copy of it', async ({ page, request }) => {
  await signIn(page);
  await open(page, 'Products');
  const pictures = async (files: string[]) => {
    const name = `Photo test ${crypto.randomUUID().slice(0, 8)}`;
    await page.getByRole('button', { name: 'Add a product' }).click();
    const editor = page.locator('.dk-edit');
    await editor.getByLabel('Name', { exact: true }).fill(name);
    await editor.getByLabel('Price in $').fill('19.5');
    await editor.locator('input[type=file][accept^=image]').setInputFiles(files);
    await expect(editor.locator('.dk-photos img')).toHaveCount(files.length);
    await editor.getByRole('button', { name: 'Save product' }).click();
    await expect(editor).toHaveCount(0);
    return `/shop/${name.toLowerCase().replaceAll(' ', '-')}`;
  };
  const shown = async (address: string) => {
    await page.goto(address);
    const img = page.locator('img.photo').first();
    // It is there, and not only its address.
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
    return { large: (await img.getAttribute('src'))!, set: (await img.getAttribute('srcset')) ?? '' };
  };
  const size = async (url: string) => { const r = await request.get(url); return { type: r.headers()['content-type'], kept: r.headers()['cache-control'], bytes: (await r.body()).length }; };

  const photo = 'public/photos/iphone-16-pro-natural.webp';
  const one = await shown(await pictures([photo]));
  expect(one.large).toMatch(/^\/img\/[0-9a-f-]{36}-1000w\.webp$/);
  expect(one.set).toBe(`${one.large.replace('1000w', '640w')} 640w, ${one.large} 1000w`);
  const [large, copy] = await Promise.all([size(one.large), size(one.large.replace('1000w', '640w'))]);
  expect(large).toMatchObject({ type: 'image/webp', kept: 'public, max-age=31536000, immutable' });
  expect(copy.bytes).toBeLessThan(large.bytes);

  // Safari cannot write WebP, and hands over a PNG without a word. Its JPEGs are much finer than those of others, so much larger too.
  await page.goto('/admin#Products');
  await page.evaluate(() => {
    const real = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (done, type, quality) { real.call(this, done, type === 'image/webp' ? 'image/png' : type, 1 - (1 - quality!) ** 1.6); };
  });
  const two = await shown(await pictures(['public/photos/iphone-16-pro-natural-2.webp', 'public/icon-512.png']));
  expect(two.large).toMatch(/^\/img\/[0-9a-f-]{36}-1000w\.jpg$/);
  const [largeJpeg, copyJpeg] = await Promise.all([size(two.large), size(two.large.replace('1000w', '640w'))]);
  expect(largeJpeg).toMatchObject({ type: 'image/jpeg' });
  // Nobody waits for a photo longer because it was added with an iPhone.
  expect(largeJpeg.bytes).toBeLessThan(150_000);
  expect(copyJpeg.bytes).toBeLessThan(80_000);
  // One that is small already has one size.
  expect(await page.locator('img[src^="/img/"]:not([src*="w."])').count()).toBeGreaterThan(0);

  // Only photos of the shop come from this address.
  for (const wrong of ['x.webp', `${crypto.randomUUID()}.webp`, `${crypto.randomUUID()}.svg`, '..%2F..%2Fsecret.webp']) expect((await request.get(`/img/${wrong}`)).status(), wrong).toBe(404);
  await page.goto('/admin');
  expect((await page.request.post('/api/staff/photo?name=../other', { data: Buffer.from('RIFF0000WEBP'), headers: { 'Content-Type': 'image/webp' } })).status()).toBe(422);
});

test('the list of orders on a phone says who it is and where it goes', async ({ page, request }) => {
  const city = 'Al Mina, Tripoli', name = `Rana ${crypto.randomUUID().slice(0, 4)}`;
  const { number } = await (await request.post('/api/orders', { data: { key: crypto.randomUUID(), name, phone: phoneNumber(), payment_method: 'cod', zone_id: 1, city, address: 'Street 1', expected_total: 332, items: [{ slug: 'iphone-12', qty: 1, storage: '128GB', color: 'Black' }] } })).json();
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page);
  await page.goto('/admin#Orders');
  const who = page.locator('.dk-list li', { hasText: number }).locator('.dk-who');
  await expect(who).toContainText(`${name}`);
  await expect(who).toContainText(city, { useInnerText: true });
  // All of it is there, not cut off at the end.
  expect(await who.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
  // The number is one tap away.
  await page.locator('.dk-list li', { hasText: number }).locator('a').click();
  await expect(page.getByRole('link', { name: /^Call / })).toBeVisible();
});

test('new orders are there as soon as staff look, and never disturb someone who is typing', async ({ page, request }) => {
  const order = async () => (await (await request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Just Now', phone: phoneNumber(), payment_method: 'pickup', expected_total: 15, items: [{ slug: 'usb-c-cable', qty: 1, storage: null, color: null }] } })).json()).number as string;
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
  const p = await newProduct(page.request);
  await page.reload();
  await open(page, 'Stock');
  await page.getByLabel('Find a product').fill(p.name_en);
  const row = page.locator('.dk-stock > li', { hasText: p.name_en });
  const move = page.locator('.dk-move'), bought = page.locator('.dk-purchase');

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

  // The owner writes down what it cost at once, and comes back to the stock.
  await row.getByRole('link', { name: /^Receive/ }).click();
  await bought.getByLabel('How many?').fill('10');
  await bought.getByLabel('One cost, in $').fill('11');
  await bought.getByRole('button', { name: 'Save the purchase' }).click();
  await expect(page.locator('.dk-pane')).toContainText(p.name_en);
  await open(page, 'Stock');
  await expect(row.locator('.dk-count')).toHaveText('11in stock');

  // The IMEI finds the sale again, with who sold it.
  await tab(page, 'In and out');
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
  await expect(page.locator('.dk-where')).toContainText('At the counter');
  await expect.poll(async () => Number((await page.locator('.dk-where li', { hasText: 'At the counter' }).locator('b').textContent())!.replace(/[^\d.]/g, ''))).toBeGreaterThanOrEqual(72);
  await expect(page.locator('.dk-chart .sr td').last()).toContainText('$');
});

test('each colour and size is counted on its own, and whoever waits for one hears about that one', async ({ page, request }) => {
  await signIn(page);
  const p = await newProduct(page.request, { storage_options: ['128GB', '256GB'], storage_prices: { '256GB': 30 }, colors: [{ name: 'Black', hex: '#1c1c1c' }, { name: 'Blue', hex: '#4a5a78' }], pieces: [{ storage: '128GB', color: 'Black', quantity: 1 }] });
  expect(p.stock).toBe(1);
  const phone = phoneNumber();
  expect((await request.post('/api/stock-alerts', { data: { slug: p.slug, phone, storage: '256GB', color: 'Blue' } })).ok()).toBe(true);
  await page.reload();
  await open(page, 'Stock');
  await tab(page, 'Someone waits');
  const row = page.locator('.dk-stock > li', { hasText: p.name_en });
  const move = page.locator('.dk-move');
  const waits = page.locator('.dk-people li', { hasText: `${p.name_en}, 256GB, Blue` });
  await expect(row.locator('.dk-shelf li')).toHaveText(['Black128GB 1256GB 0', 'Blue128GB 0256GB 0']);
  // A black one in stock is no news for somebody who waits for a blue one.
  await expect(waits).toHaveCount(1);
  await expect(waits.getByRole('link', { name: /message/i })).toHaveCount(0);

  // One delivery with two of them.
  await row.getByRole('button', { name: /^Other/ }).click();
  await move.getByRole('radio', { name: 'Received' }).check();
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

  await tab(page, 'In and out');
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
  // The shade follows the name until somebody chooses one, and then it stays.
  const shade = edit.locator('input[type=color]').nth(1);
  await expect(shade).toHaveValue('#447792');
  await shade.fill('#123456');
  await edit.getByLabel('Colour name').nth(1).fill('Red');
  await expect(shade).toHaveValue('#123456');
  await edit.getByLabel('Colour name').nth(1).fill('Blue');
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
  await page.getByLabel('Find a product').fill(name);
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
  await page.getByRole('navigation', { name: 'Browse the shop' }).scrollIntoViewIfNeeded();
  await expect(page.locator('[data-chat]').getByRole('link')).toBeVisible();
  // The end of the site has its own way to WhatsApp, so the round button leaves it alone.
  await page.locator('footer').getByRole('link', { name: 'WhatsApp' }).scrollIntoViewIfNeeded();
  await expect(page.locator('[data-chat] a')).toBeHidden();
  // Asking by chat: the message says which one, links to it, and does not pretend to be an order.
  await page.goto('/shop/iphone-15-pro');
  await choose(page, '512GB');
  await page.locator('.swatch', { hasText: 'Black titanium' }).locator('input').check();
  const message = async (link: Locator) => new URL((await link.getAttribute('href'))!).searchParams.get('text')!;
  const question = await message(page.getByRole('link', { name: 'Ask about this on WhatsApp' }));
  expect(question).toContain('iPhone 15 Pro, 512GB, Black titanium, $999');
  expect(question).toContain('/shop/iphone-15-pro?storage=512GB&colour=Black+titanium');
  await page.locator('.add').click();
  await page.goto('/checkout');
  await choose(page, 'In the city');
  await expect.poll(() => message(page.getByRole('link', { name: 'Ask about this on WhatsApp' }))).toMatch(/1 x iPhone 15 Pro, 512GB, Black titanium, \$999[\s\S]*This is a question, not an order yet\./);
});

test('staff have their own account, and a new password ends every other visit', async ({ page, browser, baseURL }) => {
  await signIn(page);
  await open(page, 'Settings');
  const who = { email: `staff-${crypto.randomUUID().slice(0, 8)}@example.test`, password: 'first-password' };
  await tab(page, 'Who works here');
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
  await expect(here.locator('.dk-tabs')).not.toContainText('Who works here');
  await tab(here, 'Your password');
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
  await tab(page, 'Promo codes');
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
  await row.getByRole('button', { name: `Delete ${code}` }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete it' }).click();
  await expect(row).toHaveCount(0);
  expect((await request.post('/api/quote', { data: bag })).status()).not.toBe(200);
});

const areas = ['Dashboard', 'Orders', 'Orders/done', 'Repairs', 'Trade-ins', 'Messages', 'Customers', 'Stock', 'Stock/book', 'Buying', 'Buying/buy', 'Buying/still', 'Buying/suppliers', 'Products', 'Products/categories', 'Prices', 'Prices/trade-in', 'Prices/delivery', 'Prices/sale', 'Prices/codes', 'Settings', 'Settings/password', 'Settings/team'];
for (const width of [360, 1280]) {
  test(`the desk is accessible and fits at ${width}px`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 850 });
    await signIn(page);
    for (const area of areas) {
      await page.evaluate((a) => { location.hash = a; }, area);
      await expect(page.getByRole('heading', { level: 1, name: area.split('/')[0] })).toBeVisible();
      await page.waitForLoadState('networkidle');
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth), { message: `${area} scrolls sideways` }).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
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
  expect(await to('/repairs')).toEqual([308, '/repair']);
  expect(await to('/shop?model=iPhone+15+Pro&category=accessories')).toEqual([308, '/shop?show=accessories&fits=iPhone+15+Pro']);
  expect(await to('/admin/login')).toEqual([308, '/admin']);
  expect(await to('/admin/orders/5')).toEqual([308, '/admin']);
  for (const page of ['/admin', '/shop', '/track', '/contact', '/privacy']) expect((await to(page))[0], page).toBe(200);
  expect((await to('/argentina'))[0]).toBe(404);
});

test('a new iPhone: choose the model, tap what is there, and type only price and pieces', async ({ page }) => {
  await signIn(page);
  await open(page, 'Products');
  await page.getByRole('button', { name: 'Add a product' }).first().click();
  const edit = page.locator('.dk-edit');
  const model = edit.getByLabel('Which iPhone is it?'), title = edit.getByLabel('Name', { exact: true });
  const tap = (name: string) => edit.getByRole('checkbox', { name, exact: true });
  await expect(edit.getByRole('checkbox', { name: '256GB' })).toHaveCount(0);
  await model.selectOption('iPhone 17 Pro');
  await expect(title).toHaveValue('iPhone 17 Pro');
  await expect(edit.getByLabel('Brand')).toHaveValue('Apple');
  // Out of order, and they still stand from small to large.
  for (const name of ['512GB', '256GB', 'Silver']) await tap(name).check();
  await edit.getByLabel('Price for 512GB').fill('2199');
  // A colour somebody types stays a field, also when it is the name of a button.
  await edit.getByRole('button', { name: 'Add a colour' }).click();
  await edit.getByLabel('Colour name').pressSequentially('Deep blue');
  await expect(edit.getByLabel('Colour name')).toBeFocused();
  await edit.getByLabel('Colour name').fill('Signed');

  // Another model after all: what it has too stays, with its price, and so does what was typed.
  await model.selectOption('iPhone Duo');
  await expect(title).toHaveValue('iPhone Duo');
  await expect(tap('Silver')).toHaveCount(0);
  await expect(tap('512GB')).toBeChecked();
  await expect(edit.getByLabel('Price for 512GB')).toHaveValue('2199');
  await expect(edit.getByLabel('Colour name')).toHaveValue('Signed');
  await edit.getByLabel('Colour name').locator('..').getByRole('button', { name: 'Remove' }).click();
  for (const name of ['Star white', 'Night sky']) await tap(name).check();
  const name = `iPhone Duo, test ${crypto.randomUUID().slice(0, 6)}`;
  await title.fill(name);
  await expect(model).toHaveValue('iPhone Duo');
  await edit.getByLabel('Price in $').fill('1999');

  // Without numbers it would be sold out, so the desk asks first.
  await edit.getByRole('button', { name: 'Save product' }).click();
  await page.getByRole('button', { name: 'Go back and count' }).click();
  await edit.getByLabel('256GB, Night sky').fill('2');
  await edit.getByLabel('512GB, Star white').fill('1');
  expect((await new AxeBuilder({ page }).include('.dk-edit').analyze()).violations.map((v) => v.id)).toEqual([]);
  await edit.getByRole('button', { name: 'Save product' }).click();
  await expect(edit).toHaveCount(0);
  const { products } = await (await page.request.get('/api/staff/desk')).json();
  const made = products.find((p: { name_en: string }) => p.name_en === name);
  expect(made).toMatchObject({ brand: 'Apple', stock: 3, storage_options: ['256GB', '512GB'], storage_prices: { '512GB': 2199 } });
  expect(made.colors.map((c: { name: string }) => c.name)).toEqual(['Night sky', 'Star white']);

  // Opened again, the same buttons are on. Off and on again changes nothing.
  await page.locator('.dk-products button', { hasText: name }).click();
  await expect(edit.getByLabel('Colour name')).toHaveCount(0);
  for (const what of ['256GB', 'Night sky']) { await tap(what).uncheck(); await tap(what).check(); }
  await expect(edit.getByText('not of a size and colour on this list')).toHaveCount(0);
  await edit.getByRole('button', { name: 'Close' }).click();
  await expect(edit).toHaveCount(0);

  await page.goto(`/shop/${made.slug}?storage=512GB&colour=Star+white`);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('iPhone Duo');
  await expect(page.locator('main')).toContainText('$2,199');
  await expect(page.locator('.add')).toBeEnabled();
});
