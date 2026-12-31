import type { Page } from '@playwright/test';
import { allOfIt, asOwner, deskAddress, expect, newProduct, rest, restHeaders, signIn, test } from './helpers';

// What tests/big found in a shop with more than 500 products.

interface Product { id: number; name_en: string; slug: string; code: string }
/** The desk gets this many products more than there are, all of them like the first one. Nothing of it is in the database. */
async function crowd(page: Page, many: number) {
  await page.route(deskAddress, async (route) => {
    if (route.request().method() !== 'GET') return route.continue();
    const answer = await allOfIt(route), data = await answer.json() as { products: Product[] };
    if (!answer.ok() || !data.products.length) return route.fulfill({ response: answer });
    data.products = Array.from({ length: many }, (_, i) => ({ ...data.products[0], id: 900_000 + i, name_en: `Case number ${String(i).padStart(3, '0')}`, code: `CN${i}` }));
    return route.fulfill({ response: answer, json: data });
  });
}

test('a long list shows its first part, more while somebody scrolls, and finds what lies far down', async ({ page }) => {
  await crowd(page, 400);
  await signIn(page);
  const rows = '.dk-goods > li';
  await page.goto('/admin#Products');
  await expect(page.locator(rows).first()).toBeVisible();
  expect(await page.locator(rows).count()).toBeLessThan(130);
  await expect(page.getByRole('combobox', { name: 'Show' }).locator('option').first()).toHaveText('All (400)');
  await page.getByLabel('Find a product').fill('number 387');
  await expect(page.locator(rows)).toHaveCount(1);
  await page.getByLabel('Find a product').fill('');
  await expect(async () => { await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); expect(await page.locator(rows).count()).toBe(400); }).toPass();
  await expect(page.getByText('Case number 399')).toBeVisible();
  await expect(page.locator('.dk-rest')).toHaveCount(0);
  // Another order starts at the top again.
  await page.locator('.dk-cols').getByRole('button', { name: 'Product' }).click();
  expect(await page.locator(rows).count()).toBeLessThan(400);
  await page.unrouteAll({ behavior: 'ignoreErrors' });
});

test('two people can add a product with the same name in the same moment', async ({ request }) => {
  await asOwner(request);
  const name = `Twin ${crypto.randomUUID().slice(0, 8)}`;
  const made = await Promise.all(Array.from({ length: 5 }, () => newProduct(request, { name_en: name })));
  expect(made.every((p) => p.name_en === name)).toBe(true);
  const { products } = await (await request.get('/api/staff/desk')).json() as { products: Product[] };
  expect(new Set(products.filter((p) => p.name_en === name).map((p) => p.slug)).size).toBe(5);
});

test('a price on request stands nowhere in the page of the product', async ({ page, request }) => {
  await asOwner(request);
  const p = await newProduct(request, { price: 734.56, compare_at_price: 811.22, price_on_request: true, storage_options: ['64GB', '128GB'], storage_prices: { '128GB': 798.43 }, pieces: [{ storage: '64GB', quantity: 2 }, { storage: '128GB', quantity: 2 }] });
  for (const path of [`/shop/${p.slug}`, '/shop']) {
    const text = await (await request.get(path)).text();
    expect(text).toContain(p.name_en);
    for (const price of ['734.56', '811.22', '798.43']) expect(text).not.toContain(price);
  }
  await page.goto(`/shop/${p.slug}`);
  await expect(page.locator('main')).toContainText('Ask for price');
  // The end of a sale leaves such a product alone, and another test looks at that.
  await request.patch(`${rest}/products?id=eq.${p.id}`, { headers: restHeaders, data: { compare_at_price: null } });
});

test('what was ordered and what was bought is written in the letters of the desk', async ({ page, request }) => {
  await asOwner(request);
  const p = await newProduct(request);
  const buy = await request.post('/api/staff/buying', { data: { type: 'purchase', key: crypto.randomUUID(), supplier: 'مؤسسة الشمال', phone: '', day: '2026-01-05', note: '', paid: 24, pay_by: null, ledger: false, lines: [{ product_id: p.id, storage: '', color: '', quantity: 3, unit_cost: 12, imeis: [] }] } });
  const { number: purchase } = await buy.json() as { number: string };
  const order = await request.post('/api/staff/orders', { data: { key: crypto.randomUUID(), name: 'Large Letters', phone: '70123987', city: '', address: '', payment_method: 'pickup', zone_id: null, admin_note: '', expected_total: 20, items: [{ slug: p.slug, qty: 1, storage: null, color: null }] } });
  const { number } = await order.json() as { number: string };
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page);
  for (const address of [`Orders//${number}`, `Buying//${purchase}`]) {
    await page.goto(`/admin#${address}`);
    const lines = page.locator('.dk-sum > li > span:first-child');
    await expect(lines.first()).toBeVisible();
    for (const size of await lines.evaluateAll((all) => all.map((e) => parseFloat(getComputedStyle(e).fontSize)))) expect(size).toBeLessThanOrEqual(17);
  }
});

test('the back button of a phone closes a form that a link opened', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page);
  await page.goto('/admin#Products');
  await page.goto('/admin#Products//add');
  const form = page.getByRole('dialog', { name: 'Add a product' });
  await expect(form).toBeVisible();
  await page.goBack();
  await expect(page.locator('.dk-edit')).toHaveCount(0);
  await expect(page).toHaveURL(/#Products$/);
  // What was typed is not lost without a question.
  await page.goto('/admin#Products//add');
  await form.getByLabel('Name', { exact: true }).fill('Half a name');
  await page.goBack();
  const sure = page.getByRole('alertdialog', { name: 'Close without saving?' });
  await sure.getByRole('button', { name: 'Keep writing' }).click();
  await expect(form.getByLabel('Name', { exact: true })).toHaveValue('Half a name');
});

test('days on which more came back than was sold say so', async ({ page }) => {
  await page.route('**/api/staff/sales?*', async (route) => {
    const answer = await route.fetch(), data = await answer.json();
    Object.assign(data.totals.now, { sales: -450, shop: -450, online: 0, fees: 0, repairs: 0, profit: -40, deals: 3 });
    data.days = data.days.map((d: object) => ({ ...d, sales: -15, deals: 1 }));
    return route.fulfill({ response: answer, json: data });
  });
  await signIn(page);
  await expect(page.locator('.dk-cash')).toContainText('-$450');
  await expect(page.locator('.dk-cash')).toContainText('More came back than was sold');
  await page.goto('/admin#Dashboard/numbers');
  await expect(page.locator('.dk-sales')).toContainText('-$450');
  await expect(page.locator('.dk-sales')).not.toContainText('No sales in the last');
  await page.unrouteAll({ behavior: 'ignoreErrors' });
});
