import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import { addPhone, addToBag, asOwner, cards, choose, expect, fillCheckout, newProduct, phoneNumber, rest, restHeaders, test } from './helpers';

test('buy a phone, watch it leave, then track it', async ({ page }) => {
  const phone = phoneNumber();
  await addPhone(page);
  await page.goto('/shop/snake-texture-case');
  await addToBag(page);
  await page.goto('/checkout');
  await expect(page.locator('.lines li')).toHaveCount(2);
  await page.getByRole('button', { name: 'One more Snake-texture case' }).click();
  await expect(page.locator('.sum dd')).toHaveText('$1,057');

  // Everything that is missing shows at once.
  await page.locator('.cargo').click();
  await expect(page.locator('.co .error')).toHaveCount(5);
  await expect(page.getByLabel('Full name')).toHaveAttribute('aria-invalid', 'true');

  await fillCheckout(page, phone);
  // An error leaves as soon as its field is right.
  await expect(page.locator('.co .error')).toHaveCount(0);
  await expect(page.locator('.sum dd')).toHaveText('$1,060');
  await page.locator('.cargo').click();
  await expect(page.locator('.truck')).toHaveAttribute('data-phase', 'loading');
  await expect(page.locator('.truck')).toHaveAttribute('data-phase', 'leaving');
  // The very first frame of the confirmation is already at its top.
  await page.evaluate(() => scrollTo(0, 200));
  const thanks = page.getByRole('heading', { name: 'We have your order' });
  const firstFrame = page.evaluate(() => new Promise<number>((done) => {
    const look = () => (document.querySelector('.co.done') ? done(scrollY) : requestAnimationFrame(look));
    look();
  }));
  expect(await firstFrame).toBe(0);
  await expect(thanks).toBeVisible();
  await expect(thanks).toBeFocused();
  const number = (await page.locator('.slip-no').textContent())!;
  expect(number).toMatch(/^IW-[A-Z0-9]{6}$/);

  await page.getByRole('link', { name: 'Track this order' }).click();
  // Their own link opens it at once. The reference and the number still do, for whoever lost the link.
  await expect(page.locator('.journey h2')).toHaveText('Order received');
  await page.getByRole('button', { name: 'Look up another one' }).click();
  await page.getByLabel('Reference').fill(number);
  await page.getByLabel('Phone number you gave us').fill(`+961 ${phone}`);
  await page.getByRole('button', { name: 'Find it' }).click();
  await expect(page.locator('.journey h2')).toHaveText('Order received');
  // Tracking explains the total: what each thing cost, and what the delivery was.
  await expect(page.locator('.journey dl')).toContainText('$999');
  await expect(page.locator('.journey dl')).toContainText('2 × Snake-texture case $58');
  await expect(page.locator('.journey dl')).toContainText('Delivery$3');
  await expect(page.locator('.journey dl')).toContainText('To pay in cash$1,060');
  await page.goto('/checkout');
  await expect(page.getByRole('heading', { name: 'Your bag is empty' })).toBeVisible();
});

test('choosing a colour shows its photo, and the amount goes into the bag', async ({ page }) => {
  await page.goto('/shop/iphone-15-pro');
  await page.locator('.swatch').nth(1).click();
  await expect(page.locator('[data-photo][data-on=true]')).toHaveAttribute('data-color', 'Black titanium');
  await page.getByRole('button', { name: 'One more' }).click();
  await addToBag(page);
  await page.goto('/shop?show=accessories&q=magsafe');
  const card = page.locator('[data-grid] > li', { hasText: 'MagSafe charger' });
  await card.getByRole('button').click();
  await expect(card.getByRole('button')).toContainText('In your bag');
  await expect(page.locator('[data-bag-count]:visible')).toHaveText('3');
  await page.goto('/checkout');
  await expect(page.locator('.lines')).toContainText('Black titanium');
  await expect(page.locator('.lines img')).toHaveCount(2);
});

test('a tap before the page has finished loading is not lost', async ({ page }) => {
  // Holds back every script that makes the product buttons work, like a slow connection does.
  let release = () => {};
  const slow = new Promise<void>((done) => { release = done; });
  await page.route(/_astro\/(Buy|preact|client|hooks|jsx)[^/]*\.js/, async (route) => { await slow; await route.continue(); });
  await page.goto('/shop/iphone-15-pro', { waitUntil: 'commit' });
  await expect(page.locator('astro-island[ssr]').filter({ has: page.locator('.add') })).toHaveCount(1);
  await page.waitForTimeout(400);
  await page.locator('.choice', { hasText: '512GB' }).click();
  await page.locator('.add').click();
  await expect(page.locator('.add')).toHaveAttribute('data-added', 'false');
  release();
  await expect(page.locator('.add')).toHaveAttribute('data-added', 'true');
  await expect(page.locator('.buy-price')).toContainText('$999');
  await expect(page.locator('[data-bag-count]:visible')).toHaveText('1');
});

test('a tap in the very moment the page gets ready does not overtake the size that was chosen before', async ({ page }) => {
  let release = () => {};
  const slow = new Promise<void>((done) => { release = done; });
  await page.route(/_astro\/(Buy|preact|client|hooks|jsx)[^/]*\.js/, async (route) => { await slow; await route.continue(); });
  // The next thing the browser does after the buttons work is this tap. A message comes before every timer.
  await page.addInitScript(() => document.addEventListener('astro:hydrate', (e) => {
    const add = (e.target as Element).querySelector<HTMLElement>('.add');
    if (!add) return;
    const next = new MessageChannel();
    next.port1.onmessage = () => add.click();
    next.port2.postMessage('');
  }, true));
  await page.goto('/shop/iphone-15-pro', { waitUntil: 'commit' });
  await expect(page.locator('astro-island[ssr]').filter({ has: page.locator('.add') })).toHaveCount(1);
  await page.waitForTimeout(400);
  await page.locator('.choice', { hasText: '512GB' }).click();
  release();
  await expect(page.locator('.add')).toHaveAttribute('data-added', 'true');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('iw-bag')!).map((l: { storage: string; price: number }) => [l.storage, l.price]))).toEqual([['512GB', 999]]);
});

test('a lost reply never makes a second order', async ({ page, request }) => {
  const phone = phoneNumber();
  await addPhone(page, 'iphone-16-pro', '256GB');
  await page.goto('/checkout');
  await fillCheckout(page, phone);
  const numbers: string[] = [];
  let first = true;
  await page.route('**/api/orders', async (route) => {
    const reply = await route.fetch();
    numbers.push((await reply.json()).number);
    // The shop received the order, but the customer's connection dropped before the answer.
    if (first) { first = false; return route.abort(); }
    return route.fulfill({ response: reply });
  });
  await page.locator('.cargo').click();
  await expect(page.locator('.notice.bad')).toContainText('There is no connection just now');
  await expect(page.locator('.truck')).toHaveAttribute('data-phase', 'ready');
  await page.locator('.cargo').click();
  await expect(page.getByRole('heading', { name: 'We have your order' })).toBeVisible();
  expect(numbers).toHaveLength(2);
  expect(numbers[0]).toBe(numbers[1]);
  expect((await request.post('/api/track', { data: { number: numbers[0], phone } })).status()).toBe(200);
});

test('prices come from the server, not from the browser', async ({ page }) => {
  await addPhone(page, 'iphone-15-pro', '256GB');
  await page.evaluate(() => {
    const bag = JSON.parse(localStorage.getItem('iw-bag')!);
    bag[0].price = 1;
    localStorage.setItem('iw-bag', JSON.stringify(bag));
  });
  await page.goto('/checkout');
  await expect(page.locator('.sum dd')).toHaveText('$799');
});

test('promo codes', async ({ page }) => {
  await addPhone(page, 'iphone-15-pro', '256GB');
  await page.goto('/checkout');
  await choose(page, 'I will pick it up');
  await page.getByRole('button', { name: 'I have a promo code' }).click();
  await page.getByLabel('Promo code').fill('nope');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.locator('.promo .error')).toContainText('not valid');
  await page.getByLabel('Promo code').fill('test10');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.locator('.promo-on')).toContainText('TEST10 applied.');
  await expect(page.locator('.sum dd')).toHaveText('$719.10');
  await page.getByRole('button', { name: 'Take the code off' }).click();
  await expect(page.locator('.sum dd')).toHaveText('$799');
});

test('a sold-out product offers a reminder instead of a button', async ({ page, browser, baseURL }) => {
  const staff = await browser.newContext({ baseURL });
  await asOwner(staff.request);
  const p = await newProduct(staff.request, { pieces: [] });
  await staff.close();
  await page.goto(`/shop/${p.slug}`);
  await expect(page.locator('.add')).toHaveCount(0);
  await page.getByLabel('Phone number').fill(phoneNumber());
  await page.getByRole('button', { name: 'Tell me when it is back' }).click();
  await expect(page.locator('.notice.good')).toContainText('We will message you');
});

test('delivery never looks free when no delivery areas are set', async ({ page }) => {
  await addPhone(page);
  // The same page as a shop that has not entered its delivery areas yet.
  await page.route('**/checkout', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/(&quot;zones&quot;:\[1,\[).*?(\]\],&quot;freeOver)/, '$1$2');
    await route.fulfill({ response, body });
  });
  await page.goto('/checkout');
  const total = page.locator('.co-sum dl');
  await expect(total).toContainText('We tell you by phone');
  await expect(total).toContainText('Before delivery');
  await expect(total).not.toContainText('$0');
  await choose(page, 'I will pick it up');
  await expect(total).toContainText('You pay at the shop');
});

test('a colour that is gone in one size says so, and shows what is there', async ({ page, isMobile }) => {
  await page.goto('/shop/iphone-15-pro');
  await page.locator('.swatch').nth(2).click();
  const big = page.locator('.choice', { hasText: '512GB' });
  await expect(big).toContainText('Sold out');
  await expect(page.locator('.buy-stock')).toHaveText('In stock, last one');
  // There is only one, so there is nothing to add up.
  await expect(page.getByRole('button', { name: 'One more' })).toHaveCount(0);

  await big.click();
  await expect(page.locator('.add')).toHaveCount(0);
  await expect(page.locator('.buy-alert')).toContainText('512GB, Natural titanium is sold out.');
  expect((await new AxeBuilder({ page }).include('.buy').analyze()).violations).toEqual([]);
  const sent = page.waitForRequest('**/api/stock-alerts');
  await page.getByLabel('Phone number').fill(phoneNumber());
  await page.getByRole('button', { name: 'Tell me when it is back' }).click();
  expect((await sent).postDataJSON()).toMatchObject({ storage: '512GB', color: 'Natural titanium' });
  await expect(page.locator('.notice.good')).toContainText('We will message you');

  await page.getByRole('button', { name: '512GB, Blue titanium' }).click();
  await expect(page.locator('.buy-price')).toContainText('$999');
  await expect(page.locator('[data-photo][data-on=true]')).toHaveAttribute('data-color', 'Blue titanium');
  await expect(page.locator('.add')).toBeVisible();

  // The list of the shop knows it too: nobody finds a size there that is not in stock.
  if (isMobile) return;
  await page.goto('/shop?stock=1');
  await page.getByRole('checkbox', { name: '512GB' }).check();
  await expect(cards(page)).toHaveCount(2);
});

test('a bag with more than there is puts itself right, and says so', async ({ page }) => {
  await page.goto('/shop/iphone-15-pro');
  await page.locator('.swatch').nth(2).click();
  await page.locator('.add').click();
  await page.evaluate(() => {
    const bag = JSON.parse(localStorage.getItem('iw-bag')!);
    bag[0].qty = 3;
    delete bag[0].most;
    localStorage.setItem('iw-bag', JSON.stringify(bag));
  });
  await page.goto('/checkout');
  await expect(page.getByText('We have only 1 of iPhone 15 Pro, 256GB, Natural titanium, so that is what is in your bag now.')).toBeVisible();
  await expect(page.locator('.lines .qty > span')).toHaveText('Quantity 1');
  await expect(page.getByRole('button', { name: /^One more/ })).toBeDisabled();
  await expect(page.locator('.sum dd')).toHaveText('$799');
  await expect(page.locator('[data-bag-count]:visible')).toHaveText('1');
});

test.describe('nobody can take more than there are', () => {
  const taps = async (button: Locator, times: number) => { for (let i = 0; i < times; i++) await button.click(); };
  const inBag = (page: Page) => page.evaluate(() => (JSON.parse(localStorage.getItem('iw-bag') ?? '[]') as { qty: number }[]).map((l) => l.qty));
  let one: Awaited<ReturnType<typeof newProduct>>, three: typeof one, word = '';
  test.beforeEach(async ({ page }) => {
    await asOwner(page.request);
    word = crypto.randomUUID().slice(0, 8);
    one = await newProduct(page.request, { name_en: `Test case ${word} one`, pieces: [{ quantity: 1 }], best_seller: true });
    three = await newProduct(page.request, { name_en: `Test case ${word} three`, pieces: [{ quantity: 3 }] });
  });

  test('on a card of the shop', async ({ page }) => {
    await page.goto(`/shop?q=${word}`);
    const button = (name: string) => page.locator('[data-grid] > li', { hasText: name }).getByRole('button');
    await taps(button(one.name_en), 4);
    await taps(button(three.name_en), 5);
    expect(await inBag(page)).toEqual([1, 3]);
    // It stays on "In your bag" when that is all there is, also on the next visit, and then it leads to the bag.
    await page.waitForTimeout(2600);
    await expect(button(one.name_en)).toContainText('In your bag');
    await page.reload();
    await expect(button(three.name_en)).toContainText('In your bag');
    await button(one.name_en).click();
    await expect(page).toHaveURL('/checkout');
    await expect(page.locator('.lines > li')).toHaveCount(2);
  });

  test('on the page of a product', async ({ page }) => {
    await page.goto(`/shop/${three.slug}`);
    await page.getByRole('button', { name: 'One more' }).click();
    await addToBag(page);
    // Two of three are in the bag, so there is nothing left to count.
    await expect(page.getByRole('group', { name: 'Quantity' })).toHaveCount(0);
    await taps(page.locator('.add'), 3);
    expect(await inBag(page)).toEqual([3]);
    await expect(page.getByText('We have 3 of these, and all of them are in your bag.')).toBeVisible();
    await page.goto(`/shop/${one.slug}`);
    await taps(page.locator('.add'), 4);
    await expect(page.getByText('This is the only one we have, and it is in your bag.')).toBeVisible();
    expect(await inBag(page)).toEqual([3, 1]);
  });

  test('in the bag, also before the shop has answered', async ({ page }) => {
    await page.goto(`/shop/${three.slug}`);
    await addToBag(page);
    await page.route('**/api/quote', () => {});
    await page.goto('/checkout');
    const more = page.getByRole('button', { name: /^One more/ });
    await taps(more, 2);
    await expect(more).toBeDisabled();
    expect(await inBag(page)).toEqual([3]);
  });

  test('in an order staff write down', async ({ page }) => {
    await page.goto('/admin#Orders');
    await page.getByRole('button', { name: 'New order' }).click();
    const box = page.locator('.dk-move');
    for (let i = 0; i < 2; i++) {
      await box.getByLabel('What do they want?').fill(one.name_en);
      await box.locator('.dk-search li button').first().click();
    }
    // The same one twice is one line, and it says at once that there are not two.
    await expect(box.locator('.dk-lines > li')).toHaveCount(1);
    await expect(box.getByText('You have only 1 in stock.')).toBeVisible();
    await box.getByRole('button', { name: 'Save the order' }).click();
    await expect(box.getByText(`${one.name_en}: You have only 1 in stock.`)).toBeVisible();
    await box.getByLabel(`How many ${one.name_en}?`).fill('1');
    await expect(box.getByText('You have only 1 in stock.')).toHaveCount(0);
  });
});

test('when the prices cannot be checked, the total is called an estimate, and one tap tries again', async ({ page }) => {
  await addPhone(page, 'iphone-15-pro', '256GB');
  let down = true;
  await page.route('**/api/quote', (route) => (down ? route.abort() : route.continue()));
  await page.goto('/checkout');
  await expect(page.locator('.co-check')).toContainText('this is an estimate');
  await expect(page.locator('.sum')).toHaveText('About$799');
  await expect(page.locator('.lines li')).toHaveCount(1);
  down = false;
  await page.getByRole('button', { name: 'Check again' }).click();
  await expect(page.locator('.co-check')).toHaveCount(0);
  await expect(page.locator('.sum dt')).not.toHaveText('About');
});

test('a total that grows in the moment of the tap is asked about first', async ({ page, browser, baseURL }) => {
  const staff = await browser.newContext({ baseURL });
  await asOwner(staff.request);
  const p = await newProduct(staff.request);
  await page.goto(`/shop/${p.slug}`);
  await addToBag(page);
  let answer = () => {};
  const held = new Promise<void>((go) => { answer = go; });
  await page.route('**/api/quote', async (route) => { await held; await route.continue(); });
  await page.goto('/checkout');
  await choose(page, 'I will pick it up');
  await page.getByLabel('Full name').fill('Test Person');
  await page.getByLabel('Phone number').fill(phoneNumber());
  await expect(page.locator('.sum dd')).toHaveText('$20');
  expect((await staff.request.patch(`${rest}/products?id=eq.${p.id}`, { headers: restHeaders, data: { price: 26 } })).ok()).toBe(true);
  // The finger is on its way while the new total arrives: nobody can have read it.
  await page.evaluate(() => new MutationObserver((_, o) => { if (document.querySelector('.sum dd')?.textContent === '$26') { o.disconnect(); document.querySelector<HTMLElement>('.cargo')!.click(); } }).observe(document.body, { subtree: true, childList: true, characterData: true }));
  answer();
  await expect(page.locator('.notice.bad')).toContainText('The total is now $26');
  await expect(page.getByRole('heading', { name: 'We have your order' })).toHaveCount(0);
  await page.waitForTimeout(1000);
  await page.locator('.cargo').click();
  await expect(page.getByRole('heading', { name: 'We have your order' })).toBeVisible();
  await staff.close();
});

test('a price that changes while somebody orders is asked about before anything is ordered', async ({ page, browser, baseURL }) => {
  const staff = await browser.newContext({ baseURL });
  await asOwner(staff.request);
  const p = await newProduct(staff.request);
  await page.goto(`/shop/${p.slug}`);
  await addToBag(page);
  await page.goto('/checkout');
  await choose(page, 'I will pick it up');
  await page.getByLabel('Full name').fill('Test Person');
  await page.getByLabel('Phone number').fill(phoneNumber());
  await expect(page.locator('.sum dd')).toHaveText('$20');
  expect((await staff.request.patch(`${rest}/products?id=eq.${p.id}`, { headers: restHeaders, data: { price: 26 } })).ok()).toBe(true);
  await page.locator('.cargo').click();
  await expect(page.locator('.notice.bad')).toContainText('The total is now $26');
  await expect(page.locator('.sum dd')).toHaveText('$26');
  await expect(page.locator('.lines')).toContainText('Now $26. It was $20 when you added it.');
  await expect(page.getByRole('heading', { name: 'We have your order' })).toHaveCount(0);
  // Seen and agreed, so the second time it goes through. Not within the same second: that is only the other half of a double tap.
  await page.waitForTimeout(1000);
  await page.locator('.cargo').click();
  await expect(page.getByRole('heading', { name: 'We have your order' })).toBeVisible();
  await staff.close();
});
