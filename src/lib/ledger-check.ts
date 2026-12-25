/** Something the site asked the owner's money ledger to write down, and what became of it. */
export interface LedgerRequest {
  id: string; kind: 'phoneSale' | 'income' | 'expense' | 'buy' | 'correction'; amount: number; /** What the ledger has, when it is not the same. */ booked: number | null; note: string; ref: string;
  status: 'new' | 'sent' | 'approved' | 'declined' | 'voided' | 'by_hand'; receipt_no: number | null; problem: string | null; tries: number; fine: boolean; phone_id: string | null; created_at: string; answered_at: string | null;
}
/** A finished order or repair that the ledger never heard of. */
export interface Unsent { ref: string; kind: LedgerRequest['kind']; amount: number; note: string; phone_id: string | null }
interface Phone { id: string; imei: string; gone_at: string | null; skipped: boolean; product_id: number | null; piece_storage: string; piece_color: string; order: { number: string; status: string } | null }
interface Goods { id: number; ledger: boolean; pieces: { storage: string; color: string; stock: number }[] }

export type Difference<F, P> =
  /** An order keeps a phone that is not in the ledger any more. */
  | { kind: 'taken'; phone: F; order: string; /** Others of the same kind that are free. */ instead: F[] }
  /** The customer has it, and the ledger still offers it. */
  | { kind: 'left'; phone: F; order: string; /** Whether the site may send it. */ send: boolean }
  | { kind: 'declined' | 'undone' | 'amount' | 'waits' | 'stuck'; request: LedgerRequest }
  | { kind: 'unsent'; sale: Unsent }
  | { kind: 'pieces'; product: P; storage: string; color: string; shop: number; ledger: number }
  | { kind: 'twice'; phones: F[] };

const DAY = 86_400_000;
const live = new Set(['new', 'sent', 'approved']);
/** The amount the ledger has for a request that was approved there. */
export const inBook = (r: LedgerRequest) => Number(r.booked ?? r.amount);

/**
 * Everything that the shop and the money ledger do not say the same about, the most urgent first. Each one can be put right with one tap here or
 * in the ledger, and then it is gone from this list.
 */
export function differences<F extends Phone, P extends Goods>(phones: F[], products: P[], requests: LedgerRequest[], unsent: Unsent[], allowed: string[], now = Date.now()): Difference<F, P>[] {
  const here = phones.filter((f) => !f.gone_at);
  const free = here.filter((f) => f.product_id && !f.order);
  const samePiece = (a: Phone, b: { product_id: number | null; piece_storage: string; piece_color: string }) => a.product_id === b.product_id && a.piece_storage === b.piece_storage && a.piece_color === b.piece_color;
  const taken = phones.filter((f) => f.gone_at && f.order && !['delivered', 'cancelled'].includes(f.order.status))
    .map((phone) => ({ kind: 'taken' as const, phone, order: phone.order!.number, instead: free.filter((f) => samePiece(f, phone)) }));
  const known = (id: string) => requests.some((r) => r.kind === 'phoneSale' && r.phone_id === id && (live.has(r.status) || r.status === 'declined' || r.status === 'voided'));
  const left = here.filter((f) => f.order?.status === 'delivered' && !known(f.id)).map((phone) => ({ kind: 'left' as const, phone, order: phone.order!.number, send: allowed.includes('phoneSale') }));
  const asked = requests.filter((r) => !r.fine).flatMap((r): Difference<F, P>[] => {
    const kind = r.status === 'declined' ? 'declined' : r.status === 'voided' ? 'undone'
      : r.status === 'approved' && r.kind !== 'correction' && r.booked !== null && Number(r.booked) !== Number(r.amount) ? 'amount'
      : r.status === 'sent' && now - Date.parse(r.created_at) > DAY ? 'waits' : r.status === 'new' && r.tries > 2 ? 'stuck' : null;
    return kind ? [{ kind, request: r }] : [];
  });
  const rest = unsent.filter((s) => !left.some((l) => l.phone.id === s.phone_id)).map((sale) => ({ kind: 'unsent' as const, sale }));
  // A product that phones of the ledger are in: then every piece of it should be one of them.
  const pieces = products.filter((p) => p.ledger).flatMap((product) => product.pieces.flatMap((x) => {
    const ledger = free.filter((f) => samePiece(f, { product_id: product.id, piece_storage: x.storage, piece_color: x.color })).length;
    return x.stock === ledger || (!ledger && !here.some((f) => samePiece(f, { product_id: product.id, piece_storage: x.storage, piece_color: x.color }))) ? [] : [{ kind: 'pieces' as const, product, storage: x.storage, color: x.color, shop: x.stock, ledger }];
  }));
  const byImei = new Map<string, F[]>();
  for (const f of here) if (f.imei.trim()) byImei.set(f.imei.trim(), [...(byImei.get(f.imei.trim()) ?? []), f]);
  const twice = [...byImei.values()].filter((group) => group.length > 1).map((group) => ({ kind: 'twice' as const, phones: group }));
  const order = ['stuck', 'declined', 'undone', 'amount', 'waits'];
  return [...taken, ...left, ...rest, ...asked.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind)), ...pieces, ...twice];
}

export interface Side { n: number; money: number }
/** The last 30 days on both sides, one line for each kind: what the site asked for, and what the ledger has of it. */
export function bothSides(requests: LedgerRequest[], unsent: Unsent[], now = Date.now()) {
  const recent = requests.filter((r) => now - Date.parse(r.created_at) < 30 * DAY);
  const sum = (rows: { amount: number }[], of: (r: never) => number = (r: { amount: number }) => Number(r.amount)): Side => ({ n: rows.length, money: rows.reduce((n, r) => n + of(r as never), 0) });
  return (['phoneSale', 'income', 'expense', 'buy'] as const).map((kind) => {
    const asked = recent.filter((r) => r.kind === kind), booked = asked.filter((r) => r.status === 'approved' || r.status === 'by_hand');
    return { kind, site: sum([...asked, ...unsent.filter((s) => s.kind === kind)]), ledger: sum(booked, (r: LedgerRequest) => (r.status === 'approved' ? inBook(r) : Number(r.amount))), waits: asked.filter((r) => r.status === 'new' || r.status === 'sent').length };
  });
}
