import { SendError } from './send';

/** A photo over this many bytes has far more pixels than the shop shows. Opening it whole can be too much for a phone, so the reader makes it smaller first. */
const HEAVY = 10_000_000;
export interface Opened { image: ImageBitmap; file: Blob }

/** The photo as a JPEG, made by the reader for files the browser cannot open: photo-reader.worker.ts. It loads the first time it is needed. */
function readable(file: Blob): Promise<Blob | null> {
  return new Promise((done) => {
    const reader = new Worker(new URL('./photo-reader.worker.ts', import.meta.url), { type: 'module' });
    const end = (answer: Blob | string | null) => { clearTimeout(late); reader.terminate(); done(answer instanceof Blob ? answer : null); };
    const late = setTimeout(() => end(null), 90_000);
    reader.onmessage = (e: MessageEvent<Blob | string>) => end(e.data);
    reader.onerror = () => end(null);
    reader.postMessage(file);
  });
}

/** A picture of a kind that only shows on a page, like an SVG: what it looks like there, on white. */
async function shown(file: Blob): Promise<Blob | null> {
  const img = new Image(), here = URL.createObjectURL(file);
  try {
    img.src = here;
    await img.decode();
    const w = img.naturalWidth || 1200, h = img.naturalHeight || 1200, by = file.type === 'image/svg+xml' ? 1600 / Math.max(w, h) : Math.min(1, 4096 / Math.max(w, h));
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w * by)), height: Math.max(1, Math.round(h * by)) }), pen = canvas.getContext('2d')!;
    pen.fillStyle = '#fff';
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise((done) => canvas.toBlob(done, 'image/jpeg', 0.95));
  } catch { return null; } finally { URL.revokeObjectURL(here); }
}

/** What a file is, in the words of the message when it cannot be opened. */
const kind = (file: Blob) => [file.type || (file instanceof File && file.name.includes('.') ? file.name.split('.').pop() : '') || 'unknown kind', `${(file.size / 1e6).toFixed(1)} MB`].join(', ');

/** Opens a photo of any phone. `file` is one that every browser can open again: the photo itself, or a JPEG of it. */
export async function openPhoto(file: Blob): Promise<Opened> {
  const open = (blob: Blob | null) => (blob ? createImageBitmap(blob).then((image) => ({ image, file: blob }), () => null) : null);
  const itself = () => open(file), other = async () => open(await readable(file));
  const opened = (file.size > HEAVY ? await other() ?? await itself() : await itself() ?? await other()) ?? await open(await shown(file));
  if (opened) return opened;
  // A photo that lies in the cloud of the phone, or was moved in the meantime: there is a name, and nothing behind it.
  const there = await file.slice(0, 12).arrayBuffer().then((b) => b.byteLength > 0, () => false);
  throw new SendError(there ? `This file could not be opened as a photo (${kind(file)}). Try again, or take the photo again with the camera of the phone.`
    : 'The phone did not hand over this photo. Open it in your gallery first, so it is on the phone, and add it again.', 'photo');
}
