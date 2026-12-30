/**
 * More than 500 made-up products, as different as a shop can have them: every kind, 20 brands, no size to twelve sizes, no colour to sixteen,
 * prices from nothing to 100,000, sold out to thousands, hidden, reduced, on request, and names that try to break something. Always the same ones,
 * because the numbers come from a fixed start.
 */
let seed = 20261230;
export const chance = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
export const from = (list) => list[Math.floor(chance() * list.length)];
export const between = (a, b) => a + Math.floor(chance() * (b - a + 1));
const some = (list, n) => { const left = [...list], out = []; while (out.length < n && left.length) out.push(left.splice(Math.floor(chance() * left.length), 1)[0]); return out; };

const tones = [['Black', '#23262b'], ['White', '#f4f2ec'], ['Silver', '#e8e9e7'], ['Blue', '#3c5a78'], ['Deep purple', '#594f63'], ['Natural titanium', '#c2bcb2'], ['Desert titanium', '#bfa48f'], ['Yellow', '#dfe08a'], ['Green', '#54695a'], ['Pink', '#f3cfd3'],
  ['(PRODUCT)RED', '#ba0c2e'], ['Midnight', '#232a31'], ['Starlight', '#faf6f2'], ['Orange', '#e8703a'], ['Teal', '#a9c4c3'], ['Phantom "grey"', '#7c7c82'], ['Café & crème', '#cbb79a']].map(([name, hex]) => ({ name, hex }));
const storages = ['64GB', '128GB', '256GB', '512GB', '1TB', '2TB'], watches = ['38mm', '40mm', '41mm', '44mm', '45mm', '49mm'];
const phones = ['iPhone 11', 'iPhone 12', 'iPhone 13', 'iPhone 13 Pro', 'iPhone 14', 'iPhone 14 Pro Max', 'iPhone 15', 'iPhone 15 Pro', 'iPhone 16', 'iPhone 16 Plus', 'iPhone 16 Pro', 'iPhone 16e', 'iPhone 17', 'iPhone 17 Pro', 'iPhone 17 Pro Max', 'iPhone Air'];
const others = { Samsung: ['Galaxy S25', 'Galaxy S25 Ultra', 'Galaxy A56', 'Galaxy Z Flip7'], Huawei: ['Pura 80', 'Mate X6', 'nova 14'], Xiaomi: ['15T Pro', 'Redmi Note 15'], Honor: ['Magic8', '400 Lite'], Google: ['Pixel 10', 'Pixel 10a'], OnePlus: ['15', 'Nord 5'], Nokia: ['105', '3310'], Infinix: ['Hot 60'], Tecno: ['Camon 40'] };
const things = [['Clear case', 'Spigen'], ['Silicone case with MagSafe', 'Apple'], ['Glass screen protector', 'Belkin'], ['20W USB-C power adapter', 'Apple'], ['65W charger with three ports', 'Anker'], ['Power bank 10,000 mAh', 'Anker'], ['USB-C to Lightning cable', 'Baseus'],
  ['AirPods 4', 'Apple'], ['AirPods Pro 3', 'Apple'], ['Wireless headphones', 'Sony'], ['Bluetooth speaker', 'JBL'], ['Earbuds', 'Soundcore'], ['Car mount', 'Ugreen'], ['Wallet case', 'Guess'], ['Leather strap', ''], ['Privacy glass', 'Nillkin']];
/** Names that people really type, and names that break things which were put together carelessly. */
const odd = ['Case "Special" <b>50% off</b>', "Owner's choice & friends", '<script>alert(1)</script> cable', 'كفر سيليكون آيفون', 'Hülle für das iPhone', 'Case 👌 with ring', '100% original | cable; DROP TABLE products;', 'A'.repeat(120), '  Spaces   around  ', '%_*()[]{}\\/', '-', '????', 'null', 'undefined', "'; select 1; --", 'x,y,"z"', '=1+1', '+961 70 123 456', 'https://example.test/', '${price}'];

const price = () => from([5, 9.99, 12.5, 19, 25, 49.95, 99, 120, 189, 249.5, 329, 499, 649, 899, 1199, 1599, 2350]);

/** One product as the form of the desk sends it, with how many pieces lie on the shelf. */
export function good(i) {
  const kind = i < odd.length ? 'odd' : from(['phone', 'phone', 'phone', 'other', 'other', 'watch', 'tablet', 'thing', 'thing', 'thing', 'thing']);
  let name, brand, sizes = [], colors = [], fits = [], fits_all = false, condition = 'new', specs = [], category = null;
  if (kind === 'phone') { name = from(phones); brand = 'Apple'; sizes = some(storages, between(0, 4)); colors = some(tones, between(0, 6)); condition = from(['new', 'new', 'used', 'refurbished']); category = condition === 'new' ? 'iPhones' : 'Pre-owned iPhones'; }
  else if (kind === 'other') { brand = from(Object.keys(others)); name = `${brand} ${from(others[brand])}`; sizes = some(storages, between(1, 3)); colors = some(tones, between(1, 5)); condition = from(['new', 'new', 'new', 'used']); category = from([brand, brand, null]); }
  else if (kind === 'watch') { brand = 'Apple'; name = `Apple Watch Series ${between(8, 11)}`; sizes = some(watches, between(1, 3)); colors = some(tones, between(1, 4)); category = 'Watches'; }
  else if (kind === 'tablet') { brand = from(['Apple', 'Samsung']); name = brand === 'Apple' ? from(['iPad Air 13-inch', 'iPad mini', 'iPad Pro 11-inch']) : 'Samsung Galaxy Tab S11'; sizes = some(storages, between(1, 4)); colors = some(tones, between(0, 3)); category = 'Tablets'; }
  else { [name, brand] = kind === 'odd' ? [odd[i], from(['', 'Brand & "Sons"', 'Ørsted'])] : from(things); colors = some(tones, from([0, 0, 1, 3, i % 40 === 0 ? 16 : 5])); category = from(['Accessories', 'Accessories', null]); if (chance() < 0.4) fits_all = true; else if (chance() < 0.6) fits = some(phones, between(1, 8)); }
  if (i === 40) { sizes = Array.from({ length: 12 }, (_, n) => `Size ${n + 1}`); colors = tones.slice(0, 16); }
  // About one in six has the name of another one, as two used phones of the same model do. The others say which one they are.
  if (kind !== 'odd' && chance() < 0.84) name = `${name} no. ${i}`;
  const now = i === 21 ? 0 : i === 22 ? 100_000 : i === 23 ? 0.01 : price(), on_request = chance() < 0.05, preorder = chance() < 0.06;
  if (condition !== 'new') specs = [{ label: 'Battery health', value: `${between(74, 100)}%` }, { label: 'Marks', value: from(['None', 'Light scratches on the frame, glass is clean']) }].slice(0, between(0, 2));
  specs.push(...some([{ label: 'Screen', value: '6.1 inch' }, { label: 'Charging', value: 'USB-C, 20W' }, { label: 'Water', value: 'IP68 <6 m' }, { label: 'Weight', value: '187 g' }], between(0, 4)));
  const rows = (sizes.length ? sizes : ['']).flatMap((storage) => (colors.length ? colors.map((c) => c.name) : ['']).map((color) => ({ storage, color, quantity: chance() < 0.25 ? 0 : i % 97 === 0 ? 5000 : between(1, 9) })));
  return {
    category,
    product: {
      name_en: name, description_en: i % 50 === 0 ? 'A long text. '.repeat(150).slice(0, 1990).trim() : from(['', 'Sealed in its box.', 'Two lines\nof text & a "quote".']), brand, price: now, compare_at_price: chance() < 0.25 && now > 0 ? Math.round(now * 1.25 * 100) / 100 + 1 : null,
      cost_price: chance() < 0.8 ? Math.round(now * 0.8 * 100) / 100 : null, pieces: rows, low_stock_threshold: between(0, 4), active: chance() > 0.07, featured: chance() < 0.03, best_seller: chance() < 0.05,
      preorder, arrives: preorder ? from(['', 'Early February']) : '', price_on_request: on_request, condition, storage_options: sizes, storage_prices: Object.fromEntries(sizes.filter(() => chance() < 0.7).map((s, n) => [s, Math.round((now + n * 100) * 100) / 100])),
      colors, images: chance() < 0.35 ? some(['/photos/iphone-16-pro-natural.webp', '/photos/airpods-pro.webp', '/photos/headphones.webp', '/photos/carbon-case.webp'], between(1, 3)).map((url) => ({ url, color: colors.length && chance() < 0.5 ? from(colors).name : null })) : [],
      specs, compatible_models: fits, fits_all, codes: i % 3 === 0 ? [{ code: `62${String(1_000_000_000 + i)}`, storage: rows[0].storage, color: rows[0].color }] : [],
    },
  };
}
