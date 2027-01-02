import { describe, expect, it } from 'vitest';
import { agree, cutFromScene, cutFromWall, decide, held as handOn, wallOf } from '../../src/lib/backdrop';

type Colour = [number, number, number];
const W = 400, H = 500;
/** A photo of 400 by 500, drawn pixel by pixel, with the grain a real one has. */
const photo = (at: (x: number, y: number) => Colour) => {
  const p = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const g = ((x * 7919 + y * 104729) % 5) - 2, c = at(x, y); p.set([c[0] + g, c[1] + g, c[2] + g, 255], (y * W + x) * 4); }
  return p;
};
const mask = (at: (x: number, y: number) => boolean | number) => Uint8Array.from({ length: W * H }, (_, i) => Number(at(i % W, Math.floor(i / W))) * 255);
/** Inside of a box with round corners. */
const within = (x: number, y: number, l: number, t: number, r: number, b: number, round: number) => {
  const dx = Math.max(l + round - x, x - (r - round), 0), dy = Math.max(t + round - y, y - (b - round), 0);
  return x >= l && x < r && y >= t && y < b && Math.hypot(dx, dy) <= round;
};
/** How many pixels of a shape are missing in a cut, and how many are too much. The line where they meet does not count. */
const held = (solid: Uint8Array, shape: Uint8Array) => {
  let lost = 0, more = 0;
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    const i = y * W + x, near = [i, i - 2, i + 2, i - 2 * W, i + 2 * W];
    if (near.every((j) => shape[j]) && solid[i] < 128) lost++;
    if (near.every((j) => !shape[j]) && solid[i] > 127) more++;
  }
  return { lost, more };
};
const wall: Colour = [236, 232, 228], orange: Colour = [226, 120, 52], silver: Colour = [222, 222, 224];

describe('an item in front of a plain wall', () => {
  // A phone that fills its photo to the edge, as most pictures from the internet do.
  const full = (x: number, y: number) => within(x, y, 3, 3, W - 3, H - 3, 50), lens = (x: number, y: number) => Math.hypot(x - 90, y - 90) < 40;
  const tight = photo((x, y) => (!full(x, y) ? wall : lens(x, y) ? [24, 24, 28] : orange));

  it('gets back every piece the network bit off', () => {
    const plain = wallOf(tight, W, H)!;
    expect(plain).not.toBeNull();
    // The corner with the camera, the whole lower part, and one that leaves only a hole.
    const bites: ((x: number, y: number) => boolean)[] = [(x, y) => x < 160 && y < 170, (_, y) => y > 380, (x, y) => Math.hypot(x - 200, y - 250) < 70];
    for (const bite of bites) {
      const cut = cutFromWall(tight, W, H, plain, mask((x, y) => full(x, y) && !bite(x, y)));
      expect(held(cut.solid, mask(full))).toEqual({ lost: 0, more: 0 });
      // So much was missing that it is asked once more, and the same answer twice counts.
      expect(cut.sure).toBe(false);
      expect(agree(cut.solid, cutFromWall(tight, W, H, plain, mask(full)).solid, W, H)).toBe(true);
    }
    expect(cutFromWall(tight, W, H, plain, mask(full)).sure).toBe(true);
  });

  it('one that is nearly as light as the wall is whole as well', () => {
    const shape = (x: number, y: number) => within(x, y, 90, 60, 310, 440, 40), line = (x: number, y: number) => shape(x, y) && !within(x, y, 93, 63, 307, 437, 38);
    const p = photo((x, y) => (line(x, y) ? [170, 170, 174] : shape(x, y) ? silver : [233, 233, 235]));
    const cut = cutFromWall(p, W, H, wallOf(p, W, H)!, mask((x, y) => shape(x, y) && !(x > 120 && x < 230 && y > 90 && y < 200)));
    expect(held(cut.solid, mask(shape))).toEqual({ lost: 0, more: 0 });
    expect(cutFromWall(p, W, H, wallOf(p, W, H)!, mask(shape)).sure).toBe(true);
  });

  it('a white lid on a white wall, of which the network saw only the outline', () => {
    // A box for earphones in a picture from the internet: its lid is four steps darker than the wall, and a fine line goes around it.
    const shape = (x: number, y: number) => within(x, y, 60, 100, 340, 400, 60), rim = (x: number, y: number) => shape(x, y) && !within(x, y, 63, 103, 337, 397, 57), lid = (y: number) => y < 220;
    const p = photo((x, y) => (!shape(x, y) ? [254, 254, 254] : rim(x, y) ? [238, 238, 238] : Math.abs(y - 220) < 2 ? [205, 205, 205] : lid(y) ? [250, 250, 250] : [242, 242, 242]));
    // Such a picture has no grain at all.
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!shape(x, y)) p.set([254, 254, 254], (y * W + x) * 4); else if (lid(y) && !rim(x, y) && Math.abs(y - 220) > 1) p.set([250, 250, 250], (y * W + x) * 4);
    const cut = cutFromWall(p, W, H, wallOf(p, W, H)!, mask((x, y) => shape(x, y) && (!lid(y) || rim(x, y))));
    expect(held(cut.solid, mask(shape)).lost).toBe(0);
  });

  it('leaves its soft shadow behind', () => {
    const shape = (x: number, y: number) => within(x, y, 100, 80, 300, 400, 30), dark = (y: number) => 1 - 0.3 * Math.max(0, 1 - Math.abs(y - 405) / 40);
    const p = photo((x, y) => (shape(x, y) ? orange : x > 90 && x < 310 ? [wall[0] * dark(y), wall[1] * dark(y), wall[2] * dark(y)] : wall));
    const cut = cutFromWall(p, W, H, wallOf(p, W, H)!, mask(shape));
    expect(held(cut.solid, mask(shape)).lost).toBe(0);
    expect(held(cut.solid, mask(shape)).more).toBeLessThan(200);
  });

  it('leaves the hard shadow of a lamp behind, and nothing of a dark phone with it', () => {
    // The shadow lies to the right and under it, as dark as half of the wall, with a soft outer side.
    const shape = (x: number, y: number) => within(x, y, 90, 70, 290, 420, 30), dark = (x: number, y: number) => 1 - 0.5 * Math.min(1, Math.max(0, (16 - Math.max(x - 290, y - 420, 78 - x + 30, 90 - y)) / 9));
    const p = photo((x, y) => (shape(x, y) ? [28, 28, 32] : x > 105 && y > 88 ? [wall[0] * dark(x, y), wall[1] * dark(x, y), wall[2] * dark(x, y)] : wall));
    const cut = cutFromWall(p, W, H, wallOf(p, W, H)!, mask(shape));
    expect(held(cut.solid, mask(shape)).lost).toBe(0);
    expect(held(cut.solid, mask(shape)).more).toBeLessThan(400);
  });

  it('shows the wall through a cable that lies in a ring', () => {
    const shape = (x: number, y: number) => { const d = Math.hypot(x - 200, y - 250); return d > 100 && d < 130; };
    const p = photo((x, y) => (shape(x, y) ? [40, 40, 44] : wall)), cut = cutFromWall(p, W, H, wallOf(p, W, H)!, mask(shape));
    expect(held(cut.solid, mask(shape))).toEqual({ lost: 0, more: 0 });
  });

  it('keeps a screen that is as white as the wall, and still sees through a ring', () => {
    const turned = (x: number, y: number): [number, number] => { const u = x - 200, v = y - 250; return [u * 0.98 + v * 0.2 + 200, v * 0.98 - u * 0.2 + 250]; };
    const phone = (x: number, y: number) => within(...turned(x, y), 110, 70, 290, 430, 30), glass = (x: number, y: number) => within(...turned(x, y), 118, 78, 282, 422, 24);
    const p = photo((x, y) => (phone(x, y) && !glass(x, y) ? [16, 16, 18] : wall)), cut = cutFromWall(p, W, H, wallOf(p, W, H)!, mask((x, y) => phone(x, y) && !glass(x, y)));
    expect(held(cut.solid, mask(phone))).toEqual({ lost: 0, more: 0 });
    const ring = (x: number, y: number) => { const d = Math.hypot(x - 200, y - 250); return d < 150 && d > 136; };
    const r = photo((x, y) => (ring(x, y) ? [16, 16, 18] : wall)), seen = cutFromWall(r, W, H, wallOf(r, W, H)!, mask(ring));
    expect(held(seen.solid, mask(ring))).toEqual({ lost: 0, more: 0 });
  });

  it('leaves the crumbs of wall at its round corners behind, also when the network takes them along', () => {
    const cut = cutFromWall(tight, W, H, wallOf(tight, W, H)!, mask((x, y) => full(x, y) || Math.hypot(x - W, y) < 60 || Math.hypot(x - W, y - H) < 60));
    expect(held(cut.solid, mask(full)).lost).toBe(0);
    expect(held(cut.solid, mask(full)).more).toBeLessThan(20);
    expect(cut.sure).toBe(true);
  });

  it('does not take a wide shadow for a piece of it: that gets darker towards the item, and nothing ends it', () => {
    const box = (x: number, y: number) => within(x, y, 90, 60, 250, 380, 24);
    const p = photo((x, y) => { if (box(x, y)) return silver; const far = Math.hypot(Math.max(0, x - 250, 90 - x), Math.max(0, y - 380, 60 - y)), s = x > 200 || y > 300 ? 1 - 0.45 * Math.max(0, 1 - far / 90) ** 1.5 : 1; return [wall[0] * s, wall[1] * s, wall[2] * s]; });
    const cut = cutFromWall(p, W, H, wallOf(p, W, H)!, mask(box));
    expect(held(cut.solid, mask(box)).lost).toBe(0);
    expect(held(cut.solid, mask(box)).more).toBeLessThan(160 * 320 * 0.01);
  });

  it('is not certain when the network does not know what is meant', () => {
    const plain = wallOf(tight, W, H)!;
    expect(cutFromWall(tight, W, H, plain, mask((x, y) => (full(x, y) ? 0.5 : 0))).sure).toBe(false);
    expect(cutFromWall(tight, W, H, plain, mask(() => false)).sure).toBe(false);
  });
});

describe('an item in front of anything else', () => {
  // A wooden table: bands of brown, with lines between them.
  const table = (x: number, y: number): Colour => { const band = Math.floor(y / 37) % 3, n = Math.sin(x / 9 + band * 2) * 14 - (y % 37 < 2 ? 50 : 0); return [150 + band * 16 + n, 105 + band * 12 + n, 66 + band * 9 + n]; };
  const shape = (x: number, y: number) => within(x, y, 110, 90, 290, 420, 36), flash = (x: number, y: number) => Math.hypot(x - 250, y - 130) < 9;
  const p = photo((x, y) => (!shape(x, y) ? table(x, y) : flash(x, y) ? [250, 250, 240] : [60, 76, 104]));

  it('has no plain wall', () => { expect(wallOf(p, W, H)).toBeNull(); });

  it('is what the network says, when the photo shows a line there. A small hole in it is none', () => {
    const cut = cutFromScene(p, W, H, mask((x, y) => shape(x, y) && !flash(x, y)));
    expect(cut.sure).toBe(true);
    expect(held(cut.solid, mask(shape))).toEqual({ lost: 0, more: 0 });
  });

  it('is not certain when a piece is bitten off: that goes right through a surface', () => {
    expect(cutFromScene(p, W, H, mask((x, y) => shape(x, y) && !(x > 190 && y > 250))).sure).toBe(false);
    expect(cutFromScene(p, W, H, mask((x, y) => shape(x, y) && y < 300)).sure).toBe(false);
    expect(cutFromScene(p, W, H, mask(() => true)).sure).toBe(false);
  });

  it('is not certain either when the thing has fine lines of its own, like a case of cloth', () => {
    const cloth = photo((x, y) => (!shape(x, y) ? table(x, y) : (x + y) % 6 < 3 ? [60, 76, 104] : [84, 100, 130]));
    expect(cutFromScene(cloth, W, H, mask(shape)).sure).toBe(true);
    expect(cutFromScene(cloth, W, H, mask((x, y) => shape(x, y) && y < 300)).sure).toBe(false);
    expect(cutFromScene(cloth, W, H, mask((x, y) => shape(x, y) && !(x > 190 && y > 250))).sure).toBe(false);
  });
});

describe('two answers about the same photo', () => {
  const box = (right: number) => mask((x, y) => x > 50 && x < right && y > 50 && y < 400);
  it('are the same when only the edge moves a little', () => {
    expect(agree(box(300), box(301), W, H)).toBe(true);
    expect(agree(box(300), box(330), W, H)).toBe(false);
    expect(agree(mask(() => false), mask(() => false), W, H)).toBe(false);
  });
});

describe('which answer counts', () => {
  const table = (x: number, y: number): Colour => { const n = Math.sin(x / 9) * 14 - (y % 37 < 2 ? 50 : 0); return [150 + n, 105 + n, 66 + n]; };
  // A ring of cable, and the same with a part of it bitten off.
  const ring = (x: number, y: number) => Math.abs(Math.hypot(x - 200, y - 250) - 120) < 7, part = (x: number, y: number) => ring(x, y) && y > 190;
  const p = photo((x, y) => (ring(x, y) ? [30, 32, 36] : table(x, y))), look = (shape: (x: number, y: number) => boolean) => cutFromScene(p, W, H, mask(shape)), all = look(ring), bitten = look(part);

  it('takes two looks at a cable, because nothing shows where a piece of it is missing', () => {
    expect(bitten).toMatchObject({ slim: true, sure: true });
    expect(decide(all, null, W, H)).toBeNull();
    expect(decide(bitten, null, W, H)).toBeNull();
  });
  it('is the one that has everything, whichever came first', () => {
    expect(decide(all, bitten, W, H)).toBe(all);
    expect(decide(bitten, all, W, H)).toBe(all);
    expect(decide(all, look(ring), W, H)).toBe(all);
  });
  it('is neither when each of them misses something', () => {
    expect(decide(look((x, y) => ring(x, y) && y < 310), bitten, W, H)).toBeNull();
  });
  it('is the first one of anything else, as soon as it is sure', () => {
    const cut = (sure: boolean, vague = false) => ({ solid: mask((x, y) => x > 90 && x < 300 && y > 60 && y < 420), sure, vague });
    expect(decide(cut(true), null, W, H)?.sure).toBe(true);
    expect(decide(cut(false), null, W, H)).toBeNull();
    expect(decide(cut(false), cut(false), W, H)).not.toBeNull();
    expect(decide(cut(false, true), cut(false), W, H)).toBeNull();
  });
});

describe('a hand over an item', () => {
  const phone = (x: number, y: number) => within(x, y, 120, 90, 290, 420, 30), finger = (x: number, y: number) => within(x, y, 0, 220, 190, 262, 20), table: Colour = [112, 120, 128];
  const seen = (skin: Colour | null, behind = table) => photo((x, y) => (skin && finger(x, y) ? skin : phone(x, y) ? [34, 34, 38] : behind));
  it('is seen, whatever the colour of the skin', () => {
    for (const skin of [[255, 219, 190], [224, 172, 128], [141, 85, 60], [92, 58, 42]] as Colour[]) expect(handOn(seen(skin), mask((x, y) => phone(x, y) && !finger(x, y)), W, H)).toBe(true);
  });
  it('is not seen where there is none, also in front of something with the colour of skin', () => {
    expect(handOn(seen(null), mask(phone), W, H)).toBe(false);
    // A handle, with the same wood in it as around it.
    const ring = mask((x, y) => phone(x, y) && !within(x, y, 160, 150, 250, 300, 20)), wood: Colour = [214, 164, 118];
    expect(handOn(photo((x, y) => (ring[y * W + x] ? [34, 34, 38] : wood)), ring, W, H)).toBe(false);
  });
});
