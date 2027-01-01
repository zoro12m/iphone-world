import { describe, expect, it } from 'vitest';
import { easter, feastAhead } from '../../src/lib/feasts';
import { phoneKey } from '../../src/lib/phone';
import { addressOf, codeAt, fromBase32, isPaper, lock, newKey, paperCodes, printOf, stepFor, stepOf, toBase32, unlock } from '../../src/lib/totp';
import { pageKind, sourceOf } from '../../src/lib/visit';

describe('the codes of the second step', () => {
  // The example of RFC 6238, in six digits: the last six of the eight it lists.
  const key = toBase32(new TextEncoder().encode('12345678901234567890'));
  it('are the ones every app shows', async () => {
    for (const [seconds, code] of [[59, '287082'], [1111111109, '081804'], [1111111111, '050471'], [1234567890, '005924'], [2000000000, '279037'], [20000000000, '353130']] as const) expect(await codeAt(key, Math.floor(seconds / 30))).toBe(code);
  });
  it('count half a minute early and late, and not longer', async () => {
    const now = Date.parse('2027-01-01T10:00:10Z'), at = stepOf(now);
    for (const [away, fits] of [[-2, false], [-1, true], [0, true], [1, true], [2, false]] as const) expect(await stepFor(key, await codeAt(key, at + away), now), String(away)).toBe(fits ? at + away : null);
    const code = await codeAt(key, at);
    expect(await stepFor(key, `${code.slice(0, 3)} ${code.slice(3)}`, now)).toBe(at);
    for (const wrong of ['', '12345', '1234567', 'abcdef']) expect(await stepFor(key, wrong, now)).toBeNull();
  });
  it('belong to a key that is kept locked', async () => {
    const mine = newKey(), locked = await lock(mine, 'a secret');
    expect(fromBase32(mine)).toHaveLength(20);
    expect(locked).not.toContain(mine);
    expect(await unlock(locked, 'a secret')).toBe(mine);
    expect(await unlock(locked, 'another secret')).toBeNull();
    expect(await unlock('nothing', 'a secret')).toBeNull();
    expect(new URL(addressOf(mine, 'a@b.test')).searchParams.get('secret')).toBe(mine);
  });
  it('from paper are told apart, read the same in small letters, and only their print is kept', async () => {
    const codes = paperCodes();
    expect(new Set(codes).size).toBe(8);
    for (const c of codes) { expect(c).toMatch(/^[A-HJ-NP-Z2-9]{5}-[A-HJ-NP-Z2-9]{5}$/); expect(isPaper(c)).toBe(true); }
    expect(isPaper('123456')).toBe(false);
    expect(await printOf(codes[0].toLowerCase().replace('-', ' '), 's')).toBe(await printOf(codes[0], 's'));
    expect(await printOf(codes[0], 's')).not.toBe(await printOf(codes[0], 't'));
  });
});

describe('where a visit began', () => {
  const at = (referrer: string, query = '') => sourceOf(referrer, `https://shop.test/${query}`);
  it('is one word, and never an address', () => {
    for (const [from, word] of [
      ['', 'direct'], ['https://shop.test/shop', 'direct'], ['https://www.google.com/', 'google'], ['https://www.google.com.lb/', 'google'], ['android-app://com.google.android.googlequicksearchbox/', 'google'], ['https://www.google.com/maps/place/x', 'maps'],
      ['https://maps.app.goo.gl/x', 'maps'], ['https://l.instagram.com/?u=x', 'instagram'], ['https://lm.facebook.com/', 'facebook'], ['https://www.tiktok.com/@maya', 'tiktok'], ['https://web.whatsapp.com/', 'whatsapp'], ['https://duckduckgo.com/', 'search'],
      ['https://www.bing.com/search?q=x', 'search'], ['https://someone.example/maya', 'other'], ['https://notinstagram.com/', 'other'], ['https://google.evil.example/', 'google'],
    ] as const) expect(at(from), from).toBe(word);
  });
  it('follows the word in a link of the shop', () => {
    expect(at('', '?utm_source=ig')).toBe('instagram');
    expect(at('https://www.google.com/', '?utm_source=Maya%20Haddad')).toBe('other');
    expect(at('', '?fbclid=x')).toBe('facebook');
    expect(at('https://l.instagram.com/', '?fbclid=x')).toBe('instagram');
    expect(at('', '?gclid=x')).toBe('google');
  });
  it('a page is a kind', () => {
    for (const [path, kind] of [['/', 'home'], ['/shop', 'shop'], ['/shop/iphone-15-pro', 'product'], ['/iphone/iphone-13', 'shop'], ['/repair', 'repair'], ['/trade-in', 'trade-in'], ['/checkout', 'bag'], ['/guides/battery', 'help'], ['/contact', 'contact'], ['/about', 'other'], ['/nothing', 'other']] as const) expect(pageKind(path), path).toBe(kind);
  });
});

describe('a number is one number', () => {
  it('however it was written', () => {
    for (const same of ['03 123 456', '3123456', '+961 3 123 456', '009613123456', '+961 03 123 456', '٠٣ ١٢٣ ٤٥٦']) expect(phoneKey(same), same).toBe('3123456');
    expect(phoneKey('')).toBe('');
  });
});

describe('a feast is told two weeks ahead', () => {
  it('on its real day', () => {
    expect([2025, 2026, 2027, 2028, 2030].map(easter)).toEqual(['2025-04-20', '2026-04-05', '2027-03-28', '2028-04-16', '2030-04-21']);
    expect(feastAhead('2027-12-12')).toEqual({ name: 'Christmas', on: '2027-12-25' });
    expect(feastAhead('2027-12-10')).toBeNull();
    expect(feastAhead('2027-12-25')).toBeNull();
    expect(feastAhead('2027-11-15')).toEqual({ name: 'Black Friday', on: '2027-11-26' });
    expect(feastAhead('2026-11-20')).toEqual({ name: 'Black Friday', on: '2026-11-27' });
  });
  it('and around the day the moon decides', () => {
    // Eid al-Fitr of 2027 is around 9 or 10 March, Eid al-Adha around 16 May.
    expect(feastAhead('2027-03-01')).toMatchObject({ name: 'Eid al-Fitr', about: true });
    expect(feastAhead('2027-03-01')!.on).toMatch(/^2027-03-(08|09|10)$/);
    expect(feastAhead('2027-05-10')).toMatchObject({ name: 'Eid al-Adha' });
  });
});
