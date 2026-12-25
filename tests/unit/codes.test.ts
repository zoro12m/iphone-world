import { describe, expect, it } from 'vitest';
import { cleanCode, findProducts, isImei, labelLink, productWith } from '../../src/lib/codes';

const made = (slug: string, name: string, code: string, ...codes: [string, string?, string?][]) => ({ slug, name, code, codes: codes.map(([c, storage = '', color = '']) => ({ code: c, storage, color })) });
const pods = made('airpods-pro-2', 'AirPods Pro 2', 'AP2', ['200000000015']);
const cover = made('case-airpods', 'Case for AirPods Pro 2', 'CAP2');
const phone = made('iphone-17-pro', 'iPhone 17 Pro', 'I17P', ['200000000022', '256GB', 'Blue'], ['200000000039', '512GB', 'Blue']);
const all = [cover, phone, pods];
const names = (text: string) => findProducts(all, text, (p) => p.name).map((p) => p.name);

describe('codes', () => {
  it('writes a barcode the same way, whoever read it', () => {
    for (const read of ['200000000015', '0200000000015', '00200000000015', ' 2000 0000-0015 ', '\u001d200000000015']) expect(cleanCode(read), read).toBe('200000000015');
    // A zero that belongs to the American code stays, and so does every other kind of code.
    expect(cleanCode('0012345678905')).toBe('012345678905');
    for (const read of ['2000000000015', '96385074', 'AB-12/x', 'https://x.test/shop/iphone-17-pro']) expect(cleanCode(read)).toBe(read);
  });

  it('tells an IMEI from the other numbers on a box', () => {
    expect(isImei('490154203237518')).toBe(true);
    for (const text of ['490154203237519', '49015420323751', '2000000000015', '']) expect(isImei(text), text).toBe(false);
  });

  it('knows what a scan or a typed code means', () => {
    expect(productWith(all, '0200000000022')).toEqual({ product: phone, piece: phone.codes[0] });
    expect(productWith(all, ' ap2 ')).toEqual({ product: pods });
    // A label goes on working when the shop gets another address.
    for (const link of [labelLink('https://new.example.test', phone.slug), `http://old.example.test/shop/${phone.slug}/?from=label`]) expect(productWith(all, link)).toEqual({ product: phone });
    for (const text of ['', 'AP', '200000000099', 'https://x.test/shop/unknown', 'https://x.test/other/iphone-17-pro']) expect(productWith(all, text), text).toBeNull();
  });

  it('finds with parts of the name in any order, and puts the exact code first', () => {
    expect(names('pro airpods')).toEqual(['Case for AirPods Pro 2', 'AirPods Pro 2']);
    expect(names('ap2')).toEqual(['AirPods Pro 2', 'Case for AirPods Pro 2']);
    expect(names('i17')).toEqual(['iPhone 17 Pro']);
    // The last digits, the way people read a barcode aloud.
    expect(names('0039')).toEqual(['iPhone 17 Pro']);
    expect(names('200000000015')).toEqual(['AirPods Pro 2']);
    expect(names('galaxy')).toEqual([]);
    expect(names(' ')).toHaveLength(3);
  });
});
