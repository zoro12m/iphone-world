import { expect, test as base, type APIRequestContext, type Page, type Route } from '@playwright/test';

/** Every test fails if the page logs an error or breaks the security policy, unless it expects one. */
export const test = base.extend<{ problems: string[] }>({
  // Each test is its own visitor, so tests never use up each other's rate limit.
  // On the live site Cloudflare sets this header itself and visitors cannot choose it.
  extraHTTPHeaders: async ({}, use) => use({ 'CF-Connecting-IP': `2001:db8::${crypto.randomUUID().slice(0, 4)}:${crypto.randomUUID().slice(0, 4)}` }),
  problems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      // Chromium says this by itself, now and then, when a page is left while the move from one to the next is still being prepared. No script of the site
      // takes part in it, and nothing shows. Every other error counts.
      const given = /^Transition was aborted because of invalid state\. (ViewTransition opt-in disabled|Page already revealed)/;
      page.on('pageerror', (e) => { if (!given.test(e.message)) problems.push(e.message); });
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

/** The products a customer sees in the list, without the heading above the sold-out ones. */
export const cards = (page: Page) => page.locator('[data-grid] > li:not([data-gone]):visible');

/** The local database, straight through its Data API. */
export const rest = 'http://127.0.0.1:54420/rest/v1';
export const restHeaders = { apikey: 'local', 'Content-Type': 'application/json', Prefer: 'return=representation' };

/** The desk asks for all of it, or only for what is new. A test that makes up an answer always starts from all of it. */
export const deskAddress = /\/api\/staff\/desk(\?|$)/;
export const allOfIt = (route: Route) => route.fetch({ url: route.request().url().split('?')[0] });

/** A product of its own, so tests that sell or change prices never touch each other. The request has to belong to staff. */
export async function newProduct(request: APIRequestContext, over: object = {}) {
  const name = `Test case ${crypto.randomUUID().slice(0, 8)}`;
  const product = {
    name_en: name, description_en: '', brand: '', category_id: null, price: 20, compare_at_price: null, cost_price: 12, pieces: [{ quantity: 5 }], low_stock_threshold: 1, active: true, featured: false, best_seller: false,
    preorder: false, price_on_request: false, condition: 'new', storage_options: [], storage_prices: {}, colors: [], images: [], specs: [], compatible_models: [], ...over,
  };
  expect((await request.post('/api/staff/desk', { data: { type: 'product', id: null, product } })).ok()).toBe(true);
  const { products } = await (await request.get('/api/staff/desk')).json();
  return { ...products.find((p: { name_en: string }) => p.name_en === product.name_en), product } as { id: number; slug: string; name_en: string; stock: number; product: object };
}

/** Taps the button and waits until the page has taken it, so leaving right after loses nothing. */
export async function addToBag(page: Page) {
  await page.locator('.add').click();
  await expect(page.locator('.add')).toHaveAttribute('data-added', 'true');
}

export async function addPhone(page: Page, slug = 'iphone-15-pro', storage = '512GB') {
  await page.goto(`/shop/${slug}`);
  await choose(page, storage);
  await addToBag(page);
}

export async function fillCheckout(page: Page, phone: string) {
  await choose(page, 'In the city');
  await page.getByLabel('Town or city').fill('Test town');
  await page.getByLabel('Street, building and floor').fill('Main street, floor 2');
  await page.getByLabel('Full name').fill('Test Person');
  await page.getByLabel('Phone number').fill(phone);
}

/** The owner of the local shop. */
export const owner = { email: 'owner@example.test', password: 'local-password' };
/** Signs in without opening the desk, for tests that only need something prepared there. */
export const asOwner = async (request: APIRequestContext) => expect((await request.post('/api/staff/login', { data: owner })).ok()).toBe(true);
/**
 * The network that makes photos sharper keeps every processor busy for a while, and several tests run side by side. So it is only there for a test that
 * says so: `sharp`. Without it a photo is made larger by plain arithmetic, as on a device that cannot do it.
 */
export async function signIn(page: Page, who = owner, sharp = false) {
  if (!sharp) await page.addInitScript(() => { const Real = window.Worker; window.Worker = class extends Real { constructor(url: string | URL, how?: WorkerOptions) { if (String(url).includes('sharp.worker')) throw new Error('Not in this test'); super(url, how); } }; });
  await page.goto('/admin');
  await page.getByLabel('Email').fill(who.email);
  await page.getByLabel('Password', { exact: true }).fill(who.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
}

const inside: Record<string, string[]> = { Orders: ['Repairs', 'Trade-ins', 'Messages', 'Customers'], Products: ['In and out', 'Buying', 'Ledger'] };
/** Goes to a part of the desk the way staff do: its place in the menu first, then the part at its top. */
export async function open(page: Page, name: string) {
  const place = Object.keys(inside).find((x) => inside[x].includes(name));
  await page.locator('.dk-side nav').getByRole('link', { name: place ?? name }).click();
  if (place || inside[name]) await page.locator('.dk-switch').getByRole('link', { name }).click();
}

/** Opens a product from the list of the desk. Other tests add products at the same time, so it is looked for by its name: it may not be among the first 60. */
export async function openGood(page: Page, name: string) {
  await page.getByLabel('Find a product').fill(name);
  await page.locator('.dk-good', { hasText: name }).click();
}

/** Opens one part of the website or the settings from the list of them. */
export const room = (page: Page, name: string) => page.locator('.dk-rooms nav').getByRole('link', { name }).click();

/** How far things on the page moved while it loaded, on a phone whose connection brings the scripts late. */
export async function shift(page: Page, path: string) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/_astro/*.js', async (route) => { await new Promise((r) => setTimeout(r, 250)); await route.continue(); });
  await page.addInitScript(() => {
    const seen = window as unknown as { moved: number };
    seen.moved = 0;
    new PerformanceObserver((list) => { for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) seen.moved += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  return page.evaluate(() => (window as unknown as { moved: number }).moved);
}

/** A place of the desk, as if its address was opened in a new window. A change of the address and a reload right behind it can meet a change the desk makes itself. */
export async function freshDesk(page: Page, place: string) {
  await page.goto('about:blank');
  await page.goto(`/admin#${place}`);
}

/** As on an iPhone: Safari cannot write WebP, and hands over a PNG without a word. Its JPEGs are much finer than those of others, so much larger too. Counts from the next load of the page on. */
export const likeSafari = (page: Page) => page.route('**/studio.worker*', async (route) => {
  const res = await route.fetch(), make = 'const real = OffscreenCanvas.prototype.convertToBlob; OffscreenCanvas.prototype.convertToBlob = function (how) { return real.call(this, { ...how, type: how.type === "image/webp" ? "image/png" : how.type, quality: 1 - (1 - how.quality) ** 1.6 }); };';
  await route.fulfill({ response: res, body: `{ ${make} }\n${await res.text()}` });
});
/**
 * Stands in for Cloudflare, which takes the background away: everything in the colour of the table goes, in whatever it was sent. The desk puts room around a photo first, so an answer made
 * beforehand would not fit. With `bite` a part of the item is gone as well, in parts of its width and height, as happens with the real one. With `haze` nothing is quite there.
 */
export const takesAway = (page: Page, table: string, how: { bite?: [number, number, number, number]; haze?: boolean; wait?: number; asked?: number[][] } = {}) => page.route('**/api/staff/cutout', async (route) => {
  const { size, body } = await page.evaluate(async ([b64, colour, bite, haze]) => {
    const image = Object.assign(new Image(), { src: `data:image/jpeg;base64,${b64}` });
    await image.decode();
    const w = image.naturalWidth, h = image.naturalHeight, pen = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d')!;
    pen.fillStyle = colour; pen.fillRect(0, 0, 1, 1);
    const gone = [...pen.getImageData(0, 0, 1, 1).data];
    pen.drawImage(image, 0, 0);
    const all = pen.getImageData(0, 0, w, h), p = all.data, box = [w, h, 0, 0];
    for (let i = 0; i < w * h; i++) {
      if ([0, 1, 2].every((c) => Math.abs(p[i * 4 + c] - gone[c]) < 24)) { p[i * 4 + 3] = 0; continue; }
      const x = i % w, y = Math.floor(i / w);
      box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x + 1); box[3] = Math.max(box[3], y + 1);
      if (haze) p[i * 4 + 3] = 128;
    }
    pen.putImageData(all, 0, 0);
    if (bite) { const [l, t, r, b] = box, [x, y, u, v] = bite; pen.clearRect(l + (r - l) * x, t + (b - t) * y, (r - l) * (u - x), (b - t) * (v - y)); }
    return { size: [w, h], body: pen.canvas.toDataURL('image/png').split(',')[1] };
  }, [route.request().postDataBuffer()!.toString('base64'), table, how.bite ?? null, how.haze ?? false] as const);
  how.asked?.push(size);
  if (how.wait) await new Promise((done) => { setTimeout(done, how.wait); });
  await route.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from(body, 'base64') });
});
