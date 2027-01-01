import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { asOwner, expect, newProduct, openGood, signIn, test } from './helpers';

/** Three seconds as a phone films them: upright, 1080 by 1920, 60 pictures a second, with a sound, and with the place where they were taken. */
const film = 'tests/support/film.mp4';

async function open(page: Page, name: string) {
  await page.goto('/admin#Products');
  await page.getByLabel('Find a product').fill(name);
  await openGood(page, name);
}
const save = async (page: Page, name: string) => { await page.getByRole('button', { name: /^Save/ }).click(); await expect(page.getByText(`${name} is saved`)).toBeVisible(); await expect(page.locator('.dk-edit')).toHaveCount(0); };

test('a film of a product becomes small in the desk, and plays on its page', async ({ page, request }) => {
  await signIn(page);
  const product = await newProduct(page.request, { images: [{ url: '/photos/iphone-16-pro-natural.webp', color: null }] });
  await open(page, product.name_en);
  await page.getByLabel('Add a video').setInputFiles(film);
  const preview = page.locator('.dk-film video');
  await expect(preview).toBeVisible({ timeout: 20_000 });
  // It is not in the shop before somebody saves it.
  expect(await (await request.get(`/shop/${product.slug}`)).text()).not.toContain('<video');
  await save(page, product.name_en);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/shop/${product.slug}?new`);
  const video = page.locator('.gallery video'), address = (await video.getAttribute('src'))!;
  expect(address).toMatch(/^\/video\/[0-9a-f-]{36}-720x1280\.mp4$/);
  // A photo comes first, and nobody waits for a film they did not ask for.
  expect(await video.evaluate((v: HTMLVideoElement) => [v.paused, v.networkState === v.NETWORK_IDLE || v.readyState === 0])).toEqual([true, true]);
  await page.getByRole('button', { name: 'Video' }).click();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0.2)).toBe(true);
  expect(await video.evaluate((v: HTMLVideoElement) => [v.videoWidth, v.videoHeight, v.muted, v.loop, v.controls, Math.round(v.duration)])).toEqual([720, 1280, true, true, true, 3]);
  // The whole film shows, and it has the height it needs.
  const box = (await video.boundingBox())!;
  expect(box.height).toBeGreaterThan(560);
  expect((await new AxeBuilder({ page }).include('.gallery').analyze()).violations).toEqual([]);
  // Nobody looks at it: it waits, and goes on when they come back.
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(false);
  // It has the width of a phone, but for the edge of the page, also on one with a short screen.
  await page.setViewportSize({ width: 390, height: 640 });
  expect(await page.locator('.view').evaluate((v) => Math.round(v.getBoundingClientRect().width))).toBe(358);
  await page.setViewportSize({ width: 390, height: 844 });
  // A photo takes its place again.
  await page.getByRole('button', { name: 'Photo 1' }).click();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);

  // Small, one piece that starts at once, with its sound, and it does not say where it was filmed.
  const sent = await (await request.get(address)).body(), text = sent.toString('latin1');
  expect(sent.length).toBeLessThan(2_500_000);
  expect([text.indexOf('moov') < text.indexOf('mdat'), text.includes('mp4a'), text.includes('34.4367')]).toEqual([true, true, false]);
  expect((await readFile(film)).toString('latin1')).toContain('34.4367');
  // An iPhone asks for parts, and plays nothing when it does not get them.
  const part = await request.get(address, { headers: { Range: 'bytes=0-1' } });
  expect([part.status(), part.headers()['content-range'], (await part.body()).length]).toEqual([206, `bytes 0-1/${sent.length}`, 2]);
  const still = await request.get(address.replace('.mp4', '.jpg'));
  expect([still.status(), still.headers()['content-type']]).toEqual([200, 'image/jpeg']);

  // Other changes leave it alone, and taking it off takes it off.
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, product.name_en);
  await expect(preview).toBeVisible();
  await page.getByLabel('Price in $').fill('21');
  await save(page, product.name_en);
  expect(await (await request.get(`/shop/${product.slug}?after`)).text()).toContain(address);
  await open(page, product.name_en);
  await page.locator('.dk-film').getByRole('button', { name: 'Remove' }).click();
  await save(page, product.name_en);
  expect(await (await request.get(`/shop/${product.slug}?gone`)).text()).not.toContain('<video');
});

test('with less motion a film waits for a tap, and one that is gone leaves the page', async ({ page }) => {
  await asOwner(page.request);
  const name = `${crypto.randomUUID()}-720x1280`, product = await newProduct(page.request, { images: [{ url: '/photos/iphone-16-pro-natural.webp', color: null }], video_url: `/video/${name}.mp4` });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/shop/${product.slug}`);
  const video = page.locator('.gallery video');
  await page.getByRole('button', { name: 'Video' }).click();
  await page.waitForTimeout(400);
  expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  await video.evaluate((v: HTMLVideoElement) => { v.load(); void v.play().catch(() => {}); });
  await expect(video).toHaveCount(0);
  await expect(page.locator('.gallery figure[data-on="true"] img')).toBeVisible();
});

test('only staff can send a film, and only one that is a film', async ({ page, request }) => {
  const name = `${crypto.randomUUID()}-720x1280`, mp4 = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypmp42'), Buffer.alloc(40)]);
  const put = (as: string, data: Buffer, by = page.request) => by.post(`/api/staff/video?name=${as}`, { data, headers: { 'Content-Type': 'video/mp4' } });
  expect((await put(`${name}.mp4`, mp4, request)).status()).toBe(401);
  await asOwner(page.request);
  expect((await put(`${name}.mp4`, Buffer.from('<html>not a film</html>'))).status()).toBe(415);
  expect((await put('../copy/2026.mp4', mp4)).status()).toBe(422);
  expect((await put(`${name}.mp4`, Buffer.concat([mp4, Buffer.alloc(10_000_000)]))).status()).toBe(413);
  expect((await put(`${name}.mp4`, mp4)).status()).toBe(200);
  expect((await page.request.get('/video/last')).status()).toBe(404);
  // A product cannot show a film from somewhere else.
  const answer = await page.request.post('/api/staff/desk', { data: { type: 'product', id: null, product: { ...(await newProduct(page.request)).product, name_en: 'Elsewhere', video_url: 'https://example.test/film.mp4' } } });
  expect(answer.status()).toBe(422);
});

test('a file that is no video says so, and the form stays as it was', async ({ page }) => {
  await signIn(page);
  await page.goto('/admin#Products//add');
  await page.getByLabel('Name', { exact: true }).fill('Film test');
  await page.getByLabel('Add a video').setInputFiles({ name: 'film.mp4', mimeType: 'video/mp4', buffer: Buffer.from('no film') });
  await expect(page.getByText('That file is not a video we can open.')).toBeVisible();
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Film test');
});

test('a very small and very short film goes in, and so does one that a phone made larger than it was asked for', async ({ page }) => {
  await signIn(page);
  await page.goto('/admin#Products//add');
  await page.evaluate(() => {
    // The first try comes out with 12 MB, as on a phone that does not listen. The second one weighs what it weighs.
    const real = Object.getOwnPropertyDescriptor(Blob.prototype, 'size')!.get!, tries = new Set<Blob>();
    Object.defineProperty(Blob.prototype, 'size', { configurable: true, get(this: Blob) { if (this.type === 'video/mp4' && !(this instanceof File)) { tries.add(this); (window as unknown as { tries: number }).tries = tries.size; if ([...tries][0] === this) return 12_000_000; } return real.call(this); } });
  });
  await page.getByLabel('Add a video').setInputFiles('tests/support/small.mp4');
  const preview = page.locator('.dk-film video');
  await expect(preview).toBeVisible({ timeout: 30_000 });
  expect(await page.evaluate(() => (window as unknown as { tries: number }).tries)).toBeGreaterThan(1);
  await expect(page.getByText('This video is small, so it looks a little soft.')).toBeVisible();
  await expect(page.getByText('This video is shorter than a second.')).toBeVisible();
  await expect.poll(() => preview.evaluate((v: HTMLVideoElement) => [v.videoWidth, v.videoHeight])).toEqual([240, 426]);
});
