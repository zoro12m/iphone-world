/** The pieces a photo is cut into for the network that makes it larger and sharper: src/client/sharp-net.ts. Here is what can be worked out without it. */

/** The network draws four pixels in each direction for every one. It sees `AROUND` pixels around the piece it works on, so no seam is left between two. */
export const BY = 4, AROUND = 16;
/** How long the side of a piece is at most. Larger ones would be a little quicker in all, and then the chip of a phone has no time for the screen in between. */
export const SIDE = 176;
/** Where a piece lies. All have the same `room`, so the chip gets ready only once. What sticks out over the photo is left away: `wide` and `high` are what counts. */
export interface Where { left: number; top: number; wide: number; high: number; room: number; tall: number }
/** One that is done: its three colours, line by line, two or four times as large. */
export interface Piece { left: number; top: number; wide: number; high: number; rgb: Uint8ClampedArray }

export function pieces(w: number, h: number): Where[] {
  const columns = Math.ceil(w / SIDE), rows = Math.ceil(h / SIDE), room = Math.ceil(w / columns), tall = Math.ceil(h / rows);
  return Array.from({ length: rows * columns }, (_, i) => {
    const left = (i % columns) * room, top = Math.floor(i / columns) * tall;
    return { left, top, wide: Math.min(room, w - left), high: Math.min(tall, h - top), room, tall };
  }).filter((p) => p.wide > 0 && p.high > 0);
}

/** From how large a step between neighbours on there is something to draw: a letter, an edge, a scratch. A plain surface gets nothing from the network, and looks the same without. */
const STEP = 10;
/** Whether there is anything to see on a piece. What is seen through counts as white. */
export function worth(p: Uint8ClampedArray, w: number, h: number, { left, top, wide, high }: Where): boolean {
  const light = (x: number, y: number) => { const i = (y * w + x) * 4; return (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) * (p[i + 3] / 255) + 255 - p[i + 3]; }, enough = Math.max(6, wide * high * 0.0003);
  let n = 0;
  // A little further than the piece, so no line that only just begins in it is missed.
  for (let y = Math.max(0, top - 2); y < Math.min(h - 1, top + high + 2); y++) for (let x = Math.max(0, left - 2); x < Math.min(w - 1, left + wide + 2); x++) { const a = light(x, y); if (Math.max(Math.abs(a - light(x + 1, y)), Math.abs(a - light(x, y + 1))) > STEP && ++n > enough) return true; }
  return false;
}

/** Which new pixels lie on which old one, and how much of it each of them takes: for making something smaller. */
export function onto(large: number, few: number) {
  const from: number[] = [], to: number[] = [], part: number[] = [], k = large / few;
  for (let i = 0; i < few; i++) for (let j = Math.floor(i * k); j < (i + 1) * k - 1e-6; j++) { from.push(j); to.push(i); part.push((Math.min((i + 1) * k, j + 1) - Math.max(i * k, j)) / k); }
  return { from: Int32Array.from(from), to: Int32Array.from(to), part: Float32Array.from(part) };
}

/** All pieces as one picture of `W` by `H`. They are `k` times as large as the photo they come from, which was `w` by `h`. `under` is what shows where no piece is. */
export function joined(all: Piece[], k: number, w: number, h: number, W: number, H: number, under?: Uint8ClampedArray): Uint8ClampedArray {
  const across = onto(w * k, W), down = onto(h * k, H), sums = new Float32Array(W * H * 3), there = new Float32Array(W * H);
  // For each line and each column of the large one, the pixels of the picture it goes into.
  const goes = ({ from, to, part }: ReturnType<typeof onto>, n: number) => { const list: [number, number][][] = Array.from({ length: n }, () => []); from.forEach((f, i) => list[f].push([to[i], part[i]])); return list; };
  const columns = goes(across, w * k), lines = goes(down, h * k);
  for (const { left, top, wide, high, rgb } of all) for (let y = 0; y < high * k; y++) for (const [Y, tall] of lines[top * k + y]) for (let x = 0; x < wide * k; x++) {
    const i = (y * wide * k + x) * 3;
    for (const [X, broad] of columns[left * k + x]) { const o = (Y * W + X) * 3, n = tall * broad; there[Y * W + X] += n; sums[o] += rgb[i] * n; sums[o + 1] += rgb[i + 1] * n; sums[o + 2] += rgb[i + 2] * n; }
  }
  const out = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) { const left = Math.max(0, 1 - there[i]); for (let c = 0; c < 3; c++) out[i * 4 + c] = sums[i * 3 + c] + (under && left > 0.001 ? under[i * 4 + c] * left : 0); out[i * 4 + 3] = 255; }
  return out;
}
