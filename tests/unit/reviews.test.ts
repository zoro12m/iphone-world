import { describe, expect, it } from 'vitest';
import { MOST_REVIEWS, readReviews, WORDS } from '~/lib/reviews';

const one = { name: 'Rami', stars: 5, words: 'Quick and honest.', about: 'Repair' };

describe('what customers wrote', () => {
  it('is nothing until the owner typed something', () => {
    for (const none of [undefined, null, '', 'Rami: great shop', 5, {}, []]) expect(readReviews(none)).toEqual([]);
  });
  it('keeps what is there, in the order of the owner', () => {
    expect(readReviews([one, { ...one, name: 'Lea', about: '' }]).map((r) => r.name)).toEqual(['Rami', 'Lea']);
    expect(readReviews([one])).toEqual([one]);
  });
  it('leaves out one without a name or without words', () => {
    expect(readReviews([{ ...one, name: '  ' }, { ...one, words: '' }, null, 'x', { stars: 5 }])).toEqual([]);
  });
  it('makes stars a whole number from 1 to 5', () => {
    expect([0, -3, 3.4, 9, '4', 'many'].map((stars) => readReviews([{ ...one, stars }])[0].stars)).toEqual([5, 1, 3, 5, 4, 5]);
  });
  it('shows no more and no longer than there is room for', () => {
    expect(readReviews(Array(60).fill(one))).toHaveLength(MOST_REVIEWS);
    expect(readReviews([{ ...one, words: 'a'.repeat(900) }])[0].words).toHaveLength(WORDS);
    expect(readReviews([{ ...one, words: ' Two\n\nlines ' }])[0].words).toBe('Two lines');
  });
});
