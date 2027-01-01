import type { APIRequestContext, Page } from '@playwright/test';
import { expect, freshDesk, newProduct, phoneNumber, rest, restHeaders as headers, signIn, test } from './helpers';

// The small jobs of a day in the shop: every button here is one that no other test presses.

const pane = (page: Page) => page.locator('.dk-pane');
const answer = (page: Page, name: string) => page.getByRole('alertdialog').getByRole('button', { name }).click();
const desk = async (page: Page) => (await page.request.get('/api/staff/desk')).json();
const track = async (request: APIRequestContext, number: string, phone: string) => (await request.post('/api/track', { data: { number, phone } })).json();
/** Opens a part of the desk with what the database has now. */
const at = freshDesk;

test('a repair price shows on the site, and a slip of the finger never takes it away', async ({ page, request }) => {
  await signIn(page);
  await at(page, 'Prices');
  // Two workers can run this at the same time only once, so the model belongs to this test.
  const model = 'iPhone 16e';
  await page.getByLabel('Add a model').selectOption(model);
  const cell = page.getByLabel(`Battery, ${model}`);
  try {
    await cell.fill('73');
    await cell.blur();
    await expect(page.locator('td', { has: cell })).toContainText('Saved');
    const book = await page.context().browser()!.newPage({ baseURL: 'http://127.0.0.1:4400' });
    await book.goto('/repair?fix=battery');
    await book.getByLabel('Which phone is it?').selectOption(model);
    await expect(book.locator('.ticket-total strong')).toHaveText('$73');
    await book.close();
    // A sign that is no number leaves the price as it is, and says so.
    await cell.focus();
    await page.keyboard.press('End');
    await page.keyboard.type('-');
    await cell.blur();
    await expect(page.locator('td', { has: cell }).getByRole('alert')).toHaveText('Enter a number.');
    expect((await desk(page)).repairPrices.find((p: { model: string }) => p.model === model)).toMatchObject({ service: 'battery', price: 73 });
    // An empty box takes it away, as the page says.
    await cell.fill('');
    await cell.blur();
    await expect.poll(async () => (await desk(page)).repairPrices.some((p: { model: string }) => p.model === model)).toBe(false);
  } finally {
    await request.delete(`${rest}/repair_prices?model=eq.${encodeURIComponent(model)}`, { headers });
  }
});

test('a trade-in value is added with its number, or not at all', async ({ page, request }) => {
  await signIn(page);
  await at(page, 'Prices/trade-in');
  const model = `Phone ${crypto.randomUUID().slice(0, 6)}`;
  const form = page.locator('.dk-addline'), row = page.locator('tr', { hasText: model });
  try {
    await form.getByLabel('Model').fill(model);
    await form.getByLabel('Storage').fill('256GB');
    await form.getByLabel('Value in $').focus();
    await page.keyboard.type('$ -');
    await form.getByRole('button', { name: 'Add phone' }).click();
    await expect(form.getByRole('alert')).toBeVisible();
    await expect(page.locator('.dk-said')).not.toContainText('is added');
    await form.getByLabel('Value in $').fill('410');
    await form.getByRole('button', { name: 'Add phone' }).click();
    await expect(row).toBeVisible();
    const cell = page.getByLabel(`${model}, 256GB`);
    await expect(cell).toHaveValue('410');
    await cell.fill('395');
    await cell.blur();
    await expect.poll(async () => Number((await desk(page)).tradeInValues.find((t: { model: string }) => t.model === model)?.value)).toBe(395);
    await cell.fill('');
    await cell.blur();
    await expect(row).toHaveCount(0);
  } finally {
    await request.delete(`${rest}/trade_in_values?model=eq.${encodeURIComponent(model)}`, { headers });
  }
});

test('a delivery area can be free, changed, stopped and deleted', async ({ page, request }) => {
  await signIn(page);
  await at(page, 'Prices/delivery');
  const area = `Area ${crypto.randomUUID().slice(0, 6)}`;
  const form = page.locator('.dk-addline'), row = page.locator('tr', { hasText: area });
  const offered = async () => { const r = await request.get('/checkout'); return (await r.text()).includes(area); };
  try {
    await form.getByLabel('Area').fill(area);
    await form.getByLabel('Fee in $').fill('0');
    await form.getByLabel('Time').fill('Same day');
    await form.getByRole('button', { name: 'Add area' }).click();
    await expect(page.getByLabel(`Time, ${area}`)).toHaveValue('Same day');
    await expect.poll(offered).toBe(true);
    const cell = page.getByLabel(`Fee, ${area}`);
    await expect(cell).toHaveValue('0');
    await cell.fill('3');
    await cell.blur();
    const time = page.getByLabel(`Time, ${area}`);
    await time.fill('1 to 2 days');
    await time.blur();
    await expect.poll(async () => (await desk(page)).zones.find((z: { name_en: string }) => z.name_en === area)).toMatchObject({ fee: 3, eta_en: '1 to 2 days' });
    // On a phone every part of the row can be reached without moving it sideways.
    await page.setViewportSize({ width: 360, height: 800 });
    await expect(page.getByLabel(`Offer ${area}`)).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', { name: `Delete ${area}` })).toBeInViewport({ ratio: 1 });
    await page.getByLabel(`Offer ${area}`).uncheck();
    await expect(page.locator('.dk-said')).toContainText('is not offered any more');
    await expect.poll(offered).toBe(false);
    await page.getByRole('button', { name: `Delete ${area}` }).click();
    await answer(page, 'Delete it');
    await expect(row).toHaveCount(0);
  } finally {
    await request.delete(`${rest}/delivery_zones?name_en=eq.${encodeURIComponent(area)}`, { headers });
  }
});

test('an offer for a phone always has an amount, and the customer sees that one', async ({ page, request }) => {
  const phone = phoneNumber();
  const sent = await request.post('/api/trade-ins', { data: { key: crypto.randomUUID(), name: 'Trades One', phone, model: 'iPhone 15', storage: '256GB', condition: 'worn', battery: '', wanted: '' } });
  const { number } = await sent.json();
  await signIn(page);
  await at(page, `Trade-ins//${number}`);
  await pane(page).getByRole('button', { name: 'We made an offer' }).click();
  await expect(pane(page).getByRole('alert')).toHaveText('Enter your offer first.');
  expect((await track(request, number, phone)).status).toBe('requested');
  // Not through another door either.
  expect((await page.request.post('/api/staff/desk', { data: { type: 'trade_in', number, status: 'offered', amount: null } })).status()).toBe(422);
  await pane(page).getByLabel('Your offer, in $').fill('320');
  await pane(page).getByRole('button', { name: 'We made an offer' }).click();
  await expect(pane(page).locator('header .dk-status')).toHaveText('Offer sent');
  expect(await track(request, number, phone)).toMatchObject({ status: 'offered', offer: 320 });
});

test('a repair asks for its price before the customer has to say yes, and a free one is a choice', async ({ page, request }) => {
  const phone = phoneNumber();
  const { number } = await (await request.post('/api/repairs', { data: { key: crypto.randomUUID(), name: 'Repairs One', phone, model: 'iPhone 13', services: ['water'], details: '', date: '', time: '' } })).json();
  await signIn(page);
  expect((await page.request.post('/api/staff/desk', { data: { type: 'repair', number, status: 'diagnosing', amount: null, date: null, time: '' } })).ok()).toBe(true);
  await at(page, `Repairs//${number}`);
  await pane(page).getByRole('button', { name: 'Wait for their approval' }).click();
  await expect(pane(page).getByRole('alert')).toHaveText('Enter the price first.');
  expect((await page.request.post('/api/staff/desk', { data: { type: 'repair', number, status: 'ready', amount: null, date: null, time: '' } })).ok()).toBe(true);
  await page.reload();
  await pane(page).getByRole('button', { name: 'They collected it' }).click();
  await expect(page.getByRole('alertdialog')).toContainText('No price');
  await answer(page, 'Go back');
  expect((await track(request, number, phone)).status).toBe('ready');
  await pane(page).getByRole('button', { name: 'They collected it' }).click();
  await answer(page, 'Yes, it is');
  await expect(pane(page).locator('header .dk-status')).toHaveText('Collected');
});

test('a note stays with the order, and a cancelled one can be deleted for good', async ({ page, request }) => {
  await signIn(page);
  const p = await newProduct(page.request), phone = phoneNumber();
  const { number } = await (await request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Changes Mind', phone, email: '', city: '', address: '', notes: '', payment_method: 'pickup', zone_id: null, promo_code: '', items: [{ slug: p.slug, qty: 1, storage: null, color: null }], expected_total: 20 } })).json();
  await at(page, `Orders//${number}`);
  await pane(page).getByLabel('Note for the team').fill('Call after 5');
  await pane(page).getByRole('button', { name: 'Save note' }).click();
  await expect(page.locator('.dk-said')).toContainText('The note is saved');
  await page.reload();
  await expect(pane(page).getByLabel('Note for the team')).toHaveValue('Call after 5');
  expect(JSON.stringify(await track(request, number, phone))).not.toContain('Call after 5');
  await expect(pane(page).getByRole('button', { name: /^Delete/ })).toHaveCount(0);
  expect((await page.request.post('/api/staff/desk', { data: { type: 'order', number, status: 'cancelled' } })).ok()).toBe(true);
  await page.reload();
  await pane(page).getByRole('button', { name: /^Delete/ }).click();
  await answer(page, 'Delete it');
  await expect(pane(page)).toHaveCount(0);
  // The order leaves the screen first, and the database a moment later.
  await expect.poll(async () => (await request.post('/api/track', { data: { number, phone } })).status()).toBe(404);
});

test('a question that is answered can be deleted, and whoever waited is told once', async ({ page, request }) => {
  const word = crypto.randomUUID().slice(0, 8), phone = phoneNumber();
  expect((await request.post('/api/messages', { data: { name: `Asks ${word}`, phone, body: `Do you have ${word}?` } })).ok()).toBe(true);
  await signIn(page);
  await at(page, 'Messages');
  const line = page.locator('.dk-msgs > li', { hasText: word });
  await expect(line.getByRole('link', { name: 'Reply on WhatsApp' })).toHaveAttribute('href', new RegExp(`^https://wa\\.me/961${phone}`));
  await line.getByRole('button', { name: 'Mark as answered' }).click();
  await expect(line).toHaveCount(0);
  await page.locator('.dk-tabs').getByRole('link', { name: 'Answered' }).click();
  await line.getByRole('button', { name: 'Delete' }).click();
  await answer(page, 'Delete it');
  await expect(line).toHaveCount(0);

  const p = await newProduct(page.request, { pieces: [{ quantity: 0 }] });
  expect((await request.post('/api/stock-alerts', { data: { slug: p.slug, phone, model: '', storage: '', color: '' } })).ok()).toBe(true);
  await at(page, 'Stock/waiting');
  const waits = page.locator('.dk-waiting > li', { hasText: p.name_en });
  await expect(waits).toContainText('Not back yet');
  await waits.getByRole('button').click();
  await expect(waits).toHaveCount(0);
});

test('a category gets another name and hides, and a code stops for a while', async ({ page, request }) => {
  await signIn(page);
  const name = `Kind ${crypto.randomUUID().slice(0, 6)}`, code = `D${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  await at(page, 'Products/categories');
  await page.getByLabel('New category').fill(name);
  await page.getByRole('button', { name: 'Add category' }).click();
  // The tick right after the name: neither change takes the other one back.
  const first = page.locator('.dk-cats > li', { has: page.getByLabel(`Name of ${name}`) });
  await first.getByLabel(`Name of ${name}`).fill(`${name} two`);
  await first.getByLabel('Show').click();
  const row = page.locator('.dk-cats > li', { has: page.getByLabel(`Name of ${name} two`) });
  await expect.poll(async () => (await desk(page)).categories.find((c: { name_en: string }) => c.name_en === `${name} two`)?.active).toBe(false);
  await row.getByRole('button', { name: /^Delete/ }).click();
  await answer(page, 'Delete it');
  await expect(row).toHaveCount(0);

  expect((await page.request.post('/api/staff/desk', { data: { type: 'promo', id: null, code, kind: 'fixed', value: 2, min_subtotal: 0, max_uses: null, until: null, active: true } })).ok()).toBe(true);
  await at(page, 'Prices/codes');
  const quote = async () => (await request.post('/api/quote', { data: { payment_method: 'pickup', items: [{ slug: 'magsafe-charger', qty: 1, storage: null, color: null }], promo_code: code } })).status();
  expect(await quote()).toBe(200);
  await page.getByLabel(`${code} works`).uncheck();
  await expect(page.locator('.dk-said')).toContainText(`${code} is off`);
  expect(await quote()).not.toBe(200);
  await page.getByRole('button', { name: `Delete ${code}` }).click();
  await answer(page, 'Delete it');
  await expect(page.locator('tr', { hasText: code })).toHaveCount(0);
});

test('a supplier leaves the list with the only purchase from them', async ({ page }) => {
  await signIn(page);
  const name = `Supplier ${crypto.randomUUID().slice(0, 6)}`, p = await newProduct(page.request);
  const bought = await page.request.post('/api/staff/buying', { data: { type: 'purchase', key: crypto.randomUUID(), supplier: name, phone: '', day: new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Beirut' }), note: '', paid: 0, pay_by: null, ledger: false, lines: [{ product_id: p.id, quantity: 1, unit_cost: 3 }] } });
  const { number } = await bought.json();
  await at(page, 'Buying/suppliers');
  const row = page.locator('.dk-ledger > li', { hasText: name });
  await expect(row).toContainText('1 purchase for $3');
  expect((await page.request.post('/api/staff/buying', { data: { type: 'undo', number } })).ok()).toBe(true);
  await page.reload();
  await expect(page.locator('.dk-tabs [aria-current]')).toContainText('Suppliers');
  await expect(row).toHaveCount(0);
});

test('a price typed the moment the page is there stays, and a colleague never types over it', async ({ page, request }) => {
  await signIn(page);
  const model = 'iPhone 14 Plus', box = page.getByLabel(`Battery, ${model}`);
  try {
    await request.post(`${rest}/repair_prices`, { headers, data: { model, service: 'battery', price: 60 } });
    await at(page, 'Prices');
    await expect(box).toHaveValue('60');
    // Typed in the very moment the row is drawn, before anything else of the page ran.
    const other = 'iPhone 14 Pro Max';
    await page.evaluate((m) => {
      const pick = [...document.querySelectorAll('select')].find((s) => s.closest('label')?.textContent?.startsWith('Add a model'))!;
      new MutationObserver((_, seen) => {
        const cell = document.querySelector<HTMLInputElement>(`[aria-label="Battery, ${m}"]`);
        if (!cell) return;
        seen.disconnect();
        cell.value = '88';
        cell.dispatchEvent(new Event('input', { bubbles: true }));
      }).observe(document.body, { childList: true, subtree: true });
      pick.value = m;
      pick.dispatchEvent(new Event('change', { bubbles: true }));
    }, other);
    await page.waitForTimeout(300);
    await expect(page.getByLabel(`Battery, ${other}`)).toHaveValue('88');
    // Somebody types while a colleague saves another price.
    await box.fill('75');
    await request.patch(`${rest}/repair_prices?model=eq.${encodeURIComponent(model)}`, { headers, data: { price: 65 } });
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await page.waitForTimeout(800);
    await expect(box).toHaveValue('75');
  } finally { await request.delete(`${rest}/repair_prices?model=eq.${encodeURIComponent(model)}`, { headers }); }
});

test('the state of a phone stands on its paper, and customers are found by what they bought and by what they agreed to', async ({ page, request }) => {
  await signIn(page);
  const mark = crypto.randomUUID().slice(0, 6), [keen, quiet] = [phoneNumber(), phoneNumber()], p = await newProduct(page.request, { name_en: `Sleeve ${mark}` });
  for (const [phone, offers] of [[keen, true], [quiet, false]] as const) {
    const made = await request.post('/api/orders', { data: { key: crypto.randomUUID(), name: offers ? `Keen ${mark}` : `Quiet ${mark}`, phone, payment_method: 'pickup', items: [{ slug: p.slug, qty: 1 }], expected_total: 20, offers } });
    expect(made.ok(), await made.text()).toBe(true);
  }
  await at(page, 'Customers');
  await page.getByLabel('Find a customer').fill(`sleeve ${mark}`);
  const people = page.locator('.dk-people > li');
  await expect(people).toHaveCount(2);
  await page.getByRole('checkbox', { name: 'Only people who want offers (1)' }).check();
  await expect(people).toHaveCount(1);
  await expect(people).toContainText(`Keen ${mark}`);

  const { number } = await (await request.post('/api/repairs', { data: { key: crypto.randomUUID(), name: 'Cracked One', phone: phoneNumber(), model: 'iPhone 14', services: ['battery'], details: '', date: '', time: '' } })).json();
  await at(page, `Repairs//${number}`);
  await pane(page).getByRole('button', { name: 'State of the phone, payment and reminder' }).click();
  await pane(page).getByLabel('The phone when it came in').fill('Crack at the corner');
  await pane(page).getByRole('button', { name: 'Save', exact: true }).click();
  await expect(pane(page)).toContainText('When it came in: Crack at the corner');
  await page.emulateMedia({ media: 'print' });
  await expect(pane(page).getByText('Crack at the corner')).toBeVisible();
  // The customer reads it on paper. The page of their repair does not show it.
  const track = await (await request.get(`${rest}/repair_bookings?number=eq.${number}&select=link_key,came_in`, { headers })).json();
  expect(track[0].came_in).toBe('Crack at the corner');
  expect(JSON.stringify(await (await request.post('/api/track', { data: { number, key: track[0].link_key } })).json())).not.toContain('Crack');
});
