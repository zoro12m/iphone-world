/**
 * How a round thing breaks: where the cracks run and which pieces lie between them. The planets of the first screen use it (`src/client/planets.ts`).
 * Everything is measured in the radius of the planet, with the middle at 0, 0. Only numbers here, nothing is drawn.
 */
export type Point = [x: number, y: number];
export interface Broken {
  /** Every piece, as its outline. Together they are the whole planet, without a gap. */
  shards: Point[][];
  /** The lines between them. Each begins at the end that is nearer to the place that was hit. */
  cracks: Point[][];
}

/** Chance that can be repeated: the same seed breaks a planet the same way. */
export const chance = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let n = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n;
  return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
};

const RIM = -1, CORNERS = 96;
/** An outline whose sides know what lies behind them: the number of another piece, or the rim. */
type Side = { p: Point; next: number };
export const away = ([ax, ay]: Point, [bx, by]: Point) => Math.hypot(ax - bx, ay - by);

/** What of `shape` is nearer to `a` than to `b`. */
function cut(shape: Side[], a: Point, b: Point, other: number): Side[] {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
  const over = (p: Point) => (p[0] - mx) * dx + (p[1] - my) * dy;
  return shape.flatMap((side, i) => {
    const to = shape[(i + 1) % shape.length].p, from = over(side.p), then = over(to);
    if (from <= 0 && then <= 0) return [side];
    if (from > 0 && then > 0) return [];
    const k = from / (from - then), p: Point = [side.p[0] + (to[0] - side.p[0]) * k, side.p[1] + (to[1] - side.p[1]) * k];
    return from <= 0 ? [side, { p, next: other }] : [{ p, next: side.next }];
  });
}

/** Stone does not break along a ruler: the middle of a line moves to one side, then the middle of each half, three times. */
function rough(a: Point, b: Point, random: () => number, times = 3): Point[] {
  const long = away(a, b);
  if (!times || long < 0.07) return [a];
  const off = (random() - 0.5) * 0.34, m: Point = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * off, (a[1] + b[1]) / 2 + (b[0] - a[0]) * off], r = Math.hypot(...m);
  const mid: Point = r > 1 ? [m[0] / r, m[1] / r] : m;
  return [...rough(a, mid, random, times - 1), ...rough(mid, b, random, times - 1)];
}

/**
 * Breaks it at the place that was hit. The pieces are small there and larger further away, and the cracks run away from it, like in glass.
 * `rings` says how many pieces lie around that place, ring by ring.
 */
export function shatter(hit: Point, random: () => number, rings = [5, 7, 9, 10]): Broken {
  const seeds = rings.flatMap((n, ring) => {
    const turn = random() * 7, far = [0.27, 0.78, 1.32, 1.9][ring];
    return Array.from({ length: n }, (_, i): Point => {
      const angle = turn + ((i + (random() - 0.5) * 0.55) / n) * Math.PI * 2, r = far * (0.86 + random() * 0.28);
      return [hit[0] + Math.cos(angle) * r, hit[1] + Math.sin(angle) * r];
    });
  });
  const round = Array.from({ length: CORNERS }, (_, i): Side => ({ p: [Math.cos((i / CORNERS) * Math.PI * 2), Math.sin((i / CORNERS) * Math.PI * 2)], next: RIM }));
  // Two pieces share a line, and it has to be the same line for both.
  const lines = new Map<string, Point[]>();
  const shards = seeds.flatMap((seed, i) => {
    let shape = round;
    seeds.forEach((other, j) => { if (j !== i && shape.length) shape = cut(shape, seed, other, j); });
    if (shape.length < 3) return [];
    return [shape.flatMap(({ p, next }, k) => {
      const to = shape[(k + 1) % shape.length].p;
      if (next === RIM) return [p];
      const key = i < next ? `${i} ${next}` : `${next} ${i}`, known = lines.get(key);
      if (known) return known.slice(1).reverse();
      const line = [...rough(p, to, random), to];
      lines.set(key, line);
      return line.slice(0, -1);
    })];
  });
  const cracks = [...lines.values()].map((line) => (away(line[0], hit) <= away(line.at(-1)!, hit) ? line : [...line].reverse()));
  return { shards, cracks };
}

/** The middle of a piece, and how much of the planet it is. */
export function massOf(shape: Point[]): { middle: Point; area: number } {
  let area = 0, x = 0, y = 0;
  shape.forEach((a, i) => {
    const b = shape[(i + 1) % shape.length], part = a[0] * b[1] - b[0] * a[1];
    area += part; x += (a[0] + b[0]) * part; y += (a[1] + b[1]) * part;
  });
  return { middle: area ? [x / (3 * area), y / (3 * area)] : shape[0], area: Math.abs(area) / 2 };
}
