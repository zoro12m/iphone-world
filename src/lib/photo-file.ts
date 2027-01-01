import { ApiError } from './api';
import { HEAVIEST } from './photo-size';

export const photoTypes: Record<string, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/avif': 'avif' };

/** How each kind of file starts. What a browser calls a file can be wrong, so the shop looks for itself. */
const starts: Record<string, RegExp> = { webp: /^RIFF.{4}WEBP/s, jpg: /^\xff\xd8\xff/, png: /^\x89PNG/, avif: /^.{4}ftyp(avif|avis|mif1)/s };

/** The photo in a request, once it is sure that it is one. */
export async function photoIn(request: Request): Promise<{ type: string; bytes: ArrayBuffer }> {
  const type = request.headers.get('Content-Type') ?? '';
  if (!photoTypes[type]) throw new ApiError(415, 'photo_type', 'Use a JPG, PNG, WebP or AVIF photo.');
  const bytes = await request.arrayBuffer();
  if (bytes.byteLength > HEAVIEST) throw new ApiError(413, 'photo_size', 'That photo is over 4 MB. Choose a smaller one.');
  if (!starts[photoTypes[type]].test(String.fromCharCode(...new Uint8Array(bytes, 0, Math.min(16, bytes.byteLength))))) throw new ApiError(415, 'photo_type', 'That file is not a photo we can show. Use a JPG, PNG, WebP or AVIF photo.');
  return { type, bytes };
}
