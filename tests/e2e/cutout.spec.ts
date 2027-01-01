import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, open, signIn, test } from './helpers';

/**
 * Cloudflare takes the background away, and the local stand-in for it cannot. So here the answer is made up: a blue table on the photo, and
 * nothing behind the product in the answer. Everything after that is the real thing.
 */
/** A photo of 1200 by 1600 with dark boxes on it: left, top, width, height. */
async function photo(page: Page, ...boxes: [number, number, number, number][]) {
  const [before, after] = (await page.evaluate((all) => ['#2b6fd0', ''].map((table) => {
    const c = Object.assign(document.createElement('canvas'), { width: 1200, height: 1600 }), pen = c.getContext('2d')!;
    if (table) { pen.fillStyle = table; pen.fillRect(0, 0, 1200, 1600); }
    pen.fillStyle = '#30343a';
    for (const b of all) pen.fillRect(...b);
    return c.toDataURL('image/png').split(',')[1];
  }), boxes)).map((x) => Buffer.from(x, 'base64'));
  return { file: { name: 'photo.png', mimeType: 'image/png', buffer: before }, after };
}
const answer = (page: Page, how: { status: number; contentType: string; body: Buffer | string }) => page.route('**/api/staff/cutout', (route) => route.fulfill(how));
/** The size of a picture in the desk or the shop, and its colours in a corner and in the middle. */
const colours = (page: Page, img: string) => page.locator(img).first().evaluate(async (el: HTMLImageElement) => {
  await el.decode();
  const c = Object.assign(document.createElement('canvas'), { width: el.naturalWidth, height: el.naturalHeight }), pen = c.getContext('2d')!, image = new Image();
  image.src = `/img/${el.currentSrc.split('/').pop()}`;
  await image.decode();
  pen.drawImage(image, 0, 0);
  const at = (x: number, y: number) => [...pen.getImageData(c.width * x, c.height * y, 1, 1).data.slice(0, 3)];
  return { size: [c.width, c.height], corner: at(0.02, 0.02), middle: at(0.5, 0.5), beside: [at(0.26, 0.6), at(0.74, 0.6)] };
});
/** The wall of the studio behind something dark: a pale grey, and far from the table on the photo. */
const wall = [236, 237, 239];
const near = (a: number[], b: number[]) => expect(Math.max(...a.map((x, i) => Math.abs(x - b[i]))), `${a} is not ${b}`).toBeLessThan(8);
const blue = [43, 111, 208];
/** The dark of these boxes in the light of the studio: brighter, and no other colour. */
const lit = [57, 63, 70];

async function add(page: Page, file: Awaited<ReturnType<typeof photo>>['file']) {
  const name = `Cut-out ${crypto.randomUUID().slice(0, 8)}`;
  await open(page, 'Products');
  await page.getByRole('button', { name: 'Add a product' }).click();
  const editor = page.locator('.dk-edit');
  await editor.getByLabel('Name', { exact: true }).fill(name);
  await editor.getByLabel('Price in $').fill('19.5');
  await editor.locator('input[type=file][accept^=image]').setInputFiles(file);
  await expect(editor.locator('.dk-photos img')).toHaveCount(1);
  return { editor, name, saved: async () => { await editor.getByRole('button', { name: 'Save product' }).click(); await expect(editor).toHaveCount(0); return `/shop/${name.toLowerCase().replaceAll(' ', '-')}`; } };
}

test('a new photo loses its background by itself, and one tap brings it back', async ({ page }) => {
  await signIn(page);
  // Off to one side, with a crumb next to it.
  const p = await photo(page, [600, 200, 500, 1000], [40, 1500, 6, 6]);
  await answer(page, { status: 200, contentType: 'image/png', body: p.after });
  const { editor, saved } = await add(page, p.file), img = '.dk-photos img';
  // A square around the product, 86% high, and no smaller than it was. It stands on the wall of the studio, with its shadow to the lower right.
  const clear = await colours(page, img);
  expect(clear.size).toEqual([640, 640]);
  near(clear.corner, wall);
  near(clear.middle, lit);
  const [left, right] = [clear.beside[0][1], clear.beside[1][1]];
  expect(left - right).toBeGreaterThan(20);
  expect((await new AxeBuilder({ page }).include('.dk-edit').analyze()).violations).toEqual([]);

  // The original has the table and its own shape. And back again.
  await editor.getByRole('button', { name: 'Use original: photo 1' }).click();
  await expect(editor.getByRole('button', { name: 'Clear background: photo 1' })).toBeEnabled();
  const original = await colours(page, img);
  expect(original.size).toEqual([640, 853]);
  near(original.corner, blue);
  await editor.getByRole('button', { name: 'Clear background: photo 1' }).click();
  await expect(editor.getByRole('button', { name: 'Use original: photo 1' })).toBeEnabled();

  const address = await saved();
  await page.goto(address);
  const src = await page.locator('img.photo').first().getAttribute('src');
  expect(src).toMatch(/^\/img\/[0-9a-f-]{36}-1163w\.webp$/);
  near((await colours(page, 'img.photo')).corner, wall);
});

test('a phone that lets nothing work beside the page still gets the photo of the studio', async ({ page }) => {
  await page.route('**/studio.worker*', (route) => route.abort());
  await signIn(page);
  const p = await photo(page, [300, 200, 500, 1000]);
  await answer(page, { status: 200, contentType: 'image/png', body: p.after });
  const { editor } = await add(page, p.file);
  await expect(editor.getByRole('button', { name: 'Use original: photo 1' })).toBeEnabled();
  const clear = await colours(page, '.dk-photos img');
  near(clear.corner, wall);
  near(clear.middle, lit);
});

test('only the product shows, also when the photo is not a good one, and the desk says how to take a better one', async ({ page }) => {
  await signIn(page);
  // The product runs out of the picture at the bottom.
  const p = await photo(page, [300, 700, 600, 900]);
  await answer(page, { status: 200, contentType: 'image/png', body: p.after });
  const { editor, name, saved } = await add(page, p.file), img = '.dk-photos img', note = editor.getByText('This ends in a straight line');
  await expect(note).toBeVisible();
  near((await colours(page, img)).corner, wall);
  // The original is one tap away, and there the note is of no use.
  await editor.getByRole('button', { name: 'Use original: photo 1' }).click();
  await expect(editor.getByRole('button', { name: 'Clear background: photo 1' })).toBeEnabled();
  near((await colours(page, img)).corner, blue);
  await expect(note).toHaveCount(0);
  await saved();

  // A photo the shop has had for a while can lose its background too.
  await page.getByRole('button', { name: new RegExp(name) }).first().click();
  await editor.getByRole('button', { name: 'Clear background: photo 1' }).click();
  await expect(editor.getByRole('button', { name: 'Use original: photo 1' })).toBeEnabled();
  near((await colours(page, img)).corner, wall);
  await editor.getByRole('button', { name: /^Save/ }).click();
  await expect(editor).toHaveCount(0);
  // The original is not kept, so there is nothing to go back to later.
  await page.getByRole('button', { name: new RegExp(name) }).first().click();
  await expect(editor.locator('.dk-photos img')).toHaveCount(1);
  await expect(editor.getByRole('button', { name: /(original|background): photo 1/ })).toHaveCount(0);
});

test('no photo is refused for its size or its kind: a small one grows, and the desk says that it is a little soft', async ({ page }) => {
  await signIn(page);
  // 447 by 447, as it comes out of a chat. The phone on it is 380 pixels high.
  const [small, after, gif, tiny] = (await page.evaluate(() => {
    const make = (w: number, h: number, k: number, ground: string, type = 'image/png') => {
      const c = Object.assign(document.createElement('canvas'), { width: w * k, height: h * k }), pen = c.getContext('2d')!;
      if (ground) { pen.fillStyle = ground; pen.fillRect(0, 0, w * k, h * k); }
      pen.fillStyle = '#30343a';
      pen.fillRect(w * k * 0.28, h * k * 0.075, w * k * 0.44, h * k * 0.85);
      return c.toDataURL(type).split(',')[1];
    };
    return [make(447, 447, 1, '#2b6fd0', 'image/jpeg'), make(300, 300, 4, ''), make(90, 160, 1, '#2b6fd0'), make(24, 24, 1, '#2b6fd0')];
  })).map((x) => Buffer.from(x, 'base64'));
  const sent: number[][] = [];
  await page.route('**/api/staff/cutout', async (route) => {
    const size = await page.evaluate(async ([b, type]) => { const i = Object.assign(new Image(), { src: `data:${type};base64,${b}` }); await i.decode(); return [i.naturalWidth, i.naturalHeight]; }, [route.request().postDataBuffer()!.toString('base64'), route.request().headers()['content-type']]);
    sent.push(size);
    await route.fulfill({ status: 200, contentType: 'image/png', body: after });
  });
  const { editor, saved } = await add(page, { name: 'chat.jpg', mimeType: 'image/jpeg', buffer: small }), note = editor.getByText('This photo is small (447 pixels), so it looks a little soft up close.');
  // It was made larger before its background went, so its edges are cut as finely as those of any other photo.
  expect(sent).toEqual([[1200, 1200]]);
  await expect(note).toBeVisible();
  await expect(editor.getByText(/^(Choose|Use) one of/)).toHaveCount(0);
  const shown = await colours(page, '.dk-photos img');
  near(shown.corner, wall);
  near(shown.middle, lit);
  // The photo as it was is large enough for the page of the product, too.
  await editor.getByRole('button', { name: 'Use original: photo 1' }).click();
  await expect(editor.getByRole('button', { name: 'Clear background: photo 1' })).toBeEnabled();
  await expect(editor.locator('.dk-photos img').first()).toHaveAttribute('src', /-640w\.webp$/);
  await editor.getByRole('button', { name: 'Clear background: photo 1' }).click();

  // Other kinds and shapes: one as small as a thumbnail, one of 24 pixels, a strip, and a drawing.
  const strip = Buffer.from(await page.evaluate(() => { const c = Object.assign(document.createElement('canvas'), { width: 2400, height: 90 }); c.getContext('2d')!.fillRect(600, 20, 900, 50); return c.toDataURL('image/png').split(',')[1]; }), 'base64');
  const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 40"><rect x="4" y="4" width="12" height="32" fill="#30343a"/></svg>');
  await editor.locator('input[type=file][accept^=image]').setInputFiles([
    { name: 'thumb.png', mimeType: 'image/png', buffer: gif }, { name: 'tiny.png', mimeType: 'image/png', buffer: tiny }, { name: 'strip.png', mimeType: 'image/png', buffer: strip }, { name: 'drawing.svg', mimeType: 'image/svg+xml', buffer: svg },
  ]);
  await expect(editor.locator('.dk-photos img')).toHaveCount(5, { timeout: 30_000 });
  await expect(editor.getByText('did not go in')).toHaveCount(0);
  const address = await saved();
  await page.goto(address);
  const src = await page.locator('img.photo').first().getAttribute('src');
  expect(Number(/-(\d+)w\.webp$/.exec(src!)![1])).toBeGreaterThan(1000);
  near((await colours(page, 'img.photo')).corner, wall);
});

test('a small photo stands in the banner of the home page as well', async ({ page }) => {
  await signIn(page);
  const [small, after] = (await page.evaluate(() => [[447, '#ffffff'], [1200, '']].map(([side, ground]) => {
    const n = Number(side), c = Object.assign(document.createElement('canvas'), { width: n, height: n }), pen = c.getContext('2d')!;
    if (ground) { pen.fillStyle = String(ground); pen.fillRect(0, 0, n, n); }
    pen.fillStyle = '#30343a'; pen.fillRect(n * 0.1, n * 0.2, n * 0.8, n * 0.55);
    return c.toDataURL('image/png').split(',')[1];
  }))).map((x) => Buffer.from(x, 'base64'));
  await answer(page, { status: 200, contentType: 'image/png', body: after });
  await open(page, 'Website');
  await page.getByRole('button', { name: 'Make your own' }).click();
  const mine = page.locator('.dk-slides > li').last();
  await mine.locator('input[type=file]').setInputFiles({ name: 'duo.png', mimeType: 'image/png', buffer: small });
  await expect(mine.getByRole('radio', { name: 'On its own' })).toBeChecked({ timeout: 20_000 });
  await expect(mine.getByText('This photo is small (447 pixels), so it looks a little soft up close.')).toBeVisible();
  await expect(mine.locator('.note')).toHaveCount(0);
  await expect(mine.locator('.dk-why')).toContainText('Add a name, then it shows');
  // As wide as the banner can show it on a sharp screen. Nothing is saved here.
  expect(await mine.locator('img').first().evaluate(async (i: HTMLImageElement) => { await i.decode(); return i.naturalWidth; })).toBeGreaterThan(850);
});

test('a frame shows which thing in a full photo is the item', async ({ page }) => {
  await signIn(page);
  // Two things. The large one is not the item.
  const p = await photo(page, [80, 100, 700, 700], [700, 1000, 300, 400]);
  await answer(page, { status: 200, contentType: 'image/png', body: p.after });
  const { editor, saved } = await add(page, p.file), window = page.getByRole('dialog', { name: 'Frame the item' });
  await editor.getByRole('button', { name: 'Frame the item: photo 1' }).click();
  await expect(window).toBeVisible();
  expect((await new AxeBuilder({ page }).include('.dk-scan').analyze()).violations).toEqual([]);
  // With a finger or a mouse, and with the keys.
  const all = (await window.locator('.dk-frame').boundingBox())!, corner = async (name: string, x: number, y: number) => {
    const from = (await window.getByRole('button', { name }).boundingBox())!;
    await page.mouse.move(from.x + 22, from.y + 22);
    await page.mouse.down();
    await page.mouse.move(all.x + all.width * x, all.y + all.height * y, { steps: 4 });
    await page.mouse.up();
  };
  await corner('Top left corner', 0.54, 0.58);
  await corner('Bottom right corner', 0.88, 0.9);
  await window.getByRole('button', { name: 'Bottom right corner' }).press('ArrowRight');
  // Only that part is sent.
  await page.unroute('**/api/staff/cutout');
  let sent = [0, 0];
  await page.route('**/api/staff/cutout', async (route) => {
    const bytes = route.request().postDataBuffer()!;
    const { size, body } = await page.evaluate(async (b64) => {
      const image = Object.assign(new Image(), { src: `data:image/webp;base64,${b64}` });
      await image.decode();
      const c = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height }), pen = c.getContext('2d')!;
      pen.fillStyle = '#30343a';
      pen.fillRect(image.width * 0.15, image.height * 0.15, image.width * 0.7, image.height * 0.7);
      return { size: [image.width, image.height], body: c.toDataURL('image/png').split(',')[1] };
    }, bytes.toString('base64'));
    sent = size;
    await route.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from(body, 'base64') });
  });
  const before = await editor.locator('.dk-photos img').first().getAttribute('src');
  await window.getByRole('button', { name: 'Cut it out' }).click();
  await expect(window).toHaveCount(0);
  await expect(editor.locator('.dk-photos img').first()).not.toHaveAttribute('src', before!);
  // From 54% to 90% of 1200, and from 58% to 90% of 1600. That part is small, so it grew until its longer side had 1200.
  expect(sent[1]).toBe(1200);
  expect(Math.abs(sent[0] - 432 * (1200 / 512))).toBeLessThan(40);
  near((await colours(page, '.dk-photos img')).corner, wall);
  // The original is still the whole photo.
  await editor.getByRole('button', { name: 'Use original: photo 1' }).click();
  await expect(editor.getByRole('button', { name: 'Clear background: photo 1' })).toBeEnabled();
  expect((await colours(page, '.dk-photos img')).size).toEqual([640, 853]);
  await saved();
});

test('when a background cannot be taken away, the desk says so and one tap tries again', async ({ page, request, problems }) => {
  await signIn(page);
  const p = await photo(page, [300, 300, 600, 900]);
  await answer(page, { status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'cutout_used_up', message: 'The 5,000 free backgrounds of this month are used up.' }) });
  const { editor, saved } = await add(page, p.file);
  await expect(editor.getByText('The 5,000 free backgrounds of this month are used up.')).toBeVisible();
  near((await colours(page, '.dk-photos img')).corner, blue);
  // Among many, the one that is no photo is named, and all the others go in, also the very small one.
  const as = async (path: string) => ({ name: path.split('/').pop()!, mimeType: path.endsWith('webp') ? 'image/webp' : 'image/png', buffer: await readFile(path) });
  await editor.locator('input[type=file][accept^=image]').setInputFiles([await as('public/photos/iphone-16-pro-natural-500.webp'), await as('public/apple-touch-icon.png'), { name: 'bill.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('no photo') }, await as('public/icon-512.png')]);
  await expect(editor.getByText('1 of 4 photos did not go in: bill.jpg. This file could not be opened as a photo')).toBeVisible();
  await expect(editor.locator('.dk-photos img')).toHaveCount(4);
  // Another try works when the service does.
  await page.unroute('**/api/staff/cutout');
  await answer(page, { status: 200, contentType: 'image/png', body: p.after });
  // On an iPhone, too: Safari cannot write WebP, and hands over a PNG without a word.
  await page.evaluate(() => {
    const real = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (done, type, quality) { real.call(this, done, type === 'image/webp' ? 'image/png' : type, quality); };
  });
  const sent = page.waitForRequest('**/api/staff/cutout');
  await editor.getByRole('button', { name: 'Clear background: photo 1' }).click();
  expect((await sent).headers()['content-type']).toBe('image/jpeg');
  await expect(editor.getByRole('button', { name: 'Use original: photo 1' })).toBeEnabled();
  near((await colours(page, '.dk-photos img')).corner, wall);
  expect(await editor.locator('.dk-photos img').first().getAttribute('src')).toMatch(/\.jpg$/);
  await saved();
  problems.length = 0;

  // A moment of trouble gets a second try by itself.
  await page.unroute('**/api/staff/cutout');
  let tries = 0;
  await page.route('**/api/staff/cutout', (route) => route.fulfill(tries++ ? { status: 200, contentType: 'image/png', body: p.after } : { status: 502, contentType: 'application/json', body: '{}' }));
  await add(page, p.file);
  await expect(page.getByRole('button', { name: 'Use original: photo 1' })).toBeEnabled();
  expect(tries).toBe(2);

  // Only staff can ask for it, and only with a photo.
  expect((await request.post('/api/staff/cutout', { data: 'x', headers: { 'Content-Type': 'image/png' } })).status()).toBe(401);
  const fake = await page.request.post('/api/staff/cutout', { data: Buffer.from('this is a text'), headers: { 'Content-Type': 'image/png' } });
  expect([fake.status(), (await fake.json()).error]).toEqual([415, 'photo_type']);
});

test('a photo of a phone camera opens, also in the format of a phone, and a file that is no photo says so', async ({ page }) => {
  await signIn(page);
  // HEIC, as phones write it: in tiles, the last ones not full, and turned because the phone was held upright. A box with a barcode, on four colours.
  const heic = await readFile('tests/support/phone.heic');
  await page.route('**/api/staff/cutout', async (route) => {
    const body = await page.evaluate(async (b64) => {
      const image = Object.assign(new Image(), { src: `data:image/webp;base64,${b64}` });
      await image.decode();
      const c = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height }), pen = c.getContext('2d')!, box = [image.width * 0.3, image.height * 0.2, image.width * 0.4, image.height * 0.6] as const;
      pen.drawImage(image, ...box, ...box);
      return c.toDataURL('image/png').split(',')[1];
    }, route.request().postDataBuffer()!.toString('base64'));
    await route.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from(body, 'base64') });
  });
  const { editor, saved } = await add(page, { name: '20261228_172100.heic', mimeType: 'image/heic', buffer: heic }), img = '.dk-photos img';
  // Of four colours at once the wall gets a breath of the strongest.
  expect(Math.min(...(await colours(page, img)).corner)).toBeGreaterThan(215);
  // Upright, and every colour where it belongs.
  await editor.getByRole('button', { name: 'Use original: photo 1' }).click();
  await expect(editor.getByRole('button', { name: 'Clear background: photo 1' })).toBeEnabled();
  const original = await colours(page, img);
  expect(original.size[1] / original.size[0]).toBeCloseTo(1700 / 1300, 1);
  near(original.corner, [43, 176, 74]);

  // What is no photo is refused in words, and the photo that was there stays.
  const files = editor.locator('input[type=file][accept^=image]');
  await files.setInputFiles({ name: 'film.heic', mimeType: 'image/heic', buffer: Buffer.from('\0\0\0\x18ftypmp42 and nothing we know') });
  await expect(editor.getByText('This file could not be opened as a photo (image/heic, 0.0 MB).')).toBeVisible();
  await files.setInputFiles({ name: 'cloud.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(0) });
  await expect(editor.getByText('The phone did not hand over this photo.')).toBeVisible();
  await expect(editor.locator('.dk-photos img')).toHaveCount(1);
  await saved();

  // The scanner reads a code in the same kind of photo.
  await page.getByRole('button', { name: 'Scan', exact: true }).click();
  await page.getByText('Use a photo').locator('input').setInputFiles({ name: 'box.heic', mimeType: 'image/heic', buffer: heic });
  await expect(page.getByText('2012345678903')).toBeVisible();
});
