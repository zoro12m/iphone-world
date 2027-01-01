import { createPublicKey, verify } from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
import type { APIRequestContext, BrowserContext, Page } from '@playwright/test';
import { newDevice, unlock, type TestDevice } from '../support/device';
import { asOwner, expect, newProduct, phoneNumber, rest, restHeaders as headers, signIn, test } from './helpers';

// Every order of the shop rings here, so these come after all other tests, one after the other: see playwright.config.ts.
test.describe.configure({ mode: 'default' });

const gateway = 'http://127.0.0.1:54420';
interface Sent { headers: Record<string, string>; body: string }
const name = () => `phone-${crypto.randomUUID()}`;
/** Everything that arrived on a phone, opened with the keys only that phone has. */
const arrived = async (request: APIRequestContext, device: TestDevice) =>
  ((await (await request.get(device.endpoint.replace('/push/', '/__push/'))).json()) as Sent[]).map((m) => JSON.parse(unlock(Buffer.from(m.body, 'base64'), device)) as { title: string; body: string; tag: string; url: string });
const titles = async (request: APIRequestContext, device: TestDevice) => (await arrived(request, device)).map((a) => a.title);
const turnOn = (request: APIRequestContext, d: TestDevice) => request.post('/api/staff/device', { data: { type: 'on', endpoint: d.endpoint, p256dh: d.p256dh, auth: d.auth, label: 'Test phone' } });
const turnOff = (request: APIRequestContext, d: TestDevice) => request.post('/api/staff/device', { data: { type: 'off', endpoint: d.endpoint } });
/** Orders one piece of a product, the way a customer does. */
const order = async (request: APIRequestContext, slug: string) => {
  const phone = phoneNumber();
  const answer = await (await request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Rings Somewhere', phone, payment_method: 'pickup', expected_total: 20, items: [{ slug, qty: 1 }] } })).json();
  expect(answer.number, JSON.stringify(answer)).toMatch(/^IW-/);
  return { number: answer.number as string, phone };
};
const kept = async (request: APIRequestContext, d: TestDevice) => (await (await request.get(`${rest}/staff_devices?select=id&endpoint=eq.${encodeURIComponent(d.endpoint)}`, { headers })).json()).length as number;

test('new work rings on every phone that is on, without a word about the customer', async ({ page, request }) => {
  await signIn(page);
  const { slug, name_en } = await newProduct(page.request);
  const mine = newDevice(name()), second = newDevice(name());
  for (const d of [mine, second]) expect((await turnOn(page.request, d)).ok()).toBe(true);
  try {
    // The first alert comes at once, so everybody sees that it works.
    expect(await titles(request, mine)).toContain('Alerts are on');

    const { number, phone } = await order(request, slug);
    for (const d of [mine, second]) await expect.poll(() => titles(request, d)).toContain(`New order ${number}`);
    const alert = (await arrived(request, mine)).find((a) => a.title.endsWith(number))!;
    expect(alert.body).toContain(`1x ${name_en}`);
    expect(alert.body).toContain('Total $20');
    expect(alert.url).toBe(`/admin#Orders/${number}`);
    expect(JSON.stringify(await arrived(request, mine))).not.toMatch(new RegExp(`Rings Somewhere|${phone.replace(/\D/g, '').slice(-6)}`));

    await request.post('/api/messages', { data: { name: 'Asks Quietly', phone: phoneNumber(), body: 'Do you have a secret colour?' } });
    await expect.poll(() => titles(request, mine)).toContain('New question');
    expect(JSON.stringify(await arrived(request, mine))).not.toMatch(/Asks Quietly|secret colour/);

    // The push service only takes it from this shop: the signature belongs to the key that the browser was given.
    const { pushKey, devices } = await (await page.request.get('/api/staff/desk')).json();
    const [{ headers: sent }] = (await (await request.get(mine.endpoint.replace('/push/', '/__push/'))).json()) as Sent[];
    const [, token, shown] = sent.authorization.match(/^vapid t=([^,]+), k=(.+)$/)!;
    expect(shown).toBe(pushKey);
    const [head, claims, signed] = token.split('.'), point = Buffer.from(shown, 'base64url');
    const key = createPublicKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: point.subarray(1, 33).toString('base64url'), y: point.subarray(33).toString('base64url') } });
    expect(verify('sha256', Buffer.from(`${head}.${claims}`), { key, dsaEncoding: 'ieee-p1363' }, Buffer.from(signed, 'base64url'))).toBe(true);
    expect(JSON.parse(Buffer.from(claims, 'base64url').toString()).aud).toBe(gateway);
    // The desk names the devices, and never gives out where they are or their keys.
    expect(Object.keys(devices[0]).sort()).toEqual(['created_at', 'id', 'label']);
    expect(JSON.stringify(devices)).not.toContain('/push/');

    // Off means off, also for the next order.
    await turnOff(page.request, second);
    const next = await order(request, slug);
    await expect.poll(() => titles(request, mine)).toContain(`New order ${next.number}`);
    expect(await titles(request, second)).not.toContain(`New order ${next.number}`);
  } finally { for (const d of [mine, second]) await turnOff(page.request, d); }
});

test('a phone that was thrown away, a new password or a closed account ends the alerts', async ({ page, browser, baseURL, request }) => {
  await signIn(page);
  const { slug } = await newProduct(page.request);
  const mine = newDevice(name()), theirs = newDevice(name()), gone = newDevice(`gone-${crypto.randomUUID()}`);
  const email = `alerts-${Date.now()}@example.test`;
  const account = (over: object) => page.request.post('/api/staff/desk', { data: { type: 'account', id: null, name: 'Rings Too', email, role: 'staff', active: true, password: 'their-password', ...over } });
  expect((await account({})).ok()).toBe(true);
  const { team, staff } = await (await page.request.get('/api/staff/desk')).json();
  const id = team.find((m: { email: string }) => m.email === email).id as number;
  const other = await browser.newContext({ baseURL });
  const enter = async (password: string) => expect((await other.request.post('/api/staff/login', { data: { email, password } })).ok()).toBe(true);
  try {
    // A phone that cannot be reached is never kept.
    expect((await turnOn(page.request, gone)).status()).toBe(502);
    expect(await kept(request, gone)).toBe(0);
    expect((await turnOn(page.request, mine)).ok()).toBe(true);
    await enter('their-password');
    expect((await turnOn(other.request, theirs)).ok()).toBe(true);
    // It worked once, and then somebody deleted the app.
    const { session_version } = (await (await request.get(`${rest}/admins?select=session_version&id=eq.${staff.id}`, { headers })).json())[0];
    expect((await request.post(`${rest}/staff_devices`, { headers, data: { admin_id: staff.id, session: session_version, endpoint: gone.endpoint, p256dh: gone.p256dh, auth: gone.auth } })).ok()).toBe(true);
    const first = await order(request, slug);
    for (const d of [mine, theirs]) await expect.poll(() => titles(request, d)).toContain(`New order ${first.number}`);
    await expect.poll(() => kept(request, gone)).toBe(0);

    // The phone got lost, so the owner gives them a new password.
    expect((await account({ id, password: 'another-password' })).ok()).toBe(true);
    const second = await order(request, slug);
    await expect.poll(() => titles(request, mine)).toContain(`New order ${second.number}`);
    expect(await titles(request, theirs)).not.toContain(`New order ${second.number}`);
    // They sign in on it again, the desk looks, and it rings again.
    await enter('another-password');
    expect((await (await other.request.post('/api/staff/device', { data: { type: 'here', endpoint: theirs.endpoint } })).json()).id).toBeGreaterThan(0);
    const third = await order(request, slug);
    await expect.poll(() => titles(request, theirs)).toContain(`New order ${third.number}`);

    // They do not work here any more.
    expect((await account({ id, active: false, password: '' })).ok()).toBe(true);
    const last = await order(request, slug);
    await expect.poll(() => titles(request, mine)).toContain(`New order ${last.number}`);
    expect(await titles(request, theirs)).not.toContain(`New order ${last.number}`);
  } finally {
    await turnOff(page.request, mine);
    await request.delete(`${rest}/admins?id=eq.${id}`, { headers });
    await other.close();
  }
  // The device went with the account.
  expect(await kept(request, theirs)).toBe(0);
});

test('an alert that reached nobody waits in the desk, and old ones never come all at once', async ({ page, request }) => {
  await signIn(page);
  const { slug } = await newProduct(page.request);
  const mine = newDevice(name()), broken = newDevice(`busy-${crypto.randomUUID()}`);
  const state = async (ref: string) => (await (await request.get(`${rest}/notifications?select=sent_at,last_error&ref=eq.${ref}`, { headers })).json())[0] as { sent_at: string | null; last_error: string | null };
  await request.delete(`${rest}/staff_devices?id=gt.0`, { headers });
  try {
    // Nobody listens yet, so this one is only in the desk.
    const early = await order(request, slug);
    await expect.poll(async () => (await state(early.number)).sent_at).not.toBeNull();

    // The push service has trouble. The desk says what happened, and the alert is not lost.
    const { staff } = await (await page.request.get('/api/staff/desk')).json();
    const { session_version } = (await (await request.get(`${rest}/admins?select=session_version&id=eq.${staff.id}`, { headers })).json())[0];
    expect((await request.post(`${rest}/staff_devices`, { headers, data: { admin_id: staff.id, session: session_version, endpoint: broken.endpoint, p256dh: broken.p256dh, auth: broken.auth } })).ok()).toBe(true);
    const missed = await order(request, slug);
    await expect.poll(() => state(missed.number)).toEqual({ sent_at: null, last_error: 'HTTP 503' });
    expect(await kept(request, broken)).toBe(1);

    expect((await turnOn(page.request, mine)).ok()).toBe(true);
    await page.reload();
    const line = page.locator('.dk-failed li', { hasText: missed.number });
    await expect(line).toContainText('Tried once, the answer was HTTP 503');
    await line.getByRole('button', { name: 'Send again' }).click();
    await expect(line).toHaveCount(0);
    expect(await titles(request, mine)).toContain(`New order ${missed.number}`);
    expect(await titles(request, mine)).not.toContain(`New order ${early.number}`);
  } finally { for (const d of [mine, broken]) await turnOff(page.request, d); }
});

test('nobody else can turn on alerts, and the site only writes to real push services', async ({ page, request }) => {
  const d = newDevice(name());
  expect((await turnOn(request, d)).status()).toBe(401);
  await signIn(page);
  for (const endpoint of ['https://example.com/x', 'http://127.0.0.1:54421/orders', 'https://fcm.googleapis.com.example.com/x', 'nothing']) {
    expect((await turnOn(page.request, { ...d, endpoint })).status(), endpoint).toBe(422);
  }
  expect((await turnOn(page.request, { ...d, p256dh: 'short' })).status()).toBe(422);
  expect((await page.request.post('/api/staff/device', { data: { type: 'test', endpoint: d.endpoint } })).status()).toBe(409);
  expect(await (await page.request.post('/api/staff/device', { data: { type: 'here', endpoint: d.endpoint } })).json()).toEqual({ id: null });
  expect((await request.get(`${gateway}/rest/v1/staff_devices`)).ok()).toBe(false);
});

/** A browser that can be written to. The tests have no way to the real push services, so the subscription is made here. */
async function withPush(context: BrowserContext, device: TestDevice, permission = 'granted') {
  if (permission === 'granted') await context.grantPermissions(['notifications']);
  await context.addInitScript(({ endpoint, p256dh, auth, permission }) => {
    Object.defineProperty(Notification, 'permission', { get: () => localStorage.getItem('said') ?? (permission === 'granted' ? 'default' : permission) });
    Notification.requestPermission = async () => { localStorage.setItem('said', permission); return permission as NotificationPermission; };
    const sub = { endpoint, options: {}, toJSON: () => ({ endpoint, keys: { p256dh, auth } }), unsubscribe: async () => { localStorage.removeItem('sub'); return true; } };
    PushManager.prototype.subscribe = async () => { localStorage.setItem('sub', '1'); return sub as unknown as PushSubscription; };
    PushManager.prototype.getSubscription = async () => (localStorage.getItem('sub') ? sub as unknown as PushSubscription : null);
  }, { ...device, private: undefined, permission });
}
const settings = (page: Page) => page.evaluate(() => { location.hash = '#Settings/alerts'; });

test('one tap turns alerts on, and signing out turns them off again', async ({ page, context, request }) => {
  // Somebody of the staff, on their own phone.
  const who = { email: `one-tap-${Date.now()}@example.test`, password: 'first-password' };
  await asOwner(request);
  expect((await request.post('/api/staff/desk', { data: { type: 'account', id: null, name: 'One Tap', ...who, role: 'staff', active: true } })).ok()).toBe(true);
  const device = newDevice(name());
  await withPush(context, device);
  await signIn(page, who);
  const card = page.getByRole('region', { name: 'Alerts' });
  await card.getByRole('button', { name: 'Turn on alerts' }).click();
  await expect(card).toHaveCount(0);
  await expect.poll(() => titles(request, device)).toContain('Alerts are on');

  await settings(page);
  await expect(page.getByText('Alerts are on for this computer')).toBeVisible();
  await page.getByRole('button', { name: 'Send a test' }).click();
  await expect(page.locator('.dk-said')).toHaveText('A test is on its way');
  expect(await titles(request, device)).toContain('This is a test');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  // The desk remembers, and a new password ends them everywhere but here.
  await page.reload();
  await expect(page.getByText('Alerts are on for this computer')).toBeVisible();
  await page.getByRole('link', { name: 'Your sign-in' }).click();
  await page.getByLabel('Password now').fill(who.password);
  await page.getByLabel('New password').fill('second-password');
  const known = page.waitForResponse((r) => r.url().endsWith('/api/staff/device'));
  await page.getByRole('button', { name: 'Change password' }).click();
  await known;
  await settings(page);
  await page.getByRole('button', { name: 'Send a test' }).click();
  await expect.poll(async () => (await titles(request, device)).filter((t) => t === 'This is a test')).toHaveLength(2);

  await page.getByRole('button', { name: 'Sign out' }).click();
  const question = page.getByRole('alertdialog');
  await expect(question).toContainText('Sign out and stop alerts on this computer?');
  await question.getByRole('button', { name: 'Stay signed in' }).click();
  expect(await kept(request, device)).toBe(1);
  await page.getByRole('button', { name: 'Sign out' }).click();
  await question.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
  expect(await kept(request, device)).toBe(0);
  await request.delete(`${rest}/admins?email=eq.${who.email}`, { headers });
});

test('a phone that was taken off the list says so, and can be turned on again', async ({ page, context, request }) => {
  const device = newDevice(name()), old = newDevice(name());
  await withPush(context, device);
  await signIn(page);
  expect((await turnOn(page.request, old)).ok()).toBe(true);
  try {
    await settings(page);
    await expect(page.getByText('Alerts are off on this computer')).toBeVisible();
    await page.getByRole('button', { name: 'Turn on alerts' }).click();
    await expect(page.getByText('Alerts are on for this computer')).toBeVisible();
    // The other phone, somewhere in a drawer.
    const others = page.locator('.dk-team li');
    const before = await others.count();
    const off = page.getByRole('button', { name: 'Turn off on Test phone' });
    await off.last().click();
    await expect(others).toHaveCount(before - 1);

    // Meanwhile somebody turned this one off from another device.
    await turnOff(page.request, device);
    await page.reload();
    await expect(page.getByText('Alerts are off on this computer')).toBeVisible();
    await page.getByRole('button', { name: 'Turn on alerts' }).click();
    await expect(page.getByText('Alerts are on for this computer')).toBeVisible();
    await page.getByRole('button', { name: 'Turn off', exact: true }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Turn off' }).click();
    await expect(page.getByText('Alerts are off on this computer')).toBeVisible();
    expect(await kept(request, device)).toBe(0);
  } finally { for (const d of [device, old]) await turnOff(page.request, d); }
});

test('an iPhone in Safari shows how to put the desk on the Home Screen first', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1' });
  // Safari on an iPhone has none of this until the site is an app.
  await context.addInitScript(() => { delete (window as { PushManager?: unknown }).PushManager; });
  const page = await context.newPage();
  await signIn(page);
  const card = page.getByRole('region', { name: 'Alerts' });
  await expect(card).toContainText('Hear about new orders on this phone.');
  await card.getByRole('link', { name: 'Show me how' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Add to Home Screen' })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  // What is on the Home Screen then is the desk, not the shop.
  const manifest = await (await page.request.get(await page.locator('link[rel=manifest]').getAttribute('href') ?? '')).json();
  expect(manifest).toMatchObject({ start_url: '/admin', scope: '/admin', display: 'standalone' });

  // Whoever does not want it is not asked again.
  await page.evaluate(() => { location.hash = '#Dashboard'; });
  await card.getByRole('button', { name: 'Not here' }).click();
  await expect(card).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.dk-glance')).toBeVisible();
  await expect(card).toHaveCount(0);
  await context.close();
});

test('somebody who said no reads how to change that', async ({ page, context }) => {
  await withPush(context, newDevice(name()), 'denied');
  await signIn(page);
  await settings(page);
  await expect(page.getByText('Alerts are off on this computer')).toBeVisible();
  await expect(page.getByText('it does not ask again')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Turn on alerts' })).toHaveCount(0);
});

test('an alert shows up with the desk closed or open, and a tap opens that order', async ({ page, context, request }) => {
  const device = newDevice(name());
  await withPush(context, device);
  await signIn(page);
  await page.getByRole('region', { name: 'Alerts' }).getByRole('button', { name: 'Turn on alerts' }).click();
  await expect.poll(() => titles(request, device)).toContain('Alerts are on');
  const { slug } = await newProduct(page.request);
  try {
    const { number } = await order(request, slug);
    await expect.poll(() => titles(request, device)).toContain(`New order ${number}`);
    const alert = (await arrived(request, device)).find((a) => a.title.endsWith(number))!;

    // The browser would get it from its push service now. Here the test hands it over.
    const worker = context.serviceWorkers().find((w) => w.url().endsWith('/desk-sw.js')) ?? await context.waitForEvent('serviceworker');
    const cdp = await context.newCDPSession(page);
    const ids: string[] = [];
    cdp.on('ServiceWorker.workerRegistrationUpdated', ({ registrations }) => { for (const r of registrations) if (r.scopeURL.endsWith('/admin')) ids.push(r.registrationId); });
    await cdp.send('ServiceWorker.enable');
    await expect.poll(() => ids.length).toBeGreaterThan(0);
    await cdp.send('ServiceWorker.deliverPushMessage', { origin: new URL(page.url()).origin, registrationId: ids[0], data: JSON.stringify(alert) });
    const shown = () => worker.evaluate(async () => (await (self as unknown as { registration: ServiceWorkerRegistration }).registration.getNotifications()).map((n) => [n.title, n.body, n.tag]));
    await expect.poll(shown).toEqual([[alert.title, alert.body, alert.tag]]);

    // The open desk already has the order, before its own look once a minute.
    await expect(page.locator('.dk-latest a', { hasText: 'Rings Somewhere' }).first()).toBeVisible();
    await worker.evaluate(async () => {
      const [notification] = await (self as unknown as { registration: ServiceWorkerRegistration }).registration.getNotifications();
      const { NotificationEvent } = self as unknown as { NotificationEvent: new (type: string, init: object) => Event };
      self.dispatchEvent(new NotificationEvent('notificationclick', { notification, action: '' }));
    });
    await expect(page).toHaveURL(new RegExp(`/admin#Orders/${number}$`));
    await expect(page.locator('.dk-pane')).toContainText(number);
    await expect.poll(shown).toEqual([]);

    // The shop has one of its own, which only knows the page for when there is no internet. The desk keeps its own, and never goes through that one.
    await page.goto('/');
    await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistration('/'))?.active?.scriptURL.split('/').pop())).toBe('sw.js');
    expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistration('/admin'))?.active?.scriptURL.split('/').pop())).toBe('desk-sw.js');
  } finally { await turnOff(page.request, device); }
});
