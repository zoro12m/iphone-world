import { describe, expect, it } from 'vitest';
import { newPrice } from '~/lib/new-price';
import { csv } from '~/lib/table';

describe('many prices at once', () => {
  it('goes up and down in percent and in dollars', () => {
    expect(newPrice(500, { by: 5, percent: true, step: 1 })).toBe(525);
    expect(newPrice(499, { by: -10, percent: true, step: 1 })).toBe(449);
    expect(newPrice(499, { by: 10, percent: false, step: 5 })).toBe(510);
    expect(newPrice(9.99, { by: 10, percent: true, step: 0 })).toBe(10.99);
  });
  it('leaves what has no price alone', () => expect(newPrice(0, { by: 10, percent: true, step: 1 })).toBe(0));
  it('never makes something free', () => {
    expect(newPrice(8, { by: -20, percent: false, step: 1 })).toBe(1);
    expect(newPrice(0.02, { by: -90, percent: true, step: 0 })).toBe(0.01);
  });
});

describe('a table for a spreadsheet', () => {
  it('keeps commas, quotes, new lines and Arabic', () => {
    expect(csv([['Name', 'Total'], ['Nour, "the" first', 42], ['محمد', null]])).toBe('\uFEFFName,Total\r\n"Nour, ""the"" first",42\r\nمحمد,\r\n');
  });
  it('takes a cell that looks like a formula as words', () => {
    expect(csv([['=HYPERLINK("x")', '+961 71', '-1', -1]])).toBe('\uFEFF"\'=HYPERLINK(""x"")",\'+961 71,\'-1,-1\r\n');
  });
});
