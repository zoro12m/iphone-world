import type { Page } from '@playwright/test';
import { addToBag, asOwner, cards, choose, expect, newProduct, phoneNumber, rest, restHeaders, signIn, test } from './helpers';

/** One card, by the address of its product: a new and a pre-owned iPhone can have the same name. */
const cardOf = (page: Page, slug: string) => cards(page).filter({ has: page.locator(`.name a[href="/shop/${slug}"], .name a[href^="/shop/${slug}?"]`) });

test('size, budget and stock are asked of the same phone, and the link opens that one', async ({ page }) => {
  // The iPhone 15 Pro starts at $799, but the one with 512GB costs $999.
  await page.goto('/shop?size=512GB&max=850');
  await expect(cards(page)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Nothing matches that' })).toBeVisible();
  await page.getByRole('button', { name: /^Up to \$1,000: 1 product/ }).click();

  const card = cardOf(page, 'iphone-15-pro');
  await expect(cards(page)).toHaveCount(1);
  await expect(card.locator('.price strong')).toHaveText('$999');
  await expect(card.locator('.about')).toHaveText('512GB');
  await card.locator('.name a').click();
  await expect(page).toHaveURL(/\/shop\/iphone-15-pro\?storage=512GB&colour=/);
  await expect(page.locator('.choice', { hasText: '512GB' }).locator('input')).toBeChecked();
  await expect(page.locator('.buy-price')).toContainText('$999');

  // Without the filters the card says what it said before.
  await page.goBack();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await page.getByLabel('Search products').fill('15 pro');
  await expect(card.locator('.price')).toContainText('$799');
  await expect(card.locator('.name a')).toHaveAttribute('href', '/shop/iphone-15-pro');
});

test('a colour is only found in a size that is there, and what is sold out comes last', async ({ page }) => {
  // The iPhone 14 Pro in purple exists with 256GB, but the last of those is sold.
  await page.goto('/shop?show=new&size=256GB&colour=Purple&stock=1');
  await expect(cards(page)).toHaveCount(0);
  await page.getByRole('button', { name: /^Also what is sold out: 1 product/ }).click();
  await expect(cardOf(page, 'iphone-14-pro')).toContainText('Sold out');
});

test('what is sold out comes last, however cheap it is', async ({ page, browser, baseURL }) => {
  const staff = await browser.newContext({ baseURL });
  await asOwner(staff.request);
  const p = await newProduct(staff.request, { name_en: `iPhone 8 ${crypto.randomUUID().slice(0, 6)}`, price: 1, pieces: [] });
  await staff.close();
  await page.goto('/shop?show=new&sort=low');
  await expect(cards(page).last()).toContainText(p.name_en);
  await expect(cards(page).last()).toContainText('Sold out');
  await expect(cards(page).first()).not.toContainText('Sold out');
});

test('a pre-owned phone that is sold leaves the lists, and its page says so and shows the others', async ({ page, request }) => {
  await page.goto('/shop?show=pre-owned');
  await expect(cards(page).first()).toBeVisible();
  await expect(cardOf(page, 'iphone-11-yellow-pre-owned')).toHaveCount(0);
  await expect(cardOf(page, 'iphone-11-pre-owned')).toHaveCount(1);
  expect(JSON.stringify(await (await request.get('/api/find')).json())).not.toContain('iphone-11-yellow-pre-owned');
  // Somebody who kept the link still learns what became of it.
  await page.goto('/shop/iphone-11-yellow-pre-owned');
  await expect(page.locator('.buy-stock')).toHaveText('Sold');
  await expect(page.locator('.buy-gone')).toHaveText('This phone is sold. There are others to look at.See our other pre-owned iPhones');
  await expect(page.locator('.buy')).not.toContainText('when it is back');
  await expect(page.locator('.add')).toHaveCount(0);
  await page.getByRole('link', { name: 'See our other pre-owned iPhones' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pre-owned iPhones');
});

test('looking for a present leaves your own iPhone alone, unless you say so', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('iw-phone', 'iPhone 15 Pro'));
  await page.goto('/shop?fits=iPhone+16');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('What fits an iPhone 16');
  await expect(page.locator('[data-gift]')).toContainText('Your own iPhone is still iPhone 15 Pro.');
  expect(await page.evaluate(() => localStorage.getItem('iw-phone'))).toBe('iPhone 15 Pro');
  await page.getByRole('button', { name: 'This is my iPhone now' }).click();
  await expect(page.locator('[data-gift]')).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem('iw-phone'))).toBe('iPhone 16');
});

test('an accessory nobody has checked never says that it fits', async ({ page, browser, baseURL }) => {
  const staff = await browser.newContext({ baseURL });
  await asOwner(staff.request);
  const p = await newProduct(staff.request, { fits_all: false, compatible_models: [] });
  await staff.close();
  await page.goto(`/shop/${p.slug}`);
  await expect(page.getByText('We have not checked which iPhones this fits.')).toBeVisible();
  await page.getByRole('tab', { name: 'Specifications' }).click();
  await expect(page.locator('#facts')).toContainText('Not checked yet. Ask us before you order');
  await expect(page.locator('#facts')).not.toContainText('Every iPhone');
  await page.goto('/shop?fits=iPhone+15+Pro');
  await expect(cardOf(page, 'magsafe-charger')).toBeVisible();
  await expect(cardOf(page, p.slug)).toHaveCount(0);
  await expect(page.locator('[data-unsure]')).toContainText('we have not checked which iPhones');
});

test('two pre-owned phones of the same model each show their own facts', async ({ page, browser, baseURL }) => {
  const staff = await browser.newContext({ baseURL });
  await asOwner(staff.request);
  const used = (label: string, price: number, specs: object[]) => newProduct(staff.request, { name_en: `iPhone 13 mini ${label} ${crypto.randomUUID().slice(0, 6)}`, condition: 'used', price, pieces: [{ quantity: 1 }], specs });
  const good = await used('blue', 280, [{ label: 'Battery health', value: '91%' }, { label: 'Marks', value: 'None that we can see' }, { label: 'Repairs and parts', value: 'Nothing replaced' }]);
  const worn = await used('green', 210, [{ label: 'Marks', value: 'A scratch on the back' }]);
  await staff.close();

  await page.goto(`/shop/${good.slug}`);
  const proof = page.locator('.proof');
  await expect(proof).toContainText('Battery health91%');
  await expect(proof).toContainText('Nothing replaced');
  await expect(page.locator('.buy-stock')).toHaveText('In stock, last one');
  await expect(page.getByRole('button', { name: 'One more' })).toHaveCount(0);
  await page.goto(`/shop/${worn.slug}`);
  await expect(proof).toContainText('A scratch on the back');
  await expect(proof).toContainText('We have not written down the battery reading yet.');
  await expect(proof).not.toContainText('%');
});

test('three questions lead to products that fit and stay inside the budget', async ({ page }) => {
  await page.goto('/choose');
  // One question at a time, and nothing goes on without an answer.
  await expect(page.getByText('Question 1 of 3')).toBeVisible();
  const next = page.getByRole('button', { name: 'Next' });
  await expect(next).toBeDisabled();
  await page.getByRole('combobox', { name: /^iPhone/ }).selectOption('iPhone 15 Pro');
  await next.click();
  await expect(page.getByText('Question 2 of 3')).toBeVisible();
  await choose(page, /iPhone/);
  await next.click();
  await page.getByLabel('In dollars').fill('600');
  await page.getByRole('button', { name: 'Show me' }).click();
  const picks = page.locator('.gd-picks').first().locator('> li');
  await expect(picks.first()).toBeVisible();
  const costs = (await picks.locator('strong').allTextContents()).map((t) => Number(t.replace(/[^\d.]/g, '')));
  expect(costs.length).toBeLessThanOrEqual(3);
  expect(Math.max(...costs)).toBeLessThanOrEqual(600);
  await expect(page).toHaveURL(/need=phone&max=600/);

  // Too little for anything: it says from where, and one tap goes there.
  await page.goto('/choose?for=iPhone+15+Pro&need=phone&max=20');
  await expect(page.getByRole('heading', { name: 'Nothing for that much' })).toBeVisible();
  await page.getByRole('button', { name: /^Show me up to/ }).click();
  await expect(picks.first()).toBeVisible();
  await picks.first().locator('a').first().click();
  await expect(page.locator('.buy')).toBeVisible();
});

test('a broken phone is worth something too, and the way to another one keeps the model', async ({ page, request }) => {
  await page.goto('/repair?fix=screen');
  await page.getByLabel('Which phone is it?').selectOption('iPhone 14');
  await expect(page.getByRole('heading', { name: 'Repair it, or put it towards another one?' })).toBeVisible();
  await page.getByRole('link', { name: 'See what you would pay for another iPhone' }).click();
  await expect(page.getByLabel('Your iPhone')).toHaveValue('iPhone 14');

  // What is left to pay is the price less the estimate, and it is called an estimate.
  const wish = page.getByLabel(/^What would you like for it/);
  const label = (await wish.locator('option').nth(1).getAttribute('value'))!;
  await wish.selectOption(label);
  const numbers = async (at: string) => ((await page.locator(at).first().innerText()).match(/\$[\d,]+/g) ?? []).map((t) => Number(t.replace(/[$,]/g, '')));
  await expect(page.locator('.ti-next')).toContainText('Left to pay, about');
  const [low, high] = await numbers('.ti-offer .sr');
  const [price, least, most] = await numbers('.ti-next');
  expect([least, most ?? least]).toEqual([price - high, price - low]);

  const phone = phoneNumber();
  await page.getByLabel('Your name').fill('Test Person');
  await page.getByLabel('Phone number').fill(phone);
  await page.locator('.ti button[type=submit], .ti .btn').last().click();
  await expect(page.getByRole('heading', { name: 'We have your request' })).toBeVisible();
  const number = (await page.locator('.ti-done strong').innerText()).trim();
  expect(await (await request.post('/api/track', { data: { number, phone } })).json()).toMatchObject({ wanted: label, status: 'requested' });
});

test('the people of the shop are not counted as visitors, on the device they use for the desk', async ({ page }) => {
  const sent: string[] = [];
  await page.exposeFunction('heard', (text: string) => { sent.push(text); });
  await page.addInitScript(() => { navigator.sendBeacon = (_, data) => { void (data as Blob).text().then((window as unknown as { heard(text: string): void }).heard); return true; }; });
  await page.goto('/shop/usb-c-cable');
  await expect.poll(() => sent.map((s) => JSON.parse(s).event).sort()).toEqual(['from', 'look', 'visit']);
  await signIn(page);
  await page.evaluate(() => sessionStorage.clear());
  await page.goto('/shop/magsafe-charger');
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => new Promise((done) => { requestIdleCallback(() => setTimeout(done, 100)); }));
  expect(sent).toHaveLength(3);
});

test('a search without an answer and a visit to the bag are counted once, without anybody in it', async ({ page, request }) => {
  const word = `test ${crypto.randomUUID().slice(0, 8).replace(/\d/g, 'x')}`;
  const times = async (label: string) => (await (await request.get(`${rest}/site_counts?event=eq.search_none&label=eq.${encodeURIComponent(label)}`, { headers: restHeaders })).json()).map((r: { times: number }) => r.times);
  // The browser does not show what is in a beacon, so this listens where the page sends it.
  const sent: string[] = [];
  await page.exposeFunction('heard', (text: string) => { sent.push(text); });
  await page.addInitScript(() => {
    const send = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url, data) => { void (data as Blob).text().then((window as unknown as { heard(text: string): void }).heard); return send(url, data); };
  });
  await page.goto('/shop?show=accessories');
  await page.getByLabel('Search products').fill(word);
  await expect.poll(() => times(word)).toEqual([1]);
  // The same words again, and a phone number typed into the wrong box.
  await page.getByLabel('Search products').fill('');
  await page.getByLabel('Search products').fill(word);
  await page.waitForTimeout(1700);
  await page.getByLabel('Search products').fill('70 123 456');
  await expect.poll(() => sent.filter((s) => s.includes('search_none')).length).toBe(2);
  expect(await times(word)).toEqual([1]);
  expect(await times('70 123 456')).toEqual([]);

  await page.goto('/shop/usb-c-cable');
  await addToBag(page);
  await page.goto('/checkout');
  // Reloading at once would take the page away before it tells this test what it sent.
  await expect.poll(() => sent.filter((s) => s.includes('"bag"')).length).toBe(1);
  await page.reload();
  await expect(page.locator('.lines li')).toHaveCount(1);
  await page.waitForTimeout(300);
  expect(sent.filter((s) => s.includes('"bag"'))).toHaveLength(1);
});
