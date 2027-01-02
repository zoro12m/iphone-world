import { readFile } from 'node:fs/promises';
import type { APIRequestContext, Page } from '@playwright/test';
import { MOST_PHOTOS, RECIPE } from '../../src/lib/photo-size';
import { expect as quick, newProduct, open, openGood, owner, signIn, test } from './helpers';

// Several photos on one product, and photos that become sharper in the desk itself. Every photo is worked out here, so it takes its time.
const expect = quick.configure({ timeout: 30_000 });
test.setTimeout(90_000);

/** Boxes of these colours on white, each a photo of its own. Large enough, so nothing has to be drawn anew. */
const boxes = async (page: Page, colours: string[]) => (await page.evaluate((all) => all.map((colour) => {
  const c = Object.assign(document.createElement('canvas'), { width: 2000, height: 2000 }), pen = c.getContext('2d')!;
  pen.fillStyle = '#fff'; pen.fillRect(0, 0, 2000, 2000);
  pen.fillStyle = colour; pen.fillRect(500, 200, 1000, 1600);
  return c.toDataURL('image/png').split(',')[1];
}), colours)).map((b, i) => ({ name: `photo-${i + 1}.png`, mimeType: 'image/png', buffer: Buffer.from(b, 'base64') }));
/** Which of the three colours is the strongest in the middle of each picture, or none of them. */
const tones = (page: Page, pictures: string) => page.locator(pictures).evaluateAll((all) => Promise.all((all as HTMLImageElement[]).map(async (i) => {
  const image = new Image();
  image.src = `/img/${i.currentSrc.split('/').pop() || i.src.split('/').pop()}`;
  await image.decode();
  const c = Object.assign(document.createElement('canvas'), { width: 9, height: 9 }), pen = c.getContext('2d')!;
  pen.drawImage(image, 0, 0, 9, 9);
  const [r, g, b] = pen.getImageData(4, 4, 1, 1).data, most = Math.max(r, g, b);
  return most - Math.min(r, g, b) < 40 ? 'grey' : most === r ? (g > 120 ? 'yellow' : 'red') : most === g ? 'green' : 'blue';
})));
const plain = (page: Page) => page.route('**/api/staff/cutout', (route) => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'cutout_off', message: 'Not here.' }) }));
/** A photo on the shelf the way it was before the desk could make one sharper. */
const old = async (request: APIRequestContext, photo: Buffer, type = 'image/webp') => (await (await request.post('/api/staff/photo', { data: photo, headers: { 'Content-Type': type, 'X-Photo': RECIPE } })).json()).url as string;

test('a product takes several photos: many at once, more while those are on their way, in the order they were chosen', async ({ page }) => {
  await signIn(page);
  await plain(page);
  const files = await boxes(page, ['#c01818', '#18a030', '#1830c8', '#d8c020', '#808080']), name = `Many photos ${crypto.randomUUID().slice(0, 8)}`;
  await open(page, 'Products');
  await page.getByRole('button', { name: 'Add a product' }).click();
  const editor = page.locator('.dk-edit'), photos = editor.locator('.dk-photos img'), input = editor.locator('input[type=file][accept^=image]');
  await editor.getByLabel('Name', { exact: true }).fill(name);
  await editor.getByLabel('Price in $').fill('19.5');
  for (const [i, colour] of ['Red', 'Blue'].entries()) { await editor.getByRole('button', { name: 'Add a colour' }).click(); await editor.getByLabel('Colour name').nth(i).fill(colour); }
  await input.setInputFiles(files.slice(0, 3));
  await expect(editor.locator('.dk-add')).toContainText('of 3');
  // Nobody waits for the first ones: what is chosen meanwhile stands in line, and nothing is saved before all of them are there.
  await input.setInputFiles(files[3]);
  await expect(editor.locator('.dk-add')).toContainText('of 4');
  await input.setInputFiles(files[4]);
  await expect(editor.getByRole('button', { name: 'Preparing photos' })).toBeDisabled();
  await expect(photos).toHaveCount(5);
  await expect(editor.locator('.dk-add')).toContainText('Add photos');
  expect(await tones(page, '.dk-photos img')).toEqual(['red', 'green', 'blue', 'yellow', 'grey']);

  // Another one comes first, one goes, and two belong to a colour.
  await editor.locator('.dk-photos li').nth(3).getByRole('button', { name: 'Make first' }).click();
  await editor.locator('.dk-photos li').nth(2).getByRole('button', { name: 'Remove' }).click();
  await editor.getByLabel('Colour in photo 2').selectOption('Red');
  await editor.getByLabel('Colour in photo 3').selectOption('Blue');
  for (const box of await editor.locator('.dk-cells input').all()) await box.fill('2');
  await editor.getByRole('button', { name: 'Save product' }).click();
  await expect(editor).toHaveCount(0);

  // On a phone: all four, a swipe or a tap goes on, and a colour brings its own photo.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/shop/${name.toLowerCase().replaceAll(' ', '-')}`);
  const shown = page.locator('[data-photo][data-on="true"] img'), which = page.locator('[data-which]'), now = async () => (await tones(page, '[data-photo][data-on="true"] img'))[0];
  await expect(page.locator('[data-thumb]')).toHaveCount(4);
  await expect(which).toHaveText('1 of 4');
  expect(await tones(page, '[data-thumb] img')).toEqual(['yellow', 'red', 'blue', 'grey']);
  await page.getByRole('button', { name: 'Photo 4' }).click();
  await expect(which).toHaveText('4 of 4');
  await expect(shown).toHaveCount(1);
  expect(await now()).toBe('grey');
  await page.getByRole('button', { name: 'Next photo' }).click();
  await expect(which).toHaveText('1 of 4');
  const view = (await page.locator('.view').boundingBox())!, y = view.y + view.height / 2;
  await page.mouse.move(view.x + 300, y); await page.mouse.down(); await page.mouse.move(view.x + 80, y, { steps: 5 }); await page.mouse.up();
  await expect(which).toHaveText('2 of 4');
  await page.getByRole('radio', { name: 'Blue' }).check();
  await expect(which).toHaveText('3 of 4');
  expect(await now()).toBe('blue');

  // Opened again in the desk, they are as they were left, and one more goes in.
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/admin#Products');
  await openGood(page, name);
  await expect(photos).toHaveCount(4);
  await input.setInputFiles(files[1]);
  await expect(photos).toHaveCount(5);
  expect(await tones(page, '.dk-photos img')).toEqual(['yellow', 'red', 'blue', 'grey', 'green']);
  await expect(editor.getByLabel('Colour in photo 2')).toHaveValue('Red');
});

test('among many, the photos that are good go in, and the desk says which ones did not and how many there can be', async ({ page, request }) => {
  await signIn(page);
  await plain(page);
  const files = await boxes(page, ['#c01818', '#1830c8']), photo = await readFile('public/photos/iphone-12-black-500.webp');
  const images = [];
  for (let i = 0; i < MOST_PHOTOS - 2; i++) images.push({ url: await old(page.request, photo), color: null });
  const product = await newProduct(page.request, { images });
  await page.goto('/admin#Products');
  await openGood(page, product.name_en);
  const editor = page.locator('.dk-edit'), photos = editor.locator('.dk-photos img'), input = editor.locator('input[type=file][accept^=image]');
  await expect(photos).toHaveCount(MOST_PHOTOS - 2);
  await input.setInputFiles([files[0], { name: 'notes.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('no photo at all') }, files[1]]);
  await expect(photos).toHaveCount(MOST_PHOTOS);
  await expect(editor.getByText('1 of 3 photos did not go in: notes.jpg.')).toBeVisible();
  await input.setInputFiles(files[0]);
  await expect(editor.getByText(`A product has up to ${MOST_PHOTOS} photos.`)).toBeVisible();
  await expect(photos).toHaveCount(MOST_PHOTOS);
  await editor.getByRole('button', { name: 'Save product' }).click();
  await expect(editor).toHaveCount(0);
  expect((await (await request.get(`/shop/${product.slug}`)).text()).match(/data-thumb/g)!.length).toBeGreaterThanOrEqual(MOST_PHOTOS);
});

/** How hard the hardest edges of a picture are, one in a thousand, at 1000 pixels. */
const edges = (page: Page, url: string) => page.evaluate(async (src) => {
  const image = Object.assign(new Image(), { src });
  await image.decode();
  const c = Object.assign(document.createElement('canvas'), { width: 1000, height: 1000 }), pen = c.getContext('2d')!;
  pen.drawImage(image, 0, 0, 1000, 1000);
  const { data } = pen.getImageData(0, 0, 1000, 1000), all: number[] = [];
  for (let i = 4; i < data.length; i += 4) if (i % 4000) all.push(Math.abs(data[i + 1] - data[i - 3]));
  all.sort((a, b) => b - a);
  return all[1000];
}, url);

test('the network of the desk really makes a photo sharper: a small one that comes in, and a soft one that is there already', async ({ page }) => {
  test.setTimeout(120_000);
  await signIn(page, owner, true);
  await plain(page);
  // A photo of the shop, as small as a chat leaves it, and the same one stretched by somebody before.
  const [small, soft] = (await page.evaluate(async () => {
    const image = Object.assign(new Image(), { src: '/photos/iphone-16-pro-natural.webp' });
    await image.decode();
    const at = (from: CanvasImageSource, n: number) => { const c = Object.assign(document.createElement('canvas'), { width: n, height: n }), pen = c.getContext('2d')!; pen.imageSmoothingQuality = 'high'; pen.drawImage(from, 0, 0, n, n); return c; };
    const few = at(image, 250);
    return [few.toDataURL('image/jpeg', 0.85), at(few, 1000).toDataURL('image/webp', 0.9)].map((x) => x.split(',')[1]);
  })).map((x) => Buffer.from(x, 'base64'));
  const was = await old(page.request, soft), product = await newProduct(page.request, { images: [{ url: was, color: null }] }), shelf = (url: string) => `/img/${url.split('/').pop()}`;
  const stretched = await edges(page, shelf(was));

  await page.goto('/admin#Products');
  const editor = page.locator('.dk-edit'), photos = editor.locator('.dk-photos img');
  await openGood(page, product.name_en);
  await editor.getByRole('button', { name: 'Make it sharper' }).click();
  await expect(editor.getByRole('button', { name: 'Making photos sharper' })).toBeDisabled();
  await expect(editor.getByText('One photo is sharper now. Look at it, then save.')).toBeVisible({ timeout: 60_000 });
  await expect(editor.getByRole('button', { name: 'Make it sharper' })).toHaveCount(0);

  // What came back is not only larger. This is what failed once: an answer that said yes, and a photo that was only stretched.
  await editor.locator('input[type=file][accept^=image]').setInputFiles({ name: 'chat.jpg', mimeType: 'image/jpeg', buffer: small });
  await expect(photos).toHaveCount(2, { timeout: 60_000 });
  await editor.getByRole('button', { name: 'Save product' }).click();
  await expect(editor).toHaveCount(0);
  const { products } = await (await page.request.get('/api/staff/desk')).json(), now = products.find((p: { id: number }) => p.id === product.id).images.map((i: { url: string }) => i.url) as string[];
  expect(now[0]).toMatch(/-\d+w?m?s\.webp$/);
  // Stretched it is about 44, and 118 on the photo all of this came from. The soft one gets to 82, and the small one to 103.
  for (const url of now) expect(await edges(page, shelf(url)), url).toBeGreaterThan(stretched * 1.5);
  await openGood(page, product.name_en);
  await expect(photos).toHaveCount(2);
  await expect(editor.getByText('from before the shop could make photos sharper')).toHaveCount(0);
});

test('a photo that is sharp already stays as it is, and is asked about once', async ({ page }) => {
  await signIn(page);
  const sharp = (await boxes(page, ['#333']))[0].buffer, product = await newProduct(page.request, { images: [{ url: await old(page.request, sharp, 'image/png'), color: null }] });
  await page.goto('/admin#Products');
  const editor = page.locator('.dk-edit'), before = editor.locator('.dk-photos img');
  await openGood(page, product.name_en);
  const src = await before.getAttribute('src');
  await editor.getByRole('button', { name: 'Make it sharper' }).click();
  await expect(editor.getByText('It is as sharp as a photo of this size can be.')).toBeVisible();
  expect(await before.getAttribute('src')).toBe(src);
  await editor.getByRole('button', { name: 'Close' }).first().click();
  await openGood(page, product.name_en);
  await expect(before).toHaveCount(1);
  await expect(editor.getByText('from before the shop could make photos sharper')).toHaveCount(0);
});
