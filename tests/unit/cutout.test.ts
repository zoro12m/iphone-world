import { describe, expect, it } from 'vitest';
import { cleanEdges, findSubject, moveFrame, place, share } from '../../src/lib/cutout';

/** A picture of 100 by 80 with solid boxes in it: left, top, width, height. */
const picture = (...boxes: [number, number, number, number][]) => {
  const p = new Uint8ClampedArray(100 * 80 * 4);
  for (const [l, t, w, h] of boxes) for (let y = t; y < t + h; y++) for (let x = l; x < l + w; x++) p.set([200, 200, 200, 255], (y * 100 + x) * 4);
  return p;
};
const find = (...boxes: [number, number, number, number][]) => findSubject(picture(...boxes), 100, 80);

describe('the product in a photo without a background', () => {
  it('is found wherever it lies, and goes to the middle of a square', () => {
    const s = find([60, 10, 20, 40])!;
    expect(s).toMatchObject({ left: 0.6, top: 0.125, width: 0.2, height: 0.5, cutOff: false });
    expect(s.loose.includes(1)).toBe(false);
    const { side, scale, x, y } = place(s, 2000, 1600);
    // 800 pixels high, and that is 86% of the square.
    expect([side, scale]).toEqual([930, expect.closeTo(1, 2)]);
    expect(x + 0.7 * 2000 * scale).toBeCloseTo(side / 2, 0);
    expect(y + 0.375 * 1600 * scale).toBeCloseTo(side / 2, 0);
  });

  it('is only made larger when it is very small, and a very large one gets smaller', () => {
    expect(place(find([40, 30, 10, 10])!, 1000, 800)).toMatchObject({ side: 500, scale: expect.closeTo(3.5, 1) });
    expect(place(find([20, 10, 60, 60])!, 1000, 800).scale).toBeCloseTo(1, 2);
    const large = place(find([5, 5, 90, 70])!, 4000, 3200);
    expect(large.side).toBe(2000);
    expect(large.scale).toBeCloseTo((2000 * share(3600 / 2800)) / 3600, 3);
  });

  it('takes as much of the square as makes all of them look equally large', () => {
    // A phone upright or lying down, a speaker, a case for earbuds.
    expect([share(0.48), share(1 / 0.48), share(2), share(1.1), share(1)].map((n) => Math.round(n * 100))).toEqual([86, 86, 86, 73, 70]);
  });

  it('can be of several parts, but a crumb and the corner of something else are none of it', () => {
    const s = find([30, 20, 30, 30], [70, 25, 8, 12], [10, 70, 1, 1], [90, 72, 10, 8])!;
    expect([s.left, s.left + s.width, s.top, s.top + s.height].map((n) => Math.round(n * 100))).toEqual([30, 78, 25, 63]);
    expect([s.loose[70 * 100 + 10], s.loose[75 * 100 + 95], s.loose[71 * 100 + 89], s.loose[30 * 100 + 40], s.loose[30 * 100 + 72]]).toEqual([1, 1, 1, 0, 0]);
    expect(s.cutOff).toBe(false);
  });

  it('says when it runs out of the picture. A cable may', () => {
    expect(find([30, 40, 20, 40])!.cutOff).toBe(true);
    expect(find([0, 20, 40, 30])!.cutOff).toBe(true);
    expect(find([30, 20, 30, 30], [60, 35, 40, 2])!.cutOff).toBe(false);
  });

  it('a photo that ends right where the phone ends cuts nothing off', () => {
    // Round corners: on the edge there is less of it than a little further in.
    const round = (left: number, top: number, right: number, bottom: number) => { const p = picture([0, 0, 100, 80]); for (let y = 0; y < 80; y++) for (let x = 0; x < 100; x++) { const dx = Math.max(left + 12 - x, x - (right - 13), 0), dy = Math.max(top + 12 - y, y - (bottom - 13), 0); if (x < left || x >= right || y < top || y >= bottom || Math.hypot(dx, dy) > 12.5) p[(y * 100 + x) * 4 + 3] = 0; } return findSubject(p, 100, 80)!; };
    expect(round(0, 0, 100, 80).cutOff).toBe(false);
    expect(round(20, 0, 70, 80).cutOff).toBe(false);
    // This one goes on below the photo.
    expect(round(20, 10, 70, 110).cutOff).toBe(true);
    // A box that fills its photo on all sides.
    expect(find([0, 0, 100, 80])!.cutOff).toBe(false);
  });

  it('is nothing when nothing stands out', () => {
    expect(find()).toBeNull();
    expect(find([50, 50, 3, 3])).toBeNull();
    // Half there everywhere: it did not know what was meant.
    const haze = picture([30, 20, 40, 40]).map((v, i) => (i % 4 === 3 ? v * 0.5 : v));
    expect(findSubject(haze, 100, 80)).toBeNull();
    // A thin cable has no inside to look at.
    expect(find([10, 40, 80, 2], [50, 30, 1, 30])).not.toBeNull();
  });
});

describe('the edges of a product', () => {
  /** White with one blue line around it, as from a blue table. */
  const w = 60, blue = [20, 90, 230], white = [250, 250, 250];
  const p = new Uint8ClampedArray(w * w * 4);
  for (let y = 10; y < 50; y++) for (let x = 10; x < 50; x++) p.set([...(x === 10 || y === 10 || x === 49 || y === 49 ? blue : white), 255], (y * w + x) * 4);
  cleanEdges(p, w, w);
  const at = (x: number, y: number) => [...p.subarray((y * w + x) * 4, (y * w + x) * 4 + 4)];

  it('lose the colour of what was behind it', () => {
    for (let i = 9; i < 51; i++) for (const [r, , b, solid] of [at(i, 30), at(30, i)]) if (solid > 20) expect(b - r).toBeLessThan(40);
  });

  it('leave the inside as it was', () => {
    expect(at(30, 30)).toEqual([...white, 255]);
    expect(at(14, 14)).toEqual([...white, 255]);
    expect(at(5, 5)[3]).toBe(0);
  });
});

describe('a frame around the item', () => {
  const f = { left: 0.2, top: 0.2, width: 0.5, height: 0.4 };
  const round = (g: typeof f) => Object.values(g).map((n) => Math.round(n * 100));

  it('follows the corner somebody pulls, and the others stay', () => {
    expect(round(moveFrame(f, 'nw', 0.1, -0.1))).toEqual([30, 10, 40, 50]);
    expect(round(moveFrame(f, 'se', 0.1, 0.2))).toEqual([20, 20, 60, 60]);
    expect(round(moveFrame(f, 'all', 0.1, 0.1))).toEqual([30, 30, 50, 40]);
  });

  it('stays in the photo, and never folds over', () => {
    expect(round(moveFrame(f, 'all', 5, -5))).toEqual([50, 0, 50, 40]);
    expect(round(moveFrame(f, 'ne', 5, -5))).toEqual([20, 0, 80, 60]);
    expect(round(moveFrame(f, 'nw', 5, 5))).toEqual([62, 52, 8, 8]);
    expect(round(moveFrame(f, 'se', -5, -5))).toEqual([20, 20, 8, 8]);
  });
});
