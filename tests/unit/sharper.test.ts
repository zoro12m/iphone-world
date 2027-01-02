import { beforeEach, describe, expect, it, vi } from 'vitest';

const kept = new Map<string, unknown>();
let broken: { code?: number } | null = null;
const asked = vi.fn();
const env: Record<string, unknown> = {
  BACKUPS: { get: async (key: string) => (kept.has(key) ? JSON.parse(String(kept.get(key))) : null), put: async (key: string, value: unknown) => { kept.set(key, value); } },
  ASSETS: { fetch: async (r: Request) => { asked(new URL(r.url).pathname); return new Response('small'); } },
  IMAGES: { input: () => ({ transform: (how: object) => ({ output: async () => { asked(how); if (broken) throw Object.assign(new Error('IMAGES_TRANSFORM_ERROR'), broken); return { image: () => new Response('large').body! }; } }) }) },
};
vi.mock('~/lib/env', () => ({ env }));
vi.mock('~/lib/api', () => ({ ApiError: class extends Error { constructor(readonly status: number, readonly code: string, message: string) { super(message); } } }));
vi.spyOn(console, 'error').mockImplementation(() => {});
const { lastTried, trySharper } = await import('../../src/lib/sharper');

const noon = Date.parse('2027-01-02T12:00:00Z'), HOUR = 3_600_000;
beforeEach(() => { kept.clear(); asked.mockClear(); broken = null; });

describe('the shop tries by itself whether small photos become sharp', () => {
  it('with a photo of its own, once a day, and keeps what came back', async () => {
    expect(await trySharper(noon)).toEqual({ at: '2027-01-02T12:00:00.000Z', ok: true });
    expect(asked.mock.calls).toEqual([['/photos/iphone-16-pro-natural-2-500.webp'], [{ width: 1000, height: 1000, fit: 'contain', upscale: 'generate' }]]);
    expect(new TextDecoder().decode(kept.get('check/larger.webp') as Uint8Array)).toBe('large');
    expect(await trySharper(noon + 20 * HOUR)).toBeNull();
    expect(await trySharper(noon + 24 * HOUR)).toMatchObject({ ok: true });
  });
  it('asks again after six hours when it was refused, and remembers why', async () => {
    broken = { code: 9422 };
    expect(await trySharper(noon)).toMatchObject({ ok: false, said: expect.stringContaining('9422') });
    expect(await trySharper(noon + 5 * HOUR)).toBeNull();
    broken = null;
    expect(await trySharper(noon + 6 * HOUR)).toMatchObject({ ok: true });
    expect(await lastTried()).toMatchObject({ ok: true });
  });
  it('does nothing where there is no Cloudflare', async () => {
    const images = env.IMAGES;
    env.IMAGES = undefined;
    expect(await trySharper(noon)).toBeNull();
    env.IMAGES = images;
    expect(kept.size).toBe(0);
  });
});
