import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { shopDay } from '~/lib/day';
import { SendError } from '~/client/send';
import { money } from '~/lib/money';
import { newPrice } from '~/lib/new-price';
import { say } from './desk-parts';
import { nameOf, type DeskProduct, type Part } from './desk-types';
import { Field, niceDate, Note, useSubmit } from './ui';

const count = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
interface Change { id: number; was: number; was_sizes: Record<string, number>; price: number; sizes: Record<string, number> }

/** One step for many prices: what the list shows goes up or down together. Every new price stands next to the old one before anything is saved, and one tap brings them back. */
export function ManyPrices({ rows, data, save, onClose, start }: { rows: DeskProduct[]; onClose(): void; /** Opens as an offer, this many percent cheaper. */ start?: number } & Part) {
  const box = useRef<HTMLDialogElement>(null);
  const { saleTitle, saleEnds } = data.settings, running = Boolean(saleEnds);
  /** An offer shows the old price next to the new one, and puts it back by itself after its last day. */
  const [offer, setOffer] = useState(start !== undefined);
  const [title, setTitle] = useState(saleTitle), [until, setUntil] = useState(saleEnds ? shopDay(new Date(saleEnds)) : '');
  const [upward, setUp] = useState(true), up = upward && !offer;
  const [by, setBy] = useState(start ? String(start) : '');
  const [percent, setPercent] = useState(true);
  const [step, setStep] = useState(1);
  const [done, setDone] = useState<Change[] | null>(null);
  const { busy, message, fields, form, run } = useSubmit();
  useLayoutEffect(() => box.current?.showModal(), []);
  const could = rows.filter((p) => !p.price_on_request && p.compare_at_price == null && Number(p.price) > 0 && (!offer || p.active)), left = rows.length - could.length;
  const others = data.products.filter((p) => p.active && p.compare_at_price != null && !p.price_on_request).length;
  const n = Number(by), turn = { by: up ? n : -n, percent, step }, right = n > 0 && (!percent || up || n < 100);
  const changes = right ? could.map((p): Change & { p: DeskProduct } => ({ p, id: p.id, was: Number(p.price), was_sizes: p.storage_prices, price: newPrice(Number(p.price), turn), sizes: Object.fromEntries(Object.entries(p.storage_prices).map(([size, price]) => [size, newPrice(Number(price), turn)])) }))
    .filter((c) => (offer ? c.price < c.was : c.price !== c.was || Object.entries(c.sizes).some(([size, price]) => price !== Number(c.was_sizes[size])))) : [];
  // Only the owner is sent what goods cost.
  const under = changes.filter((c) => c.p.cost_price != null && Math.min(c.price, ...Object.values(c.sizes)) < Number(c.p.cost_price));
  const sell = () => void run(async () => {
    if (!until) throw new SendError('Choose the last day of the offer.', 'check_fields', { until: 'Choose the last day of the offer.' });
    await save({ path: 'prices', changes: changes.map(({ id, was, was_sizes, price, sizes }) => ({ id, was, was_sizes, price, sizes })), offer: { title, until } });
    say(`The offer is on until ${niceDate(until)}`);
    onClose();
  });
  const put = (list: Change[], word: string, next: Change[] | null) => void run(async () => {
    await save({ path: 'prices', changes: list.map(({ id, was, was_sizes, price, sizes }) => ({ id, was, was_sizes, price, sizes })) });
    say(`${count(list.length, 'price is', 'prices are')} ${word}`);
    setDone(next);
  });
  return (
    <dialog class="dk-move dk-many" ref={box} onClose={onClose} aria-labelledby="dk-many-title">
      <form method="post" ref={form} noValidate onSubmit={(e) => { e.preventDefault(); if (!changes.length) return; if (offer) sell(); else put(changes, 'new', changes.map((c) => ({ id: c.id, was: c.price, was_sizes: c.sizes, price: c.was, sizes: c.was_sizes }))); }}>
        <header><h2 id="dk-many-title">Change many prices</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></header>
        {done ? <>
          <p>{count(done.length, 'product has', 'products have')} a new price. Customers see it now.</p>
          {message && <Note>{message}</Note>}
          <footer><button class="btn quiet" type="button" disabled={busy} onClick={() => put(done, 'back as they were', null)}>Put the old prices back</button><button class="btn lime" type="button" onClick={() => box.current?.close()}>Done</button></footer>
        </> : <>
          <p class="soft">This is for the {count(could.length, 'product', 'products')} your list shows now. To change only some, search or choose a category first.{left > 0 && ` ${left} ${left === 1 ? 'is' : 'are'} on sale${offer ? ', hidden' : ''} or without a price, and stay as they are.`}</p>
          <fieldset><legend class="label">What is it?</legend><div class="choices">{([[false, 'New prices'], [true, 'An offer that ends']] as const).map(([v, label]) => <label class="choice" key={label}><input type="radio" name="kind" checked={offer === v} onChange={() => setOffer(v)} /><span>{label}</span></label>)}</div></fieldset>
          {offer && <><div class="dk-half"><Field label="Last day" name="until" type="date" min={shopDay()} value={until} error={fields.until} onInput={(e) => setUntil((e.target as HTMLInputElement).value)} /><Field label="Name of the offer (optional)" name="title" maxLength={60} placeholder="End of year sale" value={title} onInput={(e) => setTitle((e.target as HTMLInputElement).value)} /></div>
            <p class="soft">Customers see the old price next to the new one. After the last day every price goes back by itself.{(running || others > 0) && ` The shop has one offer at a time: ${count(others, 'product that is', 'products that are')} reduced already ${others === 1 ? 'ends' : 'end'} on the same day.`}</p></>}
          {!offer && <fieldset><legend class="label">Which way?</legend><div class="choices">{([[true, 'Up'], [false, 'Down']] as const).map(([v, label]) => <label class="choice" key={label}><input type="radio" name="way" checked={up === v} onChange={() => setUp(v)} /><span>{label}</span></label>)}</div></fieldset>}
          <div class="dk-3">
            <label class="field"><span>{offer ? 'How much less' : 'By how much'}</span><input type="number" name="by" min="0" step="any" inputMode="decimal" placeholder={percent ? '5' : '10'} value={by} onInput={(e) => setBy((e.target as HTMLInputElement).value)} /></label>
            <label class="field"><span>In</span><select value={percent ? 'p' : 'd'} onChange={(e) => setPercent((e.target as HTMLSelectElement).value === 'p')}><option value="p">Percent</option><option value="d">Dollars</option></select></label>
            <label class="field"><span>Round to</span><select value={step} onChange={(e) => setStep(Number((e.target as HTMLSelectElement).value))}><option value="1">Whole dollars</option><option value="5">5 dollars</option><option value="10">10 dollars</option><option value="0">Keep the cents</option></select></label>
          </div>
          {under.length > 0 && <p class="notice">{count(under.length, 'product would', 'products would')} cost less than you paid: {under.slice(0, 3).map((c) => nameOf(c.p)).join(', ')}{under.length > 3 && ' and more'}.</p>}
          {changes.length > 0 && <ul class="dk-sum">{changes.slice(0, 200).map((c) => <li key={c.id}><span>{nameOf(c.p)}{Object.keys(c.sizes).length > 0 && <small>{Object.entries(c.sizes).map(([size, price]) => `${size} ${money(price)}`).join(', ')}</small>}</span><span class="num"><s>{money(c.was)}</s> {money(c.price)}</span></li>)}{changes.length > 200 && <li><span>And {changes.length - 200} more</span></li>}</ul>}
          {message && !fields.until && <Note>{message}</Note>}
          <footer><span /><button class="btn lime" disabled={busy || !changes.length}>{busy ? 'Saving' : offer ? (changes.length ? `Start the offer on ${count(changes.length, 'product', 'products')}` : 'Start the offer') : changes.length ? `Change ${count(changes.length, 'price', 'prices')}` : 'Change the prices'}</button></footer>
        </>}
      </form>
    </dialog>
  );
}
