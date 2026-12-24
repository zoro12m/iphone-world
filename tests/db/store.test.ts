import { createHmac, randomUUID } from 'node:crypto';
import pg from 'pg';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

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
// The browser tests use the same database, so everything they may have left behind goes as well.
beforeEach(() => pool.query("delete from orders; delete from repair_bookings; delete from trade_in_requests; delete from notifications; delete from staff_login_attempts; delete from stock_movements; delete from settings where key = 'freeDeliveryOver'; update promo_codes set used_count = 0"));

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
    const hash = (await pool.query("select password_hash h from admins where email = 'owner@example.test'")).rows[0].h;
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
    for (const table of ['products', 'orders', 'admins', 'repair_bookings', 'trade_in_requests', 'notifications', 'staff_login_attempts', 'stock_movements', 'settings']) {
      expect((await raw(table, undefined, null)).status, table).toBe(401);
    }
    for (const fn of ['place_order', 'price_order', 'book_repair']) expect((await raw(`rpc/${fn}`, { p: {} }, null)).status, fn).toBeGreaterThanOrEqual(401);
    expect((await raw('rpc/staff_login', { p_email: 'a', p_password: 'b' }, null)).status).toBe(401);
    for (const [fn, args] of [['staff_move_stock', { p: {} }], ['staff_save_account', { p_by: 1, p: {} }], ['staff_change_password', { p_id: 1, p_current: 'a', p_new: 'b' }], ['staff_sales', { p_days: 7 }], ['staff_customers', {}], ['hash_password', { p_password: 'long-enough' }]] as const)
      expect((await raw(`rpc/${fn}`, args, null)).status, fn).toBe(401);
  });
});

describe('staff accounts', () => {
  const owner = async () => (await pool.query("select id from admins where email = 'owner@example.test'")).rows[0].id as number;
  const save = async (p: object, by?: number) => rpc('staff_save_account', { p_by: by ?? (await owner()), p });
  const login = async (email: string, password: string) => (await rpc('staff_login', { p_email: email, p_password: password })).data;
  beforeEach(() => pool.query("delete from admins where email <> 'owner@example.test'; update admins set role = 'owner', active = true"));

  it('lets an owner add staff, and staff cannot add anyone', async () => {
    expect((await save({ email: ' Rana@Example.test ', name: 'Rana', role: 'staff', password: 'first-password' })).ok).toBe(true);
    const rana = await login('rana@example.test', 'first-password');
    expect(rana).toMatchObject({ ok: true, name: 'Rana', role: 'staff', session: 1 });
    expect((await save({ email: 'x@example.test', role: 'owner', password: 'first-password' }, rana.id)).data.message).toBe('owner_only');
    expect((await save({ email: 'RANA@example.test', role: 'staff', password: 'first-password' })).data.message).toBe('email_taken');
    expect((await save({ email: 'y@example.test', role: 'staff', password: 'short' })).data.message).toBe('short_password');
    expect((await save({ id: rana.id, email: 'owner@example.test', name: 'Rana', role: 'staff' })).data.message).toBe('email_taken');
    await save({ id: rana.id, email: 'rana.k@example.test', name: 'Rana', role: 'staff' });
    expect((await login('rana.k@example.test', 'first-password')).ok).toBe(true);
    await save({ id: rana.id, email: 'rana@example.test', name: 'Rana', role: 'staff', active: false });
    expect((await login('rana@example.test', 'first-password')).ok).toBe(false);
  });

  it('never lets an owner lock themselves out, even when two owners switch each other off together', async () => {
    const first = await owner();
    expect((await save({ id: first, name: 'Test owner', role: 'staff' })).data.message).toBe('own_account');
    expect((await save({ id: first, name: 'Test owner', role: 'owner', active: false })).data.message).toBe('own_account');
    await save({ email: 'second@example.test', name: 'Second', role: 'owner', password: 'second-password' });
    const second = (await login('second@example.test', 'second-password')).id as number;
    await Promise.all([save({ id: second, name: 'Second', role: 'owner', active: false }, first), save({ id: first, name: 'Test owner', role: 'owner', active: false }, second)]);
    expect((await pool.query("select count(*)::int n from admins where role = 'owner' and active")).rows[0].n).toBe(1);
  });

  it('changes a password only with the current one, and ends other sign-ins', async () => {
    await save({ email: 'rana@example.test', name: 'Rana', role: 'staff', password: 'first-password' });
    const { id } = await login('rana@example.test', 'first-password');
    const change = async (current: string, next: string) => (await rpc('staff_change_password', { p_id: id, p_current: current, p_new: next })).data;
    expect((await change('wrong-password', 'next-password')).ok).toBe(false);
    expect(await change('first-password', 'next-password')).toEqual({ ok: true, session: 2 });
    expect((await login('rana@example.test', 'first-password')).ok).toBe(false);
    expect((await login('rana@example.test', 'next-password')).session).toBe(2);
    for (let i = 0; i < 5; i++) await change('wrong-password', 'other-password');
    expect((await change('next-password', 'other-password')).locked).toBe(true);
    // About 19 password checks, each slow on purpose.
  }, 20_000);
});

describe('shop settings and sales', () => {
  it('drops the delivery fee from the amount in settings, after the discount', async () => {
    await setStock('usb-c-cable', 20);
    await setStock('iphone-15-pro', 5);
    const cable = { zone_id: 1, items: [{ slug: 'usb-c-cable', qty: 4 }] };
    const fee = async (over: object) => Number((await rpc('price_order', { p: order(over) })).data.delivery_fee);
    expect(await fee(cable)).toBe(3);
    await pool.query("insert into settings (key, value) values ('freeDeliveryOver', '60') on conflict (key) do update set value = excluded.value");
    expect(await fee(cable)).toBe(0);
    expect(await fee({ ...cable, promo_code: 'TEST10' })).toBe(3);
    await pool.query("update settings set value = '\"nonsense\"' where key = 'freeDeliveryOver'");
    expect(await fee(cable)).toBe(3);
    await pool.query("delete from settings where key = 'freeDeliveryOver'");
  });

  it('adds up sales, profit and customers, and leaves cancelled orders out', async () => {
    await setStock('iphone-15-pro', 10);
    await pool.query("update products set cost_price = 700 where slug = 'iphone-15-pro'");
    const a = (await rpc('place_order', { p: order() })).data;
    const b = (await rpc('place_order', { p: order({ phone: '+961 3 123 456', name: 'Same buyer' }) })).data;
    const gone = (await rpc('place_order', { p: order() })).data;
    await rpc('staff_set_order_status', { p_number: gone.number, p_status: 'cancelled', p_by: 'x' });
    await pool.query("update orders set created_at = now() - interval '9 days' where number = $1", [b.number]);
    const { data } = await rpc('staff_sales', { p_days: 7 });
    expect(data.totals.now).toEqual({ deals: 1, sales: Number(a.total), profit: 99, online: Number(a.total), shop: 0, repairs: 0 });
    expect(data.totals.before.deals).toBe(1);
    expect(data.days).toHaveLength(30);
    expect(data.days.at(-1)).toMatchObject({ deals: 1 });
    expect(data.top[0]).toMatchObject({ name: 'iPhone 15 Pro', quantity: 1 });
    const people = (await rpc('staff_customers', {})).data;
    expect(people).toHaveLength(1);
    expect(people[0]).toMatchObject({ orders: 2, spent: Number(a.total) + Number(b.total) });
    await pool.query("update products set cost_price = null where slug = 'iphone-15-pro'");
  });
});

describe('stock book', () => {
  const id = async (slug: string) => (await pool.query('select id from products where slug = $1', [slug])).rows[0].id as number;
  const move = async (reason: string, quantity: number, over: object = {}) => rpc('staff_move_stock', { p: { product_id: await id('usb-c-cable'), reason, quantity, by: 'Rana', key: randomUUID(), ...over } });
  const book = async () => (await pool.query('select change, stock_after, reason, unit_price::float, ref, by_name, note from stock_movements order by id')).rows;
  beforeEach(async () => {
    await setStock('usb-c-cable', 10);
    await setStock('iphone-15-pro', 10);
    await pool.query("delete from stock_movements; update products set cost_price = null where slug = 'usb-c-cable'");
  });

  it('writes down every order and every cancelled one, with its reference', async () => {
    const { number } = (await rpc('place_order', { p: order({ items: [{ slug: 'usb-c-cable', qty: 2 }, { slug: 'iphone-15-pro', qty: 1, storage: '256GB', color: 'Blue titanium' }] }) })).data;
    await rpc('staff_set_order_status', { p_number: number, p_status: 'cancelled', p_by: 'Rana' });
    const lines = await book();
    expect(lines).toHaveLength(4);
    expect(lines.every((l) => l.ref === number)).toBe(true);
    expect(lines.filter((l) => l.reason === 'order').map((l) => l.change).sort()).toEqual([-1, -2]);
    expect(lines.filter((l) => l.reason === 'cancelled').every((l) => l.change > 0 && l.stock_after === 10 && l.by_name === 'Rana')).toBe(true);
  });

  it('receives, sells, takes back, writes off and counts', async () => {
    expect((await move('received', 5, { unit_cost: 6, note: 'From the wholesaler' })).data.stock).toBe(15);
    expect((await move('sold', 2, { unit_price: 14 })).data.stock).toBe(13);
    expect((await move('returned', 1, { unit_price: 14 })).data.stock).toBe(14);
    expect((await move('damaged', 1)).data.stock).toBe(13);
    expect((await move('counted', 12)).data.stock).toBe(12);
    expect((await move('counted', 12)).data.stock).toBe(12);
    expect((await book()).map((l) => [l.reason, l.change, l.stock_after])).toEqual([['received', 5, 15], ['sold', -2, 13], ['returned', 1, 14], ['damaged', -1, 13], ['counted', -1, 12], ['counted', 0, 12]]);
    const { totals } = (await rpc('staff_sales', { p_days: 1 })).data;
    expect(totals.now).toMatchObject({ shop: 14, profit: 8, deals: 1 });
  });

  it('never goes below zero, never counts a retry twice, and cannot be rewritten', async () => {
    const refused = (await move('sold', 11)).data;
    expect(refused).toMatchObject({ message: 'not_that_many', details: '10' });
    const key = randomUUID();
    await Promise.all(Array.from({ length: 8 }, () => move('sold', 1, { key })));
    expect(await stock('usb-c-cable')).toBe(9);
    const results = await Promise.all(Array.from({ length: 20 }, () => move('sold', 1)));
    expect(results.filter((r) => r.ok)).toHaveLength(9);
    expect(await stock('usb-c-cable')).toBe(0);
    const erase = await fetch(`${API}/stock_movements?id=gt.0`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    expect(erase.status).toBe(403);
  });

  it('never stands in the way of another program that sells, like the old shop', async () => {
    const other = await pool.connect();
    try {
      await other.query('begin; create role old_shop; grant usage on schema public to old_shop; grant select, update on products to old_shop; alter table products disable row level security; set local role old_shop');
      await other.query("update products set stock = stock - 1, sold_count = sold_count + 1 where slug = 'usb-c-cable'");
      await other.query('reset role');
      expect((await other.query('select reason, change from stock_movements')).rows).toEqual([{ reason: 'order', change: -1 }]);
    } finally {
      await other.query('rollback');
      other.release();
    }
  });
});

describe('sale', () => {
  const prices = async () => (await pool.query("select slug, price::float, compare_at_price::float as old, storage_prices from products where slug in ('iphone-14-pro', 'iphone-15-pro', 'airpods-pro') order by slug")).rows;
  const ends = (when: string) => pool.query(`update settings set value = to_jsonb(now() ${when}) where key = 'saleEnds'`);
  const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
  let before: { slug: string; price: number; old: number | null; storage_prices: object }[];
  beforeAll(async () => { before = await prices(); });
  afterEach(async () => {
    await pool.query("delete from settings where key in ('saleTitle', 'saleEnds')");
    for (const p of before) await pool.query('update products set price = $2, compare_at_price = $3, storage_prices = $4 where slug = $1', [p.slug, p.price, p.old, p.storage_prices]);
  });

  it('ends with the last second of the last day in Beirut, and refuses a day that is over', async () => {
    expect((await rpc('staff_set_sale', { p_title: 'Sale', p_until: day(-2) })).data.message).toBe('sale_day_past');
    expect((await rpc('staff_set_sale', { p_title: ' Winter sale ', p_until: day(3) })).ok).toBe(true);
    const { rows } = await pool.query("select (select value #>> '{}' from settings where key = 'saleTitle') as title, to_char((value #>> '{}')::timestamptz at time zone 'Asia/Beirut', 'YYYY-MM-DD HH24:MI:SS') as ends from settings where key = 'saleEnds'");
    expect(rows).toEqual([{ title: 'Winter sale', ends: `${day(3)} 23:59:59` }]);
  });

  it('puts the old prices back once, only when the time is over', async () => {
    await rpc('staff_set_sale', { p_title: '', p_until: day(3) });
    expect((await rpc('end_sale', {})).data).toBe(0);
    expect(await prices()).toEqual(before);
    await ends("- interval '1 second'");
    const results = await Promise.all(Array.from({ length: 12 }, () => rpc('end_sale', {})));
    expect(results.map((r) => r.data).filter((n) => n > 0)).toHaveLength(1);
    const after = Object.fromEntries((await prices()).map((p) => [p.slug, p]));
    // 128GB was 649 instead of 699. 256GB cost more than that all along, so it stays.
    expect(after['iphone-14-pro']).toMatchObject({ price: 699, old: null, storage_prices: { '128GB': 699, '256GB': 729 } });
    expect(after['airpods-pro']).toMatchObject({ price: 219, old: null });
    expect(after['iphone-15-pro']).toEqual(before.find((p) => p.slug === 'iphone-15-pro'));
  });

  it('can end early, or lose its countdown and keep its prices', async () => {
    await rpc('staff_set_sale', { p_title: '', p_until: day(3) });
    await rpc('staff_set_sale', { p_title: '', p_until: null });
    expect((await pool.query("select 1 from settings where key like 'sale%'")).rowCount).toBe(0);
    expect((await rpc('end_sale', {})).data).toBe(0);
    expect(await prices()).toEqual(before);
    expect((await rpc('end_sale', { p_now: true })).data).toBeGreaterThan(1);
  });

  it('is closed to visitors', async () => {
    expect((await raw('rpc/end_sale', { p_now: true }, null)).ok).toBe(false);
    expect((await raw('rpc/staff_set_sale', { p_title: 'x', p_until: day(1) }, null)).ok).toBe(false);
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
