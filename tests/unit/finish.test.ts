import { describe, expect, it } from 'vitest';
import { toFinish, tryPrice, type DeskProduct } from '../../src/islands/desk-types';

const product = (over: Partial<DeskProduct>) => ({ name_en: 'iPhone 17 Pro', price: 900, price_on_request: false, storage_options: [], storage_prices: {}, images: [], specs: [], compatible_models: [], description_en: '', condition: 'new', category_id: null, preorder: false, ...over }) as unknown as DeskProduct;

describe('a price somebody typed to try the form', () => {
  it('is said for an iPhone, first of all', () => {
    expect(tryPrice(product({ price: 1 }))).toBe(1);
    expect(toFinish(product({ price: 1 }), false)[0]).toBe('a real price, it says $1');
    // One size is enough: customers can choose it.
    expect(tryPrice(product({ storage_options: ['256GB', '512GB'], storage_prices: { '512GB': 11 } }))).toBe(11);
  });
  it('is not seen in a real price, in an accessory, or where the price is on request', () => {
    for (const p of [{}, { price: 60 }, { price: 0, price_on_request: true }, { name_en: 'iPhone 17 Pro case', price: 5 }, { name_en: 'SanDisk', price: 9 }]) expect(tryPrice(product(p as Partial<DeskProduct>)), JSON.stringify(p)).toBeNull();
    // A price of a size that left the list counts no more.
    expect(tryPrice(product({ storage_options: ['256GB'], storage_prices: { '64GB': 1 } }))).toBeNull();
  });
});
