import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { fakeCamera, madeUpBarcode, photoOf } from '../support/barcode';
import { asOwner, expect, newProduct, rest, restHeaders, signIn, test } from './helpers';

const wide = { width: 1280, height: 900 };
const box = (page: Page, name: string) => page.getByRole('dialog', { name, exact: true });

test('a barcode nobody knows is remembered, and the next scan sells the piece', async ({ page }) => {
  await page.setViewportSize(wide);
  const camera = await fakeCamera(page);
  await signIn(page);
  const p = await newProduct(page.request), code = madeUpBarcode();
  await page.reload();
  await page.getByRole('button', { name: 'Scan', exact: true }).click();
  await expect(page.getByText('Hold the barcode or QR code in the frame.')).toBeVisible();
  await camera.show(code);
  const fresh = box(page, 'A new code');
  await expect(fresh.getByText(code)).toBeVisible();
  // The camera is off as soon as it is not needed.
  expect(await camera.running()).toBe(false);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await fresh.getByLabel('Which product is it?').fill(p.name_en);
  await fresh.getByRole('button', { name: p.name_en }).click();
  await fresh.getByRole('button', { name: 'Remember it' }).click();
  const found = box(page, 'This is');
  await expect(found.getByText(p.name_en)).toBeVisible();
  await expect(found).toContainText('5 in stock');
  await found.getByRole('button', { name: 'Close' }).click();

  await page.getByRole('button', { name: 'Scan', exact: true }).click();
  await expect(page.getByText('Hold the barcode or QR code in the frame.')).toBeVisible();
  await camera.show(code);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await found.getByRole('button', { name: 'Sell' }).click();
  const move = page.locator('.dk-move');
  await expect(move).toContainText(p.name_en);
  await move.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('In stock: 5 becomes 4')).toBeHidden();
  const { products } = await (await page.request.get('/api/staff/desk')).json();
  expect(products.find((x: { id: number }) => x.id === p.id)).toMatchObject({ stock: 4, codes: [{ code, storage: '', color: '' }] });
});

test('scanning boxes writes down a purchase: each box is one more, and something new is added on the spot', async ({ page }) => {
  await page.setViewportSize(wide);
  const camera = await fakeCamera(page);
  await signIn(page);
  const colours = [{ name: 'Black', hex: '#1c1c1c' }, { name: 'White', hex: '#f5f5f5' }], black = madeUpBarcode(), fresh = madeUpBarcode();
  const p = await newProduct(page.request, { colors: colours, pieces: [], codes: [{ code: black, storage: '', color: 'Black' }] });
  await page.goto('/admin#Buying//add');
  await page.reload();
  const form = box(page, 'Write down a purchase');
  await form.getByRole('button', { name: 'Scan', exact: true }).click();
  const scan = box(page, 'Scan what came in');
  await expect(scan.getByText('Hold the barcode or QR code in the frame.')).toBeVisible();
  await camera.show(black);
  await expect(scan.getByRole('status')).toHaveText(`${p.name_en}, Black: 1 piece`);
  // The box is still in front of the camera, and counts once.
  await page.waitForTimeout(1500);
  await expect(scan.getByRole('status')).toHaveText(`${p.name_en}, Black: 1 piece`);
  await camera.show(null);
  await page.waitForTimeout(1300);
  await camera.show(black);
  await expect(scan.getByRole('status')).toHaveText(`${p.name_en}, Black: 2 pieces`);

  // Something the shop never had.
  await camera.show(fresh);
  const what = box(page, 'A new code');
  await what.getByRole('button', { name: 'It is a new product' }).click();
  const quick = box(page, 'A new product'), name = `Test pods ${crypto.randomUUID().slice(0, 6)}`;
  await quick.getByLabel('Name').fill(name);
  await quick.getByRole('button', { name: 'Add it' }).click();
  await expect(quick.getByText('Enter a price.')).toBeVisible();
  await quick.getByLabel('Price in the shop, in $').fill('45');
  await camera.show(null);
  await quick.getByRole('button', { name: 'Add it' }).click();
  await expect(scan.getByRole('status')).toHaveText(`${name}: 1 piece`);
  await scan.getByRole('button', { name: 'Done' }).click();

  await form.getByRole('group', { name: p.name_en }).getByLabel('One cost, in $').fill('10');
  await form.getByRole('group', { name }).getByLabel('One cost, in $').fill('30');
  await expect(form.getByText('Total $50')).toBeVisible();
  await form.getByRole('button', { name: 'Save the purchase' }).click();
  await expect(page.getByText(/BU-\w+ is saved, and the pieces are on the shelf/)).toBeVisible();
  const { products } = await (await page.request.get('/api/staff/desk')).json();
  const at = (n: string) => products.find((x: { name_en: string }) => x.name_en === n);
  expect(at(p.name_en).pieces).toEqual([{ storage: '', color: 'Black', stock: 2, cost: 10 }]);
  expect(at(name)).toMatchObject({ stock: 1, price: 45, active: true, codes: [{ code: fresh, storage: '', color: '' }] });
  expect(at(name).code).toMatch(/^TP/);
  for (const x of [p.id, at(name).id]) await page.request.patch(`${rest}/products?id=eq.${x}`, { headers: restHeaders, data: { active: false } });
});

test('without a camera a photo works, and so does typing. A label of the shop is known too', async ({ page }) => {
  await signIn(page);
  const code = madeUpBarcode(), p = await newProduct(page.request, { codes: [{ code, storage: '', color: '' }] });
  await page.addInitScript(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('', 'NotAllowedError')); });
  await page.reload();
  const open = () => page.getByRole('button', { name: 'Scan', exact: true }).click();
  const scan = box(page, 'Scan'), found = box(page, 'This is');
  await open();
  await expect(scan.getByText(/The camera is blocked for this page/)).toBeVisible();
  await expect(scan.getByRole('button', { name: 'Try the camera again' })).toBeVisible();
  for (const text of [code, `https://example.test/shop/${p.slug}?colour=Black`]) {
    await scan.getByText('Use a photo').locator('input').setInputFiles(await photoOf(page, text));
    await expect(found.getByText(p.name_en)).toBeVisible();
    await found.getByRole('button', { name: 'Scan again' }).click();
  }
  await scan.getByLabel('Or type the code').fill(code);
  await scan.getByLabel('Or type the code').press('Enter');
  await expect(found.getByText(p.name_en)).toBeVisible();
  // A photo without a code says so.
  await found.getByRole('button', { name: 'Scan again' }).click();
  await scan.getByText('Use a photo').locator('input').setInputFiles({ name: 'grey.png', mimeType: 'image/png', buffer: await page.locator('body').screenshot() });
  await expect(scan.getByText('There is no code we can read in that photo.')).toBeVisible();
});

test('a short code finds a product in every search, and can be changed', async ({ page }) => {
  await page.setViewportSize(wide);
  await signIn(page);
  const word = `Q${crypto.randomUUID().slice(0, 6)}`.toUpperCase(), p = await newProduct(page.request, { name_en: `${word} Pro 2` }), other = await newProduct(page.request);
  await page.goto('/admin#Products');
  await page.reload();
  const { products } = await (await page.request.get('/api/staff/desk')).json();
  const made = products.find((x: { id: number }) => x.id === p.id).code as string;
  const mine = `ZZ${crypto.randomUUID().slice(0, 5)}`.toUpperCase();
  await page.getByLabel('Find a product').fill(made);
  await page.locator('.dk-products').getByRole('button', { name: p.name_en }).click();
  const form = box(page, `Edit ${p.name_en}`);
  await form.getByLabel('Short code').fill(products.find((x: { id: number }) => x.id === other.id).code);
  await form.getByRole('button', { name: 'Save product' }).click();
  await expect(form.getByText('Another product has that short code. Choose another one.')).toBeVisible();
  await form.getByLabel('Short code').fill('12');
  await form.getByRole('button', { name: 'Save product' }).click();
  await expect(form.getByText('with at least one letter')).toBeVisible();
  await form.getByLabel('Short code').fill(mine.toLowerCase());
  await form.getByRole('button', { name: 'Save product' }).click();
  await expect(form).toBeHidden();

  await page.keyboard.press('Control+k');
  await page.getByRole('combobox', { name: 'Search the desk' }).fill(mine.toLowerCase());
  await expect(page.locator('.dk-search-box').getByText(p.name_en)).toBeVisible();
  await page.keyboard.press('Escape');
  await page.goto('/admin#Stock');
  await page.getByLabel('Find a product').fill(mine);
  await expect(page.locator('.dk-stock > li')).toHaveCount(1);
  await expect(page.locator('.dk-stock > li')).toContainText(mine);
  // A chat order: Enter takes the first one.
  await page.goto('/admin#Orders//add');
  const order = box(page, 'New order');
  await order.getByLabel('What do they want?').fill(mine);
  await order.getByLabel('What do they want?').press('Enter');
  await expect(order.locator('.dk-lines')).toContainText(p.name_en);
});

test('the form of a product keeps its barcodes, refuses those of others, and prints labels', async ({ page }) => {
  await page.setViewportSize(wide);
  const camera = await fakeCamera(page);
  await signIn(page);
  const taken = madeUpBarcode(), mine = madeUpBarcode();
  const other = await newProduct(page.request, { codes: [{ code: taken, storage: '', color: '' }] });
  const p = await newProduct(page.request, { storage_options: ['128GB', '256GB'], pieces: [{ storage: '128GB', quantity: 3 }] });
  await page.goto(`/admin#Products//${p.id}`);
  await page.reload();
  const form = box(page, `Edit ${p.name_en}`), scan = box(page, 'Scan the barcode');
  await form.getByRole('button', { name: 'Scan a barcode' }).click();
  await expect(scan.getByText('Hold the barcode or QR code in the frame.')).toBeVisible();
  await camera.show(taken);
  await expect(scan.getByText(`That code is on ${other.name_en} already.`)).toBeVisible();
  await camera.show(mine);
  await expect(scan).toBeHidden();
  await form.getByLabel(`Which one is ${mine} on?`).selectOption('256GB');
  // Another name for a size takes its barcode along.
  await form.getByLabel('Size', { exact: true }).nth(1).fill('256 GB');
  await form.getByRole('button', { name: 'Save product' }).click();
  await expect(form).toBeHidden();
  const { products } = await (await page.request.get('/api/staff/desk')).json();
  expect(products.find((x: { id: number }) => x.id === p.id).codes).toEqual([{ code: mine, storage: '256 GB', color: '' }]);

  await page.locator('.dk-products').getByRole('button', { name: p.name_en }).click();
  await form.getByRole('button', { name: 'Print labels' }).click();
  const labels = box(page, 'Print labels');
  await expect(labels.getByRole('img', { name: 'QR code' })).toBeVisible();
  await expect(labels.getByLabel('How many labels?')).toHaveValue('3');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await expect(labels.getByRole('button', { name: 'Print 3 labels' })).toBeEnabled();
});

test('only the desk may use the camera, and the shop never says a barcode or a short code', async ({ page, request }) => {
  await asOwner(request);
  const p = await newProduct(request, { codes: [{ code: madeUpBarcode(), storage: '', color: '' }] });
  expect((await request.get('/admin')).headers()['permissions-policy']).toContain('camera=(self)');
  expect((await request.get('/shop')).headers()['permissions-policy']).toContain('camera=()');
  const { products } = await (await request.get('/api/staff/desk')).json(), { code, codes } = products.find((x: { id: number }) => x.id === p.id);
  const html = await (await page.request.get(`/shop/${p.slug}`)).text();
  expect(html).not.toContain(codes[0].code);
  expect(html).not.toContain(`"${code}"`);
  // Nobody without a login writes one down.
  expect((await page.request.post('/api/staff/desk', { data: { type: 'barcode', product_id: p.id, code: madeUpBarcode() } })).status()).toBe(401);
});
