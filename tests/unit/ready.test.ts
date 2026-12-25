import { describe, expect, it } from 'vitest';
import library from '../../src/data/photos.json';
import { colourFamily } from '../../src/lib/colour';
import { iphones, modelOf } from '../../src/lib/fit';
import { plain, readyFor, readyIphones } from '../../src/lib/ready';

describe('ready iPhones', () => {
  it('are there for every iPhone the shop knows, and for no other', () => {
    expect([...new Set(readyIphones.map((r) => modelOf(r.name)))].sort()).toEqual([...iphones].sort());
  });
  it('have sizes from small to large and colours the desk accepts', () => {
    const order = ['64GB', '128GB', '256GB', '512GB', '1TB', '2TB'];
    for (const { name, sizes, colours } of readyIphones) {
      const places = sizes.map((s) => order.indexOf(s));
      expect(places.every((p, i) => p >= 0 && (i === 0 || p > places[i - 1])), name).toBe(true);
      expect(new Set(colours.map((c) => plain(c.name))).size, name).toBe(colours.length);
      for (const c of colours) { expect(c.hex, `${name} ${c.name}`).toMatch(/^#[0-9a-f]{6}$/); expect(c.name).toMatch(/^[A-Z][a-z]+( [a-z]+)?$/); }
    }
  });
  it('are found in the filter under the colour a customer would look for', () => {
    const names = Object.fromEntries(readyIphones.flatMap((r) => r.colours.map((c) => [c.name, colourFamily(c.name, c.hex)])));
    expect(names).toMatchObject({
      'Midnight green': 'Green', Midnight: 'Black', Graphite: 'Black', Burgundy: 'Red', Glacier: 'Blue', 'Night sky': 'Blue', 'Star white': 'White', Starlight: 'White', Sage: 'Green', Teal: 'Green',
      Lavender: 'Purple', Ultramarine: 'Blue', 'Mist blue': 'Blue', 'Cosmic orange': 'Orange', 'Light gold': 'Gold', 'Desert titanium': 'Natural', 'Soft pink': 'Pink', 'Space grey': 'Grey', Red: 'Red',
    });
    expect(Object.values(names)).not.toContain('');
  });
  it('are named like the photos the shop may show', () => {
    for (const [model, photos] of Object.entries(library.products as Record<string, { color: string | null }[]>)) {
      const ready = readyFor(model);
      for (const { color } of photos) if (ready && color) expect(ready.colours.map((c) => c.name), model).toContain(color);
    }
  });
  it('are read from the name, but never for a case', () => {
    expect(readyFor('iPhone 17 Pro, pre-owned')?.name).toBe('iPhone 17 Pro');
    expect(readyFor(' iphone 17 pro max')?.name).toBe('iPhone 17 Pro Max');
    expect(readyFor('iPhone 16e')?.name).toBe('iPhone 16e');
    expect(readyFor('iPhone SE (2nd generation)')?.sizes).toEqual(['64GB', '128GB', '256GB']);
    for (const other of ['iPhone 17 Pro case', 'Charger for iPhone 17', 'Test phone', 'iPhone', '']) expect(readyFor(other), other).toBeNull();
  });
});
