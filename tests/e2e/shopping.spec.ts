import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { addPhone, addToBag, asOwner, cards, expect, newProduct, open, phoneNumber, rest, restHeaders as headers, signIn, test } from './helpers';

const fine = async (page: Page) => expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
const day = (ahead: number) => new Date(Date.now() + ahead * 86_400_000).toLocaleDateString('en-CA', { timeZone: 'Asia/Beirut' });

test('every part of the shop has an address of its own, and the old one still works', async ({ page, request }) => {
  await page.goto('/shop/power');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Chargers\s*and cables/);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /\/shop\/power$/);
  const links = () => cards(page).locator('a[href^="/shop/"]').evaluateAll((all: HTMLAnchorElement[]) => [...new Set(all.map((a) => a.pathname))]), power = await links();
  expect(power.length).toBeGreaterThan(1);
  await page.getByRole('radio', { name: /^Cases and protection/ }).check();
  await expect(page).toHaveURL(/\/shop\/case$/);
  await page.getByRole('radio', { name: /^All/ }).first().check();
  await expect(page).toHaveURL(/\/shop$/);
  const all = (await links()).length;
  // A link from before. Other tests add products at the same time, so there can be more by now.
  await page.goto('/shop?show=power');
  await expect.poll(async () => (await links()).length).toBeLessThan(all);
  expect(await links()).toEqual(expect.arrayContaining(power));
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /\/shop\/power$/);
  for (const nothing of ['/shop/all', '/shop/not-a-part']) expect((await request.get(nothing)).status(), nothing).toBe(404);
  // Nothing in the site leads to the old addresses any more.
  for (const from of ['/', '/sitemap.xml', '/llms.txt', '/shop/iphone-15-pro']) expect(await (await request.get(from)).text(), from).not.toContain('?show=');
});

test('a new product never takes the address of a part of the shop', async ({ request }) => {
  await asOwner(request);
  const p = await newProduct(request, { name_en: 'Deals' });
  expect(p.slug).toMatch(/^deals-/);
  expect((await request.get(`/shop/${p.slug}`)).status()).toBe(200);
  await request.post('/api/staff/desk', { data: { type: 'product_archive', id: p.id, on: true } });
});

test('a charger is found by its plug, its power and a price from and up to', async ({ page, request }) => {
  await asOwner(request);
  const mark = crypto.randomUUID().slice(0, 6);
  for (const [name_en, price] of [[`Wall charger 20W USB-C ${mark}`, 18], [`Wall charger 65W USB-C ${mark}`, 45], [`Cable USB-C to Lightning ${mark}`, 12]] as const) await newProduct(request, { name_en, price });
  const left = async (...names: string[]) => { await expect(cards(page)).toHaveCount(names.length); for (const n of names) await expect(cards(page).filter({ hasText: n })).toHaveCount(1); };
  await page.goto(`/shop/power?q=${mark}`);
  await left('20W', '65W', 'Lightning');
  await page.getByRole('checkbox', { name: 'Lightning' }).check();
  await left('Lightning');
  await expect(page).toHaveURL(/plug=Lightning/);
  await page.getByRole('checkbox', { name: 'Lightning' }).uncheck();
  await page.locator('[data-watts]').selectOption({ label: '65W or more' });
  await left('65W');
  await page.reload();
  await left('65W');
  await page.locator('[data-watts]').selectOption('');
  await page.locator('[data-min]').selectOption('20');
  await left('65W');
  await expect(page).toHaveURL(/min=20/);
  // The server draws the same list before any script runs.
  const drawn = await (await request.get(`/shop/power?q=${mark}&min=20`)).text();
  expect([drawn.includes(`65W USB-C ${mark}`), /data-grid[\s\S]*20W USB-C [0-9a-f]{6}[\s\S]*<\/ul>/.test(drawn.split('data-grid')[1]?.split('</ul>')[0] ?? '')]).toEqual([true, false]);
});

test('words that only stand in a description find it, and a thing is never found by what comes with it', async ({ page, request }) => {
  await asOwner(request);
  const word = `zorb${crypto.randomUUID().slice(0, 6).replace(/\d/g, 'q')}`;
  const p = await newProduct(request, { description_en: `Made of ${word}. It comes in a case.` });
  await page.goto(`/shop?q=${word}`);
  await expect(cards(page)).toHaveCount(1);
  await expect(cards(page).first()).toContainText(p.name_en);
});

test('the search box remembers what somebody looked for, on this device only, until they clear it', async ({ page }) => {
  await page.goto('/help');
  const box = page.getByRole('combobox').first();
  await box.fill('magsafe');
  const answer = page.getByRole('option').first();
  await expect(answer.locator('mark').first()).toHaveText(/magsafe/i);
  await answer.click();
  await expect(page).toHaveURL(/\/shop\/magsafe-charger/);
  await page.goto('/help');
  await box.focus();
  await page.getByRole('button', { name: 'magsafe', exact: true }).click();
  await expect(box).toHaveValue('magsafe');
  await expect(page.getByRole('option').first()).toBeVisible();
  await box.fill('');
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(page.getByText('You looked for')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('iw-asked'))).toBeNull();
  // The number of somebody is no search worth keeping.
  await box.fill('70 123 456');
  await box.press('Enter');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('iw-asked'))).toBeNull();
});

test('a bag goes to somebody else as a link, and goes into their bag only with their tap', async ({ page, browser, baseURL, request }) => {
  await addPhone(page);
  await page.goto('/checkout');
  await page.evaluate(() => { Object.assign(navigator, { share: undefined }); Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t: string) => { (window as unknown as { copied: string }).copied = t; } } }); });
  await page.getByRole('button', { name: 'Send this bag to somebody' }).click();
  await expect(page.getByText('Link copied')).toBeVisible();
  const link = await page.evaluate(() => (window as unknown as { copied: string }).copied);
  expect(link).toContain('#bag=iphone-15-pro~512GB~');
  const other = await browser.newContext({ baseURL, serviceWorkers: 'block' }), friend = await other.newPage();
  try {
    await friend.goto(`/checkout${new URL(link).hash}`);
    const sent = friend.locator('.co-sent');
    await expect(sent).toContainText('iPhone 15 Pro, 512GB');
    await fine(friend);
    expect(await friend.evaluate(() => localStorage.getItem('iw-bag'))).toBeNull();
    await sent.getByRole('button', { name: 'Put it in my bag' }).click();
    await expect(friend.locator('.lines')).toContainText('iPhone 15 Pro');
    await expect(friend).toHaveURL(/\/checkout$/);
    await expect(sent).toHaveCount(0);
    // Somebody with a bag of their own can also say no.
    await friend.goto('/checkout?again#bag=usb-c-cable~~~2,gone-for-long~~~1');
    await expect(sent).toContainText('2 x USB-C');
    await expect(sent).toContainText('One more thing in it is sold.');
    await sent.getByRole('button', { name: 'No thanks' }).click();
    await expect(friend.locator('.lines > li')).toHaveCount(1);
  } finally { await other.close(); }
  // The shop says what it has, whatever the link claims.
  const answer = await (await request.post('/api/bag', { data: { items: [{ slug: 'usb-c-cable', qty: 10 }, { slug: 'iphone-15-pro', qty: 1, storage: '9TB', color: 'Blue titanium' }] } })).json();
  expect([answer.lines.length, answer.gone, answer.lines[0].price, JSON.stringify(answer).includes('cost')]).toEqual([1, 1, 15, false]);
  expect((await request.post('/api/bag', { data: { items: [{ slug: 'x', qty: 99 }] } })).status()).toBe(422);
});

test('the delivery area is chosen once, on a product, and is there in the bag', async ({ page }) => {
  await page.goto('/shop/usb-c-cable');
  await page.locator('#area').selectOption({ label: 'Outside the city' });
  await expect(page.locator('[data-area] p')).toContainText('$5, 2 to 3 days');
  await fine(page);
  await addToBag(page);
  await page.goto('/checkout');
  await expect(page.getByRole('radio', { name: /Outside the city/ })).toBeChecked();
  await expect(page.locator('.co-sum')).toContainText('$5');
  await page.goto('/shop/magsafe-charger');
  await expect(page.locator('#area').locator('option:checked')).toHaveText('Outside the city');
});

test('a phone says what their own iPhone takes off, and the trade-in page shows newer ones with what is left to pay', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('iw-phone', 'iPhone 13'));
  await page.goto('/shop/iphone-15-pro');
  const link = page.getByRole('link', { name: /^Your iPhone 13 takes off up to \$\d/ });
  await link.click();
  await expect(page).toHaveURL(/\/trade-in\?model=iPhone\+13&for=iPhone\+15\+Pro/);
  await expect(page.locator('form [name=model]')).toHaveValue('iPhone 13');
  await page.goto('/trade-in');
  await expect(page.getByText('With your phone you pay about')).toHaveCount(0);
  await page.getByRole('radio', { name: /^Good/ }).check();
  const ideas = page.locator('.ti-ideas li');
  await expect(ideas.first()).toBeVisible();
  expect((await ideas.allInnerTexts()).filter((t) => /iPhone (11|12|13 mini)\b|iPhone 13( pre-owned)?,/.test(t))).toEqual([]);
  await ideas.first().getByRole('button').click();
  await expect(page.getByText('Left to pay, about')).toBeVisible();
  await fine(page);
});

test('an offer for a phone has a last day, and the phone goes from there into the shop', async ({ page, browser, baseURL }) => {
  const phone = phoneNumber();
  const { number } = await (await page.request.post('/api/trade-ins', { data: { key: crypto.randomUUID(), name: 'Offer Until', phone, model: 'iPhone 13', storage: '128GB', condition: 'good', battery: '' } })).json();
  await signIn(page);
  expect((await page.request.post('/api/staff/desk', { data: { type: 'trade_in', number, status: 'offered', amount: 150 } })).ok()).toBe(true);
  await page.goto(`/admin#Trade-ins/${number}`);
  await page.reload();
  await page.getByRole('button', { name: 'Last day of the offer and reminder' }).click();
  await page.getByLabel('The offer stands until').fill(day(1));
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.locator('.dk-about')).toContainText('The offer stands until');
  await expect(page.getByRole('link', { name: 'WhatsApp', exact: true })).toHaveAttribute('href', /This%20offer%20stands%20until/);
  await open(page, 'Dashboard');
  await expect(page.locator('.dk-todo')).toContainText(/offers? for (a phone ends|phones end) soon/);
  const row = async (data?: object) => (await (await page.request.fetch(`${rest}/trade_in_requests?number=eq.${number}`, { headers, ...(data ? { method: 'PATCH', data } : {}) })).json())[0];
  const { link_key } = await row();
  const other = await browser.newContext({ baseURL, serviceWorkers: 'block' }), customer = await other.newPage();
  try {
    await customer.goto(`/track?ref=${number}&key=${link_key}`);
    await expect(customer.locator('.journey')).toContainText('Until');
    await expect(customer.getByRole('button', { name: 'Yes, I take it' })).toBeVisible();
    // The day is over: the page does not ask any more, and an answer that still comes is refused.
    await row({ offer_until: day(-1) });
    await customer.reload();
    await expect(customer.locator('.journey')).toContainText('Ask us for a new one');
    await expect(customer.getByRole('button', { name: 'Yes, I take it' })).toHaveCount(0);
    expect((await customer.request.post('/api/answer', { data: { number, phone: null, key: link_key, answer: 'yes', amount: 150 } })).ok()).toBe(false);
  } finally { await other.close(); }
  await page.request.post('/api/staff/desk', { data: { type: 'trade_in', number, status: 'completed', amount: 150 } });
  await page.goto(`/admin#Trade-ins/${number}`);
  await page.reload();
  await page.emulateMedia({ media: 'print' });
  for (const line of ['Phone we bought', 'Number of the phone (IMEI)', 'Signature of the seller']) await expect(page.getByText(line).first()).toBeVisible();
  await page.emulateMedia({ media: 'screen' });
  await expect(page.getByText('Signature of the seller')).toBeHidden();
  await page.getByRole('link', { name: 'Sell it in the shop' }).click();
  const form = page.getByRole('dialog', { name: 'Add a product' });
  await expect(form.getByLabel('Name', { exact: true })).toHaveValue('iPhone 13');
  await expect(form.getByLabel('Your cost (private)')).toHaveValue('150');
  await fine(page);
});

test('a question says what it is about, and reaches the desk with the order it belongs to', async ({ page }) => {
  await page.goto('/contact?ref=IW-ABC234');
  await expect(page.getByLabel('What is it about?')).toHaveValue('an order or a repair');
  await expect(page.getByLabel('Its reference (optional)')).toHaveValue('IW-ABC234');
  const name = `Asks ${crypto.randomUUID().slice(0, 6)}`;
  await page.getByLabel('Your name').fill(name);
  await page.getByLabel('Phone number').fill(phoneNumber());
  await page.getByLabel('Your question').fill('Where is it just now?');
  await fine(page);
  await page.getByRole('button', { name: 'Send question' }).click();
  await expect(page.getByText('We have your question.')).toBeVisible();
  await signIn(page);
  await open(page, 'Messages');
  const message = page.locator('.dk-msgs li', { hasText: name });
  await expect(message).toContainText('About an order or a repair');
  await expect(message.getByRole('link', { name: 'IW-ABC234' })).toBeVisible();
  // A reference nobody can have is left out, and the question still arrives.
  const odd = await page.request.post('/api/messages', { data: { name, phone: phoneNumber(), body: 'Something else here', topic: '', ref: 'DROP TABLE' } });
  expect(odd.ok()).toBe(true);
  expect((await page.request.post('/api/messages', { data: { name, phone: phoneNumber(), body: 'Something else here', topic: 'my own words' } })).status()).toBe(422);
});

test.describe('without internet', () => {
  test.use({ serviceWorkers: 'allow' });
  test('a page of the shop says so with the phone number, and the desk is left alone', async ({ page, context }) => {
    await page.goto('/help');
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.goto('/contact');
    await context.setOffline(true);
    await page.goto('/shop/usb-c-cable');
    await expect(page.getByRole('heading', { name: 'No internet just now' })).toBeVisible();
    await expect(page).toHaveURL(/\/shop\/usb-c-cable$/);
    await expect(page.goto('/admin')).rejects.toThrow(/ERR_INTERNET_DISCONNECTED/);
    await context.setOffline(false);
    await page.goto('/shop/usb-c-cable');
    await expect(page.locator('.buy')).toBeVisible();
    // Only that one page is kept.
    expect(await page.evaluate(async () => { const all = []; for (const name of await caches.keys()) all.push(...(await (await caches.open(name)).keys()).map((r) => new URL(r.url).pathname)); return all; })).toEqual(['/offline']);
  });
});

test('the next page is fetched while somebody rests on its link, and only pages that are the same for everybody', async ({ page }) => {
  const early: string[] = [];
  page.context().on('request', (r) => { if (r.headers()['sec-purpose']?.includes('prefetch')) early.push(new URL(r.url()).pathname); });
  await page.goto('/help');
  const rules = JSON.parse((await page.locator('script[type=speculationrules]').textContent())!);
  expect(rules.prefetch[0].where.and[1].not.href_matches).toEqual(expect.arrayContaining(['/admin*', '/api/*', '/checkout*']));
  // The policy of the site lets the browser read them: a refusal would be a problem on the page, and fail the test.
  await page.goto('/admin');
  await expect(page.locator('script[type=speculationrules]')).toHaveCount(0);
  expect(early.filter((p) => /^\/(admin|api|checkout|account|track)/.test(p))).toEqual([]);
});

test('no page grows heavy without anybody noticing', async ({ page }) => {
  // What the code, the styles and the letters of a page weigh, unpacked. Photos are not in it. When a page really needs more, this number goes up on purpose.
  for (const [path, most] of [['/', 250], ['/shop', 240], ['/shop/iphone-15-pro', 250], ['/checkout', 270]] as const) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const kb = await page.evaluate(() => Math.round(performance.getEntriesByType('resource').filter((r) => /\.(js|css|woff2)$/.test(new URL(r.name).pathname)).reduce((n, r) => n + (r as PerformanceResourceTiming).decodedBodySize, 0) / 1024));
    expect(kb, path).toBeLessThan(most);
  }
});
