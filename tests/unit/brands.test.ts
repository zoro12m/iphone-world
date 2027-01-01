import { describe, expect, it } from 'vitest';
import { brandsFrom, rounds } from '../../src/lib/brands';

describe('the names of the brands', () => {
  it('reads one name on each line, or commas between them', () => {
    expect(brandsFrom('Apple\n Samsung \n\nTecno')).toEqual(['Apple', 'Samsung', 'Tecno']);
    expect(brandsFrom('Apple, Samsung,,  Power   Bank Co ,')).toEqual(['Apple', 'Samsung', 'Power Bank Co']);
    expect(brandsFrom(' \n , ')).toEqual([]);
  });
  it('shows no name twice, and each with a capital', () => expect(brandsFrom('Apple\nsamsung\nSamsung\nAPPLE\niQOO\nxiaomi')).toEqual(['Apple', 'Samsung', 'iQOO', 'Xiaomi']));
  it('fills a screen with one name, and never repeats a list that is long enough', () => {
    expect(rounds(['LG'], 3840, 24, 88).width * 0.8).toBeGreaterThanOrEqual(3840);
    expect(rounds(Array.from({ length: 30 }, (_, i) => `Brand number ${i}`), 760, 18, 58).times).toBe(1);
  });
});
