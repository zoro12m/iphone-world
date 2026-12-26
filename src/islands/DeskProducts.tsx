import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import { money } from '~/lib/money';
import { isPhone } from '~/lib/kind';
import { nameLedgerPhone } from '~/lib/ledger-names';
import { cleanCode, isImei, productWith, type Barcode } from '~/lib/codes';
import { count, listed, pieceName } from '~/lib/pieces';
import { proofLabels, proofValue, type ProofLabel } from '~/lib/proof';
import { plain, readyFor, readyIphones } from '~/lib/ready';
import { aboutPhone, FromLedger, ledgerWork, type Alike } from './DeskLedger';
import { ask, Empty, FindBox, Heads, say, sorted, sure, Tabs, unsaved, type Sort } from './desk-parts';
import { DeskLabels } from './DeskLabels';
import { Camera, ScanWindow, type Heard } from './DeskScan';
import { find, linkTo, runsLow, toFinish, type DeskProduct, type Go, type Part, type Screen } from './desk-types';
import { gridRows, PieceGrid } from './Pieces';
import { Note, useSubmit } from './ui';

/** Numbers stay text while they are typed. */
type Typed = 'price' | 'compare_at_price' | 'cost_price' | 'stock' | 'low_stock_threshold';
/**
 * Each line of sizes and colours has a number of its own, and remembers the name it was opened with. So another name for it is no new colour.
 * `typed` is one somebody writes in. It stays a field, also when it says the same as a button.
 */
interface Line { line: number; was?: string; typed?: true }
type Draft = Omit<DeskProduct, 'id' | 'slug' | 'pieces' | 'storage_options' | 'storage_prices' | 'colors' | 'compatible_models' | 'code' | Typed> & Record<Typed | 'code', string> & {
  id: number | null; sizes: (Line & { size: string; price: string })[]; colors: (Line & { name: string; hex: string })[]; fits: string;
  /** How many there are of each, for a new product: "line of the size|line of the colour". */
  counts: Record<string, string>;
};
let lines = 0;

export const blank: Draft = {
  id: null, code: '', codes: [], name_en: '', description_en: '', brand: '', category_id: null, price: '', compare_at_price: '', cost_price: '', stock: '1', low_stock_threshold: '2',
  active: true, featured: false, best_seller: false, preorder: false, arrives: '', price_on_request: false, condition: 'new', sizes: [], colors: [], images: [], specs: [], fits: '', fits_all: false, counts: {}, photo: null, ledger: false,
};
const typed = (v?: number | null) => (v == null ? '' : String(Number(v)));
const edit = (p: DeskProduct): Draft => {
  const { storage_options, storage_prices, compatible_models, slug: _slug, pieces: _pieces, ...rest } = p;
  return {
    ...rest, code: p.code ?? '', price: typed(p.price), compare_at_price: typed(p.compare_at_price), cost_price: typed(p.cost_price), stock: String(p.stock), low_stock_threshold: String(p.low_stock_threshold),
    sizes: storage_options.map((size) => ({ line: ++lines, was: size, size, price: typed(storage_prices[size] ?? null) })),
    colors: p.colors.map((c) => ({ ...c, line: ++lines, was: c.name })), fits: compatible_models.join(', '), counts: {},
  };
};

/** A phone of the ledger as a new product, or several that are the same. Staff look at it, and add the price and the photos. */
const fromLedger = (phones: Alike, products: DeskProduct[]): Draft => {
  const [f] = phones, { name, storage, color, battery } = nameLedgerPhone(f), used = !f.is_new;
  return {
    ...blank, name_en: name, brand: isPhone({ name_en: name }) ? 'Apple' : '', condition: used ? 'used' : 'new', price: typed(f.asking), stock: String(phones.length), ledger: true,
    // Where the shop keeps phones like this one. One pre-owned phone never runs low: it is there or it is gone.
    category_id: products.find((p) => isPhone(p) && (p.condition !== 'new') === used)?.category_id ?? null, low_stock_threshold: used ? '0' : blank.low_stock_threshold,
    sizes: storage ? [{ line: ++lines, size: storage, price: '' }] : [], colors: color ? [{ line: ++lines, name: color.name, hex: color.hex }] : [],
    specs: used && battery ? [{ label: 'Battery health' satisfies ProofLabel, value: battery }] : [],
  };
};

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
/** The picture is shown up to 600 pixels wide, twice as many on a sharp screen. Below this it looks blurry everywhere. */
const SMALLEST = 500;

/** Shrinks a phone photo to web size before it is sent, so uploads are quick and storage stays free. */
async function shrink(file: File): Promise<Blob> {
  const image = await createImageBitmap(file).catch(() => { throw new SendError('That file is not a photo we can read. Use a JPG or PNG.', 'photo'); });
  const side = Math.min(image.width, image.height);
  if (side < SMALLEST) throw new SendError(`That photo is only ${side} pixels on its short side, so it looks blurry in the shop. Choose one of ${SMALLEST} or more.`, 'photo');
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(image.width * scale), height: Math.round(image.height * scale) });
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', 0.84));
  if (!blob) throw new SendError('That photo could not be prepared. Try another one.', 'photo');
  return blob;
}

async function upload(file: File): Promise<string> {
  const photo = await shrink(file);
  const res = await fetch('/api/staff/photo', { method: 'POST', headers: { 'Content-Type': photo.type }, body: photo }).catch(() => null);
  const result = (await res?.json().catch(() => null)) as { url?: string; message?: string } | null;
  if (!res?.ok || !result?.url) throw new SendError(result?.message ?? 'The photo did not upload. Try again.', 'photo');
  return result.url;
}

/** What one piece leaves over, for the owner. Without a cost nobody knows. */
const earns = (p: DeskProduct) => (p.cost_price == null || p.price_on_request ? null : Number(p.price) - Number(p.cost_price));

export default function Products({ data, save, go, place }: Screen) {
  const { show, pick } = place;
  const [sort, setSort] = useState<Sort>({ by: '', down: false });
  const owner = data.staff.role === 'owner';
  const [text, setText] = useState('');
  const [category, setCategory] = useState('');
  const [open, setOpen] = useState<Draft | null>(null);
  /** The phones of the ledger that the open form puts in the shop. */
  const [putting, setPutting] = useState<Alike | null>(null);
  const [many, setMany] = useState<Alike[] | null>(null);
  // A link can open one product, or the form for a new one.
  useEffect(() => {
    const p = data.products.find((x) => String(x.id) === pick);
    // A barcode that nobody knows yet: "code-194253397168".
    if (pick === 'add') setOpen(blank); else if (pick.startsWith('code-')) setOpen({ ...blank, codes: [{ code: pick.slice(5), storage: '', color: '' }] }); else if (p) setOpen(edit(p));
  }, [place.n]);
  const close = () => { setOpen(null); setPutting(null); if (pick) go('Products', show); };
  const unfinished = data.products.filter((p) => p.active && toFinish(p, owner).length);
  const finish = show === 'finish';
  const named = new Map(data.categories.map((c) => [c.id, c.name_en]));
  const found = sorted((finish ? find(unfinished, text) : show === 'hidden' ? find(data.products, text).filter((p) => !p.active) : find(data.products, text)).filter((p) => !category || String(p.category_id) === category), sort,
    (p, by) => (by === 'name' ? p.name_en : by === 'category' ? named.get(p.category_id ?? 0) ?? null : by === 'stock' ? p.stock : by === 'earns' ? earns(p) : p.price_on_request ? null : Number(p.price)));
  const cols: [string, string][] = [['', ''], ['name', 'Product'], ['category', 'Category'], ['stock', 'In stock'], ['price', 'Price'], ...(owner ? [['earns', 'You earn'] as [string, string]] : [])];
  const editor = open && <Editor key={putting?.[0].id ?? open.id ?? 'new'} draft={open} phones={putting ?? undefined} data={data} save={save} go={go} onClose={close} onCopy={(d) => setOpen({ ...d, id: null, code: '', codes: [], name_en: `${d.name_en} copy`, stock: '0', counts: {}, active: false })} />;
  const work = ledgerWork(data);
  const tabs = <Tabs area="Products" label="Show" at={show} items={[{ key: '', label: 'Everything', n: data.products.length }, ...(finish || unfinished.length ? [{ key: 'finish', label: 'To finish', n: unfinished.length }] : []), ...(show === 'hidden' || data.products.some((p) => !p.active) ? [{ key: 'hidden', label: 'Hidden from the shop', n: data.products.filter((p) => !p.active).length }] : []), ...(data.ledger?.link?.lookedAt || show === 'ledger' ? [{ key: 'ledger', label: 'From your ledger', n: work.waiting.length }] : []), { key: 'categories', label: 'Categories' }]} />;
  if (show === 'categories') return <>{tabs}<Categories data={data} save={save} />{editor}</>;
  if (show === 'ledger') return <>{tabs}<FromLedger data={data} save={save} onEdit={(p) => setOpen(edit(p))} onMany={setMany} onPut={(phones) => { setPutting(phones); setOpen(fromLedger(phones, data.products)); }} />{editor}{many && <PutAll list={many} data={data} save={save} onClose={() => setMany(null)} />}</>;
  if (!data.products.length) return <>{tabs}<Empty title="No products yet" action={<p class="dk-links">{work.waiting.length > 0 && <a class="btn lime" href={linkTo('Products', 'ledger')}>See the phones in your ledger</a>}<button class={work.waiting.length ? 'btn quiet' : 'btn lime'} type="button" onClick={() => setOpen(blank)}>Add a product</button></p>}>Choose the iPhone, tap the sizes and colours you have, and type the price. It is in the shop as soon as you save it.</Empty>{editor}</>;
  const about = (p: DeskProduct) => [p.code, p.condition === 'used' && 'Pre-owned', p.condition === 'refurbished' && 'Refurbished', p.ledger && 'From your ledger', p.preorder && 'Pre-order', p.featured && 'On the home page', !p.active && 'Hidden from the shop'].filter(Boolean).join(', ');
  return (
    <>
      {tabs}
      <div class="dk-find">
        <FindBox label="Find a product" placeholder="Name, short code or barcode" value={text} onValue={setText} />
        {data.categories.length > 1 && <label class="field dk-short"><span class="sr">Category</span><select value={category} onChange={(e) => setCategory((e.target as HTMLSelectElement).value)}><option value="">Every category</option>{data.categories.map((c) => <option value={c.id} key={c.id}>{c.name_en}</option>)}</select></label>}
        <button class="btn lime" type="button" onClick={() => setOpen(blank)}>Add a product</button>
      </div>
      {found.length ? <Heads class="dk-product-cols" cols={cols} sort={sort} onSort={setSort} /> : <p class="dk-none">{finish && !text && !category ? 'Every product in the shop is complete.' : 'Nothing matches that.'}</p>}
      <ul class="dk-products" data-owner={owner || undefined}>
        {found.map((p) => (
          <li key={p.id}><button type="button" onClick={() => setOpen(edit(p))}>
            {p.photo ? <img src={p.photo} alt="" loading="lazy" /> : <span class="dk-nopic">No photo</span>}
            <span class="dk-title"><b>{p.name_en}</b><small>{about(p)}</small>{finish && <small class="dk-lacks">Missing: {toFinish(p, owner).join(', ')}</small>}</span>
            <span class="dk-cat">{named.get(p.category_id ?? 0) ?? ''}</span>
            <span class="dk-left-over num" data-low={runsLow(p) || p.stock === 0 || undefined}>{p.stock === 0 ? 'Sold out' : `${p.stock} in stock`}</span>
            <strong class="num">{p.price_on_request ? 'On request' : money(Number(p.price))}{p.compare_at_price != null && <s>{money(Number(p.compare_at_price))}</s>}</strong>
            {owner && <span class="dk-earns num">{earns(p) === null ? 'No cost yet' : money(earns(p)!)}</span>}
          </button></li>
        ))}
      </ul>
      {editor}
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
  const renamed = (list: Line[], name: (i: number) => string) => Object.fromEntries(list.flatMap((x, i) => (x.was && x.was !== name(i) ? [[x.was, name(i)]] : [])));
  return {
    name_en: d.name_en, code: d.code, ...(d.id === null || JSON.stringify(d.codes) !== JSON.stringify(was.codes) ? { codes } : {}), description_en: d.description_en, brand: d.brand, category_id: d.category_id, condition: d.condition,
    price: number(d.price, 'Enter a price.', d.price_on_request ? 0 : null), compare_at_price: optional(d.compare_at_price, 'Check the old price.'),
    // Every purchase has a cost of its own. Only one that is typed here goes over all pieces on the shelf.
    ...(owner && (d.id === null || d.cost_price !== was.cost_price) ? { cost_price: optional(d.cost_price, 'Check your cost.') } : {}),
    low_stock_threshold: whole(d.low_stock_threshold, 'Enter when it counts as running low.'),
    active: d.active, featured: d.featured, best_seller: d.best_seller, preorder: d.preorder, arrives: d.preorder ? d.arrives : '', price_on_request: d.price_on_request,
    storage_options: sizes.map((s) => s.size.trim()),
    storage_prices: Object.fromEntries(sizes.filter((s) => s.price.trim() !== '').map((s) => [s.size.trim(), number(s.price, `Check the price for ${s.size}.`)])),
    // A photo keeps its colour while that colour is on the list, also under another name.
    colors: colors.map(({ name, hex }) => ({ name: name.trim(), hex })), images: d.images.map((i) => ({ ...i, color: (colors.find((c) => c.name === i.color) ?? colors.find((c) => c.was === i.color))?.name.trim() ?? null })),
    specs: d.specs.filter((s) => s.label.trim() && s.value.trim()), compatible_models: fit === 'some' ? [...new Set(d.fits.split(',').map((m) => m.trim()).filter(Boolean))] : [], fits_all: fit === 'all',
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

/**
 * Several phones of the ledger at once. Everything but the price is known already: the model, the size, the colour and the battery come from the
 * ledger. Photos and details follow under To finish.
 */
function PutAll({ list, data, save, onClose }: { list: Alike[]; onClose(): void } & Part) {
  const box = useRef<HTMLDialogElement>(null);
  const { busy, message, form, run } = useSubmit();
  const [rows, setRows] = useState(() => list.map((group) => { const draft = fromLedger(group, data.products); return { group, draft, price: draft.price, on: draft.price !== '' }; }));
  const chosen = rows.filter((r) => r.on), n = chosen.reduce((sum, r) => sum + r.group.length, 0);
  const set = (i: number, patch: Partial<(typeof rows)[number]>) => setRows((now) => now.map((r, at) => (at === i ? { ...r, ...patch } : r)));
  useLayoutEffect(() => box.current?.showModal(), []);
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    void run(async () => {
      if (chosen.some((r) => !(Number(r.price) > 0))) throw new SendError('Type a price for every phone you ticked, or untick it.', 'form');
      const items = chosen.map(({ group, draft, price }) => ({ phones: group.map((f) => f.id), product: productOf({ ...draft, price }, { was: draft, owner: false, fit: 'unknown' }) }));
      // The Worker takes some at a time. What is in the shop already leaves the list here, so trying again sends only the rest.
      let put = 0;
      const missed: string[] = [];
      while (items.length) {
        const part = items.splice(0, 8);
        const done = await save<{ put: string[] }>({ path: 'ledger', type: 'many', items: part });
        for (const it of part) if (it.phones.every((id) => done.put.includes(id))) put += it.phones.length; else missed.push(it.product.name_en);
        setRows((now) => now.filter((r) => !part.some((it) => it.phones[0] === r.group[0].id)));
      }
      say(missed.length ? `Not in the shop yet: ${missed.join(', ')}. Your ledger changed in the meantime, so look at the list again.` : `${put} ${put === 1 ? 'phone is' : 'phones are'} in the shop`, missed.length > 0);
      onClose();
    });
  };
  return (
    <dialog class="dk-move dk-many" ref={box} onClose={onClose} aria-labelledby="dk-many-title">
      <form method="post" ref={form} noValidate onSubmit={submit}>
        <header><h2 id="dk-many-title">Put several in the shop</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></header>
        <p class="soft">Check the price of each one. The rest comes from your ledger, and you can add photos and details later.</p>
        <ul>{rows.map((r, i) => {
          const f = r.group[0], name = `${r.group.length > 1 ? `${r.group.length} × ` : ''}${r.draft.name_en}`;
          return <li key={f.id}>
            <label class="dk-check"><input type="checkbox" checked={r.on} onChange={() => set(i, { on: !r.on })} /><span><b>{name}</b><small>{[f.is_new ? 'New' : 'Pre-owned', aboutPhone(f)].filter(Boolean).join(', ')}</small>{!f.is_new && f.imei && <small>IMEI {f.imei}</small>}</span></label>
            <label class="field"><span class="sr">Price of {name} in $</span><input type="number" min="0" step="any" inputMode="decimal" placeholder="Price" value={r.price} onInput={(e) => { const price = (e.target as HTMLInputElement).value; set(i, { price, on: price !== '' }); }} /></label>
          </li>;
        })}</ul>
        {message && <Note>{message}</Note>}
        <footer><p class="dk-after num" aria-live="polite">{n === 1 ? '1 phone' : `${n} phones`}</p><button class="btn lime" disabled={busy || !n}>{busy ? 'Saving' : 'Put in the shop'}</button></footer>
      </form>
    </dialog>
  );
}

function Editor({ draft, phones, data, save, go, onClose, onCopy }: { draft: Draft; phones?: Alike; onClose(): void; onCopy(d: Draft): void; go: Go } & Part) {
  const [d, setD] = useState(draft);
  const [uploading, setUploading] = useState(0);
  const [fitSome, setFitSome] = useState(false);
  const [labels, setLabels] = useState(false);
  const box = useRef<HTMLDialogElement>(null);
  const { busy, message, form, run } = useSubmit();
  const owner = data.staff.role === 'owner';
  /** A phone from the ledger is one size in one colour, so tapping another one takes the place of the first. */
  const one = Boolean(phones);
  useLayoutEffect(() => box.current?.showModal(), []);
  const set = (patch: Partial<Draft>) => setD((now) => ({ ...now, ...patch }));
  const text = (key: Typed | 'name_en' | 'brand' | 'fits' | 'code') => ({ value: d[key], onInput: (e: Event) => set({ [key]: (e.target as HTMLInputElement).value }) });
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
  const fit = d.fits_all ? 'all' : d.fits.trim() || fitSome ? 'some' : 'unknown';
  const leave = async () => { if (!changed || await ask(unsaved)) box.current?.close(); };

  const add = (files: FileList | null) => void run(async () => {
    for (const file of [...(files ?? [])]) {
      setUploading((n) => n + 1);
      try {
        const url = await upload(file);
        setD((now) => ({ ...now, images: [...now.images, { url, color: null }] }));
      } finally {
        setUploading((n) => n - 1);
      }
    }
  });

  /** The products there were before a new one was sent and nobody answered. */
  const unsure = useRef<Set<number> | null>(null);
  const submit = async (e: SubmitEvent) => {
    e.preventDefault();
    // Sizes and colours are quick to tap, so the numbers are quick to forget.
    if (d.id === null && several && !counted && d.active && !d.preorder && !await ask({ title: 'You have not said how many you have', text: 'Without a number for each size and colour, the shop shows this product as sold out.', yes: 'Save it as sold out', no: 'Go back and count' })) return;
    void run(async () => {
      const product = productOf(d, { was: draft, owner, fit });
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
    void ask({ title: `Delete ${draft.name_en} for good?`, text: 'Old orders keep its name. To take it off the shop for a while, untick "Show in the shop" instead.', yes: 'Delete it' }).then((yes) => {
      if (yes) void run(async () => { await save({ type: 'product_delete', id: d.id }); say(`${draft.name_en} is deleted`); onClose(); });
    });
  };

  return (
    <dialog class="dk-edit" ref={box} data-dirty={changed || undefined} onClose={onClose} onCancel={(e) => { if (changed && e.target === box.current) { e.preventDefault(); void leave(); } }} aria-label={phones ? 'Put in the shop' : d.id ? `Edit ${draft.name_en}` : 'Add a product'}>
      <form method="post" onSubmit={submit} ref={form} noValidate>
        <header><h2>{phones ? 'Put in the shop' : d.id ? draft.name_en : 'Add a product'}</h2><button class="btn small quiet" type="button" onClick={() => void leave()}>Close</button></header>
        <section>
        {phones && <p class="dk-from">Your ledger says <b>{[phones[0].name, phones[0].storage, phones[0].color, phones[0].battery && `battery ${nameLedgerPhone(phones[0]).battery || phones[0].battery}`].filter(Boolean).join(', ')}</b><small>{phones.map((f) => f.imei).filter(Boolean).map((x) => `IMEI ${x}`).join(', ')}</small></p>}
        {d.id === null && <label class="field"><span>Which iPhone is it?</span><select autofocus value={ready?.name ?? ''} onChange={(e) => choose((e.target as HTMLSelectElement).value)}><option value="">Choose an iPhone, or type a name below</option>{readyIphones.map((r) => <option key={r.name}>{r.name}</option>)}</select></label>}
        <label class="field"><span>Name</span><input {...text('name_en')} maxLength={120} placeholder="iPhone 17 Pro" /></label>
        <div class="dk-3">
          <label class="field"><span>Price in $</span><input type="number" min="0" step="any" inputMode="decimal" {...text('price')} /></label>
          <label class="field"><span>Old price, if it is reduced</span><input type="number" min="0" step="any" inputMode="decimal" {...text('compare_at_price')} /></label>
          {owner && <label class="field"><span>Your cost (private)</span><input type="number" min="0" step="any" inputMode="decimal" {...text('cost_price')} />{d.id !== null && d.cost_price !== draft.cost_price && <span class="hint">For all {draft.stock} pieces you have</span>}</label>}
        </div>
        <label class="field"><span>Short description</span><textarea maxLength={2000} value={d.description_en} onInput={(e) => set({ description_en: (e.target as HTMLTextAreaElement).value })} /></label></section>
        <fieldset><legend class="label">Storage sizes</legend>
          {ready && <Taps one={one} what={one ? 'size' : 'sizes'} all={ready.sizes.map((name) => ({ name }))} has={d.sizes.map((s) => s.size)} onFlip={(size) => set({ sizes: one ? [{ line: ++lines, size, price: '' }] : flip(d.sizes, (s) => s.size, ready.sizes, size, draft.sizes, { line: ++lines, size, price: '' }) })} />}
          {d.sizes.map((s, i) => (known(ready?.sizes, s, s.size) ? (d.sizes.length > 1 || s.price) && <div class="dk-line dk-known" key={s.line}><b>{s.size}</b>{sizePrice(s, i)}</div> : <div class="dk-line" key={s.line}><input aria-label="Size" placeholder="256GB" value={s.size} onInput={(e) => set({ sizes: at(d.sizes, i, { size: (e.target as HTMLInputElement).value, typed: true }) })} />{sizePrice(s, i)}<button class="link" type="button" onClick={() => set({ sizes: without(d.sizes, i) })}>Remove</button></div>))}
          {!(one && d.sizes.length) && <button class="btn small quiet" type="button" onClick={() => set({ sizes: [...d.sizes, { line: ++lines, size: '', price: '', typed: true }] })}>Add a size</button>}
        </fieldset>
        <fieldset><legend class="label">Colours</legend>
          {ready && <Taps one={one} what={one ? 'colour' : 'colours'} all={ready.colours} has={d.colors.map((c) => c.name)} onFlip={(name) => set({ colors: one ? [{ line: ++lines, name, hex: ready.colours.find((c) => c.name === name)!.hex }] : flip(d.colors, (c) => c.name, tones!, name, draft.colors, { line: ++lines, name, hex: ready.colours.find((c) => c.name === name)!.hex }) })} />}
          {d.colors.map((c, i) => !known(tones, c, c.name) && <div class="dk-line" key={c.line}><input aria-label="Colour name" placeholder="Black" value={c.name} onInput={(e) => set({ colors: at(d.colors, i, { name: (e.target as HTMLInputElement).value, typed: true }) })} /><input aria-label={`Shade of ${c.name || 'this colour'}`} type="color" value={c.hex} onInput={(e) => set({ colors: at(d.colors, i, { hex: (e.target as HTMLInputElement).value }) })} /><button class="link" type="button" onClick={() => set({ colors: without(d.colors, i) })}>Remove</button></div>)}
          {!(one && d.colors.length) && <button class="btn small quiet" type="button" onClick={() => set({ colors: [...d.colors, { line: ++lines, name: '', hex: '#1c1c1c', typed: true }] })}>Add a colour</button>}
        </fieldset>
        {d.id === null && several && <fieldset><legend class="label">How many of each do you have?</legend><PieceGrid rows={rows} values={d.counts} onValue={(k, v) => set({ counts: { ...d.counts, [k]: v } })} /></fieldset>}
        {lost > 0 && <p class="notice">{lost === 1 ? '1 piece in stock is' : `${lost} pieces in stock are`} not of a size and colour on this list. After you save, the shop does not sell {lost === 1 ? 'it' : 'them'} until you say under Stock which {lost === 1 ? 'one it is' : 'ones they are'}.</p>}
        <fieldset><legend class="label">Photos</legend>
          {!d.images.length && d.photo && <p class="soft">The shop shows a picture of this model from a free photo library until you add your own.</p>}
          <ul class="dk-photos">
            {d.images.map((img, i) => (
              <li key={img.url}><img src={img.url} alt={`Photo ${i + 1}`} />
                {d.colors.length > 0 && <label><span class="sr">Colour in photo {i + 1}</span><select value={img.color ?? ''} onChange={(e) => set({ images: at(d.images, i, { color: (e.target as HTMLSelectElement).value || null }) })}><option value="">Any colour</option>{d.colors.map((c) => <option key={c.name}>{c.name}</option>)}</select></label>}
                <span>{i > 0 ? <button class="link" type="button" onClick={() => set({ images: [img, ...without(d.images, i)] })}>Make first</button> : <b>First</b>}<button class="link" type="button" onClick={() => set({ images: without(d.images, i) })}>Remove</button></span></li>
            ))}
            <li class="dk-add"><label><input type="file" accept="image/*" multiple onChange={(e) => { const input = e.target as HTMLInputElement; add(input.files); input.value = ''; }} /><span>{uploading ? 'Uploading' : 'Add photos'}</span></label></li>
          </ul>
        </fieldset>
        <section><h3>Stock and condition</h3>
        <div class="dk-3">
          {d.id === null && several
            ? <div class="field"><span>In stock</span><p class="dk-fixed"><b class="num">{counted}</b><button class="link" type="button" onClick={() => form.current?.querySelector<HTMLElement>('.dk-cells input')?.focus()}>Count each one</button></p></div>
            : phones
            ? <div class="field"><span>In stock</span><p class="dk-fixed"><b class="num">{phones.length}</b><span class="soft">from your ledger</span></p></div>
            : d.id === null
            ? <label class="field"><span>In stock</span><input type="number" min="0" inputMode="numeric" {...text('stock')} /></label>
            : <div class="field"><span>In stock</span><p class="dk-fixed"><b class="num">{data.products.find((p) => p.id === d.id)?.stock ?? d.stock}</b><button class="link" type="button" onClick={() => { box.current?.close(); go('Stock'); }}>Change it in Stock</button></p></div>}
          <label class="field"><span>Running low at</span><input type="number" min="0" inputMode="numeric" {...text('low_stock_threshold')} /></label>
          <label class="field"><span>Condition</span><select value={d.condition} onChange={(e) => set({ condition: (e.target as HTMLSelectElement).value as Draft['condition'] })}><option value="new">New</option><option value="used">Pre-owned</option><option value="refurbished">Refurbished</option></select></label>
        </div>
        <div class="dk-3">
          <label class="field"><span>Category</span><select value={d.category_id ?? ''} onChange={(e) => set({ category_id: Number((e.target as HTMLSelectElement).value) || null })}><option value="">None</option>{data.categories.map((c) => <option value={c.id} key={c.id}>{c.name_en}</option>)}</select></label>
          <label class="field"><span>Brand</span><input {...text('brand')} maxLength={60} placeholder="Apple" /></label>
          <label class="field"><span>Short code</span><input {...text('code')} maxLength={12} autocapitalize="characters" autocomplete="off" spellcheck={false} placeholder={d.id === null ? 'Made from the name' : ''} /><span class="hint">Finds it in every search</span></label>
        </div></section>
        {!(used && phone) && <Codes d={d} set={set} products={data.products} label={saved && saved.code ? <button class="btn small quiet" type="button" onClick={() => setLabels(true)}>Print labels</button> : null} />}
        {used && (
          <section class="dk-proof" role="group" aria-labelledby="dk-proof-title"><h3 id="dk-proof-title">About this exact {phone ? 'phone' : 'item'}</h3>
            <p class="soft">These show in a box of their own on the page. A line you leave empty is left out.</p>
            {pieces > 1 && phone && <p class="notice">This product has {pieces} pieces, but each pre-owned phone has its own battery and marks. Give every phone a product of its own. "Make a copy" at the bottom saves you the typing.</p>}
            <div class="dk-half">{proofLabels.map((l) => (
              <div key={l}><label class="field"><span>{l}</span><input maxLength={120} placeholder={proofHelp[l]} value={proofValue(d, l)} onInput={(e) => setProof(l, (e.target as HTMLInputElement).value)} /></label>
                {l === 'Checked on' && proofValue(d, l) !== today() && <button class="link" type="button" onClick={() => setProof(l, today())}>Checked today</button>}</div>
            ))}</div>
          </section>
        )}

        <fieldset><legend class="label">Details</legend>
          {d.specs.map((s, i) => !own(s.label) && <div class="dk-line dk-spec" key={i}><input aria-label="Detail" placeholder="Screen" value={s.label} onInput={(e) => set({ specs: at(d.specs, i, { label: (e.target as HTMLInputElement).value }) })} /><input aria-label={`Value of ${s.label || 'this detail'}`} placeholder="6.1 inch" value={s.value} onInput={(e) => set({ specs: at(d.specs, i, { value: (e.target as HTMLInputElement).value }) })} /><button class="link" type="button" onClick={() => set({ specs: without(d.specs, i) })}>Remove</button></div>)}
          <button class="btn small quiet" type="button" onClick={() => set({ specs: [...d.specs, { label: '', value: '' }] })}>Add a detail</button>
        </fieldset>
        {!phone && (
          <fieldset><legend class="label">Which iPhones does it fit?</legend>
            <div class="choices">{([['all', 'Every iPhone'], ['some', 'Only some'], ['unknown', 'Not checked yet']] as const).map(([v, label]) => <label class="choice" key={v}><input type="radio" name="fit" checked={fit === v} onChange={() => { setFitSome(v === 'some'); set({ fits_all: v === 'all', ...(v === 'unknown' ? { fits: '' } : {}) }); }} /><span>{label}</span></label>)}</div>
            {fit === 'some' && <label class="field"><span>The models, with a comma between them</span><input {...text('fits')} placeholder="iPhone 17, iPhone 17 Pro" /></label>}
            {fit === 'unknown' && <p class="soft">The shop says that it does not know yet, and does not suggest it for an iPhone.</p>}
          </fieldset>
        )}
        <section><h3>In the shop</h3>
        <div class="dk-toggles">{tick('active', 'Show in the shop')}{tick('featured', 'Feature on the home page')}{tick('best_seller', 'Best seller')}{tick('preorder', 'Pre-order')}{tick('price_on_request', 'Price on request')}</div>
        {d.preorder && <label class="field"><span>When does it arrive? (optional)</span><input maxLength={60} placeholder="End of January" value={d.arrives} onInput={(e) => set({ arrives: (e.target as HTMLInputElement).value })} /><span class="hint">Customers read this before they order. Leave it empty if you do not know.</span></label>}
        </section>
        {d.id !== null && <p class="dk-links dk-tail"><button class="btn small quiet" type="button" onClick={() => onCopy(d)}>Make a copy</button>{draft.active && <a class="btn small quiet" href={`/shop/${data.products.find((p) => p.id === d.id)?.slug}`} target="_blank" rel="noopener">See it in the shop</a>}<button class="link dk-bad" type="button" onClick={erase}>Delete this product</button></p>}
        <footer>{message && <Note>{message}</Note>}<button class="btn lime" disabled={busy || uploading > 0}>{busy ? 'Saving' : phones ? 'Put in the shop' : 'Save product'}</button></footer>
      </form>
      {labels && saved && <DeskLabels product={saved} onClose={() => setLabels(false)} />}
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

function Categories({ data, save }: Part) {
  const [problem, setProblem] = useState<string | null>(null);
  const [name, setName] = useState('');
  const change = async (patch: Record<string, unknown>) => {
    try { await save(patch); setProblem(null); say('Categories are saved'); } catch (e) { setProblem((e as SendError).message); }
  };
  return (
    <section class="dk-part"><p class="soft">Cases, chargers and phones sort themselves by name. A category of your own gets its own tab in the shop once a product is in it.</p>
      {problem && <Note>{problem}</Note>}
      <ul class="dk-cats">{data.categories.map((c) => {
        const used = data.products.filter((p) => p.category_id === c.id).length;
        return (
          <li key={c.id}><input aria-label={`Name of ${c.name_en}`} defaultValue={c.name_en} maxLength={60} onBlur={(e) => { const v = (e.target as HTMLInputElement).value.trim(); if (v && v !== c.name_en) void change({ type: 'category', ...c, name_en: v }); }} />
            <span class="soft">{used === 1 ? '1 product' : `${used} products`}</span>
            <label class="dk-check"><input type="checkbox" checked={c.active} onChange={() => void change({ type: 'category', ...c, active: !c.active })} />Show</label>
            <button class="link" type="button" aria-label={`Delete ${c.name_en}`} onClick={() => sure({ title: `Delete the category ${c.name_en}?`, text: used ? 'Its products stay in the shop, without a category.' : undefined, yes: 'Delete it' }, () => save({ type: 'category_delete', id: c.id }), `${c.name_en} is deleted`)}>Delete</button></li>
        );
      })}</ul>
      <form method="post" class="dk-addline" onSubmit={(e) => { e.preventDefault(); void change({ type: 'category', id: null, name_en: name, sort_order: Math.min(1000, Math.max(0, ...data.categories.map((c) => c.sort_order)) + 1), active: true }).then(() => setName('')); }}>
        <label class="field"><span>New category</span><input value={name} maxLength={60} placeholder="Watches" onInput={(e) => setName((e.target as HTMLInputElement).value)} /></label><button class="btn small" disabled={name.trim().length < 2}>Add category</button>
      </form>
    </section>
  );
}
