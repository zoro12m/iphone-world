import AxeBuilder from '@axe-core/playwright';
import type { APIRequestContext } from '@playwright/test';
import { expect, signIn, test } from './helpers';

/** The local database, straight through its Data API. */
const table = 'http://127.0.0.1:54420/rest/v1/products';
const headers = { apikey: 'local', 'Content-Type': 'application/json' };
const show = async (request: APIRequestContext, ids: number[], active: boolean) =>
  expect((await request.patch(`${table}?id=in.(${ids.join()})`, { headers, data: { active } })).ok()).toBe(true);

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
    await expect(page.locator('.repair').getByRole('link', { name: 'Book a repair' })).toBeVisible();
  } finally {
    await show(request, ids, true);
  }
});
