import { describe, expect, it } from 'vitest';
import { cardWords, giftSteps, placesOf, readGiftCard, type Card } from '../../src/lib/gift';

const card = (over: Partial<Card> = {}): Card => ({ card: 'x', number: 'IW-000000', proven: true, places: 6, have: 0, coming: 0, spent: 0, gift: null, ...over });

describe('what the small gift card says', () => {
  it('speaks of the first order to somebody who has not bought yet', () => {
    expect(cardWords(null).title).toBe('Your gift starts here');
    // Their only order was cancelled, so they start like everybody else.
    expect(cardWords(card()).title).toBe('Your gift starts here');
  });

  it('says how far it is, and never counts an order that is still on the way', () => {
    expect(cardWords(card({ coming: 1 }))).toEqual({ title: 'Your place is on its way', text: 'It fills once you have your order' });
    expect(cardWords(card({ have: 2 }))).toEqual({ title: '4 more orders to your gift', text: '2 of 6 places full' });
    expect(cardWords(card({ have: 2, coming: 1 })).text).toBe('2 of 6 full, one on the way');
    expect(cardWords(card({ have: 2, coming: 3 })).text).toBe('2 of 6 full, 3 on the way');
    expect(cardWords(card({ have: 5 })).title).toBe('One more order to your gift');
    expect(cardWords(card({ have: 5, coming: 1 })).text).toBe('It is on its way already');
    expect(cardWords(card({ have: 6, gift: 'A cable' })).title).toBe('Your gift is ready');
  });

  it('marks the places in order', () => {
    expect(placesOf(null)).toEqual(['next', 'open', 'open', 'open', 'open', 'open']);
    expect(placesOf(card({ have: 2, coming: 1 }))).toEqual(['full', 'full', 'coming', 'next', 'open', 'open']);
    expect(placesOf(card({ have: 5, coming: 4 }))).toEqual(['full', 'full', 'full', 'full', 'full', 'coming']);
  });
});

describe('the rules the owner typed', () => {
  it('reads them in order, and leaves out what is no gift', () => {
    expect(readGiftCard({ on: true, smallest: '15', gifts: [{ from: 500, gift: ' $25 off ' }, { from: 0, gift: 'A cable' }, { from: 9, gift: '' }, { from: -1, gift: 'No' }, null, 'x'] }))
      .toEqual({ on: true, smallest: 15, gifts: [{ from: 0, gift: 'A cable' }, { from: 500, gift: '$25 off' }] });
  });

  it('is off for anything it does not know', () => {
    for (const v of [undefined, null, '', 'on', true, 7, [], { on: 'true' }, { gifts: {} }]) expect(readGiftCard(v)).toEqual({ on: false, smallest: 0, gifts: [] });
  });

  it('says from how much each gift is due', () => {
    expect(giftSteps({ smallest: 0, gifts: [{ from: 0, gift: 'A cable' }] })).toEqual([{ when: '', gift: 'A cable' }]);
    expect(giftSteps({ smallest: 0, gifts: [{ from: 0, gift: 'A cable' }, { from: 500, gift: '$25 off' }] }).map((s) => s.when)).toEqual(['Any six orders', 'If they cost $500 or more together']);
  });
});
