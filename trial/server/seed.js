/**
 * What lies in the trial when somebody opens it: a made-up shop and a made-up ledger that are linked already. Every name, number and figure is
 * invented. Everything goes in the way it does in life, through the forms of the shop and the documents of the ledger.
 */
export const PASSWORD = 'trial-2026', OWNER = 'owner@trial.test', STAFF = 'sara@trial.test', WEBSITE = 'website@trial.test';
const day = (ago) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Beirut' }).format(new Date(Date.now() - ago * 86_400_000));
const cents = (d) => Math.round(d * 100);
/** Numbers no phone in the world has: the first eight digits are zeros. */
const imei = (n) => `00000000${String(n).padStart(7, '0')}`;

/** The ledger. [name, storage, colour, battery, new, cost, asking, days ago] */
const phones = [
  ['iPhone 15 Pro Max', '256GB', 'Natural Titanium', 91, false, 560, 680, 21],
  ['iPhone 14 Pro', '128GB', 'Deep Purple', 88, false, 390, 480, 19],
  ['iPhone 13', '128GB', 'Midnight', 86, false, 230, 300, 18],
  ['iPhone 13', '128GB', 'Midnight', 90, false, 235, 300, 12],
  ['iPhone 12', '64GB', 'Blue', 82, false, 140, 195, 11],
  ['iPhone 17 Pro', '256GB', 'Silver', '', true, 1010, 1150, 9],
  ['iPhone 17 Pro', '256GB', 'Silver', '', true, 1010, 1150, 9],
  ['iPhone 17 Pro', '256GB', 'Deep Blue', '', true, 1010, 1150, 9],
  ['iPhone 16', '128GB', 'Black', '', true, 610, 720, 6],
  ['iPhone 16 Pro', '256GB', 'Desert Titanium', 97, false, 700, 0, 4],
  ['iPhone 11', '128GB', 'White', 79, false, 110, 0, 2],
];
export function books() {
  const log = [], at = (h, m) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  const add = (ago, time, t) => log.push({ c: 0, n: '', ...t, d: day(ago), time });
  const buy = ([n, storage, color, battery, isNew, cost, asking, ago], i, more = {}) => add(ago, at(10, 5 + i), { k: 'phoneBuy', id: `trial-phone-${i + 1}`, n, storage, color, ...(battery === '' ? {} : { battery }), imei: imei(i + 1), isNew, a: cents(cost), opening: false, allocated: 0, fromBassam: 0, ...(asking ? { asking: cents(asking) } : {}), ...more });
  // The last one is not mjamrak, so both sides have one to show.
  phones.forEach((p, i) => buy(p, i, i === phones.length - 1 ? { noCustoms: true } : {}));
  // One that was sold already, so the ledger has a sale and a receipt.
  buy(['iPhone 12 Pro', '128GB', 'Pacific Blue', 84, false, 210, 280, 15], 40);
  add(7, at(16, 20), { k: 'phoneSale', id: 'trial-phone-41', n: 'iPhone 12 Pro', a: cents(275), c: cents(210), released: 0, receiptId: 'trial-receipt-1', receiptNo: 0, buyerName: 'Trial buyer', buyerTitle: '', buyerPhone: '' });
  add(8, at(12, 10), { k: 'income', source: 'cash', a: cents(85), n: 'Screen repair' });
  add(6, at(11, 30), { k: 'expense', source: 'cash', shop: true, a: cents(40), n: 'Electricity' });
  add(5, at(17, 45), { k: 'credit', source: 'budget', n: 'Karim (made up)', a: cents(120), note: 'AirPods' });
  add(3, at(13, 0), { k: 'collect', source: 'cash', n: 'Maya (made up)', a: cents(50) });
  add(1, at(18, 15), { k: 'income', source: 'cash', a: cents(35), n: 'Battery repair' });
  log.sort((a, b) => (a.d + a.time < b.d + b.time ? -1 : 1));
  return { base: { cash: cents(9000), bassam: 0, stock: cents(1500), whish: cents(400), due: 0 }, people: [['Maya (made up)', cents(150)], ['Jad (made up)', cents(60)]], funders: [['Partner (made up)', cents(3000)]], log, nextReceipt: 1 };
}
/** What employees may see, the way the ledger works it out itself with every change. */
export function shared(b) {
  const sold = new Set(b.log.filter((t) => t.k === 'phoneSale').map((t) => t.id)), debts = new Map(b.people);
  for (const t of b.log) if (['credit', 'collect'].includes(t.k)) debts.set(t.n, (debts.get(t.n) ?? 0) + (t.k === 'credit' ? t.a : -t.a));
  return {
    phones: b.log.filter((t) => t.k === 'phoneBuy' && !sold.has(t.id)).map((t) => ({ id: t.id, isNew: !!t.isNew, asking: t.asking || 0, n: t.n, imei: t.imei || '', color: t.color || '', storage: t.storage || '', battery: t.battery ?? '', ...(t.noCustoms && { noCustoms: true }) })),
    customers: [...debts].filter(([, a]) => a > 0).sort((x, y) => y[1] - x[1]).map(([name, amount]) => ({ name, amount })),
  };
}
const permissions = (name, more) => ({ name, version: crypto.randomUUID(), minimum: 0, expenseLimit: cents(100), creditLimit: cents(100), income: false, expense: false, credit: false, collect: false, phoneSale: false, print: false, active: true, auto: false, ...more });

export async function seed(trial, db) {
  const said = [];
  const send = async (path, body, okay = true) => {
    const r = await trial.http({ path, method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (okay && r.status >= 400) throw new Error(`${path} ${body.type ?? ''}: ${r.status} ${r.body}`);
    said.push(path);
    return JSON.parse(r.body || 'null');
  };
  const key = () => crypto.randomUUID();
  // Photos of these are the shop's own here, so their backgrounds can go.
  for (const [slug, file, color] of [['jbl-speaker', 'jbl-speaker', null], ['over-ear-headphones', 'headphones', null], ['iphone-12-pro-pre-owned', 'iphone-12-pro-blue', null], ['iphone-13-pro-silver-pre-owned', 'iphone-13-pro-silver-2', null], ['snake-texture-case', 'snake-case', null]])
    await db.query('update public.products set images = $1 where slug = $2', [JSON.stringify([{ url: `/photos/${file}.webp`, color }]), slug]);
  await db.query("update public.admins set email = $1, name = 'Trial owner', password_hash = extensions.crypt($2, extensions.gen_salt('bf', 8))", [OWNER, PASSWORD]);
  await db.query("insert into public.admins (email, name, role, password_hash) values ($1, 'Sara', 'staff', extensions.crypt($2, extensions.gen_salt('bf', 8)))", [STAFF, PASSWORD]);

  // ------------------------------------------------------------ the ledger, its owner and one employee
  await trial.addLogin({ id: 'trial-owner', email: OWNER, password: PASSWORD, verified: true });
  await trial.addLogin({ id: 'trial-sara', email: STAFF, password: PASSWORD, verified: true });
  const b = books(), text = JSON.stringify(b), view = shared(b);
  await trial.book('commit', { writes: [
    { op: 'set', path: 'ledger/current', data: { rev: 1, count: 1, updated: { $now: true } } },
    { op: 'set', path: 'ledger/part0', data: { rev: 1, value: text } },
    { op: 'set', path: 'staffView/phones', data: { rev: 1, items: view.phones } },
    { op: 'set', path: 'staffView/customers', data: { rev: 1, items: view.customers } },
    { op: 'set', path: `staff/${STAFF}`, data: permissions('Sara', { income: true, expense: true, collect: true, phoneSale: true, print: true, auto: true }) },
  ] });

  // ------------------------------------------------------------ the shop, linked with it
  await send('/api/staff/login', { email: OWNER, password: PASSWORD });
  await send('/api/staff/ledger', { type: 'start', email: WEBSITE });
  await trial.book('open', { id: trial.mails().at(-1).id });
  await trial.book('commit', { writes: [{ op: 'set', path: `staff/${WEBSITE}`, data: permissions('Website', { phoneSale: true, income: true, expense: true }) }] });
  await trial.together();
  const desk = async () => JSON.parse((await trial.http({ path: '/api/staff/desk' })).body);
  let d = await desk();
  if (d.ledger.link.problem || d.ledger.phones.length !== phones.length) throw new Error(`The two are not linked: ${JSON.stringify(d.ledger.link)} ${d.ledger.phones.length}`);

  const used = d.categories.find((c) => c.slug === 'pre-owned').id, fresh = d.categories.find((c) => c.slug === 'iphones').id;
  const put = (ids, name_en, condition, price, storage, color, specs, display) => send('/api/staff/ledger', { type: 'new', phones: ids.map((i) => `trial-phone-${i}`), product: {
    name_en, description_en: condition === 'used' ? 'Pre-owned. One phone, and the details below are about this one.' : '', brand: 'Apple', category_id: condition === 'used' ? used : fresh, price, compare_at_price: null, pieces: [{ storage, color: color.name, quantity: ids.length }], low_stock_threshold: 0,
    active: true, featured: false, best_seller: false, preorder: false, arrives: '', price_on_request: false, condition, storage_options: [storage], storage_prices: { [storage]: price }, colors: [color], images: [],
    specs: [...specs, { label: 'Display', value: display }], compatible_models: [], fits_all: false } });
  await put([1], 'iPhone 15 Pro Max', 'used', 680, '256GB', { name: 'Natural titanium', hex: '#c2bcb2' }, [{ label: 'Battery health', value: '91%' }], '6.7 inch');
  await put([3], 'iPhone 13', 'used', 300, '128GB', { name: 'Midnight', hex: '#232a31' }, [{ label: 'Battery health', value: '86%' }], '6.1 inch');
  await put([6, 7], 'iPhone 17 Pro', 'new', 1150, '256GB', { name: 'Silver', hex: '#e3e4e5' }, [], '6.3 inch');

  // ------------------------------------------------------------ customers
  const who = (name, n) => ({ name, phone: `70 000 0${String(n).padStart(2, '0')}` });
  const slug = async (name, condition) => { d = await desk(); return d.products.find((p) => p.name_en === name && p.condition === condition).slug; };
  const order = async (person, items, more = {}) => {
    const quote = await send('/api/quote', { items, payment_method: more.payment_method ?? 'pickup', zone_id: more.zone_id ?? null, promo_code: '' });
    return send('/api/orders', { key: key(), ...person, email: '', payment_method: 'pickup', zone_id: null, city: '', address: '', notes: '', promo_code: '', expected_total: quote.total, items, ...more });
  };
  const first = await order(who('Nour (made up)', 1), [{ slug: 'magsafe-charger', qty: 1 }, { slug: 'usb-c-cable', qty: 2 }]);
  await send('/api/staff/desk', { type: 'order', number: first.number, status: 'confirmed' });
  await order(who('Rami (made up)', 2), [{ slug: await slug('iPhone 13', 'used'), qty: 1, storage: '128GB', color: 'Midnight' }]);
  await order(who('Lea (made up)', 3), [{ slug: 'airpods-pro', qty: 1 }], { payment_method: 'cod', zone_id: 1, city: 'Trial town', address: 'Made-up street 1' });
  const soonDay = day(-2);
  await send('/api/repairs', { key: key(), ...who('Hadi (made up)', 4), model: 'iPhone 14', services: ['screen'], details: 'The glass is cracked.', date: soonDay, time: '' });
  await send('/api/trade-ins', { key: key(), ...who('Yara (made up)', 5), model: 'iPhone 13', storage: '128GB', condition: 'good', battery: '', wanted: 'iPhone 17 Pro' }, false);
  await send('/api/messages', { ...who('Omar (made up)', 6), body: 'Do you have a case for the iPhone 16?', key: key() }, false);

  // ------------------------------------------------------------ how to reach the shop, and what customers said: all of it made up
  await db.query('insert into public.settings (key, value) select key, value from jsonb_each($1::jsonb) on conflict (key) do update set value = excluded.value', [JSON.stringify({ whatsapp: '96170000001', phoneDisplay: '70 000 001', addressEn: 'Trial street 1\nTrial town',
    hoursEn: 'Monday to Saturday: 9:00 to 20:00\nSunday: closed', freeDeliveryOver: 100, warrantyNew: 'One year. A made-up text of the trial.', warrantyUsed: 'Three months. A made-up text of the trial.', returns: 'Seven days in the closed box. A made-up text of the trial.' })]);
  await db.query("insert into public.repair_prices (model, service, price) values ('iPhone 13', 'screen', 95), ('iPhone 13', 'battery', 45), ('iPhone 14', 'screen', 120), ('iPhone 14', 'battery', 55), ('iPhone 15 Pro', 'screen', 210) on conflict do nothing");
  await db.query("insert into public.promo_codes (code, type, value) values ('TRIAL10', 'percent', 10) on conflict do nothing");
  await send('/api/staff/desk', { type: 'reviews', reviews: [
    ['Rami', 5, 'They told me the price before they opened my phone, and it was ready the same day.', 'Repair'], ['Lea', 5, 'My iPhone came as described, with a new cable in the box.', 'iPhone 15 Pro'],
    ['Omar', 4, 'Good prices, and they answer quickly on WhatsApp.', 'AirPods Pro'], ['Yara', 5, 'I traded in my old one and paid only the rest.', 'Trade in'], ['Hadi', 5, 'Kind people. They moved all my photos to the new phone.', 'iPhone 13'],
  ].map(([name, stars, words, about]) => ({ name: `${name} (made up)`, stars, words, about })) });

  // ------------------------------------------------------------ the gift card, and somebody whose card is full
  await send('/api/staff/desk', { type: 'gift_card', on: true, smallest: 10, gifts: [{ from: 0, gift: 'A USB-C cable' }, { from: 300, gift: 'A MagSafe charger' }, { from: 1500, gift: '$50 off your next phone' }] });
  // Her orders are from before the two were linked, so the ledger is asked for nothing.
  const { rows: [old] } = await db.query("select id, name_en, price from public.products where slug = 'airpods-pro'");
  // The last three are close to today, so the dashboard has something to count.
  for (const [i, ago] of [58, 47, 36, 12, 6, 3].entries()) {
    const at = (d) => new Date(Date.now() - (ago - d) * 86_400_000).toISOString();
    const history = [['pending', 0], ['confirmed', 1], ['delivered', 2]].map(([status, d]) => ({ status, at: at(d), ...(d && { by: 'Trial owner' }) }));
    const { rows: [o] } = await db.query(`insert into public.orders (number, customer_name, phone, city, address, status, subtotal, discount, delivery_fee, total, payment_method, history, created_at, updated_at)
      values ($1, 'Samar (made up)', '70 000 007', 'Trial town', 'Made-up street 7', 'delivered', $2, 0, 0, $2, 'pickup', $3, $4, $5) returning id`, [`IW-TRY${i + 2}22`, old.price, JSON.stringify(history), at(0), at(2)]);
    await db.query('insert into public.order_items (order_id, product_id, name, quantity, unit_price) values ($1, $2, $3, 1, $4)', [o.id, old.id, old.name_en, old.price]);
  }

  // ------------------------------------------------------------ goods from a supplier, partly paid
  d = await desk();
  const id = (s) => d.products.find((p) => p.slug === s).id;
  await send('/api/staff/buying', { type: 'purchase', key: key(), supplier: 'Trial supplier', phone: '', day: day(3), note: '', paid: 200, pay_by: day(-2), ledger: false, lines: [
    { product_id: id('magsafe-charger'), quantity: 10, unit_cost: 22 }, { product_id: id('airpods-pro'), quantity: 2, unit_cost: 140 }] });
  // What everything costs now: a step of the trial is done when that changed.
  await db.query("insert into public.settings (key, value) select 'trialPrices', json_build_object('last', max(id), 'sum', sum(price))::jsonb from public.products");
  await trial.together();
  await trial.signOut();
  return said;
}
