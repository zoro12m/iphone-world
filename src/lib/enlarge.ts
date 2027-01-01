import { around, type Pixels } from './cutout';

/**
 * Every photo of the shop has the same high resolution, however small it came. A small one is made larger by Cloudflare, with a network that has learned what
 * a sharp photo looks like, and then held against the one it came from (`trueTo`), so nothing is on it that was not there. Without Cloudflare it is made
 * larger by plain arithmetic (`enlarge`). And each photo gets back the bite it loses when it is made the size the shop shows (`crisp`).
 */
/** How long the longer side of a photo should be: somebody who taps it sees it more than twice as wide as their screen. */
export const ROOMY = 2000;
/** More than four times as large is more than anybody can make of it, and less than a quarter more is not worth it. */
const MOST = 4, WORTH = 1.25;
export function growth(w: number, h: number, to = ROOMY): number {
  const by = Math.min(MOST, to / Math.max(w, h));
  return by >= WORTH ? by : 1;
}

/** How much an old pixel `x` away counts for a new one (Lanczos). */
const weight = (x: number) => (x === 0 ? 1 : Math.abs(x) >= 3 ? 0 : (3 * Math.sin(Math.PI * x) * Math.sin((Math.PI * x) / 3)) / (Math.PI * x) ** 2);
/** For each new pixel of a line, the six old ones it is made of. The ones past the end are the last one again. */
function plan(from: number, to: number) {
  const at = new Int32Array(to * 6), part = new Float32Array(to * 6);
  for (let i = 0; i < to; i++) {
    const x = ((i + 0.5) * from) / to - 0.5, first = Math.floor(x) - 2;
    let sum = 0;
    for (let k = 0; k < 6; k++) sum += part[i * 6 + k] = weight(x - first - k);
    for (let k = 0; k < 6; k++) { at[i * 6 + k] = Math.min(from - 1, Math.max(0, first + k)); part[i * 6 + k] /= sum; }
  }
  return { at, part };
}

/** The darkest and the lightest around each pixel, up to `r` away: first along the rows, then along the columns. */
function range(old: Float32Array, w: number, h: number, r = 1) {
  const run = (low: Float32Array, high: Float32Array, step: number, place: (i: number) => number, length: number) => {
    const a = new Float32Array(low.length), b = new Float32Array(low.length);
    for (let i = 0; i < a.length; i++) {
      const at = place(i), from = Math.max(-r, -at), to = Math.min(r, length - 1 - at);
      let least = 255, most = 0;
      for (let k = from; k <= to; k++) { const l = low[i + k * step], m = high[i + k * step]; if (l < least) least = l; if (m > most) most = m; }
      a[i] = least; b[i] = most;
    }
    return { low: a, high: b };
  };
  const rows = run(old, old, 1, (i) => i % w, w);
  return run(rows.low, rows.high, w, (i) => (i / w) | 0, h);
}
/** For each new pixel, the two old ones it lies between, and how far it is on the way to the second. What is allowed changes as gently as the picture does: in steps, a slanted line would get stairs. */
function between(from: number, to: number) {
  const one = new Int32Array(to), two = new Int32Array(to), part = new Float32Array(to);
  for (let i = 0; i < to; i++) { const at = Math.min(from - 1, Math.max(0, (i + 0.5) * (from / to) - 0.5)); one[i] = Math.floor(at); two[i] = Math.min(from - 1, one[i] + 1); part[i] = at - one[i]; }
  return { one, two, part };
}

/** How much of what an edge lost it gets back. */
const EDGE = 0.55;

/**
 * Larger by plain arithmetic. A browser that stretches a photo mixes only the two pixels next to each other, and that is what looks blurry. Here each new one
 * is worked out from the 36 around it, and the edges get back what stretching took from them. No pixel becomes lighter or darker than the ones it came from.
 */
export function enlarge(p: Pixels, w: number, h: number, W: number, H: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(W * H * 4), across = plan(w, W), down = plan(h, H), u = between(w, W), v = between(h, H), r = Math.max(1, Math.round(W / w));
  let seen = false;
  for (let i = 3; i < p.length && !seen; i += 4) seen = p[i] < 255;
  const old = new Float32Array(w * h), rows = new Float32Array(W * h), made = new Float32Array(W * H);
  // How solid it is comes first: where it is seen through, a colour counts only as much as there is of it.
  for (const c of seen ? [3, 0, 1, 2] : [0, 1, 2]) {
    for (let i = 0; i < old.length; i++) old[i] = c < 3 && seen ? (p[i * 4 + c] * p[i * 4 + 3]) / 255 : p[i * 4 + c];
    const { low, high } = range(old, w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { let sum = 0; for (let k = x * 6, e = k + 6; k < e; k++) sum += old[y * w + across.at[k]] * across.part[k]; rows[y * W + x] = sum; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let sum = 0; for (let k = y * 6, e = k + 6; k < e; k++) sum += rows[down.at[k] * W + x] * down.part[k]; made[y * W + x] = sum; }
    const soft = around(made, W, H, r);
    for (let y = 0; y < H; y++) {
      const y0 = v.one[y], y1 = v.two[y], fy = v.part[y], tall = Math.min(H - 1, y + r) - Math.max(0, y - r) + 1;
      for (let x = 0; x < W; x++) {
        const x0 = u.one[x], x1 = u.two[x], fx = u.part[x];
        const near = (a: Float32Array) => (a[y0 * w + x0] * (1 - fx) + a[y0 * w + x1] * fx) * (1 - fy) + (a[y1 * w + x0] * (1 - fx) + a[y1 * w + x1] * fx) * fy;
        const i = y * W + x, n = tall * (Math.min(W - 1, x + r) - Math.max(0, x - r) + 1);
        const value = Math.min(near(high), Math.max(near(low), made[i] + (made[i] - soft[i] / n) * EDGE)), solid = c < 3 && seen ? out[i * 4 + 3] / 255 : 1;
        out[i * 4 + c] = solid ? value / solid : 0;
      }
    }
  }
  if (!seen) for (let i = 3; i < out.length; i += 4) out[i] = 255;
  return out;
}

/**
 * How far a place in a photo may be from the small one before it counts: three steps of 255, and a twelfth of what lies between the darkest and the
 * lightest next to it. A small photo is nearly always a JPEG, and that much is only the dirt a JPEG leaves around every edge.
 */
const DIRT = 3, NEAR = 0.08, ROUNDS = 2;
/**
 * A photo Cloudflare made larger, held against the small one it came from. What draws the new pixels there has seen many photos, and sometimes draws what
 * it has seen elsewhere: the cloth of a speaker became one with stripes. So two things have to be true here. Made small again, it is the same photo, so
 * every colour and every scratch is where it was. And no place is darker or lighter than what was around it. What is left is the sharpness.
 */
export function trueTo(made: Pixels, W: number, H: number, p: Pixels, w: number, h: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(W * H * 4), u = between(w, W), v = between(h, H), across = onto(W, w), down = onto(H, h), size = w * h, rows = new Float32Array(w * H), less = new Float32Array(size);
  let seen = false;
  for (let i = 3; i < p.length && !seen; i += 4) seen = p[i] < 255;
  // A picture that is seen through was sent on white. How solid it is, and the colours of its edge, come from the small one.
  const solid = seen ? enlarge(p, w, h, W, H) : null, colours = [0, 1, 2];
  const old = colours.map((c) => Float32Array.from({ length: size }, (_, i) => (seen ? (p[i * 4 + c] * p[i * 4 + 3]) / 255 + 255 - p[i * 4 + 3] : p[i * 4 + c])));
  const now = colours.map((c) => { const a = new Float32Array(W * H); for (let i = 0; i < a.length; i++) a[i] = made[i * 4 + c]; return a; });
  const ends = old.map((a) => range(a, w, h)), wide = old.map((a) => range(a, w, h, 2)), few = new Float32Array(size);
  for (const a of wide) for (let i = 0; i < size; i++) few[i] = Math.max(few[i], DIRT + NEAR * (a.high[i] - a.low[i]));
  /** How many pixels lie within three steps of each one. */
  const many = around(new Float32Array(size).fill(1), w, h, 3);
  for (let round = 0; round < ROUNDS; round++) {
    const off = old.map((a, c) => {
      // Made small again: each old pixel is the middle of all new ones that lie on it.
      rows.fill(0); less.fill(0);
      const b = now[c];
      for (let y = 0; y < H; y++) for (let k = 0; k < across.part.length; k++) rows[y * w + across.to[k]] += b[y * W + across.from[k]] * across.part[k];
      for (let k = 0; k < down.part.length; k++) for (let x = 0, t = down.to[k] * w, f = down.from[k] * w, n = down.part[k]; x < w; x++) less[t + x] += rows[f + x] * n;
      const all = a.map((n, i) => n - less[i]), broad = around(all, w, h, 3);
      // A colour that is off over a whole patch always counts. Something fine counts when it is more than dirt.
      for (let i = 0; i < size; i++) { broad[i] /= many[i]; all[i] -= broad[i]; }
      return { fine: all, broad };
    });
    for (let i = 0; i < size; i++) {
      const much = Math.max(Math.abs(off[0].fine[i]), Math.abs(off[1].fine[i]), Math.abs(off[2].fine[i])), s = Math.min(1, Math.max(0, (much - few[i]) / (few[i] * 1.2))), part = s * s * (3 - 2 * s);
      if (part) for (let c = 0; c < 3; c++) off[c].broad[i] += off[c].fine[i] * part;
    }
    for (const c of colours) {
      const a = now[c], add = off[c].broad, { low, high } = ends[c];
      for (let y = 0; y < H; y++) {
        const top = v.one[y] * w, under = v.two[y] * w, fy = v.part[y];
        for (let x = 0; x < W; x++) {
          const fx = u.part[x], i = y * W + x, i1 = top + u.one[x], i2 = top + u.two[x], i3 = under + u.one[x], i4 = under + u.two[x], k1 = (1 - fx) * (1 - fy), k2 = fx * (1 - fy), k3 = (1 - fx) * fy, k4 = fx * fy;
          const value = a[i] + add[i1] * k1 + add[i2] * k2 + add[i3] * k3 + add[i4] * k4, least = low[i1] * k1 + low[i2] * k2 + low[i3] * k3 + low[i4] * k4, most = high[i1] * k1 + high[i2] * k2 + high[i3] * k3 + high[i4] * k4;
          a[i] = value < least ? least : value > most ? most : value;
        }
      }
    }
  }
  for (let i = 0; i < W * H; i++) {
    const full = solid ? solid[i * 4 + 3] : 255;
    for (let c = 0; c < 3; c++) out[i * 4 + c] = solid && full < 250 ? solid[i * 4 + c] : now[c][i];
    out[i * 4 + 3] = full;
  }
  return out;
}
/** Which new pixels lie on which old one, and how much of it each of them takes. */
function onto(large: number, few: number) {
  const from: number[] = [], to: number[] = [], part: number[] = [], k = large / few;
  for (let i = 0; i < few; i++) for (let j = Math.floor(i * k); j < (i + 1) * k - 1e-6; j++) { from.push(j); to.push(i); part.push((Math.min((i + 1) * k, j + 1) - Math.max(i * k, j)) / k); }
  return { from: Int32Array.from(from), to: Int32Array.from(to), part: Float32Array.from(part) };
}

/** How much bite a photo gets back, and from how large a step between neighbours on. Below that it is a smooth surface, and its grain stays as quiet as it is. */
const BITE = 0.5, STEP = 10;
/** A photo that was made smaller gets its edges back. Also here no pixel becomes lighter or darker than its neighbours, so nothing glows around a phone. */
export function crisp(p: Uint8ClampedArray, w: number, h: number): void {
  const one = new Float32Array(w * h), old = new Uint8ClampedArray(p);
  // All three colours change alike, so no edge gets a colour of its own.
  /** Where it ends and nothing is behind it, the colours next to it mean nothing. */
  const holes = (i: number) => { for (let v = -w; v <= w; v += w) for (let u = -1; u <= 1; u++) if (old[(i + v + u) * 4 + 3] < 250) return true; return false; };
  for (let i = 0; i < one.length; i++) one[i] = old[i * 4] * 0.3 + old[i * 4 + 1] * 0.59 + old[i * 4 + 2] * 0.11;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, a = one[i - w], b = one[i - 1], c = one[i + 1], d = one[i + w], e = one[i - w - 1], f = one[i - w + 1], g = one[i + w - 1], j = one[i + w + 1];
    const least = Math.min(a, b, c, d, e, f, g, j, one[i]), most = Math.max(a, b, c, d, e, f, g, j, one[i]), much = Math.min(1, Math.max(0, (most - least - STEP) / STEP));
    if (!much || holes(i)) continue;
    const soft = (a + b + c + d) / 8 + (e + f + g + j) / 16 + one[i] / 4, to = Math.min(most, Math.max(least, one[i] + (one[i] - soft) * BITE * much)) - one[i];
    for (let k = 0; k < 3; k++) p[i * 4 + k] = old[i * 4 + k] + to;
  }
}
