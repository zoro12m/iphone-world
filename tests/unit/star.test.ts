import { describe, expect, it } from 'vitest';
import { starOf } from '../../src/lib/star';
import type { Product } from '../../src/lib/types';

const phone = (change: Partial<Product> = {}) => ({
  id: 1, slug: 'iphone-16-pro', name_en: 'iPhone 16 Pro', condition: 'new', price: 899, compare_at_price: null, price_on_request: false, preorder: false, featured: false, stock: 3,
  storage_options: ['128GB', '256GB'], storage_prices: { '256GB': 999 }, colors: [{ name: 'Natural titanium', hex: '#b9b0a4' }, { name: 'Black titanium', hex: '#333' }], images: [],
  pieces: [{ storage: '128GB', color: 'Black titanium', stock: 2 }, { storage: '256GB', color: 'Natural titanium', stock: 1 }], ...change,
}) as unknown as Product;

describe('the iPhone at the top of the shop page', () => {
  it('is one that is there today, and its link opens it in the colour of the picture', () => {
    expect(starOf([phone()])).toMatchObject({ name: 'iPhone 16 Pro', href: '/shop/iphone-16-pro?storage=256GB&colour=Natural+titanium' });
  });

  it.each([
    ['another model', { name_en: 'iPhone 16 Pro Max' }],
    ['a pre-owned one, which the picture does not show', { condition: 'pre-owned' }],
    ['one that is not here yet', { preorder: true }],
    ['one without a price', { price_on_request: true }],
    ['one that is sold out in this colour', { pieces: [{ storage: '128GB', color: 'Black titanium', stock: 2 }, { storage: '256GB', color: 'Natural titanium', stock: 0 }] }],
  ])('is never %s', (_, change) => {
    expect(starOf([phone(change as Partial<Product>)])).toBeNull();
  });

  it('is the one the shop marked as featured, when there are more', () => {
    expect(starOf([phone(), phone({ id: 2, slug: 'second', featured: true })])?.href).toMatch(/^\/shop\/second\?/);
    expect(starOf([])).toBeNull();
  });
});
