import { describe, expect, it } from 'vitest';
import type { Choice } from '../../src/lib/choice';
import { advise, type Option } from '../../src/lib/guide';

const models = ['iPhone 16 Pro', 'iPhone 15 Pro', 'iPhone 13', 'iPhone 11'];
const one = (price: number | null, left = 3): Choice => ({ storage: '', color: '', family: '', price, left });
const item = (name: string, price: number | null, over: Partial<Option> = {}): Option =>
  ({ slug: name.toLowerCase().replace(/\W+/g, '-'), name, image: null, need: 'case', fit: '|iphone 15 pro|', used: false, battery: '', best: false, choices: [one(price)], ...over });
const names = (options: Option[], budget = Number.POSITIVE_INFINITY, model = 'iPhone 15 Pro', need: Option['need'] = 'case') =>
  advise(options, { model, need, budget }, models).picks.map((p) => p.option.name);

describe('three questions, up to three answers', () => {
  it('counts the budget itself, and never one cent more', () => {
    expect(names([item('Clear case', 10)], 10)).toEqual(['Clear case']);
    expect(advise([item('Clear case', 10.01)], { model: 'iPhone 15 Pro', need: 'case', budget: 10 }, models)).toEqual({ picks: [], from: 10.01 });
  });
  it('gives one place to one idea, not to its colours', () => {
    const colours = ['blue', 'red', 'black', 'pink'].map((c) => item(`Silicone case ${c}`, 10));
    expect(names([...colours, item('Leather wallet', 30), item('Clear case', 12)])).toHaveLength(3);
    expect(names(colours)).toHaveLength(1);
  });
  it('never offers what does not fit, what nobody checked or what is not there', () => {
    expect(names([item('For another one', 5, { fit: '|iphone 13|' }), item('Nobody knows', 5, { fit: '?' }), item('Gone', 5, { choices: [one(5, 0)] }), item('No price', null), item('Magnet mount', 9, { fit: '*' })])).toEqual(['Magnet mount']);
  });
  it('without an iPhone only offers what fits every one', () => {
    expect(names([item('Case', 5), item('Any stand', 9, { fit: '*' })], 100, '')).toEqual(['Any stand']);
  });
  it('says why, and what it is not', () => {
    const { picks } = advise([item('iPhone 16 Pro', 899, { need: 'phone', fit: null }), item('iPhone 13', 389, { need: 'phone', fit: null, used: true, battery: '88%' }), item('iPhone 11', 189, { need: 'phone', fit: null, used: true })],
      { model: 'iPhone 13', need: 'phone', budget: 1000 }, models);
    expect(picks.map((p) => [p.option.name, p.reasons])).toEqual([
      ['iPhone 16 Pro', ['Newer than your iPhone 13', 'New, never used', 'The closest to your $1,000']],
      ['iPhone 11', ['Older than your iPhone 13', 'Pre-owned. Ask us for the battery reading', 'The lowest price that fits']],
      ['iPhone 13', ['The same iPhone as yours', 'Pre-owned, battery at 88%']],
    ]);
  });
});
