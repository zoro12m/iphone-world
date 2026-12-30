#!/usr/bin/env node
/**
 * Some hundred days of work in the shop with more than 500 products: sales at the counter, orders of the site, goods that come in, counts, returns, codes and
 * cancelled orders, some of them at the same moment. This file keeps books of its own next to it, and at the end every number of the desk has to be the same.
 * Run tests/big/shop.mjs first: it adds the products. Only for the local database.
 */
import { randomUUID } from 'node:crypto';
import { between, chance, from } from './goods.mjs';
import { all, base, cents, ok, owner, person, report, same, say } from './shop.mjs';

const round = (n, places = 2) => Math.round((n + Number.EPSILON * Math.sign(n)) * 10 ** places) / 10 ** places, sum = (list) => list.reduce((n, x) => n + x, 0);
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Beirut' }).format(new Date());
const desk = async () => (await owner('/api/staff/desk')).json;
const staff = (body) => owner('/api/staff/desk', body);
const guest = await person();
const start = await desk(), before = (await owner('/api/staff/sales?days=1')).json.totals.now, bought = (await owner('/api/staff/buying')).json;

/** The books of this file: every piece with its number and what it cost on average. */
const book = new Map(start.products.flatMap((p) => p.pieces.map((x) => [`${p.id}|${x.storage}|${x.color}`, { stock: x.stock, cost: x.cost === null ? null : Number(x.cost) }])));
const cell = (p, x) => { const k = `${p.id}|${x.storage}|${x.color}`; if (!book.has(k)) { const near = p.pieces.filter((o) => o.storage === x.storage && o.cost != null).map((o) => Number(o.cost)); book.set(k, { stock: 0, cost: near.length ? Math.max(...near) : p.cost_price === null ? null : Number(p.cost_price), fresh: true }); } return book.get(k); };
const priceOf = (p, x) => Number(p.storage_prices[x.storage] ?? p.price);
const money = { sales: 0, deals: 0, profit: 0, uncosted: 0, online: 0, shop: 0, fees: 0 }, open = { orders: 0, amount: 0 };
const spent = new Map();
const list = (p) => (p.storage_options.length ? p.storage_options : ['']).flatMap((storage) => (p.colors.length ? p.colors.map((c) => c.name) : ['']).map((color) => ({ storage, color })));

const live = start.products.filter((p) => p.active), there = (p) => list(p).filter((x) => cell(p, x).stock > 0);
/** Each of the lists below has products of its own, so work that runs at the same time never wants the same piece and the books stay exact. */
const parts = { sold: [], returned: [], damaged: [], counted: [], bought: [], ordered: [] };
live.forEach((p, i) => parts[Object.keys(parts)[i % 6]].push(p));

say('sales, returns, breakage and counts at the counter');
const move = (p, reason, pieces, more = {}) => ({ key: randomUUID(), product_id: p.id, reason, pieces, unit_price: null, unit_cost: null, note: '', ...more });
const counter = async (p, reason, pieces, more) => { const m = move(p, reason, pieces, more), r = await owner('/api/staff/stock', m); return { m, r }; };
await all(parts.sold, async (p) => {
  const x = from(there(p).length ? there(p) : list(p)), c = cell(p, x), quantity = Math.min(c.stock, between(1, 3)), price = chance() < 0.4 ? round(priceOf(p, x) * 0.9) : null, what = `${p.name_en} ${x.storage} ${x.color}`;
  if (!quantity) { const { r } = await counter(p, 'sold', [{ ...x, quantity: 1 }]); return ok(r.status === 409, `${what} is sold out and was sold: ${r.status}`); }
  const { m, r } = await counter(p, 'sold', [{ ...x, quantity }], { unit_price: price });
  if (!ok(r.status === 200, `selling ${what}: ${r.status} ${r.text.slice(0, 160)}`)) return;
  // The answer got lost, and somebody pressed again.
  if (chance() < 0.3) { const again = await owner('/api/staff/stock', m); ok(again.status === 200 && again.json.stock === r.json.stock, `the same sale twice of ${what}`); }
  c.stock -= quantity;
  const unit = price ?? priceOf(p, x); money.sales += unit * quantity; money.shop += unit * quantity; money.deals += 1;
  if (c.cost === null) money.uncosted += 1; else money.profit += (unit - round(c.cost)) * quantity;
  const more = await counter(p, 'sold', [{ ...x, quantity: c.stock + 1 }]); ok(more.r.status === 409 && /only have/.test(more.r.text), `more than there are of ${what} were sold`);
});
await all(parts.returned, async (p) => {
  const x = from(list(p)), c = cell(p, x), unit = priceOf(p, x), { r } = await counter(p, 'returned', [{ ...x, quantity: 1 }], { note: 'Did not like the colour' });
  if (!ok(r.status === 200, `returning ${p.name_en}: ${r.status} ${r.text.slice(0, 160)}`)) return;
  c.stock += 1; money.sales -= unit; money.shop -= unit; if (c.cost !== null) money.profit -= unit - round(c.cost);
});
await all(parts.damaged, async (p) => {
  const x = there(p)[0]; if (!x) return; const { r } = await counter(p, 'damaged', [{ ...x, quantity: 1 }]);
  if (ok(r.status === 200, `breaking ${p.name_en}: ${r.status}`)) cell(p, x).stock -= 1;
});
await all(parts.counted, async (p) => {
  const pieces = list(p).slice(0, 200).map((x) => ({ ...x, quantity: chance() < 0.7 ? cell(p, x).stock : between(0, 12) })), { r } = await counter(p, 'counted', pieces);
  if (ok(r.status === 200, `counting ${p.name_en}: ${r.status} ${r.text.slice(0, 160)}`)) for (const x of pieces) cell(p, x).stock = x.quantity;
});

say('goods that come in');
const suppliers = ['Beirut Mobile', 'beirut mobile', 'Tripoli Parts & Co.', "Ali's phones", 'مؤسسة الشمال'];
let spentOnGoods = 0, owed = 0; const purchases = [];
for (let i = 0; i < parts.bought.length; i += 3) {
  const lines = parts.bought.slice(i, i + 3).flatMap((p) => list(p).slice(0, between(1, 4)).map((x) => ({ p, x, quantity: between(1, 12), unit_cost: round(Number(p.price) * (0.6 + chance() * 0.3)) })));
  const total = round(sum(lines.map((l) => cents(l.quantity * l.unit_cost))) / 100), paid = from([total, 0, round(total / 2)]);
  purchases.push({ lines, total, paid, body: { type: 'purchase', key: randomUUID(), supplier: from(suppliers), phone: '', day: today, note: '', paid, pay_by: null, ledger: false, lines: lines.map(({ p, x, quantity, unit_cost }) => ({ product_id: p.id, ...x, quantity, unit_cost, imeis: [] })) } });
}
await all(purchases, async (b, i) => {
  const keep = b.lines.map((l) => ({ ...cell(l.p, l.x) })), r = await owner('/api/staff/buying', b.body);
  if (!ok(r.status === 200 && /^BU-/.test(r.json?.number), `purchase ${i}: ${r.status} ${r.text.slice(0, 200)}`)) return;
  const again = await owner('/api/staff/buying', b.body); same(again.json?.number, r.json.number, 'the same purchase twice');
  if (i % 7 === 3) { const undone = await owner('/api/staff/buying', { type: 'undo', number: r.json.number }); if (ok(undone.status === 200, `undoing purchase ${i}: ${undone.status} ${undone.text.slice(0, 160)}`)) { b.undone = true; b.lines.forEach((_, n) => { b.lines[n].back = keep[n]; }); return; } }
  for (const l of b.lines) { const c = cell(l.p, l.x); c.cost = c.stock === 0 || c.cost === null ? l.unit_cost : round((c.stock * c.cost + l.quantity * l.unit_cost) / (c.stock + l.quantity), 4); c.stock += l.quantity; c.bought = true; }
  let left = b.total - b.paid;
  if (left > 0 && i % 5 === 0) {
    const too = await owner('/api/staff/buying', { type: 'pay', number: r.json.number, key: randomUUID(), amount: round(left + 1), day: today, note: '', ledger: false }); ok(too.status === 409, `paying too much: ${too.status}`);
    const pay = { type: 'pay', number: r.json.number, key: randomUUID(), amount: round(left), day: today, note: 'The rest', ledger: false }, once = await owner('/api/staff/buying', pay); await owner('/api/staff/buying', pay);
    if (ok(once.status === 200, `paying the rest: ${once.status} ${once.text.slice(0, 160)}`)) left = 0;
  }
  spentOnGoods += b.total; owed += left;
}, 6);

say('orders of the site');
await staff({ type: 'free_delivery', over: 1500 });
const code = `BIG${Date.now().toString(36).toUpperCase()}`, off = `${code}F`;
ok((await staff({ type: 'promo', id: null, code, kind: 'percent', value: 12.5, min_subtotal: 50, max_uses: null, until: null, active: true })).status === 200, 'a code of 12.5 percent');
ok((await staff({ type: 'promo', id: null, code: off, kind: 'fixed', value: 30, min_subtotal: 0, max_uses: 5, until: today, active: true })).status === 200, 'a code of $30 for five people');
const zones = (await desk()).zones.filter((z) => z.active), orders = [];
let used = 0;
// Customers nobody had before, so what they spent is what they spent here.
const run = Math.floor(Math.random() * 990_000);
await all(Array.from({ length: 170 }, (_, i) => i), async (i) => {
  // Every order has products of its own here. Many people who want the same one come further down.
  const mine = parts.ordered.filter((_, n) => n % 170 === i % 170 || (parts.ordered.length < 170 && n === i % parts.ordered.length)).slice(0, 1).concat(i % 3 ? [] : [parts.sold[i % parts.sold.length]]);
  const items = mine.flatMap((p) => { const x = p.preorder ? from(list(p)) : there(p)[0]; return x ? [{ p, x, qty: p.preorder ? between(1, 3) : 1 }] : []; });
  if (!items.length) return;
  const pickup = i % 4 === 0, zone = pickup ? null : from(zones), promo = i % 5 === 1 ? code : i % 19 === 2 ? off : '', lines = items.map(({ p, x, qty }) => ({ slug: p.slug, qty, storage: x.storage || null, color: x.color || null }));
  const subtotal = round(sum(items.map(({ p, x, qty }) => (p.price_on_request ? 0 : priceOf(p, x) * qty)))), asked = items.some(({ p }) => p.price_on_request);
  const ask = { items: lines, payment_method: pickup ? 'pickup' : 'cod', zone_id: zone?.id ?? null, promo_code: promo }, q = await guest('/api/quote', ask);
  if (promo === code && subtotal < 50) return ok(q.status !== 200, `a code for $50 was taken for $${subtotal}`);
  if (promo === off && q.status !== 200) return ok(used >= 5 || q.text.includes('not valid'), `the code for five people: ${q.text.slice(0, 120)}`);
  if (!ok(q.status === 200, `a price for order ${i}: ${q.status} ${q.text.slice(0, 200)}`)) return;
  const discount = promo === code ? round(subtotal * 0.125) : promo === off ? Math.min(30, subtotal) : 0, fee = pickup || subtotal - discount >= 1500 ? 0 : Number(zone.fee), total = round(subtotal - discount + fee);
  same([cents(q.json.subtotal), cents(q.json.discount), cents(q.json.delivery_fee), cents(q.json.total)], [cents(subtotal), cents(discount), cents(fee), cents(total)], `the bag of order ${i}`);
  const phone = `+9613${String(run + i).padStart(6, '0')}`, body = { ...ask, key: randomUUID(), name: `Customer ${i}`, phone, email: '', city: 'Tripoli', address: 'Azmi street 5', notes: '', expected_total: total };
  const other = await guest('/api/orders', { ...body, key: randomUUID(), expected_total: total + 5 }); ok(other.status === 409 && /total is now/.test(other.text), `an order with a total nobody saw: ${other.status} ${other.text.slice(0, 120)}`);
  const r = await guest('/api/orders', body), again = r.status === 200 ? await guest('/api/orders', body) : null;
  if (promo === off && r.status !== 200) return ok(/not valid/.test(r.text), `the code for five people, order: ${r.text.slice(0, 120)}`);
  if (!ok(r.status === 200 && /^IW-/.test(r.json?.number), `order ${i}: ${r.status} ${r.text.slice(0, 200)}`)) return;
  if (promo === off) used += 1;
  same(again.json?.number, r.json.number, `order ${i} twice`); same(cents(r.json.total), cents(total), `the total of order ${i}`);
  for (const { p, x, qty } of items) if (!p.preorder) cell(p, x).stock -= qty;
  orders.push({ number: r.json.number, items, total, fee, discount, phone, asked, subtotal });
}, 5);
ok(used <= 5, `the code for five people was used ${used} times`);

say('what happens to an order');
await all(orders, async (o, i) => {
  if (o.asked) {
    const d = (await owner(`/api/staff/find?kind=orders&q=${o.number}`)).json[0], line = d?.order_items.find((x) => x.price_on_request);
    if (ok(line, `${o.number} has nothing to agree a price for`)) { const r = await staff({ type: 'order_price', number: o.number, item: line.id, price: 77.5 }); if (ok(r.status === 200, `agreeing a price: ${r.status} ${r.text.slice(0, 120)}`)) { const now = (await owner(`/api/staff/find?kind=orders&q=${o.number}`)).json[0]; const it = o.items.find(({ p }) => p.price_on_request); it.price = 77.5; o.total = Number(now.total); same(cents(now.subtotal), cents(o.subtotal + 77.5 * it.qty), `the sum of ${o.number} with the agreed price`); o.discount = Number(now.discount); o.fee = Number(now.delivery_fee); same(cents(now.total), cents(Number(now.subtotal) - o.discount + o.fee), `the total of ${o.number} with the agreed price`); } }
  }
  const end = i % 4;
  if (end === 3) {
    open.orders += 1; open.amount += o.total; const r = await staff({ type: 'order', number: o.number, status: 'confirmed' }); return ok(r.status === 200, `confirming ${o.number}: ${r.status}`);
  }
  if (end === 2) {
    const both = await Promise.all([staff({ type: 'order', number: o.number, status: 'cancelled' }), staff({ type: 'order', number: o.number, status: 'cancelled' })]); ok(both.every((r) => r.status === 200), `cancelling ${o.number}: ${both.map((r) => r.status)}`);
    for (const { p, x, qty } of o.items) if (!p.preorder) cell(p, x).stock += qty;
    return ok((await staff({ type: 'order', number: o.number, status: 'delivered' })).status === 409, `${o.number} was cancelled and then delivered`);
  }
  for (const status of ['confirmed', 'out_for_delivery', 'delivered']) ok((await staff({ type: 'order', number: o.number, status })).status === 200, `${o.number} to ${status}`);
  const goods = sum(o.items.map(({ p, x, qty, price }) => (price ?? (p.price_on_request ? 0 : priceOf(p, x))) * qty));
  money.sales += o.total; money.online += o.total - o.fee; money.fees += o.fee; money.deals += 1; spent.set(o.phone, (spent.get(o.phone) ?? 0) + o.total);
  ok(Math.abs(goods - o.discount + o.fee - o.total) < 0.011, `${o.number}: ${goods} - ${o.discount} + ${o.fee} is not ${o.total}`);
  // An order of which nobody knows what anything cost is left out of the profit, with what was taken off its price.
  if (o.items.some(({ p, x }) => cell(p, x).cost !== null)) money.profit -= o.discount;
  for (const { p, x, qty, price } of o.items) { const c = cell(p, x); if (c.cost === null) money.uncosted += 1; else money.profit += ((price ?? (p.price_on_request ? 0 : priceOf(p, x))) - round(c.cost)) * qty; }
}, 5);

say('many people want the last one');
for (const p of parts.returned.filter((x) => !x.preorder && !x.price_on_request).slice(0, 8)) {
  const x = list(p)[0], c = cell(p, x); await counter(p, 'counted', [{ ...x, quantity: 2 }]); c.stock = 2;
  const total = priceOf(p, x), tries = await Promise.all(Array.from({ length: 9 }, (_, i) => guest('/api/orders', { key: randomUUID(), name: `Fast ${i}`, phone: `+9617${1000000 + p.id * 10 + i}`, email: '', payment_method: 'pickup', zone_id: null, city: '', address: '', notes: '', promo_code: '', expected_total: total, items: [{ slug: p.slug, qty: 1, storage: x.storage || null, color: x.color || null }] })));
  const got = tries.filter((r) => r.status === 200); same(got.length, 2, `two pieces of ${p.name_en}, and so many people got one`); ok(tries.filter((r) => r.status !== 200).every((r) => r.status === 409 && /not enough left/.test(r.text)), `what the others read about ${p.name_en}`);
  c.stock = 0; open.orders += got.length; open.amount += total * got.length;
}

say('every number of the desk');
const end = await desk(), at = new Map(end.products.map((p) => [p.id, p]));
for (const p of start.products) {
  const now = at.get(p.id); if (!ok(now, `${p.name_en} is gone`)) continue;
  for (const x of list(p)) { const mine = cell(p, x), theirs = now.pieces.find((y) => y.storage === x.storage && y.color === x.color); same(theirs?.stock ?? 0, mine.stock, `how many there are of ${p.id} ${p.name_en} ${x.storage} ${x.color}`); if (mine.bought && theirs) ok(Math.abs(Number(theirs.cost) - mine.cost) < 0.02, `what ${p.name_en} ${x.storage} ${x.color} cost on average: ${theirs.cost}, not ${mine.cost}`); }
  same(now.stock, sum(now.pieces.map((x) => x.stock)), `the sum of ${p.name_en}`);
}
const after = (await owner('/api/staff/sales?days=1')).json, now = after.totals.now, grown = (k) => cents(Number(now[k]) - Number(before[k]));
for (const k of ['sales', 'online', 'shop', 'fees']) same(grown(k), cents(money[k]), `${k} of today`);
same(now.deals - before.deals, money.deals, 'how many sales there were today');
// A line without a cost is left out of the profit, and the desk says how many there are.
same(now.uncosted - before.uncosted, money.uncosted, 'how many have no cost');
ok(Math.abs(grown('profit') - cents(money.profit)) <= 3, `the profit of today: ${grown('profit') / 100}, not ${round(money.profit)}`);
const waits = end.orders.filter((o) => !['delivered', 'cancelled'].includes(o.status));
same(waits.length, after.waiting.orders, 'open orders on the list and on the first screen'); ok(Math.abs(sum(waits.map((o) => Number(o.total))) - Number(after.waiting.amount)) < 0.01, 'money of the open orders');
same(sum(after.days.map((d) => cents(d.sales))), cents((await owner('/api/staff/sales?days=30')).json.totals.now.sales), 'thirty days one by one, and together');
const buying = (await owner('/api/staff/buying')).json;
same(cents(buying.month - bought.month), cents(spentOnGoods), 'what was bought'); same(cents(buying.owed - bought.owed), cents(owed), 'what the shop owes'); same(cents(sum(buying.suppliers.map((s) => Number(s.owed)))), cents(buying.owed), 'what each supplier gets, together');
same(buying.suppliers.filter((s) => s.name.toLowerCase() === 'beirut mobile').length, 1, 'one supplier, written in two ways');
const customers = (await owner('/api/staff/customers')).json, people = new Map((Array.isArray(customers) ? customers : customers.customers).map((c) => [c.phone, c]));
for (const [phone, amount] of spent) ok(people.has(phone) && Math.abs(Number(people.get(phone).spent) - amount) < 0.01, `what ${phone} spent: ${people.get(phone)?.spent}, not ${round(amount)}`);

say('the stock book');
await all(start.products.filter((_, i) => i % 3 === 0), async (p) => {
  const lines = (await owner(`/api/staff/stock?product=${p.id}`)).json, newest = new Map(); if (lines.length >= 40) return;
  same(sum(lines.map((l) => l.change)), at.get(p.id).stock, `all lines of ${p.name_en} together`);
  for (const l of lines) { const k = `${l.storage ?? ''}|${l.color ?? ''}`; if (!newest.has(k)) newest.set(k, l.stock_after); }
  for (const x of at.get(p.id).pieces) if (newest.has(`${x.storage}|${x.color}`)) same(newest.get(`${x.storage}|${x.color}`), x.stock, `the last line of ${p.name_en} ${x.storage} ${x.color}`);
}, 6);
console.log(base, `${orders.length} orders, ${purchases.length} purchases, collected today ${round(money.sales)}`);
if (report('The work')) process.exitCode = 1;
