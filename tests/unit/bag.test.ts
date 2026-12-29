import { beforeEach, expect, it } from 'vitest';
import { addToBag, bagLines, clearBag } from '../../src/client/bag';

const phone = { slug: 'iphone-15', name: 'iPhone 15', price: 700, priceOnRequest: false, image: null, storage: '128GB', color: 'Black', hex: '#000000', qty: 1 };
const inside = () => bagLines().map((l) => [l.storage, l.qty]);
beforeEach(clearBag);

it('"Buy now" a second time is still one phone, and "Add to bag" is one more', () => {
  addToBag(phone, { once: true });
  addToBag(phone, { once: true });
  expect(inside()).toEqual([['128GB', 1]]);
  addToBag(phone);
  expect(inside()).toEqual([['128GB', 2]]);
  // Two were in the bag already, so "Buy now" for one takes none away.
  addToBag(phone, { once: true });
  expect(inside()).toEqual([['128GB', 2]]);
  addToBag({ ...phone, qty: 3 }, { once: true });
  addToBag({ ...phone, storage: '256GB' }, { once: true });
  expect(inside()).toEqual([['128GB', 3], ['256GB', 1]]);
});

it('never holds more than there are', () => {
  for (let i = 0; i < 3; i++) addToBag(phone, { most: 1 });
  expect(inside()).toEqual([['128GB', 1]]);
});
