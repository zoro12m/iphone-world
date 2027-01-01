import { useEffect, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import { own } from '~/lib/bidi';
import { money } from '~/lib/money';
import { PLACES } from '~/lib/gift';
import { dayName, Empty } from './desk-parts';
import { AboutCustomer } from './DeskNotes';
import type { Customer, Screen } from './desk-types';
import { chat, Note } from './ui';

const noteWord = (c: Customer, open: string) => (open === c.phone ? 'Close the note' : c.note || c.tags.length ? 'Change the note' : 'Add a note');

export default function Customers({ data, save, go, place }: Screen) {
  const [open, setOpen] = useState('');
  const [people, setPeople] = useState<Customer[] | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [text, setText] = useState(place.show), [only, setOnly] = useState(false);
  const words = text.trim();
  useEffect(() => { if (place.show) setText(place.show); }, [place.n]);
  // The database looks, so somebody from last year is found as quickly as somebody from today.
  useEffect(() => {
    let current = true;
    const t = setTimeout(() => send<Customer[]>(`staff/customers${words ? `?${new URLSearchParams({ q: words })}` : ''}`).then((r) => { if (current) { setPeople(r); setProblem(null); } }, (e: SendError) => current && setProblem(e.message)), words && people ? 350 : 0);
    return () => { current = false; clearTimeout(t); };
  }, [words, data.notes]);
  if (!people) return problem ? <Note>{problem}</Note> : <p role="status" class="soft">Loading</p>;
  if (!people.length && !words) return <Empty title="Nobody yet">Everyone who orders, books a repair or asks for a trade-in shows up here, once for each phone number.</Empty>;
  // They said yes to this themselves, when they ordered.
  const keen = people.filter((c) => c.offers), list = only && keen.length ? keen : people;
  return (
    <>
      <div class="dk-find"><label class="field"><span class="sr">Find a customer</span><input type="search" placeholder="Name, phone, town or product" value={text} onInput={(e) => setText((e.target as HTMLInputElement).value)} /></label><p class="soft" role="status">{people.length === 1 ? '1 customer' : people.length === 300 ? 'The latest 300 customers. Search to find the others.' : `${people.length} customers`}</p></div>
      {problem && <Note>{problem}</Note>}
      {keen.length > 0 && <label class="dk-check dk-keen"><input type="checkbox" checked={only} onChange={() => setOnly(!only)} /><span>Only people who want offers ({keen.length})</span></label>}
      {people.length > 0 && <p class="dk-cols dk-people-cols" aria-hidden="true"><span>Customer</span><span>What they did</span><span>Last seen</span><span>Paid</span><span /></p>}
      <ul class="dk-people">{list.map((c) => (
        <li key={c.phone}><p><b>{c.name}</b><small>{[c.phone, own(c.city)].filter(Boolean).join(', ')}</small>{(c.note || c.tags.length > 0) && <span class="dk-known-as">{c.tags.map((t) => <b key={t}>{own(t)}</b>)}{c.note && <span>{own(c.note)}</span>}</span>}</p>
          <p class="dk-links">{([['Orders', c.orders, 'order', 'orders'], ['Repairs', c.repairs, 'repair', 'repairs'], ['Trade-ins', c.trades, 'trade-in', 'trade-ins']] as const).map(([area, n, one, more]) => n > 0 && <button key={area} class="link" type="button" onClick={() => go(area, c.phone)}>{n} {n === 1 ? one : more}</button>)}{!(c.orders + c.repairs + c.trades) && <span class="soft">Cancelled</span>}{Number(c.lost) > 0 && <span class="soft">{c.lost} cancelled</span>}{c.offers && <span class="soft">Wants offers</span>}{Number(c.card) > 0 && <span class="soft num">{c.card === PLACES ? 'Gift card full' : `Gift card ${c.card} of ${PLACES}`}</span>}</p>
          <p class="soft">{dayName(c.last)}</p><strong class="num"><small>Paid</small>{money(Number(c.spent))}</strong>
          <a class="btn small quiet" href={chat(c.phone, `Hello ${c.name}, this is iPhone World. `)} target="_blank" rel="noopener" aria-label={`WhatsApp ${c.name}`}>WhatsApp</a>
          <button class="link dk-more-about" type="button" aria-expanded={open === c.phone} aria-label={`${noteWord(c, open)} about ${c.name}`} onClick={() => setOpen(open === c.phone ? '' : c.phone)}>{noteWord(c, open)}</button>
          {open === c.phone && <AboutCustomer person={c} data={data} save={save} onDone={() => setOpen('')} />}</li>
      ))}</ul>
      {!people.length && <p class="dk-none">Nobody matches that.</p>}
    </>
  );
}
