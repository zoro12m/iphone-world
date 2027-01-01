import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { asOwner, expect, freshDesk, newProduct, phoneNumber, rest, restHeaders as headers, signIn, test } from './helpers';

// More about the goods: what goes with them, where they lie, when they go up, what they cost before, who looks for them.
const fine = async (page: Page, part = 'body') => expect((await new AxeBuilder({ page }).include(part).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
const gone = (page: Page, ids: number[]) => page.request.delete(`${rest}/products?id=in.(${ids})`, { headers });
const reopen = freshDesk;
const narrow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test('somebody who looks for a pre-owned iPhone stands on a list, with a message ready as soon as one is there', async ({ page, request }) => {
  const phone = phoneNumber();
  await page.goto('/shop?show=pre-owned');
  const form = page.locator('.wish-form');
  await form.scrollIntoViewIfNeeded();
  await form.getByRole('button', { name: 'Tell me when one comes in' }).click();
  await expect(form.getByText('Enter a phone number we can call.')).toBeVisible();
  await form.getByLabel('Which iPhone').selectOption({ index: 3 });
  const model = await form.getByLabel('Which iPhone').inputValue();
  await form.getByLabel('The most you want to pay').fill('150');
  await form.getByLabel('Phone number').fill(phone);
  await form.getByRole('button', { name: 'Tell me when one comes in' }).click();
  await expect(page.getByText(`Saved. We will message you when a pre-owned ${model} comes in.`)).toBeVisible();

  await asOwner(request);
  const row = page.locator('.dk-waiting li', { hasText: phone });
  await signIn(page);
  await reopen(page, 'Products/waiting');
  await expect(row).toContainText('Up to $150. Nothing like that here now');
  const made = await newProduct(request, { name_en: model, condition: 'used', price: 140, pieces: [{ quantity: 1 }] });
  try {
    await page.reload();
    await expect(row).toContainText(`You have ${model} for $140`);
    expect(decodeURIComponent((await row.getByRole('link', { name: 'Tell them on WhatsApp' }).getAttribute('href'))!)).toContain(`/shop/${made.slug}`);
    await fine(page, '.dk-main');
    await row.getByRole('button', { name: /^Done/ }).click();
    await expect(row).toHaveCount(0);
  } finally { await gone(page, [made.id]); }
});

test('somebody who waits for a lower price hears of it when it is really lower', async ({ page, request }) => {
  await asOwner(request);
  const phone = phoneNumber(), p = await newProduct(request, { price: 90 });
  try {
    await page.goto(`/shop/${p.slug}`);
    await page.getByRole('button', { name: 'Tell me if it gets cheaper' }).click();
    await page.locator('.buy-alert').getByLabel('Phone number').fill(phone);
    await page.locator('.buy-alert').getByRole('button').click();
    await expect(page.getByText('Saved. We will message you if it costs less than $90.')).toBeVisible();
    await signIn(page);
    await reopen(page, 'Products/waiting');
    const row = page.locator('.dk-waiting li', { hasText: phone });
    await expect(row).toContainText('It does not cost less yet');
    // The price book writes down who changed it and when.
    await reopen(page, `Products//${p.id}`);
    const form = page.getByRole('dialog');
    await form.getByLabel('Price in $').fill('75');
    await form.getByRole('button', { name: 'Save product' }).click();
    await expect(form).toHaveCount(0);
    await reopen(page, `Products//${p.id}`);
    await form.getByText('Prices before').click();
    await expect(form.locator('.dk-fold li')).toContainText(['$90 $75']);
    await expect(form.locator('.dk-fold li')).toContainText(['Test owner']);
    await reopen(page, 'Products/waiting');
    await expect(row).toContainText('For less than $90. You have it for $75');
  } finally { await gone(page, [p.id]); }
});

test('a product says where it lies and what goes with it, is coming soon, and goes up by itself', async ({ page, request }) => {
  await asOwner(request);
  const [main, extra] = await Promise.all([newProduct(request, { pieces: [{ quantity: 0 }], colors: [{ name: 'Black', hex: '#111111' }, { name: 'Red', hex: '#aa0000' }] }), newProduct(request, { price: 9 })]);
  try {
    await signIn(page);
    await reopen(page, `Products//${main.id}`);
    const form = page.getByRole('dialog');
    await form.getByLabel('Where it lies').fill('Drawer 3');
    await form.getByRole('button', { name: 'Write it from what is typed here' }).click();
    await expect(form.getByLabel('Short description')).toHaveValue(`New ${main.name_en}, in Black or Red.`);
    await form.getByRole('button', { name: 'Running low for each size and colour' }).click();
    await form.locator('fieldset', { hasText: 'Running low for each' }).getByLabel('Black').fill('2');
    await form.getByLabel('Add something that goes with it').fill(extra.name_en);
    await form.locator('.dk-search li button').first().click();
    await expect(form.locator('.dk-with li')).toContainText([extra.name_en]);
    await form.getByLabel('Coming soon').check();
    await form.getByLabel('When does it arrive?').fill('End of March');
    await fine(page, 'dialog');
    await form.getByRole('button', { name: 'Save product' }).click();
    await expect(form).toHaveCount(0);
    await page.getByLabel('Find a product').fill('Drawer 3');
    await expect(page.locator('.dk-good', { hasText: main.name_en })).toContainText('Coming soon');

    await page.goto(`/shop/${main.slug}`);
    await expect(page.locator('main')).toContainText('End of March');
    // The rest of the page is about what somebody can have today. With pieces on the shelf, what goes with it stands under its price.
    await expect(page.locator('.along')).toHaveCount(0);
    expect((await request.post('/api/staff/stock', { data: { product_id: main.id, reason: 'received', key: crypto.randomUUID(), pieces: [{ color: 'Red', storage: '', quantity: 1 }], note: '' } })).ok()).toBe(true);
    await page.reload();
    await expect(page.locator('main')).not.toContainText('End of March');
    await expect(page.locator('.along')).toContainText(extra.name_en);
    await page.locator('.along').getByRole('button', { name: /Add to bag/ }).click();
    await expect(page.locator('[data-bag-count]').first()).toHaveText('1');

    // Hidden, with a time to go up. Nobody sees it before that.
    await reopen(page, `Products//${main.id}`);
    await form.getByLabel('Show in the shop').uncheck();
    await form.getByLabel('Show it by itself from').fill('2099-01-01T10:00');
    await form.getByRole('button', { name: 'Save product' }).click();
    await expect(form).toHaveCount(0);
    await page.getByLabel('Find a product').fill(main.name_en);
    await expect(page.locator('.dk-good', { hasText: main.name_en })).toContainText('Goes up');
    expect((await request.get(`/shop/${main.slug}`)).status()).toBe(404);
  } finally { await gone(page, [main.id, extra.id]); }
});

test('what is gone for good goes into the archive, out of every list, and comes back', async ({ page, request }) => {
  await asOwner(request);
  const p = await newProduct(request, { pieces: [{ quantity: 0 }] });
  // With a piece on the shelf there is no putting it away.
  const full = await newProduct(request);
  try {
    expect((await request.post('/api/staff/desk', { data: { type: 'product_archive', id: full.id, on: true } })).status()).toBe(409);
    await signIn(page);
    await reopen(page, `Products//${p.id}`);
    const form = page.getByRole('dialog');
    await form.getByRole('button', { name: 'Put in the archive' }).click();
    await expect(page.getByText(`${p.name_en} is in the archive`)).toBeVisible();
    await page.getByLabel('Find a product').fill(p.name_en);
    await expect(page.locator('.dk-good', { hasText: p.name_en })).toHaveCount(0);
    expect((await request.get(`/shop/${p.slug}`)).status()).toBe(404);
    await page.getByRole('link', { name: '1 more in the archive' }).click();
    await page.locator('.dk-good', { hasText: p.name_en }).click();
    await form.getByRole('button', { name: 'Take it out' }).click();
    await expect(page.getByText(`${p.name_en} is back in your list`)).toBeVisible();
  } finally { await gone(page, [p.id, full.id]); }
});

test('prices and pieces of many are typed in one list, and the shelf is counted box by box', async ({ page, request }) => {
  await asOwner(request);
  // The 0 in the middle stands in both names, so this only works when the whole name counts first.
  const word = `Yt0${crypto.randomUUID().slice(0, 5)}`, [a, b] = await Promise.all([20, 30].map((price, i) => newProduct(request, { name_en: `${word} ${i}`, price })));
  const now = async () => (await (await request.get(`${rest}/products?id=in.(${a.id},${b.id})&select=price,stock&order=price`, { headers })).json()).map((p: { price: number; stock: number }) => [Number(p.price), p.stock]);
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await signIn(page);
    await reopen(page, 'Products');
    await page.getByLabel('Find a product').fill(word);
    await page.getByRole('link', { name: 'Type prices and stock in a list' }).click();
    await expect(page.locator('.dk-typed > li')).toHaveCount(2);
    await page.getByLabel(`Price of ${word} 0`).fill('10');
    await page.getByLabel(`How many of ${word} 1`).fill('8');
    expect(await narrow(page)).toBe(0);
    await fine(page, '.dk-main');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    // Ten is less than the twelve it cost. The desk asks first.
    await page.getByRole('button', { name: 'Yes, save it' }).click();
    await expect(page.getByText('2 changes are saved')).toBeVisible();
    expect(await now()).toEqual([[10, 5], [30, 8]]);

    await page.getByRole('link', { name: 'All products' }).click();
    await page.getByRole('link', { name: 'Count the shelf' }).click();
    for (const p of [a, b]) { await page.getByLabel('Look a product up').fill(p.name_en); await page.locator('.dk-search li button').first().click(); }
    await page.getByLabel(`Counted: ${word} 0`).fill('3');
    // A phone that locks in the middle loses nothing.
    await page.reload();
    await expect(page.getByLabel(`Counted: ${word} 0`)).toHaveValue('3');
    await expect(page.getByText('1 number to correct')).toBeVisible();
    expect(await narrow(page)).toBe(0);
    await fine(page, '.dk-main');
    await page.getByRole('button', { name: 'Make the shop right' }).click();
    await expect(page.getByText('1 number is right again')).toBeVisible();
    expect(await now()).toEqual([[10, 3], [30, 8]]);
    const lines = await (await request.get(`${rest}/stock_movements?product_id=eq.${a.id}&reason=eq.counted&select=change,note`, { headers })).json();
    expect(lines).toEqual([{ change: -2, note: 'Counted the shelf' }]);
  } finally { await gone(page, [a.id, b.id]); }
});
