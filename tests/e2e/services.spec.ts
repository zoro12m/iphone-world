import { choose, expect, phoneNumber, test } from './helpers';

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
  await page.getByRole('button', { name: 'Book this repair' }).click();
  await expect(page.getByRole('heading', { name: 'Your repair is booked' })).toBeVisible();
  await expect(page.locator('.ticket-top .num')).toHaveText(/^RP-/);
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
  await page.goto('/#ask');
  await page.getByLabel('Your name').fill('Test Person');
  await page.getByLabel('Phone number').fill(phoneNumber());
  await page.getByLabel('Your question').fill('Do you fix iPads?');
  await page.getByRole('button', { name: 'Send question' }).click();
  await expect(page.locator('#ask, .ask')).toContainText(/got it|we have|thank|message|reply|contact/i);
});

test('shop filters, search and shareable links', async ({ page }) => {
  await page.goto('/shop?show=pre-owned');
  await expect(page.locator('[data-grid] > li:visible')).toHaveCount(5);
  await page.getByRole('button', { name: 'Accessories' }).click();
  await expect(page).toHaveURL(/show=accessories/);
  await page.getByLabel('Search products').fill('case');
  await expect(page.locator('[data-grid] > li:visible')).toHaveCount(2);
  await page.getByLabel('Search products').fill('zzz');
  await expect(page.getByRole('heading', { name: 'Nothing matches that' })).toBeVisible();
  await page.getByRole('button', { name: 'Show everything' }).click();
  await page.getByLabel('Sort by').selectOption('low');
  await expect(page.locator('[data-grid] > li').first()).toContainText('$');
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
  await page.getByRole('button', { name: 'Book this repair' }).click();
  await expect(page.getByRole('heading', { name: 'Your repair is booked' })).toBeVisible();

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
