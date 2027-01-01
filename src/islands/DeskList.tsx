import { useEffect, useMemo, useState } from 'preact/hooks';
import { SendError } from '~/client/send';
import { isImei, productWith } from '~/lib/codes';
import { money } from '~/lib/money';
import { listed, pieceName, same } from '~/lib/pieces';
import type { Piece } from '~/lib/types';
import { ask, say, useMore } from './desk-parts';
import { linkTo, nameOf, type DeskProduct, type Part } from './desk-types';
import { Camera, NewCode, Picker, ScanWindow, type Heard } from './DeskScan';
import { Ico, Note, useSubmit } from './ui';

const some = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const keyOf = (id: number, x: Pick<Piece, 'storage' | 'color'>) => `${id}|${x.storage}|${x.color}`;
const whole = (v: string) => (v.trim() && Number.isInteger(Number(v)) && Number(v) >= 0 ? Number(v) : null);
/** One that lies in the ledger is counted there. */
const counts = (p: DeskProduct) => !p.ledger;

/** Prices and pieces of many products, typed in one list like in a spreadsheet. Only what changed is saved, all of it or nothing. */
export function TypeList({ rows, save, back }: { rows: DeskProduct[]; save: Part['save']; back: string }) {
  const [prices, setPrices] = useState<Record<string, string>>({}), [pieces, setPieces] = useState<Record<string, string>>({});
  // The list stays as it was opened: what somebody types does not make a product leave it.
  const [all] = useState(rows), now = new Map(rows.map((p) => [p.id, p])), part = useMore(all, '');
  const { busy, message, form, run } = useSubmit();
  // A reduced price has an old one next to it, and a size can have a price of its own, so those are changed on the product itself.
  const fixed = (p: DeskProduct) => p.price_on_request || p.compare_at_price != null || Object.keys(p.storage_prices).length > 0;
  const says = (p: DeskProduct) => {
    if (p.price_on_request) return 'On request';
    const all = [...new Set([...Object.values(p.storage_prices).map(Number), ...(p.storage_options.every((s) => s in p.storage_prices) && p.storage_options.length ? [] : [Number(p.price)])])].sort((a, b) => a - b);
    return `${all.length > 1 ? `${money(all[0])} to ${money(all.at(-1)!)}` : money(all[0])}${p.compare_at_price != null ? ', reduced' : ''}`;
  };
  const priced = all.flatMap((first) => { const p = now.get(first.id) ?? first, v = prices[p.id]; return v === undefined || v.trim() === '' || Number(v) === Number(p.price) ? [] : [{ p, price: Number(v) }]; });
  const counted = all.flatMap((first) => { const p = now.get(first.id) ?? first, [x] = listed(p), v = pieces[p.id]; return v === undefined || v.trim() === '' || Number(v) === x.stock ? [] : [{ p, x, quantity: whole(v) }]; });
  const n = priced.length + counted.length;
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    void run(async () => {
      if (priced.some(({ price }) => !(price > 0))) throw new SendError('A price has to be more than 0.', 'form');
      if (counted.some(({ quantity }) => quantity === null)) throw new SendError('Check how many there are: whole numbers only.', 'form');
      const under = priced.filter(({ p, price }) => p.cost_price != null && price < Number(p.cost_price));
      if (under.length && !await ask({ title: 'Less than you paid?', text: under.slice(0, 4).map(({ p, price }) => `${nameOf(p)}: ${money(price)}, it cost you ${money(Number(p.cost_price))}.`).join(' '), yes: 'Yes, save it', no: 'Go back', bad: false })) return;
      await save({
        path: 'list', note: 'Typed in the list', prices: priced.map(({ p, price }) => ({ id: p.id, was: Number(p.price), was_sizes: p.storage_prices, price, sizes: p.storage_prices })),
        counts: counted.map(({ p, x, quantity }) => ({ key: crypto.randomUUID(), product_id: p.id, pieces: [{ storage: x.storage, color: x.color, quantity }] })),
      });
      setPrices({}); setPieces({});
      say(`${some(n, 'change is', 'changes are')} saved`);
    });
  };
  const put = (to: typeof setPrices, id: number) => (e: Event) => { const { value } = e.target as HTMLInputElement; to((was) => ({ ...was, [id]: value })); };
  return (
    <form method="post" class="dk-typing" ref={form} noValidate onSubmit={submit} data-dirty={n > 0 || undefined}>
      <p class="soft">Type a new price or how many there are. What you do not touch stays as it is. Prices that are reduced or differ by size open on the product itself. These are the {some(all.length, 'product', 'products')} your list showed: search or choose a category there first for a shorter one.</p>
      <p class="dk-cols" aria-hidden="true"><span>Product</span><span>Price in $</span><span>In stock</span></p>
      <ul class="dk-typed">{part.rows.map((first) => {
        const p = now.get(first.id) ?? first, parts = listed(p);
        return (
          <li key={p.id}><span class="dk-title"><b>{nameOf(p)}</b><small>{[p.code, !p.active && 'Hidden from the shop', p.place].filter(Boolean).join(', ')}</small></span>
            {fixed(p) ? <a class="link" href={linkTo('Products', '', String(p.id))}>{says(p)}</a> : <label class="field"><span class="sr">Price of {nameOf(p)}</span><input type="number" min="0" step="any" inputMode="decimal" value={prices[p.id] ?? String(Number(p.price))} data-new={priced.some((x) => x.p.id === p.id) || undefined} onInput={put(setPrices, p.id)} /></label>}
            {parts.length > 1 || !counts(p) ? <a class="link" href={linkTo('Products', '', counts(p) ? `count-${p.id}` : String(p.id))}>{p.stock} in {counts(p) ? 'all' : 'your ledger'}</a> : <label class="field"><span class="sr">How many of {nameOf(p)}</span><input type="number" min="0" step="1" inputMode="numeric" value={pieces[p.id] ?? String(parts[0].stock)} data-new={counted.some((x) => x.p.id === p.id) || undefined} onInput={put(setPieces, p.id)} /></label>}</li>
        );
      })}</ul>
      {part.more}
      {message && <Note>{message}</Note>}
      <footer class="dk-savebar"><p class="num" aria-live="polite">{n ? some(n, 'change', 'changes') : 'Nothing changed yet'}</p><a class="btn quiet" href={back}>Back</a><button class="btn lime" disabled={busy || !n}>{busy ? 'Saving' : 'Save'}</button></footer>
    </form>
  );
}

/** What was counted so far stays on this device until it is saved, so a phone that locks loses nothing. */
const kept = {
  get: (): Record<string, number> => { try { return JSON.parse(localStorage.getItem('dk-count') ?? '{}') ?? {}; } catch { return {}; } },
  set: (v: Record<string, number>) => { try { if (Object.keys(v).length) localStorage.setItem('dk-count', JSON.stringify(v)); else localStorage.removeItem('dk-count'); } catch { /* It lives as long as the page. */ } },
};
interface Row { key: string; p: DeskProduct; x: Piece }

/** Counting the shelf: every box that is scanned is one more. At the end stands what is not the way the shop thinks, and one tap makes it right. */
export function CountShelf({ data, save }: Part) {
  const [got, setGot] = useState(kept.get), [part, setPart] = useState('');
  const [scanning, setScanning] = useState(false), [heard, setHeard] = useState<Heard | null>(null), [unknown, setUnknown] = useState('');
  const { busy, message, run } = useSubmit();
  useEffect(() => kept.set(got), [got]);
  const products = data.products.filter((p) => !p.archived_at && !p.preorder && counts(p));
  const rows = useMemo(() => products.flatMap((p) => listed(p).map((x): Row => ({ key: keyOf(p.id, x), p, x }))), [data.products]);
  const done = rows.filter((r) => r.key in got), wrong = done.filter((r) => got[r.key] !== r.x.stock);
  // With a part of the shop chosen: what should be there and nobody has counted.
  const left = part ? rows.filter((r) => !(r.key in got) && r.x.stock > 0 && (part === 'all' || String(r.p.category_id) === part)) : [];
  const title = (r: Row) => [nameOf(r.p), pieceName(r.x)].filter(Boolean).join(', ');
  const add = (p: DeskProduct, piece?: Pick<Piece, 'storage' | 'color'>, scanned = true) => {
    const all = listed(p), one = all.length === 1 ? all[0] : piece && all.find((x) => same(x, piece));
    if (!counts(p)) return setHeard({ text: `${nameOf(p)} is in your ledger, and is counted there.`, bad: true });
    if (!one) {
      setGot((was) => ({ ...Object.fromEntries(all.map((x) => [keyOf(p.id, x), 0])), ...was }));
      return setHeard({ text: `${nameOf(p)} has several sizes or colours. Type below how many there are of each.`, bad: scanned });
    }
    const key = keyOf(p.id, one), n = (got[key] ?? 0) + (scanned ? 1 : 0);
    setGot((was) => ({ ...was, [key]: scanned ? (was[key] ?? 0) + 1 : was[key] ?? one.stock }));
    setHeard({ text: `${[nameOf(p), pieceName(one)].filter(Boolean).join(', ')}: ${some(n, 'piece')}` });
  };
  const scanned = (code: string) => { const hit = productWith(data.products, code); if (hit) add(hit.product, hit.piece); else if (isImei(code)) setHeard({ text: 'That is an IMEI. Scan the barcode next to it.', bad: true }); else setUnknown(code); };
  const keep = () => void run(async () => {
    const by = new Map<number, Row[]>();
    for (const r of wrong) by.set(r.p.id, [...(by.get(r.p.id) ?? []), r]);
    // What was right needs no line in the book.
    if (by.size) await save({ path: 'list', note: 'Counted the shelf', counts: [...by].map(([product_id, list]) => ({ key: crypto.randomUUID(), product_id, pieces: list.map((r) => ({ storage: r.x.storage, color: r.x.color, quantity: got[r.key] })) })) });
    setGot({});
    say(wrong.length ? `${some(wrong.length, 'number is', 'numbers are')} right again` : 'Everything was right');
  });
  const clear = async () => { if (await ask({ title: 'Start the count again?', text: `What you counted so far is gone then: ${some(done.length, 'line')}.`, yes: 'Start again', no: 'Keep counting' })) setGot({}); };
  return (
    <div class="dk-count">
      <p class="soft">Scan every box on the shelf, or look a product up. Each scan is one more. Nothing changes in the shop until you save.</p>
      <div class="dk-adding"><Picker products={products} label="Look a product up" side={(p) => `${p.stock} in stock`} onPick={(p, piece, whole) => add(p, piece, Boolean(whole))} /><button class="btn lime" type="button" onClick={() => { setHeard(null); setScanning(true); }}><Ico name="scan" size={20} />Scan</button></div>
      {done.length > 0 && <section><h3>Counted so far</h3>
        <ul class="dk-typed dk-counted">{done.map((r) => <li key={r.key}><span class="dk-title"><b>{nameOf(r.p)}</b><small>{pieceName(r.x)}</small></span><span class="num" data-off={got[r.key] !== r.x.stock || undefined}>{r.x.stock} in the shop</span>
          <label class="field"><span class="sr">Counted: {title(r)}</span><input type="number" min="0" step="1" inputMode="numeric" value={got[r.key]} data-new={got[r.key] !== r.x.stock || undefined} onInput={(e) => { const n = whole((e.target as HTMLInputElement).value); if (n !== null) setGot((was) => ({ ...was, [r.key]: n })); }} /></label>
          <button class="link" type="button" aria-label={`Leave out ${title(r)}`} onClick={() => setGot(({ [r.key]: _out, ...rest }) => rest)}>Leave out</button></li>)}</ul></section>}
      <label class="field dk-short"><span>Is anything missing?</span><select value={part} onChange={(e) => setPart((e.target as HTMLSelectElement).value)}><option value="">Only what I counted</option>{data.categories.map((c) => <option value={c.id} key={c.id}>Everything in {c.name_en}</option>)}<option value="all">Everything in the shop</option></select></label>
      {left.length > 0 && <section><h3>Not counted yet</h3><ul class="dk-typed dk-counted">{left.slice(0, 200).map((r) => <li key={r.key}><span class="dk-title"><b>{nameOf(r.p)}</b><small>{[pieceName(r.x), r.p.place].filter(Boolean).join(', ')}</small></span><span class="num">{r.x.stock} in the shop</span>
        <button class="btn small quiet" type="button" aria-label={`All there: ${title(r)}`} onClick={() => setGot((was) => ({ ...was, [r.key]: r.x.stock }))}>All there</button><button class="link" type="button" aria-label={`None left: ${title(r)}`} onClick={() => setGot((was) => ({ ...was, [r.key]: 0 }))}>None left</button></li>)}</ul>{left.length > 200 && <p class="soft">And {left.length - 200} more.</p>}</section>}
      {part && !left.length && <p class="notice good">Everything there is counted.</p>}
      {message && <Note>{message}</Note>}
      {done.length > 0 && <footer class="dk-savebar"><p class="num" aria-live="polite">{wrong.length ? `${some(wrong.length, 'number')} to correct` : 'All right so far'}</p><button class="btn quiet" type="button" onClick={() => void clear()}>Start again</button><button class="btn lime" type="button" disabled={busy} onClick={keep}>{busy ? 'Saving' : wrong.length ? 'Make the shop right' : 'Done'}</button></footer>}
      {scanning && <ScanWindow title={unknown ? 'A new code' : 'Count by scanning'} close="Done" onClose={() => { setScanning(false); setUnknown(''); }}>
        {unknown ? <NewCode code={unknown} data={data} save={save} onBack={() => setUnknown('')} onNew={() => { setUnknown(''); setHeard({ text: 'Put it aside. Add it under Products afterwards.', bad: true }); }} onDone={(p, piece) => { add(p, piece); setUnknown(''); }} />
          : <Camera wanted="goods" heard={heard} onCode={scanned} />}
      </ScanWindow>}
    </div>
  );
}
