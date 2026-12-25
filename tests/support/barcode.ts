import type { Page } from '@playwright/test';
import { encode } from 'uqr';

const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const turned = (s: string) => [...s].map((b) => (b === '1' ? '0' : '1')).join('');
const R = L.map(turned), G = R.map((s) => [...s].reverse().join(''));
const side = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

/** A barcode that no maker uses: they start with 2, which is kept for shops. */
export function madeUpBarcode() {
  const digits = `2${String(Math.floor(Math.random() * 1e11)).padStart(11, '0')}`;
  const sum = [...digits].reduce((n, d, i) => n + Number(d) * (i % 2 ? 3 : 1), 0);
  return `${digits}${(10 - (sum % 10)) % 10}`;
}
/** The black and white of an EAN barcode, or of a QR code for everything else, line by line. */
function drawingOf(text: string): string[] {
  if (/^\d{12,13}$/.test(text)) {
    const [first, ...d] = [...text.padStart(13, '0')].map(Number);
    return [`101${d.slice(0, 6).map((n, i) => (side[first][i] === 'L' ? L : G)[n]).join('')}01010${d.slice(6).map((n) => R[n]).join('')}101`];
  }
  return encode(text, { ecc: 'M', border: 0 }).data.map((row) => row.map((dark) => (dark ? '1' : '0')).join(''));
}

/** In the page: paints the code in the middle of a grey picture, like a box in front of a camera. */
const paint = (drawing: string[]) => {
  const at = window as unknown as { __eye?: HTMLCanvasElement };
  const canvas = (at.__eye ??= Object.assign(document.createElement('canvas'), { width: 1280, height: 960 }));
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#8d8f8c'; c.fillRect(0, 0, 1280, 960);
  if (!drawing.length) return canvas;
  const bars = drawing.length === 1, one = Math.floor((bars ? 760 : 460) / drawing[0].length), w = one * drawing[0].length, h = bars ? 260 : w;
  c.fillStyle = '#f7f7f5'; c.fillRect(640 - w / 2 - 60, 480 - h / 2 - 50, w + 120, h + 100);
  c.fillStyle = '#161616';
  drawing.forEach((line, y) => [...line].forEach((b, x) => { if (b === '1') c.fillRect(640 - w / 2 + x * one, 480 - h / 2 + (bars ? 0 : y * one), one, bars ? h : one); }));
  return canvas;
};

/** A camera for the page, that sees what the test holds in front of it. */
export async function fakeCamera(page: Page) {
  await page.addInitScript(`(() => {
    const paint = ${paint.toString()};
    window.__paint = paint;
    navigator.mediaDevices.getUserMedia = async () => { const canvas = paint([]); const stream = canvas.captureStream(15); const tick = setInterval(() => { const c = canvas.getContext('2d'); c.fillRect(0, 0, 1, 1); if (!stream.active) clearInterval(tick); }, 60); window.__stream = stream; return stream; };
  })()`);
  return {
    show: (text: string | null) => page.evaluate((d) => { (window as unknown as { __paint(d: string[]): void }).__paint(d); }, text === null ? [] : drawingOf(text)),
    /** Whether the light of the camera is on. */
    running: () => page.evaluate(() => (window as unknown as { __stream?: MediaStream }).__stream?.getTracks().some((t) => t.readyState === 'live') ?? false),
  };
}

/** A photo of a code, as a file. */
export async function photoOf(page: Page, text: string) {
  const url = await page.evaluate(`(${paint.toString()})(${JSON.stringify(drawingOf(text))}).toDataURL('image/png')`) as string;
  return { name: 'code.png', mimeType: 'image/png', buffer: Buffer.from(url.split(',')[1], 'base64') };
}
