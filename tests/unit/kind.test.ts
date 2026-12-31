import { describe, expect, it } from 'vitest';
import { fitsList } from '../../src/lib/fit';
import { groupName, groupOf, isAccessory, kindOf } from '../../src/lib/kind';
import { sizeWord, storageOnly } from '../../src/lib/pieces';
import type { Product } from '../../src/lib/types';

const thing = (name_en: string, over: Partial<Product> = {}) => ({ name_en, condition: 'new', category: null, fits_all: false, compatible_models: [], stock: 1, preorder: false, ...over }) as Product;
const samsung = { id: 1, slug: 'samsung', name_en: 'Samsung', sort_order: 1 } as Product['category'];

describe('what a product is', () => {
  it('is read from its name', () => {
    const names = { phone: ['iPhone 17 Pro', 'iPhone 13, pre-owned'], audio: ['AirPods 4', 'AirPods Pro with charging case', 'JBL speaker', 'Beats Studio Pro', 'Gaming headset', 'HomePod mini', 'Galaxy Buds 3'],
      power: ['USB-C cable', 'MagSafe charger', 'Charger for iPhone', 'Power bank 10000'], case: ['Samsung Galaxy S25 case', 'Screen protector for iPad', 'Apple Watch strap', 'Back cover iPhone 15'],
      other: ['Samsung Galaxy S25', 'iPad Air 11', 'Apple Watch Series 11', 'PlayStation 5', 'Ray-Ban Meta glasses', 'Laptop with charger', 'Discovery drone', 'Redmi Note 13 Pro', 'AirTag'] };
    for (const [kind, list] of Object.entries(names)) for (const name of list) expect(kindOf(name), name).toBe(kind);
  });
  it('a Samsung or an iPad is no accessory, so nobody asks which iPhones it fits', () => {
    for (const p of [thing('Samsung Galaxy S25'), thing('Samsung Galaxy S25', { category: samsung }), thing('iPad Air 11', { condition: 'used' })]) { expect(isAccessory(p)).toBe(false); expect(fitsList(p)).toBeNull(); }
    // A thing with an unknown name becomes one when staff say what it fits, in a category of its own too.
    for (const p of [thing('Car mount', { fits_all: true }), thing('Car mount', { fits_all: true, category: samsung })]) { expect(isAccessory(p)).toBe(true); expect(fitsList(p)).toBe('*'); }
    // Nobody has checked this case, and the shop says so.
    expect(fitsList(thing('Leather case'))).toBe('?');
    expect(isAccessory(thing('iPhone 17'))).toBe(false);
  });
  it('is found in a place of its own, or under everything else', () => {
    expect([groupOf(thing('Samsung Galaxy S25', { category: samsung })), groupName(thing('Samsung Galaxy S25', { category: samsung }))]).toEqual(['samsung', 'Samsung']);
    expect(groupName(thing('Samsung Galaxy S25'))).toBe('Everything else');
    expect(groupOf(thing('Samsung Galaxy S25 case', { category: samsung }))).toBe('case');
  });
  it('has storage, or a size', () => {
    expect([['256GB', '1TB'], ['128 GB'], ['41mm', '45mm'], ['256GB', '45mm'], ['S', 'M']].map(sizeWord)).toEqual(['Storage', 'Storage', 'Size', 'Size', 'Size']);
    expect(storageOnly(['256GB', '45mm', '1TB'])).toEqual(['256GB', '1TB']);
  });
});
