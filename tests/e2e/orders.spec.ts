import type { APIRequestContext, Page } from '@playwright/test';
import { expect, newProduct, phoneNumber, rest, restHeaders as headers, signIn, test } from './helpers';

// Everything that can happen to an order after it is placed: it changes, nobody opens the door, something comes back, and somebody says how it was.

const pane = (page: Page) => page.locator('.dk-pane');
const desk = async (request: APIRequestContext) => (await request.get('/api/staff/desk')).json();
const say = async (request: APIRequestContext, data: object) => expect((await request.post('/api/staff/desk', { data })).ok(), JSON.stringify(data)).toBe(true);
/** An order of somebody new for one product, and the page of it in the desk. */
async function ordered(page: Page, over: { qty?: number; price?: number; name?: string; facts?: object } = {}) {
  await signIn(page);
  const p = await newProduct(page.request, { price: over.price ?? 20 }), phone = phoneNumber(), qty = over.qty ?? 2;
  const r = await page.request.post('/api/orders', { data: { key: crypto.randomUUID(), name: over.name ?? 'Order Person', phone, payment_method: 'cod', zone_id: 1, city: 'Test town', address: 'Main street 1', items: [{ slug: p.slug, qty }], expected_total: (over.price ?? 20) * qty + 3, ...over.facts } });
  expect(r.ok(), await r.text()).toBe(true);
  const { number } = await r.json();
  return { p, phone, number: number as string, to: (status: string) => say(page.request, { type: 'order', number, status }), one: async () => (await desk(page.request)).orders.find((o: { number: string }) => o.number === number), left: async () => (await desk(page.request)).products.find((x: { id: number }) => x.id === p.id).stock as number };
}
async function see(page: Page, place: string) { await page.goto(`/admin#${place}`); await page.reload(); }

test('staff change what is in an order, see the new total first, and the stock follows', async ({ page }) => {
  const { p, number, left, one } = await ordered(page), other = await newProduct(page.request, { price: 7 });
  expect(await left()).toBe(3);
  await see(page, `Orders//${number}`);
  await pane(page).getByRole('button', { name: 'Change what is in it' }).click();
  const box = page.getByRole('dialog', { name: `Change ${number}` });
  await expect(box.getByRole('button', { name: 'Save' })).toBeDisabled();
  // More than there are is said at once, with how many this order can have.
  await box.getByLabel(`How many ${p.name_en}`).fill('6');
  await expect(box.getByText('There are only 5 for this order.')).toBeVisible();
  await box.getByLabel(`How many ${p.name_en}`).fill('3');
  await box.getByLabel(`Price for one ${p.name_en}, in $`).fill('18');
  await expect(box.locator('.dk-after')).toHaveText('Total: $43 becomes $57');
  await box.getByLabel('Add something').fill(other.name_en);
  await box.getByRole('button', { name: new RegExp(other.name_en) }).click();
  await box.getByLabel(`${other.name_en} is a gift`).check();
  await expect(box.locator('.dk-after')).toHaveText('Total: $43 becomes $57');
  await box.locator('.choice', { hasText: 'They pick it up' }).click();
  await expect(box.locator('.dk-after')).toHaveText('Total: $43 becomes $54');
  // Nothing has changed until somebody saves it.
  expect(await left()).toBe(3);
  await box.getByRole('button', { name: 'Save' }).click();
  await expect(box).toHaveCount(0);
  await expect(pane(page).locator('.dk-total .num')).toHaveText('$54');
  await expect(pane(page)).toContainText('The order was changed');
  expect(await left()).toBe(2);
  expect(await one()).toMatchObject({ total: 54, payment_method: 'pickup' });
});

test('nobody opened the door: the order waits, and the customer chooses another time', async ({ page, browser, baseURL }) => {
  const { number, phone, to } = await ordered(page, { facts: { best_time: 'After 5', for_name: 'Omar', for_phone: '76 111 222' } });
  await to('confirmed'); await to('out_for_delivery');
  await see(page, `Orders//${number}`);
  await expect(pane(page)).toContainText('For: Omar, 76 111 222');
  await pane(page).getByRole('button', { name: 'Nobody was there' }).click();
  await expect(pane(page).locator('header .dk-status')).toHaveText('Confirmed');
  await expect(pane(page)).toContainText('Nobody was there');
  await expect(pane(page).getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', /nobody%20was%20there/);
  const theirs = await browser.newPage({ baseURL });
  await theirs.goto(`/track?ref=${number}`);
  await theirs.getByLabel('Phone number you gave us').fill(phone);
  await theirs.getByRole('button', { name: 'Find it' }).click();
  await expect(theirs.getByText('We came, and nobody was there.')).toBeVisible();
  await theirs.getByRole('button', { name: 'Choose another time' }).click();
  await theirs.getByLabel('A good time for you').fill('Saturday morning');
  await theirs.getByRole('button', { name: 'Send it' }).click();
  await expect(theirs.getByText('Saturday morning')).toBeVisible();
  await theirs.close();
  await page.reload();
  await expect(pane(page)).toContainText('A good time: Saturday morning');
});

test('something comes back: the piece, the money and the next order', async ({ page }) => {
  const { p, number, to, left, one } = await ordered(page);
  await to('confirmed'); await to('out_for_delivery'); await to('delivered');
  await see(page, `Orders//${number}`);
  await pane(page).getByRole('button', { name: 'Something came back' }).click();
  const box = page.getByRole('dialog');
  await box.getByLabel('Money back, in $').fill('500');
  await box.getByRole('button', { name: 'Save' }).click();
  await expect(box.getByRole('alert').or(box.locator('.error')).first()).toBeVisible();
  await box.getByLabel('Money back, in $').fill('15');
  await box.getByLabel('What was wrong').fill('Wrong colour');
  await box.getByRole('button', { name: 'Save' }).click();
  await box.getByRole('button', { name: 'New order for them' }).click();
  expect(await left()).toBe(4);
  expect((await one()).order_items[0]).toMatchObject({ returned: 1, refunded: 15 });
  const next = page.getByRole('dialog', { name: 'New order' });
  await expect(next.getByLabel('Their name')).toHaveValue('Order Person');
  await expect(next.getByLabel('Note for the team')).toHaveValue(`Instead of ${p.name_en} from ${number}`);
  await next.getByLabel('What do they want?').fill(p.name_en);
  await next.getByRole('button', { name: new RegExp(p.name_en) }).click();
  // The page closes by accident. What was typed is still there.
  await page.reload();
  await expect(next.getByLabel('Their name')).toHaveValue('Order Person');
  await expect(next.locator('.dk-lines li')).toHaveCount(1);
  await next.getByRole('button', { name: 'Start with an empty one' }).click();
  await expect(next.getByLabel('Their name')).toHaveValue('');
  await expect(next.locator('.dk-lines li')).toHaveCount(0);
});

test('a customer says how it was with one tap, and the owner puts their words on the site only with their yes', async ({ page, browser, baseURL }) => {
  const { number, phone, to, one } = await ordered(page);
  await to('confirmed'); await to('out_for_delivery'); await to('delivered');
  const theirs = await browser.newPage({ baseURL }), words = `Very quick, test ${number}`;
  await theirs.goto(`/track?ref=${number}`);
  await theirs.getByLabel('Phone number you gave us').fill(phone);
  await theirs.getByRole('button', { name: 'Find it' }).click();
  await theirs.getByRole('button', { name: 'Very good' }).click();
  await expect(theirs.getByText('Thank you. What did you like?')).toBeVisible();
  expect(await one()).toMatchObject({ rating: 3, rating_said: '', rating_name: '' });
  await theirs.getByLabel('In your own words').fill(words);
  await theirs.getByLabel('You may show this on your website').check();
  await theirs.getByLabel('Your first name').fill('Nour');
  await theirs.getByRole('button', { name: 'Send it' }).click();
  await expect(theirs.getByText('Thank you. We read every word.')).toBeVisible();
  // Something is wrong all the same: the message knows its order.
  await theirs.getByRole('button', { name: 'Something is not right with it' }).click();
  await theirs.getByLabel('What happened, and since when').fill('One cable does not charge');
  await theirs.getByRole('button', { name: 'Send it' }).click();
  await expect(theirs.getByText('We have your message and call you about it.')).toBeVisible();
  await theirs.close();
  await see(page, `Orders//${number}`);
  await expect(pane(page)).toContainText('They said: Very good');
  await see(page, 'Website/reviews');
  await expect(page.getByRole('button', { name: 'Put it on the site: what Nour wrote' }).first()).toBeVisible();
  await expect(page.getByText(words)).toBeVisible();
  await see(page, 'Messages');
  await expect(page.locator('li, article', { hasText: 'One cable does not charge' }).getByRole('link', { name: number }).first()).toBeVisible();
});

test('a reminder comes up when it is time, with what it is for', async ({ page }) => {
  const { number, one } = await ordered(page);
  await see(page, `Orders//${number}`);
  await pane(page).getByRole('button', { name: 'Payment, arrival and reminder' }).click();
  await pane(page).getByRole('button', { name: 'Tomorrow at 10' }).click();
  await pane(page).getByLabel('What for').fill('Call about the colour');
  await pane(page).getByLabel('How they pay').selectOption('omt');
  await pane(page).getByLabel('When it comes').fill('Tuesday after 4');
  await pane(page).getByRole('button', { name: 'Save', exact: true }).first().click();
  await expect(pane(page)).toContainText('Call about the colour');
  await expect(pane(page)).toContainText('Pays with OMT. Not here yet');
  expect(await one()).toMatchObject({ pay_how: 'omt', expected: 'Tuesday after 4', paid_on: null });
  // What was saved is what the form opens with.
  await pane(page).getByRole('button', { name: 'Payment, arrival and reminder' }).click();
  await expect(pane(page).getByLabel('How they pay')).toHaveValue('omt');
  await say(page.request, { type: 'about', kind: 'order', number, remind_at: new Date(Date.now() - 60_000).toISOString(), remind_text: 'Call about the colour' });
  await see(page, 'Dashboard');
  await expect(page.locator('.dk-todo a', { hasText: 'about' }).first()).toBeVisible();
  await see(page, 'Orders/remind');
  await expect(page.locator('.dk-list > li', { hasText: number })).toContainText('Call about the colour');
});

test('the driver takes only what goes along, and money that is here already is not collected again', async ({ page }) => {
  const a = await ordered(page, { name: 'Goes Along' }), paid = await (async () => { const p = await newProduct(page.request, { price: 50 }); const r = await page.request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Paid Before', phone: phoneNumber(), payment_method: 'cod', zone_id: 1, city: 'Test town', address: 'Main street 2', items: [{ slug: p.slug, qty: 1 }], expected_total: 53 } }); return (await r.json()).number as string; })();
  await a.to('confirmed');
  await say(page.request, { type: 'order', number: paid, status: 'confirmed' });
  await say(page.request, { type: 'about', kind: 'order', number: paid, pay_how: 'whish', paid_on: new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Beirut' }) });
  await see(page, 'Orders');
  await page.getByRole('button', { name: /^To deliver/ }).click();
  const box = page.getByRole('dialog', { name: 'To deliver' });
  await expect(box.locator('li', { hasText: 'Paid Before' }).locator('.num').first()).toHaveText('Paid');
  const sum = async () => Number((await box.locator('.dk-all .num').textContent())!.replace(/[$,]/g, '')), before = await sum();
  await box.getByLabel(`${a.number} goes along`).uncheck();
  expect(await sum()).toBe(before - 43);
  const text = decodeURIComponent((await box.getByRole('link', { name: 'Send to the driver' }).getAttribute('href'))!);
  expect(text).not.toContain(a.number);
  expect(text).toContain(`Paid already (${paid})`);
});

test('the day is closed with what lies in the drawer', async ({ page }) => {
  await signIn(page);
  const p = await newProduct(page.request, { price: 20 });
  // A day of its own, so what other tests sell today does not matter.
  const day = '2026-11-03';
  await page.request.delete(`${rest}/cash_days?day=eq.${day}`, { headers });
  await see(page, 'Dashboard');
  await page.getByRole('link', { name: 'Count the drawer' }).click();
  await expect(page.getByRole('heading', { name: 'Count the drawer' })).toBeVisible();
  await page.locator('.dk-numbers input[type=date]').fill(day);
  await expect(page.getByRole('heading', { name: /In cash/ })).not.toHaveText('In cash today');
  await page.getByRole('button', { name: 'Close the day' }).click();
  await expect(page.getByText('Enter what you counted.')).toBeVisible();
  await page.getByLabel('It started with').fill('100');
  await page.getByLabel('Taken out').fill('30');
  await page.getByLabel('You count now').fill('65');
  await expect(page.locator('.dk-drawer .dk-after')).toHaveText('There should be $70. $5 missing');
  await page.getByRole('button', { name: 'Close the day' }).click();
  await expect(page.getByText('Closed by Test owner')).toBeVisible();
  await page.reload();
  // A sale at the counter says how it was paid, and stands in the book.
  const sold = await page.request.post('/api/staff/stock', { data: { key: crypto.randomUUID(), product_id: p.id, reason: 'sold', note: '', pieces: [{ storage: '', color: '', quantity: 1 }], unit_price: 20, pay_how: 'card' } });
  expect(sold.ok(), await sold.text()).toBe(true);
  await see(page, 'Products/book');
  await page.getByLabel('Search in and out').fill(p.name_en);
  await expect(page.locator('.dk-book tbody tr').first()).toContainText('Card');
});

test('an owner stays an owner when somebody corrects their name', async ({ page }) => {
  await signIn(page);
  const email = `second-${crypto.randomUUID().slice(0, 8)}@example.test`;
  await say(page.request, { type: 'account', id: null, name: 'Second Owner', email, role: 'owner', active: true, password: 'first-password' });
  await see(page, 'Settings/team');
  const row = page.locator('.dk-team > li', { hasText: email });
  await row.getByRole('button', { name: /Change/ }).click();
  await expect(row.getByLabel('Can do')).toHaveValue('owner');
  await row.getByLabel('Name').fill('Second Person');
  await row.getByRole('button', { name: /^Save/ }).click();
  await expect.poll(async () => (await desk(page.request)).team.find((m: { email: string }) => m.email === email)).toMatchObject({ name: 'Second Person', role: 'owner' });
  await page.request.delete(`${rest}/staff?email=eq.${email}`, { headers });
});

test('why an order did not happen is one tap, and the customer reads it', async ({ page, request }) => {
  const { number, phone, to, one } = await ordered(page);
  await to('cancelled');
  await see(page, `Orders//${number}`);
  await pane(page).getByRole('button', { name: 'We could not reach them' }).click();
  await expect(pane(page)).toContainText('Why: we could not reach them');
  expect(await one()).toMatchObject({ cancel_reason: 'no_answer' });
  expect(await (await request.post('/api/track', { data: { number, phone } })).json()).toMatchObject({ cancel_reason: 'no_answer' });
});

