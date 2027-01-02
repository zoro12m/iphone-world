import { statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { joined, pieces, SIDE, worth, type Piece } from '../../src/lib/sharp';

describe('a photo in pieces for the network', () => {
  it('every pixel is in one piece, and all pieces need the same room', () => {
    for (const [w, h] of [[447, 447], [1, 1], [224, 225], [1000, 40], [733, 911]]) {
      const all = pieces(w, h), seen = new Uint8Array(w * h);
      for (const p of all) for (let y = 0; y < p.high; y++) for (let x = 0; x < p.wide; x++) seen[(p.top + y) * w + p.left + x]++;
      expect(seen.every((n) => n === 1), `${w} by ${h}`).toBe(true);
      expect(new Set(all.map((p) => `${p.room} ${p.tall}`)).size).toBe(1);
      expect(Math.max(...all.map((p) => Math.max(p.room, p.tall)))).toBeLessThanOrEqual(SIDE);
    }
  });

  it('put together again it is the same picture, in the size that was asked for, whichever piece came first', () => {
    // A slope from left to right in red, and from top to bottom in green.
    const w = 300, h = 250, k = 2, at = (x: number, y: number) => [Math.round((x / (w * k)) * 200), Math.round((y / (h * k)) * 200), 77];
    const all: Piece[] = pieces(w, h).map(({ left, top, wide, high }) => ({ left, top, wide, high, rgb: Uint8ClampedArray.from({ length: wide * high * k * k * 3 }, (_, i) => { const n = Math.floor(i / 3); return at(left * k + (n % (wide * k)), top * k + Math.floor(n / (wide * k)))[i % 3]; }) })).reverse();
    for (const [W, H] of [[600, 500], [480, 400]]) {
      const made = joined(all, k, w, h, W, H);
      expect(made.length).toBe(W * H * 4);
      for (const [x, y] of [[0, 0], [W >> 1, H >> 1], [W - 1, H - 1], [W >> 1, 3], [5, H >> 1]]) {
        const want = at((x / W) * w * k, (y / H) * h * k), got = [...made.slice((y * W + x) * 4, (y * W + x) * 4 + 4)];
        want.forEach((v, c) => expect(Math.abs(got[c] - v), `${x} ${y}`).toBeLessThan(3));
        expect(got[3]).toBe(255);
      }
    }
  });

  it('a piece with nothing on it stays away, and the photo itself shows there', () => {
    // Grey, with a word in the last corner.
    const w = 400, h = 300, p = new Uint8ClampedArray(w * h * 4).fill(180);
    for (let i = 3; i < p.length; i += 4) p[i] = 255;
    for (let y = 260; y < 290; y++) for (let x = 350; x < 390; x += 4) p.set([20, 20, 20], (y * w + x) * 4);
    const all = pieces(w, h), some = all.filter((x) => worth(p, w, h, x));
    expect(some).toEqual([all.at(-1)]);
    const made = joined(some.map(({ left, top, wide, high }) => ({ left, top, wide, high, rgb: new Uint8ClampedArray(wide * high * 12).fill(90) })), 2, w, h, w, h, p);
    expect([...made.slice(0, 4)]).toEqual([180, 180, 180, 255]);
    expect([...made.slice(-4)]).toEqual([90, 90, 90, 255]);
  });

  it('the numbers of the network are all there', () => {
    // 34 layers of 3 by 3, their sums, and the 64 bends after each but the last, in 16 bits.
    const numbers = (9 * 3 * 64 + 64 + 64) + 32 * (9 * 64 * 64 + 64 + 64) + (9 * 64 * 48 + 48);
    expect(statSync('src/data/sharp.bin').size).toBe(numbers * 2);
  });
});
