import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, open, phoneNumber, rest, restHeaders as headers, room, signIn, test } from './helpers';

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
