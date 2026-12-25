/** Codes that a scanner reads or somebody types: barcodes of the maker, the QR code on a label of the shop, an IMEI, and short codes. */

/** The check digit at the end of an IMEI. Other long numbers on the box almost never pass it. */
function luhn(digits: string) {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let n = Number(digits[digits.length - 1 - i]);
    if (i % 2) n = n > 4 ? n * 2 - 9 : n * 2;
    sum += n;
  }
  return sum % 10 === 0;
}
export const isImei = (text: string) => /^\d{15}$/.test(text) && luhn(text);

/**
 * The way a code is kept. The same American barcode is read with 12 digits by one phone and with a zero in front by another, so zeros in front
 * go until 12 digits are left.
 */
export function cleanCode(text: string): string {
  const code = text.replace(/[^\x20-\x7e]/g, '').trim();
  const digits = code.replace(/[\s-]/g, '');
  if (!/^\d{12,14}$/.test(digits)) return code;
  return digits.replace(/^0+/, '').padStart(12, '0');
}

/** The QR code on a label of the shop is the address of the product, so a customer who scans it sees the product too. */
export const labelLink = (origin: string, slug: string) => `${origin}/shop/${slug}`;
const slugIn = (text: string) => /^https?:\/\/[^/]+\/shop\/([a-z0-9-]+)\/?(?:[?#].*)?$/i.exec(text)?.[1].toLowerCase();

/** One barcode of a product. The size and the colour are empty where there is only one, or nobody said which one it is. */
export interface Barcode { code: string; storage: string; color: string }
interface Coded { slug: string; code: string | null; codes: Barcode[] }

/** The product a whole code belongs to, and which of its pieces, when the barcode says so. */
export function productWith<P extends Coded>(products: P[], text: string): { product: P; piece?: Barcode } | null {
  const slug = slugIn(text.trim());
  if (slug) { const product = products.find((p) => p.slug === slug); return product ? { product } : null; }
  const code = cleanCode(text);
  if (!code) return null;
  for (const product of products) { const piece = product.codes.find((c) => c.code === code); if (piece) return { product, piece }; }
  const short = products.find((p) => p.code === code.toUpperCase());
  return short ? { product: short } : null;
}

/**
 * The products somebody means with some words: parts of the name in any order, the brand, the short code, or the number under a barcode.
 * The one with exactly that code comes first, then short codes that start like that.
 */
export function findProducts<P extends Coded>(products: P[], text: string, nameOf: (p: P) => string): P[] {
  const all = text.trim().toLowerCase(), words = all.split(/\s+/).filter(Boolean);
  if (!words.length) return products;
  const whole = productWith(products, text)?.product;
  const digits = all.replace(/[\s-]/g, ''), number = /^\d{4,}$/.test(digits) ? digits : null;
  const place = (p: P) => (p === whole ? 0 : p.code?.toLowerCase().startsWith(all) ? 1 : 2);
  return products.filter((p) => {
    const name = `${nameOf(p)} ${p.code ?? ''}`.toLowerCase();
    return p === whole || words.every((w) => name.includes(w)) || (number !== null && p.codes.some((c) => c.code.includes(number)));
  }).map((p, i) => ({ p, i })).sort((a, b) => place(a.p) - place(b.p) || a.i - b.i).map(({ p }) => p);
}
