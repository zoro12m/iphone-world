#!/usr/bin/env node
// Writes the example catalogue twice: src/data/sample.json (shown when Supabase is not connected)
// and supabase/seed.sql (local testing only). Prices are examples, not the shop's prices.
import { writeFileSync } from 'node:fs';

const c = (name, hex) => ({ name, hex });
const pro18 = [c('Burgundy', '#5d2434'), c('Glacier', '#b6cbd8'), c('Silver', '#e2e3e3'), c('Black', '#2d2e30')];
const base17 = [c('Lavender', '#cabfdd'), c('Sage', '#a9b79b'), c('Mist blue', '#a4b8cd'), c('White', '#f2f2f0'), c('Black', '#36383b')];
const air = [c('Sky blue', '#c9dce8'), c('Light gold', '#e9dcc2'), c('Cloud white', '#f3f3f1'), c('Space black', '#2a2b2d')];
const base16 = [c('Ultramarine', '#8f9fe0'), c('Teal', '#a5c9c4'), c('Pink', '#ecb3cf'), c('White', '#f3f3f1'), c('Black', '#383b3e')];
const sizes = (base, steps) => Object.fromEntries(steps.map(([s, add]) => [s, base + add]));
const specs = (display, port, extra = []) => [
  { label: 'Display', value: display },
  { label: 'Charging', value: port },
  ...extra,
];

const categories = [
  ['iphones', 'iPhones'],
  ['pre-owned', 'Pre-owned iPhones'],
  ['accessories', 'Accessories'],
].map(([slug, name_en], i) => ({ id: i + 1, slug, name_en, sort_order: i }));

let id = 0;
const product = (p) => ({
  id: ++id,
  description_en: '',
  brand: 'Apple',
  compare_at_price: null,
  stock: 6,
  featured: false,
  best_seller: false,
  preorder: false,
  price_on_request: false,
  condition: 'new',
  storage_options: Object.keys(p.storage_prices ?? {}),
  storage_prices: {},
  colors: [],
  images: [],
  specs: [],
  compatible_models: [],
  sort_order: id,
  ...p,
});

const phone = (slug, name_en, price, colors, sizes_, display, description_en, more = {}) =>
  product({ slug, name_en, price, colors, storage_prices: sizes_, specs: specs(display, 'USB-C and MagSafe'), description_en, category_id: 1, ...more });

const used = (slug, name_en, price, color, storage, display, port, stock) =>
  product({
    slug, name_en, price, category_id: 2, condition: 'used', stock, colors: [color], storage_prices: { [storage]: price },
    specs: specs(display, port), description_en: 'Pre-owned. Ask us for photos and the battery reading of the exact phone before you buy.',
  });

const extra = (slug, name_en, price, brand, description_en, more = {}) =>
  product({ slug, name_en, price, brand, description_en, category_id: 3, stock: 14, ...more });

const products = [
  phone('iphone-18-pro-max', 'iPhone 18 Pro Max', 1299, [pro18[1], pro18[2], pro18[0], pro18[3]], sizes(1299, [['256GB', 0], ['512GB', 200], ['1TB', 600], ['2TB', 1200]]), '6.9 inch', 'The biggest screen and the longest battery life in the line-up.', { best_seller: true }),
  phone('iphone-18-pro', 'iPhone 18 Pro', 1199, pro18, sizes(1199, [['256GB', 0], ['512GB', 200], ['1TB', 600], ['2TB', 1200]]), '6.3 inch', 'Everything the Pro Max does, in a size that fits one hand.', { featured: true }),
  phone('iphone-air', 'iPhone Air', 999, air, sizes(999, [['256GB', 0], ['512GB', 200], ['1TB', 400]]), '6.5 inch', 'The thin one. A large screen that hardly weighs down a pocket.'),
  phone('iphone-17', 'iPhone 17', 799, base17, sizes(799, [['256GB', 0], ['512GB', 200]]), '6.3 inch', 'The one most people should buy.', { best_seller: true }),
  phone('iphone-17e', 'iPhone 17e', 599, [base17[3], base17[4], c('Soft pink', '#eecbd3')], sizes(599, [['256GB', 0], ['512GB', 200]]), '6.1 inch', 'The lowest price for a new iPhone.'),
  phone('iphone-16', 'iPhone 16', 699, base16, sizes(699, [['128GB', 0], ['256GB', 100]]), '6.1 inch', 'Last generation, still quick, and now costs less.', { stock: 2 }),

  used('iphone-16-pro-pre-owned', 'iPhone 16 Pro', 749, c('Desert titanium', '#c0a58c'), '256GB', '6.3 inch', 'USB-C and MagSafe', 1),
  used('iphone-15-pro-pre-owned', 'iPhone 15 Pro', 589, c('Natural titanium', '#a9a49b'), '256GB', '6.1 inch', 'USB-C and MagSafe', 2),
  used('iphone-15-pre-owned', 'iPhone 15', 449, c('Blue', '#cfdbe3'), '128GB', '6.1 inch', 'USB-C and MagSafe', 1),
  used('iphone-14-pre-owned', 'iPhone 14', 339, c('Midnight', '#262b33'), '128GB', '6.1 inch', 'Lightning and MagSafe', 3),
  used('iphone-13-pre-owned', 'iPhone 13', 269, c('Starlight', '#efe9df'), '128GB', '6.1 inch', 'Lightning and MagSafe', 0),

  extra('airpods-pro-3', 'AirPods Pro 3', 249, 'Apple', 'Noise cancelling earbuds with a USB-C case.', { best_seller: true }),
  extra('airpods-4', 'AirPods 4', 129, 'Apple', 'Open-fit earbuds without silicone tips.'),
  extra('magnetic-charger', 'Magnetic wireless charger', 39, '', 'Snaps to the back of iPhone 12 and later.'),
  extra('usb-c-power-adapter', 'USB-C power adapter', 25, '', 'Wall adapter for iPhone 15 and later. Cable sold separately.'),
  extra('usb-c-cable', 'USB-C to USB-C cable', 15, '', 'Woven, one metre. Charges iPhone 15 and later.'),
  extra('clear-case', 'Clear case', 29, '', 'Shows the colour you paid for.', { compatible_models: ['iPhone 18 Pro', 'iPhone 18 Pro Max', 'iPhone 17', 'iPhone Air'] }),
  extra('silicone-case', 'Silicone case', 35, '', 'Soft inside, grippy outside.', { colors: [c('Lime', '#a7ca28'), c('Graphite', '#3a3c3f'), c('Clay', '#c96f4f')], compatible_models: ['iPhone 18 Pro', 'iPhone 18 Pro Max', 'iPhone 17'] }),
  extra('screen-protector', 'Tempered glass screen protector', 12, '', 'Bring the phone in and we can put it on for you.', { compatible_models: ['iPhone 18 Pro', 'iPhone 17', 'iPhone Air', 'iPhone 16'] }),
  extra('magnetic-power-bank', 'Magnetic power bank', 45, '', 'Holds on to the back of the phone while it charges.'),
];

const zones = [
  { id: 1, name_en: 'In the city', fee: 3, eta_en: 'Same or next day' },
  { id: 2, name_en: 'Outside the city', fee: 5, eta_en: '2 to 3 days' },
];

const repair = { 'iPhone 17': [199, 89], 'iPhone 16': [179, 79], 'iPhone 15 Pro': [219, 85], 'iPhone 15': [159, 75], 'iPhone 14': [129, 69], 'iPhone 13': [109, 65] };
const repairPrices = Object.entries(repair).flatMap(([model, [screen, battery]]) => [
  { model, service: 'screen', price: screen, minutes: 60 },
  { model, service: 'battery', price: battery, minutes: 45 },
]);

const worth = {
  'iPhone 17 Pro Max': [['256GB', 720], ['512GB', 800], ['1TB', 880]], 'iPhone 17 Pro': [['256GB', 640], ['512GB', 720], ['1TB', 800]],
  'iPhone Air': [['256GB', 520], ['512GB', 590]], 'iPhone 17': [['256GB', 470], ['512GB', 540]],
  'iPhone 16 Pro Max': [['256GB', 560], ['512GB', 620], ['1TB', 680]], 'iPhone 16 Pro': [['128GB', 470], ['256GB', 510], ['512GB', 570]],
  'iPhone 16': [['128GB', 370], ['256GB', 410]], 'iPhone 15 Pro Max': [['256GB', 440], ['512GB', 490]], 'iPhone 15 Pro': [['128GB', 370], ['256GB', 400], ['512GB', 440]],
  'iPhone 15': [['128GB', 280], ['256GB', 310]], 'iPhone 14 Pro': [['128GB', 290], ['256GB', 320]], 'iPhone 14': [['128GB', 210], ['256GB', 235]],
  'iPhone 13': [['128GB', 160], ['256GB', 180]], 'iPhone 12': [['64GB', 90], ['128GB', 110]], 'iPhone 11': [['64GB', 60], ['128GB', 75]],
};
const tradeInValues = Object.entries(worth).flatMap(([model, list]) => list.map(([storage, value]) => ({ model, storage, value })));

writeFileSync('src/data/sample.json', `${JSON.stringify({ products, categories, zones, repairPrices, tradeInValues }, null, 1)}\n`);

// -------------------------------------------------------------------- seed.sql
const q = (v) =>
  v === null ? 'null'
  : typeof v === 'number' || typeof v === 'boolean' ? String(v)
  : Array.isArray(v) && v.every((x) => typeof x === 'string') && v.length ? `array[${v.map(q).join(', ')}]::text[]`
  : typeof v === 'object' ? `'${JSON.stringify(v).replaceAll("'", "''")}'`
  : `'${v.replaceAll("'", "''")}'`;
const textArrays = new Set(['storage_options', 'compatible_models']);
const rows = (table, list) => {
  const cols = Object.keys(list[0]);
  const values = list.map((r) => `  (${cols.map((k) => (textArrays.has(k) && !r[k].length ? "'{}'" : q(r[k]))).join(', ')})`);
  return `insert into public.${table} (${cols.join(', ')}) values\n${values.join(',\n')};\n`;
};
const withIds = ['categories', 'products', 'delivery_zones'];
writeFileSync(
  'supabase/seed.sql',
  [
    '-- Generated by scripts/build-sample.mjs. Example data for local testing. Do not run it on the live project.\n',
    rows('categories', categories),
    rows('products', products),
    rows('delivery_zones', zones.map((z, i) => ({ ...z, sort_order: i }))),
    rows('repair_prices', repairPrices),
    rows('trade_in_values', tradeInValues),
    "insert into public.promo_codes (code, type, value, min_subtotal, max_uses) values ('TEST10', 'percent', 10, 50, 100);\n",
    "-- Local staff sign-in: owner@example.test / local-password\ninsert into public.admins (email, name, password_hash) values ('owner@example.test', 'Test owner', '$2b$12$'\n  || substr(extensions.crypt('local-password', extensions.gen_salt('bf', 12)), 8));\n",
    ...withIds.map((t) => `select setval(pg_get_serial_sequence('public.${t}', 'id'), (select max(id) from public.${t}));\n`),
  ].join('\n'),
);
console.log(`${products.length} products, ${tradeInValues.length} trade-in values, ${repairPrices.length} repair prices`);
