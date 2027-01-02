import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import type { APIRequestContext, Locator, Page } from '@playwright/test';
import { addPhone, cards, choose, expect, freshDesk, newProduct, open, phoneNumber, rest, restHeaders as headers, room, shift, signIn, test } from './helpers';

// These change every product, so they run one after the other, when all other tests are done.
test.describe.configure({ mode: 'serial' });

const table = `${rest}/products`;
const show = async (request: APIRequestContext, ids: number[], active: boolean) =>
  expect((await request.patch(`${table}?id=in.(${ids.join()})`, { headers, data: { active } })).ok()).toBe(true);

test('a sale counts down on the home page, and its old prices come back when it is over', async ({ page, request }) => {
  const before: { id: number; price: number; compare_at_price: number; storage_prices: object }[] = await (await request.get(`${table}?select=id,price,compare_at_price,storage_prices&compare_at_price=not.is.null`, { headers })).json();
  const beirut = (date: Date) => date.toLocaleDateString('en-CA', { timeZone: 'Asia/Beirut' });
  try {
    await signIn(page);
    await open(page, 'Website');
    await room(page, 'Sale');
    await page.getByLabel('Name of the sale').fill('Winter sale');
    await page.getByLabel('Last day').first().fill(beirut(new Date(Date.now() + 2 * 86_400_000)));
    await page.getByRole('button', { name: 'Start the countdown' }).click();
    await expect(page.getByText('Winter sale runs until the end of')).toBeVisible();

    await page.goto('/');
    const sale = page.locator('[data-sale]');
    await expect(sale.getByRole('heading', { name: 'Winter sale' })).toBeVisible();
    await expect(sale.locator('.p-card')).toHaveCount(3);
    await sale.scrollIntoViewIfNeeded();
    await expect(sale.locator('[data-unit=days]')).toHaveText('02');
    const seconds = await sale.locator('[data-unit=seconds]').innerText();
    await expect(sale.locator('[data-unit=seconds]')).not.toHaveText(seconds);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.goto('/shop/iphone-14-pro');
    await expect(page.locator('.buy-price')).toContainText('$649');

    // The last day is over. The next visitor finds the old prices, on the page and in the database.
    expect((await request.patch(`${rest}/settings?key=eq.saleEnds`, { headers, data: { value: new Date(Date.now() - 1000).toISOString() } })).ok()).toBe(true);
    expect((await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } })).ok()).toBe(true);
    await page.goto('/shop/iphone-14-pro');
    await expect(page.locator('.buy-price')).toContainText('$699');
    await expect(page.locator('.buy-price s')).toHaveCount(0);
    await page.goto('/');
    await expect(sale).toHaveCount(0);
    expect(await (await request.get(`${table}?select=id&compare_at_price=not.is.null`, { headers })).json()).toEqual([]);
  } finally {
    for (const { id, ...prices } of before) await request.patch(`${table}?id=eq.${id}`, { headers, data: prices });
    await request.delete(`${rest}/settings?key=in.(saleTitle,saleEnds)`, { headers });
  }
});

test('the owner ends a sale by hand, and every old price is back', async ({ page, request }) => {
  const reduced: { id: number; slug: string; price: number; compare_at_price: number; storage_prices: object }[] = await (await request.get(`${table}?select=id,slug,price,compare_at_price,storage_prices&compare_at_price=not.is.null&active=is.true`, { headers })).json();
  expect(reduced.length).toBeGreaterThan(1);
  try {
    await signIn(page);
    await page.goto('/admin#Website/sale');
    const end = page.getByRole('button', { name: 'End the sale now, put the old prices back' });
    await end.click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Keep it running' }).click();
    expect(await (await request.get(`${table}?select=id&compare_at_price=not.is.null&active=is.true`, { headers })).json()).toHaveLength(reduced.length);
    await end.click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'End the sale' }).click();
    await expect(page.locator('.dk-said')).toContainText('The sale is over');
    await expect(end).toHaveCount(0);
    for (const p of reduced) expect((await (await request.get(`${table}?select=price,compare_at_price&id=eq.${p.id}`, { headers })).json())[0]).toEqual({ price: p.compare_at_price, compare_at_price: null });
  } finally {
    for (const { id, slug: _slug, ...prices } of reduced) await request.patch(`${table}?id=eq.${id}`, { headers, data: prices });
  }
});

test('the home page never promises something for an iPhone when nothing fits it', async ({ page, request }) => {
  const all = await (await request.get(`${table}?select=id,slug&active=is.true`, { headers })).json() as { id: number; slug: string }[];
  const others = all.filter((p) => p.slug !== 'snake-texture-case').map((p) => p.id);
  await show(request, others, false);
  try {
    await signIn(page);
    expect((await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } })).ok()).toBe(true);
    await page.goto('/');
    const row = page.locator('[data-fits-row]');
    await page.getByLabel('Which iPhone do you have?').selectOption('iPhone 18 Pro');
    // The one case that is left stays what is in the shop today, and it says nothing about an iPhone it was not made for.
    await expect(row.getByRole('heading', { level: 2 })).toHaveText('In the shop today');
    await expect(page.locator('.p-card')).toHaveCount(1);
    await expect(page.locator('main').getByText(/^(Fits|For your) iPhone/)).toHaveCount(0);
  } finally {
    await show(request, others, true);
  }
});

test('a shop without products still makes sense to a visitor', async ({ page, request }) => {
  const priced = ['repair_prices', 'trade_in_values'];
  const prices = await Promise.all(priced.map(async (t) => await (await request.get(`${rest}/${t}?select=*`, { headers })).json() as object[]));
  const clear = () => Promise.all(priced.map(async (t) => expect((await request.delete(`${rest}/${t}?id=gt.0`, { headers })).ok()).toBe(true)));
  const ids = (await (await request.get(`${table}?select=id&active=is.true`, { headers })).json()).map((p: { id: number }) => p.id);
  const shopSays = 'key=in.(whatsapp,homeBanner)', said = await (await request.get(`${rest}/settings?select=key,value&${shopSays}`, { headers })).json() as object[];
  const keep = (data: object[]) => request.post(`${rest}/settings?on_conflict=key`, { headers: { ...headers, Prefer: 'resolution=merge-duplicates' }, data });
  await show(request, ids, false);
  try {
    // Saving something in the desk makes the site read its products again.
    await signIn(page);
    expect((await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } })).ok()).toBe(true);

    await page.goto('/shop?show=new');
    await expect(page.getByRole('heading', { name: 'No products here yet' })).toBeVisible();
    await expect(page.getByText('0 products', { exact: true })).toBeHidden();
    await expect(page.locator('.side')).toBeHidden();
    await expect(page.getByLabel('Search products')).toBeHidden();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await page.goto('/');
    await expect(page.locator('.ways a b')).toHaveText(['Repairs', 'Trade in']);
    await expect(page.getByRole('heading', { name: 'In the shop today' })).toHaveCount(0);
    // Without accessories, the picker leads to repair prices instead of an empty list.
    await page.getByLabel('Which iPhone do you have?').selectOption('iPhone 18 Pro');
    await page.getByRole('button', { name: 'See repair prices' }).click();
    await expect(page.getByLabel('Which phone is it?')).toHaveValue('iPhone 18 Pro');
    await page.goto('/');
    await expect(page.locator('main').getByRole('link', { name: 'Book a repair' }).first()).toBeVisible();

    // And without prices for repairs and old phones, nothing promises them.
    await clear();
    expect((await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } })).ok()).toBe(true);
    await page.goto('/');
    await expect(page.locator('main').getByText(/prices$|costs|From \$/)).toHaveCount(0);
    await page.getByLabel('Which iPhone do you have?').selectOption('iPhone 18 Pro');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByLabel('Which phone is it?')).toHaveValue('iPhone 18 Pro');
    await page.goto('/trade-in');
    await expect(page.getByText('We will price it for you')).toBeVisible();
    await expect(page.getByText('This is an estimate')).toHaveCount(0);
    // Every iPhone can still be chosen, and the page of an iPhone hands its own over.
    await page.evaluate(() => localStorage.clear());
    await page.goto('/trade-in');
    await expect(page.getByLabel('Your iPhone')).toHaveValue('');
    await page.getByRole('button', { name: 'Ask for an offer' }).click();
    await expect(page.getByText('Choose your iPhone.', { exact: true }).first()).toBeVisible();
    await page.goto('/iphone/14-pro');
    await page.getByRole('link', { name: 'Get an offer' }).click();
    await expect(page.getByLabel('Your iPhone')).toHaveValue('iPhone 14 Pro');
    await page.getByRole('radio', { name: /^Good/ }).check();
    await page.getByLabel('Your name').fill('Trades Fourteen');
    await page.getByLabel('Phone number').fill(phoneNumber());
    await page.getByRole('button', { name: 'Ask for an offer' }).click();
    await expect(page.getByText(/^Choose the storage/).first()).toBeVisible();
    await page.getByRole('radio', { name: '256GB' }).check();
    expect((await new AxeBuilder({ page }).include('.ti').analyze()).violations).toEqual([]);
    const asks = page.waitForRequest('**/api/trade-ins');
    await page.getByRole('button', { name: 'Ask for an offer' }).click();
    expect((await asks).postDataJSON()).toMatchObject({ model: 'iPhone 14 Pro', storage: '256GB', condition: 'good' });
    await expect(page.getByRole('heading', { name: 'We have your request' })).toBeVisible();
    await page.goto('/contact');
    await expect(page.locator('.helps a')).toHaveCount(3);
    await expect(page.locator('.helps').getByText(/prices|estimate|choose/)).toHaveCount(0);
    await page.goto('/choose');
    await expect(page.getByText('nothing in the shop to choose from today')).toBeVisible();
    await expect(page.locator('main').getByRole('link', { name: 'Ask us' })).toBeVisible();

    // No link leads to a page with nothing on it.
    for (const name of ['On sale', 'Help me choose']) await expect(page.locator('footer, #menu').getByRole('link', { name, includeHidden: true }), name).toHaveCount(0);
    await expect(page.locator('footer').getByRole('link', { name: 'All products' })).toBeVisible();

    // What the owner announces on the home page shows in the empty shop too, and the button leads to a chat. The name is written as Apple writes it.
    await keep([{ key: 'whatsapp', value: '96170555123' }, { key: 'homeBanner', value: [{ id: -1, url: '/photos/iphone-16-pro-natural.webp', title: 'IPhone duo' }] }]);
    expect((await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } })).ok()).toBe(true);
    await page.goto('/shop');
    await expect(page.locator('.none').getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute('href', /wa\.me\/96170555123/);
    await expect(page.locator('[data-arrivals] h3')).toHaveText('iPhone Duo');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.goto('/choose');
    await expect(page.locator('.none').getByRole('link', { name: 'Ask on WhatsApp' })).toBeVisible();

    // The footer is close here, so anything that arrives late pushes it around. Google calls up to 0.1 good.
    for (const path of ['/shop', '/checkout']) {
      const fresh = await page.context().newPage();
      expect.soft(await shift(fresh, path), path).toBeLessThan(0.1);
      await fresh.close();
    }
  } finally {
    await request.delete(`${rest}/settings?${shopSays}`, { headers });
    if (said.length) await keep(said);
    await clear();
    for (const [i, t] of priced.entries()) expect((await request.post(`${rest}/${t}`, { headers, data: prices[i] })).ok()).toBe(true);
    await show(request, ids, true);
  }
});

test('a long email address in the footer keeps its picture on the smallest phone', async ({ page, request }) => {
  const mail = page.locator('footer a[href^="mailto:"]');
  try {
    await signIn(page);
    await page.goto('/admin#Settings/contact');
    await page.getByLabel('Email', { exact: true }).fill('a.very.long.name@example-shop.test');
    await page.getByRole('button', { name: 'Save contact' }).click();
    await expect(page.getByText('Saved. The site shows it now.')).toBeVisible();
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/track');
      await expect(mail).toContainText('a.very.long.name@example-shop.test');
      expect(await mail.locator('.mark').evaluate((x) => x.getBoundingClientRect().width), `${width}`).toBe(48);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width}`).toBe(width);
    }
  } finally {
    expect((await request.delete(`${rest}/settings?key=eq.email`, { headers })).ok()).toBe(true);
  }
});

test('the owner says which brands pass by on the home page, and an empty box takes the strip away', async ({ page, request }) => {
  const box = page.getByLabel('Brands you deal with'), saved = page.getByText('Saved. The site shows it now.'), save = page.getByRole('button', { name: 'Save the brands' });
  const names = page.getByRole('region', { name: 'Brands at iPhone World' }).getByRole('listitem');
  const write = async (text: string) => { await freshDesk(page, 'Website/brands'); await box.fill(text); await save.click(); };
  try {
    await signIn(page);
    await page.goto('/admin#Website/brands');
    await expect(box).toHaveValue('Apple\nSamsung\nTecno');
    await write('Samsung, JBL\n\n  <b>Anker</b> \nsamsung');
    await expect(saved).toBeVisible();
    await page.goto('/');
    // What somebody types is shown as text, and no name comes twice.
    await expect(names).toHaveText(['Samsung', 'JBL', '<b>Anker</b>']);
    await write('One very long sentence about every brand in this shop');
    await expect(page.locator('.field .error')).toHaveText('Write one name on each line, or put commas between them.');
    await write('');
    await expect(saved).toBeVisible();
    await page.goto('/');
    await expect(page.locator('[data-hero]')).toBeVisible();
    await expect(page.locator('[data-brands]')).toHaveCount(0);
  } finally {
    expect((await request.delete(`${rest}/settings?key=eq.brands`, { headers })).ok()).toBe(true);
  }
});

const homeKeys = 'key=in.(homeBanner,homeDeals,homeToday,homePhones)';
/** What was chosen for the home page goes away again, and the pages hear of it. */
const letShopChoose = async (page: Page, request: APIRequestContext) => {
  await request.delete(`${rest}/settings?${homeKeys}`, { headers });
  await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } });
};

test('the owner sets up the banner: which phones, in which order, with which picture and words', async ({ page, request }) => {
  const banner = page.locator('[data-arrivals]'), slides = page.locator('.dk-slides > li'), save = page.getByRole('button', { name: 'Save the banner' });
  const saved = async () => { await save.click(); await expect(page.locator('.dk-said')).toHaveText(/The banner is on the home page|The shop chooses the banner again/); await expect(save).toHaveCount(0); };
  try {
    await signIn(page);
    await open(page, 'Website');
    // Nobody chose anything yet. What the desk shows is what customers see.
    await expect(page.getByText('The shop chose these by itself')).toBeVisible();
    const auto = await slides.locator('.dk-scene b').allTextContents();
    expect(auto.length).toBeGreaterThan(1);
    const names = async () => { await page.goto('/'); return (await banner.locator('h3').allTextContents()).map((t) => t.replaceAll('\u00a0', ' ')); };
    expect(await names()).toEqual(auto);

    // The second one goes first, the last one goes out, and an accessory comes in.
    await page.goto('/admin#Website/banner');
    await page.getByRole('button', { name: `Move ${auto[1]} up` }).click();
    await page.getByRole('button', { name: `Take out ${auto.at(-1)}` }).click();
    await page.getByRole('button', { name: 'Add a product' }).click();
    const list = page.getByRole('dialog', { name: 'Add to the banner' });
    await list.getByLabel('Find a product').fill('airpods pro');
    expect((await new AxeBuilder({ page }).include('.dk-choose').analyze()).violations).toEqual([]);
    await list.getByRole('button', { name: /AirPods Pro/ }).first().click();
    await expect(list).toHaveCount(0);
    const wanted = [auto[1], auto[0], ...auto.slice(2, -1), 'AirPods Pro'];
    await expect(slides.locator('.dk-scene b')).toHaveText(wanted);
    // Not yet: customers see it once it is saved. And whoever leaves is asked first.
    expect((await (await request.get('/')).text())).not.toContain('AirPods Pro</h3>');
    await room(page, 'Reviews');
    await page.getByRole('alertdialog').getByRole('button', { name: 'Keep writing' }).click();
    await saved();
    expect(await names()).toEqual(wanted);

    // Words of its own, and a photo that belongs to the banner only. It loses its background, and stands three times.
    const [photo, cut] = (await page.evaluate(() => ['#2b6fd0', ''].map((table) => {
      const c = Object.assign(document.createElement('canvas'), { width: 1200, height: 1600 }), pen = c.getContext('2d')!;
      if (table) { pen.fillStyle = table; pen.fillRect(0, 0, 1200, 1600); }
      pen.fillStyle = '#30343a'; pen.fillRect(400, 300, 400, 860);
      return c.toDataURL('image/png').split(',')[1];
    }))).map((x) => Buffer.from(x, 'base64'));
    await page.route('**/api/staff/cutout', (route) => route.fulfill({ status: 200, contentType: 'image/png', body: cut }));
    await page.goto('/admin#Website/banner');
    await page.getByRole('button', { name: `Picture and words, ${wanted[0]}` }).click();
    await page.locator('.dk-dress input[type=file]').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: photo });
    const how = (name: string) => page.locator('.dk-dress').getByRole('radio', { name });
    await expect(how('On its own')).toBeChecked({ timeout: 20_000 });
    await expect(slides.first().locator('.dk-scene img')).toHaveCount(1);
    await how('Three in a row').check();
    await expect(slides.first().locator('.dk-scene img')).toHaveCount(3);
    await page.getByLabel('Small words on top').fill('Just <b>in</b>');
    await page.getByLabel('Name', { exact: true }).fill('A name for the banner');
    await page.getByLabel('Line under it').fill('Come and see it');
    await expect(slides.first().locator('.dk-scene')).toContainText('A name for the bannerCome and see it');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await saved();
    expect(await names()).toEqual(['A name for the banner', ...wanted.slice(1)]);
    const first = banner.locator('li').first();
    await expect(first.locator('.eyebrow')).toHaveText('Just <b>in</b>');
    await expect(first.locator('.of-3 img')).toHaveCount(3);
    // Nothing is left of the table, and it is as narrow as the phone.
    const seen = await first.locator('img').first().evaluate(async (el: HTMLImageElement) => {
      await el.decode();
      const c = Object.assign(document.createElement('canvas'), { width: el.naturalWidth, height: el.naturalHeight }), pen = c.getContext('2d')!;
      pen.drawImage(el, 0, 0);
      const [r, g, b, a] = pen.getImageData(c.width / 2, c.height / 2, 1, 1).data;
      return { shape: c.width / c.height, blue: b - r, green: g, there: a };
    });
    expect(seen.shape).toBeGreaterThan(0.42);
    expect(seen.shape).toBeLessThan(0.52);
    expect(seen).toMatchObject({ there: 255 });
    expect(seen.blue).toBeLessThan(40);
    // The page of the product keeps its own name and photos.
    await first.getByRole('link').click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(wanted[0]);

    // One that is hidden from the shop leaves the page at once, and the desk says why.
    const [{ id }] = await (await request.get(`${table}?select=id&name_en=eq.${encodeURIComponent(wanted[1])}&condition=eq.new`, { headers })).json();
    await show(request, [id], false);
    try {
      await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } });
      expect(await names()).toEqual(['A name for the banner', ...wanted.slice(2)]);
      await page.goto('/admin#Website/banner');
      await expect(page.locator('.dk-why')).toHaveText(`${wanted[1]}Hidden from the shop, so it does not show`);
    } finally { await show(request, [id], true); }

    await page.reload();
    await page.getByRole('button', { name: 'Let the shop choose' }).click();
    await expect(slides.locator('.dk-scene b')).toHaveText(auto);
    await saved();
    expect(await names()).toEqual(auto);
  } finally {
    await letShopChoose(page, request);
  }
});

test('the rows of the home page: what the owner chose comes first, and the shop fills the rest', async ({ page, request }) => {
  const row = (heading: string) => page.locator('section', { has: page.getByRole('heading', { name: heading, exact: true }) }).locator('.p-card h3');
  const ask = (data: object) => page.request.post('/api/staff/desk', { data });
  try {
    await signIn(page);
    await page.goto('/admin#Website/today');
    const list = page.locator('.dk-places > li b'), before = await list.allTextContents();
    expect(before).toHaveLength(4);
    await page.getByRole('button', { name: 'Put another one first' }).click();
    const pick = page.getByRole('dialog');
    await pick.getByLabel('Find a product').fill('usb-c');
    const name = (await pick.locator('.dk-picks b').first().textContent())!;
    await pick.locator('.dk-picks button').first().click();
    await expect(list.first()).toHaveText(name);
    await page.getByRole('button', { name: 'Save this row' }).click();
    await expect(page.locator('.dk-said')).toHaveText('The home page is saved');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    const now = await list.allTextContents();
    expect(now).toEqual([name, ...before.filter((x) => x !== name).slice(0, 3)]);
    await page.goto('/');
    await expect(row('In the shop today')).toHaveText(now);

    // Sold out: the shop fills its place, and the desk keeps the choice for the day it is back.
    const [{ id }] = await (await request.get(`${table}?select=id&name_en=eq.${encodeURIComponent(name)}`, { headers })).json();
    const { products } = await (await page.request.get('/api/staff/desk')).json(), p = products.find((x: { id: number }) => x.id === id);
    await show(request, [id], false);
    try {
      await ask({ type: 'free_delivery', over: 0 });
      await page.goto('/');
      await expect(row('In the shop today')).toHaveCount(4);
      await expect(row('In the shop today').filter({ hasText: name })).toHaveCount(0);
      await page.goto('/admin#Website/today');
      await expect(page.locator('.dk-places > li[data-off]')).toContainText('Hidden from the shop, so it does not show');
    } finally { await show(request, [id], true); }
    expect(p.stock).toBeGreaterThan(0);

    // The page takes only what has a place on it, and never an address that is not a photo.
    const slide = { id, url: '', free: false, row: 0, word: '', title: '', text: '' };
    for (const wrong of [{ type: 'home_row', row: 'deals', ids: [1, 2, 3, 4] }, { type: 'home_row', row: 'somewhere', ids: [1] }, { type: 'home_banner', slides: Array(7).fill(slide) }, { type: 'home_banner', slides: [{ ...slide, url: 'javascript:alert(1)' }] },
      { type: 'home_banner', slides: [{ ...slide, row: 2 }] }, { type: 'home_banner', slides: [{ ...slide, title: 'x'.repeat(41) }] }]) expect((await ask(wrong)).status(), JSON.stringify(wrong).slice(0, 80)).toBe(422);
    expect((await request.post('/api/staff/desk', { data: { type: 'home_row', row: 'today', ids: [] } })).status()).toBe(401);
  } finally {
    await letShopChoose(page, request);
  }
});

test('one part of the settings never empties another one', async ({ page, request }) => {
  const mine = 'key=in.(returns,announcementEn,announcementEnabled)';
  try {
    await signIn(page);
    const keep = async (data: object) => expect((await page.request.post('/api/staff/desk', { data: { type: 'settings', ...data } })).ok()).toBe(true);
    await keep({ returns: 'Kept words.' });
    await page.goto('/admin#Website/news');
    await page.getByLabel('Line at the top of every page').fill('A line for this test');
    await page.getByLabel('Show this line').check();
    await page.getByRole('button', { name: 'Save the line' }).click();
    await expect(page.getByText('Saved. The site shows it now.')).toBeVisible();
    const { settings } = await (await page.request.get('/api/staff/desk')).json();
    expect(settings).toMatchObject({ returns: 'Kept words.' });
    await page.goto('/');
    await expect(page.getByText('A line for this test')).toBeVisible();
  } finally {
    await request.delete(`${rest}/settings?${mine}`, { headers });
    await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } });
  }
});

test('what the shop promises shows wherever somebody decides, and accounts only when they are on', async ({ page, request }) => {
  const keys = 'key=in.(warrantyNew,warrantyUsed,warrantyRepair,returns)';
  // Nothing is promised until the owner writes it down.
  await page.goto('/shop/iphone-15-pro');
  await expect(page.locator('#terms')).toHaveCount(0);
  try {
    await signIn(page);
    await open(page, 'Settings');
    await room(page, 'Warranty and returns');
    await page.getByLabel('Warranty on new products').fill('Test words for new products.');
    await page.getByLabel('Warranty on pre-owned phones').fill('Test words for pre-owned phones.');
    await page.getByLabel('Warranty on repairs').fill('Test words for repairs.');
    await page.getByLabel('Giving something back').fill('Test words for returns.');
    await page.getByRole('button', { name: 'Save warranty and returns' }).click();
    await expect(page.getByText('Saved. The site shows it now.')).toBeVisible();
    await room(page, 'Customer accounts');
    await page.getByLabel('Customers can make an account').uncheck();
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByText('Saved. The site shows it now.')).toBeVisible();

    await addPhone(page);
    await expect(page.locator('#terms')).toContainText('Test words for new products.');
    await expect(page.locator('#terms')).not.toContainText('pre-owned');
    await page.goto('/checkout');
    await page.locator('.co-terms summary').click();
    await expect(page.locator('.co-terms')).toContainText('Test words for new products.');
    await expect(page.locator('.co-terms')).toContainText('Test words for returns.');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.goto('/shop/iphone-12-pro-pre-owned');
    await expect(page.locator('#terms')).toContainText('Test words for pre-owned phones.');
    await page.goto('/repair');
    await expect(page.locator('.rp-or', { hasText: 'Test words for repairs.' })).toBeVisible();

    // Without accounts nothing leads to one, and tracking has its word in the header.
    await expect(page.locator('a[href="/account"]')).toHaveCount(0);
    await expect(page.locator('.site-header').getByRole('link', { name: 'Track an order or repair' })).toContainText('Track');
    await page.goto('/account');
    await expect(page.getByLabel('Password')).toHaveCount(0);
    expect((await (await request.get('/api/find')).json()).map((a: { n: string }) => a.n)).not.toContain('Your account');
  } finally {
    await request.delete(`${rest}/settings?${keys}`, { headers });
    await request.patch(`${rest}/settings?key=eq.accountsOn`, { headers, data: { value: true } });
    await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } });
  }
  await page.goto('/');
  await expect(page.locator('.site-header .tools a[href="/account"]')).toBeVisible();
});

test('a long list shows its first part, and somebody who comes back finds their place again', async ({ page, request, browser, baseURL }) => {
  const word = `Yy ${crypto.randomUUID().slice(0, 8)}`, like = word.toLowerCase().replace(' ', '-');
  const many = Array.from({ length: 60 }, (_, i) => ({ slug: `${like}-${i}`, name_en: `${word} number ${i}`, price: 5 + i, stock: 2, active: true, fits_all: true }));
  const shown = page.locator('[data-grid] > li:not([data-gone])'), more = page.getByRole('link', { name: 'Show more' }), upTo = page.locator('[data-upto]');
  const list = `/shop?q=${encodeURIComponent(word)}&sort=low`;
  try {
    const made: { id: number }[] = await (await request.post(table, { headers, data: many })).json();
    expect((await request.post(`${rest}/product_stock`, { headers, data: made.map(({ id }) => ({ product_id: id, storage: '', color: '', stock: 2 })) })).ok()).toBe(true);
    await signIn(page);
    // Blue is sold out in the small size, and only there.
    const colours = await newProduct(page.request, {
      name_en: `${word} two colours`, price: 90, storage_options: ['128GB', '256GB'], storage_prices: { '128GB': 90, '256GB': 120 }, colors: [{ name: 'Blue', hex: '#2f5d8a' }, { name: 'Black', hex: '#101114' }],
      pieces: [{ storage: '256GB', color: 'Blue', quantity: 1 }, { storage: '128GB', color: 'Black', quantity: 4 }],
    });

    await page.goto(list);
    await expect(page.locator('[data-count]')).toHaveText('61 products');
    await expect(shown).toHaveCount(24);
    await expect(upTo).toHaveText('24 of 61 products');
    await more.click();
    await expect(shown).toHaveCount(48);
    await expect(page).toHaveURL(/n=48/);
    // In the order of the whole list, not of its first part.
    expect(await shown.locator('.name').allInnerTexts()).toEqual(many.slice(0, 48).map((p) => p.name_en));
    // The same place, with the same card on it.
    const link = shown.nth(40).locator('.name a');
    await link.scrollIntoViewIfNeeded();
    const place = await page.evaluate(() => scrollY);
    await link.click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(many[40].name_en);
    await page.goBack();
    await expect(shown).toHaveCount(48);
    await expect(link).toBeInViewport();
    expect(Math.abs(await page.evaluate(() => scrollY) - place)).toBeLessThan(5);
    // With the keyboard, the first of the new ones comes next.
    await more.press('Enter');
    await expect(shown).toHaveCount(61);
    await expect(shown.nth(48).locator('.name a')).toBeFocused();
    await expect(more).toBeHidden();

    // Search and filters look at all of them, whatever was on the page, and start at the top of the list again.
    await page.goto(`/shop?q=${encodeURIComponent(word)}`);
    await page.getByRole('searchbox', { name: 'Search products' }).fill(`${word} number 59`);
    await expect(shown).toHaveCount(1);
    await expect(more).toBeHidden();
    await page.getByRole('searchbox', { name: 'Search products' }).fill(word);
    await expect(shown).toHaveCount(24);
    const box = (name: string) => page.locator('[data-side]').getByRole('checkbox', { name, exact: true });
    await box('Blue').check();
    await expect(shown).toHaveCount(1);
    await expect(shown.locator('.price strong')).toHaveText('$120');
    await box('128GB').check();
    await expect(shown.locator('.note')).toHaveText('Sold out');
    await expect(shown.locator('.name a')).toHaveAttribute('href', `/shop/${colours.slug}?storage=128GB&colour=Blue`);
    // A box that would leave nothing cannot be chosen. A link can still ask for it.
    await expect(box('In stock only')).toBeDisabled();
    await page.goto(`/shop?q=${encodeURIComponent(word)}&colour=Blue&size=128GB&stock=1`);
    await expect(shown).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Nothing matches that' })).toBeVisible();
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(shown).toHaveCount(24);

    // The server gives the same answer to whoever opens the link, also where no script runs.
    const quiet = await browser.newContext({ javaScriptEnabled: false, baseURL }), plain = await quiet.newPage();
    const there = plain.locator('[data-grid] > li:not([data-gone])');
    await plain.goto(list);
    await expect(there).toHaveCount(24);
    await plain.getByRole('link', { name: 'Show more' }).click();
    await expect(there).toHaveCount(48);
    expect(await there.locator('.name').allInnerTexts()).toEqual(many.slice(0, 48).map((p) => p.name_en));
    await plain.goto(`${list}&colour=Blue&size=128GB`);
    await expect(there.locator('.note')).toHaveText('Sold out');
    await quiet.close();
  } finally {
    await request.delete(`${table}?slug=like.${like}*`, { headers });
    await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } });
  }
});

test('an open desk is sent only what changed', async ({ page, request, browser, baseURL }) => {
  // The database counts at times ten seconds after the other tests are done, so some of this is tried again until it is calm.
  test.setTimeout(60_000);
  interface Desk { marks: string[]; products?: { id: number; stock: number }[]; messages?: { phone: string }[] }
  await signIn(page);
  const p = await newProduct(page.request);
  const look = async (who: APIRequestContext, marks: string[] = []) => { const text = await (await who.get(`/api/staff/desk?${new URLSearchParams(marks.map((m) => ['seen', m]))}`)).text(); return { text, ...(JSON.parse(text) as Desk) }; };
  const write = async (name: string, phone: string) => expect((await request.post('/api/messages', { data: { key: crypto.randomUUID(), name, phone, body: 'Is this one there?' }, headers: { 'CF-Connecting-IP': `2001:db8::${crypto.randomUUID().slice(0, 4)}` } })).ok()).toBe(true);

  await expect(async () => {
    const { marks } = await look(page.request), same = await look(page.request, marks);
    expect(Object.keys(JSON.parse(same.text)).sort()).toEqual(['build', 'link', 'marks', 'staff']);
    expect(same.text.length).toBeLessThan(600);
    // What a customer sends is there at once, without all products behind it.
    const phone = phoneNumber();
    await write('Somebody', phone);
    const written = await look(page.request, marks);
    expect(written.messages?.some((m) => m.phone.endsWith(phone.slice(-6)))).toBe(true);
    expect(written.products).toBeUndefined();
  }).toPass();

  // A product and its stock are there at once too, whoever changed them.
  const { marks } = await look(page.request);
  expect((await page.request.post('/api/staff/stock', { data: { key: crypto.randomUUID(), product_id: p.id, reason: 'received', pieces: [{ quantity: 3 }] } })).ok()).toBe(true);
  expect((await look(page.request, marks)).products?.find((x) => x.id === p.id)?.stock).toBe(p.stock + 3);

  // Somebody else with the marks of the owner gets all of it, but never what goods cost.
  const who = { email: `marks-${crypto.randomUUID().slice(0, 8)}@example.test`, password: 'long-enough-1' };
  expect((await page.request.post('/api/staff/desk', { data: { type: 'account', id: null, name: 'Helper', role: 'staff', active: true, ...who } })).ok()).toBe(true);
  const other = await browser.newContext({ baseURL, extraHTTPHeaders: { 'CF-Connecting-IP': '2001:db8::77' } });
  expect((await other.request.post('/api/staff/login', { data: who })).ok()).toBe(true);
  const theirs = await look(other.request, (await look(page.request)).marks);
  expect(theirs.products?.length).toBeGreaterThan(0);
  expect(theirs.text).not.toContain('"cost');
  await other.close();

  // A desk that is open shows what is new as soon as somebody looks at it again, and still has its products.
  await expect(async () => {
    await page.goto('/admin');
    await page.reload();
    await open(page, 'Messages');
    const name = `Second ${crypto.randomUUID().slice(0, 8)}`;
    await write(name, phoneNumber());
    const answer = page.waitForResponse((r) => r.url().includes('/api/staff/desk?seen='));
    await page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(Object.keys(await (await answer).json())).not.toContain('products');
    await expect(page.locator('.dk-msgs li', { hasText: name })).toBeVisible();
  }).toPass();
  await open(page, 'Products');
  await expect(page.locator('.dk-goods > li').first()).toBeVisible();
});

test('the last of more than five hundred products is found everywhere', async ({ page, request }) => {
  const word = `Zz ${crypto.randomUUID().slice(0, 8)}`;
  const slug = (i: number) => `${word.toLowerCase().replace(' ', '-')}-${i}`;
  const many = Array.from({ length: 520 }, (_, i) => ({ slug: slug(i), name_en: `${word} number ${i}`, price: 5, active: true, fits_all: true }));
  try {
    expect((await request.post(table, { headers, data: many })).ok()).toBe(true);
    await signIn(page);
    expect((await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } })).ok()).toBe(true);
    const map = await (await request.get('/sitemap.xml')).text();
    const listed = many.map((p) => map.split(`/shop/${p.slug}<`).length - 1);
    expect(listed.every((n) => n === 1)).toBe(true);
    const desk = (await (await page.request.get('/api/staff/desk')).json()).products.map((p: { slug: string }) => p.slug);
    expect(new Set(desk).size).toBe(desk.length);
    expect(desk).toContain(slug(519));
    expect((await request.get(`/shop/${slug(519)}`)).status()).toBe(200);
    await page.goto(`/shop?q=${encodeURIComponent(`${word} number 519`)}`);
    await expect(page.locator('[data-grid] > li:visible')).toHaveCount(1);
  } finally {
    await request.delete(`${table}?slug=like.${word.toLowerCase().replace(' ', '-')}-*`, { headers });
    await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } });
  }
});

test('when the database goes away, the shop stays open and says honestly what happened', async ({ page, request }) => {
  const gateway = rest.replace('/rest/v1', '');
  await page.goto('/shop/snake-texture-case');
  await page.locator('.add').click();
  await expect(page.locator('.add')).toHaveAttribute('data-added', 'true');
  await page.goto('/checkout');
  // The price is checked for the way they get it, before the database goes.
  await Promise.all([page.waitForResponse((r) => r.url().endsWith('/api/quote') && r.request().postData()!.includes('pickup')), choose(page, 'I will pick it up')]);
  await page.getByLabel('Full name').fill('Test Person');
  await page.getByLabel('Phone number').fill('70123987');
  await expect(page.locator('.sum dd')).toHaveText('$29');
  try {
    await request.get(`${gateway}/__away?on`);
    await page.locator('.cargo').click();
    // Nobody knows whether it arrived, so it does not say that nothing was sent.
    const note = page.locator('.notice.bad');
    await expect(note).toContainText('did not answer');
    await expect(note).toContainText('never makes a second order');
    await expect(page.locator('.truck')).toHaveAttribute('data-phase', 'ready');
    const refused = await request.post('/api/track', { data: { number: 'IW-AAAAAA', phone: '70111222' } });
    expect(refused.status()).toBe(503);
    // What went wrong inside is for the log, not for a visitor.
    expect(Object.keys(await refused.json())).toEqual(['error', 'message']);
    for (const path of ['/', '/shop', '/shop/snake-texture-case', '/repair', '/checkout']) expect((await request.get(path)).status(), path).toBe(200);
  } finally {
    await request.get(`${gateway}/__away`);
  }
  // The same form, once more, and it is one order.
  await page.locator('.cargo').click();
  await expect(page.getByRole('heading', { name: 'We have your order' })).toBeVisible();
});

test('the shop is copied every day, and only the owner can see, make and take a copy', async ({ page, request, browser }) => {
  // The local stand-in for the private store at Cloudflare, and the job that runs every 15 minutes there.
  const stores = '/cdn-cgi/local/explorer/api/storage/kv/namespaces';
  const store = `${stores}/${(await (await request.get(stores)).json()).result[0].id}`;
  const kept = async () => ((await (await request.get(`${store}/keys`)).json()).result as { name: string }[]).map((k) => k.name).filter((n) => n.startsWith('copy/'));
  const job = async () => expect(await (await request.get('/cdn-cgi/local/scheduled?format=json')).json()).toMatchObject({ outcome: 'ok' });
  const empty = async () => { for (const { name } of (await (await request.get(`${store}/keys`)).json()).result) await request.delete(`${store}/values/${encodeURIComponent(name)}`); };
  const dashboard = async () => { await page.goto('/admin'); await expect(page.locator('.dk-figures')).toBeVisible(); };
  const row = page.locator('.dk-team > li');
  await empty();
  await signIn(page);
  await expect(page.getByRole('heading', { name: 'There is no backup of your shop yet' })).toBeVisible();
  await page.getByRole('link', { name: 'Open backups' }).click();
  await expect(page.getByText('No copy yet.')).toBeVisible();

  // By itself, and not again fifteen minutes later.
  await job();
  await job();
  expect(await kept()).toHaveLength(1);
  await dashboard();
  await expect(page.getByRole('heading', { name: /backup/ })).toHaveCount(0);

  await page.goto('/admin#Settings/backups');
  await expect(row).toHaveCount(1);
  await page.getByRole('button', { name: 'Make a copy now' }).click();
  await expect(page.getByText('The copy is saved.')).toBeVisible();
  await expect(row).toHaveCount(2);
  await expect(row.first()).toContainText(/\d+ products and \d+ orders?/);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  const [file] = await Promise.all([page.waitForEvent('download'), row.first().getByRole('button', { name: /^Download/ }).click()]);
  expect(file.suggestedFilename()).toMatch(/^iphone-world-\d{4}-\d\d-\d\d\.json$/);
  const text = await readFile(await file.path(), 'utf8');
  const copy = JSON.parse(text);
  const products = await (await request.get(`${rest}/products?select=id`, { headers })).json();
  expect(copy.tables.products).toHaveLength(products.length);
  expect(copy.complete).toBe(true);
  expect(text).not.toContain('password_hash');

  // A copy that is gone is said, and not saved as a file.
  await empty();
  await row.first().getByRole('button', { name: /^Download/ }).click();
  await expect(page.getByRole('alert')).toHaveText('That copy is not there any more. Choose another one.');

  // Something stopped the copies ten days ago. The owner hears it, and the next run makes up for it.
  const old = new Date(Date.now() - 10 * 86_400_000).toISOString();
  await request.put(`${store}/values/last`, { data: JSON.stringify({ at: old }) });
  await dashboard();
  await expect(page.getByRole('heading', { name: 'Your last backup is 10 days old' })).toBeVisible();
  // The database does not answer: nothing half is kept, and the job tries again.
  await request.get('http://127.0.0.1:54420/__away?on');
  try { await job(); } finally { await request.get('http://127.0.0.1:54420/__away'); }
  expect(await kept()).toEqual([]);
  await job();
  const [name] = await kept();
  await dashboard();
  await expect(page.getByRole('heading', { name: /backup/ })).toHaveCount(0);

  // Staff do not learn what goods cost, so they get no copy either. Visitors get nothing at all.
  const who = { email: `helper-${crypto.randomUUID().slice(0, 8)}@example.test`, password: 'a-good-password' };
  expect((await page.request.post('/api/staff/desk', { data: { type: 'account', id: null, name: 'Helper', role: 'staff', active: true, ...who } })).ok()).toBe(true);
  const other = await browser.newContext();
  const helper = await other.newPage();
  const take = `/api/staff/backup?copy=${encodeURIComponent(name.slice(5))}`;
  for (const signedIn of [false, true]) {
    if (signedIn) await signIn(helper, who);
    const status = signedIn ? 403 : 401;
    for (const answer of [await other.request.get('/api/staff/backup'), await other.request.get(take), await other.request.post('/api/staff/backup', { data: {} })]) {
      expect(answer.status()).toBe(status);
      expect(await answer.text()).not.toContain('tables');
    }
  }
  expect((await (await other.request.get('/api/staff/desk')).json()).backup).toBeNull();
  await helper.goto('/admin#Settings/backups');
  await expect(helper.getByRole('heading', { name: 'Contact' })).toBeVisible();
  await expect(helper.getByRole('link', { name: 'Backups' })).toHaveCount(0);
  await other.close();
  expect(await kept()).toEqual([name]);
  expect((await page.request.get(take)).ok()).toBe(true);

  await page.goto('/privacy');
  await expect(page.locator('main')).toContainText('Every day we save a copy');
});

test('something that is no iPhone gets its own place in the shop, made in the same form', async ({ page }) => {
  await signIn(page);
  const own = crypto.randomUUID().slice(0, 6), place = `Samsung ${own}`, name = `Samsung Galaxy S25 ${own}`;
  await page.goto('/admin#Products');
  const edit = page.getByRole('dialog', { name: 'Add a product' });
  const under = edit.locator('label', { has: page.getByText('Category', { exact: true }) }).locator('.hint');
  await page.getByRole('button', { name: 'Add a product' }).click();
  await expect(edit.getByLabel('Which iPhone is it?').locator('option:checked')).toHaveText('Something else: type its name below');
  // The desk says where customers find it, while the name is typed.
  await edit.getByLabel('Name', { exact: true }).fill('AirPods 4');
  await expect(under).toHaveText('Customers find it under AirPods and audio');
  await expect(edit.getByRole('group', { name: 'Which iPhones does it fit?' })).toBeVisible();
  await edit.getByLabel('Name', { exact: true }).fill(name);
  await expect(under).toHaveText('Without one, customers find it under More');
  await expect(edit.getByRole('group', { name: 'Is it made for an iPhone?' }).getByLabel('No')).toBeChecked();
  await edit.getByLabel('Category').selectOption('New category');
  await edit.getByRole('button', { name: 'Save product' }).click();
  await expect(edit.locator('.notice')).toHaveText('Enter a price.');
  await edit.getByLabel('Price in $').fill('640');
  await edit.getByRole('button', { name: 'Save product' }).click();
  await expect(edit.locator('.notice')).toHaveText('Enter a name for the new category.');
  await edit.getByLabel('Name of the new category').fill(place);
  await expect(under).toHaveText(`Customers find it under ${place}`);
  await edit.getByRole('button', { name: 'Add a size' }).click();
  await edit.getByLabel('Size', { exact: true }).fill('256GB');
  await edit.getByLabel('Condition').selectOption('Pre-owned');
  await edit.getByLabel('Battery health').fill('92%');
  await edit.getByLabel('In stock').fill('1');
  expect((await new AxeBuilder({ page }).include('.dk-edit').analyze()).violations).toEqual([]);
  await edit.getByRole('button', { name: 'Save product' }).click();
  await expect(edit).toBeHidden();

  // A watch in the same category, written in another way. There is still only one of it, and it shows again although it was hidden.
  const made = (await (await page.request.get('/api/staff/desk')).json()).categories.find((c: { name_en: string }) => c.name_en === place);
  expect((await page.request.post('/api/staff/desk', { data: { type: 'category', id: made.id, name_en: place, sort_order: made.sort_order, active: false } })).ok()).toBe(true);
  const watch = `Galaxy Watch 8 ${own}`;
  await page.getByRole('button', { name: 'Add a product' }).click();
  await edit.getByLabel('Name', { exact: true }).fill(watch);
  await edit.getByLabel('Price in $').fill('220');
  await edit.getByLabel('Category').selectOption('New category');
  await edit.getByLabel('Name of the new category').fill(` ${place.toUpperCase()} `);
  for (const [i, size] of ['40mm', '44mm'].entries()) { await edit.getByRole('button', { name: 'Add a size' }).click(); await edit.getByLabel('Size', { exact: true }).nth(i).fill(size); }
  for (const cell of await edit.locator('.dk-cells input').all()) await cell.fill('2');
  await edit.getByRole('button', { name: 'Save product' }).click();
  await expect(edit).toBeHidden();
  const { products, categories } = await (await page.request.get('/api/staff/desk')).json();
  const mine = categories.filter((c: { name_en: string }) => c.name_en.toLowerCase() === place.toLowerCase());
  expect(mine).toHaveLength(1);
  expect(mine[0]).toMatchObject({ id: made.id, name_en: place, active: true });
  const [phone, clock] = [name, watch].map((n) => products.find((p: { name_en: string }) => p.name_en === n));
  expect([phone.category_id, clock.category_id, clock.stock]).toEqual([mine[0].id, mine[0].id, 4]);

  // A customer finds both there, and reads nothing about iPhones they would fit.
  await page.goto(`/shop?show=${mine[0].slug}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(place);
  await expect(cards(page)).toHaveCount(2);
  await expect(page.getByRole('group', { name: 'Storage' })).toContainText('256GB');
  await expect(page.getByRole('group', { name: 'Storage' })).not.toContainText('44mm');
  // Which iPhone somebody has only matters where something has to fit one.
  await expect(page.locator('[data-mine]')).toBeHidden();
  await page.getByRole('radio', { name: 'All', exact: true }).check();
  await expect(page.locator('[data-mine]')).toBeVisible();
  await page.getByRole('radio', { name: place }).check();
  await expect(page.locator('[data-mine]')).toBeHidden();
  await page.goto('/');
  // The category stands between the parts of the shop.
  await expect(page.locator('.ways').getByRole('link', { name: place })).toBeVisible();
  await page.goto(`/shop/${phone.slug}`);
  await expect(page.locator('.crumbs')).toContainText(place);
  await expect(page.locator('.proof')).toContainText('This exact itemBattery health92%');
  await expect(page.locator('.product')).not.toContainText(/which iPhones|Not checked yet|case/);
  await expect(page.locator('.product ~ *').filter({ hasText: 'Also in stock today' })).toContainText(watch);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.goto(`/shop/${clock.slug}`);
  await expect(page.getByRole('group', { name: 'Size' })).toContainText('44mm');
  await expect(page.getByRole('group', { name: 'Storage' })).toHaveCount(0);

  // A small category gets a card of its own between the parts of the shop, never a row with one product.
  const other = await (await page.request.post('/api/staff/desk', { data: { type: 'category', id: null, name_en: `Gaming ${own}`, sort_order: 900, active: true } })).json();
  const playstation = await newProduct(page.request, { name_en: `PlayStation 5 ${own}`, category_id: other.id, price: 480 });
  await page.goto('/');
  await expect(page.locator('.ways').getByRole('link', { name: `Gaming ${own}` })).toContainText('1 product');
  await expect(page.locator('main').getByRole('heading', { name: new RegExp(`${place}|Gaming`) })).toHaveCount(0);
  expect((await page.request.post('/api/staff/desk', { data: { type: 'product_delete', id: playstation.id } })).ok()).toBe(true);
  expect((await page.request.post('/api/staff/desk', { data: { type: 'category_delete', id: other.id } })).ok()).toBe(true);

  // The pre-owned one is one of a kind: once it is sold, it leaves the shop and its page leads to the others.
  expect((await page.request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Buys A Samsung', phone: phoneNumber(), payment_method: 'pickup', expected_total: 640, items: [{ slug: phone.slug, qty: 1, storage: '256GB' }] } })).ok()).toBe(true);
  await page.goto(`/shop?show=${mine[0].slug}`);
  await expect(cards(page)).toHaveCount(1);
  await page.goto(`/shop/${phone.slug}`);
  await expect(page.locator('.buy-gone')).toHaveText('This one is sold. There are others to look at.See the others');

  // Other tests look at the whole shop, so this one leaves nothing behind.
  for (const p of [phone, clock]) expect((await page.request.post('/api/staff/desk', { data: { type: 'product_delete', id: p.id } })).ok()).toBe(true);
  expect((await page.request.post('/api/staff/desk', { data: { type: 'category_delete', id: mine[0].id } })).ok()).toBe(true);
});

test('an order and a repair on paper: who the shop is, days with a year, and the warranty that goes with it', async ({ page, request }) => {
  const words = { addressEn: 'Test street 5\nTripoli', phoneDisplay: '70 555 123', warrantyNew: 'One year, for this test.', warrantyUsed: 'Thirty days, for this test.', warrantyRepair: 'Ninety days, for this test.', returns: 'Seven days, for this test.' };
  const keys = Object.keys(words).join();
  const before: { key: string; value: unknown }[] = await (await request.get(`${rest}/settings?select=key,value&key=in.(${keys})`, { headers })).json();
  const keep = async (rows: { key: string; value: unknown }[]) => expect((await request.post(`${rest}/settings?on_conflict=key`, { headers: { ...headers, Prefer: 'resolution=merge-duplicates' }, data: rows })).ok()).toBe(true);
  try {
    await keep(Object.entries(words).map(([key, value]) => ({ key, value })));
    await signIn(page);
    const [plain, used] = [await newProduct(page.request, { price: 25 }), await newProduct(page.request, { price: 300, condition: 'used' })];
    const { number } = await (await request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Paper Test', phone: phoneNumber(), payment_method: 'pickup', expected_total: 325, items: [{ slug: plain.slug, qty: 1 }, { slug: used.slug, qty: 1 }] } })).json();
    const year = String(new Date().getFullYear());
    await page.goto(`/admin#Orders/${number}`);
    const pane = page.locator('.dk-pane');
    await expect(pane.getByRole('button', { name: 'Print' })).toBeVisible();
    // Nothing of it is on the screen.
    await expect(pane.locator('.dk-paper').first()).toBeHidden();
    await page.emulateMedia({ media: 'print' });
    await expect(pane.locator('.dk-paper-head')).toContainText(/Test street 5Tripoli70 555 123/);
    await expect(pane.getByRole('heading', { name: `Order ${number}` })).toBeVisible();
    await expect(pane.locator('.dk-paper-head')).toContainText(year);
    await expect(pane.locator('.dk-paper-head')).not.toContainText('Paid');
    for (const text of ['Warranty on new products', words.warrantyNew, 'Warranty on pre-owned phones', words.warrantyUsed, words.returns, `/track, with ${number}`]) await expect(pane.locator('.dk-paper-foot')).toContainText(text);
    // Only staff need these, and nothing around the order is printed with it.
    for (const part of ['.dk-side', '.dk-switch', '.dk-head']) await expect(page.locator(part)).toBeHidden();
    for (const text of ['Note for the team', 'What happened', 'What they ordered', 'WhatsApp']) await expect(pane.getByText(text, { exact: true })).toBeHidden();

    for (const status of ['confirmed', 'delivered']) expect((await page.request.post('/api/staff/desk', { data: { type: 'order', number, status } })).ok()).toBe(true);
    await page.reload();
    await expect(pane.locator('.dk-paper-head')).toContainText(new RegExp(`Paid and picked up \\d+ \\w+ ${year}`));
    await expect(pane.locator('.dk-paper-foot')).not.toContainText('/track');

    const repair = await (await request.post('/api/repairs', { data: { key: crypto.randomUUID(), name: 'Paper Test', phone: phoneNumber(), model: 'iPhone 14 Pro', services: ['screen'], preferred_date: new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10), preferred_time: 'Morning' } })).json();
    await page.goto(`/admin?x=1#Repairs/${repair.number}`);
    await expect(pane.getByRole('heading', { name: `Repair ${repair.number}` })).toBeVisible();
    await expect(pane.locator('.dk-paper-foot')).toContainText(words.warrantyRepair);
    await expect(pane.locator('.dk-paper-foot')).not.toContainText(words.returns);

    // What the owner has not typed is left out, not made up.
    await keep(Object.keys(words).map((key) => ({ key, value: '' })));
    await page.goto(`/admin?x=2#Orders/${number}`);
    await expect(pane.getByRole('heading', { name: `Order ${number}` })).toBeVisible();
    await expect(pane.locator('.dk-paper-foot')).toHaveCount(0);
    await expect(pane.locator('address')).toHaveText('');
  } finally {
    await keep(Object.keys(words).map((key) => ({ key, value: before.find((r) => r.key === key)?.value ?? '' })));
  }
});

test('shop details typed in Settings show on the site, and a repair is then one message', async ({ page, request }) => {
  const mine = 'key=in.(whatsapp,phoneDisplay,hoursEn,instagram)';
  const before = await (await request.get(`${rest}/settings?select=key,value&${mine}`, { headers })).json();
  try {
    await signIn(page);
    await open(page, 'Settings');
    await page.getByLabel('Phone number to show').fill('70 555 123');
    await page.getByLabel('WhatsApp number').fill('70 555 123');
    await page.getByLabel('Instagram link').fill('not a link');
    await page.getByRole('button', { name: 'Save contact' }).click();
    await expect(page.locator('.field .error')).toHaveText('Paste the full link, starting with https.');
    await page.getByLabel('Instagram link').fill('instagram.com/test-shop');
    await page.getByLabel('Opening hours').fill('Monday to Friday 10:00 to 19:00');
    await page.getByRole('button', { name: 'Save contact' }).click();
    await expect(page.getByText('Saved. The site shows it now.')).toBeVisible();
    const html = await (await request.get('/contact')).text();
    expect(html).toContain('70 555 123');
    expect(html).toContain('Monday to Friday 10:00 to 19:00');
    expect(html).toContain('https://instagram.com/test-shop');
    await page.goto('/');
    // In the first screen, and in the corner once that one has scrolled away.
    const chat = page.getByRole('link', { name: 'Message us on WhatsApp' });
    await expect(chat).toHaveCount(1);
    await expect(chat).toHaveAttribute('href', /^https:\/\/wa\.me\/96170555123\?/);
    await page.locator('.ways').scrollIntoViewIfNeeded();
    await expect(page.locator('[data-chat]').getByRole('link')).toBeVisible();
    // The end of the site has its own way to WhatsApp, so the round button leaves it alone.
    await page.locator('footer').getByRole('link', { name: 'WhatsApp' }).scrollIntoViewIfNeeded();
    await expect(page.locator('[data-chat] a')).toBeHidden();
    // Asking by chat: the message says which one, links to it, and does not pretend to be an order.
    await page.goto('/shop/iphone-15-pro');
    await choose(page, '512GB');
    await page.locator('.swatch', { hasText: 'Black titanium' }).locator('input').check();
    const message = async (link: Locator) => new URL((await link.getAttribute('href'))!).searchParams.get('text')!;
    const question = await message(page.getByRole('link', { name: 'Ask about this on WhatsApp' }));
    expect(question).toContain('iPhone 15 Pro, 512GB, Black titanium, $999');
    expect(question).toContain('/shop/iphone-15-pro?storage=512GB&colour=Black+titanium');
    await page.locator('.add').click();
    await page.goto('/checkout');
    await choose(page, 'In the city');
    await expect.poll(() => message(page.getByRole('link', { name: 'Ask about this on WhatsApp' }))).toMatch(/1 x iPhone 15 Pro, 512GB, Black titanium, \$999[\s\S]*This is a question, not an order yet\./);

    // The customer writes what is wrong, and the shop answers in the chat. Nothing else is asked, and nothing is sent without words.
    await page.goto('/repair?fix=screen&model=iPhone+14');
    const box = page.getByLabel('What is wrong with your iPhone?'), send = page.getByRole('button', { name: 'Send on WhatsApp' });
    await expect(box).toHaveValue('I have an iPhone 14. The screen is broken.');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.evaluate(() => { (window as unknown as { went: string[] }).went = []; window.open = (to) => { (window as unknown as { went: string[] }).went.push(String(to)); return null; }; });
    const went = () => page.evaluate(() => (window as unknown as { went: string[] }).went);
    await box.fill('I have an iPhone 14. ');
    await send.click();
    await expect(page.getByText('Write in a few words what is wrong.')).toBeVisible();
    await expect(box).toBeFocused();
    expect(await went()).toEqual([]);
    await box.fill('It fell & the screen stays black?');
    await send.click();
    const [to] = await went();
    expect(new URL(to).pathname).toBe('/96170555123');
    expect(new URL(to).searchParams.get('text')).toBe('Hello iPhone World, I need a repair. It fell & the screen stays black?');
    await page.setViewportSize({ width: 320, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  } finally {
    await request.delete(`${rest}/settings?${mine}`, { headers });
    if (before.length) await request.post(`${rest}/settings`, { headers, data: before });
    await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } });
  }
});

test('reviews: only what the owner typed, on the home page at once and gone at once', async ({ page, request }) => {
  await request.delete(`${rest}/settings?key=eq.reviews`, { headers });
  // Those on the site come first. Under them stand words of customers that could go there too.
  const shown = page.locator('.dk-team').first().locator('> li');
  try {
    await signIn(page);
    await page.goto('/admin#Website/reviews');
    await expect(page.getByText('No review yet.')).toBeVisible();
    await page.getByRole('button', { name: 'Add a review' }).click();
    const save = page.getByRole('button', { name: 'Save review' });
    await save.click();
    await expect(page.getByText('Write the name of the customer.')).toBeVisible();
    await expect(page.getByText('Write what they said.')).toBeVisible();
    const write = async (name: string, words: string, stars = '5', about = '') => {
      await page.getByLabel('Name of the customer').fill(name);
      await page.getByRole('combobox', { name: 'Stars' }).selectOption(stars);
      await page.getByLabel('What they wrote').fill(words);
      await page.getByLabel('What it was about').fill(about);
      await save.click();
      await expect(save).toHaveCount(0);
    };
    await write('Rami', 'Words for <b>this</b> test.', '4', 'Repair');
    await expect(shown).toHaveCount(1);
    await page.goto('/');
    const part = page.locator('section', { has: page.locator('#said') });
    await expect(part.getByText('Words for <b>this</b> test.')).toBeVisible();
    await expect(part.getByRole('img', { name: '4 of 5 stars' })).toHaveCount(1);

    // From four on they pass by. Whoever listens to the page still hears each one once.
    await page.goto('/admin?x=1#Website/reviews');
    for (const name of ['Lea', 'Omar', 'Nour']) { await page.getByRole('button', { name: 'Add a review' }).click(); await write(name, `What ${name} said, for this test.`); }
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.goto('/privacy');
    await expect(page.locator('main')).toContainText('If you write a review and say yes to it');
    await page.goto('/');
    await part.scrollIntoViewIfNeeded();
    await expect(part.getByText('What Nour said, for this test.').first()).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

    // Changed and taken off again.
    await page.goto('/admin?x=2#Website/reviews');
    await page.getByRole('button', { name: 'Change the review of Lea' }).click();
    await write('Lea', 'Other words, for this test.', '5');
    await page.getByRole('button', { name: 'Change the review of Rami' }).click();
    await page.getByRole('button', { name: 'Take it off the site' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Take it off' }).click();
    await expect(shown).toHaveCount(3);
    const html = await (await request.get('/')).text();
    expect(html).toContain('Other words, for this test.');
    expect(html).not.toContain('What Lea said');
    expect(html).not.toContain('Rami');
    const wrong = (review: object) => page.request.post('/api/staff/desk', { data: { type: 'reviews', reviews: [{ name: 'A', stars: 5, words: 'Good shop', about: '', ...review }] } });
    for (const review of [{ stars: 6 }, { stars: 0 }, { words: '' }, { name: ' ' }, { words: 'x'.repeat(281) }]) expect((await wrong(review)).status()).toBe(422);
  } finally {
    await request.delete(`${rest}/settings?key=eq.reviews`, { headers });
    await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } });
  }
});

test('the gift card: small while people shop, theirs by phone number, and one gift for six orders', async ({ page, request, browser }) => {
  test.setTimeout(60_000);
  const phone = phoneNumber();
  const saved = async () => (await (await request.get(`${rest}/settings?select=key,value&key=eq.whatsapp`, { headers })).json())[0]?.value ?? '';
  const whatsapp = await saved();
  const keep = (key: string, value: unknown) => request.post(`${rest}/settings?on_conflict=key`, { headers: { ...headers, Prefer: 'resolution=merge-duplicates' }, data: [{ key, value }] });
  try {
    // While it is off, the shop says nothing about it, and nobody can ask.
    await page.goto('/shop');
    await expect(page.locator('.gc')).toHaveCount(0);
    expect((await request.post('/api/card', { data: { number: 'IW-000000', phone } })).status()).toBe(404);
    await expect(page.locator('body')).not.toContainText('Gift card');

    await keep('whatsapp', '96170555123');
    await signIn(page);
    const charger = await newProduct(page.request, { price: 40, pieces: [{ quantity: 9 }] }), clip = await newProduct(page.request, { price: 5 });
    await page.goto('/admin?x=1#Website/gifts');
    const form = page.locator('.dk-form');
    await form.getByLabel('Customers can collect').check();
    await form.getByRole('button', { name: 'Save the gift card' }).click();
    await expect(form.getByText('Say what they get.')).toBeVisible();
    await form.getByLabel('The gift for any six orders').fill('A cable, for this test');
    await form.getByLabel('They get this instead').first().fill('$25 off, for this test');
    await form.getByRole('button', { name: 'Save the gift card' }).click();
    await expect(form.getByText('From how much on?')).toBeVisible();
    await form.getByLabel('When the six cost at least $').first().fill('200');
    await form.getByLabel('Smallest order that counts, in $').fill('20');
    await form.getByRole('button', { name: 'Save the gift card' }).click();
    await expect(page.locator('.dk-said')).toHaveText('Customers can collect now');

    // Somebody who never bought here, on a phone.
    const visitor = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, baseURL: new URL(page.url()).origin, extraHTTPHeaders: { 'CF-Connecting-IP': '2001:db8::6:1' } });
    const v = await visitor.newPage();
    await v.goto('/shop');
    const card = v.locator('.gc.float'), box = async (l: typeof card) => (await l.boundingBox())!;
    await expect(card).toContainText('The more you buy, the bigger your gift');
    // It never lies on the filters. On a low screen they stand in its corner, so it waits until they have moved up.
    await expect(card).not.toHaveAttribute('data-waits');
    await v.setViewportSize({ width: 390, height: Math.round((await box(v.locator('[data-stays]'))).y) + 120 });
    await expect(card).toHaveAttribute('data-waits', 'true');
    await expect(card).toBeHidden();
    await v.evaluate(() => scrollTo(0, 300));
    await expect(card).toBeVisible();
    await expect(card).not.toHaveAttribute('data-small');
    await v.evaluate(() => scrollTo(0, 0));
    await expect(card).toBeHidden();
    await v.setViewportSize({ width: 390, height: 760 });
    await expect(card).toBeVisible();
    const full = await box(card), dock = await box(v.locator('.dock'));
    expect(full.height).toBeLessThanOrEqual(56);
    expect(full.x + full.width).toBeLessThanOrEqual(390);
    // On a phone nothing else floats next to it: WhatsApp is in the menu and at the end of the page.
    await expect(v.locator('.wa')).toBeHidden();
    expect(full.y + full.height).toBeLessThan(dock.y);
    expect(await card.locator('.gc-words > *').evaluateAll((all) => all.filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.textContent))).toEqual([]);
    // The sentence stands on two lines, and is whole on the smallest phone too.
    for (const width of [360, 320]) {
      await v.setViewportSize({ width, height: 760 });
      await expect(card.getByText('the bigger your gift')).toBeVisible();
      expect(await card.locator('.gc-words > *').evaluateAll((all) => all.filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.textContent))).toEqual([]);
    }
    await v.setViewportSize({ width: 390, height: 760 });
    // It gets out of the way while they look through the list, and comes back when they go up again.
    await v.evaluate(() => scrollTo(0, 900));
    await expect(card).toHaveAttribute('data-small', 'true');
    await expect.poll(async () => (await box(card)).width).toBeLessThan(72);
    await v.evaluate(() => scrollTo(0, 700));
    await expect(card).not.toHaveAttribute('data-small');
    await card.getByRole('button').click();
    const whole = v.getByRole('dialog', { name: 'The more you buy, the bigger your gift' });
    await expect(whole).toContainText('Orders from $20 count');
    // Which gift belongs to which amount is not in the page at all, not even where nobody looks.
    const sent = await (await v.request.get('/shop')).text();
    for (const text of ['A cable, for this test', '$25 off, for this test']) { await expect(whole).not.toContainText(text); expect(sent).not.toContain(text); }
    await expect(whole.getByRole('button', { name: 'Choose my first order' })).toBeInViewport({ ratio: 1 });
    await v.waitForTimeout(350);
    expect((await new AxeBuilder({ page: v }).analyze()).violations).toEqual([]);
    await whole.getByRole('button', { name: 'Choose my first order' }).click();
    await expect(whole).toHaveCount(0);

    // A product that is too small for a place says so, and is not where anybody should start.
    await v.goto(`/shop/${clip.slug}`);
    await expect(v.locator('.gc.row')).toContainText('Orders from $20 count');
    await v.locator('.gc.row').getByRole('button').click();
    await expect(v.getByRole('button', { name: 'Start with this one' })).toHaveCount(0);

    // Their first order connects this phone with their number.
    await v.goto(`/shop/${charger.slug}`);
    await expect(v.locator('.gc.row')).toContainText('The more you buy, the bigger your gift');
    await v.locator('.add').click();
    await expect(v.locator('.add')).toHaveAttribute('data-added', 'true');
    await v.goto('/checkout');
    await choose(v, 'I will pick it up');
    await v.getByLabel('Full name').fill('Gift Test');
    await v.getByLabel('Phone number').fill(phone);
    await v.getByRole('button', { name: /^Place order/ }).click();
    await expect(v.locator('.gc-line')).toContainText('Your place is on its way', { timeout: 15_000 });
    // The browser keeps how the card looks, never whose it is.
    const kept = await v.evaluate(() => localStorage.getItem('iw-card')!);
    expect(kept).not.toContain(phone);
    const { number } = JSON.parse(kept) as { number: string };
    await v.goto('/shop');
    await expect(card).toContainText('Your place is on its way');

    const deliver = async (n: string) => { for (const status of ['confirmed', 'delivered']) expect((await page.request.post('/api/staff/desk', { data: { type: 'order', number: n, status } })).ok()).toBe(true); };
    const older = () => v.evaluate(() => localStorage.setItem('iw-card', JSON.stringify({ ...JSON.parse(localStorage.getItem('iw-card')!), at: 0 })));
    await deliver(number);
    await older();
    await v.goto('/shop');
    await expect(card).toContainText('5 more orders to your gift');
    await expect(card).toContainText('1 of 6 places full');

    // Five more, with the number typed in another way.
    for (let i = 0; i < 5; i++) {
      const order = await request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Gift Test', phone: `+961 ${phone}`, payment_method: 'pickup', expected_total: 40, items: [{ slug: charger.slug, qty: 1 }] } });
      await deliver((await order.json()).number);
    }
    // Anybody can order with this number. That opens nothing of the card, until somebody at the shop handed that order over.
    const stranger = await (await request.post('/api/orders', { data: { key: crypto.randomUUID(), name: 'Somebody Else', phone, payment_method: 'pickup', expected_total: 40, items: [{ slug: charger.slug, qty: 1 }] } })).json();
    expect(await (await request.post('/api/card', { data: { number: stranger.number, phone } })).json()).toMatchObject({ proven: false, have: 0, coming: 1, spent: 0, gift: null });
    expect((await page.request.post('/api/staff/desk', { data: { type: 'order', number: stranger.number, status: 'cancelled' } })).ok()).toBe(true);
    // Another browser: the number alone opens nothing, the reference with it does.
    const other = await browser.newContext({ viewport: { width: 1280, height: 860 }, baseURL: new URL(page.url()).origin, extraHTTPHeaders: { 'CF-Connecting-IP': '2001:db8::6:2' } });
    const o = await other.newPage();
    await o.goto('/shop');
    await o.locator('.gc').getByRole('button').click();
    await o.getByRole('button', { name: 'I ordered before' }).click();
    await o.getByLabel('Phone number you gave us').fill(phone);
    await o.getByLabel('Reference of an order').fill('IW-000000');
    await o.getByRole('button', { name: 'Find my card' }).click();
    await expect(o.getByText('No order matches that reference')).toBeVisible();
    await o.getByLabel('Reference of an order').fill(number.toLowerCase());
    await o.getByRole('button', { name: 'Find my card' }).click();
    const ready = o.getByRole('dialog', { name: 'Your gift is ready' });
    await expect(ready).toContainText('Your six orders came to $240. This is yours: $25 off, for this test.');
    expect(decodeURIComponent((await ready.getByRole('link', { name: 'Ask for my gift' }).getAttribute('href'))!)).toContain(number);
    await o.waitForTimeout(350);
    expect((await new AxeBuilder({ page: o }).analyze()).violations).toEqual([]);
    await other.close();

    // The desk says so by itself, on the dashboard and in the order.
    await page.goto(`/admin?x=2#Orders/${number}`);
    await expect(page.locator('.dk-gift')).toContainText('$25 off, for this test');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.dk-gift')).toBeHidden();
    await page.emulateMedia({ media: 'screen' });
    // The menu changes its colour for a moment, and half of that has too little contrast.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/admin?x=3#Dashboard');
    await page.getByRole('link', { name: 'gift card is full' }).click();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    const give = page.getByRole('button', { name: 'Gift given to Gift Test' });
    await give.click();
    await page.getByRole('button', { name: 'They have it' }).click();
    await expect(page.locator('.dk-said')).toHaveText('Gift Test has the gift');
    await expect(give).toHaveCount(0);
    // A slip of the finger can be put right.
    await page.getByRole('button', { name: 'Undo the gift for Gift Test' }).click();
    await page.getByRole('button', { name: 'Put them back' }).click();
    await expect(give).toBeVisible();
    await give.click();
    await page.getByRole('button', { name: 'They have it' }).click();
    await expect(give).toHaveCount(0);

    // The card starts again.
    await older();
    await v.goto('/shop');
    await expect(card).toContainText('The more you buy, the bigger your gift');
    await v.goto('/privacy');
    await expect(v.locator('main')).toContainText('For the gift card');
    await visitor.close();
    for (const p of [charger, clip]) expect((await page.request.post('/api/staff/desk', { data: { type: 'product_delete', id: p.id } })).ok()).toBe(true);
  } finally {
    await request.delete(`${rest}/settings?key=eq.giftCard`, { headers });
    await request.delete(`${rest}/gifts?id=gt.0`, { headers });
    await keep('whatsapp', whatsapp);
    await signIn(page).catch(() => {});
    await page.request.post('/api/staff/desk', { data: { type: 'free_delivery', over: 0 } });
  }
});

test('the owner makes a new arrival of their own: a picture and words first, the product later', async ({ page, request }) => {
  const mine = page.locator('.dk-slides > li').last(), saved = page.locator('.dk-said');
  const own = page.locator('[data-arrivals] li', { has: page.getByRole('heading', { name: 'iPhone 18 Pro Max' }) });
  const save = async () => { const b = page.getByRole('button', { name: 'Save the banner' }); await b.click(); await expect(saved).toHaveText('The banner is on the home page'); await expect(b).toHaveCount(0); };
  try {
    await signIn(page);
    await open(page, 'Website');
    await page.getByRole('button', { name: 'Make your own' }).click();
    await expect(mine.locator('.dk-why')).toContainText('Add a picture, then it shows');
    const photo = Buffer.from(await page.evaluate(() => {
      const c = Object.assign(document.createElement('canvas'), { width: 1200, height: 1600 }), pen = c.getContext('2d')!;
      pen.fillStyle = '#30343a'; pen.fillRect(400, 300, 400, 860);
      return c.toDataURL('image/png').split(',')[1];
    }), 'base64');
    await page.route('**/api/staff/cutout', (route) => route.fulfill({ status: 200, contentType: 'image/png', body: photo }));
    await mine.locator('input[type=file]').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: photo });
    await expect(mine.getByRole('radio', { name: 'On its own' })).toBeChecked({ timeout: 20_000 });
    await expect(mine.locator('.dk-why')).toContainText('Add a name, then it shows');
    await mine.getByLabel('Name', { exact: true }).fill('iPhone 18 Pro Max');
    await mine.getByLabel('Line under it').fill('Three new colours');
    await expect(mine.locator('.dk-why')).toHaveCount(0);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await save();

    // No product and no price yet, so the button asks the shop.
    await page.goto('/');
    await expect(own.locator('.new-about')).toHaveText('Three new colours');
    await expect(own.locator('.new-price')).toHaveCount(0);
    await expect(own.getByRole('link', { name: /^Ask us about it ?: iPhone 18 Pro Max/ })).toHaveAttribute('href', /wa\.me|\/contact/);
    expect((await new AxeBuilder({ page }).include('[data-arrivals]').analyze()).violations).toEqual([]);

    // Now the product is there. Its price stands on its own page, not in the banner.
    await page.goto('/admin#Website/banner');
    await page.getByRole('button', { name: 'Picture and words, iPhone 18 Pro Max' }).click();
    await mine.getByRole('button', { name: 'Choose the product' }).click();
    const list = page.getByRole('dialog', { name: 'What “Buy now” opens' });
    await list.getByLabel('Find a product').fill('airpods pro');
    await list.getByRole('button', { name: /AirPods Pro/ }).first().click();
    await expect(mine.locator('.dk-goes')).toContainText('“Buy now” opens AirPods Pro');
    await save();
    await page.goto('/');
    await expect(own.locator('.new-price b')).toHaveCount(0);
    await own.getByRole('link', { name: /^Buy now ?: AirPods Pro/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('AirPods Pro');
  } finally {
    await letShopChoose(page, request);
  }
});
