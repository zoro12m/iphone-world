import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { bothSides, differences, inBook, type Difference, type LedgerRequest } from '~/lib/ledger-check';
import { nameLedgerPhone } from '~/lib/ledger-names';
import { money } from '~/lib/money';
import { pieceName } from '~/lib/pieces';
import { Empty, Tabs, when } from './desk-parts';
import { isRef, linkTo, nameOf, type Area, type DeskData, type DeskProduct, type LedgerPhone, type Part, type Screen } from './desk-types';
import { ago, ledgerWork, NO_CUSTOMS, troubles } from './DeskLedger';
import { niceDate, Note, useSubmit } from './ui';

type Odd = Difference<LedgerPhone, DeskProduct>;
/** What the desk and the ledger do not say the same about. Nothing until the site has seen the ledger. */
export const differencesOf = ({ ledger, products }: DeskData): Odd[] => (ledger?.link?.lookedAt ? differences(ledger.phones, products, ledger.requests, ledger.missing, ledger.link.allowed) : []);

/** The order, repair or purchase that a reference belongs to. */
const areaOf = (ref: string): Area => (ref.startsWith('RP') ? 'Repairs' : ref.startsWith('BU') ? 'Buying' : 'Orders');
const some = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const what: Record<LedgerRequest['kind'], string> = { phoneSale: 'Phone sale', income: 'Money in', expense: 'Money out', buy: 'Buy stock', correction: 'Undo' };

export function State({ of: r }: { of: LedgerRequest }) {
  const [text, kind] = {
    new: [r.tries > 2 ? 'Does not get through' : 'On its way', 'open'], sent: ['Waits for a yes', 'new'], approved: [r.kind === 'correction' ? 'Seen' : 'In the ledger', 'done'],
    declined: ['Declined', 'gone'], voided: ['Taken out again', 'gone'], by_hand: ['Written there by hand', 'done'],
  }[r.status];
  return <span class="dk-status" data-kind={kind}>{text}</span>;
}
const details = (r: LedgerRequest) => [r.receipt_no && `Receipt ${r.receipt_no}`, r.status === 'approved' && r.booked !== null && Number(r.booked) !== Number(r.amount) && r.kind !== 'correction' && `${money(inBook(r))} there`].filter(Boolean).join(', ');

/** On an order, a repair or a purchase: what the ledger was asked to write down about it, and what became of that. */
export function InLedger({ data, number }: { data: DeskData; number: string }) {
  const mine = data.ledger?.requests.filter((r) => r.ref === number) ?? [];
  if (!mine.length) return null;
  const sort = mine.some((r) => r.status === 'declined' || r.status === 'voided');
  return (
    <section class="dk-inledger"><h3>In your ledger</h3>
      <ul class="dk-sum">{[...mine].reverse().map((r) => <li key={r.id}><span>{what[r.kind]}{r.kind !== 'correction' && ` of ${money(Number(r.amount))}`}<small>{details(r)}</small></span><State of={r} /></li>)}</ul>
      {sort && <p><a class="link" href="#Ledger">See what to do</a></p>}
    </section>
  );
}

/** Compares the shop with the money ledger of the owner, and says exactly what is not the same. */
export default function Check({ data, save, place }: Screen) {
  const ledger = data.ledger!, link = ledger.link!;
  const sent = place.show === 'sent';
  const found = differencesOf(data);
  const { busy, message, run } = useSubmit();
  return (
    <>
      <Tabs area="Ledger" label="Show" at={sent ? 'sent' : ''} items={[{ key: '', label: 'Check', n: found.length }, { key: 'sent', label: 'Sent to your ledger' }]} />
      <div class="dk-find dk-looked"><p class="soft">{link.problem ? troubles[link.problem] : `The site looked at your ledger ${ago(link.lookedAt!)}.`}</p>
        <p class="dk-links">{link.url && <a class="btn quiet" href={link.url} target="_blank" rel="noopener">Open your ledger</a>}<button class="btn quiet" type="button" disabled={busy} onClick={() => void run(() => save({ path: 'ledger', type: 'look' }))}>{busy ? 'Looking' : 'Look now'}</button></p></div>
      {message && <Note>{message}</Note>}
      {sent ? <Sent rows={ledger.requests} /> : <>
        {found.length ? <section class="dk-differs"><h2>{some(found.length, 'thing is', 'things are')} not the same in both</h2><ul>{found.map((d, i) => <Row key={i} data={data} save={save} d={d} />)}</ul></section>
          : <p class="dk-calm" data-old={Boolean(link.problem) || undefined}>{link.problem ? `Everything matched when the site last saw your ledger, ${ago(link.lookedAt!)}.` : 'Everything matches. Your shop and your ledger say the same.'}</p>}
        <Sides data={data} />
      </>}
    </>
  );
}

const nameOfPhone = (data: DeskData, f: LedgerPhone) => { const p = data.products.find((x) => x.id === f.product_id); return p ? nameOf(p) : nameLedgerPhone(f).name; };
const about = (r: LedgerRequest) => `${what[r.kind]} of ${money(Number(r.amount))}`;

function Row({ data, save, d }: Part & { d: Odd }) {
  const { busy, message, run } = useSubmit();
  const act = (change: object) => void run(() => save({ path: 'ledger', ...change }));
  const open = (ref: string, children: ComponentChildren = `Open ${ref}`) => isRef(ref) && <a class="btn small quiet" href={linkTo(areaOf(ref), '', ref)}>{children}</a>;
  const button = (label: string, change: object, quiet = false) => <button class={`btn small${quiet ? ' quiet' : ''}`} type="button" disabled={busy} onClick={() => act(change)}>{label}</button>;
  let title = '', text: ComponentChildren = '', links: ComponentChildren = null;
  switch (d.kind) {
    case 'taken':
      title = `The phone for ${d.order} has left your ledger`;
      text = `${nameOfPhone(data, d.phone)}${d.phone.imei ? `, IMEI ${d.phone.imei}` : ''}. If this customer has it, finish the order. If you sold it to somebody else, ${d.instead.length ? 'give them another one.' : 'there is no other one like it, so let them know.'}`;
      links = <>{[...d.instead].sort((a, b) => Number(a.no_customs) - Number(b.no_customs)).slice(0, 3).map((f) => <button key={f.id} class="btn small" type="button" disabled={busy} onClick={() => act({ type: 'swap', from: d.phone.id, to: f.id })}>Give them {f.imei ? `IMEI ${f.imei}` : 'another one'}{f.no_customs && `, ${NO_CUSTOMS}`}</button>)}{open(d.order)}</>;
      break;
    case 'left':
      title = `${nameOfPhone(data, d.phone)} is sold, and your ledger still has it`;
      text = d.send ? `${d.order} is delivered${d.phone.imei ? `, IMEI ${d.phone.imei}` : ''}.` : `${d.order} is delivered. Your ledger does not let the website write down sales, so write it there yourself.`;
      links = <>{d.send && button('Send the sale', { type: 'send', ref: d.order })}{open(d.order)}</>;
      break;
    case 'unsent':
      title = `${money(Number(d.sale.amount))} of ${d.sale.ref} is not in your ledger`;
      text = d.sale.note;
      links = <>{button('Send it', { type: 'send', ref: d.sale.ref })}{button('I wrote it there already', { type: 'send', ref: d.sale.ref, there: true }, true)}{open(d.sale.ref)}</>;
      break;
    case 'pieces':
      title = `${nameOf(d.product)}: ${d.shop} in the shop, ${d.ledger} in your ledger`;
      text = `${[pieceName(d), d.shop > d.ledger ? 'Add what is missing in your ledger, or correct the number under Products' : 'Correct the number under Products'].filter(Boolean).join('. ')}.`;
      links = <a class="btn small quiet" href={linkTo('Products', '', `count-${d.product.id}`)}>Correct the number</a>;
      break;
    case 'twice':
      title = `IMEI ${d.phones[0].imei.trim()} is in your ledger ${d.phones.length === 2 ? 'twice' : `${d.phones.length} times`}`;
      text = `${d.phones.map((f) => nameLedgerPhone(f).name).join(' and ')}. Correct it in your ledger.`;
      break;
    default: {
      const r = d.request, fine = button('It is fine', { type: 'fine', id: r.id }, true), again = button('Send it again', { type: 'again', id: r.id });
      title = {
        declined: `${about(r)} was declined in your ledger`, undone: `${about(r)} was taken out of your ledger again`, amount: `${money(Number(r.amount))} here, ${money(inBook(r))} in your ledger`,
        waits: `${about(r)} waits for a yes in your ledger`, stuck: `${about(r)} does not get through`,
      }[d.kind];
      if (r.kind === 'correction') title = { declined: '', undone: '', amount: '', waits: 'Something was undone here, and is still in your ledger', stuck: 'Your ledger does not know yet that something was undone' }[d.kind] || 'A request to undo something was declined';
      text = <>{r.note}{d.kind === 'waits' && <small>Since {niceDate(r.created_at)}</small>}{d.kind === 'stuck' && <small>{r.problem === 'not_allowed' ? 'Your ledger did not take it. Look at what is ticked for the website under Employee management there.' : 'Your ledger did not answer.'} The site keeps trying.</small>}</>;
      links = <>{(d.kind === 'declined' || d.kind === 'undone') && r.kind !== 'correction' && again}{d.kind !== 'waits' && d.kind !== 'stuck' && fine}{open(r.ref)}</>;
    }
  }
  return <li><div><b>{title}</b><p>{text}</p>{message && <Note>{message}</Note>}</div><p class="dk-links">{links}</p></li>;
}

/** The numbers of both, next to each other. */
function Sides({ data }: { data: DeskData }) {
  const { here, waiting, skipped } = ledgerWork(data);
  const { link, requests, missing } = data.ledger!;
  const free = here.filter((f) => !f.order), kept = here.length - free.length;
  const names = { phoneSale: ['Phones sold', 'phone'], income: ['Other money in', 'sale'], expense: ['Given back to customers', 'time'], buy: ['Stock you bought', 'payment'] };
  const lines = bothSides(requests, missing).filter((l) => link!.allowed.includes(l.kind === 'buy' ? 'expense' : l.kind) && (l.kind !== 'buy' || data.staff.role === 'owner') && (l.kind !== 'expense' || l.site.n > 0));
  const aside = [waiting.length && `${waiting.length} to put in the shop`, skipped.length && `${skipped.length} not for the shop`, kept && `${kept} ordered`].filter(Boolean).join(', ');
  return (
    <section class="dk-sides"><table><caption class="sr">Your shop and your ledger next to each other</caption><thead><tr><td /><th scope="col">In the shop</th><th scope="col">In your ledger</th></tr></thead>
      <tbody>
        <tr><th scope="row">Phones for sale<small>{link!.problem ? 'The last time' : 'Now'}</small></th><td class="num">{free.length}</td><td class="num">{free.length + kept + waiting.length + skipped.length}{aside && <small>{waiting.length ? <a class="link" href={linkTo('Products', 'ledger')}>{aside}</a> : aside}</small>}</td></tr>
        {lines.map((l) => <tr key={l.kind}><th scope="row">{names[l.kind][0]}<small>Last 30 days</small></th><td class="num">{money(l.site.money)}<small>{some(l.site.n, names[l.kind][1])}</small></td><td class="num">{money(l.ledger.money)}<small>{some(l.ledger.n, names[l.kind][1])}{l.waits > 0 && `, ${l.waits} on the way`}</small></td></tr>)}
      </tbody></table>
      {['income', 'expense'].some((k) => !link!.allowed.includes(k)) && data.staff.role === 'owner' && <p class="soft">Your ledger does not let the website write down everything yet. <a class="link" href={linkTo('Settings', 'ledger')}>See what to tick</a></p>}
    </section>
  );
}

function Sent({ rows }: { rows: LedgerRequest[] }) {
  const [shown, setShown] = useState(30);
  if (!rows.length) return <Empty title="Nothing sent yet">When an order is delivered or a repair is collected, your ledger is asked to write it down, and you see here what became of it.</Empty>;
  return (
    <>
      <p class="soft">Everything your ledger was asked to write down in the last 60 days. It counts there once you approve it.</p>
      <ul class="dk-ledger dk-asked">{rows.slice(0, shown).map((r) => (
        <li key={r.id}><div class="dk-title"><b>{what[r.kind]}{r.ref && <>, <a class="link num" href={linkTo(areaOf(r.ref), '', r.ref)}>{r.ref}</a></>}</b><small>{r.note}</small><small>{when(r.created_at)}</small></div>
          <span class="num">{r.kind !== 'correction' && money(Number(r.amount))}</span><p><State of={r} /><small>{details(r)}</small></p></li>
      ))}</ul>
      {rows.length > shown && <p><button class="btn small quiet" type="button" onClick={() => setShown(shown + 60)}>Show more</button></p>}
    </>
  );
}
