import { SendError } from './send';

/** A film ready for the shop: small, and with a still picture of itself. */
export interface Film { video: Blob; still: Blob; width: number; height: number; notes: string[] }

export const wrong = (message: string) => new SendError(message, 'video');

/** Only somebody who chooses a film needs what makes it small, so the desk does not wait for that, and the Worker does not carry it at all. */
export const makeFilm = async (file: File, tell: (part: number) => void, off: AbortSignal): Promise<Film> =>
  (await (import.meta.env.SSR ? Promise.reject<never>() : import('./film-maker')).catch(() => { throw wrong('No connection. Check your internet, then try again.'); })).makeFilm(file, tell, off);

/** Sends a film to the shop, and says where it shows. The still picture goes first: the name of the film promises that it is there. */
export async function keep({ video, still, width, height }: Film): Promise<string> {
  const id = crypto.randomUUID();
  const put = async (body: Blob, end: string) => {
    const res = await fetch(`/api/staff/video?name=${id}-${width}x${height}.${end}`, { method: 'POST', headers: { 'Content-Type': body.type }, body }).catch(() => null);
    const result = (await res?.json().catch(() => null)) as { url?: string; message?: string } | null;
    if (!res?.ok || !result?.url) throw wrong(result?.message ?? 'The video did not upload. Check your internet, then try again.');
    return result.url;
  };
  await put(still, 'jpg');
  return put(video, 'mp4');
}
