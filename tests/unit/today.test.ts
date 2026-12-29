import { describe, expect, it } from 'vitest';
import { today } from '../../src/lib/today';
import type { Product } from '../../src/lib/types';

let id = 0;
const thing = (name_en: string, change: object = {}) => ({
  id: ++id, slug: name_en.toLowerCase().replaceAll(' ', '-'), name_en, condition: 'new', price: 10, compare_at_price: null, price_on_request: false, preorder: false, featured: false, best_seller: false, stock: 2,
  storage_options: [], storage_prices: {}, colors: [], images: [], pieces: [{ storage: '', color: '', stock: 2 }], category: null, fits_all: true, compatible_models: [], ...change,
}) as unknown as Product;
const names = (row: Product[]) => row.map((p) => p.name_en);

describe('the row of products on the home page', () => {
  const phones = ['iPhone 16', 'iPhone 15', 'iPhone 14', 'iPhone 13', 'iPhone 12'].map((n) => thing(n));

  it('mixes phones with one thing of each kind, so it shows what kind of shop this is', () => {
    const row = names(today([...phones, thing('Clear case'), thing('Leather case'), thing('USB-C cable'), thing('AirPods Pro')]));
    expect(row).toEqual(['iPhone 16', 'iPhone 15', 'iPhone 14', 'Clear case', 'iPhone 13', 'USB-C cable', 'iPhone 12', 'AirPods Pro']);
  });
  it('fills up with what there is, when there are few phones or only phones', () => {
    expect(names(today([thing('Clear case'), phones[0], thing('USB-C cable')]))).toEqual(['iPhone 16', 'Clear case', 'USB-C cable']);
    expect(today(phones)).toHaveLength(5);
    expect(today([])).toEqual([]);
  });
  it('leaves out what the page shows already, and starts with what the shop chose', () => {
    const chosen = thing('iPhone 11', { featured: true });
    expect(names(today([...phones, chosen], new Set([phones[0]])))).toEqual(['iPhone 11', 'iPhone 15', 'iPhone 14', 'iPhone 13', 'iPhone 12']);
  });
});
