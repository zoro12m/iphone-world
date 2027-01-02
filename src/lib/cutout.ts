/**
 * A photo whose background is gone: where the product lies in it, and edges that show nothing of what was behind it. Cloudflare takes the
 * background away (src/pages/api/staff/cutout.ts), and the browser of the desk does the rest (src/client/cutout.ts). Here is only the arithmetic.
 * A picture is four numbers for each pixel: red, green, blue, and how solid it is.
 */
export type Pixels = Uint8ClampedArray | Uint8Array;

/** The product in a picture, in parts of its width and height. */
export interface Subject {
  left: number; top: number; width: number; height: number;
  /** It runs out of the picture, so without its background it would end in a straight line. */
  cutOff: boolean;
  /** 1 where something lies that is no part of it: a crumb, or the corner of another thing. */
  loose: Uint8Array;
}

/** Looks for the product. A small copy of the picture is enough. Null when nothing stands out, or when the answer is a haze. */
export function findSubject(pixels: Pixels, w: number, h: number): Subject | null {
  const part = new Int32Array(w * h), solid = (i: number) => pixels[i * 4 + 3] > 40;
  const parts: { size: number; left: number; right: number; top: number; bottom: number; edge: number; cut: boolean }[] = [];
  /** How far in from the edge it is looked at once more. */
  const step = Math.max(2, Math.round(Math.min(w, h) * 0.03));
  for (let start = 0; start < part.length; start++) {
    if (part[start] || !solid(start)) continue;
    const p = { size: 0, left: w, right: 0, top: h, bottom: 0, edge: 0, cut: false }, sides = [0, 0, 0, 0], inner = [0, 0, 0, 0], next = [start], n = parts.push(p);
    part[start] = n;
    while (next.length) {
      const i = next.pop()!, x = i % w, y = (i - x) / w;
      p.size++;
      p.left = Math.min(p.left, x); p.right = Math.max(p.right, x + 1); p.top = Math.min(p.top, y); p.bottom = Math.max(p.bottom, y + 1);
      if (!x) sides[0]++; if (!y) sides[1]++; if (x === w - 1) sides[2]++; if (y === h - 1) sides[3]++;
      if (x === step) inner[0]++; if (y === step) inner[1]++; if (x === w - 1 - step) inner[2]++; if (y === h - 1 - step) inner[3]++;
      for (let v = Math.max(0, y - 1); v <= Math.min(h - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(w - 1, x + 1); u++) {
        const j = v * w + u;
        if (!part[j] && solid(j)) { part[j] = n; next.push(j); }
      }
    }
    p.edge = Math.max(...sides);
    // A photo that ends right where a phone ends has round corners there, so less of it lies on the edge than a little further in. One that goes on outside of the photo is as wide on the edge.
    const straight = sides.filter((n, i) => n > Math.max(p.right - p.left, p.bottom - p.top) * 0.12 && n > inner[i] * 0.95).length;
    // On three or four sides at once, the photo was cut to the size of a box.
    p.cut = straight === 1 || straight === 2;
  }
  const main = parts.reduce<(typeof parts)[number] | null>((a, p) => (a && a.size >= p.size ? a : p), null);
  if (!main || main.size < w * h * 0.004) return null;
  // Two earbuds next to their case belong together. A crumb does not, and neither does something small that comes in from the side.
  const mine = parts.map((p) => p === main || (p.size >= main.size * 0.01 && !(p.edge && p.size < main.size * 0.25)));
  const kept = parts.filter((_, i) => mine[i]);
  // Among many things in one photo it can be unsure what is meant, and then everything is half there. In a good one the inside is solid.
  let inner = 0, weak = 0;
  for (let i = 0; i < part.length; i++) {
    const x = i % w;
    if (!part[i] || !mine[part[i] - 1] || !x || x === w - 1 || !part[i - w] || !part[i + w] || !part[i - 1] || !part[i + 1]) continue;
    inner++;
    if (pixels[i * 4 + 3] < 200) weak++;
  }
  if (weak > inner * 0.3) return null;
  const left = Math.min(...kept.map((p) => p.left)), top = Math.min(...kept.map((p) => p.top));
  const right = Math.max(...kept.map((p) => p.right)), bottom = Math.max(...kept.map((p) => p.bottom));
  return {
    left: left / w, top: top / h, width: (right - left) / w, height: (bottom - top) / h,
    // A cable may leave the picture. A phone may not.
    cutOff: kept.some((p) => p.cut),
    loose: Uint8Array.from(part, (n, i) => {
      if (n) return mine[n - 1] ? 0 : 1;
      // One step around it as well, for its soft edge.
      const x = i % w, y = (i - x) / w;
      for (let v = Math.max(0, y - 1); v <= Math.min(h - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(w - 1, x + 1); u++) if (part[v * w + u] && !mine[part[v * w + u] - 1]) return 1;
      return 0;
    }),
  };
}

/** The sum of every pixel and its neighbours up to `r` away, first along the rows and then along the columns. All columns go down together, because a phone reads a picture much faster row by row. */
export function around(from: Float32Array, w: number, h: number, r: number): Float32Array {
  const rows = new Float32Array(from.length), out = new Float32Array(from.length), sums = new Float64Array(w);
  for (let y = 0; y < h; y++) {
    const at = y * w;
    let sum = 0;
    for (let x = 0; x < Math.min(r, w); x++) sum += from[at + x];
    for (let x = 0; x < w; x++) {
      if (x + r < w) sum += from[at + x + r];
      if (x - r > 0) sum -= from[at + x - r - 1];
      rows[at + x] = sum;
    }
  }
  for (let y = 0; y < Math.min(r, h); y++) for (let x = 0; x < w; x++) sums[x] += rows[y * w + x];
  for (let y = 0; y < h; y++) {
    const at = y * w, next = (y + r) * w, gone = (y - r - 1) * w;
    if (y + r < h && gone >= 0) for (let x = 0; x < w; x++) out[at + x] = sums[x] = sums[x] + rows[next + x] - rows[gone + x];
    else {
      if (y + r < h) for (let x = 0; x < w; x++) sums[x] += rows[next + x];
      if (gone >= 0) for (let x = 0; x < w; x++) sums[x] -= rows[gone + x];
      for (let x = 0; x < w; x++) out[at + x] = sums[x];
    }
  }
  return out;
}

/**
 * Takes the colour of the old background off the edges: white earbuds from a blue table keep a thin blue line otherwise. The outermost pixels go,
 * and those behind them get the colour of the product a little further in.
 */
export function cleanEdges(pixels: Pixels, w: number, h: number): void {
  const r = Math.max(1, Math.round(Math.max(w, h) / 900)), wide = 2 * r + 1, size = w * h;
  const solid = new Float32Array(size);
  for (let i = 0; i < size; i++) solid[i] = pixels[i * 4 + 3] / 255;
  // 1 where all neighbours are solid too, and less the closer a pixel is to the edge.
  const near = around(solid, w, h, r), far = around(solid, w, h, wide), inside = new Float32Array(size);
  const all = (2 * r + 1) ** 2, many = (2 * wide + 1) ** 2;
  for (let i = 0; i < size; i++) inside[i] = far[i] > many * 0.985 ? 1 : 0;
  const reach = wide + r + 1, weight = around(inside, w, h, reach), old = new Float32Array(size);
  for (let c = 0; c < 3; c++) {
    for (let i = 0; i < size; i++) old[i] = inside[i] ? pixels[i * 4 + c] : 0;
    const sum = around(old, w, h, reach);
    for (let i = 0; i < size; i++) if (!inside[i] && solid[i] > 0 && weight[i] > 0.5) {
      // Fully at the edge, and less towards the inside, so a frame of another colour stays.
      const part = Math.min(1, Math.max(0, (1 - far[i] / many) / 0.4));
      pixels[i * 4 + c] = pixels[i * 4 + c] * (1 - part) + (sum[i] / weight[i]) * part;
    }
  }
  // Half of what is around a straight edge is empty, so everything up to there goes.
  for (let i = 0; i < size; i++) pixels[i * 4 + 3] = Math.round(255 * Math.min(1, Math.max(0, (near[i] / all - 0.55) / 0.4)) * Math.min(1, solid[i] * 1.2));
}

/**
 * How much of the square the longer side of a product takes, so all products of a list look equally large. A phone nearly fills the height.
 * Something as wide as it is high would look larger than a phone then, so it takes less.
 */
export const share = (ratio: number) => Math.min(0.86, 0.7 / Math.sqrt(Math.min(ratio, 1 / ratio)));
export const LARGEST = 2000;
const SMALLEST = 500;

/** Where the picture goes on a new square, so that the product is in the middle of it. Only one that is very small in its photo is made larger. */
export function place(s: Subject, w: number, h: number, most = LARGEST): { side: number; x: number; y: number; scale: number } {
  const long = Math.max(s.width * w, s.height * h), fill = share((s.width * w) / (s.height * h)), side = Math.min(most, Math.max(SMALLEST, Math.round(long / fill))), scale = (side * fill) / long;
  return { side, scale, x: side / 2 - (s.left + s.width / 2) * w * scale, y: side / 2 - (s.top + s.height / 2) * h * scale };
}

/** Part of a photo, in parts of its width and height. */
export interface Frame { left: number; top: number; width: number; height: number }
export type Grip = 'nw' | 'ne' | 'sw' | 'se' | 'all';
const LEAST = 0.08, within = (n: number, from: number, to: number) => Math.min(to, Math.max(from, n));

/** The frame after one of its corners, or all of it, was moved. It stays in the photo and never folds over. */
export function moveFrame(f: Frame, grip: Grip, dx: number, dy: number): Frame {
  if (grip === 'all') return { ...f, left: within(f.left + dx, 0, 1 - f.width), top: within(f.top + dy, 0, 1 - f.height) };
  let { left, top } = f, right = left + f.width, bottom = top + f.height;
  if (grip.endsWith('w')) left = within(left + dx, 0, right - LEAST); else right = within(right + dx, left + LEAST, 1);
  if (grip.startsWith('n')) top = within(top + dy, 0, bottom - LEAST); else bottom = within(bottom + dy, top + LEAST, 1);
  return { left, top, width: right - left, height: bottom - top };
}
