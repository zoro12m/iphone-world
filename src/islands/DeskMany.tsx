import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { money } from '~/lib/money';
import { newPrice } from '~/lib/new-price';
import { say } from './desk-parts';
import { nameOf, type DeskProduct, type Part } from './desk-types';
import { Note, useSubmit } from './ui';

const count = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
interface Change { id: number; was: number; was_sizes: Record<string, number>; price: number; sizes: Record<string, number> }

/** One step for many prices: what the list shows goes up or down together. Every new price stands next to the old one before anything is saved, and one tap brings them back. */
export function ManyPrices({ rows, save, onClose }: { rows: DeskProduct[]; save: Part['save']; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [up, setUp] = useState(true);
  const [by, setBy] = useState('');
  const [percent, setPercent] = useState(true);
  const [step, setStep] = useState(1);
  const [done, setDone] = useState<Change[] | null>(null);
  const { busy, message, form, run } = useSubmit();
  useLayoutEffect(() => box.current?.showModal(), []);
  const could = rows.filter((p) => !p.price_on_request && p.compare_at_price == null && Number(p.price) > 0), left = rows.length - could.length;
  const n = Number(by), turn = { by: up ? n : -n, percent, step }, right = n > 0 && (!percent || up || n < 100);
  const changes = right ? could.map((p): Change & { p: DeskProduct } => ({ p, id: p.id, was: Number(p.price), was_sizes: p.storage_prices, price: newPrice(Number(p.price), turn), sizes: Object.fromEntries(Object.entries(p.storage_prices).map(([size, price]) => [size, newPrice(Number(price), turn)])) }))
    .filter((c) => c.price !== c.was || Object.entries(c.sizes).some(([size, price]) => price !== Number(c.was_sizes[size]))) : [];
  // Only the owner is sent what goods cost.
  const under = changes.filter((c) => c.p.cost_price != null && Math.min(c.price, ...Object.values(c.sizes)) < Number(c.p.cost_price));
  const put = (list: Change[], word: string, next: Change[] | null) => void run(async () => {
    await save({ path: 'prices', changes: list.map(({ id, was, was_sizes, price, sizes }) => ({ id, was, was_sizes, price, sizes })) });
    say(`${count(list.length, 'price is', 'prices are')} ${word}`);
    setDone(next);
  });
  return (
    <dialog class="dk-move dk-many" ref={box} onClose={onClose} aria-labelledby="dk-many-title">
      <form method="post" ref={form} noValidate onSubmit={(e) => { e.preventDefault(); if (changes.length) put(changes, 'new', changes.map((c) => ({ id: c.id, was: c.price, was_sizes: c.sizes, price: c.was, sizes: c.was_sizes }))); }}>
        <header><h2 id="dk-many-title">Change many prices</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></header>
        {done ? <>
          <p>{count(done.length, 'product has', 'products have')} a new price. Customers see it now.</p>
          {message && <Note>{message}</Note>}
          <footer><button class="btn quiet" type="button" disabled={busy} onClick={() => put(done, 'back as they were', null)}>Put the old prices back</button><button class="btn lime" type="button" onClick={() => box.current?.close()}>Done</button></footer>
        </> : <>
          <p class="soft">This is for the {count(could.length, 'product', 'products')} your list shows now. To change only some, search or choose a category first.{left > 0 && ` ${left} ${left === 1 ? 'is' : 'are'} on sale or without a price, and stay as they are.`}</p>
          <fieldset><legend class="label">Which way?</legend><div class="choices">{([[true, 'Up'], [false, 'Down']] as const).map(([v, label]) => <label class="choice" key={label}><input type="radio" name="way" checked={up === v} onChange={() => setUp(v)} /><span>{label}</span></label>)}</div></fieldset>
          <div class="dk-3">
            <label class="field"><span>By how much</span><input type="number" name="by" min="0" step="any" inputMode="decimal" placeholder={percent ? '5' : '10'} value={by} onInput={(e) => setBy((e.target as HTMLInputElement).value)} /></label>
            <label class="field"><span>In</span><select value={percent ? 'p' : 'd'} onChange={(e) => setPercent((e.target as HTMLSelectElement).value === 'p')}><option value="p">Percent</option><option value="d">Dollars</option></select></label>
            <label class="field"><span>Round to</span><select value={step} onChange={(e) => setStep(Number((e.target as HTMLSelectElement).value))}><option value="1">Whole dollars</option><option value="5">5 dollars</option><option value="10">10 dollars</option><option value="0">Keep the cents</option></select></label>
          </div>
          {under.length > 0 && <p class="notice">{count(under.length, 'product would', 'products would')} cost less than you paid: {under.slice(0, 3).map((c) => nameOf(c.p)).join(', ')}{under.length > 3 && ' and more'}.</p>}
          {changes.length > 0 && <ul class="dk-sum">{changes.slice(0, 200).map((c) => <li key={c.id}><span>{nameOf(c.p)}{Object.keys(c.sizes).length > 0 && <small>{Object.entries(c.sizes).map(([size, price]) => `${size} ${money(price)}`).join(', ')}</small>}</span><span class="num"><s>{money(c.was)}</s> {money(c.price)}</span></li>)}{changes.length > 200 && <li><span>And {changes.length - 200} more</span></li>}</ul>}
          {message && <Note>{message}</Note>}
          <footer><span /><button class="btn lime" disabled={busy || !changes.length}>{busy ? 'Saving' : changes.length ? `Change ${count(changes.length, 'price', 'prices')}` : 'Change the prices'}</button></footer>
        </>}
      </form>
    </dialog>
  );
}
