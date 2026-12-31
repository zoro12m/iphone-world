import { expect, it } from 'vitest';
import { away, chance, massOf, shatter, type Point } from '../../src/lib/shatter';

const hits: Point[] = [[0, 0], [0.5, -0.3], [-0.97, 0.1], [0.6, 0.79]];
const whole = (96 / 2) * Math.sin((2 * Math.PI) / 96);

it('breaks into pieces that are together the whole planet, wherever it was hit', () => {
  for (const hit of hits) for (let seed = 1; seed < 60; seed++) {
    const { shards, cracks } = shatter(hit, chance(seed));
    expect(shards.length).toBeGreaterThan(8);
    expect(shards.reduce((n, s) => n + massOf(s).area, 0)).toBeCloseTo(whole, 3);
    for (const p of [...shards, ...cracks].flat()) expect(Math.hypot(...p)).toBeLessThan(1 + 1e-9);
    // A crack runs away from the place that was hit.
    for (const c of cracks) expect(away(c[0], hit)).toBeLessThanOrEqual(away(c.at(-1)!, hit));
    // Nothing is so large that it still looks like the planet.
    expect(Math.max(...shards.map((s) => massOf(s).area))).toBeLessThan(whole * 0.42);
  }
});

it('breaks the same way with the same seed, and another way with another one', () => {
  const [a, b, c] = [7, 7, 8].map((seed) => JSON.stringify(shatter([0.2, 0.1], chance(seed))));
  expect(a).toBe(b);
  expect(a).not.toBe(c);
});
