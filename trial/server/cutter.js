/**
 * Takes the background of a photo away right here in the browser, so any photo works in the trial and none leaves the device. The model is the
 * small U²-Net by Xuebin Qin and others (Apache 2.0). Cloudflare runs a much larger one in the real shop, so edges are finer there.
 */
import * as ort from 'onnxruntime-web/wasm';

/** The model looks at a photo of this size, and says for every point how much of it is the product. */
const LOOK = 320, MEAN = [0.485, 0.456, 0.406], SPREAD = [0.229, 0.224, 0.225];
/** How fine the edge is worked out. */
const FINE = 1200;

export async function cutter({ engine, model }) {
  // One thread: a page like this may not share its memory between several.
  Object.assign(ort.env.wasm, { wasmBinary: engine, numThreads: 1, proxy: false });
  ort.env.logLevel = 'error';
  const session = await ort.InferenceSession.create(model, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });

  const board = (w, h) => { const pen = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true }); pen.imageSmoothingQuality = 'high'; return pen; };
  /** Where the product is in one part of the photo, from 0 to 1. */
  async function look(image, { x, y, w, h }) {
    const pen = board(LOOK, LOOK), size = LOOK * LOOK, seen = new Float32Array(3 * size);
    pen.drawImage(image, x, y, w, h, 0, 0, LOOK, LOOK);
    const { data } = pen.getImageData(0, 0, LOOK, LOOK);
    let most = 1;
    for (let i = 0; i < data.length; i++) if (i % 4 < 3 && data[i] > most) most = data[i];
    for (let i = 0; i < size; i++) for (let c = 0; c < 3; c++) seen[c * size + i] = (data[i * 4 + c] / most - MEAN[c]) / SPREAD[c];
    const out = (await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', seen, [1, 3, LOOK, LOOK]) }))[session.outputNames[0]].data;
    let low = Infinity, high = -Infinity;
    for (const v of out) { low = Math.min(low, v); high = Math.max(high, v); }
    return Float32Array.from(out, (v) => (v - low) / (high - low || 1));
  }

  return async function cut(photo) {
    const image = await createImageBitmap(photo), { width: W, height: H } = image;
    // The first look says where the product is. The second one looks only there, so its edge gets as many points as there are.
    const first = await look(image, { x: 0, y: 0, w: W, h: H });
    let l = LOOK, r = 0, t = LOOK, b = 0;
    first.forEach((v, i) => { if (v > 0.5) { const x = i % LOOK, y = Math.floor(i / LOOK); l = Math.min(l, x); r = Math.max(r, x + 1); t = Math.min(t, y); b = Math.max(b, y + 1); } });
    const room = 0.1 * Math.max(((r - l) * W) / LOOK, ((b - t) * H) / LOOK), left = Math.max(0, Math.floor((l * W) / LOOK - room)), top = Math.max(0, Math.floor((t * H) / LOOK - room));
    const part = { x: left, y: top, w: Math.min(W, Math.ceil((r * W) / LOOK + room)) - left, h: Math.min(H, Math.ceil((b * H) / LOOK + room)) - top };
    const second = await look(image, part);

    // The edge follows the colours of the photo itself, which is much sharper than what the model saw.
    const scale = Math.min(1, FINE / Math.max(part.w, part.h)), w = Math.max(1, Math.round(part.w * scale)), h = Math.max(1, Math.round(part.h * scale));
    const small = board(LOOK, LOOK), grey = small.createImageData(LOOK, LOOK);
    second.forEach((v, i) => { grey.data[i * 4] = v * 255; grey.data[i * 4 + 3] = 255; });
    small.putImageData(grey, 0, 0);
    const fine = board(w, h);
    fine.drawImage(small.canvas, 0, 0, w, h);
    const soft = fine.getImageData(0, 0, w, h).data;
    fine.drawImage(image, part.x, part.y, part.w, part.h, 0, 0, w, h);
    const edge = follow(fine.getImageData(0, 0, w, h).data, soft, w, h, Math.max(3, Math.round((Math.max(w, h) / LOOK) * 2)));
    const mask = fine.createImageData(w, h);
    edge.forEach((v, i) => { mask.data[i * 4 + 3] = 255 * Math.min(1, Math.max(0, (v - 0.15) / 0.7)); });
    fine.putImageData(mask, 0, 0);

    const pen = board(W, H);
    pen.drawImage(fine.canvas, part.x, part.y, part.w, part.h);
    pen.globalCompositeOperation = 'source-in';
    pen.drawImage(image, 0, 0);
    image.close();
    return pen.canvas.convertToBlob({ type: 'image/webp', quality: 0.92 });
  };
}

/** The guided filter of He, Sun and Tang: a rough mask takes over the edges of the colours below it. */
function follow(rgb, rough, w, h, r) {
  const n = w * h, map = (f) => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = f(i); return a; };
  /** The average around every point. */
  const around = (a) => {
    const across = new Float32Array(n), out = new Float32Array(n);
    const line = (from, to, start, step, count) => {
      let sum = 0;
      for (let i = 0; i < Math.min(r, count); i++) sum += from[start + i * step];
      for (let i = 0; i < count; i++) {
        if (i + r < count) sum += from[start + (i + r) * step];
        if (i - r > 0) sum -= from[start + (i - r - 1) * step];
        to[start + i * step] = sum / (Math.min(count - 1, i + r) - Math.max(0, i - r) + 1);
      }
    };
    for (let y = 0; y < h; y++) line(a, across, y * w, 1, w);
    for (let x = 0; x < w; x++) line(across, out, x, w, h);
    return out;
  };
  const p = map((i) => rough[i * 4] / 255), I = [0, 1, 2].map((c) => map((i) => rgb[i * 4 + c] / 255));
  const mp = around(p), mI = I.map(around), mIp = I.map((a) => around(map((i) => a[i] * p[i])));
  const pairs = [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [2, 2]], mII = pairs.map(([a, b]) => around(map((i) => I[a][i] * I[b][i])));
  const A = I.map(() => new Float32Array(n)), B = new Float32Array(n), eps = 1e-4;
  for (let i = 0; i < n; i++) {
    const [R, G, V] = [mI[0][i], mI[1][i], mI[2][i]], m = mp[i];
    const a = mII[0][i] - R * R + eps, b = mII[1][i] - R * G, c = mII[2][i] - R * V, d = mII[3][i] - G * G + eps, e = mII[4][i] - G * V, f = mII[5][i] - V * V + eps;
    const x = mIp[0][i] - R * m, y = mIp[1][i] - G * m, z = mIp[2][i] - V * m;
    const c0 = d * f - e * e, c1 = c * e - b * f, c2 = b * e - c * d, det = a * c0 + b * c1 + c * c2;
    A[0][i] = (c0 * x + c1 * y + c2 * z) / det;
    A[1][i] = (c1 * x + (a * f - c * c) * y + (b * c - a * e) * z) / det;
    A[2][i] = (c2 * x + (b * c - a * e) * y + (a * d - b * b) * z) / det;
    B[i] = m - A[0][i] * R - A[1][i] * G - A[2][i] * V;
  }
  const mA = A.map(around), mB = around(B);
  return map((i) => mA[0][i] * I[0][i] + mA[1][i] * I[1][i] + mA[2][i] * I[2][i] + mB[i]);
}
