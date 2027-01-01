import { addToBag, asOwner, expect, newProduct, phoneNumber, rest, restHeaders as headers, signIn, test } from './helpers';

// What changed after the large check of 31 December 2026: search that understands people, forms that say everything at once, and the small jobs of the desk.

test.describe('finding something', () => {
  test('the search box forgives a mistake and understands a price', async ({ page }) => {
    await page.goto('/');
    const box = page.locator('.look').getByRole('combobox'), answers = page.locator('.look .finder-box');
    await box.fill('chrger');
    await expect(answers).toContainText('MagSafe charger');
    await expect(answers).toContainText('Showing charger');
    await box.fill('iphone under 400');
    await expect(answers).toContainText('iPhone 12');
    await expect(answers).not.toContainText('iPhone 16 Pro');
    await box.fill('washing machine');
    await expect(page.locator('.look .finder-none')).toContainText('We have nothing called “washing machine” today.');
  });

  test('what is chosen stands above the list, and one tap takes it away', async ({ page }) => {
    await page.goto('/shop?is=owned');
    const picks = page.locator('[data-picks]');
    await expect(picks.getByRole('button')).toHaveCount(2);
    await picks.getByRole('button', { name: 'Clear filters' }).click();
    await expect(picks).toBeHidden();
  });

  test('a phone shows that the same one is there new or pre-owned, and one page holds every link', async ({ page }) => {
    await page.goto('/shop/iphone-15-pro');
    await page.getByRole('link', { name: 'The same iPhone from $589' }).click();
    await expect(page).toHaveURL(/iphone-15-pro-pre-owned$/);
    await expect(page.getByRole('link', { name: /The same iPhone from/ })).toHaveAttribute('href', '/shop/iphone-15-pro');
    await page.goto('/links');
    await page.getByRole('link', { name: 'Get a price for a repair' }).click();
    await expect(page).toHaveURL(/\/repair$/);
  });
  test('an address somebody typed leads somewhere, and a wrong one searches for them', async ({ request, page }) => {
    for (const [from, to] of [['/bag', '/checkout'], ['/warranty', '/help#warranty'], ['/SHOP', '/shop']]) {
      const answer = await request.get(from, { maxRedirects: 0 });
      expect(answer.status(), from).toBe(308);
      expect(answer.headers().location, from).toBe(to);
    }
    await page.goto('/iphone-15-case');
    await expect(page.getByRole('main').getByRole('searchbox')).toHaveValue('iphone 15 case');
  });
});

test.describe('what other machines read', () => {
  test('the list for Google and Meta has prices of the database and nothing private', async ({ request }) => {
    const feed = await (await request.get('/feed.xml')).text();
    expect(feed).toContain('<g:price>39.00 USD</g:price>');
    expect(feed).not.toMatch(/cost|imei|gtin|barcode/i);
    const page = await (await request.get('/shop/magsafe-charger')).text();
    const data = [...page.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
    const product = data.flatMap((d) => d['@graph'] ?? d).find((d) => d['@type'] === 'Product');
    expect(product.offers).toMatchObject({ price: 39, priceCurrency: 'USD', availability: 'https://schema.org/InStock' });
    expect(JSON.stringify(data)).not.toMatch(/aggregateRating|gtin/);
  });

  test('every page has a title and a description of its own', async ({ request }) => {
    const seen = new Map<string, string>();
    for (const path of ['/', '/shop', '/repair', '/trade-in', '/guide', '/help', '/contact', '/track', '/privacy', '/shop/magsafe-charger', '/shop/iphone-15-pro']) {
      const html = await (await request.get(path)).text(), title = html.match(/<title>(.*?)<\/title>/)![1], about = html.match(/name="description" content="(.*?)"/)![1];
      for (const text of [title, about]) { expect(seen.get(text), `${path} and ${seen.get(text)}: ${text}`).toBeUndefined(); seen.set(text, path); }
    }
  });
});

test.describe('forms', () => {
  test('the bag says everything that is missing at once, keeps what was typed, and puts back what was taken out', async ({ page }) => {
    await page.goto('/shop/magsafe-charger');
    await addToBag(page);
    await page.goto('/checkout');
    await page.getByRole('button', { name: /Remove/ }).first().click();
    await page.getByRole('button', { name: /Put it back/ }).click();
    await page.getByRole('button', { name: /Place order/ }).click();
    expect(await page.locator('.error').count()).toBeGreaterThanOrEqual(3);
    await page.getByLabel('Full name').fill('Nour');
    await page.getByLabel(/phone number/i).first().fill('71/12');
    await page.getByLabel('Full name').focus();
    await expect(page.locator('.error', { hasText: /number/ })).toBeVisible();
    await page.reload();
    await expect(page.getByLabel('Full name')).toHaveValue('Nour');
  });

  test('a box can be ticked right after the form said it is missing', async ({ page, request }) => {
    await signIn(page);
    await page.goto('/admin#Repairs');
    await page.getByRole('button', { name: 'New repair' }).first().click();
    const form = page.getByRole('dialog');
    await form.getByRole('button', { name: 'Save the repair' }).click();
    await expect(form.locator('.error')).toHaveCount(4);
    await form.locator('.choice', { hasText: 'Battery' }).click();
    await expect(form.locator('.choice', { hasText: 'Battery' }).locator('input')).toBeChecked();
    const phone = phoneNumber();
    await form.getByLabel('Which phone?').fill('iPhone 13');
    await form.getByLabel('Their name').fill('Hadi');
    await form.getByLabel('Their phone number').fill(phone);
    await form.getByLabel('Price in $').fill('55');
    await form.getByRole('button', { name: 'Save the repair' }).click();
    const number = await page.locator('#dk-pane-title').textContent();
    expect(number).toMatch(/^RP-/);
    await expect(page.locator('.dk-pane .dk-status').first()).toHaveText('Phone received');
    // The customer can follow it, and nobody is told about something staff wrote down themselves.
    expect(await (await request.post('/api/track', { data: { number, phone } })).json()).toMatchObject({ kind: 'repair', status: 'received', quote: 55 });
    const [note] = await (await request.get(`${rest}/notifications?ref=eq.${number}`, { headers })).json();
    expect(note.sent_at).not.toBeNull();
  });
});

test.describe('the desk', () => {
  async function order(request: Parameters<typeof newProduct>[0], phone: string) {
    const items = [{ slug: 'magsafe-charger', qty: 1, storage: null, color: null }], quote = await (await request.post('/api/quote', { data: { items, payment_method: 'cod', zone_id: 1, promo_code: '' } })).json();
    const made = await request.post('/api/staff/orders', { data: { key: crypto.randomUUID(), name: 'Driver test', phone, city: 'Tripoli', address: 'Azmi 3', admin_note: '', payment_method: 'cod', zone_id: 1, items, expected_total: Number(quote.total) } });
    expect(made.ok()).toBe(true);
    return (await made.json()).number as string;
  }

  test('the driver gets a list, and a wrong address is put right before', async ({ page }) => {
    await signIn(page);
    const phone = phoneNumber(), number = await order(page.request, phone);
    await page.request.post('/api/staff/desk', { data: { type: 'order', number, status: 'confirmed' } });
    await page.goto(`/admin#Orders//${number}`);
    await page.reload();
    await page.locator(`#dk-${number}`).click();
    await page.getByRole('button', { name: /Correct the name/ }).click();
    await page.getByLabel('Town or city').fill('Mina');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.locator('.dk-person')).toContainText('Azmi 3, Mina');
    await page.goto('/admin#Orders');
    await page.getByRole('button', { name: /To deliver/ }).click();
    const list = page.getByRole('dialog');
    await expect(list.locator('li', { hasText: number }).or(list.locator('li', { hasText: 'Azmi 3, Mina' })).first()).toContainText('MagSafe charger');
    expect(decodeURIComponent((await list.getByRole('link', { name: 'Send to the driver' }).getAttribute('href'))!)).toContain(number);
    // What was delivered stays written down as it happened.
    await page.request.post('/api/staff/desk', { data: { type: 'order', number, status: 'delivered' } });
    expect((await page.request.post('/api/staff/desk', { data: { type: 'order_details', number, name: 'Other', phone, city: 'Beirut', address: '' } })).status()).toBe(409);
  });

  test('the orders come as a table, for the owner only', async ({ request, playwright }) => {
    await asOwner(request);
    await order(request, phoneNumber());
    const table = await request.get('/api/staff/orders-table');
    expect(table.headers()['content-type']).toContain('text/csv');
    expect(await table.text()).toContain('1 x MagSafe charger');
    const stranger = await playwright.request.newContext({ baseURL: 'http://127.0.0.1:4400' });
    expect((await stranger.get('/api/staff/orders-table')).status()).toBe(401);
    expect((await stranger.post('/api/staff/repairs', { data: {} })).status()).toBe(401);
    expect((await stranger.post('/api/staff/prices', { data: { changes: [] } })).status()).toBe(401);
    await stranger.dispose();
  });

  test('the owner sees what is left of a price while typing it', async ({ page, request }) => {
    await asOwner(request);
    const name = `Zr${crypto.randomUUID().slice(0, 5)}`;
    await newProduct(request, { name_en: name, price: 50 });
    await signIn(page);
    await page.goto('/admin#Products');
    await page.reload();
    await page.getByLabel('Find a product').fill(name);
    await page.getByRole('button', { name: new RegExp(name) }).first().click();
    const form = page.getByRole('dialog');
    await form.getByLabel('Your cost (private)').fill('30');
    await expect(form.getByText('You earn $20 on each, 40% of the price')).toBeVisible();
    await form.getByLabel('Your cost (private)').fill('60');
    await expect(form.getByText('You lose $10 on each')).toBeVisible();
  });
  test('many prices go up together and come back with one tap', async ({ page, request }) => {
    await asOwner(request);
    const word = `Zq${crypto.randomUUID().slice(0, 5)}`, made = await Promise.all([0, 20, 30].map((price, i) => newProduct(request, { name_en: `${word} ${i}`, price })));
    const prices = async () => (await (await request.get(`${rest}/products?name_en=like.${word}*&select=price&order=price`, { headers })).json()).map((p: { price: number }) => Number(p.price));
    try {
      await signIn(page);
      await page.goto('/admin#Products');
      await page.reload();
      await page.getByLabel('Find a product').fill(word);
      await page.getByRole('button', { name: 'Change many prices' }).click();
      const form = page.getByRole('dialog');
      await form.getByLabel('By how much').fill('10');
      // One that has no price yet stays as it is. It must never keep the others from getting their old price back.
      await expect(form).toContainText('1 is on sale or without a price');
      await form.getByRole('button', { name: 'Change 2 prices' }).click();
      await expect(form).toContainText('2 products have a new price');
      expect(await prices()).toEqual([0, 22, 33]);
      await form.getByRole('button', { name: 'Put the old prices back' }).click();
      await expect.poll(prices).toEqual([0, 20, 30]);
    } finally {
      await request.delete(`${rest}/products?name_en=like.${word}*`, { headers });
      expect(made).toHaveLength(3);
    }
  });
});
