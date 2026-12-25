import { describe, expect, it } from 'vitest';
import { bothSides, differences, type LedgerRequest, type Unsent } from '../../src/lib/ledger-check';

const now = Date.parse('2026-12-20T12:00:00Z');
const ago = (hours: number) => new Date(now - hours * 3_600_000).toISOString();
const phone = (id: string, over: object = {}) => ({ id, imei: `35${id}`, gone_at: null as string | null, skipped: false, product_id: 1 as number | null, piece_storage: '256GB', piece_color: 'Blue', order: null as { number: string; status: string } | null, ...over });
const goods = (stock: number, over: object = {}) => ({ id: 1, ledger: true, pieces: [{ storage: '256GB', color: 'Blue', stock }], ...over });
const request = (over: Partial<LedgerRequest> = {}): LedgerRequest => ({ id: 'r1', kind: 'income', amount: 40, booked: null, note: '', ref: 'IW-A', status: 'sent', receipt_no: null, problem: null, tries: 1, fine: false, phone_id: null, created_at: ago(1), answered_at: null, ...over });
const kinds = (phones: ReturnType<typeof phone>[], stock: number, requests: LedgerRequest[] = [], unsent: Unsent[] = [], allowed = ['phoneSale']) => differences(phones, [goods(stock)], requests, unsent, allowed, now).map((d) => d.kind);

describe('the check of both books', () => {
  it('is empty when they say the same', () => {
    expect(kinds([phone('a'), phone('b')], 2, [request(), request({ status: 'approved', booked: 40 }), request({ status: 'by_hand' }), request({ status: 'new', tries: 0 })])).toEqual([]);
    // Ordered, and still there: the ledger does not have to know before the customer has it.
    expect(kinds([phone('a', { order: { number: 'IW-A', status: 'confirmed' } })], 0)).toEqual([]);
  });
  it('sees an order whose phone was sold in the ledger, and what else could go to that customer', () => {
    const [d] = differences([phone('a', { gone_at: ago(2), order: { number: 'IW-A', status: 'confirmed' } }), phone('b'), phone('c', { piece_color: 'Black' })], [goods(1, { ledger: false })], [], [], [], now);
    expect(d).toMatchObject({ kind: 'taken', order: 'IW-A' });
    expect(d.kind === 'taken' && d.instead.map((f) => f.id)).toEqual(['b']);
    // Delivered and gone is how it should end.
    expect(kinds([phone('a', { gone_at: ago(2), order: { number: 'IW-A', status: 'delivered' } })], 0)).toEqual([]);
  });
  it('sees a phone the customer has and the ledger still offers, once', () => {
    const sold = phone('a', { order: { number: 'IW-A', status: 'delivered' } });
    const unsent: Unsent[] = [{ ref: 'IW-A', kind: 'phoneSale', amount: 450, note: '', phone_id: 'a' }, { ref: 'IW-A', kind: 'income', amount: 3, note: '', phone_id: null }];
    expect(kinds([sold], 0, [], unsent)).toEqual(['left', 'unsent']);
    expect(kinds([sold], 0, [request({ kind: 'phoneSale', phone_id: 'a' })])).toEqual([]);
    expect(kinds([sold], 0, [request({ kind: 'phoneSale', phone_id: 'a', status: 'declined' })])).toEqual(['declined']);
  });
  it('sees what the owner still has to decide, or decided otherwise, until somebody says it is fine', () => {
    const odd = [request({ created_at: ago(25) }), request({ status: 'approved', booked: 35 }), request({ status: 'voided' }), request({ status: 'declined' }), request({ status: 'new', tries: 3 })];
    expect(kinds([], 0, odd)).toEqual(['stuck', 'declined', 'undone', 'amount', 'waits']);
    expect(kinds([], 0, odd.map((r) => ({ ...r, fine: true })))).toEqual([]);
  });
  it('counts the pieces of products that phones of the ledger are in', () => {
    expect(differences([phone('a')], [goods(3)], [], [], [], now)).toEqual([expect.objectContaining({ kind: 'pieces', shop: 3, ledger: 1 })]);
    // A colour that never came from the ledger is the shop's own business.
    expect(differences([phone('a')], [goods(1, { pieces: [{ storage: '256GB', color: 'Blue', stock: 1 }, { storage: '256GB', color: 'Black', stock: 4 }] })], [], [], [], now)).toEqual([]);
  });
  it('sees one IMEI that was typed twice', () => { expect(kinds([phone('a', { imei: '35 1' }), phone('b', { imei: '35 1 ' }), phone('c', { imei: '' }), phone('d', { imei: '' })], 4)).toEqual(['twice']); });
  it('adds up the last 30 days on both sides', () => {
    const [phones, money] = bothSides([request({ kind: 'phoneSale', amount: 450, status: 'approved', booked: 440 }), request(), request({ status: 'approved' }), request({ status: 'declined' }), request({ created_at: ago(31 * 24) })], [{ ref: 'RP-A', kind: 'income', amount: 60, note: '', phone_id: null }], now);
    expect(phones).toEqual({ kind: 'phoneSale', site: { n: 1, money: 450 }, ledger: { n: 1, money: 440 }, waits: 0 });
    expect(money).toEqual({ kind: 'income', site: { n: 4, money: 180 }, ledger: { n: 1, money: 40 }, waits: 1 });
  });
});
