/** Talks to our own API and turns every failure into a message a customer can act on. */
export class SendError extends Error {
  constructor(message: string, readonly code: string, readonly fields: Record<string, string> = {}, readonly about = '') {
    super(message);
  }
}

export async function send<T>(path: string, data?: unknown, token?: string | null): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/${path}`, {
      method: data === undefined ? 'GET' : 'POST',
      headers: { ...(data === undefined ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: data === undefined ? undefined : JSON.stringify(data),
    });
  } catch {
    throw new SendError('No connection. Check your internet, then try again.', 'offline');
  }
  const body = (await res.json().catch(() => null)) as { message?: string; error?: string; fields?: Record<string, string>; about?: string } | null;
  if (!res.ok) throw new SendError(body?.message ?? 'Something went wrong on our side. Try again in a minute.', body?.error ?? 'server_error', body?.fields, body?.about);
  return body as T;
}

/** Same key for every retry of the same form, so a retry can never create a second order. */
export function submissionKey(name: string): { get(): string; done(): void } {
  const slot = `iw-key-${name}`;
  let key: string | null = null;
  // Where the browser refuses storage, the key lives as long as the page. Retries on the page still share it.
  const stored = (work: () => string | null | void) => { try { return work() ?? null; } catch { return null; } };
  return {
    get() {
      key ??= stored(() => sessionStorage.getItem(slot)) ?? crypto.randomUUID();
      stored(() => sessionStorage.setItem(slot, key!));
      return key;
    },
    done() {
      key = null;
      stored(() => sessionStorage.removeItem(slot));
    },
  };
}
