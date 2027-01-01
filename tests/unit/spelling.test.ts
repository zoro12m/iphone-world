import { describe, expect, it } from 'vitest';
import { iphones } from '../../src/lib/fit';
import { spell } from '../../src/lib/spelling';

describe('the names of Apple', () => {
  it('are written as Apple writes them, however a phone put its capitals', () => {
    for (const [typed, name] of [
      ['IPhone duo', 'iPhone Duo'], ['iphone17 pro max', 'iPhone 17 Pro Max'], ['IPHONE 17E', 'iPhone 17e'], ['Iphone se (3rd generation)', 'iPhone SE (3rd generation)'], ['iphone xs max', 'iPhone XS Max'],
      ['Case for iphone 15 pro, blue', 'Case for iPhone 15 Pro, blue'], ['airpods pro 3', 'AirPods pro 3'], ['Magsafe charger for Iphones', 'MagSafe charger for iPhones'], ['IPAD air', 'iPad air'], ['Iphone 13 Mini', 'iPhone 13 mini'],
    ]) expect(spell(typed), typed).toBe(name);
  });
  it('and every iPhone of the repair list keeps its own name', () => {
    for (const name of iphones) { expect(spell(name)).toBe(name); expect(spell(name.toUpperCase().replace('17E', '17e').replace('16E', '16e'))).toBe(name); }
  });
  it('and every other word stays as it was typed', () => {
    for (const same of ['', 'Galaxy S25 ultra', 'iPhone 16 Pro Max', 'iPhone 13 mini-case', 'iPhone plush toy', 'Smartphone holder', 'USB-C cable, 2 m']) expect(spell(same), same).toBe(same);
  });
});
