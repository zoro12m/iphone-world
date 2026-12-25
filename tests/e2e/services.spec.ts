import { cards, choose, expect, phoneNumber, test } from './helpers';

test('book a repair from a link on the home page', async ({ page }) => {
  await page.goto('/repair?fix=battery');
  await expect(page.locator('.fixes input').nth(1)).toBeChecked();
  await page.getByLabel('Which phone is it?').selectOption('iPhone 15');
  await choose(page, /^Screen/);
  await expect(page.locator('.ticket-total strong')).toHaveText('$234');
  await choose(page, 'Water damage');
  await expect(page.locator('.ticket-total strong')).toHaveText('After a check');
  await page.locator('.fixes input').nth(6).uncheck();
  await page.getByLabel('Your name').fill('Test Person');
  await page.getByLabel('Phone number').fill(phoneNumber());
  await page.getByRole('button', { name: 'Ask for this repair' }).click();
  // It is a request until staff confirm the visit, and it does not say anything else.
  await expect(page.getByRole('heading', { name: 'We have your request' })).toBeVisible();
  await expect(page.locator('.ticket-top .num')).toHaveText(/^RP-/);
});

test('a phone chosen before the page has finished loading is not lost', async ({ page }) => {
  // Holds back the script that makes the form work, like a slow connection does.
  let release = () => {};
  const slow = new Promise<void>((done) => { release = done; });
  await page.route(/_astro\/(Repair|preact|client|hooks|jsx)[^/]*\.js/, async (route) => { await slow; await route.continue(); });
  await page.goto('/repair?fix=screen', { waitUntil: 'commit' });
  const phone = page.getByLabel('Which phone is it?');
  await expect(page.locator('astro-island[ssr]').filter({ has: phone })).toHaveCount(1);
  await page.waitForTimeout(400);
  await phone.selectOption('iPhone 14');
  release();
  await expect(page.locator('.ticket-model')).toHaveText('iPhone 14');
  await expect(phone).toHaveValue('iPhone 14');
  await expect(page.locator('.fixes input').first()).toBeChecked();
});

test('trade-in keeps the choices made on the home page', async ({ page }) => {
  await page.goto('/trade-in?model=iPhone+15&storage=256GB&condition=worn');
  await expect(page.getByLabel('Your iPhone')).toHaveValue('iPhone 15');
  await page.getByLabel(/name/i).last().fill('Test Person');
  await page.getByLabel('Phone number').fill(phoneNumber());
  await page.locator('.ti button[type=submit], .ti .btn').last().click();
  await expect(page.getByRole('heading', { name: 'We have your request' })).toBeVisible();
});

test('ask a question', async ({ page }) => {
  await page.goto('/contact');
  await page.getByLabel('Your name').fill('Test Person');
  await page.getByLabel('Phone number').fill(phoneNumber());
  await page.getByLabel('Your question').fill('Do you fix iPads?');
  await page.getByRole('button', { name: 'Send question' }).click();
  await expect(page.locator('.chat .bubble.me')).toHaveText('Do you fix iPads?');
  await expect(page.locator('.chat .bubble.late')).toBeVisible();
});

test('shop filters, search and shareable links', async ({ page }) => {
  // Other tests add products of their own, so those are left out of the counts.
  const own = cards(page).filter({ hasNotText: /Test case|mini/ });
  await page.goto('/shop?show=pre-owned');
  // Six in the example data, and the yellow iPhone 11 is sold.
  await expect(own).toHaveCount(5);
  await page.getByRole('radio', { name: 'All accessories' }).check();
  await expect(page).toHaveURL(/show=accessories/);
  await page.getByLabel('Search products').fill('case');
  await expect(own).toHaveCount(2);
  await page.getByLabel('Search products').fill('zzz');
  await expect(page.getByRole('heading', { name: 'Nothing matches that' })).toBeVisible();
  await page.getByRole('button', { name: 'Show everything' }).click();
  await page.getByLabel('Sort by').selectOption('low');
  await expect(page.locator('[data-grid] > li').first()).toContainText('$');
});

test('the search box finds phones, repairs and trade-ins, with a mouse or a keyboard', async ({ page }) => {
  await page.goto('/');
  const box = page.locator('.look').getByRole('combobox');
  await box.fill('how much for a broken screen 14');
  await expect(page.getByRole('option').first()).toContainText('iPhone 14 screen repair');
  await box.press('Enter');
  await expect(page).toHaveURL(/\/repair\?fix=screen&model=iPhone/);
  await expect(page.getByLabel('Which phone is it?')).toHaveValue('iPhone 14');
  await expect(page.locator('.fixes input').first()).toBeChecked();

  const header = page.locator('.look').getByRole('combobox');
  await header.fill('16 pro');
  await page.getByRole('option', { name: /iPhone 16 Pro From/ }).click();
  await expect(page.getByRole('heading', { name: 'iPhone 16 Pro', level: 1 })).toBeVisible();
});

test('words typed before the search box has loaded get their answers too', async ({ page }) => {
  // Holds back every script, like a slow connection does.
  let release = () => {};
  const slow = new Promise<void>((done) => { release = done; });
  await page.route(/_astro\/.*\.js/, async (route) => { await slow; await route.continue(); });
  await page.goto('/', { waitUntil: 'commit' });
  const box = page.locator('.look').getByRole('combobox');
  await box.fill('how much for a broken screen 14');
  release();
  await expect(page.locator('.look').getByRole('option').first()).toContainText('iPhone 14 screen repair');
  await expect(box).toHaveValue('how much for a broken screen 14');
});

test('the shop opens with the swinging phones only for people who come to look around', async ({ page }) => {
  await page.goto('/shop');
  await expect(page.locator('[data-swing-hero]')).toBeVisible();
  for (const link of ['/shop?show=new', '/shop?q=case', '/shop?fits=iPhone+16']) {
    await page.goto(link);
    await expect(page.locator('[data-swing-hero]')).toHaveCount(0);
  }
});

test('an accessory says which phones it fits, and whether yours is one of them', async ({ page }) => {
  await page.goto('/shop/magsafe-charger');
  await expect(page.getByText('iPhone 12 and later, except iPhone 16e')).toBeVisible();
  await expect(page.locator('[data-fit]')).toBeHidden();
  await page.evaluate(() => localStorage.setItem('iw-phone', 'iPhone 15 Pro'));
  await page.reload();
  await expect(page.locator('[data-fit]')).toContainText('Fits your iPhone 15 Pro');
  await expect(page.locator('[data-fit]').getByRole('link')).toBeHidden();
  await page.goto('/shop/snake-texture-case');
  await expect(page.locator('[data-fit]')).toContainText('Not made for your iPhone 15 Pro.');
  await expect(page.locator('[data-fit]').getByRole('link')).toHaveAttribute('href', '/shop?fits=iPhone+15+Pro');
});

test('account: create, book while signed in, see it, sign out, sign in', async ({ page }) => {
  const email = `test-${Date.now()}@example.test`;
  await page.goto('/account');
  await page.locator('.door-side .btn').click();
  await expect(page.getByRole('heading', { name: 'Create account' })).toBeVisible();
  await page.getByLabel('Name').fill('Test Person');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('long-password');
  await page.locator('.door form .btn').click();
  await expect(page.getByRole('heading', { name: 'Hi, Test' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Nothing here yet' })).toBeVisible();

  await page.goto('/repair?fix=screen');
  await page.getByLabel('Which phone is it?').selectOption('iPhone 14');
  await page.getByLabel('Your name').fill('Test Person');
  await page.getByLabel('Phone number').fill(phoneNumber());
  await page.getByRole('button', { name: 'Ask for this repair' }).click();
  await expect(page.getByRole('heading', { name: 'We have your request' })).toBeVisible();

  await page.goto('/account');
  await expect(page.locator('.home li')).toHaveCount(1);
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('wrong-password');
  await page.locator('.door form .btn').click();
  await expect(page.locator('.notice.bad')).toContainText('do not match');
  await page.getByLabel('Password').fill('long-password');
  await page.locator('.door form .btn').click();
  await expect(page.locator('.home li')).toHaveCount(1);
});
