import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect as quick, likeSafari, open, owner, signIn, takesAway, test } from './helpers';

/** Every photo has four million pixels to be worked out, and here several tests do that at once. */
const expect = quick.configure({ timeout: 30_000 });
// One of them works on ten photos, one after the other.
test.setTimeout(90_000);

/** Cloudflare takes the background away, and the local stand-in for it cannot. So `takesAway` does it here: the table is blue, and nothing of it is in the answer. Everything after that is the real thing. */
const table = '#2b6fd0';
/** A photo of 1200 by 1600 with dark boxes on it: left, top, width, height. */
async function photo(page: Page, ...boxes: [number, number, number, number][]) {
  const before = Buffer.from(await page.evaluate(([all, colour]) => {
    const pen = Object.assign(document.createElement('canvas'), { width: 1200, height: 1600 }).getContext('2d')!;
    pen.fillStyle = colour; pen.fillRect(0, 0, 1200, 1600);
    pen.fillStyle = '#30343a';
    for (const b of all) pen.fillRect(...b);
    return pen.canvas.toDataURL('image/png').split(',')[1];
  }, [boxes, table] as const), 'base64');
  return { file: { name: 'photo.png', mimeType: 'image/png', buffer: before } };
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

/**
 * Stands in for the network that makes a photo sharper, for tests that are about what comes after it: every pixel simply becomes many. `draw` can put something else
 * there, `x` and `y` being the place in the photo. What it was asked for goes to `asked`.
 */
async function network(page: Page, draw = '') {
  const asked: { w: number; h: number; k: number }[] = [];
  await page.route('**/asked-for*', (route) => { const q = new URL(route.request().url()).searchParams; const one = { w: Number(q.get('w')), h: Number(q.get('h')), k: Number(q.get('k')) }; if (!asked.some((a) => a.w === one.w && a.h === one.h)) asked.push(one); return route.fulfill({ status: 204 }); });
  await page.route('**/sharp.worker*', (route) => route.fulfill({ contentType: 'text/javascript', body: `let photo;
    onmessage = async ({ data }) => {
      if ('chip' in data) return postMessage(!data.chip);
      if ('pixels' in data) { photo = { ...data, p: new Uint8ClampedArray(data.pixels) }; return; }
      const { p, w, h, k } = photo, { left, top, wide, high } = data, line = wide * k, rgb = new Uint8ClampedArray(line * high * k * 3);
      if (!photo.said) { photo.said = true; await fetch('/asked-for?w=' + w + '&h=' + h + '&k=' + k); }
      for (let i = 0; i < line * high * k; i++) {
        const x = left + (i % line) / k, y = top + Math.floor(i / line) / k, at = (Math.floor(y) * w + Math.floor(x)) * 4, solid = p[at + 3] / 255;
        let c = [0, 1, 2].map((n) => p[at + n] * solid + 255 * (1 - solid));
        ${draw}
        rgb.set(c, i * 3);
      }
      postMessage({ left, top, wide, high, rgb });
    };` }));
  return asked;
}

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
  await takesAway(page, table);
  const { editor, saved } = await add(page, p.file), img = '.dk-photos img';
  // A square around the product, 86% high, and as large as every photo of the shop. It stands on the wall of the studio, with its shadow to the lower right.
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
  expect(src).toMatch(/^\/img\/[0-9a-f-]{36}-2000wms\.webp$/);
  near((await colours(page, 'img.photo')).corner, wall);
});

/** A phone with round corners and a camera that fills its photo to the edge, as most pictures from the internet do. */
const tight = async (page: Page) => ({ name: 'tight.png', mimeType: 'image/png', buffer: Buffer.from(await page.evaluate(() => {
  const pen = Object.assign(document.createElement('canvas'), { width: 900, height: 1200 }).getContext('2d')!;
  pen.fillStyle = '#f0ece8'; pen.fillRect(0, 0, 900, 1200);
  pen.fillStyle = '#d9783a'; pen.beginPath(); pen.roundRect(6, 6, 888, 1188, 130); pen.fill();
  pen.fillStyle = '#101216'; pen.beginPath(); pen.arc(230, 230, 110, 0, 7); pen.fill();
  return pen.canvas.toDataURL('image/png').split(',')[1];
}), 'base64') });
/** What a finished photo shows, in parts of the item, which takes 86 parts of 100 of the height. */
const parts = (page: Page, ...at: [number, number][]) => page.locator('.dk-photos img').first().evaluate(async (el: HTMLImageElement, [spots, shape]) => {
  const image = Object.assign(new Image(), { src: `/img/${el.src.split('/').pop()}` });
  await image.decode();
  const pen = Object.assign(document.createElement('canvas'), { width: image.naturalWidth, height: image.naturalHeight }).getContext('2d')!, side = image.naturalWidth;
  pen.drawImage(image, 0, 0);
  // A phone that is not much higher than wide gets a little less of the square.
  const row = [...pen.getImageData(0, side >> 1, side, 1).data], orange = (i: number) => row[i * 4] - row[i * 4 + 2] > 90, left = Array.from({ length: side }, (_, i) => i).findIndex(orange), wide = side - 2 * left, high = wide / shape;
  return spots.map(([x, y]) => [...pen.getImageData(left + wide * x, (side - high) / 2 + high * y, 1, 1).data.slice(0, 3)]);
}, [at, 888 / 1188] as const);

test('no piece of an item gets lost: what was bitten off comes back from the photo, and where nobody can be sure the background stays', async ({ page }) => {
  await signIn(page);
  const asked: number[][] = [];
  // The corner with the camera is gone in the answer, as it was on a photo of the owner.
  await takesAway(page, '#f0ece8', { bite: [0, 0, 0.45, 0.4], asked });
  const { editor } = await add(page, await tight(page));
  // So much had to be put back that it was asked once more, and the answer was the same.
  expect(asked.map(([side]) => side)).toEqual([1452, 1870]);
  const [camera, above, middle, outside] = await parts(page, [0.25, 0.19], [0.3, 0.03], [0.5, 0.6], [0.02, 0.01]);
  expect(Math.max(...camera), 'the camera').toBeLessThan(70);
  for (const c of [above, middle]) expect(c[0] - c[2], 'the back').toBeGreaterThan(90);
  // Outside of its round corner is the wall of the studio.
  expect(Math.min(...outside)).toBeGreaterThan(190);
  await expect(editor.getByText('This ends in a straight line')).toHaveCount(0);

  // With nothing missing once is enough.
  await page.unroute('**/api/staff/cutout');
  asked.length = 0;
  await takesAway(page, '#f0ece8', { asked });
  await editor.getByRole('button', { name: 'Remove' }).click();
  await editor.locator('input[type=file][accept^=image]').setInputFiles(await tight(page));
  await expect(editor.getByRole('button', { name: 'Use original: photo 1' })).toBeEnabled();
  expect(asked.map(([side]) => side)).toEqual([1452]);

  // An answer that is a haze is none. It is asked once more, with more room, and then the photo stays as it is.
  await page.unroute('**/api/staff/cutout');
  asked.length = 0;
  await takesAway(page, '#f0ece8', { haze: true, asked });
  await editor.getByRole('button', { name: 'Remove' }).click();
  await editor.locator('input[type=file][accept^=image]').setInputFiles(await tight(page));
  await expect(editor.getByRole('button', { name: 'Clear background: photo 1' })).toBeEnabled();
  expect(asked.map(([side]) => side)).toEqual([1452, 1870]);
  await expect(editor.getByText('The product cannot be told apart from what is around it, so the background stays.')).toBeVisible();
  expect((await colours(page, '.dk-photos img')).size).toEqual([640, 853]);
});

test('a photo shows at once, and saving waits for it by itself', async ({ page }) => {
  await signIn(page);
  const p = await photo(page, [300, 200, 500, 1000]), name = `Waits ${crypto.randomUUID().slice(0, 8)}`;
  await takesAway(page, table, { wait: 2500 });
  await open(page, 'Products');
  await page.getByRole('button', { name: 'Add a product' }).click();
  const editor = page.locator('.dk-edit'), soon = editor.locator('.dk-soon');
  await editor.locator('input[type=file][accept^=image]').setInputFiles(p.file);
  // Long before the background is gone there is something to see, and everything else goes on.
  await expect(soon).toBeVisible();
  await expect(editor.locator('.dk-photos img')).toHaveCount(0);
  await editor.getByLabel('Name', { exact: true }).fill(name);
  await editor.getByLabel('Price in $').fill('19.5');
  await expect(soon).toBeVisible();
  await editor.getByRole('button', { name: 'Save product' }).click();
  await expect(editor.getByRole('button', { name: 'Saves when the photos are ready' })).toBeDisabled();
  await expect(editor).toHaveCount(0);
  await page.goto(`/shop/${name.toLowerCase().replaceAll(' ', '-')}`);
  near((await colours(page, 'img.photo')).corner, wall);

  // When a photo does not work out, nothing is saved before somebody has seen that.
  await page.goto('/admin#Products');
  await page.getByRole('button', { name: 'Add a product' }).click();
  await editor.getByLabel('Name', { exact: true }).fill(`${name} again`);
  await editor.getByLabel('Price in $').fill('19.5');
  await editor.locator('input[type=file][accept^=image]').setInputFiles([p.file, { name: 'bill.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('no photo') }]);
  await editor.getByRole('button', { name: 'Save product' }).click();
  await expect(editor.getByText('1 of 2 photos did not go in: bill.jpg.')).toBeVisible();
  await expect(editor.getByRole('button', { name: 'Save product' })).toBeEnabled();
  await expect(editor.locator('.dk-photos img')).toHaveCount(1);
});

test('a phone that lets nothing work beside the page still gets the photo of the studio', async ({ page }) => {
  await page.route('**/studio.worker*', (route) => route.abort());
  await signIn(page);
  const p = await photo(page, [300, 200, 500, 1000]);
  await takesAway(page, table);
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
  await takesAway(page, table);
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

test('no photo is refused for its size or its kind: a small one comes out in high resolution, and the desk says so', async ({ page }) => {
  await signIn(page, owner, true);
  await network(page);
  // 447 by 447, as it comes out of a chat. The phone on it is 380 pixels high.
  const [small, gif, tiny] = (await page.evaluate(() => {
    const make = (w: number, h: number, k: number, ground: string, type = 'image/png') => {
      const c = Object.assign(document.createElement('canvas'), { width: w * k, height: h * k }), pen = c.getContext('2d')!;
      if (ground) { pen.fillStyle = ground; pen.fillRect(0, 0, w * k, h * k); }
      pen.fillStyle = '#30343a';
      pen.fillRect(w * k * 0.28, h * k * 0.075, w * k * 0.44, h * k * 0.85);
      return c.toDataURL(type).split(',')[1];
    };
    return [make(447, 447, 1, '#2b6fd0', 'image/jpeg'), make(90, 160, 1, '#2b6fd0'), make(24, 24, 1, '#2b6fd0')];
  })).map((x) => Buffer.from(x, 'base64'));
  const sent: number[][] = [];
  await takesAway(page, table, { asked: sent });
  const { editor, saved } = await add(page, { name: 'chat.jpg', mimeType: 'image/jpeg', buffer: small }), note = editor.getByText('This photo came small (447 pixels), so it was made larger and sharper.');
  // There was room around it when it was looked at: an item at the very edge of its photo loses a piece.
  expect(sent).toEqual([[590, 590]]);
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
  await expect(editor.locator('.dk-photos img')).toHaveCount(5, { timeout: 60_000 });
  await expect(editor.getByText('did not go in')).toHaveCount(0);
  const address = await saved();
  await page.goto(address);
  const src = await page.locator('img.photo').first().getAttribute('src');
  expect(Number(/-(\d+)wms\.webp$/.exec(src!)![1])).toBeGreaterThan(1700);
  near((await colours(page, 'img.photo')).corner, wall);
});

test('a small photo stands in the banner of the home page as well', async ({ page }) => {
  await signIn(page, owner, true);
  await network(page);
  const small = Buffer.from(await page.evaluate(() => {
    const pen = Object.assign(document.createElement('canvas'), { width: 447, height: 447 }).getContext('2d')!;
    pen.fillStyle = '#ffffff'; pen.fillRect(0, 0, 447, 447);
    pen.fillStyle = '#30343a'; pen.fillRect(45, 89, 358, 246);
    return pen.canvas.toDataURL('image/png').split(',')[1];
  }), 'base64');
  await takesAway(page, '#ffffff');
  await open(page, 'Website');
  await page.getByRole('button', { name: 'Make your own' }).click();
  const mine = page.locator('.dk-slides > li').last();
  await mine.locator('input[type=file]').setInputFiles({ name: 'duo.png', mimeType: 'image/png', buffer: small });
  await expect(mine.getByRole('radio', { name: 'On its own' })).toBeChecked({ timeout: 40_000 });
  await expect(mine.getByText('This photo came small (447 pixels), so it was made larger and sharper.')).toBeVisible();
  await expect(mine.locator('.note')).toHaveCount(0);
  await expect(mine.locator('.dk-why')).toContainText('Add a name, then it shows');
  // As wide as the banner can show it on a sharp screen. Nothing is saved here.
  expect(await mine.locator('img').first().evaluate(async (i: HTMLImageElement) => { await i.decode(); return i.naturalWidth; })).toBe(1400);
});

test('what is drawn on a photo elsewhere never reaches the shop, and without that help a photo still grows', async ({ page }) => {
  await signIn(page, owner, true);
  // 500 by 500, with one scratch on the phone. The network leaves the scratch out, makes all of it greener, and draws white stripes on it.
  const small = Buffer.from(await page.evaluate((colour) => {
    const pen = Object.assign(document.createElement('canvas'), { width: 500, height: 500 }).getContext('2d')!, box = (c: string, x: number, y: number, w: number, h: number) => { pen.fillStyle = c; pen.fillRect(x, y, w, h); };
    box(colour, 0, 0, 500, 500);
    box('#50545a', 150, 50, 200, 400);
    box('#d0d4da', 170, 160, 160, 3);
    return pen.canvas.toDataURL('image/png').split(',')[1];
  }, table), 'base64');
  // Only the phone and a little around it is drawn anew, so its corner lies 21 pixels further in than that of what was sent.
  const asked = await network(page, 'if (x >= 21 && x < 221 && y >= 21 && y < 421) c = x >= 71 && x < 171 && y >= 271 && y < 371 && Math.floor(y) % 2 ? [255, 255, 255] : [64, 80, 56];');
  await takesAway(page, table);
  let large = '';
  page.on('request', (r) => { const name = new URL(r.url()).searchParams.get('name'); if (name?.endsWith('wms')) large = `/img/${name}.webp`; });
  await add(page, { name: 'small.png', mimeType: 'image/png', buffer: small });
  expect(asked).toEqual([{ w: 242, h: 442, k: 4 }]);
  /** The scratch, the place of the stripes, and the plain back between them, in the large one. */
  const look = () => page.evaluate(async (src) => {
    const image = Object.assign(new Image(), { src });
    await image.decode();
    const c = Object.assign(document.createElement('canvas'), { width: image.naturalWidth, height: image.naturalHeight }), pen = c.getContext('2d')!;
    pen.drawImage(image, 0, 0);
    // The phone is 400 high in the photo, and takes 86% of the square.
    const k = (c.height * 0.86) / 400, at = (y: number) => [...pen.getImageData(c.width / 2, c.height / 2 + (y - 250) * k, 1, 1).data.slice(0, 3)];
    return { width: c.width, scratch: at(161.5), stripes: Array.from({ length: 40 }, (_, i) => at(320 + i)[1]), back: at(240) };
  }, large);
  const seen = await look();
  // 400 pixels of a phone became 1600, which is 86% of it.
  expect(seen.width).toBe(1860);
  expect(seen.scratch[1] - seen.back[1]).toBeGreaterThan(60);
  expect(Math.max(...seen.stripes) - Math.min(...seen.stripes)).toBeLessThan(10);
  // Grey as it was, and not green.
  expect(Math.abs(seen.back[1] - seen.back[0] - 4)).toBeLessThan(6);

  // When that help does not come, the browser does it, and the desk says that it is softer.
  await page.unroute('**/sharp.worker*');
  await page.route('**/sharp.worker*', (route) => route.fulfill({ status: 404 }));
  await page.reload();
  large = '';
  await add(page, { name: 'small.png', mimeType: 'image/png', buffer: small });
  const plain = await look();
  expect(plain.width).toBe(1860);
  expect(plain.scratch[1] - plain.back[1]).toBeGreaterThan(60);
});

test('an item that is small in a large photo is as sharp as the others', async ({ page }) => {
  await signIn(page, owner, true);
  // 300 by 600 in a photo of 2400 by 3200: twice as large as in the photo is not enough for the shop.
  const p = await photo(page, [600, 800, 150, 300]), large = Buffer.from(await page.evaluate(async (b) => {
    const i = Object.assign(new Image(), { src: `data:image/png;base64,${b}` });
    await i.decode();
    const c = Object.assign(document.createElement('canvas'), { width: 2400, height: 3200 }), pen = c.getContext('2d')!;
    pen.imageSmoothingEnabled = false;
    pen.drawImage(i, 0, 0, 2400, 3200);
    return c.toDataURL('image/png').split(',')[1];
  }, p.file.buffer.toString('base64')), 'base64'), asked = await network(page);
  await takesAway(page, table);
  const { editor } = await add(page, { ...p.file, buffer: large });
  // Only the item and a little around it was drawn anew: 600 pixels high, and a tenth more.
  expect(asked).toHaveLength(1);
  expect(asked[0].h).toBeGreaterThan(620);
  expect(asked[0].h).toBeLessThan(720);
  expect(asked[0].k).toBe(4);
  await editor.getByRole('button', { name: 'Save product' }).click();
  await expect(editor).toHaveCount(0);
  const shown = await page.request.get('/shop?sort=new').then((r) => r.text());
  expect(shown).toMatch(/-(19[5-9]\d|2000)wms\.webp/);
});

test('a frame shows which thing in a full photo is the item', async ({ page }) => {
  await signIn(page);
  // Two things. The large one is not the item.
  const p = await photo(page, [80, 100, 700, 700], [700, 1000, 300, 400]);
  await takesAway(page, table);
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
  const sent: number[][] = [];
  await takesAway(page, table, { asked: sent });
  const before = await editor.locator('.dk-photos img').first().getAttribute('src');
  await window.getByRole('button', { name: 'Cut it out' }).click();
  await expect(window).toHaveCount(0);
  await expect(editor.locator('.dk-photos img').first()).not.toHaveAttribute('src', before!);
  // From 54% to 90% of 1200, and from 58% to 90% of 1600: a square around 512 pixels, with room on all sides.
  expect(Math.abs(sent[0][0] - 512 * 1.32)).toBeLessThan(25);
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
  await takesAway(page, table);
  // On an iPhone, too.
  await likeSafari(page);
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
  await takesAway(page, table);
  await page.route('**/api/staff/cutout', (route) => (tries++ ? route.fallback() : route.fulfill({ status: 502, contentType: 'application/json', body: '{}' })));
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
      const c = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height }), pen = c.getContext('2d')!, high = image.height / 1.32, wide = (high * 1300) / 1700, box = [(image.width - wide) / 2 + wide * 0.33, (image.height - high) / 2 + high * 0.256, wide * 0.34, high * 0.488] as const;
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
