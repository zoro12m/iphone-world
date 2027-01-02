import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { fetchPhoto, ownAddress, prepare, upload, withWall, type Shot, type Version } from '~/client/photos';
import { warm } from '~/client/sharp';
import { keep, makeFilm, type Film } from '~/client/film';
import { send, SendError } from '~/client/send';
import { money } from '~/lib/money';
import { groupName, isPhone, kindOf } from '~/lib/kind';
import { nameLedgerPhone, shadeOf } from '~/lib/ledger-names';
import { cleanCode, isImei, productWith, type Barcode } from '~/lib/codes';
import type { Frame } from '~/lib/cutout';
import { Checked, FirstWords, GoesWith, Later, MissingShots, PricesBefore, TooFew, UsualDetails, usualHelp } from './DeskMore';
import { CountShelf, TypeList } from './DeskList';
import { MOST_PHOTOS, small } from '~/lib/photo-size';
import { count, listed, pieceName, unlisted } from '~/lib/pieces';
import { proofLabels, proofValue, shotNames, shots as photoOf, type ProofLabel, type Shot as Side } from '~/lib/proof';
import { plain, readyFor, readyIphones } from '~/lib/ready';
import { FromLedger, hasWords, needPrice, Waiting, waitingGroups, type Alike } from './DeskLedger';
import { ask, Empty, FindBox, Heads, say, sorted, sure, useMore, unsaved, type Sort } from './desk-parts';
import { FrameWindow } from './DeskFrame';
import { ManyPrices } from './DeskMany';
import { PasteProducts } from './DeskPaste';
import { DeskLabels } from './DeskLabels';
import { DeskPost } from './DeskPost';
import { Sharper } from './Sharper';
import { Camera, ScanWindow, type Heard } from './DeskScan';
import { Asked, Book, Move, Wished, type Reason } from './DeskStock';
import { find, linkTo, nameOf, readPick, runsLow, toFinish, type DeskProduct, type Part, type Screen, type Trade } from './desk-types';
import { gridRows, PieceGrid, Shelf } from './Pieces';
import { Ico, niceTime, Note, useSubmit } from './ui';

/** Numbers stay text while they are typed. */
type Typed = 'price' | 'compare_at_price' | 'cost_price' | 'stock' | 'low_stock_threshold';
/**
 * Each line of sizes and colours has a number of its own, and remembers the name it was opened with. So another name for it is no new colour.
 * `typed` is one somebody writes in. It stays a field, also when it says the same as a button.
 */
interface Line { line: number; was?: string; typed?: true }
export type Draft = Omit<DeskProduct, 'id' | 'slug' | 'pieces' | 'storage_options' | 'storage_prices' | 'colors' | 'compatible_models' | 'code' | 'lows' | 'shows_from' | Typed> & Record<Typed | 'code', string> & {
  id: number | null; sizes: (Line & { size: string; price: string })[]; colors: (Line & { name: string; hex: string })[]; fits: string;
  /** How many there are of each, for a new product: "line of the size|line of the colour". */
  counts: Record<string, string>;
  /** How few of each are too few, by the same names. */
  few: Record<string, string>;
  /** When a hidden one goes up, by the clock of the device. */
  shows_at: string;
  /** The name of a category that is not there yet. It is made together with the product. */
  newCategory?: string;
};
let lines = 0;

export const blank: Draft = {
  id: null, code: '', codes: [], name_en: '', description_en: '', brand: '', category_id: null, price: '', compare_at_price: '', cost_price: '', stock: '1', low_stock_threshold: '2',
  active: true, featured: false, best_seller: false, preorder: false, arrives: '', price_on_request: false, condition: 'new', sizes: [], colors: [], images: [], video_url: null, specs: [], fits: '', fits_all: false, counts: {}, photo: null, ledger: false,
  goes_with: [], place: '', checks: [], few: {}, shows_at: '', coming: false, archived_at: null,
};
/** A moment, as a box for day and time wants it. */
const local = (iso: string | null) => { if (!iso) return ''; const d = new Date(iso); return `${d.toLocaleDateString('en-CA')}T${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`; };
const typed = (v?: number | null) => (v == null ? '' : String(Number(v)));
const edit = (p: DeskProduct): Draft => {
  const { storage_options, storage_prices, compatible_models, lows, shows_from, slug: _slug, pieces: _pieces, ...rest } = p;
  const sizes = storage_options.map((size) => ({ line: ++lines, was: size, size, price: typed(storage_prices[size] ?? null) })), colors = p.colors.map((c) => ({ ...c, line: ++lines, was: c.name }));
  return {
    ...rest, shows_at: local(shows_from), few: Object.fromEntries(lows.map((l) => [`${sizes.find((s) => s.size === l.storage)?.line ?? ''}|${colors.find((c) => c.name === l.color)?.line ?? ''}`, String(l.low)])), code: p.code ?? '', price: typed(p.price), compare_at_price: typed(p.compare_at_price), cost_price: typed(p.cost_price), stock: String(p.stock), low_stock_threshold: String(p.low_stock_threshold),
    sizes, colors, fits: compatible_models.join(', '), counts: {},
  };
};

/** A phone the shop took from a customer, as a new pre-owned product. Staff look at it, and add the price, the colour and the photos. What they gave for it is its cost. */
const fromTrade = (t: Trade, { products, staff }: Part['data']): Draft => ({
  ...blank, name_en: t.model, brand: isPhone({ name_en: t.model }) ? 'Apple' : '', condition: 'used', low_stock_threshold: '0', sizes: [{ line: ++lines, size: t.storage, price: '' }],
  category_id: products.find((p) => isPhone(p) && p.condition !== 'new')?.category_id ?? null, ...(staff.role === 'owner' && t.offer != null && { cost_price: typed(t.offer) }),
});

/** A phone of the ledger as a new product, or several that are the same. Staff look at it, and add the price and the photos. */
const fromLedger = (phones: Alike, { products, categories }: Pick<Part['data'], 'products' | 'categories'>): Draft => {
  const [f] = phones, { name, storage, color, battery } = nameLedgerPhone(f), used = !f.is_new, iphone = isPhone({ name_en: name });
  // Another maker's goes where its name says, when there is such a place: "Samsung" for a Samsung S25, "iPads" for an iPad.
  const said = categories.filter((c) => c.name_en.trim().length > 2 && name.toLowerCase().includes(c.name_en.trim().toLowerCase().replace(/(?<=..)s$/, '')));
  return {
    ...blank, name_en: name, brand: iphone ? 'Apple' : '', condition: used ? 'used' : 'new', price: typed(f.asking), stock: String(phones.length), ledger: true,
    // Where the shop keeps phones like this one. One pre-owned phone never runs low: it is there or it is gone.
    category_id: (iphone ? products.find((p) => isPhone(p) && (p.condition !== 'new') === used)?.category_id : said[0]?.id) ?? null, low_stock_threshold: used ? '0' : blank.low_stock_threshold,
    sizes: storage ? [{ line: ++lines, size: storage, price: '' }] : [], colors: color ? [{ line: ++lines, name: color.name, hex: color.hex }] : [],
    specs: used && battery ? [{ label: 'Battery health' satisfies ProofLabel, value: battery }] : [],
  };
};

/** The shade of a colour follows its name, until somebody chooses one. */
const shade = (name: string) => shadeOf(name) ?? '#1c1c1c';

/** A size or colour the desk knows for this iPhone: it shows as a button, not as a field to write in. */
const known = (names: string[] | undefined, x: Line, name: string) => !x.typed && !!names?.some((n) => plain(n) === plain(name));

/** Taps a size or colour in or out, at its place in Apple's order. One that was there when the form opened comes back as it was. */
function flip<T extends Line>(list: T[], nameOf: (x: T) => string, all: string[], name: string, before: T[], fresh: T): T[] {
  const same = (x: T) => plain(nameOf(x)) === plain(name);
  if (list.some(same)) return list.filter((x) => !same(x));
  const order = all.map(plain), place = order.indexOf(plain(name));
  const next = list.findIndex((x) => order.indexOf(plain(nameOf(x))) > place), at = next < 0 ? list.length : next;
  return [...list.slice(0, at), before.find(same) ?? fresh, ...list.slice(at)];
}

const Taps = ({ what, all, has, one, onFlip }: { one?: boolean; what: string; all: { name: string; hex?: string }[]; has: string[]; onFlip(name: string): void }) => (
  <><p class="soft">{one ? `Tap the ${what} it has.` : `Tap the ${what} you have.`}</p>
    <div class="choices">{all.map((x) => <label class="choice" key={x.name}><input type={one ? 'radio' : 'checkbox'} name={one ? `one-${what}` : undefined} checked={has.some((n) => plain(n) === plain(x.name))} onChange={() => onFlip(x.name)} /><span class="dk-tone">{x.hex && <i style={`background:${x.hex}`} />}{x.name}</span></label>)}</div></>
);

/** What a buyer of one pre-owned phone wants to know, with an example of an answer. */
const proofHelp: Record<ProofLabel, string> = { 'Battery health': '87%', Marks: 'Light scratches on the frame, glass is clean', 'Repairs and parts': 'New battery in 2025, or: nothing changed', 'In the box': 'Phone and cable', 'Checked on': '' };
const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
/** What one piece leaves over, for the owner. Without a cost nobody knows. */
const earns = (p: DeskProduct) => (p.cost_price == null || p.price_on_request ? null : Number(p.price) - Number(p.cost_price));

export default function Products({ data, save, go, place }: Screen) {
  const { show, pick } = place;
  const [sort, setSort] = useState<Sort>({ by: '', down: false });
  const owner = data.staff.role === 'owner';
  const waiting = waitingGroups(data), n = waiting.reduce((sum, { group }) => sum + group.length, 0);
  const put = (phones: Alike, price?: string) => { const draft = fromLedger(phones, data); setPutting(phones); setOpen(price === undefined ? draft : { ...draft, price }); };
  const doors = {
    onPut: put, onEdit: (p: DeskProduct) => setOpen(edit(p)),
    make: (phones: Alike, price: string) => { const draft = fromLedger(phones, data); return productOf({ ...draft, price }, { was: draft, owner: false, fit: 'unknown' }); },
  };
  const [text, setText] = useState('');
  const [category, setCategory] = useState('');
  /** A price for a phone of the ledger is typed and not saved. */
  const [begun, setBegun] = useState(false);
  const [open, setOpen] = useState<Draft | null>(null);
  /** Pieces that go or come. */
  const [moving, setMoving] = useState<{ product: DeskProduct; reason: Reason; piece?: { storage: string; color: string } | null } | null>(null);
  /** The phones of the ledger that the open form puts in the shop. */
  const [putting, setPutting] = useState<Alike | null>(null);
  const [many, setMany] = useState<DeskProduct[] | null>(null);
  /** The products somebody had on the screen when they opened the list to type in. */
  const [typing, setTyping] = useState<DeskProduct[] | null>(null);
  const [pasting, setPasting] = useState(false);
  // A link can open one product, the form for a new one, or the window to sell one: "sell-12".
  useEffect(() => {
    const p = data.products.find((x) => String(x.id) === pick), todo = readPick(pick), product = todo && data.products.find((x) => x.id === todo.id);
    // A barcode that nobody knows yet: "code-194253397168".
    if (pick === 'add') setOpen(blank); else if (pick === 'many') setPasting(true); else if (product) setMoving({ product, reason: { sell: 'sold', in: 'received', count: 'counted', add: 'received' }[todo.what] as Reason, piece: todo.piece }); else if (pick.startsWith('phone-')) {
      // A phone of the ledger that is not in the shop yet. One more of a product that is there has a button of its own on the page behind.
      const at = waiting.find(({ group, to }) => !to && group.some((f) => f.id === pick.slice(6)));
      if (at) put(at.group);
    } else if (pick.startsWith('trade-')) {
      const t = data.tradeIns.find((x) => x.number === pick.slice(6).toUpperCase());
      if (t) setOpen(fromTrade(t, data));
    } else if (pick.startsWith('code-')) setOpen({ ...blank, codes: [{ code: pick.slice(5), storage: '', color: '' }] }); else if (p) setOpen(edit(p));
  }, [place.n]);
  const close = () => { setOpen(null); setPutting(null); setMoving(null); setPasting(false); if (pick && show !== 'book') go('Products', show); };
  const [lack, setLack] = useState('');
  // What lies in the archive is in no list but its own.
  const put_away = data.products.filter((p) => p.archived_at), products = show === 'archive' ? put_away : data.products.filter((p) => !p.archived_at), waits = new Map<number, number>();
  for (const a of data.alerts) waits.set(a.product_id, (waits.get(a.product_id) ?? 0) + 1);
  /** The questions somebody has about the shelf. One that nothing answers now does not stand in the list. */
  const views: [string, string, (p: DeskProduct) => boolean][] = [
    ['', 'All', () => true], ['low', 'Running low', runsLow], ['out', 'Sold out', (p) => p.active && p.stock === 0 && !p.coming], ['coming', 'Coming soon', (p) => p.active && p.coming && p.stock === 0], ['waiting', 'Someone waits for it', (p) => waits.has(p.id)],
    ['part', 'A colour or size is gone', (p) => p.active && !p.preorder && p.stock > 0 && listed(p).some((x) => !x.stock)], ['loose', 'Pieces not on the list', (p) => unlisted(p).length > 0],
    ['finish', 'Something is missing', (p) => p.active && toFinish(p, owner).length > 0], ['hidden', 'Hidden from the shop', (p) => !p.active], ['archive', 'Archive', (p) => Boolean(p.archived_at)],
  ];
  /** What stands behind each word of that list: people for who waits, products for the rest. */
  const many_of = (key: string, of: (p: DeskProduct) => boolean) => (key === 'waiting' ? data.alerts.length + data.wishes.length : key === 'archive' ? put_away.length : show === 'archive' ? data.products.filter((p) => !p.archived_at && of(p)).length : products.filter(of).length);
  /** "a real price, it says $1" is about a real price. */
  const kindOfLack = (text: string) => text.split(',')[0];
  const [view, , test] = views.find(([key]) => key === show) ?? views[0], finish = view === 'finish';
  const lacks = finish ? [...products.filter(test).flatMap((p) => toFinish(p, owner).map(kindOfLack)).reduce((all, k) => all.set(k, (all.get(k) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]) : [];
  const found = sorted(find(products, text).filter((p) => test(p) && (!finish || !lack || toFinish(p, owner).some((t) => kindOfLack(t) === lack)) && (!category || String(p.category_id) === category)), sort,
    (p, by) => (by === 'name' ? nameOf(p) : by === 'stock' ? p.stock : by === 'earns' ? earns(p) : p.price_on_request ? null : Number(p.price)));
  const away = text.trim() && show !== 'archive' ? find(put_away, text).length : 0;
  const part = useMore(found, [view, text, category, lack, sort.by, sort.down].join('|'));
  const editor = open && <Editor key={putting?.[0].id ?? open.id ?? 'new'} draft={open} phones={putting ?? undefined} data={data} save={save} onClose={close} onCount={(product) => { setOpen(null); setMoving({ product, reason: 'counted' }); }} onCopy={(d) => setOpen({ ...d, id: null, code: '', codes: [], name_en: `${d.name_en} copy`, stock: '0', counts: {}, active: false })} />;
  const windows = <>{editor}{moving && <Move key={moving.product.id} {...moving} data={data} save={save} onClose={close} />}{pasting && <PasteProducts data={data} save={save} onClose={close} />}</>;
  const back = <p class="dk-up"><a class="link" href={linkTo('Products')}><Ico name="left" size={18} />All products</a></p>;
  if (show === 'book') return <Book data={data} first={pick} />;
  if (show === 'count') return <>{back}<h2>Count the shelf</h2><CountShelf data={data} save={save} />{windows}</>;
  if (show === 'list') return <>{back}<h2>Prices and stock in a list</h2><TypeList key={category} rows={typing ?? products} save={save} back={linkTo('Products')} />{windows}</>;
  if (show === 'categories') return <>{back}<h2>Categories</h2><Categories data={data} save={save} />{windows}</>;
  if (show === 'ledger') return <>{back}<h2>Phones from your ledger</h2><FromLedger data={data} save={save} {...doors} />{windows}</>;
  if (!products.length && !n) return <><Empty title="No products yet" action={<button class="btn lime" type="button" onClick={() => setOpen(blank)}>Add a product</button>} more={<button class="link" type="button" onClick={() => setPasting(true)}>Add many from a list</button>}>Choose the iPhone, tap the sizes and colours you have, and type the price. It is in the shop as soon as you save it.</Empty>{windows}</>;
  // Phones of the ledger that somebody looks for show here too. They have no category yet. A price that was typed keeps them there, whatever is looked for next.
  const phones = !view && n > 0 && (begun || !category && Boolean(text.trim()) && waiting.some(({ group }) => group.some((f) => hasWords(f, text))));
  const about = (p: DeskProduct) => [p.code, p.place, p.ledger && 'From your ledger', p.preorder && 'Pre-order', p.coming && p.stock === 0 && 'Coming soon', waits.get(p.id) && `${waits.get(p.id)} waiting for it`, p.archived_at ? 'In the archive' : !p.active && (p.shows_from ? `Goes up ${niceTime(p.shows_from)}` : 'Hidden from the shop')].filter(Boolean).join(', ');
  // How many there are of each colour and size, for whoever looks for one product or at what is going out.
  const shelf = Boolean(text.trim()) || ['low', 'out', 'waiting', 'part', 'loose'].includes(view);
  const cols: [string, string][] = [['', ''], ['name', 'Product'], ['stock', 'In stock'], ['price', 'Price'], ...(owner ? [['earns', 'You earn'] as [string, string]] : [])];
  return (
    <>
      <div class="dk-find dk-find-goods">
        <FindBox label="Find a product" placeholder="Name, short code or barcode" value={text} onValue={setText} />
        <label class="field dk-short"><span class="sr">Show</span><select value={view} onChange={(e) => go('Products', (e.target as HTMLSelectElement).value)}>{views.map(([key, label, of]) => { const many = many_of(key, of); return (many > 0 || key === view) && <option value={key} key={key}>{label} ({many})</option>; })}</select></label>
        {data.categories.length > 1 && <label class="field dk-short"><span class="sr">Category</span><select value={category} onChange={(e) => setCategory((e.target as HTMLSelectElement).value)}><option value="">Every category</option>{data.categories.map((c) => <option value={c.id} key={c.id}>{c.name_en}</option>)}</select></label>}
        <button class="btn lime" type="button" onClick={() => setOpen(blank)}>Add a product</button>
      </div>
      {n > 0 && !view && !text.trim() && <p class="dk-nudge"><Ico name="shop" size={20} /><span>{n === 1 ? '1 phone from your ledger is not in the shop yet.' : `${n} phones from your ledger are not in the shop yet.`}</span><a class="link" href={linkTo('Products', 'ledger')}>Put {n === 1 ? 'it' : 'them'} in the shop</a></p>}
      {view === 'waiting' && data.alerts.length > 0 && <Asked data={data} save={save} />}
      {view === 'waiting' && data.wishes.length > 0 && <Wished data={data} save={save} />}
      {lacks.length > 1 && <div class="choices dk-lack" role="group" aria-label="What is missing">{[['', found.length && !lack ? found.length : products.filter(test).length] as [string, number], ...lacks].map(([key, many]) => <button class="btn small quiet" type="button" key={key} aria-pressed={lack === key} onClick={() => setLack(key)}>{key ? key[0].toUpperCase() + key.slice(1) : 'Everything'} <span class="num">{many}</span></button>)}</div>}
      {phones && <section class="dk-part" aria-labelledby="dk-from-ledger"><h2 id="dk-from-ledger">In your ledger, not in the shop yet</h2><p class="soft">{needPrice}</p><Waiting data={data} save={save} {...doors} short text={text} onTyped={setBegun} /></section>}
      {found.length ? <Heads class="dk-goods-cols" cols={cols} sort={sort} onSort={setSort} /> : !phones && view !== 'waiting' && <p class="dk-none">{text || category ? 'Nothing matches that.' : finish ? 'Every product in the shop is complete.' : 'Nothing here right now.'}</p>}
      <ul class="dk-goods" data-owner={owner || undefined}>
        {part.rows.map((p) => (
          <li key={p.id}>
            <button class="dk-good" type="button" onClick={() => setOpen(edit(p))}>
              {p.photo ? <img src={p.photo} alt="" loading="lazy" /> : <span class="dk-nopic">No photo</span>}
              <span class="dk-title"><b>{nameOf(p)}</b><small>{about(p)}</small>{finish && <small class="dk-lacks">Missing: {toFinish(p, owner).join(', ')}</small>}</span>
              <span class="dk-left-over num" data-low={runsLow(p) || p.stock === 0 || undefined}>{p.stock === 0 ? 'Sold out' : `${p.stock} in stock`}</span>
              <strong class="num">{p.price_on_request ? 'On request' : money(Number(p.price))}{p.compare_at_price != null && <s>{money(Number(p.compare_at_price))}</s>}</strong>
              {owner && <span class="dk-earns num">{earns(p) === null ? 'No cost yet' : money(earns(p)!)}</span>}
            </button>
            <span class="dk-do">
              <button class="btn small" type="button" disabled={p.stock === 0} aria-label={`Sell ${p.name_en}`} onClick={() => setMoving({ product: p, reason: 'sold' })}>Sell</button>
              {owner ? <a class="btn small quiet" href={linkTo('Buying', '', `add-${p.id}`)} aria-label={`Receive ${p.name_en}`}>Receive</a> : <button class="btn small quiet" type="button" aria-label={`Receive ${p.name_en}`} onClick={() => setMoving({ product: p, reason: 'received' })}>Receive</button>}
            </span>
            {shelf && <Shelf product={p} />}
          </li>
        ))}
      </ul>
      {part.more}
      {away > 0 && <p class="dk-none"><a class="link" href={linkTo('Products', 'archive')}>{away === 1 ? '1 more in the archive' : `${away} more in the archive`}</a></p>}
      {many && <ManyPrices rows={many} data={data} save={save} onClose={() => setMany(null)} />}
      <p class="dk-links dk-under"><button class="link" type="button" onClick={() => setPasting(true)}>Add many from a list</button>{found.length > 1 && <button class="link" type="button" onClick={() => setMany(found)}>Change many prices</button>}{found.length > 1 && <a class="link" href={linkTo('Products', 'list')} onClick={() => setTyping(found)}>Type prices and stock in a list</a>}<a class="link" href={linkTo('Products', 'count')}>Count the shelf</a><a class="link" href={linkTo('Products', 'categories')}>Change the categories</a>{data.ledger?.link && <a class="link" href={linkTo('Products', 'ledger')}>Phones from your ledger</a>}</p>
      {windows}
    </>
  );
}

/** What the form says, the way the shop keeps it. Throws with a sentence when something is missing or cannot be. */
export function productOf(d: Draft, { was, owner, fit }: { was: Draft; owner: boolean; fit: 'all' | 'some' | 'unknown' }) {
  const sizes = d.sizes.filter((s) => s.size.trim()), colors = d.colors.filter((c) => c.name.trim());
  const several = Math.max(1, sizes.length) * Math.max(1, colors.length) > 1;
  const number = (v: string, wrong: string, empty: number | null = null) => {
    if (v.trim() === '' && empty === null) throw new SendError(wrong, 'form');
    const n = v.trim() === '' ? empty! : Number(v);
    if (!Number.isFinite(n) || n < 0) throw new SendError(wrong, 'form');
    return n;
  };
  const optional = (v: string, wrong: string) => (v.trim() === '' ? null : number(v, wrong));
  const whole = (v: string, wrong: string) => { const n = number(v, wrong); if (!Number.isInteger(n)) throw new SendError(wrong, 'form'); return n; };
  if (!d.name_en.trim()) throw new SendError('Enter a product name.', 'form');
  if (new Set(sizes.map((s) => s.size.trim())).size < sizes.length) throw new SendError('Two storage sizes have the same name.', 'form');
  if (new Set(colors.map((c) => c.name.trim())).size < colors.length) throw new SendError('Two colours have the same name.', 'form');
  /** A barcode stays with its size and colour, also when the form gives them another name. */
  const now = <T extends Line>(list: T[], nameOf: (x: T) => string, name: string) => { const x = list.find((l) => nameOf(l).trim() === name) ?? list.find((l) => l.was === name); return x ? nameOf(x).trim() : ''; };
  const codes = d.codes.map((c) => ({ code: c.code, storage: now(sizes, (s) => s.size, c.storage), color: now(colors, (x) => x.name, c.color) }));
  const first = d.id !== null ? 0 : several ? Object.values(d.counts).reduce((n, v) => n + (Number(v) || 0), 0) : Number(d.stock) || 0;
  const at = d.shows_at ? new Date(d.shows_at) : null;
  if (!d.active && at && Number.isNaN(at.getTime())) throw new SendError('Fill in the whole date.', 'form');
  const renamed = (list: Line[], name: (i: number) => string) => Object.fromEntries(list.flatMap((x, i) => (x.was && x.was !== name(i) ? [[x.was, name(i)]] : [])));
  return {
    name_en: d.name_en, code: d.code, ...(d.id === null || JSON.stringify(d.codes) !== JSON.stringify(was.codes) ? { codes } : {}), description_en: d.description_en, brand: d.brand, category_id: d.category_id, condition: d.condition,
    price: number(d.price, 'Enter a price.', d.price_on_request ? 0 : null), compare_at_price: optional(d.compare_at_price, 'Check the old price.'),
    // Every purchase has a cost of its own. Only one that is typed here goes over all pieces on the shelf.
    ...(owner && (d.id === null || d.cost_price !== was.cost_price) ? { cost_price: optional(d.cost_price, 'Check your cost.') } : {}),
    low_stock_threshold: whole(d.low_stock_threshold, 'Enter when it counts as running low.'),
    active: d.active, featured: d.featured, best_seller: d.best_seller, preorder: d.preorder, arrives: d.preorder || d.coming ? d.arrives : '', price_on_request: d.price_on_request,
    storage_options: sizes.map((s) => s.size.trim()),
    storage_prices: Object.fromEntries(sizes.filter((s) => s.price.trim() !== '').map((s) => [s.size.trim(), number(s.price, `Check the price for ${s.size}.`)])),
    // A photo keeps its colour while that colour is on the list, also under another name.
    colors: colors.map(({ name, hex }) => ({ name: name.trim(), hex })), images: d.images.map((i) => ({ ...i, color: (colors.find((c) => c.name === i.color) ?? colors.find((c) => c.was === i.color))?.name.trim() ?? null })),
    ...((d.id === null ? d.video_url : d.video_url !== was.video_url) ? { video_url: d.video_url } : {}),
    specs: d.specs.filter((s) => s.label.trim() && s.value.trim()), compatible_models: fit === 'some' ? [...new Set(d.fits.split(',').map((m) => m.trim()).filter(Boolean))] : [], fits_all: fit === 'all',
    goes_with: d.goes_with, place: d.place, checks: d.condition === 'new' ? [] : d.checks, coming: d.coming && !d.preorder && first === 0, shows_from: d.active || !at ? null : at.toISOString(),
    lows: several ? (sizes.length ? sizes : [null]).flatMap((s) => (colors.length ? colors : [null]).flatMap((c) => { const v = d.few[`${s?.line ?? ''}|${c?.line ?? ''}`]; return v?.trim() ? [{ storage: s?.size.trim() ?? '', color: c?.name.trim() ?? '', low: whole(v, 'Check when each one is running low.') }] : []; })) : [],
    // Only a new product starts with a number here. Later every piece goes through Stock.
    ...(d.id === null
      ? { pieces: sizes.length || colors.length
        ? (sizes.length ? sizes : [null]).flatMap((s) => (colors.length ? colors : [null]).map((c) => ({
          storage: s?.size.trim() ?? '', color: c?.name.trim() ?? '',
          quantity: several ? (d.counts[`${s?.line ?? ''}|${c?.line ?? ''}`]?.trim() ? whole(d.counts[`${s?.line ?? ''}|${c?.line ?? ''}`], 'Check how many you have of each.') : 0) : whole(d.stock, 'Enter how many you have in stock.'),
        })))
        : [{ storage: '', color: '', quantity: whole(d.stock, 'Enter how many you have in stock.') }] }
      : { renamed: { sizes: renamed(sizes, (i) => sizes[i].size.trim()), colors: renamed(colors, (i) => colors[i].name.trim()) } }),
  };
}

function Editor({ draft, phones, data, save, onClose, onCount, onCopy }: { draft: Draft; phones?: Alike; onClose(): void; /** The pieces are not right, or changed at the counter. */ onCount(p: DeskProduct): void; onCopy(d: Draft): void } & Part) {
  const [d, setD] = useState(draft);
  const [uploading, setUploading] = useState(''), [sharpening, setSharpening] = useState(false);
  const [fitSome, setFitSome] = useState(false);
  const [posting, setPosting] = useState(false);
  const [labels, setLabels] = useState(false);
  const box = useRef<HTMLDialogElement>(null);
  const { busy, message, form, run } = useSubmit();
  const owner = data.staff.role === 'owner';
  // What is left of the price while somebody types it, so nobody needs a calculator. For the owner only.
  const asksNow = d.price_on_request || !d.price.trim() ? NaN : Number(d.price), gain = owner && d.cost_price.trim() && asksNow >= 0 ? asksNow - Number(d.cost_price) : null;
  /** A phone from the ledger is one size in one colour, so tapping another one takes the place of the first. */
  const one = Boolean(phones);
  useLayoutEffect(() => box.current?.showModal(), []);
  const set = (patch: Partial<Draft>) => setD((now) => ({ ...now, ...patch }));
  const text = (key: Typed | 'name_en' | 'brand' | 'fits' | 'code' | 'place') => ({ value: d[key], onInput: (e: Event) => set({ [key]: (e.target as HTMLInputElement).value }) });
  const at = <T,>(list: T[], i: number, patch: Partial<T>) => list.map((x, n) => (n === i ? { ...x, ...patch } : x));
  const without = <T,>(list: T[], i: number) => list.filter((_, n) => n !== i);
  const sizePrice = (s: Draft['sizes'][number], i: number) => <input aria-label={`Price for ${s.size || 'this size'}`} type="number" min="0" step="any" placeholder="Same price" value={s.price} onInput={(e) => set({ sizes: at(d.sizes, i, { price: (e.target as HTMLInputElement).value }) })} />;
  const tick = (key: 'active' | 'featured' | 'best_seller' | 'preorder' | 'price_on_request', label: string) => <label class="dk-check"><input type="checkbox" checked={d[key]} onChange={() => set({ [key]: !d[key] })} />{label}</label>;
  const changed = JSON.stringify(d) !== JSON.stringify(draft);
  const ready = readyFor(d.name_en), tones = ready?.colours.map((c) => c.name);
  /** Starts from an iPhone the desk knows. Sizes and colours of the one before go, unless this one has them too. What somebody typed stays. */
  const choose = (name: string) => setD((now) => {
    const next = readyIphones.find((r) => r.name === name), old = readyFor(now.name_en), nextTones = next?.colours.map((c) => c.name);
    return {
      ...now, name_en: next ? next.name + (old ? now.name_en.trim().slice(old.name.length) : '') : old ? '' : now.name_en,
      brand: next ? now.brand || 'Apple' : old && now.brand === 'Apple' ? '' : now.brand,
      sizes: now.sizes.filter((s) => !known(old?.sizes, s, s.size) || known(next?.sizes, s, s.size)),
      colors: now.colors.filter((c) => !known(old?.colours.map((x) => x.name), c, c.name) || known(nextTones, c, c.name))
        .map((c) => (known(nextTones, c, c.name) ? { ...c, hex: next!.colours.find((x) => plain(x.name) === plain(c.name))!.hex } : c)),
    };
  });
  // For a new product: a number for every size and colour, as soon as there is something to choose.
  const sizes = d.sizes.filter((s) => s.size.trim()), colors = d.colors.filter((c) => c.name.trim());
  const several = Math.max(1, sizes.length) * Math.max(1, colors.length) > 1;
  const rows = gridRows(sizes.map((s) => ({ id: String(s.line), name: s.size.trim() })), colors.map((c) => ({ id: String(c.line), name: c.name.trim(), hex: c.hex })));
  const counted = rows.flatMap((r) => r.cells).reduce((n, c) => n + (Number(d.counts[c.key]) || 0), 0);
  // For a product that is there already: pieces the shop will stop selling, because nobody can tell which ones they are.
  const saved = data.products.find((p) => p.id === d.id);
  const keeps = (list: Line[], names: string[], name: string) => (names.length ? !list.length || list.some((x) => x.was === name) : list.length < 2);
  const lost = saved ? count(listed(saved).filter((x) => !(keeps(sizes, saved.storage_options, x.storage) && keeps(colors, saved.colors.map((c) => c.name), x.color)))) : 0;
  // One pre-owned phone is one product, because its battery and its marks are its own.
  const used = d.condition !== 'new', phone = isPhone(d);
  const setProof = (label: ProofLabel, value: string) => set({ specs: d.specs.some((s) => s.label === label) ? d.specs.map((s) => (s.label === label ? { ...s, value } : s)) : [...d.specs, { label, value }] });
  const own = (label: string) => used && (proofLabels as readonly string[]).includes(label);
  const pieces = d.id === null ? (several ? counted : Number(d.stock) || 0) : saved?.stock ?? 0;
  const archive = (on: boolean) => void run(async () => { await save({ type: 'product_archive', id: d.id, on }); say(on ? `${draft.name_en} is in the archive` : `${draft.name_en} is back in your list, hidden from the shop`); onClose(); });
  const fit = d.fits_all ? 'all' : d.fits.trim() || fitSome ? 'some' : 'unknown';
  // A Samsung, an iPad, a watch: the name does not say which part of the shop it belongs to, so its category does.
  const thing = kindOf(d.name_en) === 'other', category = d.newCategory?.trim() || data.categories.find((c) => c.id === d.category_id && c.active)?.name_en;
  const under = !d.name_en.trim() ? null : !thing ? groupName({ ...d, category: null }) : category ?? null;
  const leave = async () => { if (!changed || await ask(unsaved)) box.current?.close(); };
  const recount = async () => { const p = data.products.find((x) => x.id === d.id); if (p && (!changed || await ask(unsaved))) onCount(p); };

  /** The photos that were chosen and still have to be prepared. Somebody can choose more while the first ones are on their way: those wait in line. */
  const line = useRef<File[]>([]), chosen = useRef(0), [waits, setWaits] = useState(0);
  /** The photo that is being made ready, as far as it is. So there is something to see within a second, and somebody can go on writing. */
  const [soon, setSoon] = useState<string | null>(null);
  const show = (photo: Blob | null) => setSoon((was) => { if (was) URL.revokeObjectURL(was); return photo && URL.createObjectURL(photo); });
  const add = (files: FileList | null) => {
    const all = [...(files ?? [])];
    line.current.push(...all);
    chosen.current += all.length;
    // It says so at once, and not only when the next step begins.
    setUploading((was) => was.replace(/(?<= of )\d+$/, String(chosen.current)));
    setWaits((n) => n + 1);
  };
  useEffect(() => { if (!busy && line.current.length) void run(prepareAll); }, [busy, waits]);
  const prepareAll = async () => {
    const wrong: [string, unknown][] = [], full = new SendError(`A product has up to ${MOST_PHOTOS} photos.`, 'photo');
    let done = 0, has = d.images.length;
    try {
      // One after the other: a phone has no room for five open photos of its camera.
      for (let file = line.current.shift(); file; file = line.current.shift()) {
        done++;
        const of = () => (chosen.current > 1 ? ` ${done} of ${chosen.current}` : '');
        setUploading(`Preparing${of()}`);
        try {
          if (has >= MOST_PHOTOS) throw full;
          const shot = await prepare(file, { tell: (says) => setUploading(`${says}${of() && `, photo${of()}`}`), show }), first = (shot.clear ?? shot.original)!, url = await upload(first);
          shots.current.set(url, shot);
          if (!shot.clear) trouble.current = true;
          has++;
          setD((now) => ({ ...now, images: [...now.images, { url, color: null, ...(first === shot.clear && { cut: true }) }] }));
        } catch (e) {
          // The good ones still go in.
          wrong.push([file.name, e]);
          trouble.current = true;
        } finally {
          show(null);
        }
      }
    } finally {
      chosen.current = 0;
      setUploading('');
    }
    if (!wrong.length) return;
    // Among many, somebody has to know which one it was.
    throw done === 1 || !(wrong[0][1] instanceof Error) ? wrong[0][1] : new SendError(`${wrong.length} of ${done} photos did not go in: ${wrong.slice(0, 3).map(([name]) => name).join(', ')}${wrong.length > 3 ? ' and more' : ''}. ${wrong[0][1].message}`, 'photo');
  };

  /** Both ways of the photos that were added or changed since this form was opened, under the address of either. */
  const shots = useRef(new Map<string, Shot>());
  const [turning, setTurning] = useState<string | null>(null);
  /** With its background or without, or without everything outside a frame. A photo that was saved with its background is looked at now. */
  const turn = (img: Draft['images'][number], frame?: Frame) => void run(async () => {
    setTurning(img.url);
    try {
      let shot = shots.current.get(img.url);
      if (!shot || frame || (!img.cut && !shot.clear)) {
        const looked = await prepare(shot?.source ?? await fetchPhoto(img.url), { frame });
        // One that was saved is on the shelf already, under the address it had.
        const saved: Version = { side: 0, photo: looked.source, copies: [], url: Promise.resolve(img.url) };
        shot = { ...looked, original: shot ? shot.original : saved };
        shots.current.set(img.url, shot);
      }
      const next = img.cut && !frame ? shot.original ??= await withWall(shot.source) : shot.clear;
      // The note under the photo says why. Nothing changed.
      if (!next) return;
      const url = await upload(next);
      shots.current.set(url, shot);
      setD((now) => ({ ...now, images: now.images.map((x) => (x.url !== img.url ? x : { ...x, url, cut: next === shot.clear || undefined })) }));
    } finally {
      setTurning(null);
    }
  });
  const [framing, setFraming] = useState<Draft['images'][number] | null>(null);

  /** The film that was just made, so it shows here before anything is saved. */
  const film = useRef<(Film & { url: string; here: string }) | null>(null);
  const [filming, setFilming] = useState<string | null>(null);
  const stop = useRef<AbortController | null>(null);
  useEffect(() => () => { stop.current?.abort(); if (film.current) URL.revokeObjectURL(film.current.here); }, []);
  const addFilm = (file?: File) => file && void run(async () => {
    const off = stop.current = new AbortController();
    setFilming('Opening it');
    try {
      const made = await makeFilm(file, (part) => setFilming(`Making it small: ${Math.round(part * 100)}%`), off.signal);
      setFilming('Sending it');
      const url = await keep(made);
      if (off.signal.aborted) return;
      if (film.current) URL.revokeObjectURL(film.current.here);
      film.current = { ...made, url, here: URL.createObjectURL(made.video) };
      setD((now) => ({ ...now, video_url: url }));
    } catch (e) {
      if (!off.signal.aborted) throw e;
    } finally {
      setFilming(null);
    }
  });

  /** Saving was tapped while photos were still being made ready: it goes on by itself as soon as they are. Not when one of them did not work out: somebody has to see that first. */
  const [later, setLater] = useState(false), trouble = useRef(false), making = Boolean(uploading || turning || filming || sharpening);
  useEffect(() => {
    if (!later || busy || making || line.current.length) return;
    setLater(false);
    if (trouble.current) say('Look at the photos first, then save'); else form.current?.requestSubmit();
  }, [later, busy, making]);

  /** The products there were before a new one was sent and nobody answered. */
  const unsure = useRef<Set<number> | null>(null);
  const submit = async (e: SubmitEvent) => {
    e.preventDefault();
    if (making) { trouble.current = false; setLater(true); return; }
    // Sizes and colours are quick to tap, so the numbers are quick to forget.
    if (d.id === null && several && !counted && d.active && !d.preorder && !await ask({ title: 'You have not said how many you have', text: 'Without a number for each size and colour, the shop shows this product as sold out.', yes: 'Save it as sold out', no: 'Go back and count' })) return;
    // A number with a digit too few is the dearest mistake there is, and the shop would sell for it.
    const asks = d.price_on_request || !d.active ? NaN : Math.min(...[d.price, ...sizes.map((s) => s.price)].filter((v) => v.trim()).map(Number)), paid = owner && d.cost_price.trim() ? Number(d.cost_price) : NaN;
    if ((d.price !== draft.price || d.cost_price !== draft.cost_price || JSON.stringify(d.sizes) !== JSON.stringify(draft.sizes)) && (asks < paid || (isPhone(d) && asks < 30))
      && !await ask({ title: `Really ${money(asks)}?`, text: asks < paid ? `It cost you ${money(paid)}, so you would lose ${money(paid - asks)} on each one.` : 'That is very little for a phone, and customers can order it for that.', yes: 'Yes, that is the price', no: 'Go back', bad: false })) return;
    void run(async () => {
      const product = productOf(d, { was: draft, owner, fit });
      if (d.newCategory !== undefined) {
        if (d.newCategory.trim().length < 2) throw new SendError('Enter a name for the new category.', 'form');
        const category_id = (await save<{ id: number }>({ type: 'category', id: null, name_en: d.newCategory.trim(), ...nextCategory(data.categories) })).id;
        product.category_id = category_id;
        setD((now) => ({ ...now, category_id, newCategory: undefined }));
      }
      let { id } = d;
      if (id === null && unsure.current && !phones) {
        // The answer to the first try got lost. When the product is there already, this saves the same one again and adds no second one.
        const { products } = await send<{ products: DeskProduct[] }>('staff/desk');
        id = products.find((p) => !unsure.current!.has(p.id) && p.name_en === product.name_en.trim())?.id ?? null;
      }
      try {
        await save(phones ? { path: 'ledger', type: 'new', phones: phones.map((f) => f.id), product } : { type: 'product', id, product });
      } catch (e) {
        if (['offline', 'server_error', 'unreachable'].includes((e as SendError).code)) unsure.current ??= new Set(data.products.map((p) => p.id));
        throw e;
      }
      say(phones && d.active ? `${d.name_en.trim()} is in the shop` : `${d.name_en.trim()} is saved`);
      onClose();
    });
  };
  const erase = () => {
    void ask({ title: `Delete ${draft.name_en} for good?`, text: 'Old orders keep its name. Its photos, its words and the prices it had are gone. Put it in the archive instead, and it is out of your way and can come back.', yes: 'Delete it' }).then((yes) => {
      if (yes) void run(async () => { await save({ type: 'product_delete', id: d.id }); say(`${draft.name_en} is deleted`); onClose(); });
    });
  };

  return (
    <dialog class="dk-edit" ref={box} data-dirty={changed || undefined} onClose={onClose} onCancel={(e) => { if (changed && e.target === box.current) { e.preventDefault(); void leave(); } }} aria-label={phones ? 'Put in the shop' : d.id ? `Edit ${draft.name_en}` : 'Add a product'}>
      <form method="post" onSubmit={submit} ref={form} noValidate>
        <header><h2>{phones ? 'Put in the shop' : d.id ? draft.name_en : 'Add a product'}</h2><button class="btn small quiet" type="button" onClick={() => void leave()}>Close</button></header>
        <section>
        {phones && <p class="dk-from">Your ledger says <b>{[phones[0].name, phones[0].storage, phones[0].color, phones[0].battery && `battery ${nameLedgerPhone(phones[0]).battery || phones[0].battery}`].filter(Boolean).join(', ')}</b><small>{phones.map((f) => f.imei).filter(Boolean).map((x) => `IMEI ${x}`).join(', ')}</small></p>}
        {d.archived_at && <p class="notice">This one is in the archive, so it is in no list and not in the shop. <button class="link" type="button" disabled={busy} onClick={() => archive(false)}>Take it out</button></p>}
        {phones?.[0].no_customs && <p class="notice">Your ledger says that this phone is not mjamrak. Customers do not read that by themselves: write it in the description if they should know.</p>}
        {d.id === null && <label class="field"><span>Which iPhone is it?</span><select autofocus value={ready?.name ?? ''} onChange={(e) => choose((e.target as HTMLSelectElement).value)}><option value="">Something else: type its name below</option>{readyIphones.map((r) => <option key={r.name}>{r.name}</option>)}</select></label>}
        <label class="field"><span>Name</span><input {...text('name_en')} maxLength={120} placeholder="iPhone 17 Pro" /></label>
        <div class="dk-3">
          <label class="field"><span>Price in $</span><input type="number" min="0" step="any" inputMode="decimal" {...text('price')} /></label>
          <label class="field"><span>Old price, if it is reduced</span><input type="number" min="0" step="any" inputMode="decimal" {...text('compare_at_price')} /></label>
          {owner && <label class="field"><span>Your cost (private)</span><input type="number" min="0" step="any" inputMode="decimal" {...text('cost_price')} />{d.id !== null && d.cost_price !== draft.cost_price && <span class="hint">For all {draft.stock} pieces you have</span>}{gain !== null && <span class="hint" aria-live="polite">{gain < 0 ? `You lose ${money(-gain)} on each` : `You earn ${money(gain)} on each${asksNow > 0 ? `, ${Math.round((gain / asksNow) * 100)}% of the price` : ''}`}</span>}</label>}
        </div>
        <label class="field"><span>Short description</span><textarea maxLength={2000} value={d.description_en} onInput={(e) => set({ description_en: (e.target as HTMLTextAreaElement).value })} /></label><FirstWords d={d} set={set} /></section>
        <fieldset><legend class="label">{phone || !d.name_en.trim() ? 'Storage sizes' : 'Storage or size'}</legend>
          {ready && <Taps one={one} what={one ? 'size' : 'sizes'} all={ready.sizes.map((name) => ({ name }))} has={d.sizes.map((s) => s.size)} onFlip={(size) => set({ sizes: one ? [{ line: ++lines, size, price: '' }] : flip(d.sizes, (s) => s.size, ready.sizes, size, draft.sizes, { line: ++lines, size, price: '' }) })} />}
          {d.sizes.map((s, i) => (known(ready?.sizes, s, s.size) ? (d.sizes.length > 1 || s.price) && <div class="dk-line dk-known" key={s.line}><b>{s.size}</b>{sizePrice(s, i)}</div> : <div class="dk-line" key={s.line}><input aria-label="Size" placeholder={phone ? '256GB' : '256GB or 45mm'} value={s.size} onInput={(e) => set({ sizes: at(d.sizes, i, { size: (e.target as HTMLInputElement).value, typed: true }) })} />{sizePrice(s, i)}<button class="link" type="button" onClick={() => set({ sizes: without(d.sizes, i) })}>Remove</button></div>))}
          {!(one && d.sizes.length) && <button class="btn small quiet" type="button" onClick={() => set({ sizes: [...d.sizes, { line: ++lines, size: '', price: '', typed: true }] })}>Add a size</button>}
        </fieldset>
        <fieldset><legend class="label">Colours</legend>
          {ready && <Taps one={one} what={one ? 'colour' : 'colours'} all={ready.colours} has={d.colors.map((c) => c.name)} onFlip={(name) => set({ colors: one ? [{ line: ++lines, name, hex: ready.colours.find((c) => c.name === name)!.hex }] : flip(d.colors, (c) => c.name, tones!, name, draft.colors, { line: ++lines, name, hex: ready.colours.find((c) => c.name === name)!.hex }) })} />}
          {d.colors.map((c, i) => !known(tones, c, c.name) && <div class="dk-line" key={c.line}><input aria-label="Colour name" placeholder="Black" value={c.name} onInput={(e) => { const name = (e.target as HTMLInputElement).value; set({ colors: at(d.colors, i, { name, typed: true, ...(c.hex === shade(c.name) ? { hex: shade(name) } : {}) }) }); }} /><input aria-label={`Shade of ${c.name || 'this colour'}`} type="color" value={c.hex} onInput={(e) => set({ colors: at(d.colors, i, { hex: (e.target as HTMLInputElement).value }) })} /><button class="link" type="button" onClick={() => set({ colors: without(d.colors, i) })}>Remove</button></div>)}
          {!(one && d.colors.length) && <button class="btn small quiet" type="button" onClick={() => set({ colors: [...d.colors, { line: ++lines, name: '', hex: shade(''), typed: true }] })}>Add a colour</button>}
        </fieldset>
        {d.id === null && several && <fieldset><legend class="label">How many of each do you have?</legend><PieceGrid rows={rows} values={d.counts} onValue={(k, v) => set({ counts: { ...d.counts, [k]: v } })} /></fieldset>}
        {lost > 0 && <p class="notice">{lost === 1 ? '1 piece in stock is' : `${lost} pieces in stock are`} not of a size and colour on this list. After you save, the shop does not sell {lost === 1 ? 'it' : 'them'} until you say which {lost === 1 ? 'one it is' : 'ones they are'}: next to the product, Sell, then "Counted the shelf".</p>}
        <fieldset><legend class="label">Photos</legend>
          {!d.images.length && d.photo && <p class="soft">The shop shows a picture of this model from a free photo library until you add your own.</p>}
          <p class="soft">The background goes away by itself, and every photo gets the look of your shop. Show one item alone, without its box or a hand around it. For a phone, step back and use 2x. If something else stays, tap Frame the item. Once you save, only the photo you see here is kept.</p>
          {used && phone && d.images.length > 0 && <MissingShots d={d} />}
          <ul class="dk-photos">
            {d.images.map((img, i) => {
              const shot = shots.current.get(img.url);
              return (
                <li key={img.url}><img src={small(img.url)} alt={`Photo ${i + 1}`} />
                  {d.colors.length > 0 && <label><span class="sr">Colour in photo {i + 1}</span><select value={img.color ?? ''} onChange={(e) => set({ images: at(d.images, i, { color: (e.target as HTMLSelectElement).value || null }) })}><option value="">Any colour</option>{d.colors.map((c) => <option key={c.name}>{c.name}</option>)}</select></label>}
                  {used && phone && <label><span class="sr">What photo {i + 1} shows</span><select value={img.shows ?? ''} onChange={(e) => set({ images: at(d.images, i, { shows: ((e.target as HTMLSelectElement).value as Side) || undefined }) })}><option value="">It shows</option>{photoOf.map((s) => <option value={s} key={s}>{shotNames[s]}</option>)}</select></label>}
                  <span>{i > 0 ? <button class="link" type="button" onClick={() => set({ images: [img, ...without(d.images, i)] })}>Make first</button> : <b>First</b>}<button class="link" type="button" onClick={() => set({ images: without(d.images, i) })}>Remove</button></span>
                  {/* Of one that was saved without its background, nothing else is left. */}
                  {(shot || !img.cut) && <button class="btn small quiet" type="button" disabled={busy} aria-label={`${img.cut ? 'Use original' : 'Clear background'}: photo ${i + 1}`} onClick={() => turn(img)}>{turning === img.url ? 'Working' : img.cut ? 'Use original' : 'Clear background'}</button>}
                  {(shot || !img.cut) && <button class="btn small quiet" type="button" disabled={busy} aria-label={`Frame the item: photo ${i + 1}`} onClick={() => setFraming(img)}>Frame the item</button>}
                  {shot?.note && (img.cut || !shot.clear) && <small role="status">{shot.note}</small>}</li>
              );
            })}
            {soon && <li class="dk-soon"><div style={{ backgroundImage: `url(${soon})` }} /></li>}
            <li class="dk-add"><label onClick={warm}><input type="file" accept="image/*" multiple onChange={(e) => { const input = e.target as HTMLInputElement; add(input.files); input.value = ''; }} /><span>{uploading || 'Add photos'}</span></label></li>
          </ul>
          {!uploading && <Sharper photos={d.images} onBusy={setSharpening} onDone={(was, url) => { const shot = shots.current.get(was); if (shot) shots.current.set(url, shot); setD((now) => ({ ...now, images: now.images.map((x) => (x.url === was ? { ...x, url } : x)) })); }} />}
        </fieldset>
        <fieldset class="dk-film"><legend class="label">Video</legend>
          <p class="soft">It plays on the page of this product, next to the photos, without sound until somebody turns it on. Up to one minute: a longer one is cut there. Hold the phone upright.</p>
          {d.video_url && !filming && <video key={d.video_url} src={film.current?.url === d.video_url ? film.current.here : d.video_url} controls playsInline muted preload="metadata" aria-label="The video of this product" />}
          {film.current && film.current.url === d.video_url && film.current.notes.map((n) => <p class="soft" role="status" key={n}>{n}</p>)}
          {filming
            ? <p class="dk-making" role="status"><b>{filming}</b><button class="btn small quiet" type="button" onClick={() => stop.current?.abort()}>Stop</button></p>
            : <div class="dk-line"><label class="btn small quiet"><input class="sr" type="file" accept="video/*" disabled={busy} onChange={(e) => { const input = e.target as HTMLInputElement; addFilm(input.files?.[0]); input.value = ''; }} />{d.video_url ? 'Choose another video' : 'Add a video'}</label>
              {d.video_url && <button class="link" type="button" onClick={() => set({ video_url: null })}>Remove</button>}</div>}
        </fieldset>
        <section><h3>Stock and condition</h3>
        <div class="dk-3">
          {d.id === null && several
            ? <div class="field"><span>In stock</span><p class="dk-fixed"><b class="num">{counted}</b><button class="link" type="button" onClick={() => form.current?.querySelector<HTMLElement>('.dk-cells input')?.focus()}>Count each one</button></p></div>
            : phones
            ? <div class="field"><span>In stock</span><p class="dk-fixed"><b class="num">{phones.length}</b><span class="soft">from your ledger</span></p></div>
            : d.id === null
            ? <label class="field"><span>In stock</span><input type="number" min="0" inputMode="numeric" {...text('stock')} /></label>
            : <div class="field"><span>In stock</span><p class="dk-fixed"><b class="num">{data.products.find((p) => p.id === d.id)?.stock ?? d.stock}</b><button class="link" type="button" onClick={() => void recount()}>Change it</button></p></div>}
          <label class="field"><span>Running low at</span><input type="number" min="0" inputMode="numeric" {...text('low_stock_threshold')} /></label>
          <label class="field"><span>Where it lies (optional)</span><input {...text('place')} maxLength={40} placeholder="Drawer 3" /></label>
        </div>
        <TooFew d={d} set={set} />
        <div class="dk-3">
          <label class="field"><span>Condition</span><select value={d.condition} onChange={(e) => set({ condition: (e.target as HTMLSelectElement).value as Draft['condition'] })}><option value="new">New</option><option value="used">Pre-owned</option><option value="refurbished">Refurbished</option></select></label>
          <label class="field"><span>Category</span><select value={d.newCategory === undefined ? d.category_id ?? '' : 'new'} onChange={(e) => { const { value } = e.target as HTMLSelectElement; set(value === 'new' ? { newCategory: '' } : { category_id: Number(value) || null, newCategory: undefined }); }}><option value="">None</option>{data.categories.map((c) => <option value={c.id} key={c.id}>{c.name_en}</option>)}<option value="new">New category</option></select>
            {d.name_en.trim() && <span class="hint">{under ? `Customers find it under ${under}` : 'Without one, customers find it under More'}</span>}</label>
          <label class="field"><span>Brand</span><input {...text('brand')} maxLength={60} placeholder="Apple" /></label>
        </div>
        <div class="dk-3">
          <label class="field"><span>Short code</span><input {...text('code')} maxLength={12} autocapitalize="characters" autocomplete="off" spellcheck={false} placeholder={d.id === null ? 'Made from the name' : ''} /><span class="hint">Finds it in every search</span></label>
        </div>
        {d.newCategory !== undefined && <label class="field"><span>Name of the new category</span><input autofocus maxLength={60} placeholder="Samsung" value={d.newCategory} onInput={(e) => set({ newCategory: (e.target as HTMLInputElement).value })} /><span class="hint">It gets its own place in the shop</span></label>}
        </section>
        {!(used && phone) && <Codes d={d} set={set} products={data.products} label={saved && saved.code ? <button class="btn small quiet" type="button" onClick={() => setLabels(true)}>Print labels</button> : null} />}
        {used && (
          <section class="dk-proof" role="group" aria-labelledby="dk-proof-title"><h3 id="dk-proof-title">About this exact {phone ? 'phone' : 'item'}</h3>
            <p class="soft">These show in a box of their own on the page. A line you leave empty is left out.</p>
            {pieces > 1 && phone && <p class="notice">This product has {pieces} pieces, but each pre-owned phone has its own battery and marks. Give every phone a product of its own. "Make a copy" at the bottom saves you the typing.</p>}
            <div class="dk-half">{proofLabels.map((l) => (
              <div key={l}><label class="field"><span>{l}</span><input maxLength={120} placeholder={proofHelp[l]} value={proofValue(d, l)} onInput={(e) => setProof(l, (e.target as HTMLInputElement).value)} /></label>
                {l === 'Checked on' && proofValue(d, l) !== today() && <button class="link" type="button" onClick={() => setProof(l, today())}>Checked today</button>}</div>
            ))}</div>
            <Checked d={d} set={set} data={data} />
          </section>
        )}

        <fieldset><legend class="label">Details</legend>
          {d.specs.map((s, i) => !own(s.label) && <div class="dk-line dk-spec" key={i}><input aria-label="Detail" placeholder="Screen" value={s.label} onInput={(e) => set({ specs: at(d.specs, i, { label: (e.target as HTMLInputElement).value }) })} /><input aria-label={`Value of ${s.label || 'this detail'}`} placeholder={usualHelp(s.label.trim()) ?? '6.1 inch'} value={s.value} onInput={(e) => set({ specs: at(d.specs, i, { value: (e.target as HTMLInputElement).value }) })} /><button class="link" type="button" onClick={() => set({ specs: without(d.specs, i) })}>Remove</button></div>)}
          {phone && <UsualDetails d={d} set={set} />}
          <button class="btn small quiet" type="button" onClick={() => set({ specs: [...d.specs, { label: '', value: '' }] })}>Add a detail</button>
        </fieldset>
        {!phone && d.name_en.trim() && (
          <fieldset><legend class="label">{thing ? 'Is it made for an iPhone?' : 'Which iPhones does it fit?'}</legend>
            <div class="choices">{([...(thing ? [['unknown', 'No']] as const : []), ['all', thing ? 'For every iPhone' : 'Every iPhone'], ['some', thing ? 'Only for some' : 'Only some'], ...(thing ? [] : [['unknown', 'Not checked yet']] as const)] as const).map(([v, label]) => <label class="choice" key={v}><input type="radio" name="fit" checked={fit === v} onChange={() => { setFitSome(v === 'some'); set({ fits_all: v === 'all', ...(v === 'unknown' ? { fits: '' } : {}) }); }} /><span>{label}</span></label>)}</div>
            {fit === 'some' && <label class="field"><span>The models, with a comma between them</span><input {...text('fits')} placeholder="iPhone 17, iPhone 17 Pro" />{!thing && <span class="hint">For another phone, write that one: Samsung Galaxy S25</span>}</label>}
            {fit === 'unknown' && !thing && <p class="soft">The shop says that it does not know yet, and does not suggest it for an iPhone.</p>}
          </fieldset>
        )}
        <GoesWith d={d} set={set} products={data.products} />
        <section><h3>In the shop</h3>
        <div class="dk-toggles">{tick('active', 'Show in the shop')}{tick('featured', 'Show it before others')}{tick('best_seller', 'Best seller')}{tick('preorder', 'Pre-order')}{tick('price_on_request', 'Price on request')}</div>
        <Later d={d} set={set} gone={pieces === 0 && !phones} />
        </section>
        {d.id !== null && <PricesBefore id={d.id} />}
        {d.id !== null && <p class="dk-links dk-tail"><button class="btn small quiet" type="button" onClick={() => onCopy(d)}>Make a copy</button>{draft.active && saved?.photo && <button class="btn small quiet" type="button" onClick={() => setPosting(true)}>Picture to post</button>}{draft.active && <a class="btn small quiet" href={`/shop/${data.products.find((p) => p.id === d.id)?.slug}`} target="_blank" rel="noopener">See it in the shop</a>}{saved?.stock === 0 && !d.archived_at && <button class="btn small quiet" type="button" disabled={busy} onClick={() => archive(true)}>Put in the archive</button>}<button class="link dk-bad" type="button" onClick={erase}>Delete this product</button></p>}
        <footer>{message && <Note>{message}</Note>}<button class="btn lime" disabled={later || (busy && !making)}>{later ? filming ? 'Saves when the video is ready' : 'Saves when the photos are ready' : busy && !making ? 'Saving' : phones ? 'Put in the shop' : 'Save product'}</button></footer>
      </form>
      {posting && saved && <DeskPost product={saved} onClose={() => setPosting(false)} />}
      {labels && saved && <DeskLabels product={saved} onClose={() => setLabels(false)} />}
      {framing && <FrameWindow photo={shots.current.get(framing.url)?.source ?? ownAddress(framing.url)} onFrame={(f) => turn(framing, f)} onClose={() => setFraming(null)} />}
    </dialog>
  );
}

/** The barcodes on the boxes of a product. Scanning one finds it, sells it or receives it from then on. */
function Codes({ d, set, products, label }: { d: Draft; set(patch: Partial<Draft>): void; products: DeskProduct[]; label: ComponentChildren }) {
  const [open, setOpen] = useState(false);
  const [heard, setHeard] = useState<Heard | null>(null);
  const names = <T,>(list: T[], name: (x: T) => string) => { const all = list.map((x) => name(x).trim()).filter(Boolean); return all.length ? all : ['']; };
  const pieces = names(d.colors, (c) => c.name).flatMap((color) => names(d.sizes, (s) => s.size).map((storage) => ({ storage, color })));
  const add = (text: string) => {
    const code = cleanCode(text), other = productWith(products.filter((p) => p.id !== d.id), code)?.product;
    if (d.codes.some((c) => c.code === code)) return setHeard({ text: 'That one is on the list already.' });
    if (isImei(code)) return setHeard({ text: 'That is an IMEI. It belongs to one phone only. Scan the barcode next to it.', bad: true });
    if (code.length < 4) return setHeard({ text: 'That is too short for a barcode.', bad: true });
    if (other) return setHeard({ text: `That code is on ${other.name_en} already.`, bad: true });
    set({ codes: [...d.codes, { code, storage: '', color: '' }] });
    setOpen(false);
  };
  const change = (i: number, patch: Partial<Barcode>) => set({ codes: d.codes.map((c, n) => (n === i ? { ...c, ...patch } : c)) });
  return (
    <fieldset><legend class="label">Barcodes</legend>
      {!d.codes.length && <p class="soft">Scan the barcode on the box once. From then on, a scan finds this product, sells it or receives it.</p>}
      {d.codes.map((c, i) => <div class="dk-line dk-code" key={c.code}><span class="dk-digits">{c.code}</span>
        {pieces.length > 1 && <select aria-label={`Which one is ${c.code} on?`} value={pieces.some((x) => x.storage === c.storage && x.color === c.color) ? `${c.storage}|${c.color}` : ''} onChange={(e) => { const [storage = '', color = ''] = (e.target as HTMLSelectElement).value.split('|'); change(i, { storage, color }); }}><option value="">Any of them</option>{pieces.map((x) => <option key={`${x.storage}|${x.color}`} value={`${x.storage}|${x.color}`}>{pieceName(x)}</option>)}</select>}
        <button class="link" type="button" aria-label={`Remove ${c.code}`} onClick={() => set({ codes: d.codes.filter((_, n) => n !== i) })}>Remove</button></div>)}
      <p class="dk-links"><button class="btn small quiet" type="button" onClick={() => { setHeard(null); setOpen(true); }}>Scan a barcode</button>{label}</p>
      {open && <ScanWindow title="Scan the barcode" onClose={() => setOpen(false)}><Camera wanted="goods" heard={heard} onCode={add} /></ScanWindow>}
    </fieldset>
  );
}

/** A new category comes after the others. */
const nextCategory = (all: Part['data']['categories']) => ({ sort_order: Math.min(1000, Math.max(0, ...all.map((c) => c.sort_order)) + 1), active: true });

function Categories({ data, save }: Part) {
  const [problem, setProblem] = useState<string | null>(null);
  const [name, setName] = useState('');
  const change = async (patch: Record<string, unknown>) => {
    try { await save(patch); setProblem(null); say('Categories are saved'); } catch (e) { setProblem((e as SendError).message); }
  };
  return (
    <section class="dk-part"><p class="soft">iPhones, AirPods, cases and chargers sort themselves by name. Everything else, like Samsung phones, iPads or watches, goes in a category of your own. It gets its own place in the shop once a product is in it.</p>
      {problem && <Note>{problem}</Note>}
      <ul class="dk-cats">{data.categories.map((c) => {
        const used = data.products.filter((p) => p.category_id === c.id).length;
        return (
          <li key={c.id}><input aria-label={`Name of ${c.name_en}`} defaultValue={c.name_en} maxLength={60} onBlur={(e) => { const v = (e.target as HTMLInputElement).value.trim(); if (v && v !== c.name_en) void change({ type: 'category', id: c.id, name_en: v }); }} />
            <span class="soft">{used === 1 ? '1 product' : `${used} products`}</span>
            <label class="dk-check"><input type="checkbox" checked={c.active} onChange={() => void change({ type: 'category', id: c.id, active: !c.active })} />Show</label>
            <button class="link" type="button" aria-label={`Delete ${c.name_en}`} onClick={() => sure({ title: `Delete the category ${c.name_en}?`, text: used ? 'Its products stay in the shop, without a category.' : undefined, yes: 'Delete it' }, () => save({ type: 'category_delete', id: c.id }), `${c.name_en} is deleted`)}>Delete</button></li>
        );
      })}</ul>
      <form method="post" class="dk-addline" onSubmit={(e) => { e.preventDefault(); void change({ type: 'category', id: null, name_en: name, ...nextCategory(data.categories) }).then(() => setName('')); }}>
        <label class="field"><span>New category</span><input value={name} maxLength={60} placeholder="Watches" onInput={(e) => setName((e.target as HTMLInputElement).value)} /></label><button class="btn small" disabled={name.trim().length < 2}>Add category</button>
      </form>
    </section>
  );
}
