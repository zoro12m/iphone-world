import { createHmac, randomUUID } from 'node:crypto';
import pg from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

/** Runs against scripts/db-local.sh, never against the live project. */
const API = 'http://127.0.0.1:54421';
const pool = new pg.Pool({ connectionString: 'postgres://postgres@127.0.0.1:54422/postgres', max: 5 });
const b64 = (v: object) => Buffer.from(JSON.stringify(v)).toString('base64url');
const head = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ role: 'service_role' })}`;
const token = `${head}.${createHmac('sha256', 'local-development-secret-that-is-long-enough').update(head).digest('base64url')}`;

const raw = (path: string, body?: unknown, auth: string | null = token) =>
  fetch(`${API}/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(auth ? { Authorization: `Bearer ${auth}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
const rpc = async (name: string, args: object) => {
  const res = await raw(`rpc/${name}`, args);
  const text = await res.text();
  return { ok: res.ok, data: text ? JSON.parse(text) : null };
};
const order = (over: object = {}) => ({
  key: randomUUID(), name: 'Test buyer', phone: '03 123 456', payment_method: 'cod', zone_id: 1, city: 'Testville', address: 'Main street 1',
  items: [{ slug: 'iphone-15-pro', qty: 1, storage: '256GB', color: 'Blue titanium' }], ...over,
});
const stock = async (slug: string) => (await pool.query('select stock from products where slug = $1', [slug])).rows[0].stock as number;
const setStock = (slug: string, n: number) => pool.query('update products set stock = $2 where slug = $1', [slug, n]);

beforeAll(async () => {
  await pool.query('select 1');
});
afterAll(() => pool.end());
beforeEach(() => pool.query('delete from orders; delete from notifications; delete from staff_login_attempts; update promo_codes set used_count = 0'));

describe('checkout', () => {
  it('sells the last phone once when 60 people order at the same moment', async () => {
    await setStock('iphone-15-pro', 1);
    const results = await Promise.all(Array.from({ length: 60 }, () => rpc('place_order', { p: order() })));
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(results.filter((r) => r.data.message === 'out_of_stock')).toHaveLength(59);
    expect(await stock('iphone-15-pro')).toBe(0);
    expect((await pool.query('select count(*)::int n from orders')).rows[0].n).toBe(1);
  });

  it('turns a double click into one order', async () => {
    await setStock('iphone-15-pro', 10);
    const same = order();
    const results = await Promise.all(Array.from({ length: 12 }, () => rpc('place_order', { p: same })));
    expect(new Set(results.map((r) => r.data.number)).size).toBe(1);
    expect(await stock('iphone-15-pro')).toBe(9);
    expect((await pool.query('select count(*)::int n from notifications')).rows[0].n).toBe(1);
  });

  it('never deadlocks when bags hold the same products in a different order', async () => {
    await setStock('iphone-15-pro', 40);
    await setStock('usb-c-cable', 40);
    const a = { slug: 'iphone-15-pro', qty: 1, storage: '256GB', color: 'Blue titanium' };
    const b = { slug: 'usb-c-cable', qty: 1 };
    const results = await Promise.all(Array.from({ length: 40 }, (_, i) => rpc('place_order', { p: order({ items: i % 2 ? [a, b] : [b, a] }) })));
    expect(results.every((r) => r.ok)).toBe(true);
    expect(await stock('usb-c-cable')).toBe(0);
  });

  it('ignores prices sent by the browser and charges for the chosen storage', async () => {
    await setStock('iphone-15-pro', 5);
    const { data } = await rpc('place_order', { p: order({ total: 1, items: [{ slug: 'iphone-15-pro', qty: 2, storage: '512GB', color: 'Blue titanium', unit_price: 1 }] }) });
    expect(data.total).toBe(999 * 2 + 3);
  });

  it('takes nothing from stock when one item in the bag is sold out', async () => {
    await setStock('iphone-15-pro', 5);
    await setStock('usb-c-cable', 0);
    const { ok, data } = await rpc('place_order', { p: order({ items: [{ slug: 'iphone-15-pro', qty: 1, storage: '256GB', color: 'Blue titanium' }, { slug: 'usb-c-cable', qty: 1 }] }) });
    expect(ok).toBe(false);
    expect(data.message).toBe('out_of_stock');
    expect(await stock('iphone-15-pro')).toBe(5);
  });

  it('applies a promo code, and refuses a wrong one', async () => {
    await setStock('iphone-15-pro', 5);
    const good = await rpc('price_order', { p: order({ promo_code: 'test10' }) });
    expect(good.data).toMatchObject({ subtotal: 799, discount: 79.9, delivery_fee: 3, total: 722.1 });
    expect((await rpc('price_order', { p: order({ promo_code: 'nope' }) })).data.message).toBe('promo_invalid');
  });

  it('puts stock back once when an order is cancelled, and never reopens it', async () => {
    await setStock('iphone-15-pro', 5);
    const { data } = await rpc('place_order', { p: order() });
    expect(await stock('iphone-15-pro')).toBe(4);
    const cancel = { p_number: data.number, p_status: 'cancelled', p_by: 'test' };
    await Promise.all([rpc('staff_set_order_status', cancel), rpc('staff_set_order_status', cancel), rpc('staff_set_order_status', cancel)]);
    expect(await stock('iphone-15-pro')).toBe(5);
    expect((await rpc('staff_set_order_status', { ...cancel, p_status: 'delivered' })).data.message).toBe('already_cancelled');
  });
});

describe('repairs, trade-ins and tracking', () => {
  it('totals a repair only when every chosen repair has a price', async () => {
    const booking = { key: randomUUID(), name: 'A', phone: '03123456', model: 'iPhone 15', services: ['screen', 'battery'] };
    expect((await rpc('book_repair', { p: booking })).data.estimate).toBe(234);
    expect((await rpc('book_repair', { p: { ...booking, key: randomUUID(), services: ['screen', 'water'] } })).data.estimate).toBeNull();
  });

  it('shows an order only to someone with its phone number, in any format, and hides staff names', async () => {
    await setStock('iphone-15-pro', 5);
    const { data } = await rpc('place_order', { p: order({ phone: '+961 3 123 456' }) });
    await rpc('staff_set_order_status', { p_number: data.number, p_status: 'confirmed', p_by: 'Secret staff name' });
    for (const phone of ['03123456', '3 123 456', '00961 3123456']) {
      const found = (await rpc('track', { p_number: data.number.toLowerCase(), p_phone: phone })).data;
      expect(found.status).toBe('confirmed');
      expect(JSON.stringify(found)).not.toContain('Secret');
    }
    expect((await rpc('track', { p_number: data.number, p_phone: '03999999' })).data).toBeNull();
    expect((await rpc('track', { p_number: data.number, p_phone: '' })).data).toBeNull();
  });
});

describe('staff sign-in', () => {
  const login = (p_password: string, p_email = 'Owner@Example.test') => rpc('staff_login', { p_email, p_password });

  it('accepts the $2b$ password format already in the admins table', async () => {
    const hash = (await pool.query('select password_hash h from admins')).rows[0].h;
    expect(hash).toMatch(/^\$2b\$12\$/);
    expect((await login('local-password')).data).toMatchObject({ ok: true, role: 'owner' });
  });

  it('locks after five wrong passwords, even for the right one', async () => {
    for (let i = 0; i < 5; i++) expect((await login('wrong')).data.ok).toBe(false);
    expect((await login('local-password')).data).toEqual({ locked: true });
  });

  it('says the same thing for an unknown email', async () => {
    expect((await login('x', 'nobody@example.test')).data).toEqual({ ok: false });
  });
});

describe('who can reach the data', () => {
  it('gives nothing to a visitor without the secret key', async () => {
    for (const table of ['products', 'orders', 'admins', 'repair_bookings', 'trade_in_requests', 'notifications', 'staff_login_attempts']) {
      expect((await raw(table, undefined, null)).status, table).toBe(401);
    }
    for (const fn of ['place_order', 'price_order', 'book_repair']) expect((await raw(`rpc/${fn}`, { p: {} }, null)).status, fn).toBeGreaterThanOrEqual(401);
    expect((await raw('rpc/staff_login', { p_email: 'a', p_password: 'b' }, null)).status).toBe(401);
  });
});

describe('notifications', () => {
  it('hands each message to one sender only', async () => {
    await pool.query("insert into notifications (kind, ref, body) select 'order', g::text, 'x' from generate_series(1, 30) g");
    const claims = await Promise.all(Array.from({ length: 6 }, () => rpc('claim_notifications', { p_limit: 10 })));
    const ids = claims.flatMap((c) => c.data.map((n: { id: number }) => n.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(30);
  });
});
