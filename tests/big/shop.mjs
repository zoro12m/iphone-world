#!/usr/bin/env node
/**
 * Goes through the whole shop as its owner, with more than 500 products. Only for the local database, never for the real one:
 *   npm run db reset, then the site on port 4400 and tests/support/gateway.mjs, then:  node tests/big/shop.mjs
 * It counts every single thing it looked at, and says at the end what was wrong.
 */
import { good } from './goods.mjs';

export const base = 'http://127.0.0.1:4400', data = 'http://127.0.0.1:54420';
const COUNT = Number(process.env.GOODS ?? 560);
let done = 0; const wrong = [], parts = {};
let part = '';
export const say = (name) => { part = name; parts[part] = [0, 0]; };
export const ok = (is, what) => { done += 1; parts[part][0] += 1; if (!is) { parts[part][1] += 1; wrong.push(`${part}: ${what}`); } return is; };
export const same = (a, b, what) => ok(JSON.stringify(a) === JSON.stringify(b), `${what}: ${JSON.stringify(a)?.slice(0, 160)} is not ${JSON.stringify(b)?.slice(0, 160)}`);
export const cents = (n) => Math.round(Number(n) * 100);
/** So many at the same time. */
export async function all(list, how, at = 8) { const out = []; let i = 0; await Promise.all(Array.from({ length: at }, async () => { while (i < list.length) { const n = i++; out[n] = await how(list[n], n); } })); return out; }

/** Somebody with a login of the desk. Each request comes from another address, so nobody runs into the limit for one visitor. */
export async function person(email, password) {
  let cookie = '';
  const ask = async (path, body) => {
    const res = await fetch(base + path, { redirect: 'manual', method: body === undefined ? 'GET' : 'POST', headers: { ...(cookie && { Cookie: cookie }), ...(body !== undefined && { 'Content-Type': 'application/json' }), 'CF-Connecting-IP': `2001:db8::${Math.floor(Math.random() * 65535).toString(16)}:${Math.floor(Math.random() * 65535).toString(16)}` }, body: body === undefined ? undefined : JSON.stringify(body) });
    const text = await res.text(); let json = null; try { json = JSON.parse(text); } catch { /* A page. */ }
    if (path.endsWith('/login')) cookie = res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
    return { status: res.status, text, json, headers: res.headers };
  };
  if (email) await ask('/api/staff/login', { email, password });
  return ask;
}
export const report = (title) => {
  console.log(`\n${title}`);
  for (const [name, [n, bad]] of Object.entries(parts)) console.log(`${bad ? 'WRONG' : 'ok   '} ${name}: ${n} checks${bad ? `, ${bad} wrong` : ''}`);
  console.log(`\n${done} checks, ${wrong.length} wrong`);
  const seen = new Map(); for (const w of wrong) { const k = w.replace(/\d+/g, '#').slice(0, 90); seen.set(k, [...(seen.get(k) ?? []), w]); }
  for (const list of seen.values()) console.log(`- (${list.length}) ${list.slice(0, 3).join('\n        ')}`);
  return wrong.length;
};

export const owner = await person('owner@example.test', 'local-password');

if (process.argv[1]?.endsWith('shop.mjs')) {
  const goods = Array.from({ length: COUNT }, (_, i) => good(i)), t0 = Date.now();
  const before = (await owner('/api/staff/desk')).json;
  if (before.products.length < COUNT) {
    say('adding products');
    const names = [...new Set(goods.map((g) => g.category).filter(Boolean))].filter((n) => !before.categories.some((c) => c.name_en === n));
    for (const [i, name_en] of names.entries()) ok((await owner('/api/staff/desk', { type: 'category', id: null, name_en, sort_order: 10 + i, active: true })).status === 200, `category ${name_en}`);
    const { categories } = (await owner('/api/staff/desk')).json, id = new Map(categories.map((c) => [c.name_en, c.id]));
    for (const g of goods) g.product.category_id = id.get(g.category) ?? null;
    await all(goods, async (g, i) => { const r = await owner('/api/staff/desk', { type: 'product', id: null, product: g.product });
      if (!/[\p{L}\p{N}]/u.test(g.product.name_en) && g.product.name_en.length < 2) return ok(r.status === 422, `the name "${g.product.name_en}" was taken`);
      g.id = r.json?.id; ok(r.status === 200 && r.json?.id > 0, `product ${i} "${g.product.name_en}": ${r.status} ${r.text.slice(0, 200)}`); }, 6);
  }
  console.log(`added in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  const desk = async (who = owner) => (await who('/api/staff/desk')).json, start = await desk();
  const mine = goods.filter((g) => g.id), at = new Map(start.products.map((p) => [p.id, p])), sum = (list) => list.reduce((n, x) => n + x, 0);

  say('what is saved is what was typed');
  for (const g of mine) {
    const p = at.get(g.id), w = g.product, n = `"${w.name_en.slice(0, 40)}" (${g.id})`;
    if (!ok(p, `${n} is not in the desk`)) continue;
    same(p.name_en, w.name_en.trim(), `name of ${n}`); same(p.brand, w.brand, `brand of ${n}`); same(p.description_en, w.description_en, `text of ${n}`);
    same([cents(p.price), p.compare_at_price && cents(p.compare_at_price), p.cost_price === null ? null : cents(p.cost_price)], [cents(w.price), w.compare_at_price && cents(w.compare_at_price), w.cost_price === null ? null : cents(w.cost_price)], `prices of ${n}`);
    same(p.storage_options, w.storage_options, `sizes of ${n}`); same(Object.entries(p.storage_prices).sort().map(([k, v]) => [k, cents(v)]), Object.entries(w.storage_prices).sort().map(([k, v]) => [k, cents(v)]), `prices of the sizes of ${n}`);
    same(p.colors.map((c) => [c.name, c.hex]), w.colors.map((c) => [c.name, c.hex]), `colours of ${n}`); same(p.specs, w.specs, `details of ${n}`); same(p.images.map((x) => [x.url, x.color]), w.images.map((x) => [x.url, x.color]), `photos of ${n}`);
    same([p.active, p.featured, p.best_seller, p.preorder, p.price_on_request, p.condition, p.fits_all, p.compatible_models, p.arrives, p.category_id, p.low_stock_threshold], [w.active, w.featured, w.best_seller, w.preorder, w.price_on_request, w.condition, w.fits_all, w.compatible_models, w.arrives, w.category_id, w.low_stock_threshold], `the rest of ${n}`);
    const want = w.pieces.filter((x) => x.quantity);
    same(p.stock, sum(want.map((x) => x.quantity)), `stock of ${n}`); same(sum(p.pieces.map((x) => x.stock)), p.stock, `sum of the pieces of ${n}`);
    for (const x of want) same(p.pieces.find((y) => y.storage === x.storage && y.color === x.color)?.stock, x.quantity, `${x.storage} ${x.color} of ${n}`);
    same(p.codes.map((c) => c.code), w.codes.map((c) => c.code), `barcodes of ${n}`); ok(/^[A-Z0-9][A-Z0-9-]{1,}$/.test(p.code), `short code ${p.code} of ${n}`);
  }
  same(new Set(start.products.map((p) => p.code)).size, start.products.length, 'every short code is there once'); same(new Set(start.products.map((p) => p.slug)).size, start.products.length, 'every address is there once');

  say('somebody who works here sees no costs');
  const email = 'big-shop@example.test', password = 'a-long-made-up-password';
  if (!start.team.some((m) => m.email === email)) ok((await owner('/api/staff/desk', { type: 'account', id: null, email, name: 'Big shop', role: 'staff', active: true, password })).status === 200, 'an account for somebody who works here');
  const staff = await person(email, password), theirs = await desk(staff);
  same(theirs.products?.length, start.products.length, 'they see all products');
  for (const p of theirs.products ?? []) ok(!('cost_price' in p) && p.pieces.every((x) => !('cost' in x)), `a cost of ${p.id}`);
  for (const [path, body] of [['/api/staff/buying'], ['/api/staff/buying', { type: 'undo', number: 'BU-ABCD' }], ['/api/staff/backup'], ['/api/staff/desk', { type: 'account', id: null, email: 'x@example.test', name: 'X', role: 'owner', active: true, password }]]) ok([401, 403].includes((await staff(path, body)).status), `they may use ${path}`);
  const sold = (await staff('/api/staff/sales?days=30')).json; ok(!('profit' in sold.totals.now) && !('uncosted' in sold.totals.now), 'they see a profit');

  say('the page of every product');
  const guest = await person(), text = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&quot;|&#34;/g, '"').replace(/&lt;|&#60;/g, '<').replace(/&gt;|&#62;/g, '>').replace(/&amp;|&#38;/g, '&').replace(/\s+/g, ' ');
  const money = (n) => (Number.isInteger(n) ? n.toLocaleString('en-US') : n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  let slowest = 0, heaviest = 0;
  await all(mine, async (g) => {
    const p = at.get(g.id), w = g.product, n = `/shop/${p.slug}`, t = Date.now(), r = await guest(n); slowest = Math.max(slowest, Date.now() - t); heaviest = Math.max(heaviest, r.text.length);
    if (!w.active) return ok(r.status === 404, `${n} is hidden, and answers ${r.status}`);
    if (!ok(r.status === 200, `${n} answers ${r.status}`)) return;
    const seen = text(r.text);
    ok(seen.includes(p.name_en.replace(/\s+/g, ' ')), `${n} does not say its name`);
    // Inside quotes it is only text. As a part of the page of its own it would run.
    ok(!/>[^<"]*<(script>alert|b>50%)/.test(r.text), `${n} lets a name be code`);
    ok(!r.text.includes('cost_price') && !r.text.includes('"cost"') && !(w.codes[0] && r.text.includes(w.codes[0].code)), `${n} tells a cost or a barcode`);
    const json = /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/.exec(r.text)?.[1];
    // A price on request stands nowhere in the page, not even where only a curious person looks.
    if (w.price_on_request) return ok(!/"(price|offers)"/.test(json ?? '') && seen.includes('Ask for price') && !/&quot;(price|compareAt)&quot;:\[0,[1-9]|&quot;storagePrices&quot;:\[0,\{&quot;/.test(r.text), `${n} is on request, and tells a price`);
    let about = null; try { const all = JSON.parse(json); about = all['@graph'] ? all['@graph'].find((x) => /^Product/.test(x['@type'])) : all; } catch { /* Said below. */ }
    if (!ok(about, `${n} has nothing for search engines`)) return;
    const offers = (about.hasVariant ?? [about]);
    same(offers.length, Math.max(1, w.storage_options.length) * Math.max(1, w.colors.length), `${n}: how many there are to choose from`);
    for (const o of offers) { const price = w.storage_prices[o.size] ?? w.price, left = p.pieces.find((x) => x.storage === (o.size ?? '') && x.color === (o.color ?? ''))?.stock ?? 0; same(cents(o.offers.price), cents(price), `${n} ${o.name}`); ok(o.offers.availability.endsWith(w.preorder ? 'PreOrder' : left > 0 ? 'InStock' : 'OutOfStock') || o.offers.availability.endsWith('SoldOut'), `${n} ${o.name}: ${o.offers.availability} with ${left}`); }
  });

  say('the list of the shop');
  const t1 = Date.now(), list = await guest('/shop'), took = Date.now() - t1, { goods: listed } = JSON.parse(/data-goods>([\s\S]*?)<\/script>/.exec(list.text)[1]);
  const gone = (p) => p.condition !== 'new' && p.stock === 0 && !p.preorder, open = start.products.filter((p) => p.active && !gone(p));
  same(listed.map((x) => x.slug).sort(), open.map((p) => p.slug).sort(), 'every product stands in the list once');
  ok([...list.text.matchAll(/<li data-i=/g)].length === Math.min(24, open.length), 'the first 24 are drawn');
  // Without scripts too, somebody gets to every product: with "Show more", one part after the other.
  const seen = new Set();
  for (let part = 1, at = '/shop'; at && part <= 10; part += 1) {
    const { text: html } = await guest(at);
    for (const [, slug] of html.matchAll(/class="name"><a href="\/shop\/([^"?]+)/g)) seen.add(slug);
    at = /data-more hidden/.test(html) ? '' : /href="(\/shop\?[^"]*)" data-next/.exec(html)?.[1].replaceAll('&#38;', '&').replaceAll('&amp;', '&');
  }
  ok(seen.size >= Math.min(240, open.length), `only ${seen.size} can be reached without scripts`);
  console.log(`the list: ${took} ms, ${(list.text.length / 1024).toFixed(0)} KB. Slowest page of a product: ${slowest} ms, heaviest ${(heaviest / 1024).toFixed(0)} KB. The desk: ${(JSON.stringify(start).length / 1024).toFixed(0)} KB`);

  if (report('The goods')) process.exitCode = 1;
}
