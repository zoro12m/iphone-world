import AxeBuilder from '@axe-core/playwright';
import type { APIRequestContext, Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { codeAt, stepOf } from '../../src/lib/totp';
import { asOwner, expect, newProduct, open, phoneNumber, rest, restHeaders as headers, room, signIn, test } from './helpers';

const fine = async (page: Page) => expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
const say = (request: APIRequestContext, data: object) => request.post('/api/staff/desk', { data });
/** Somebody of the team nobody else uses. */
async function member(request: APIRequestContext, name: string, role = 'staff') {
  const who = { email: `t${crypto.randomUUID().slice(0, 8)}@example.test`, password: `quiet-${crypto.randomUUID().slice(0, 8)}` };
  expect((await say(request, { type: 'account', id: null, name, role, active: true, ...who })).ok()).toBe(true);
  const { team } = await (await request.get('/api/staff/desk')).json();
  return { ...who, name, id: team.find((m: { email: string }) => m.email === who.email).id as number };
}
const visitor = () => ({ extraHTTPHeaders: { 'CF-Connecting-IP': `2001:db8::${crypto.randomUUID().slice(0, 4)}:${crypto.randomUUID().slice(0, 4)}` } });

test('the second step: set it up, sign in with a code, with one from paper, and an owner turns it off for a lost phone', async ({ page, browser, baseURL, request }) => {
  await asOwner(request);
  const who = await member(request, 'Two Steps');
  await signIn(page, who);
  await open(page, 'Settings');
  await room(page, 'Your sign-in');
  await page.getByRole('button', { name: 'Set it up' }).click();
  await expect(page.getByRole('img', { name: 'The code for your app' })).toBeVisible();
  await fine(page);
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Copy the key' }).click();
  await expect(page.getByText('The key is copied')).toBeVisible();
  const key = await page.evaluate(() => navigator.clipboard.readText());
  await page.getByLabel('Six digits').fill('000000');
  await page.getByRole('button', { name: 'Turn it on' }).click();
  await expect(page.locator('.dk-second .error')).toContainText('That code does not fit');
  // Nobody is locked out by something they began and did not finish.
  expect(await (await request.post('/api/staff/login', { data: who })).json()).toMatchObject({ name: 'Two Steps' });
  await asOwner(request);
  await page.getByLabel('Six digits').fill(await codeAt(key, stepOf()));
  await page.getByRole('button', { name: 'Turn it on' }).click();
  await expect(page.locator('.dk-paper-codes li')).toHaveCount(8);
  const codes = await page.locator('.dk-paper-codes li').allTextContents();
  await page.getByRole('button', { name: 'I wrote them down' }).click();
  await expect(page.getByText('You have 8 codes left on paper.')).toBeVisible();
  // Neither the key nor the codes lie open in the database.
  const kept = JSON.stringify(await (await request.get(`${rest}/staff_second?admin_id=eq.${who.id}`, { headers })).json());
  for (const secret of [key, ...codes, codes[0].replace('-', '')]) expect(kept).not.toContain(secret);

  const other = await browser.newContext({ baseURL, ...visitor() }), there = await other.newPage();
  await there.goto('/admin');
  await there.getByLabel('Email').fill(who.email);
  await there.getByLabel('Password', { exact: true }).fill(who.password);
  await there.getByRole('button', { name: 'Sign in' }).click();
  const code = there.getByLabel('Six digits from your app');
  await expect(code).toBeFocused();
  // The password alone opens nothing.
  expect((await other.request.get('/api/staff/desk')).status()).toBe(401);
  await code.fill('123');
  await there.getByRole('button', { name: 'Sign in' }).click();
  await expect(there.locator('.field .error')).toContainText('does not fit');
  const next = await codeAt(key, stepOf() + 1);
  await code.fill(next);
  await there.getByRole('button', { name: 'Sign in' }).click();
  await expect(there.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  // The same code a second time, from somebody who looked over the shoulder.
  const shoulder = await request.post('/api/staff/login', { data: { ...who, code: next } });
  expect([shoulder.status(), (await shoulder.json()).error]).toEqual([422, 'wrong_code']);
  await other.clearCookies();
  await there.goto('/admin');
  await there.getByLabel('Email').fill(who.email);
  await there.getByLabel('Password', { exact: true }).fill(who.password);
  await there.getByRole('button', { name: 'Sign in' }).click();
  const told = there.waitForEvent('dialog').then(async (d) => { const text = d.message(); await d.accept(); return text; });
  await code.fill(codes[0].toLowerCase());
  await there.getByRole('button', { name: 'Sign in' }).click();
  expect(await told).toContain('You have 7 left');
  await expect(there.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  expect((await request.post('/api/staff/login', { data: { ...who, code: codes[0] } })).status()).toBe(422);
  await other.close();

  // The phone is lost, and the paper too.
  await asOwner(request);
  expect((await say(request, { type: 'account', id: who.id, name: who.name, email: who.email, role: 'staff', active: true, password: '', second_off: true })).ok()).toBe(true);
  expect(await (await request.post('/api/staff/login', { data: who })).json()).toMatchObject({ name: 'Two Steps' });
});

test('a device somebody forgot is signed out from another one, and only by who it belongs to or an owner', async ({ page, browser, baseURL, request }) => {
  await asOwner(request);
  const [maya, rami] = [await member(request, 'Maya Desk'), await member(request, 'Rami Desk')];
  const phone = await browser.newContext({ baseURL, ...visitor(), userAgent: 'Mozilla/5.0 (Linux; Android 15; SM-S928B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' });
  expect((await phone.request.post('/api/staff/login', { data: maya })).ok()).toBe(true);
  const colleague = await browser.newContext({ baseURL, ...visitor() });
  expect((await colleague.request.post('/api/staff/login', { data: rami })).ok()).toBe(true);
  const { list: his } = await (await colleague.request.get('/api/staff/sign-ins')).json();
  expect(his).toHaveLength(1);

  await signIn(page, maya);
  await open(page, 'Settings');
  await room(page, 'Your sign-in');
  const here = page.locator('.dk-team');
  await expect(here.locator('li')).toHaveCount(2);
  await expect(here).toContainText('This device');
  await expect(here).not.toContainText('Rami');
  await fine(page);
  // One of somebody else cannot be ended, whatever is sent.
  expect((await page.request.post('/api/staff/sign-ins', { data: { id: his[0].id } })).status()).toBe(404);
  expect((await colleague.request.get('/api/staff/desk')).status()).toBe(200);
  await here.getByRole('button', { name: /^Sign out your/ }).click();
  await expect(page.getByText('It is signed out')).toBeVisible();
  await expect(here.locator('li')).toHaveCount(1);
  expect((await phone.request.get('/api/staff/desk')).status()).toBe(401);
  // An owner sees everybody, and can end it.
  const { list } = await (await request.get('/api/staff/sign-ins')).json();
  expect(list.map((x: { name: string }) => x.name)).toEqual(expect.arrayContaining(['Maya Desk', 'Rami Desk']));
  expect((await request.post('/api/staff/sign-ins', { data: { id: his[0].id } })).ok()).toBe(true);
  expect((await colleague.request.get('/api/staff/desk')).status()).toBe(401);
  // Signing out ends it for good, so a cookie somebody copied opens nothing either.
  const cookies = await page.context().cookies();
  await page.request.post('/api/staff/logout', { data: {} });
  await page.context().addCookies(cookies);
  expect((await page.request.get('/api/staff/desk')).status()).toBe(401);
  await phone.close(); await colleague.close();
});

test('a computer of everybody signs out by itself when nobody touches it', async ({ page, request }) => {
  await asOwner(request);
  const who = await member(request, 'Shared Desk');
  await page.clock.install();
  await page.goto('/admin');
  await page.getByLabel('Email').fill(who.email);
  await page.getByLabel('Password', { exact: true }).fill(who.password);
  await page.getByLabel('Others use this computer too').check();
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  await page.clock.fastForward('15:00');
  await page.mouse.click(700, 500);
  await page.clock.fastForward('15:00');
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  await page.clock.fastForward('21:00');
  await expect(page.getByText('Nobody touched this shared computer for 20 minutes')).toBeVisible();
  await expect(page.getByLabel('Others use this computer too')).toBeChecked();
  await expect.poll(async () => (await page.request.get('/api/staff/desk')).status()).toBe(401);
});

test('a password that leaked somewhere is refused, for a new account and for your own', async ({ page, request }) => {
  await asOwner(request);
  const made = await say(request, { type: 'account', id: null, name: 'Weak', email: 'weak@example.test', role: 'staff', active: true, password: 'password1234' });
  expect(made.status()).toBe(422);
  expect((await made.json()).fields.password).toContain('list of stolen ones');
  const who = await member(request, 'Strong');
  await signIn(page, who);
  const own = await page.request.post('/api/staff/password', { data: { current: who.password, next: 'password1234' } });
  expect([own.status(), JSON.stringify(await own.json()).includes('list of stolen ones')]).toEqual([422, true]);
});

test('a note about a customer stands next to their orders, and a customer who asks is forgotten', async ({ page, request }) => {
  await asOwner(request);
  const p = await newProduct(request), phone = phoneNumber(), name = `Forget ${phone.slice(-4)}`;
  const placed = await request.post('/api/orders', { data: { key: crypto.randomUUID(), name, phone, payment_method: 'pickup', items: [{ slug: p.slug, qty: 1, storage: null, color: null }], expected_total: 20 } });
  const { number } = await placed.json();
  await signIn(page);
  await page.goto(`/admin#Orders/${number}`);
  await page.getByRole('link', { name: 'Add a note about them' }).click();
  await expect(page.getByLabel('Find a customer')).toHaveValue(phone);
  await page.getByRole('button', { name: `Add a note about ${name}` }).click();
  const form = page.locator('.dk-people form');
  await form.getByLabel('Note').fill('Rather a call than a chat.');
  await form.getByRole('button', { name: 'Call first' }).click();
  await form.getByPlaceholder('Another one').fill('Cousin of Nour');
  await fine(page);
  await form.getByRole('button', { name: 'Save' }).click();
  await expect(form).toHaveCount(0);
  await expect(page.locator('.dk-people li').first()).toContainText('Cousin of Nour');
  await page.goto(`/admin#Orders/${number}`);
  await expect(page.locator('.dk-pane')).toContainText('Rather a call than a chat.');
  // Customers never see it.
  expect(await (await request.post('/api/track', { data: { number, phone } })).text()).not.toContain('Rather a call');

  const forget = async () => {
    await page.goto(`/admin#Customers/${phone}`);
    await page.getByRole('button', { name: `Change the note about ${name}` }).click();
    await page.getByRole('button', { name: 'Forget this customer' }).click();
    await page.getByRole('button', { name: 'Forget them' }).click();
  };
  await forget();
  await expect(page.getByText('Something of this customer is still open')).toBeVisible();
  for (const status of ['confirmed', 'delivered']) expect((await say(request, { type: 'order', number, status })).ok()).toBe(true);
  await page.reload();
  await forget();
  await expect(page.getByText('The shop has forgotten them')).toBeVisible();
  const [row] = await (await request.get(`${rest}/orders?number=eq.${number}&select=customer_name,phone,total`, { headers })).json();
  expect(row).toMatchObject({ customer_name: 'Erased', phone: '' });
  expect((await request.post('/api/track', { data: { number, phone } })).status()).toBe(404);
  // Only an owner can do that.
  const who = await member(request, 'No Eraser');
  await request.post('/api/staff/login', { data: who });
  expect((await say(request, { type: 'customer_erase', phone })).status()).toBe(403);
});

test('a customer takes their data along, and deletes their account', async ({ page }) => {
  const email = `gone-${crypto.randomUUID().slice(0, 8)}@example.test`, phone = phoneNumber();
  await page.goto('/account');
  await page.locator('.door-side .btn').click();
  await page.getByLabel('Name').fill('Rana Test');
  await page.getByLabel('Email').fill(email);
  await page.locator('input[name=password]').fill('long-password');
  await page.locator('.door form .btn').click();
  await expect(page.getByRole('heading', { name: 'Hi, Rana' })).toBeVisible();
  await page.goto('/repair?fix=screen');
  await page.getByLabel('Which phone is it?').selectOption('iPhone 14');
  await page.getByLabel('Your name').fill('Rana Test');
  await page.getByLabel('Phone number').fill(phone);
  await page.getByRole('button', { name: 'Ask for this repair' }).click();
  await expect(page.getByRole('heading', { name: 'We have your request' })).toBeVisible();

  await page.goto('/account');
  await expect(page.locator('.home li')).toHaveCount(1);
  await page.getByText('Your details and sign-in').click();
  const file = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download what we keep about you' }).click();
  const mine = JSON.parse(readFileSync((await (await file).path())!, 'utf8'));
  expect(mine.repairs).toMatchObject([{ name: 'Rana Test', phone, model: 'iPhone 14' }]);
  await fine(page);
  await page.getByRole('button', { name: 'Delete your account' }).click();
  await page.getByRole('button', { name: 'Keep it' }).click();
  await page.getByRole('button', { name: 'Delete your account' }).click();
  await page.getByRole('button', { name: 'Delete it' }).click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await page.getByLabel('Email').fill(email);
  await page.locator('input[name=password]').fill('long-password');
  await page.locator('.door form .btn').click();
  await expect(page.locator('.notice.bad')).toContainText('do not match');
  // Without a sign-in there is nothing to take or to delete.
  for (const r of [await page.request.get('/api/account'), await page.request.post('/api/account', { data: { sure: true } })]) expect(r.status()).toBe(401);
});

test('a visit says in one word where it began, and what went into the bag', async ({ page, request }) => {
  await asOwner(request);
  const p = await newProduct(request), sent: { event: string; label: string }[] = [];
  await page.route('**/api/count', async (route) => { sent.push(route.request().postDataJSON()); await route.fulfill({ status: 204 }); });
  await page.goto(`/shop/${p.slug}?utm_source=ig`);
  await expect.poll(() => sent.map((s) => `${s.event} ${s.label}`).sort()).toEqual(['from instagram', `look ${p.id}`, 'visit ']);
  await page.locator('.add').click();
  await expect.poll(() => sent.at(-1)).toEqual({ event: 'put', label: p.slug });
  await page.goto('/checkout');
  await page.getByLabel('Full name').pressSequentially('Ma');
  await expect.poll(() => sent.filter((s) => s.event === 'start')).toEqual([{ event: 'start', label: '' }]);
  // Once in a visit, however many pages they look at.
  await page.goto('/');
  await page.waitForTimeout(1800);
  expect(sent.filter((s) => s.event === 'from')).toHaveLength(1);
  expect(JSON.stringify(sent)).not.toContain('Ma"');
});

test('the keys open what they say, and never while somebody types', async ({ page }) => {
  await signIn(page);
  await page.keyboard.press('?');
  const list = page.getByRole('dialog', { name: 'Keys' });
  await expect(list).toContainText('Write down a new order');
  await fine(page);
  await page.keyboard.press('Escape');
  await expect(list).toHaveCount(0);
  await open(page, 'Customers');
  await page.getByLabel('Find a customer').pressSequentially('n?');
  await expect(page.getByLabel('Find a customer')).toHaveValue('n?');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.locator('.dk-head h1').click({ force: true }).catch(() => {});
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  await page.keyboard.press('n');
  await expect(page.getByRole('dialog')).toBeVisible();
});
