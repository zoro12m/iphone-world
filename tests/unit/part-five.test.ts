import { describe, expect, it } from 'vitest';
import { bagFrom, bagLink } from '~/lib/bag-link';
import { daysOf, dueText } from '~/lib/due';
import { openFacts, openFrom, type OpenFacts } from '~/lib/hours';
import { oldAddress, oldShopLink } from '~/lib/old-links';
import { plugsOf, wattsOf } from '~/lib/power';
import { lessons, teach, understand } from '~/lib/words';

describe('a bag as a link', () => {
  const lines = [{ slug: 'iphone-15-pro', storage: '256GB', color: 'Blue titanium', qty: 1 }, { slug: 'case', storage: null, color: 'Red~ish, dark', qty: 3 }];
  it('says the same on the other side, also with odd names', () => {
    const link = bagLink('https://shop.test', lines);
    expect(link).toMatch(/^https:\/\/shop\.test\/checkout#bag=/);
    expect(bagFrom(new URL(link).hash)).toEqual(lines);
  });
  it('takes nothing that is not a bag', () => {
    for (const bad of ['', '#terms', '#bag=', '#bag=%E0%A4%A', '#bag=../admin~~~1', '#bag=x~~~0', '#bag=x~~~11', '#bag=x~~~1.5', `#bag=${'x'.repeat(7000)}~~~1`]) expect(bagFrom(bad), bad).toEqual([]);
    expect(bagFrom(`#bag=${Array(50).fill('x~~~1').join(',')}`)).toHaveLength(30);
  });
});

describe('the day an order comes', () => {
  it('reads the words the owner types for an area', () => {
    for (const [words, days] of [['Same day', [0, 0]], ['Same or next day', [0, 1]], ['Next day', [1, 1]], ['1 to 2 days', [1, 2]], ['2-3 working days', [2, 3]], ['3 days', [3, 3]], ['24 hours', [1, 1]], ['Within 48 hours', [1, 2]], ['2 to 4 hours', [0, 0]], ['24 to 48 hours', [1, 2]]] as const) expect(daysOf(words), words).toEqual(days);
    for (const words of ['We call you', '', 'Soon', '30 days', '3 to 1 days']) expect(daysOf(words), words).toBeNull();
  });
  // Monday to Saturday, and Monday 4 January is a day off.
  const facts = JSON.parse(openFacts(['Monday to Saturday: 9:00 to 19:00'], [{ on: '2027-01-04' }])!) as OpenFacts;
  const at = (iso: string) => new Date(`${iso}+02:00`);
  it('counts only days on which the shop is open', () => {
    expect(dueText('Same day', facts, at('2027-01-01T10:00'))).toBe('today');
    expect(dueText('Same or next day', facts, at('2027-01-01T10:00'))).toBe('today or tomorrow');
    // Sunday is closed and Monday is a day off.
    expect(dueText('1 to 2 days', facts, at('2027-01-01T10:00'))).toBe('tomorrow or Tuesday');
    expect(dueText('1 to 3 days', facts, at('2027-01-01T10:00'))).toBe('tomorrow to Wednesday');
    expect(dueText('5 days', facts, at('2027-01-01T10:00'))).toBe('Friday 8 January');
  });
  it('does not promise today when the shop is about to close', () => {
    expect(dueText('Same day', facts, at('2027-01-01T18:30'))).toBe('tomorrow');
    expect(dueText('Same day', facts, at('2027-01-02T20:00'))).toBe('Tuesday');
  });
  it('says nothing when nobody typed hours or a time', () => {
    expect(dueText('Same day', [[], []], at('2027-01-01T10:00'))).toBeNull();
    expect(dueText('We call you', facts, at('2027-01-01T10:00'))).toBeNull();
  });
  it('knows when somebody answers again', () => {
    expect(openFrom(facts, at('2027-01-01T10:00')).next).toBeUndefined();
    expect(openFrom(facts, at('2027-01-01T07:00')).next).toBe('today from 09:00');
    expect(openFrom(facts, at('2027-01-01T21:00')).next).toBe('tomorrow from 09:00');
    expect(openFrom(facts, at('2027-01-02T21:00')).next).toBe('Tuesday from 09:00');
  });
});

describe('plugs and power', () => {
  const p = (name_en: string, more: object = {}) => ({ name_en, specs: [], condition: 'new', category: null, ...more }) as never;
  it('are read from the name and the details of a charger or cable, and of nothing else', () => {
    expect(plugsOf(p('USB-C to Lightning cable'))).toEqual(expect.arrayContaining(['USB-C', 'Lightning']));
    expect(wattsOf(p('20W USB-C power adapter'))).toBe(20);
    expect([plugsOf(p('iPhone 15 Pro')), wattsOf(p('iPhone 15 Pro'))]).toEqual([[], 0]);
  });
});

describe('words the owner teaches the search', () => {
  it('are lines like "what they type = what it is called"', () => {
    expect(lessons('جراب, kafar = case\n\nblack pearl = black')).toHaveLength(3);
    expect(lessons('no sign here')).toHaveLength(0);
    teach('kafar = case');
    expect(JSON.stringify(understand('kafar iphone 15'))).toContain('case');
    teach('');
    expect(JSON.stringify(understand('kafar iphone 15'))).not.toContain('"case"');
  });
});

it('links of the old shop lead to the part with its own address', () => {
  expect(oldAddress(new URL('https://shop.test/deals'))).toBe('/shop/deals');
  const p = { name_en: 'Silicone case', condition: 'new', category: { slug: 'cases', name_en: 'Cases' }, compatible_models: [], fits_all: true };
  expect(oldShopLink(new URL('https://shop.test/shop?category=cases&sort=priceAsc'), [p] as never)).toBe('/shop/case?sort=low');
});
