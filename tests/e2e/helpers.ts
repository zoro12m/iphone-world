import { expect, test as base, type Page } from '@playwright/test';

/** Every test fails if the page logs an error or breaks the security policy, unless it expects one. */
export const test = base.extend<{ problems: string[] }>({
  // Each test is its own visitor, so tests never use up each other's rate limit.
  // On the live site Cloudflare sets this header itself and visitors cannot choose it.
  extraHTTPHeaders: async ({}, use) => use({ 'CF-Connecting-IP': `2001:db8::${crypto.randomUUID().slice(0, 4)}:${crypto.randomUUID().slice(0, 4)}` }),
  problems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on('pageerror', (e) => problems.push(e.message));
      page.on('console', (m) => {
        // The browser logs refused requests by itself. Tests check those answers directly.
        if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) problems.push(m.text());
      });
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

/** A phone number no other test uses. */
export const phoneNumber = () => `70${String(Math.floor(Math.random() * 1e6)).padStart(6, '0')}`;

export const choose = (page: Page, text: string | RegExp) => page.locator('.choice', { hasText: text }).first().locator('input').check();

export async function addPhone(page: Page, slug = 'iphone-15-pro', storage = '512GB') {
  await page.goto(`/shop/${slug}`);
  await choose(page, storage);
  await page.locator('.add').click();
  await expect(page.locator('.add')).toHaveAttribute('data-added', 'true');
}

export async function fillCheckout(page: Page, phone: string) {
  await choose(page, 'In the city');
  await page.getByLabel('Town or city').fill('Test town');
  await page.getByLabel('Street, building and floor').fill('Main street, floor 2');
  await page.getByLabel('Full name').fill('Test Person');
  await page.getByLabel('Phone number').fill(phone);
}

/** The owner of the local shop. */
const owner = { email: 'owner@example.test', password: 'local-password' };
export async function signIn(page: Page, who = owner) {
  await page.goto('/admin');
  await page.getByLabel('Email').fill(who.email);
  await page.getByLabel('Password', { exact: true }).fill(who.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
}
