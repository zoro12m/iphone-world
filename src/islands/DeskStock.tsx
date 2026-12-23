import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import { money } from '~/lib/money';
import { nameOf, runsLow, type DeskProduct, type Go, type Movement, type Part } from './desk-types';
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
const views = [['', 'Everything'], ['low', 'Running low'], ['out', 'Sold out'], ['waiting', 'Someone waits']] as const;

export default function Stock({ data, save, show, go }: Part & { show: string; go: Go }) {
  const [text, setText] = useState('');
  const [open, setOpen] = useState<{ product: DeskProduct; reason: Reason } | null>(null);
  const { products } = data;
  const waits = new Map<number, number>();
  for (const a of data.alerts) waits.set(a.product_id, (waits.get(a.product_id) ?? 0) + 1);

  const test: Record<string, (p: DeskProduct) => boolean> = { '': () => true, low: runsLow, out: (p) => p.stock === 0, waiting: (p) => waits.has(p.id) };
  const view = show in test ? show : '';
  const found = products.filter((p) => test[view](p) && nameOf(p).toLowerCase().includes(text.toLowerCase().trim()));
  const sum = (worth: (p: DeskProduct) => number) => products.reduce((n, p) => n + worth(p) * p.stock, 0);
  const noCost = products.filter((p) => p.cost_price == null && p.stock > 0).length;

  if (!products.length) return <><p class="soft">Nothing in stock yet. Add your first product, and every piece that comes in or goes out is written down here.</p><p><button class="btn lime" type="button" onClick={() => go('Products')}>Add a product</button></p></>;
  return (
    <>
      <dl class="dk-figures">
        <div><dt>Pieces</dt><dd class="num">{sum(() => 1).toLocaleString('en-US')}<small>{products.length === 1 ? '1 product' : `${products.length} products`}</small></dd></div>
        <div><dt>What they cost you</dt><dd class="num">{money(sum((p) => Number(p.cost_price ?? 0)))}<small>{noCost ? `${noCost} without a cost yet` : 'Every product has a cost'}</small></dd></div>
        <div><dt>What they sell for</dt><dd class="num">{money(sum((p) => Number(p.price)))}<small>At the prices now</small></dd></div>
      </dl>

      <div class="dk-find">
        <label class="field"><span class="sr">Find a product</span><input type="search" placeholder="Find a product" value={text} onInput={(e) => setText((e.target as HTMLInputElement).value)} /></label>
        <button class="btn quiet" type="button" onClick={() => download(products)}>Download the list</button>
      </div>
      <div class="dk-seg" role="group" aria-label="Show">{views.map(([v, label]) => <button key={v} type="button" aria-pressed={v === view ? 'true' : 'false'} onClick={() => go('Stock', v)}>{label} <span class="num">{products.filter(test[v]).length}</span></button>)}</div>

      {found.length ? (
        <ul class="dk-stock">{found.map((p) => (
          <li key={p.id}>
            {p.photo ? <img src={p.photo} alt="" loading="lazy" /> : <span class="dk-nopic">No photo</span>}
            <span class="dk-title"><b>{nameOf(p)}</b><small>{[money(Number(p.price)), !p.active && 'not in the shop', waits.get(p.id) && `${waits.get(p.id)} waiting for it`].filter(Boolean).join(', ')}</small></span>
            <span class="dk-count num" data-low={runsLow(p) || p.stock === 0 || undefined}><b>{p.stock}</b><small>{p.stock === 0 ? 'sold out' : runsLow(p) ? 'running low' : 'in stock'}</small></span>
            <span class="dk-links"><button class="btn small" type="button" disabled={p.stock === 0} aria-label={`Sell ${p.name_en}`} onClick={() => setOpen({ product: p, reason: 'sold' })}>Sell</button><button class="btn small quiet" type="button" aria-label={`Receive ${p.name_en}`} onClick={() => setOpen({ product: p, reason: 'received' })}>Receive</button><button class="link" type="button" aria-label={`Other change for ${p.name_en}`} onClick={() => setOpen({ product: p, reason: 'counted' })}>Other</button></span>
          </li>
        ))}</ul>
      ) : <p class="soft">{text ? 'Nothing matches that.' : 'Nothing here right now.'}</p>}

      {data.alerts.length > 0 && <Waiting data={data} save={save} />}
      <Book refresh={data} />
      {open && <Move key={open.product.id} {...open} save={save} onClose={() => setOpen(null)} />}
    </>
  );
}

function Move({ product: p, reason: first, save, onClose }: { product: DeskProduct; reason: Reason; save: Part['save']; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState<Reason>(first);
  const [amount, setAmount] = useState(first === 'counted' ? String(p.stock) : '1');
  const [size, setSize] = useState(p.storage_options.length === 1 ? p.storage_options[0] : '');
  const [color, setColor] = useState(p.colors.length === 1 ? p.colors[0].name : '');
  const [price, setPrice] = useState(String(Number(p.storage_prices[size] ?? p.price)));
  const [cost, setCost] = useState(p.cost_price == null ? '' : String(Number(p.cost_price)));
  const [note, setNote] = useState('');
  // One key for this window, so a second try after a lost connection is not counted twice.
  const key = useMemo(() => crypto.randomUUID(), []);
  const { busy, message, fields, form, run } = useSubmit();
  useEffect(() => box.current?.showModal(), []);

  const pick = (r: Reason) => {
    setReason(r);
    setAmount(r === 'counted' ? String(p.stock) : amount === String(p.stock) ? '1' : amount);
  };
  const n = Number(amount);
  const after = !amount.trim() || !Number.isInteger(n) || n < 0 ? null : reason === 'counted' ? n : p.stock + (reason === 'received' || reason === 'returned' ? n : -n);
  const paid = reason === 'sold' || reason === 'returned';
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    void run(async () => {
      if (after === null) throw new SendError('Enter how many.', 'check_fields', { quantity: 'Enter how many.' });
      if (after < 0) throw new SendError(`You only have ${p.stock} in stock.`, 'check_fields', { quantity: `You only have ${p.stock} in stock.` });
      const about = [paid && size, paid && color, note.trim()].filter(Boolean).join(', ');
      await save({ path: 'stock', key, product_id: p.id, reason, quantity: n, note: about, unit_price: paid && price.trim() ? Number(price) : null, unit_cost: reason === 'received' && cost.trim() ? Number(cost) : null });
      onClose();
    });
  };
  return (
    <dialog class="dk-move" ref={box} onClose={onClose} aria-labelledby="dk-move-title">
      <form method="post" ref={form} noValidate onSubmit={submit}>
        <header><h2 id="dk-move-title">{nameOf(p)}</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></header>
        <fieldset><legend class="sr">What happened?</legend><div class="choices">{reasons.map(([r, label]) => <label class="choice" key={r}><input type="radio" name="reason" checked={reason === r} onChange={() => pick(r)} /><span>{label}</span></label>)}</div></fieldset>
        <div class="dk-3">
          <label class="field"><span>{reasons.find(([r]) => r === reason)![2]}</span><input name="quantity" type="number" min="0" step="1" inputMode="numeric" value={amount} aria-invalid={fields.quantity ? 'true' : undefined} onInput={(e) => setAmount((e.target as HTMLInputElement).value)} />{fields.quantity && <span class="error">{fields.quantity}</span>}</label>
          {paid && <label class="field"><span>Price for one, in $</span><input name="unit_price" type="number" min="0" step="any" inputMode="decimal" value={price} onInput={(e) => setPrice((e.target as HTMLInputElement).value)} /></label>}
          {reason === 'received' && <label class="field"><span>What one cost you, in $</span><input name="unit_cost" type="number" min="0" step="any" inputMode="decimal" value={cost} onInput={(e) => setCost((e.target as HTMLInputElement).value)} /></label>}
          {paid && p.storage_options.length > 1 && <label class="field"><span>Storage</span><select value={size} onChange={(e) => { const v = (e.target as HTMLSelectElement).value; setSize(v); setPrice(String(Number(p.storage_prices[v] ?? p.price))); }}><option value="">Choose</option>{p.storage_options.map((o) => <option key={o}>{o}</option>)}</select></label>}
          {paid && p.colors.length > 1 && <label class="field"><span>Colour</span><select value={color} onChange={(e) => setColor((e.target as HTMLSelectElement).value)}><option value="">Choose</option>{p.colors.map((c) => <option key={c.name}>{c.name}</option>)}</select></label>}
        </div>
        <label class="field"><span>Note (optional)</span><input name="note" maxLength={200} placeholder={paid ? 'IMEI, or who bought it' : reason === 'received' ? 'Supplier or IMEI' : 'What happened'} value={note} onInput={(e) => setNote((e.target as HTMLInputElement).value)} /></label>
        {message && !fields.quantity && <Note>{message}</Note>}
        <footer><p class="dk-after num" aria-live="polite">In stock: <b>{p.stock}</b>{after !== null && after !== p.stock && <> becomes <b data-low={after < 0 || undefined}>{after}</b></>}</p><button class="btn lime" disabled={busy}>{busy ? 'Saving' : 'Save'}</button></footer>
      </form>
    </dialog>
  );
}

/** Customers who asked to hear when something is back. */
function Waiting({ data, save }: Part) {
  const rows = data.alerts.map((a) => ({ ...a, product: data.products.find((p) => p.id === a.product_id) })).sort((a, b) => Number((b.product?.stock ?? 0) > 0) - Number((a.product?.stock ?? 0) > 0));
  return (
    <section class="dk-part"><h2>Waiting for a product</h2>
      <ul class="dk-people">{rows.map((a) => {
        const back = (a.product?.stock ?? 0) > 0;
        return <li key={a.id}><p><b>{a.product?.name_en ?? 'A product'}</b><small>{back ? 'It is back in stock' : 'Not back yet'}</small></p><p>{a.phone}<small>Asked {niceDate(a.created_at)}</small></p><span />
          <p class="dk-links">{back && <a class="btn small" href={chat(a.phone, `Hello, this is iPhone World. The ${a.product!.name_en} you asked about is back in stock.`)} target="_blank" rel="noopener">Tell them on WhatsApp</a>}<button class="btn small quiet" type="button" onClick={() => void save({ type: 'alert_done', id: a.id })}>Done</button></p></li>;
      })}</ul>
    </section>
  );
}

/** The stock book: every piece in or out, who did it and why. */
function Book({ refresh }: { refresh: unknown }) {
  const [rows, setRows] = useState<Movement[] | null>(null);
  const [text, setText] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [shown, setShown] = useState(20);
  useEffect(() => {
    let current = true;
    const t = setTimeout(() => send<Movement[]>(`staff/stock${text.trim() ? `?${new URLSearchParams({ q: text })}` : ''}`).then((r) => { if (current) { setRows(r); setProblem(null); } }, (e: SendError) => current && setProblem(e.message)), text ? 350 : 0);
    return () => { current = false; clearTimeout(t); };
  }, [text, refresh]);
  return (
    <section class="dk-part"><h2>Everything in and out</h2>
      <div class="dk-find"><label class="field"><span class="sr">Search in and out</span><input type="search" placeholder="Product, IMEI, supplier or order" value={text} onInput={(e) => setText((e.target as HTMLInputElement).value)} /></label></div>
      {problem && <Note>{problem}</Note>}
      {rows && (rows.length ? (
        <div class="dk-scroll"><table class="dk-book"><thead><tr><th scope="col">When</th><th scope="col">Product</th><th scope="col">What</th><th scope="col">Pieces</th><th scope="col">Then in stock</th></tr></thead>
          <tbody>{rows.slice(0, shown).map((m) => <tr key={m.id}><td>{niceTime(m.created_at)}<small>{m.by_name ?? (m.reason === 'order' ? 'The website' : '')}</small></td><th scope="row">{m.product_name}</th><td>{words[m.reason] ?? m.reason}<small>{[m.ref, m.unit_price != null && `${money(Number(m.unit_price))} each`, m.note].filter(Boolean).join(', ')}</small></td><td class="num" data-in={m.change > 0 || undefined}>{m.change > 0 ? `+${m.change}` : m.change === 0 ? '0' : `−${-m.change}`}</td><td class="num">{m.stock_after}</td></tr>)}</tbody></table></div>
      ) : <p class="soft">{text ? 'Nothing matches that.' : 'Nothing yet. The next piece that comes in or goes out is written down here.'}</p>)}
      {rows && rows.length > shown && <p><button class="btn small quiet" type="button" onClick={() => setShown(shown + 40)}>Show more</button></p>}
    </section>
  );
}

/** The stock as a file for Excel or Google Sheets. */
function download(products: DeskProduct[]) {
  // A name that starts like a formula gets a quote in front, so a spreadsheet never runs it.
  const cell = (v: string | number | null) => `"${String(v ?? '').replace(/^[=+@-]/, "'$&").replaceAll('"', '""')}"`;
  const lines = [['Product', 'Condition', 'In stock', 'Price', 'Your cost', 'Worth at cost', 'In the shop'], ...products.map((p) => [p.name_en, p.condition, p.stock, Number(p.price), p.cost_price == null ? null : Number(p.cost_price), p.cost_price == null ? null : Number(p.cost_price) * p.stock, p.active ? 'yes' : 'no'])];
  const url = URL.createObjectURL(new Blob([`\uFEFF${lines.map((l) => l.map(cell).join(',')).join('\r\n')}`], { type: 'text/csv' }));
  Object.assign(document.createElement('a'), { href: url, download: `iphone-world-stock-${new Date().toLocaleDateString('en-CA')}.csv` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
