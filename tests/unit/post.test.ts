import { expect, it } from 'vitest';
import { deviceOf } from '~/lib/device';
import { postLines, postText } from '~/lib/post';

const phone = {
  name_en: 'iPhone 13 Pro', condition: 'used', price: 379, compare_at_price: null, price_on_request: false, storage_options: ['128GB', '256GB'], storage_prices: { '128GB': 349 }, colors: [{ name: 'Silver', hex: '#fff' }, { name: 'Gold', hex: '#fd0' }],
  pieces: [{ storage: '256GB', color: 'Silver', stock: 1 }, { storage: '128GB', color: 'Gold', stock: 0 }], specs: [{ label: 'Battery health', value: '88%' }, { label: 'Checked on', value: '18 December 2026' }, { label: 'Shelf', value: 'B2' }], preorder: false,
};

it('promises only what is there now, at the price of that one', () => {
  expect(postLines(phone)).toEqual({ name: 'iPhone 13 Pro', state: 'Pre-owned', range: '256GB, Silver', price: '$379', was: '', gone: false });
  expect(postText(phone, 'https://shop.example/shop/x', true, true)).toBe('iPhone 13 Pro, pre-owned\n256GB, Silver\nBattery health: 88%\n$379\n\nTripoli, Lebanon. Pay cash when you get it.\nhttps://shop.example/shop/x');
});
it('leaves the price out when asked, and says when the photo is not of this one', () => {
  const text = postText({ ...phone, condition: 'new', specs: [] }, 'https://shop.example/shop/x', false, false);
  expect(text).not.toMatch(/\$|Battery|pre-owned/);
  expect(text).toContain('The photo shows the same model.');
  expect(postText({ ...phone, compare_at_price: 420 }, 'https://shop.example/shop/x', true, false)).toMatch(/\$379 instead of \$420\nThe photo shows the same model, not this exact one\./);
  expect(postLines({ ...phone, price_on_request: true }).price).toBe('Ask for price');
  expect(postLines({ ...phone, pieces: [] })).toMatchObject({ gone: true, range: '128GB, 256GB, Silver, Gold' });
});
it('knows the thing in somebody\u2019s hand', () => {
  expect(['Mozilla/5.0 (iPhone; CPU', 'Mozilla/5.0 (Linux; Android 15) Chrome Mobile', 'Mozilla/5.0 (Linux; Android 15) Chrome', 'Mozilla/5.0 (Windows NT 10.0)', 'Mozilla/5.0 (Macintosh; Intel', 'curl/8'].map((a) => deviceOf(a))).toEqual(['iPhone', 'Android phone', 'Android tablet', 'Windows computer', 'Mac', 'Computer']);
  expect(deviceOf('Mozilla/5.0 (Macintosh; Intel', true)).toBe('iPad');
});
