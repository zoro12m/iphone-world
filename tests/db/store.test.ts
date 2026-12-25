import { execFileSync } from 'node:child_process';
import { createHmac, randomUUID } from 'node:crypto';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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
/** Puts pieces of one size and colour on the shelf, and nothing else of that product. */
async function setStock(slug: string, n: number, storage = slug === 'iphone-15-pro' ? '256GB' : '', color = slug === 'iphone-15-pro' ? 'Blue titanium' : '') {
  await pool.query('delete from product_stock where product_id = (select id from products where slug = $1)', [slug]);
  await pool.query('insert into product_stock (product_id, storage, color, stock) select id, $2, $3, $4 from products where slug = $1', [slug, storage, color, n]);
  await pool.query('update products set stock = $2 where slug = $1', [slug, n]);
}
/** What is on the shelf of each size and colour, without the empty places. */
const shelf = async (slug: string) => Object.fromEntries((await pool.query("select concat_ws(' ', nullif(s.storage, ''), nullif(s.color, '')) as name, s.stock from product_stock s join products p on p.id = s.product_id where p.slug = $1 and s.stock > 0 order by 1", [slug])).rows.map((r) => [r.name, r.stock])) as Record<string, number>;

beforeAll(async () => {
  await pool.query('select 1');
});
afterAll(() => pool.end());
// Whatever a test did, the stock of a product is the sum of its sizes and colours.
afterEach(async () => {
  expect((await pool.query('select slug, stock from products p where stock <> (select coalesce(sum(s.stock), 0) from product_stock s where s.product_id = p.id)')).rows).toEqual([]);
});
// The browser tests use the same database, so everything they may have left behind goes as well.
beforeEach(() => pool.query("delete from ledger_link; delete from ledger_phones; delete from orders; delete from repair_bookings; delete from trade_in_requests; delete from notifications; delete from staff_login_attempts; delete from stock_movements; delete from settings where key = 'freeDeliveryOver'; update promo_codes set used_count = 0"));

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
    await setStock('iphone-15-pro', 5, '512GB');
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
    for (const table of ['products', 'orders', 'admins', 'repair_bookings', 'trade_in_requests', 'notifications', 'staff_login_attempts', 'stock_movements', 'product_stock', 'settings', 'ledger_link', 'ledger_phones']) {
      expect((await raw(table, undefined, null)).status, table).toBe(401);
    }
    for (const fn of ['place_order', 'price_order', 'book_repair']) expect((await raw(`rpc/${fn}`, { p: {} }, null)).status, fn).toBeGreaterThanOrEqual(401);
    expect((await raw('rpc/staff_login', { p_email: 'a', p_password: 'b' }, null)).status).toBe(401);
    for (const [fn, args] of [['staff_move_stock', { p: {} }], ['staff_save_product', { p_id: null, p: {}, p_by: 'x' }], ['change_stock', { p_id: 1, p_storage: '', p_color: '', p_change: 1, p_about: {} }], ['staff_save_account', { p_by: 1, p: {} }], ['staff_change_password', { p_id: 1, p_current: 'a', p_new: 'b' }], ['staff_sales', { p_days: 7 }], ['staff_customers', {}], ['hash_password', { p_password: 'long-enough' }],
      ['ledger_sync', { p_rev: 1, p_phones: [] }], ['ledger_put', { p_phones: ['a'], p: {}, p_by: 'x' }], ['ledger_take_out', { p_phone: 'a', p_by: 'x' }]] as const)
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

  const sales = async (days = 7) => (await rpc('staff_sales', { p_days: days })).data;
  const deliver = (number: string, status = 'delivered') => rpc('staff_set_order_status', { p_number: number, p_status: status, p_by: 'x' });

  it('counts an order as money only when it is delivered, with the delivery fee and the goods apart', async () => {
    await setStock('iphone-15-pro', 10);
    await pool.query("update products set cost_price = 700 where slug = 'iphone-15-pro'");
    const a = (await rpc('place_order', { p: order() })).data;
    const b = (await rpc('place_order', { p: order({ phone: '+961 3 123 456', name: 'Same buyer' }) })).data;
    const gone = (await rpc('place_order', { p: order() })).data;
    await deliver(gone.number, 'cancelled');
    // Two orders wait. Not a dollar of them is in.
    let s = await sales();
    expect(s.totals.now).toEqual({ deals: 0, sales: 0, profit: 0, online: 0, shop: 0, repairs: 0, fees: 0, uncosted: 0 });
    expect(s.waiting).toEqual({ orders: 2, amount: Number(a.total) + Number(b.total), unpriced: 0 });
    expect(s.top).toEqual([]);
    expect((await rpc('staff_customers', {})).data[0]).toMatchObject({ orders: 2, spent: 0 });

    await deliver(a.number);
    await deliver(b.number);
    // It counts on the day the money came in, not on the day of the order.
    await pool.query("update orders set history = jsonb_build_array(jsonb_build_object('status', 'delivered', 'at', now() - interval '9 days')) where number = $1", [b.number]);
    s = await sales();
    expect(s.totals.now).toEqual({ deals: 1, sales: 802, profit: 99, online: 799, shop: 0, repairs: 0, fees: 3, uncosted: 0 });
    expect(s.totals.before.deals).toBe(1);
    expect(s.waiting.orders).toBe(0);
    expect(s.days).toHaveLength(30);
    expect(s.days.at(-1)).toMatchObject({ deals: 1, sales: 802 });
    expect(s.top[0]).toMatchObject({ name: 'iPhone 15 Pro', quantity: 1 });
    const people = (await rpc('staff_customers', {})).data;
    expect(people).toHaveLength(1);
    expect(people[0]).toMatchObject({ orders: 2, spent: Number(a.total) + Number(b.total) });

    // Taken back after all: it leaves the sales again, once.
    await deliver(a.number, 'cancelled');
    expect((await sales()).totals.now).toMatchObject({ deals: 0, sales: 0, fees: 0, profit: 0 });
    await pool.query("update products set cost_price = null where slug = 'iphone-15-pro'");
  });

  it('says how many lines of the profit have no cost, instead of hiding them', async () => {
    await setStock('usb-c-cable', 5);
    await setStock('iphone-15-pro', 5);
    await pool.query("update products set cost_price = 700 where slug = 'iphone-15-pro'; update products set cost_price = null where slug = 'usb-c-cable'");
    const o = (await rpc('place_order', { p: order({ items: [{ slug: 'iphone-15-pro', qty: 1, storage: '256GB', color: 'Blue titanium' }, { slug: 'usb-c-cable', qty: 2 }] }) })).data;
    await deliver(o.number);
    expect((await sales()).totals.now).toMatchObject({ profit: 99, uncosted: 1 });
    await pool.query("update products set cost_price = null where slug = 'iphone-15-pro'");
  });

  it('finds a customer by name, town or number, also outside the latest ones', async () => {
    await setStock('usb-c-cable', 9);
    const buy = (over: object) => rpc('place_order', { p: order({ items: [{ slug: 'usb-c-cable', qty: 1 }], ...over }) });
    await buy({ name: 'Rana Haddad', phone: '70 111 222', city: 'Zahle' });
    await buy({ name: 'Karim', phone: '+961 71 333 444', city: 'Tyre' });
    const names = async (p_words: string) => (await rpc('staff_customers', { p_words })).data.map((c: { name: string }) => c.name);
    expect(await names('haddad')).toEqual(['Rana Haddad']);
    expect(await names('TYRE')).toEqual(['Karim']);
    expect(await names('071 333')).toEqual(['Karim']);
    expect(await names('')).toHaveLength(2);
    expect(await names('nobody')).toEqual([]);
  });
});

describe('a total the customer said yes to', () => {
  const cable = (over: object = {}) => order({ zone_id: 1, items: [{ slug: 'usb-c-cable', qty: 2 }], ...over });
  beforeEach(() => setStock('usb-c-cable', 9));

  it('is asked for again when a price changed in the meantime, and nothing is ordered', async () => {
    expect((await rpc('place_order', { p: cable({ expected_total: 33 }) })).ok).toBe(true);
    await pool.query("update products set price = 18 where slug = 'usb-c-cable'");
    const changed = await rpc('place_order', { p: cable({ expected_total: 33 }) });
    expect(changed.data).toMatchObject({ message: 'price_changed', details: '39.00' });
    expect(await stock('usb-c-cable')).toBe(7);
    expect((await rpc('place_order', { p: cable({ expected_total: 39 }) })).ok).toBe(true);
    await pool.query("update products set price = 15 where slug = 'usb-c-cable'");
  });

  it('gives the same receipt to a retry, also when the price changed after the order', async () => {
    const same = cable({ expected_total: 33 });
    const first = (await rpc('place_order', { p: same })).data;
    await pool.query("update products set price = 18 where slug = 'usb-c-cable'");
    expect((await rpc('place_order', { p: same })).data).toEqual(first);
    await pool.query("update products set price = 15 where slug = 'usb-c-cable'");
  });

  it('says that two lines together are more than there is, before anything is ordered', async () => {
    await setStock('usb-c-cable', 1);
    const both = [{ slug: 'usb-c-cable', qty: 1 }, { slug: 'usb-c-cable', qty: 1 }];
    const lines = (await rpc('price_order', { p: { items: both } })).data.lines;
    expect(lines.map((l: { available: boolean }) => l.available)).toEqual([false, false]);
    expect((await rpc('price_order', { p: { items: both.slice(1) } })).data.lines[0].available).toBe(true);
  });

  it('says when a promo code took free delivery away', async () => {
    await pool.query("insert into settings (key, value) values ('freeDeliveryOver', '60')");
    const quote = async (over: object) => (await rpc('price_order', { p: order({ zone_id: 1, items: [{ slug: 'usb-c-cable', qty: 4 }], ...over }) })).data;
    expect(await quote({})).toMatchObject({ delivery_fee: 0, lost_free_delivery: false });
    expect(await quote({ promo_code: 'TEST10' })).toMatchObject({ delivery_fee: 3, lost_free_delivery: true });
  });

  it('never makes a delivery fee look like the price of a phone, until staff agree one', async () => {
    await pool.query("update products set price_on_request = true where slug = 'usb-c-cable'");
    const o = (await rpc('place_order', { p: cable({ expected_total: 3 }) })).data;
    expect(o).toMatchObject({ total: 3, has_price_on_request: true });
    const seen = async () => (await rpc('track', { p_number: o.number, p_phone: '03123456' })).data;
    expect(await seen()).toMatchObject({ has_price_on_request: true, items: [{ price_on_request: true, unit_price: 0 }] });
    const item = (await pool.query('select i.id from order_items i join orders o on o.id = i.order_id where o.number = $1', [o.number])).rows[0].id;
    expect((await rpc('staff_agree_price', { p_number: o.number, p_item: item, p_price: 0 })).data.message).toBe('bad_price');
    // A typing mistake can be corrected.
    await rpc('staff_agree_price', { p_number: o.number, p_item: item, p_price: 120 });
    const agreed = await rpc('staff_agree_price', { p_number: o.number, p_item: item, p_price: 12 });
    expect(agreed.data).toMatchObject({ subtotal: 24, total: 27, has_price_on_request: false });
    expect(await seen()).toMatchObject({ total: 27, has_price_on_request: false });
    await pool.query("update products set price_on_request = false where slug = 'usb-c-cable'");
    // The price of a normal line is never touched this way.
    const normal = (await rpc('place_order', { p: cable() })).data;
    const other = (await pool.query('select i.id from order_items i join orders o on o.id = i.order_id where o.number = $1', [normal.number])).rows[0].id;
    expect((await rpc('staff_agree_price', { p_number: normal.number, p_item: other, p_price: 1 })).data.message).toBe('not_found');
  });

  it('turns a chat into one confirmed order, written down by staff', async () => {
    const chat = cable({ staff: 'Rana', admin_note: 'Asked on WhatsApp', payment_method: 'pickup' });
    const [a, b] = await Promise.all([rpc('place_order', { p: chat }), rpc('place_order', { p: chat })]);
    expect(a.data.number).toBe(b.data.number);
    expect(a.data.status).toBe('confirmed');
    expect(await stock('usb-c-cable')).toBe(7);
    const [row] = (await pool.query('select source, admin_note, history from orders')).rows;
    expect(row).toMatchObject({ source: 'staff', admin_note: 'Asked on WhatsApp', history: [{ status: 'confirmed', by: 'Rana' }] });
    expect((await pool.query('select count(*)::int n from notifications')).rows[0].n).toBe(0);
  });

  it('keeps names, numbers and addresses out of the messages to the phones of the shop', async () => {
    await rpc('place_order', { p: cable() });
    await rpc('book_repair', { p: { key: randomUUID(), name: 'Test buyer', phone: '03 123 456', model: 'iPhone 15', services: ['screen'], date: '', time: '' } });
    await rpc('request_trade_in', { p: { key: randomUUID(), name: 'Test buyer', phone: '03 123 456', model: 'iPhone 13', storage: '128GB', condition: 'good', battery: '', low: 100, high: 120, wanted: 'iPhone 16 Pro, 256GB' } });
    const texts = (await pool.query('select body from notifications order by id')).rows.map((r) => r.body as string);
    expect(texts).toHaveLength(3);
    for (const t of texts) expect(t).not.toMatch(/Test buyer|123 456|Main street|Testville/);
    expect(texts[0]).toContain('2x USB-C to USB-C cable');
  });
});

describe('repair visits', () => {
  it('is a request until staff confirm a day, which may be another one', async () => {
    const book = async (date: string) => (await rpc('book_repair', { p: { key: randomUUID(), name: 'Test buyer', phone: '03 123 456', model: 'iPhone 15', services: ['screen'], date, time: 'Morning' } })).data;
    const asked = await book('2027-03-01');
    expect(asked.status).toBe('booked');
    const seen = async (number: string) => (await rpc('track', { p_number: number, p_phone: '03123456' })).data;
    await rpc('staff_update_repair', { p_number: asked.number, p_status: 'visit_confirmed', p_quote: null, p_by: 'x', p_date: '2027-03-02', p_time: 'Evening' });
    expect(await seen(asked.number)).toMatchObject({ status: 'visit_confirmed', preferred_date: '2027-03-02', preferred_time: 'Evening' });
    // Without a day there is nothing to confirm. The old way of calling it still works.
    const anyDay = await book('');
    const old = { p_number: anyDay.number, p_quote: null, p_by: 'x' };
    expect((await rpc('staff_update_repair', { ...old, p_status: 'visit_confirmed' })).data.message).toBe('choose_visit_day');
    expect((await rpc('staff_update_repair', { ...old, p_status: 'received' })).ok).toBe(true);
    expect((await rpc('staff_update_repair', { ...old, p_status: 'nonsense' })).ok).toBe(false);
  });
});

describe('small counts', () => {
  const words = async () => (await rpc('staff_counts', { p_days: 7 })).data;
  beforeEach(() => pool.query('delete from site_counts'));

  it('adds up what happened, and keeps the words the search has no answer for', async () => {
    await Promise.all(Array.from({ length: 5 }, () => rpc('count_event', { p_event: 'bag' })));
    await rpc('count_event', { p_event: 'search' });
    for (const w of ['Galaxy  S25', 'galaxy s25', 'ipad']) await rpc('count_event', { p_event: 'search_none', p_label: w });
    expect(await words()).toEqual({ bags: 5, chats: 0, searches: 4, none: 3, orders: 0, words: [{ words: 'galaxy s25', times: 2 }, { words: 'ipad', times: 1 }] });
  });

  it('never keeps a phone number, an email or a reference, and cannot be filled up', async () => {
    for (const w of ['70 123 456', '+961-3-123-456', 'me@example.test', 'IW-7K2MQX', 'x']) await rpc('count_event', { p_event: 'search_none', p_label: w });
    expect((await pool.query('select * from site_counts')).rows).toEqual([]);
    await pool.query("insert into site_counts select (now() at time zone 'Asia/Beirut')::date, 'search_none', 'word ' || g, 1 from generate_series(1, 200) g");
    await rpc('count_event', { p_event: 'search_none', p_label: 'one more' });
    expect((await pool.query("select label from site_counts where label not like 'word %'")).rows).toEqual([{ label: '' }]);
    expect((await rpc('count_event', { p_event: 'anything' })).data.message).toBe('bad_event');
  });

  it('is closed to visitors', async () => {
    for (const [name, args] of [['count_event', { p_event: 'bag' }], ['staff_counts', { p_days: 7 }], ['staff_agree_price', { p_number: 'x', p_item: 1, p_price: 1 }], ['staff_customers', {}]] as const) expect((await raw(`rpc/${name}`, args, null)).ok, name).toBe(false);
    expect((await raw('site_counts?select=*', undefined, null)).ok).toBe(false);
  });
});

describe('stock book', () => {
  const id = async (slug: string) => (await pool.query('select id from products where slug = $1', [slug])).rows[0].id as number;
  const move = async (reason: string, quantity: number, over: object = {}) => rpc('staff_move_stock', { p: { product_id: await id('usb-c-cable'), reason, pieces: [{ quantity }], by: 'Rana', key: randomUUID(), ...over } });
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

describe('stock for each colour and size', () => {
  const phone = 'iphone-15-pro';
  const id = async (slug = phone) => (await pool.query('select id from products where slug = $1', [slug])).rows[0].id as number;
  const item = (storage: string, color: string, qty = 1) => ({ slug: phone, qty, storage, color });
  const move = async (reason: string, pieces: object[], over: object = {}) => rpc('staff_move_stock', { p: { product_id: await id(), reason, pieces, by: 'Rana', key: randomUUID(), ...over } });
  const book = async () => (await pool.query('select storage, color, change, stock_after as left, reason, unit_price::float as price from stock_movements order by id')).rows;
  const fields = async () => {
    const { id: _id, slug: _slug, stock: _stock, ...rest } = (await pool.query('select id, slug, name_en, description_en, brand, category_id, price::float, compare_at_price::float, cost_price::float, stock, low_stock_threshold, active, featured, best_seller, preorder, price_on_request, condition, storage_options, storage_prices, colors, images, specs, compatible_models from products where slug = $1', [phone])).rows[0];
    return rest;
  };
  const save = async (over: object) => rpc('staff_save_product', { p_id: await id(), p: { ...before, ...over }, p_by: 'Rana' });
  const hex = (...names: string[]) => names.map((name) => ({ name, hex: '#112233' }));
  let before: Awaited<ReturnType<typeof fields>>;
  beforeAll(async () => { before = await fields(); });
  beforeEach(async () => {
    await setStock(phone, 3, '256GB', 'Black titanium');
    await pool.query('delete from stock_movements');
  });
  afterEach(async () => {
    await save({});
    await pool.query("delete from products where slug like 'test-%'");
  });

  it('sells only the colour and size that is there', async () => {
    const quote = (await rpc('price_order', { p: order({ items: [item('256GB', 'Black titanium', 4), item('256GB', 'Blue titanium'), item('512GB', 'Black titanium')] }) })).data;
    expect(quote.lines.map((l: { left: number; available: boolean }) => [l.left, l.available])).toEqual([[3, false], [0, false], [0, false]]);
    const blue = (await rpc('place_order', { p: order({ items: [item('256GB', 'Blue titanium')] }) })).data;
    expect(blue).toMatchObject({ message: 'out_of_stock', details: 'iPhone 15 Pro, 256GB, Blue titanium' });
    expect((await rpc('place_order', { p: order({ items: [item('256GB', 'Black titanium', 2)] }) })).ok).toBe(true);
    expect(await shelf(phone)).toEqual({ '256GB Black titanium': 1 });
    expect(await book()).toEqual([{ storage: '256GB', color: 'Black titanium', change: -2, left: 1, reason: 'order', price: null }]);
  });

  it('sells the last blue one once, while the black ones go on selling', async () => {
    await pool.query("insert into product_stock values ($1, '256GB', 'Blue titanium', 1) on conflict (product_id, storage, color) do update set stock = 1", [await id()]);
    await pool.query('update products set stock = 4 where slug = $1', [phone]);
    const results = await Promise.all(Array.from({ length: 40 }, (_, i) => rpc('place_order', { p: order({ items: [item('256GB', i % 2 ? 'Blue titanium' : 'Black titanium')] }) })));
    expect(results.filter((r, i) => i % 2 && r.ok)).toHaveLength(1);
    expect(results.filter((r, i) => !(i % 2) && r.ok)).toHaveLength(3);
    expect(results.every((r) => r.ok || r.data.message === 'out_of_stock')).toBe(true);
    expect(await shelf(phone)).toEqual({});
  });

  it('gives a cancelled piece back to its own colour and size, also when that colour left the list', async () => {
    const { number } = (await rpc('place_order', { p: order({ items: [item('256GB', 'Black titanium', 2)] }) })).data;
    await save({ colors: hex('Blue titanium', 'Natural titanium') });
    await rpc('staff_set_order_status', { p_number: number, p_status: 'cancelled', p_by: 'Rana' });
    expect(await shelf(phone)).toEqual({ '256GB Black titanium': 3 });
    // It is on the shelf, and not for sale on the site.
    expect((await rpc('price_order', { p: order({ items: [item('256GB', 'Black titanium')] }) })).data.message).toBe('choose_color');
    expect((await move('sold', [{ storage: '256GB', color: 'Black titanium', quantity: 1 }])).data.stock).toBe(2);
  });

  it('writes a delivery of several colours down at once, all of it or nothing, and a retry only once', async () => {
    const delivery = [{ storage: '256GB', color: 'Blue titanium', quantity: 2 }, { storage: '512GB', color: 'Natural titanium', quantity: 1 }];
    const wrong = await move('received', [...delivery, { storage: '512GB', color: 'Pink', quantity: 1 }]);
    expect(wrong.data.message).toBe('choose_piece');
    expect((await move('received', [...delivery, { storage: '512GB', quantity: 1 }])).data.message).toBe('choose_piece');
    expect(await shelf(phone)).toEqual({ '256GB Black titanium': 3 });
    const key = randomUUID();
    await Promise.all(Array.from({ length: 6 }, () => move('received', delivery, { key, unit_cost: 610 })));
    expect(await shelf(phone)).toEqual({ '256GB Black titanium': 3, '256GB Blue titanium': 2, '512GB Natural titanium': 1 });
    expect((await book()).map((l) => [l.storage, l.color, l.change, l.left])).toEqual([['256GB', 'Blue titanium', 2, 2], ['512GB', 'Natural titanium', 1, 1]]);
    expect(await stock(phone)).toBe(6);
  });

  it('counts only what was counted, and sells at the price of that size', async () => {
    await move('counted', [{ storage: '256GB', color: 'Black titanium', quantity: 1 }, { storage: '512GB', color: 'Blue titanium', quantity: 2 }]);
    expect(await shelf(phone)).toEqual({ '256GB Black titanium': 1, '512GB Blue titanium': 2 });
    expect((await move('sold', [{ storage: '512GB', color: 'Blue titanium', quantity: 3 }])).data).toMatchObject({ message: 'not_that_many', details: '2' });
    await move('sold', [{ storage: '512GB', color: 'Blue titanium', quantity: 1 }]);
    await move('counted', [{ storage: '256GB', color: 'Black titanium', quantity: 1 }]);
    await move('counted', [{ storage: '256GB', color: 'Black titanium', quantity: 1 }, { storage: '512GB', color: 'Blue titanium', quantity: 1 }]);
    expect((await book()).slice(2)).toEqual([
      { storage: '512GB', color: 'Blue titanium', change: -1, left: 1, reason: 'sold', price: 999 },
      { storage: '256GB', color: 'Black titanium', change: 0, left: 1, reason: 'counted', price: null },
      { storage: null, color: null, change: 0, left: 2, reason: 'counted', price: null },
    ]);
  });

  it('keeps the pieces when a colour or size gets another name, even when two names change places', async () => {
    await move('received', [{ storage: '256GB', color: 'Blue titanium', quantity: 1 }]);
    await save({ colors: hex('Black titanium', 'Blue titanium', 'Natural titanium'), renamed: { sizes: {}, colors: { 'Blue titanium': 'Black titanium', 'Black titanium': 'Blue titanium' } } });
    expect(await shelf(phone)).toEqual({ '256GB Black titanium': 1, '256GB Blue titanium': 3 });
    await save({ storage_options: ['256 GB', '512GB'], renamed: { sizes: { '256GB': '256 GB' }, colors: {} } });
    expect(await shelf(phone)).toEqual({ '256 GB Black titanium': 1, '256 GB Blue titanium': 3 });
    expect((await book()).filter((l) => l.reason !== 'received')).toEqual([]);
    await save({ renamed: { sizes: { '256 GB': '256GB' }, colors: {} } });
  });

  it('keeps the cost when somebody saves who may not see it, and remembers what fits every iPhone', async () => {
    const [was] = (await pool.query("update products set cost_price = 7 where slug = 'usb-c-cable' returning *")).rows;
    const { cost_price: _cost, id, ...rest } = was;
    await rpc('staff_save_product', { p_id: id, p: { ...rest, fits_all: true, arrives: 'Early March' }, p_by: 'x' });
    const now = async () => (await pool.query('select cost_price::float, fits_all, arrives from products where id = $1', [id])).rows[0];
    expect(await now()).toEqual({ cost_price: 7, fits_all: true, arrives: 'Early March' });
    await rpc('staff_save_product', { p_id: id, p: { ...rest, cost_price: null, fits_all: was.fits_all, arrives: '' }, p_by: 'x' });
    expect(await now()).toEqual({ cost_price: null, fits_all: was.fits_all, arrives: '' });
  });

  it('takes whoever waits for a colour along to its new name', async () => {
    const waiting = async () => (await pool.query("select storage, color from public.stock_alerts where phone = '70999123'")).rows;
    await pool.query("insert into public.stock_alerts (product_id, phone, storage, color) select id, '70999123', '256GB', 'Blue titanium' from public.products where slug = $1", [phone]);
    try {
      await save({ colors: hex('Navy titanium', 'Black titanium', 'Natural titanium'), renamed: { sizes: {}, colors: { 'Blue titanium': 'Navy titanium' } } });
      expect(await waiting()).toEqual([{ storage: '256GB', color: 'Navy titanium' }]);
    } finally {
      await save({ renamed: { sizes: {}, colors: { 'Navy titanium': 'Blue titanium' } } });
      await pool.query("delete from public.stock_alerts where phone = '70999123'");
    }
  });

  it('never guesses which ones they are: pieces without a colour wait to be counted', async () => {
    await save({ storage_options: [], storage_prices: {}, colors: [] });
    expect(await shelf(phone)).toEqual({ '': 3 });
    expect((await rpc('price_order', { p: order({ items: [{ slug: phone, qty: 1, storage: '256GB', color: 'Black titanium' }] }) })).data.lines[0]).toMatchObject({ storage: null, color: null, left: 3, available: true });
    // One size: that is what they are. Three colours: nobody knows.
    await save({ storage_options: ['256GB'] });
    expect(await shelf(phone)).toEqual({ '256GB': 3 });
    expect((await rpc('price_order', { p: order() })).data.lines[0]).toMatchObject({ left: 0, available: false });
    await move('counted', [{ storage: '256GB', color: '', quantity: 0 }, { storage: '256GB', color: 'Blue titanium', quantity: 2 }, { storage: '256GB', color: 'Black titanium', quantity: 1 }]);
    expect(await shelf(phone)).toEqual({ '256GB Black titanium': 1, '256GB Blue titanium': 2 });
    expect((await rpc('price_order', { p: order() })).data.lines[0]).toMatchObject({ left: 2, available: true });
  });

  it('adds a product with a number for each, and changes one without touching its stock', async () => {
    const fresh = { ...before, slug: 'test-phone', name_en: 'Test phone', cost_price: 500, pieces: [{ storage: '256GB', color: 'Blue titanium', quantity: 2 }, { storage: '512GB', color: 'Blue titanium', quantity: 0 }, { storage: '512GB', color: 'Black titanium', quantity: 1 }] };
    const made = await rpc('staff_save_product', { p_id: null, p: fresh, p_by: 'Rana' });
    expect(made.data).toBeGreaterThan(0);
    expect(await shelf('test-phone')).toEqual({ '256GB Blue titanium': 2, '512GB Black titanium': 1 });
    expect((await pool.query("select reason, change, by_name, unit_cost::float as cost from stock_movements where product_name = 'Test phone' order by id")).rows).toEqual([{ reason: 'added', change: 2, by_name: 'Rana', cost: 500 }, { reason: 'added', change: 1, by_name: 'Rana', cost: 500 }]);
    await rpc('staff_save_product', { p_id: made.data, p: { ...fresh, name_en: 'Test phone two', stock: 500, pieces: [{ storage: '256GB', color: 'Blue titanium', quantity: 90 }] }, p_by: 'Rana' });
    expect((await pool.query("select name_en, stock, slug from products where id = $1", [made.data])).rows).toEqual([{ name_en: 'Test phone two', stock: 3, slug: 'test-phone' }]);
    expect((await rpc('staff_save_product', { p_id: null, p: { ...fresh, slug: 'test-other', pieces: [{ storage: '1TB', color: 'Blue titanium', quantity: 1 }] }, p_by: 'x' })).data.message).toBe('choose_piece');
    expect((await pool.query("select 1 from products where slug = 'test-other'")).rowCount).toBe(0);
    expect((await rpc('staff_save_product', { p_id: 987654, p: fresh, p_by: 'x' })).data.message).toBe('not_found');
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

describe('phones of the ledger', () => {
  const slug = 'iphone-15-pro';
  const id = async (name = slug) => (await pool.query('select id from products where slug = $1', [name])).rows[0].id as number;
  const phone = (n: string, over: object = {}) => ({ id: n, name: '13 pro', imei: `35000000000000${n}`, storage: '256', color: 'blue', battery: '88', is_new: false, asking: null, ...over });
  let rev = 0;
  /** The ledger has exactly these phones now. */
  const has = async (...phones: object[]) => (await rpc('ledger_sync', { p_rev: ++rev, p_phones: phones })).data as { shop: boolean };
  const own = (n: string, over: object = {}) => ({
    slug: `test-ledger-${n}`, name_en: 'iPhone 13 Pro', description_en: '', brand: 'Apple', category_id: null, price: 379, compare_at_price: null, low_stock_threshold: 0, active: true, featured: false, best_seller: false,
    preorder: false, price_on_request: false, condition: 'used', storage_options: ['256GB'], storage_prices: {}, colors: [{ name: 'Sierra blue', hex: '#a7c1d9' }], images: [], specs: [], compatible_models: [],
    pieces: [{ storage: '256GB', color: 'Sierra blue', quantity: 1 }], ...over,
  });
  const put = (n: string | string[], p: object) => rpc('ledger_put', { p_phones: [n].flat(), p, p_by: 'Rana' });
  const row = async (n: string) => (await pool.query('select f.product_id, f.gone_at is not null as gone, f.taken, f.hid, f.added, f.piece_storage as storage, f.piece_color as color, o.number as "order" from ledger_phones f left join orders o on o.id = f.order_id where f.id = $1', [n])).rows[0];
  const shows = async (name: string) => (await pool.query('select active, stock from products where slug = $1', [name])).rows[0];
  const book = async () => (await pool.query('select reason, change, note, by_name as by from stock_movements order by id')).rows;
  const buy = (over: object = {}) => rpc('place_order', { p: order(over) });
  const cancel = (number: string) => rpc('staff_set_order_status', { p_number: number, p_status: 'cancelled', p_by: 'Rana' });
  /** Three new phones of one kind: two that came from the ledger, and one that was there before. */
  const shelfOfThree = async () => {
    await setStock(slug, 1);
    await has(phone('1', { is_new: true }), phone('2', { is_new: true }));
    for (const n of ['1', '2']) expect((await put(n, { product_id: await id(), storage: '256GB', color: 'Blue titanium' })).ok).toBe(true);
    await pool.query('delete from stock_movements');
  };

  beforeEach(async () => {
    rev = 0;
    await setStock(slug, 0);
    await pool.query("delete from stock_movements; insert into ledger_link (email, project, token) values ('site@example.test', '{}', 'locked')");
  });
  afterEach(async () => {
    // Whatever happened, no phone is offered in the shop that is not there.
    const { rows } = await pool.query(`select f.id from ledger_phones f left join product_stock s on s.product_id = f.product_id and s.storage = f.piece_storage and s.color = f.piece_color
      where f.product_id is not null and f.gone_at is null and f.order_id is null group by f.id, f.product_id, f.piece_storage, f.piece_color
      having coalesce(max(s.stock), 0) < (select count(*) from ledger_phones o where o.product_id = f.product_id and o.piece_storage = f.piece_storage and o.piece_color = f.piece_color and o.gone_at is null and o.order_id is null)`);
    expect(rows).toEqual([]);
    await pool.query("delete from products where slug like 'test-ledger-%'");
  });

  it('remembers what the ledger has, and changes nothing in the shop by itself', async () => {
    expect(await has(phone('1'), phone('2', { asking: 450 }))).toEqual({ shop: false });
    expect((await pool.query('select id, name, imei, storage, color, battery, asking::float, gone_at, product_id from ledger_phones order by id')).rows).toEqual([
      { id: '1', name: '13 pro', imei: '350000000000001', storage: '256', color: 'blue', battery: '88', asking: null, gone_at: null, product_id: null },
      { id: '2', name: '13 pro', imei: '350000000000002', storage: '256', color: 'blue', battery: '88', asking: 450, gone_at: null, product_id: null }]);
    // Somebody corrects it there.
    await has(phone('1', { name: '13 Pro Max' }), phone('2'));
    expect((await pool.query('select name, asking from ledger_phones order by id')).rows).toEqual([{ name: '13 Pro Max', asking: null }, { name: '13 pro', asking: null }]);
    expect(await book()).toEqual([]);
    const { rows: [link] } = await pool.query('select rev::int, looked_at is not null as looked, problem from ledger_link');
    expect(link).toEqual({ rev: 2, looked: true, problem: null });
  });

  it('puts a pre-owned phone in the shop, and takes it out when the ledger sold it', async () => {
    await has(phone('1'));
    const { data: product } = await put('1', { product: own('a') });
    expect(await row('1')).toMatchObject({ product_id: product, storage: '256GB', color: 'Sierra blue', added: true, gone: false });
    expect(await shows('test-ledger-a')).toEqual({ active: true, stock: 1 });
    expect(await has()).toEqual({ shop: true });
    expect(await shows('test-ledger-a')).toEqual({ active: false, stock: 0 });
    expect(await book()).toEqual([{ reason: 'added', change: 1, note: null, by: 'Rana' }, { reason: 'ledger', change: -1, note: 'IMEI 350000000000001', by: null }]);
    // Nothing happens twice, and the money of that sale is in the ledger, not here.
    expect(await has()).toEqual({ shop: false });
    expect((await rpc('staff_sales', { p_days: 7 })).data.totals.now).toMatchObject({ sales: 0, deals: 0 });
    // The sale is undone there.
    expect(await has(phone('1'))).toEqual({ shop: true });
    expect(await shows('test-ledger-a')).toEqual({ active: true, stock: 1 });
    expect(await row('1')).toMatchObject({ gone: false, taken: false, hid: false });
  });

  it('ignores an answer that is older than what it knows', async () => {
    await has(phone('1'));
    await put('1', { product: own('a') });
    const late = rev;
    await has(phone('1'), phone('2'));
    expect((await rpc('ledger_sync', { p_rev: late, p_phones: [] })).data).toEqual({ shop: false });
    expect(await shows('test-ledger-a')).toEqual({ active: true, stock: 1 });
    // And one that is no list at all.
    expect((await rpc('ledger_sync', { p_rev: 99, p_phones: { error: 'no' } })).data.message).toBe('bad_answer');
    expect((await row('2')).gone).toBe(false);
  });

  it('takes several that are the same at once, and lets them leave one by one', async () => {
    const same = { is_new: true, name: '17 pro', color: 'silver' };
    await has(phone('1', same), phone('2', same), phone('3', same), phone('4', same));
    // One piece for each, all in the same size and colour.
    const pieces = (...n: number[]) => ({ product: own('a', { condition: 'new', storage_options: ['256GB', '512GB'], pieces: n.map((quantity, i) => ({ storage: ['256GB', '512GB'][i], color: 'Sierra blue', quantity })) }) });
    for (const wrong of [pieces(2), pieces(2, 1), pieces(0, 0)]) expect((await put(['1', '2', '3'], wrong)).data.message).toBe('choose_piece');
    expect((await pool.query("select 1 from products where slug = 'test-ledger-a'")).rowCount).toBe(0);
    const { data: product } = await put(['1', '2', '3'], pieces(0, 3));
    expect(await shows('test-ledger-a')).toEqual({ active: true, stock: 3 });
    expect(await row('3')).toMatchObject({ product_id: product, storage: '512GB', color: 'Sierra blue' });
    // One of them is in the shop, so nothing happens to the other.
    expect((await put(['3', '4'], { product_id: product, storage: '512GB', color: 'Sierra blue' })).data.message).toBe('phone_in_shop');
    expect((await put(['4', '5'], { product_id: product, storage: '512GB', color: 'Sierra blue' })).data.message).toBe('phone_gone');
    expect((await put([], { product_id: product })).data.message).toBe('phone_gone');
    expect((await row('4')).product_id).toBeNull();
    await has(phone('2', same), phone('4', same));
    expect(await shows('test-ledger-a')).toEqual({ active: true, stock: 1 });
  });

  it('adds new phones to a product, or says that they are counted already', async () => {
    await setStock(slug, 1);
    await has(phone('1', { is_new: true }), phone('2', { is_new: true }), phone('3', { is_new: true }));
    const there = { product_id: await id(), storage: '256GB', color: 'Blue titanium' };
    expect((await put('1', { ...there, counted: true })).ok).toBe(true);
    expect(await stock(slug)).toBe(1);
    // That piece is taken now.
    expect((await put('2', { ...there, counted: true })).data.message).toBe('none_counted');
    expect((await put('2', there)).ok).toBe(true);
    expect(await stock(slug)).toBe(2);
    expect((await book()).at(-1)).toEqual({ reason: 'received', change: 1, note: 'IMEI 350000000000002', by: 'Rana' });
    expect((await put('2', there)).data.message).toBe('phone_in_shop');
    expect((await put('3', { ...there, storage: '2TB' })).data.message).toBe('choose_piece');
    expect((await put('nobody', there)).data.message).toBe('phone_gone');
    expect((await put('3', { ...there, product_id: 999999 })).data.message).toBe('not_found');
    expect((await put('3', { product: own('b', { pieces: [{ storage: '256GB', color: 'Sierra blue', quantity: 2 }] }) })).data.message).toBe('choose_piece');
    // One leaves. A new model stays in the shop, also when it is sold out.
    await has(phone('1', { is_new: true }));
    expect(await stock(slug)).toBe(1);
    await has();
    expect(await shows(slug)).toEqual({ active: true, stock: 0 });
  });

  it('takes a phone out of the shop again as if nothing had happened', async () => {
    await shelfOfThree();
    await has(phone('1', { is_new: true }), phone('2', { is_new: true }), phone('3', { is_new: true }));
    await put('3', { product_id: await id(), storage: '256GB', color: 'Blue titanium', counted: true });
    expect(await stock(slug)).toBe(3);
    expect((await rpc('ledger_take_out', { p_phone: '3', p_by: 'Rana' })).ok).toBe(true);
    expect(await stock(slug)).toBe(3);
    expect((await rpc('ledger_take_out', { p_phone: '2', p_by: 'Rana' })).ok).toBe(true);
    expect(await stock(slug)).toBe(2);
    expect((await row('2')).product_id).toBeNull();
    expect((await book()).at(-1)).toEqual({ reason: 'edited', change: -1, note: 'IMEI 350000000000002', by: 'Rana' });
    // A pre-owned one leaves its page empty, so the page goes.
    await has(phone('4'));
    await put('4', { product: own('c') });
    await rpc('ledger_take_out', { p_phone: '4', p_by: 'Rana' });
    expect(await shows('test-ledger-c')).toEqual({ active: false, stock: 0 });
  });

  it('knows which phone an order is for, and counts it once', async () => {
    await shelfOfThree();
    const { data: first } = await buy();
    expect((await row('1')).order).toBe(first.number);
    expect(await stock(slug)).toBe(2);
    expect((await rpc('ledger_take_out', { p_phone: '1', p_by: 'Rana' })).data.message).toBe('phone_ordered');
    // The shop writes that sale in the ledger too. The piece is gone since the order.
    await has(phone('2', { is_new: true }));
    expect(await stock(slug)).toBe(2);
    // The next one goes with two pieces: the phone of the ledger and the one that was there before.
    const { data: second } = await buy({ items: [{ slug, qty: 2, storage: '256GB', color: 'Blue titanium' }] });
    expect(second.number).toMatch(/^IW-/);
    expect((await row('2')).order).toBe(second.number);
    expect(await stock(slug)).toBe(0);
  });

  it('puts a phone back when its order is cancelled, unless the ledger sold it', async () => {
    await shelfOfThree();
    const { data: first } = await buy();
    await cancel(first.number);
    expect(await stock(slug)).toBe(3);
    expect((await row('1')).order).toBeNull();
    const { data: second } = await buy();
    await has(phone('2', { is_new: true }));
    await cancel(second.number);
    // It is sold there, so it is not on the shelf.
    expect(await stock(slug)).toBe(2);
    expect(await row('1')).toMatchObject({ gone: true, taken: true, order: null });
    // They undo it there as well.
    await has(phone('1', { is_new: true }), phone('2', { is_new: true }));
    expect(await stock(slug)).toBe(3);
  });

  it('sells a phone of the ledger only on fresh knowledge', async () => {
    await shelfOfThree();
    const age = (minutes: number) => pool.query("update ledger_link set looked_at = now() - make_interval(mins => $1)", [minutes]);
    await age(5);
    expect((await buy({ ledger_age: 60 })).data.message).toBe('look_first');
    expect(await stock(slug)).toBe(3);
    // Not answering is all right for a while.
    expect((await buy({ ledger_age: 1800 })).ok).toBe(true);
    await age(40);
    expect((await buy({ ledger_age: 1800 })).data.message).toBe('look_first');
    // Whatever has nothing to do with the ledger goes on.
    expect((await buy({ ledger_age: 60, items: [{ slug: 'usb-c-cable', qty: 1 }] })).ok).toBe(true);
    // The same order again gets the same answer, however old the look is.
    await age(0);
    const same = order({ ledger_age: 60 });
    const { data: placed } = await rpc('place_order', { p: same });
    await age(90);
    expect((await rpc('place_order', { p: same })).data.number).toBe(placed.number);
    // Nobody is linked any more: the shop counts by itself.
    await pool.query('delete from ledger_link');
    expect((await buy({ ledger_age: 60 })).ok).toBe(true);
    await setStock('usb-c-cable', 14);
  });

  it('does not let the desk sell what the ledger still has', async () => {
    await shelfOfThree();
    const move = async (reason: string, quantity: number) => rpc('staff_move_stock', { p: { product_id: await id(), reason, by: 'Rana', key: randomUUID(), pieces: [{ storage: '256GB', color: 'Blue titanium', quantity }] } });
    // The one that was there before can go.
    expect((await move('sold', 1)).data).toEqual({ stock: 2 });
    for (const [reason, quantity] of [['sold', 1], ['damaged', 1], ['counted', 1], ['counted', 0]] as const) expect((await move(reason, quantity)).data.message, `${reason} ${quantity}`).toBe('still_in_ledger');
    expect((await move('counted', 2)).ok).toBe(true);
    expect((await move('received', 1)).data).toEqual({ stock: 3 });
    await pool.query('delete from ledger_link');
    expect((await move('sold', 3)).data).toEqual({ stock: 0 });
    // So that what the test looks at in the end is true.
    await pool.query('delete from ledger_phones');
  });

  it('follows a size or colour that gets another name, and a product that is deleted', async () => {
    await has(phone('1'));
    const { data: product } = await put('1', { product: own('d') });
    const { pieces: _pieces, slug: _slug, ...fields } = own('d', { storage_options: ['256 GB'], colors: [{ name: 'Blue', hex: '#a7c1d9' }], cost_price: null });
    expect((await rpc('staff_save_product', { p_id: product, p: { ...fields, renamed: { sizes: { '256GB': '256 GB' }, colors: { 'Sierra blue': 'Blue' } } }, p_by: 'Rana' })).ok).toBe(true);
    expect(await row('1')).toMatchObject({ storage: '256 GB', color: 'Blue' });
    await has();
    expect(await shows('test-ledger-d')).toEqual({ active: false, stock: 0 });
    await has(phone('1'));
    await pool.query('delete from products where id = $1', [product]);
    expect((await row('1')).product_id).toBeNull();
    expect((await put('1', { product: own('d') })).ok).toBe(true);
  });

  it('never sells a phone twice, however fast everything happens', async () => {
    for (let i = 0; i < 6; i++) {
      await pool.query('delete from orders; delete from ledger_phones');
      await setStock(slug, 0);
      const phones = ['1', '2', '3'].map((n) => phone(n, { is_new: true }));
      await has(...phones);
      for (const p of phones) await put(p.id, { product_id: await id(), storage: '256GB', color: 'Blue titanium' });
      // Two of them are sold in the ledger while eight people order and two looks run at once.
      rev++;
      const results = await Promise.all([
        ...Array.from({ length: 8 }, () => buy()), rpc('ledger_sync', { p_rev: rev, p_phones: [phones[2]] }), rpc('ledger_sync', { p_rev: rev, p_phones: [phones[2]] }),
        ...phones.map((p) => rpc('ledger_take_out', { p_phone: p.id, p_by: 'Rana' }))]);
      for (const r of results.slice(0, 8)) if (!r.ok) expect(r.data.message).toBe('out_of_stock');
      for (const r of results.slice(8, 10)) expect(r.ok).toBe(true);
      const orders = results.slice(0, 8).filter((r) => r.ok).length;
      const tied = (await pool.query('select count(*)::int as n from ledger_phones where order_id is not null')).rows[0].n;
      expect(tied).toBe(orders);
      const { rows: [{ free }] } = await pool.query('select count(*)::int as free from ledger_phones where product_id is not null and gone_at is null and order_id is null');
      expect(await stock(slug)).toBe(free);
    }
  });
});

describe('the weekly copy', () => {
  const skipped = ['ledger_link', 'notifications', 'staff_devices', 'staff_login_attempts'];
  const tables = async (db: pg.Pool) => (await db.query("select relname as name from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' order by 1")).rows.map((r) => r.name as string);
  /** Everything in a table, without the passwords, in an order that does not depend on how it was written. */
  const all = async (db: pg.Pool, table: string) => (await db.query(`select to_jsonb(t) - 'password_hash' as row from public.${table} t order by (to_jsonb(t) - 'password_hash')::text`)).rows.map((r) => r.row);
  /** What people really type, and what breaks a badly written copy. */
  const odd = 'O\'Neil "Nono" \\ $copy$ $1 %s {a} \u{1F69A}\n\u0628\u064a\u0631\u0648\u062a; drop table orders; --';

  /** A shop where a bit of everything happened. */
  async function busyShop() {
    const customer = randomUUID();
    await pool.query('insert into auth.users (id, email) values ($1, $2)', [customer, 'buyer@example.test']);
    await setStock('iphone-15-pro', 5);
    const { data: first } = await rpc('place_order', { p: order({ address: odd, notes: odd, promo: 'WELCOME10' }) });
    await pool.query('update orders set user_id = $1 where number = $2', [customer, first.number]);
    const { data: second } = await rpc('place_order', { p: order({ name: 'Other buyer' }) });
    await rpc('staff_set_order_status', { p_number: second.number, p_status: 'cancelled', p_by: 'Rana' });
    await rpc('book_repair', { p: { key: randomUUID(), name: 'Test buyer', phone: '03 123 456', model: 'iPhone 15', services: ['screen', 'battery'], date: '', time: '' } });
    await rpc('request_trade_in', { p: { key: randomUUID(), name: 'Test buyer', phone: '03 123 456', model: 'iPhone 13', storage: '128GB', condition: 'good', battery: '', low: 100, high: 120, wanted: '' } });
    await pool.query('insert into messages (name, phone, body) values ($1, $2, $3)', ['Test buyer', '03 123 456', odd]);
    // A phone of the ledger that somebody ordered, and the login for the ledger, which stays here.
    await pool.query("insert into ledger_link (email, project, token) values ('site@example.test', '{}', 'locked-token')");
    await pool.query("insert into ledger_phones (id, name, imei, product_id, piece_storage, piece_color, order_id) select 'a', '15 pro', '350000000000009', p.id, '256GB', 'Blue titanium', o.id from products p, orders o where p.slug = 'iphone-15-pro' and o.number = $1", [first.number]);
    return { customer, number: first.number as string };
  }

  it('has every row of every table, and nobody can sign in with it', async () => {
    const { customer } = await busyShop();
    try {
      const { ok, data } = await rpc('export_shop', {});
      expect(ok).toBe(true);
      // A table that is added later comes along by itself. Whoever wants to leave one out has to say so here and in the function.
      expect(Object.keys(data.tables)).toEqual((await tables(pool)).filter((t) => !skipped.includes(t)));
      for (const t of Object.keys(data.tables)) {
        expect(data.rows[t], t).toBe((await pool.query(`select count(*)::int as n from public.${t}`)).rows[0].n);
        expect(data.tables[t], t).toHaveLength(data.rows[t]);
      }
      expect(data).toMatchObject({ shop: 'iPhone World', format: 1, complete: true });
      expect(data.tables.messages.map((m: { body: string }) => m.body)).toContain(odd);
      expect(data.tables.admins.length).toBeGreaterThan(0);
      expect(JSON.stringify(data)).not.toMatch(/password_hash|\$2[aby]\$|locked-token/);
      expect(data.rows.ledger_phones).toBe(1);
    } finally { await pool.query('delete from orders'); await pool.query('delete from auth.users where id = $1', [customer]); }
  });

  it('is closed to visitors', async () => {
    expect((await raw('rpc/export_shop', {}, null)).ok).toBe(false);
  });

  it('comes back complete in an empty database, once, and the shop goes on selling', { timeout: 30_000 }, async () => {
    const { customer, number } = await busyShop();
    const folder = mkdtempSync(join(tmpdir(), 'iw-copy-'));
    const name = `iw_restore_${randomUUID().slice(0, 8)}`;
    const psql = (...args: string[]) => execFileSync('psql', ['-h', '127.0.0.1', '-p', '54422', '-U', 'postgres', '-d', name, '-v', 'ON_ERROR_STOP=1', '-q', ...args], { stdio: 'pipe', encoding: 'utf8' });
    const refused = (work: () => unknown) => { try { work(); } catch (e) { return String((e as { stderr: string }).stderr); } return 'it went through'; };
    await pool.query(`create database ${name}`);
    const db = new pg.Pool({ connectionString: `postgres://postgres@127.0.0.1:54422/${name}`, max: 2 });
    try {
      writeFileSync(join(folder, 'copy.json'), JSON.stringify((await rpc('export_shop', {})).data));
      const sql = join(folder, 'restore.sql');
      const write = () => writeFileSync(sql, execFileSync('node', ['scripts/restore-backup.mjs', join(folder, 'copy.json')], { maxBuffer: 1e8, stdio: 'pipe' }));
      write();
      const files = readdirSync('supabase/migrations').sort();
      psql('-f', 'tests/support/supabase-shim.sql');
      psql('-1', '-f', `supabase/migrations/${files[0]}`);
      // Too early: half of the database is not there yet.
      expect(refused(() => psql('-f', sql))).toContain('Run every file of supabase/migrations first');
      for (const f of files.slice(1)) psql('-1', '-f', `supabase/migrations/${f}`);
      psql('-f', sql);
      const left = (await tables(pool)).filter((t) => !skipped.includes(t));
      for (const t of left) {
        const before = await all(pool, t);
        // The customer's account is not in the copy, so the order stands on its own.
        if (t === 'orders') before.forEach((o) => { o.user_id = null; });
        const text = (rows: object[]) => rows.map((r) => JSON.stringify(r)).sort();
        expect(text(await all(db, t)), t).toEqual(text(before));
      }
      expect((await db.query('select user_id from orders where number = $1', [number])).rows).toEqual([{ user_id: null }]);
      expect((await db.query('select count(*)::int as n from notifications')).rows[0].n).toBe(0);

      // Nobody gets in with the old password, and everybody can with a new one.
      const login = async (p: string) => (await db.query('select staff_login($1, $2) as r', ['owner@example.test', p])).rows[0].r;
      expect((await login('local-password')).id).toBeUndefined();
      await db.query("update admins set password_hash = hash_password('a-new-password') where email = 'owner@example.test'");
      expect((await login('a-new-password')).id).toBeGreaterThan(0);

      // New rows get new numbers, stock goes down, and the book writes it.
      const lines = async () => (await db.query('select count(*)::int as n from stock_movements')).rows[0].n as number;
      const book = await lines();
      const numbered = await db.query("select c.relname as t, a.attname as c, pg_get_serial_sequence('public.' || c.relname, a.attname) as s from pg_class c join pg_attribute a on a.attrelid = c.oid where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' and a.attnum > 0 and pg_get_serial_sequence('public.' || c.relname, a.attname) is not null");
      expect(numbered.rows.length).toBeGreaterThan(10);
      for (const { t, c, s } of numbered.rows) expect((await db.query(`select nextval('${s}')::int > coalesce((select max(${c}) from public.${t}), 0) as free`)).rows[0].free, t).toBe(true);
      const placed = (await db.query('select place_order($1) as r', [JSON.stringify(order())])).rows[0].r;
      expect(placed.number).toMatch(/^IW-/);
      expect(await lines()).toBe(book + 1);
      expect((await db.query('select count(*)::int as n from products p where stock <> (select coalesce(sum(s.stock), 0) from product_stock s where s.product_id = p.id)')).rows[0].n).toBe(0);

      // A second time it would double or replace a shop that is running.
      expect(refused(() => psql('-f', sql))).toContain('A copy only goes into an empty shop');
      expect((await db.query('select count(*)::int as n from orders')).rows[0].n).toBe(3);

      // Half a file, or one where a row is missing, never becomes SQL.
      const copy = JSON.parse(readFileSync(join(folder, 'copy.json'), 'utf8'));
      copy.tables.products.pop();
      writeFileSync(join(folder, 'copy.json'), JSON.stringify(copy));
      expect(refused(write)).toContain('rows in products, but should have');
      writeFileSync(join(folder, 'copy.json'), JSON.stringify(copy).slice(0, 5000));
      expect(refused(write)).toContain('cannot be read as a copy');
    } finally {
      await db.end();
      await pool.query(`drop database ${name} with (force)`);
      rmSync(folder, { recursive: true });
      await pool.query('delete from orders');
      await pool.query('delete from auth.users where id = $1', [customer]);
    }
  });
});
