import { encode } from 'uqr';
import type { ReadResult } from 'zxing-wasm/reader';
import wasm from 'zxing-wasm/reader/zxing_reader.wasm?url';
import { cleanCode, isImei } from '~/lib/codes';

/**
 * Reads barcodes and QR codes with the camera, or from a photo. The reader is ZXing, the same on every phone: Safari has none of its own. It
 * loads the first time somebody scans, from this site. The pictures stay on the device: nothing of them is kept or sent.
 */
type Picture = HTMLVideoElement | ImageBitmap;
const sizeOf = (p: Picture) => ('videoWidth' in p ? { w: p.videoWidth, h: p.videoHeight } : { w: p.width, h: p.height });
const kinds = ['EAN13', 'UPCA', 'EAN8', 'Code128', 'Code39', 'QRCode', 'DataMatrix'] as const;

let ready: Promise<(picture: ImageData) => Promise<ReadResult[]>> | null = null;
const reader = () => (ready ??= import('zxing-wasm/reader').then(async (z) => {
  await z.prepareZXingModule({ overrides: { locateFile: () => wasm }, fireImmediately: true });
  return (picture: ImageData) => z.readBarcodes(picture, { formats: [...kinds], tryHarder: true, tryRotate: true, tryInvert: true, tryDownscale: true, maxNumberOfSymbols: 8 });
}).catch((e) => { ready = null; throw e; }));

const canvas = () => document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
/** The codes in a picture, the one closest to the middle first. A box has several, and the one in the middle is meant. */
async function codesIn(picture: Picture, c: CanvasRenderingContext2D, longest: number): Promise<string[]> {
  const read = await reader(), { w, h } = sizeOf(picture), scale = Math.min(1, longest / Math.max(w, h));
  c.canvas.width = Math.round(w * scale);
  c.canvas.height = Math.round(h * scale);
  c.drawImage(picture, 0, 0, c.canvas.width, c.canvas.height);
  const { width, height } = c.canvas, found = await read(c.getImageData(0, 0, width, height));
  const away = ({ position: at }: ReadResult) => Math.hypot((at.topLeft.x + at.bottomRight.x - width) / 2, (at.topLeft.y + at.bottomRight.y - height) / 2);
  return found.filter((f) => f.isValid).sort((a, b) => away(a) - away(b)).map((f) => cleanCode(f.text)).filter((code) => code.length > 1);
}

/** What a window looks for. On the box of a phone the IMEI is right next to the barcode, and is something else. */
export type Wanted = 'goods' | 'any';
/** A number on the box that says nothing about the goods: the IMEI, or the number of its eSIM. */
const beside = (code: string) => isImei(code) || /^89\d{17,30}$/.test(code);

export class CameraError extends Error {}
/** Why the camera did not start, and what to do about it. */
const why = (name: string) => (
  name === 'NotAllowedError' || name === 'SecurityError' ? 'The camera is blocked for this page. On an iPhone, tap the button left of the address, then Website Settings, then Camera. On Android, tap the sign left of the address, then Permissions.'
  : name === 'NotReadableError' ? 'Another app uses the camera. Close that one and try again.'
  : name === 'NotFoundError' || name === 'OverconstrainedError' ? 'This device has no camera. A hand scanner types into the box below.'
  : 'The camera did not start.');

export interface Eye {
  /** Turns the light of the phone on and off, where the browser lets us. */
  light: ((on: boolean) => void) | null;
}

/** Shows the camera in `video` and calls `onCode` for each code, until `off` says stop. */
export async function watch(video: HTMLVideoElement, off: AbortSignal, wanted: Wanted, onCode: (code: string) => void, onBeside: () => void): Promise<Eye> {
  let stream: MediaStream;
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('', 'NotFoundError');
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
  } catch (e) { throw new CameraError(why((e as Error).name)); }
  const stop = () => { stream.getTracks().forEach((t) => t.stop()); video.srcObject = null; };
  if (off.aborted) { stop(); return { light: null }; }
  off.addEventListener('abort', stop);
  video.srcObject = stream;
  await video.play().catch(() => {});
  const track = stream.getVideoTracks()[0], can = (track.getCapabilities?.() ?? {}) as { torch?: boolean; focusMode?: string[] };
  const ask = (set: object) => track.applyConstraints({ advanced: [set] }).catch(() => {});
  if (can.focusMode?.includes('continuous')) void ask({ focusMode: 'continuous' });
  try { await reader(); } catch { stop(); throw new CameraError('The scanner did not load. Check the connection and try again.'); }

  // A code counts when it was read twice, so a blurry one is never read wrong. The same one counts again once it was out of sight for a moment.
  let last = '', said = '', seen = 0;
  const c = canvas();
  const look = async () => {
    if (off.aborted) return;
    if (video.readyState >= 2 && video.videoWidth) {
      const codes = await codesIn(video, c, 1280).catch(() => [] as string[]);
      if (off.aborted) return;
      const code = wanted === 'goods' ? codes.find((x) => !beside(x)) : codes[0];
      if (code) {
        if (code === said) seen = performance.now();
        else if (code === last) { said = code; seen = performance.now(); onCode(code); }
        last = code;
      } else if (codes.length) onBeside();
      if (said && performance.now() - seen > 900) { said = ''; last = ''; }
    }
    setTimeout(look, 60);
  };
  void look();
  return { light: can.torch ? (on) => void ask({ torch: on }) : null };
}

/** The code in a photo. For where the camera cannot be used live. */
export async function readPhoto(file: Blob, wanted: Wanted): Promise<string | null> {
  const picture = await createImageBitmap(file).catch(() => null);
  if (!picture) return null;
  const c = canvas();
  // Large first, for a small code far away. Then smaller, which takes the grain out of a dark photo.
  for (const longest of [2400, 1200, 600]) {
    const code = (await codesIn(picture, c, longest)).find((x) => !(wanted === 'goods' && beside(x)));
    if (code) return code;
  }
  return null;
}

/** A QR code as a path to draw, one unit for each square. */
export function qrCode(text: string): { size: number; path: string } {
  const { size, data } = encode(text, { ecc: 'M', border: 0 });
  return { size, path: data.flatMap((row, y) => row.flatMap((dark, x) => (dark ? [`M${x} ${y}h1v1h-1z`] : []))).join('') };
}
