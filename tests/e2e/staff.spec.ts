import { expect, phoneNumber, test } from './helpers';

test('staff move an order along, and the customer sees it without staff names', async ({ page, request }) => {
  const phone = phoneNumber();
  const order = await (await request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Desk Test', phone, payment_method: 'pickup', items: [{ slug: 'usb-c-power-adapter', qty: 1, storage: null, color: null }] } })).json();
  expect(order.number).toMatch(/^IW-/);

  await page.goto('/admin');
  await page.getByLabel('Email').fill('owner@example.test');
  await page.getByLabel('Password').fill('local-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  const row = page.locator('.dk-list > li', { hasText: order.number });
  await row.locator('summary').click();
  await row.getByRole('button', { name: 'Confirmed' }).click();
  await expect(row.locator('.dk-status')).toHaveText('Confirmed');
  const seen = await (await request.post('/api/track', { data: { number: order.number, phone } })).text();
  expect(seen).toContain('confirmed');
  expect(seen).not.toContain('Test owner');

  // A new product goes live, and its private cost stays private.
  const name = `Test stand ${Date.now()}`;
  await page.locator('.dk-tabs').getByRole('button', { name: 'Products' }).click();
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
