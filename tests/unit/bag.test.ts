import { beforeEach, expect, it } from 'vitest';
import { addToBag, allInBag, bagLines, clearBag, heed, inBag, lineKey, setQty } from '../../src/client/bag';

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
  const last = { ...phone, most: 1 };
  expect(allInBag(last)).toBe(false);
  for (let i = 0; i < 3; i++) addToBag(last);
  expect(inside()).toEqual([['128GB', 1]]);
  expect([inBag(last), allInBag(last)]).toEqual([1, true]);
  // Plus in the bag knows it too, before any answer of the shop.
  setQty(lineKey(last), 2);
  expect(inside()).toEqual([['128GB', 1]]);
  // Three came in. The page of the product says so.
  addToBag({ ...phone, qty: 9, most: 4 });
  expect(inside()).toEqual([['128GB', 4]]);
  addToBag({ ...phone, storage: '256GB', qty: 5, most: 2 });
  expect(inside()).toEqual([['128GB', 4], ['256GB', 2]]);
});

it('takes out what is more than the shop answers, and says which', () => {
  for (const [storage, qty] of [['128GB', 6], ['256GB', 2], ['512GB', 1], ['1TB', 3]] as const) addToBag({ ...phone, storage, qty });
  const left: Record<string, number | null> = { '128GB': 1, '256GB': 5, '512GB': 0, '1TB': null };
  const less = heed((l) => left[l.storage!]);
  expect(less.map((l) => [l.storage, l.qty])).toEqual([['128GB', 1]]);
  // Sold out stays, so the bag can say so. A pre-order has no number, and ten are the most of anything.
  expect(inside()).toEqual([['128GB', 1], ['256GB', 2], ['512GB', 1], ['1TB', 3]]);
  setQty(lineKey({ ...phone, storage: '1TB' }), 14);
  setQty(lineKey({ ...phone, storage: '256GB' }), 14);
  expect(inside()).toEqual([['128GB', 1], ['256GB', 5], ['512GB', 1], ['1TB', 10]]);
  // The same answer again changes nothing.
  expect(heed((l) => left[l.storage!])).toEqual([]);
});
