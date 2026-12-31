import AxeBuilder from '@axe-core/playwright';
import type { APIRequestContext, Page } from '@playwright/test';
import { shopDay } from '../../src/lib/day';
import { asOwner, expect, newProduct, signIn, test } from './helpers';

// What the shop bought, from whom, and what it still owes. Every test has goods and a supplier of its own. The iPhones are not in the shop, because
// other tests count what a customer finds there.
const sold = (request: APIRequestContext, id: number, quantity: number) => request.post('/api/staff/stock', { data: { key: crypto.randomUUID(), product_id: id, reason: 'sold', pieces: [{ quantity }], unit_price: 20 } });
const product = async (request: APIRequestContext, id: number) => (await (await request.get('/api/staff/desk')).json()).products.find((p: { id: number }) => p.id === id);
const someone = () => `Supplier ${crypto.randomUUID().slice(0, 8)}`;
const inDays = (n: number) => shopDay(Date.now() + n * 86_400_000);
const purchase = (request: APIRequestContext, id: number, over: object = {}) => request.post('/api/staff/buying', { data: { type: 'purchase', key: crypto.randomUUID(), supplier: '', phone: '', day: inDays(0), note: '', paid: 0, pay_by: null, ledger: false, lines: [{ product_id: id, storage: '', color: '', quantity: 1, unit_cost: 5, imeis: [] }], ...over } });
const clean = async (page: Page, part: string) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect((await new AxeBuilder({ page }).include(part).analyze()).violations.map((v) => `${v.id} ${v.nodes[0].html}`)).toEqual([]);
};

test('a purchase puts the pieces on the shelf, and the owner sees what is still to pay', async ({ page }) => {
  // Their own numbers each time, or the search finds the purchase of an earlier run too.
  const first = 350_000_000_000_000 + (Date.now() % 1_000_000_000_000), imeis = [String(first), String(first + 1)];
  await signIn(page);
  const cable = await newProduct(page.request, { cost_price: 4 }), name = `iPhone 15 ${crypto.randomUUID().slice(0, 6)}`, from = someone();
  const phone = await newProduct(page.request, { name_en: name, active: false, cost_price: null, storage_options: ['128GB', '256GB'], storage_prices: { '256GB': 700 }, price: 600, colors: [{ name: 'Black', hex: '#1c1c1c' }, { name: 'Blue', hex: '#4a5a78' }], pieces: [{ storage: '128GB', color: 'Black', quantity: 0 }] });
  await page.goto('/admin#Buying');
  await page.reload();
  await page.getByRole('button', { name: 'Write down a purchase' }).click();
  const form = page.locator('.dk-purchase'), save = form.getByRole('button', { name: 'Save the purchase' });
  await save.click();
  await expect(form.locator('.field .error')).toHaveText('Choose what came in.');
  await form.getByLabel('Product').fill(cable.name_en);
  await form.getByRole('button', { name: cable.name_en }).click();
  // The number comes next.
  await expect(form.getByLabel('How many?')).toBeFocused();
  await save.click();
  await expect(form.locator('.error')).toHaveText('Enter how many came in.');
  await form.getByLabel('How many?').fill('15');
  await save.click();
  await expect(form.locator('.error')).toHaveText('Enter what one cost.');
  await form.getByLabel('One cost, in $').fill('8');
  await form.getByLabel('Something else came in too').fill(name);
  await form.getByLabel('Something else came in too').press('Enter');
  const part = form.getByRole('group', { name });
  await part.getByLabel('128GB, Blue').fill('2');
  await part.getByLabel('256GB, Black').fill('1');
  // Every size has a price of its own from the supplier.
  await part.getByLabel('One of 128GB cost, in $').fill('480');
  await part.getByLabel('One of 256GB cost, in $').fill('560.50');
  await part.getByText('IMEI numbers').click();
  await part.getByLabel('128GB, Blue, one on each line').fill(imeis.join('\n'));
  await expect(form.locator('footer')).toContainText('Total $1,640.50');
  await form.getByRole('radio', { name: 'A part of it' }).check();
  await form.getByLabel('You paid, in $').fill('2000');
  await save.click();
  await expect(form.locator('.error')).toHaveText('That is more than the total of $1,640.50.');
  await form.getByLabel('You paid, in $').fill('640.5');
  await save.click();
  await expect(form.locator('.error')).toHaveText('Write down who you still owe the money to.');
  await form.getByLabel('Supplier').fill(from);
  await form.getByLabel('Their phone (optional)').fill('03 222 333');
  await form.getByLabel('Pay the rest by (optional)').fill(inDays(2));
  await expect(form.locator('footer')).toContainText('$1,000 to pay');
  await clean(page, '.dk-purchase');
  await save.click();
  await expect(form).toHaveCount(0);

  const pane = page.locator('.dk-pane');
  await expect(pane).toContainText('$1,000 left to pay');
  await expect(pane).toContainText(`IMEI ${imeis.join(', ')}`);
  await expect(pane.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', /wa\.me\/9613222333/);
  await clean(page, '.dk-main');
  const number = (await pane.locator('h2').textContent())!;
  expect(number).toMatch(/^BU-/);
  // On the shelf now, each with its own cost: 5 cables for 4 and 15 for 8 are 7 on average.
  expect(await product(page.request, cable.id)).toMatchObject({ stock: 20, cost_price: 7 });
  const { pieces } = await product(page.request, phone.id);
  expect(pieces.find((x: { storage: string; color: string }) => x.storage === '128GB' && x.color === 'Blue')).toMatchObject({ stock: 2, cost: 480 });
  expect(pieces.find((x: { storage: string; color: string }) => x.storage === '256GB' && x.color === 'Black')).toMatchObject({ stock: 1, cost: 560.5 });

  await page.goto('/admin#Dashboard');
  await expect(page.locator('.dk-main').getByRole('link', { name: /payments? to (a supplier|suppliers) (is|are) due/ })).toBeVisible();
  await page.goto(`/admin#Buying/${number}`);
  await pane.getByRole('button', { name: 'I paid' }).click();
  const paying = pane.locator('.dk-paying');
  // What is left is there already.
  await expect(paying.getByLabel('How much, in $')).toHaveValue('1000');
  await paying.getByLabel('How much, in $').fill('1001');
  await paying.getByRole('button', { name: 'Save the payment' }).click();
  await expect(paying.locator('.error')).toHaveText('There is only $1,000 to pay.');
  await paying.getByLabel('How much, in $').fill('400');
  await paying.getByRole('button', { name: 'Save the payment' }).click();
  await expect(pane).toContainText('$600 left to pay');
  await pane.getByRole('button', { name: 'Undo the payment of $400' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Undo it' }).click();
  await expect(pane).toContainText('$1,000 left to pay');

  // The stock book leads back here, and an IMEI finds who the phone is from.
  await page.goto('/admin#Products/book');
  await page.getByPlaceholder('Product, colour, IMEI, supplier or order').fill(imeis[1]);
  // Until the answer is here, all three lines of the purchase still stand there.
  const line = page.locator('.dk-book').getByRole('link', { name: number });
  await expect(line).toHaveCount(1);
  await line.click();
  await expect(pane.locator('h3').first()).toHaveText(from);

  // So does the search of the desk.
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox', { name: 'Search the desk' }).fill(imeis[0]);
  await page.getByRole('option', { name: /in all purchases/ }).click();
  await expect(page.locator('.dk-list > li')).toHaveCount(1);
  await page.locator('.dk-list > li').getByRole('link').click();

  await pane.getByRole('button', { name: 'Undo this purchase' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Undo it' }).click();
  await expect(pane.locator('header')).toContainText('Undone');
  expect(await product(page.request, cable.id)).toMatchObject({ stock: 5, cost_price: 4 });
  expect((await product(page.request, phone.id)).stock).toBe(0);
});

test('an answer that gets lost never writes a purchase down twice', async ({ page }) => {
  await signIn(page);
  const p = await newProduct(page.request), from = someone();
  await page.goto(`/admin#Buying//add-${p.id}`);
  await page.reload();
  const form = page.locator('.dk-purchase');
  await form.getByLabel('How many?').fill('3');
  await form.getByLabel('One cost, in $').fill('6');
  await form.getByLabel('Supplier').fill(from);
  await page.route('**/api/staff/buying', async (route) => { await route.fetch(); await route.abort(); }, { times: 1 });
  await form.getByRole('button', { name: 'Save the purchase' }).click();
  await expect(form.locator('.notice')).toBeVisible();
  // What was typed is still there.
  await expect(form.getByLabel('How many?')).toHaveValue('3');
  await form.getByRole('button', { name: 'Save the purchase' }).click();
  await expect(form).toHaveCount(0);
  expect((await product(page.request, p.id)).stock).toBe(8);
  const { purchases } = await (await page.request.get(`/api/staff/buying?q=${encodeURIComponent(from)}`)).json();
  expect(purchases).toHaveLength(1);
});

test('what sells fast is on the list to buy, and what nobody buys is on another', async ({ page, context }) => {
  await signIn(page);
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const p = await newProduct(page.request, { pieces: [{ quantity: 12 }] });
  expect((await sold(page.request, p.id, 10)).ok()).toBe(true);
  await page.goto('/admin#Buying/buy');
  await page.reload();
  const row = page.locator('.dk-buys > li', { hasText: p.name_en });
  await expect(row).toContainText('10 sold in 30 days');
  await expect(row).toContainText('2left');
  await clean(page, '.dk-main');
  const n = Number(await row.locator('.dk-links b').textContent());
  expect(n).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Copy the list' }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain(`${n} × ${p.name_en}`);
  await row.getByRole('button', { name: `It came in: ${p.name_en}` }).click();
  const form = page.locator('.dk-purchase');
  await expect(form.getByLabel('How many?')).toHaveValue(String(n));
  // Something was in the form from the start, but nobody typed anything yet: it closes without a question.
  await form.getByRole('button', { name: 'Close' }).click();
  await expect(form).toHaveCount(0);
  await page.goto('/admin#Buying/still');
  await expect(page.locator('.dk-tabs [aria-current]')).toContainText('Standing still');
  await expect(page.locator('.dk-main')).not.toContainText(p.name_en);
});

test('suppliers keep their number, also under another name', async ({ page }) => {
  await signIn(page);
  const p = await newProduct(page.request), from = someone();
  expect((await purchase(page.request, p.id, { supplier: from, phone: '03 111 222' })).ok()).toBe(true);
  await page.goto('/admin#Buying/suppliers');
  await page.reload();
  const row = page.locator('.dk-ledger > li', { hasText: from });
  await expect(row).toContainText('$5to pay');
  await clean(page, '.dk-main');
  await row.getByRole('button', { name: `Change ${from}` }).click();
  const box = page.locator('.dk-move');
  await box.getByLabel('Name').fill(`${from} Sons`);
  await box.getByRole('button', { name: 'Save' }).click();
  await expect(box).toHaveCount(0);
  await row.getByRole('button', { name: `Purchases from ${from} Sons` }).click();
  await expect(page.getByPlaceholder('Supplier, product, IMEI or number')).toHaveValue(`${from} Sons`);
  await expect(page.locator('.dk-list > li')).toHaveCount(1);
});

test('staff see no purchase, no supplier and no cost', async ({ page, browser, baseURL, playwright }) => {
  await asOwner(page.request);
  const p = await newProduct(page.request, { cost_price: 12.34 }), from = someone();
  const { number } = await (await purchase(page.request, p.id, { supplier: from, pay_by: inDays(1) })).json();
  expect(number).toMatch(/^BU-/);
  const who = { email: `helper-${crypto.randomUUID().slice(0, 8)}@example.test`, password: 'first-password' };
  expect((await page.request.post('/api/staff/desk', { data: { type: 'account', id: null, name: 'Helper', role: 'staff', active: true, ...who } })).ok()).toBe(true);
  const helper = await browser.newContext({ baseURL, extraHTTPHeaders: { 'CF-Connecting-IP': `2001:db8::${crypto.randomUUID().slice(0, 4)}` } });
  const there = await helper.newPage();
  await signIn(there, who);
  await expect(there.locator('.dk-side nav').getByRole('link', { name: 'Buying' })).toHaveCount(0);
  const seen = await (await helper.request.get('/api/staff/desk')).json();
  expect(seen.bills).toEqual([]);
  expect(JSON.stringify(seen)).not.toMatch(/"cost(_price)?"/);
  for (const answer of [await helper.request.get('/api/staff/buying'), await purchase(helper.request, p.id), await helper.request.post('/api/staff/buying', { data: { type: 'undo', number } })]) expect(answer.status()).toBe(403);
  // A link that somebody sent them opens the dashboard.
  await there.goto(`/admin#Buying//${number}`);
  await expect(there.getByRole('heading', { level: 1 })).toHaveText('Dashboard');
  // Goods still come in through them, without a word about the cost.
  await there.goto('/admin#Products');
  await there.getByLabel('Find a product').fill(p.name_en);
  await there.locator('.dk-goods > li', { hasText: p.name_en }).getByRole('button', { name: /^Receive/ }).click();
  const move = there.locator('.dk-move');
  await expect(move.getByLabel(/cost/i)).toHaveCount(0);
  await move.getByLabel('How many came in?').fill('4');
  await move.getByRole('button', { name: 'Save' }).click();
  await expect(move).toHaveCount(0);
  await helper.close();
  expect(await product(page.request, p.id)).toMatchObject({ stock: 10 });
  const visitor = await playwright.request.newContext({ baseURL });
  expect((await visitor.get('/api/staff/buying')).status()).toBe(401);
  await visitor.dispose();
});

test('fits on a small phone, with every field in reach', async ({ page }) => {
  await signIn(page);
  const p = await newProduct(page.request, { name_en: `iPhone 14 ${crypto.randomUUID().slice(0, 6)}`, active: false, storage_options: ['128GB', '256GB', '512GB'], colors: [{ name: 'Midnight', hex: '#1c1c1c' }, { name: 'Starlight', hex: '#eee7dd' }], pieces: [{ storage: '128GB', color: 'Midnight', quantity: 1 }] });
  const { number } = await (await purchase(page.request, p.id, { supplier: someone(), pay_by: inDays(5), lines: [{ product_id: p.id, storage: '512GB', color: 'Starlight', quantity: 2, unit_cost: 610, imeis: [] }] })).json();
  await page.setViewportSize({ width: 320, height: 640 });
  for (const place of ['Buying', `Buying//${number}`, 'Buying/buy', 'Buying/still', 'Buying/suppliers']) {
    await page.goto(`/admin#${place}`);
    await page.reload();
    await expect(page.locator('.dk-tabs')).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: place }).toBeLessThanOrEqual(320);
  }
  await page.goto(`/admin#Buying//add-${p.id}`);
  const form = page.locator('.dk-purchase');
  await form.getByLabel('512GB, Midnight').fill('1');
  await form.getByRole('radio', { name: 'A part of it' }).check();
  expect(await form.evaluate((d) => d.scrollWidth - d.clientWidth)).toBeLessThanOrEqual(0);
  // Leaving with something typed asks first.
  await form.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Keep writing' }).click();
  await expect(form.getByLabel('512GB, Midnight', { exact: true })).toHaveValue('1');
});

// Whatever the hour is, one of these two is on another day than the shop.
for (const timezoneId of ['Pacific/Kiritimati', 'Pacific/Honolulu']) {
  test.describe(`a device on the time of ${timezoneId}`, () => {
    test.use({ timezoneId });
    test('writes down the day it is in the shop', async ({ page }) => {
      await signIn(page);
      const p = await newProduct(page.request);
      await page.goto(`/admin#Buying//add-${p.id}`);
      await page.reload();
      const form = page.locator('.dk-purchase');
      await expect(form.getByLabel('Day', { exact: true })).toHaveValue(inDays(0));
      await form.getByLabel('How many?').fill('1');
      await form.getByLabel('One cost, in $').fill('3');
      await form.getByRole('button', { name: 'Save the purchase' }).click();
      await expect(page.locator('.dk-pane h2')).toHaveText(/^BU-/);
      await page.goto('/admin#Buying');
      await page.reload();
      await expect(page.locator('.dk-rows, .dk-list').first()).toContainText('Today');
    });
  });
}
