import { around, type Pixels } from './cutout';

/**
 * What belongs to an item, and what is only behind it. The network at Cloudflare says so for any photo, and sometimes it bites: the corner of a phone was gone, and of
 * a silver one everything around its cameras. Most photos of products have a plain wall behind them, and there arithmetic knows it better: what has the colour of the
 * wall and can be reached from the edge of the photo is wall, and nothing else is. So the two are held against each other, and no part of an item is lost because one of them was wrong.
 */
export interface Wall { /** Its colour at a place, as a soft curve over the whole photo: six numbers for each of the three colours. */ curve: number[][]; /** How far its pixels are from that. */ noise: number }
/** `solid` is how much of each pixel is the item. `sure` is false when nobody can say where it ends, and then the photo stays as it is. `vague` when the network did not even know what is meant.
 *  `slim` is a cable or a headset in front of anything: where a piece of it is missing, the outline is too short there to tell. */
export interface Cut { solid: Uint8Array; sure: boolean; vague: boolean; slim?: boolean }

const light = (r: number, g: number, b: number) => r * 0.3 + g * 0.59 + b * 0.11;
const terms = (x: number, y: number) => [1, x, y, x * x, y * y, x * y];

/** The curve that runs closest to all points. `firm` keeps it from bending where no point says so. */
function curveOf(points: { x: number; y: number; c: number[] }[], firm: number): number[][] {
  const m = Array.from({ length: 6 }, () => new Array<number>(9).fill(0));
  for (const { x, y, c } of points) { const t = terms(x, y); for (let i = 0; i < 6; i++) { for (let j = 0; j < 6; j++) m[i][j] += t[i] * t[j]; for (let k = 0; k < 3; k++) m[i][6 + k] += t[i] * c[k]; } }
  for (let i = 1; i < 6; i++) m[i][i] += firm * points.length * (i < 3 ? 1 : 4);
  for (let i = 0; i < 6; i++) {
    let best = i;
    for (let j = i + 1; j < 6; j++) if (Math.abs(m[j][i]) > Math.abs(m[best][i])) best = j;
    [m[i], m[best]] = [m[best], m[i]];
    for (let j = 0; j < 6; j++) if (j !== i) { const f = m[j][i] / (m[i][i] || 1e-9); for (let k = i; k < 9; k++) m[j][k] -= f * m[i][k]; }
  }
  return [0, 1, 2].map((k) => m.map((row, i) => row[6 + k] / (row[i] || 1e-9)));
}

/** The plain wall of a photo, read from its edge all around. Null when there is none: a table, a hand, a shelf. An item may touch the edge and even cover most of it. */
export function wallOf(p: Pixels, w: number, h: number): Wall | null {
  const s = Math.max(3, Math.round(Math.max(w, h) / 90)), across = Math.max(4, Math.floor(w / s)), down = Math.max(4, Math.floor(h / s));
  const patches: { x: number; y: number; c: number[]; rough: number; corner: boolean; of: number }[] = [];
  const add = (left: number, top: number, corner: boolean) => {
    const c = [0, 0, 0]; let n = 0, sum = 0, squares = 0;
    for (let y = top; y < Math.min(h, top + s); y++) for (let x = left; x < Math.min(w, left + s); x++) { const i = (y * w + x) * 4, l = light(p[i], p[i + 1], p[i + 2]); for (let k = 0; k < 3; k++) c[k] += p[i + k]; sum += l; squares += l * l; n++; }
    patches.push({ x: (left + s / 2) / w, y: (top + s / 2) / h, c: c.map((v) => v / n), rough: Math.sqrt(Math.max(0, squares / n - (sum / n) ** 2)), corner, of: patches.length });
  };
  for (let i = 0; i < across; i++) for (const top of [0, h - s]) add(Math.round((i * (w - s)) / (across - 1)), top, i === 0 || i === across - 1);
  for (let i = 1; i < down - 1; i++) for (const left of [0, w - s]) add(left, Math.round((i * (h - s)) / (down - 1)), false);
  const far = (a: number[], b: number[]) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));
  // Patches of the same colour belong together, and it may change slowly from one to the next.
  const calm = patches.filter((q) => q.rough < 5), root = (i: number): number => (patches[i].of === i ? i : (patches[i].of = root(patches[i].of)));
  calm.forEach((a, i) => { for (let j = i + 1; j < calm.length; j++) { const b = calm[j]; if (far(a.c, b.c) <= (Math.hypot(a.x - b.x, a.y - b.y) < 0.3 ? 5 : 3)) patches[root(patches.indexOf(a))].of = root(patches.indexOf(b)); } });
  const groups = new Map<number, typeof patches>();
  for (const q of calm) { const r = root(patches.indexOf(q)); groups.set(r, [...(groups.get(r) ?? []), q]); }
  const worth = (g: typeof patches) => g.length + g.filter((q) => q.corner).length * patches.length * 0.1;
  let mine = [...groups.values()].sort((a, b) => worth(b) - worth(a))[0];
  if (!mine || mine.filter((q) => q.corner).length < 2) return null;
  let curve = curveOf(mine, 0.02);
  const off = (q: { x: number; y: number; c: number[] }) => { const t = terms(q.x, q.y); return Math.max(...[0, 1, 2].map((k) => Math.abs(q.c[k] - curve[k].reduce((a, n, i) => a + n * t[i], 0)))); };
  for (let round = 0; round < 2; round++) { mine = calm.filter((q) => off(q) < 6); if (mine.length < 4) return null; curve = curveOf(mine, 0.02); }
  const noise = Math.sqrt(mine.reduce((a, q) => a + off(q) ** 2 + q.rough ** 2, 0) / mine.length);
  return noise < 4.5 && mine.filter((q) => q.corner).length >= 2 && mine.length >= patches.length * 0.05 ? { curve, noise } : null;
}

/** Every pixel of a shape, and everything up to `r` away from it. Row by row and then down all columns at once: a phone is quick at that. */
function wider(shape: Uint8Array, w: number, h: number, r: number): Uint8Array {
  const rows = new Uint8Array(shape.length), out = new Uint8Array(shape.length), last = new Int32Array(w).fill(-1e9);
  for (let y = 0, at = 0; y < h; y++, at += w) {
    for (let x = 0, seen = -1e9; x < w; x++) { if (shape[at + x]) seen = x; if (x - seen <= r) rows[at + x] = 1; }
    for (let x = w - 1, seen = 1e9; x >= 0; x--) { if (shape[at + x]) seen = x; if (seen - x <= r) rows[at + x] = 1; }
  }
  for (let y = 0, at = 0; y < h; y++, at += w) for (let x = 0; x < w; x++) { if (rows[at + x]) last[x] = y; if (y - last[x] <= r) out[at + x] = 1; }
  last.fill(1e9);
  for (let y = h - 1, at = y * w; y >= 0; y--, at -= w) for (let x = 0; x < w; x++) { if (rows[at + x]) last[x] = y; if (last[x] - y <= r) out[at + x] = 1; }
  return out;
}
/** Only what has the shape all around it, up to `r` away. Past the edge of the photo it goes on. */
function narrower(shape: Uint8Array, w: number, h: number, r: number): Uint8Array {
  const not = new Uint8Array(shape.length);
  for (let i = 0; i < not.length; i++) not[i] = shape[i] ? 0 : 1;
  const out = wider(not, w, h, r);
  for (let i = 0; i < out.length; i++) out[i] ^= 1;
  return out;
}
/** What can be reached from `from` without leaving `within`. */
function reach(from: Uint8Array, within: Uint8Array, w: number, h: number): Uint8Array {
  const out = new Uint8Array(w * h), next = new Int32Array(w * h);
  let n = 0;
  for (let i = 0; i < out.length; i++) if (from[i] && within[i]) { out[i] = 1; next[n++] = i; }
  while (n) {
    const i = next[--n], x = i % w;
    if (x && within[i - 1] && !out[i - 1]) { out[i - 1] = 1; next[n++] = i - 1; }
    if (x < w - 1 && within[i + 1] && !out[i + 1]) { out[i + 1] = 1; next[n++] = i + 1; }
    if (i >= w && within[i - w] && !out[i - w]) { out[i - w] = 1; next[n++] = i - w; }
    if (i < w * (h - 1) && within[i + w] && !out[i + w]) { out[i + w] = 1; next[n++] = i + w; }
  }
  return out;
}
/** Each connected part of a shape, as a list of its pixels. */
function partsOf(shape: Uint8Array, w: number, h: number): Int32Array[] {
  const seen = new Uint8Array(w * h), list = new Int32Array(w * h), out: Int32Array[] = [];
  for (let start = 0; start < seen.length; start++) {
    if (!shape[start] || seen[start]) continue;
    let n = 1;
    list[0] = start; seen[start] = 1;
    for (let at = 0; at < n; at++) {
      const i = list[at], x = i % w;
      for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < seen.length && shape[j] && !seen[j]) { seen[j] = 1; list[n++] = j; }
    }
    out.push(list.slice(0, n));
  }
  return out;
}

/** How hard the picture changes at each pixel, in steps of 255 for each thousandth of its length. */
function changeOf(one: Float32Array, w: number, h: number): Float32Array {
  const size = w * h, unit = Math.max(w, h) / 1000, soft = around(one, w, h, 1), many = around(new Float32Array(size).fill(1), w, h, 1), change = new Float32Array(size);
  for (let i = 0; i < size; i++) soft[i] /= many[i];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const at = y * w, dx = soft[at + Math.min(w - 1, x + 1)] - soft[at + Math.max(0, x - 1)], dy = soft[Math.min(h - 1, y + 1) * w + x] - soft[Math.max(0, y - 1) * w + x]; change[at + x] = (Math.hypot(dx, dy) / 2) * unit; }
  return change;
}

/** Whether a gap is a screen and no gap: one that shows white in front of a white wall looks as if nobody had put a glass into the frame. It has four straight sides, which no ring and no cable has. */
function glass(gap: Int32Array, frame: number, w: number): boolean {
  if (gap.length < frame * 1.5) return false;
  const step = Math.max(1, Math.floor(gap.length / 4000));
  for (let angle = 0; angle < 90; angle += 2) {
    const c = Math.cos((angle * Math.PI) / 180), s = Math.sin((angle * Math.PI) / 180);
    let l = 1e9, r = -1e9, t = 1e9, b = -1e9;
    for (let n = 0; n < gap.length; n += step) { const x = gap[n] % w, y = Math.floor(gap[n] / w), u = x * c + y * s, v = y * c - x * s; if (u < l) l = u; if (u > r) r = u; if (v < t) t = v; if (v > b) b = v; }
    if (gap.length > (r - l + 1) * (b - t + 1) * 0.9) return true;
  }
  return false;
}

/** The wall where nothing stands in front of it, as points for `curveOf`. */
const partPoints = (p: Pixels, wall: Uint8Array, w: number, h: number) => { const out: { x: number; y: number; c: number[] }[] = [], step = Math.max(1, Math.floor(Math.sqrt((w * h) / 20_000))); for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) { const i = y * w + x; if (wall[i]) out.push({ x: x / w, y: y / h, c: [p[i * 4], p[i * 4 + 1], p[i * 4 + 2]] }); } return out; };
/** The middle colour of some pixels. */
const partColour = (p: Pixels, list: ArrayLike<number>) => { const sum = [0, 0, 0]; for (let n = 0; n < list.length; n++) for (let k = 0; k < 3; k++) sum[k] += p[list[n] * 4 + k]; return sum.map((v) => v / Math.max(1, list.length)); };

/**
 * The item in front of a plain wall. `says` is what the network thinks of each pixel.
 */
export function cutFromWall(p: Pixels, w: number, h: number, wall: Wall, says: Uint8Array): Cut {
  const size = w * h, long = Math.max(w, h), unit = long / 1000, off = new Float32Array(size), one = new Float32Array(size), shade = new Uint8Array(size), near = Math.max(5, wall.noise * 2.5 + 2.5), soft = Math.min(3.2, 1.6 + wall.noise * 0.8);
  const same = new Uint8Array(size);
  for (let y = 0; y < h; y++) {
    const v = y / h, row = wall.curve.map((c) => [c[0] + c[2] * v + c[4] * v * v, c[1] + c[5] * v, c[3]]);
    for (let x = 0; x < w; x++) {
      const i = y * w + x, u = x / w, r = p[i * 4], g = p[i * 4 + 1], b = p[i * 4 + 2], R = row[0][0] + row[0][1] * u + row[0][2] * u * u, G = row[1][0] + row[1][1] * u + row[1][2] * u * u, B = row[2][0] + row[2][1] * u + row[2][2] * u * u;
      off[i] = Math.max(Math.abs(r - R), Math.abs(g - G), Math.abs(b - B));
      one[i] = light(r, g, b);
      if (off[i] <= near) same[i] = 1;
      // A shadow is the same wall with less light on it: all three colours go down together.
      const s = one[i] / Math.max(1, light(R, G, B));
      if (s > 0.42 && s < 1.3 && Math.max(Math.abs(r - R * s), Math.abs(g - G * s), Math.abs(b - B * s)) < 5 + 7 * Math.abs(1 - s)) shade[i] = 1;
    }
  }
  const change = changeOf(one, w, h);
  const edge = new Uint8Array(size);
  for (let x = 0; x < w; x++) edge[x] = edge[size - 1 - x] = 1;
  for (let y = 0; y < h; y++) edge[y * w] = edge[y * w + w - 1] = 1;
  // A wide ball rolls over the wall from the edge: it does not get through a gap in the outline of a white thing.
  const ball = Math.max(1, Math.round(3 * unit)), inner = reach(edge, narrower(same, w, h, ball), w, h), plain = wider(inner, w, h, ball);
  for (let i = 0; i < size; i++) plain[i] &= same[i];
  // From there on through its shadows, as long as they change softly.
  const calm = new Uint8Array(size);
  for (let i = 0; i < size; i++) calm[i] = plain[i] || (shade[i] && change[i] < soft) ? 1 : 0;
  const tight = Math.max(1, Math.round(2 * unit)), rolled = wider(reach(inner, narrower(calm, w, h, tight), w, h), w, h, tight), free = new Uint8Array(size);
  for (let i = 0; i < size; i++) free[i] = plain[i] || (rolled[i] && calm[i]) ? 1 : 0;
  const item = new Uint8Array(size);
  for (let i = 0; i < size; i++) item[i] = free[i] ? 0 : 1;
  /** How many of its pixels lie next to something. */
  const around4 = (list: Int32Array, of: (j: number) => boolean) => { let n = 0; for (const i of list) { const x = i % w; if ((x && of(i - 1)) || (x < w - 1 && of(i + 1)) || (i >= w && of(i - w)) || (i < size - w && of(i + w))) n++; } return n; };
  /** How much of its outline against the wall is a hard line. */
  const lines = (least: number) => { const on = new Uint8Array(size); for (let i = 0; i < size; i++) on[i] = change[i] >= least ? 1 : 0; return wider(on, w, h, Math.max(1, Math.round(2 * unit))); };
  const hard = (list: Int32Array, line: Uint8Array) => { let n = 0, all = 0; for (const i of list) { const x = i % w; if ((x && free[i - 1]) || (x < w - 1 && free[i + 1]) || (i >= w && free[i - w]) || (i < size - w && free[i + w])) { all++; n += line[i]; } } return n / Math.max(1, all); };

  const yes = new Uint8Array(size), both = new Uint8Array(size), lost = new Uint8Array(size), more = new Uint8Array(size), some = Math.max(1, Math.round(2 * unit));
  let known = 0, half = 0, any = 0, open = 0, taken = 0;
  for (let i = 0; i < size; i++) {
    yes[i] = says[i] > 127 ? 1 : 0;
    if (says[i] > 40) { any++; if (says[i] < 215) half++; }
    if (plain[i]) { open++; if (yes[i]) taken++; }
    if (item[i] && yes[i]) { both[i] = 1; known++; } else if (item[i]) lost[i] = 1; else if (yes[i]) more[i] = 1;
  }
  // When the network takes the wall itself for the item, this is no wall: a box that fills its photo has one colour too.
  // Only a phone that fills its photo to the edge leaves so little wall that the network may miss it: what shows at its round corners.
  if (taken > open * 0.6 && !corners(plain, w, h, open)) return { solid: Uint8Array.from(says), sure: false, vague: false };
  const kept = Uint8Array.from(both);
  /** What is left of a shape once everything thin is gone, grown back. */
  const thick = (shape: Uint8Array, r: number) => { const core = wider(narrower(shape, w, h, r), w, h, r + 1); for (let i = 0; i < size; i++) core[i] &= shape[i]; return core; };
  // Where the wall shows through a ring or a handle: nothing of the wall around leads there, and the network is certain.
  const line = lines(4), nearly = wider(line, w, h, some);
  /** How long something lies against another shape, and how much of that is a hard line. */
  const beside = (list: Int32Array, other: Uint8Array) => { let all = 0, hard = 0; for (const i of list) { const x = i % w; if ((x && other[i - 1]) || (x < w - 1 && other[i + 1]) || (i >= w && other[i - w]) || (i < size - w && other[i + w])) { all++; hard += nearly[i]; } } return { all, hard }; };
  let bent: number[][] | null = null;
  /** Whether the wall shows through there: it ends in a hard line all around, and has the very colour the wall would have in that place. */
  const proven = (part: Int32Array, next: Uint8Array) => {
    const rest = beside(part, next);
    if (rest.hard < rest.all * 0.75 || glass(part, known, w)) return false;
    bent ??= curveOf(partPoints(p, plain, w, h), 0.0005);
    const at = [0, 0, 0, 0, 0, 0];
    for (const i of part) terms((i % w) / w, Math.floor(i / w) / h).forEach((v, k) => { at[k] += v / part.length; });
    return Math.max(...partColour(p, part).map((v, k) => Math.abs(v - bent![k].reduce((m, n, j) => m + n * at[j], 0)))) < 5 + wall.noise;
  };
  const through = new Uint8Array(size), ring = new Uint8Array(size);
  for (let i = 0; i < size; i++) through[i] = lost[i] && says[i] < 40 && (same[i] || (shade[i] && change[i] < soft)) ? 1 : 0;
  for (const part of partsOf(thick(through, some), w, h)) {
    if (part.length < known * 0.01 || around4(part, (j) => Boolean(free[j])) > Math.sqrt(part.length) * 0.2) continue;
    if (part.some((i) => { const x = i % w; return !x || x === w - 1 || i < w || i >= size - w; })) continue;
    if (proven(part, both)) for (const i of part) { lost[i] = 0; item[i] = 0; ring[i] = 1; }
  }
  // The network says no, and it is not the wall either: a piece it bit off, unless it is the shadow next to it, or something else that lies there.
  const deep = thick(lost, Math.round(14 * unit)), rim = narrower(lost, w, h, some * 2), beyond = wider(free, w, h, some);
  /** Where the picture changes as hard as only the edge of a thing does, and no shadow. */
  const steep = lines(10);
  const nearby = wider(both, w, h, Math.round(14 * unit));
  let doubt = false;
  let waiting = partsOf(thick(lost, some), w, h).filter((part) => {
    // A shadow is a narrow band of darker wall. Its one side is the hard line where the item ends, and nothing outlines the other one. A bite goes right through a surface instead.
    const { all: side, hard: firm } = beside(part, both);
    let like = 0, plainly = 0, fat = 0, outer = 0, rims = 0, middle = 0, inner = 0;
    for (const i of part) {
      const wallish = same[i] || shade[i] ? 1 : 0;
      like += wallish;
      fat += deep[i];
      if (rim[i]) { middle += one[i]; inner++; plainly += wallish; } else if (beyond[i]) { outer += one[i]; rims++; }
    }
    const wall = inner > part.length * 0.15 ? plainly / inner : like / part.length;
    const darker = inner && rims ? outer / rims - middle / inner : 0;
    // A shadow lies along the item, and does not only touch it somewhere.
    const open = around4(part, (j) => Boolean(free[j]));
    if (side < open * 0.25) return true;
    if (wall > 0.7 && fat < part.length * 0.3 && firm > side * 0.6 && darker > -12) return false;
    // A wide one, or one with a tint: it gets darker towards the item, begins with no edge at all, and ends at the hard line of the item. So does the light a bright item throws on the wall, only that it gets no darker.
    // And where all of it could be the wall with less light on it, it does not even have to get darker.
    const sharp = hard(part, steep), dim = darker > -12 && wall > 0.95 && like > part.length * 0.95;
    // The hard shadow of a lamp: a band that goes along the item, all of it the wall with much less light, and its outer side is softer than any edge of a thing. For a larger one the network is asked once more.
    let dark = 0;
    for (const i of part) dark += off[i];
    if (wall > 0.95 && like > part.length * 0.95 && firm > side * 0.98 && darker > 15 && sharp < 0.4 && dark > part.length * 30 && part.length < side * 30 * unit) { if (part.length > known * 0.02) doubt = true; return false; }
    if (firm < side * 0.96 || open < side * 0.25 || !((darker > 15 && sharp < 0.12) || (dim && sharp < 0.05) || (sharp < 0.05 && open > side * 0.6 && hard(part, line) < 0.2))) return true;
    // But a piece that was bitten off together with its shadow has the edge of the item in the middle of it.
    let edges = 0;
    for (const i of part) if (rim[i] && !nearby[i] && change[i] >= 10) edges++;
    return edges > Math.sqrt(part.length) * 8;
  });
  // One piece can hang on another that was bitten off too.
  for (let before = -1; before !== waiting.length;) {
    before = waiting.length;
    const next = wider(kept, w, h, some + 1);
    waiting = waiting.filter((part) => {
      let touches = 0;
      for (const i of part) touches += next[i];
      const out = around4(part, (j) => Boolean(free[j]));
      if (!(touches > 3 || part.length > known * 0.12) || !(hard(part, line) > 0.55 || out < touches * 0.2 || part.length > known * 0.03)) return true;
      for (const i of part) kept[i] = 1;
      return false;
    });
  }
  // The network says yes, and it looks like wall: a white thing the ball got into, unless it lies open to the wall and is exactly as plain.
  const core = narrower(yes, w, h, some + 1), inside = new Uint8Array(size);
  for (let i = 0; i < size; i++) inside[i] = more[i] & core[i];
  // The item as far as both agree, with the pixels between it and the wall.
  const solid = wider(both, w, h, some);
  const ends = [0, w - 1, size - w, size - 1], elsewhere = ends.some((i) => free[i] && !yes[i]);
  let gone = 0;
  for (const part of partsOf(inside, w, h)) {
    let sum = 0, squares = 0, all = 0;
    for (const i of part) { sum += one[i]; squares += one[i] ** 2; if (plain[i]) all++; }
    const n = part.length, rough = Math.sqrt(Math.max(0, squares / n - (sum / n) ** 2)), bare = around4(part, (j) => Boolean(free[j]) && !core[j]), round = around4(part, (j) => !inside[j]);
    // At the round corners of something that fills its photo lie crumbs of wall. They are less plain, with the dirt of a JPEG on them, but a hard line ends them.
    const crumb = () => { if (n > known * 0.015 || all < n * 0.6 || rough > wall.noise + 1.6) return false; const { all: side, hard } = beside(part, solid); return hard > side * 0.8; };
    const open = bare > round * 0.15;
    if ((all > n * 0.9 && rough < wall.noise + 1 && open) || ((open || (elsewhere && part.some((i) => ends.includes(i)))) && crumb())) gone += n; else for (const i of part) kept[i] = 1;
  }
  const grown = wider(kept, w, h, some + 1), close = wider(kept, w, h, some * 2);
  // The thin line between what is kept and the wall: it is part of the item as far as it is not wall.
  for (let i = 0; i < size; i++) if ((more[i] && grown[i] && !plain[i]) || (item[i] && close[i] && (yes[i] || !(same[i] || shade[i])))) kept[i] = 1;
  // Right outside of where the network sees the edge: light that falls from the item on the wall, or the dirt of a JPEG. It counts only when it is more like the item than like the wall.
  const heart = narrower(both, w, h, some * 2), depth = new Float32Array(size), count = new Float32Array(size), reached = wider(yes, w, h, Math.round(9 * unit));
  for (let i = 0; i < size; i++) if (heart[i]) { depth[i] = off[i]; count[i] = 1; }
  const sums = around(depth, w, h, Math.round(14 * unit)), counts = around(count, w, h, Math.round(14 * unit));
  for (let i = 0; i < size; i++) if (kept[i] && !yes[i] && reached[i] && counts[i] && sums[i] / counts[i] > 24 && off[i] < (sums[i] / counts[i]) * 0.45) kept[i] = 0;
  // Crumbs of wall where the ball is too wide to get in: between a round corner and the edge of the photo, or between two phones. They go as far as they are hardly anything else than wall.
  const crumbs = (j: number) => kept[j] && counts[j] && sums[j] / counts[j] > 24 && off[j] < (sums[j] / counts[j]) * 0.3;
  let front = Int32Array.from({ length: size }, (_, i) => i).filter((i) => !kept[i]);
  // At the edge of the photo they are larger.
  const most = Math.round(10 * unit), few = Math.round(6 * unit), brink = (j: number) => { const x = j % w, y = (j - x) / w; return x < most || y < most || x >= w - most || y >= h - most; };
  for (let step = 0; step < most && front.length; step++) {
    const next: number[] = [];
    for (const i of front) { const x = i % w; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < size && (step < few || brink(j)) && crumbs(j)) { kept[j] = 0; next.push(j); } }
    front = Int32Array.from(next);
  }
  // A hole in the finished shape that nobody has shown to be wall belongs to it: both can be wrong about something grey in the middle of a silver box.
  const hole = new Uint8Array(size), not = new Uint8Array(size);
  for (let i = 0; i < size; i++) not[i] = kept[i] ? 0 : 1;
  const outside = reach(edge, not, w, h);
  for (let i = 0; i < size; i++) hole[i] = not[i] && !outside[i] ? 1 : 0;
  for (const part of partsOf(hole, w, h)) { let known = 0; for (const i of part) known += ring[i]; if (known < part.length * 0.5 && !proven(part, kept)) for (const i of part) kept[i] = 1; }
  // A thin tail that hangs on the item, hardly differs from the wall, and that the network does not see: grain of the photo in a shadow. A cable or a pin stands out.
  const slim = Math.round(5 * unit), trunk = wider(narrower(kept, w, h, slim), w, h, slim), spotted = wider(Uint8Array.from(says, (v) => (v > 40 ? 1 : 0)), w, h, 2), tail = new Uint8Array(size);
  for (let i = 0; i < size; i++) tail[i] = kept[i] && !trunk[i] && !spotted[i] ? 1 : 0;
  for (const part of partsOf(tail, w, h)) { let like = 0; for (const i of part) if (off[i] < 24 || same[i] || shade[i]) like++; if (part.length < known * 0.004 && like > part.length * 0.8) for (const i of part) kept[i] = 0; }
  let all = 0;
  for (let i = 0; i < size; i++) all += kept[i];
  // Where a larger piece had to be put back, the network was wrong about this photo. What was made of it is right nearly every time, but only a second look can say so.
  const seen = wider(Uint8Array.from(says, (v) => (v > 40 ? 1 : 0)), w, h, Math.round(8 * unit));
  let mended = 0;
  for (let i = 0; i < size; i++) if (kept[i] && !seen[i]) mended++;
  const faint = bare(kept, change, 1.5, w, h), outlined = bare(kept, change, 1, w, h) < BARE && faint < BARE * 1.25;
  // A haze is no answer, and neither is a shape that ends for a third of the photo where nothing is to be seen: that is no answer either when it comes twice.
  const vague = known <= size * 0.004 || half >= any * 0.3 || faint > BARE * 2.2;
  return { solid: edges(kept, says, off, w, h), vague, sure: !vague && !doubt && gone < all * 0.06 && mended < known * 0.05 && all < size * 0.995 && outlined };
}

/**
 * The item in front of anything else: a table, a hand, a shelf. There is only the network to go by, so its answer counts when it is no haze, and when the photo shows a line wherever it says that the item ends.
 */
export function cutFromScene(p: Pixels, w: number, h: number, answer: Uint8Array): Cut {
  const says = Uint8Array.from(answer);
  fill(p, says, w, h);
  const size = w * h, shape = new Uint8Array(size);
  let half = 0, any = 0, all = 0;
  for (let i = 0; i < size; i++) { if (says[i] > 127) { shape[i] = 1; all++; } if (says[i] > 40) { any++; if (says[i] < 215) half++; } }
  const one = new Float32Array(size);
  for (let i = 0; i < size; i++) one[i] = light(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]);
  const vague = all <= size * 0.004 || half >= any * 0.3;
  let outline = 0;
  for (let i = 0; i < size; i++) if (shape[i] && ends(shape, i, w, size)) outline++;
  const slim = all < outline * SLIM * (Math.max(w, h) / 1000);
  return { solid: says, vague, slim, sure: !vague && all < size * 0.995 && bare(shape, changeOf(one, w, h), 2, w, h) < BARE && alike(p, shape, w, h) < SURFACE };
}

/**
 * The longest stretch of an outline with the same colour on both sides, in thousandths of the photo. Wood or cloth has lines everywhere, so a line alone says nothing there. But where a piece is
 * missing, the outline goes through one and the same surface.
 */
function alike(p: Pixels, shape: Uint8Array, w: number, h: number): number {
  const size = w * h, unit = Math.max(w, h) / 1000, r = Math.max(2, Math.round(5 * unit)), mine = new Float32Array(size), every = new Float32Array(size), apart = new Float32Array(size), weak = new Uint8Array(size);
  const inside = around(Float32Array.from(shape), w, h, r), all = around(every.fill(1), w, h, r);
  for (let c = 0; c < 3; c++) {
    for (let i = 0; i < size; i++) { every[i] = p[i * 4 + c]; mine[i] = shape[i] ? every[i] : 0; }
    const a = around(mine, w, h, r), b = around(every, w, h, r);
    for (let i = 0; i < size; i++) if (inside[i] && all[i] > inside[i]) apart[i] = Math.max(apart[i], Math.abs(a[i] / inside[i] - (b[i] - a[i]) / (all[i] - inside[i])));
  }
  for (let i = 0; i < size; i++) if (shape[i] && apart[i] < SAME && ends(shape, i, w, size)) weak[i] = 1;
  return partsOf(wider(weak, w, h, 2), w, h).reduce((most, part) => { let n = 0; for (const i of part) n += weak[i]; return Math.max(most, n); }, 0) / unit;
}
/** Two colours that differ by less than this, of 255, can be one surface. And longer than this, they are. */
const SAME = 12, SURFACE = 100;
/** A phone has more than twice as much area for each bit of its outline, in pixels of a photo with 1000. */
const SLIM = 50;
/** Whether a pixel of a shape lies next to one that is not part of it. */
const ends = (shape: Uint8Array, i: number, w: number, size: number) => { const x = i % w; return (x > 0 && !shape[i - 1]) || (x < w - 1 && !shape[i + 1]) || (i >= w && !shape[i - w]) || (i < size - w && !shape[i + w]); };

/**
 * The longest stretch of an outline where the photo shows no line at all, in thousandths of its length. An item ends where something else begins, and a bite goes right through a surface. So
 * this is what gives away a piece that is missing.
 */
function bare(shape: Uint8Array, change: Float32Array, line: number, w: number, h: number): number {
  const size = w * h, unit = Math.max(w, h) / 1000, on = new Uint8Array(size), weak = new Uint8Array(size);
  for (let i = 0; i < size; i++) on[i] = change[i] >= line ? 1 : 0;
  const near = wider(on, w, h, Math.max(1, Math.round(3 * unit)));
  for (let i = 0; i < size; i++) if (shape[i] && !near[i]) { const x = i % w; if ((x && !shape[i - 1]) || (x < w - 1 && !shape[i + 1]) || (i >= w && !shape[i - w]) || (i < size - w && !shape[i + w])) weak[i] = 1; }
  return partsOf(wider(weak, w, h, 2), w, h).reduce((most, part) => { let n = 0; for (const i of part) n += weak[i]; return Math.max(most, n); }, 0) / unit;
}
/** Longer than this, and nobody can say where the item ends. */
const BARE = 150;

/** Fills the holes of a shape: the light of a phone is one for the network. Only what lies behind a ring or a handle stays open, and that looks like what is around the item. */
function fill(p: Pixels, says: Uint8Array, w: number, h: number): void {
  const size = w * h, not = new Uint8Array(size), edge = new Uint8Array(size), hole = new Uint8Array(size);
  let all = 0;
  for (let i = 0; i < size; i++) { const x = i % w; not[i] = says[i] > 127 ? 0 : 1; if (!not[i]) all++; if (!x || x === w - 1 || i < w || i >= size - w) edge[i] = 1; }
  const outside = reach(edge, not, w, h);
  for (let i = 0; i < size; i++) hole[i] = not[i] && !outside[i] ? 1 : 0;
  const parts = partsOf(hole, w, h);
  if (!parts.length) return;
  // What lies next to the item, a little away from its edge.
  const near = wider(hole, w, h, Math.round(w / 12)), next: number[] = [];
  for (let i = 0; i < size; i += 7) if (outside[i] && near[i]) next.push(i);
  const there = partColour(p, next.length > 50 ? next : Array.from({ length: Math.floor(size / 7) }, (_, k) => k * 7).filter((i) => outside[i]));
  for (const part of parts) if (part.length < all * 0.02 || glass(part, all, w) || Math.max(...partColour(p, part).map((v, k) => Math.abs(v - there[k]))) > 25) for (const i of part) says[i] = 255;
}

/** Whether all there is of the wall lies in the corners of the photo, and is very little. */
function corners(wall: Uint8Array, w: number, h: number, all: number): boolean {
  if (all > w * h * 0.06) return false;
  const near = Math.min(w, h) * 0.16;
  let n = 0;
  for (let i = 0; i < wall.length; i++) if (wall[i]) { const x = i % w, y = (i - x) / w; if (Math.min(x, w - 1 - x) < near && Math.min(y, h - 1 - y) < near) n++; }
  return n > all * 0.5;
}

/** Whether an answer holds everything another one holds, but for the width of an edge. */
function covers(a: Uint8Array, b: Uint8Array, w: number, h: number): boolean {
  const gone = new Uint8Array(a.length);
  for (let i = 0; i < a.length; i++) gone[i] = b[i] > 127 && a[i] <= 127 ? 1 : 0;
  return !narrower(gone, w, h, Math.max(1, Math.round(Math.max(w, h) / 400))).includes(1);
}

/** The answer that counts, or none: then the network is asked once more, and after the second time the background stays. `before` is what it said the first time. */
export function decide(cut: Cut, before: Cut | null, w: number, h: number): Cut | null {
  if (cut.vague) return null;
  // Of something slim it always takes two. A piece that is missing in one of them is there in the other one, and that is the whole item.
  const slim = cut.slim || before?.slim;
  if (slim && before) for (const [one, other] of [[cut, before], [before, cut]]) if (one.sure && covers(one.solid, other.solid, w, h)) return one;
  return (cut.sure && !slim) || (before && agree(before.solid, cut.solid, w, h)) ? cut : null;
}

/** Whether two answers mean the same. Cloudflare was asked twice, with more room around the photo: where it guesses, the second guess is another one. */
export function agree(a: Uint8Array, b: Uint8Array, w: number, h: number): boolean {
  const apart = new Uint8Array(a.length);
  let all = 0;
  for (let i = 0; i < a.length; i++) { apart[i] = a[i] > 127 === b[i] > 127 ? 0 : 1; if (a[i] > 127) all++; }
  return all > a.length * 0.004 && all < a.length * 0.995 && !narrower(apart, w, h, Math.max(1, Math.round(Math.max(w, h) / 400))).includes(1);
}

/** The edge of a shape as the photo shows it: a pixel that is half wall is half there. `off` is how far each pixel is from the colour of the wall, `says` what the network answered. */
function edges(shape: Uint8Array, says: Uint8Array, off: Float32Array, w: number, h: number): Uint8Array {
  const size = w * h, rough = new Float32Array(size), solid = new Uint8Array(size), inside = narrower(shape, w, h, 2), depth = new Float32Array(size), n = new Float32Array(size);
  for (let i = 0; i < size; i++) if (inside[i]) { depth[i] = off[i]; n[i] = 1; }
  const sum = around(depth, w, h, 4), count = around(n, w, h, 4), near = wider(shape, w, h, 1), every = new Float32Array(size).fill(1);
  // Something white in front of a pale wall: nobody sees to the pixel where it ends, so its edge is drawn as a calm line. What is thin, like the pins of a plug, stays as it is.
  const calm = around(Float32Array.from(shape), w, h, 3), all = around(every, w, h, 3), body = wider(narrower(shape, w, h, 3), w, h, 3), thin = new Uint8Array(size), apart = new Uint8Array(size);
  for (let i = 0; i < size; i++) { thin[i] = shape[i] && !body[i] ? 1 : 0; apart[i] = says[i] > 127 === shape[i] > 0 ? 0 : 1; }
  for (const part of partsOf(thin, w, h)) if (part.length < 60) for (const i of part) thin[i] = 0;
  // The network draws a better line there, as long as it is the same one.
  const other = wider(narrower(apart, w, h, 2), w, h, 8), band = wider(shape, w, h, 4), well = narrower(Uint8Array.from(says, (v) => (v > 200 ? 1 : 0)), w, h, 1);
  for (let i = 0; i < size; i++) {
    if (!band[i]) continue;
    const full = count[i] ? sum[i] / count[i] : 0;
    if (full < 24 && !thin[i] && !other[i] && (!inside[i] || says[i] < 255)) rough[i] = says[i] / 255;
    // Light on the end of a pin can have the colour of the wall: where both see the item, it is there.
    else if (inside[i] || (shape[i] && well[i])) rough[i] = 1;
    else if (near[i]) rough[i] = full < 24 ? thin[i] ? 1 : Math.min(1, Math.max(0, (calm[i] / all[i] - 0.5) * 3 + 0.5)) : Math.min(1, Math.max(0, (off[i] / full - 0.12) / 0.7));
  }
  // A small photo has steps in its edge, one for each of its own pixels. They become a line.
  const even = around(rough, w, h, 2), full = around(every, w, h, 2);
  for (let i = 0; i < size; i++) solid[i] = 255 * (!band[i] || thin[i] || (inside[i] && rough[i] === 1) ? rough[i] : Math.min(1, Math.max(0, (even[i] / full[i] - 0.5) * 2.2 + 0.5)));
  return solid;
}

/** Whether a hand lies over the item: where it was, a bay with the colour of skin is left, which shows nowhere else around. Without the hand a piece would be missing, and nobody makes up what lies under it. */
export function held(p: Pixels, solid: Uint8Array, w: number, h: number): boolean {
  const size = w * h, shape = new Uint8Array(size);
  let all = 0;
  for (let i = 0; i < size; i++) { shape[i] = solid[i] > 127 ? 1 : 0; all += shape[i]; }
  const r = Math.max(2, Math.round(Math.sqrt(all) * 0.16)), closed = narrower(wider(shape, w, h, r), w, h, r), bay = new Uint8Array(size);
  /** Its tint, whatever the light. */
  const tint = (r: number, g: number, b: number) => { const l = light(r, g, b); return [l, 128 + (r - l) * 0.713, 128 + (b - l) * 0.564]; };
  const skin = (r: number, g: number, b: number) => { const [l, red, blue] = tint(r, g, b); return l > 50 && red > 138 && red < 180 && blue > 90 && blue < 126; };
  for (let i = 0; i < size; i++) bay[i] = closed[i] && !shape[i] && skin(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]) ? 1 : 0;
  return partsOf(bay, w, h).some((part) => {
    if (part.length < all * 0.008) return false;
    const c = partColour(p, part), [, red, blue] = tint(c[0], c[1], c[2]);
    let edge = 0, alike = 0;
    for (let i = 0; i < size; i += i % w === 0 && i >= w && i < w * (h - 1) ? w - 1 : 1) if (!shape[i]) { const [, r, b] = tint(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]); edge++; if (Math.hypot(r - red, b - blue) < 10) alike++; }
    return alike < edge * 0.3;
  });
}
