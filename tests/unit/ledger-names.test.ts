import { describe, expect, it } from 'vitest';
import { colourName, nameLedgerPhone, shadeOf, sizeName } from '../../src/lib/ledger-names';
import { readyFor, readyIphones } from '../../src/lib/ready';

const named = (name: string, over: Partial<Parameters<typeof nameLedgerPhone>[0]> = {}) => nameLedgerPhone({ name, storage: '', color: '', battery: '', ...over });

it('a typed colour gets a shade of its own, and one that says nothing gets none', () => {
  // Two greys and never a black: a customer saw "Titanium gray" with a black dot.
  for (const name of ['Titanium gray', 'grey', 'Space Grey']) expect(shadeOf(name), name).toBe('#6e6e70');
  expect(shadeOf('Titanium blue')).toMatch(/^#/);
  expect(shadeOf('Blue titanium')).toMatch(/^#/);
  expect(shadeOf('Midnight')).toMatch(/^#/);
  for (const name of ['', 'Signed', 'Titanium']) expect(shadeOf(name), name).toBeNull();
});

describe('names typed in the ledger', () => {
  it('become the model the shop knows', () => {
    const typed: Record<string, string> = {
      '17 pro': 'iPhone 17 Pro', '17 Pro': 'iPhone 17 Pro', '17PRO': 'iPhone 17 Pro', '17 pro max': 'iPhone 17 Pro Max', '17promax': 'iPhone 17 Pro Max', '14 pro-max': 'iPhone 14 Pro Max', '14 plus': 'iPhone 14 Plus',
      13: 'iPhone 13', 'iPhone Air': 'iPhone Air', air: 'iPhone Air', '17 air': 'iPhone Air', 'i phone 12 mini': 'iPhone 12 mini', IPHONE16E: 'iPhone 16e', 'Apple iPhone 15': 'iPhone 15', ' 16  pro ': 'iPhone 16 Pro',
      'se 2020': 'iPhone SE (2nd generation)', 'iphone se 3': 'iPhone SE (3rd generation)', '15 pro 256': 'iPhone 15 Pro', '13 128gb': 'iPhone 13', duo: 'iPhone Duo',
    };
    for (const [text, name] of Object.entries(typed)) { expect(named(text).name, text).toBe(name); expect(named(text).model?.name, text).toBe(name); }
    // Every model of the desk is found under its own name, and with or without "iPhone".
    for (const r of readyIphones) for (const text of [r.name, r.name.slice(7), r.name.toUpperCase()]) expect(named(text).model, text).toBe(r);
  });
  it('stay as they are when nobody can be sure', () => {
    for (const text of ['Tab oscal pad 30 wifi', 'Samsung S24', '17 ultra', 'iPhone', '99 pro', 'Case 17 pro', 'Se', 'Redmi note 13 pro', 'iPad 11', 'Xiaomi 15', 'Pixel 9 pro', 'Apple watch 11', 'iPad Pro 13']) { expect(named(text).model, text).toBeNull(); expect(named(text).name, text).toBe(text); }
    // Only the spelling, so a customer reads a proper name.
    expect(['s25 ultra', 'case 17 pro', 'ipad 11', 'IPAD air 13', 'macbook air 13', 'airpods 4', 'oscal pad 30 wifi'].map((t) => named(t).name)).toEqual(['S25 ultra', 'Case 17 pro', 'iPad 11', 'iPad air 13', 'MacBook air 13', 'AirPods 4', 'Oscal pad 30 wifi']);
    // Older ones have no list of sizes and colours, but they are iPhones.
    expect([named('xs max'), named('XR'), named('8 plus'), named('iphone x')].map((n) => [n.name, n.model])).toEqual([['iPhone XS Max', null], ['iPhone XR', null], ['iPhone 8 Plus', null], ['iPhone X', null]]);
    expect(readyFor(named('xs max').name)).toBeNull();
  });
  it('take the storage from its own field, or from the name', () => {
    expect(['256', '256 gb', '256GB', '1TB', '1 tb', '1T', '1', '1024', '2', '64g', '', 'no idea', '128 / 256'].map(sizeName)).toEqual(['256GB', '256GB', '256GB', '1TB', '1TB', '1TB', '1TB', '1TB', '2TB', '64GB', '', 'no idea', '128 / 256']);
    expect(named('17 pro 256').storage).toBe('256GB');
    expect(named('17 pro 256', { storage: '512' }).storage).toBe('512GB');
    // The number of the model is not a size.
    expect(named('13').storage).toBe('');
  });
  it('find the colour when only one can be meant', () => {
    const on = (model: string, typed: string) => colourName(typed, readyFor(model))?.name;
    expect([on('iPhone 16 Pro', 'Desert'), on('iPhone 17 Pro', 'orange'), on('iPhone 17 Pro', 'Blue'), on('iPhone 17 Pro', 'SILVER'), on('iPhone 18 Pro', 'Burgundy'), on('iPhone 14 Pro', 'black'), on('iPhone 14 Pro', 'purple')])
      .toEqual(['Desert titanium', 'Cosmic orange', 'Deep blue', 'Silver', 'Burgundy', 'Space black', 'Deep purple']);
    expect([on('iPhone 13', 'black'), on('iPhone 13 Pro', 'gray'), on('iPhone 13', 'white'), on('iPhone 11 Pro', 'Space Gray'), on('iPhone 16 Pro', 'natural titanium')]).toEqual(['Midnight', 'Graphite', 'Starlight', 'Space grey', 'Natural titanium']);
    // Two would fit, or none: what was typed stays.
    expect(colourName('titanium', readyFor('iPhone 16 Pro'))?.name).toBe('Titanium');
    expect(colourName('dark GREEN', null)).toEqual({ name: 'Dark green', hex: '#576856' });
    expect(colourName('  ', readyFor('iPhone 13'))).toBeNull();
  });
  it('read the battery, and nothing that is no percentage', () => {
    expect(['88', '88%', ' 100 % ', '0', '188', 'good', ''].map((battery) => named('13', { battery }).battery)).toEqual(['88%', '88%', '100%', '', '', '', '']);
  });
});
