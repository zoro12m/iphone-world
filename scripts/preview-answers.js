/* Stands in for the shop's server in the saved preview. It knows the example prices and sends nothing anywhere. */
{
  const facts = /* facts */ null;
  // The real shop page leaves the swinging phones out for someone who already filters.
  if (/[?&](show|q|size|colour|max|stock|sort|fits)=/.test(location.search)) document.write('<style>[data-swing-hero] { display: none; }</style>');
  const real = window.fetch.bind(window);
  // The small counts of the shop go nowhere.
  navigator.sendBeacon = () => true;
  const cents = (n) => Math.round(n * 100) / 100;
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const reference = (kind) => `${kind}-${Array.from({ length: 6 }, () => letters[Math.floor(Math.random() * letters.length)]).join('')}`;
  const memory = new Map();
  const keep = (found) => {
    memory.set(found.number, found);
    try { localStorage.setItem('iw-preview', JSON.stringify([...memory.values()].slice(-20))); } catch { /* it still works until the page closes */ }
  };
  try { for (const f of JSON.parse(localStorage.getItem('iw-preview') ?? '[]')) memory.set(f.number, f); } catch { /* nothing saved */ }

  const refuse = (error, message, fields) => ({ status: 422, body: { error, message, fields } });
  const quote = ({ items, payment_method, zone_id, promo_code }) => {
    const lines = items.flatMap((i) => {
      const p = facts.products.find((x) => x.slug === i.slug);
      const left = p?.pieces.find((x) => x.storage === (i.storage ?? '') && x.color === (i.color ?? ''))?.stock ?? 0;
      return p ? [{ ...i, name: p.name, unit_price: Number(p.prices[i.storage] ?? p.price), left, available: left >= i.qty, price_on_request: false, preorder: false, arrives: '', condition: p.condition }] : [];
    });
    const subtotal = cents(lines.reduce((n, l) => n + l.unit_price * l.qty, 0));
    const zone = payment_method === 'cod' ? facts.zones.find((z) => z.id === zone_id) : null;
    const fee = Number(zone?.fee ?? 0);
    if (promo_code) return refuse('promo_invalid', 'Promo codes work once the shop is online.');
    return { body: { lines, subtotal, discount: 0, delivery_fee: fee, total: cents(subtotal + fee), promo_code: null, lost_free_delivery: false, eta: zone?.eta_en ?? null } };
  };
  const contact = (d) => {
    const fields = {};
    if ((d.name ?? '').trim().length < 2) fields.name = 'Enter your name.';
    if ((d.phone ?? '').replace(/\D/g, '').length < 7) fields.phone = 'Enter a phone number we can call.';
    return Object.keys(fields).length ? refuse('check_fields', Object.values(fields)[0], fields) : null;
  };
  const saved = (kind, prefix, status, more) => {
    const now = new Date().toISOString();
    const found = { kind, number: reference(prefix), status, created_at: now, updated_at: now, history: [{ status, at: now }], ...more };
    keep(found);
    return found;
  };

  const answer = {
    find: () => ({ body: facts.answers }),
    quote,
    orders: (d) => {
      const bad = contact(d);
      if (bad) return bad;
      const q = quote({ ...d, promo_code: '' }).body;
      const f = saved('order', 'IW', 'pending', { total: q.total, subtotal: q.subtotal, discount: 0, delivery_fee: q.delivery_fee, has_price_on_request: false, payment_method: d.payment_method, items: q.lines.map(({ name, qty, storage, color, unit_price }) => ({ name, qty, storage, color, unit_price, price_on_request: false })) });
      return { body: { number: f.number, status: 'pending', total: q.total, payment_method: d.payment_method, has_price_on_request: false, eta: q.eta } };
    },
    repairs: (d) => {
      const bad = contact(d);
      if (!d.model) return refuse('check_fields', 'Choose your model.', { ...bad?.body.fields, model: 'Choose your model.' });
      if (!d.services?.length) return refuse('check_fields', 'Choose what needs fixing.', { ...bad?.body.fields, services: 'Choose what needs fixing.' });
      if (bad) return bad;
      const prices = d.services.map((s) => facts.repairPrices.find((r) => r.model === d.model && r.service === s)?.price);
      const estimate = prices.every((p) => p != null) ? cents(prices.reduce((n, p) => n + Number(p), 0)) : null;
      const f = saved('repair', 'RP', 'booked', { model: d.model, services: d.services, estimate, quote: null, preferred_date: d.date || null, preferred_time: d.time || null });
      return { body: { number: f.number, estimate } };
    },
    'trade-ins': (d) => {
      const bad = contact(d);
      return bad ?? { body: { number: saved('trade_in', 'TI', 'requested', { model: d.model, storage: d.storage, offer: null, wanted: d.wanted || null }).number } };
    },
    messages: (d) => contact(d) ?? { body: { ok: true } },
    'stock-alerts': (d) => contact({ ...d, name: 'ok' }) ?? { body: { ok: true } },
    track: ({ number }) => {
      const found = memory.get(String(number).trim().toUpperCase());
      return found ? { body: found } : { status: 404, body: { error: 'no_match', message: 'Nothing matches that reference and phone number. Check both and try again.' } };
    },
  };

  window.fetch = async (input, init) => {
    const url = String(input?.url ?? input);
    const name = /^\/api\/([\w-]+)$/.exec(url)?.[1];
    if (!name) return real(input, init);
    await new Promise((r) => setTimeout(r, 200));
    const { status = 200, body } = answer[name]?.(init?.body ? JSON.parse(init.body) : {}) ?? { status: 503, body: { error: 'not_configured', message: 'This works once the shop is online.' } };
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  };
}
