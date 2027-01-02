/** The pieces a photo is cut into for the network that makes it larger and sharper: src/client/sharp-net.ts. Here is what can be worked out without it. */

/** The network draws four pixels in each direction for every one. It sees `AROUND` pixels around the piece it works on, so no seam is left between two. */
export const BY = 4, AROUND = 16;
/** How long the side of a piece is at most. */
const SIDE = 224;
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

/** Which new pixels lie on which old one, and how much of it each of them takes: for making something smaller. */
export function onto(large: number, few: number) {
  const from: number[] = [], to: number[] = [], part: number[] = [], k = large / few;
  for (let i = 0; i < few; i++) for (let j = Math.floor(i * k); j < (i + 1) * k - 1e-6; j++) { from.push(j); to.push(i); part.push((Math.min((i + 1) * k, j + 1) - Math.max(i * k, j)) / k); }
  return { from: Int32Array.from(from), to: Int32Array.from(to), part: Float32Array.from(part) };
}

/** All pieces as one picture of `W` by `H`. They are `k` times as large as the photo they come from, which was `w` by `h`. */
export function joined(all: Piece[], k: number, w: number, h: number, W: number, H: number): Uint8ClampedArray {
  const across = onto(w * k, W), down = onto(h * k, H), sums = new Float32Array(W * H * 3);
  // For each line and each column of the large one, the pixels of the picture it goes into.
  const goes = ({ from, to, part }: ReturnType<typeof onto>, n: number) => { const list: [number, number][][] = Array.from({ length: n }, () => []); from.forEach((f, i) => list[f].push([to[i], part[i]])); return list; };
  const columns = goes(across, w * k), lines = goes(down, h * k);
  for (const { left, top, wide, high, rgb } of all) for (let y = 0; y < high * k; y++) for (const [Y, tall] of lines[top * k + y]) for (let x = 0; x < wide * k; x++) {
    const i = (y * wide * k + x) * 3;
    for (const [X, broad] of columns[left * k + x]) { const o = (Y * W + X) * 3, n = tall * broad; sums[o] += rgb[i] * n; sums[o + 1] += rgb[i + 1] * n; sums[o + 2] += rgb[i + 2] * n; }
  }
  const out = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) { for (let c = 0; c < 3; c++) out[i * 4 + c] = sums[i * 3 + c]; out[i * 4 + 3] = 255; }
  return out;
}
