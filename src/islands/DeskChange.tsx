import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import { own } from '~/lib/bidi';
import { money } from '~/lib/money';
import { payName, payWays } from '~/lib/pay';
import { listed, pieceName, same } from '~/lib/pieces';
import type { Piece } from '~/lib/types';
import { ask, say, unsaved } from './desk-parts';
import { Picker } from './DeskScan';
import { nameOf, type DeskProduct, type Go, type Order, type Part } from './desk-types';
import { startOrder } from './DeskOrder';
import { Field, Note, useSubmit, values } from './ui';

/** What the database works out for the order as it would be. */
interface After { lines: { id: number | null; qty: number; unit_price: number; left: number | null; available: boolean; price_on_request: boolean }[]; subtotal: number; discount: number; delivery_fee: number; total: number; was: number }
/** One thing in it: either it is there already, or staff add it now. */
interface Line { key: number; id?: number; product?: DeskProduct; name: string; piece: string; qty: string; price: string; gift: boolean; /** What it costs by itself, so the answer is only sent when somebody typed another one. */ was: string }
const keyOf = (x: { storage: string; color: string }) => `${x.storage}|${x.color}`;
const choicesOf = (p: DeskProduct) => listed(p).filter((x) => p.preorder || x.stock > 0);
const priceOf = (p: DeskProduct, storage: string) => (p.price_on_request ? '' : String(Number(p.storage_prices[storage] ?? p.price)));

/** Changes what is in an order, how it gets there and what it costs, as long as it is not with the customer. Nothing is saved before staff see the new total. */
export function ChangeOrder({ order: o, data, save, onClose }: Part & { order: Order; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null), next = useRef(0);
  const start = useMemo((): Line[] => o.order_items.map((i) => { const price = i.price_on_request && !Number(i.unit_price) ? '' : String(Number(i.unit_price)); return { key: ++next.current, id: i.id, name: own(i.name), piece: [i.storage, i.color].filter(Boolean).join(', '), qty: String(i.quantity), price, was: price, gift: false }; }), []);
  const [lines, setLines] = useState(start);
  const [way, setWay] = useState<'cod' | 'pickup'>(o.payment_method === 'pickup' ? 'pickup' : 'cod');
  const [zone, setZone] = useState<number | null>(o.zone_id);
  const [after, setAfter] = useState<After | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const { busy, message, fields, form, run } = useSubmit();
  useLayoutEffect(() => box.current?.showModal(), []);
  const zones = data.zones.filter((z) => z.active || z.id === o.zone_id);
  const change = (key: number, patch: Partial<Line>) => setLines((all) => all.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  const add = (p: DeskProduct, piece?: Pick<Piece, 'storage' | 'color'>) => {
    const choices = choicesOf(p), one = choices.length === 1 ? choices[0] : piece && choices.find((x) => same(x, piece)), price = one ? priceOf(p, one.storage) : '';
    setLines([...lines, { key: ++next.current, product: p, name: nameOf(p), piece: one ? keyOf(one) : '', qty: '1', price, was: price, gift: false }]);
  };
  const items = lines.flatMap((l): Record<string, unknown>[] => {
    const qty = Number(l.qty), typed = l.price.trim() === '' ? null : Number(l.price);
    if (!Number.isInteger(qty) || qty < 1 || qty > 10 || (typed !== null && !(typed >= 0))) return [];
    const own = { qty, gift: l.gift, price: l.gift || l.price === l.was ? null : typed };
    if (l.id) return [{ id: l.id, ...own }];
    const piece = choicesOf(l.product!).find((x) => keyOf(x) === l.piece);
    return piece ? [{ slug: l.product!.slug, storage: piece.storage || null, color: piece.color || null, ...own }] : [];
  });
  const complete = lines.length > 0 && items.length === lines.length;
  const asked = JSON.stringify({ number: o.number, items, payment_method: way, zone_id: way === 'cod' ? zone : null });
  const before = useRef(asked).current, changed = asked !== before;
  // The database says what comes out, a moment after the last key. Only looking changes nothing.
  useEffect(() => {
    if (!complete || !changed) { setAfter(null); setProblem(null); return; }
    let current = true;
    const t = setTimeout(() => send<After>('staff/change', JSON.parse(asked)).then((a) => { if (current) { setAfter(a); setProblem(null); } }, (e: SendError) => { if (current) { setAfter(null); setProblem(e.message); } }), 250);
    return () => { current = false; clearTimeout(t); };
  }, [asked, complete]);
  const short = after?.lines.findIndex((l) => !l.available) ?? -1;
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      const wrong = (field: string, text: string) => new SendError(text, 'check_fields', { [field]: text });
      if (!lines.length) throw wrong('find', 'An order needs at least one thing. Cancel it if they want nothing any more.');
      if (!complete) throw wrong('piece', 'Choose the colour, the size and how many, from 1 to 10.');
      if (way === 'cod' && zones.length && !zone) throw wrong('zone_id', 'Choose a delivery area.');
      if (way === 'cod' && !(v.city ?? o.city ?? '').trim()) throw wrong('city', 'Enter the town or city.');
      if (!after || short >= 0) throw new SendError(problem ?? (short >= 0 ? `There are not enough of ${lines[short].name}.` : 'The new total is not there yet. Try again.'), 'quote');
      await save({ path: 'change', ...JSON.parse(asked), seen: o.updated_at, expected_total: Number(after.total), city: v.city ?? '', address: v.address ?? '' });
      say(`${o.number} is changed`);
      box.current?.close();
    });
  };
  const leave = async () => { if (!changed || await ask(unsaved)) box.current?.close(); };
  return (
    <dialog class="dk-move" ref={box} onClose={onClose} onCancel={(e) => { if (e.target === box.current && changed) { e.preventDefault(); void leave(); } }} aria-labelledby="dk-change-title">
      <form method="post" ref={form} noValidate onSubmit={submit}>
        <header><h2 id="dk-change-title">Change {o.number}</h2><button class="btn small quiet" type="button" onClick={() => void leave()}>Close</button></header>
        <ul class="dk-lines dk-changes">{lines.map((l, i) => {
          const choices = l.product ? choicesOf(l.product) : [], at = after?.lines[i];
          return (
            <li key={l.key}><b>{l.name}{l.id && l.piece && <small>{l.piece}</small>}</b>
              <button class="link" type="button" aria-label={`Take out ${l.name}`} onClick={() => setLines(lines.filter((x) => x.key !== l.key))}>Take out</button>
              {choices.length > 1 && <label class="field"><span class="sr">Which {l.name}?</span><select value={l.piece} aria-invalid={fields.piece && !l.piece ? 'true' : undefined} onChange={(e) => { const piece = (e.target as HTMLSelectElement).value, price = piece ? priceOf(l.product!, piece.split('|')[0]) : ''; change(l.key, { piece, price, was: price }); }}><option value="">Choose which one</option>{choices.map((x) => <option value={keyOf(x)} key={keyOf(x)}>{pieceName(x)}{l.product!.preorder ? '' : `, ${x.stock} in stock`}</option>)}</select></label>}
              <label class="field dk-qty"><span>How many</span><input type="number" min="1" max="10" step="1" inputMode="numeric" value={l.qty} aria-label={`How many ${l.name}`} aria-invalid={at && !at.available ? 'true' : undefined} onInput={(e) => change(l.key, { qty: (e.target as HTMLInputElement).value })} /></label>
              <label class="field dk-qty"><span>Price for one, $</span><input type="number" min="0" step="any" inputMode="decimal" disabled={l.gift} placeholder="To agree" value={l.gift ? '0' : l.price} aria-label={`Price for one ${l.name}, in $`} onInput={(e) => change(l.key, { price: (e.target as HTMLInputElement).value })} /></label>
              <label class="dk-check"><input type="checkbox" checked={l.gift} aria-label={`${l.name} is a gift`} onChange={(e) => change(l.key, { gift: (e.target as HTMLInputElement).checked })} />A gift</label>
              {at && !at.available && <p class="error" role="status">There are only {at.left} for this order.</p>}</li>
          );
        })}</ul>
        <Picker products={data.products.filter((p) => p.active)} label="Add something" name="find" error={fields.find} off={(p) => !choicesOf(p).length} onPick={add} none={() => <p class="soft">Nothing in the shop matches that.</p>}
          side={(p) => (!choicesOf(p).length ? 'Sold out' : p.price_on_request ? 'Price to agree' : money(Number(p.price)))} />
        {fields.piece && !complete && <p class="error">{fields.piece}</p>}
        <fieldset><legend class="label">How do they get it?</legend><div class="choices">{([['cod', 'We deliver it'], ['pickup', 'They pick it up']] as const).map(([w, label]) => <label class="choice" key={w}><input type="radio" name="way" checked={way === w} onChange={() => setWay(w)} /><span>{label}</span></label>)}</div></fieldset>
        {way === 'cod' && zones.length > 0 && <fieldset><legend class="label">Delivery area</legend><div class="choices">{zones.map((z) => <label class="choice" key={z.id}><input type="radio" name="zone" checked={zone === z.id} aria-invalid={fields.zone_id ? 'true' : undefined} onChange={() => setZone(z.id)} /><span>{z.name_en}<small class="num">{money(Number(z.fee))}</small></span></label>)}</div>{fields.zone_id && <p class="error">{fields.zone_id}</p>}</fieldset>}
        {way === 'cod' && (o.payment_method === 'pickup' || zone !== o.zone_id) && <div class="dk-half"><Field label="Town or city" name="city" autocomplete="off" maxLength={80} defaultValue={o.city ?? ''} error={fields.city} /><Field label="Street, building and floor" name="address" autocomplete="off" maxLength={300} defaultValue={o.address ?? ''} error={fields.address} /></div>}
        {(problem || (message && !Object.keys(fields).length)) && <Note>{problem ?? message}</Note>}
        <footer><p class="dk-after num" aria-live="polite">Total: <b>{money(Number(o.total))}</b>{after && Number(after.total) !== Number(o.total) && <> becomes <b>{money(Number(after.total))}</b></>}{after && Number(after.discount) > 0 && `, with ${money(Number(after.discount))} off`}</p><button class="btn lime" disabled={busy || !changed}>{busy ? 'Saving' : 'Save'}</button></footer>
      </form>
    </dialog>
  );
}

/** Something comes back after it was delivered: which one, in what state, and what they got for it. */
export function TakeBack({ order: o, data, save, go, onClose }: Part & { order: Order; go: Go; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null), key = useMemo(() => crypto.randomUUID(), []);
  const can = o.order_items.filter((i) => i.quantity > i.returned);
  const [item, setItem] = useState(can[0]);
  const [qty, setQty] = useState('1');
  const phones = data.ledger?.phones.some((f) => f.order?.number === o.number && f.product_id === item?.product_id) ?? false;
  const [to, setTo] = useState<'shelf' | 'broken' | 'ledger'>('shelf');
  const [typed, setTyped] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const { busy, message, fields, form, run } = useSubmit();
  useLayoutEffect(() => box.current?.showModal(), []);
  useEffect(() => { if (phones) setTo('ledger'); else if (to === 'ledger') setTo('shelf'); }, [phones]);
  if (!item) return null;
  const left = item.quantity - item.returned, most = Number(item.unit_price) * item.quantity - Number(item.refunded), amount = typed ?? String(Math.min(most, Number(item.unit_price) * (Number(qty) || 0)));
  const canTell = to !== 'ledger' && Boolean(data.ledger?.link?.allowed.includes('expense'));
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      await save({ type: 'order_return', number: o.number, key, item: item.id, qty: Number(qty), to, amount: amount.trim() ? Number(amount) : 0, pay_how: v.pay_how, note: v.note, ledger: canTell && v.ledger === 'on' });
      say('It is written down');
      setDone(true);
    });
  };
  const again = () => { startOrder({ name: o.customer_name, phone: o.phone, city: o.city ?? '', address: o.address ?? '', note: `Instead of ${item.name} from ${o.number}` }); box.current?.close(); go('Orders', '', 'add'); };
  return (
    <dialog class="dk-move" ref={box} onClose={onClose} aria-labelledby="dk-back-title">
      {done ? <div><header><h2 id="dk-back-title">It came back</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></header>
        <p>Do they take something else instead? Write down a new order for them. Their name and address are in it already.</p>
        <footer><button class="btn quiet" type="button" onClick={() => box.current?.close()}>No, that is all</button><button class="btn lime" type="button" onClick={again}>New order for them</button></footer></div>
        : <form method="post" ref={form} noValidate onSubmit={submit}>
          <header><h2 id="dk-back-title">What came back?</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></header>
          {can.length > 1 && <fieldset><legend class="sr">Which one?</legend><div class="choices">{can.map((i) => <label class="choice" key={i.id}><input type="radio" name="item" checked={i === item} onChange={() => { setItem(i); setQty('1'); setTyped(null); }} /><span>{own(i.name)}<small>{[i.storage, i.color].filter(Boolean).join(', ')}</small></span></label>)}</div></fieldset>}
          {can.length === 1 && <p><b>{own(item.name)}</b> {[item.storage, item.color].filter(Boolean).join(', ')}</p>}
          <fieldset><legend class="label">Where does it go?</legend><div class="choices">{([['shelf', 'Back on the shelf'], ['broken', 'It is broken'], ...(phones ? [['ledger', 'Back in the ledger']] : [])] as ['shelf' | 'broken' | 'ledger', string][]).map(([w, label]) => <label class="choice" key={w}><input type="radio" name="to" checked={to === w} onChange={() => setTo(w)} /><span>{label}</span></label>)}</div></fieldset>
          {phones && <p class="notice">This phone is one of your ledger. Take the sale back there, and it comes to the shop again by itself.</p>}
          <div class="dk-3">
            {left > 1 && <Field label={`How many of ${left}`} name="qty" type="number" min="1" max={left} step="1" inputMode="numeric" value={qty} onInput={(e) => { setQty((e.target as HTMLInputElement).value); setTyped(null); }} error={fields.qty} />}
            <Field label="Money back, in $" name="amount" type="number" min="0" step="any" inputMode="decimal" value={amount} onInput={(e) => setTyped((e.target as HTMLInputElement).value)} error={fields.amount} />
            <Field label="How" name="pay_how" defaultValue="cash">{Object.keys(payWays).map((k) => <option key={k} value={k}>{payName(k)}</option>)}</Field>
          </div>
          <Field label="What was wrong (optional)" name="note" maxLength={300} error={fields.note} />
          {canTell && <label class="dk-check"><input type="checkbox" name="ledger" /><span>Ask for it in the ledger too</span></label>}
          {message && !Object.keys(fields).length && <Note>{message}</Note>}
          <footer><p class="dk-after">What they got back is taken off the sales of today.</p><button class="btn lime" disabled={busy}>{busy ? 'Saving' : 'Save'}</button></footer>
        </form>}
    </dialog>
  );
}
