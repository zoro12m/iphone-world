import { useEffect, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import { money } from '~/lib/money';
import type { Customer, Go } from './desk-types';
import { chat, niceDate, Note } from './ui';

export default function Customers({ go }: { go: Go }) {
  const [people, setPeople] = useState<Customer[] | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [text, setText] = useState('');
  useEffect(() => { send<Customer[]>('staff/customers').then(setPeople, (e: SendError) => setProblem(e.message)); }, []);
  if (problem) return <Note>{problem}</Note>;
  if (!people) return <p role="status" class="soft">Loading</p>;
  if (!people.length) return <p class="soft">Nobody yet. Everyone who orders, books a repair or asks for a trade-in shows up here, once per phone number.</p>;
  const words = text.toLowerCase().trim();
  const digits = words.replace(/\D/g, '').replace(/^0+/, '');
  const found = people.filter((c) => !words || `${c.name} ${c.city ?? ''}`.toLowerCase().includes(words) || (digits.length > 2 && c.phone.replace(/\D/g, '').includes(digits)));
  const did = (c: Customer) => [[c.orders, 'order', 'orders'], [c.repairs, 'repair', 'repairs'], [c.trades, 'trade-in', 'trade-ins']].filter(([n]) => n).map(([n, one, more]) => `${n} ${n === 1 ? one : more}`).join(', ');
  return (
    <>
      <div class="dk-find"><label class="field"><span class="sr">Find a customer</span><input type="search" placeholder="Name, phone or town" value={text} onInput={(e) => setText((e.target as HTMLInputElement).value)} /></label><p class="soft">{found.length === 1 ? '1 customer' : `${found.length} customers`}</p></div>
      <ul class="dk-people">{found.map((c) => (
        <li key={c.phone}><p><b>{c.name}</b><small>{[c.phone, c.city].filter(Boolean).join(', ')}</small></p><p>{did(c) || 'Cancelled'}<small>Last seen {niceDate(c.last)}</small></p><strong class="num">{money(Number(c.spent))}</strong>
          <p class="dk-links"><a class="btn small" href={chat(c.phone, `Hello ${c.name}, this is iPhone World. `)} target="_blank" rel="noopener">WhatsApp</a>{([['Orders', c.orders], ['Repairs', c.repairs], ['Trade-ins', c.trades]] as const).map(([area, n]) => n > 0 && <button key={area} class="btn small quiet" type="button" onClick={() => go(area, c.phone)}>{area}</button>)}</p></li>
      ))}</ul>
    </>
  );
}
