import { fileURLToPath } from 'node:url';
import { addToBag, allOfIt, asOwner, cards, deskAddress, expect, fillCheckout, newProduct, phoneNumber, rest, restHeaders as headers, signIn, test } from './helpers';
import type { APIRequestContext, Page } from '@playwright/test';

// The second round of checks, 1 January 2027: what customers settle by themselves, a page for each iPhone, and the larger jobs of the desk.

const row = async (request: APIRequestContext, table: string, number: string) => (await (await request.get(`${rest}/${table}?number=eq.${number}`, { headers })).json())[0];
const order = async (request: APIRequestContext, slug: string, over: object = {}) => {
  const answer = await request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Test Person', phone: phoneNumber(), email: '', payment_method: 'pickup', zone_id: null, city: '', address: '', notes: '', promo_code: '', items: [{ slug, qty: 1, storage: null, color: null }], expected_total: 20, ...over } });
  expect(answer.ok(), await answer.text()).toBe(true);
  return (await answer.json()) as { number: string; link_key: string };
};
const stockOf = async (request: APIRequestContext, id: number) => (await (await request.get(`${rest}/products?id=eq.${id}&select=stock`, { headers })).json())[0].stock as number;
const save = async (request: APIRequestContext, data: object) => { const r = await request.post('/api/staff/desk', { data }); expect(r.ok(), await r.text()).toBe(true); };

test.describe('finding what fits', () => {
  test('a case for an iPhone that we do not have leads to what fits that iPhone', async ({ page }) => {
    await page.goto('/shop?q=iphone+13+pro+case');
    await expect(cards(page)).toHaveCount(0);
    await page.getByRole('button', { name: /^Everything that fits the iPhone 13 Pro: \d/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('What fits your iPhone 13 Pro');
    await expect(cards(page).first()).toBeVisible();
    await page.getByRole('link', { name: 'Repairs and more for the iPhone 13 Pro' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('iPhone 13 Pro');
  });

  test('a charger that fits every iPhone is an answer for one of them, and a case for its bigger brother is not', async ({ request }) => {
    await asOwner(request);
    const mark = crypto.randomUUID().slice(0, 6);
    const all = await newProduct(request, { name_en: `Wall charger ${mark}`, fits_all: true }), big = await newProduct(request, { name_en: `iPhone 11 Pro Max case ${mark}`, compatible_models: ['iPhone 11 Pro Max'] });
    const html = async (q: string) => (await request.get(`/shop?q=${encodeURIComponent(q)}`)).text();
    expect(await html(`iphone 11 charger ${mark}`)).toContain(`/shop/${all.slug}`);
    expect(await html(`iphone 11 case ${mark}`)).not.toMatch(new RegExp(`<a[^>]+href="/shop/${big.slug}"`));
  });

  test('somebody who types the size and the colour sees that one, at its price', async ({ page }) => {
    await page.goto('/shop?q=iphone+15+pro+512+blue');
    await expect(cards(page)).toHaveCount(1);
    await expect(cards(page).first()).toContainText('$999');
    await cards(page).first().getByRole('link').first().click();
    await expect(page.locator('.choice', { hasText: '512GB' }).locator('input')).toBeChecked();
    await expect(page.locator('.swatch input').first()).toBeChecked();
  });

  test('every iPhone has a page with its repairs, what fits it and what an old one is worth', async ({ page, request }) => {
    await page.goto('/iphone/15-pro');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('iPhone 15 Pro');
    await expect(page.getByRole('link', { name: /^Screen.*\$219$/ })).toHaveAttribute('href', '/repair?fix=screen&model=iPhone+15+Pro');
    await expect(page.getByText('We give up to $440')).toBeVisible();
    await page.getByRole('link', { name: /^Screen/ }).click();
    await expect(page.getByLabel('Which phone is it?')).toHaveValue('iPhone 15 Pro');
    for (const wrong of ['/iphone/99', '/iphone/iPhone%2015']) expect((await request.get(wrong)).status(), wrong).toBe(404);
    const map = await (await request.get('/sitemap.xml')).text();
    expect(map).toContain('/iphone/15-pro<');
  });
});

test.describe('the link of a customer', () => {
  test('opens their order without the number, and takes it back as long as nobody started', async ({ page, request }) => {
    await asOwner(request);
    const p = await newProduct(request), { number, link_key } = await order(request, p.slug);
    expect(await stockOf(request, p.id)).toBe(4);
    await page.goto(`/track?ref=${number}&key=${link_key}`);
    await expect(page.getByLabel('Phone number')).toHaveCount(0);
    await expect(page.locator('.journey-ref')).toHaveText(number);
    await page.getByRole('button', { name: 'Cancel this order' }).click();
    await page.getByRole('button', { name: 'Keep it' }).click();
    await page.getByRole('button', { name: 'Cancel this order' }).click();
    await page.getByRole('button', { name: 'Yes, cancel it' }).click();
    await expect(page.getByRole('heading', { name: 'Cancelled' })).toBeVisible();
    expect(await stockOf(request, p.id)).toBe(5);
    expect((await row(request, 'orders', number)).status).toBe('cancelled');
    // The page of somebody else, or a key that is not right, says nothing.
    await page.goto(`/track?ref=${number}&key=${'x'.repeat(link_key.length)}`);
    await expect(page.locator('.journey')).toHaveCount(0);
    await expect(page.getByLabel('Phone number')).toBeVisible();
  });

  test('is too late to cancel when the shop already confirmed it', async ({ page, request }) => {
    await asOwner(request);
    const p = await newProduct(request), { number, link_key } = await order(request, p.slug);
    await page.goto(`/track?ref=${number}&key=${link_key}`);
    await page.getByRole('button', { name: 'Cancel this order' }).click();
    await save(request, { type: 'order', number, status: 'confirmed' });
    await page.getByRole('button', { name: 'Yes, cancel it' }).click();
    await expect(page.locator('.journey')).toContainText('We are getting it ready.');
    expect((await row(request, 'orders', number)).status).toBe('confirmed');
  });

  test('says yes to the price of a repair, and the desk reads it', async ({ page, request }) => {
    await asOwner(request);
    const made = await request.post('/api/repairs', { data: { key: crypto.randomUUID(), name: 'Test Person', phone: phoneNumber(), model: 'iPhone 14', services: ['screen'], details: '', date: '', time: '' } });
    expect(made.ok(), await made.text()).toBe(true);
    const { number } = await made.json();
    await save(request, { type: 'repair', number, status: 'waiting_approval', amount: 130 });
    const { link_key } = await row(request, 'repair_bookings', number);
    await page.goto(`/track?ref=${number}&key=${link_key}`);
    await expect(page.getByRole('heading', { name: 'Shall we repair it for $130?' })).toBeVisible();
    await page.getByRole('button', { name: 'Yes, repair it' }).click();
    await expect(page.locator('.journey')).toContainText('You said yes to the price.');
    const [note] = await (await request.get(`${rest}/notifications?ref=eq.${number}&order=id.desc&limit=1`, { headers })).json();
    expect(note.body).toContain('Yes to the repair');
    expect(note.body).not.toContain('Test Person');
    // Another price is another question.
    await save(request, { type: 'repair', number, status: 'waiting_approval', amount: 150 });
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Shall we repair it for $150?' })).toBeVisible();
  });
});

test.describe('ordering with trouble on the way', () => {
  const start = async (page: Page, request: APIRequestContext, over: object = {}) => {
    await asOwner(request);
    const p = await newProduct(request, over);
    await page.goto(`/shop/${p.slug}`);
    await addToBag(page);
    await page.goto('/checkout');
    const phone = phoneNumber();
    await fillCheckout(page, phone);
    return { p, phone, orders: async () => (await (await request.get(`${rest}/orders?phone=like.*${phone.slice(-6)}&select=number,notes,total`, { headers })).json()) as { number: string; notes: string; total: number }[] };
  };
  const place = (page: Page) => page.getByRole('button', { name: /^Place order/ });

  test('without a connection nothing is lost, and the second try is one order', async ({ page, request, context }) => {
    const { p, orders } = await start(page, request);
    await expect(place(page)).toBeEnabled();
    await context.setOffline(true);
    await place(page).click();
    await expect(page.locator('.co').getByRole('alert').first()).toBeVisible();
    await expect(page.getByLabel('Town or city')).toHaveValue('Test town');
    // It waits, and says so. Online again, it goes out by itself.
    await expect(page.locator('.co').getByRole('alert').first()).toContainText('Your order waits here');
    await context.setOffline(false);
    await expect(page.getByText(/IW-[A-Z0-9]+/).first()).toBeVisible({ timeout: 15_000 });
    expect(await orders()).toHaveLength(1);
    expect(await stockOf(request, p.id)).toBe(4);
  });

  test('an order that waits for a connection does not go out when somebody says no, or changes something', async ({ page, request, context }) => {
    const { orders } = await start(page, request);
    for (const stop of [() => page.getByRole('button', { name: 'Do not send it by itself' }).click(), () => page.getByLabel('Full name').fill('Somebody else')]) {
      await expect(place(page)).toBeEnabled();
      await context.setOffline(true);
      await place(page).click();
      await expect(page.getByText('Your order waits here')).toBeVisible();
      await stop();
      await expect(page.getByText('Your order waits here')).toHaveCount(0);
      await context.setOffline(false);
      await page.waitForTimeout(600);
      expect(await orders()).toHaveLength(0);
    }
    // The connection is back and the prices are being asked again. Whoever says no in that moment is heard as well.
    await expect(place(page)).toBeEnabled();
    await context.setOffline(true);
    await place(page).click();
    await expect(page.getByText('Your order waits here')).toBeVisible();
    let asked = 0;
    await page.route('**/api/quote', async (route) => { asked++; await new Promise((done) => setTimeout(done, 900)); await route.continue(); });
    await context.setOffline(false);
    await expect.poll(() => asked).toBeGreaterThan(0);
    await page.getByRole('button', { name: 'Do not send it by itself' }).click();
    await page.waitForTimeout(1600);
    expect(await orders()).toHaveLength(0);
    await page.unroute('**/api/quote');
    await place(page).click();
    await expect.poll(async () => (await orders()).length, { timeout: 10_000 }).toBe(1);
  });

  test('two quick taps are one order, and going back does not bring the bag again', async ({ page, request }) => {
    const { p, orders } = await start(page, request);
    await place(page).dblclick();
    // They leave while the truck is still driving away. The order is in, so their bag is empty.
    await expect.poll(async () => (await orders()).length).toBe(1);
    await expect(page.getByRole('link', { name: /^Bag/ }).first()).not.toHaveAccessibleName(/1 item/);
    await page.goto('/checkout');
    await expect(page.getByRole('heading', { name: 'Your bag is empty' })).toBeVisible();
    expect(await orders()).toHaveLength(1);
    expect(await stockOf(request, p.id)).toBe(4);
  });

  test('a price that changed in between is never charged without a word', async ({ page, request }) => {
    const { p, orders } = await start(page, request);
    await expect(page.getByText('In the city').first()).toBeVisible();
    // The old price has to be checked before it changes, or there is nothing to say about it.
    await expect(page.locator('.co-sum .sum dt')).toHaveText('You pay in cash');
    await expect(page.locator('.co-sum dl')).toHaveAttribute('aria-busy', 'false');
    await save(request, { type: 'product', id: p.id, product: { ...p.product, price: 25 } });
    await place(page).click();
    await expect(page.locator('.co').getByRole('alert').first()).toContainText('The total is now $28');
    expect(await orders()).toHaveLength(0);
    // A second tap within a second is no answer: nobody has read the new total yet.
    await page.waitForTimeout(1000);
    await place(page).click();
    await expect(page.getByText(/IW-[A-Z0-9]+/).first()).toBeVisible({ timeout: 15_000 });
    expect(Number((await orders())[0].total)).toBe(28);
  });

  test('the driver gets the place on the map, only after a tap', async ({ page, request, context }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 34.4367, longitude: 35.8344, accuracy: 15 });
    const { orders } = await start(page, request);
    await page.getByLabel('Note for us (optional)').fill('Call first');
    await page.getByRole('button', { name: 'Add where I am now' }).click();
    await expect(page.getByText('The driver gets this place on the map.')).toBeVisible();
    await place(page).click();
    await expect(page.getByText(/IW-[A-Z0-9]+/).first()).toBeVisible({ timeout: 15_000 });
    const [{ number, notes }] = await orders();
    expect(notes).toBe('Call first\nMap: https://maps.google.com/?q=34.43670,35.83440');
    await signIn(page);
    await page.goto(`/admin#Orders/${number}`);
    await expect(page.getByRole('link', { name: 'Their place on the map' })).toHaveAttribute('href', 'https://maps.google.com/?q=34.43670,35.83440');
    // No other page of the shop may ask for it.
    for (const [path, may] of [['/checkout', 'geolocation=(self)'], ['/', 'geolocation=()'], ['/admin', 'geolocation=()']]) expect((await request.get(path)).headers()['permissions-policy'], path).toContain(may);
  });

  test('a place that is not exact is not sent, because it would be the wrong street', async ({ page, request, context }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 34.4, longitude: 35.8, accuracy: 4000 });
    await start(page, request);
    await page.getByRole('button', { name: 'Add where I am now' }).click();
    await expect(page.getByText('We could not see exactly where you are. The address is enough.')).toBeVisible();
  });
});

test.describe('the jobs of the desk', () => {
  test('all deliveries leave with one tap, and each parcel has a label', async ({ page }) => {
    await signIn(page);
    const p = await newProduct(page.request), mine: string[] = [];
    const { zones } = await (await page.request.get('/api/staff/desk')).json(), zone = zones.find((z: { name_en: string }) => z.name_en === 'In the city');
    for (let i = 0; i < 2; i++) {
      const { number } = await order(page.request, p.slug, { payment_method: 'cod', zone_id: zone.id, city: 'Test town', address: 'Main street', expected_total: 23 });
      await save(page.request, { type: 'order', number, status: 'confirmed' });
      mine.push(number);
    }
    // Other tests have orders on their way at the same time. This one only touches its own.
    await page.route(deskAddress, async (route) => {
      const answer = await allOfIt(route), all = await answer.json();
      await route.fulfill({ response: answer, json: { ...all, ...(all.orders && { orders: all.orders.filter((o: { number: string }) => mine.includes(o.number)) }) } });
    });
    await page.goto('/admin#Orders');
    await page.reload();
    await page.evaluate(() => { window.print = () => { document.body.dataset.printed = 'yes'; }; });
    await page.locator('main, .dk-pane').getByRole('link', { name: new RegExp(mine[0]) }).or(page.getByText(mine[0])).first().click();
    await page.getByRole('button', { name: /label/i }).first().click();
    await expect(page.locator('.dk-parcel').first()).toContainText('Main street');
    await expect(page.locator('.dk-parcel').first()).toContainText('$23');
    await page.getByRole('button', { name: 'Print the label' }).click();
    await expect(page.locator('body')).toHaveAttribute('data-printed', 'yes');
    await page.locator('.dk-labels').getByRole('button', { name: 'Close' }).click();
    await page.goto('/admin#Orders');
    await page.getByRole('button', { name: /^To deliver/ }).click();
    const list = page.getByRole('dialog', { name: 'To deliver' });
    await expect(list.locator('.dk-all')).toContainText('$46');
    await list.getByRole('button', { name: 'All 2 are on their way' }).click();
    await expect.poll(async () => (await Promise.all(mine.map((n) => row(page.request, 'orders', n)))).map((o) => o.status)).toEqual(['out_for_delivery', 'out_for_delivery']);
  });

  test('a list becomes products, once, also from a file of Excel', async ({ page }) => {
    await signIn(page);
    const mark = crypto.randomUUID().slice(0, 6);
    await page.goto('/admin#Products//many');
    const box = page.getByRole('dialog', { name: 'Add many products' });
    await box.getByRole('textbox', { name: 'Your list' }).fill(`Pasted cable ${mark} - 9$\n4 x Pasted case ${mark} - 12.5$`);
    await box.getByRole('button', { name: 'Add 2 products' }).click();
    await expect(box).toContainText(/2 products are/);
    const made = async () => ((await (await page.request.get(`${rest}/products?name_en=like.*${mark}&select=name_en,price,stock&order=name_en`, { headers })).json()) as { name_en: string; price: number; stock: number }[]).map((x) => [x.name_en, Number(x.price), x.stock]);
    expect(await made()).toEqual([[`Pasted cable ${mark}`, 9, 1], [`Pasted case ${mark}`, 12.5, 4]].map(([n, pr, s], i) => [n, pr, i ? s : (expect.any(Number) as unknown as number)]));
    await box.getByRole('button', { name: 'Close' }).click();
    // The same list again adds nothing.
    await page.goto('/admin#Products');
    await page.goto('/admin#Products//many');
    await box.getByRole('textbox', { name: 'Your list' }).fill(`Pasted cable ${mark} - 9$\n4 x Pasted case ${mark} - 12.5$`);
    await expect(box.getByRole('button', { name: /^Add \d/ })).toHaveCount(0);
    await box.getByRole('textbox', { name: 'Your list' }).fill('');
    await box.locator('input[type=file]').setInputFiles(fileURLToPath(new URL('../support/list.xlsx', import.meta.url)));
    await expect(box).toContainText('list.xlsx');
    await expect(box.getByRole('region', { name: 'The first rows of your list' })).toContainText('Sheet case A-NAME');
    await expect(box.getByRole('button', { name: 'Add 3 products' })).toBeEnabled();
  });

  test('a product becomes a picture to post, with its words', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await signIn(page);
    const { products } = await (await page.request.get('/api/staff/desk')).json(), p = products.find((x: { slug: string }) => x.slug === 'iphone-13-pro-pre-owned');
    await page.goto(`/admin#Products//${p.id}`);
    await page.getByRole('button', { name: 'Picture to post' }).click();
    const box = page.getByRole('dialog', { name: 'Picture to post' }), picture = box.getByRole('img', { name: /^The picture to post/ });
    const size = () => picture.evaluate((i: HTMLImageElement) => [i.naturalWidth, i.naturalHeight]);
    await expect.poll(size).toEqual([1080, 1350]);
    await box.locator('.choice', { hasText: 'Story' }).click();
    await expect.poll(size).toEqual([1080, 1920]);
    await expect(box.getByLabel('Words for it')).toHaveValue(/^iPhone 13 Pro, pre-owned\n256GB, Sierra blue\nBattery health: 88%[^]*\$379\n/);
    await box.getByLabel('Show the price').uncheck();
    await expect(box.getByLabel('Words for it')).not.toHaveValue(/\$/);
    const [file] = await Promise.all([page.waitForEvent('download'), box.getByRole('link', { name: 'Save the picture' }).click()]);
    expect(file.suggestedFilename()).toBe('iphone-13-pro-pre-owned-story.jpg');
    await box.getByRole('button', { name: 'Copy the words' }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Pay cash when you get it.');
  });

  test('numbers of any days, and staff never see what the shop earns', async ({ page, browser, baseURL }) => {
    await signIn(page);
    await page.goto('/admin#Dashboard/numbers');
    await page.getByRole('button', { name: 'Last month' }).click();
    await expect(page.getByRole('button', { name: 'Last month' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByLabel('From')).toHaveValue(/-01$/);
    await expect(page.getByText('Collected').first()).toBeVisible();
    for (const wrong of ['?from=2026-13-01&to=2026-12-01', '?from=2026-12-09&to=2026-12-01', '?from=2020-01-01&to=2026-12-01', '?from=x&to=y']) expect((await page.request.get(`/api/staff/sales${wrong}`)).status(), wrong).toBe(422);
    const who = { email: `helper-${crypto.randomUUID().slice(0, 8)}@example.test`, password: 'first-password' };
    await save(page.request, { type: 'account', id: null, name: 'Helper', role: 'staff', active: true, ...who });
    const helper = await browser.newContext({ baseURL, extraHTTPHeaders: { 'CF-Connecting-IP': `2001:db8::${crypto.randomUUID().slice(0, 4)}` } });
    expect((await helper.request.post('/api/staff/login', { data: who })).ok()).toBe(true);
    const sales = await helper.request.get('/api/staff/sales?days=30');
    expect(sales.ok()).toBe(true);
    expect(await sales.text()).not.toMatch(/profit|uncosted|"cost/);
    expect((await helper.request.get('/api/staff/orders-table?from=2026-12-01')).status()).toBe(403);
    await helper.close();
  });

  test('the table of the orders can be of one time only', async ({ request }) => {
    await asOwner(request);
    const p = await newProduct(request), { number } = await order(request, p.slug), day = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString().slice(0, 10);
    const table = async (q: string) => (await request.get(`/api/staff/orders-table${q}`)).text();
    expect(await table(`?from=${day(-1)}&to=${day(1)}`)).toContain(number);
    expect(await table(`?from=${day(2)}`)).not.toContain(number);
    expect(await table(`?to=${day(-3)}`)).not.toContain(number);
    expect((await request.get('/api/staff/orders-table?from=tomorrow')).status()).toBe(422);
  });

  test('a sign-in from a device nobody has seen is told, and the next one from there is not', async ({ request }) => {
    await asOwner(request);
    const who = { name: `New ${crypto.randomUUID().slice(0, 6)}`, email: `device-${crypto.randomUUID().slice(0, 8)}@example.test`, password: 'first-password' };
    await save(request, { type: 'account', id: null, role: 'staff', active: true, ...who });
    const told = async () => ((await (await request.get(`${rest}/notifications?kind=eq.sign_in&body=like.*${encodeURIComponent(who.name)}*`, { headers })).json()) as { body: string }[]).map((n) => n.body);
    const enter = async (password: string) => (await request.post('/api/staff/login', { data: { email: who.email, password } })).status();
    expect(await enter('wrong-password')).toBe(401);
    expect(await told()).toHaveLength(0);
    expect(await enter(who.password)).toBe(200);
    expect(await told()).toEqual([expect.stringContaining('New sign-in to the desk')]);
    expect(await enter(who.password)).toBe(200);
    expect(await told()).toHaveLength(1);
  });

  test('opening hours typed in words are understood, or the desk says that they are not', async ({ page }) => {
    await signIn(page);
    await page.goto('/admin#Settings');
    const hours = page.getByLabel('Opening hours');
    if (!(await hours.isVisible())) await page.locator('.dk-rooms nav').getByRole('link').first().click();
    await hours.fill('Mon - Sat 9am - 8pm\nSunday closed');
    await expect(page.getByText(/The site understands: .*Sunday/)).toBeVisible();
    await hours.fill('whenever we feel like it');
    await expect(page.getByText('the site cannot tell from it whether you are open', { exact: false })).toBeVisible();
  });
});

test('half a session in the browser never keeps anybody out of the account page', async ({ page }) => {
  await page.goto('/account');
  for (const value of ['{"access', 'null', '[]', '{"access_token":5}']) {
    await page.evaluate((v) => localStorage.setItem('iw-session', v), value);
    await page.reload();
    await expect(page.getByLabel('Email').first()).toBeVisible();
  }
});
