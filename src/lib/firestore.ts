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
export interface LedgerRow { id: string; name: string; imei: string; storage: string; color: string; battery: string; is_new: boolean; asking: number | null; /** "Not mjamrak" there: no customs were paid for it. */ no_customs: boolean }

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
    // The name exactly as it is there, spaces and all: the ledger compares it when one is sold.
    phones.push({ id, name: typeof it.n === 'string' ? it.n.slice(0, 120) : '', imei: text(it.imei, 40), storage: text(it.storage, 40), color: text(it.color, 60), battery: text(it.battery, 20), is_new: it.isNew === true, asking, no_customs: it.noCustoms === true });
  }
  return { rev: rev as number, phones };
}

/** What the site may ask the ledger to write down, from its own page under Employee management. */
export const allowedIn = (document: unknown): string[] => {
  const me = plainFields((document as { fields?: object } | null)?.fields);
  return me.active === true ? ['phoneSale', 'income', 'expense'].filter((kind) => me[kind] === true) : [];
};

/** A request for the ledger, as the database hands it out: claim_ledger_requests. */
export interface ToSend { id: string; kind: string; cents: number; /** What the goods in it cost the shop, in cents. */ goods: number; name: string; note: string; phone_id: string; buyer: string; buyer_phone: string; /** It was sent before, and no answer came. */ again: boolean }

/**
 * How the ledger knows that goods were bought. Its rules only take money out from an employee, so a purchase goes as that, with this name on it,
 * and the ledger writes it down as Buy stock.
 */
const BUY = 'Buy stock';
/** What sold goods cost travels where the id of a phone would be, because the rules of the ledger know no other field for it. */
const about = (r: ToSend) => (r.goods > 0 && (r.kind === 'income' || r.kind === 'expense') ? `cost:${r.goods}` : r.phone_id);

/**
 * The same requests the way the ledger wants them from an employee. The ledger writes the time itself, and takes every number only once, so a
 * request that is sent again after a lost answer does not become a second one.
 */
export function requestsFor(list: ToSend[], documents: string, me: { email: string; uid: string }) {
  const say = (v: string) => ({ stringValue: v });
  return { writes: list.map((r) => ({
    update: { name: `${documents}/staffRequests/${r.id}`, fields: {
      email: say(me.email), uid: say(me.uid), kind: say(r.kind === 'buy' ? 'expense' : r.kind), amount: { integerValue: String(r.cents) }, name: say(r.kind === 'buy' ? BUY : r.name), note: say(r.note), phoneId: say(about(r)),
      buyerName: say(r.buyer), buyerPhone: say(r.buyer_phone), buyerTitle: say(''), status: say('Pending'),
    } },
    updateTransforms: [{ fieldPath: 'submitted', setToServerValue: 'REQUEST_TIME' }],
    currentDocument: { exists: false },
  })) };
}

const answers: Record<string, string> = { Pending: 'sent', Approved: 'approved', Reviewed: 'approved', Declined: 'declined', Voided: 'voided' };
/** What the owner decided about each of the requests the ledger was asked for, in the words of our database: ledger_told. */
export function answersIn(found: unknown) {
  return (Array.isArray(found) ? found : []).flatMap((x: { found?: { name?: string; fields?: object } }) => {
    const id = x.found?.name?.split('/').pop(), { status, amount, receipt } = plainFields(x.found?.fields);
    const answer = answers[String(status)];
    if (!id || !answer) return [];
    const number = (receipt as { sale?: { receiptNo?: unknown } } | null)?.sale?.receiptNo;
    return [{ id, status: answer, booked: typeof amount === 'number' ? Math.round(amount) / 100 : null, receipt_no: Number.isSafeInteger(number) ? number as number : null }];
  });
}
