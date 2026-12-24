import { describe, expect, it } from 'vitest';
import { anything, choiceQuery, choicesOf, match, pack, unpack } from '../../src/lib/choice';
import { colourFamily } from '../../src/lib/colour';

/** The phone from the review: 256GB for $799, 512GB for $999. */
const phone = {
  price: 799, price_on_request: false, preorder: false, storage_prices: { '256GB': 799, '512GB': 999 },
  colors: [{ name: 'Blue titanium', hex: '#4b5a78' }, { name: 'Black titanium', hex: '#3b3a3c' }],
  pieces: [
    { storage: '256GB', color: 'Blue titanium', stock: 0 }, { storage: '512GB', color: 'Blue titanium', stock: 4 },
    { storage: '256GB', color: 'Black titanium', stock: 1 }, { storage: '512GB', color: 'Black titanium', stock: 0 },
  ],
};
const all = choicesOf(phone);
const wish = (over: object) => match(all, { ...anything, ...over });

describe('size, colour, price and stock are asked of the same one', () => {
  it('does not offer 512GB under $850 when it costs $999', () => {
    expect(wish({ sizes: ['512GB'], max: 850 })).toBeNull();
    expect(wish({ sizes: ['512GB'], max: 1000 })).toMatchObject({ best: { storage: '512GB', color: 'Blue titanium', price: 999 }, varies: false });
  });
  it('counts a budget that is exactly the price', () => {
    expect(wish({ max: 799 })?.best.price).toBe(799);
    expect(wish({ max: 798 })).toBeNull();
  });
  it('opens the one that is there before one that is sold out', () => {
    expect(wish({ sizes: ['256GB'] })?.best.color).toBe('Black titanium');
    expect(wish({ sizes: ['256GB'], families: ['Blue'] })).toMatchObject({ left: 0, best: { price: 799 } });
    expect(wish({ sizes: ['256GB'], families: ['Blue'], inStock: true })).toBeNull();
  });
  it('shows the lowest price of what can be bought when nothing is asked', () => {
    expect(wish({})).toMatchObject({ best: { price: 799 }, varies: true, sizes: ['512GB', '256GB'], left: 4 });
  });
  it('never calls a price nobody has given a match for a budget', () => {
    const asked = choicesOf({ ...phone, price_on_request: true });
    expect(match(asked, { ...anything, max: 5000 })).toBeNull();
    expect(match(asked, anything)?.best.price).toBeNull();
  });
  it('comes back from the page as it went in, and makes a link', () => {
    expect(unpack(pack(all))).toEqual(all);
    expect(choiceQuery(all[1])).toBe('storage=512GB&colour=Blue+titanium');
    expect(choiceQuery({ storage: '', color: '' })).toBe('');
  });
});

describe('colour families', () => {
  it('reads the name first', () => {
    const names = { 'Sierra blue': 'Blue', 'Space black': 'Black', 'Space grey': 'Grey', 'Natural titanium': 'Natural', 'Rose gold': 'Pink', 'Deep purple': 'Purple', Silver: 'White', 'Product Red': 'Red' };
    for (const [name, family] of Object.entries(names)) expect(colourFamily(name), name).toBe(family);
  });
  it('and the shade when the name says nothing', () => {
    expect(colourFamily('Ocean', '#2f5d8a')).toBe('Blue');
    expect(colourFamily('Forest', '#2f5a34')).toBe('Green');
    expect(colourFamily('Night', '#101114')).toBe('Black');
    expect(colourFamily('Snow', '#fbfbfb')).toBe('White');
    expect(colourFamily('')).toBe('');
  });
});
