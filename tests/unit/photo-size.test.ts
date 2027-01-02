import { describe, expect, it } from 'vitest';
import { photoName } from '../../src/data/cuts';
import { isOld, small, srcset } from '../../src/lib/photo-size';

describe('the small copy of a photo', () => {
  it('is known by the name of the large one', () => {
    expect(small('/photos/iphone-16-black.webp')).toBe('/photos/iphone-16-black-500.webp');
    expect(small('/img/0b7c-1200w.webp')).toBe('/img/0b7c-640w.webp');
    expect(small('https://x.supabase.co/storage/v1/object/public/products/products/0b7c-960w.jpg')).toBe('https://x.supabase.co/storage/v1/object/public/products/products/0b7c-640w.jpg');
    expect(srcset('/photos/iphone-16-black.webp')).toBe('/photos/iphone-16-black-500.webp 500w, /photos/iphone-16-black.webp 1000w');
    expect(srcset('/img/0b7c-1200w.webp')).toBe('/img/0b7c-640w.webp 640w, /img/0b7c-1200w.webp 1200w');
  });

  it('a large one has one in the middle as well, for phones', () => {
    expect(small('/img/0b7c-2000wm.webp')).toBe('/img/0b7c-640w.webp');
    expect(srcset('/img/0b7c-2000wm.jpg')).toBe('/img/0b7c-640w.jpg 640w, /img/0b7c-1320w.jpg 1320w, /img/0b7c-2000wm.jpg 2000w');
    expect(photoName('https://x.supabase.co/a/0b7c-2000wm.webp')).toBe('0b7c');
    expect(photoName('/img/0b7c-1200w.webp')).toBe('0b7c');
  });

  it('the name says whether the desk looked if it can be sharper, and everything else about it stays the same', () => {
    expect(small('/img/0b7c-2000wms.webp')).toBe('/img/0b7c-640w.webp');
    expect(srcset('/img/0b7c-2000wms.webp')).toBe('/img/0b7c-640w.webp 640w, /img/0b7c-1320w.webp 1320w, /img/0b7c-2000wms.webp 2000w');
    expect(srcset('/img/0b7c-720ws.webp')).toBe('/img/0b7c-640w.webp 640w, /img/0b7c-720ws.webp 720w');
    expect([photoName('/img/0b7c-2000wms.webp'), photoName('/img/0b7c-s.webp')]).toEqual(['0b7c', '0b7c']);
    expect(srcset('/img/0b7c-s.webp')).toBeUndefined();
    const shelf = 'https://x.supabase.co/storage/v1/object/public/products/products/0b7c';
    for (const old of [`${shelf}.webp`, `${shelf}-2000wm.webp`, '/img/0b7c-960w.jpg']) expect(isOld(old), old).toBe(true);
    for (const not of [`${shelf}-s.webp`, `${shelf}-2000wms.webp`, '/photos/iphone-12.webp', '/cut/pad.webp', 'https://elsewhere.test/a.jpg']) expect(isOld(not), not).toBe(false);
  });

  it('is never made up for a photo that has one size', () => {
    for (const url of ['/img/0b7c.webp', 'https://elsewhere.test/a.jpg', 'https://elsewhere.test/hero-w1200.jpg']) {
      expect(small(url)).toBe(url);
      expect(srcset(url)).toBeUndefined();
    }
  });
});
