/** How long the pages and the desk take with very many products and orders. Run tests/big/many.sql first. Everything should stay under a second. */
const base = 'http://127.0.0.1:4400';
const login = await fetch(`${base}/api/staff/login`, { method: 'POST', headers: { 'content-type': 'application/json', origin: base }, body: JSON.stringify({ email: 'owner@example.test', password: 'local-password' }) });
const cookie = login.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
const bag = JSON.stringify({ items: [{ slug: 'much-77', qty: 1, storage: null, color: null }], payment_method: 'pickup', zone_id: null, promo_code: '' });
let slow = 0;
for (const [name, path, body] of [
  ['The home page', '/'], ['The shop', '/shop'], ['A search', '/shop?q=anker+nova'], ['A product', '/shop/much-77'], ['What the search knows', '/api/find'], ['For search engines', '/sitemap.xml'], ['The price of a bag', '/api/quote', bag],
  ['The desk', '/api/staff/desk'], ['Sales', '/api/staff/sales?days=30'], ['All numbers', '/api/staff/numbers?days=90'], ['Customers', '/api/staff/customers?q='], ['Finding a customer', '/api/staff/customers?q=aura'],
]) {
  const times = [];
  for (let i = 0; i < 4; i++) {
    const start = performance.now(), r = await fetch(base + path, { ...(body && { method: 'POST', body }), headers: { cookie, origin: base, ...(body && { 'content-type': 'application/json' }) } });
    await r.arrayBuffer();
    if (!r.ok) throw new Error(`${path} answered ${r.status}`);
    times.push(Math.round(performance.now() - start));
  }
  if (Math.min(...times) > 1000) slow++;
  console.log(name.padEnd(24), times.join(' / '), 'ms');
}
process.exitCode = slow ? 1 : 0;
