import { describe, expect, it } from 'vitest';
import { cleanEdges, share } from '../../src/lib/cutout';
import { boxOf, findCorners, light, stage, straighten, studio, tone } from '../../src/lib/studio';

const SIDE = 600;
type Colour = [number, number, number];
/** A picture of one shape. `at` says for each place whether it is part of it, and in which colour. */
function picture(at: (x: number, y: number) => Colour | null) {
  const p = new Uint8ClampedArray(SIDE * SIDE * 4);
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
    const c = at(x + 0.5, y + 0.5);
    if (c) p.set([...c, 255], (y * SIDE + x) * 4);
  }
  return p;
}
const orange: Colour = [200, 110, 50], dot: Colour = [20, 20, 20];
/** A phone 200 wide and 400 high with round corners and a dark lens at the top left, looked at from an angle and turned. */
const phone = (degrees: number, lean = 0, more: (u: number, v: number) => boolean = () => false) => picture((x, y) => {
  const a = (degrees * Math.PI) / 180, dx = x - 300, dy = y - 300, v = dy * Math.cos(a) - dx * Math.sin(a), u = (dx * Math.cos(a) + dy * Math.sin(a)) / (1 - (lean * v) / 200);
  const cu = Math.max(0, Math.abs(u) - 70), cv = Math.max(0, Math.abs(v) - 170), inside = Math.abs(u) <= 100 && Math.abs(v) <= 200 && Math.hypot(cu, cv) <= 30;
  return inside || more(u, v) ? Math.hypot(u + 60, v + 160) < 18 ? dot : orange : null;
});
const at = (p: Uint8ClampedArray, x: number, y: number) => [...p.subarray((Math.round(y) * SIDE + Math.round(x)) * 4, (Math.round(y) * SIDE + Math.round(x)) * 4 + 4)];
/** The first and last solid place of a row or a column. */
const ends = (p: Uint8ClampedArray, n: number, row: boolean) => {
  const on = Array.from({ length: SIDE }, (_, i) => i).filter((i) => (row ? at(p, i, n) : at(p, n, i))[3] > 127);
  return [on[0], on[on.length - 1]];
};
const bright = (c: number[]) => c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1;

describe('a thing with four straight sides', () => {
  it('is found when it lies at an angle, and when the camera was not above it', () => {
    for (const [degrees, lean] of [[0, 0], [4, 0], [-28, 0], [6, 0.05]]) {
      const corners = findCorners(phone(degrees, lean), SIDE, SIDE)!, a = (degrees * Math.PI) / 180;
      expect(corners, `${degrees}, ${lean}`).not.toBeNull();
      [[-100, -200], [100, -200], [100, 200], [-100, 200]].forEach(([u, v], i) => {
        const wide = u * (1 - (lean * v) / 200);
        expect(Math.hypot(corners[i].x - 300 - wide * Math.cos(a) + v * Math.sin(a), corners[i].y - 300 - wide * Math.sin(a) - v * Math.cos(a)), `${degrees}, ${lean}, corner ${i}`).toBeLessThan(2.5);
      });
    }
  });

  it('is not seen in anything of another shape', () => {
    expect(findCorners(picture((x, y) => (Math.hypot(x - 300, y - 300) < 200 ? orange : null)), SIDE, SIDE)).toBeNull();
    // Headphones, a cable, two things next to each other, and a phone with a bite out of it, where a hand was.
    expect(findCorners(picture((x, y) => (Math.abs(Math.hypot(x - 300, y - 300) - 180) < 20 ? orange : null)), SIDE, SIDE)).toBeNull();
    expect(findCorners(picture((x, y) => (Math.abs(y - 300 - 60 * Math.sin(x / 50)) < 4 && x > 50 && x < 550 ? orange : null)), SIDE, SIDE)).toBeNull();
    expect(findCorners(picture((x, y) => ((x < 250 || x > 330) && x > 80 && x < 500 && y > 150 && y < 450 ? orange : null)), SIDE, SIDE)).toBeNull();
    const bitten = phone(0);
    for (let y = 240; y < 400; y++) for (let x = 330; x < SIDE; x++) bitten[(y * SIDE + x) * 4 + 3] = 0;
    expect(findCorners(bitten, SIDE, SIDE)).toBeNull();
    expect(findCorners(new Uint8ClampedArray(SIDE * SIDE * 4), SIDE, SIDE)).toBeNull();
  });

  it('ends up upright, in the middle, and its lens stays where it was on it', () => {
    for (const [degrees, lean] of [[5, 0], [-28, 0], [-6, 0.05]]) {
      const p = phone(degrees, lean), out = straighten(p, SIDE, findCorners(p, SIDE, SIDE)!, () => 480), [top, bottom] = ends(out, 300, false);
      expect(Math.abs(top - 60) + Math.abs(bottom - 540), `${degrees}`).toBeLessThan(6);
      for (const y of [160, 300, 450]) { const [left, right] = ends(out, y, true); expect(Math.abs(left - 180) + Math.abs(right - 420), `${degrees}, row ${y}`).toBeLessThan(10); }
      expect(at(out, 300 - 60 * 1.2, 300 - 160 * 1.2)[0], `${degrees}, the lens`).toBeLessThan(60);
      // Round corners, and nothing in them.
      expect(at(out, 184, 64)[3]).toBeLessThan(40);
    }
  });

  it('loses the waves a hand left on its edge, and keeps its buttons', () => {
    const waves = phone(0, 0, (u, v) => Math.abs(u) < 80 && v > 0 && v < 200 + 1.6 * Math.sin(u / 14)), smooth = straighten(waves, SIDE, findCorners(waves, SIDE, SIDE)!, () => 400);
    const low = Array.from({ length: 11 }, (_, i) => ends(smooth, 250 + i * 10, false)[1]);
    expect(Math.max(...low) - Math.min(...low)).toBeLessThanOrEqual(1);
    const button = phone(0, 0, (u, v) => u > 0 && u < 102.5 && v > -110 && v < -70), out = straighten(button, SIDE, findCorners(button, SIDE, SIDE)!, () => 400);
    const side = (y: number) => ends(out, y, true)[1];
    expect(side(210) - side(270)).toBeGreaterThanOrEqual(1);
    expect(side(170)).toBe(side(270));
  });
});

describe('an opening in a thing', () => {
  /** A red box with a slot to hang it up, on a wall that is gone. What is see-through has no colour, so it is black underneath. */
  const box = (slot: (u: number, v: number) => boolean) => picture((x, y) => { const u = x - 300, v = y - 300; return Math.abs(u) <= 110 && Math.abs(v) <= 190 && !slot(u, v) ? [210, 30, 30] : null; });
  const made = (p: Uint8ClampedArray) => { cleanEdges(p, SIDE, SIDE); expect(findCorners(p, SIDE, SIDE)).not.toBeNull(); return studio(p, SIDE); };
  /** How the product is drawn: its longer side takes the same part of the square each time. */
  const scale = (share(220 / 380) * SIDE) / 380;

  it('shows the wall behind it, and never a black spot', () => {
    // A slot in the middle of the top, as on the packaging of a memory stick. Narrow or wide, and also where a finger took a piece of the edge.
    for (const [name, slot, u, v] of [
      ['a wide slot', (a: number, b: number) => Math.abs(a) < 50 && Math.abs(b + 150) < 13, 0, -150],
      ['a narrow slot', (a: number, b: number) => Math.abs(a) < 50 && Math.abs(b + 150) < 5, 0, -150],
      ['a round hole', (a: number, b: number) => Math.hypot(a, b + 145) < 20, 0, -145],
      ['a finger on the edge', (a: number, b: number) => a > 78 && Math.abs(b - 60) < 18, 96, 60],
    ] as [string, (a: number, b: number) => boolean, number, number][]) {
      const out = made(box(slot)), seen = at(out, 300 + u * scale, 300 + v * scale);
      expect(bright(seen), name).toBeGreaterThan(120);
      let black = 0;
      for (let i = 0; i < out.length; i += 4) if (out[i] < 60 && out[i + 1] < 60 && out[i + 2] < 60) black++;
      expect(black, name).toBe(0);
      expect(at(out, 300, 300)[0] - at(out, 300, 300)[1], name).toBeGreaterThan(120);
    }
  });

  it('is only one where nothing is: a part that is a little see-through stays solid', () => {
    const p = box(() => false);
    for (let y = 280; y < 320; y++) for (let x = 280; x < 320; x++) p[(y * SIDE + x) * 4 + 3] = 190;
    const [r, g] = at(made(p), 300, 300);
    expect(r - g).toBeGreaterThan(150);
  });
});

describe('the light', () => {
  it('lifts a dull photo, leaves a bright one, and never turns a colour into another', () => {
    const grey = (n: number) => { const p = picture((x) => (x < 480 ? [n, n, n] : null)); light(p); return at(p, 100, 100)[0]; };
    expect(grey(200)).toBeGreaterThan(228);
    expect(Math.abs(grey(240) - 240)).toBeLessThan(6);
    // Black stays black.
    expect(grey(22)).toBeLessThan(32);
    const p = phone(0), hue = tone(p).hue;
    light(p);
    expect(tone(p).hue).toBeCloseTo(hue, 1);
    const [r, g, b] = at(p, 300, 300);
    expect(r).toBeGreaterThan(orange[0]);
    expect([g / r, b / r]).toEqual([expect.closeTo(orange[1] / orange[0], 1), expect.closeTo(orange[2] / orange[0], 1)]);
  });
});

describe('the wall behind a product', () => {
  const on = (c: Colour) => { const p = picture((x, y) => (Math.abs(x - 300) < 100 && Math.abs(y - 300) < 200 ? c : null)); stage(p, SIDE); return p; };
  const corner = (p: Uint8ClampedArray) => at(p, 590, 100), spread = (c: number[]) => Math.max(...c.slice(0, 3)) - Math.min(...c.slice(0, 3));

  it('has the colour of the product, pale, and is a quiet grey for what is black, white or grey', () => {
    const [r, , b] = corner(on(orange)), [r2, , b2] = corner(on([60, 90, 190]));
    expect(r - b).toBeGreaterThan(25);
    expect(b2 - r2).toBeGreaterThan(25);
    for (const c of [[24, 24, 26], [128, 128, 128], [245, 245, 244]] as Colour[]) {
      expect(spread(corner(on(c)))).toBeLessThan(10);
      expect(bright(corner(on(c)))).toBeGreaterThan(205);
    }
    // Black headphones with yellow in them are yellow. One small red sign on a black speaker is no red speaker.
    const mixed = (share: number) => { const p = picture((x, y) => (Math.abs(x - 300) < 100 && Math.abs(y - 300) < 200 ? (y - 100) / 400 < share ? [220, 170, 20] : [24, 24, 26] : null)); stage(p, SIDE); return spread(corner(p)); };
    expect(mixed(0.3)).toBeGreaterThan(20);
    expect(mixed(0.02)).toBeLessThan(10);
  });

  it('is brightest at the top left, and the shadow falls the other way. Nothing is left open, and the product stays as it was', () => {
    const p = on(orange), clear = (x: number, y: number) => bright(at(p, x, y));
    expect(clear(60, 60)).toBeGreaterThan(clear(540, 60));
    expect(clear(540, 60)).toBeGreaterThan(clear(560, 560) - 1);
    expect(clear(410, 400)).toBeLessThan(clear(190, 400) - 12);
    expect(clear(300, 512)).toBeLessThan(clear(300, 88) - 20);
    for (let i = 3; i < p.length; i += 4) if (p[i] !== 255) throw new Error('A hole');
    expect(at(p, 300, 300)).toEqual([...orange, 255]);
  });
});

it('a phone that runs out of its photo gets no new lower end', () => {
  const half = () => { const p = phone(6); for (let i = 380 * SIDE * 4 + 3; i < p.length; i += 4) p[i] = 0; return p; };
  // Two pixels at the sharp corner of the cut: still the phone, with its own lean. As a whole thing it would be pulled straight.
  const cut = studio(half(), SIDE, false), whole = studio(half(), SIDE);
  const reddish = (p: Uint8ClampedArray, x: number, y: number) => { const [r, , b] = at(p, x, y); return r - b > 90; };
  const low = (p: Uint8ClampedArray) => Array.from({ length: SIDE }, (_, y) => y).filter((y) => reddish(p, 300, y)).at(-1);
  expect(low(cut)).toBe(379);
  expect(low(whole)).toBeGreaterThan(385);
});

it('without a wall only the item is left, and the box around it is as small as it can be', () => {
  const p = phone(0), before = boxOf(p, SIDE)!;
  cleanEdges(p, SIDE, SIDE);
  const out = studio(p, SIDE, true, false), box = boxOf(out, SIDE)!;
  for (const [x, y] of [[5, 5], [590, 300], [box.x - 3, 300], [300, box.y + box.h + 3]]) expect(at(out, x, y)[3]).toBe(0);
  expect(at(out, 300, 300)[3]).toBe(255);
  // The same shape as before, in the middle of the square.
  expect(box.w / box.h).toBeCloseTo(before.w / before.h, 1);
  expect(Math.abs(box.x + box.w / 2 - 300)).toBeLessThan(6);
  expect(boxOf(new Uint8ClampedArray(SIDE * SIDE * 4), SIDE)).toBeNull();
});

it('a photo goes through all of it, also when the thing has no corners', () => {
  for (const p of [phone(8), picture((x, y) => (Math.hypot(x - 300, y - 300) < 220 ? [30, 32, 36] : null))]) {
    cleanEdges(p, SIDE, SIDE);
    const out = studio(p, SIDE);
    expect(out.length).toBe(SIDE * SIDE * 4);
    expect(at(out, 5, 5)[3]).toBe(255);
    expect(bright(at(out, 5, 5))).toBeGreaterThan(200);
  }
});
