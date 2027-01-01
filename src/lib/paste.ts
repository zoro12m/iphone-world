import type { z } from 'zod';
import type { product } from '~/pages/api/staff/desk';
import { iphones } from './fit';
import { isPhone, kindOf, type Kind } from './kind';
import { cleanCode } from './codes';
import { nameLedgerPhone, shadeOf } from './ledger-names';
import { plainDigits } from './phone';
import { plain as letters } from './ready';
import { plain } from './words';

/**
 * Many products at once, out of a list somebody has already: rows copied from Excel or Google Sheets, a CSV file, or lines like "MagSafe charger - 20$".
 * It only reads. What each column is gets guessed, and staff see it and can correct it before anything is saved.
 */
export type Column = '' | 'name' | 'price' | 'quantity' | 'size' | 'color' | 'cost' | 'fits' | 'code' | 'condition' | 'brand';
export const columnNames: [Column, string][] = [['', 'Leave it out'], ['name', 'Name'], ['price', 'Price'], ['quantity', 'How many'], ['size', 'Size'], ['color', 'Colour'], ['cost', 'What it cost you'], ['fits', 'Fits which iPhones'], ['code', 'Barcode'], ['condition', 'New or used'], ['brand', 'Brand']];

const heads: [Column, RegExp][] = [
  ['cost', /cost|buy|bought|purchase|wholesale|كلفه|شراء|راس المال/], ['price', /price|sell|retail|^usd$|^\$$|amount|سعر|مبيع|بيع/], ['quantity', /qty|quantity|stock|pieces|pcs|count|how many|كميه|عدد|قطع|حبه/],
  ['code', /bar ?code|ean|upc|باركود/], ['size', /size|storage|capacity|^gb$|memory|حجم|سعه|ذاكره|قياس/], ['color', /colou?r|لون|الوان/], ['condition', /condition|state|new or used|حاله/], ['fits', /fits|compatib|for which|models?$|يناسب|موديل/], ['brand', /brand|maker|ماركه/],
  ['name', /name|product|item|title|description|article|اسم|منتج|صنف|بضاعه|غرض/],
];
/** What a heading says, or nothing. Arabic is written in more than one way, so `plain` makes it one. */
const headOf = (cell: string): Column => { const t = plain(cell) || cell.trim(); return t.length < 30 ? heads.find(([, test]) => test.test(t))?.[0] ?? '' : ''; };

/** "1,200.50", "$20", "20$", "٢٠" and "12,5". Nothing for anything that is not one number. */
export function amount(text: string): number | null {
  const t = plainDigits(text).replace(/\s|\$|usd|dollars?|دولار/gi, '').replace(/\u066b/g, '.').replace(/\u066c/g, ',');
  const n = /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t) ? t.replaceAll(',', '') : /^\d+,\d{1,2}$/.test(t) ? t.replace(',', '.') : t;
  return /^\d+(\.\d+)?$/.test(n) ? Number(n) : null;
}

/** Cells between tabs, semicolons or commas, with quotes around one that holds them. */
function split(text: string, by: string): string[][] {
  const rows: string[][] = [[]];
  let cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
    // In a list like "Case 6.1" is one and a half inch: a quote only opens a cell at its start.
    else if (c === '"' && !cell) quoted = true;
    else if (c === by) { rows.at(-1)!.push(cell); cell = ''; }
    else if (c === '\n') { rows.at(-1)!.push(cell); cell = ''; rows.push([]); }
    else cell += c;
  }
  rows.at(-1)!.push(cell);
  return rows;
}

/** A line of a message: "5 x Clear case - 10$", "Clear case: 10", "Clear case 10$ x5". A number without a sign next to it belongs to the name. */
function line(text: string): string[] {
  let t = plainDigits(text).replace(/^[\s*•·\-–]+/, '').trim(), many = '';
  const take = (find: RegExp) => { const m = find.exec(t); if (m) { many = m[1]; t = t.replace(m[0], ' ').trim(); } };
  take(/^(\d{1,4})\s*(?:x|×)\s+/i);
  if (!many) take(/(?:^|\s)[x×]\s?(\d{1,4})\b/i);
  if (!many) take(/\b(\d{1,4})\s*(?:pcs?|pieces?|قطع|حبات|حبه)(?=\s|$)/i);
  const m = /^(.*?)\s*(?:[-–:=,]\s*\$?\s*(\d[\d.,]*)\s*\$?|\$\s*(\d[\d.,]*)|\s(\d[\d.,]*)\s*(?:\$|usd|دولار))\s*$/i.exec(t);
  return m && m[1].trim() ? [m[1].trim(), m[2] ?? m[3] ?? m[4], many] : [t, '', many];
}

export interface Sheet { rows: string[][]; /** The first row names the columns. */ head: boolean; columns: Column[] }
const mostRows = 2000;

/** Rows and what each column most likely is. */
export function readSheet(text: string): Sheet {
  const all = text.replace(/\r\n?/g, '\n').replace(/^\uFEFF/, '').split('\n').filter((l) => l.trim());
  const many = (by: string) => all.filter((l) => l.includes(by)).length;
  const by = ['\t', ';', ','].find((c) => many(c) > all.length / 2 && (c !== ',' || all.some((l) => !/\d,\d{3}/.test(l))));
  if (by) return sheetOf(split(all.join('\n'), by));
  // A line of a message has its price at its own place, so nothing is guessed from the numbers: a cable for $5 with 40 pieces stays one for $5.
  const sheet = sheetOf(all.map(line));
  return sheet.head ? sheet : { ...sheet, columns: ['name', 'price', 'quantity'] };
}

export function sheetOf(cells: string[][]): Sheet {
  const rows = cells.map((r) => r.map((c) => c.replace(/\s+/g, ' ').trim())).filter((r) => r.some(Boolean)).slice(0, mostRows + 1);
  const width = Math.max(0, ...rows.map((r) => r.length)), first = rows[0] ?? [];
  const named = first.map(headOf), head = width > 1 && named.includes('name') ? true : named.filter(Boolean).length > 1 && !first.some((c) => amount(c) !== null);
  const columns: Column[] = Array.from({ length: width }, () => '');
  if (head) named.forEach((n, i) => { if (n && !columns.includes(n)) columns[i] = n; });
  const body = (head ? rows.slice(1) : rows).slice(0, 60), share = (i: number, test: (c: string) => boolean) => { const full = body.map((r) => r[i] ?? '').filter(Boolean); return full.length ? full.filter(test).length / full.length : 0; };
  const guess = (what: Column, test: (c: string) => boolean) => { if (columns.includes(what)) return; const i = columns.findIndex((c, n) => !c && share(n, test) > 0.7); if (i >= 0) columns[i] = what; };
  if (!head) {
    guess('code', (c) => /^\d{12,14}$/.test(c));
    guess('size', (c) => /^(64|128|256|512|1024)\s?(gb)?$|^[12]\s?tb$/i.test(c));
    guess('condition', (c) => conditionOf(c) !== null);
    guess('name', (c) => amount(c) === null);
    const numbers = columns.flatMap((c, i) => (!c && share(i, (x) => amount(x) !== null) > 0.7 ? [i] : []));
    // The price first, then how many. The other way round when the first ones are small whole numbers.
    const mean = (i: number) => { const list = body.map((r) => amount(r[i] ?? '')).filter((n) => n !== null); return list.reduce((a, b) => a + b, 0) / (list.length || 1); };
    const [a, b] = numbers, turned = b !== undefined && mean(a) < mean(b) && share(a, (c) => /^\d{1,3}$/.test(c)) === 1;
    if (a !== undefined) columns[turned ? b : a] = 'price';
    if (b !== undefined) columns[turned ? a : b] = 'quantity';
    guess('color', (c) => shadeOf(c) !== null);
  }
  return { rows, head, columns };
}

const conditionOf = (text: string): 'new' | 'used' | 'refurbished' | null => {
  const t = plain(text);
  return /^(new|brand new|sealed|جديد)$/.test(t) ? 'new' : /refurb/i.test(text) ? 'refurbished' : /^(used|second hand|مستعمل)$/.test(t) ? 'used' : null;
};
/** "13, 14 Pro and 15" or "all". Only models the shop knows. */
function fitsOf(text: string): { all: boolean; models: string[] } {
  const t = text.trim();
  if (/^(all|every|any|universal|كل|الكل)\b/i.test(t) || /^(كل|الكل)/.test(t)) return { all: true, models: [] };
  const models = t.split(/,|;|\/|&|\+|\band\b|\n/i).map((x) => letters(/iphone/i.test(x) ? x : `iPhone ${x}`)).flatMap((x) => iphones.filter((m) => letters(m) === x));
  return { all: false, models: [...new Set(models)] };
}
/** The iPhones an accessory names itself: "iPhone 13 Pro clear case". The longest name counts, so a case for a Pro is not one for the iPhone 13. */
function namedIn(name: string): string[] {
  let t = ` ${name.toLowerCase().replace(/(\d)(pro|plus|mini|max)/g, '$1 $2')} `;
  const found: string[] = [];
  for (const m of [...iphones].sort((a, b) => b.length - a.length)) if (new RegExp(`${m.toLowerCase()}(?![\\w])`).test(t)) { found.push(m); t = t.replaceAll(m.toLowerCase(), ' '); }
  return found;
}

export type NewProduct = Omit<z.input<typeof product>, 'code'>;
export interface Ready { product: NewProduct; pieces: number; /** Lines of the list that went into it. */ lines: number[]; /** The shop has one with this name already. */ there: boolean }
export interface Read { ready: Ready[]; wrong: { line: number; name: string; why: string }[] }
interface Shop { products: { name_en: string; condition: string; category_id: number | null; codes: { code: string }[] }[]; categories: { id: number; name_en: string }[]; owner: boolean }

const shelfOf: Record<Kind, RegExp> = { phone: /iphone|phone/i, audio: /audio|airpod|sound/i, power: /charg|cable|power/i, case: /case|protect|cover/i, other: /^$/ };

/** The products of the list, ready to be saved. Rows with the same name become one product with several sizes and colours. */
export function productsOf({ rows, head, columns }: Sheet, { products, categories, owner }: Shop, active: boolean): Read {
  const at = (row: string[], what: Column) => { const i = columns.indexOf(what); return i < 0 ? '' : (row[i] ?? '').trim(); };
  const key = (name: string, condition: string) => `${plain(name)}|${condition}`, there = new Set(products.map((p) => key(p.name_en, p.condition)));
  const found = new Map<string, Ready>(), wrong: Read['wrong'] = [];
  /** Which product a barcode is on. Two products never share one. */
  const codes = new Map(products.flatMap((p) => p.codes.map((c): [string, string] => [c.code, p.name_en])));
  rows.forEach((row, i) => {
    if (head && i === 0) return;
    const typed = at(row, 'name'), number = i + 1, no = (why: string) => void wrong.push({ line: number, name: typed || row.filter(Boolean).join(' '), why });
    if ([...typed].length < 2) return no('no name');
    const said = at(row, 'price'), price = amount(said), cost = at(row, 'cost'), many = at(row, 'quantity');
    if (price === null || price <= 0) return no(said ? `“${said}” is not a price` : 'no price');
    if (price > 100_000) return no('that price is too high');
    const quantity = many === '' ? 1 : amount(many);
    if (quantity === null || !Number.isInteger(quantity) || quantity > 100_000) return no(`“${many}” is not a number of pieces`);
    const inName = /(?<=\S\S)[\s,(-]+\(?(used|pre-?owned|second hand|refurbished|مستعمل)\)?$/i.exec(typed), condition = conditionOf(at(row, 'condition')) ?? (inName ? (/refurb/i.test(inName[1]) ? 'refurbished' : 'used') : 'new');
    const clean = (inName ? typed.slice(0, inName.index) : typed).replace(/\biphone(?=(air|se|duo|x|\d))/i, 'iPhone '), phone = isPhone({ name_en: clean }) || /^(iphone\s?)?1\d(\s?(pro|max|plus|mini|e))*$/i.test(clean);
    const size = at(row, 'size'), color = at(row, 'color'), as = phone ? nameLedgerPhone({ name: clean, storage: size, color, battery: '' }) : null;
    const name = (as?.name ?? clean).slice(0, 120), storage = (as ? as.storage : size).slice(0, 20), shade = as ? as.color : color ? { name: color, hex: shadeOf(color) ?? '#1c1c1c' } : null, tone = shade && { ...shade, name: shade.name.slice(0, 40).trim() };
    const k = key(name, condition), known = found.get(k), kind = kindOf(name);
    const fits = fitsOf(at(row, 'fits')), models = phone ? [] : fits.models.length || fits.all ? fits.models : namedIn(name), code = cleanCode(at(row, 'code')), on = codes.get(code);
    if (on !== undefined && on !== k && !(there.has(k) && plain(on) === plain(name))) return no(`the barcode ${code} is on another product`);
    const p: NewProduct = known?.product ?? {
      codes: [], name_en: name, description_en: '', brand: at(row, 'brand').slice(0, 60) || (phone ? 'Apple' : ''), category_id: products.find((x) => kindOf(x.name_en) === kind && (x.condition !== 'new') === (condition !== 'new') && x.category_id)?.category_id ?? categories.find((c) => shelfOf[kind].test(c.name_en))?.id ?? null,
      price, compare_at_price: null, ...(owner && { cost_price: amount(cost) }), pieces: [], low_stock_threshold: condition === 'new' ? 2 : 0, active, featured: false, best_seller: false, preorder: false, arrives: '', price_on_request: false, condition,
      storage_options: [], storage_prices: {}, colors: [], images: [], specs: [], compatible_models: models, fits_all: !phone && fits.all,
    };
    if (known && ((p.storage_options.length > 0) !== Boolean(storage) || (p.colors.length > 0) !== Boolean(tone))) return no(`another line of ${name} has a ${Boolean(storage) !== p.storage_options.length > 0 ? 'size' : 'colour'}, and this one does not match it`);
    const piece = p.pieces!.find((x) => x.storage === storage && x.color === (tone?.name ?? ''));
    if (piece) piece.quantity = Math.min(100_000, piece.quantity + quantity); else {
      if (storage && !p.storage_options.includes(storage)) { if (p.storage_options.length === 12) return no('more than 12 sizes'); p.storage_options.push(storage); p.storage_prices[storage] = price; }
      if (tone && !p.colors.some((c) => c.name === tone.name)) { if (p.colors.length === 16) return no('more than 16 colours'); p.colors.push(tone); }
      p.pieces!.push({ storage, color: tone?.name ?? '', quantity });
    }
    // "From $799": the price of a product is that of its cheapest size.
    p.price = Math.min(p.price, price);
    if (code.length >= 4 && !p.codes!.some((c) => c.code === code) && p.codes!.length < 100) { codes.set(code, k); p.codes!.push({ code, storage, color: tone?.name ?? '' }); }
    if (known) { known.pieces += quantity; known.lines.push(number); } else found.set(k, { product: p, pieces: quantity, lines: [number], there: there.has(k) });
  });
  return { ready: [...found.values()], wrong };
}
