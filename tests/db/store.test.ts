import { execFileSync } from 'node:child_process';
import { createHmac, randomUUID } from 'node:crypto';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import pg from 'pg';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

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
/** What one piece cost, for all of the product, like when the owner types it. */
const setCost = (slug: string, value: number | null) => pool.query('with p as (update products set cost_price = $2 where slug = $1 returning id) update product_stock s set cost = $2 from p where s.product_id = p.id', [slug, value]);
/** What is on the shelf of each size and colour, without the empty places. */
const shelf = async (slug: string) => Object.fromEntries((await pool.query("select concat_ws(' ', nullif(s.storage, ''), nullif(s.color, '')) as name, s.stock from product_stock s join products p on p.id = s.product_id where p.slug = $1 and s.stock > 0 order by 1", [slug])).rows.map((r) => [r.name, r.stock])) as Record<string, number>;
/** Runs something in one of the ways the database may choose: it goes through a list again for every row. */
async function lookingAgain(sql: string) {
  const db = await pool.connect();
  try {
    await db.query(['begin', ...['hashjoin', 'mergejoin', 'hashagg', 'material', 'sort'].map((way) => `set local enable_${way} = off`)].join('; '));
    const { rows } = await db.query(sql);
    await db.query('commit');
    return rows;
  } finally {
    db.release();
  }
}

beforeAll(async () => {
  await pool.query('select 1');
});
afterAll(() => pool.end());
// Whatever a test did, the stock of a product is the sum of its sizes and colours.
afterEach(async () => {
  expect((await pool.query('select slug, stock from products p where stock <> (select coalesce(sum(s.stock), 0) from product_stock s where s.product_id = p.id)')).rows).toEqual([]);
});
// The browser tests use the same database, so everything they may have left behind goes as well.
beforeEach(() => pool.query("delete from ledger_link; delete from ledger_requests; delete from ledger_phones; delete from purchases; delete from suppliers; delete from orders; delete from gifts; delete from repair_bookings; delete from trade_in_requests; delete from notifications; delete from staff_login_attempts; delete from stock_movements; delete from settings where key = 'freeDeliveryOver'; update promo_codes set used_count = 0"));

// First of all, because Postgres may count what other tests did up to ten seconds later.
describe('what the desk has not seen yet', () => {
  type Marks = { goods: string; rest: string };
  const marks = async () => (await rpc('desk_marks', {})).data as Marks;
  /** Every connection of this test says now what it changed, and not when it has time. */
  async function counted() {
    const all = await Promise.all(Array.from({ length: 5 }, () => pool.connect()));
    for (const one of all) { await one.query('select pg_stat_force_next_flush()'); await one.query('select 1'); one.release(); }
    return marks();
  }

  it('stays the same while nothing happens, and tells goods from everything else', async () => {
    const start = await counted();
    expect(await counted()).toEqual(start);
    // What a customer sends is there at once.
    await pool.query("insert into messages (name, phone, body) values ('Test buyer', '03 123 456', 'Hello there')");
    const written = await marks();
    expect(written.rest).not.toBe(start.rest);
    // And so is the stock of what somebody ordered.
    await setStock('usb-c-cable', 9);
    const before = await counted();
    // On a connection of this test: another one may count it only when the next lines look at something else.
    await pool.query('select place_order($1)', [order({ payment_method: 'pickup', items: [{ slug: 'usb-c-cable', qty: 1 }] })]);
    const ordered = await marks();
    expect([ordered.goods !== before.goods, ordered.rest !== before.rest]).toEqual([true, true]);
    await counted();
    for (const [change, goods] of [
      ["update products set price = price where slug = 'usb-c-cable'", true],
      ["update product_stock set stock = stock where product_id = (select id from products where slug = 'usb-c-cable')", true],
      ["update messages set read = true where body = 'Hello there'", false],
      ["insert into settings (key, value) values ('testMark', '1')", false],
      ["delete from settings where key = 'testMark'", false],
      ["delete from messages where body = 'Hello there'", false],
    ] as const) {
      const before = await counted();
      await pool.query(change);
      const now = await counted();
      expect([now.goods !== before.goods, now.rest !== before.rest], change).toEqual([goods, !goods]);
    }
  });

  it('counts every table but those the desk does not show, and is closed to visitors', async () => {
    // Whoever adds a table that the desk does not show can leave it out here and in the function.
    const { rows: [{ body }] } = await pool.query("select pg_get_functiondef('public.desk_marks'::regproc) as body");
    expect(/not in \(([^)]*)\)/.exec(body)![1]).toBe("'ledger_link', 'site_counts', 'staff_login_attempts', 'staff_sessions', 'staff_second', 'staff_log', 'day_figures', 'price_book'");
    expect((await raw('rpc/desk_marks', {}, null)).ok).toBe(false);
  });
});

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
    const results = await Promise.all(Array.from({ length: 40 }, (_, i) => rpc('place_order', { p: order({ phone: `70 ${100_000 + i}`, items: i % 2 ? [a, b] : [b, a] }) })));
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

describe('what customers answer by themselves', () => {
  const phone = '03 123 456';
  const say = async (number: string, answer: string, over: object = {}) => { const { ok, data } = await rpc('customer_answer', { p_number: number, p_phone: phone, p_key: null, p_answer: answer, p_amount: null, ...over }); return ok ? data.status : data.message; };
  const key = async (table: string, number: string) => (await pool.query(`select link_key from ${table} where number = $1`, [number])).rows[0].link_key as string;
  const told = async (number: string) => (await pool.query('select body from notifications where ref = $1 order by id desc limit 1', [number])).rows[0]?.body as string;

  it('opens with the link of the customer, and with nothing that is close to it', async () => {
    const { data } = await rpc('place_order', { p: order() });
    expect(data.link_key).toMatch(/^[0-9a-f]{12}$/);
    const open = async (args: object) => (await rpc('track', { p_number: data.number, ...args })).data?.number ?? null;
    expect(await open({ p_key: data.link_key })).toBe(data.number);
    for (const wrong of [{}, { p_key: '' }, { p_key: 'a'.repeat(12) }, { p_key: data.link_key.slice(0, 11) }, { p_key: '%' }, { p_phone: '12345' }]) expect(await open(wrong)).toBeNull();
    // A key belongs to one order.
    const other = (await rpc('place_order', { p: order() })).data;
    expect((await rpc('track', { p_number: other.number, p_key: data.link_key })).data).toBeNull();
  });

  it('cancels an order nobody has confirmed, puts the goods back and tells the shop', async () => {
    await setStock('iphone-15-pro', 3);
    const { data } = await rpc('place_order', { p: order() });
    expect(await stock('iphone-15-pro')).toBe(2);
    expect(await say(data.number, 'cancel', { p_phone: '03999999' })).toBe('no_match');
    expect(await say(data.number, 'yes')).toBe('answer_late');
    expect(await say(data.number, 'cancel')).toBe('cancelled');
    expect(await stock('iphone-15-pro')).toBe(3);
    expect(await told(data.number)).toContain('The customer cancelled it');
    expect((await pool.query('select history -> -1 as last from orders where number = $1', [data.number])).rows[0].last).not.toHaveProperty('by');
    expect(await say(data.number, 'cancel')).toBe('answer_late');
    expect(await stock('iphone-15-pro')).toBe(3);
  });

  it('cannot cancel what the shop is preparing already, also when both tap at once', async () => {
    await setStock('iphone-15-pro', 3);
    const { data } = await rpc('place_order', { p: order() });
    await Promise.all([rpc('staff_set_order_status', { p_number: data.number, p_status: 'confirmed', p_by: 'Rana' }), say(data.number, 'cancel')]);
    const { status } = (await pool.query('select status from orders where number = $1', [data.number])).rows[0];
    expect(await stock('iphone-15-pro')).toBe(status === 'cancelled' ? 3 : 2);
    await rpc('staff_set_order_status', { p_number: data.number, p_status: 'confirmed', p_by: 'Rana' });
    if (status !== 'cancelled') expect(await say(data.number, 'cancel')).toBe('answer_late');
  });

  it('says yes or no to the price of a repair they saw, and to no other one', async () => {
    const { data } = await rpc('book_repair', { p: { key: randomUUID(), name: 'Test', phone, model: 'iPhone 13', services: ['screen'] } });
    expect(await say(data.number, 'yes', { p_amount: 80 })).toBe('answer_late');
    const price = (quote: number) => rpc('staff_update_repair', { p_number: data.number, p_status: 'waiting_approval', p_quote: quote, p_by: 'Rana' });
    await price(80);
    expect(await say(data.number, 'yes', { p_amount: 70 })).toBe('answer_late');
    expect(await say(data.number, 'yes', { p_amount: 80, p_phone: null, p_key: await key('repair_bookings', data.number) })).toBe('waiting_approval');
    expect(await say(data.number, 'yes', { p_amount: 80 })).toBe('waiting_approval');
    const history = async () => (await rpc('track', { p_number: data.number, p_phone: phone })).data.history.filter((h: { status: string }) => h.status.startsWith('price_')).map((h: { status: string; amount: number }) => [h.status, Number(h.amount)]);
    expect(await history()).toEqual([['price_yes', 80]]);
    expect(await told(data.number)).toBe(`Yes to the repair ${data.number}\nThe customer agrees to $80. You can start.`);
    await price(95.5);
    expect(await say(data.number, 'no', { p_amount: 95.5 })).toBe('waiting_approval');
    expect(await history()).toEqual([['price_yes', 80], ['price_no', 95.5]]);
    expect(await say(data.number, 'cancel')).toBe('answer_late');
  });

  it('cancels a visit, and answers an offer', async () => {
    const visit = (await rpc('book_repair', { p: { key: randomUUID(), name: 'Test', phone, model: 'iPhone 13', services: ['screen'] } })).data;
    expect(await say(visit.number, 'cancel')).toBe('cancelled');
    const ask = async () => (await rpc('request_trade_in', { p: { key: randomUUID(), name: 'Test', phone, model: 'iPhone 13', storage: '128GB', condition: 'good' } })).data.number as string;
    const offer = (number: string, amount: number) => rpc('staff_update_trade_in', { p_number: number, p_status: 'offered', p_offer: amount, p_by: 'Rana' });
    const [one, two, three] = [await ask(), await ask(), await ask()];
    await Promise.all([offer(one, 250), offer(two, 250)]);
    expect(await say(one, 'yes', { p_amount: 300 })).toBe('answer_late');
    expect(await say(one, 'yes', { p_amount: 250 })).toBe('accepted');
    expect(await say(two, 'no', { p_amount: 250 })).toBe('declined');
    expect(await say(three, 'cancel')).toBe('cancelled');
    expect(await told(one)).toContain('They take $250');
    expect(await say('IW-NOBODY', 'cancel')).toBe('no_match');
  });

  it('takes a yes to an offer until its last day, and a no whenever it comes', async () => {
    const offered = async (until: string | null) => {
      const { number } = (await rpc('request_trade_in', { p: { key: randomUUID(), name: 'Test', phone, model: 'iPhone 13', storage: '128GB', condition: 'good' } })).data;
      await rpc('staff_update_trade_in', { p_number: number, p_status: 'offered', p_offer: 250, p_by: 'Rana' });
      await pool.query(`update trade_in_requests set offer_until = ${until ?? 'null'} where number = $1`, [number]);
      return number as string;
    };
    const today = "(now() at time zone 'Asia/Beirut')::date";
    const [last, late, lateNo, open] = [await offered(today), await offered(`${today} - 1`), await offered(`${today} - 1`), await offered(null)];
    expect((await rpc('track', { p_number: late, p_phone: phone })).data.offer_until).toMatch(/^\d{4}-\d\d-\d\d$/);
    expect(await say(last, 'yes', { p_amount: 250 })).toBe('accepted');
    expect(await say(open, 'yes', { p_amount: 250 })).toBe('accepted');
    expect(await say(late, 'yes', { p_amount: 250 })).toBe('answer_late');
    expect((await pool.query('select status from trade_in_requests where number = $1', [late])).rows[0].status).toBe('offered');
    expect(await say(lateNo, 'no', { p_amount: 250 })).toBe('declined');
    await expect(pool.query("insert into messages (name, phone, body, topic) values ('x', '03123456', 'hello there', repeat('a', 41))")).rejects.toThrow(/messages_topic_check/);
  });

  it('keeps at most five orders that wait for one phone number, however it is typed', async () => {
    await setStock('usb-c-cable', 50);
    const one = async (number: string, over: object = {}) => { const r = await rpc('place_order', { p: order({ phone: number, items: [{ slug: 'usb-c-cable', qty: 1 }], ...over }) }); return r.ok ? r.data.number as string : r.data.message as string; };
    const first = await one('03 777 888');
    for (const n of ['+961 3 777888', '03777888', '9613777888', '03-777-888']) expect(await one(n)).toMatch(/^IW-/);
    expect(await one('03777888')).toBe('too_many_open');
    expect(await stock('usb-c-cable')).toBe(45);
    // Somebody else can go on, and so can staff, and the number itself once the shop answered one of them.
    expect(await one('03 777 889')).toMatch(/^IW-/);
    expect(await one('03777888', { staff: 'Rana' })).toMatch(/^IW-/);
    await rpc('staff_set_order_status', { p_number: first, p_status: 'confirmed', p_by: 'Rana' });
    expect(await one('03777888')).toMatch(/^IW-/);
  });

  it('is closed to visitors', async () => {
    expect((await raw('rpc/customer_answer', { p_number: 'x', p_phone: 'x', p_key: 'x', p_answer: 'yes' }, null)).ok).toBe(false);
  });
});

describe('the money of any days', () => {
  it('adds up the days somebody chose, and says what sold with what it earned', async () => {
    await setStock('usb-c-cable', 10);
    await setCost('usb-c-cable', 5);
    const { data } = await rpc('place_order', { p: order({ items: [{ slug: 'usb-c-cable', qty: 2 }], payment_method: 'pickup' }) });
    await rpc('staff_set_order_status', { p_number: data.number, p_status: 'delivered', p_by: 'Rana' });
    await pool.query(`update orders set history = jsonb_build_array(jsonb_build_object('status', 'delivered', 'at', '2026-11-30T21:30:00Z')) where number = $1`, [data.number]);
    const on = async (days: number, until: string) => (await rpc('staff_sales', { p_days: days, p_until: until })).data;
    // Half past eleven in the evening in Lebanon: still November.
    const november = await on(30, '2026-11-30'), december = await on(31, '2026-12-31');
    expect(november.totals.now).toMatchObject({ sales: Number(data.total), deals: 1, profit: Number(data.total) - 10 });
    expect(november.goods).toMatchObject([{ quantity: 2, sales: Number(data.total), profit: Number(data.total) - 10 }]);
    expect(december.totals.now.deals).toBe(0);
    expect(december.totals.before.deals).toBe(1);
    expect(december.days).toHaveLength(31);
    expect((await on(1, '2026-12-01')).totals.before.deals).toBe(1);
    await setCost('usb-c-cable', null);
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
      ['short_code', { p_name: 'x' }], ['save_codes', { p_id: 1, p_codes: [], p_all: true }], ['ledger_sync', { p_rev: 1, p_phones: [] }], ['ledger_put', { p_phones: ['a'], p: {}, p_by: 'x' }], ['ledger_take_out', { p_phone: 'a', p_by: 'x' }]] as const)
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
    await setCost('iphone-15-pro', 700);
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
    await setCost('iphone-15-pro', null);
  });

  it('says how many lines of the profit have no cost, instead of hiding them', async () => {
    await setStock('usb-c-cable', 5);
    await setStock('iphone-15-pro', 5);
    await setCost('iphone-15-pro', 700);
    await setCost('usb-c-cable', null);
    const o = (await rpc('place_order', { p: order({ items: [{ slug: 'iphone-15-pro', qty: 1, storage: '256GB', color: 'Blue titanium' }, { slug: 'usb-c-cable', qty: 2 }] }) })).data;
    await deliver(o.number);
    expect((await sales()).totals.now).toMatchObject({ profit: 99, uncosted: 1 });
    await setCost('iphone-15-pro', null);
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
    expect(await words()).toEqual({ visits: 0, looks: 0, looked: [], errors: [], bags: 5, chats: 0, searches: 4, none: 3, orders: 0, words: [{ words: 'galaxy s25', times: 2 }, { words: 'ipad', times: 1 }] });
  });

  it('never keeps a phone number, an email or a reference, and cannot be filled up', async () => {
    for (const w of ['70 123 456', '+961-3-123-456', 'me@example.test', 'IW-7K2MQX', 'x']) await rpc('count_event', { p_event: 'search_none', p_label: w });
    expect((await pool.query('select * from site_counts')).rows).toEqual([]);
    await pool.query("insert into site_counts select (now() at time zone 'Asia/Beirut')::date, 'search_none', 'word ' || g, 1 from generate_series(1, 200) g");
    await rpc('count_event', { p_event: 'search_none', p_label: 'one more' });
    expect((await pool.query("select label from site_counts where label not like 'word %'")).rows).toEqual([{ label: '' }]);
    expect((await rpc('count_event', { p_event: 'anything' })).data.message).toBe('bad_event');
  });

  it('counts visits, the products people open and what broke, and nothing that is made up', async () => {
    const { id, name_en: name } = (await pool.query("select id, name_en from products where slug = 'usb-c-cable'")).rows[0];
    for (const l of [String(id), String(id), '999999', 'somebody', '1; drop']) await rpc('count_event', { p_event: 'look', p_label: l });
    for (const l of ['/checkout TypeError: x is not a function', '/track 70 123 456', '/track me@example.test', '/track IW-7K2MQX']) await rpc('count_event', { p_event: 'error', p_label: l });
    await rpc('count_event', { p_event: 'visit', p_label: 'whoever this is' });
    expect(await words()).toMatchObject({ visits: 1, looks: 2, looked: [{ id, name, times: 2 }], errors: [{ what: '/checkout typeerror: x is not a function', times: 1 }] });
    expect((await pool.query("select label from site_counts where event = 'visit'")).rows).toEqual([{ label: '' }]);
    // The days somebody chose, and no others.
    await pool.query("insert into site_counts values ('2026-11-03', 'visit', '', 7), ('2026-11-04', 'visit', '', 9)");
    expect((await rpc('staff_counts', { p_days: 3, p_until: '2026-11-03' })).data.visits).toBe(7);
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
    await setCost('usb-c-cable', null);
    await pool.query('delete from stock_movements');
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

describe('buying stock', () => {
  const phone = 'iphone-15-pro', cable = 'usb-c-cable';
  const id = async (slug: string) => (await pool.query('select id from products where slug = $1', [slug])).rows[0].id as number;
  const today = async (shift = 0) => (await pool.query("select to_char(shop_day() + $1::int, 'YYYY-MM-DD') d", [shift])).rows[0].d as string;
  const line = async (slug: string, quantity: number, unit_cost: number, over: object = {}) => ({ product_id: await id(slug), storage: '', color: '', quantity, unit_cost, ...over });
  const buy = async (lines: object[], over: object = {}) => rpc('save_purchase', { p: { key: randomUUID(), supplier: 'Wholesaler', day: await today(), paid: 0, by: 'Rana', lines, ...over } });
  const costs = async (slug: string) => Object.fromEntries((await pool.query("select concat_ws(' ', nullif(s.storage, ''), nullif(s.color, '')) as name, s.cost::float from product_stock s join products p on p.id = s.product_id where p.slug = $1 order by 1", [slug])).rows.map((r) => [r.name, r.cost]));
  const average = async (slug: string) => (await pool.query('select cost_price::float c from products where slug = $1', [slug])).rows[0].c as number | null;
  const purchase = async (number: string) => (await pool.query('select total::float, paid::float, owed::float, undone_at is not null as undone, to_char(pay_by, \'YYYY-MM-DD\') pay_by from purchases where number = $1', [number])).rows[0];
  const pay = async (number: string, amount: number, over: object = {}) => rpc('pay_purchase', { p_number: number, p_key: randomUUID(), p_amount: amount, p_day: await today(), p_note: '', p_ledger: false, p_by: 'Rana', ...over });

  beforeEach(async () => {
    await setStock(cable, 10);
    await setStock(phone, 0);
    await setCost(cable, 6);
    await setCost(phone, null);
    await pool.query('delete from stock_movements');
  });
  afterAll(async () => { await setCost(cable, null); await setCost(phone, null); });

  it('puts the pieces on the shelf, and keeps what the ones before them cost', async () => {
    const { data } = await buy([await line(cable, 10, 8)], { paid: 80 });
    expect(data.number).toMatch(/^BU-[A-Z0-9]{6}$/);
    expect(await stock(cable)).toBe(20);
    // Ten at 6 and ten at 8.
    expect(await costs(cable)).toEqual({ '': 7 });
    expect(await average(cable)).toBe(7);
    expect(await purchase(data.number)).toEqual({ total: 80, paid: 80, owed: 0, undone: false, pay_by: null });
    // The book has the price of this delivery, and a sale after it the average.
    await rpc('staff_move_stock', { p: { product_id: await id(cable), reason: 'sold', pieces: [{ quantity: 1 }], unit_price: 15, key: randomUUID() } });
    expect((await pool.query('select reason, change, unit_cost::float, ref, note from stock_movements order by id')).rows).toEqual([
      { reason: 'received', change: 10, unit_cost: 8, ref: data.number, note: 'Wholesaler' }, { reason: 'sold', change: -1, unit_cost: 7, ref: null, note: null }]);
    expect((await rpc('staff_sales', { p_days: 1 })).data.totals.now).toMatchObject({ shop: 15, profit: 8 });
  });

  it('gives every size its own cost, and an order remembers the right one', async () => {
    const small = { storage: '256GB', color: 'Blue titanium' }, big = { storage: '512GB', color: 'Blue titanium' };
    await buy([await line(phone, 2, 700, small), await line(phone, 1, 850, big), await line(phone, 1, 710, { ...small, color: 'Black titanium' })], { paid: 2960 });
    expect(await costs(phone)).toEqual({ '256GB Black titanium': 710, '256GB Blue titanium': 700, '512GB Blue titanium': 850 });
    expect(await average(phone)).toBe(740);
    const { number } = (await rpc('place_order', { p: order({ items: [{ slug: phone, qty: 1, ...big }, { slug: phone, qty: 2, ...small }] }) })).data;
    expect((await pool.query('select storage, unit_cost::float c from order_items i join orders o on o.id = i.order_id where o.number = $1 order by 1', [number])).rows).toEqual([{ storage: '256GB', c: 700 }, { storage: '512GB', c: 850 }]);
    // Cancelled, they come back at what that size costs.
    await rpc('staff_set_order_status', { p_number: number, p_status: 'cancelled', p_by: 'x' });
    expect(await costs(phone)).toEqual({ '256GB Black titanium': 710, '256GB Blue titanium': 700, '512GB Blue titanium': 850 });
    // A colour that comes in without a price counts like the others of that size.
    await rpc('staff_move_stock', { p: { product_id: await id(phone), reason: 'received', pieces: [{ storage: '512GB', color: 'Natural titanium', quantity: 1 }], key: randomUUID() } });
    expect((await costs(phone))['512GB Natural titanium']).toBe(850);
  });

  it('is written down once, however often it is sent, and all of it or nothing', async () => {
    const lines = [await line(cable, 3, 8), await line(phone, 1, 700, { storage: '256GB', color: 'Blue titanium' })], key = randomUUID();
    const numbers = await Promise.all(Array.from({ length: 8 }, () => buy(lines, { key })));
    expect(new Set(numbers.map((r) => r.data.number)).size).toBe(1);
    expect(await stock(cable)).toBe(13);
    for (const [wrong, reason] of [
      [[await line(cable, 1, 8), await line(phone, 1, 700, { storage: '256GB', color: 'Pink' })], 'choose_piece'],
      [[await line(cable, 0, 8)], 'bad_amount'], [[await line(cable, 1, -1)], 'bad_amount'], [[], 'bad_amount'],
      [[await line(cable, 1, 8, { imeis: ['1', '2'] })], 'too_many_imeis'],
    ] as [object[], string][]) expect((await buy(wrong)).data.message).toBe(reason);
    expect((await buy([await line(cable, 1, 8)], { paid: 9 })).data).toMatchObject({ message: 'paid_too_much', details: '8' });
    expect((await buy([await line(cable, 1, 8)], { supplier: ' ', paid: 5 })).data.message).toBe('choose_supplier');
    expect((await buy([await line(cable, 1, 8)], { day: await today(1) })).data.message).toBe('day_ahead');
    expect(await stock(cable)).toBe(13);
    expect((await pool.query('select count(*)::int n from purchases')).rows[0].n).toBe(1);
    // Nobody sold these to the shop, so there is nothing to owe.
    expect((await buy([await line(cable, 1, 0)], { supplier: '' })).ok).toBe(true);
  });

  it('keeps count of what is owed, and never takes more than that', async () => {
    const soon = await today(5);
    const { number } = (await buy([await line(cable, 10, 8)], { paid: 30, pay_by: soon, phone: '03 111 222' })).data;
    expect(await purchase(number)).toEqual({ total: 80, paid: 30, owed: 50, undone: false, pay_by: soon });
    expect((await pay(number, 51)).data).toMatchObject({ message: 'paid_too_much', details: '50.00' });
    const key = randomUUID();
    await Promise.all(Array.from({ length: 6 }, () => pay(number, 20, { p_key: key })));
    expect((await purchase(number)).owed).toBe(30);
    // Two people pay the rest at the same moment.
    expect((await Promise.all([pay(number, 30), pay(number, 30)])).filter((r) => r.ok)).toHaveLength(1);
    expect(await purchase(number)).toMatchObject({ paid: 80, owed: 0, pay_by: null });
    // The same supplier in other letters is the same supplier.
    await buy([await line(cable, 1, 8)], { supplier: 'WHOLESALER' });
    const { suppliers, owed, month } = (await rpc('staff_buying', {})).data;
    expect(suppliers).toEqual([expect.objectContaining({ name: 'Wholesaler', phone: '03 111 222', purchases: 2, bought: 88, owed: 8 })]);
    expect({ owed, month }).toEqual({ owed: 8, month: 88 });
    const [last] = (await pool.query('select id from purchase_payments order by id desc limit 1')).rows;
    await Promise.all([rpc('undo_payment', { p_id: last.id }), rpc('undo_payment', { p_id: last.id })]);
    expect(await purchase(number)).toMatchObject({ paid: 50, owed: 30 });
  });

  it('can be undone while its pieces are there, as if it never happened', async () => {
    const small = { storage: '256GB', color: 'Blue titanium' };
    const { number } = (await buy([await line(cable, 5, 120), await line(cable, 5, 12), await line(phone, 2, 700, { ...small, imeis: ['356700000000001', '356700000000002'] })], { paid: 2060 })).data;
    expect(await average(cable)).toBe(36);
    const found = (await rpc('staff_buying', { p_words: '356700000000002' })).data.purchases;
    expect(found.map((b: { number: string }) => b.number)).toEqual([number]);
    expect((await rpc('staff_buying', { p_words: '%' })).data.purchases).toEqual([]);
    await rpc('undo_purchase', { p_number: number, p_by: 'Rana' });
    await rpc('undo_purchase', { p_number: number, p_by: 'Rana' });
    expect([await stock(cable), await stock(phone)]).toEqual([10, 0]);
    expect([await costs(cable), await average(cable)]).toEqual([{ '': 6 }, 6]);
    expect(await purchase(number)).toEqual({ total: 2060, paid: 0, owed: 0, undone: true, pay_by: null });
    expect((await pay(number, 1)).data.message).toBe('not_found');
  });

  it('leaves nothing behind when it is undone and nobody knew what the earlier pieces cost', async () => {
    const small = { storage: '256GB', color: 'Blue titanium' }, forget = (cost: number | null) => pool.query("update products set cost_price = $1 where slug = 'iphone-15-pro'", [cost]);
    for (const known of [null, 690]) {
      await rpc('staff_move_stock', { p: { product_id: await id(phone), reason: 'counted', pieces: [{ ...small, quantity: 3 }], key: randomUUID() } });
      await pool.query('update product_stock s set cost = null from products p where p.id = s.product_id and p.slug = $1', [phone]);
      await forget(known);
      const { number } = (await buy([await line(phone, 2, 700, small)])).data;
      expect([(await costs(phone))['256GB Blue titanium'], await average(phone)]).toEqual([700, 700]);
      await rpc('undo_purchase', { p_number: number, p_by: 'Rana' });
      expect([(await costs(phone))['256GB Blue titanium'], await average(phone), await stock(phone)]).toEqual([null, known, 3]);
      await rpc('staff_move_stock', { p: { product_id: await id(phone), reason: 'counted', pieces: [{ ...small, quantity: 0 }], key: randomUUID() } });
    }
  });

  it('stays when some of its pieces are gone, and follows a colour that gets another name', async () => {
    const { number } = (await buy([await line(cable, 5, 12)], { paid: 60 })).data;
    await rpc('staff_move_stock', { p: { product_id: await id(cable), reason: 'counted', pieces: [{ quantity: 4 }], key: randomUUID() } });
    expect((await rpc('undo_purchase', { p_number: number, p_by: 'x' })).data).toMatchObject({ message: 'pieces_sold', details: 'USB-C to USB-C cable' });
    expect(await stock(cable)).toBe(4);
    const { slug: _slug, id: _id, stock: _stock, ...rest } = (await pool.query('select * from products where slug = $1', [phone])).rows[0];
    const other = (await buy([await line(phone, 1, 700, { storage: '256GB', color: 'Blue titanium' })], { paid: 700 })).data.number;
    const colors = rest.colors.map((c: { name: string }) => (c.name === 'Blue titanium' ? { ...c, name: 'Deep blue' } : c)), { cost_price: _cost, ...same } = rest;
    await rpc('staff_save_product', { p_id: _id, p: { ...same, colors, renamed: { sizes: {}, colors: { 'Blue titanium': 'Deep blue' } } }, p_by: 'x' });
    expect((await costs(phone))['256GB Deep blue']).toBe(700);
    expect((await rpc('undo_purchase', { p_number: other, p_by: 'x' })).ok).toBe(true);
    expect(await stock(phone)).toBe(0);
    await rpc('staff_save_product', { p_id: _id, p: { ...same, renamed: { sizes: {}, colors: { 'Deep blue': 'Blue titanium' } } }, p_by: 'x' });
  });

  it('takes a cost that somebody types for every piece, and says how fast things sell', async () => {
    const small = { storage: '256GB', color: 'Blue titanium' };
    await buy([await line(phone, 4, 700, small), await line(phone, 1, 850, { ...small, storage: '512GB' })], { paid: 3650 });
    const { id: _id, slug: _slug, stock: _stock, ...rest } = (await pool.query('select * from products where slug = $1', [phone])).rows[0];
    await rpc('staff_save_product', { p_id: _id, p: { ...rest, cost_price: 640 }, p_by: 'x' });
    expect(await costs(phone)).toMatchObject({ '256GB Blue titanium': 640, '512GB Blue titanium': 640 });
    const { number } = (await rpc('place_order', { p: order({ items: [{ slug: phone, qty: 3, ...small }] }) })).data;
    await rpc('staff_move_stock', { p: { product_id: _id, reason: 'returned', pieces: [{ ...small, quantity: 1 }], key: randomUUID() } });
    await rpc('staff_move_stock', { p: { product_id: _id, reason: 'damaged', pieces: [{ ...small, quantity: 1 }], key: randomUUID() } });
    const speed = async () => (await rpc('stock_speed', {})).data.find((s: { product_id: number; storage: string }) => s.product_id === _id && s.storage === '256GB');
    expect(await speed()).toMatchObject({ month: 2, season: 2, color: 'Blue titanium', sold_at: expect.any(String), since: expect.any(String) });
    await pool.query("update stock_movements set created_at = now() - interval '40 days' where ref = $1", [number]);
    expect(await speed()).toMatchObject({ month: 0, season: 2 });
    await rpc('staff_set_order_status', { p_number: number, p_status: 'cancelled', p_by: 'x' });
  });

  it('is closed to visitors', async () => {
    for (const path of ['suppliers', 'purchases', 'purchase_lines', 'purchase_payments', 'rpc/staff_buying', 'rpc/stock_speed']) expect([401, 403]).toContain((await raw(path, undefined, null)).status);
    for (const table of ['purchases', 'purchase_lines', 'purchase_payments']) expect((await fetch(`${API}/${table}?id=gt.0`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })).status).toBe(403);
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

describe('codes', () => {
  const bare = { description_en: '', brand: '', category_id: null, price: 20, compare_at_price: null, cost_price: 5, low_stock_threshold: 1, active: false, featured: false, best_seller: false, preorder: false, price_on_request: false,
    condition: 'new', storage_options: [] as string[], storage_prices: {}, colors: [] as object[], images: [], specs: {}, compatible_models: [] };
  const hex = (...names: string[]) => names.map((name) => ({ name, hex: '#112233' }));
  const add = (name: string, over: object = {}) => rpc('staff_save_product', { p_id: null, p: { ...bare, slug: `coded-${randomUUID()}`, name_en: name, ...over }, p_by: 'Rana' });
  const save = (id: number, name: string, over: object = {}) => rpc('staff_save_product', { p_id: id, p: { ...bare, name_en: name, ...over }, p_by: 'Rana' });
  const codeOf = async (id: number) => (await pool.query('select code from products where id = $1', [id])).rows[0]?.code as string;
  const barcodes = async (id: number) => (await pool.query('select code, storage, color from product_codes where product_id = $1 order by code', [id])).rows;
  afterEach(() => pool.query("delete from products where slug like 'coded-%'"));

  it('makes a short code from the name', async () => {
    const names = { 'AirPods Pro 2': 'AP2', 'iPhone 17 Pro Max': 'I17PM', '20W charger': '20WC', 'Case for the iPhone 16e': 'CI16E', Cable: 'CAB', '2026': 'P2026', '\u0633\u0645\u0627\u0639\u0629': 'P1', 'A very long name of a product that never seems to end': 'VLNPTNSE' };
    for (const [name, code] of Object.entries(names)) expect((await rpc('short_code', { p_name: name })).data, name).toBe(code);
    // Every product of the shop has one.
    expect((await pool.query('select count(*)::int as n from products where code is null')).rows[0].n).toBe(0);
  });

  it('never gives the same code twice, also in the same moment', async () => {
    const made = await Promise.all(Array.from({ length: 8 }, () => add('Quiet Zebra 9')));
    expect(made.every((m) => m.ok), JSON.stringify(made)).toBe(true);
    const codes = await Promise.all(made.map((m) => codeOf(m.data)));
    expect(codes.sort()).toEqual(['QZ9', 'QZ9-2', 'QZ9-3', 'QZ9-4', 'QZ9-5', 'QZ9-6', 'QZ9-7', 'QZ9-8']);
  });

  it('keeps the code somebody typed, and refuses one that is taken', async () => {
    const a = (await add('Quiet Zebra', { code: ' q z-pro ' })).data, b = (await add('Quiet Zebra')).data;
    expect([await codeOf(a), await codeOf(b)]).toEqual(['QZ-PRO', 'QZ']);
    expect((await save(b, 'Quiet Zebra', { code: 'qz-pro' })).data.message).toBe('code_taken');
    // A form that says nothing about it, and another name, leave it alone. An empty box asks for a new one.
    await save(b, 'Loud Tiger');
    expect(await codeOf(b)).toBe('QZ');
    await save(b, 'Loud Tiger', { code: '' });
    expect(await codeOf(b)).toBe('LT');
    // Only digits would look like a barcode.
    for (const code of ['1234', 'A', 'A_B', 'ABCDEFGHIJKLM']) expect((await save(b, 'Loud Tiger', { code })).ok, code).toBe(false);
    expect(await codeOf(b)).toBe('LT');
  });

  it('knows one product and one piece for each barcode', async () => {
    const two = { storage_options: ['128GB', '256GB'], colors: hex('Black', 'White') };
    const a = (await add('Quiet Zebra', { ...two, codes: [{ code: '200000000001', storage: '128GB', color: 'Black' }, { code: '200000000002', storage: '256GB', color: 'White' }] })).data, b = (await add('Loud Tiger')).data;
    expect(await barcodes(a)).toEqual([{ code: '200000000001', storage: '128GB', color: 'Black' }, { code: '200000000002', storage: '256GB', color: 'White' }]);
    // It is on another product. Nothing of that form is saved then.
    expect((await rpc('save_codes', { p_id: b, p_codes: [{ code: '200000000001', storage: '', color: '' }], p_all: false })).data.message).toBe('barcode_taken');
    expect((await save(b, 'Another name', { codes: [{ code: '200000000003', storage: '', color: '' }, { code: '200000000002', storage: '', color: '' }] })).data.message).toBe('barcode_taken');
    expect([(await pool.query('select name_en from products where id = $1', [b])).rows[0].name_en, await barcodes(b)]).toEqual(['Loud Tiger', []]);
    // A scan adds one or corrects one, and the form knows all of them. A form that says nothing about them leaves them alone.
    await rpc('save_codes', { p_id: a, p_codes: [{ code: '200000000001', storage: '128GB', color: 'White' }], p_all: false });
    await save(a, 'Quiet Zebra', two);
    expect(await barcodes(a)).toEqual([{ code: '200000000001', storage: '128GB', color: 'White' }, { code: '200000000002', storage: '256GB', color: 'White' }]);
    await save(a, 'Quiet Zebra', { ...two, codes: [{ code: '200000000002', storage: '256GB', color: 'White' }] });
    expect((await barcodes(a)).map((c) => c.code)).toEqual(['200000000002']);
    expect((await rpc('save_codes', { p_id: 987654, p_codes: [], p_all: false })).data.message).toBe('not_found');
    for (const code of ['12', ' 200000000004', '2000\u0000', 'x'.repeat(201)]) expect((await rpc('save_codes', { p_id: b, p_codes: [{ code, storage: '', color: '' }], p_all: false })).ok, code).toBe(false);
  });

  it('follows a size or colour to its new name, and leaves with its product', async () => {
    const a = (await add('Quiet Zebra', { storage_options: ['128GB'], colors: hex('Black', 'White'), codes: [{ code: '200000000001', storage: '128GB', color: 'Black' }] })).data;
    await save(a, 'Quiet Zebra', { storage_options: ['128GB'], colors: hex('Deep black', 'White'), renamed: { sizes: {}, colors: { Black: 'Deep black' } } });
    expect(await barcodes(a)).toEqual([{ code: '200000000001', storage: '128GB', color: 'Deep black' }]);
    await pool.query('delete from products where id = $1', [a]);
    const b = (await add('Loud Tiger', { codes: [{ code: '200000000001', storage: '', color: '' }] })).data;
    expect(await barcodes(b)).toHaveLength(1);
  });

  it('is closed to visitors', async () => {
    expect((await raw('product_codes', undefined, null)).status).toBe(401);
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

describe('many products at once', () => {
  const good = (name: string, over: object = {}) => ({ name_en: name, slug: name.toLowerCase().replace(/\W+/g, '-'), description_en: '', brand: '', category_id: null, price: 9, compare_at_price: null, cost_price: 4, low_stock_threshold: 1, active: true, featured: false, best_seller: false,
    preorder: false, price_on_request: false, condition: 'new', storage_options: [], storage_prices: {}, colors: [], images: [], specs: [], compatible_models: [], pieces: [{ quantity: 2 }], ...over });
  const add = (list: object[]) => rpc('staff_add_products', { p_products: list, p_by: 'x' });
  const there = async (like: string) => (await pool.query('select name_en, slug, stock, condition from products where name_en like $1 order by id', [like])).rows;
  const away = (like: string) => pool.query('delete from products where name_en like $1', [like]);

  it('puts all of them in, with their first pieces in the stock book, and never twice', async () => {
    const list = [good('Many cable'), good('Many case', { pieces: [] }), good('Many phone', { condition: 'used' })];
    expect((await add(list)).data).toHaveLength(3);
    expect((await there('Many%')).map((p) => [p.name_en, p.stock])).toEqual([['Many cable', 2], ['Many case', 0], ['Many phone', 2]]);
    expect((await pool.query("select count(*)::int n from stock_movements m join products p on p.id = m.product_id where p.name_en like 'Many%'")).rows[0].n).toBe(2);
    // The answer got lost and the desk sends it again, twice in the same moment. The same name in another state is another product.
    const again = await Promise.all([add(list), add([...list, good('many CABLE'), good('Many cable', { condition: 'used' })])]);
    expect(again.map((a) => a.data.length).sort()).toEqual([0, 1]);
    expect(await there('Many%')).toHaveLength(4);
    await away('Many%');
  });

  it('puts none of them in when one of them cannot be', async () => {
    expect((await add([good('Whole one'), good('Whole two', { category_id: 999999 })])).ok).toBe(false);
    expect(await there('Whole%')).toHaveLength(0);
  });

  it('gives each an address of its own, also when two lists come in the same moment', async () => {
    const lists = await Promise.all([1, 2, 3, 4].map((n) => add([good(`Same place ${n}`, { slug: 'same-place' }), good(`Shared place`, { slug: 'same-place' })])));
    expect(lists.every((l) => l.ok)).toBe(true);
    const made = await there('S%place%');
    expect(made).toHaveLength(5);
    expect(new Set(made.map((p) => p.slug)).size).toBe(5);
    await away('S%place%');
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

  it('hands over as many as it is asked for, whatever way the database looks for them', async () => {
    await pool.query("insert into notifications (kind, ref, body) select 'order', g::text, 'x' from generate_series(1, 30) g");
    expect(await lookingAgain('select id from claim_notifications(10)')).toHaveLength(10);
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

  it('knows which phone is not mjamrak, and hands that one over last', async () => {
    const marks = async () => (await pool.query('select id, no_customs from ledger_phones order by id')).rows.map((r) => `${r.id} ${r.no_customs}`);
    // The first one came in first, and is the one that is not mjamrak.
    await has(phone('1', { is_new: true, no_customs: true }), phone('2', { is_new: true }));
    expect(await marks()).toEqual(['1 true', '2 false']);
    const there = { product_id: await id(), storage: '256GB', color: 'Blue titanium' };
    for (const n of ['1', '2']) expect((await put(n, there)).ok).toBe(true);
    const first = (await buy()).data.number;
    expect([(await row('2')).order, (await row('1')).order]).toEqual([first, null]);
    const second = (await buy()).data.number;
    expect((await row('1')).order).toBe(second);
    // Its papers came: the ledger takes the word away again, and nothing else changes.
    await has(phone('1', { is_new: true }), phone('2', { is_new: true, no_customs: false }));
    expect(await marks()).toEqual(['1 false', '2 false']);
    expect((await row('1')).order).toBe(second);
    for (const n of [first, second]) await cancel(n);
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

  it('keeps one phone for an order of one, whatever way the database looks for it', async () => {
    // It remembers a table of one phone. Then it may go through the list again for every phone that is there by now.
    await has(phone('9', { is_new: true }));
    await pool.query('vacuum (full, analyze) ledger_phones');
    await shelfOfThree();
    const { data } = await buy();
    expect((await pool.query('select f.id from ledger_phones f join orders o on o.id = f.order_id where o.number = $1', [data.number])).rows).toEqual([{ id: '1' }]);
    expect(await stock(slug)).toBe(2);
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

  describe('and what goes back to it', () => {
    interface Asked { id: string; kind: string; amount: number; ref: string; phone: string | null; status: string; over: boolean; note: string; receipt: number | null; fine: boolean }
    const asked = async (all = false) => (await pool.query(`select id, kind, amount::float, ref, phone_id as phone, status, over, note, receipt_no as receipt, fine from ledger_requests ${all ? '' : 'where not over'} order by created_at, kind desc, phone_id`)).rows as Asked[];
    const short = async (all = false) => (await asked(all)).map((r) => [r.kind, r.amount, r.phone, r.status]);
    const status = (number: string, to: string) => rpc('staff_set_order_status', { p_number: number, p_status: to, p_by: 'Rana' });
    /** As if two minutes went by. */
    const send = async () => { await pool.query('update ledger_requests set next_try_at = now() where tries = 0'); return (await rpc('claim_ledger_requests', {})).data as { id: string; kind: string; cents: number; goods: number; name: string; phone_id: string; buyer: string; buyer_phone: string; note: string }[]; };
    const told = (...answers: object[]) => rpc('ledger_told', { p: answers });
    const missing = async () => (await rpc('ledger_missing', {})).data as { ref: string; kind: string; amount: number }[];
    const may = (...kinds: string[]) => pool.query('update ledger_link set allowed = $1', [kinds]);
    const both = { items: [{ slug, qty: 2, storage: '256GB', color: 'Blue titanium' }, { slug: 'usb-c-cable', qty: 2 }] };

    beforeEach(async () => { await may('phoneSale', 'income', 'expense'); await setStock('usb-c-cable', 20); });

    it('asks for each phone and for the rest once an order is delivered, and it adds up to the total', async () => {
      await shelfOfThree();
      await pool.query("update product_stock set cost = 4.25 where product_id = (select id from products where slug = 'usb-c-cable')");
      const { number, total } = (await buy({ ...both, promo_code: 'test10' })).data;
      await status(number, 'confirmed');
      expect(await asked()).toEqual([]);
      await status(number, 'delivered');
      const all = await asked();
      // The code took 10% off everything, so each phone counts with what was paid for it, and the cables are not lost.
      expect(all.map((r) => [r.kind, r.phone, r.amount])).toEqual([['phoneSale', '1', 719.1], ['phoneSale', '2', 719.1], ['income', null, expect.any(Number)]]);
      expect(all.reduce((n, r) => n + r.amount, 0)).toBeCloseTo(total, 2);
      expect(all.every((r) => r.ref === number && r.status === 'new')).toBe(true);
      // Nothing leaves for two minutes, and then with the name in the ledger and whoever bought it.
      expect((await rpc('claim_ledger_requests', {})).data).toEqual([]);
      const out = await send();
      expect(out.find((r) => r.phone_id === '1')).toMatchObject({ kind: 'phoneSale', cents: 71910, name: '13 pro', buyer: 'Test buyer', buyer_phone: '03 123 456', note: `Order ${number} on the website` });
      expect(out.find((r) => r.kind === 'income')).toMatchObject({ goods: 850, note: expect.stringContaining('2 x USB-C to USB-C cable') });
      // Handed out once. The next try comes by itself, later.
      expect((await rpc('claim_ledger_requests', {})).data).toEqual([]);
    });

    it('never makes a sale of a cent out of what rounding leaves over', async () => {
      await shelfOfThree();
      const priced = (price: number) => pool.query("update products set storage_prices = storage_prices || jsonb_build_object('256GB', $2::numeric) where slug = $1", [slug, price]);
      await priced(799.96);
      const { number, total } = (await buy({ items: both.items.slice(0, 1), promo_code: 'test10', payment_method: 'pickup' })).data;
      await priced(799);
      await status(number, 'delivered');
      const all = await asked();
      expect(all.map((r) => [r.kind, r.amount])).toEqual([['phoneSale', 719.97], ['phoneSale', 719.96]]);
      expect(all.reduce((n, r) => n + r.amount, 0)).toBeCloseTo(total, 2);
    });

    it('sends what is not a phone of the ledger as money in, without the customer', async () => {
      await setStock(slug, 1);
      const costs = async (phone: number | null, cable: number) => { for (const [s, cost] of [[slug, phone], ['usb-c-cable', cable]] as const) await pool.query('update product_stock set cost = $2 where product_id = (select id from products where slug = $1)', [s, cost]); };
      await costs(610, 4.25);
      const { number, total } = (await buy({ items: [{ slug, qty: 1, storage: '256GB', color: 'Blue titanium' }, { slug: 'usb-c-cable', qty: 2 }] })).data;
      // What the goods cost on the day they were ordered counts, not what they cost later.
      await costs(null, 9);
      await status(number, 'delivered');
      const [r, ...more] = await asked();
      expect(more).toEqual([]);
      expect(r).toMatchObject({ kind: 'income', amount: total, phone: null });
      expect(r.note).toMatch(new RegExp(`^Order ${number} on the website: 1 x iPhone 15 Pro, 2 x USB-C to USB-C cable, delivery$`));
      expect((await send())[0]).toMatchObject({ buyer: '', buyer_phone: '', name: '', phone_id: '', goods: 61850 });
      // Nobody knows what the next one cost. Then nothing is said about it.
      const { number: unknown } = (await buy({ items: [{ slug: 'usb-c-cable', qty: 1 }] })).data;
      await pool.query('update order_items set unit_cost = null where order_id = (select id from orders where number = $1)', [unknown]);
      await status(unknown, 'delivered');
      expect((await send())[0]).toMatchObject({ kind: 'income', goods: 0 });
    });

    it('forgets a wrong tap, and asks to undo what the ledger knows already', async () => {
      await shelfOfThree();
      const { number } = (await buy()).data;
      await status(number, 'delivered');
      await status(number, 'confirmed');
      expect(await asked(true)).toEqual([]);
      await status(number, 'delivered');
      const [sale, fee] = await send();
      await told({ id: sale.id, status: 'sent' }, { id: fee.id, status: 'sent' });
      // Undone and done again before the ledger heard of it: nothing happened.
      await status(number, 'out_for_delivery');
      expect(await short()).toEqual([['correction', 0, null, 'new'], ['correction', 0, null, 'new']]);
      await status(number, 'delivered');
      expect(await short(true)).toEqual([['phoneSale', 799, '1', 'sent'], ['income', 3, null, 'sent']]);
      await told({ id: sale.id, status: 'approved', receipt_no: 1042 });
      await cancel(number);
      const undo = await asked();
      expect(undo.map((r) => [r.kind, r.ref])).toEqual([['correction', number], ['correction', number]]);
      expect(undo.map((r) => r.note).join()).toContain('the sale of 13 pro of $799.00');
      expect((await send()).map((r) => [r.kind, r.cents])).toEqual([['correction', 0], ['correction', 0]]);
    });

    it('takes the answers, and asks once more only when somebody wants to', async () => {
      await shelfOfThree();
      const { number } = (await buy()).data;
      await status(number, 'delivered');
      const [sale, rest] = await send();
      await told({ id: sale.id, problem: 'not_allowed' });
      expect((await asked())[0]).toMatchObject({ status: 'new' });
      await told({ id: sale.id, status: 'sent' }, { id: rest.id, status: 'approved', booked: 2, receipt_no: null });
      await pool.query('update ledger_requests set fine = true where id = $1', [rest.id]);
      await told({ id: rest.id, status: 'approved', booked: 2 });
      expect((await asked()).find((r) => r.id === rest.id)!.fine).toBe(true);
      await told({ id: rest.id, status: 'voided' }, { id: sale.id, status: 'declined' });
      expect((await asked()).map((r) => [r.kind, r.status, r.fine])).toEqual(expect.arrayContaining([['phoneSale', 'declined', false], ['income', 'voided', false]]));
      expect(await missing()).toEqual([]);
      await rpc('ledger_ask_again', { p_id: sale.id });
      expect((await rpc('ledger_ask_again', { p_id: sale.id })).data.message).toBe('not_found');
      expect(await short()).toEqual(expect.arrayContaining([['phoneSale', 799, '1', 'new']]));
      const again = (await rpc('claim_ledger_requests', {})).data;
      expect(again.map((r: { kind: string; id: string }) => [r.kind, r.id === sale.id])).toEqual([['phoneSale', false]]);
      // Somebody wrote it in the ledger by hand after saying no.
      await told({ id: again[0].id, status: 'declined' });
      await has(phone('2', { is_new: true }));
      await rpc('claim_ledger_requests', {});
      expect((await asked()).find((r) => r.kind === 'phoneSale')!.status).toBe('by_hand');
      expect((await rpc('ledger_ask_again', { p_id: again[0].id })).data.message).toBe('not_found');
    });

    it('asks for nothing that the ledger does not let the site write, and finds it later', async () => {
      await may('phoneSale');
      await shelfOfThree();
      const { number } = (await buy(both)).data;
      await status(number, 'delivered');
      expect((await asked()).map((r) => r.kind)).toEqual(['phoneSale', 'phoneSale']);
      expect(await missing()).toEqual([]);
      await may('phoneSale', 'income');
      const [left] = await missing();
      expect(left).toMatchObject({ ref: number, kind: 'income' });
      await rpc('ledger_send', { p_ref: number });
      expect(await missing()).toEqual([]);
      expect((await rpc('claim_ledger_requests', {})).data.map((r: { kind: string }) => r.kind)).toEqual(['income']);
      expect((await rpc('ledger_send', { p_ref: 'IW-NOBODY' })).data.message).toBe('not_found');
    });

    it('sends nothing about a sale that somebody wrote in the ledger by hand', async () => {
      await may('phoneSale');
      const { number } = (await rpc('place_order', { p: order({ items: [{ slug: 'usb-c-cable', qty: 2 }] }) })).data;
      await status(number, 'delivered');
      await may('phoneSale', 'income');
      expect(await missing()).toHaveLength(1);
      await rpc('ledger_send', { p_ref: number, p_there: true });
      expect(await missing()).toEqual([]);
      expect((await rpc('claim_ledger_requests', {})).data).toEqual([]);
      expect((await asked()).map((r) => r.status)).toEqual(['by_hand']);
    });

    it('never tells the ledger of a phone that was written down there by hand', async () => {
      await shelfOfThree();
      const { number } = (await buy()).data;
      await has(phone('2', { is_new: true }));
      await status(number, 'delivered');
      expect(await short()).toEqual([['income', 3, null, 'new']]);
      expect(await missing()).toEqual([]);
    });

    it('sends repairs when they are collected, with the price at that moment', async () => {
      const { number } = (await rpc('book_repair', { p: { key: randomUUID(), name: 'A', phone: '03123456', model: 'iPhone 13', services: ['screen', 'battery'] } })).data;
      const set = (to: string, quote: number | null) => rpc('staff_update_repair', { p_number: number, p_status: to, p_quote: quote, p_by: 'x' });
      await set('ready', 90);
      expect(await asked()).toEqual([]);
      await set('collected', 90);
      expect(await asked()).toEqual([expect.objectContaining({ kind: 'income', amount: 90, ref: number, note: `Repair ${number}: iPhone 13, battery, screen` })]);
      await set('collected', 85);
      expect(await short()).toEqual([['income', 85, null, 'new']]);
      const [r] = await send();
      await told({ id: r.id, status: 'sent' });
      await set('collected', 80);
      expect(await short()).toEqual(expect.arrayContaining([['income', 80, null, 'new'], ['correction', 0, null, 'new']]));
    });

    it('sends a sale at the counter and a payment to a supplier only when somebody says so', async () => {
      const cable = await id('usb-c-cable');
      await pool.query('update product_stock set cost = 4.5 where product_id = $1', [cable]);
      const move = (over: object) => rpc('staff_move_and_tell', { p: { product_id: cable, reason: 'sold', pieces: [{ quantity: 2 }], unit_price: 15, by: 'Rana', key: randomUUID(), ...over } });
      await move({});
      expect(await asked()).toEqual([]);
      const key = randomUUID();
      await Promise.all(Array.from({ length: 6 }, () => move({ ledger: true, key })));
      expect(await asked()).toEqual([expect.objectContaining({ kind: 'income', amount: 30, note: 'Sold in the shop: 2 x USB-C to USB-C cable, by Rana' })]);
      await move({ ledger: true, reason: 'returned', pieces: [{ quantity: 1 }] });
      await move({ ledger: true, reason: 'damaged', pieces: [{ quantity: 1 }] });
      expect((await asked()).map((r) => [r.kind, r.amount])).toEqual(expect.arrayContaining([['income', 30], ['expense', 15]]));
      // The goods go out with the sale and come back with the return, at what they cost.
      expect((await send()).map((r) => [r.kind, r.goods])).toEqual(expect.arrayContaining([['income', 900], ['expense', 450]]));
      await pool.query('delete from ledger_requests');
      const day = (await pool.query("select to_char(shop_day() - 1, 'YYYY-MM-DD') d")).rows[0].d;
      const { number } = (await rpc('save_purchase', { p: { key: randomUUID(), supplier: 'Wholesaler', day, paid: 30, ledger: true, by: 'Rana', lines: [{ product_id: cable, storage: '', color: '', quantity: 4, unit_cost: 6 }, { product_id: cable, storage: '', color: '', quantity: 6, unit_cost: 6 }] } })).data;
      await rpc('pay_purchase', { p_number: number, p_key: randomUUID(), p_amount: 10, p_day: day, p_note: '', p_ledger: false, p_by: 'x' });
      const [paid, ...none] = await asked();
      expect(none).toEqual([]);
      // Goods that were bought are Buy stock in the ledger. The money became stock, so it is not spending.
      expect(paid).toMatchObject({ kind: 'buy', amount: 30, ref: number, note: expect.stringMatching(new RegExp(`^10 x USB-C to USB-C cable from Wholesaler, ${number}, \\$30\\.00 of \\$60\\.00, paid on \\d\\d \\w{3} \\d{4}$`)) });
      const [out] = await send();
      expect(out).toMatchObject({ kind: 'buy', cents: 3000, goods: 0 });
      await told({ id: out.id, status: 'approved' });
      await rpc('undo_purchase', { p_number: number, p_by: 'x' });
      const [undo, ...rest] = await asked();
      expect(rest).toEqual([]);
      expect(undo).toMatchObject({ kind: 'correction', status: 'new', note: expect.stringMatching(/^Undone on the website: Buy stock of \$30\.00\. If you approved it, take it out again\./) });
      // It goes with the permission for money out, and says what came in however long that is.
      await pool.query('delete from ledger_requests');
      const long = async () => (await rpc('save_purchase', { p: { key: randomUUID(), supplier: '', day, paid: 60, ledger: true, by: 'Rana', lines: [{ product_id: cable, storage: '', color: '', quantity: 10, unit_cost: 6 }] } })).data.number as string;
      await may('phoneSale', 'income');
      await long();
      expect(await asked()).toEqual([]);
      await may('expense');
      const last = await long();
      expect((await asked())[0].note).toMatch(new RegExp(`^10 x USB-C to USB-C cable, ${last}, paid on `));
    });

    it('lets somebody hand over another phone of the same kind', async () => {
      await shelfOfThree();
      const { number } = (await buy()).data;
      const swap = (from: string, to: string) => rpc('ledger_swap', { p_from: from, p_to: to, p_by: 'Rana' });
      expect((await swap('2', '1')).data.message).toBe('phone_gone');
      expect((await swap('1', '2')).ok).toBe(true);
      expect([(await row('1')).order, (await row('2')).order]).toEqual([null, number]);
      expect(await stock(slug)).toBe(2);
      await status(number, 'delivered');
      expect((await asked())[0]).toMatchObject({ kind: 'phoneSale', phone: '2' });
      await swap('2', '1');
      expect((await asked()).filter((r) => r.kind === 'phoneSale').map((r) => r.phone)).toEqual(['1']);
      // The one that was kept was sold in the ledger, so the customer gets the other: two are gone now.
      await has(phone('2', { is_new: true }));
      expect(await stock(slug)).toBe(2);
      await swap('1', '2');
      expect(await stock(slug)).toBe(1);
      expect(await row('1')).toMatchObject({ gone: true, taken: true, order: null });
    });

    it('does nothing without a ledger, and is closed to visitors', async () => {
      await pool.query('delete from ledger_link');
      await setStock(slug, 1);
      const { number } = (await buy()).data;
      await status(number, 'delivered');
      await rpc('ledger_send', { p_ref: number });
      expect(await asked(true)).toEqual([]);
      expect(await missing()).toEqual([]);
      for (const path of ['ledger_requests', 'rpc/ledger_missing', 'rpc/claim_ledger_requests']) expect([401, 403]).toContain((await raw(path, undefined, null)).status);
    });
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

describe('gift card', () => {
  const RULES = { on: true, smallest: 10, gifts: [{ from: 0, gift: 'A cable' }, { from: 200, gift: 'A charger' }, { from: 1000, gift: '$50 off' }] };
  const rules = (value: object | null) => (value
    ? pool.query("insert into settings (key, value) values ('giftCard', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(value)])
    : pool.query("delete from settings where key = 'giftCard'"));
  /** An order as it stands in the book, without taking anything from the shelf. The later `n`, the later it was placed. */
  let n = 0;
  const bought = async (phone: string, subtotal: number, over: Record<string, unknown> = {}) => {
    const row = { number: `IW-G${String(++n).padStart(5, '0')}`, customer_name: 'Gift Test', phone, status: 'delivered', subtotal, discount: 0, delivery_fee: 3, total: subtotal + 3, payment_method: 'cod', city: 'Testville', address: 'Main street 1', created_at: new Date(Date.now() - 1e8 + n * 1000).toISOString(), ...over };
    const keys = Object.keys(row);
    return (await pool.query(`insert into orders (${keys.join()}) values (${keys.map((_, i) => `$${i + 1}`).join()}) returning id, number`, Object.values(row))).rows[0] as { id: string; number: string };
  };
  const times = async (count: number, phone: string, subtotal: number) => { const all = []; for (let i = 0; i < count; i++) all.push(await bought(phone, subtotal)); return all; };
  const card = async (number: string, phone: string) => (await rpc('gift_card', { p_number: number, p_phone: phone })).data;
  const give = (phone: string, key: string = randomUUID()) => rpc('staff_give_gift', { p_key: key, p_phone: phone, p_by: 'Rana' });
  beforeEach(async () => { await pool.query('delete from gifts'); await rules(RULES); });
  afterAll(async () => { await pool.query('delete from orders'); await pool.query('delete from gifts'); await rules(null); });

  it('counts an order once it is delivered, and never a cancelled one', async () => {
    await setStock('iphone-15-pro', 5);
    const { data: placed } = await rpc('place_order', { p: order() });
    expect(await card(placed.number, '03 123 456')).toMatchObject({ number: placed.number, proven: false, places: 6, have: 0, coming: 1, spent: 0, gift: null });
    await rpc('staff_set_order_status', { p_number: placed.number, p_status: 'delivered', p_by: 'Rana' });
    expect(await card(placed.number, '03 123 456')).toMatchObject({ have: 1, coming: 0, spent: 799 });
    const { data: second } = await rpc('place_order', { p: order() });
    await rpc('staff_set_order_status', { p_number: second.number, p_status: 'cancelled', p_by: 'Rana' });
    expect(await card(placed.number, '03 123 456')).toMatchObject({ have: 1, coming: 0 });
  });

  it('is one card however the number is typed, and shows nothing without the right number', async () => {
    const mine = await bought('03 123 456', 50);
    await bought('+961 3 123 456', 60);
    await bought('70 999 888', 500);
    const c = await card(mine.number.toLowerCase(), '009613123456');
    expect(c).toMatchObject({ card: mine.id, have: 2, spent: 110 });
    // Nothing in the answer says who it is.
    expect(Object.keys(c).sort()).toEqual(['card', 'coming', 'gift', 'have', 'number', 'places', 'proven', 'spent']);
    expect((await rpc('gift_card', { p_card: mine.id })).data).toEqual(c);
    expect(await card(mine.number, '70 999 888')).toBeNull();
    expect(await card(mine.number, '')).toBeNull();
    expect((await rpc('gift_card', { p_card: randomUUID() })).data).toBeNull();
    expect((await rpc('gift_card', {})).data).toBeNull();
  });

  it('says nothing about a number to somebody who only ordered with it', async () => {
    const [mine] = await times(5, '03 111 222', 300);
    const fake = await bought('03 111 222', 40, { status: 'pending' });
    expect(await card(fake.number, '03 111 222')).toMatchObject({ card: fake.id, proven: false, have: 0, coming: 1, spent: 0, gift: null });
    expect((await rpc('gift_card', { p_card: fake.id })).data).toMatchObject({ proven: false, have: 0, coming: 1, spent: 0 });
    // Nor when it is cancelled.
    await pool.query("update orders set status = 'cancelled' where id = $1", [fake.id]);
    expect(await card(fake.number, '03 111 222')).toMatchObject({ proven: false, have: 0, coming: 0, spent: 0 });
    // Whoever has the card already keeps seeing it, with the new order on its way.
    const next = await bought('03 111 222', 40, { status: 'pending' });
    const both = (number: string, phone: string, id: string) => rpc('gift_card', { p_number: number, p_phone: phone, p_card: id }).then((r) => r.data);
    expect(await both(next.number, '03 111 222', mine.id)).toMatchObject({ card: mine.id, proven: true, have: 5, coming: 1 });
    // The card of another number does not come along, and a wrong reference opens nothing with it.
    const other = await bought('70 999 888', 40, { status: 'pending' });
    expect(await both(other.number, '70 999 888', mine.id)).toMatchObject({ card: other.id, proven: false, have: 0, coming: 1 });
    expect(await both('IW-NOTHER', '03 111 222', mine.id)).toBeNull();
  });

  it('counts what the goods cost, without delivery, and leaves out what is too small', async () => {
    const first = await bought('03 111 222', 10);
    await bought('03 111 222', 9.99);
    await bought('03 111 222', 12, { discount: 3 });
    await bought('03 111 222', 5, { status: 'pending' });
    expect(await card(first.number, '03 111 222')).toMatchObject({ have: 1, coming: 0, spent: 10 });
  });

  it('gives the gift that belongs to what the six cost, and starts the next card with the orders after them', async () => {
    const [first] = await times(5, '03 111 222', 30);
    expect((await give('03 111 222')).data.message).toBe('card_not_full');
    await times(3, '03 111 222', 50);
    // The oldest six: five times 30 and one of 50.
    expect(await card(first.number, '03 111 222')).toMatchObject({ have: 6, spent: 200, gift: 'A charger' });
    expect((await rpc('staff_gifts', {})).data.due).toEqual([{ phone: '03 111 222', name: 'Gift Test', spent: 200, gift: 'A charger' }]);
    expect((await give('+961 3 111 222')).data).toMatchObject({ gift: 'A charger' });
    expect(await card(first.number, '03 111 222')).toMatchObject({ have: 2, spent: 100, gift: null });
    const { due, given } = (await rpc('staff_gifts', {})).data;
    expect(due).toEqual([]);
    expect(given).toMatchObject([{ name: 'Gift Test', spent: 200, gift: 'A charger', given_by: 'Rana' }]);
  });

  it('gives one card once, also when two of the staff do it in the same moment', async () => {
    await times(7, '03 111 222', 30);
    const results = await Promise.all(Array.from({ length: 12 }, () => give('03 111 222')));
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(results.filter((r) => r.data.message === 'card_not_full')).toHaveLength(11);
    // A second try of the same tap is not another gift.
    await times(5, '03 111 222', 30);
    const key = randomUUID();
    const again = await Promise.all(Array.from({ length: 5 }, () => give('03 111 222', key)));
    expect(new Set(again.map((r) => r.data.id)).size).toBe(1);
    expect((await pool.query('select count(*)::int as n from gifts')).rows[0].n).toBe(2);
    expect((await pool.query('select count(*)::int as n from orders where gift_id is not null')).rows[0].n).toBe(12);
  });

  it('puts the six orders back when a gift is taken back', async () => {
    const [first] = await times(6, '03 111 222', 30);
    const { data } = await give('03 111 222');
    expect(await card(first.number, '03 111 222')).toMatchObject({ have: 0 });
    expect((await fetch(`${API}/gifts?id=eq.${data.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })).ok).toBe(true);
    expect(await card(first.number, '03 111 222')).toMatchObject({ have: 6, gift: 'A cable' });
  });

  it('promises nothing while it is switched off, or while nobody has said what the gift is', async () => {
    const [first] = await times(6, '03 111 222', 30);
    for (const off of [null, { ...RULES, on: false }, { ...RULES, gifts: [] }, { on: true }, { ...RULES, gifts: 'a cable' }]) {
      await rules(off);
      expect(await card(first.number, '03 111 222'), JSON.stringify(off)).toBeNull();
      expect((await rpc('staff_gifts', {})).data).toEqual({ due: [], given: [] });
      expect((await give('03 111 222')).data.message).toBe('card_not_full');
      expect((await rpc('staff_customers', {})).data[0].card).toBeNull();
    }
  });

  it('shows staff how full a card is, in the list of customers', async () => {
    await times(8, '03 111 222', 30);
    await bought('70 999 888', 5);
    const { data } = await rpc('staff_customers', {});
    expect(data.find((c: { phone: string }) => c.phone === '03 111 222')).toMatchObject({ orders: 8, card: 6 });
    expect(data.find((c: { phone: string }) => c.phone === '70 999 888')).toMatchObject({ orders: 1, card: 0 });
  });

  it('is closed to visitors', async () => {
    for (const [name, args] of [['gift_card', {}], ['gift_rules', {}], ['gift_for', { p_spent: 1 }], ['staff_gifts', {}], ['staff_give_gift', { p_key: randomUUID(), p_phone: '03111222', p_by: 'x' }]] as const) expect((await raw(`rpc/${name}`, args, null)).ok, name).toBe(false);
    expect((await raw('gifts', undefined, null)).ok).toBe(false);
  });

  it('goes along in the weekly copy', async () => {
    await times(6, '03 111 222', 30);
    await give('03 111 222');
    const { data } = await rpc('export_shop', {});
    expect(data.rows.gifts).toBe(1);
    expect(data.tables.orders.filter((o: { gift_id: number | null }) => o.gift_id)).toHaveLength(6);
  });
});

describe('the daily copy', () => {
  const skipped = ['ledger_link', 'notifications', 'staff_devices', 'staff_login_attempts', 'staff_second', 'staff_sessions'];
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
    await pool.query("insert into ledger_link (email, project, token, allowed) values ('site@example.test', '{}', 'locked-token', '{income}')");
    // Goods from a supplier, half paid, and a sale that the ledger was asked about.
    const { rows: [cable] } = await pool.query("select id from products where slug = 'usb-c-cable'");
    const bought = await rpc('save_purchase', { p: { key: randomUUID(), supplier: 'O\'Neil "Nono" $1', phone: '03 555 666', day: new Date().toLocaleDateString('en-CA'), note: odd, paid: 20, pay_by: null, ledger: false, by: 'Rana', lines: [{ product_id: cable.id, storage: '', color: '', quantity: 10, unit_cost: 4, imeis: [] }] } });
    expect(bought.ok, JSON.stringify(bought.data)).toBe(true);
    await rpc('staff_set_order_status', { p_number: first.number, p_status: 'delivered', p_by: 'Rana' });
    expect((await pool.query('select count(*)::int as n from ledger_requests')).rows[0].n).toBeGreaterThan(0);
    await pool.query("insert into ledger_phones (id, name, imei, product_id, piece_storage, piece_color, order_id) select 'a', '15 pro', '350000000000009', p.id, '256GB', 'Blue titanium', o.id from products p, orders o where p.slug = 'iphone-15-pro' and o.number = $1", [first.number]);
    // A gift, and the order it was for.
    const { rows: [gift] } = await pool.query("insert into gifts (idempotency_key, phone, customer_name, spent, gift, given_by) values ($1, '3123456', $2, 799, $2, 'Rana') returning id", [randomUUID(), odd]);
    await pool.query('update orders set gift_id = $1 where number = $2', [gift.id, first.number]);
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
    } finally { await pool.query('delete from orders; delete from gifts'); await pool.query('delete from auth.users where id = $1', [customer]); }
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
    const older = `${name}_older`;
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
      await pool.query(`create database ${older} template ${name}`);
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

      // A copy from before there were short codes and barcodes: every product gets a short code.
      const copy = JSON.parse(readFileSync(join(folder, 'copy.json'), 'utf8')), old = structuredClone(copy);
      delete old.tables.product_codes; delete old.rows.product_codes;
      for (const p of old.tables.products) delete p.code;
      writeFileSync(join(folder, 'copy.json'), JSON.stringify(old));
      write();
      const said = execFileSync('psql', ['-h', '127.0.0.1', '-p', '54422', '-U', 'postgres', '-d', older, '-v', 'ON_ERROR_STOP=1', '-qAt', '-f', sql, '-c', 'select count(*), count(code), count(distinct code) from products'], { stdio: 'pipe', encoding: 'utf8' });
      expect(said.trim().split('\n').at(-1)).toBe(Array(3).fill(old.tables.products.length).join('|'));

      // Half a file, or one where a row is missing, never becomes SQL.
      copy.tables.products.pop();
      writeFileSync(join(folder, 'copy.json'), JSON.stringify(copy));
      expect(refused(write)).toContain('rows in products, but should have');
      writeFileSync(join(folder, 'copy.json'), JSON.stringify(copy).slice(0, 5000));
      expect(refused(write)).toContain('cannot be read as a copy');
    } finally {
      await db.end();
      // The server says goodbye a moment later. Cut off in that moment, the connection would call it an error.
      await vi.waitFor(async () => expect((await pool.query('select 1 from pg_stat_activity where datname = $1', [name])).rowCount).toBe(0), 10_000);
      await pool.query(`drop database ${name} with (force)`);
      await pool.query(`drop database if exists ${older} with (force)`);
      rmSync(folder, { recursive: true });
      await pool.query('delete from orders; delete from gifts');
      await pool.query('delete from auth.users where id = $1', [customer]);
    }
  });
});

describe('many prices at once', () => {
  const now = async (slug: string) => (await pool.query('select id, price::float as was, storage_prices as was_sizes from products where slug = $1', [slug])).rows[0];

  it('changes all of them, or none when one was changed in between or is on sale', async () => {
    const slugs = ['magsafe-charger', 'usb-c-power-adapter'], [a, b] = await Promise.all(slugs.map(now));
    try {
      expect(await rpc('staff_set_prices', { p_changes: [{ ...a, price: a.was + 5, sizes: {} }, { ...b, price: b.was + 5, sizes: {} }] })).toEqual({ ok: true, data: 2 });
      expect((await now(slugs[0])).was).toBe(a.was + 5);
      // The second one still says what it was before.
      const again = await rpc('staff_set_prices', { p_changes: [{ ...a, was: a.was + 5, price: 1, sizes: {} }, { ...b, price: 1, sizes: {} }] });
      expect(again.ok).toBe(false);
      expect(again.data.message).toBe('prices_changed');
      expect((await now(slugs[0])).was).toBe(a.was + 5);
      await pool.query('update products set compare_at_price = price + 50 where slug = $1', [slugs[0]]);
      expect((await rpc('staff_set_prices', { p_changes: [{ ...a, was: a.was + 5, price: 1, sizes: {} }] })).ok).toBe(false);
      expect((await raw('rpc/staff_set_prices', { p_changes: [] }, null)).ok).toBe(false);
    } finally {
      for (const [i, x] of [a, b].entries()) await pool.query('update products set price = $2, compare_at_price = null where slug = $1', [slugs[i], x.was]);
    }
  });
});

describe('more about an order', () => {
  const phone = '03 123 456';
  const row = async (number: string) => (await pool.query('select *, total::float as total, discount::float as discount, delivery_fee::float as fee from orders where number = $1', [number])).rows[0];
  const lines = async (number: string) => (await pool.query('select i.id, i.name, i.quantity, i.storage, i.color, i.unit_price::float as price, i.note, i.returned, i.refunded::float as refunded, i.warranty_until, i.price_on_request from order_items i join orders o on o.id = i.order_id where o.number = $1 order by i.id', [number])).rows;
  const place = async (over: object = {}) => { const r = await rpc('place_order', { p: order(over) }); expect(r.data).toHaveProperty('number'); return r.data.number as string; };
  const seen = async (number: string) => (await rpc('track', { p_number: number, p_phone: phone })).data;
  const deliver = (number: string, status = 'delivered') => rpc('staff_set_order_status', { p_number: number, p_status: status, p_by: 'Rana' });
  const edit = async (number: string, p: Record<string, unknown>) => {
    const { updated_at } = (await pool.query('select updated_at::text from orders where number = $1', [number])).rows[0];
    return rpc('staff_edit_order', { p: { number, seen: updated_at, by: 'Rana', ...p } });
  };
  const said = ({ ok, data }: { ok: boolean; data: { message?: string; details?: string } }) => (ok ? 'ok' : [data.message, data.details].filter(Boolean).join(': '));
  const setting = (key: string, value: unknown) => pool.query('insert into settings (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value', [key, JSON.stringify(value)]);
  const cable = { slug: 'usb-c-cable', qty: 2 };
  beforeEach(async () => { await setStock('usb-c-cable', 14); await setStock('magsafe-charger', 14); await setStock('iphone-15-pro', 3); await pool.query("delete from cash_days; delete from messages; delete from settings where key like 'warrantyMonths%'"); });

  it('keeps what the customer wrote down for this order, and the note of each item', async () => {
    const number = await place({ facts: { second_phone: '70123456', best_time: 'After 5', change_for: '100', nothing: null }, pay_how: 'whish', items: [{ ...cable, note: 'The black one' }, { slug: 'magsafe-charger', qty: 1 }] });
    const o = await row(number);
    expect([o.facts, o.pay_how, o.paid_on, o.responsible]).toEqual([{ second_phone: '70123456', best_time: 'After 5', change_for: '100' }, 'whish', null, '']);
    expect((await lines(number)).map((l) => l.note)).toEqual(['The black one', '']);
    expect((await pool.query('select body from notifications where ref = $1', [number])).rows[0].body).toContain('they pay with Whish');
    // The page of the customer never shows a second number or who it is for.
    const page = await seen(number);
    expect(page).toMatchObject({ pay_how: 'whish', best_time: 'After 5' });
    expect(JSON.stringify(page)).not.toContain('70123456');
  });

  it('says why a code does not count, and lets one be for the first order only', async () => {
    await pool.query("insert into promo_codes (code, type, value, min_subtotal, max_uses, used_count, starts_at, expires_at, active, first_only) values ('GONE', 'fixed', 5, 0, null, 0, null, now() - interval '1 day', true, false), ('LATER', 'fixed', 5, 0, null, 0, now() + interval '1 day', null, true, false), ('EMPTY', 'fixed', 5, 0, 1, 1, null, null, true, false), ('OFF', 'fixed', 5, 0, null, 0, null, null, false, false), ('HELLO', 'fixed', 5, 10, null, 0, null, now() + interval '9 days', true, true)");
    try {
      const why = async (promo_code: string, over: object = {}) => said(await rpc('price_order', { p: order({ items: [cable], promo_code, phone: undefined, ...over }) }));
      expect(await why('GONE')).toBe('promo_invalid: over');
      expect(await why('later')).toBe('promo_invalid: soon');
      expect(await why('EMPTY')).toBe('promo_invalid: used');
      expect(await why('OFF')).toBe('promo_invalid: unknown');
      expect(await why('WHAT')).toBe('promo_invalid: unknown');
      const good = (await rpc('price_order', { p: order({ items: [cable], promo_code: 'hello', phone: undefined }) })).data;
      expect([good.promo_first, Number(good.promo_from), Boolean(good.promo_until)]).toEqual([true, 10, true]);
      await place({ items: [cable], promo_code: 'HELLO' });
      expect(said(await rpc('place_order', { p: order({ items: [cable], promo_code: 'HELLO', phone: '+961 3 123 456' }) }))).toBe('promo_invalid: first');
      expect((await rpc('place_order', { p: order({ items: [cable], promo_code: 'HELLO', phone: '71 999 999' }) })).ok).toBe(true);
    } finally { await pool.query("delete from promo_codes where code in ('GONE', 'LATER', 'EMPTY', 'OFF', 'HELLO')"); }
  });

  it('changes what is in it: pieces go back and come out, and the total follows', async () => {
    const number = await place({ items: [cable, { slug: 'magsafe-charger', qty: 1 }] });
    const [a, b] = await lines(number);
    expect((await row(number)).total).toBe(15 * 2 + 39 + 3);
    const items = [{ id: a.id, qty: 1 }, { slug: 'iphone-15-pro', qty: 1, storage: '256GB', color: 'Blue titanium', price: 750 }, { slug: 'usb-c-power-adapter', qty: 1, gift: true }];
    const after = (await rpc('order_after', { p: { number, items } })).data;
    expect([Number(after.total), Number(after.was), after.lines.map((l: { available: boolean }) => l.available)]).toEqual([15 + 750 + 3, 72, [true, true, true]]);
    // Only looking changes nothing.
    expect([await stock('usb-c-cable'), await stock('iphone-15-pro')]).toEqual([12, 3]);
    expect(said(await edit(number, { items, expected_total: 5 }))).toBe('price_changed: 768.00');
    const adapter = await stock('usb-c-power-adapter');
    expect(said(await edit(number, { items, expected_total: 768 }))).toBe('ok');
    expect([await stock('usb-c-cable'), await stock('magsafe-charger'), await stock('iphone-15-pro'), await stock('usb-c-power-adapter')]).toEqual([13, 14, 2, adapter - 1]);
    expect((await lines(number)).map((l) => [l.name, l.quantity, l.price])).toEqual([[a.name, 1, 15], ['iPhone 15 Pro', 1, 750], [expect.any(String), 1, 0]]);
    expect(b.name).not.toBe('');
    expect((await row(number)).total).toBe(768);
    expect((await seen(number)).history.map((h: { status: string }) => h.status)).toEqual(['pending', 'changed']);
    expect(JSON.stringify(await seen(number))).not.toContain('Rana');
    // The order that is cancelled now gives all of it back.
    await deliver(number, 'cancelled');
    expect([await stock('usb-c-cable'), await stock('iphone-15-pro'), await stock('usb-c-power-adapter')]).toEqual([14, 3, adapter]);
    expect(said(await edit(number, { items: [{ slug: 'usb-c-cable', qty: 1 }], expected_total: 18 }))).toBe('order_closed');
  });

  it('never gives out more than there are, never changes an order twice, and counts both lines of a piece', async () => {
    await setStock('usb-c-cable', 3);
    const number = await place({ items: [cable] });
    const [a] = await lines(number);
    const much = [{ id: a.id, qty: 2 }, { slug: 'usb-c-cable', qty: 2 }];
    expect((await rpc('order_after', { p: { number, items: much } })).data.lines.map((l: { available: boolean; left: number }) => [l.available, l.left])).toEqual([[false, 3], [false, 3]]);
    expect(said(await edit(number, { items: much, expected_total: 63 }))).toMatch(/^out_of_stock/);
    expect([await stock('usb-c-cable'), (await lines(number)).length]).toEqual([1, 1]);
    expect(said(await edit(number, { items: [{ id: a.id, qty: 3 }], expected_total: 48 }))).toBe('ok');
    expect(await stock('usb-c-cable')).toBe(0);
    // Somebody who still sees the order as it was.
    expect(said(await rpc('staff_edit_order', { p: { number, seen: new Date(0).toISOString(), items: [{ id: a.id, qty: 1 }], expected_total: 18, by: 'x' } }))).toBe('order_changed');
    expect(said(await edit(number, { items: [], expected_total: 0 }))).toBe('order_empty');
    expect(said(await edit(number, { items: [{ id: 999999, qty: 1 }], expected_total: 0 }))).toBe('order_changed');
  });

  it('works out the delivery and the code again', async () => {
    const number = await place({ items: [{ slug: 'magsafe-charger', qty: 2 }], promo_code: 'TEST10' });
    const [a] = await lines(number);
    expect([(await row(number)).total, (await row(number)).discount]).toEqual([78 - 7.8 + 3, 7.8]);
    expect(said(await edit(number, { items: [{ id: a.id, qty: 2 }], zone_id: 2, city: 'Far away', expected_total: 75.2 }))).toBe('ok');
    expect([(await row(number)).fee, (await row(number)).city]).toEqual([5, 'Far away']);
    await setting('freeDeliveryOver', 100);
    expect(said(await edit(number, { items: [{ id: a.id, qty: 3 }], expected_total: 105.3 }))).toBe('ok');
    expect((await row(number)).fee).toBe(0);
    expect(said(await edit(number, { items: [{ id: a.id, qty: 1 }], payment_method: 'pickup', expected_total: 35.1 }))).toBe('ok');
    expect([(await row(number)).payment_method, (await row(number)).zone_id]).toEqual(['pickup', null]);
  });

  it('waits for another day when nobody was there, and the customer says which one', async () => {
    const number = await place({ items: [cable] });
    expect(said(await rpc('staff_not_home', { p_number: number, p_by: 'Rana' }))).toBe('order_changed');
    await deliver(number, 'confirmed'); await deliver(number, 'out_for_delivery');
    await pool.query("update orders set expected = 'Today' where number = $1", [number]);
    expect(said(await rpc('staff_not_home', { p_number: number, p_by: 'Rana' }))).toBe('ok');
    expect([(await row(number)).status, (await row(number)).expected, (await seen(number)).history.at(-1).status]).toEqual(['confirmed', '', 'not_home']);
    const tell = (p: object, over: object = {}) => rpc('customer_tells', { p_number: number, p_phone: phone, p_key: null, p, ...over });
    expect((await tell({ what: 'change', best_time: 'Tomorrow after 6', address: 'The blue house', city: '' })).data.best_time).toBe('Tomorrow after 6');
    expect([(await row(number)).address, (await row(number)).city]).toEqual(['The blue house', 'Testville']);
    expect(said(await tell({ what: 'change', address: 'x' }, { p_phone: '70 000 000' }))).toBe('no_match');
    await deliver(number, 'out_for_delivery');
    expect(said(await tell({ what: 'change', address: 'Somewhere else' }))).toBe('answer_late');
  });

  it('takes something back: to the shelf, or as broken, with the money of that day', async () => {
    await setting('warrantyMonthsNew', 12);
    const number = await place({ items: [{ slug: 'usb-c-cable', qty: 3 }] });
    const [a] = await lines(number), back = (p: object) => rpc('staff_return_item', { p: { number, key: randomUUID(), item: a.id, qty: 1, amount: 15, by: 'Rana', ...p } });
    expect(said(await back({}))).toBe('not_delivered');
    await deliver(number);
    const until = new Date((await lines(number))[0].warranty_until);
    expect(Math.round((until.getTime() - Date.now()) / 86_400_000)).toBeGreaterThan(360);
    const key = randomUUID();
    expect(said(await back({ key }))).toBe('ok');
    expect(said(await back({ key }))).toBe('ok');
    expect(await stock('usb-c-cable')).toBe(12);
    expect(said(await back({ to: 'broken', amount: 10 }))).toBe('ok');
    expect(await stock('usb-c-cable')).toBe(12);
    expect((await pool.query("select reason, change from stock_movements where ref = $1 order by id", [number])).rows.map((r) => [r.reason, r.change])).toEqual([['order', -3], ['returned', 1], ['returned', 1], ['damaged', -1]]);
    expect(said(await back({ qty: 2 }))).toBe('too_many_back: 1');
    expect(said(await back({ amount: 99 }))).toBe('too_much_back: 20');
    expect((await lines(number)).map((l) => [l.returned, l.refunded, l.warranty_until !== null])).toEqual([[2, 25, true]]);
    const { now } = (await rpc('staff_sales', { p_days: 1 })).data.totals;
    expect([Number(now.sales), Number(now.online), Number(now.shop), now.deals]).toEqual([45 + 3 - 25, 45 - 25, 0, 1]);
    expect(Number((await rpc('staff_customers', { p_words: '03123456' })).data[0].spent)).toBe(23);
    // The last one: nothing is left that has a warranty.
    await back({ amount: 0 });
    expect((await lines(number))[0].warranty_until).toBeNull();
  });

  it('knows until when something has a warranty only when the owner typed how long', async () => {
    const number = await place({ items: [cable] });
    await deliver(number);
    expect((await lines(number))[0].warranty_until).toBeNull();
    await setting('warrantyMonthsUsed', 1);
    await setStock('iphone-11-pre-owned', 2, '128GB', (await pool.query("select colors -> 0 ->> 'name' as c from products where slug = 'iphone-11-pre-owned'")).rows[0].c);
    const used = await place({ items: [{ slug: 'iphone-11-pre-owned', qty: 1, storage: '128GB', color: (await pool.query("select colors -> 0 ->> 'name' as c from products where slug = 'iphone-11-pre-owned'")).rows[0].c }, cable] });
    await deliver(used);
    expect((await lines(used)).map((l) => l.warranty_until !== null)).toEqual([true, false]);
    expect((await seen(used)).items.map((i: { warranty_until: string | null }) => i.warranty_until !== null)).toEqual([true, false]);
    // A repair gets its own.
    await setting('warrantyMonthsRepair', 3);
    const { number: repair } = (await rpc('book_repair', { p: { key: randomUUID(), name: 'Test', phone, model: 'iPhone 13', services: ['screen'] } })).data;
    await rpc('staff_update_repair', { p_number: repair, p_status: 'collected', p_quote: 80, p_by: 'Rana' });
    expect((await seen(repair)).warranty_until).not.toBeNull();
    await rpc('staff_update_repair', { p_number: repair, p_status: 'ready', p_quote: 80, p_by: 'Rana' });
    expect((await seen(repair)).warranty_until).toBeNull();
  });

  it('hears what the customer thinks, and tells the shop at once when somebody is not happy', async () => {
    const number = await place({ items: [cable] });
    const tell = (p: object) => rpc('customer_tells', { p_number: number, p_phone: phone, p_key: null, p });
    expect(said(await tell({ what: 'rate', rating: 3 }))).toBe('answer_late');
    await deliver(number);
    expect((await tell({ what: 'rate', rating: 1 })).data.rating).toBe(1);
    await tell({ what: 'rate', rating: 1, said: 'It came late', name: 'Nour' });
    const alerts = (await pool.query("select body from notifications where ref = $1 and body like '%not happy%'", [number])).rows;
    expect(alerts.length).toBe(1);
    expect(alerts[0].body).not.toContain('Nour');
    expect([(await row(number)).rating_said, (await row(number)).rating_name]).toEqual(['It came late', 'Nour']);
    expect(said(await tell({ what: 'problem', said: 'no' }))).toBe('say_more');
    for (let n = 0; n < 2; n++) expect(said(await tell({ what: 'problem', said: 'The cable does not charge' }))).toBe('ok');
    expect((await pool.query('select name, ref, body from messages')).rows).toEqual([{ name: 'Test buyer', ref: number, body: 'The cable does not charge' }]);
    for (let n = 0; n < 4; n++) await tell({ what: 'problem', said: `And another thing ${n}` });
    expect(said(await tell({ what: 'problem', said: 'One more of them' }))).toBe('too_many_messages');
  });

  it('counts the drawer: only cash, on the day it came in', async () => {
    const cash = await place({ items: [cable] }), whish = await place({ items: [cable], pay_how: 'whish' });
    await deliver(cash); await deliver(whish);
    const id = (await pool.query("select id from products where slug = 'usb-c-cable'")).rows[0].id, today = (await pool.query("select to_char(shop_day(), 'YYYY-MM-DD') as d")).rows[0].d;
    for (const [reason, pay_how] of [['sold', null], ['sold', 'card'], ['returned', null]] as const) await rpc('staff_move_stock', { p: { product_id: id, reason, pieces: [{ quantity: 1 }], unit_price: reason === 'returned' ? 5 : 15, by: 'Rana', key: randomUUID(), pay_how } });
    const day = async (d = today) => (await rpc('cash_day', { p_day: d })).data;
    expect(await day()).toMatchObject({ cash: 33 + 15 - 5, parts: { orders: 33, counter: 15, back: -5 }, other: { whish: 33, card: 15 }, closed: null, last: null });
    const closed = (await rpc('staff_close_cash', { p: { day: today, start: 50, taken: 20, counted: 70, note: '', by: 'Rana' } })).data.closed;
    expect([closed.came_in, closed.counted, closed.by_name]).toEqual([43, 70, 'Rana']);
    expect((await day(new Date(Date.now() + 2 * 86_400_000).toISOString().slice(0, 10))).last.counted).toBe(70);
    expect(said(await rpc('staff_close_cash', { p: { day: '2099-01-01', start: 0, taken: 0, counted: 0 } }))).toBe('day_ahead');
    // Money that came before the goods belongs to its own day.
    await pool.query("update orders set paid_on = shop_day() - 1, pay_how = 'cash' where number = $1", [cash]);
    expect((await day()).cash).toBe(10);
  });

  it('reminds once, and never says who the customer is', async () => {
    const number = await place({ items: [cable] });
    await pool.query("update orders set remind_at = now() - interval '1 minute', remind_text = 'Call Test buyer' where number = $1", [number]);
    expect((await rpc('send_reminders', {})).data).toBe(1);
    expect((await rpc('send_reminders', {})).data).toBe(0);
    const { body } = (await pool.query("select body from notifications where ref = $1 and body like 'Reminder%'", [number])).rows[0];
    expect(body).toContain(number);
    expect(body).not.toContain('Test buyer');
    await deliver(number);
    expect((await row(number)).remind_at).toBeNull();
  });

  it('gives the phone of the ledger back when it goes out of the order', async () => {
    await pool.query("insert into ledger_link (email, project, token, looked_at, tried_at) values ('x@example.test', '{}', 'x', now(), now())");
    const id = (await pool.query("select id from products where slug = 'iphone-15-pro'")).rows[0].id;
    await pool.query("insert into ledger_phones (id, name, product_id, piece_storage, piece_color) values ('one', 'iPhone 15 Pro', $1, '256GB', 'Blue titanium'), ('two', 'iPhone 15 Pro', $1, '256GB', 'Blue titanium')", [id]);
    const held = async () => (await pool.query('select f.id from ledger_phones f where order_id is not null order by 1')).rows.map((r) => r.id);
    const number = await place({});
    expect((await held()).length).toBe(1);
    const [a] = await lines(number), total = (await row(number)).total;
    expect(said(await edit(number, { items: [{ id: a.id, qty: 2 }], expected_total: total + a.price }))).toBe('ok');
    expect(await held()).toEqual(['one', 'two']);
    expect(said(await edit(number, { items: [cable], expected_total: 33 }))).toBe('ok');
    expect(await held()).toEqual([]);
    expect(await stock('iphone-15-pro')).toBe(3);
    // One that was sold in the ledger for this order does not come back to the shelf by itself.
    const second = await place({});
    await pool.query("update ledger_phones set gone_at = now() where order_id is not null");
    const [b] = await lines(second);
    expect(said(await edit(second, { items: [cable], expected_total: 33 }))).toBe('ok');
    expect(await stock('iphone-15-pro')).toBe(2);
    expect(b.name).toBe('iPhone 15 Pro');
  });

  it('is closed to everybody but the site', async () => {
    for (const [name, args] of [['order_after', { p: {} }], ['staff_edit_order', { p: {} }], ['staff_not_home', { p_number: 'x', p_by: 'x' }], ['staff_return_item', { p: {} }], ['customer_tells', { p_number: 'x', p_phone: 'x', p_key: null, p: {} }], ['cash_day', { p_day: '2027-01-01' }], ['staff_close_cash', { p: {} }], ['send_reminders', {}], ['warranty_from', { p_kind: 'x', p_day: '2027-01-01' }]] as const)
      expect((await raw(`rpc/${name}`, args, null)).ok, name).toBe(false);
    expect((await raw('cash_days?select=day', undefined, null)).ok).toBe(false);
  });
});

describe('more about the goods', () => {
  const product = async (slug: string, cols = '*') => (await pool.query(`select ${cols} from products where slug = $1`, [slug])).rows[0];
  const form = async (slug: string, over: object = {}) => {
    const p = await product(slug, `name_en, description_en, brand, category_id, price::float, compare_at_price::float, low_stock_threshold, active, featured, best_seller, preorder, arrives, price_on_request, condition,
      storage_options, storage_prices, colors, images, specs, compatible_models, fits_all`);
    return { ...p, ...over };
  };
  const save = async (slug: string, over: object = {}) => rpc('staff_save_product', { p_id: (await product(slug, 'id')).id, p: await form(slug, over), p_by: 'Nour' });
  /** What these tests wrote: the ones above change prices as well. */
  let before = 0;
  beforeAll(async () => { before = (await pool.query('select coalesce(max(id), 0)::int as n from price_book')).rows[0].n; });
  const book = async (slug: string) => (await pool.query('select b.* from price_book b join products p on p.id = b.product_id where p.slug = $1 and b.id > $2 order by b.id', [slug, before])).rows;
  const day = (ahead: number) => new Date(Date.now() + ahead * 86_400_000).toISOString().slice(0, 10);

  it('every price that changes writes itself down, with who did it, and nothing else does', async () => {
    expect((await save('usb-c-cable')).ok).toBe(true);
    expect(await book('usb-c-cable')).toEqual([]);
    await save('usb-c-cable', { price: 12 });
    await save('usb-c-cable', { price: 12, compare_at_price: 15 });
    const since = (await product('usb-c-cable', 'reduced_at')).reduced_at;
    expect(since).not.toBeNull();
    // A name that changes is no price, and the day it was reduced stays the same.
    await save('usb-c-cable', { name_en: 'USB-C cable' });
    expect((await product('usb-c-cable', 'reduced_at')).reduced_at).toEqual(since);
    await save('usb-c-cable', { price: 15, compare_at_price: null });
    expect(await product('usb-c-cable', 'price::float, compare_at_price, reduced_at, sale_before')).toEqual({ price: 15, compare_at_price: null, reduced_at: null, sale_before: null });
    const rows = await book('usb-c-cable');
    expect(rows.map((r) => [r.by_name, r.why, r.before.price, r.after.price, r.after.compare_at])).toEqual([['Nour', 'edited', 15, 12, null], ['Nour', 'edited', 12, 12, 15], ['Nour', 'edited', 12, 15, null]]);
  });

  it('an offer for many keeps what each size cost, and its end puts back exactly that', async () => {
    const was = await product('iphone-15-pro', 'id, price::float, storage_prices'), cable = await product('usb-c-cable', 'id, price::float, storage_prices');
    const sizes = Object.fromEntries(Object.entries(was.storage_prices as Record<string, number>).map(([k, v]) => [k, Math.round(Number(v) * 0.9)]));
    const changes = [
      { id: was.id, was: was.price, was_sizes: was.storage_prices, price: Math.round(was.price * 0.9), sizes },
      { id: cable.id, was: cable.price, was_sizes: {}, price: 13, sizes: {} },
    ];
    const offer = (over: object = {}) => rpc('staff_set_offer', { p: { changes, title: 'January', until: day(3), by: 'Nour', ...over } });
    // A day that is over, or a price somebody changed meanwhile: nothing happens at all.
    expect((await offer({ until: day(-3) })).data.message).toBe('sale_day_past');
    expect((await offer({ changes: [changes[0], { ...changes[1], was: 99 }] })).data.message).toBe('prices_changed');
    expect((await offer({ changes: [changes[0], { ...changes[1], price: 15 }] })).data.message).toBe('prices_changed');
    expect(await product('iphone-15-pro', 'price::float, compare_at_price')).toEqual({ price: was.price, compare_at_price: null });
    expect(await offer()).toEqual({ ok: true, data: 2 });
    expect(await product('iphone-15-pro', 'price::float, compare_at_price::float, storage_prices')).toEqual({ price: Math.round(was.price * 0.9), compare_at_price: was.price, storage_prices: sizes });
    // Something else about it is saved in the middle of the offer, and one size gets another price.
    const first = Object.keys(sizes)[0];
    expect((await save('iphone-15-pro', { storage_prices: { ...sizes, [first]: 700 } })).ok).toBe(true);
    // One that was reduced by hand, without an offer, goes back the way it always did.
    await pool.query("update products set price = 30, compare_at_price = 39 where slug = 'magsafe-charger'");
    await pool.query(`update settings set value = to_jsonb(now() - interval '1 minute') where key = 'saleEnds'`);
    expect((await rpc('end_sale', {})).data).toBeGreaterThanOrEqual(3);
    expect(await product('iphone-15-pro', 'price::float, compare_at_price, storage_prices, sale_before')).toEqual({ price: was.price, compare_at_price: null, storage_prices: was.storage_prices, sale_before: null });
    expect(await product('usb-c-cable', 'price::float, compare_at_price')).toEqual({ price: 15, compare_at_price: null });
    expect(await product('magsafe-charger', 'price::float, compare_at_price')).toEqual({ price: 39, compare_at_price: null });
    expect((await book('iphone-15-pro')).map((r) => [r.why, r.by_name])).toEqual([['offer', 'Nour'], ['edited', 'Nour'], ['offer_over', null]]);
    expect((await pool.query("select count(*)::int as n from settings where key in ('saleTitle', 'saleEnds')")).rows[0].n).toBe(0);
  });

  it('another old price typed by hand takes the place of what the offer remembered', async () => {
    const { id } = await product('usb-c-cable', 'id');
    await rpc('staff_set_offer', { p: { changes: [{ id, was: 15, was_sizes: {}, price: 10, sizes: {} }], title: '', until: day(2), by: 'Nour' } });
    await save('usb-c-cable', { price: 10, compare_at_price: 14 });
    expect((await product('usb-c-cable', 'sale_before')).sale_before).toBeNull();
    await rpc('end_sale', { p_now: true });
    expect(await product('usb-c-cable', 'price::float, compare_at_price')).toEqual({ price: 14, compare_at_price: null });
    await save('usb-c-cable', { price: 15 });
  });

  it('a product that is planned goes up when its time has come, and not before', async () => {
    const later = new Date(Date.now() + 3_600_000).toISOString();
    await save('usb-c-cable', { active: false, shows_from: later });
    expect((await rpc('show_planned', {})).data).toBe(0);
    await pool.query("update products set shows_from = now() - interval '1 minute' where slug = 'usb-c-cable'");
    // A form that does not know the plan leaves it alone.
    await save('usb-c-cable', { active: false });
    expect((await rpc('show_planned', {})).data).toBe(1);
    expect(await product('usb-c-cable', 'active, shows_from')).toEqual({ active: true, shows_from: null });
    // Shown by hand, there is nothing left to plan.
    await save('usb-c-cable', { active: false, shows_from: later });
    await save('usb-c-cable', { active: true, shows_from: later });
    expect((await product('usb-c-cable', 'shows_from')).shows_from).toBeNull();
  });

  it('the parts a form leaves out stay, and the first pieces end "still to come" and the archive', async () => {
    const charger = (await product('magsafe-charger', 'id')).id;
    await save('usb-c-cable', { place: 'Drawer 3', goes_with: [charger], checks: ['Screen'], coming: true, lows: [{ storage: '', color: '', low: 4 }] });
    await save('usb-c-cable', {});
    expect(await product('usb-c-cable', 'place, goes_with, checks, coming, lows')).toEqual({ place: 'Drawer 3', goes_with: [charger], checks: ['Screen'], coming: true, lows: [{ storage: '', color: '', low: 4 }] });
    await pool.query("update products set active = false, archived_at = now() where slug = 'usb-c-cable'");
    const { id } = await product('usb-c-cable', 'id');
    await rpc('staff_move_stock', { p: { product_id: id, reason: 'received', key: randomUUID(), by: 'Nour', pieces: [{ quantity: 1 }] } });
    expect(await product('usb-c-cable', 'coming, archived_at')).toEqual({ coming: false, archived_at: null });
    await rpc('staff_move_stock', { p: { product_id: id, reason: 'damaged', key: randomUUID(), by: 'Nour', pieces: [{ quantity: 1 }] } });
    await save('usb-c-cable', { active: true, place: '', goes_with: [], checks: [], lows: [] });
  });

  it('a wish stands on the list once for each number, with what they want to pay', async () => {
    const wish = (over: object = {}) => rpc('add_wish', { p: { kind: 'used', phone: '+9613123456', model: 'iPhone 14', most: 400, ...over } });
    expect((await wish()).ok).toBe(true);
    await wish({ most: 450 });
    await wish({ model: '' , most: null });
    await wish({ kind: 'price', slug: 'iphone-15-pro', storage: '512GB', most: 1 });
    await wish({ kind: 'price', slug: 'usb-c-cable' });
    expect((await wish({ kind: 'price', slug: 'nothing-like-it' })).data.message).toBe('not_found');
    const { rows } = await pool.query('select w.kind, w.model, w.storage, w.most::float, p.slug from wishes w left join products p on p.id = w.product_id order by w.id');
    const size = Number((await product('iphone-15-pro', 'storage_prices')).storage_prices['512GB']);
    // What it costs now comes from the shop, whatever the browser says.
    expect(rows).toEqual([{ kind: 'used', model: 'iPhone 14', storage: '', most: 450, slug: null }, { kind: 'used', model: '', storage: '', most: null, slug: null }, { kind: 'price', model: '', storage: '512GB', most: size, slug: 'iphone-15-pro' }, { kind: 'price', model: '', storage: '', most: 15, slug: 'usb-c-cable' }]);
    // Done, and asked again: a new one.
    await pool.query("update wishes set done_at = now() where kind = 'used'");
    await wish();
    expect((await pool.query("select count(*)::int as n from wishes where kind = 'used' and done_at is null")).rows[0].n).toBe(1);
    await pool.query('delete from wishes');
  });

  it('the last price of each supplier stands next to the others, without purchases that were undone', async () => {
    const { id } = await product('usb-c-cable', 'id');
    const buy = (supplier: string, unit_cost: number, over: object = {}) => rpc('save_purchase', { p: { key: randomUUID(), supplier, phone: '', day: day(-2), note: '', paid: 0, pay_by: null, ledger: false, by: 'Nour', lines: [{ product_id: id, storage: '', color: '', quantity: 1, unit_cost, imeis: [] }], ...over } });
    await buy('Cable house', 6, { day: day(-9) });
    await buy('Cable house', 5);
    await buy('Second shop', 4);
    const wrong = await buy('Third shop', 1);
    await rpc('undo_purchase', { p_number: wrong.data.number, p_by: 'Nour' });
    const { costs } = (await rpc('staff_buying', {})).data as { costs: { product_id: number; supplier: string; cost: number }[] };
    expect(costs.filter((c) => c.product_id === id).map((c) => [c.supplier, Number(c.cost)])).toEqual([['Second shop', 4], ['Cable house', 5]]);
  });

  it('prices and counts typed in one list are saved together, or not at all', async () => {
    const [cable, charger] = [await product('usb-c-cable', 'id, price::float, stock'), await product('magsafe-charger', 'id, price::float, stock')];
    const phone = await product('iphone-15-pro', 'id');
    const price = (p: { id: number; price: number }, next: number) => ({ id: p.id, was: p.price, was_sizes: {}, price: next, sizes: {} });
    const count = (p: { id: number }, quantity: number, key = randomUUID()) => ({ key, product_id: p.id, pieces: [{ storage: '', color: '', quantity }] });
    const list = (prices: object[], counts: object[]) => rpc('staff_save_list', { p: { prices, counts, note: 'Counted the shelf', by: 'Nour' } });
    const now = async () => [await product('usb-c-cable', 'price::float, stock'), await product('magsafe-charger', 'price::float, stock')].map((p) => [p.price, p.stock]);
    // One price that changed meanwhile, or one piece nobody knows: nothing at all happens.
    expect((await list([price(cable, 17), { ...price(charger, 41), was: 1 }], [count(cable, 3)])).ok).toBe(false);
    expect((await list([price(cable, 17)], [count(charger, 3), { ...count(phone, 3), pieces: [{ storage: '9TB', color: '', quantity: 3 }] }])).ok).toBe(false);
    expect(await now()).toEqual([[cable.price, cable.stock], [charger.price, charger.stock]]);
    const key = randomUUID();
    expect(await list([price(cable, 17)], [count(cable, 3, key), count(charger, 5)])).toEqual({ ok: true, data: { prices: 1, counts: 2 } });
    expect(await now()).toEqual([[17, 3], [charger.price, 5]]);
    // The book says why, and the same count sent twice stands in it once.
    await list([], [count(cable, 3, key)]);
    const { rows } = await pool.query("select reason, note, by_name from stock_movements where product_id = $1 and note = 'Counted the shelf'", [cable.id]);
    expect(rows).toEqual([{ reason: 'counted', note: 'Counted the shelf', by_name: 'Nour' }]);
    await list([{ ...price(cable, 15), was: 17 }], [count(cable, 20), count(charger, 20)]);
  });

  it('none of it is open to the public', async () => {
    for (const path of ['price_book?select=*', 'wishes?select=*']) expect((await raw(path, undefined, null)).ok).toBe(false);
    for (const f of ['add_wish', 'staff_set_offer']) expect((await raw(`rpc/${f}`, { p: {} }, null)).ok).toBe(false);
    for (const f of ['show_planned', 'save_more', 'price_changed', 'staff_save_list']) expect((await raw(`rpc/${f}`, {}, null)).ok).toBe(false);
  });
});

describe('numbers and the team', () => {
  const owner = async () => (await pool.query("select id, session_version from admins where email = 'owner@example.test'")).rows[0] as { id: number; session_version: number };
  const place = async (over: object = {}) => {
    const { ok, data } = await rpc('place_order', { p: order({ payment_method: 'pickup', zone_id: null, city: null, address: null, items: [{ slug: 'usb-c-cable', qty: 1, storage: null, color: null }], ...over }) });
    expect(ok, JSON.stringify(data)).toBe(true);
    return data as { number: string; link_key: string };
  };
  const status = (number: string, to: string) => pool.query('update orders set status = $2 where number = $1', [number, to]);
  const numbers = async (days = 7, until: string | null = null) => (await rpc('staff_numbers', { p_days: days, p_until: until })).data;
  beforeEach(() => pool.query("delete from site_counts; delete from staff_log; delete from staff_sessions; delete from staff_second; delete from customer_notes; delete from day_figures; delete from notifications where kind = 'day'; delete from settings where key in ('dayReport', 'monthGoal', 'teamNote')"));
  afterAll(() => pool.query("delete from site_counts; delete from staff_log; delete from staff_sessions; delete from staff_second; delete from customer_notes; delete from day_figures; delete from notifications where kind = 'day'; delete from settings where key in ('dayReport', 'monthGoal', 'teamNote')"));

  it('a visit counts in words from a fixed list, and nothing else gets in', async () => {
    const say = (event: string, label: string) => rpc('count_event', { p_event: event, p_label: label });
    const { rows: [cable] } = await pool.query("select id from products where slug = 'usb-c-cable'");
    for (const [event, label] of [['from', 'instagram'], ['from', 'https://instagram.com/maya.h'], ['from', ''], ['put', 'usb-c-cable'], ['put', 'nothing-like-it'], ['put', '71234567'], ['start', 'Maya'], ['chat', 'product'], ['chat', '71 234 567'],
      ['speed', 'good ok none'], ['speed', 'good ok'], ['speed', 'none good good'], ['speed', "good good good'; drop"]] as const) expect((await say(event, label)).ok).toBe(true);
    const { rows } = await pool.query('select event, label, times from site_counts order by event, label');
    expect(rows).toEqual([
      { event: 'chat', label: '', times: 1 }, { event: 'chat', label: 'product', times: 1 }, { event: 'from', label: 'instagram', times: 1 }, { event: 'put', label: String(cable.id), times: 1 },
      { event: 'speed', label: 'good ok none', times: 1 }, { event: 'start', label: '', times: 1 },
    ]);
    expect((await say('who', 'x')).ok).toBe(false);
  });

  it('the numbers of some days hold together', async () => {
    const empty = await numbers();
    expect(empty).toMatchObject({ hours: [], from: [], path: { visits: 0, looks: 0, puts: 0, starts: 0, orders: 0 }, chats: [], speed: {}, towns: [], orders: { n: 0, average: 0, several: 0 }, buyers: { n: 0, again: 0 }, codes: [], repairs: [], people: [] });
    const { rows: [charger] } = await pool.query("select id from products where slug = 'magsafe-charger'");
    await pool.query(`insert into site_counts (day, event, label, times) values (shop_day(), 'visit', '', 40), (shop_day(), 'look', $1, 9), (shop_day(), 'from', 'google', 5), (shop_day() - 30, 'visit', '', 999),
      (shop_day(), 'speed', 'good ok none', 3), (shop_day(), 'speed', 'slow good good', 1)`, [String(charger.id)]);
    const first = await place({ phone: '71 234 567' });
    await place({ phone: '+961 71 234 567', items: [{ slug: 'usb-c-cable', qty: 2, storage: null, color: null }] });
    await place({ phone: '03 999 888', payment_method: 'cod', zone_id: 1, city: ' mina ', address: 'Main street 1' });
    await status((await place({ phone: '03 777 666' })).number, 'cancelled');
    await pool.query("update orders set status = 'delivered', delivered_at = now(), responsible = 'Nour' where number = $1", [first.number]);
    const n = await numbers();
    expect(n.path).toEqual({ visits: 40, looks: 9, puts: 0, starts: 0, orders: 3 });
    // A customer is one person, however the number was written, and a cancelled order is none.
    expect([n.orders.n, n.orders.several, n.buyers]).toEqual([3, 0, { n: 2, again: 1 }]);
    expect(n.hours.reduce((all: number, h: { n: number }) => all + h.n, 0)).toBe(3);
    expect(n.towns).toMatchObject([{ name: 'mina', orders: 1 }]);
    expect(n.people).toMatchObject([{ name: 'Nour', counter: 0, orders: 15, n: 1 }]);
    // Opened often, and nobody took one. The cable was sold, so it is not there.
    expect(n.unsold).toMatchObject([{ id: charger.id, looks: 9, puts: 0 }]);
    expect(n.speed).toEqual({ show: { good: 3, slow: 1 }, jump: { ok: 3, good: 1 }, tap: { good: 1 } });
    const shelfNow = (await pool.query('select sum(stock)::int as n from product_stock')).rows[0].n;
    expect(n.stock.pieces).toBe(shelfNow);
    // A time that is over has none of it.
    expect((await numbers(3, '2026-01-10')).orders.n).toBe(0);
    await pool.query('delete from orders');
  });

  it('somebody who sells at the counter stands there with what it brought, less what came back', async () => {
    const { rows: [cable] } = await pool.query("select id from products where slug = 'usb-c-cable'");
    const sale = await rpc('staff_move_stock', { p: { key: randomUUID(), product_id: cable.id, reason: 'sold', pieces: [{ storage: '', color: '', quantity: 2 }], unit_price: 14, by: 'Nour' } });
    expect(sale.ok, JSON.stringify(sale.data)).toBe(true);
    expect((await numbers()).people).toMatchObject([{ name: 'Nour', counter: 28, orders: 0, repairs: 0, n: 1 }]);
  });

  it('every evening one alert about the day, from the hour the owner chose, and the worth of the stock once a day', async () => {
    const told = async () => (await pool.query("select ref, body from notifications where kind = 'day'")).rows;
    await rpc('keep_house', {});
    expect(await told()).toEqual([]);
    await pool.query(`insert into settings (key, value) values ('dayReport', '"00:00"')`);
    await rpc('keep_house', {}); await rpc('keep_house', {});
    expect(await told()).toHaveLength(1);
    expect((await told())[0].body).toMatch(/^Today: \$0\.00\n0 sold\. 0 still open\.$/);
    const { rows } = await pool.query('select day = shop_day() as today, pieces, price::float from day_figures');
    expect(rows).toHaveLength(1);
    expect(rows[0].today).toBe(true);
    // What is old goes.
    await pool.query("insert into staff_log (at, what) values (now() - interval '401 days', 'Old'), (now(), 'New')");
    await rpc('keep_house', {});
    expect((await pool.query('select what from staff_log')).rows).toEqual([{ what: 'New' }]);
  });

  it('the second step takes a code once, rests after five wrong ones, and a code from paper is gone after one use', async () => {
    const { id } = await owner();
    const login = () => rpc('staff_login', { p_email: 'owner@example.test', p_password: 'local-password' }), step = (over: object) => rpc('staff_second_step', { p_id: id, ...over });
    expect((await login()).data).toMatchObject({ ok: true, second: false });
    expect((await step({ p_step: 5 })).ok).toBe(false);
    await pool.query("insert into staff_second (admin_id, secret) values ($1, 'x')", [id]);
    // Begun, and not finished: nobody is locked out by that.
    expect((await login()).data.second).toBe(false);
    await pool.query("update staff_second set on_since = now(), last_step = 10, recovery = '{one,two}' where admin_id = $1", [id]);
    expect((await login()).data).toMatchObject({ ok: true, second: true });
    expect((await step({ p_step: 11 })).data).toMatchObject({ ok: true, id, left: 2, paper: false });
    expect((await step({ p_step: 11 })).data).toEqual({ ok: false });
    expect((await step({ p_step: 9 })).data).toEqual({ ok: false });
    expect((await step({ p_recovery: 'one' })).data).toMatchObject({ ok: true, left: 1, paper: true });
    expect((await step({ p_recovery: 'one' })).data).toEqual({ ok: false });
    for (let i = 0; i < 4; i++) await step({});
    expect((await step({ p_step: 99 })).data).toEqual({ locked: true });
    // Another owner can take it off, somebody cannot do it for themselves that way.
    await rpc('staff_save_account', { p_by: id, p: { id, email: 'owner@example.test', name: 'Test owner', role: 'owner', active: true, second_off: true } });
    expect((await pool.query('select 1 from staff_second')).rowCount).toBe(1);
  });

  it('a copy of the shop has neither the devices nor the keys of the second step, and has the notes', async () => {
    const { tables } = (await rpc('export_shop', {})).data;
    expect(Object.keys(tables)).toEqual(expect.arrayContaining(['customer_notes', 'staff_log', 'day_figures']));
    for (const t of ['staff_sessions', 'staff_second', 'staff_devices', 'staff_login_attempts', 'ledger_link']) expect(Object.keys(tables)).not.toContain(t);
    expect(JSON.stringify(tables.admins)).not.toContain('password_hash');
  });

  it('a note belongs to a number however it is written, and the desk hears about it', async () => {
    await place({ phone: '03 123 456', name: 'Maya' });
    await rpc('staff_note_customer', { p_phone: '+961 3 123 456', p_note: ' Call first ', p_tags: ['VIP'], p_by: 'Nour' });
    expect((await rpc('staff_customers', { p_words: 'vip' })).data).toMatchObject([{ name: 'Maya', note: 'Call first', tags: ['VIP'] }]);
    await rpc('staff_note_customer', { p_phone: '03123456', p_note: '', p_tags: [], p_by: 'Nour' });
    expect((await pool.query('select 1 from customer_notes')).rowCount).toBe(0);
  });

  it('a customer who asks is forgotten, and what was sold stays in the books', async () => {
    const phone = '03 555 444', old = await place({ phone, name: 'Karim', notes: 'The white door' });
    await rpc('staff_note_customer', { p_phone: phone, p_note: 'x', p_tags: [], p_by: 'Nour' });
    await pool.query("insert into messages (name, phone, body) values ('Karim', '+9613555444', 'Hello')");
    const erase = () => rpc('erase_customer', { p_phone: phone });
    // Nothing that is still open can be forgotten.
    expect((await erase()).data.message).toBe('customer_open');
    await status(old.number, 'delivered');
    const fix = (await rpc('book_repair', { p: { key: randomUUID(), name: 'Karim', phone: '+961 3 555 444', model: 'iPhone 13', services: ['screen'], details: 'It fell' } })).data.number;
    const swap = (await rpc('request_trade_in', { p: { key: randomUUID(), name: 'Karim', phone, model: 'iPhone 13', storage: '128GB', condition: 'good' } })).data.number;
    expect((await erase()).data.message).toBe('customer_open');
    await pool.query("update repair_bookings set status = 'collected', came_in = 'Crack at the corner' where number = $1", [fix]);
    await pool.query("update trade_in_requests set status = 'declined' where number = $1", [swap]);
    // Found by what they bought, brought for a repair or wanted to sell.
    for (const words of ['iphone 13', 'usb-c']) expect((await rpc('staff_customers', { p_words: words })).data, words).toMatchObject([{ name: 'Karim' }]);
    expect((await rpc('staff_customers', { p_words: 'iphone 99' })).data).toEqual([]);
    const before = (await pool.query('select total::float, status, created_at from orders where number = $1', [old.number])).rows[0];
    expect((await erase()).data).toEqual({ orders: 1, repairs: 1, trades: 1 });
    const { rows: [after] } = await pool.query('select customer_name, phone, notes, email, address, total::float, status, created_at, link_key from orders where number = $1', [old.number]);
    expect(after).toMatchObject({ customer_name: 'Erased', phone: '', notes: null, email: null, address: '', ...before });
    expect((await pool.query('select details, came_in from repair_bookings where number = $1', [fix])).rows).toEqual([{ details: null, came_in: '' }]);
    expect((await pool.query("select 1 from messages where phone like '%555444' union all select 1 from customer_notes")).rowCount).toBe(0);
    expect((await pool.query('select count(*)::int as n from order_items i join orders o on o.id = i.order_id where o.number = $1', [old.number])).rows[0].n).toBe(1);
    expect((await pool.query('select customer_name, phone, details from repair_bookings where number = $1', [fix])).rows).toEqual([{ customer_name: 'Erased', phone: '', details: null }]);
    expect((await pool.query('select customer_name, phone from trade_in_requests where number = $1', [swap])).rows).toEqual([{ customer_name: 'Erased', phone: '' }]);
    for (const number of [fix, swap]) expect((await rpc('track', { p_number: number, p_phone: '' })).data).toBeNull();
    // Neither the old link nor an empty number opens it, and the list of customers does not know them.
    const { rows: [f] } = await pool.query("select string_agg(p.proname, ',') as names from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'track%'");
    expect(f.names).toContain('track');
    for (const ask of [{ p_number: old.number, p_phone: '' }, { p_number: old.number, p_phone: '+961' }, { p_number: old.number, p_phone: '0' }, { p_number: old.number, p_phone: phone }]) expect((await rpc('track', ask)).data, JSON.stringify(ask)).toBeNull();
    expect(after.link_key).not.toBe(old.link_key);
    expect((await rpc('staff_customers', { p_words: '' })).data).toEqual([]);
    // No number at all forgets nobody.
    expect((await rpc('erase_customer', { p_phone: '+961' })).ok).toBe(false);
  });

  it('somebody with an account gets what the shop has about them, and can take the account away', async () => {
    const id = randomUUID(), done = await place({ phone: '70 111 222', name: 'Rana' }), open_ = await place({ phone: '70 111 222', name: 'Rana' }), other = await place({ phone: '70 999 222', name: 'Somebody else' });
    await pool.query("insert into auth.users (id, email) values ($1, 'rana@example.test')", [id]);
    await pool.query('update orders set user_id = $1 where number = any($2)', [id, [done.number, open_.number]]);
    await pool.query("update orders set status = 'delivered', admin_note = 'Only for us' where number = $1", [done.number]);
    const mine = (await rpc('my_data', { p_user: id })).data, text = JSON.stringify(mine);
    expect(mine.orders.map((o: { number: string }) => o.number).sort()).toEqual([done.number, open_.number].sort());
    for (const no of ['Somebody else', 'Only for us', done.link_key, 'cost']) expect(text).not.toContain(no);
    await rpc('erase_account', { p_user: id });
    const { rows } = await pool.query('select number, customer_name, user_id from orders order by created_at');
    expect(rows).toEqual([{ number: done.number, customer_name: 'Erased', user_id: null }, { number: open_.number, customer_name: 'Rana', user_id: null }, { number: other.number, customer_name: 'Somebody else', user_id: null }]);
    expect((await rpc('my_data', { p_user: id })).data).toEqual({ orders: [], repairs: [], trade_ins: [] });
    await pool.query('delete from orders'); await pool.query('delete from auth.users where id = $1', [id]);
  });

  it('none of it is open to the public', async () => {
    for (const t of ['staff_sessions', 'staff_second', 'staff_log', 'customer_notes', 'day_figures']) expect((await raw(`${t}?select=*`, undefined, null)).ok, t).toBe(false);
    for (const [f, args] of [['staff_numbers', { p_days: 7 }], ['keep_house', {}], ['erase_customer', { p_phone: '03123456' }], ['erase_account', { p_user: randomUUID() }], ['my_data', { p_user: randomUUID() }], ['stock_worth', {}], ['staff_second_step', { p_id: 1, p_step: 1 }],
      ['staff_note_customer', { p_phone: '1', p_note: '', p_tags: [], p_by: '' }], ['erase_rows', { p_orders: [], p_repairs: [], p_trades: [] }]] as const) expect((await raw(`rpc/${f}`, args, null)).ok, f).toBe(false);
  });
});
