import { describe, expect, it, vi } from 'vitest';
import { amount, productsOf, readSheet, sheetOf } from '~/lib/paste';

vi.mock('cloudflare:workers', () => ({ env: {} }));
const { product: schema } = await import('~/pages/api/staff/desk');

const shop = { products: [{ name_en: 'iPhone 15', condition: 'used', category_id: 7, codes: [{ code: '111111111111' }] }], categories: [{ id: 3, name_en: 'Chargers and cables' }, { id: 4, name_en: 'Cases' }, { id: 7, name_en: 'iPhones' }], owner: true };
const read = (text: string, active = true) => productsOf(readSheet(text), shop, active);
const names = (text: string) => read(text).ready.map((r) => r.product.name_en);

describe('a list of products somebody has already', () => {
  it('reads numbers the way people write them', () => {
    expect(['20', '$20', '20$', ' 1,200 ', '1,200.50', '12,5', '٢٠', '20 USD', '20 دولار', '12.5'].map(amount)).toEqual([20, 20, 20, 1200, 1200.5, 12.5, 20, 20, 20, 12.5]);
    expect(['', 'x', '20-30', '1.2.3', '-5', 'ask'].map(amount)).toEqual([null, null, null, null, null, null]);
  });

  it('reads rows out of Excel with a line of headings, in any order', () => {
    const { ready, wrong } = read('Item\tQty\tCost\tSelling price\tBarcode\nMagSafe charger\t12\t11\t20\t194253397168\nUSB-C cable 1m\t30\t2,5\t8\t\n');
    expect(wrong).toEqual([]);
    expect(ready.map(({ product: p, pieces }) => [p.name_en, p.price, p.cost_price, pieces, p.category_id])).toEqual([['MagSafe charger', 20, 11, 12, 3], ['USB-C cable 1m', 8, 2.5, 30, 3]]);
    expect(ready[0].product.codes).toEqual([{ code: '194253397168', storage: '', color: '' }]);
  });

  it('knows Arabic headings', () => {
    const { ready } = read('الاسم\tالسعر\tالكمية\tاللون\nشاحن سريع\t٢٠\t٥\tأسود');
    expect(ready[0].product).toMatchObject({ name_en: 'شاحن سريع', price: 20 });
    expect(ready[0].pieces).toBe(5);
  });

  it('puts sizes and colours of one phone together, and the cheapest size makes the price', () => {
    const { ready, wrong } = read('name;storage;colour;qty;price\n17 pro;256;orange;2;1250\niPhone 17 Pro;512 GB;Deep blue;1;1450\nIPhone 17 pro;256;orange;1;1250');
    expect(wrong).toEqual([]);
    expect(ready).toHaveLength(1);
    expect(ready[0].product).toMatchObject({ name_en: 'iPhone 17 Pro', brand: 'Apple', price: 1250, storage_options: ['256GB', '512GB'], storage_prices: { '256GB': 1250, '512GB': 1450 } });
    expect(ready[0].product.pieces).toEqual([{ storage: '256GB', color: 'Cosmic orange', quantity: 3 }, { storage: '512GB', color: 'Deep blue', quantity: 1 }]);
    expect(ready[0].lines).toEqual([2, 3, 4]);
  });

  it('guesses the columns when nobody named them', () => {
    expect(readSheet('Clear case\t10\t5\nLeather case\t25\t3').columns).toEqual(['name', 'price', 'quantity']);
    expect(readSheet('Clear case\t5\t10\nLeather case\t3\t25').columns).toEqual(['name', 'quantity', 'price']);
    expect(readSheet('iPhone 15\t256GB\tBlue\t600\niPhone 14\t128GB\tBlack\t450').columns).toEqual(['name', 'size', 'color', 'price']);
  });

  it('reads the lines of a message', () => {
    const { ready, wrong } = read('- MagSafe charger - 20$\n• Clear case iPhone 16 Pro: 12\n5 x USB-C cable $8\nAirPods Pro 3 249$ x2\niPhone 13');
    expect(ready.map(({ product: p, pieces }) => [p.name_en, p.price, pieces])).toEqual([['MagSafe charger', 20, 1], ['Clear case iPhone 16 Pro', 12, 1], ['USB-C cable', 8, 5], ['AirPods Pro 3', 249, 2]]);
    // "13" is the phone, never its price.
    expect(wrong).toEqual([{ line: 5, name: 'iPhone 13', why: 'no price' }]);
  });

  it('never takes the pieces of a message for its price, and knows an iPhone that is written as one word', () => {
    const { ready } = read('iPad Air 11 - 20$ 40 pcs\nOther thing - 3$\niphoneAir 256GB - 800$');
    expect(ready.map(({ product: p, pieces }) => [p.name_en, p.price, pieces])).toEqual([['iPad Air 11', 20, 40], ['Other thing', 3, 1], ['iPhone Air', 800, 1]]);
    expect(names('Name\tPrice\tQty\niphoneSE\t100\t1\niPhone SE\t100\t2')).toEqual(['iPhone SE']);
  });

  it('says which iPhones a case fits, when its name or the list does, and nothing otherwise', () => {
    const fits = (name: string, said = '') => { const [r] = productsOf(sheetOf([['name', 'price', 'fits'], [name, '10', said]]), shop, true).ready; return [r.product.compatible_models, r.product.fits_all]; };
    expect(fits('Clear case iPhone 13 Pro')).toEqual([['iPhone 13 Pro'], false]);
    expect(fits('Case', '13, 14 pro and 15')).toEqual([['iPhone 13', 'iPhone 14 Pro', 'iPhone 15'], false]);
    expect(fits('Charger', 'all')).toEqual([[], true]);
    expect(fits('Case')).toEqual([[], false]);
  });

  it('keeps new and used apart, and says what is in the shop already', () => {
    const { ready } = read('name\tprice\tcondition\niPhone 15\t700\tnew\niPhone 15\t500\tused\niPhone 14 (used)\t400\t');
    expect(ready.map((r) => [r.product.name_en, r.product.condition, r.there])).toEqual([['iPhone 15', 'new', false], ['iPhone 15', 'used', true], ['iPhone 14', 'used', false]]);
    expect(ready[1].product).toMatchObject({ category_id: 7, low_stock_threshold: 0 });
  });

  it('leaves out what it cannot be sure of, and says why', () => {
    expect(read('name\tprice\tqty\nCable\task\t1\nCable two\t5\tmany\n\t7\t1\nPhone holder\t5\t2').wrong.map((w) => [w.line, w.why])).toEqual([[2, '“ask” is not a price'], [3, '“many” is not a number of pieces'], [4, 'no name']]);
    expect(names('name\tprice\nA\t5\nOK thing\t5')).toEqual(['OK thing']);
  });

  it('never puts one barcode on two products', () => {
    expect(read('name\tprice\tbarcode\nCable\t5\t222222222222\nPlug\t5\t222222222222\nCase\t5\t111111111111\nCable\t5\t222222222222').wrong.map((w) => w.name)).toEqual(['Plug', 'Case']);
  });

  it('takes cells with commas, quotes and inches', () => {
    expect(read('name,price\n"Cable, 1 m ""fast""",8\nScreen 6.1" glass,10').ready.map((r) => r.product.name_en)).toEqual(['Cable, 1 m "fast"', 'Screen 6.1" glass']);
  });

  it('makes only what the shop accepts, whatever is pasted', () => {
    const bits = ['iPhone 15', '17 pro', 'case', '٢٠', '$5', '1,200', '', '256', '"', "';--", '<b>x</b>', 'أسود', 'black', '0', '-1', '1e9', 'new', 'x'.repeat(300), '194253397168', '\u0000', '😀'];
    let seed = 7;
    const next = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    for (let i = 0; i < 3000; i++) {
      const by = ['\t', ';', ',', ' - '][next(4)], text = Array.from({ length: 1 + next(6) }, () => Array.from({ length: 1 + next(7) }, () => bits[next(bits.length)]).join(by)).join('\n');
      for (const { product: p } of read(`${next(2) ? `name${by}price${by}qty${by}size${by}colour\n` : ''}${text}`, false).ready) { const ok = schema.safeParse(p); expect(ok.success, `${JSON.stringify(text)} ${JSON.stringify(ok.error?.issues)}`).toBe(true); }
    }
  });
});
