import { engine, env, fused, ready, setBackend, tensor1d, tensor3d, tensor4d, type Tensor1D, type Tensor3D, type Tensor4D } from '@tensorflow/tfjs-core';
import { setWasmPaths } from '@tensorflow/tfjs-backend-wasm';
import plain from '@tensorflow/tfjs-backend-wasm/dist/tfjs-backend-wasm.wasm?url';
import simd from '@tensorflow/tfjs-backend-wasm/dist/tfjs-backend-wasm-simd.wasm?url';
import '@tensorflow/tfjs-backend-webgl';
import numbers from '~/data/sharp.bin?url';
import { AROUND, BY, SIDE, type Piece, type Where } from '~/lib/sharp';

/**
 * Draws the pixels a small photo never had. The network is Real-ESRGAN "general x4 v3" (BSD-3, public/licences/real-esrgan.txt, and TensorFlow.js next to it): 34 layers that have learned
 * from many photos what was there before one was made small and saved as a JPEG. It runs in the browser of the desk: no photo leaves the device for it, it
 * costs nothing, and there is no number of photos a month. Whatever it draws goes through `trueTo` before anybody sees it.
 */
const LAYERS = 33, WIDE = 64;
interface Layer { w: Tensor4D; b: Tensor1D; bend: Tensor3D | null }

/** Each number of the network has 16 bits. */
function full(half: Uint16Array): Float32Array {
  return Float32Array.from(half, (h) => { const e = (h >> 10) & 31, m = h & 1023; return (h & 0x8000 ? -1 : 1) * (e ? 2 ** (e - 15) * (1 + m / 1024) : 2 ** -14 * (m / 1024)); });
}
function layersOf(all: Float32Array): Layer[] {
  let at = 0;
  const take = (n: number) => all.subarray(at, at += n);
  return Array.from({ length: LAYERS + 1 }, (_, i) => {
    const from = i ? WIDE : 3, to = i < LAYERS ? WIDE : 3 * BY * BY;
    return { w: tensor4d(take(9 * from * to), [3, 3, from, to]), b: tensor1d(take(to)), bend: i < LAYERS ? tensor3d(take(WIDE), [1, 1, WIDE]) : null };
  });
}
const PRETENDS = /swiftshader|llvmpipe|software|basic render/i;
/** Whether this device has a graphics chip a page may use, in the older and in the newer way. One the computer only pretends to have is slower than going without. */
function hasChip(): boolean {
  try {
    const gl = new OffscreenCanvas(1, 1).getContext('webgl2', { failIfMajorPerformanceCaveat: true }), named = gl?.getExtension('WEBGL_debug_renderer_info');
    return Boolean(gl) && !PRETENDS.test(String(gl!.getParameter(named ? named.UNMASKED_RENDERER_WEBGL : gl!.RENDERER)));
  } catch { return false; }
}
async function hasNewer(): Promise<boolean> {
  try {
    const { gpu } = navigator as unknown as { gpu?: { requestAdapter(): Promise<{ info?: { architecture: string; description: string } } | null> } }, chip = await gpu?.requestAdapter();
    return Boolean(chip) && !PRETENDS.test(`${chip!.info?.architecture} ${chip!.info?.description}`);
  } catch { return false; }
}

/** 48 numbers for each pixel: what has to be added to it for each of the 16 that take its place, in each of the three colours. */
async function run(layers: Layer[], rgb: Float32Array, w: number, h: number): Promise<Float32Array> {
  const out = engine().tidy(() => layers.reduce<Tensor4D>((x, { w: filter, b: bias, bend }) => fused.conv2d({ x, filter, strides: 1, pad: 'same', bias, ...(bend && { activation: 'prelu' as const, preluActivationWeights: bend }) }), tensor4d(rgb, [1, h, w, 3])));
  try { return await out.data() as Float32Array; } finally { out.dispose(); }
}

let layers: Layer[] = [];
/** A made-up picture to try a chip with. */
const probe = (side: number) => Float32Array.from({ length: side * side * 3 }, (_, i) => 0.5 + 0.5 * Math.sin(i * 0.37) * Math.cos(Math.floor(i / 72) * 0.61));
/** A piece in less than this many milliseconds is quick enough to look no further. */
const QUICK = 350;
/** A way that says nothing for this long is not taken. */
const PATIENCE = 15_000;
const soon = <T>(what: Promise<T>): Promise<T> => Promise.race([what, new Promise<T>((_, no) => { setTimeout(() => no(new Error('It took too long')), PATIENCE); })]);
/**
 * Gets ready. True when the graphics chip does the work, once it has shown that it gets the same as the processor does: chips of phones can be too rough for this. Of its two ways the newer one
 * (WebGPU) is mostly two or three times as quick, and not on every phone. So both are tried, and the quicker one stays.
 */
export async function open(chip: boolean): Promise<boolean> {
  const older = chip && hasChip(), newer = chip && await hasNewer();
  if (chip && !older && !newer) return false;
  const bytes = await fetch(numbers).then((r) => { if (!r.ok) throw new Error('The network did not load'); return r.arrayBuffer(); }), all = full(new Uint16Array(bytes));
  setWasmPaths({ 'tfjs-backend-wasm.wasm': plain, 'tfjs-backend-wasm-simd.wasm': simd, 'tfjs-backend-wasm-threaded-simd.wasm': simd });
  if (!(await setBackend('wasm'))) throw new Error('This browser cannot do it');
  await ready();
  layers = layersOf(all);
  if (!chip) return true;
  const small = probe(24), want = await run(layers, small, 24, 24), side = SIDE + AROUND * 2, large = probe(side);
  let best: { name: string; layers: Layer[]; ms: number } | null = null;
  for (const name of [...(newer ? ['webgpu'] : []), ...(older ? ['webgl'] : [])]) {
    if (best && best.ms < QUICK) break;
    try {
      if (name === 'webgpu') {
        await import('@tensorflow/tfjs-backend-webgpu');
        env().set('WEBGPU_CPU_FORWARD', false);
        // A few layers at a time, so the screen gets its turn in between.
        env().set('WEBGPU_DEFERRED_SUBMIT_BATCH_SIZE', 4);
      } else env().set('WEBGL_CPU_FORWARD', false);
      if (!(await soon(setBackend(name)))) continue;
      const mine = layersOf(all), got = await soon(run(mine, small, 24, 24));
      if (!got.every((n, i) => Math.abs(n - want[i]) < 0.02)) continue;
      // The first one is slow, because everything is made for its size then.
      await soon(run(mine, large, side, side));
      const from = performance.now();
      await soon(run(mine, large, side, side));
      const ms = performance.now() - from;
      if (!best || ms < best.ms) best = { name, layers: mine, ms };
    } catch (error) { console.warn('sharp', name, String(error)); }
  }
  if (!best || !(await setBackend(best.name))) return false;
  ({ layers } = best);
  return true;
}

/** One piece of a photo, `k` times as large: four, or two when the photo needs no more. Only the three colours: what is seen through counts as white. */
export async function draw(p: Uint8ClampedArray, w: number, h: number, { left, top, wide, high, room, tall }: Where, k: 2 | 4): Promise<Piece> {
  const tw = room + AROUND * 2, th = tall + AROUND * 2, rgb = new Float32Array(tw * th * 3);
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    // Past the edge of the photo, the edge goes on.
    const i = (Math.min(h - 1, Math.max(0, top + y - AROUND)) * w + Math.min(w - 1, Math.max(0, left + x - AROUND))) * 4, solid = p[i + 3] / 255;
    for (let c = 0; c < 3; c++) rgb[(y * tw + x) * 3 + c] = (p[i + c] / 255) * solid + 1 - solid;
  }
  const add = await run(layers, rgb, tw, th), line = wide * k * 3, out = new Uint8ClampedArray(line * high * k), step = BY / k;
  let off = 0;
  for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) {
    const i = (y + AROUND) * tw + x + AROUND;
    for (let c = 0; c < 3; c++) { let all = 0; for (let b = 0; b < BY * BY; b++) all += add[i * 48 + c * 16 + b]; off += Math.abs(all) / 16; }
    for (let c = 0; c < 3; c++) for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
      let sum = 0;
      for (let b = 0; b < step; b++) for (let a = 0; a < step; a++) sum += Math.min(1, Math.max(0, rgb[i * 3 + c] + add[i * 48 + c * 16 + (v * step + b) * BY + u * step + a]));
      out[(y * k + v) * line + (x * k + u) * 3 + c] = (sum / (step * step)) * 255;
    }
  }
  // What takes the place of a pixel has its colour, taken together. A chip that gives up in the middle of its work says nothing and hands over something else.
  if (!(off / (wide * high * 3) < 0.08)) throw new Error('This is not the photo');
  return { left, top, wide, high, rgb: out };
}
