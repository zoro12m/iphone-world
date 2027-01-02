import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { asOwner, expect, newProduct, open, phoneNumber, rest, restHeaders as headers, room, signIn, test } from './helpers';

// What the owner writes about the shop shows on every page, so these run one after the other and when the others are done.
test.describe.configure({ mode: 'serial' });

const empty = async (page: Page, keys: string) => {
  await page.request.delete(`${rest}/settings?key=in.(${keys})`, { headers });
  // Any change a page shows also makes the pages new.
  await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } });
};
const fine = async (page: Page) => expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
const day = (ahead: number) => new Date(Date.now() + ahead * 86_400_000).toLocaleDateString('en-CA', { timeZone: 'Asia/Beirut' });

test('an answer of the owner stands on the help page, where it belongs, in the search and on the home page', async ({ page }) => {
  await page.goto('/help');
  await expect(page.getByText('Can I pay with Whish or OMT?')).toHaveCount(0);
  try {
    await signIn(page);
    await open(page, 'Website');
    await room(page, 'Questions and answers');
    await page.getByRole('button', { name: 'Answer Can I pay with Whish or OMT?' }).click();
    await page.getByRole('button', { name: 'Save: Payment' }).click();
    await expect(page.getByText('Write the answer.')).toBeVisible();
    await page.getByLabel('Your answer').fill('Yes, test answer about Whish.');
    await page.getByLabel('Show it on the home page too').check();
    await page.getByRole('button', { name: 'Save: Payment' }).click();
    await expect(page.getByText('The answer is on the site')).toBeVisible();
    await page.locator('.choice', { hasText: 'Repairs' }).click();
    await page.getByRole('button', { name: 'Write another question' }).click();
    await page.getByLabel('Question', { exact: true }).fill('Do you repair on Sundays?');
    await page.getByLabel('Your answer').fill('Test answer about Sundays.');
    await page.getByRole('button', { name: 'Save: Repairs' }).click();
    await expect(page.getByRole('button', { name: 'Change the answer to Do you repair on Sundays?' })).toBeVisible();
    await fine(page);

    // A link to one answer opens it.
    await page.goto('/help#a-whish');
    await expect(page.getByText('Yes, test answer about Whish.')).toBeVisible();
    await fine(page);
    await page.goto('/repair');
    await page.getByText('Do you repair on Sundays?').click();
    await expect(page.getByText('Test answer about Sundays.')).toBeVisible();
    await expect(page.getByText('Can I pay with Whish or OMT?')).toHaveCount(0);
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Questions people ask' })).toBeVisible();
    await expect(page.getByText('Do you repair on Sundays?')).toHaveCount(0);
    const found = await (await page.request.get('/api/find')).json();
    expect(JSON.stringify(found)).toContain('/help#a-whish');

    const wrong = (x: object) => page.request.post('/api/staff/desk', { data: { type: 'answers', answers: [{ id: 'whish', topic: 'payment', q: 'Can I pay?', a: 'Yes', home: false, ...x }] } });
    for (const x of [{ a: '' }, { a: 'x'.repeat(701) }, { q: 'x' }, { topic: 'else' }, { id: '<b>' }]) expect((await wrong(x)).status(), JSON.stringify(x).slice(0, 40)).toBe(422);
  } finally {
    await empty(page, 'answers');
  }
});

test('the story of the shop, the company and the conditions have a page once they are written', async ({ page }) => {
  // Until then the old addresses lead where something stands.
  await page.goto('/about');
  await expect(page).toHaveURL(/\/contact$/);
  await page.goto('/terms');
  await expect(page).toHaveURL(/\/help$/);
  await expect(page.locator('footer').getByRole('link', { name: 'About us' })).toHaveCount(0);
  try {
    await signIn(page);
    await open(page, 'Website');
    await room(page, 'About the shop');
    await page.getByLabel('Your story').fill('Test story, first line.\nSecond line.');
    await page.getByLabel('Who works here').fill('Test Person, repairs');
    await page.getByRole('button', { name: 'Save the text' }).click();
    await expect(page.getByText('Saved. The site shows it now.')).toBeVisible();
    await page.locator('input[type=file]').setInputFiles('public/share.png');
    await page.getByLabel('What photo 1 shows').fill('Our shop from the street');
    await page.getByRole('button', { name: 'Save the photos' }).click();
    await expect(page.getByText('The photos are on the site')).toBeVisible();
    await open(page, 'Settings');
    await room(page, 'Company and conditions');
    await page.getByLabel('Name and number of the company').fill('Test Company, number 1');
    await page.getByLabel('Conditions of sale').fill('# Orders\nTest condition.');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByText('Saved. The site shows it now.')).toBeVisible();

    await page.goto('/about');
    await expect(page.getByText('Second line.')).toBeVisible();
    await expect(page.getByText('Test Person, repairs')).toBeVisible();
    await expect(page.locator('figure', { hasText: 'Our shop from the street' }).locator('img')).toBeVisible();
    await expect(page.locator('footer')).toContainText('Test Company, number 1');
    await fine(page);
    await page.locator('footer').getByRole('link', { name: 'Conditions of sale' }).click();
    await expect(page.getByRole('heading', { name: 'Orders' })).toBeVisible();
    await expect(page.getByText('Test condition.')).toBeVisible();
    expect(await (await page.request.get('/sitemap.xml')).text()).toContain('/about<');
  } finally {
    await empty(page, 'aboutEn,aboutTeam,aboutPhotos,companyLine,saleTerms');
  }
});

test('a day off says so on the site, and nobody asks for a repair on it', async ({ page, request }) => {
  try {
    await signIn(page);
    await open(page, 'Settings');
    await room(page, 'Days off');
    await page.getByLabel('Closed on').fill(day(3));
    await page.getByLabel('Until (optional)').fill(day(4));
    await page.getByLabel('What for (optional)').fill('Test holiday');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByText('2 days are saved')).toBeVisible();
    await expect(page.locator('.dk-room').getByText('Test holiday')).toHaveCount(2);
    await page.goto('/help');
    await expect(page.getByText('Test holiday').first()).toBeVisible();
    await page.goto('/repair');
    await page.getByLabel('Day you would like').fill(day(3));
    await expect(page.getByText(/We are closed on .* for Test holiday/)).toBeVisible();
    await page.getByLabel('Day you would like').fill(day(5));
    await expect(page.getByText(/We are closed on/)).toHaveCount(0);
    // The server says it too.
    const ask = (date: string) => request.post('/api/repairs', { data: { key: crypto.randomUUID(), name: 'Test Person', phone: phoneNumber(), model: 'iPhone 13', services: ['screen'], details: '', date, time: '' } });
    expect((await ask(day(4))).status()).toBe(400);
    expect((await ask(day(5))).status()).toBe(200);
  } finally {
    await empty(page, 'daysOff');
  }
});

test('the owner changes the order of the home page, hides a part, and gives the banner its days', async ({ page }) => {
  const heads = () => page.locator('main h2').allTextContents();
  try {
    await signIn(page);
    await open(page, 'Website');
    await room(page, 'Order of the page');
    for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Move Repairs up' }).click();
    await expect(page.getByRole('button', { name: 'Move Repairs up' })).toBeDisabled();
    await page.getByRole('checkbox', { name: 'What do you need?' }).uncheck();
    await page.getByRole('button', { name: 'Save the order' }).click();
    await expect(page.getByText('The home page is saved')).toBeVisible();
    await page.goto('/');
    const all = await heads();
    expect(all).not.toContain('What do you need?');
    expect(all.indexOf('Tell us the problem. We tell you the price.')).toBeLessThan(all.indexOf('In the shop today'));
    await fine(page);

    const { products } = await (await page.request.get('/api/staff/desk')).json(), p = products.find((x: { photo: string; active: boolean; stock: number }) => x.photo && x.active && x.stock > 0);
    const put = (from: string, until: string) => page.request.post('/api/staff/desk', { data: { type: 'home_banner', slides: [{ id: p.id, url: '', free: false, row: 0, word: 'Test days', title: '', text: '', from, until }] } });
    expect((await put(day(1), day(2))).ok()).toBe(true);
    await page.goto('/');
    await expect(page.getByText('Test days')).toHaveCount(0);
    await page.goto('/admin#Website/banner');
    await expect(page.getByText(/It shows from/)).toBeVisible();
    expect((await put(day(0), day(0))).ok()).toBe(true);
    await page.goto('/');
    await expect(page.getByText('Test days')).toBeVisible();
    expect((await page.request.post('/api/staff/desk', { data: { type: 'home_parts', parts: [{ key: 'nothing', on: true }] } })).status()).toBe(422);
  } finally {
    await empty(page, 'homeParts,homeBanner');
  }
});

test('the guides read well and lead on', async ({ page }) => {
  await page.goto('/guides');
  const links = await page.locator('.guides a').evaluateAll((list) => list.map((a) => a.getAttribute('href')!));
  expect(links).toHaveLength(5);
  for (const link of links) {
    await page.goto(link);
    await expect(page.locator('ol h2').first()).toBeVisible();
    await expect(page.getByRole('link', { name: /./ }).and(page.locator('a[href^="https://support.apple.com"]')).first()).toBeVisible();
  }
  await fine(page);
  expect((await page.goto('/guides/nothing'))!.status()).toBe(404);
});

test('a way to pay is there once the shop typed it, and says where to send the money', async ({ page }) => {
  await signIn(page);
  const phone = phoneNumber(), code = `FIRST${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
  const save = async (data: object) => expect((await page.request.post('/api/staff/desk', { data })).ok(), JSON.stringify(data)).toBe(true);
  const order = (over: object) => page.request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Pays Before', phone, payment_method: 'pickup', items: [{ slug: 'usb-c-cable', qty: 1 }], expected_total: 15, ...over } });
  try {
    // Nobody can choose a way the shop does not have.
    expect((await order({ pay_how: 'whish' })).status()).toBe(422);
    await open(page, 'Settings');
    await room(page, 'Ways to pay');
    await page.getByLabel('Number for Whish').fill('70 111 222');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByText('Saved').first()).toBeVisible();
    await save({ type: 'settings', warrantyMonthsNew: 12 });
    await save({ type: 'promo', id: null, code, kind: 'percent', value: 10, min_subtotal: 0, max_uses: null, until: null, active: true, first_only: true });
    await page.goto('/shop/usb-c-cable');
    await page.locator('.add').click();
    await expect(page.locator('.add')).toHaveAttribute('data-added', 'true');
    await page.goto('/checkout');
    await page.locator('.choice', { hasText: 'I will pick it up' }).first().click();
    await page.locator('.choice', { hasText: 'Whish' }).click();
    await page.getByLabel('Full name').fill('Pays Before');
    await page.getByLabel('Phone number').fill(phone);
    await fine(page);
    await page.getByRole('button', { name: /Place order/ }).click();
    await expect(page.getByText('70 111 222')).toBeVisible();
    const { orders } = await (await page.request.get('/api/staff/desk')).json(), mine = orders.find((o: { phone: string }) => o.phone.replaceAll(' ', '').endsWith(phone.slice(-8)));
    expect(mine).toMatchObject({ pay_how: 'whish', paid_on: null });
    for (const status of ['confirmed', 'ready', 'delivered']) await page.request.post('/api/staff/desk', { data: { type: 'order', number: mine.number, status } });
    // A year after it was picked up, by the clock of the shop.
    const found = await (await page.request.post('/api/track', { data: { number: mine.number, phone } })).json();
    expect(found.items[0].warranty_until.slice(0, 4)).toBe(String(Number(day(0).slice(0, 4)) + 1));
    // The code was for a first order. This number has one, so it comes off, and the bag says why.
    await page.goto(`/?code=${code}`);
    await page.goto('/shop/usb-c-cable');
    await page.locator('.add').click();
    await expect(page.locator('.add')).toHaveAttribute('data-added', 'true');
    await page.goto('/checkout');
    await page.locator('.choice', { hasText: 'I will pick it up' }).first().click();
    await expect(page.getByText('for your first order')).toBeVisible();
    await page.getByLabel('Full name').fill('Pays Before');
    await page.getByLabel('Phone number').fill(phone);
    await page.getByRole('button', { name: /Place order/ }).click();
    await expect(page.getByText(/first order/).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /Place order/ })).toContainText('$15');
  } finally {
    await page.request.delete(`${rest}/promo_codes?code=eq.${code}`, { headers });
    await empty(page, 'whishNumber,warrantyMonthsNew');
  }
});

test('an offer for many products shows the old prices, and puts them back when it ends', async ({ page, request }) => {
  const word = `Ov${crypto.randomUUID().slice(0, 5)}`;
  await asOwner(request);
  const made = await Promise.all([20, 30].map((price, i) => newProduct(request, { name_en: `${word} ${i}`, price, cost_price: 5 })));
  const now = async () => (await (await request.get(`${rest}/products?name_en=like.${word}*&select=price,compare_at_price&order=price`, { headers })).json()).map((p: { price: number; compare_at_price: number | null }) => [Number(p.price), p.compare_at_price && Number(p.compare_at_price)]);
  try {
    await signIn(page);
    await page.goto('/admin#Products');
    await page.reload();
    await page.getByLabel('Find a product').fill(word);
    await page.getByRole('button', { name: 'Change many prices' }).click();
    const form = page.getByRole('dialog');
    await form.getByRole('radio', { name: 'An offer that ends' }).check();
    await form.getByLabel('How much less').fill('10');
    await form.getByRole('button', { name: 'Start the offer on 2 products' }).click();
    await expect(form.getByText('Choose the last day of the offer.')).toBeVisible();
    await form.getByLabel('Last day').fill(day(3));
    await form.getByLabel('Name of the offer').fill('Test days');
    await form.getByRole('button', { name: 'Start the offer on 2 products' }).click();
    await expect(form).toHaveCount(0);
    expect(await now()).toEqual([[18, 20], [27, 30]]);
    await page.goto(`/shop/${made[0].slug}`);
    await expect(page.locator('main')).toContainText('$18');
    await expect(page.locator('main s, main del').first()).toContainText('$20');
    expect((await request.post('/api/staff/desk', { data: { type: 'sale_end' } })).ok()).toBe(true);
    expect(await now()).toEqual([[20, null], [30, null]]);
  } finally {
    await request.delete(`${rest}/products?name_en=like.${word}*`, { headers });
    await empty(page, 'saleTitle,saleEnds');
  }
});

test('what the shop checks on a pre-owned phone is ticked on each one, and has a page', async ({ page, request }) => {
  await asOwner(request);
  const p = await newProduct(request, { name_en: 'iPhone 13', condition: 'used', price: 300, pieces: [{ quantity: 1 }], specs: [{ label: 'Battery health', value: '90%' }] });
  expect((await request.get('/how-we-check')).status()).toBe(404);
  try {
    await signIn(page);
    await open(page, 'Settings');
    await room(page, 'What you check');
    await page.getByLabel('What you look at').fill('Screen and touch\nFace ID\nAll cameras');
    await page.getByRole('button', { name: 'Save the list' }).click();
    await expect(page.locator('.dk-rooms')).toContainText('Saved');
    await page.goto(`/admin#Products//${p.id}`);
    await page.reload();
    const form = page.getByRole('dialog');
    await form.getByLabel('Screen and touch').check();
    await form.getByLabel('Face ID').check();
    await form.getByRole('button', { name: 'Save product' }).click();
    await expect(form).toHaveCount(0);
    await page.goto(`/shop/${p.slug}`);
    const box = page.locator('main', { hasText: 'We checked' });
    await expect(box).toContainText('Face ID');
    // What nobody ticked is not said to be checked.
    await expect(box).not.toContainText('All cameras');
    await fine(page);
    await page.getByRole('link', { name: 'What we check on every one' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('What we check');
    await expect(page.getByText('All cameras')).toBeVisible();
    await page.setViewportSize({ width: 360, height: 780 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    await fine(page);
  } finally {
    await request.delete(`${rest}/products?id=eq.${p.id}`, { headers });
    await empty(page, 'usedChecks,usedChecksHow');
  }
});

test('a note for the team, a goal, the evening alert and who changed what', async ({ page, browser, baseURL, request }) => {
  await signIn(page);
  try {
    await page.getByRole('button', { name: 'Leave a note for the team' }).click();
    await page.getByLabel('A note for everybody here').fill('The driver comes at four today');
    await page.getByRole('button', { name: 'Show it' }).click();
    await expect(page.locator('.dk-told')).toContainText('The driver comes at four today');
    await fine(page);

    await page.getByRole('link', { name: 'All numbers' }).click();
    const goal = page.locator('.dk-topic', { hasText: 'A goal for the month' });
    await goal.locator('summary').click();
    await goal.getByLabel('Goal in dollars').fill('4000');
    await goal.getByRole('button', { name: 'Save the goal' }).click();
    await expect(goal.locator('summary')).toContainText('$4,000');
    for (const part of await page.locator('.dk-topic').all()) if (!(await part.getAttribute('open').then((v) => v !== null))) await part.locator('summary').click();
    await expect(page.getByRole('heading', { name: 'Where they came from' })).toBeVisible();
    await fine(page);
    await page.setViewportSize({ width: 360, height: 780 });
    // Names what sticks out, so a failure says where to look.
    expect(await page.evaluate(() => (document.documentElement.scrollWidth > innerWidth ? [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1).map((e) => `${e.tagName}.${e.className} ${e.textContent?.slice(0, 60)}`) : []))).toEqual([]);
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, 'Dashboard');
    await expect(page.locator('.dk-goal')).toContainText('of this month’s $4,000');

    await open(page, 'Settings');
    await room(page, 'Who changed what');
    await expect(page.locator('.dk-log > li').first()).toContainText('Goal of the month');
    await expect(page.locator('.dk-log > li').first()).toContainText('Test owner');
    await fine(page);
    await room(page, 'Is everything working?');
    // The line about small photos is there once the job of every 15 minutes has tried it.
    await expect(page.locator('.dk-health li').filter({ hasNotText: 'Small photos made sharp' })).toHaveCount(5);
    await expect(page.locator('.dk-health')).toContainText('No page broke');
    await fine(page);

    // Somebody of the team sees the note, and nothing of what belongs to the owner.
    const who = { email: `w${crypto.randomUUID().slice(0, 8)}@example.test`, password: 'quiet-staff-words' };
    expect((await page.request.post('/api/staff/desk', { data: { type: 'account', id: null, name: 'Sees Little', role: 'staff', active: true, ...who } })).ok()).toBe(true);
    const other = await browser.newContext({ baseURL, extraHTTPHeaders: { 'CF-Connecting-IP': `2001:db8::${crypto.randomUUID().slice(0, 4)}` } });
    expect((await other.request.post('/api/staff/login', { data: who })).ok()).toBe(true);
    const desk = await (await other.request.get('/api/staff/desk')).json();
    expect(desk.house).toEqual({ note: expect.objectContaining({ text: 'The driver comes at four today', by: 'Test owner' }) });
    const [sales, numbers] = [await (await other.request.get('/api/staff/sales?days=7')).json(), await (await other.request.get('/api/staff/numbers?days=7')).json()];
    expect(sales.month).toBeUndefined();
    expect([numbers.people, numbers.stock.cost, numbers.stock.uncosted]).toEqual([undefined, undefined, undefined]);
    expect(JSON.stringify(numbers.stock_days)).not.toContain('cost');
    expect((await other.request.get('/api/staff/log')).status()).toBe(403);
    for (const change of [{ type: 'month_goal', amount: 1 }, { type: 'day_report', at: '21:00' }]) expect((await other.request.post('/api/staff/desk', { data: change })).status()).toBe(403);
    await other.close();

    await open(page, 'Dashboard');
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(page.locator('.dk-told')).toHaveCount(0);
  } finally {
    await empty(page, 'teamNote,monthGoal,dayReport');
  }
});

test('with opening hours the shop says which day an order comes, and when it answers', async ({ page }) => {
  const saved = (data: object) => page.request.post('/api/staff/desk', { data: { type: 'settings', ...data } });
  const at = (iso: string) => page.clock.setFixedTime(new Date(iso));
  try {
    await asOwner(page.request);
    expect((await saved({ hoursEn: 'Monday to Saturday: 9:00 to 19:00' })).ok()).toBe(true);
    // A Friday at noon in Lebanon.
    await at('2027-01-08T10:00:00Z');
    await page.goto('/shop/usb-c-cable');
    await page.locator('#area').selectOption({ label: 'Outside the city' });
    await expect(page.locator('[data-area] p')).toHaveText('$5, 2 to 3 days. Expected Monday or Tuesday');
    await page.locator('.add').click();
    await page.goto('/checkout');
    await expect(page.getByText('Expected Monday or Tuesday')).toBeVisible();
    // At night a question waits until the morning, and the page says so.
    await at('2027-01-08T20:00:00Z');
    await page.goto('/contact');
    await page.getByLabel('Your name').fill('Night Owl');
    await page.getByLabel('Phone number').fill(phoneNumber());
    await page.getByLabel('Your question').fill('Are you awake?');
    await page.getByRole('button', { name: 'Send question' }).click();
    await expect(page.getByText('We are closed now and answer tomorrow from 09:00')).toBeVisible();
    expect(await (await page.request.get('/offline')).text()).toContain('Monday to Saturday: 9:00 to 19:00');
  } finally { await empty(page, 'hoursEn'); }
});

test('words the owner teaches the search count in the list and in the search box', async ({ page }) => {
  const word = `kaf${crypto.randomUUID().slice(0, 6).replace(/\d/g, 'z')}`;
  try {
    await signIn(page);
    await open(page, 'Website');
    await room(page, 'Words of the search');
    const box = page.getByLabel('What they type = what you call it');
    await box.fill('no sign in this line');
    await page.getByRole('button', { name: 'Save the words' }).click();
    await expect(page.getByText('Write each line like this')).toBeVisible();
    await box.fill(`${word}, شاحن = charger`);
    await page.getByRole('button', { name: 'Save the words' }).click();
    await expect(page.getByText('Write each line like this')).toHaveCount(0);
    await fine(page);
    for (const typed of [word, 'شاحن']) {
      await page.goto(`/shop?q=${encodeURIComponent(typed)}`);
      await expect(page.locator('[data-grid] > li:not([data-gone]):visible').filter({ hasText: 'MagSafe charger' })).toHaveCount(1);
    }
    await page.goto('/help');
    await page.getByRole('combobox').first().fill(word);
    await expect(page.getByRole('option', { name: /MagSafe charger/ })).toBeVisible();
  } finally { await empty(page, 'searchWords'); }
});
