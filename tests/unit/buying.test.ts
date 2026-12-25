import { describe, expect, it } from 'vitest';
import { standing, toBuy, type Good, type Speed } from '../../src/lib/buying';

const now = Date.parse('2026-12-20T12:00:00Z');
const ago = (days: number) => new Date(now - days * 86_400_000).toISOString();
const good = (id: number, stock: number, over: Partial<Good> = {}): Good => ({ id, name_en: `Cable ${id}`, stock, pieces: [{ storage: '', color: '', stock, cost: 6 }], storage_options: [], colors: [], low_stock_threshold: 0, active: true, preorder: false, condition: 'new', ledger: false, ...over });
const sells = (product_id: number, month: number, over: Partial<Speed> = {}): Speed => ({ product_id, storage: '', color: '', month, season: month, sold_at: month ? ago(1) : null, since: ago(200), ...over });
const list = (products: Good[], speed: Speed[], waits: { product_id: number; storage: string | null; color: string | null }[] = []) => toBuy(products, speed, waits, now).map((x) => [x.product.id, x.storage, x.days, x.buy]);

describe('what to buy', () => {
  it('is what runs out within two weeks, with enough for a month', () => {
    // 30 in 30 days is one a day.
    expect(list([good(1, 10), good(2, 40)], [sells(1, 30), sells(2, 30)])).toEqual([[1, '', 10, 20]]);
    // What is quickest gone comes first.
    expect(list([good(1, 10), good(2, 3)], [sells(1, 30), sells(2, 30)]).map(([id]) => id)).toEqual([2, 1]);
  });
  it('measures something new over the days it is there, and not over less than a week', () => {
    expect(list([good(1, 5)], [sells(1, 10, { since: ago(10) })])).toEqual([[1, '', 5, 25]]);
    // Seven on the first day are one a day, not seven.
    expect(list([good(1, 0)], [sells(1, 7, { since: ago(1) })])).toEqual([[1, '', 0, 30]]);
  });
  it('has what is sold out only when it used to sell, or somebody waits for it', () => {
    expect(list([good(1, 0), good(2, 0), good(3, 0)], [sells(1, 0), sells(2, 0, { season: 4 })], [{ product_id: 3, storage: null, color: null }, { product_id: 3, storage: null, color: null }])).toEqual([[3, '', null, 2], [2, '', null, 1]]);
  });
  it('looks at each size and colour, and never at what cannot be bought again', () => {
    const phone = good(1, 8, { storage_options: ['128GB', '256GB'], pieces: [{ storage: '128GB', color: '', stock: 7 }, { storage: '256GB', color: '', stock: 1 }] });
    expect(list([phone], [sells(1, 2, { storage: '128GB' }), sells(1, 6, { storage: '256GB' })])).toEqual([[1, '256GB', 5, 5]]);
    for (const over of [{ condition: 'used' }, { active: false }, { preorder: true }]) expect(list([good(1, 0, over)], [sells(1, 9)])).toEqual([]);
  });
  it('keeps to the number the owner typed, without guessing how many', () => {
    expect(list([good(1, 2, { low_stock_threshold: 2 }), good(2, 3, { low_stock_threshold: 2 })], [])).toEqual([[1, '', null, null]]);
  });
});

describe('what stands still', () => {
  const still = (products: Good[], speed: Speed[]) => standing(products, speed, now).map((x) => [x.product.id, x.days, x.money]);
  it('counts from the last sale or the last delivery, whichever is later', () => {
    expect(still([good(1, 3), good(2, 3), good(3, 3)], [sells(1, 0, { sold_at: ago(80) }), sells(2, 0, { sold_at: ago(80), since: ago(20) }), sells(3, 0, { since: ago(61) })])).toEqual([[1, 80, 18], [3, 61, 18]]);
  });
  it('is stricter with a pre-owned phone, and does not guess what it cost', () => {
    const phone = (id: number, cost: number | null) => good(id, 1, { name_en: 'iPhone 13', condition: 'used', pieces: [{ storage: '', color: '', stock: 1, cost }] });
    expect(still([phone(1, 300), phone(2, null), phone(3, 300)], [sells(1, 0, { since: ago(31) }), sells(2, 0, { since: ago(45) }), sells(3, 0, { since: ago(29) })])).toEqual([[2, 45, null], [1, 31, 300]]);
  });
  it('leaves out what is gone', () => { expect(still([good(1, 0)], [sells(1, 0)])).toEqual([]); });
});
