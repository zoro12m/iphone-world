/** Firestore wraps every value in its type: {"stringValue": "13 pro"}. This is the plain value again. */
export function plainValue(v: unknown): unknown {
  const x = v as Record<string, unknown> | null;
  if (!x || typeof x !== 'object') return null;
  if ('integerValue' in x) return Number(x.integerValue);
  if ('arrayValue' in x) return ((x.arrayValue as { values?: unknown[] })?.values ?? []).map(plainValue);
  if ('mapValue' in x) return plainFields((x.mapValue as { fields?: object })?.fields);
  for (const kind of ['stringValue', 'booleanValue', 'doubleValue', 'timestampValue']) if (kind in x) return x[kind];
  return null;
}
export const plainFields = (fields: object | undefined): Record<string, unknown> => Object.fromEntries(Object.entries(fields ?? {}).map(([key, v]) => [key, plainValue(v)]));

/** A phone the ledger has in stock, in the words of our database. */
export interface LedgerRow { id: string; name: string; imei: string; storage: string; color: string; battery: string; is_new: boolean; asking: number | null }

const text = (v: unknown, most: number) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim().slice(0, most) : '');

/**
 * The phones in the ledger's own list for its employees, and which version of the ledger it is from.
 * Null when it is not that list: then nothing may be taken out of the shop because of it.
 */
export function phonesIn(document: unknown): { rev: number; phones: LedgerRow[] } | null {
  const { rev, items } = plainFields((document as { fields?: object } | null)?.fields);
  if (!Number.isSafeInteger(rev) || !Array.isArray(items)) return null;
  const phones: LedgerRow[] = [];
  for (const it of items as (Record<string, unknown> | null)[]) {
    const id = it?.id;
    if (!it || typeof id !== 'string' || !id || id.length > 80) return null;
    // Money in the ledger is in whole cents, and 0 means that nobody typed a price.
    const asking = typeof it.asking === 'number' && it.asking > 0 ? Math.round(it.asking) / 100 : null;
    phones.push({ id, name: text(it.n, 120), imei: text(it.imei, 40), storage: text(it.storage, 40), color: text(it.color, 60), battery: text(it.battery, 20), is_new: it.isNew === true, asking });
  }
  return { rev: rev as number, phones };
}
