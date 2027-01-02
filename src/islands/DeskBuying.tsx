import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import { standing, toBuy, type Speed, type ToBuy } from '~/lib/buying';
import { cleanCode, isImei, productWith } from '~/lib/codes';
import { shopDay } from '~/lib/day';
import { isAccessory, isPhone } from '~/lib/kind';
import { own } from '~/lib/bidi';
import { money } from '~/lib/money';
import { listed, pieceName, same } from '~/lib/pieces';
import { readyFor } from '~/lib/ready';
import type { Piece } from '~/lib/types';
import { ask, attempt, dayName, Empty, onDay, say, sure, Tabs, unsaved } from './desk-parts';
import { linkTo, nameOf, readPick, type DeskProduct, type Part, type Screen } from './desk-types';
import { InLedger } from './DeskCheck';
import { blank, productOf } from './DeskProducts';
import { ManyPrices } from './DeskMany';
import { Camera, NewCode, Picker, ScanWindow, type Heard } from './DeskScan';
import { gridRows, PieceGrid } from './Pieces';
import { chat, Field, Ico, niceDate, Note, useSubmit, values } from './ui';

interface Line { product_id: number | null; name: string; storage: string; color: string; quantity: number; unit_cost: number; imeis: string[] }
interface Payment { id: number; amount: number; day: string; note: string; by_name: string | null; undone_at: string | null }
interface Purchase { number: string; supplier_id: number | null; supplier: string | null; phone: string | null; day: string; total: number; paid: number; owed: number; pay_by: string | null; note: string; by_name: string | null; undone_at: string | null; lines: Line[]; payments: Payment[] }
interface Supplier { id: number; name: string; phone: string; note: string; purchases: number; bought: number; owed: number; last: string | null }
/** What a supplier asked for one of them, the last time it came from there. */
interface Cost { product_id: number; storage: string; supplier: string; cost: number; day: string }
interface Bought { purchases: Purchase[]; suppliers: Supplier[]; month: number; owed: number; speed: Speed[]; costs: Cost[] }
/** "Ali $8, Sami $9": the cheapest first. Only with two or more, because one is no choice. */
const whoAsks = (costs: Cost[], product: number, storage: string, least = 1) => {
  const mine = costs.filter((c) => c.product_id === product && c.storage === storage).sort((a, b) => Number(a.cost) - Number(b.cost));
  return mine.length >= least ? mine.slice(0, 3).map((c) => `${own(c.supplier)} ${money(Number(c.cost))}`).join(', ') : '';
};

const today = () => shopDay();
const some = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
/** A sentence that is put together starts like any other one. */
const sentence = (parts: (string | false)[]) => { const all = parts.filter(Boolean).join(', '); return all.slice(0, 1).toUpperCase() + all.slice(1); };
const piecesOf = (b: Purchase) => b.lines.reduce((n, l) => n + l.quantity, 0);
const whatCame = (b: Purchase) => b.lines.map((l) => `${l.quantity} × ${own(l.name)}`).filter((x, i, all) => all.indexOf(x) === i).join(', ');
const isLate = (b: Purchase) => b.owed > 0 && b.pay_by !== null && b.pay_by < today();
/** The ledger of the owner takes what the shop pays, when that is ticked there. */
const tellsLedger = (data: Part['data']) => Boolean(data.ledger?.link?.allowed.includes('expense'));

const Paid = ({ of: b }: { of: Purchase }) => (b.undone_at ? <span class="dk-status" data-kind="gone">Undone</span> : b.owed > 0 ? <span class="dk-status" data-kind="new">{b.paid > 0 ? `${money(Number(b.owed))} left to pay` : 'Not paid yet'}</span> : <span class="dk-status" data-kind="done">Paid</span>);

/** Whether it can go into an offer: customers see it, it has a price, and it is not reduced already. */
const offers = (p: DeskProduct) => p.active && !p.price_on_request && p.compare_at_price == null && Number(p.price) > 0;
/** Ten percent less to begin with, and less than that where ten would be under what it cost. */
const roomFor = (rows: DeskProduct[]) => Math.max(1, Math.min(10, ...rows.filter((p) => p.cost_price != null).map((p) => Math.floor((1 - Number(p.cost_price) / Number(p.price)) * 100))));

const tabs = ['buy', 'still', 'suppliers'];
/** One whose only purchase was undone was a mistake, so it leaves the list by itself. */
const real = (s: Supplier) => s.purchases > 0;
/** What the shop bought and from whom, what to buy next, and what lies there for too long. All of it is about costs, so it is for the owner. */
export default function Buying({ data, save, go, place }: Screen) {
  const { show, pick } = place;
  const [found, setFound] = useState<Bought | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [form, setForm] = useState<Start | null>(null);
  const [cheaper, setCheaper] = useState<DeskProduct[] | null>(null);
  const words = text.trim();
  useEffect(() => {
    let current = true;
    const t = setTimeout(() => send<Bought>(`staff/buying${words ? `?${new URLSearchParams({ q: words })}` : ''}`).then((r) => { if (current) { setFound(r); setProblem(null); } }, (e: SendError) => current && setProblem(e.message)), words ? 350 : 0);
    return () => { current = false; clearTimeout(t); };
  }, [words, data]);
  // A link can open the form, with one product in it already: "add-12", or "add-12|256GB|Black" from the scanner.
  useEffect(() => {
    const at = readPick(pick);
    if (pick === 'add') setForm([]); else if (at?.what === 'add') setForm([{ id: at.id, counts: at.piece ? { [`${at.piece.storage}|${at.piece.color}`]: '1' } : undefined }]);
    // The search of the desk hands over what somebody looks for.
    if (show && !tabs.includes(show)) setText(show);
  }, [place.n]);

  const picked = pick.startsWith('add') ? '' : pick.toUpperCase();
  const [older, setOlder] = useState<Purchase | null>(null);
  const missing = Boolean(picked && found && !found.purchases.some((b) => b.number === picked));
  useEffect(() => {
    if (!missing) return setOlder(null);
    let current = true;
    void send<Bought>(`staff/buying?${new URLSearchParams({ q: picked })}`).then((r) => { if (current) setOlder(r.purchases.find((b) => b.number === picked) ?? null); }, () => {});
    return () => { current = false; };
  }, [missing, picked, data]);

  if (!found) return problem ? <Note>{problem}</Note> : <p class="soft" role="status">Opening your purchases</p>;
  const buy = toBuy(data.products, found.speed, data.alerts), still = standing(data.products, found.speed);
  const at = tabs.includes(show) ? show : '';
  const start = (items: Start = []) => setForm(items);
  const close = () => { setForm(null); if (pick.startsWith('add')) go('Buying', at); };
  const add = <button class="btn lime" type="button" onClick={() => start()}>Write down a purchase</button>;
  return (
    <>
      <Tabs area="Buying" label="Show" at={at} items={[{ key: '', label: 'Purchases' }, { key: 'buy', label: 'What to buy', n: buy.length }, { key: 'still', label: 'Standing still', n: still.length }, { key: 'suppliers', label: 'Suppliers', n: found.suppliers.filter(real).length }]} />
      {problem && <Note>{problem}</Note>}
      {at === '' && <Purchases data={data} save={save} found={found} text={text} setText={setText} open={found.purchases.find((b) => b.number === picked) ?? older} close={() => { const last = picked; go('Buying'); requestAnimationFrame(() => document.getElementById(`dk-${last}`)?.focus({ preventScroll: true })); }} add={add} />}
      {at === 'buy' && <ToBuyList rows={buy} costs={found.costs} onBuy={start} />}
      {at === 'still' && (still.length ? <>
        <div class="dk-find dk-looked"><p class="soft">Nobody bought these for a while: pre-owned phones for 30 days, everything else for 60. A lower price turns them into money for something that sells. <b>{money(still.reduce((n, s) => n + Number(s.money ?? 0), 0))} lies in them.</b></p>{still.filter(({ product: p }) => offers(p)).length > 1 && <button class="btn quiet" type="button" onClick={() => setCheaper(still.map(({ product: p }) => p).filter(offers))}>Make an offer with all of them</button>}</div>
        <ul class="dk-ledger">{still.map(({ product: p, days, stock, money: worth }) => (
          <li key={p.id}><div class="dk-title"><b>{nameOf(p)}</b><small>{some(days, 'day')} without a sale, {some(stock, 'piece')} there</small></div>
            <span class="num">{worth === null ? <small>{p.ledger ? 'Its cost is in your ledger' : 'No cost yet'}</small> : <>{money(worth)}<small>in it</small></>}</span>
            <p class="dk-links">{offers(p) && <button class="btn small" type="button" aria-label={`Make an offer with ${nameOf(p)}`} onClick={() => setCheaper([p])}>Make an offer</button>}<a class="btn small quiet" href={linkTo('Products', '', String(p.id))} aria-label={`Open ${nameOf(p)}`}>Open</a></p></li>
        ))}</ul></> : <p class="dk-none">Nothing lies there for too long.</p>)}
      {at === 'suppliers' && <Suppliers save={save} rows={found.suppliers.filter(real)} onShow={(name) => { setText(name); go('Buying'); }} add={add} />}
      {cheaper && <ManyPrices rows={cheaper} data={data} save={save} start={roomFor(cheaper)} onClose={() => setCheaper(null)} />}
      {form && <Form data={data} save={save} start={form} suppliers={found.suppliers} costs={found.costs} onClose={close} onSaved={(number) => { setText(''); setForm(null); go('Buying', '', number); }} />}
    </>
  );
}

function Purchases({ data, save, found, text, setText, open, close, add }: Part & { found: Bought; text: string; setText(v: string): void; open: Purchase | null; close(): void; add: ComponentChildren }) {
  const rows = found.purchases;
  if (!rows.length && !text && !open) return <Empty title="No purchases yet" action={add}>When goods come in, write down what they cost and who they are from. The pieces go on the shelf by themselves, and you always know what you still owe.</Empty>;
  const next = rows.filter((b) => b.owed > 0 && b.pay_by).sort((a, b) => a.pay_by!.localeCompare(b.pay_by!))[0];
  const first = [...rows].sort((a, b) => Number(b.owed > 0) - Number(a.owed > 0));
  return (
    <div class="dk-split" data-open={open ? 'true' : undefined}>
      <div class="dk-left">
        <dl class="dk-figures">
          <div><dt>Still to pay</dt><dd class="num">{money(Number(found.owed))}<small>{found.owed > 0 ? `To ${some(found.suppliers.filter((s) => s.owed > 0).length, 'supplier')}` : 'You owe nobody'}</small></dd></div>
          <div><dt>Bought in 30 days</dt><dd class="num">{money(Number(found.month))}<small>Paid or not</small></dd></div>
          {next && <div><dt>Next payment</dt><dd>{dayName(next.pay_by!)}<small>{money(Number(next.owed))} to {own(next.supplier)}</small></dd></div>}
        </dl>
        <div class="dk-find"><label class="field"><span class="sr">Search purchases</span><input type="search" placeholder="Supplier, product, IMEI or number" value={text} onInput={(e) => setText((e.target as HTMLInputElement).value)} /></label>{add}</div>
        {rows.length ? <>
          <p class="dk-cols" aria-hidden="true">{['Goods', 'From', 'Day', 'Paid', 'Total'].map((h) => <span key={h}>{h}</span>)}</p>
          <ul class="dk-list">{(text ? rows : first).map((b) => (
            <li key={b.number}><a id={`dk-${b.number}`} href={linkTo('Buying', '', b.number)} aria-current={b.number === open?.number ? 'true' : undefined} data-new={b.owed > 0 || undefined}>
              <span class="dk-what"><b>{whatCame(b)}</b><small class="num">{b.number}</small></span>
              <span class="dk-who">{b.supplier ?? 'Nobody written down'}<small>{some(piecesOf(b), 'piece')}</small></span>
              <span class="dk-when">{dayName(b.day)}</span>
              <span class="dk-state"><Paid of={b} />{b.owed > 0 && b.pay_by && <small data-late={isLate(b) || undefined}>{isLate(b) ? 'Was due' : 'Due'} {onDay(b.pay_by)}</small>}</span>
              <strong class="num">{money(Number(b.total))}</strong></a></li>
          ))}</ul></> : <p class="dk-none">Nothing matches that.</p>}
      </div>
      {open && <One key={open.number} data={data} save={save} purchase={open} close={close} />}
    </div>
  );
}

/** One purchase: what is still to pay first, then what came in and what was paid. */
function One({ data, save, purchase: b, close }: Part & { purchase: Purchase; close(): void }) {
  const [paying, setPaying] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus({ preventScroll: matchMedia('(min-width: 1181px)').matches }), []);
  const gone = b.undone_at !== null;
  return (
    <aside class="dk-pane" aria-labelledby="dk-pane-title">
      <header>
        <button class="dk-back" type="button" onClick={close}><Ico name="left" />All purchases</button>
        <h2 id="dk-pane-title" class="num" tabIndex={-1} ref={title}>{b.number}</h2><Paid of={b} />
        <strong class="num">{money(Number(b.total))}</strong>
        <button class="dk-x" type="button" aria-label={`Close ${b.number}`} onClick={close}><Ico name="close" /></button>
      </header>
      {isLate(b) && <p class="dk-late">You wanted to pay this by {niceDate(b.pay_by!)}.</p>}
      {b.owed > 0 && (paying ? <Pay data={data} save={save} purchase={b} onDone={() => setPaying(false)} /> : (
        <section class="dk-act"><p><b class="num">{money(Number(b.owed))}</b> to pay{b.pay_by && `, by ${niceDate(b.pay_by)}`}</p><p class="dk-links"><button class="btn lime" type="button" onClick={() => setPaying(true)}>I paid</button></p></section>
      ))}
      <section class="dk-person">
        <h3>{b.supplier ?? 'Nobody written down'}</h3><p>{niceDate(b.day)}<small>{b.by_name && `Written down by ${own(b.by_name)}`}</small></p>
        {b.phone && <p class="dk-links"><a class="btn small" href={chat(b.phone, `Hello ${b.supplier}, `)} target="_blank" rel="noopener">WhatsApp</a><a class="btn small quiet" href={`tel:${b.phone}`}>Call {b.phone}</a></p>}
        {b.note && <blockquote>{b.note}</blockquote>}
      </section>
      <section><h3>What came in</h3>
        <ul class="dk-sum">{b.lines.map((l, i) => <li key={i}><span>{l.quantity} × {l.name}<small>{[pieceName(l), `${money(Number(l.unit_cost))} each`].filter(Boolean).join(', ')}</small>{l.imeis.length > 0 && <small class="num">IMEI {l.imeis.join(', ')}</small>}</span><span class="num">{money(l.quantity * Number(l.unit_cost))}</span></li>)}
          <li class="dk-total"><b>Total</b><b class="num">{money(Number(b.total))}</b></li></ul></section>
      {b.payments.length > 0 && <section><h3>What you paid</h3>
        <ul class="dk-sum">{b.payments.map((m) => <li key={m.id} data-gone={m.undone_at !== null || undefined}><span>{dayName(m.day)}<small>{[m.undone_at && 'Undone', own(m.note), m.by_name && `by ${own(m.by_name)}`].filter(Boolean).join(', ')}</small></span>
          <span class="dk-links">{!m.undone_at && !gone && <button class="link" type="button" aria-label={`Undo the payment of ${money(Number(m.amount))}`} onClick={() => sure({ title: `Undo the payment of ${money(Number(m.amount))}?`, text: 'Then this money counts as still to pay.', yes: 'Undo it' }, () => save({ path: 'buying', type: 'undo_payment', id: m.id }), 'The payment is undone')}>Undo</button>}<span class="num">{money(Number(m.amount))}</span></span></li>)}</ul></section>}
      <InLedger data={data} number={b.number} />
      {!gone && <footer><button class="link dk-bad" type="button" onClick={() => sure({ title: `Undo ${b.number}?`, text: `Do this when it was written down by mistake. ${piecesOf(b) === 1 ? 'The piece leaves' : `The ${piecesOf(b)} pieces leave`} the shelf again${b.paid > 0 ? ', and what you paid does not count any more' : ''}.`, yes: 'Undo it' }, () => save({ path: 'buying', type: 'undo', number: b.number }), `${b.number} is undone`)}>Undo this purchase</button></footer>}
    </aside>
  );
}

const ToLedger = ({ on, onChange, children }: { on: boolean; onChange(on: boolean): void; children: ComponentChildren }) => (
  <label class="dk-check"><input type="checkbox" name="ledger" checked={on} onChange={(e) => onChange((e.target as HTMLInputElement).checked)} /><span>{children}</span></label>
);

function Pay({ data, save, purchase: b, onDone }: Part & { purchase: Purchase; onDone(): void }) {
  const { busy, message, fields, form, run } = useSubmit();
  const key = useMemo(() => crypto.randomUUID(), []);
  const [ledger, setLedger] = useState(tellsLedger(data));
  useLayoutEffect(() => { form.current?.querySelector('input')?.select(); }, []);
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      const amount = Number(v.amount);
      if (!v.amount.trim() || !(amount > 0)) throw new SendError('Enter how much you paid.', 'check_fields', { amount: 'Enter how much you paid.' });
      if (amount > Number(b.owed)) throw new SendError('', 'check_fields', { amount: `There is only ${money(Number(b.owed))} to pay.` });
      await save({ path: 'buying', type: 'pay', number: b.number, key, amount, day: v.day, note: v.note, ledger });
      say(`${money(amount)} for ${b.number} is written down`);
      onDone();
    });
  };
  return (
    <section class="dk-act"><form method="post" class="dk-paying" ref={form} noValidate onSubmit={submit}>
      <div class="dk-half"><Field label="How much, in $" name="amount" type="number" min="0" step="any" inputMode="decimal" defaultValue={String(Number(b.owed))} error={fields.amount} /><Field label="Day" name="day" type="date" max={today()} defaultValue={today()} error={fields.day} /></div>
      <Field label="Note (optional)" name="note" maxLength={300} placeholder="Cash, or the number of the transfer" error={fields.note} />
      {tellsLedger(data) && <ToLedger on={ledger} onChange={setLedger}>Write it in my ledger too, as Buy stock</ToLedger>}
      {message && !Object.keys(fields).length && <Note>{message}</Note>}
      <p class="dk-links"><button class="btn lime" disabled={busy}>{busy ? 'Saving' : 'Save the payment'}</button><button class="btn quiet" type="button" disabled={busy} onClick={onDone}>Not now</button></p>
    </form></section>
  );
}

const how = (x: ToBuy<DeskProduct>) => sentence([
  x.waiting > 0 && `${some(x.waiting, 'person', 'people')} ${x.waiting === 1 ? 'waits' : 'wait'} for it`,
  x.month > 0 && `${x.month} sold in 30 days`,
  x.stock > 0 && x.days !== null && (x.days < 1 ? 'gone by tomorrow' : `gone in about ${some(x.days, 'day')}`),
  x.buy === null && `your limit is ${x.product.low_stock_threshold}`,
]);

function ToBuyList({ rows, costs, onBuy }: { rows: ToBuy<DeskProduct>[]; costs: Cost[]; onBuy(items: Start): void }) {
  if (!rows.length) return <Empty title="Nothing to buy right now">This list fills by itself: what runs out within two weeks at the speed it sells, what is sold out, and what people asked for.</Empty>;
  const named = (x: ToBuy<DeskProduct>) => [x.product.name_en, pieceName(x)].filter(Boolean).join(', ');
  return (
    <>
      <div class="dk-find dk-looked"><p class="soft">Enough for a month, at the speed each one sells.</p>
        <button class="btn quiet" type="button" onClick={() => attempt(() => navigator.clipboard.writeText(rows.map((x) => `${x.buy ?? ''} × ${named(x)}`.replace(/^ × /, '')).join('\n')), 'The list is copied. Paste it in a message to your supplier.')}>Copy the list</button></div>
      <ul class="dk-ledger dk-buys">{rows.map((x) => (
        <li key={`${x.product.id}|${x.storage}|${x.color}`}><div class="dk-title"><b>{x.product.name_en}</b><small>{pieceName(x)}</small><small>{how(x)}</small>{whoAsks(costs, x.product.id, x.storage) && <small>Last time: {whoAsks(costs, x.product.id, x.storage)}</small>}</div>
          <span class="num">{x.stock ? <>{x.stock}<small>left</small></> : <small data-late>Sold out</small>}</span>
          <p class="dk-links">{x.buy !== null && <span>Buy <b class="num">{x.buy}</b></span>}<button class="btn small" type="button" aria-label={`It came in: ${named(x)}`} onClick={() => onBuy([{ id: x.product.id, ...(x.buy && { counts: { [`${x.storage}|${x.color}`]: String(x.buy) } }) }])}>It came in</button></p></li>
      ))}</ul>
    </>
  );
}

function Suppliers({ save, rows, onShow, add }: { save: Part['save']; rows: Supplier[]; onShow(name: string): void; add: ComponentChildren }) {
  const [open, setOpen] = useState<Supplier | null>(null);
  if (!rows.length) return <Empty title="No suppliers yet" action={add}>A supplier is on this list once you write down a purchase from them.</Empty>;
  return (
    <>
      <ul class="dk-ledger">{rows.map((s) => (
        <li key={s.id}><div class="dk-title"><b>{s.name}</b><small>{[s.phone, s.purchases ? `${some(s.purchases, 'purchase')} for ${money(Number(s.bought))}` : 'No purchases', s.last && `the last ${niceDate(s.last)}`].filter(Boolean).join(', ')}</small>{s.note && <small>{s.note}</small>}</div>
          <span class="num">{s.owed > 0 ? <>{money(Number(s.owed))}<small>to pay</small></> : <small>Nothing to pay</small>}</span>
          <p class="dk-links">{s.purchases > 0 && <button class="btn small" type="button" aria-label={`Purchases from ${s.name}`} onClick={() => onShow(s.name)}>Purchases</button>}{s.phone && <a class="btn small quiet" href={chat(s.phone, `Hello ${s.name}, `)} target="_blank" rel="noopener">WhatsApp</a>}<button class="btn small quiet" type="button" aria-label={`Change ${s.name}`} onClick={() => setOpen(s)}>Change</button></p></li>
      ))}</ul>
      {open && <About key={open.id} save={save} supplier={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function About({ save, supplier: s, onClose }: { save: Part['save']; supplier: Supplier; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null);
  const { busy, message, fields, form, run } = useSubmit();
  useLayoutEffect(() => box.current?.showModal(), []);
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const { name, phone, note } = values(form.current!);
    void run(async () => { await save({ path: 'buying', type: 'supplier', id: s.id, name, phone, note }); say(`${name.trim()} is saved`); onClose(); });
  };
  return (
    <dialog class="dk-move" ref={box} onClose={onClose} aria-labelledby="dk-about-title"><form method="post" ref={form} noValidate onSubmit={submit}>
      <header><h2 id="dk-about-title">{s.name}</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></header>
      <Field label="Name" name="name" maxLength={80} defaultValue={s.name} error={fields.name} />
      <Field label="Phone (optional)" name="phone" type="tel" inputMode="tel" maxLength={40} defaultValue={s.phone} error={fields.phone} />
      <Field area label="Note (optional)" name="note" maxLength={500} defaultValue={s.note} error={fields.note} />
      {message && !Object.keys(fields).length && <Note>{message}</Note>}
      <footer><span /><button class="btn lime" disabled={busy}>{busy ? 'Saving' : 'Save'}</button></footer>
    </form></dialog>
  );
}

/** What the form starts with. */
type Start = { id: number; counts?: Record<string, string> }[];
interface Item { id: number; /** By size and colour. */ counts: Record<string, string>; /** By size: every colour of it costs the same. */ costs: Record<string, string>; imeis: Record<string, string> }
type HowPaid = 'all' | 'part' | 'nothing';
interface Draft { supplier: string; phone: string; day: string; note: string; items: Item[]; paid: HowPaid; part: string; pay_by: string; /** Null until somebody chose. */ ledger: boolean | null }

/** Writes down what came in. Saving puts the pieces on the shelf, each with its own cost. */
function Form({ data, save, start, suppliers, costs, onClose, onSaved }: Part & { start: Start; suppliers: Supplier[]; costs: Cost[]; onClose(): void; onSaved(number: string): void }) {
  const box = useRef<HTMLDialogElement>(null);
  const { busy, message, fields, form, run } = useSubmit();
  const first = useMemo<Draft>(() => ({ supplier: '', phone: '', day: today(), note: '', items: start.filter((s) => data.products.some((p) => p.id === s.id)).map((s) => ({ id: s.id, counts: s.counts ?? {}, costs: {}, imeis: {} })), paid: 'all', part: '', pay_by: '', ledger: null }), []);
  const [d, setD] = useState(first);
  const set = (change: Partial<Draft>) => setD((was) => ({ ...was, ...change }));
  // One key for this form, so a second try after a lost connection does not write it down twice.
  const key = useMemo(() => crypto.randomUUID(), []);
  const changed = JSON.stringify(d) !== JSON.stringify(first);
  useLayoutEffect(() => box.current?.showModal(), []);
  const leave = async () => { if (!changed || await ask(unsaved)) box.current?.close(); };

  const goods = d.items.map((it) => ({ it, p: data.products.find((p) => p.id === it.id)! })).filter(({ p }) => p);
  const count = (v: string | undefined) => (v?.trim() && Number.isInteger(Number(v)) && Number(v) >= 0 ? Number(v) : null);
  const cost = (v: string | undefined) => (v?.trim() && Number(v) >= 0 ? Number(v) : null);
  const lines = goods.flatMap(({ it, p }) => listed(p).map((x) => ({ it, p, ...x, k: `${x.storage}|${x.color}`, quantity: count(it.counts[`${x.storage}|${x.color}`]) ?? 0 })).filter((l) => l.quantity > 0));
  const total = Math.round(lines.reduce((n, l) => n + l.quantity * (cost(l.it.costs[l.storage]) ?? 0), 0) * 100) / 100;
  const paid = d.paid === 'all' ? total : d.paid === 'nothing' ? 0 : cost(d.part);
  const owed = paid === null ? total : Math.round((total - paid) * 100) / 100;
  const canTell = tellsLedger(data);
  // A phone or tablet that the owner adds in the ledger is paid for there, in the same step. Asking for it here as well would count the money twice.
  const ledger = canTell && (d.ledger ?? !goods.some(({ p }) => isPhone(p) || p.ledger));
  const known = suppliers.find((s) => s.name.toLowerCase() === d.supplier.trim().toLowerCase());
  const change = (id: number, part: Partial<Item>) => set({ items: d.items.map((it) => (it.id === id ? { ...it, ...part } : it)) });

  const [scanning, setScanning] = useState(false);
  const [heard, setHeard] = useState<Heard | null>(null);
  /** A barcode nobody knows yet. */
  const [unknown, setUnknown] = useState('');
  /** Something the shop never had: its name so far, and its barcode. */
  const [quick, setQuick] = useState<{ name: string; code: string } | null>(null);
  /** Puts a product on the list. `k` is the size and colour of a box that was scanned: it counts as one more. */
  const put = (id: number, name: string, k?: string | null) => {
    const has = d.items.find((it) => it.id === id) ?? { id, counts: {}, costs: {}, imeis: {} }, n = k == null ? null : (count(has.counts[k]) ?? 0) + 1;
    const item = n === null ? has : { ...has, counts: { ...has.counts, [k!]: String(n) } };
    set({ items: d.items.some((it) => it.id === id) ? d.items.map((it) => (it.id === id ? item : it)) : [...d.items, item] });
    setHeard({ text: n === null ? `${name} is on the list. Type below how many of each came in.` : `${[name, ...k!.split('|')].filter(Boolean).join(', ')}: ${some(n, 'piece')}` });
    // Whoever chose it by name types the number next. A scanner goes on with the next box.
    // The cursor goes to how many there are, unless somebody is in another field already.
    const was = document.activeElement;
    if (k == null && !scanning) requestAnimationFrame(() => { if ([was, document.body].includes(document.activeElement)) form.current?.querySelector<HTMLElement>(`[name="count-${id}"]`)?.focus(); });
  };
  const putPiece = (p: DeskProduct, piece?: Pick<Piece, 'storage' | 'color'>, scanned = true) => {
    const all = listed(p), one = all.length === 1 ? all[0] : piece && all.find((x) => same(x, piece));
    put(p.id, nameOf(p), scanned && one ? `${one.storage}|${one.color}` : null);
  };
  const scanned = (code: string) => {
    const hit = productWith(data.products, code);
    if (hit) putPiece(hit.product, hit.piece); else if (isImei(code)) setHeard({ text: 'That is an IMEI. Scan the barcode next to it.', bad: true }); else setUnknown(code);
  };
  /** Nothing has that name or number. */
  const notFound = (text: string) => { if (/^\d{8,14}$/.test(cleanCode(text))) { setUnknown(cleanCode(text)); setScanning(true); } else setQuick({ name: text, code: '' }); };
  const doneScanning = () => { setScanning(false); setUnknown(''); setHeard(null); setQuick(null); };

  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    void run(async () => {
      const wrong: Record<string, string> = {};
      if (!goods.length) wrong.product = 'Choose what came in.';
      for (const { it, p } of goods) {
        const mine = lines.filter((l) => l.it === it);
        if (!mine.length || Object.values(it.counts).some((v) => v.trim() && count(v) === null)) wrong[`count-${p.id}`] = 'Enter how many came in.';
        for (const size of new Set(mine.map((l) => l.storage))) if (cost(it.costs[size]) === null) wrong[`cost-${p.id}-${size}`] = 'Enter what one cost.';
      }
      if (!d.day) wrong.day = 'Choose the day.';
      if (d.paid === 'part' && (paid === null || paid <= 0)) wrong.part = 'Enter how much you paid.';
      else if (paid !== null && paid > total) wrong.part = `That is more than the total of ${money(total)}.`;
      if (owed > 0 && !d.supplier.trim()) wrong.supplier = 'Write down who you still owe the money to.';
      const problems = Object.values(wrong);
      if (problems.length) throw new SendError(problems[0], 'check_fields', wrong);
      const { number } = await save<{ number: string }>({
        path: 'buying', type: 'purchase', key, supplier: d.supplier, phone: known ? '' : d.phone, day: d.day, note: d.note, paid: paid!, pay_by: owed > 0 && d.pay_by ? d.pay_by : null, ledger: ledger && paid! > 0,
        lines: lines.map((l) => ({ product_id: l.p.id, storage: l.storage, color: l.color, quantity: l.quantity, unit_cost: cost(l.it.costs[l.storage])!, imeis: (l.it.imeis[l.k] ?? '').split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean) })),
      });
      say(`${number} is saved, and ${lines.length === 1 && lines[0].quantity === 1 ? 'the piece is' : 'the pieces are'} on the shelf`);
      onSaved(number);
    });
  };
  return (
    <dialog class="dk-edit dk-purchase" ref={box} data-dirty={changed || undefined} onClose={onClose} onCancel={(e) => { if (changed && e.target === box.current) { e.preventDefault(); void leave(); } }} aria-label="Write down a purchase">
      <form method="post" ref={form} noValidate onSubmit={submit}>
        <header><h2>Write down a purchase</h2><button class="btn small quiet" type="button" onClick={() => void leave()}>Close</button></header>
        <section><h3>What came in</h3>
          {goods.map(({ it, p }) => {
            const all = listed(p), several = all.length > 1, mine = lines.filter((l) => l.it === it), sizes = [...new Set(several ? mine.map((l) => l.storage) : [all[0].storage])];
            const was = (size: string) => { const x = p.pieces.find((y) => y.storage === size && y.cost != null); return x ? `${money(Number(x.cost))} until now` : undefined; };
            const nothing = fields[`count-${p.id}`];
            return (
              <div class="dk-bought" key={p.id} role="group" aria-label={nameOf(p)}>
                <p><b>{nameOf(p)}</b><button class="link" type="button" aria-label={`Leave out ${nameOf(p)}`} onClick={() => set({ items: d.items.filter((x) => x.id !== p.id) })}>Leave out</button></p>
                {several && <PieceGrid rows={gridRows(p.storage_options.map((name) => ({ id: name, name })), p.colors.map((c) => ({ id: c.name, ...c })), (storage, color) => all.find((x) => x.storage === storage && x.color === color)!.stock)} name={`count-${p.id}`} values={it.counts} wrong={Boolean(nothing)} onValue={(k, v) => change(p.id, { counts: { ...it.counts, [k]: v } })} />}
                <div class="dk-3">
                  {!several && <Field label="How many?" name={`count-${p.id}`} type="number" min="0" step="1" inputMode="numeric" value={it.counts[`${all[0].storage}|${all[0].color}`] ?? ''} hint={`${all[0].stock} there now`} error={nothing} onInput={(e) => change(p.id, { counts: { [`${all[0].storage}|${all[0].color}`]: (e.target as HTMLInputElement).value } })} />}
                  {sizes.map((size) => <Field key={size} label={several && size ? `One of ${size} cost, in $` : 'One cost, in $'} name={`cost-${p.id}-${size}`} type="number" min="0" step="any" inputMode="decimal" value={it.costs[size] ?? ''} hint={whoAsks(costs, p.id, size, 2) || was(size)} error={fields[`cost-${p.id}-${size}`]} onInput={(e) => change(p.id, { costs: { ...it.costs, [size]: (e.target as HTMLInputElement).value } })} />)}
                </div>
                {several && nothing && <p class="error">{nothing}</p>}
                {isPhone(p) && mine.length > 0 && <details class="dk-fold"><summary>IMEI numbers</summary>
                  <div class="dk-half">{mine.map((l) => <label class="field" key={l.k}><span>{pieceName(l) || 'IMEI'}, one on each line</span><textarea rows={Math.min(6, l.quantity + 1)} value={it.imeis[l.k] ?? ''} onInput={(e) => change(p.id, { imeis: { ...it.imeis, [l.k]: (e.target as HTMLTextAreaElement).value } })} /></label>)}</div></details>}
              </div>
            );
          })}
          <div class="dk-adding"><Picker products={data.products} label={goods.length ? 'Something else came in too' : 'Product'} name="product" placeholder="Name or code" error={fields.product} side={(p) => (d.items.some((it) => it.id === p.id) ? 'On the list' : `${p.stock} in stock`)} onPick={(p, piece, whole) => putPiece(p, piece, whole)} onNone={notFound}
              none={(text) => <p class="dk-links"><button class="btn small quiet" type="button" onClick={() => notFound(text)}>{/^\d{8,14}$/.test(cleanCode(text)) ? 'Say what this barcode is on' : `Add "${text}" as a new product`}</button></p>} />
            <button class="btn" type="button" onClick={() => setScanning(true)}><Ico name="scan" size={20} />Scan</button></div>
          <p class="soft">Something you never had before? <button class="link" type="button" onClick={() => setQuick({ name: '', code: '' })}>Add it here</button>.{data.ledger?.link?.lookedAt && <> Phones you add in your ledger <a class="link" href={linkTo('Products', 'ledger')}>come to the shop by themselves</a>.</>}</p>
        </section>
        <section><h3>From whom, and when</h3>
          <div class="dk-half">
            <Field label="Supplier" name="supplier" {...{ list: 'dk-suppliers' }} autocomplete="off" maxLength={80} value={d.supplier} hint={known ? sentence([known.phone, Number(known.owed) > 0 && `you owe them ${money(Number(known.owed))}`]) || undefined : d.supplier.trim() ? 'New on your list' : undefined} error={fields.supplier} onInput={(e) => set({ supplier: (e.target as HTMLInputElement).value })} />
            <Field label="Day" name="day" type="date" max={today()} value={d.day} error={fields.day} onInput={(e) => set({ day: (e.target as HTMLInputElement).value })} />
            {d.supplier.trim() && !known && <Field label="Their phone (optional)" name="phone" type="tel" inputMode="tel" maxLength={40} value={d.phone} error={fields.phone} onInput={(e) => set({ phone: (e.target as HTMLInputElement).value })} />}
          </div>
          <datalist id="dk-suppliers">{suppliers.filter(real).map((s) => <option key={s.id} value={s.name} />)}</datalist>
        </section>
        <fieldset><legend class="label">Did you pay?</legend>
          <div class="choices">{([['all', 'All of it'], ['part', 'A part of it'], ['nothing', 'Not yet']] as [HowPaid, string][]).map(([v, label]) => <label class="choice" key={v}><input type="radio" name="paid" checked={d.paid === v} onChange={() => set({ paid: v })} /><span>{label}</span></label>)}</div>
          {d.paid !== 'all' && <div class="dk-half">
            {d.paid === 'part' && <Field label="You paid, in $" name="part" type="number" min="0" step="any" inputMode="decimal" value={d.part} error={fields.part} onInput={(e) => set({ part: (e.target as HTMLInputElement).value })} />}
            <Field label="Pay the rest by (optional)" name="pay_by" type="date" min={d.day} value={d.pay_by} hint="The dashboard reminds you" error={fields.pay_by} onInput={(e) => set({ pay_by: (e.target as HTMLInputElement).value })} />
          </div>}
          {canTell && d.paid !== 'nothing' && <ToLedger on={ledger} onChange={(on) => set({ ledger: on })}>Write what I paid in my ledger too, as Buy stock</ToLedger>}
          {canTell && d.paid !== 'nothing' && goods.some(({ p }) => !isAccessory(p)) && <p class="soft">Leave this off for what you add in your ledger yourself, like phones. That money is written down there already.</p>}
        </fieldset>
        <section class="dk-tail"><Field area label="Note (optional)" name="note" maxLength={500} value={d.note} placeholder="The number of the bill" error={fields.note} onInput={(e) => set({ note: (e.target as unknown as HTMLTextAreaElement).value })} />
          {message && <Note>{message}</Note>}</section>
        <footer><p class="dk-after num" aria-live="polite">Total <b>{money(total)}</b>{owed > 0 && d.paid !== 'all' && <>, <b>{money(owed)}</b> to pay</>}</p><button class="btn lime" disabled={busy}>{busy ? 'Saving' : 'Save the purchase'}</button></footer>
      </form>
      {scanning && !quick && <ScanWindow title={unknown ? 'A new code' : 'Scan what came in'} close="Done" onClose={doneScanning}>
        {unknown ? <NewCode code={unknown} data={data} save={save} onBack={() => setUnknown('')} onNew={() => setQuick({ name: '', code: unknown })} onDone={(p, piece) => { putPiece(p, piece); setUnknown(''); }} />
        : <><Camera wanted="goods" heard={heard} onCode={scanned} /><p class="soft">Each box you scan counts as one more. You type what it cost afterwards.</p></>}
      </ScanWindow>}
      {quick && <ScanWindow title="A new product" onClose={() => { setQuick(null); if (unknown) doneScanning(); }}>
        <Quick {...quick} data={data} save={save} onDone={(id, name) => { put(id, name, quick.code ? '|' : null); setQuick(null); setUnknown(''); }} />
      </ScanWindow>}
    </dialog>
  );
}

/** Something the shop never had, without leaving the purchase: a name and a price are enough. Photos and the rest can follow under Products. */
function Quick({ name, code, data, save, onDone }: Part & { name: string; code: string; onDone(id: number, name: string): void }) {
  const { busy, message, fields, form, run } = useSubmit();
  /** The products there were before the first try, when its answer got lost. */
  const unsure = useRef<Set<number> | null>(null);
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!), called = v.name.trim();
    void run(async () => {
      const wrong: Record<string, string> = {};
      if (called.length < 2) wrong.name = 'Enter a product name.';
      else if (readyFor(called)) wrong.name = 'An iPhone has sizes and colours, so add it under Products first.';
      if (!v.price.trim() || !(Number(v.price) >= 0)) wrong.price = 'Enter a price.';
      const [first] = Object.values(wrong);
      if (first) throw new SendError(first, 'check_fields', wrong);
      const product = productOf({ ...blank, name_en: called, price: v.price, stock: '0', category_id: Number(v.category) || null, codes: code ? [{ code, storage: '', color: '' }] : [] }, { was: blank, owner: false, fit: 'unknown' });
      let id = 0;
      if (unsure.current) {
        const { products } = await send<{ products: DeskProduct[] }>('staff/desk');
        id = products.find((p) => !unsure.current!.has(p.id) && p.name_en === called)?.id ?? 0;
      }
      // Saving the same one again changes nothing, and loads the desk, so the product is there.
      try { id = (await save<{ id: number }>({ type: 'product', id: id || null, product })).id; } catch (e) {
        if (['offline', 'server_error', 'unreachable'].includes((e as SendError).code)) unsure.current ??= new Set(data.products.map((p) => p.id));
        throw e;
      }
      say(`${called} is in the shop. It sells as soon as this purchase is saved`);
      onDone(id, called);
    });
  };
  return (
    <form class="dk-newcode" method="post" ref={form} noValidate onSubmit={submit}>
      {code && <p>Its barcode: <b class="dk-digits">{code}</b></p>}
      <Field label="Name" name="name" autofocus autocomplete="off" maxLength={120} defaultValue={name} placeholder="AirPods Pro 2" error={fields.name} />
      <div class="dk-half"><Field label="Price in the shop, in $" name="price" type="number" min="0" step="any" inputMode="decimal" error={fields.price} />
        {data.categories.length > 0 && <Field label="Category" name="category"><option value="">None</option>{data.categories.map((c) => <option value={c.id} key={c.id}>{c.name_en}</option>)}</Field>}</div>
      <p class="soft">It gets a short code by itself. Photos, colours and the rest can follow under Products.</p>
      {message && !Object.keys(fields).length && <Note>{message}</Note>}
      <p class="dk-links"><button class="btn lime" disabled={busy}>{busy ? 'Saving' : 'Add it'}</button></p>
    </form>
  );
}
