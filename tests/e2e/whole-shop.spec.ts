import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import type { APIRequestContext } from '@playwright/test';
import { addPhone, choose, expect, rest, restHeaders as headers, shift, signIn, test } from './helpers';

// These change every product, so they run one after the other, when all other tests are done.
test.describe.configure({ mode: 'serial' });

const table = `${rest}/products`;
const show = async (request: APIRequestContext, ids: number[], active: boolean) =>
  expect((await request.patch(`${table}?id=in.(${ids.join()})`, { headers, data: { active } })).ok()).toBe(true);

test('a sale counts down on the home page, and its old prices come back when it is over', async ({ page, request }) => {
  const before: { id: number; price: number; compare_at_price: number; storage_prices: object }[] = await (await request.get(`${table}?select=id,price,compare_at_price,storage_prices&compare_at_price=not.is.null`, { headers })).json();
  const beirut = (date: Date) => date.toLocaleDateString('en-CA', { timeZone: 'Asia/Beirut' });
  try {
    await signIn(page);
    await page.locator('.dk-side nav').getByRole('link', { name: 'Prices' }).click();
    await page.locator('.dk-tabs').getByRole('link', { name: 'Sale' }).click();
    await page.getByLabel('Name of the sale').fill('Winter sale');
    await page.getByLabel('Last day').first().fill(beirut(new Date(Date.now() + 2 * 86_400_000)));
    await page.getByRole('button', { name: 'Start the countdown' }).click();
    await expect(page.getByText('Winter sale runs until the end of')).toBeVisible();

    await page.goto('/');
    const sale = page.locator('[data-sale]');
    await expect(sale.getByRole('heading', { name: 'Winter sale' })).toBeVisible();
    await expect(sale.locator('.p-card')).toHaveCount(4);
    await sale.scrollIntoViewIfNeeded();
    await expect(sale.locator('[data-unit=days]')).toHaveText('02');
    const seconds = await sale.locator('[data-unit=seconds]').innerText();
    await expect(sale.locator('[data-unit=seconds]')).not.toHaveText(seconds);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.goto('/shop/iphone-14-pro');
    await expect(page.locator('.buy-price')).toContainText('$649');

    // The last day is over. The next visitor finds the old prices, on the page and in the database.
    expect((await request.patch(`${rest}/settings?key=eq.saleEnds`, { headers, data: { value: new Date(Date.now() - 1000).toISOString() } })).ok()).toBe(true);
    expect((await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } })).ok()).toBe(true);
    await page.goto('/shop/iphone-14-pro');
    await expect(page.locator('.buy-price')).toContainText('$699');
    await expect(page.locator('.buy-price s')).toHaveCount(0);
    await page.goto('/');
    await expect(sale).toHaveCount(0);
    expect(await (await request.get(`${table}?select=id&compare_at_price=not.is.null`, { headers })).json()).toEqual([]);
  } finally {
    for (const { id, ...prices } of before) await request.patch(`${table}?id=eq.${id}`, { headers, data: prices });
    await request.delete(`${rest}/settings?key=in.(saleTitle,saleEnds)`, { headers });
  }
});

test('the home page never promises something for an iPhone when nothing fits it', async ({ page, request }) => {
  const all = await (await request.get(`${table}?select=id,slug&active=is.true`, { headers })).json() as { id: number; slug: string }[];
  const others = all.filter((p) => p.slug !== 'snake-texture-case').map((p) => p.id);
  await show(request, others, false);
  try {
    await signIn(page);
    expect((await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } })).ok()).toBe(true);
    await page.goto('/');
    const row = page.locator('[data-fits-row]');
    await page.getByLabel('Which iPhone do you have?').selectOption('iPhone 18 Pro');
    await expect(row.getByRole('heading', { name: 'Accessories', exact: true })).toBeVisible();
    await expect(row.locator('.p-card')).toHaveCount(1);
    await expect(row.getByText(/^Fits iPhone/)).toBeHidden();
  } finally {
    await show(request, others, true);
  }
});

test('a shop without products still makes sense to a visitor', async ({ page, request }) => {
  const priced = ['repair_prices', 'trade_in_values'];
  const prices = await Promise.all(priced.map(async (t) => await (await request.get(`${rest}/${t}?select=*`, { headers })).json() as object[]));
  const clear = () => Promise.all(priced.map(async (t) => expect((await request.delete(`${rest}/${t}?id=gt.0`, { headers })).ok()).toBe(true)));
  const ids = (await (await request.get(`${table}?select=id&active=is.true`, { headers })).json()).map((p: { id: number }) => p.id);
  await show(request, ids, false);
  try {
    // Saving something in the desk makes the site read its products again.
    await signIn(page);
    expect((await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } })).ok()).toBe(true);

    await page.goto('/shop?show=new');
    await expect(page.getByRole('heading', { name: 'No products here yet' })).toBeVisible();
    await expect(page.getByText('0 products')).toBeHidden();
    await expect(page.locator('.side')).toBeHidden();
    await expect(page.getByLabel('Search products')).toBeHidden();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await page.goto('/');
    await expect(page.locator('.tiles')).toHaveCount(0);
    // Without accessories, the picker leads to repair prices instead of an empty list.
    await page.getByLabel('Which iPhone do you have?').selectOption('iPhone 18 Pro');
    await page.getByRole('button', { name: 'See repair prices' }).click();
    await expect(page.getByLabel('Which phone is it?')).toHaveValue('iPhone 18 Pro');
    await page.goto('/');
    await expect(page.locator('.repair').getByRole('link', { name: 'Book a repair' })).toBeVisible();

    // And without prices for repairs and old phones, nothing promises them.
    await clear();
    expect((await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } })).ok()).toBe(true);
    await page.goto('/');
    await expect(page.getByText('Next, tell us what broke.')).toBeVisible();
    await expect(page.locator('main').getByText(/prices$|costs|From \$/)).toHaveCount(0);
    await page.getByLabel('Which iPhone do you have?').selectOption('iPhone 18 Pro');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByLabel('Which phone is it?')).toHaveValue('iPhone 18 Pro');
    await page.goto('/trade-in');
    await expect(page.getByText('We will price it for you')).toBeVisible();
    await expect(page.getByText('This is an estimate')).toHaveCount(0);
    await page.goto('/contact');
    await expect(page.locator('.quick a')).toHaveCount(3);
    await expect(page.locator('.quick').getByText(/prices|estimate|choose/)).toHaveCount(0);
    await page.goto('/choose');
    await expect(page.getByText('nothing in the shop to choose from today')).toBeVisible();
    await expect(page.locator('main').getByRole('link', { name: 'Ask us' })).toBeVisible();

    // The footer is close here, so anything that arrives late pushes it around. Google calls up to 0.1 good.
    for (const path of ['/shop', '/checkout']) {
      const fresh = await page.context().newPage();
      expect.soft(await shift(fresh, path), path).toBeLessThan(0.1);
      await fresh.close();
    }
  } finally {
    await clear();
    for (const [i, t] of priced.entries()) expect((await request.post(`${rest}/${t}`, { headers, data: prices[i] })).ok()).toBe(true);
    await show(request, ids, true);
  }
});

test('what the shop promises shows wherever somebody decides, and accounts only when they are on', async ({ page, request }) => {
  const keys = 'key=in.(warrantyNew,warrantyUsed,warrantyRepair,returns)';
  // Nothing is promised until the owner writes it down.
  await page.goto('/shop/iphone-15-pro');
  await expect(page.locator('#terms')).toHaveCount(0);
  try {
    await signIn(page);
    await page.locator('.dk-side nav').getByRole('link', { name: 'Settings' }).click();
    await page.getByLabel('Warranty on new products').fill('Test words for new products.');
    await page.getByLabel('Warranty on pre-owned phones').fill('Test words for pre-owned phones.');
    await page.getByLabel('Warranty on repairs').fill('Test words for repairs.');
    await page.getByLabel('Giving something back').fill('Test words for returns.');
    await page.getByLabel('Customers can make an account').uncheck();
    await page.getByRole('button', { name: 'Save shop details' }).click();
    await expect(page.getByText('Saved. The site shows it now.')).toBeVisible();

    await addPhone(page);
    await expect(page.locator('#terms')).toContainText('Test words for new products.');
    await expect(page.locator('#terms')).not.toContainText('pre-owned');
    await page.goto('/checkout');
    await page.locator('.co-terms summary').click();
    await expect(page.locator('.co-terms')).toContainText('Test words for new products.');
    await expect(page.locator('.co-terms')).toContainText('Test words for returns.');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.goto('/shop/iphone-12-pro-pre-owned');
    await expect(page.locator('#terms')).toContainText('Test words for pre-owned phones.');
    await page.goto('/repair');
    await expect(page.locator('.rp-or', { hasText: 'Test words for repairs.' })).toBeVisible();

    // Without accounts nothing leads to one, and tracking has its word in the header.
    await expect(page.locator('a[href="/account"]')).toHaveCount(0);
    await expect(page.locator('.site-header').getByRole('link', { name: 'Track an order or repair' })).toContainText('Track');
    await page.goto('/account');
    await expect(page.getByLabel('Password')).toHaveCount(0);
    expect((await (await request.get('/api/find')).json()).map((a: { n: string }) => a.n)).not.toContain('Your account');
  } finally {
    await request.delete(`${rest}/settings?${keys}`, { headers });
    await request.patch(`${rest}/settings?key=eq.accountsOn`, { headers, data: { value: true } });
    await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } });
  }
  await page.goto('/');
  await expect(page.locator('.site-header a[href="/account"]')).toBeVisible();
});

test('the last of more than five hundred products is found everywhere', async ({ page, request }) => {
  const word = `Zz ${crypto.randomUUID().slice(0, 8)}`;
  const slug = (i: number) => `${word.toLowerCase().replace(' ', '-')}-${i}`;
  const many = Array.from({ length: 520 }, (_, i) => ({ slug: slug(i), name_en: `${word} number ${i}`, price: 5, active: true, fits_all: true }));
  try {
    expect((await request.post(table, { headers, data: many })).ok()).toBe(true);
    await signIn(page);
    expect((await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } })).ok()).toBe(true);
    const map = await (await request.get('/sitemap.xml')).text();
    const listed = many.map((p) => map.split(`/shop/${p.slug}<`).length - 1);
    expect(listed.every((n) => n === 1)).toBe(true);
    const desk = (await (await page.request.get('/api/staff/desk')).json()).products.map((p: { slug: string }) => p.slug);
    expect(new Set(desk).size).toBe(desk.length);
    expect(desk).toContain(slug(519));
    expect((await request.get(`/shop/${slug(519)}`)).status()).toBe(200);
    await page.goto(`/shop?q=${encodeURIComponent(`${word} number 519`)}`);
    await expect(page.locator('[data-grid] > li:visible')).toHaveCount(1);
  } finally {
    await request.delete(`${table}?slug=like.${word.toLowerCase().replace(' ', '-')}-*`, { headers });
    await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } });
  }
});

test('when the database goes away, the shop stays open and says honestly what happened', async ({ page, request }) => {
  const gateway = rest.replace('/rest/v1', '');
  await page.goto('/shop/snake-texture-case');
  await page.locator('.add').click();
  await expect(page.locator('.add')).toHaveAttribute('data-added', 'true');
  await page.goto('/checkout');
  // The price is checked for the way they get it, before the database goes.
  await Promise.all([page.waitForResponse((r) => r.url().endsWith('/api/quote') && r.request().postData()!.includes('pickup')), choose(page, 'I will pick it up')]);
  await page.getByLabel('Full name').fill('Test Person');
  await page.getByLabel('Phone number').fill('70123987');
  await expect(page.locator('.sum dd')).toHaveText('$29');
  try {
    await request.get(`${gateway}/__away?on`);
    await page.locator('.cargo').click();
    // Nobody knows whether it arrived, so it does not say that nothing was sent.
    const note = page.locator('.notice.bad');
    await expect(note).toContainText('did not answer');
    await expect(note).toContainText('never makes a second order');
    await expect(page.locator('.truck')).toHaveAttribute('data-phase', 'ready');
    const refused = await request.post('/api/track', { data: { number: 'IW-AAAAAA', phone: '70111222' } });
    expect(refused.status()).toBe(503);
    // What went wrong inside is for the log, not for a visitor.
    expect(Object.keys(await refused.json())).toEqual(['error', 'message']);
    for (const path of ['/', '/shop', '/shop/snake-texture-case', '/repair', '/checkout']) expect((await request.get(path)).status(), path).toBe(200);
  } finally {
    await request.get(`${gateway}/__away`);
  }
  // The same form, once more, and it is one order.
  await page.locator('.cargo').click();
  await expect(page.getByRole('heading', { name: 'We have your order' })).toBeVisible();
});

test('the shop is copied every week, and only the owner can see, make and take a copy', async ({ page, request, browser }) => {
  // The local stand-in for the private store at Cloudflare, and the job that runs every 15 minutes there.
  const stores = '/cdn-cgi/local/explorer/api/storage/kv/namespaces';
  const store = `${stores}/${(await (await request.get(stores)).json()).result[0].id}`;
  const kept = async () => ((await (await request.get(`${store}/keys`)).json()).result as { name: string }[]).map((k) => k.name).filter((n) => n.startsWith('copy/'));
  const job = async () => expect(await (await request.get('/cdn-cgi/local/scheduled?format=json')).json()).toMatchObject({ outcome: 'ok' });
  const empty = async () => { for (const { name } of (await (await request.get(`${store}/keys`)).json()).result) await request.delete(`${store}/values/${encodeURIComponent(name)}`); };
  const dashboard = async () => { await page.goto('/admin'); await expect(page.locator('.dk-figures')).toBeVisible(); };
  const row = page.locator('.dk-team > li');
  await empty();
  await signIn(page);
  await expect(page.getByRole('heading', { name: 'There is no backup of your shop yet' })).toBeVisible();
  await page.getByRole('link', { name: 'Open backups' }).click();
  await expect(page.getByText('No copy yet.')).toBeVisible();

  // By itself, and not again fifteen minutes later.
  await job();
  await job();
  expect(await kept()).toHaveLength(1);
  await dashboard();
  await expect(page.getByRole('heading', { name: /backup/ })).toHaveCount(0);

  await page.goto('/admin#Settings/backups');
  await expect(row).toHaveCount(1);
  await page.getByRole('button', { name: 'Make a copy now' }).click();
  await expect(page.getByText('The copy is saved.')).toBeVisible();
  await expect(row).toHaveCount(2);
  await expect(row.first()).toContainText(/\d+ products and \d+ orders?/);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  const [file] = await Promise.all([page.waitForEvent('download'), row.first().getByRole('button', { name: /^Download/ }).click()]);
  expect(file.suggestedFilename()).toMatch(/^iphone-world-\d{4}-\d\d-\d\d\.json$/);
  const text = await readFile(await file.path(), 'utf8');
  const copy = JSON.parse(text);
  const products = await (await request.get(`${rest}/products?select=id`, { headers })).json();
  expect(copy.tables.products).toHaveLength(products.length);
  expect(copy.complete).toBe(true);
  expect(text).not.toContain('password_hash');

  // A copy that is gone is said, and not saved as a file.
  await empty();
  await row.first().getByRole('button', { name: /^Download/ }).click();
  await expect(page.getByRole('alert')).toHaveText('That copy is not there any more. Choose another one.');

  // Something stopped the copies ten days ago. The owner hears it, and the next run makes up for it.
  const old = new Date(Date.now() - 10 * 86_400_000).toISOString();
  await request.put(`${store}/values/last`, { data: JSON.stringify({ at: old }) });
  await dashboard();
  await expect(page.getByRole('heading', { name: 'Your last backup is 10 days old' })).toBeVisible();
  // The database does not answer: nothing half is kept, and the job tries again.
  await request.get('http://127.0.0.1:54420/__away?on');
  try { await job(); } finally { await request.get('http://127.0.0.1:54420/__away'); }
  expect(await kept()).toEqual([]);
  await job();
  const [name] = await kept();
  await dashboard();
  await expect(page.getByRole('heading', { name: /backup/ })).toHaveCount(0);

  // Staff do not learn what goods cost, so they get no copy either. Visitors get nothing at all.
  const who = { email: `helper-${crypto.randomUUID().slice(0, 8)}@example.test`, password: 'a-good-password' };
  expect((await page.request.post('/api/staff/desk', { data: { type: 'account', id: null, name: 'Helper', role: 'staff', active: true, ...who } })).ok()).toBe(true);
  const other = await browser.newContext();
  const helper = await other.newPage();
  const take = `/api/staff/backup?copy=${encodeURIComponent(name.slice(5))}`;
  for (const signedIn of [false, true]) {
    if (signedIn) await signIn(helper, who);
    const status = signedIn ? 403 : 401;
    for (const answer of [await other.request.get('/api/staff/backup'), await other.request.get(take), await other.request.post('/api/staff/backup', { data: {} })]) {
      expect(answer.status()).toBe(status);
      expect(await answer.text()).not.toContain('tables');
    }
  }
  expect((await (await other.request.get('/api/staff/desk')).json()).backup).toBeNull();
  await helper.goto('/admin#Settings/backups');
  await expect(helper.getByRole('heading', { name: 'Contact' })).toBeVisible();
  await expect(helper.getByRole('link', { name: 'Backups' })).toHaveCount(0);
  await other.close();
  expect(await kept()).toEqual([name]);
  expect((await page.request.get(take)).ok()).toBe(true);

  await page.goto('/privacy');
  await expect(page.locator('main')).toContainText('Once a week we save a copy');
});
