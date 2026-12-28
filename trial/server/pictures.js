import { practice } from './practice.js';

/** Every photo from far away: eight by eight colours. The one that arrives was packed again on its way, so it is never the same file. */
function look(image) {
  const pen = new OffscreenCanvas(64, 64).getContext('2d', { willReadFrequently: true }), sums = new Array(192).fill(0);
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(image, 0, 0, 64, 64);
  const { data } = pen.getImageData(0, 0, 64, 64);
  for (let i = 0; i < data.length; i += 4) for (let c = 0; c < 3; c++) sums[(((i / 4) >> 9) * 8 + (((i / 4) % 64) >> 3)) * 3 + c] += data[i + c] / 64;
  return sums;
}

/** Stands in for Cloudflare Images, which takes backgrounds away. Nothing in the trial reaches the internet, so it only knows the practice photos. */
export const pictures = {
  input: (photo) => ({ transform: () => ({ output: async () => {
    const image = await createImageBitmap(await new Response(photo).blob()), seen = look(image);
    const known = practice.find((p) => p.look.reduce((sum, v, i) => sum + Math.abs(v - seen[i]), 0) / 192 < 12);
    if (!known) throw new Error('This is no practice photo');
    const mask = await createImageBitmap(new Blob([Uint8Array.from(atob(known.mask), (c) => c.charCodeAt(0))], { type: 'image/webp' }));
    const canvas = new OffscreenCanvas(image.width, image.height), pen = canvas.getContext('2d');
    pen.drawImage(image, 0, 0);
    pen.globalCompositeOperation = 'destination-in';
    pen.imageSmoothingQuality = 'high';
    pen.drawImage(mask, 0, 0, image.width, image.height);
    const cut = await canvas.convertToBlob({ type: 'image/webp', quality: 0.92 });
    return { image: () => cut.stream() };
  } }) }),
};
/** What the desk hears about any other photo, so nobody thinks that it does not work. */
export const onlyPractice = 'This trial copy only knows its practice photos, and only whole ones. In the real shop it works with any photo, and with a frame.';
