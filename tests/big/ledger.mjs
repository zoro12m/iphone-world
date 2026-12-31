#!/usr/bin/env node
/**
 * The shop and a made-up money ledger next to each other, with some hundred phones: phones go in and out, orders are placed, delivered, undone and cancelled, goods are
 * bought, answers get lost, the owner approves, declines, books another amount and takes something out again. This file keeps the books a third time. At the end
 * the shop, the ledger and this file have to say the same, to the cent.
 * Run tests/big/shop.mjs first. Only for the local database and the ledger of tests/support/gateway.mjs, never for the real one.
 */
import { randomUUID } from 'node:crypto';
import { bothSides, differences } from '../../src/lib/ledger-check.ts';
import { between, chance, from } from './goods.mjs';
import { all, cents, data, ok, owner, person, report, same, say } from './shop.mjs';

const sum = (list) => list.reduce((n, x) => n + x, 0), round = (n) => Math.round((n + Number.EPSILON) * 100) / 100, website = 'shop+website@example.test';
const headers = { apikey: 'local', 'Content-Type': 'application/json', Prefer: 'return=representation' }, today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Beirut' }).format(new Date());
const table = async (path, method = 'GET', body) => { const r = await fetch(`${data}/rest/v1/${path}`, { method, headers, body: body && JSON.stringify(body) }); if (!r.ok) throw new Error(`${path}: ${await r.text()}`); return r.json(); };
const made = async (change = {}) => (await fetch(`${data}/__ledger`, { method: 'POST', body: JSON.stringify(change) })).json();
const act = (body) => owner('/api/staff/ledger', body), staff = (body) => owner('/api/staff/desk', body), desk = async (who = owner) => (await who('/api/staff/desk')).json;
const old = '2026-01-01T00:00:00Z', guest = await person();
/** The site looks now, however short ago it looked. */
const look = async () => { await table('ledger_link?only_one=is.true', 'PATCH', { tried_at: old }); const r = await act({ type: 'look' }); return ok(r.status === 200, `looking at the ledger: ${r.status} ${r.text.slice(0, 160)}`); };
/** Everything that waits goes there, without the two minutes and the breaks after a try that failed. */
const talk = async () => { for (let i = 0; i < 40; i += 1) { await table('ledger_requests?status=eq.new&over=is.false', 'PATCH', { next_try_at: old }); await look(); if (!(await table('ledger_requests?select=id&status=eq.new&over=is.false&limit=1')).length) return; } ok(false, 'something never got to the ledger'); };

/** The phones the ledger has, and what this file knows about each: its product, its order, and whether it is still there. */
const names = ['13 pro', 'IPhone 15 pro max', '17 pro', '14', 'iphone 12 mini', '16e', 's25 ultra', 'Redmi Note 14', '11', 'xr'], colors = ['blue', 'black', 'Silver', 'natural', '', 'red'], sizes = ['128', '256 gb', '1T', '512', ''];
const phone = (over = {}) => ({ id: randomUUID(), isNew: false, asking: between(8000, 150000), n: from(names), imei: `35${String(Math.floor(chance() * 1e13)).padStart(13, '0')}`, color: from(colors), storage: from(sizes), battery: chance() < 0.7 ? String(between(75, 100)) : '', ...over });
const phones = new Map(), add = (f, more = {}) => { phones.set(f.id, { f, product: null, order: null, gone: false, ...more }); return f; };
const here = () => [...phones.values()].filter((x) => !x.gone).map((x) => x.f);
const single = Array.from({ length: 150 }, () => add(phone())), alike = Array.from({ length: 24 }, (_, i) => { const like = phone({ isNew: true, battery: '', n: names[i % names.length], color: 'black', storage: '256' }); return Array.from({ length: between(3, 8) }, () => add({ ...like, id: randomUUID(), imei: phone().imei })); });
const waiting = Array.from({ length: 30 }, () => add(phone()));
/** Products: how many there should be, by the phones alone. */
const products = new Map();

say('linking the two');
await made({ away: false, forget: true, requests: {}, staff: { [website]: { active: true, phoneSale: true, income: true, expense: true } }, phones: here() });
await act({ type: 'stop' });
for (const t of ['ledger_requests', 'ledger_phones']) await table(`${t}?id=not.is.null`, 'DELETE');
ok((await act({ type: 'start', email: website })).status === 200, 'starting the link');
await look(); same((await desk()).ledger.link.problem, 'not_verified', 'before the mail was opened'); same((await desk()).ledger.phones.length, 0, 'phones before the mail was opened');
await made({ verify: website }); await look();
const first = await desk(); same(first.ledger.link.problem, null, 'after the mail was opened'); same([...first.ledger.link.allowed].sort(), ['expense', 'income', 'phoneSale'], 'what the site may ask for');
same(first.ledger.phones.length, phones.size, 'phones of the ledger in the desk');
for (const f of first.ledger.phones) { const w = phones.get(f.id).f; same([f.name, f.imei, f.storage, f.color, f.battery, f.is_new, cents(f.asking)], [w.n, w.imei, w.storage, w.color, w.battery, w.isNew, w.asking], 'a phone as the ledger wrote it'); }

say('phones go in the shop');
let made_ = 0; const run = randomUUID().slice(0, 5);
const product = (f, n, price) => ({ name_en: `${f.isNew ? 'New' : 'Used'} ${f.n} ${run} ${++made_}`, description_en: '', brand: 'Apple', category_id: null, price, compare_at_price: null, cost_price: 1, pieces: [{ storage: '256GB', color: 'Black', quantity: n }], low_stock_threshold: 0, active: true, featured: false, best_seller: false, preorder: false, arrives: '', price_on_request: false,
  condition: f.isNew ? 'new' : 'used', storage_options: ['256GB'], storage_prices: {}, colors: [{ name: 'Black', hex: '#232426' }], images: [], specs: [], compatible_models: [], fits_all: false });
const put = (id, group, price, isNew) => { products.set(id, { price, isNew }); for (const f of group) phones.get(f.id).product = id; };
for (let i = 0; i < single.length; i += 8) {
  const items = single.slice(i, i + 8).map((f) => ({ phones: [f.id], product: product(f, 1, f.asking / 100) })), r = await act({ type: 'many', items });
  if (ok(r.status === 200 && r.json.put.length === items.length, `eight at once: ${r.status} ${r.text.slice(0, 160)}`) && i % 24 === 0) { const again = await act({ type: 'many', items }); ok(again.status === 200 && again.json.put.length === items.length, 'the same eight once more, after a lost answer'); }
}
const now = await desk(), byName = new Map(now.products.map((p) => [p.name_en, p])), owned = new Map(now.ledger.phones.map((f) => [f.id, f.product_id]));
for (const f of single) { const p = now.products.find((x) => x.id === owned.get(f.id)); if (ok(p, `${f.n} is in the shop`)) { put(p.id, [f], f.asking / 100, false); same([p.stock, cents(p.price), p.ledger], [1, f.asking, true], `one piece of ${p.name_en}`); } }
same(now.products.filter((p) => p.name_en.includes(run)).length, single.length, 'products after sending some twice'); ok(byName.size > 0, 'products have names');
await all(alike, async (group) => {
  const price = group[0].asking / 100, some = group.slice(0, -1), r = await act({ type: 'new', phones: some.map((f) => f.id), product: product(group[0], some.length, price) }); if (!ok(r.status === 200, `a group of new ones: ${r.status} ${r.text.slice(0, 160)}`)) return;
  put(r.json.id, some, price, true);
  const more = { type: 'add', phones: [group.at(-1).id], product_id: r.json.id, storage: '256GB', color: 'Black', counted: false }, a = await act(more); if (ok(a.status === 200, `one more: ${a.text.slice(0, 160)}`)) phones.get(group.at(-1).id).product = r.json.id;
  ok((await act(more)).status === 409, 'the same one more, twice');
}, 4);
const some = alike[0].slice(0, 2); ok((await act({ type: 'new', phones: [some[0].id], product: product(some[0], 1, 5) })).status === 409, 'a phone that is in the shop went in again');
ok((await act({ type: 'new', phones: [waiting[0].id, waiting[1].id], product: product(waiting[0], 1, 5) })).status >= 400, 'two phones as one piece');

/** What the shop has of each of these products must be the phones that are free. */
const shelves = async (when) => { const d = await desk(), at = new Map(d.products.map((p) => [p.id, p])); for (const [id, w] of products) { const free = [...phones.values()].filter((x) => x.product === id && !x.order && !x.gone).length, any = [...phones.values()].some((x) => x.product === id && !x.gone), p = at.get(id); same(p?.stock, free, `${when}: pieces of ${p?.name_en}`); if (!w.isNew) same(p?.active, any, `${when}: whether the page of ${p?.name_en} is there`); } return d; };
await shelves('at the start');

say('the ledger sells at the counter, and undoes some of it');
const sold = [...single.slice(0, 20), ...alike.slice(0, 8).map((g) => g[0])]; for (const f of sold) phones.get(f.id).gone = true;
await made({ phones: here() }); await look(); await shelves('after sales in the ledger');
for (const f of sold.filter((_, i) => i % 4 === 0)) phones.get(f.id).gone = false;
await made({ phones: here() }); await look(); await look(); await shelves('after some came back');
// An older answer that comes in late, and one that is no list at all, change nothing.
await table('ledger_link?only_one=is.true', 'PATCH', { rev: 9_000_000 }); const less = here().slice(0, 5); await made({ phones: less }); await look(); await shelves('after an answer from before'); await table('ledger_link?only_one=is.true', 'PATCH', { rev: 0 }); await made({ phones: here() }); await look(); await shelves('after a new answer');

say('orders of its phones');
await staff({ type: 'free_delivery', over: 0 });
const code = `LED${Date.now().toString(36).toUpperCase()}`; ok((await staff({ type: 'promo', id: null, code, kind: 'percent', value: 7.5, min_subtotal: 0, max_uses: null, until: null, active: true })).status === 200, 'a promo code');
const d0 = await desk(), slug = new Map(d0.products.map((p) => [p.id, p])), zones = d0.zones.filter((z) => z.active), others = d0.products.filter((p) => p.active && !p.ledger && !p.preorder && !p.price_on_request && p.stock > 3 && p.stock < 4000 && !products.has(p.id));
const free = (id) => [...phones.values()].filter((x) => x.product === id && !x.order && !x.gone), can = [...products.keys()].filter((id) => free(id).length), orders = [];
await all(can.slice(0, 96), async (id, i) => {
  const p = slug.get(id), qty = products.get(id).isNew ? Math.min(free(id).length, between(1, 3)) : 1, extra = i % 3 === 0 ? others[i % others.length] : null, x = extra?.pieces.find((y) => y.stock > 0);
  const items = [{ slug: p.slug, qty, storage: '256GB', color: 'Black' }, ...(x ? [{ slug: extra.slug, qty: 1, storage: x.storage || null, color: x.color || null }] : [])], pickup = i % 2 === 0, zone = pickup ? null : from(zones), promo = i % 4 === 1 ? code : '';
  const goods = round(products.get(id).price * qty), side = x ? Number(extra.storage_prices[x.storage] ?? extra.price) : 0, subtotal = round(goods + side), discount = promo ? round(subtotal * 0.075) : 0, total = round(subtotal - discount + (zone ? Number(zone.fee) : 0));
  const ask = { key: randomUUID(), name: `Buyer ${i}`, phone: `+9613${String(700000 + (Date.now() % 90_000) + i)}`, email: '', payment_method: pickup ? 'pickup' : 'cod', zone_id: zone?.id ?? null, city: 'Tripoli', address: 'Mina road', notes: '', promo_code: promo, expected_total: total, items };
  const r = await guest('/api/orders', ask), again = await guest('/api/orders', ask); if (!ok(r.status === 200, `order ${i}: ${r.status} ${r.text.slice(0, 200)}`)) return;
  same([again.json?.number, cents(r.json.total)], [r.json.number, cents(total)], `order ${i}, sent twice`);
  orders.push({ number: r.json.number, id, qty, total, name: ask.name, phone: ask.phone, extra: x && { cost: x.cost === null ? 0 : Number(x.cost), name: extra.name_en }, end: i % 8 });
}, 4);
const keeps = async () => { const d = await desk(); for (const x of phones.values()) if (x.order === undefined) x.order = null; for (const o of orders) { const mine = d.ledger.phones.filter((f) => f.order?.number === o.number); o.phones = mine.map((f) => f.id); if (o.end !== 7) same(mine.length, o.qty, `phones kept for ${o.number}`); for (const f of mine) phones.get(f.id).order = o.number; } return d; };
await keeps(); await shelves('with the orders');
// Two people want the same phone in the same moment.
const lone = can.slice(96).filter((id) => free(id).length === 1).slice(0, 6);
for (const id of lone) { const p = slug.get(id), tries = await Promise.all([0, 1, 2, 3].map((n) => guest('/api/orders', { key: randomUUID(), name: `Quick ${n}`, phone: `+96176${String(100000 + id * 7 + n).slice(0, 6)}`, email: '', payment_method: 'pickup', zone_id: null, city: '', address: '', notes: '', promo_code: '', expected_total: products.get(id).price, items: [{ slug: p.slug, qty: 1, storage: '256GB', color: 'Black' }] })));
  same(tries.map((r) => r.status).sort(), [200, 409, 409, 409], `four people and one ${p.name_en}`); free(id)[0].order = tries.find((r) => r.status === 200)?.json.number; }
same((await made()).requests, {}, 'what the ledger heard before anything was delivered');

say('orders are delivered, undone and cancelled');
const to = async (o, status) => ok((await staff({ type: 'order', number: o.number, status })).status === 200, `${o.number} to ${status}`);
await all(orders, async (o) => {
  // 7: cancelled. 6: stays open. 5: a wrong tap, taken back before the ledger hears of it.
  if (o.end === 7) { await to(o, 'cancelled'); for (const id of o.phones) phones.get(id).order = null; return; }
  await to(o, 'confirmed'); if (o.end === 6) return; await to(o, 'delivered'); if (o.end === 5) await to(o, 'confirmed');
}, 4);
await shelves('after some were cancelled');
await look(); same((await made()).requests, {}, 'what the ledger heard in the first two minutes');

say('sales at the counter, repairs, and goods for the shop');
const mine = { income: [], expense: [], buy: [] }, quiet = new Set(), told = new Set(), counter = others.slice(-60);
await all(counter, async (p, i) => {
  const x = p.pieces.find((y) => y.stock > 1), reason = i % 4 === 3 ? 'returned' : 'sold', price = round(between(200, 9000) / 7), ledger = i % 5 !== 4, body = { key: randomUUID(), product_id: p.id, reason, pieces: [{ storage: x.storage, color: x.color, quantity: 2 }], unit_price: price, unit_cost: null, note: '', ledger };
  const r = await owner('/api/staff/stock', body); if (!ok(r.status === 200, `${reason} ${p.name_en}: ${r.status} ${r.text.slice(0, 160)}`)) return; await owner('/api/staff/stock', body);
  // Several products have the same name, like two phones that are "iPhone 11", so the whole line says which one it was.
  (ledger ? told : quiet).add([p.name_en, x.storage, x.color].filter(Boolean).join(', '));
  if (ledger) mine[reason === 'sold' ? 'income' : 'expense'].push({ amount: cents(price) * 2, goods: x.cost === null ? 0 : cents(Math.round(Number(x.cost) * 100) / 100) * 2 });
}, 4);
const nobody = `+96181${String(Date.now() % 1_000_000).padStart(6, '0')}`;
await all(Array.from({ length: 14 }, (_, i) => i), async (i) => {
  const r = await guest('/api/repairs', { key: randomUUID(), name: `Repair ${i}`, phone: nobody, model: 'iPhone 15', services: ['battery'], details: '', date: '', time: '' }); if (!ok(r.status === 200, `a repair: ${r.status} ${r.text.slice(0, 160)}`)) return;
  const quote = i % 7 === 6 ? 0 : between(15, 300), set = (status, amount = null) => staff({ type: 'repair', number: r.json.number, status, amount });
  ok((await set('ready', quote)).status === 200, 'a price for a repair'); const done = await set('collected', quote); ok(done.status === 200, `a repair that is picked up: ${done.text.slice(0, 160)}`);
  if (quote) mine.income.push({ amount: quote * 100, goods: 0, ref: r.json.number });
}, 3);
const goods = others.slice(0, 40), bills = [];
for (let i = 0; i < 20; i += 1) {
  const p = goods[i], unit = round(between(100, 40000) / 9), quantity = between(1, 9), total = round(unit * quantity), paid = [total, 0, round(total / 3)][i % 3], ledger = i % 4 !== 3, x = p.pieces[0];
  const body = { type: 'purchase', key: randomUUID(), supplier: 'Ledger supplier', phone: '', day: today, note: '', paid, pay_by: null, ledger: ledger && paid > 0, lines: [{ product_id: p.id, storage: x.storage, color: x.color, quantity, unit_cost: unit, imeis: [] }] }, r = await owner('/api/staff/buying', body);
  if (!ok(r.status === 200, `a purchase: ${r.status} ${r.text.slice(0, 160)}`)) continue; await owner('/api/staff/buying', body);
  const b = { number: r.json.number, parts: ledger && paid > 0 ? [paid] : [], undone: i % 10 === 9 }; bills.push(b);
  if (paid < total) { const pay = { type: 'pay', number: b.number, key: randomUUID(), amount: round(total - paid), day: today, note: 'The rest', ledger: true }; ok((await owner('/api/staff/buying', pay)).status === 200, 'paying the rest'); await owner('/api/staff/buying', pay); b.parts.push(round(total - paid)); }
  if (b.undone) { ok((await owner('/api/staff/buying', { type: 'undo', number: b.number })).status === 200, 'undoing a purchase'); b.parts = []; }
  mine.buy.push(...b.parts.map((a) => ({ amount: cents(a), goods: 0, ref: b.number })));
}

say('what the ledger hears');
// It does not answer at first. Nothing is lost, and nothing goes twice.
await made({ away: true }); await table('ledger_requests?status=eq.new', 'PATCH', { next_try_at: old }); await look(); same((await desk()).ledger.link.problem, 'no_answer', 'a ledger that does not answer'); await made({ away: false }); await talk();
let there = (await made()).requests; const count = Object.keys(there).length;
// Answers that got lost: the site believes that it never sent these.
const lost = Object.keys(there).filter((_, i) => i % 6 === 0).slice(0, 24); await table(`ledger_requests?id=in.(${lost.join(',')})`, 'PATCH', { status: 'new', sent_at: null, checked_at: null, tries: 1 }); await talk();
there = (await made()).requests; same(Object.keys(there).length, count, 'requests after some answers got lost');
const list = () => Object.entries(there).map(([id, r]) => ({ id, ...r })), about = (ref) => list().filter((r) => r.note.includes(ref));
for (const o of orders) {
  const r = about(o.number); if (o.end >= 5) { same(r.length, 0, `${o.number} is not delivered, and the ledger heard of it`); continue; }
  same(sum(r.map((x) => x.amount)), cents(o.total), `the parts of ${o.number}, together`); same(r.filter((x) => x.kind === 'phoneSale').map((x) => x.phoneId).sort(), [...o.phones].sort(), `the phones of ${o.number}`);
  for (const x of r) if (x.kind === 'phoneSale') same([x.name, x.buyerName, x.buyerPhone], [phones.get(x.phoneId).f.n, o.name, o.phone], `a phone of ${o.number} and who bought it`); else same([x.buyerName, x.buyerPhone], ['', ''], `the money for the rest of ${o.number} names nobody`);
  const rest = r.find((x) => x.kind === 'income'); if (o.extra && rest) { ok(rest.note.includes(o.extra.name.slice(0, 40)), `what else was in ${o.number}: ${rest.note}`); ok(Math.abs((o.extra.cost ? Number(rest.phoneId.replace('cost:', '')) : 0) - Math.round(o.extra.cost * 100)) <= 1, `what the rest of ${o.number} cost: ${rest.phoneId}, not ${o.extra.cost}`); }
}
const plainly = list().filter((r) => !orders.some((o) => r.note.includes(o.number))), sorted = (l) => l.map((x) => x.amount).sort((a, b) => a - b);
same(sorted(plainly.filter((r) => r.kind === 'income')), sorted(mine.income), 'money in from the counter and from repairs'); same(sorted(plainly.filter((r) => r.kind === 'expense' && r.name !== 'Buy stock')), sorted(mine.expense), 'money that customers got back');
same(sorted(plainly.filter((r) => r.name === 'Buy stock')), sorted(mine.buy), 'goods for the shop, as Buy stock'); same(list().filter((r) => r.kind === 'correction').length, 0, 'notes to undo something');
const costs = (l) => l.map((r) => (r.phoneId.startsWith('cost:') ? Number(r.phoneId.slice(5)) : 0)).sort((a, b) => a - b), near = (a, b, what) => ok(a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= 2), `${what}: ${a.slice(0, 8)} is not ${b.slice(0, 8)}`);
near(costs(plainly.filter((r) => r.kind === 'income')), mine.income.map((x) => x.goods).sort((a, b) => a - b), 'what the sold goods cost'); near(costs(plainly.filter((r) => r.kind === 'expense' && r.name !== 'Buy stock')), mine.expense.map((x) => x.goods).sort((a, b) => a - b), 'what came back had cost');
for (const r of plainly) { ok(!/Repair \d|Buyer|\+961/.test((r.note + r.name).replace('+961 70 123 456', '')) && !r.buyerName && !r.buyerPhone, `a customer stands in "${r.note}"`); ok(![...quiet].some((q) => !told.has(q) && r.note.includes(`x ${q}, by`)), `${r.note} was not ticked`); }

say('the owner decides');
const fate = new Map(), all_ = list(); all_.forEach((r, i) => fate.set(r.id, i % 13 === 5 ? 'Declined' : i % 17 === 4 && r.kind !== 'phoneSale' ? 'other' : 'Approved'));
for (let i = 0; i < all_.length; i += 25) { const answer = await made({ decide: all_.slice(i, i + 25).map(({ id, amount }) => (fate.get(id) === 'other' ? { id, status: 'Approved', amount: amount + 300 } : { id, status: fate.get(id) })) }); ok(!answer.message, `the ledger could not approve: ${answer.message}`); }
for (const r of all_) if (r.kind === 'phoneSale' && fate.get(r.id) !== 'Declined') phones.get(r.phoneId).gone = true;
for (let i = 0; i < 4; i += 1) await look();
let d = await shelves('after the owner decided'); const mineOf = new Map(d.ledger.requests.map((r) => [r.id, r]));
for (const r of all_) { const f = fate.get(r.id), x = mineOf.get(r.id); same([x?.status, x?.booked === null ? null : cents(x?.booked)], [f === 'Declined' ? 'declined' : 'approved', f === 'other' ? r.amount + 300 : r.amount], `the answer about ${r.note}`); if (r.kind === 'phoneSale' && f !== 'Declined') ok(x?.receipt_no > 1000, `the receipt of ${r.note}`); }
const diff = (x) => { const l = differences(x.ledger.phones, x.products.filter((p) => products.has(p.id) || !p.ledger), x.ledger.requests, x.ledger.missing, x.ledger.link.allowed), n = {}; for (const y of l) n[y.kind] = (n[y.kind] ?? 0) + 1; return { l, n }; };
const no = [...fate.values()].filter((f) => f === 'Declined').length, other = [...fate.values()].filter((f) => f === 'other').length;
same(diff(d).n, { declined: no, ...(other && { amount: other }) }, 'what the daily check shows');
// Everything that was declined is asked again, and approved this time. A different amount is fine.
for (const { kind, request } of diff(d).l) ok((await act({ type: kind === 'declined' ? 'again' : 'fine', id: request.id })).status === 200, `sorting out ${request.note}`);
await talk(); there = (await made()).requests; const fresh = list().filter((r) => r.status === 'Pending'); same(fresh.length, no, 'asked again');
for (let i = 0; i < fresh.length; i += 25) await made({ decide: fresh.slice(i, i + 25).map(({ id }) => ({ id, status: 'Approved' })) }); for (const r of fresh) if (r.kind === 'phoneSale') phones.get(r.phoneId).gone = true;
await look(); await look(); d = await shelves('after asking again'); same(diff(d).n, {}, 'nothing is left in the daily check');
there = (await made()).requests; const book = list().filter((r) => r.status === 'Approved'), kindOf = (r) => (r.name === 'Buy stock' ? 'buy' : r.kind), sides = bothSides(d.ledger.requests, d.ledger.missing);
for (const s of sides) { const l = book.filter((r) => kindOf(r) === s.kind); same([s.site.n, s.ledger.n, cents(s.ledger.money), s.waits], [l.length, l.length, sum(l.map((r) => r.amount)), 0], `both sides of ${s.kind}`); }
const fromOrders = orders.filter((o) => o.end < 5); same(sum(book.filter((r) => fromOrders.some((o) => r.note.includes(o.number))).map((r) => r.amount)) - sum(book.filter((r) => fate.get(r.id) === 'other' && fromOrders.some((o) => r.note.includes(o.number))).map(() => 300)), sum(fromOrders.map((o) => cents(o.total))), 'all delivered orders, in the ledger and in the shop');

say('something is undone later');
const back = fromOrders.slice(0, 5); for (const o of back) await to(o, 'confirmed'); const gone = bills.filter((b) => b.parts.length && !b.undone).slice(0, 3); for (const b of gone) ok((await owner('/api/staff/buying', { type: 'undo', number: b.number })).status === 200, `undoing ${b.number}`);
await talk(); there = (await made()).requests; const notes = list().filter((r) => r.kind === 'correction'), parts = sum(back.map((o) => book.filter((r) => r.note.includes(o.number)).length)) + sum(gone.map((b) => b.parts.length));
same(notes.length, parts, 'a note for each thing to undo'); ok(notes.every((r) => r.amount === 0 && /Undone on the website/.test(r.note)), 'what the notes say');
for (const o of back) await to(o, 'delivered'); await talk(); d = await desk(); there = (await made()).requests; ok(diff(d).l.every((x) => ['left', 'unsent', 'declined'].includes(x.kind)) || diff(d).l.length === 0, `delivered again: ${JSON.stringify(diff(d).n)}`);

say('silence, and a phone that was sold a moment ago');
const last = [...products.keys()].filter((id) => free(id).length === 1).slice(-6), order = (id, n = 0) => guest('/api/orders', { key: randomUUID(), name: `Late ${n}`, phone: `+96171${String(200000 + id * 3 + n).slice(0, 6)}`, email: '', payment_method: 'pickup', zone_id: null, city: '', address: '', notes: '', promo_code: '', expected_total: products.get(id).price, items: [{ slug: slug.get(id).slug, qty: 1, storage: '256GB', color: 'Black' }] });
const ago = (m) => table('ledger_link?only_one=is.true', 'PATCH', { looked_at: new Date(Date.now() - m * 60_000).toISOString() });
{ const x = free(last[0])[0]; x.gone = true; await made({ phones: here() }); await ago(3); const r = await order(last[0]); ok(r.status === 409, `sold in the ledger a minute ago, and on the site: ${r.status}`); await shelves('after that'); }
await made({ away: true }); await ago(10); { const r = await order(last[1]); ok(r.status === 200, `ten minutes of silence: ${r.status} ${r.text.slice(0, 120)}`); if (r.status === 200) free(last[1])[0].order = r.json.number; }
await ago(45); { const r = await order(last[2]); ok(r.status === 503 || r.status === 409, `45 minutes of silence: ${r.status}`); const p = others.find((y) => y.pieces.some((z) => z.stock > 2)), z = p.pieces.find((y) => y.stock > 2), price = Number(p.storage_prices[z.storage] ?? p.price);
  const plain = await guest('/api/orders', { key: randomUUID(), name: 'Buys a case', phone: '+96171999888', email: '', payment_method: 'pickup', zone_id: null, city: '', address: '', notes: '', promo_code: '', expected_total: price, items: [{ slug: p.slug, qty: 1, storage: z.storage || null, color: z.color || null }] }); ok(plain.status === 200, `everything else is still for sale: ${plain.status} ${plain.text.slice(0, 120)}`); }
await made({ away: false }); await look(); await shelves('after the silence');

say('who sees what');
const helper = await person('big-shop@example.test', 'a-long-made-up-password'), theirs = await desk(helper);
if (theirs?.ledger) { ok(!theirs.ledger.requests.some((r) => r.kind === 'buy' || /^BU-/.test(r.ref)), 'staff see what suppliers got'); ok(!JSON.stringify(theirs.ledger).includes('goods'), 'staff see what goods cost'); ok(!theirs.ledger.link.email && !theirs.ledger.link.url, 'staff see the login'); ok((await helper('/api/staff/ledger', { type: 'stop' })).status === 403, 'staff can end the link'); } else ok(false, 'staff have no login: run tests/big/shop.mjs first');
ok((await guest('/api/staff/ledger', { type: 'look' })).status === 401, 'a visitor asks for a look');
const imeis = here().slice(0, 40).map((f) => f.imei), shown = [...products.keys()].filter((id) => free(id).length).slice(0, 25); await all(shown, async (id) => { const page = await guest(`/shop/${slug.get(id).slug}`); ok(page.status === 200 && !here().some((f) => page.text.includes(f.imei) || page.text.includes(f.id)), `an IMEI in the page of ${slug.get(id).name_en}: ${page.status}`); }); const shop = await guest('/shop'); ok(!imeis.some((x) => shop.text.includes(x)), 'an IMEI in the shop');

say('the end of the link');
ok((await act({ type: 'stop' })).status === 200, 'ending it'); d = await desk(); same(d.ledger.link, null, 'the link'); const at = new Map(d.products.map((p) => [p.id, p])); for (const id of products.keys()) same(at.get(id).stock, free(id).length, `${at.get(id).name_en} stays in the shop`); same((await made()).logins.length, 0, 'the login in the ledger');
console.log(`${phones.size} phones, ${orders.length} orders, ${count} requests, $${(sum(book.map((r) => r.amount)) / 100).toLocaleString('en-US')} through the books`);
if (report('The ledger')) process.exitCode = 1;
