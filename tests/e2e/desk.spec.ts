import AxeBuilder from '@axe-core/playwright';
import type { APIRequestContext, Page } from '@playwright/test';
import { addToBag, choose, expect, newProduct, open, phoneNumber, room, rest, restHeaders, signIn, test } from './helpers';

/** The order, repair or trade-in that is open next to the list. */
const pane = (page: Page) => page.locator('.dk-pane');
const track = async (request: APIRequestContext, number: string, phone: string) => (await request.post('/api/track', { data: { number, phone } })).json();
const stockOf = async (request: APIRequestContext, id: number) => (await (await request.get('/api/staff/desk')).json()).products.find((p: { id: number }) => p.id === id).stock as number;
const inThreeDays = () => new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10);

test('a price is agreed on in the desk, and until then nothing says what the whole order costs', async ({ page, browser, baseURL, request }) => {
  await signIn(page);
  const p = await newProduct(page.request, { price: 0, price_on_request: true });
  const visitor = await browser.newPage({ baseURL });
  await visitor.goto(`/shop/${p.slug}`);
  await addToBag(visitor);
  await visitor.goto('/shop/usb-c-cable');
  await addToBag(visitor);
  await visitor.goto('/checkout');
  await choose(visitor, 'I will pick it up');
  await expect(visitor.locator('.sum')).toHaveText('So far$15');
  const phone = phoneNumber();
  await visitor.getByLabel('Full name').fill('Asks First');
  await visitor.getByLabel('Phone number').fill(phone);
  await visitor.locator('.cargo').click();
  await expect(visitor.getByRole('heading', { name: 'We have your order' })).toBeVisible();
  const number = (await visitor.locator('.slip-no').innerText()).trim();
  await visitor.close();
  expect(await track(request, number, phone)).toMatchObject({ total: 15, has_price_on_request: true });

  await page.reload();
  await open(page, 'Orders');
  const row = page.locator('.dk-list > li', { hasText: number });
  await expect(row.locator('strong')).toHaveText('Price to agree');
  await row.getByRole('link').click();
  await pane(page).getByLabel(`Price for ${p.name_en}, in $`).fill('45');
  await pane(page).getByRole('button', { name: 'Agreed' }).click();
  await expect(row.locator('strong')).toHaveText('$60');
  expect(await track(request, number, phone)).toMatchObject({ total: 60, has_price_on_request: false });
});

test('asking for a visit is not a visit yet: staff confirm the day and the time', async ({ page, request }) => {
  const day = inThreeDays();
  const ask = async (name: string) => {
    const phone = phoneNumber();
    const { number } = await (await request.post('/api/repairs', { data: { key: crypto.randomUUID(), name, phone, model: 'iPhone 13', services: ['screen'], date: day, time: 'Morning' } })).json();
    return { number: number as string, phone };
  };
  const [one, two] = [await ask('First Visitor'), await ask('Second Visitor')];
  expect(await track(request, one.number, one.phone)).toMatchObject({ status: 'booked' });
  expect(await track(request, two.number, two.phone)).toMatchObject({ status: 'booked' });

  await signIn(page);
  await open(page, 'Repairs');
  const row = (number: string) => page.locator('.dk-list > li', { hasText: number });
  await expect(row(one.number).locator('.dk-status')).toHaveText('Visit requested');
  await row(one.number).getByRole('link').click();
  await pane(page).getByLabel('Time').fill('10:30');
  await pane(page).getByRole('button', { name: 'Confirm the visit' }).click();
  await expect(row(one.number).locator('.dk-status')).toHaveText('Visit confirmed');
  // Whoever confirms the next one sees that somebody already comes at half past ten.
  await row(two.number).getByRole('link').click();
  await expect(pane(page).getByRole('heading', { level: 2 })).toHaveText(two.number);
  await expect(pane(page).locator('.dk-act')).toContainText('10:30');
  expect(await track(request, two.number, two.phone)).toMatchObject({ status: 'booked' });

  await page.goto('/track');
  await page.getByLabel(/^Reference/).fill(one.number);
  await page.getByLabel('Phone number you gave us').fill(one.phone);
  await page.getByRole('button', { name: 'Find it' }).click();
  await expect(page.locator('.journey h2')).toHaveText('Visit confirmed');
  await expect(page.locator('.journey dl')).toContainText('10:30');
});

test('an order from a chat is written down once, takes its pieces once, and gives them back when it is cancelled', async ({ page }) => {
  await signIn(page);
  const p = await newProduct(page.request);
  await page.reload();
  await open(page, 'Orders');
  await page.getByRole('button', { name: 'New order' }).click();
  const box = page.locator('.dk-move');
  await box.getByRole('button', { name: 'Save the order' }).click();
  await expect(box.locator('.error').first()).toHaveText('Add what they want first.');
  await box.getByLabel('What do they want?').fill(p.name_en);
  await box.locator('.dk-search li button').first().click();
  await box.locator('.choice', { hasText: /pick/i }).locator('input').check();
  await box.getByLabel('Their name').fill('Chat Customer');
  await box.getByLabel('Their phone number').fill(phoneNumber());
  await box.getByLabel('Note for the team (optional)').fill('Ordered on WhatsApp');
  await expect(box.locator('.dk-after')).toContainText('$20');
  expect((await new AxeBuilder({ page }).include('.dk-move').analyze()).violations).toEqual([]);
  // Nothing is kept aside while they are still talking.
  expect(await stockOf(page.request, p.id)).toBe(5);
  await box.getByRole('button', { name: 'Save the order' }).dblclick();
  await expect(box).toHaveCount(0);
  expect(await stockOf(page.request, p.id)).toBe(4);

  await page.goto('/admin#Orders');
  await page.reload();
  const row = page.locator('.dk-list > li', { hasText: p.name_en });
  await expect(row).toHaveCount(1);
  await expect(row.locator('.dk-status')).toHaveText('Confirmed');
  await expect(row).toContainText(/IW-[A-Z0-9]{6}/);
  await row.getByRole('link').click();
  await expect(pane(page)).toContainText('Written down by staff');
  await pane(page).getByText('Change the status by hand').click();
  await pane(page).getByLabel('Status').selectOption('cancelled');
  await pane(page).getByRole('button', { name: 'Save changes' }).click();
  // Going back is the safe answer, and changes nothing.
  const sure = page.getByRole('alertdialog');
  await expect(sure).toContainText('Chat Customer');
  await sure.getByRole('button', { name: 'Go back' }).click();
  expect(await stockOf(page.request, p.id)).toBe(4);
  await pane(page).getByRole('button', { name: 'Save changes' }).click();
  await sure.getByRole('button', { name: 'Cancel it' }).click();
  await expect(pane(page).locator('header .dk-status')).toHaveText('Cancelled');
  expect(await stockOf(page.request, p.id)).toBe(5);
});

test('an alert that did not arrive stays in the desk until somebody has seen it', async ({ page, request }) => {
  const { number } = await (await request.post('/api/repairs', { data: { key: crypto.randomUUID(), name: 'Lost Alert', phone: phoneNumber(), model: 'iPhone 12', services: ['battery'], date: inThreeDays(), time: '' } })).json();
  // Nobody listens in this shop, so the alert was put aside at once. Here it was tried three times instead: alerts.spec.ts has the whole way.
  const failed = await request.patch(`${rest}/notifications?ref=eq.${number}`, { headers: restHeaders, data: { sent_at: null, last_error: 'HTTP 401', attempts: 3 } });
  expect(await failed.json()).toHaveLength(1);
  await signIn(page);
  const line = page.locator('.dk-failed li', { hasText: number });
  await expect(line).toContainText('HTTP 401');
  await expect(line.getByRole('link', { name: 'Open it' })).toHaveAttribute('href', `#Repairs/${number}`);
  await page.reload();
  await expect(line).toBeVisible();
  await line.getByRole('button', { name: 'I have seen it' }).click();
  await expect(line).toHaveCount(0);
  await open(page, 'Repairs');
  await expect(page.locator('.dk-list > li', { hasText: number })).toBeVisible();
});

test('work that nobody touched for days asks for attention', async ({ page, request }) => {
  const { number } = await (await request.post('/api/trade-ins', { data: { key: crypto.randomUUID(), name: 'Still Waiting', phone: phoneNumber(), model: 'iPhone 13', storage: '128GB', condition: 'good', battery: 'Not sure' } })).json();
  expect((await request.patch(`${rest}/trade_in_requests?number=eq.${number}`, { headers: restHeaders, data: { updated_at: new Date(Date.now() - 4 * 86_400_000).toISOString() } })).ok()).toBe(true);
  await signIn(page);
  await page.evaluate(() => { location.hash = 'Trade-ins/late'; });
  await expect(page.locator('.dk-list > li', { hasText: number })).toContainText('No news for 4 days');
});

test('staff never receive what goods cost or what the shop earns, and cannot wipe it by saving', async ({ page, browser, baseURL }) => {
  await signIn(page);
  const p = await newProduct(page.request, { cost_price: 12.34 });
  const who = { email: `helper-${crypto.randomUUID().slice(0, 8)}@example.test`, password: 'first-password' };
  expect((await page.request.post('/api/staff/desk', { data: { type: 'account', id: null, name: 'Helper', email: who.email, role: 'staff', active: true, password: who.password } })).ok()).toBe(true);

  const helper = await browser.newContext({ baseURL, extraHTTPHeaders: { 'CF-Connecting-IP': `2001:db8::${crypto.randomUUID().slice(0, 4)}` } });
  const there = await helper.newPage();
  await signIn(there, who);
  await expect(there.locator('.dk-cash')).toContainText('Collected');
  await expect(there.locator('.dk-figures')).toContainText('Still to collect');
  await expect(there.locator('.dk-figures')).not.toContainText('Profit');
  const seen = await (await helper.request.get('/api/staff/desk')).text();
  expect(seen).toContain(p.name_en);
  expect(seen).not.toContain('cost_price');
  expect(seen).not.toContain('12.34');
  expect(await (await helper.request.get('/api/staff/sales?days=7')).text()).not.toMatch(/profit|uncosted/);
  expect((await helper.request.post('/api/staff/desk', { data: { type: 'product', id: p.id, product: { ...p.product, price: 21, cost_price: 1 } } })).ok()).toBe(true);
  await there.reload();
  await open(there, 'Products');
  await there.locator('.dk-good', { hasText: p.name_en }).click();
  await expect(there.locator('.dk-edit').getByLabel('Price in $')).toHaveValue('21');
  await expect(there.locator('.dk-edit').getByLabel(/cost/i)).toHaveCount(0);
  await helper.close();

  const { products } = await (await page.request.get('/api/staff/desk')).json();
  expect(products.find((x: { id: number }) => x.id === p.id)).toMatchObject({ price: 21, cost_price: 12.34 });
});

test('the desk says what a product still misses, and the page of a pre-owned phone follows', async ({ page }) => {
  await signIn(page);
  const p = await newProduct(page.request, { name_en: `iPhone 12 mini ${crypto.randomUUID().slice(0, 6)}`, condition: 'used', price: 150, pieces: [{ quantity: 1 }] });
  await page.evaluate(() => { location.hash = 'Products/finish'; });
  await page.reload();
  const row = page.locator('.dk-good', { hasText: p.name_en });
  await expect(row).toContainText('battery health');
  await row.click();
  const edit = page.locator('.dk-edit');
  await edit.getByLabel('Battery health').fill('88%');
  await edit.getByLabel(/^Marks/).fill('Two small scratches');
  await edit.getByRole('button', { name: 'Checked today' }).click();
  await edit.getByRole('button', { name: 'Save product' }).click();
  await expect(edit).toHaveCount(0);
  await expect(row).not.toContainText('battery health');
  await page.goto(`/shop/${p.slug}`);
  await expect(page.locator('.proof')).toContainText('Battery health88%');
  await expect(page.locator('.proof')).toContainText('Checked on');
});

test('one box finds an order, a customer and a product, with the keyboard alone', async ({ page, request }) => {
  const phone = phoneNumber();
  const name = `Search Me ${crypto.randomUUID().slice(0, 6)}`;
  const { number } = await (await request.post('/api/orders', { data: { key: crypto.randomUUID(), name, phone, payment_method: 'pickup', expected_total: 15, items: [{ slug: 'usb-c-cable', qty: 1, storage: null, color: null }] } })).json();
  await signIn(page);
  const box = page.getByRole('combobox', { name: 'Search the desk' });
  const chosen = page.locator('.dk-hit[aria-selected="true"]');

  await page.keyboard.press('Control+k');
  await box.fill(number.toLowerCase());
  await expect(chosen).toContainText(name);
  expect((await new AxeBuilder({ page }).include('.dk-search-box').analyze()).violations).toEqual([]);
  await box.press('Enter');
  await expect(page).toHaveURL(new RegExp(`#Orders/${number}$`));
  await expect(pane(page).getByRole('heading', { level: 2 })).toHaveText(number);

  // The number as it is written on a business card.
  await page.keyboard.press('/');
  await box.fill(`+961 ${phone}`);
  await expect(page.locator('.dk-hit', { hasText: name })).toHaveCount(2);
  await box.fill('iphone 15 pro');
  await expect(page.getByRole('group', { name: 'Products' })).toContainText('iPhone 15 Pro');
  await box.fill('warranty');
  await box.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
});

test('an open order has an address, shows what happened and who did it, and closes with the back button', async ({ page, request }) => {
  const make = async () => (await (await request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Follow Me', phone: phoneNumber(), payment_method: 'pickup', expected_total: 15, items: [{ slug: 'usb-c-cable', qty: 1, storage: null, color: null }] } })).json()).number as string;
  const number = await make();
  await signIn(page);
  await open(page, 'Orders');
  await page.locator('.dk-list > li', { hasText: number }).getByRole('link').click();
  await expect(pane(page).locator('.dk-history li')).toHaveText([/^New order/]);
  await pane(page).getByRole('button', { name: 'Confirm the order' }).click();
  await expect(pane(page).locator('.dk-history li')).toHaveText([/^Confirmed.*by Test owner$/, /^New order/]);
  await expect(page.locator('.dk-said')).toHaveText(`${number}: Confirmed`);
  await expect(pane(page).locator('.dk-steps [aria-current="step"]')).toHaveText('Confirmed');

  await page.reload();
  await expect(pane(page).getByRole('heading', { level: 2 })).toHaveText(number);
  // Finished work leaves the list, but the link to it keeps working.
  await pane(page).getByRole('button', { name: 'They picked it up' }).click();
  await expect(pane(page).locator('header .dk-status')).toHaveText('Delivered');
  await expect(page.locator('.dk-list > li', { hasText: number })).toHaveCount(0);

  // Words in the box look everywhere. Choosing a tab goes back to that stage.
  await page.getByLabel('Find by name, phone or reference').fill('nobody has this name');
  await expect(page.locator('.dk-none')).toHaveText('Nothing matches that.');
  await page.locator('.dk-tabs').getByRole('link', { name: 'Finished' }).click();
  await expect(page.locator('.dk-list > li', { hasText: number })).toBeVisible();
  await page.locator('.dk-list > li', { hasText: number }).getByRole('link').click();

  // On a phone the open one takes the place of the list.
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.dk-left')).toBeHidden();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
  await page.goBack();
  await expect(pane(page)).toHaveCount(0);
  await expect(page.locator('.dk-left')).toBeVisible();
});

test('what somebody typed in a product is never lost without asking', async ({ page }) => {
  await signIn(page);
  await page.getByRole('button', { name: 'New', exact: true }).click();
  await page.locator('.dk-pop').getByRole('button', { name: /^Product/ }).click();
  const edit = page.locator('.dk-edit');
  // The cursor starts in the first field, and the next one is the name.
  await expect(edit.getByLabel('Which iPhone is it?')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(edit.getByLabel('Name', { exact: true })).toBeFocused();
  await edit.getByLabel('Name', { exact: true }).fill('Half a product');
  await page.keyboard.press('Escape');
  const sure = page.getByRole('alertdialog');
  await expect(sure).toContainText('Close without saving?');
  expect((await new AxeBuilder({ page }).include('.dk-ask').analyze()).violations).toEqual([]);
  await sure.getByRole('button', { name: 'Keep writing' }).click();
  await expect(edit.getByLabel('Name', { exact: true })).toHaveValue('Half a product');
  // Somebody who is quick closes the form again before the browser has told that the first question is gone. That late word may not answer the second one.
  await page.keyboard.press('Escape');
  await expect(sure).toBeVisible();
  await page.evaluate(async () => {
    const press = (where: string, words: string) => [...document.querySelectorAll<HTMLButtonElement>(`${where} button`)].find((x) => (x.getAttribute('aria-label') ?? x.textContent) === words)!.click();
    press('.dk-ask', 'Keep writing');
    press('.dk-edit', 'Close');
    for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
  });
  await sure.getByRole('button', { name: 'Close without saving' }).click();
  await expect(edit).toHaveCount(0);
  await expect(page).toHaveURL(/#Products$/);

  // The same for shop details, whichever way somebody leaves them.
  await open(page, 'Settings');
  await page.getByLabel('Address').fill('Half an address');
  await page.locator('.dk-side nav').getByRole('link', { name: 'Products' }).click();
  await sure.getByRole('button', { name: 'Keep writing' }).click();
  await expect(page).toHaveURL(/#Settings$/);
  await expect(page.getByLabel('Address')).toHaveValue('Half an address');
  // Another part of the settings leaves this one too.
  await room(page, 'Delivery');
  await sure.getByRole('button', { name: 'Keep writing' }).click();
  await expect(page.getByLabel('Address')).toHaveValue('Half an address');
  await page.goBack();
  await sure.getByRole('button', { name: 'Close without saving' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toHaveCount(0);
  await open(page, 'Settings');
  await expect(page.getByLabel('Address')).not.toHaveValue('Half an address');
});

test('a new shop hears what to do first, and every step leads there', async ({ page }) => {
  let ledger = true;
  await page.route('**/api/staff/desk', async (route) => {
    const response = await route.fetch();
    if (!response.ok()) return route.fulfill({ response });
    const desk = await response.json();
    for (const list of ['orders', 'repairs', 'tradeIns', 'messages', 'products', 'categories', 'alerts', 'failed', 'zones', 'promos', 'repairPrices', 'tradeInValues']) desk[list] = [];
    for (const key of Object.keys(desk.settings)) if (typeof desk.settings[key] === 'string') desk.settings[key] = '';
    desk.ledger = ledger ? { link: null, phones: [] } : null;
    await route.fulfill({ response, json: desk });
  });
  await signIn(page);
  const ready = page.locator('.dk-ready');
  await expect(ready).toContainText('8 things to fill in');
  // Where there is no ledger to link, nothing speaks of one.
  ledger = false;
  await page.reload();
  await expect(ready).toContainText('7 things to fill in');
  await expect(ready).not.toContainText('ledger');
  // One line, until somebody opens it.
  await expect(ready.getByRole('link', { name: /^Delivery areas/ })).toBeHidden();
  await ready.locator('summary').click();
  await ready.getByRole('link', { name: /^Delivery areas/ }).click();
  await expect(page.getByRole('heading', { name: 'Delivery areas' })).toBeVisible();
  for (const [area, words] of [['Orders', 'No orders yet'], ['Repairs', 'No repairs booked yet'], ['Trade-ins', 'No trade-in requests yet'], ['Messages', 'No messages yet'], ['Products', 'No products yet']]) {
    await open(page, area);
    await expect(page.getByRole('heading', { name: words })).toBeVisible();
  }
  // The desk asks again now and then, also while this test is closing.
  await page.unrouteAll({ behavior: 'ignoreErrors' });
});

test('the dashboard opens with the money and with what is done all day, and the menu folds to icons', async ({ page, isMobile }) => {
  await signIn(page);
  const cash = page.locator('.dk-cash');
  await expect(cash.locator('.dk-grand .sr')).toHaveText(/^\$[\d,.]+$/);
  await expect(cash).toBeInViewport({ ratio: 1 });
  await cash.getByRole('button', { name: 'Today' }).click();
  await expect(page.locator('.dk-glance').getByRole('heading', { name: 'Today' })).toBeVisible();
  await cash.getByRole('link', { name: 'New order' }).click();
  await expect(page).toHaveURL(/#Orders\/\/?add|#Orders.*add/);
  await expect(page.locator('dialog[open]')).toBeVisible();
  if (isMobile) return;
  await page.goto('/admin');
  await page.reload();
  const side = page.locator('.dk-side'), wide = (await side.boundingBox())!.width;
  await side.getByRole('button', { name: 'Only icons' }).click();
  expect((await side.boundingBox())!.width).toBeLessThan(wide / 2);
  // Every part keeps its name for somebody who listens, and the choice stays on this device.
  await page.reload();
  await expect(side.getByRole('button', { name: 'Only icons' })).toHaveAttribute('aria-pressed', 'true');
  await side.getByRole('link', { name: 'Website' }).click();
  await expect(page.getByRole('heading', { name: 'Website', level: 1 })).toBeVisible();
  await side.getByRole('button', { name: 'Only icons' }).click();
  expect((await side.boundingBox())!.width).toBe(wide);
});

test('products sort by their column, and turn around', async ({ page }) => {
  await signIn(page);
  await open(page, 'Products');
  const prices = async () => (await page.locator('.dk-good strong').allTextContents()).filter((t) => t.startsWith('$')).map((t) => Number(t.slice(1).split('$')[0].replaceAll(',', '')));
  const byPrice = page.getByRole('button', { name: 'Sort by price' });
  await byPrice.click();
  const up = await prices();
  expect(up.length).toBeGreaterThan(5);
  expect(up).toEqual([...up].sort((a, b) => a - b));
  await byPrice.click();
  expect(await prices()).toEqual([...up].sort((a, b) => b - a));
});

test('a new product is never added twice when the answer gets lost', async ({ page }) => {
  await signIn(page);
  const name = `Lost answer ${crypto.randomUUID().slice(0, 6)}`;
  await open(page, 'Products');
  await page.getByRole('button', { name: 'Add a product' }).first().click();
  const editor = page.locator('.dk-edit');
  await editor.getByLabel('Name', { exact: true }).fill(name);
  await editor.getByLabel('Price in $').fill('20');
  let first = true;
  await page.route('**/api/staff/desk', async (route) => {
    if (route.request().method() !== 'POST' || !first) return route.continue();
    first = false;
    // It was saved, but the connection dropped before the answer.
    await route.fetch();
    return route.abort();
  });
  await editor.getByRole('button', { name: 'Save product' }).click();
  await expect(editor.locator('.notice.bad')).toContainText('No connection');
  await editor.getByLabel('Price in $').fill('25');
  await editor.getByRole('button', { name: 'Save product' }).click();
  await expect(editor).toHaveCount(0);
  const { products } = await (await page.request.get('/api/staff/desk')).json();
  const made = products.filter((p: { name_en: string }) => p.name_en === name);
  expect(made.map((p: { price: number; stock: number }) => [Number(p.price), p.stock])).toEqual([[25, 1]]);
});

test('signed out while writing: sign in again, and the text is still there', async ({ page, context }) => {
  await signIn(page);
  const name = `Kept text ${crypto.randomUUID().slice(0, 6)}`;
  await open(page, 'Products');
  await page.getByRole('button', { name: 'Add a product' }).first().click();
  const editor = page.locator('.dk-edit');
  await editor.getByLabel('Name', { exact: true }).fill(name);
  await editor.getByLabel('Price in $').fill('20');
  await context.clearCookies();
  await editor.getByRole('button', { name: 'Save product' }).click();
  const door = page.getByRole('dialog', { name: 'Sign in again' });
  await expect(door).toContainText('What you wrote is still here');
  await expect(door.getByLabel('Email')).toBeFocused();
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(door).toBeVisible();
  await door.getByLabel('Email').fill('owner@example.test');
  await door.getByLabel('Password', { exact: true }).fill('local-password');
  await door.getByRole('button', { name: 'Sign in' }).click();
  await expect(door).toHaveCount(0);
  await expect(editor.getByLabel('Name', { exact: true })).toHaveValue(name);
  await editor.getByRole('button', { name: 'Save product' }).click();
  await expect(page.locator('.dk-said')).toContainText(`${name} is saved`);

  // Without anything written, the whole desk makes room for the sign-in.
  await context.clearCookies();
  await page.goto('/admin#Orders');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Staff sign in' })).toBeVisible();
});

test('signing out is final: an answer that comes late does not open the desk again', async ({ page, request }) => {
  const from = `Late ${crypto.randomUUID().slice(0, 6)}`;
  expect((await request.post('/api/messages', { data: { name: from, phone: phoneNumber(), body: 'Is it still there?' } })).ok()).toBe(true);
  await signIn(page);
  await open(page, 'Messages');
  // The desk looks for news after every tap. On a slow connection the answer is still on its way when somebody signs out.
  let answer = () => {}, asked = () => {};
  const held = new Promise<void>((go) => { answer = go; }), asking = new Promise<void>((go) => { asked = go; });
  await page.route('**/api/staff/desk', async (route) => {
    if (route.request().method() !== 'GET') return route.continue();
    const response = await route.fetch();
    asked();
    await held;
    return route.fulfill({ response });
  });
  await page.locator('.dk-msgs li', { hasText: from }).getByRole('button', { name: 'Mark as answered' }).click();
  await asking;
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
  const late = page.waitForResponse((r) => r.url().endsWith('/api/staff/desk'));
  answer();
  await late;
  await page.waitForTimeout(300);
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
  await expect(page.getByText(from)).toHaveCount(0);
});

test('the first letter after the search shortcut is not lost', async ({ page }) => {
  await signIn(page);
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  // Shortcut and first letter in the same moment, faster than the screen is drawn.
  const typed = await page.evaluate(async () => {
    dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
    await Promise.resolve();
    await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
    return document.activeElement?.getAttribute('role');
  });
  expect(typed).toBe('combobox');
});

test('the lamp above the sign-in: the cord switches it, and nobody is left in the dark', async ({ page, browser, baseURL }) => {
  await page.goto('/admin');
  const room = page.locator('.dk-door');
  const lamp = page.getByRole('button', { name: 'Lamp' });
  await expect(lamp).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByLabel('Email')).toBeFocused();

  // It clicks on the way down, once, and letting go changes nothing.
  const { x, y } = (await page.locator('.dk-cord i').boundingBox())!;
  await page.mouse.move(x + 6, y + 14);
  await page.mouse.down();
  await page.mouse.move(x + 2, y + 20, { steps: 3 });
  await expect(lamp).toHaveAttribute('aria-pressed', 'false');
  await page.mouse.move(x - 20, y + 80, { steps: 5 });
  await expect(lamp).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.up();
  await expect(lamp).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByLabel('Email')).toBeFocused();
  await expect(page.locator('.dk-card')).toHaveCSS('opacity', '1');
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);

  // A tap is enough too, and the first letter brings the light back and is not lost.
  // The cord still swings, and Playwright would wait until it hangs still.
  await lamp.click({ force: true });
  await expect(room).toHaveAttribute('data-light', 'off');
  await page.keyboard.type('owner@example.test');
  await expect(room).toHaveAttribute('data-light', 'click');
  await expect(page.getByLabel('Email')).toHaveValue('owner@example.test');

  await page.getByLabel('Password', { exact: true }).fill('not-the-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toContainText('do not match');

  // Who only waits gets light as well, and who asked for less motion has it from the start.
  const waits = await page.context().newPage();
  await waits.goto('/admin');
  await expect(waits.locator('.dk-door')).toHaveAttribute('data-light', 'off');
  const calm = await browser.newContext({ baseURL, reducedMotion: 'reduce' });
  const still = await calm.newPage();
  await still.goto('/admin');
  await expect(still.locator('.dk-door')).toHaveAttribute('data-light', 'on');
  await calm.close();
  await expect(waits.locator('.dk-door')).toHaveAttribute('data-light', 'click', { timeout: 6_000 });
});
