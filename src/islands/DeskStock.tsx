import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import { shopDay } from '~/lib/day';
import { money } from '~/lib/money';
import { listed, pieceName, unlisted } from '~/lib/pieces';
import { nameLedgerPhone } from '~/lib/ledger-names';
import type { Piece } from '~/lib/types';
import { aboutPhone, hasWords, phoneLink, Tone, waitingGroups } from './DeskLedger';
import { attempt, Empty, FindBox, Heads, say, sorted, Tabs, useMore, type Sort } from './desk-parts';
import { canOpen, find, isBack, isRef, linkTo, looseName, nameOf, readPick, runsLow, type Area, type DeskProduct, type Movement, type Part, type Screen } from './desk-types';
import { gridRows, PieceGrid, Shelf } from './Pieces';
import { chat, niceDate, niceTime, Note, useSubmit } from './ui';

type Reason = 'sold' | 'received' | 'returned' | 'damaged' | 'counted';
const reasons: [Reason, string, string][] = [
  ['sold', 'Sold at the counter', 'How many did you sell?'],
  ['received', 'Received', 'How many came in?'],
  ['returned', 'Customer returned it', 'How many came back?'],
  ['damaged', 'Broken or lost', 'How many are gone?'],
  ['counted', 'Counted the shelf', 'How many are really there?'],
];
const words: Record<string, string> = { added: 'Added to the shop', order: 'Online order', cancelled: 'Order cancelled', edited: 'Changed', ...Object.fromEntries(reasons.map(([r, name]) => [r, name])) };
/** Pieces that moved because a phone left the ledger, or came back to it. */
const whatHappened = (m: Movement) => (m.reason === 'ledger' ? (m.change < 0 ? 'Left your ledger' : 'Back in your ledger') : words[m.reason] ?? m.reason);
const views = [['', 'Everything'], ['low', 'Running low'], ['out', 'Sold out'], ['waiting', 'Someone waits'], ['part', 'A colour or size is gone'], ['loose', 'Not on the list']] as const;
const cols: [string, string][] = [['', ''], ['name', 'Product'], ['price', 'Price'], ['stock', 'In stock']];

export default function Stock({ data, save, go, place }: Screen) {
  const { show, pick } = place;
  const [sort, setSort] = useState<Sort>({ by: '', down: false });
  const [text, setText] = useState('');
  const [open, setOpen] = useState<{ product: DeskProduct; reason: Reason; piece?: Pick<Piece, 'storage' | 'color'> | null } | null>(null);
  const { products } = data;
  // The scanner says what to do with which product: "sell-12".
  useEffect(() => {
    const at = readPick(pick), product = at && products.find((p) => p.id === at.id);
    if (product) setOpen({ product, reason: at.what === 'sell' ? 'sold' : 'received', piece: at.piece });
  }, [place.n]);
  const close = () => { setOpen(null); if (readPick(pick)) go('Stock', show); };
  const owner = data.staff.role === 'owner';
  const waits = new Map<number, number>();
  for (const a of data.alerts) waits.set(a.product_id, (waits.get(a.product_id) ?? 0) + 1);

  const test: Record<string, (p: DeskProduct) => boolean> = { '': () => true, low: runsLow, out: (p) => p.stock === 0, waiting: (p) => waits.has(p.id),
    part: (p) => p.active && !p.preorder && p.stock > 0 && listed(p).some((x) => !x.stock), loose: (p) => unlisted(p).length > 0 };
  const book = show === 'book', view = show in test ? show : '';
  const found = sorted(find(products, text).filter(test[view]), sort, (p, by) => (by === 'name' ? nameOf(p) : by === 'price' ? Number(p.price) : p.stock));
  const part = useMore(found, [view, text, sort.by, sort.down].join('|'));
  // Phones that lie in the shop and have no price yet. They are in the ledger, and get into the book of the shop once customers can see them.
  const all = waitingGroups(data), waiting = view ? [] : all.filter(({ group }) => !text.trim() || group.some((f) => hasWords(f, text))), n = all.reduce((m, { group }) => m + group.length, 0);
  const sum = (worth: (p: DeskProduct, storage: string) => number) => products.reduce((n, p) => n + p.pieces.reduce((m, x) => m + worth(p, x.storage) * x.stock, 0), 0);
  // Two deliveries of the same thing can cost different amounts, so each size and colour has a cost of its own.
  const costs = products.reduce((n, p) => n + p.pieces.reduce((m, x) => m + Number(x.cost ?? 0) * x.stock, 0), 0);
  const noCost = products.filter((p) => p.pieces.some((x) => x.stock > 0 && x.cost == null)).length;

  if (!products.length && !n) return <Empty title="Nothing in stock yet" action={<a class="btn lime" href={linkTo('Products', '', 'add')}>Add a product</a>}>Add your first product, and every piece that comes in or goes out is written down here.</Empty>;
  return (
    <>
      <Tabs area="Stock" label="Show" at={book ? 'book' : view} items={[...views.filter(([v], i) => i < 4 || v === view || products.some(test[v])).map(([key, label]) => ({ key, label, n: products.filter(test[key]).length + (key ? 0 : n) })), { key: 'book', label: 'In and out' }]} />
      {book ? <Book data={data} first={pick} /> : <>
      <dl class="dk-figures">
        <div><dt>Pieces</dt><dd class="num">{(sum(() => 1) + n).toLocaleString('en-US')}<small>{[(products.length > 0 || !n) && (products.length === 1 ? '1 product' : `${products.length} products`), n > 0 && `${n} without a price yet`].filter(Boolean).join(', ')}</small></dd></div>
        {owner && <div><dt>What they cost you</dt><dd class="num">{noCost && !costs ? 'Not known' : money(costs)}<small>{noCost ? `${noCost} without a cost yet` : 'Every product has a cost'}</small></dd></div>}
        <div><dt>What they sell for</dt><dd class="num">{money(sum((p, size) => Number(p.storage_prices[size] ?? p.price)))}<small>At the prices now</small></dd></div>
      </dl>
      <div class="dk-find">
        <FindBox label="Find a product" placeholder="Name, short code or barcode" value={text} onValue={setText} />
        <button class="btn quiet" type="button" onClick={() => download(products, all, owner)}>Download the list</button>
      </div>
      {view === 'waiting' && data.alerts.length > 0 && <Waiting data={data} save={save} />}

      {found.length || waiting.length ? <><Heads class="dk-stock-cols" cols={cols} sort={sort} onSort={setSort} />
        <ul class="dk-stock">{part.rows.map((p) => (
          <li key={p.id}>
            {p.photo ? <img src={p.photo} alt="" loading="lazy" /> : <span class="dk-nopic">No photo</span>}
            <span class="dk-title"><b>{nameOf(p)}</b><small>{[p.code, !p.active && 'Not in the shop', waits.get(p.id) && `${waits.get(p.id)} waiting for it`].filter(Boolean).join(', ')}</small></span>
            <span class="dk-price num">{p.price_on_request ? 'On request' : money(Number(p.price))}</span>
            <span class="dk-count num" data-low={runsLow(p) || p.stock === 0 || undefined}><b>{p.stock}</b><small>{p.stock === 0 ? 'sold out' : runsLow(p) ? 'running low' : 'in stock'}</small></span>
            <span class="dk-links"><button class="btn small" type="button" disabled={p.stock === 0} aria-label={`Sell ${p.name_en}`} onClick={() => setOpen({ product: p, reason: 'sold' })}>Sell</button>{owner ? <a class="btn small quiet" href={linkTo('Buying', '', `add-${p.id}`)} aria-label={`Receive ${p.name_en}`}>Receive</a> : <button class="btn small quiet" type="button" aria-label={`Receive ${p.name_en}`} onClick={() => setOpen({ product: p, reason: 'received' })}>Receive</button>}<button class="link" type="button" aria-label={`Other change for ${p.name_en}`} onClick={() => setOpen({ product: p, reason: 'counted' })}>Other</button></span>
            <Shelf product={p} />
          </li>
        ))}{part.done && waiting.map(({ group, to }) => { const [f] = group, { name, color } = nameLedgerPhone(f); return (
          <li key={f.id}><Tone hex={color?.hex} />
            <span class="dk-title"><b>{name}{!f.is_new && ', pre-owned'}</b><small>{[aboutPhone(f), 'Not in the shop'].filter(Boolean).join('. ')}</small></span>
            <span class="dk-price num">No price yet</span>
            <span class="dk-count num"><b>{group.length}</b><small>in your ledger</small></span>
            <span class="dk-links"><a class="btn small quiet" href={to ? linkTo('Products', 'ledger') : linkTo(...phoneLink(f))} aria-label={to ? `Add ${name} to the shop` : `Add a price for ${name}`}>{to ? 'Add to the shop' : 'Add a price'}</a></span>
          </li>
        ); })}</ul>{part.more}</> : <p class="dk-none">{text ? 'Nothing matches that.' : 'Nothing here right now.'}</p>}
      </>}
      {open && <Move key={open.product.id} {...open} data={data} save={save} onClose={close} />}
    </>
  );
}

const keyOf = (x: Pick<Piece, 'storage' | 'color'>) => `${x.storage}|${x.color}`;

/** Whether this device writes sales at the counter in the ledger too. It keeps the last choice. */
const toLedger = { get: () => { try { return localStorage.getItem('dk-to-ledger') === 'yes'; } catch { return false; } }, set: (on: boolean) => { try { localStorage.setItem('dk-to-ledger', on ? 'yes' : 'no'); } catch { /* It is asked again next time. */ } } };

function Move({ product: p, reason: first, piece, data, save, onClose }: Part & { product: DeskProduct; reason: Reason; /** The one that was scanned. */ piece?: Pick<Piece, 'storage' | 'color'> | null; onClose(): void }) {
  const owner = data.staff.role === 'owner';
  const box = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState<Reason>(first);
  const [on, off] = useMemo(() => [listed(p), unlisted(p)], []);
  const all = [...on, ...off];
  // A delivery or a count is about the whole shelf, so it gets a number for every colour and size. The rest is about one of them.
  const several = all.length > 1 && (reason === 'received' || reason === 'counted');
  const choices = reason === 'sold' || reason === 'damaged' ? all.filter((x) => x.stock > 0) : all;
  const [which, setWhich] = useState(piece ? keyOf(piece) : '');
  const one = choices.length === 1 ? choices[0] : choices.find((x) => keyOf(x) === which);
  const there = one?.stock ?? 0;
  const [amount, setAmount] = useState(first === 'counted' ? String(p.stock) : '1');
  const [cells, setCells] = useState<Record<string, string>>(piece && first === 'received' ? { [keyOf(piece)]: '1' } : {});
  // The price of the size, until somebody types another one.
  const [typedPrice, setPrice] = useState<string | null>(null);
  const price = typedPrice ?? String(Number(p.storage_prices[one?.storage ?? ''] ?? p.price));
  const [ledger, setLedger] = useState(toLedger.get);
  const [note, setNote] = useState('');
  // One key for this window, so a second try after a lost connection is not counted twice.
  const key = useMemo(() => crypto.randomUUID(), []);
  const { busy, message, fields, form, run } = useSubmit();
  useLayoutEffect(() => box.current?.showModal(), []);

  const pick = (r: Reason) => {
    setReason(r);
    setCells({});
    setAmount(r === 'counted' ? String(p.stock) : amount === String(p.stock) ? '1' : amount);
  };
  const whole = (v: string) => (v.trim() && Number.isInteger(Number(v)) && Number(v) >= 0 ? Number(v) : null);
  const n = whole(amount);
  const typed = all.flatMap((x) => (cells[keyOf(x)]?.trim() ? [{ ...x, quantity: whole(cells[keyOf(x)]) }] : []));
  const before = several || !one ? p.stock : there;
  const after = several
    ? typed.reduce<number | null>((sum, x) => (sum === null || x.quantity === null ? null : sum + x.quantity - (reason === 'counted' ? x.stock : 0)), p.stock)
    : !one || n === null ? null : reason === 'counted' ? n : there + (reason === 'received' || reason === 'returned' ? n : -n);
  const paid = reason === 'sold' || reason === 'returned';
  // Money that came in or went out over the counter. Phones of the ledger are sold in the ledger itself.
  const canTell = !p.ledger && Boolean(data.ledger?.link?.allowed.includes(reason === 'sold' ? 'income' : 'expense')) && paid;
  const question = reasons.find(([r]) => r === reason)![2];
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    void run(async () => {
      const wrong = (field: string, text: string) => new SendError(text, 'check_fields', { [field]: text });
      const pieces = several ? typed.filter((x) => x.quantity !== 0 || reason === 'counted') : one ? [{ ...one, quantity: n }] : [];
      if (!several && !one) throw wrong('piece', 'Choose which one.');
      if (after === null) throw wrong(several ? 'pieces' : 'quantity', 'Enter how many.');
      if (!pieces.length) throw wrong('pieces', reason === 'counted' ? 'Enter what you counted.' : 'Enter how many came in.');
      if (!several && after < 0) throw wrong('quantity', `You only have ${there} in stock.`);
      await save({
        path: 'stock', key, product_id: p.id, reason, note, pieces: pieces.map(({ storage, color, quantity }) => ({ storage, color, quantity })),
        unit_price: paid && price.trim() ? Number(price) : null, ledger: canTell && ledger,
      });
      say(`${p.name_en}: stock is saved`);
      onClose();
    });
  };
  const named = (names: string[]) => names.map((name) => ({ id: name, name }));
  const rows = several ? [
    ...gridRows(named(p.storage_options), p.colors.map((c) => ({ id: c.name, ...c })), (storage, color) => on.find((x) => x.storage === storage && x.color === color)!.stock),
    // Nothing new comes in for these. They are only there to be counted.
    ...(reason === 'counted' ? off : []).map((x) => ({ id: `off ${keyOf(x)}`, name: looseName(p, x), cells: [{ key: keyOf(x), name: '', label: looseName(p, x), now: x.stock }] })),
  ] : [];
  return (
    <dialog class="dk-move" ref={box} onClose={onClose} aria-labelledby="dk-move-title">
      <form method="post" ref={form} noValidate onSubmit={submit}>
        <header><h2 id="dk-move-title">{nameOf(p)}</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></header>
        <fieldset><legend class="sr">What happened?</legend><div class="choices">{reasons.map(([r, label]) => <label class="choice" key={r}><input type="radio" name="reason" checked={reason === r} onChange={() => pick(r)} /><span>{label}</span></label>)}</div></fieldset>
        {p.ledger && !['received', 'returned'].includes(reason) && <p class="notice">Phones of your ledger are in this product. When you sell one of them, write it in the ledger, and it leaves the shop by itself.</p>}
        {!several && all.length > 1 && (
          <fieldset><legend class="label">Which one?</legend>
            {!choices.length && <p class="soft">There is nothing in stock.</p>}
            <div class="choices">{choices.map((x) => <label class="choice" key={keyOf(x)}><input type="radio" name="piece" checked={one === x} aria-invalid={fields.piece ? 'true' : undefined} onChange={() => setWhich(keyOf(x))} /><span>{off.includes(x) ? looseName(p, x) : pieceName(x)}<small class="num">{x.stock} in stock</small></span></label>)}</div>
            {fields.piece && <p class="error">{fields.piece}</p>}
          </fieldset>
        )}
        {several && (
          <fieldset><legend class="label">{question}</legend>
            {reason === 'counted' && <p class="soft">Fill in what you counted. What you leave empty stays as it is.</p>}
            <PieceGrid rows={rows} values={cells} wrong={Boolean(fields.pieces)} onValue={(k, v) => setCells({ ...cells, [k]: v })} />
            {fields.pieces && <p class="error">{fields.pieces}</p>}
          </fieldset>
        )}
        {!several && (
          <div class="dk-3">
            <label class="field"><span>{question}</span><input name="quantity" type="number" min="0" step="1" inputMode="numeric" value={amount} aria-invalid={fields.quantity ? 'true' : undefined} onInput={(e) => setAmount((e.target as HTMLInputElement).value)} />{fields.quantity && <span class="error">{fields.quantity}</span>}</label>
            {paid && <label class="field"><span>Price for one, in $</span><input name="unit_price" type="number" min="0" step="any" inputMode="decimal" value={price} onInput={(e) => setPrice((e.target as HTMLInputElement).value)} /></label>}
          </div>
        )}
        <label class="field"><span>Note (optional)</span><input name="note" maxLength={200} placeholder={paid ? 'IMEI, or who bought it' : reason === 'received' ? 'Supplier or IMEI' : 'What happened'} value={note} onInput={(e) => setNote((e.target as HTMLInputElement).value)} /></label>
        {owner && reason === 'received' && <p class="soft">To write down what it cost and who it is from, <a class="link" href={linkTo('Buying', '', `add-${p.id}`)}>use Buying</a>.</p>}
        {canTell && <label class="dk-check"><input type="checkbox" name="ledger" checked={ledger} onChange={(e) => { const on = (e.target as HTMLInputElement).checked; setLedger(on); toLedger.set(on); }} /><span>Write it in {owner ? 'my' : 'the'} ledger too</span></label>}
        {message && !Object.keys(fields).length && <Note>{message}</Note>}
        <footer><p class="dk-after num" aria-live="polite">{several || !one || all.length === 1 ? 'In stock' : pieceName(one)}: <b>{before}</b>{after !== null && after !== before && <> becomes <b data-low={after < 0 || undefined}>{after}</b></>}</p><button class="btn lime" disabled={busy}>{busy ? 'Saving' : 'Save'}</button></footer>
      </form>
    </dialog>
  );
}

/** Customers who asked to hear when something is back. */
function Waiting({ data, save }: Part) {
  const rows = data.alerts.map((a) => ({ ...a, name: [data.products.find((p) => p.id === a.product_id)?.name_en ?? 'A product', a.storage, a.color].filter(Boolean).join(', '), back: isBack(data.products, a) })).sort((a, b) => Number(b.back) - Number(a.back));
  return (
    <section class="dk-part"><h2>Waiting for a product</h2>
      <ul class="dk-people dk-waiting">{rows.map((a) => (
        <li key={a.id}><p><b>{a.name}</b><small>{a.back ? 'It is back in stock' : 'Not back yet'}</small></p><p>{a.phone}<small>Asked {niceDate(a.created_at)}</small></p>
          <p class="dk-links">{a.back && <a class="btn small" href={chat(a.phone, `Hello, this is iPhone World. The ${a.name} you asked about is back in stock.`)} target="_blank" rel="noopener">Tell them on WhatsApp</a>}<button class="btn small quiet" type="button" onClick={() => attempt(() => save({ type: 'alert_done', id: a.id }), 'Taken off the list')}>Done</button></p></li>
      ))}</ul>
    </section>
  );
}

/** The stock book: every piece in or out, who did it and why. */
function Book({ data, first }: { data: Part['data']; /** What to look for right away. */ first: string }) {
  const [rows, setRows] = useState<Movement[] | null>(null);
  const [text, setText] = useState(first);
  useEffect(() => { if (first) setText(first); }, [first]);
  const [problem, setProblem] = useState<string | null>(null);
  const [shown, setShown] = useState(20);
  useEffect(() => {
    let current = true;
    const t = setTimeout(() => send<Movement[]>(`staff/stock${text.trim() ? `?${new URLSearchParams({ q: text })}` : ''}`).then((r) => { if (current) { setRows(r); setProblem(null); } }, (e: SendError) => current && setProblem(e.message)), text ? 350 : 0);
    return () => { current = false; clearTimeout(t); };
  }, [text, data]);
  const place = (ref: string) => (ref.startsWith('BU') ? 'Buying' : 'Orders') as Area;
  return (
    <>
      <div class="dk-find"><label class="field"><span class="sr">Search in and out</span><input type="search" placeholder="Product, colour, IMEI, supplier or order" value={text} onInput={(e) => setText((e.target as HTMLInputElement).value)} /></label></div>
      {problem && <Note>{problem}</Note>}
      {rows && (rows.length ? (
        <div class="dk-scroll"><table class="dk-book"><thead><tr><th scope="col">When</th><th scope="col">Product</th><th scope="col">What</th><th scope="col">Pieces</th><th scope="col">Then in stock</th></tr></thead>
          <tbody>{rows.slice(0, shown).map((m) => <tr key={m.id}><td>{niceTime(m.created_at)}<small>{m.by_name ?? (m.reason === 'order' ? 'The website' : m.reason === 'ledger' ? 'By itself' : '')}</small></td><th scope="row">{m.product_name}<small>{pieceName({ storage: m.storage ?? '', color: m.color ?? '' })}</small></th><td>{whatHappened(m)}<small>{m.ref && (isRef(m.ref) && canOpen(place(m.ref), data) ? <a class="link" href={linkTo(place(m.ref), '', m.ref)}>{m.ref}</a> : m.ref)}{m.ref && (m.unit_price != null || m.note) && ', '}{[m.unit_price != null && `${money(Number(m.unit_price))} each`, m.note].filter(Boolean).join(', ')}</small></td><td class="num" data-in={m.change > 0 || undefined}>{m.change > 0 ? `+${m.change}` : m.change === 0 ? '0' : `−${-m.change}`}</td><td class="num">{m.stock_after}</td></tr>)}</tbody></table></div>
      ) : <p class="dk-none">{text ? 'Nothing matches that.' : 'Nothing yet. The next piece that comes in or goes out is written down here.'}</p>)}
      {rows && rows.length > shown && <p><button class="btn small quiet" type="button" onClick={() => setShown(shown + 40)}>Show more</button></p>}
    </>
  );
}

/** The stock as a file for Excel or Google Sheets. */
function download(products: DeskProduct[], waiting: ReturnType<typeof waitingGroups>, owner: boolean) {
  // A name that starts like a formula gets a quote in front, so a spreadsheet never runs it.
  const cell = (v: string | number | null) => `"${String(v ?? '').replace(/^[=+@-]/, "'$&").replaceAll('"', '""')}"`;
  const line = (p: DeskProduct, x: Piece, inShop: boolean) => {
    const cost = p.pieces.find((y) => y.storage === x.storage && y.color === x.color)?.cost ?? null;
    return [p.name_en, p.code, p.condition, x.storage, x.color, x.stock, Number(p.storage_prices[x.storage] ?? p.price), ...(owner ? [cost === null ? null : Number(cost), cost === null ? null : Number(cost) * x.stock] : []), inShop ? 'yes' : 'no'];
  };
  const lines = [['Product', 'Short code', 'Condition', 'Storage', 'Colour', 'In stock', 'Price', ...(owner ? ['Your cost', 'Worth at cost'] : []), 'In the shop'], ...products.flatMap((p) => [...listed(p).map((x) => line(p, x, p.active)), ...unlisted(p).map((x) => line(p, x, false))]),
    // Phones of the ledger lie in the shop too. They have no price yet, and their cost is in the ledger.
    ...waiting.map(({ group }) => { const [f] = group, { name, storage, color } = nameLedgerPhone(f); return [name, null, f.is_new ? 'new' : 'used', storage, color?.name ?? '', group.length, null, ...(owner ? [null, null] : []), 'no']; })];
  const url = URL.createObjectURL(new Blob([`\uFEFF${lines.map((l) => l.map(cell).join(',')).join('\r\n')}`], { type: 'text/csv' }));
  Object.assign(document.createElement('a'), { href: url, download: `iphone-world-stock-${shopDay()}.csv` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
