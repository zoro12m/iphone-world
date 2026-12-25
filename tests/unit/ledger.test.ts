import { describe, expect, it } from 'vitest';
import { phonesIn, plainValue } from '../../src/lib/firestore';
import { lockText, unlockText } from '../../src/lib/locked';

/** The way Firestore sends it. */
const phone = (over: object = {}) => ({ mapValue: { fields: { id: { stringValue: 'a1' }, isNew: { booleanValue: false }, asking: { integerValue: '45050' }, n: { stringValue: ' 13 pro ' }, imei: { stringValue: '350000000000001' }, color: { stringValue: 'blue' }, storage: { integerValue: '256' }, battery: { stringValue: '88' }, ...over } } });
const list = (values: object[] | null, rev: object = { integerValue: '7' }) => ({ name: 'x', fields: { rev, items: { arrayValue: values ? { values } : {} } } });

describe('the phones in an answer of the ledger', () => {
  it('come out in the words of the database', () => {
    expect(phonesIn(list([phone(), phone({ id: { stringValue: 'b2' }, isNew: { booleanValue: true }, asking: { integerValue: '0' }, battery: { nullValue: null } })]))).toEqual({
      rev: 7,
      phones: [
        { id: 'a1', name: '13 pro', imei: '350000000000001', storage: '256', color: 'blue', battery: '88', is_new: false, asking: 450.5 },
        // Nobody typed a price or a battery.
        { id: 'b2', name: '13 pro', imei: '350000000000001', storage: '256', color: 'blue', battery: '', is_new: true, asking: null },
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
