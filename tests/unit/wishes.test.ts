import { describe as group, expect, it } from 'vitest';
import { standing, toBuy } from '../../src/lib/buying';
import { describe as firstWords } from '../../src/lib/describe';
import { answers, tellThem, type Wanted } from '../../src/lib/wishes';

const phone = (id: number, name_en: string, price: number, over: object = {}) => ({
  id, slug: `p-${id}`, name_en, condition: 'used', active: true, stock: 1, price, price_on_request: false, storage_options: [] as string[], storage_prices: {} as Record<string, number>, pieces: [{ storage: '', color: '', stock: 1 }], ...over,
});
const wish = (id: number, over: Partial<Wanted>): Wanted => ({ id, kind: 'used', phone: '70123456', model: '', storage: '', product_id: null, most: null, created_at: `2027-01-0${id}T10:00:00Z`, ...over });

group('what somebody looks for', () => {
  const shop = [phone(1, 'iPhone 13 Pro', 379), phone(2, 'iPhone 13 Pro', 359), phone(3, 'iPhone 13 Pro Max', 300), phone(4, 'iPhone 12', 250, { stock: 0, pieces: [] }), phone(5, 'iPhone 13 Pro', 100, { active: false }), phone(6, 'iPhone 13 Pro', 100, { condition: 'new' })];
  const ids = (w: Wanted) => answers([w], shop)[0].found.map((f) => [f.product.id, f.price]);
  it('is a pre-owned phone of that very model, in the shop now, for what they want to spend', () => {
    expect(ids(wish(1, { model: 'iPhone 13 Pro', most: 360 }))).toEqual([[2, 359]]);
    expect(ids(wish(1, { model: 'iPhone 13 Pro' }))).toEqual([[2, 359], [1, 379]]);
    expect(ids(wish(1, { model: 'iPhone 12' }))).toEqual([]);
    // No model: any pre-owned iPhone will do.
    expect(ids(wish(1, { most: 310 }))).toEqual([[3, 300]]);
  });
  it('measures a phone by the size that is there', () => {
    const two = phone(7, 'iPhone 14', 500, { storage_options: ['128GB', '256GB'], storage_prices: { '128GB': 400, '256GB': 500 }, pieces: [{ storage: '128GB', color: '', stock: 0 }, { storage: '256GB', color: '', stock: 1 }] });
    expect(answers([wish(1, { model: 'iPhone 14', most: 450 })], [two])[0].found).toEqual([]);
  });
  it('is a lower price only when it is really lower than on that day', () => {
    const at = (price: number, over = {}) => answers([wish(1, { kind: 'price', product_id: 1, most: 379 })], [phone(1, 'iPhone 13 Pro', price, over)])[0].found.length;
    expect([at(379), at(378.5), at(400), at(300, { stock: 0 }), at(300, { price_on_request: true })]).toEqual([0, 1, 0, 0, 0]);
  });
  it('puts whoever can hear good news first, then whoever waits longest, and has the message ready', () => {
    const rows = answers([wish(1, { model: 'iPhone 11' }), wish(3, { model: 'iPhone 13 Pro', most: 360 }), wish(2, { model: 'iPhone 15' })], shop);
    expect(rows.map((r) => r.wish.id)).toEqual([3, 1, 2]);
    expect(tellThem(rows[0], 'https://shop.test')).toBe('Hello, this is iPhone World. You asked us for a pre-owned iPhone 13 Pro. We have one now.\niPhone 13 Pro, $359: https://shop.test/shop/p-2');
  });
});

group('a first description', () => {
  const empty = { name_en: '', brand: '', condition: 'new', storage_options: [], colors: [], specs: [], compatible_models: [], fits_all: false };
  it('says only what is typed', () => {
    expect(firstWords(empty)).toBe('');
    expect(firstWords({ ...empty, name_en: 'USB-C cable', brand: 'Anker', fits_all: true })).toBe('New USB-C cable by Anker. Fits every iPhone.');
    expect(firstWords({ ...empty, name_en: 'iPhone 13 Pro', brand: 'Apple', condition: 'used', storage_options: ['256GB'], colors: [{ name: 'Gold' }], specs: [{ label: 'Battery health', value: '88%' }, { label: 'Marks', value: '' }] }))
      .toBe('Pre-owned iPhone 13 Pro, 256GB, in Gold. Battery health: 88%.');
  });
});

group('too few of one size and colour', () => {
  const good = { id: 1, name_en: 'Case', stock: 9, pieces: [{ storage: '', color: 'Black', stock: 1, cost: 5 }, { storage: '', color: 'Blue', stock: 8, cost: 5 }], storage_options: [], colors: [{ name: 'Black', hex: '#000000' }, { name: 'Blue', hex: '#0000ff' }], low_stock_threshold: 0, active: true, preorder: false, condition: 'new', ledger: false };
  it('is on the list to buy, with enough to be above the number', () => {
    expect(toBuy([good], [], [])).toEqual([]);
    expect(toBuy([{ ...good, lows: [{ storage: '', color: 'Black', low: 3 }, { storage: '', color: 'Blue', low: 2 }] }], [], []).map((x) => [x.color, x.buy])).toEqual([['Black', 3]]);
    expect(toBuy([{ ...good, coming: true, lows: [{ storage: '', color: 'Black', low: 3 }] }], [], [])).toEqual([]);
  });
  it('does not make the list of what lies there for long longer', () => expect(standing([{ ...good, lows: [] }], []).length).toBe(0));
});
