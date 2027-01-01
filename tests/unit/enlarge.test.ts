import { describe, expect, it } from 'vitest';
import { crisp, enlarge, growth, trueTo } from '../../src/lib/enlarge';

/** A picture from a rule for each pixel. */
const paint = (w: number, h: number, at: (x: number, y: number) => number[]) => new Uint8ClampedArray(Array.from({ length: w * h }, (_, i) => at(i % w, Math.floor(i / w))).flat());
const pixel = (p: Uint8ClampedArray, w: number, x: number, y: number) => [...p.slice((y * w + x) * 4, (y * w + x) * 4 + 4)];

describe('a small photo becomes large enough for the shop', () => {
  it('grows to one size when that helps, and never more than four times', () => {
    expect(growth(800, 600) * 800).toBe(2000);
    expect(growth(447, 447)).toBe(4);
    expect(growth(500, 1000)).toBe(2);
    expect(growth(40, 40)).toBe(4);
    // Something small in a large photo needs less.
    expect(growth(400, 900, 1720)).toBeCloseTo(1.91, 2);
    for (const [w, h] of [[1700, 900], [2000, 2000], [4000, 3000], [3000, 60]]) expect(growth(w, h), `${w} by ${h}`).toBe(1);
  });

  it('keeps every colour: nothing becomes lighter, darker or of another colour than it was', () => {
    const plain = enlarge(paint(20, 12, () => [167, 202, 40, 255]), 20, 12, 50, 30);
    expect(plain.length).toBe(50 * 30 * 4);
    for (let i = 0; i < plain.length; i += 4) expect([...plain.slice(i, i + 4)]).toEqual([167, 202, 40, 255]);
    // A hard edge between two greys, where a plain stretch with more bite would draw a bright and a dark line.
    const edge = enlarge(paint(20, 12, (x) => (x < 10 ? [60, 60, 60, 255] : [200, 200, 200, 255])), 20, 12, 60, 36);
    for (let i = 0; i < edge.length; i += 4) { expect(edge[i]).toBeGreaterThanOrEqual(60); expect(edge[i]).toBeLessThanOrEqual(200); }
    expect([pixel(edge, 60, 5, 18)[0], pixel(edge, 60, 54, 18)[0]]).toEqual([60, 200]);
  });

  it('keeps an edge sharper than a browser that stretches the photo', () => {
    const edge = enlarge(paint(20, 12, (x) => (x < 10 ? [40, 40, 40, 255] : [220, 220, 220, 255])), 20, 12, 60, 36);
    const between = Array.from({ length: 60 }, (_, x) => pixel(edge, 60, x, 18)[0]).filter((v) => v > 58 && v < 202).length;
    // Stretched threefold by mixing two neighbours, the same edge is three pixels of something in between.
    expect(between).toBeLessThan(3);
  });

  it('a picture that is seen through stays so, and keeps its colour up to the edge', () => {
    const cut = enlarge(paint(20, 20, (x, y) => (x > 4 && x < 15 && y > 4 && y < 15 ? [200, 30, 30, 255] : [0, 0, 0, 0])), 20, 20, 60, 60);
    expect(pixel(cut, 60, 2, 2)[3]).toBe(0);
    expect(pixel(cut, 60, 30, 30)).toEqual([200, 30, 30, 255]);
    // No dark line around it: what is half there still has its own red.
    for (let i = 0; i < cut.length; i += 4) if (cut[i + 3] > 30) expect(cut[i]).toBeGreaterThan(185);
  });
});

describe('what Cloudflare drew is held against the photo it came from', () => {
  const grey = (v: number) => [v, v, v, 255];
  /** A grey back of 30 by 30 with one scratch a pixel wide, and nothing else. */
  const back = paint(30, 30, (x, y) => grey(x === 15 && y > 5 && y < 25 ? 190 : 120));
  const at = (p: Uint8ClampedArray, x: number, y: number) => pixel(p, 120, x, y)[0];
  const over = (p: Uint8ClampedArray, xs: number[]) => xs.reduce((s, x) => s + at(p, x, 60), 0) / xs.length;

  it('a scratch that was left out comes back', () => {
    const held = trueTo(paint(120, 120, () => grey(120)), 120, 120, back, 30, 30);
    expect(over(held, [60, 61, 62, 63])).toBeGreaterThan(165);
    expect(at(held, 20, 60)).toBe(120);
  });

  it('stripes that were never there go', () => {
    const held = trueTo(paint(120, 120, (x) => grey(x % 8 < 4 ? 80 : 160)), 120, 120, paint(30, 30, () => grey(120)), 30, 30);
    for (let i = 0; i < held.length; i += 4) expect(held[i]).toBe(120);
  });

  it('a colour that changed is the old one again', () => {
    const held = trueTo(paint(120, 120, () => [150, 190, 80, 255]), 120, 120, paint(30, 30, () => [167, 202, 40, 255]), 30, 30);
    for (let i = 0; i < held.length; i += 4) expect([...held.slice(i, i + 4)]).toEqual([167, 202, 40, 255]);
  });

  it('a sharp edge stays sharp, and the dirt of a JPEG does not come back', () => {
    const sharp = paint(120, 120, (x) => grey(x < 62 ? 40 : 200)), dirty = paint(30, 30, (x, y) => grey((x < 15 ? 40 : x === 15 ? 120 : 200) + (x > 15 && x < 19 && y % 2 ? 7 : 0)));
    const held = trueTo(sharp, 120, 120, dirty, 30, 30), line = Array.from({ length: 120 }, (_, x) => at(held, x, 60));
    expect(line.filter((n) => n > 60 && n < 180).length).toBeLessThan(3);
    expect(Math.max(...line.slice(66, 76)) - Math.min(...line.slice(66, 76))).toBeLessThan(5);
  });

  it('works with sizes that are no multiple of each other, and with a picture that is seen through', () => {
    const cut = paint(30, 20, (x, y) => (x > 7 && x < 22 && y > 5 && y < 14 ? [200, 30, 30, 255] : [0, 0, 0, 0]));
    const held = trueTo(paint(77, 51, (x, y) => (x > 20 && x < 56 && y > 15 && y < 35 ? [200, 30, 30, 255] : [255, 255, 255, 255])), 77, 51, cut, 30, 20);
    expect(held.length).toBe(77 * 51 * 4);
    expect(pixel(held, 77, 2, 2)[3]).toBe(0);
    expect(pixel(held, 77, 38, 25)).toEqual([200, 30, 30, 255]);
    for (let i = 0; i < held.length; i += 4) if (held[i + 3] > 200) { expect(held[i]).toBeGreaterThan(190); expect(held[i + 1]).toBeLessThan(60); }
  });
});

describe('a photo that was made smaller gets its bite back', () => {
  it('an edge gets steeper, and nothing glows next to it', () => {
    const p = paint(12, 6, (x) => { const v = x < 5 ? 60 : x === 5 ? 100 : x === 6 ? 160 : 200; return [v, v, v, 255]; }), before = new Uint8ClampedArray(p);
    crisp(p, 12, 6);
    const row = (q: Uint8ClampedArray) => Array.from({ length: 12 }, (_, x) => pixel(q, 12, x, 3)[0]);
    expect(row(p)[6] - row(p)[5]).toBeGreaterThan(row(before)[6] - row(before)[5]);
    expect([Math.min(...row(p)), Math.max(...row(p))]).toEqual([60, 200]);
  });

  it('leaves a smooth surface, its grain and the end of a cut-out alone', () => {
    const p = paint(12, 12, (x, y) => (x < 6 ? [100 + ((x * 3 + y * 5) % 7), 90, 80, 255] : [0, 0, 0, 0])), before = new Uint8ClampedArray(p);
    crisp(p, 12, 12);
    expect(p).toEqual(before);
  });
});
