import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { SendError } from '~/client/send';
import { lastVisitDay, repairModels, repairs } from '~/config/services';
import { own } from '~/lib/bidi';
import { shopDay } from '~/lib/day';
import { money } from '~/lib/money';
import { fullNumber, phoneProblem } from '~/lib/phone';
import { noteParts } from '~/lib/spot';
import { cancelReasons } from '~/lib/pay';
import { ask, say, unsaved } from './desk-parts';
import { toCollect } from './DeskAbout';
import { linkTo, type Go, type Order, type Part } from './desk-types';
import { Field, Ico, Note, useSubmit, values } from './ui';

/** A repair that came by WhatsApp, by phone or over the counter, written down by staff: from then on it has a reference, a paper and a place in the money. */
export function NewRepair({ data, save, go, onClose }: Part & { go: Go; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null), key = useMemo(() => crypto.randomUUID(), []);
  const [picked, setPicked] = useState<string[]>([]);
  const [here, setHere] = useState(true);
  const [model, setModel] = useState('');
  const { busy, message, fields, form, run } = useSubmit();
  useLayoutEffect(() => box.current?.showModal(), []);
  // What the price list says for these, when it knows every one of them.
  const known = picked.map((s) => data.repairPrices.find((p) => p.model.toLowerCase() === model.trim().toLowerCase() && p.service === s)?.price);
  const sum = picked.length && known.every((p) => p != null) ? known.reduce<number>((n, p) => n + Number(p), 0) : null;
  const filled = () => { const v = values(form.current!); return picked.length > 0 || [v.model, v.name, v.phone, v.details, v.quote].some(Boolean); };
  const leave = async () => { if (!filled() || await ask(unsaved)) box.current?.close(); };
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      const wrong = Object.fromEntries(Object.entries({ model: v.model.trim().length < 2 && 'Enter which phone it is.', services: !picked.length && 'Choose what needs fixing.', name: v.name.trim().length < 2 && 'Enter their name.', phone: phoneProblem(v.phone) }).filter(([, t]) => t)) as Record<string, string>;
      if (Object.keys(wrong).length) throw new SendError(Object.values(wrong)[0], 'check_fields', wrong);
      const { number } = await save<{ number: string }>({ path: 'repairs', key, model: v.model, services: picked, name: v.name, phone: v.phone, details: v.details, here, quote: v.quote ? Number(v.quote) : null, date: here ? '' : v.date ?? '', time: here ? '' : v.time ?? '' });
      say(`${number} is written down`);
      box.current?.close();
      go('Repairs', '', number);
    });
  };
  return (
    <dialog class="dk-move" ref={box} onClose={onClose} onCancel={(e) => { if (e.target === box.current && filled()) { e.preventDefault(); void leave(); } }} aria-labelledby="dk-repair-title">
      <form method="post" ref={form} noValidate onSubmit={submit}>
        <header><h2 id="dk-repair-title">New repair</h2><button class="btn small quiet" type="button" onClick={() => void leave()}>Close</button></header>
        <p class="soft">For somebody who wrote on WhatsApp, called or came in. They get a reference to follow it with, and you can print a paper.</p>
        <Field label="Which phone?" name="model" list="dk-models" autocomplete="off" maxLength={60} placeholder="iPhone 13" value={model} onInput={(e) => setModel((e.target as HTMLInputElement).value)} error={fields.model} />
        <datalist id="dk-models">{repairModels.map((m) => <option key={m} value={m} />)}</datalist>
        <fieldset><legend class="label">What is wrong?</legend><div class="choices">{repairs.map((r) => <label class="choice" key={r.slug}><input type="checkbox" name="services" checked={picked.includes(r.slug)} aria-invalid={fields.services ? 'true' : undefined} onChange={(e) => setPicked((e.target as HTMLInputElement).checked ? [...picked, r.slug] : picked.filter((s) => s !== r.slug))} /><span>{r.name}</span></label>)}</div>
          {fields.services && <p class="error">{fields.services}</p>}</fieldset>
        <div class="dk-half">
          <Field label="Their name" name="name" autocomplete="off" maxLength={80} error={fields.name} />
          <Field label="Their phone number" name="phone" type="tel" inputMode="tel" autocomplete="off" data-number error={fields.phone} />
        </div>
        <fieldset><legend class="label">Where is the phone?</legend><div class="choices">{([[true, 'We have it here'], [false, 'They will bring it']] as const).map(([v, label]) => <label class="choice" key={label}><input type="radio" name="here" checked={here === v} onChange={() => setHere(v)} /><span>{label}</span></label>)}</div></fieldset>
        <div class="dk-half">
          {!here && <Field label="Day of the visit (optional)" name="date" type="date" min={shopDay()} max={lastVisitDay()} error={fields.date} />}
          {!here && <Field label="Time (optional)" name="time" maxLength={20} placeholder="10:30" />}
          <Field label="Price in $ (optional)" name="quote" type="number" min="0" step="any" inputMode="decimal" placeholder={sum !== null ? String(sum) : 'You can add it later'} hint={sum !== null ? `Your price list says ${money(sum)}.` : undefined} error={fields.quote} />
        </div>
        <Field area label="Anything to remember (optional)" name="details" maxLength={800} placeholder="Passcode is with them, small crack on the back already" error={fields.details} />
        {message && !Object.keys(fields).length && <Note>{message}</Note>}
        <footer><span /><button class="btn lime" disabled={busy}>{busy ? 'Saving' : 'Save the repair'}</button></footer>
      </form>
    </dialog>
  );
}

const place = (o: Order) => [o.address, o.city].filter(Boolean).join(', ');
/** Whom the driver asks for: the one it is for, when that is somebody else. */
const person = (o: Order) => ({ name: o.facts?.for_name || o.customer_name, phones: [o.facts?.for_phone, o.phone, o.facts?.second_phone].filter(Boolean) as string[] });
/** What a driver has to know besides the address. */
const also = (o: Order) => [o.expected || o.facts?.best_time, o.facts?.change_for && !o.paid_on && `Change for ${o.facts.change_for}`, noteParts(o.notes ?? '').text].filter(Boolean).join('. ');
const collect = (o: Order, short = false) => (o.paid_on ? (short ? 'Paid' : 'Paid already') : o.has_price_on_request ? (short ? 'Price to agree' : 'ask the shop') : money(Number(o.total)));
const goods = (o: Order) => o.order_items.map((i) => `${i.quantity} x ${[i.name, i.storage, i.color].filter(Boolean).join(', ')}`).join('; ');

/** Everything that has to be brought to somebody, with what each one pays: to print, or to send to whoever drives. */
export function Deliveries({ rows, save, onLabels, onClose }: { rows: Order[]; save: Part['save']; onLabels(rows: Order[]): void; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => box.current?.showModal(), []);
  const { busy, message, run } = useSubmit();
  // Not every parcel goes with the same driver. At first it is all of them.
  const [out, setOut] = useState<string[]>([]), mine = rows.filter((o) => !out.includes(o.number));
  // The driver leaves with all of them, so nobody opens each order to say so.
  const here = mine.filter((o) => o.status === 'confirmed');
  const leave = () => run(async () => {
    for (const o of here) await save({ type: 'order', number: o.number, status: 'out_for_delivery' });
    say(here.length === 1 ? '1 order is on its way' : `${here.length} orders are on their way`);
  });
  const cash = mine.reduce((n, o) => n + toCollect(o), 0);
  const text = ['Deliveries', ...mine.map((o, i) => { const map = noteParts(o.notes ?? '').map; return `${i + 1}. ${person(o).name}, ${person(o).phones.join(' or ')}\n${place(o)}${map ? `\n${map}` : ''}${also(o) ? `\nNote: ${also(o)}` : ''}\n${goods(o)}\nTo collect: ${collect(o)} (${o.number})`; }), `All together: ${money(cash)}`].join('\n\n');
  return (
    <dialog class="dk-move dk-deliver" ref={box} onClose={onClose} aria-labelledby="dk-deliver-title">
      <div>
        <header><h2 id="dk-deliver-title">To deliver</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></header>
        <p class="soft">Every order that is confirmed or on its way. Only the driver should get this list: it has names, numbers and addresses.{rows.length > 1 && ' Untick what does not go along now.'}</p>
        <ol>{rows.map((o) => { const note = noteParts(o.notes ?? ''), who = person(o), off = out.includes(o.number); return (
          <li key={o.number} data-off={off || undefined}><p>{rows.length > 1 && <input class="dk-screen" type="checkbox" checked={!off} aria-label={`${o.number} goes along`} onChange={() => setOut(off ? out.filter((n) => n !== o.number) : [...out, o.number])} />}<b>{own(who.name)}</b>{o.status === 'out_for_delivery' && <small class="dk-screen">On its way</small>}<span class="num">{collect(o, true)}</span></p>
            <p>{own(place(o))}{also(o) && <small>{own(also(o))}</small>}<small>{goods(o)}</small></p>
            <p class="dk-links dk-screen">{who.phones.map((n) => <a class="btn small quiet" key={n} href={`tel:${n}`}>Call {n}</a>)}<a class="btn small quiet" href={note.map ?? `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: `${place(o)}, Lebanon` })}`} target="_blank" rel="noopener">{note.map ? 'Their place on the map' : 'Map'}</a></p>
            <p class="dk-print">{who.phones.join(' or ')}, {o.number}</p></li>
        ); })}</ol>
        <p class="dk-all"><b>Cash to collect</b><b class="num">{money(cash)}</b></p>
        {message && <Note>{message}</Note>}
        <footer class="dk-links">{here.length > 0 && <button class="btn" type="button" disabled={busy} onClick={() => void leave()}>{busy ? 'Saving' : here.length === 1 ? 'It is on its way' : `All ${here.length} are on their way`}</button>}{mine.length > 0 && <a class="btn lime" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener"><Ico name="whatsapp" size={20} />Send to the driver</a>}<button class="btn quiet" type="button" onClick={() => window.print()}><Ico name="print" size={18} />Print the list</button><button class="btn quiet" type="button" disabled={!mine.length} onClick={() => { box.current?.close(); onLabels(mine); }}><Ico name="print" size={18} />Labels for the parcels</button></footer>
      </div>
    </dialog>
  );
}

/** What sticks on a parcel: where it goes, whom to call and what to collect. One for each, on a label printer or on a page to cut. */
export function ParcelLabels({ rows, onClose }: { rows: Order[]; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => box.current?.showModal(), []);
  const label = (o: Order) => (
    <div class="dk-label dk-parcel" key={o.number}><p><span>{o.number}</span><b>{own(person(o).name)}</b><strong class="num">{person(o).phones[0]}</strong>{person(o).phones.length > 1 && <span class="num">or {person(o).phones.slice(1).join(', ')}</span>}<span>{o.payment_method === 'pickup' ? 'Picks up at the shop' : own(place(o))}</span>{also(o) && <small>{own(also(o))}</small>}<em>{o.paid_on ? 'Paid already' : o.has_price_on_request ? 'Ask the shop for the price' : `To collect ${money(Number(o.total))}`}</em></p></div>
  );
  return (
    <dialog class="dk-move dk-labels" ref={box} onClose={onClose} aria-labelledby="dk-parcel-title">
      <div>
        <header><h2 id="dk-parcel-title">{rows.length === 1 ? 'Label for the parcel' : `Labels for ${rows.length} parcels`}</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></header>
        <p class="soft">Stick it on the parcel, and the driver knows where it goes and what to collect.</p>
        <div class="dk-parcels">{rows.map(label)}</div>
        <footer><span /><button class="btn lime" type="button" onClick={() => print()}>Print {rows.length === 1 ? 'the label' : `${rows.length} labels`}</button></footer>
      </div>
      <div class="dk-sheet" aria-hidden="true">{rows.map(label)}</div>
    </dialog>
  );
}

/** What staff should know before they confirm: the same person has another open order, or did not take the last ones. */
export function Watch({ order: o, orders }: { order: Order; orders: Order[] }) {
  if (o.status !== 'pending') return null;
  const theirs = orders.filter((x) => x.number !== o.number && fullNumber(x.phone) === fullNumber(o.phone));
  const open = theirs.filter((x) => ['pending', 'confirmed'].includes(x.status)), lost = theirs.filter((x) => x.status === 'cancelled').length;
  if (!open.length && lost < 2) return null;
  return <p class="notice">{open.length > 0 && <>This number has {open.length === 1 ? 'another open order' : `${open.length} other open orders`}: {open.slice(0, 3).map((x, i) => <>{i > 0 && ', '}<a class="link num" href={linkTo('Orders', '', x.number)}>{x.number}</a></>)}. Ask whether they want all of it. </>}{lost > 1 && `${lost} orders of this number were cancelled before.`}</p>;
}

/** Where it goes and whom to call, put right as long as it is not there yet. The total stays: another delivery area is a price, and that is agreed by phone. */
export function Details({ order: o, save }: { order: Order; save: Part['save'] }) {
  const [open, setOpen] = useState(false);
  const { busy, message, fields, form, run } = useSubmit();
  if (!open) return <button class="link" type="button" onClick={() => setOpen(true)}>Correct the name, number or address</button>;
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => { await save({ type: 'order_details', number: o.number, name: v.name, phone: v.phone, city: v.city ?? '', address: v.address ?? '' }); say(`${o.number} is corrected`); setOpen(false); });
  };
  return (
    <form method="post" class="dk-fix" ref={form} noValidate onSubmit={submit}>
      <Field label="Name" name="name" defaultValue={o.customer_name} maxLength={80} error={fields.name} />
      <Field label="Phone number" name="phone" type="tel" inputMode="tel" defaultValue={o.phone} error={fields.phone} hint="They follow the order with this number." />
      {o.payment_method !== 'pickup' && <Field label="Town or city" name="city" defaultValue={o.city ?? ''} maxLength={80} error={fields.city} />}
      {o.payment_method !== 'pickup' && <Field label="Street, building and floor" name="address" defaultValue={o.address ?? ''} maxLength={300} error={fields.address} />}
      {message && !Object.keys(fields).length && <Note>{message}</Note>}
      <p class="dk-links"><button class="btn small" disabled={busy}>{busy ? 'Saving' : 'Save'}</button><button class="btn small quiet" type="button" onClick={() => setOpen(false)}>Cancel</button></p>
    </form>
  );
}

/** Why an order did not happen. The customer reads it on the page of the order, and a month later somebody can see what goes wrong most. */
export function WhyNot({ order: o, save }: { order: Order; save: Part['save'] }) {
  const { busy, message, run } = useSubmit();
  const why = Object.entries(cancelReasons);
  // Before January 2027 the reason went into the note of the team.
  if (o.cancel_reason || /^Cancelled: /m.test(o.admin_note ?? '')) return o.cancel_reason ? <section><p class="soft">Why: {(why.find(([key]) => key === o.cancel_reason)?.[1].name ?? o.cancel_reason).toLowerCase()}</p></section> : null;
  return (
    <section><h3>Why was it cancelled?</h3><p class="soft">The customer sees it on the page of the order, except for a test.</p>
      <div class="dk-links">{why.map(([key, { name }]) => <button class="btn small quiet" type="button" key={key} disabled={busy} onClick={() => void run(async () => { await save({ type: 'about', kind: 'order', number: o.number, cancel_reason: key }); say('Written down'); })}>{name}</button>)}</div>
      {message && <Note>{message}</Note>}</section>
  );
}
