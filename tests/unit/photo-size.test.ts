import { describe, expect, it } from 'vitest';
import { photoName } from '../../src/data/cuts';
import { small, srcset } from '../../src/lib/photo-size';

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

  it('is never made up for a photo that has one size', () => {
    for (const url of ['/img/0b7c.webp', 'https://elsewhere.test/a.jpg', 'https://elsewhere.test/hero-w1200.jpg']) {
      expect(small(url)).toBe(url);
      expect(srcset(url)).toBeUndefined();
    }
  });
});
