import { describe, expect, it } from 'vitest';
import { plain, stands, understand, wordsIn } from '~/lib/words';

/** What a shop like this one has in its list. */
const shop = wordsIn(['iPhone 15 Pro 256GB black titanium', 'iPhone 16e', '20W USB-C charger', 'USB-C cable', 'MagSafe case', 'Screen protector', 'AirPods Pro', 'Power bank 10000mAh', 'Repair Screen replacement', 'warranty'].map((t) => ` ${plain(t)} `));
const first = (question: string) => understand(question, shop).words.map((w) => w.split('|')[0]);

describe('what somebody means with the words they type', () => {
  it('writes one thing in one way, however it was typed', () => {
    for (const [typed, meant] of [
      ['iphone15', 'iphone 15'], ['iPhone 16promax', 'iphone 16 pro max'], ['IP 14', 'iphone 14'], ['usb-c', 'usbc'], ['Type C', 'usbc'], ['power bank', 'powerbank'], ['air pods', 'airpods'],
      ['pre-owned', 'used'], ['second hand', 'used'], ['trade in', 'tradein'], ['20 watt', '20w'], ['256 GB', '256gb'], ['١٥', '15'], ['Hülle', 'hulle'], ['1,200', '1200'],
    ]) expect(plain(typed), typed).toBe(meant);
  });
  it('knows other words for the same thing, in Arabic too', () => {
    for (const [typed, meant] of [['adapter', 'charger'], ['شاحن', 'charger'], ['sha7en', 'charger'], ['mosta3mal', 'used'], ['tasli7', 'repair'], ['غطاء', 'case'], ['fast charger', 'charger'], ['phone number', 'number'], ['covers', 'case'], ['كفر', 'case'], ['cord', 'cable'], ['earbuds', 'airpods'], ['سماعات', 'airpods'], ['refurbished', 'used'], ['fix', 'repair'], ['guarantee', 'warranty'], ['ايفون 15', 'iphone']]) expect(first(typed)[0], typed).toBe(meant);
    expect(first('phone case')).toEqual(['case']);
    expect(understand('phone', shop).words[0]).toContain('iphones');
  });
  it('puts a slip of the finger right and says so, but never a number, a brand or a word that is there', () => {
    for (const [typed, meant] of [['chargr', 'charger'], ['charjer', 'charger'], ['cabel', 'cable'], ['kabel', 'cable'], ['protecter', 'protector'], ['titanim', 'titanium']]) expect(understand(typed, shop).instead, typed).toBe(meant);
    for (const typed of ['charger', 'nokia', 'sony', 'iphone 13', 'case']) expect(understand(typed, shop).instead, typed).toBeNull();
    // Without the list of the shop nothing is guessed.
    expect(understand('chargr').instead).toBeNull();
  });
  it('reads a price out of a question, and leaves sizes and watts alone', () => {
    for (const [typed, max] of [['iphone under 500', 500], ['less than $1,200', 1200], ['$300 phone', 300], ['iphone تحت 400', 400], ['phone up to 256gb', null], ['iphone 15', null], ['under 20w', null]] as [string, number | null][]) expect(understand(typed, shop).max, typed).toBe(max);
    expect(understand('cheapest iphone', shop)).toMatchObject({ low: true, words: ['iphone'] });
  });
  it('finds the start of a word, a number only as a whole, and one letter only alone', () => {
    expect(stands('charg')(' usbc charger')).toBe(true);
    expect(stands('14')(' iphone 140')).toBe(false);
    expect(stands('case|cover')(' leather cover')).toBe(true);
    expect(stands('c')(' cable')).toBe(false);
  });
});
