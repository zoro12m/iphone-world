import { colourFamilies } from './colour';
import { plain, readyIphones, type ReadyIphone } from './ready';

/** A phone the way somebody typed it in the ledger. */
export interface Typed { name: string; storage: string; color: string; battery: string }
/** The same phone the way the shop writes it. `model` is set when the desk knows this iPhone. */
export interface Named { name: string; model: ReadyIphone | null; storage: string; color: { name: string; hex: string } | null; battery: string }

const short = (name: string) => plain(name.replace(/^\s*(apple\s+)?i\s?-?\s?phone(?![a-z])/i, '')).replace(/[^a-z0-9()]/g, '');
const known = new Map(readyIphones.map((r) => [short(r.name), r]));
/** What people write for the ones without a number, and for the two that share a name. */
for (const [typed, name] of [['se2020', 'iPhone SE (2nd generation)'], ['se2', 'iPhone SE (2nd generation)'], ['se2022', 'iPhone SE (3rd generation)'], ['se3', 'iPhone SE (3rd generation)'], ['17air', 'iPhone Air']]) known.set(typed, readyIphones.find((r) => r.name === name)!);

/** "256", "256 gb" and "1T" as the shop writes them. Anything else stays the way it was typed. */
export function sizeName(typed: string): string {
  const [, number, unit = ''] = typed.trim().match(/^(\d{1,4})\s*(gb?|tb?)?$/i) ?? [];
  if (!number) return typed.trim();
  if (/^t/i.test(unit)) return `${number}TB`;
  return Number(number) >= 1000 ? `${Math.round(Number(number) / 1000)}TB` : !unit && Number(number) <= 2 ? `${number}TB` : `${number}GB`;
}

/** What a customer calls a colour that Apple gave a finer name. Only a suggestion: staff look at the phone. */
const alike: Record<string, RegExp> = { black: /midnight|graphite|space/, white: /starlight|silver/, grey: /graphite|space|natural/, gray: /graphite|space|natural/, gold: /gold|starlight/, silver: /silver|white/, orange: /orange/, natural: /natural/ };
const shades: Record<string, string> = { black: '#232426', white: '#f5f5f3', silver: '#e6e7e8', grey: '#6e6e70', gray: '#6e6e70', gold: '#f0e4cf', blue: '#447792', green: '#576856', red: '#bf0013', pink: '#f1d7d6', purple: '#b8afe6', yellow: '#f9e479', orange: '#ee7a38' };

/** The shade a typed colour gets by itself: "Titanium gray" is no black dot. Null when its name says nothing. */
export function shadeOf(name: string): string | null {
  const words = name.trim().toLowerCase();
  return shades[words.split(' ').at(-1)!] ?? colourFamilies.find((f) => f.words.test(words))?.hex ?? null;
}

/** The colour of this model that was meant, when only one can be. */
export function colourName(typed: string, model: ReadyIphone | null): Named['color'] {
  const text = typed.trim().toLowerCase();
  if (!text) return null;
  const all = model?.colours ?? [];
  const word = text.replace('gray', 'grey');
  const sure = all.filter((c) => plain(c.name) === plain(word));
  const part = all.filter((c) => c.name.toLowerCase().split(' ').includes(word));
  const near = all.filter((c) => alike[text]?.test(c.name.toLowerCase()));
  const found = [sure, part, near].find((list) => list.length === 1);
  if (found) return found[0];
  const name = typed.trim().replace(/\s+/g, ' ');
  return { name: name[0].toUpperCase() + name.slice(1).toLowerCase(), hex: shades[word.split(' ').at(-1)!] ?? '#8a8a8e' };
}

/** Names that Apple writes its own way. */
const spelled = ['iPad', 'iMac', 'MacBook', 'AirPods', 'AirTag'];
/** "s25 ultra" as a customer reads it: "S25 ultra". What somebody wrote with care stays. */
const tidy = (name: string) => spelled.reduce((n, word) => n.replace(new RegExp(`\\b${word}\\b`, 'gi'), word), name).replace(/^(?!i[A-Z])[a-z]/, (x) => x.toUpperCase());

/** "17 pro", "IPhone 17 Pro 256" and "17promax" are all in the list of the desk. A name it does not know stays the way it was typed, with a capital in front. */
export function nameLedgerPhone(typed: Typed): Named {
  const text = typed.name.trim().replace(/\s+/g, ' ');
  // Some write the storage next to the model.
  const [, rest, size] = text.match(/^(.*\S)\s+((?:64|128|256|512|1024)\s*(?:gb?)?|[12]\s*tb?)$/i) ?? [];
  const model = known.get(short(text)) ?? (rest ? known.get(short(rest)) : null) ?? null;
  const older = /^(?:i\s?phone\s+)?((?:[6-9]|1\d|x|xs|xr)(?:s)?(?: (?:plus|pro|max|mini))*)$/i.exec(text)?.[1];
  const name = model?.name ?? (older ? `iPhone ${older.toLowerCase().replace(/^x[sr]?/, (x) => x.toUpperCase()).replace(/ [a-z]/g, (x) => x.toUpperCase())}` : tidy(text));
  const battery = typed.battery.trim().match(/^(\d{1,3})\s*%?$/)?.[1];
  return {
    name, model, storage: sizeName(typed.storage || (known.has(short(text)) ? '' : model ? size ?? '' : '')), color: colourName(typed.color, model),
    battery: battery && Number(battery) >= 1 && Number(battery) <= 100 ? `${Number(battery)}%` : '',
  };
}
