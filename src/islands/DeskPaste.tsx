import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import { openSheet } from '~/client/sheet';
import { money } from '~/lib/money';
import { columnNames, productsOf, readSheet, sheetOf, type Column, type NewProduct, type Sheet } from '~/lib/paste';
import { ask, say, unsaved } from './desk-parts';
import type { Part } from './desk-types';
import { Note, useSubmit } from './ui';

const count = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
/** So many go in one step: the free plan gives each step a few milliseconds. */
const step = 25;

/** Many new products out of a list somebody has already. What was understood stands there before anything is saved, and every column can be corrected. */
export function PasteProducts({ data, save, onClose }: Part & { onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState('');
  const [file, setFile] = useState<{ name: string; cells: string[][] } | null>(null);
  /** The columns somebody corrected. They belong to this list only. */
  const [own, setOwn] = useState<Column[] | null>(null);
  const [show, setShow] = useState(true);
  const [done, setDone] = useState<number | null>(null);
  const [at, setAt] = useState(0);
  const { busy, message, form, run } = useSubmit();
  const owner = data.staff.role === 'owner';
  useLayoutEffect(() => box.current?.showModal(), []);
  const read: Sheet = useMemo(() => (file ? sheetOf(file.cells) : readSheet(text)), [file, text]), sheet = own ? { ...read, columns: own } : read;
  const { ready, wrong } = useMemo(() => productsOf(sheet, { ...data, owner }, show), [sheet.rows, sheet.columns, data.products, data.categories, show]);
  const fresh = ready.filter((r) => !r.there), there = ready.length - fresh.length, pieces = fresh.reduce((n, r) => n + r.pieces, 0);
  const width = sheet.columns.length, sample = sheet.rows.slice(0, sheet.head ? 4 : 3), choices = columnNames.filter(([c]) => owner || c !== 'cost');
  const change = (next: string) => { setText(next); setFile(null); setOwn(null); };
  const open = (chosen?: File) => chosen && void run(async () => {
    const got = await openSheet(chosen);
    setOwn(null);
    if ('text' in got) { setFile(null); setText(got.text); } else setFile({ name: chosen.name, cells: got.cells });
  });
  const column = (i: number, to: Column) => setOwn(sheet.columns.map((c, n) => (n === i ? to : c === to ? '' : c)));
  const put = () => void run(async () => {
    const list: NewProduct[] = fresh.map((r) => r.product);
    setAt(0);
    try {
      // All but the last step leave the desk as it is, so it is read again only once.
      for (let i = 0; i < list.length; i += step) {
        const change = { products: list.slice(i, i + step) };
        if (i + step < list.length) await send('staff/products', change); else await save({ path: 'products', ...change });
        setAt(Math.min(list.length, i + step));
      }
    } catch (e) {
      // The database leaves out what went in before the connection was lost.
      const { message: why, code } = e as SendError;
      throw new SendError(`${why} Then tap the button again: nothing goes in twice.`, code);
    }
    say(`${count(list.length, 'product is', 'products are')} in`);
    setDone(list.length);
  });
  const typed = Boolean(text.trim() || file) && done === null;
  const leave = async () => { if (!typed || await ask(unsaved)) box.current?.close(); };
  return (
    <dialog class="dk-move dk-paste" ref={box} onClose={onClose} onCancel={(e) => { e.preventDefault(); void leave(); }} aria-labelledby="dk-paste-title">
      <form method="post" ref={form} noValidate data-dirty={typed || undefined} onSubmit={(e) => { e.preventDefault(); if (fresh.length) put(); }}>
        <header><h2 id="dk-paste-title">Add many products</h2><button class="btn small quiet" type="button" onClick={() => void leave()}>Close</button></header>
        {done !== null ? <>
          <p>{count(done, 'product is', 'products are')} in your list{show ? ', and customers see them now' : ', hidden from customers'}. What is missing next are their photos: the list “Something is missing” shows them one by one.</p>
          <footer><a class="btn quiet" href={show ? '#Products/finish' : '#Products/hidden'} onClick={() => box.current?.close()}>{show ? 'See what is missing' : 'See the hidden ones'}</a><button class="btn lime" type="button" onClick={() => box.current?.close()}>Done</button></footer>
        </> : <>
          {file ? <p class="dk-fixed"><b>{file.name}</b><button class="link" type="button" onClick={() => change('')}>Use something else</button></p> : (
            <label class="field"><span>Your list</span><textarea name="list" rows={text.trim() ? 4 : 7} spellcheck={false} placeholder={'MagSafe charger - 20$\n5 x Clear case iPhone 16 Pro - 12$'} value={text} onInput={(e) => change((e.target as HTMLTextAreaElement).value)} />
              <span class="hint">Copy the rows in Excel or Google Sheets and paste them here. One product on each line with its price works too.</span></label>)}
          {!file && !text.trim() && <p><label class="btn small quiet"><input class="sr" type="file" accept=".xlsx,.csv,.tsv,.txt,text/csv,text/plain,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" disabled={busy} onChange={(e) => { const input = e.target as HTMLInputElement; open(input.files?.[0]); input.value = ''; }} />Open an Excel file</label></p>}
          {width > 1 && <section><h3>Is this right?</h3><p class="soft">Say what each column is, if one is wrong.</p>
            <div class="dk-cols" tabIndex={0} role="region" aria-label="The first rows of your list"><table><thead><tr>{sheet.columns.map((c, i) => <th key={i}><select aria-label={`Column ${i + 1} is`} value={c} onChange={(e) => column(i, (e.target as HTMLSelectElement).value as Column)}>{choices.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></th>)}</tr></thead>
              <tbody>{sample.map((row, n) => <tr key={n} data-head={sheet.head && n === 0 || undefined}>{sheet.columns.map((c, i) => <td key={i} data-out={!c || undefined}>{row[i] ?? ''}</td>)}</tr>)}</tbody></table></div></section>}
          {fresh.length > 0 && <section><h3>{count(fresh.length, 'new product', 'new products')}, {count(pieces, 'piece', 'pieces')}</h3>
            <ul class="dk-sum">{fresh.slice(0, 300).map(({ product: p, pieces: n }) => {
              const more = [p.condition === 'new' ? '' : 'Pre-owned', p.storage_options.map((s) => (p.storage_options.length > 1 ? `${s} ${money(p.storage_prices[s] ?? p.price)}` : s)).join(', '), p.colors.map((c) => c.name).join(', '), p.fits_all ? 'Fits every iPhone' : p.compatible_models.length ? `Fits ${p.compatible_models.join(', ')}` : ''].filter(Boolean).join('. ');
              return <li key={`${p.name_en}|${p.condition}`}><span>{p.name_en}{more && <small>{more}</small>}</span><span class="num"><small>{count(n, 'piece', 'pieces')}</small>{money(p.price)}</span></li>;
            })}</ul></section>}
          {there > 0 && <p class="soft">{count(there, 'product of the list is', 'products of the list are')} in the shop already, and {there === 1 ? 'stays as it is' : 'stay as they are'}: {ready.filter((r) => r.there).slice(0, 4).map((r) => r.product.name_en).join(', ')}{there > 4 && ' and more'}.</p>}
          {wrong.length > 0 && <div class="notice"><p>{count(wrong.length, 'line is', 'lines are')} left out:</p><ul>{wrong.slice(0, 8).map((w) => <li key={w.line}>Line {w.line}, {w.name.slice(0, 60) || 'empty'}: {w.why}</li>)}</ul>{wrong.length > 8 && <p>And {wrong.length - 8} more.</p>}</div>}
          {fresh.length > 0 && <fieldset><legend class="label">When do customers see them?</legend><div class="choices">{([[true, 'Now'], [false, 'Later, I look at them first']] as const).map(([v, label]) => <label class="choice" key={label}><input type="radio" name="when" checked={show === v} onChange={() => setShow(v)} /><span>{label}</span></label>)}</div></fieldset>}
          {message && <Note>{message}</Note>}
          <footer><span /><button class="btn lime" disabled={busy || !fresh.length}>{busy && at ? `${at} of ${fresh.length} are in` : busy ? 'Working' : fresh.length ? `Add ${count(fresh.length, 'product', 'products')}` : 'Add the products'}</button></footer>
        </>}
      </form>
    </dialog>
  );
}
