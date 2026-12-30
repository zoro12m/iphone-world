import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, signIn, test } from './helpers';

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
  await page.locator('.dk-side nav').getByRole('link', { name: 'Products' }).click();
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
  // From 54% to 90% of 1200, and from 58% to 90% of 1600.
  expect(Math.abs(sent[0] - 432)).toBeLessThan(12);
  expect(Math.abs(sent[1] - 512)).toBeLessThan(12);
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
  // A photo that is too small is said, and the good one next to it goes in.
  await editor.locator('input[type=file][accept^=image]').setInputFiles(['public/photos/iphone-16-pro-natural-500.webp', 'public/apple-touch-icon.png', 'public/icon-512.png']);
  await expect(editor.getByText('so it looks blurry in the shop')).toBeVisible();
  await expect(editor.locator('.dk-photos img')).toHaveCount(3);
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
