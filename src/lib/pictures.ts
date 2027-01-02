import { ApiError } from './api';
import { env } from './env';

/** What Cloudflare answers when the 5,000 pictures a month of the free plan are used up. It never costs anything: it stops. */
const USED_UP = 9422;
type How = Parameters<ReturnType<NonNullable<typeof env.IMAGES>['input']>['transform']>[0];

/**
 * A photo with something done to it at Cloudflare Images: its background taken away, or made larger and sharper. Both count as one of the 5,000 free pictures a
 * month. Nothing is kept: the desk looks at it and uploads it like any other photo. When this does not work, the desk goes on with the photo as it is.
 */
export async function pictured(bytes: ArrayBuffer, how: How, quality: number, say: { event: string; off: string; usedUp: string; failed: string }): Promise<Response> {
  if (!env.IMAGES) throw new ApiError(503, `${say.event}_off`, say.off);
  try {
    const made = await env.IMAGES.input(new Blob([bytes]).stream()).transform(how).output({ format: 'image/webp', quality });
    return new Response(made.image(), { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'no-store' } });
  } catch (error) {
    const code = (error as { code?: number }).code;
    console.error(JSON.stringify({ event: `${say.event}_failed`, code, error: String(error) }));
    // What Cloudflare said stays on the server: for src/lib/sharper.ts.
    throw Object.assign(code === USED_UP ? new ApiError(503, `${say.event}_used_up`, say.usedUp) : new ApiError(502, `${say.event}_failed`, say.failed), { detail: `${code ?? ''} ${error}`.trim() });
  }
}
