import { around, type Pixels } from './cutout';

/**
 * A photo that came small, for example one somebody sent in a chat, made large enough for the shop. A browser that stretches it on the page mixes only the
 * two pixels next to each other, and that is what looks blurry. Here each new pixel is worked out from the 36 around it, and the edges get back
 * what stretching took from them. Nothing is made up: no pixel becomes lighter or darker than the ones it came from, so no writing and no scratch
 * appears that was not there. It cannot bring back what the small photo never had, and the desk says so.
 */
/** How long the longer side of a photo should be, for a picture of 600 pixels on a screen with two dots for each. */
const ROOMY = 1200;
/** More than three times as large only spreads the same few pixels, and less than a third more is not worth it. */
const MOST = 3, WORTH = 1.3;
export function growth(w: number, h: number): number {
  const by = Math.min(MOST, ROOMY / Math.max(w, h));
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

/** How much of what an edge lost it gets back. */
const EDGE = 0.55;

export function enlarge(p: Pixels, w: number, h: number, W: number, H: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(W * H * 4), across = plan(w, W), down = plan(h, H), r = Math.max(1, Math.round(W / w));
  let seen = false;
  for (let i = 3; i < p.length && !seen; i += 4) seen = p[i] < 255;
  const old = new Float32Array(w * h), low = new Float32Array(w * h), high = new Float32Array(w * h), rows = new Float32Array(W * h), made = new Float32Array(W * H);
  // How solid it is comes first: where it is seen through, a colour counts only as much as there is of it.
  for (const c of seen ? [3, 0, 1, 2] : [0, 1, 2]) {
    for (let i = 0; i < old.length; i++) old[i] = c < 3 && seen ? (p[i * 4 + c] * p[i * 4 + 3]) / 255 : p[i * 4 + c];
    // The darkest and the lightest around each old pixel: nothing new goes past them.
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let least = 255, most = 0;
      for (let v = Math.max(0, y - 1); v <= Math.min(h - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(w - 1, x + 1); u++) { const n = old[v * w + u]; if (n < least) least = n; if (n > most) most = n; }
      low[y * w + x] = least; high[y * w + x] = most;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { let sum = 0; for (let k = x * 6, e = k + 6; k < e; k++) sum += old[y * w + across.at[k]] * across.part[k]; rows[y * W + x] = sum; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let sum = 0; for (let k = y * 6, e = k + 6; k < e; k++) sum += rows[down.at[k] * W + x] * down.part[k]; made[y * W + x] = sum; }
    const soft = around(made, W, H, r);
    for (let y = 0; y < H; y++) {
      // What is allowed changes as gently as the picture does. In steps, a slanted line would get stairs.
      const v = Math.min(h - 1, Math.max(0, (y + 0.5) * (h / H) - 0.5)), y0 = Math.floor(v), y1 = Math.min(h - 1, y0 + 1), fy = v - y0, tall = Math.min(H - 1, y + r) - Math.max(0, y - r) + 1;
      for (let x = 0; x < W; x++) {
        const u = Math.min(w - 1, Math.max(0, (x + 0.5) * (w / W) - 0.5)), x0 = Math.floor(u), x1 = Math.min(w - 1, x0 + 1), fx = u - x0;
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
