import { describe, expect, it } from 'vitest';
import { allowedIn, answersIn, phonesIn, plainValue, requestsFor } from '../../src/lib/firestore';
import { lockText, unlockText } from '../../src/lib/locked';

/** The way Firestore sends it. */
const phone = (over: object = {}) => ({ mapValue: { fields: { id: { stringValue: 'a1' }, isNew: { booleanValue: false }, asking: { integerValue: '45050' }, n: { stringValue: ' 13 pro ' }, imei: { stringValue: '350000000000001' }, color: { stringValue: 'blue' }, storage: { integerValue: '256' }, battery: { stringValue: '88' }, ...over } } });
const list = (values: object[] | null, rev: object = { integerValue: '7' }) => ({ name: 'x', fields: { rev, items: { arrayValue: values ? { values } : {} } } });

describe('the phones in an answer of the ledger', () => {
  it('come out in the words of the database', () => {
    expect(phonesIn(list([phone(), phone({ id: { stringValue: 'b2' }, isNew: { booleanValue: true }, asking: { integerValue: '0' }, battery: { nullValue: null }, noCustoms: { booleanValue: true } })]))).toEqual({
      rev: 7,
      phones: [
        // The name keeps its spaces: the ledger refuses the sale of a phone under another name.
        { id: 'a1', name: ' 13 pro ', imei: '350000000000001', storage: '256', color: 'blue', battery: '88', is_new: false, asking: 450.5, no_customs: false },
        // Nobody typed a price or a battery.
        { id: 'b2', name: ' 13 pro ', imei: '350000000000001', storage: '256', color: 'blue', battery: '', is_new: true, asking: null, no_customs: true },
      ],
    });
    // Everything is sold. Firestore leaves the values out then.
    expect(phonesIn(list(null))).toEqual({ rev: 7, phones: [] });
  });
  it('are none at all when the answer is something else, so nothing leaves the shop by mistake', () => {
    for (const wrong of [null, {}, { fields: {} }, { error: { code: 403 } }, { fields: { rev: { integerValue: '7' } } }, { fields: { items: { arrayValue: {} } } }, list([], { stringValue: '7' }), list([{ stringValue: 'a1' }]), list([phone(), phone({ id: { stringValue: '' } })])]) expect(phonesIn(wrong), JSON.stringify(wrong)).toBeNull();
  });
  it('read every kind of value', () => {
    expect(plainValue({ mapValue: { fields: { a: { doubleValue: 1.5 }, b: { arrayValue: { values: [{ booleanValue: true }, { nullValue: null }] } }, c: { mapValue: {} } } } })).toEqual({ a: 1.5, b: [true, null], c: {} });
  });
});

describe('what goes to the ledger', () => {
  const says = (fields: object) => ({ fields: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, typeof v === 'boolean' ? { booleanValue: v } : { stringValue: v }])) });
  it('is only what its owner ticked for the site', () => {
    expect(allowedIn(says({ active: true, phoneSale: true, income: true, expense: false, phoneBuy: true }))).toEqual(['phoneSale', 'income']);
    expect(allowedIn(says({ active: false, phoneSale: true }))).toEqual([]);
    for (const none of [null, {}, says({ phoneSale: true })]) expect(allowedIn(none)).toEqual([]);
  });
  it('has exactly the fields the ledger takes, and its time is written there', () => {
    const { writes: [write, ...more] } = requestsFor([{ id: 'r1', kind: 'phoneSale', cents: 45000, goods: 0, name: ' 13 pro ', note: 'Order IW-A', phone_id: 'a1', buyer: 'Rana', buyer_phone: '03 123 456', again: false }], 'projects/x/databases/(default)/documents', { email: 'site@example.test', uid: 'u1' });
    expect(more).toEqual([]);
    expect(write.update.name).toBe('projects/x/databases/(default)/documents/staffRequests/r1');
    expect(Object.fromEntries(Object.entries(write.update.fields).map(([k, v]) => [k, Object.values(v)[0]]))).toEqual({ email: 'site@example.test', uid: 'u1', kind: 'phoneSale', amount: '45000', name: ' 13 pro ', note: 'Order IW-A', phoneId: 'a1', buyerName: 'Rana', buyerPhone: '03 123 456', buyerTitle: '', status: 'Pending' });
    expect([write.updateTransforms, write.currentDocument]).toEqual([[{ fieldPath: 'submitted', setToServerValue: 'REQUEST_TIME' }], { exists: false }]);
  });
  it('says what was bought as Buy stock, and what sold goods cost where the ledger looks for it', () => {
    const r = { id: 'r2', kind: 'buy', cents: 2500, goods: 0, name: '', note: '5 x Case from Nour, BU-A', phone_id: '', buyer: '', buyer_phone: '', again: false };
    const sent = (...list: (typeof r)[]) => requestsFor(list, 'x', { email: 'a', uid: 'u' }).writes.map(({ update: { fields: f } }) => [f.kind.stringValue, f.name.stringValue, f.phoneId.stringValue]);
    // The rules of the ledger know no kind of its own for it, so its name says what it is. Both sides have to spell it the same way.
    expect(sent(r, { ...r, kind: 'income', goods: 1250 }, { ...r, kind: 'expense', goods: 300 }, { ...r, kind: 'income' }, { ...r, kind: 'phoneSale', phone_id: 'a1', name: '13', goods: 9 }))
      .toEqual([['expense', 'Buy stock', ''], ['income', '', 'cost:1250'], ['expense', '', 'cost:300'], ['income', '', ''], ['phoneSale', '13', 'a1']]);
  });
  it('comes back with what the owner decided, and anything else is left alone', () => {
    const found = (id: string, status: string, amount: number, receiptNo?: number) => ({ found: { name: `projects/x/databases/(default)/documents/staffRequests/${id}`, fields: { status: { stringValue: status }, amount: { integerValue: String(amount) }, ...(receiptNo && { receipt: { mapValue: { fields: { sale: { mapValue: { fields: { receiptNo: { integerValue: String(receiptNo) } } } } } } } }) } }, readTime: 'x' });
    expect(answersIn([found('a', 'Approved', 45050, 1042), found('b', 'Pending', 300), found('c', 'Declined', 300), found('d', 'Voided', 300), found('e', 'Something new', 300), { missing: 'x' }])).toEqual([
      { id: 'a', status: 'approved', booked: 450.5, receipt_no: 1042 }, { id: 'b', status: 'sent', booked: 3, receipt_no: null }, { id: 'c', status: 'declined', booked: 3, receipt_no: null }, { id: 'd', status: 'voided', booked: 3, receipt_no: null },
    ]);
    expect(answersIn({ error: {} })).toEqual([]);
  });
});

describe('a locked text', () => {
  const secret = 'a secret that only the Worker has, long enough';
  it('opens with the same secret for the same use, and with nothing else', async () => {
    const locked = await lockText('{"refresh":"é"}', secret, 'ledger login');
    expect(locked).not.toContain('refresh');
    expect(await unlockText(locked, secret, 'ledger login')).toBe('{"refresh":"é"}');
    expect(await unlockText(locked, `${secret}.`, 'ledger login')).toBeNull();
    expect(await unlockText(locked, secret, 'something else')).toBeNull();
    // Every time it looks different, and a changed letter is noticed.
    expect(await lockText('{"refresh":"é"}', secret, 'ledger login')).not.toBe(locked);
    const [iv, text] = locked.split('.');
    expect(await unlockText(`${iv}.${text[0] === 'A' ? 'B' : 'A'}${text.slice(1)}`, secret, 'ledger login')).toBeNull();
    for (const broken of ['', 'x', 'a.b.c', '..']) expect(await unlockText(broken, secret, 'ledger login')).toBeNull();
  });
});
