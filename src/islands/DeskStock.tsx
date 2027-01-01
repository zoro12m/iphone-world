import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import { shopDay } from '~/lib/day';
import { money } from '~/lib/money';
import { payName, payWays } from '~/lib/pay';
import { listed, pieceName, unlisted } from '~/lib/pieces';
import { nameLedgerPhone } from '~/lib/ledger-names';
import type { Piece } from '~/lib/types';
import { waitingGroups } from './DeskLedger';
import { answers, tellThem } from '~/lib/wishes';
import { attempt, say } from './desk-parts';
import { canOpen, isBack, isRef, linkTo, looseName, nameOf, type Area, type DeskProduct, type Movement, type Part } from './desk-types';
import { gridRows, PieceGrid } from './Pieces';
import { chat, niceDate, niceTime, Note, useSubmit } from './ui';

export type Reason = 'sold' | 'received' | 'returned' | 'damaged' | 'counted';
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
const keyOf = (x: Pick<Piece, 'storage' | 'color'>) => `${x.storage}|${x.color}`;

/** Whether this device writes sales at the counter in the ledger too. It keeps the last choice. */
const toLedger = { get: () => { try { return localStorage.getItem('dk-to-ledger') === 'yes'; } catch { return false; } }, set: (on: boolean) => { try { localStorage.setItem('dk-to-ledger', on ? 'yes' : 'no'); } catch { /* It is asked again next time. */ } } };

/** A window for pieces that go or come: sold, received, given back, broken, or counted. */
export function Move({ product: p, reason: first, piece, data, save, onClose }: Part & { product: DeskProduct; reason: Reason; /** The one that was scanned. */ piece?: Pick<Piece, 'storage' | 'color'> | null; onClose(): void }) {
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
  const [payHow, setPayHow] = useState('cash');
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
        unit_price: paid && price.trim() ? Number(price) : null, pay_how: paid ? payHow : null, ledger: canTell && ledger,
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
            {paid && <label class="field"><span>{reason === 'sold' ? 'How they paid' : 'How they got it back'}</span><select name="pay_how" value={payHow} onChange={(e) => setPayHow((e.target as HTMLSelectElement).value)}>{Object.entries(payWays).map(([k, name]) => <option key={k} value={k}>{name}</option>)}</select></label>}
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
export function Asked({ data, save }: Part) {
  const many = new Map<number, number>();
  for (const a of data.alerts) many.set(a.product_id, (many.get(a.product_id) ?? 0) + 1);
  const of = new Map(data.products.map((p) => [p.id, p]));
  // Who can hear good news today, then what most people wait for.
  const rows = data.alerts.map((a) => ({ ...a, name: [of.get(a.product_id)?.name_en ?? 'A product', a.storage, a.color].filter(Boolean).join(', '), back: isBack(data.products, a), many: many.get(a.product_id)! })).sort((a, b) => Number(b.back) - Number(a.back) || b.many - a.many || a.product_id - b.product_id || a.id - b.id);
  return (
    <section class="dk-part"><h2>Waiting for a product</h2>
      <ul class="dk-people dk-waiting">{rows.map((a) => (
        <li key={a.id}><p><b>{a.name}</b><small>{[a.back ? 'It is back in stock' : of.get(a.product_id)?.coming ? 'Not here yet' : 'Not back yet', a.many > 1 && `${a.many} people wait for it`].filter(Boolean).join(', ')}</small></p><p>{a.phone}<small>Asked {niceDate(a.created_at)}</small></p>
          <p class="dk-links">{a.back && <a class="btn small" href={chat(a.phone, `Hello, this is iPhone World. The ${a.name} you asked about is back in stock.`)} target="_blank" rel="noopener">Tell them on WhatsApp</a>}<button class="btn small quiet" type="button" onClick={() => attempt(() => save({ type: 'alert_done', id: a.id }), 'Taken off the list')}>Done</button></p></li>
      ))}</ul>
    </section>
  );
}

/** Who looks for a pre-owned iPhone, or for a lower price. Whoever the shop can answer today comes first, with the message ready. */
export function Wished({ data, save }: Part) {
  const rows = answers(data.wishes, data.products);
  return (
    <section class="dk-part"><h2>Looking for something</h2>
      <ul class="dk-people dk-waiting">{rows.map((a) => (
        <li key={a.wish.id}><p><b>{a.about}</b><small>{[a.wish.kind === 'price' ? a.wish.most !== null && `For less than ${money(Number(a.wish.most))}` : a.wish.most !== null ? `Up to ${money(Number(a.wish.most))}` : 'For any price',
          a.found.length ? `You have ${a.found.slice(0, 2).map((f) => `${a.wish.kind === 'price' ? 'it' : f.product.name_en} for ${money(f.price)}`).join(' and ')}` : a.wish.kind === 'price' ? 'It does not cost less yet' : 'Nothing like that here now'].filter(Boolean).join('. ')}</small></p><p>{a.wish.phone}<small>Asked {niceDate(a.wish.created_at)}</small></p>
          <p class="dk-links">{a.found.length > 0 && <a class="btn small" href={chat(a.wish.phone, tellThem(a, location.origin))} target="_blank" rel="noopener">Tell them on WhatsApp</a>}<button class="btn small quiet" type="button" aria-label={`Done: ${a.about}, ${a.wish.phone}`} onClick={() => attempt(() => save({ type: 'wish_done', id: a.wish.id }), 'Taken off the list')}>Done</button></p></li>
      ))}</ul>
    </section>
  );
}

/** How many pieces lie in the shop, and what they are worth. */
function Figures({ data, waiting }: { data: Part['data']; waiting: number }) {
  const { products } = data, n = waiting, owner = data.staff.role === 'owner';
  const sum = (worth: (p: DeskProduct, storage: string) => number) => products.reduce((all, p) => all + p.pieces.reduce((m, x) => m + worth(p, x.storage) * x.stock, 0), 0);
  // Two deliveries of the same thing can cost different amounts, so each size and colour has a cost of its own.
  const costs = products.reduce((all, p) => all + p.pieces.reduce((m, x) => m + Number(x.cost ?? 0) * x.stock, 0), 0);
  const noCost = products.filter((p) => p.pieces.some((x) => x.stock > 0 && x.cost == null)).length;
  return (
    <dl class="dk-figures">
      <div><dt>Pieces</dt><dd class="num">{(sum(() => 1) + n).toLocaleString('en-US')}<small>{[(products.length > 0 || !n) && (products.length === 1 ? '1 product' : `${products.length} products`), n > 0 && `${n} without a price yet`].filter(Boolean).join(', ')}</small></dd></div>
      {owner && <div><dt>What they cost you</dt><dd class="num">{noCost && !costs ? 'Not known' : money(costs)}<small>{noCost ? `${noCost} without a cost yet` : 'Every product has a cost'}</small></dd></div>}
      <div><dt>What they sell for</dt><dd class="num">{money(sum((p, size) => Number(p.storage_prices[size] ?? p.price)))}<small>At the prices now</small></dd></div>
    </dl>
  );
}

/** The stock book: every piece in or out, who did it and why. */
export function Book({ data, first }: { data: Part['data']; /** What to look for right away. */ first: string }) {
  const waiting = waitingGroups(data);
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
      <Figures data={data} waiting={waiting.reduce((n, { group }) => n + group.length, 0)} />
      <div class="dk-find"><label class="field"><span class="sr">Search in and out</span><input type="search" placeholder="Product, colour, IMEI, supplier or order" value={text} onInput={(e) => setText((e.target as HTMLInputElement).value)} /></label>
        <button class="btn quiet" type="button" onClick={() => download(data.products, waiting, data.staff.role === 'owner')}>Download the stock</button></div>
      {problem && <Note>{problem}</Note>}
      {rows && (rows.length ? (
        <div class="dk-scroll"><table class="dk-book"><thead><tr><th scope="col">When</th><th scope="col">Product</th><th scope="col">What</th><th scope="col">Pieces</th><th scope="col">Then in stock</th></tr></thead>
          <tbody>{rows.slice(0, shown).map((m) => <tr key={m.id}><td>{niceTime(m.created_at)}<small>{m.by_name ?? (m.reason === 'order' ? 'The website' : m.reason === 'ledger' ? 'By itself' : '')}</small></td><th scope="row">{m.product_name}<small>{pieceName({ storage: m.storage ?? '', color: m.color ?? '' })}</small></th><td>{whatHappened(m)}<small>{m.ref && (isRef(m.ref) && canOpen(place(m.ref), data) ? <a class="link" href={linkTo(place(m.ref), '', m.ref)}>{m.ref}</a> : m.ref)}{m.ref && (m.unit_price != null || m.note) && ', '}{[m.unit_price != null && `${money(Number(m.unit_price))} each`, m.pay_how && m.pay_how !== 'cash' && payName(m.pay_how), m.note].filter(Boolean).join(', ')}</small></td><td class="num" data-in={m.change > 0 || undefined}>{m.change > 0 ? `+${m.change}` : m.change === 0 ? '0' : `−${-m.change}`}</td><td class="num">{m.stock_after}</td></tr>)}</tbody></table></div>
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
