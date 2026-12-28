import type { APIContext } from 'astro';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/** Stands in for Cloudflare, which is asked for one thing only. */
const asked = vi.fn();
let broken: { code?: number } | null = null;
const images = {
  input: (photo: ReadableStream) => ({
    transform: (how: object) => ({ output: async (as: object) => {
      asked(how, as, (await new Response(photo).arrayBuffer()).byteLength);
      if (broken) throw Object.assign(new Error('IMAGES_TRANSFORM_ERROR'), broken);
      return { image: () => new Response('cut').body! };
    } }),
  }),
};
const env = { IMAGES: images as unknown };
let staff = true;
vi.mock('~/lib/env', () => ({ env }));
vi.mock('~/lib/api', async () => {
  class ApiError extends Error { constructor(readonly status: number, readonly code: string, message: string) { super(message); } }
  return { ApiError, endpoint: (_: string, work: (ctx: APIContext) => Promise<unknown>) => work };
});
vi.mock('~/lib/staff', async () => { const { ApiError } = await import('~/lib/api'); return { requireStaff: async () => { if (!staff) throw new ApiError(401, 'sign_in', 'Sign in again.'); } }; });
const { POST } = await import('../../src/pages/api/staff/cutout');

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 0]);
const post = (data: Uint8Array<ArrayBuffer> = png, type = 'image/png') => POST({ request: new Request('https://shop.test/api/staff/cutout', { method: 'POST', headers: { 'Content-Type': type }, body: data }) } as APIContext);
const said = vi.spyOn(console, 'error').mockImplementation(() => {});

beforeEach(() => { asked.mockClear(); said.mockClear(); broken = null; staff = true; env.IMAGES = images; });

describe('taking a background away', () => {
  it('asks for the thing in front only, and keeps the answer nowhere', async () => {
    const res = await post();
    expect(asked).toHaveBeenCalledExactlyOnceWith({ segment: 'foreground' }, { format: 'image/webp', quality: 92 }, png.length);
    expect([res.status, res.headers.get('Content-Type'), res.headers.get('Cache-Control'), await res.text()]).toEqual([200, 'image/webp', 'no-store', 'cut']);
  });

  it('is for staff, and for photos', async () => {
    await expect(post(png, 'text/html')).rejects.toMatchObject({ status: 415 });
    await expect(post(new Uint8Array([1, 2, 3]))).rejects.toMatchObject({ status: 415, code: 'photo_type' });
    await expect(post(new Uint8Array(4_000_001))).rejects.toMatchObject({ status: 413 });
    staff = false;
    await expect(post()).rejects.toMatchObject({ status: 401 });
    expect(asked).not.toHaveBeenCalled();
  });

  it('says when the free ones of the month are used up, and when it did not work', async () => {
    broken = { code: 9422 };
    await expect(post()).rejects.toMatchObject({ status: 503, code: 'cutout_used_up' });
    broken = { code: 9523 };
    await expect(post()).rejects.toMatchObject({ status: 502, code: 'cutout_failed' });
    expect(said).toHaveBeenCalledTimes(2);
    env.IMAGES = undefined;
    await expect(post()).rejects.toMatchObject({ status: 503, code: 'cutout_off' });
  });
});
