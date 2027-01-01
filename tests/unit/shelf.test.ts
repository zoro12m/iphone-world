import { describe, expect, it, vi } from 'vitest';
import type { Asked } from '~/lib/shelf';
import type { Product } from '~/lib/types';

vi.mock('cloudflare:workers', () => ({ env: {} }));
const { drawCard } = await import('~/lib/look');
const { goodsOf } = await import('~/lib/goods');
const { dress, find, itemsOf, PAGE, total, upTo, wordsOf } = await import('~/lib/shelf');
const { anything } = await import('~/lib/choice');
const { money } = await import('~/lib/money');

let next = 0;
const product = (name_en: string, over: Partial<Product> = {}): Product => ({
  id: ++next, slug: name_en.toLowerCase().replace(/[^a-z0-9]+/g, '-'), code: '', name_en, description_en: '', brand: 'Apple', price: 100, compare_at_price: null, price_on_request: false,
  stock: 3, low_stock_threshold: 1, active: true, featured: false, best_seller: false, preorder: false, arrives: null, condition: 'new', storage_options: [], storage_prices: {}, colors: [],
  images: [], video_url: null, specs: [], compatible_models: [], fits_all: false, pieces: [{ storage: '', color: '', stock: 3 }], categories: null, category_id: null, ...over,
} as unknown as Product);
/** The phone of tests/unit/choice.test.ts, with a photo of each colour. */
const phone = (over: Partial<Product> = {}) => product('iPhone 15 Pro', {
  price: 799, storage_options: ['256GB', '512GB'], storage_prices: { '256GB': 799, '512GB': 999 }, colors: [{ name: 'Blue', hex: '#4b5a78' }, { name: 'Black', hex: '#3b3a3c' }],
  images: [{ url: '/photos/blue.webp', color: 'Blue' }, { url: '/photos/black.webp', color: 'Black' }], stock: 5,
  pieces: [{ storage: '256GB', color: 'Blue', stock: 0 }, { storage: '512GB', color: 'Blue', stock: 4 }, { storage: '256GB', color: 'Black', stock: 1 }, { storage: '512GB', color: 'Black', stock: 0 }], ...over,
});
const none: Asked = { ...anything, words: [], show: 'all', phone: '' };
type Ask = Partial<Asked>;
const found = (products: Product[], ask: Ask = {}, sort = '') => find(goodsOf(products).items, { ...none, ...ask }, sort);
const names = (products: Product[], ask: Ask = {}, sort = '') => found(products, ask, sort).map((f) => f.x.look.name);
const card = (products: Product[], ask: Ask) => { const [first] = found(products, ask); return dress(first, { ...none, ...ask }); };

describe('the list of the shop', () => {
  it('is the same in the browser as on the server: the page carries all it needs', () => {
    const products = [phone(), product('Clear case "MagSafe" <iPhone 15>', { compatible_models: ['iPhone 15'], price: 19.5, compare_at_price: 25 }), product('Cable', { fits_all: true, stock: 0, pieces: [{ storage: '', color: '', stock: 0 }] })];
    const { items, data } = goodsOf(products), sent = JSON.parse(data), there = itemsOf(sent.goods, sent.names);
    expect(data).not.toContain('<');
    for (const ask of [{}, { words: wordsOf('case') }, { sizes: ['512GB'] }, { families: ['Black'] }, { inStock: true }, { show: 'deals' }, { phone: 'iPhone 15' }] satisfies Ask[]) {
      for (const sort of ['', 'low', 'high', 'saving', 'name']) {
        const draw = (list: typeof items) => find(list, { ...none, ...ask }, sort).map((f) => drawCard(dress(f, { ...none, ...ask })));
        expect(draw(there), JSON.stringify([ask, sort])).toEqual(draw(items));
      }
    }
  });

  it('finds what belongs to the words, wherever the product stands in the list', () => {
    const many = [...Array.from({ length: 60 }, (_, i) => product(`Cable ${i + 1}`)), phone(), product('Hülle', { compatible_models: ['iPhone 14'] })];
    expect(names(many, { words: wordsOf('  iPhone   15 ') })).toEqual(['iPhone 15 Pro']);
    expect(names(many, { words: wordsOf('512gb black') })).toEqual(['iPhone 15 Pro']);
    expect(names(many, { words: wordsOf('hülle 14') })).toEqual(['Hülle']);
    expect(names(many, { words: wordsOf('nothing like this') })).toEqual([]);
    expect(total(goodsOf(many).items, { ...none, words: ['cable'] })).toBe(60);
  });

  it('finds a case for the iPhone somebody has, and never one for another', () => {
    const list = [product('Clear case', { compatible_models: ['iPhone 13 Pro'] }), product('Hard case', { compatible_models: ['iPhone 13', 'iPhone 14 Pro'] }), product('Any case', { fits_all: true }), product('iPhone 13 thin case'), product('iPhone 13'), product('Leather case')];
    expect(names(list, { words: wordsOf('iphone 13 case') }).sort()).toEqual(['Any case', 'Hard case', 'iPhone 13 thin case']);
    expect(names(list, { words: wordsOf('case for 13 pro') }).sort()).toEqual(['Any case', 'Clear case']);
    expect(names(list, { words: wordsOf('iphone 12 pro max cover') })).toEqual(['Any case']);
    expect(names(list, { words: wordsOf('iphone 13') })).toContain('iPhone 13');
    expect(names(list, { words: wordsOf('case') })).toHaveLength(5);
  });

  it('opens the size and the colour that somebody typed', () => {
    const at = (text: string) => card([phone()], { words: wordsOf(text) });
    expect(at('iphone 15 pro 512')).toMatchObject({ ask: 'storage=512GB&colour=Blue', price: '$999', photo: '/photos/blue.webp' });
    expect(at('iphone 15 pro 256 black')).toMatchObject({ ask: 'storage=256GB&colour=Black', price: '$799', photo: '/photos/black.webp' });
    expect(at('iphone 15 pro').ask).toBe(card([phone()], {}).ask);
    expect(names([phone()], { words: wordsOf('iphone 15 pro 1tb') })).toEqual([]);
  });

  it('puts what is sold out last, however cheap it is, and a price nobody gave after every other', () => {
    const list = [product('Sold out', { price: 1, stock: 0, pieces: [{ storage: '', color: '', stock: 0 }] }), product('Ask', { price_on_request: true }), product('Dear', { price: 900 }), product('Cheap', { price: 10 })];
    expect(names(list)).toEqual(['Ask', 'Dear', 'Cheap', 'Sold out']);
    expect(names(list, {}, 'low')).toEqual(['Cheap', 'Dear', 'Ask', 'Sold out']);
    expect(names(list, {}, 'high')).toEqual(['Dear', 'Cheap', 'Ask', 'Sold out']);
    expect(names(list, { inStock: true })).not.toContain('Sold out');
  });

  it('says on the card what the one costs that somebody asked for, and opens that one', () => {
    expect(card([phone()], {}).price).toBe('From $799');
    expect(card([phone()], {}).ask).toBeUndefined();
    expect(card([phone()], { sizes: ['512GB'] })).toMatchObject({ price: '$999', ask: 'storage=512GB&colour=Blue' });
    // In black only the small one is there, and the photo is the black one.
    expect(card([phone()], { families: ['Black'] })).toMatchObject({ price: '$799', ask: 'storage=256GB&colour=Black', photo: '/photos/black.webp', tint: 'Black', note: ['few', 'Last one'] });
    // A colour that is sold out in that size says so, and never takes the price or the stock of another one.
    expect(card([phone()], { sizes: ['256GB'], families: ['Blue'] })).toMatchObject({ price: '$799', note: ['out', 'Sold out'] });
    expect(names([phone()], { sizes: ['256GB'], families: ['Blue'], inStock: true })).toEqual([]);
    expect(names([phone()], { sizes: ['512GB'], max: 850 })).toEqual([]);
  });

  it('shows a first part, and takes a handful that is left over along', () => {
    expect([upTo(PAGE, 520), upTo(PAGE, 31), upTo(PAGE, 30), upTo(PAGE, 25), upTo(PAGE, 24), upTo(PAGE, 3), upTo(PAGE, 0)]).toEqual([24, 24, 30, 25, 24, 3, 0]);
  });
});

it('writes prices as the browser would', () => {
  const whole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }), cents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const asked = [0, 1, 999, 1000, 1250, 999_999, 1_234_567, -5, -1250.5, 0.1 + 0.2, 19.99 * 3, ...Array.from({ length: 5000 }, (_, i) => (i * 7919 + 1) / 100)];
  for (const n of asked) expect(money(n)).toBe((Number.isInteger(n) ? whole : cents).format(n));
});
