import { env } from './env';

/**
 * A thin client for Supabase's Data API. It runs only in the Worker, with the secret key.
 * Plain fetch keeps the Worker well inside the free plan's 10 ms of CPU per request.
 */
export const isConfigured = () => Boolean(env.SUPABASE_URL && env.SUPABASE_SECRET_KEY);

export class DbError extends Error {
  constructor(
    readonly reason: string,
    readonly detail: string,
    readonly status: number,
  ) {
    super(reason);
  }
}

function headers(): Record<string, string> {
  const key = env.SUPABASE_SECRET_KEY!;
  // Older "service_role" keys are JWTs and also go in the Authorization header.
  return key.startsWith('ey') ? { apikey: key, Authorization: `Bearer ${key}` } : { apikey: key };
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!isConfigured()) throw new DbError('not_configured', '', 503);
  let res: Response;
  try {
    res = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
      ...init,
      headers: { ...headers(), 'Content-Type': 'application/json', ...(init.headers as Record<string, string>) },
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    throw new DbError('unreachable', String(error), 503);
  }
  const text = await res.text();
  let body;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    // Not the database but something in front of it, with a page of its own: it is down or being restarted.
    throw new DbError('unreachable', `HTTP ${res.status}`, 503);
  }
  if (!res.ok) {
    // P0001 is "raise exception" from our own functions: the message is a reason we can explain.
    const ours = body?.code === 'P0001';
    throw new DbError(ours ? body.message : 'database_error', ours ? (body.details ?? '') : JSON.stringify(body), ours ? 409 : 502);
  }
  return body as T;
}

export const rpc = <T>(name: string, args: Record<string, unknown>) =>
  call<T>(`rpc/${name}`, { method: 'POST', body: JSON.stringify(args) });

/** The answer of a function as it arrives, for one too large to read into objects here: the weekly copy. */
export async function rpcBytes(name: string): Promise<Uint8Array> {
  if (!isConfigured()) throw new DbError('not_configured', '', 503);
  let res: Response;
  let bytes: Uint8Array;
  try {
    res = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: { ...headers(), 'Content-Type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(70_000),
    });
    bytes = new Uint8Array(await res.arrayBuffer());
  } catch (error) {
    throw new DbError('unreachable', String(error), 503);
  }
  if (!res.ok) throw new DbError('database_error', `HTTP ${res.status} ${new TextDecoder().decode(bytes.subarray(0, 500))}`, 502);
  return bytes;
}

export const select = <T>(query: string) => call<T[]>(query);

/** Every row of a long list, a page at a time. The order has to end with something unique, so no row is missed or seen twice. */
export async function selectAll<T>(query: string, page = 500): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const next = await select<T>(`${query}&limit=${page}&offset=${rows.length}`);
    rows.push(...next);
    if (next.length < page) return rows;
  }
}

export const insert = <T>(table: string, row: Record<string, unknown>) =>
  call<T[]>(table, { method: 'POST', body: JSON.stringify(row), headers: { Prefer: 'return=representation' } });

export const update = <T>(query: string, patch: Record<string, unknown>) =>
  call<T[]>(query, { method: 'PATCH', body: JSON.stringify(patch), headers: { Prefer: 'return=representation' } });

/** Adds the row, or replaces the one with the same `on` columns. */
export const upsert = (table: string, on: string, row: Record<string, unknown> | Record<string, unknown>[]) =>
  call<null>(`${table}?on_conflict=${on}`, { method: 'POST', body: JSON.stringify(row), headers: { Prefer: 'resolution=merge-duplicates,return=minimal' } });

/** Deletes, and returns what was deleted. */
export const remove = (query: string) => call<unknown[]>(query, { method: 'DELETE', headers: { Prefer: 'return=representation' } });

/** Puts a photo in the existing public "products" bucket and returns its URL. */
export async function uploadPhoto(name: string, type: string, bytes: ArrayBuffer): Promise<string> {
  if (!isConfigured()) throw new DbError('not_configured', '', 503);
  const res = await fetch(`${env.SUPABASE_URL}/storage/v1/object/products/${name}`, {
    method: 'POST',
    headers: { ...headers(), 'Content-Type': type, 'Cache-Control': 'max-age=31536000' },
    body: bytes,
  });
  if (!res.ok) throw new DbError('upload_failed', await res.text(), 502);
  return `${env.SUPABASE_URL}/storage/v1/object/public/products/${name}`;
}

/** One of those photos, as it lies in the bucket. Null when it is not there. */
export async function readPhoto(name: string): Promise<ReadableStream | null> {
  const res = await fetch(`${env.SUPABASE_URL}/storage/v1/object/public/products/products/${name}`, { signal: AbortSignal.timeout(8000) }).catch((error) => {
    throw new DbError('unreachable', String(error), 503);
  });
  if (res.ok) return res.body;
  await res.body?.cancel();
  if (res.status >= 500 || res.status === 402 || res.status === 429) throw new DbError('unreachable', `HTTP ${res.status}`, 503);
  return null;
}

/** Closes the account of a customer with Supabase Auth. One that is gone already is as good. */
export async function removeCustomer(id: string): Promise<void> {
  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/admin/users/${encodeURIComponent(id)}`, { method: 'DELETE', headers: headers(), signal: AbortSignal.timeout(8000) }).catch((error) => {
    throw new DbError('unreachable', String(error), 503);
  });
  if (!res.ok && res.status !== 404) throw new DbError('account_not_closed', `HTTP ${res.status}`, 502);
}

/** Checks a customer's sign-in token with Supabase Auth. Returns null for guests. */
export async function customerId(request: Request): Promise<string | null> {
  const auth = request.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ') || !isConfigured()) return null;
  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY ?? env.SUPABASE_SECRET_KEY!, Authorization: auth },
    signal: AbortSignal.timeout(6000),
  }).catch(() => null);
  if (!res?.ok) return null;
  const user = (await res.json()) as { id?: string };
  return user.id ?? null;
}
