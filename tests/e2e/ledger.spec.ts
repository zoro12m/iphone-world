import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import type { APIRequestContext, Page } from '@playwright/test';
import { shopDay } from '../../src/lib/day';
import { asOwner, choose, expect, newProduct, phoneNumber, rest, restHeaders as headers, signIn, test } from './helpers';

// The shop has one ledger, so these come one after the other: see playwright.config.ts. The ledger here is made up: tests/support/gateway.mjs.
test.describe.configure({ mode: 'default' });

const website = 'shop+website@example.test';
interface Asked { kind: string; amount: number; name: string; note: string; phoneId: string; buyerName: string; buyerPhone: string; status: string }
interface Made { requests: Record<string, Asked>; rev: number; mails: { to: string; language: string }[]; logins: { email: string; verified: boolean }[]; asked: number }
const made = async (request: APIRequestContext, change: object = {}) => (await (await request.post('http://127.0.0.1:54420/__ledger', { data: JSON.stringify(change) })).json()) as Made;
/** A phone as the ledger writes it: money in cents, and names the way people type them. */
const phone = (over: object = {}) => { const id = crypto.randomUUID(); return { id, isNew: false, asking: 45000, n: '13 pro', imei: `35${String(Math.floor(Math.random() * 1e13)).padStart(13, '0')}`, color: 'blue', storage: '256', battery: '88', ...over }; };
type Phone = ReturnType<typeof phone>;
const link = (request: APIRequestContext, patch: object) => request.patch(`${rest}/ledger_link?only_one=is.true`, { headers, data: patch });
const post = (request: APIRequestContext, data: object) => request.post('/api/staff/ledger', { data });
/** The site looks now, however short ago it looked. */
const look = async (request: APIRequestContext) => { await link(request, { tried_at: '2026-01-01T00:00:00Z' }); expect((await post(request, { type: 'look' })).ok()).toBe(true); };
/** The ledger has exactly these phones now, and the site has seen it. */
const has = async (request: APIRequestContext, ...phones: Phone[]) => { await made(request, { phones }); await look(request); };
const desk = async (request: APIRequestContext) => (await request.get('/api/staff/desk')).json();
const lookedAgo = (request: APIRequestContext, minutes: number) => link(request, { looked_at: new Date(Date.now() - minutes * 60_000).toISOString() });

/** What the owner ticks for the website in the ledger. */
const may = (request: APIRequestContext, ...what: string[]) => made(request, { staff: { [website]: { active: true, ...Object.fromEntries(what.map((k) => [k, true])) } } });
/** The site sends what waits, without the two minutes in which somebody can still change their mind, and reads the answers. */
const talk = async (request: APIRequestContext) => { expect((await request.patch(`${rest}/ledger_requests?status=eq.new`, { headers, data: { next_try_at: '2026-01-01T00:00:00Z' } })).ok()).toBe(true); await look(request); };
/** What the ledger was asked about an order, a repair or a purchase. */
const asked = async (request: APIRequestContext, ref: string) => Object.entries((await made(request)).requests).map(([id, r]) => ({ id, ...r })).filter((r) => r.note.includes(ref));
const decide = (request: APIRequestContext, ...what: { id: string; status: string; amount?: number }[]) => made(request, { decide: what });
const deliver = async (request: APIRequestContext, number: string) => { for (const status of ['confirmed', 'delivered']) expect((await request.post('/api/staff/desk', { data: { type: 'order', number, status } })).ok()).toBe(true); };

/** Signed in as the owner, with a ledger that is linked and has these phones. The website may sell phones there, and nothing else. */
async function linked(request: APIRequestContext, ...phones: Phone[]) {
  await asOwner(request);
  await made(request, { away: false, forget: true, requests: {}, staff: { [website]: { active: true, phoneSale: true } }, phones });
  await post(request, { type: 'stop' });
  // Orders and phones that the test before left behind would show up as differences here.
  for (const table of ['ledger_requests', 'ledger_phones']) expect((await request.delete(`${rest}/${table}?id=not.is.null`, { headers })).ok()).toBe(true);
  expect((await post(request, { type: 'start', email: website })).ok()).toBe(true);
  await made(request, { verify: website });
  await look(request);
  const { ledger } = await desk(request);
  expect(ledger.link.problem).toBeNull();
}
/** Puts a phone in the shop the way the form does, and returns its page. */
async function inShop(request: APIRequestContext, f: Phone, over: object = {}) {
  const product = { name_en: `iPhone 13 Pro ${f.id.slice(0, 6)}`, description_en: '', brand: 'Apple', category_id: null, price: 450, compare_at_price: null, pieces: [{ storage: '256GB', color: 'Sierra blue', quantity: 1 }], low_stock_threshold: 0, active: true, featured: false, best_seller: false, preorder: false, arrives: '',
    price_on_request: false, condition: 'used', storage_options: ['256GB'], storage_prices: {}, colors: [{ name: 'Sierra blue', hex: '#a7c1d9' }], images: [], specs: [], compatible_models: [], ...over };
  const { id } = await (await post(request, { type: 'new', phones: [f.id], product })).json();
  return { id: id as number, name: product.name_en, slug: (await desk(request)).products.find((p: { id: number }) => p.id === id).slug as string };
}
const buy = (request: APIRequestContext, slug: string) => request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Buys Online', phone: phoneNumber(), payment_method: 'pickup', expected_total: 450, items: [{ slug, qty: 1, storage: '256GB', color: 'Sierra blue' }] } });
const row = (page: Page, text: string | RegExp) => page.locator(':is(.dk-ledger, .dk-phones) > li', { hasText: text });
/** The field for its price, and its name, which opens the form. */
const priceOf = (page: Page, text: string) => row(page, text).getByRole('spinbutton');
const openForm = (page: Page, text: string | RegExp) => row(page, text).locator('.dk-one').click();
const putIn = (page: Page) => page.locator('.dk-savebar').getByRole('button', { name: 'Put in the shop' });
/** Scans a part of the page as it looks once it stands still: a heading that is still fading in has too little contrast for a moment. */
const clean = async (page: Page, part: string) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect((await new AxeBuilder({ page }).include(part).analyze()).violations.map((v) => `${v.id} ${v.nodes[0].html}`)).toEqual([]);
};

test.beforeEach(async ({ request }) => { await made(request, { away: false }); });
test.afterAll(async ({ request }) => { await asOwner(request); await made(request, { away: false, phones: [] }); await post(request, { type: 'stop' }); });

test('the owner links the ledger, and hears at every step what is still missing', async ({ page, request }) => {
  await asOwner(request);
  await post(request, { type: 'stop' });
  await made(request, { forget: true, staff: {}, phones: [phone(), phone({ n: '15 pro' })], mails: [] });
  await signIn(page);
  await page.locator('.dk-ready summary').click();
  await page.getByRole('link', { name: 'Your ledger So your phones come here by themselves' }).click();
  const email = page.getByLabel('An email address for the website');
  await email.fill('nobody');
  await page.getByRole('button', { name: 'Connect your ledger' }).click();
  await expect(page.locator('.field .error')).toHaveText('Check the email address.');
  await clean(page, '.dk-main');
  // Somebody types it with capitals. The ledger only knows small letters.
  await email.fill('Shop+Website@Example.test');
  await page.getByRole('button', { name: 'Connect your ledger' }).click();
  const box = page.locator('.dk-here');
  await expect(box).toContainText(`Open the mail your ledger sent to ${website}`);
  await box.getByRole('button', { name: 'Send it again' }).click();
  await expect.poll(async () => (await made(request)).mails).toEqual([{ to: website, language: 'en' }, { to: website, language: 'en' }]);
  await clean(page, '.dk-main');
  const check = async () => { await link(request, { tried_at: '2026-01-01T00:00:00Z' }); await box.getByRole('button', { name: 'Check now' }).click(); };

  // Before the mail is confirmed, a look has to say that this is what is missing. The page with the phones says it too.
  await expect(box.locator('.notice')).toHaveCount(0);
  await check();
  await expect(box.locator('.notice')).toContainText('The email of the website is not confirmed yet');
  await expect(box.locator('li').first()).not.toHaveAttribute('data-done');
  await clean(page, '.dk-main');
  await page.goto('/admin#Products');
  await page.locator('.dk-main').getByRole('link', { name: 'Phones from your ledger' }).click();
  await expect(page.locator('.dk-main')).toContainText('The email of the website is not confirmed yet');
  await page.getByRole('link', { name: 'Finish the link' }).click();

  await made(request, { verify: website });
  await check();
  await expect(box).toContainText('Two things are left to do');
  await expect(box.locator('.notice')).toContainText('not under Employee management');
  await expect(box.locator('li').first()).toHaveAttribute('data-done', 'true');
  await made(request, { staff: { [website]: { active: true, phoneSale: false } } });
  await check();
  await expect(box.locator('.notice')).toContainText('Turn on Active for it, and tick Sell phone');
  await made(request, { staff: { [website]: { active: true, phoneSale: true } } });
  await check();
  await expect(box).toContainText('Your ledger is connected');
  await expect(box).toContainText('found 2 phones');
  await clean(page, '.dk-main');
  // From there it is one tap to the phones themselves.
  await box.getByRole('link', { name: 'See your phones' }).click();
  await expect(page.locator('.dk-phones > li')).toHaveCount(2);
  await page.goto('/admin#Settings/ledger');

  // The login lies in the database, and nobody can read it there.
  const [kept] = await (await request.get(`${rest}/ledger_link?select=token,email`, { headers })).json();
  expect(kept.token).toMatch(/^[\w-]{16}\.[\w-]{40,}$/);
  expect(JSON.stringify(await desk(request))).not.toContain(kept.token.slice(0, 16));

  await box.getByRole('button', { name: 'Stop the link' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Stop the link' }).click();
  await expect(email).toBeVisible();
  // Nothing of it stays behind in the ledger.
  expect((await made(request)).logins).toEqual([]);
});

test('an email that is taken in the ledger is refused with a way out', async ({ page, request }) => {
  await linked(request);
  await request.delete(`${rest}/ledger_link?only_one=is.true`, { headers });
  await signIn(page);
  await page.goto('/admin#Settings/ledger');
  await page.getByLabel('An email address for the website').fill(website);
  await page.getByRole('button', { name: 'Connect your ledger' }).click();
  await expect(page.locator('.field .error')).toContainText('has a login in your ledger already');
  await made(request, { away: true });
  await page.getByLabel('An email address for the website').fill('other@example.test');
  await page.getByRole('button', { name: 'Connect your ledger' }).click();
  await expect(page.locator('.dk-form .notice')).toHaveText('Your ledger did not answer. Try again in a minute.');
});

test('a pre-owned phone goes in the shop with its price, and leaves when the ledger sells it', async ({ page, request }) => {
  const f = phone(), other = phone({ n: 'Tab oscal', color: 'grey', battery: '', asking: 0 });
  await linked(request, f, other);
  await signIn(page);
  await page.getByRole('link', { name: '2 phones in your ledger to put in the shop' }).click();
  await expect(row(page, f.imei)).toContainText('iPhone 13 Pro');
  await expect(row(page, f.imei)).toContainText('Pre-owned, 256GB, Sierra blue, battery 88%');
  // The price of the ledger is there already, and somebody can type another one.
  await expect(priceOf(page, f.imei)).toHaveValue('450');
  await expect(priceOf(page, 'Tab oscal')).toHaveValue('');
  await expect(page.locator('.dk-savebar')).toContainText('1 phone has a price');
  await clean(page, '.dk-main');
  await priceOf(page, f.imei).fill('460');

  await openForm(page, f.imei);
  const form = page.getByRole('dialog', { name: 'Put in the shop' });
  await expect(form.locator('.dk-from')).toContainText('13 pro, 256, blue, battery 88');
  await expect(form.getByLabel('Which iPhone is it?')).toHaveValue('iPhone 13 Pro');
  await expect(form.getByLabel('Price in $')).toHaveValue('460');
  await expect(form.getByLabel('Battery health')).toHaveValue('88%');
  await expect(form.getByLabel('Condition')).toHaveValue('used');
  // It is one phone: another colour takes the place of the first, and there is one of it.
  await form.getByRole('radio', { name: 'Graphite' }).check();
  await expect(form.getByRole('radio', { name: 'Sierra blue' })).not.toBeChecked();
  await form.getByRole('radio', { name: 'Sierra blue' }).check();
  await expect(form.locator('.dk-fixed')).toContainText('1from your ledger');
  await expect(form.getByRole('button', { name: 'Add a size' })).toHaveCount(0);
  await clean(page, '.dk-edit');
  await form.getByLabel('Name', { exact: true }).fill(`iPhone 13 Pro ${f.id.slice(0, 6)}`);
  await form.getByLabel('Price in $').fill('465');
  await form.getByRole('button', { name: 'Put in the shop' }).click();
  await expect(form).toBeHidden();
  await expect(page.locator('.dk-said')).toContainText('is in the shop');
  await expect(row(page, f.imei)).toBeHidden();
  // Nothing is left that somebody could lose by leaving.
  await expect(page.locator('.dk [data-dirty]')).toHaveCount(0);
  await page.getByText('In the shop1').click();
  await expect(row(page, f.imei)).toContainText(`iPhone 13 Pro ${f.id.slice(0, 6)}, pre-owned`);

  const mine = (await desk(request)).products.find((p: { name_en: string }) => p.name_en.endsWith(f.id.slice(0, 6)));
  expect(mine).toMatchObject({ price: 465, stock: 1, ledger: true, condition: 'used', low_stock_threshold: 0 });
  const shown = await (await request.get(`/shop/${mine.slug}`)).text();
  expect(shown).toContain('88%');
  // The IMEI stays in the desk.
  expect(shown).not.toContain(f.imei);

  // It cannot be sold here a second time.
  const sell = await request.post('/api/staff/stock', { data: { key: crypto.randomUUID(), product_id: mine.id, reason: 'sold', pieces: [{ storage: '256GB', color: 'Sierra blue', quantity: 1 }], note: '', unit_price: 465, unit_cost: null } });
  expect((await sell.json()).message).toContain('still in your ledger');

  await has(request, other);
  expect((await desk(request)).products.find((p: { id: number }) => p.id === mine.id)).toMatchObject({ active: false, stock: 0 });
  expect((await request.get(`/shop/${mine.slug}`)).status()).toBe(404);
  await page.goto('/admin#Products/book');
  await page.getByPlaceholder('Product, colour, IMEI, supplier or order').fill(f.imei);
  await expect(page.locator('.dk-book tbody tr').first()).toContainText('Left your ledger');
  await expect(page.locator('.dk-book tbody tr').first()).toContainText('By itself');
  // The sale was a mistake and is undone there: it is back.
  await has(request, f, other);
  expect((await request.get(`/shop/${mine.slug}`)).status()).toBe(200);
});

test('phones of the ledger are between the products by themselves, and a price puts them in the shop', async ({ page, request }) => {
  const mine = phone({ asking: 41000 }), other = phone({ n: '15 pro', asking: 0, color: 'black titanium', battery: '91' }), left = phone({ n: '12', asking: 0 });
  const pair = [phone({ isNew: true, n: '17 pro', color: 'Silver', battery: '', asking: 120000 }), phone({ isNew: true, n: '17 pro', color: 'Silver', battery: '', asking: 120000 })];
  // More than go in one request.
  const more = Array.from({ length: 8 }, () => phone({ n: '11', asking: 15000, color: 'black', storage: '64' }));
  await linked(request, mine, other, left, ...pair, ...more);
  await signIn(page);
  await page.goto('/admin#Products');
  // Nobody fetched anything, and one line says that they are there. Behind it they stand with the newest model first.
  const list = page.locator('.dk-phones > li');
  await expect(page.locator('.dk-goods > li').first()).toBeVisible();
  await expect(page.locator('.dk-nudge')).toContainText('13 phones from your ledger are not in the shop yet.');
  await expect(list).toHaveCount(0);
  await page.getByRole('link', { name: 'Put them in the shop' }).click();
  await expect(list).toHaveCount(12);
  await expect(list.first()).toContainText('2 × iPhone 17 Pro');
  await expect(list.nth(1)).toContainText('iPhone 15 Pro');
  await expect(list.nth(1)).toContainText(`Pre-owned, 256GB, Black titanium, battery 91%IMEI ${other.imei}`);
  await expect(page.locator('.dk-savebar')).toContainText('11 phones have a price');
  await clean(page, '.dk-main');
  // Customers see none of them yet.
  expect(await (await request.get('/shop')).text()).not.toContain('href="/shop/iphone-17-pro"');
  expect((await desk(request)).products.some((p: { ledger: boolean }) => p.ledger)).toBe(false);

  // Looking for a product finds them too, also with an IMEI. What was typed stays while somebody looks for another one.
  await page.goto('/admin#Products');
  const search = page.getByLabel('Find a product');
  await search.fill(other.imei);
  await expect(list).toHaveCount(1);
  await expect(page.locator('.dk-goods > li')).toHaveCount(0);
  await priceOf(page, other.imei).fill('0');
  await search.fill('');
  await expect(list).toHaveCount(8);
  await expect(priceOf(page, other.imei)).toHaveValue('0');
  // A price of the ledger only counts for phones that are on the screen, so nobody sells one they did not see.
  await expect(page.locator('.dk-savebar')).toContainText('8 phones have a price');
  await page.getByRole('button', { name: 'Show all 12' }).click();
  await expect(list).toHaveCount(12);
  await expect(page.locator('.dk-savebar')).toContainText('12 phones have a price');
  await putIn(page).click();
  await expect(page.locator('.dk-waiting-phones .notice')).toHaveText('Type a price above 0 for iPhone 15 Pro, or leave it empty.');
  await priceOf(page, other.imei).fill('639');
  // Return goes to the next one without a price, and puts nothing in the shop.
  await priceOf(page, other.imei).press('Enter');
  await expect(priceOf(page, left.imei)).toBeFocused();
  await expect(list).toHaveCount(12);
  // Leaving would lose the price, so the desk asks.
  await page.getByRole('link', { name: 'Phones from your ledger' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Keep writing' }).click();
  await expect(priceOf(page, other.imei)).toHaveValue('639');

  // One is sold in the ledger while the list is open: the others still go in.
  await has(request, other, left, ...pair, ...more);
  await putIn(page).click();
  await expect(page.locator('.dk-said')).toContainText('Not in the shop yet: iPhone 13 Pro.');
  // Nothing is typed any more, so the products are alone again, with the line about the one that is left.
  await expect(list).toHaveCount(0);
  await expect(page.locator('.dk-nudge')).toContainText('1 phone from your ledger is not in the shop yet.');
  await page.getByRole('link', { name: 'Put it in the shop' }).click();
  await expect(list).toHaveCount(1);
  await expect(row(page, left.imei)).toBeVisible();
  await expect(page.locator('.dk-savebar')).toHaveCount(0);

  const { products, ledger } = await desk(request);
  const of = (f: Phone) => products.find((p: { id: number }) => p.id === ledger.phones.find((l: { id: string }) => l.id === f.id).product_id);
  expect(of(other)).toMatchObject({ name_en: 'iPhone 15 Pro', price: 639, stock: 1, condition: 'used', active: true, ledger: true });
  expect(of(other).specs).toContainEqual({ label: 'Battery health', value: '91%' });
  expect(of(pair[0])).toMatchObject({ name_en: 'iPhone 17 Pro', price: 1200, stock: 2, condition: 'new' });
  expect(of(pair[1]).id).toBe(of(pair[0]).id);
  expect(new Set(more.map((f) => of(f).slug)).size).toBe(8);
  expect((await request.get(`/shop/${of(other).slug}`)).status()).toBe(200);
});

test('a phone without a price is in the stock, the search and the scanner, and each leads to its form', async ({ page, request }) => {
  const f = phone({ n: '14 plus', asking: 0, storage: '128', color: 'blue', battery: '' });
  // An IMEI that a scanner takes for one: its last digit is a check of the others.
  const digits = `35${String(Math.floor(Math.random() * 1e12)).padStart(12, '0')}`, sum = [...digits].reduce((n, d, i) => { const x = Number(d) * (i % 2 ? 2 : 1); return n + (x > 9 ? x - 9 : x); }, 0);
  f.imei = `${digits}${(10 - (sum % 10)) % 10}`;
  await linked(request, f);
  await signIn(page);
  await page.goto('/admin#Products');
  await page.getByLabel('Find a product').fill(f.imei);
  const line = page.locator('.dk-phones > li');
  await expect(line).toHaveCount(1);
  await expect(line).toContainText('iPhone 14 PlusPre-owned, 128GB, Blue');
  await clean(page, '.dk-main');
  await page.goto('/admin#Products/book');
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download the stock' }).click()]);
  expect(await readFile(await file.path(), 'utf8')).toContain('"iPhone 14 Plus","","used","128GB","Blue","1","","","","no"');
  const form = page.getByRole('dialog', { name: 'Put in the shop' });
  const opens = async () => { await expect(form.locator('.dk-from')).toContainText(f.imei); await form.getByRole('button', { name: 'Close' }).click(); await expect(form).toBeHidden(); };
  await page.goto('/admin#Products/ledger');
  await line.locator('.dk-one').click();
  await opens();
  await expect(row(page, f.imei)).toBeVisible();

  await page.keyboard.press('Control+k');
  await page.getByRole('combobox', { name: 'Search the desk' }).fill('14 plus');
  await page.getByRole('option', { name: /iPhone 14 Plus.*No price yet/ }).click();
  await opens();

  await page.getByRole('button', { name: 'Scan', exact: true }).click();
  const scan = page.locator('.dk-scan');
  await scan.getByLabel('Or type the code').fill(f.imei);
  await scan.getByLabel('Or type the code').press('Enter');
  await scan.getByRole('button', { name: 'Give it a price' }).click();
  await opens();
});

test('a phone or tablet of another maker goes in too, and nobody is asked which iPhones it fits', async ({ page, request }) => {
  const f = phone({ n: `samsung s25 ultra ${crypto.randomUUID().slice(0, 6)}`, asking: 82000, color: 'black', storage: '256', battery: '95' }), name = f.n!.replace('samsung', 'Samsung');
  await linked(request, f);
  await signIn(page);
  await page.goto('/admin#Products/ledger');
  await expect(row(page, f.imei)).toContainText(`${name}Pre-owned, 256GB, Black, battery 95%`);
  await putIn(page).click();
  await expect(page.locator('.dk-said')).toContainText('1 phone is in the shop');
  const { products } = await desk(request), p = products.find((x: { name_en: string }) => x.name_en === name);
  expect(p).toMatchObject({ price: 820, stock: 1, condition: 'used', active: true, category_id: null });
  // What is still missing is where customers look for it.
  await page.goto('/admin#Products/finish');
  await page.getByLabel('Find a product').fill(name);
  await expect(page.locator('.dk-goods > li', { hasText: name })).toContainText('a category');
  await expect(page.locator('.dk-goods > li', { hasText: name })).not.toContainText('which iPhones');
  await page.goto(`/shop/${p.slug}`);
  await expect(page.locator('.proof')).toContainText('This exact itemBattery health95%');
  await expect(page.locator('main')).not.toContainText(/which iPhones|Not checked yet/);
  await expect(page.locator('.crumbs')).toContainText('Everything else');
  await clean(page, 'main');

  // Once there is a place for them, the next one goes there by itself.
  const { id } = await (await request.post('/api/staff/desk', { data: { type: 'category', id: null, name_en: 'Samsung', sort_order: 9, active: true } })).json();
  const next = phone({ n: `Samsung a16 ${crypto.randomUUID().slice(0, 6)}`, asking: 15000, color: 'blue', storage: '128' });
  await has(request, f, next);
  await page.goto('/admin#Products/ledger');
  await page.reload();
  await expect(row(page, next.imei)).toBeVisible();
  await putIn(page).click();
  await expect(page.locator('.dk-said')).toContainText('1 phone is in the shop');
  expect((await desk(request)).products.find((x: { name_en: string }) => x.name_en === next.n)).toMatchObject({ category_id: id, brand: '' });
  expect((await request.post('/api/staff/desk', { data: { type: 'category_delete', id } })).ok()).toBe(true);
});

test('an answer that gets lost on the way puts no phone in the shop twice, and the desk does not say that it is missing', async ({ page, request }) => {
  const one = phone({ asking: 41000 }), two = phone({ n: '12', asking: 25000, color: 'black' });
  await linked(request, one, two);
  await signIn(page);
  await page.goto('/admin#Products/ledger');
  let lost = 0;
  await page.route('**/api/staff/ledger', async (route) => { if (lost) return route.continue(); lost++; await route.fetch(); await route.abort(); });
  await putIn(page).click();
  await expect(page.locator('.dk-waiting-phones .notice')).toBeVisible();
  await putIn(page).click();
  await expect(page.locator('.dk-said')).toContainText('2 phones are in the shop');
  await expect(page.locator('.dk-phones')).toHaveCount(0);
  const { ledger, products } = await desk(request);
  for (const f of [one, two]) expect(products.filter((p: { id: number }) => p.id === ledger.phones.find((l: { id: string }) => l.id === f.id).product_id)).toHaveLength(1);
  const book = await (await request.get(`${rest}/stock_movements?select=change&product_id=in.(${ledger.phones.map((l: { product_id: number }) => l.product_id).join(',')})`, { headers })).json();
  expect(book).toEqual([{ change: 1 }, { change: 1 }]);
});

test('new phones that are the same go in together, and more of them with one tap', async ({ page, request }) => {
  const same = { isNew: true, n: '17 pro max', color: 'Cosmic Orange', battery: '', asking: 0 };
  const three = [phone(same), phone({ ...same, n: '17promax' }), phone({ ...same, storage: '256GB', color: 'orange' })];
  await linked(request, ...three);
  await signIn(page);
  await page.goto('/admin#Products/ledger');
  await expect(page.locator('.dk-phones > li')).toHaveCount(1);
  await openForm(page, '3 × iPhone 17 Pro Max');
  const form = page.getByRole('dialog', { name: 'Put in the shop' });
  await expect(form.locator('.dk-fixed')).toContainText('3from your ledger');
  await form.getByRole('button', { name: 'Put in the shop' }).click();
  await expect(form.locator('.notice')).toHaveText('Enter a price.');
  await form.getByLabel('Price in $').fill('1399');
  await form.getByRole('button', { name: 'Put in the shop' }).click();
  await expect(form).toBeHidden();
  const find = async () => (await desk(request)).products.find((p: { name_en: string; condition: string }) => p.name_en === 'iPhone 17 Pro Max' && p.condition === 'new');
  const first = await find();
  expect(first.stock).toBe(3);

  // Two more come in. Nobody counted them by hand, so one tap is enough.
  const more = [phone(same), phone(same)], big = phone({ ...same, storage: '1tb' });
  await has(request, ...three, ...more, big);
  await page.reload();
  await row(page, '2 × iPhone 17 Pro Max').getByRole('button', { name: 'Add to iPhone 17 Pro Max' }).click();
  await expect(page.locator('.dk-said')).toContainText('2 phones added');
  expect((await find()).stock).toBe(5);
  // The product has no 1TB yet, and the desk leads there.
  await row(page, big.imei).getByRole('button', { name: 'Add to iPhone 17 Pro Max' }).click();
  const join = page.locator('.dk-move');
  await expect(join.locator('.notice')).toContainText('In the shop it is 256GB, Cosmic orange, and your ledger says 1TB, Cosmic orange');
  await clean(page, '.dk-move');
  await join.getByRole('button', { name: 'Close' }).click();
  await row(page, big.imei).getByRole('button', { name: 'iPhone 17 Pro Max is not for the shop' }).click();
  await expect(row(page, big.imei)).toBeHidden();
  await page.getByText('Not for the shop1').click();
  await row(page, big.imei).getByRole('button', { name: 'Back on the list' }).click();
  await expect(row(page, big.imei).getByRole('button', { name: 'Add to iPhone 17 Pro Max' })).toBeVisible();

  // One of the five is sold at the counter.
  await has(request, ...three, more[0], big);
  expect(await find()).toMatchObject({ stock: 4, active: true });
  await page.reload();
  await page.getByText('In the shop4').click();
  await row(page, more[0].imei).getByRole('button', { name: /^Take/ }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Take it out' }).click();
  await expect(page.locator('.dk-said')).toContainText('out of the shop');
  expect((await find()).stock).toBe(3);
  await request.post('/api/staff/desk', { data: { type: 'product_delete', id: first.id } });
});

test('a phone that is not mjamrak is never one more of those that are, and nobody hands it over without knowing', async ({ page, request }) => {
  const same = { isNew: true, n: 'iPhone 16e', color: 'Black', storage: '128', battery: '', asking: 55000 };
  const one = phone(same), grey = phone({ ...same, noCustoms: true }), more = phone(same);
  await linked(request, one, grey);
  await signIn(page);
  await page.goto('/admin#Products/ledger');
  // The same phone in every other way, and still two lines.
  await expect(page.locator('.dk-phones > li')).toHaveCount(2);
  await expect(row(page, grey.imei)).toContainText('New, Not mjamrak, 128GB, Black');
  await expect(row(page, one.imei)).not.toContainText('mjamrak');
  await openForm(page, one.imei);
  const form = page.getByRole('dialog', { name: 'Put in the shop' });
  await expect(form).not.toContainText('mjamrak');
  await form.getByRole('button', { name: 'Put in the shop' }).click();
  await expect(form).toBeHidden();
  // One more of the same goes in with a tap. The other kind does not.
  await has(request, one, grey, more);
  await page.reload();
  await expect(row(page, more.imei).getByRole('button', { name: 'Add to iPhone 16e' })).toBeVisible();
  await expect(row(page, grey.imei).getByRole('button', { name: 'Add to iPhone 16e' })).toHaveCount(0);
  await row(page, grey.imei).getByRole('button', { name: 'It is there already' }).click();
  await expect(page.locator('.dk-move')).toContainText('This phone is not mjamrak, and the others of iPhone 16e are not marked so.');
  await page.locator('.dk-move').getByRole('button', { name: 'Close' }).click();
  await openForm(page, grey.imei);
  await expect(form.locator('.notice')).toContainText('Your ledger says that this phone is not mjamrak.');
  await clean(page, '.dk-edit');
  await form.getByLabel('Name', { exact: true }).fill('iPhone 16e import');
  await form.getByRole('button', { name: 'Put in the shop' }).click();
  await expect(form).toBeHidden();
  const { products } = await desk(request), mine = products.filter((x: { name_en: string }) => x.name_en.startsWith('iPhone 16e'));
  expect(mine.map((x: { name_en: string; stock: number }) => `${x.name_en} ${x.stock}`).sort()).toEqual(['iPhone 16e 1', 'iPhone 16e import 1']);
  // What the ledger says about customs is for the desk. The shop shows what staff wrote.
  const p = mine.find((x: { name_en: string }) => x.name_en === 'iPhone 16e import');
  expect((await (await request.get(`/shop/${p.slug}`)).text()).toLowerCase()).not.toContain('mjamrak');
  const { number } = await (await request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Buys Online', phone: phoneNumber(), payment_method: 'pickup', expected_total: 550, items: [{ slug: p.slug, qty: 1, storage: '128GB', color: 'Black' }] } })).json();
  await page.goto(`/admin#Orders//${number}`);
  await page.reload();
  await expect(page.locator('.dk-hand')).toContainText('This phone is not mjamrak in your ledger. Tell the customer before they take it.');
  await request.post('/api/staff/desk', { data: { type: 'order', number, status: 'cancelled' } });
  for (const x of mine) await request.post('/api/staff/desk', { data: { type: 'product_delete', id: x.id } });
});

test('a phone that was counted by hand before is not counted twice', async ({ page, request }) => {
  const f = phone({ isNew: true, n: '16', storage: '128', color: 'black', battery: '' }), g = phone({ isNew: true, n: '16', storage: '128', color: 'black', battery: '' });
  await linked(request, f, g);
  // An iPhone 16 of the shop, in a size the ledger's phones have and in one they do not have.
  const mine = await newProduct(request, { name_en: `iPhone 16 of ${f.id.slice(0, 6)}`, storage_options: ['128GB', '256GB'], colors: [{ name: 'Black', hex: '#222222' }], pieces: [{ storage: '128GB', color: 'Black', quantity: 1 }, { storage: '256GB', color: 'Black', quantity: 4 }] });
  await signIn(page);
  await page.goto('/admin#Products/ledger');
  await row(page, f.imei).getByRole('button', { name: /Add to|It is there already/ }).click();
  const join = page.locator('.dk-move');
  await join.getByLabel('Which product is it in the shop?').selectOption(String(mine.id));
  await expect(join.getByRole('radio', { name: /128GB, Black/ })).toBeChecked();
  await expect(join).toContainText('You have 1 of it in stock. Are these phones in that number?');
  await expect(join.getByRole('radio', { name: '1 of these is' })).toBeChecked();
  await expect(join.locator('.dk-after')).toHaveText('In stock: 1 becomes 2');
  await join.getByRole('radio', { name: 'No, they come on top' }).check();
  await expect(join.locator('.dk-after')).toHaveText('In stock: 1 becomes 3');
  await join.getByRole('radio', { name: '1 of these is' }).check();
  await clean(page, '.dk-move');
  await join.getByRole('button', { name: 'Save' }).click();
  await expect(join).toBeHidden();
  const after = (await desk(request)).products.find((p: { id: number }) => p.id === mine.id);
  expect(after.pieces.find((x: { storage: string }) => x.storage === '128GB').stock).toBe(2);
});

test('an order says which phone to hand over, and the ledger writes the sale down once the owner approves', async ({ page, request }) => {
  const f = phone({ n: '12 mini' });
  await linked(request, f);
  const { slug, name } = await inShop(request, f);
  // The ledger is asked only when the last look is older than a minute.
  await lookedAgo(request, 0);
  const before = (await made(request)).asked;
  const { number } = await (await buy(request, slug)).json();
  expect(number).toMatch(/^IW-/);
  expect((await made(request)).asked).toBe(before);
  await signIn(page);
  await page.goto(`/admin#Orders/${number}`);
  await expect(page.locator('.dk-hand')).toContainText('Give them this phone');
  await expect(page.locator('.dk-hand')).toContainText(`IMEI ${f.imei}`);
  await clean(page, '.dk-pane');
  // The customer gets the number of the phone on paper, without the words for staff.
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.dk-hand').getByText(`IMEI ${f.imei}`)).toBeVisible();
  await expect(page.locator('.dk-hand').getByText('Give them this phone')).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await page.goto('/admin#Products/ledger');
  await page.getByText('In the shop1').click();
  await expect(row(page, f.imei).getByRole('link', { name: `Ordered, ${number}` })).toBeVisible();
  await expect(row(page, f.imei).getByRole('button', { name: /^Take/ })).toHaveCount(0);

  await deliver(request, number);
  // It is sold out now, and nobody has to buy it again.
  expect((await desk(request)).products.find((p: { slug: string }) => p.slug === slug)).toMatchObject({ stock: 0, active: true, ledger: true });
  const line = page.locator('.dk-inledger li');
  await page.reload();
  await page.goto(`/admin#Orders/${number}`);
  await expect(line).toHaveText('Phone sale of $450On its way');
  // The ledger gets the exact name it has, and who bought it for the receipt. Nothing about cost.
  await talk(request);
  const [sale, ...more] = await asked(request, number);
  expect(more).toEqual([]);
  expect(sale).toMatchObject({ kind: 'phoneSale', amount: 45000, name: '12 mini', phoneId: f.id, buyerName: 'Buys Online', status: 'Pending' });
  await page.reload();
  await expect(line).toHaveText('Phone sale of $450Waits for a yes');
  // The owner approves it there. The phone leaves the ledger, and nothing leaves the shop a second time.
  await decide(request, { id: sale.id, status: 'Approved' });
  await look(request);
  await page.reload();
  await expect(line).toHaveText('Phone sale of $450Receipt 1001In the ledger');
  await expect(page.locator('.dk-hand')).toContainText(f.imei);
  await expect(page.locator('.dk-hand .notice')).toHaveCount(0);
  await clean(page, '.dk-pane');
  await page.goto('/admin#Ledger');
  await expect(page.locator('.dk-calm')).toHaveText('Everything matches. Your shop and your ledger say the same.');
  // While the ledger does not answer, nobody knows whether it still does.
  await made(request, { away: true });
  await look(request);
  await page.reload();
  await expect(page.locator('.dk-calm')).toHaveText(/^Everything matched when the site last saw your ledger, (a moment|\d+ minutes?) ago\.$/);
  await expect(page.locator('.dk-looked')).toContainText('Your ledger did not answer.');
  await made(request, { away: false });
  const book = await (await request.get(`${rest}/stock_movements?select=reason,change&product_name=eq.${encodeURIComponent(name)}&order=id`, { headers })).json();
  expect(book).toEqual([{ reason: 'added', change: 1 }, { reason: 'order', change: -1 }]);
});

test('a phone that was sold at the counter a minute ago is not sold again on the site', async ({ page, request }) => {
  const f = phone();
  await linked(request, f);
  const { slug, name } = await inShop(request, f);
  await page.goto(`/shop/${slug}`);
  await page.locator('.add').click();
  await expect(page.locator('.add')).toHaveAttribute('data-added', 'true');
  await page.goto('/checkout');
  await choose(page, 'I will pick it up');
  await page.getByLabel('Full name').fill('Comes Too Late');
  await page.getByLabel('Phone number').fill(phoneNumber());
  // Sold in the shop, and the site has not looked for two minutes.
  await made(request, { phones: [] });
  await lookedAgo(request, 2);
  await page.getByRole('button', { name: /Place order/ }).click();
  await expect(page.getByText(`${name} is no longer sold. Remove it`)).toBeVisible();
  expect(await (await request.get(`${rest}/orders?select=id&customer_name=eq.Comes%20Too%20Late`, { headers })).json()).toEqual([]);
});

test('when the ledger does not answer, a fresh look still counts and an old one does not', async ({ page, request }) => {
  const f = phone(), g = phone();
  await linked(request, f, g);
  const one = await inShop(request, f), two = await inShop(request, g), other = await newProduct(request);
  await made(request, { away: true });
  await lookedAgo(request, 45);
  const refused = await buy(request, one.slug);
  expect(refused.status()).toBe(409);
  expect((await refused.json()).message).toBe('We could not check whether this item is still here. Nothing was ordered. Try again in a few minutes.');
  // What does not come from the ledger is not held up by it.
  expect((await request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Buys Something Else', phone: phoneNumber(), payment_method: 'pickup', expected_total: 20, items: [{ slug: other.slug, qty: 1 }] } })).ok()).toBe(true);
  await signIn(page);
  await expect(page.locator('.dk-failed', { hasText: 'The site cannot see your ledger' })).toContainText('customers cannot order the phones that come from it');
  await clean(page, '.dk-main');
  // Ten minutes ago everything was fine: the shop goes on.
  await lookedAgo(request, 10);
  expect((await buy(request, one.slug)).ok()).toBe(true);
  // Nothing left the shop because of the silence.
  expect((await request.get(`/shop/${two.slug}`)).status()).toBe(200);
  await made(request, { away: false });
  await page.goto('/admin#Settings/ledger');
  await page.reload();
  await link(request, { tried_at: '2026-01-01T00:00:00Z' });
  await page.getByRole('button', { name: 'Look now' }).click();
  await expect(page.locator('.dk-here')).toContainText('Your ledger is connected');
});

test('staff can put phones in the shop, but the link belongs to the owner', async ({ page, request, playwright, baseURL }) => {
  const f = phone();
  await linked(request, f);
  const email = `${crypto.randomUUID().slice(0, 8)}@example.test`;
  expect((await request.post('/api/staff/desk', { data: { type: 'account', id: null, email, name: 'Rana', role: 'staff', active: true, password: 'staff-password' } })).ok()).toBe(true);
  await signIn(page, { email, password: 'staff-password' });
  const seen = await (await page.request.get('/api/staff/desk')).json();
  expect(Object.keys(seen.ledger.link).sort()).toEqual(['allowed', 'lookedAt', 'problem']);
  for (const data of [{ type: 'start', email: 'a@example.test' }, { type: 'mail' }, { type: 'stop' }]) expect((await page.request.post('/api/staff/ledger', { data })).status()).toBe(403);
  await page.goto('/admin#Settings/ledger');
  await expect(page.getByRole('link', { name: 'Your ledger' })).toHaveCount(0);
  await page.goto('/admin#Products/ledger');
  await expect(priceOf(page, f.imei)).toBeVisible();
  const visitor = await playwright.request.newContext({ baseURL });
  expect((await visitor.post('/api/staff/ledger', { data: { type: 'look' } })).status()).toBe(401);
  await visitor.dispose();
});

/** Somebody orders accessories, and gets them. */
async function accessories(request: APIRequestContext, qty = 2) {
  const p = await newProduct(request);
  const { number } = await (await request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Buys A Case', phone: phoneNumber(), payment_method: 'pickup', expected_total: 20 * qty, items: [{ slug: p.slug, qty }] } })).json();
  expect(number).toMatch(/^IW-/);
  await deliver(request, number);
  return { number: number as string, name: p.name_en };
}
const everything = ['phoneSale', 'income', 'expense'];
const differs = (page: Page) => page.locator('.dk-differs > ul > li');
const compare = async (page: Page) => { await page.goto('/admin#Ledger'); await page.reload(); await expect(page.locator('.dk-sides')).toBeVisible(); };

test('what the ledger declines, takes out or books differently shows up until somebody sorts it out', async ({ page, request }) => {
  await linked(request);
  await may(request, ...everything);
  await look(request);
  const one = await accessories(request), two = await accessories(request, 3), three = await accessories(request, 1);
  await talk(request);
  const [a] = await asked(request, one.number), [b] = await asked(request, two.number), [c] = await asked(request, three.number);
  // The buyer of a case is nobody's business in the ledger.
  expect(a).toMatchObject({ kind: 'income', amount: 4000, note: `Order ${one.number} on the website: 2 x ${one.name}`, buyerName: '', buyerPhone: '' });
  await decide(request, { id: a.id, status: 'Declined' }, { id: b.id, status: 'Approved', amount: 5500 }, { id: c.id, status: 'Approved' });
  await look(request);
  await signIn(page);
  await page.getByRole('link', { name: '2 things are not the same in your ledger' }).click();
  await expect(differs(page)).toHaveCount(2);
  await expect(differs(page).filter({ hasText: one.number })).toContainText('Money in of $40 was declined in your ledger');
  await expect(differs(page).filter({ hasText: two.number })).toContainText('$60 here, $55 in your ledger');
  await clean(page, '.dk-main');
  await expect(page.locator('.dk-sides tr', { hasText: 'Other money in' })).toContainText('$1203 sales$752 sales');

  await differs(page).filter({ hasText: two.number }).getByRole('button', { name: 'It is fine' }).click();
  await expect(differs(page)).toHaveCount(1);
  await differs(page).getByRole('button', { name: 'Send it again' }).click();
  await expect(page.locator('.dk-calm')).toBeVisible();
  await talk(request);
  const again = (await asked(request, one.number)).filter((r) => r.status === 'Pending');
  expect(again).toHaveLength(1);
  expect(again[0].id).not.toBe(a.id);
  await decide(request, { id: again[0].id, status: 'Approved' });
  await look(request);
  await page.goto('/admin#Ledger/sent');
  await page.reload();
  // The new request took the place of the one that was declined.
  await expect(page.locator('.dk-asked > li')).toHaveCount(3);
  await expect(page.locator('.dk-asked > li').first()).toContainText(one.number);
  await expect(page.locator('.dk-asked > li').first()).toContainText('In the ledger');
  await clean(page, '.dk-main');
});

test('work that was finished before the ledger let the site ask can be sent, or was written there by hand', async ({ page, request }) => {
  await linked(request);
  const one = await accessories(request), two = await accessories(request, 1);
  await talk(request);
  expect(await asked(request, one.number)).toEqual([]);
  await signIn(page);
  // Nobody is told about money that the ledger does not let the site speak of.
  await compare(page);
  await expect(page.locator('.dk-calm')).toBeVisible();
  await expect(page.locator('.dk-sides')).toContainText('does not let the website write down everything yet');
  await page.getByRole('link', { name: 'See what to tick' }).click();
  await expect(page.locator('.dk-maywrite li', { hasText: 'Money in' })).toContainText('Not ticked');
  await clean(page, '.dk-main');
  await may(request, ...everything);
  await look(request);
  await compare(page);
  await expect(differs(page)).toHaveCount(2);
  await differs(page).filter({ hasText: one.number }).getByRole('button', { name: 'Send it' }).click();
  await expect(differs(page)).toHaveCount(1);
  await expect.poll(async () => (await asked(request, one.number)).map((r) => r.amount)).toEqual([4000]);
  await differs(page).getByRole('button', { name: 'I wrote it there already' }).click();
  await expect(page.locator('.dk-calm')).toBeVisible();
  await talk(request);
  expect(await asked(request, two.number)).toEqual([]);
  await page.goto(`/admin#Orders/${two.number}`);
  await expect(page.locator('.dk-inledger li')).toContainText('Written there by hand');
});

test('an order whose phone was sold in the shop gets another one of the same', async ({ page, request }) => {
  const f = phone(), g = phone();
  await linked(request, f, g);
  const { id, slug } = await inShop(request, f);
  expect((await post(request, { type: 'add', phones: [g.id], product_id: id, storage: '256GB', color: 'Sierra blue', counted: false })).ok()).toBe(true);
  const { number } = await (await buy(request, slug)).json();
  const mine = (await desk(request)).ledger.phones.find((x: { order: { number: string } | null }) => x.order?.number === number);
  const other = mine.id === f.id ? g : f;
  await has(request, other);
  await signIn(page);
  await compare(page);
  await expect(differs(page)).toContainText(`The phone for ${number} has left your ledger`);
  await clean(page, '.dk-main');
  await differs(page).getByRole('button', { name: `Give them IMEI ${other.imei}` }).click();
  await expect(page.locator('.dk-calm')).toBeVisible();
  await page.goto(`/admin#Orders/${number}`);
  await expect(page.locator('.dk-hand')).toContainText(`IMEI ${other.imei}`);
  // One piece was left, and it is promised now.
  expect((await desk(request)).products.find((p: { id: number }) => p.id === id).stock).toBe(0);
});

test('what is paid to a supplier, sold at the counter and undone again reaches the ledger when somebody ticks it', async ({ page, request }) => {
  await linked(request);
  await may(request, ...everything);
  await look(request);
  await signIn(page);
  const p = await newProduct(page.request);
  await page.goto(`/admin#Buying//add-${p.id}`);
  await page.reload();
  const form = page.locator('.dk-purchase'), tick = form.getByLabel('Write what I paid in my ledger too, as Buy stock');
  await form.getByLabel('How many?').fill('4');
  await form.getByLabel('One cost, in $').fill('6.25');
  await form.getByLabel('Supplier').fill('Ledger Supplies');
  await expect(tick).toBeChecked();
  await form.getByRole('button', { name: 'Save the purchase' }).click();
  await expect(page.locator('.dk-inledger li')).toContainText('Buy stock of $25On its way');
  const number = (await page.locator('.dk-pane h2').textContent())!;
  await talk(request);
  const [out] = await asked(request, number);
  // The ledger knows it by this name, and books it as goods and not as spending.
  expect(out).toMatchObject({ kind: 'expense', name: 'Buy stock', amount: 2500, note: `4 x ${p.name_en} from Ledger Supplies, ${number}` });
  await decide(request, { id: out.id, status: 'Approved' });
  await look(request);
  // It was a mistake. What the ledger has already cannot be taken back by the site, so it asks.
  expect((await request.post('/api/staff/buying', { data: { type: 'undo', number } })).ok()).toBe(true);
  await talk(request);
  expect((await asked(request, number)).map((r) => [r.kind, r.amount, r.status]).sort()).toEqual([['correction', 0, 'Pending'], ['expense', 2500, 'Approved']]);

  await page.goto('/admin#Products');
  await page.reload();
  const row = page.locator('.dk-goods > li', { hasText: p.name_en }), move = page.locator('.dk-move');
  await page.getByLabel('Find a product').fill(p.name_en);
  await row.getByRole('button', { name: /^Sell/ }).click();
  await expect(move.getByLabel('Write it in my ledger too')).not.toBeChecked();
  await move.getByLabel('Write it in my ledger too').check();
  await move.getByRole('button', { name: 'Save' }).click();
  await expect(move).toHaveCount(0);
  await talk(request);
  // With it goes what the goods cost, so they leave the stock of the ledger.
  expect((await asked(request, p.name_en)).filter((r) => r.kind === 'income')).toMatchObject([{ amount: 2000, phoneId: 'cost:1200' }]);
  // The device keeps the choice.
  await row.getByRole('button', { name: /^Sell/ }).click();
  await expect(move.getByLabel('Write it in my ledger too')).toBeChecked();
  await move.getByLabel('Write it in my ledger too').uncheck();
});

test('a ledger that does not answer gets nothing twice, and hears about it later', async ({ page, request }) => {
  const f = phone();
  await linked(request, f);
  const { slug } = await inShop(request, f);
  const { number } = await (await buy(request, slug)).json();
  await made(request, { away: true });
  await deliver(request, number);
  for (let i = 0; i < 3; i += 1) await talk(request);
  await signIn(page);
  await page.goto(`/admin#Orders/${number}`);
  await expect(page.locator('.dk-inledger li')).toContainText(/On its way|Does not get through/);
  await made(request, { away: false });
  await talk(request);
  await talk(request);
  expect(await asked(request, number)).toHaveLength(1);
  await page.reload();
  await expect(page.locator('.dk-inledger li')).toContainText('Waits for a yes');
});

test('staff see whether both match, but nothing that the shop pays', async ({ page, request }) => {
  const f = phone();
  await linked(request, f);
  await may(request, ...everything);
  await look(request);
  const p = await newProduct(request);
  expect((await request.post('/api/staff/buying', { data: { type: 'purchase', key: crypto.randomUUID(), supplier: 'Secret Supplies', phone: '', day: shopDay(), note: '', paid: 77, pay_by: null, ledger: true, lines: [{ product_id: p.id, storage: '', color: '', quantity: 7, unit_cost: 11, imeis: [] }] } })).ok()).toBe(true);
  await talk(request);
  const [out] = await asked(request, 'BU-');
  await decide(request, { id: out.id, status: 'Declined' });
  await look(request);
  const paid = (await desk(request)).ledger.requests.find((r: { kind: string }) => r.kind === 'buy');
  const email = `${crypto.randomUUID().slice(0, 8)}@example.test`;
  expect((await request.post('/api/staff/desk', { data: { type: 'account', id: null, email, name: 'Rana', role: 'staff', active: true, password: 'staff-password' } })).ok()).toBe(true);
  await signIn(page, { email, password: 'staff-password' });
  await page.locator('.dk-side nav').getByRole('link', { name: 'Products' }).click();
  await expect(page.locator('.dk-switch').getByRole('link', { name: 'Ledger' })).toBeVisible();
  await expect(page.locator('.dk-switch').getByRole('link', { name: 'Buying' })).toHaveCount(0);
  await compare(page);
  await expect(page.locator('.dk-calm')).toBeVisible();
  await expect(page.locator('.dk-sides')).not.toContainText('Stock you bought');
  await expect(page.getByRole('link', { name: 'Open your ledger' })).toHaveCount(0);
  expect(JSON.stringify(await desk(page.request))).not.toMatch(/Secret Supplies|"buy"\s*,\s*"amount|"goods"|BU-/);
  for (const data of [{ type: 'again', id: paid.id }, { type: 'fine', id: paid.id }]) expect((await page.request.post('/api/staff/ledger', { data })).status()).toBeGreaterThanOrEqual(400);
  expect((await desk(request)).ledger.requests.find((r: { kind: string }) => r.kind === 'buy')).toMatchObject({ status: 'declined', fine: false });
  // Customers read on the privacy page that their name goes on the receipt.
  await page.goto('/privacy');
  await expect(page.locator('main')).toContainText('your name and phone number also go on its receipt');
});

test('fits on a small phone', async ({ page, request }) => {
  await linked(request, phone({ n: '17 pro max', isNew: true, color: 'orange' }), phone({ n: '17 pro max', isNew: true, color: 'orange' }), phone());
  await page.setViewportSize({ width: 320, height: 640 });
  await signIn(page);
  for (const [place, part] of [['Products', '.dk-goods'], ['Products/ledger', '.dk-phones'], ['Settings/ledger', '.dk-here'], ['Ledger', '.dk-sides'], ['Ledger/sent', '.dk-empty, .dk-asked']]) {
    await page.goto(`/admin#${place}`);
    await expect(page.locator(part)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
  await page.goto('/admin#Products/ledger');
  await openForm(page, 'iPhone 13 Pro');
  expect(await page.locator('.dk-edit').evaluate((d) => d.scrollWidth - d.clientWidth)).toBeLessThanOrEqual(0);
});
