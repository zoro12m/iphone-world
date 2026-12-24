import AxeBuilder from '@axe-core/playwright';
import type { APIRequestContext } from '@playwright/test';
import { expect, signIn, test } from './helpers';

// These change every product, so they run one after the other, when all other tests are done.
test.describe.configure({ mode: 'serial' });

/** The local database, straight through its Data API. */
const rest = 'http://127.0.0.1:54420/rest/v1';
const table = `${rest}/products`;
const headers = { apikey: 'local', 'Content-Type': 'application/json' };
const show = async (request: APIRequestContext, ids: number[], active: boolean) =>
  expect((await request.patch(`${table}?id=in.(${ids.join()})`, { headers, data: { active } })).ok()).toBe(true);

test('a sale counts down on the home page, and its old prices come back when it is over', async ({ page, request }) => {
  const before: { id: number; price: number; compare_at_price: number; storage_prices: object }[] = await (await request.get(`${table}?select=id,price,compare_at_price,storage_prices&compare_at_price=not.is.null`, { headers })).json();
  const beirut = (date: Date) => date.toLocaleDateString('en-CA', { timeZone: 'Asia/Beirut' });
  try {
    await signIn(page);
    await page.locator('.dk-side nav').getByRole('link', { name: 'Prices' }).click();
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

test('a shop without products still makes sense to a visitor', async ({ page, request }) => {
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
    await page.getByRole('radio', { name: 'iPhone 18 Pro', exact: true }).check();
    await page.getByRole('button', { name: 'See repair prices for my iPhone 18 Pro' }).click();
    await expect(page.getByLabel('Which phone is it?')).toHaveValue('iPhone 18 Pro');
    await page.goto('/');
    await expect(page.locator('.repair').getByRole('link', { name: 'Book a repair' })).toBeVisible();
  } finally {
    await show(request, ids, true);
  }
});
