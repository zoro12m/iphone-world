#!/usr/bin/env node
/**
 * Walks through the trial copy the way the owner does, in both systems.
 *   node check.mjs <folder that build.mjs wrote> [--only name] [--pictures <folder>]
 */
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';
import { chromium } from '../node_modules/playwright/index.mjs';
import { fakeCamera, madeUpBarcode, photoOf } from '../tests/support/barcode.ts';

const dir = resolve(process.argv[2]), option = (name) => { const i = process.argv.indexOf(name); return i < 0 ? null : process.argv[i + 1]; };
const only = option('--only'), pictures = option('--pictures');
if (pictures) mkdirSync(pictures, { recursive: true });
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
const missing = [];
// A folder of its own and strict rules about where things may come from, like the place it is published on.
const policy = "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' data: blob:; worker-src 'self' blob:; frame-src 'self'";
const server = createServer((q, r) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname), file = path.startsWith('/_f/trial/') && !path.includes('..') ? join(dir, path.slice(10) || 'index.html') : '';
  if (!file || !existsSync(file)) { if (path !== '/favicon.ico') missing.push(path); r.writeHead(404); return void r.end(); }
  r.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Content-Security-Policy': policy });
  r.end(readFileSync(file));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const home = `http://127.0.0.1:${server.address().port}/_f/trial/`;
const is = (ok, what) => { if (!ok) throw new Error(what); };

async function visit(browser, viewport, walk, name, engine) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce', ...(viewport.width < 600 && engine === 'chromium' && { hasTouch: true, isMobile: true }) }), page = await context.newPage(), wrong = [];
  page.setDefaultTimeout(10_000);
  page.on('pageerror', (e) => wrong.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') wrong.push(m.text()); });
  const pane = (title) => page.frameLocator(`iframe[title="${title}"]:not(.waiting):not(.off)`);
  const at = {
    page, context, shop: pane('الموقع'), desk: pane('المكتب'), ledger: pane('سيستمك'),
    tap: (where, label) => where.getByRole('button', { name: label }).filter({ visible: true }).first().click(),
    open: async () => { await page.goto(home); await page.locator('#wait').waitFor({ state: 'hidden', timeout: 25_000 }); },
    step: async (key) => { if (viewport.width < 1021) await page.locator('#tabs [data-view-to=guide]').click(); const li = page.locator(`#step-${key}`); if (!(await li.locator('.act').first().isVisible())) await li.locator('.name').click(); await li.locator('.act').last().click(); },
    done: (key) => page.locator(`#step-${key}.ok`).waitFor({ state: 'attached', timeout: 10_000 }),
    told: (text) => page.locator('#talk li', { hasText: text }).first().waitFor({ state: 'attached', timeout: 10_000 }),
    shoot: async (as) => { if (pictures) { await page.waitForTimeout(500); await page.screenshot({ path: join(pictures, `${engine}-${name}-${as}.png`) }); } },
  };
  if (engine === 'chromium') at.camera = await fakeCamera(page);
  const from = Date.now();
  try {
    await at.open();
    await walk(at);
    is(!wrong.length, `The page complained: ${wrong.slice(0, 4).join(' / ')}`);
    console.log(`ok    ${engine} ${name} (${((Date.now() - from) / 1000).toFixed(1)} s)`);
    return true;
  } catch (error) {
    if (pictures) await page.screenshot({ path: join(pictures, `${engine}-${name}-stopped.png`) }).catch(() => {});
    console.log(`FAIL  ${engine} ${name}: ${error.message.split('\n').slice(0, 6).join('\n        ')}\n        ${wrong.join('\n        ')}`);
    return false;
  } finally { await context.close(); }
}

const order = async ({ shop, tap }) => {
  await tap(shop, /Add to bag/);
  await shop.locator('a[href="/checkout"]').filter({ visible: true }).first().click();
  await shop.getByRole('radio', { name: /pick it up/ }).check();
  await shop.getByLabel('Full name').fill('Trial Buyer');
  await shop.getByLabel('Phone number').fill('70 000 050');
  await tap(shop, /Place order/);
  await shop.getByText('We have your order').waitFor();
};
const approve = async ({ ledger, tap }) => {
  await ledger.getByRole('button', { name: /^Team · 1/ }).click({ timeout: 12_000 });
  await tap(ledger, /^Review$/);
  await tap(ledger, /^Approve$/);
};
const walks = {
  /** The planets of the first screen break with three taps, and a bag never holds more than there are. */
  async planet(at) {
    const { shop, page } = at, small = page.viewportSize().width < 1021;
    if (small) await page.locator('#tabs [data-view-to=shop]').click();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await shop.locator('[data-hero][style*="manipulation"]').waitFor();
    for (let i = 0; i < 3; i++) {
      const box = await shop.locator('.p2').boundingBox();
      await page.mouse.click(box.x + box.width / 2 + i * 2, box.y + box.height / 2);
      if (i === 1) await at.shoot('cracked');
    }
    await shop.locator('body > div > canvas').waitFor();
    await at.shoot('burst');
    await shop.locator('body > div > canvas').waitFor({ state: 'detached' });
    const one = shop.locator('[data-add*=\'"most":1}\'], [data-add*=\'"most":1,\']').first();
    if (await one.count()) { for (let i = 0; i < 4; i++) await one.dispatchEvent('click'); await shop.locator('[data-bag-count]', { hasText: /^1$/ }).filter({ visible: true }).first().waitFor(); }
  },
  /** What came with the large check of 31 December: search, a repair of WhatsApp, many prices. */
  async fresh(at) {
    const { shop, desk, page, done, tap } = at, small = page.viewportSize().width < 1021;
    const guide = async () => { if (small) await page.locator('#tabs [data-view-to=guide]').click(); };
    await guide();
    if (!(await page.locator('#step-look .act').first().isVisible())) await page.locator('#step-look .name').click();
    await page.locator('#step-look .act').first().click();
    for (const [words, answer] of [['chargr', 'charger'], ['شاحن', 'charger'], ['washing machine', 'We have nothing called']]) {
      await shop.locator('input[role=combobox]').filter({ visible: true }).first().fill(words);
      await shop.getByText(new RegExp(answer, 'i')).filter({ visible: true }).first().waitFor();
      await at.shoot(`search-${answer.slice(0, 5)}`);
    }
    await done('look');
    const open = async (step) => { await guide(); if (!(await page.locator(`#step-${step} .act`).first().isVisible())) await page.locator(`#step-${step} .name`).click(); await page.locator(`#step-${step} .act`).first().click(); };
    await open('mend');
    await tap(desk, 'New repair');
    await desk.getByLabel('Which phone?').fill('iPhone 13');
    await desk.getByLabel('Their name').fill('Trial Person');
    await desk.locator('.dk-move').getByRole('checkbox', { name: 'Screen' }).check({ force: true });
    await desk.getByLabel('Their phone number').fill('71/123456');
    await desk.getByText('Your price list says').waitFor();
    await at.shoot('repair');
    await tap(desk, 'Save the repair');
    await done('mend');
    await open('many');
    await tap(desk, 'Change many prices');
    await at.shoot('prices');
    await desk.getByLabel('By how much').fill('10');
    await desk.locator('dialog[open]').getByRole('button', { name: /^Change \d+ price/ }).click();
    await done('many');
    await at.shoot('prices-after');
  },
  /** What came with the second round of 1 January: a customer who cancels alone, a page for an iPhone, many products from a list, a picture to post. */
  async own(at) {
    const { shop, desk, page, done, tap } = at, small = page.viewportSize().width < 1021;
    const open = async (step, n = 0) => { if (small) await page.locator('#tabs [data-view-to=guide]').click(); const act = page.locator(`#step-${step} .act`).nth(n); if (!(await act.isVisible())) await page.locator(`#step-${step} .name`).click(); await act.click(); };
    await open('look', 2);
    await shop.getByRole('heading', { name: 'iPhone 15 Pro', level: 1 }).waitFor();
    await shop.getByText('$219').first().waitFor();
    await at.shoot('model');
    await open('answer');
    await tap(shop, /Add to bag/);
    await shop.getByRole('link', { name: /^Bag/ }).filter({ visible: true }).first().click();
    await shop.locator('.choice', { hasText: 'I will pick it up' }).locator('input').check({ force: true });
    await shop.getByLabel('Full name').fill('Trial Person');
    await shop.getByLabel('Phone number').fill('70 555 444');
    await tap(shop, /Place order/);
    await shop.getByRole('link', { name: 'Track this order' }).click();
    await tap(shop, 'Cancel this order');
    await at.shoot('cancel');
    await tap(shop, 'Yes, cancel it');
    await shop.getByRole('heading', { name: 'Cancelled' }).waitFor();
    await done('answer');
    await open('list');
    await desk.getByRole('textbox', { name: 'Your list' }).fill('Trial cable 2m - 9$\n3 x Trial case iPhone 16 - 12.5$');
    await at.shoot('list');
    await tap(desk, 'Add 2 products');
    await done('list');
    await desk.getByRole('dialog', { name: 'Add many products' }).getByRole('button', { name: 'Close' }).click();
    await open('cut');
    await desk.getByRole('button', { name: /iPhone 13 Pro/ }).or(desk.getByRole('link', { name: /iPhone 13 Pro/ })).filter({ visible: true }).first().click();
    await tap(desk, 'Picture to post');
    await desk.getByRole('img', { name: /^The picture to post/ }).waitFor();
    await at.shoot('post');
  },
  async gift(at) {
    const { shop, desk, page, tap } = at, small = page.viewportSize().width < 1021;
    await page.locator('#step-gift .name').click();
    await page.locator('#step-gift .act').first().click();
    await shop.locator('.gc.float').getByText('The more you buy,').waitFor();
    await at.shoot('small');
    await shop.locator('.gc-open').click();
    await shop.getByText('what they cost together decides how big it is').waitFor();
    await at.shoot('whole');
    // Her card, with the reference of one of her orders.
    await tap(shop, 'I ordered before');
    await shop.getByLabel('Reference of an order').fill('IW-TRY222');
    await shop.getByLabel('Phone number you gave us').fill('70 000 007');
    await tap(shop, 'Find my card');
    await shop.getByText('Your gift is ready').first().waitFor();
    await at.shoot('ready');
    if (small) await page.locator('#tabs [data-view-to=guide]').click();
    await at.step('gift');
    await tap(desk, 'Gift given to Samar (made up)');
    await tap(desk, 'They have it');
    await at.done('gift');
    await at.shoot('given');
  },
  async sale(at) {
    const { desk, ledger, page, tap } = at;
    await at.step('buy');
    await order(at);
    await at.done('buy');
    await at.step('deliver');
    await desk.getByText('Trial Buyer').first().click();
    await tap(desk, 'Confirm the order');
    await tap(desk, 'They picked it up');
    await at.told('ناطرة موافقتك');
    await desk.getByText('Waits for a yes').first().waitFor();
    await at.shoot('waits');
    await at.step('approve');
    await approve(at);
    await at.told('سيستمك وافق، وصل رقم 1');
    if (page.viewportSize().width < 1021) await page.locator('#tabs [data-view-to=desk]').click();
    await desk.getByText('Receipt 1').waitFor();
    await at.done('approve');
    await at.shoot('approved');
    // The profit counts in the ledger: 1,150 less the 1,010 it cost.
    if (page.viewportSize().width < 1021) await page.locator('#tabs [data-view-to=ledger]').click();
    await ledger.getByText('$12,895.00').first().waitFor();
    // Everything is still there after the page was closed.
    await page.reload();
    await page.locator('#wait').waitFor({ state: 'hidden', timeout: 25_000 });
    await at.done('approve');
  },
  async phones(at) {
    const { shop, desk, ledger, page, tap } = at, small = page.viewportSize().width < 1021;
    await at.step('sell');
    await tap(ledger, /^Telephone cash$/);
    await ledger.locator('article.phoneRow', { hasText: 'iPhone 15 Pro Max' }).getByRole('button', { name: 'Sell' }).click();
    await tap(ledger, 'Record sale');
    await at.done('sell');
    await at.told('طلع من سيستمك');
    if (small) await page.locator('#tabs [data-view-to=shop]').click();
    await shop.locator('a[href="/shop"]').filter({ visible: true }).first().click();
    await page.waitForFunction(() => document.getElementById('at').textContent === '/shop');
    await shop.locator('[data-grid] a[href="/shop/iphone-17-pro"]').first().waitFor();
    is(await shop.locator('a[href="/shop/iphone-15-pro-max"]').count() === 0, 'A phone that was sold in the ledger is still in the shop');
    // It is there, and somebody ordered it.
    is(await shop.locator('a[href="/shop/iphone-13"]').count() === 0, 'A pre-owned phone that is ordered is still in the list');
    // A new one in the ledger comes to the desk, and from there into the shop.
    if (small) await page.locator('#tabs [data-view-to=ledger]').click();
    await ledger.locator('#toast, .toast').first().waitFor({ state: 'hidden' }).catch(() => {});
    if (await ledger.locator('dialog[open]').count()) await page.keyboard.press('Escape');
    await tap(ledger, /Add phone/);
    await ledger.getByLabel('Phone name').fill('14 pro max');
    await ledger.getByLabel('Purchase price (USD)').fill('430');
    await ledger.getByLabel(/^Selling price/).first().fill('520');
    await ledger.locator('dialog[open]').getByRole('button', { name: 'Add phone' }).click();
    await at.done('add');
    await at.step('add');
    await desk.getByText(/14 pro max/i).first().waitFor();
    await at.shoot('new-phone');
    // All that wait go in the shop together, those without a price once they have one.
    for (const price of await desk.locator('.dk-phones').getByRole('spinbutton').all()) if (!(await price.inputValue())) await price.fill('250');
    await at.shoot('several');
    await tap(desk.locator('.dk-savebar'), 'Put in the shop');
    await desk.getByText(/phones are in the shop/).waitFor();
    await page.locator(small ? '#tabs [data-view-to=shop]' : '.pick [data-view-to=shop]').click();
    await shop.locator('a[href="/shop"]').filter({ visible: true }).first().click();
    await shop.locator('[data-grid] a[href="/shop/iphone-14-pro-max"]').first().waitFor();
  },
  async goods(at) {
    const { desk, ledger, page, tap } = at;
    await at.step('stock');
    await desk.getByRole('heading', { name: 'Write down a purchase' }).waitFor();
    await at.shoot('buying');
    // A few letters or the short code are enough.
    await desk.getByRole('searchbox', { name: 'Product' }).fill('mc');
    await desk.getByRole('searchbox', { name: 'Product' }).press('Enter');
    await desk.getByLabel('How many?').fill('5');
    await desk.getByLabel('One cost, in $').fill('20');
    await desk.getByLabel('Supplier').fill('Trial supplier');
    await desk.getByRole('button', { name: /Save/ }).filter({ visible: true }).last().click();
    await at.done('stock');
    await at.told('شراء بضاعة');
    if (page.viewportSize().width < 1021) await page.locator('#tabs [data-view-to=ledger]').click();
    await ledger.locator('#toast, .toast').first().waitFor({ state: 'hidden' }).catch(() => {});
    await approve(at);
    await at.told('سيستمك وافق');
    // Goods, not money out: they lie in Inventory now, at what they cost.
    if (await ledger.locator('dialog[open]').count()) await page.keyboard.press('Escape');
    await tap(ledger, /^Overview$/);
    await tap(ledger, /^Inventory/);
    await ledger.getByRole('dialog', { name: 'Inventory' }).getByText(/^Buy stock ·/).first().waitFor();
    await at.shoot('inventory');
  },
  async scan(at) {
    const { desk, page, tap } = at, code = madeUpBarcode();
    await at.step('scan');
    await desk.locator('.dk-goods').waitFor();
    // A photo, for where the camera stays closed.
    await desk.getByRole('button', { name: 'Scan', exact: true }).click();
    await desk.locator('.dk-ways input[type=file][accept^=image]').setInputFiles(await photoOf(page, code));
    await desk.getByRole('dialog', { name: 'A new code' }).waitFor();
    await desk.getByLabel('Which product is it?').fill('ap');
    await desk.getByLabel('Which product is it?').press('Enter');
    await tap(desk, 'Remember it');
    await at.done('scan');
    await tap(desk, /Scan again/);
    // And the camera of the page around it.
    await desk.locator('.dk-eye[data-on]').waitFor();
    await at.camera.show(code);
    await desk.getByRole('dialog', { name: 'This is' }).getByText('AirPods Pro').first().waitFor();
    await at.shoot('found');
    await tap(desk, 'Receive');
    await desk.getByRole('dialog').getByText('AirPods Pro').first().waitFor();
  },
  async photo(at) {
    const { shop, desk, page, tap } = at, small = page.viewportSize().width < 1021;
    // Two photos of somebody's own, one of them in the format of a phone. Each gets the look of the shop by itself, in the desk and in the shop.
    await page.locator(`${small ? '#tabs' : '.pick'} [data-view-to=desk]`).click();
    await desk.getByRole('heading', { name: 'Dashboard' }).first().waitFor();
    await desk.locator('body').evaluate(() => { location.hash = '#Products'; });
    await desk.getByRole('button', { name: /AirPods Pro/ }).filter({ visible: true }).first().click();
    const drawn = (img) => img.evaluate(async (el) => { await el.decode(); return el.naturalWidth; });
    for (const [n, file] of ['../public/photos/iphone-11-yellow.webp', '../tests/support/phone.heic'].entries()) {
      await desk.locator('form input[type=file][accept^=image]').first().setInputFiles(join(import.meta.dirname, file));
      await desk.getByRole('button', { name: `Use original: photo ${n + 1}` }).waitFor({ timeout: 40_000 });
    }
    is(await drawn(desk.locator('.dk-photos img').first()) > 600, 'The desk does not show a new photo');
    await tap(desk, /^Save/);
    await desk.locator('.dk-photos').waitFor({ state: 'detached' });
    await page.locator(`${small ? '#tabs' : '.pick'} [data-view-to=shop]`).click();
    await shop.locator('a[href="/shop"]').filter({ visible: true }).first().click();
    await page.waitForFunction(() => document.getElementById('at').textContent === '/shop');
    const card = shop.locator('[data-grid] li, [data-grid] article, [data-grid] > *').filter({ has: shop.locator('a[href="/shop/airpods-pro"]') }).first();
    await card.scrollIntoViewIfNeeded();
    is(await drawn(card.locator('img').first()) > 0 && (await card.locator('img').first().evaluate((el) => el.currentSrc)).startsWith('blob:'), 'The shop does not show a new photo');
    await at.shoot('photo');
  },
  async banner(at) {
    const { shop, desk, page, done, tap } = at, small = page.viewportSize().width < 1021;
    const press = async (label) => {
      if (small) await page.locator('#tabs [data-view-to=guide]').click();
      const button = page.locator('#step-banner .act', { hasText: label });
      if (!(await button.isVisible())) await page.locator('#step-banner .name').click();
      await button.click();
    };
    await press('New arrivals');
    await desk.locator('.dk-slides .dk-scene').first().waitFor();
    const names = desk.locator('.dk-slides .dk-scene b'), old = await names.allTextContents();
    is(old.length > 1, `Only ${old.length} products stand in the banner`);
    // Every picture is there, also the ones that lie in the site itself.
    is(await desk.locator('.dk-slides .dk-scene img').evaluateAll(async (all) => { for (const i of all) await i.decode().catch(() => {}); return all.length > 0 && all.every((i) => i.naturalWidth > 0); }), 'A picture of the banner is missing in the desk');
    await desk.getByRole('button', { name: `Move ${old[1]} up` }).click();
    await desk.getByRole('button', { name: `Picture and words, ${old[1]}` }).click();
    await desk.getByLabel('Line under it').fill('A line of the trial');
    await at.shoot('banner-desk');
    await tap(desk, /^Save the banner/);
    await desk.getByRole('button', { name: /^Save the banner/ }).waitFor({ state: 'detached' });
    await done('banner');
    await press('شوف الصفحة الأولى');
    const first = shop.locator('[data-arrivals] li').first();
    await first.getByText('A line of the trial').waitFor();
    is((await first.locator('h3').textContent()).replaceAll('\u00a0', ' ') === old[1], 'The first page shows another phone first');
    await at.shoot('banner-shop');
  },
  async film(at) {
    const { shop, desk, page, done, tap } = at;
    if (page.viewportSize().width < 1021) await page.locator('#tabs [data-view-to=guide]').click();
    await page.locator('#step-film .name').click();
    await page.locator('#step-film .act', { hasText: 'افتح المنتجات' }).click();
    await desk.getByRole('button', { name: /AirPods Pro/ }).filter({ visible: true }).first().click();
    await desk.locator('form input[type=file][accept^=video]').setInputFiles(join(import.meta.dirname, '../tests/support/film.mp4'));
    await desk.getByLabel('The video of this product').waitFor({ timeout: 40_000 });
    await tap(desk, /^Save/);
    await desk.locator('.dk-film').waitFor({ state: 'detached' });
    await done('film');
    // It is still there when the form opens again, and the page of the product plays it.
    await desk.getByRole('button', { name: /AirPods Pro/ }).filter({ visible: true }).first().click();
    const plays = (film) => film.evaluate(async (el) => { el.muted = true; await el.play(); return el.videoWidth; });
    is(await plays(desk.getByLabel('The video of this product')) > 0, 'The desk does not play the video');
    await tap(desk, /^Close/);
    if (page.viewportSize().width < 1021) await page.locator('#tabs [data-view-to=guide]').click();
    const see = page.locator('#step-film .act', { hasText: 'شوفه بالموقع' });
    if (!(await see.isVisible())) await page.locator('#step-film .name').click();
    await see.click();
    await shop.getByRole('button', { name: 'Video', exact: true }).click();
    is(await plays(shop.getByLabel('Video of AirPods Pro')) > 0, 'The shop does not play the video');
    await at.shoot('film');
  },
  async customs(at) {
    const { desk, ledger, page } = at, small = page.viewportSize().width < 1021;
    // Both sides say it about the same phone.
    await page.locator(`${small ? '#tabs' : '.pick'} [data-view-to=desk]`).click();
    await desk.getByRole('heading', { name: 'Dashboard' }).first().waitFor();
    await desk.locator('body').evaluate(() => { location.hash = '#Products/ledger'; });
    await desk.locator('.dk-phones > li', { hasText: 'Not mjamrak' }).getByText('iPhone 11').first().waitFor();
    is(await desk.locator('.dk-phones > li', { hasText: 'Not mjamrak' }).count() === 1, 'Another phone is not mjamrak in the desk');
    await at.shoot('customs');
    if (small) await page.locator('#tabs [data-view-to=ledger]').click();
    await at.tap(ledger, /^Telephone cash/);
    await ledger.getByText('Not mjamrak').filter({ visible: true }).first().waitFor();
    await at.shoot('customs-ledger');
  },
  async cut(at) {
    const { shop, desk, page, step, done, tap } = at;
    // A photo the shop has already gets the look of the shop too, in the desk and in the shop.
    await step('cut');
    const guide = async (label) => { if (page.viewportSize().width < 1021) await page.locator('#tabs [data-view-to=guide]').click(); const b = page.locator('#step-cut .act', { hasText: label }); if (!(await b.isVisible())) await page.locator('#step-cut .name').click(); await b.click(); };
    await guide('افتح المنتجات');
    const corner = (img) => img.evaluate(async (el) => {
      await el.decode();
      const c = new OffscreenCanvas(100, 100), pen = c.getContext('2d');
      pen.drawImage(el, 0, 0, 100, 100);
      return [...pen.getImageData(3, 3, 1, 1).data.slice(0, 3)].join();
    });
    // The corner at the top left of the studio is nearly white, whatever stands in it.
    const near = (rgb) => { const c = rgb.split(',').map(Number); return Math.min(...c) > 205 && (c[0] + c[1] + c[2]) / 3 > 225; };
    for (const name of [/JBL/, /Over-ear headphones/, /iPhone 12 Pro/, /Snake-texture/, /iPhone 13 Pro.*359/]) {
      await desk.getByRole('button', { name }).filter({ visible: true }).first().click();
      const photo = desk.locator('.dk-photos img').first();
      const before = await corner(photo);
      await tap(desk, /^Clear background/);
      await desk.getByRole('button', { name: /^Use original/ }).waitFor({ timeout: 40_000 });
      const after = await corner(photo);
      is(near(after) && after !== before, `${name} does not stand in the studio: ${before} and ${after}`);
      await at.shoot(`cut-${String(name).replace(/\W+/g, '')}`);
      await tap(desk, /^Save/);
      await desk.locator('.dk-photos').waitFor({ state: 'detached' });
    }
    await done('cut');
    await guide('شوفها بالموقع');
    // The page is opened anew, so the picture of a moment ago may leave while it is looked at.
    let clear = false;
    for (let i = 0; i < 40 && !clear; i++) { clear = await corner(shop.locator('img.photo').first()).then(near, () => false); if (!clear) await page.waitForTimeout(200); }
    is(clear, 'The shop shows the background');
    await at.shoot('cut-shop');
  },
  async around(at) {
    const { shop, desk, ledger, page, tap } = at, small = page.viewportSize().width < 1021;
    // An employee sees no costs in the desk, and only a till in the ledger.
    await page.getByRole('button', { name: 'المكتب، موظفة' }).click();
    await desk.getByRole('heading', { name: 'Dashboard' }).first().waitFor();
    is(await desk.getByRole('link', { name: 'Buying' }).count() === 0, 'An employee sees what goods cost');
    if (small) await page.locator('#tabs [data-view-to=guide]').click();
    await page.getByRole('button', { name: 'سيستمك، موظفة' }).click();
    await ledger.getByText('Sara').first().waitFor();
    await at.shoot('employee');
    if (small) await page.locator('#tabs [data-view-to=shop]').click(); else await page.locator('.pick [data-view-to=shop]').click();
    // A form that only searches, links that would leave, and the way back.
    await shop.locator('a[href="/contact"]').filter({ visible: true }).first().click();
    await page.waitForFunction(() => document.getElementById('at').textContent === '/contact');
    await page.locator('#back').click();
    await page.waitForFunction(() => document.getElementById('at').textContent === '/');
    // From the start, twice asked.
    if (small) await page.locator('#tabs [data-view-to=guide]').click();
    await page.locator('#again').click();
    await page.locator('#again').click();
    await page.locator('#wait').waitFor({ state: 'visible' });
    await page.locator('#wait').waitFor({ state: 'hidden', timeout: 25_000 });
    is(await page.locator('#steps .ok').count() === 0, 'Steps are done before anybody started');
    if (small) await page.locator('#tabs [data-view-to=ledger]').click();
    await ledger.getByText('$12,755.00').first().waitFor();
    await tap(ledger, /^Team$/);
  },
};
const sizes = [['computer', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]];
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const jobs = Object.entries(walks).flatMap(([name, walk]) => sizes.map(([size, viewport]) => [`${name}-${size}`, viewport, walk])).filter(([name]) => !only || name.includes(only));
let good = true;
await Promise.all(Array.from({ length: 3 }, async () => { for (let job; (job = jobs.shift());) good = (await visit(browser, job[1], job[2], job[0], 'chromium')) && good; }));
await browser.close();
server.close();
if (missing.length) { good = false; console.log('Not found:', [...new Set(missing)].join(', ')); }
process.exit(good ? 0 : 1);
