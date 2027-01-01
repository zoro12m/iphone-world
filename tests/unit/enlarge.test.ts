import { describe, expect, it } from 'vitest';
import { enlarge, growth } from '../../src/lib/enlarge';

/** A picture from a rule for each pixel. */
const paint = (w: number, h: number, at: (x: number, y: number) => number[]) => new Uint8ClampedArray(Array.from({ length: w * h }, (_, i) => at(i % w, Math.floor(i / w))).flat());
const pixel = (p: Uint8ClampedArray, w: number, x: number, y: number) => [...p.slice((y * w + x) * 4, (y * w + x) * 4 + 4)];

describe('a small photo becomes large enough for the shop', () => {
  it('grows only when that helps, and never more than three times', () => {
    expect(growth(447, 447) * 447).toBeCloseTo(1200);
    expect(growth(300, 600)).toBe(2);
    expect(growth(40, 40)).toBe(3);
    for (const [w, h] of [[1000, 700], [1200, 1200], [4000, 3000], [3000, 60]]) expect(growth(w, h), `${w} by ${h}`).toBe(1);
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
