import { around, share, type Pixels } from './cutout';

/**
 * The studio every photo of a product goes through once its background is gone, so all of them look like one series: straight, in the same
 * light, on a wall in the colour of the product, with a soft shadow. The product itself stays what it is: nothing on it is painted over, so
 * a scratch still shows. Only arithmetic is here. A picture is four numbers for each pixel: red, green, blue, and how solid it is.
 */
export interface Point { x: number; y: number }
/** Where a flat thing with four straight sides lies: top left, top right, bottom right, bottom left. */
export type Corners = [Point, Point, Point, Point];
interface Box { x: number; y: number; w: number; h: number }

const clamp = (n: number, from = 0, to = 1) => Math.min(to, Math.max(from, n));
const middle = (list: number[]) => [...list].sort((a, b) => a - b)[list.length >> 1] ?? 0;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** The outermost points of a product, with parts of a pixel: how solid the pixel at the edge is says where the edge runs through it. */
function outline(p: Pixels, w: number, h: number): Point[] {
  const at = (x: number, y: number) => p[(y * w + x) * 4 + 3], points: Point[] = [];
  const walk = (length: number, get: (i: number) => number, add: (i: number) => void) => {
    for (const [from, step] of [[0, 1], [length - 1, -1]]) {
      for (let i = from; i >= 0 && i < length; i += step) if (get(i) > 127) {
        const before = i - step >= 0 && i - step < length ? get(i - step) : 0;
        add(i + 0.5 - step * (0.5 + before / 255) + (step * (255 - get(i))) / 255);
        break;
      }
    }
  };
  for (let y = 0; y < h; y++) walk(w, (x) => at(x, y), (x) => points.push({ x, y: y + 0.5 }));
  for (let x = 0; x < w; x++) walk(h, (y) => at(x, y), (y) => points.push({ x: x + 0.5, y }));
  return points;
}

/** The points a rubber band around all of them would touch. */
function hull(points: Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  const half = (list: Point[]) => {
    const out: Point[] = [];
    for (const p of list) {
      while (out.length > 1) {
        const a = out[out.length - 2], b = out[out.length - 1];
        if ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) > 0) break;
        out.pop();
      }
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

const turn = (p: Point, angle: number): Point => ({ x: p.x * Math.cos(angle) + p.y * Math.sin(angle), y: p.y * Math.cos(angle) - p.x * Math.sin(angle) });
const extent = (points: Point[]) => {
  const xs = points.map((p) => p.x), ys = points.map((p) => p.y), x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
};

/** A line v = a * u + b through most of the points. A button or a finger that sticks out is not on it. Null when too few lie on one line. */
function line(points: [number, number][], near: number): { a: number; b: number } | null {
  if (points.length < 20) return null;
  const some = points.filter((_, i) => i % Math.ceil(points.length / 70) === 0), slopes: number[] = [];
  some.forEach(([u, v], i) => { for (let j = i + 1; j < some.length; j++) if (Math.abs(some[j][0] - u) > near) slopes.push((some[j][1] - v) / (some[j][0] - u)); });
  let a = middle(slopes), b = middle(some.map(([u, v]) => v - a * u)), on: [number, number][] = [];
  for (let round = 0; round < 6; round++) {
    on = points.filter(([u, v]) => Math.abs(v - a * u - b) < near);
    if (on.length < points.length * 0.6) return null;
    const n = on.length, mu = on.reduce((s, [u]) => s + u, 0) / n, mv = on.reduce((s, [, v]) => s + v, 0) / n;
    a = on.reduce((s, [u, v]) => s + (u - mu) * (v - mv), 0) / on.reduce((s, [u]) => s + (u - mu) ** 2, 1e-9);
    b = mv - a * mu;
  }
  return { a, b };
}

/** The four corners of a phone, a case, a tablet or a box that lies flat, also when it lies at an angle. Null for everything of another shape. */
export function findCorners(p: Pixels, w: number, h: number): Corners | null {
  const points = outline(p, w, h);
  if (points.length < 200) return null;
  const band = hull(points), size = (angle: number) => { const e = extent(band.map((q) => turn(q, angle))); return e.w * e.h; };
  let angle = 0;
  for (const [reach, step] of [[45, 1], [1, 0.1]]) {
    const from = angle;
    for (let d = -reach; d < reach; d += step) { const a = from + (d * Math.PI) / 180; if (size(a) < size(angle)) angle = a; }
  }
  const turned = points.map((q) => turn(q, angle)), box = extent(band.map((q) => turn(q, angle))), near = Math.max(1, Math.max(box.w, box.h) * 0.0035);
  /** The outermost point in each slice of the middle part of a side. */
  const side = (along: 'x' | 'y', last: boolean) => {
    const across = along === 'x' ? 'y' : 'x', from = box[along], length = along === 'x' ? box.w : box.h, slices = new Map<number, [number, number]>();
    for (const q of turned) {
      const part = (q[along] - from) / length, slice = Math.floor(part * 300), now = slices.get(slice), v = q[across];
      if (part < 0.24 || part > 0.76 || (last ? v < box[across] + (across === 'x' ? box.w : box.h) / 2 : v > box[across] + (across === 'x' ? box.w : box.h) / 2)) continue;
      if (!now || (last ? v > now[1] : v < now[1])) slices.set(slice, [q[along], v]);
    }
    return line([...slices.values()], near);
  };
  const left = side('y', false), right = side('y', true), top = side('x', false), bottom = side('x', true);
  if (!left || !right || !top || !bottom) return null;
  // The sides of a flat thing run nearly side by side, or it was not flat in the picture.
  if (Math.abs(left.a - right.a) > 0.13 || Math.abs(top.a - bottom.a) > 0.13 || [left, right].some((s) => [top, bottom].some((t) => Math.abs(s.a + t.a) > 0.13))) return null;
  const meet = (s: { a: number; b: number }, t: { a: number; b: number }) => { const y = (t.a * s.b + t.b) / (1 - t.a * s.a); return turn({ x: s.a * y + s.b, y }, -angle); };
  const corners: Corners = [meet(left, top), meet(right, top), meet(right, bottom), meet(left, bottom)];
  const area = Math.abs(corners.reduce((s, q, i) => { const r = corners[(i + 1) % 4]; return s + q.x * r.y - r.x * q.y; }, 0)) / 2;
  let solid = 0;
  for (let i = 3; i < p.length; i += 4) solid += p[i] / 255;
  // Round corners take a little of it. A speaker or a charger takes more, and has no corners to pull at.
  return solid > area * 0.93 && solid < area * 1.03 ? corners : null;
}

/** Lets the colours of a product run on outwards from its edge, so an edge that is drawn smoothly shows nothing else. `bare` says where they did not get to. */
function runOn(p: Pixels, side: number): { src: Uint8ClampedArray; bare(x: number, y: number): boolean } {
  // They run on softly, so a copy of half the size is enough to work them out.
  const s = Math.ceil(side / 2), out = Uint8ClampedArray.from(p), known = new Float32Array(s * s), colour = [0, 1, 2].map(() => new Float32Array(s * s));
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const i = (Math.min(side - 1, y * 2) * side + Math.min(side - 1, x * 2)) * 4, j = y * s + x;
    if (p[i + 3] > 250) { known[j] = 1; for (let c = 0; c < 3; c++) colour[c][j] = p[i + c]; }
  }
  const reached = new Uint8Array(s * s), run = colour.map(() => new Float32Array(s * s));
  for (const r of [1, 3, 8].map((n) => Math.max(1, Math.round((n * side) / 1600)))) {
    const weight = around(known, s, s, r), sums = colour.map((f) => around(f, s, s, r));
    for (let i = 0; i < reached.length; i++) if (!reached[i] && weight[i] > 0.5) { reached[i] = 1; for (let c = 0; c < 3; c++) run[c][i] = sums[c][i] / weight[i]; }
  }
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
    const i = (y * side + x) * 4, j = (y >> 1) * s + (x >> 1);
    if (p[i + 3] <= 250 && reached[j]) for (let c = 0; c < 3; c++) out[i + c] = run[c][j];
  }
  return { src: out, bare: (x, y) => { const u = clamp(Math.floor(x), 0, side - 1), v = clamp(Math.floor(y), 0, side - 1); return p[(v * side + u) * 4 + 3] <= 250 && !reached[(v >> 1) * s + (u >> 1)]; } };
}

/** From a place on the straight rectangle to the place in the photo where it comes from. */
function origin(to: Box, [a, b, c, d]: Corners): (x: number, y: number) => Point {
  const dx1 = b.x - c.x, dx2 = d.x - c.x, dx3 = a.x - b.x + c.x - d.x, dy1 = b.y - c.y, dy2 = d.y - c.y, dy3 = a.y - b.y + c.y - d.y;
  const under = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / under, k = (dx1 * dy3 - dx3 * dy1) / under;
  return (x, y) => {
    const u = (x - to.x) / to.w, v = (y - to.y) / to.h, n = g * u + k * v + 1;
    return { x: ((b.x - a.x + g * b.x) * u + (d.x - a.x + k * d.x) * v + a.x) / n, y: ((b.y - a.y + g * b.y) * u + (d.y - a.y + k * d.y) * v + a.y) / n };
  };
}

/** How solid a rectangle with round corners is at a place. Its corners are a little fuller than a circle, like those of a phone. */
const rounded = ({ x, y, w, h }: Box, r: number) => (px: number, py: number) => {
  const dx = Math.max(x + r - px, px - x - w + r, 0), dy = Math.max(y + r - py, py - y - h + r, 0);
  if (dx && dy) return clamp(r - (dx ** 2.35 + dy ** 2.35) ** (1 / 2.35) + 0.5);
  return clamp(r - Math.max(dx, dy) + 0.5);
};

/** The buttons on a long side of a phone: next to the edge around them they stand out a little, for a short way, with a sharp start and end. How far, for each row. */
function buttons(solid: Float32Array, side: number, box: Box, right: boolean): Float32Array {
  const deep = Math.round(box.w * 0.02), edge = Math.round(right ? box.x + box.w : box.x), from = Math.round(box.y + box.h * 0.1), to = Math.round(box.y + box.h * 0.6);
  const reach = Array.from({ length: to - from }, (_, k) => { let sum = -deep; for (let i = -deep; i < deep; i++) sum += solid[(from + k) * side + (right ? edge + i : edge - 1 - i)] ?? 0; return sum; });
  const wide = Math.round(box.h * 0.13), over = reach.map((n, k) => (k % 4 ? NaN : n - middle(reach.slice(Math.max(0, k - wide), k + wide)))), out = new Float32Array(side), least = box.w * 0.0018;
  for (let k = 0; k < over.length; k++) if (k % 4) over[k] = reach[k] - reach[k - (k % 4)] + over[k - (k % 4)];
  for (let k = 0; k < over.length; k++) {
    let end = k;
    while (end < over.length && over[end] > least) end++;
    const run = over.slice(k, end), usual = middle(run), steep = Math.round(box.h * 0.009);
    if (run.length > box.h * 0.025 && run.length < box.h * 0.16 && usual < box.w * 0.015 && usual > box.w * 0.0025 && run[steep] > usual * 0.5 && run[run.length - 1 - steep] > usual * 0.5 && (over[k - steep] ?? 0) < usual * 0.3 && (over[end + steep] ?? 0) < usual * 0.3) {
      for (let i = k; i < end; i++) out[from + i] = usual * Math.min(1, (Math.min(i - k, end - 1 - i) + 1) / 3);
    }
    k = Math.max(k, end);
  }
  return out;
}

/** A flat thing straight and upright, as if the camera had been right above it, in the middle of the same square and `long` pixels long. */
export function straighten(p: Pixels, side: number, corners: Corners, long: (ratio: number) => number): Uint8ClampedArray {
  const far = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y), [a, b, c, d] = corners;
  const w0 = (far(a, b) + far(d, c)) / 2, h0 = (far(a, d) + far(b, c)) / 2, scale = long(w0 / h0) / Math.max(w0, h0), w = Math.round(w0 * scale), h = Math.round(h0 * scale);
  const box = { x: Math.round((side - w) / 2), y: Math.round((side - h) / 2), w, h }, from = origin(box, corners), { src, bare } = runOn(p, side), out = new Uint8ClampedArray(p.length), solid = new Float32Array(side * side), empty = new Float32Array(side * side);
  const rim = Math.round(w * 0.03), x0 = Math.max(0, box.x - rim), x1 = Math.min(side, box.x + w + rim), y0 = Math.max(0, box.y - rim), y1 = Math.min(side, box.y + h + rim);
  // Between four pixels on each side, so writing on a box stays sharp.
  const wx = new Float64Array(4), wy = new Float64Array(4), weigh = (into: Float64Array, t: number) => { into[0] = ((-t + 2) * t - 1) * t * 0.5; into[1] = ((3 * t - 5) * t * t + 2) * 0.5; into[2] = ((-3 * t + 4) * t + 1) * t * 0.5; into[3] = (t - 1) * t * t * 0.5; };
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const q = from(x + 0.5, y + 0.5), fx = Math.floor(q.x - 0.5), fy = Math.floor(q.y - 0.5), i = (y * side + x) * 4;
    weigh(wx, q.x - 0.5 - fx); weigh(wy, q.y - 0.5 - fy);
    let red = 0, green = 0, blue = 0, full = 0;
    for (let v = 0; v < 4; v++) {
      const row = clamp(fy + v - 1, 0, side - 1) * side;
      for (let u = 0; u < 4; u++) {
        const j = (row + clamp(fx + u - 1, 0, side - 1)) * 4, k = wx[u] * wy[v];
        red += src[j] * k; green += src[j + 1] * k; blue += src[j + 2] * k; full += src[j + 3] * k;
      }
    }
    out[i] = red; out[i + 1] = green; out[i + 2] = blue; out[i + 3] = full;
    solid[y * side + x] = out[i + 3] / 255;
    if (bare(q.x, q.y)) empty[y * side + x] = 1;
  }
  // Which round corners fit best, and how far the edge is from that shape on average.
  const part = Math.min(w, h) * 0.34, off = (r: number, step: number) => {
    const shape = rounded(box, r);
    let sum = 0;
    for (let y = y0; y < y1; y += step) for (let x = x0; x < x1; x += step) {
      const inX = x > box.x + part && x < box.x + w - part, inY = y > box.y + part && y < box.y + h - part;
      // The corners say how round it is, and the edges between them count for how well it fits.
      if (step > 1 ? inX || inY : inX && y > box.y + rim && y < box.y + h - rim || inY && x > box.x + rim && x < box.x + w - rim) continue;
      sum += Math.abs(shape(x + 0.5, y + 0.5) - solid[y * side + x]);
    }
    return (sum * step * step) / (2 * (w + h));
  };
  let r = 0;
  for (const [reach, step] of [[1, 0.06], [0.06, 0.01]]) {
    const near = r, tries = Array.from({ length: Math.ceil(reach / step) * 2 + 1 }, (_, i) => near + (i - Math.ceil(reach / step)) * step * part).filter((n) => n >= 0 && n <= part);
    r = tries.reduce((a, n) => { const o = off(n, 3); return o < a.o ? { o, n } : a; }, { o: Infinity, n: 0 }).n;
  }
  if (off(r, 1) > Math.min(w, h) * 0.006) return out;
  // A steady edge instead of the wavy one a hand or the camera left. It lies a hair further in, so nothing from outside is on it.
  const inset = Math.max(1, w * 0.0022), clean = rounded({ x: box.x + inset, y: box.y + inset, w: w - 2 * inset, h: h - 2 * inset }, Math.max(0.5, r - inset));
  const l = buttons(solid, side, box, false), k = buttons(solid, side, box, true);
  // An opening stays open: the slot a package hangs on, or where a finger took a piece of the edge. Nothing is known about what was there.
  const band = Math.round(side / 60), within = rounded({ x: box.x + band, y: box.y + band, w: w - 2 * band, h: h - 2 * band }, Math.max(0.5, r - band));
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (empty[y * side + x] && clean(x + 0.5, y + 0.5) < 1) empty[y * side + x] = 0;
  const open = around(empty, side, side, Math.round(side / 80));
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const beside = l[y] && x < box.x + w / 2 ? clamp(x + 0.5 - (box.x - l[y]) + 0.5) * (x < box.x + 2 * inset ? 1 : 0) : k[y] && x > box.x + w / 2 ? clamp(box.x + w + k[y] - x) * (x > box.x + w - 2 * inset ? 1 : 0) : 0;
    const j = y * side + x, there = open[j] > 0.5 || within(x + 0.5, y + 0.5) > 0 ? clamp(solid[j] * 4 - 0.6) : 1;
    out[j * 4 + 3] = 255 * Math.max(clean(x + 0.5, y + 0.5) * there, beside);
  }
  return out;
}

/** The light of a studio: the bright part of a product as bright each time, and a little more depth. All three colours change alike, so a colour stays that colour. */
export function light(p: Uint8ClampedArray): void {
  const count = new Uint32Array(256);
  let all = 0;
  for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 230) { count[Math.max(p[i], p[i + 1], p[i + 2])]++; all++; }
  let bright = 255;
  for (let above = 0; bright > 0 && (above += count[bright]) < all * 0.08;) bright--;
  const more = clamp(238 / Math.max(1, bright), 1, 1.3);
  const by = Float32Array.from({ length: 256 }, (_, v) => { const t = clamp((v * more) / 255); return v ? ((t * 0.7 + smooth(t) * 0.3) * 255) / v : 1; });
  for (let i = 0; i < p.length; i += 4) { const f = by[Math.max(p[i], p[i + 1], p[i + 2])]; p[i] *= f; p[i + 1] *= f; p[i + 2] *= f; }
}

/* Colours as the eye sees them (OKLab): the same step looks the same in every colour, so a blue wall is as pale as an orange one. */
const linear = (n: number) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4);
const lab = (r: number, g: number, b: number) => {
  const [x, y, z] = [r, g, b].map((n) => linear(n / 255));
  const l = Math.cbrt(0.4122214708 * x + 0.5363325363 * y + 0.0514459929 * z), m = Math.cbrt(0.2119034982 * x + 0.6806995451 * y + 0.1073969566 * z), s = Math.cbrt(0.0883024619 * x + 0.2817188376 * y + 0.6299787005 * z);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const rgb = (light: number, strong: number, hue: number) => {
  const a = strong * Math.cos(hue), b = strong * Math.sin(hue);
  const l = (light + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (light - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (light - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    .map((n) => 255 * (n <= 0.0031308 ? clamp(n) * 12.92 : 1.055 * clamp(n) ** (1 / 2.4) - 0.055));
};

/** The colour somebody would remember a product by. What is colourful counts for more than what is grey, so black headphones with yellow in them are yellow. */
export function tone(p: Pixels): { hue: number; strong: number; light: number } {
  let a = 0, b = 0, weight = 0, colourful = 0, n = 0;
  const lights: number[] = [];
  for (let i = 0; i < p.length; i += 4 * 61) if (p[i + 3] > 230) {
    const [l, x, y] = lab(p[i], p[i + 1], p[i + 2]), c = Math.hypot(x, y), k = l > 0.25 ? c ** 1.5 : 0;
    a += x * k; b += y * k; weight += k; n++; lights.push(l);
    if (c > 0.05) colourful++;
  }
  a /= weight || 1; b /= weight || 1;
  return { hue: Math.atan2(b, a), strong: Math.hypot(a, b) * clamp(colourful / (n || 1) / 0.25), light: middle(lights) };
}

/** Puts a product on its wall. One lamp, high on the left: there the wall is brightest, and the shadow falls the other way. The result has no holes. */
export function stage(p: Uint8ClampedArray, side: number): void {
  const t = tone(p), grey = t.strong < 0.04, hue = grey ? 4.75 : t.hue, strong = grey ? 0.006 : Math.min(t.strong * 0.72, 0.088), dim = grey && t.light < 0.6 ? 0.865 : 0.885, bright = grey ? t.light > 0.8 ? 0.975 : 0.99 : 0.975;
  const wall = Array.from({ length: 1025 }, (_, i) => { const d = smooth(i / 1024); return rgb(bright + (dim - bright) * d, strong * (0.18 + 0.82 * d), hue); }), dark = rgb(0.3, Math.min(0.07, strong * 0.9), hue);
  // The shadow is soft, so a small copy is enough for it.
  const s = 400, small = new Float32Array(s * s), k = side / s;
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) small[y * s + x] = p[(Math.floor((y + 0.5) * k) * side + Math.floor((x + 0.5) * k)) * 4 + 3] / 255;
  const layer = (right: number, down: number, soft: number) => {
    let f: Float32Array = new Float32Array(s * s);
    for (let y = down; y < s; y++) for (let x = right; x < s; x++) f[y * s + x] = small[(y - down) * s + x - right];
    // Three times the middle of the neighbours comes close to how light really fades.
    for (let i = 0; i < 3; i++) { f = around(f, s, s, soft); const all = (2 * soft + 1) ** 2; for (let j = 0; j < f.length; j++) f[j] /= all; }
    return f;
  };
  const close = layer(1, 1, 1), next = layer(5, 8, 7), wide = layer(13, 23, 19), shade = new Float32Array(s * s);
  for (let i = 0; i < shade.length; i++) shade[i] = 1 - (1 - close[i] * 0.24) * (1 - next[i] * 0.24) * (1 - wide[i] * 0.34);
  let chance = 7;
  for (let y = 0; y < side; y++) {
    const v = clamp((y + 0.5) / k - 0.5, 0, s - 1.001), v0 = Math.floor(v), fv = v - v0, dy = (y / side - 0.26) ** 2;
    for (let x = 0; x < side; x++) {
      const i = (y * side + x) * 4, solid = p[i + 3] / 255;
      if (solid === 1) continue;
      const u = clamp((x + 0.5) / k - 0.5, 0, s - 1.001), u0 = Math.floor(u), fu = u - u0, j = v0 * s + u0;
      const sh = (shade[j] * (1 - fu) + shade[j + 1] * fu) * (1 - fv) + (shade[j + s] * (1 - fu) + shade[j + s + 1] * fu) * fv;
      const at = Math.min(1, Math.sqrt(((x / side - 0.34) / 1.02) ** 2 + dy)) * 1024, lo = Math.floor(at), f = at - lo, one = wall[lo], two = wall[Math.min(1024, lo + 1)];
      // A little grain, like on a real wall. Without it the file shows the soft light in steps.
      chance = (Math.imul(chance, 1103515245) + 12345) & 0x7fffffff;
      const grain = ((chance >> 8) % 1000) / 200 - 2.5;
      for (let c = 0; c < 3; c++) p[i + c] = p[i + c] * solid + ((one[c] + (two[c] - one[c]) * f) * (1 - sh) + dark[c] * sh + grain) * (1 - solid);
      p[i + 3] = 255;
    }
  }
}

/**
 * A product without its background, on a square of `side` pixels, becomes a photo of the shop. One that runs out of its photo is not `whole`, and
 * stays as it lies: with four neat corners a phone without its lower end would look like a short phone. Without a `wall` nothing stands behind it: that one is
 * for the banner of the home page.
 */
export function studio(p: Uint8ClampedArray, side: number, whole = true, wall = true): Uint8ClampedArray {
  const corners = whole ? findCorners(p, side, side) : null, out = corners ? straighten(p, side, corners, (ratio) => share(ratio) * side) : p;
  light(out);
  if (wall) stage(out, side);
  return out;
}

/** The smallest box around everything that is there. Null when nothing is. */
export function boxOf(p: Pixels, side: number): Box | null {
  let left = side, right = -1, top = side, bottom = -1;
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (p[(y * side + x) * 4 + 3] > 12) { left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = y; }
  return right < 0 ? null : { x: left, y: top, w: right - left + 1, h: bottom - top + 1 };
}
