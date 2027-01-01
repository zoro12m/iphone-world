import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { send } from '~/client/send';
import type { IconName } from '~/config/icons';
import { repairName } from '~/config/services';
import { nameLedgerPhone } from '~/lib/ledger-names';
import { own } from '~/lib/bidi';
import { money } from '~/lib/money';
import { aboutPhone, hasWords, phoneLink, waitingGroups } from './DeskLedger';
import { canOpen, find, nameOf, statusName, type Area, type Customer, type DeskData, type Go } from './desk-types';
import { Ico } from './ui';

interface Hit { icon: IconName; title: string; note?: string; side?: string; run(): void }
interface Group { name: string; hits: Hit[] }

/** Every part of the desk by name, also those that are deeper than the menu. */
const places: [string, IconName, Area, string?][] = [
  ['Dashboard', 'chart', 'Dashboard'], ['Orders', 'bag', 'Orders'], ['Repairs', 'repair', 'Repairs'], ['Trade-ins', 'trade', 'Trade-ins'], ['Messages', 'chat', 'Messages'],
  ['Customers', 'people', 'Customers'], ['Products and stock', 'box', 'Products'], ['Running low', 'box', 'Products', 'low'], ['Sold out', 'box', 'Products', 'out'], ['Categories', 'box', 'Products', 'categories'], ['Everything that came in and went out', 'box', 'Products', 'book'],
  ['Buying', 'cash', 'Buying'], ['What to buy', 'cash', 'Buying', 'buy'], ['What stands still', 'cash', 'Buying', 'still'], ['Suppliers', 'cash', 'Buying', 'suppliers'], ['Check your ledger', 'approve', 'Ledger'], ['Numbers and profit', 'chart', 'Dashboard', 'numbers'],
  ['Home page: the banner with new arrivals', 'shop', 'Website', 'banner'], ['Home page: pay less today', 'shop', 'Website', 'deals'], ['Home page: in the shop today', 'shop', 'Website', 'today'], ['Home page: choose your next iPhone', 'shop', 'Website', 'phones'],
  ['Line at the top of every page', 'shop', 'Website', 'news'], ['Brands', 'shop', 'Website', 'brands'], ['Reviews of customers', 'shop', 'Website', 'reviews'], ['Sale', 'tag', 'Website', 'sale'], ['Promo codes', 'tag', 'Website', 'codes'], ['Gift card', 'gift', 'Website', 'gifts'],
  ['Contact, address and opening hours', 'settings', 'Settings', 'contact'], ['Warranty and returns', 'settings', 'Settings', 'promises'], ['Repair prices', 'settings', 'Settings', 'repair-prices'], ['Trade-in values', 'settings', 'Settings', 'trade-in'], ['Delivery areas', 'settings', 'Settings', 'delivery'],
  ['Alerts on this device', 'settings', 'Settings', 'alerts'], ['Your password, second step and devices', 'settings', 'Settings', 'password'], ['Who works here', 'settings', 'Settings', 'team'], ['Backups', 'settings', 'Settings', 'backups'],
  ['Who changed what', 'settings', 'Settings', 'log'], ['Is everything working?', 'settings', 'Settings', 'state'],
];

/** Parts of the settings only an owner has. */
const owners = new Set(['team', 'backups', 'log', 'state']);

/** One box that finds everything: an order by its reference, a customer by phone, a product by name, or a part of the desk. */
export default function Search({ data, go, onClose }: { data: DeskData; go: Go; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [text, setText] = useState('');
  const [at, setAt] = useState(0);
  const [people, setPeople] = useState<{ words: string; found: Customer[] }>({ words: '', found: [] });
  const words = text.toLowerCase().trim();
  // At once: the first letter after the shortcut belongs in the box.
  useLayoutEffect(() => box.current?.showModal(), []);
  useEffect(() => {
    setAt(0);
    if (words.length < 3) return;
    let current = true;
    const t = setTimeout(() => send<Customer[]>(`staff/customers?${new URLSearchParams({ q: words })}`).then((found) => { if (current) setPeople({ words, found }); }, () => {}), 250);
    return () => { current = false; clearTimeout(t); };
  }, [words]);

  const open = (area: Area, show?: string, pick?: string) => () => { box.current?.close(); go(area, show, pick); };
  const mine = (area: Area, show = '') => data.staff.role === 'owner' || area !== 'Settings' || !owners.has(show);
  const digits = words.replace(/\D/g, '').replace(/^(00)?961/, '').replace(/^0+/, '');
  const has = (...parts: (string | null | undefined)[]) => { const all = parts.filter(Boolean).join(' ').toLowerCase(); return words.split(/\s+/).every((w) => all.includes(w)) || (digits.length > 3 && all.replace(/\D/g, '').includes(digits)); };
  const top = <T,>(rows: T[], test: (row: T) => boolean, hit: (row: T) => Hit) => rows.filter(test).slice(0, 5).map(hit);
  const starts: Hit[] = [
    { icon: 'plus', title: 'New order', note: 'From a chat or a call', run: open('Orders', '', 'add') },
    { icon: 'plus', title: 'Add a product', run: open('Products', '', 'add') },
    { icon: 'box', title: 'Sell or receive goods', note: 'At the counter', run: open('Products') },
    ...(canOpen('Buying', data) ? [{ icon: 'cash' as const, title: 'Write down a purchase', note: 'Goods from a supplier', run: open('Buying', '', 'add') }] : []),
  ];
  const part = ([title, icon, area, show]: (typeof places)[number]): Hit => ({ icon, title, run: open(area, show) });
  const groups: Group[] = (words ? [
    { name: 'Orders', hits: top(data.orders, (o) => has(o.number, o.customer_name, o.phone, ...o.order_items.map((i) => i.name)), (o) => ({ icon: 'bag', title: o.order_items.map((i) => own(i.name)).join(', '), note: `${own(o.customer_name)}, ${o.number}`, side: statusName(o.status), run: open('Orders', '', o.number) })) },
    { name: 'Repairs', hits: top(data.repairs, (r) => has(r.number, r.customer_name, r.phone, r.model), (r) => ({ icon: 'repair', title: `${r.model}: ${r.services.map(repairName).join(', ')}`, note: `${own(r.customer_name)}, ${r.number}`, side: statusName(r.status), run: open('Repairs', '', r.number) })) },
    { name: 'Trade-ins', hits: top(data.tradeIns, (t) => has(t.number, t.customer_name, t.phone, t.model), (t) => ({ icon: 'trade', title: `${t.model}, ${t.storage}`, note: `${own(t.customer_name)}, ${t.number}`, side: statusName(t.status), run: open('Trade-ins', '', t.number) })) },
    { name: 'Products', hits: top(find(data.products, words), () => true, (p) => ({ icon: 'shop', title: nameOf(p), note: [p.code, p.price_on_request ? 'Price on request' : money(Number(p.price))].filter(Boolean).join(', '), side: p.archived_at ? 'In the archive' : p.stock ? `${p.stock} in stock` : 'Sold out', run: open('Products', '', String(p.id)) })) },
    { name: 'From your ledger', hits: top(waitingGroups(data), ({ group }) => group.some((f) => hasWords(f, words)), ({ group: [f, ...more], to }) => ({ icon: 'shop', title: nameLedgerPhone(f).name, note: [aboutPhone(f), !more.length && f.imei && `IMEI ${f.imei}`].filter(Boolean).join(', '), side: 'No price yet', run: to ? open('Products', 'ledger') : open(...phoneLink(f)) })) },
    { name: 'Customers', hits: people.words === words ? people.found.slice(0, 5).map((c) => ({ icon: 'people', title: c.name, note: [c.phone, own(c.city)].filter(Boolean).join(', '), side: Number(c.spent) ? money(Number(c.spent)) : undefined, run: open('Customers', c.phone) })) : [] },
    { name: 'Do something', hits: starts.filter((s) => has(s.title, s.note)) },
    { name: 'Go to', hits: places.filter(([title, , area, show]) => canOpen(area, data) && mine(area, show) && has(title, area)).slice(0, 5).map(part) },
    // The desk holds the latest finished work. The lists themselves find everything older.
    { name: 'Older work', hits: words.length > 2 ? (['Orders', 'Repairs', 'Trade-ins', 'Buying'] as const).filter((a) => canOpen(a, data)).map((a) => ({ icon: 'search' as const, title: `Look for "${text.trim()}" in all ${a === 'Buying' ? 'purchases' : a.toLowerCase()}`, run: open(a, text.trim()) })) : [] },
  ] satisfies Group[] : [{ name: 'Do something', hits: starts }, { name: 'Go to', hits: places.filter(([, , area, show]) => canOpen(area, data) && !show).map(part) }]).filter((g) => g.hits.length);
  const hits = groups.flatMap((g) => g.hits);
  const chosen = Math.min(at, hits.length - 1);
  const move = (to: number) => { setAt((to + hits.length) % hits.length); requestAnimationFrame(() => list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })); };
  const key = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(chosen + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(chosen - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); hits[chosen]?.run(); }
  };
  let n = -1;
  return (
    <dialog class="dk-search-box" ref={box} onClose={onClose} aria-label="Search the desk" onClick={(e) => { if (e.target === box.current) box.current?.close(); }}>
      <div class="dk-search-in"><Ico name="search" /><input type="text" role="combobox" aria-expanded="true" aria-controls="dk-hits" aria-activedescendant={hits.length ? `dk-hit-${chosen}` : undefined} aria-label="Search the desk" autocomplete="off" spellcheck={false} enterkeyhint="go"
        placeholder="Reference, name, phone, product or short code" value={text} onInput={(e) => setText((e.target as HTMLInputElement).value)} onKeyDown={key} /><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></div>
      <div class="dk-hits" id="dk-hits" role="listbox" aria-label="Found" ref={list}>
        {groups.map((g) => <div key={g.name} role="group" aria-label={g.name}><p aria-hidden="true">{g.name}</p>
          {g.hits.map((h) => { const i = ++n; return (
            <div key={`${h.title}${h.note}`} class="dk-hit" id={`dk-hit-${i}`} role="option" aria-selected={i === chosen ? 'true' : 'false'} onPointerMove={() => setAt(i)} onClick={h.run}>
              <Ico name={h.icon} size={20} /><span><b>{h.title}</b>{h.note && <small>{h.note}</small>}</span>{h.side && <small class="num">{h.side}</small>}</div>); })}</div>)}
        {!hits.length && <p class="dk-none">Nothing matches that.</p>}
      </div>
    </dialog>
  );
}
