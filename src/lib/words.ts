/**
 * What somebody means with the words they type. The box in the header and the one in the shop both ask here, so they always understand the same.
 * People write "iphone15", "chargr", "cover", "type c", "شاحن", "sha7en" or "iphone under 500", and a shop that answers "nothing" to that loses them.
 * It goes to every visitor who searches, so it stays small.
 */
import { plainDigits } from './phone';

/** The same thing in other words. The first of each line is a word the shop itself uses; what somebody types may be any of them. */
const same = [
  'charger adapter plug brick شاحن sha7en cha7en shahen chahen', 'case cover sleeve pouch كفر كفرات جراب غطا kafar kaffar', 'cable wire cord كابل كبل وصله سلك wasle wasla', 'protector guard tempered لزقه حمايه لاصقه lazka',
  'airpods audio earphones headphones headset earbuds buds handsfree سماعه سماعات ايربودز sama3a sama3at', 'powerbank باوربانك', 'used refurbished مستعمل mosta3mal mosta3male mesta3mal', 'repair fix service تصليح صيانه صلح tasli7 tasle7 taslih',
  'screen display lcd شاشه', 'battery بطاريه', 'camera كاميرا', 'speaker mic microphone صوت', 'water wet liquid', 'sell tradein exchange swap بيع بدل تبديل tabdil',
  'delivery shipping ship deliver توصيل دليفري tawsil', 'warranty guarantee كفاله ضمان kafele kafale', 'return refund ارجاع ترجيع', 'sale discount offer deal deals promo عروض عرض خصم تنزيلات',
  'payment pay cash whish omt visa mastercard installment installments دفع تقسيط taqsit ta2sit', 'hours open opening دوام', 'address location where map عنوان وين', 'new جديد',
  'iphone ايفون', 'samsung سامسونج سامسونغ', 'pro برو', 'max ماكس', 'plus بلس', 'mini ميني', 'black اسود', 'white ابيض', 'blue ازرق', 'red احمر', 'green اخضر', 'gold ذهبي', 'pink زهري', 'watch ساعه',
].map((line) => line.split(' '));
const others = new Map(same.flatMap((line) => line.map((w): [string, string[]] => [w, line.filter((x) => /[a-z]/.test(x))])));
/** Words for a phone. The parts of the shop with phones in them are called "iPhones", and an accessory is not, so "phone" never brings up every case. */
const phoneWords = new Set('phone phones mobile mobiles handset cell cellphone smartphone smartphones تلفون تلفونات موبايل هاتف جوال telefon telefoon'.split(' '));
const phones = ['iphones', 'phones', 'galaxy', 'redmi', 'poco', 'pixel', 'spark', 'camon', 'pova'];
/** Things that are not a phone. Next to one of them "phone" or "iphone" alone says nothing more. */
const things = new Set(same.slice(0, 6).flat().concat(same.slice(7, 13).flat()));

/** Other brands and things are what they are, and no slip of the finger, also when the shop has none of them. */
const never = new Set('nokia oppo vivo sony huawei xiaomi tecno honor realme infinix google motorola oneplus itel ipad ipod macbook imac laptop playstation xbox nintendo tablet'.split(' '));

/** Words that carry no meaning in a question such as "I need the best iPhone". */
const filler = new Set('a an the my is are it in on of or and to for with i we me you your do does can could how much what which need want best good get buy have please ask world fast quick time price prices cost shop store بدي في عندكن عندك سعر قديش من على و يا شو'.split(' '));

/** Two names of one thing become one word, on both sides: in what somebody types and in the name of a product. */
const joined: [RegExp, string][] = [
  [/\b(?:usb|type)[\s-]*c\b/g, 'usbc'], [/\bpower[\s-]*bank/g, 'powerbank'], [/باور\s*بانك/g, 'باوربانك'], [/\bmag[\s-]+safe\b/g, 'magsafe'], [/\bair[\s-]*pods?\b/g, 'airpods'], [/\bear[\s-]*(?:buds?|phones?|pods?)\b/g, 'earphones'],
  [/\bhead[\s-]+(phones?|sets?)\b/g, 'head$1'], [/\b(?:second[\s-]*hand|pre[\s-]*owned|refurb\w*)\b/g, 'used'], [/\btrade[\s-]*in\b/g, 'tradein'], [/\b(?:cell|smart|mobile)[\s-]+phones?\b/g, 'phone'],
  [/\bi[\s-]+phone/g, 'iphone'], [/\bip\s?(?=1\d\b)/g, 'iphone '], [/(\d)[,.](?=\d{3}(?!\d))/g, '$1'], [/\b(iphone|airpods|ipad|galaxy|series|ايفون)(?=\d)/g, '$1 '], [/pro\s?max\b/g, 'pro max'],
  [/(\d)\s*(pro|plus|max|mini|air|ultra)\b/g, '$1 $2'], [/\b(1[67])\s+e\b/g, '$1e'], [/(\d)\s*(gb|tb|mah)\b/g, '$1$2'], [/(\d)\s*(?:watts?|w)\b/g, '$1w'], [/\b(64|128|256|512)\s?g\b/g, '$1gb'],
];
/** Small letters, digits everybody knows, no accents, and one word for one thing. */
export function plain(text: string): string {
  let t = plainDigits(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u0640\u064b-\u0655]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ء/g, '');
  for (const [find, put] of joined) t = t.replace(find, put);
  return t.replace(/[^\p{L}\p{N}.]+/gu, ' ').replace(/(?<!\d)\.|\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Whether a word stands in a text that `plain` made, with a space before it. "14" must not find "140", a single letter never the start of a word, but "charg" finds "charger". */
const tests = new Map<string, (text: string) => boolean>();
export function stands(word: string): (text: string) => boolean {
  const known = tests.get(word);
  if (known) return known;
  if (tests.size > 400) tests.clear();
  const any = word.split('|').map((w) => (/^\d+$/.test(w) ? new RegExp(` ${w}(?!\\d)`) : w.length === 1 ? ` ${w} ` : ` ${w}`));
  const test = (text: string) => any.some((w) => (typeof w === 'string' ? text.includes(w) : w.test(text)));
  tests.set(word, test);
  return test;
}

/** How many letters are wrong between two words, counting two that changed places as one. More than `most` is not worth counting. */
function apart(a: string, b: string, most: number): number {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let before: number[] = [], last = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + Number(a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    [before, last] = [last, row];
  }
  return last[b.length];
}
const sound = (w: string) => w.replace(/k/g, 'c').replace(/ph/g, 'f');
/** The word of the shop somebody most likely meant, or nothing. A short word has to be right, and a number always. */
function meant(word: string, known: Iterable<string>): string | null {
  if (word.length < 4 || /\d/.test(word) || never.has(word)) return null;
  const most = word.length < 7 ? 1 : 2, mine = sound(word);
  let best: string | null = null, least = most + 1;
  for (const w of known) {
    if (w.length < 4 || /\d/.test(w)) continue;
    // Somebody may still be typing: "chrage" is on the way to "charger".
    const n = Math.min(apart(mine, sound(w), most), w.length > word.length + 1 && word.length > 4 ? apart(mine, sound(w.slice(0, word.length)), 1) + 0.5 : 9);
    if (n < least) { least = n; best = w; }
  }
  return best;
}

/** Words the owner taught the search, like "جراب = case": what people type, and the word of the shop it stands for. They come from the database, so each page hands them in. */
let taught: [RegExp, string][] = [];
let lesson = '';
export function teach(lines: string) {
  if (lines === lesson) return;
  lesson = lines;
  taught = lessons(lines).map(([said, means]) => [new RegExp(`(?<= )${said.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?= )`, 'g'), means]);
}
/** What was written there, line by line. A line without both sides says nothing. */
export const lessons = (lines: string): [string, string][] => lines.split('\n').flatMap((line) => {
  const [left = '', right = ''] = line.split('='), means = plain(right);
  return means ? left.split(/[,،]/).map(plain).filter((w) => w && w !== means).map((w): [string, string] => [w, means]) : [];
});
const asTaught = (text: string) => (taught.length ? taught.reduce((t, [said, means]) => t.replace(said, means), ` ${text} `).trim() : text);

export interface Meant {
  /** One entry for each word that counts. Other words for the same thing stand behind it, with a bar between them. */
  words: string[];
  /** "under 500", "$500". */
  max: number | null;
  /** They asked for something cheap. */
  low: boolean;
  /** What was put right: the words as they were understood, for "Showing charger". */
  instead: string | null;
}

const least = /(?:\b(?:under|below|less than|up to|maximum|cheaper than|within|not more than)|<|تحت|اقل من|لحد)\s*\$?\s*(\d{2,5})(?!\d|\s*(?:gb|tb|w\b|watt|mah|%))\s*(?:\$|usd|dollars?|دولار)?/;
const dollars = /\$\s*(\d{2,5})(?!\d)|(?<!\d)(\d{2,5})\s*(?:\$|usd\b|dollars?\b|دولار)/;
const cheap = /\b(?:cheap(?:est|er)?|budget|lowest price)\b|رخيص|ارخص/;

/** `known`: every word the shop has, to put a slip of the finger right. Without it the words stay as they are. */
export function understand(question: string, known?: Iterable<string>): Meant {
  let text = plainDigits(question).toLowerCase().replace(/(\d)[,](?=\d{3}(?!\d))/g, '$1').replace(/[أإآٱ]/g, 'ا');
  const price = least.exec(text) ?? dollars.exec(text), max = price ? Number(price[1] ?? price[2]) : null;
  if (price) text = text.replace(price[0], ' ');
  const low = cheap.test(text);
  if (low) text = text.replace(cheap, ' ');
  let said = asTaught(plain(text)).split(' ').filter((w) => w && !filler.has(w));
  // "phone number" asks for the number of the shop.
  if (said.includes('number')) said = said.filter((w) => !phoneWords.has(w));
  // "phone case" is a case, and "phone" alone is every phone.
  if (said.some((w) => things.has(w) || things.has(w.replace(/s$/, '')))) said = said.filter((w) => !phoneWords.has(w));
  if (said.length > 1 && said.some((w) => same[3].includes(w))) said = said.filter((w) => w !== 'screen');
  // "new" says something about a phone, and nothing about a battery or a screen somebody needs.
  if (!said.some((w) => /iphone|samsung|galaxy|ipad/.test(w) || phoneWords.has(w) || /^1\d$/.test(w)) && said.length > 1) said = said.filter((w) => w !== 'new');
  const list = known ? [...known] : [];
  let changed = false;
  const words = said.map((w) => {
    if (phoneWords.has(w)) return phones.join('|');
    const one = others.get(w) ?? others.get(w.replace(/s$/, ''));
    if (one) return one.join('|');
    if (!known || list.some((k) => k.startsWith(w))) return w;
    const right = meant(w, [...others.keys(), ...phoneWords, ...list]);
    if (!right) return w;
    changed = true;
    return phoneWords.has(right) ? phones.join('|') : (others.get(right) ?? [right]).join('|');
  });
  const shown = (w: string) => (w.startsWith('iphones|') ? 'phone' : w.split('|')[0]);
  return { words, max, low, instead: changed ? words.map(shown).join(' ') : null };
}

/** What goes with a phone: next to one of these, "iPhone 13" says which phone they have, and not which one they want. */
const goesWith = new Set([...same.slice(0, 6).map(([w]) => w), 'holder', 'stand', 'strap', 'mount', 'skin']);
const sizes = new Set(['pro', 'plus', 'max', 'mini']);
const theirs = new WeakMap<string[], { phone: string; rest: string[] } | null>();
/**
 * "iphone 13 pro case": the phone they have, and the words for what they look for. A case for the iPhone 13 has both words in it and does not fit, and a
 * charger for every iPhone has neither "iphone" nor "13" in it and does. So the phone is asked of the list of what fits: `goes`.
 */
export function phoneIn(words: string[]): { phone: string; rest: string[] } | null {
  const before = theirs.get(words);
  if (before !== undefined) return before;
  const first = words.map((w) => w.split('|')[0]), after = (i: number) => first[i - 1] === 'iphone';
  const at = first.findIndex((w, i) => /^1[1-9]e?$/.test(w) || (after(i) && /^(air|duo|se|x[rs]?)$/.test(w)));
  let end = at + 1;
  while (sizes.has(first[end])) end++;
  const rest = at < 0 ? [] : words.filter((_, i) => i < (after(at) ? at - 1 : at) || i >= end);
  const found = rest.some((w) => goesWith.has(w.split('|')[0])) && !first.some((w) => never.has(w) || w === 'samsung' || w === 'galaxy') ? { phone: `iphone ${first.slice(at, end).join(' ')}`, rest } : null;
  theirs.set(words, found);
  return found;
}
/** Whether an accessory goes with that iPhone. `fit` is what `fitsList` says, and `name` is written the way `plain` does. When nobody checked, only its own name counts. */
export const goes = (fit: string, name: string, phone: string) => fit === '*' || fit.includes(`|${phone}|`) || (fit === '?' && new RegExp(` ${phone}(?! (?:pro|plus|max|mini)\\b) `).test(name));

/** Every word of these texts once. */
export const wordsIn = (texts: Iterable<string>) => { const all = new Set<string>(); for (const t of texts) for (const w of t.split(' ')) if (w.length > 2) all.add(w); return all; };

/** The first words of a description that say something its name does not. Few, because the page of the shop carries them for every product. */
export function below(description: string | null, name: string, most = 14): string {
  if (!description) return '';
  const known = new Set(plain(name).split(' '));
  return [...new Set(plain(description.slice(0, 600)).split(' '))].filter((w) => w.length > 3 && !filler.has(w) && !known.has(w)).slice(0, most).join(' ');
}
