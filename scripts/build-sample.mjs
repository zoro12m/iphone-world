#!/usr/bin/env node
// Writes the example catalogue twice: src/data/sample.json (shown when Supabase is not connected)
// and supabase/seed.sql (local testing only). Prices are examples, not the shop's prices.
import { writeFileSync } from 'node:fs';
import { repairModels } from '../src/config/services.ts';

const c = (name, hex) => ({ name, hex });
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

/** How many of each: one row per size, one number per colour. A single number is for a product with nothing to choose. */
const shelf = (count, storage_options, colors) =>
  (storage_options.length ? storage_options : ['']).flatMap((storage, s) =>
    (colors.length ? colors : [{ name: '' }]).map(({ name }, c) => ({ storage, color: name, stock: typeof count === 'number' ? count : count[s][c] })));

let id = 0;
const product = ({ count = 6, ...p }) => {
  const pieces = shelf(count, Object.keys(p.storage_prices ?? {}), p.colors ?? []);
  return { ...plain(p), stock: pieces.reduce((n, x) => n + x.stock, 0), pieces };
};
const plain = (p) => ({
  id: ++id,
  description_en: '',
  brand: 'Apple',
  compare_at_price: null,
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
  fits_all: false,
  arrives: '',
  sort_order: id,
  ...p,
});

const phone = (slug, name_en, price, colors, sizes_, display, description_en, { port = 'USB-C and MagSafe', ...more } = {}) =>
  product({ slug, name_en, price, colors, storage_prices: sizes_, specs: specs(display, port), description_en, category_id: 1, ...more });

const used = (slug, name_en, price, color, storage, display, port, count, proof = []) =>
  product({
    slug, name_en, price, category_id: 2, condition: 'used', count, colors: [color], storage_prices: { [storage]: price },
    specs: [...proof, ...specs(display, port)], description_en: proof.length ? 'Pre-owned, checked by us. One phone, and the details below are about this one.' : 'Pre-owned. Ask us for photos and the battery reading of the exact phone before you buy.',
  });

/** What the shop writes down about one pre-owned phone. The labels are the ones of src/lib/proof.ts. */
const about = (battery, marks, parts, box) => [['Battery health', battery], ['Marks', marks], ['Repairs and parts', parts], ['In the box', box], ['Checked on', '18 December 2026']].map(([label, value]) => ({ label, value }));

/** Every iPhone from this number on. */
const since = (n) => repairModels.filter((m) => ['iPhone Duo', 'iPhone Air'].includes(m) || Number(/^iPhone (\d+)/.exec(m)?.[1]) >= n);

const extra = (slug, name_en, price, brand, description_en, more = {}) =>
  product({ slug, name_en, price, brand, description_en, category_id: 3, count: 14, ...more });

// Only products with a licensed photo in src/data/photos.json, so the preview never shows an empty tile.
const products = [
  phone('iphone-16-pro', 'iPhone 16 Pro', 899, [c('Natural titanium', '#c2bcb2')], sizes(899, [['128GB', 0], ['256GB', 100], ['512GB', 300]]), '6.3 inch', 'Titanium frame, three cameras and a button just for the camera.', { featured: true, best_seller: true, count: [[3], [3], [1]] }),
  phone('iphone-15-pro', 'iPhone 15 Pro', 799, [c('Blue titanium', '#4b5a78'), c('Black titanium', '#3b3a3c'), c('Natural titanium', '#b8b2a7')], sizes(799, [['256GB', 0], ['512GB', 200]]), '6.1 inch', 'The first titanium iPhone. Light, quick and easy to hold.', { best_seller: true, count: [[2, 2, 1], [3, 1, 0]] }),
  phone('iphone-14-pro', 'iPhone 14 Pro', 649, [c('Deep purple', '#594f63'), c('Space black', '#403e3d')], sizes(649, [['128GB', 0], ['256GB', 80]]), '6.1 inch', 'A bright screen that stays on, and a strong main camera.', { count: [[1, 0], [0, 1]], port: 'Lightning and MagSafe', compare_at_price: 699 }),
  phone('iphone-12', 'iPhone 12', 329, [c('Black', '#23262b')], sizes(329, [['128GB', 0]]), '6.1 inch', 'The lowest price for a new iPhone here.', { port: 'Lightning and MagSafe' }),

  used('iphone-15-pro-pre-owned', 'iPhone 15 Pro', 589, c('Black titanium', '#3b3a3c'), '256GB', '6.1 inch', 'USB-C and MagSafe', 2),
  used('iphone-13-pro-pre-owned', 'iPhone 13 Pro', 379, c('Sierra blue', '#a7c1d9'), '256GB', '6.1 inch', 'Lightning and MagSafe', 1, about('88%', 'Light scratches on the frame, none on the screen', 'Nothing replaced', 'Phone and cable')),
  used('iphone-13-pro-silver-pre-owned', 'iPhone 13 Pro', 359, c('Silver', '#e8e9e7'), '128GB', '6.1 inch', 'Lightning and MagSafe', 3),
  used('iphone-12-pro-pre-owned', 'iPhone 12 Pro', 289, c('Pacific blue', '#3c5a78'), '128GB', '6.1 inch', 'Lightning and MagSafe', 1, about('84%', 'A small dent on one corner', 'New battery in 2025', 'Phone only')),
  used('iphone-11-pre-owned', 'iPhone 11', 189, c('White', '#f4f2ec'), '128GB', '6.1 inch', 'Lightning', 3),
  used('iphone-11-yellow-pre-owned', 'iPhone 11', 189, c('Yellow', '#dfe08a'), '64GB', '6.1 inch', 'Lightning', 0),

  extra('airpods-pro', 'AirPods Pro', 189, 'Apple', 'Noise cancelling earbuds in a charging case.', { best_seller: true, compare_at_price: 219, fits_all: true }),
  extra('airpods-2', 'AirPods (2nd generation)', 99, 'Apple', 'Open-fit earbuds without silicone tips.', { fits_all: true }),
  extra('magsafe-charger', 'MagSafe charger', 39, 'Apple', 'Snaps to the back of iPhone 12 and later.', { best_seller: true, compatible_models: since(12).filter((m) => m !== 'iPhone 16e') }),
  extra('wireless-charging-pad', 'Wireless charging pad', 19, '', 'Put the phone down and it charges.', { fits_all: true }),
  extra('usb-c-power-adapter', 'USB-C power adapter', 25, '', 'Wall adapter. Cable sold separately.', { fits_all: true }),
  extra('usb-c-cable', 'USB-C to USB-C cable', 15, '', 'One metre. Charges iPhone 15 and later.', { compatible_models: since(15) }),
  extra('snake-texture-case', 'Snake-texture case', 29, '', 'A raised pattern that is easy to grip.', { compatible_models: ['iPhone 11 Pro Max'] }),
  extra('carbon-weave-case', 'Carbon-weave case', 35, '', 'Thin and stiff, with a woven look.', { compatible_models: ['iPhone 11 Pro'] }),
  extra('jbl-speaker', 'JBL Bluetooth speaker', 119, 'JBL', 'A portable speaker for the kitchen or the beach.', { compare_at_price: 139, fits_all: true }),
  extra('over-ear-headphones', 'Over-ear headphones', 89, '', 'Wireless, with soft pads that cover the ear.', { count: 1, compare_at_price: 99, fits_all: true }),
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
    rows('products', products.map(({ pieces: _pieces, ...p }) => p)),
    rows('product_stock', products.flatMap((p) => p.pieces.map((x) => ({ product_id: p.id, ...x })))),
    rows('delivery_zones', zones.map((z, i) => ({ ...z, sort_order: i }))),
    rows('repair_prices', repairPrices),
    rows('trade_in_values', tradeInValues),
    "insert into public.promo_codes (code, type, value, min_subtotal, max_uses) values ('TEST10', 'percent', 10, 50, 100);\n",
    "insert into public.settings (key, value) values ('accountsOn', 'true');\n",
    "-- Local staff sign-in: owner@example.test / local-password\ninsert into public.admins (email, name, password_hash) values ('owner@example.test', 'Test owner', '$2b$12$'\n  || substr(extensions.crypt('local-password', extensions.gen_salt('bf', 12)), 8));\n",
    ...withIds.map((t) => `select setval(pg_get_serial_sequence('public.${t}', 'id'), (select max(id) from public.${t}));\n`),
  ].join('\n'),
);
console.log(`${products.length} products, ${tradeInValues.length} trade-in values, ${repairPrices.length} repair prices`);
