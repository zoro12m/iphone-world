import { useEffect, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import type { IconName } from '~/config/icons';
import { repairName } from '~/config/services';
import { shopDay } from '~/lib/day';
import { own } from '~/lib/bidi';
import { money } from '~/lib/money';
import { unlisted } from '~/lib/pieces';
import { proofLabels } from '~/lib/proof';
import { AlertCard } from './DeskAlerts';
import { differencesOf } from './DeskCheck';
import { LedgerTrouble, ledgerWork } from './DeskLedger';
import { clock, dayName, Status } from './desk-parts';
import { fresh, isBack, justMade, linkTo, nameOf, runsLow, toFinish, tryPrice, waited, type Area, type DeskData, type Part, type Sales, type Screen } from './desk-types';
import { Ico, niceDate, niceTime, Note, useCount, useSubmit } from './ui';

const spans = [[1, 'Today', 'yesterday', 'Today'], [7, '7 days', 'the 7 days before', 'The last 7 days'], [30, '30 days', 'the 30 days before', 'The last 30 days']] as const;
const count = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;

export default function Dashboard({ data, save, alerts }: Screen) {
  const owner = data.staff.role === 'owner';
  const [days, setDays] = useState<1 | 7 | 30>(7);
  const [sales, setSales] = useState<Sales | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  // Counted again whenever the desk loads new orders.
  useEffect(() => {
    let current = true;
    send<Sales>(`staff/sales?days=${days}`).then((s) => { if (current) { setSales(s); setProblem(null); } }, (e: SendError) => current && setProblem(e.message));
    return () => { current = false; };
  }, [days, data]);

  const low = data.products.filter(runsLow).sort((a, b) => a.stock - b.stock);
  const back = data.alerts.filter((a) => isBack(data.products, a));
  const isNew = (rows: { status: string }[]) => rows.filter((r) => fresh.has(r.status)).length;
  const late = (rows: Parameters<typeof waited>[0][]) => rows.filter((r) => waited(r)).length;
  const ledger = ledgerWork(data);
  const todo = ([
    ['bag', isNew(data.orders), 'new order to confirm', 'new orders to confirm', 'Orders', 'new'],
    ['repair', isNew(data.repairs), 'repair visit to confirm', 'repair visits to confirm', 'Repairs', 'new'],
    ['trade', isNew(data.tradeIns), 'trade-in to price', 'trade-ins to price', 'Trade-ins', 'new'],
    ['chat', data.messages.filter((m) => !m.read).length, 'message to answer', 'messages to answer', 'Messages'],
    ['gift', data.gifts.due.length, 'gift card is full', 'gift cards are full', 'Prices', 'gifts'],
    ['shop', ledger.waiting.length, 'phone in your ledger to put in the shop', 'phones in your ledger to put in the shop', 'Products', 'ledger'],
    ['approve', differencesOf(data).length, 'thing is not the same in your ledger', 'things are not the same in your ledger', 'Ledger'],
    ['cash', data.bills.length, 'payment to a supplier is due', 'payments to suppliers are due', 'Buying'],
    ['clock', late(data.orders), 'order without news for 2 days', 'orders without news for 2 days', 'Orders', 'late'],
    ['clock', late(data.repairs), 'repair without news for 2 days', 'repairs without news for 2 days', 'Repairs', 'late'],
    ['clock', late(data.tradeIns), 'trade-in without news for 2 days', 'trade-ins without news for 2 days', 'Trade-ins', 'late'],
    ['box', low.length, 'product running low', 'products running low', 'Stock', 'low'],
    ['call', back.length, 'person to tell it is back', 'people to tell it is back', 'Stock', 'waiting'],
  ] as [IconName, number, string, string, Area, string?][]).filter(([, n]) => n > 0);

  const now = sales?.totals.now, open = sales?.waiting;
  const span = spans.find(([d]) => d === days)!;
  const today = shopDay();
  const visits = data.repairs.filter((r) => r.status === 'visit_confirmed' && r.preferred_date && r.preferred_date >= today).sort((a, b) => `${a.preferred_date} ${a.preferred_time}`.localeCompare(`${b.preferred_date} ${b.preferred_time}`));
  return (
    <>
      {/* The number that matters most is the largest one, with what is done all day right under it. Next to it: what waits. */}
      <div class="dk-now">
        <section class="dk-cash">
          <header><h2>Collected</h2>
            <div class="dk-seg" role="group" aria-label="Period">{spans.map(([d, label]) => <button key={d} type="button" aria-pressed={d === days ? 'true' : 'false'} onClick={() => setDays(d)}>{label}</button>)}</div>
          </header>
          <Sum value={now?.sales} />
          {now && sales ? <Change now={now.sales} before={sales.totals.before.sales} than={span[2]} /> : <small>{problem ? 'Not known right now' : 'Counting'}</small>}
          <nav class="dk-quick" aria-label="Start something">
            <a href={linkTo('Stock')}><i><Ico name="cash" /></i>Counter sale</a>
            <a href={linkTo('Orders', '', 'add')}><i><Ico name="bag" /></i>New order</a>
            {owner && <a href={linkTo('Buying', '', 'add')}><i><Ico name="box" /></i>Goods came in</a>}
            <a href={linkTo('Products', '', 'add')}><i><Ico name="plus" /></i>New product</a>
          </nav>
        </section>
        <section class="dk-wants" data-many={todo.length > 5 || undefined}><h2>Waiting for you</h2>
          {todo.length > 0
            ? <ul class="dk-todo">{todo.map(([icon, n, one, more, area, show]) => <li key={more}><a href={linkTo(area, show)} data-late={show === 'late' || undefined}><i><Ico name={icon} size={20} /></i><b class="num">{n}</b><span>{n === 1 ? one : more}</span><Ico name="right" size={18} /></a></li>)}</ul>
            : <p class="dk-calm"><Ico name="check" />Nothing is waiting for you. New orders, repairs and messages show up here by themselves.</p>}
        </section>
      </div>
      {data.failed.length > 0 && <Failed data={data} save={save} />}
      <LedgerTrouble data={data} />
      <Unsaved data={data} />
      <AlertCard data={data} save={save} alerts={alerts} />
      <Ready data={data} owner={owner} />

      <div class="dk-board">
        <section class="dk-sales">
          <header><h2>{span[3]}</h2></header>
          {problem && <Note>{problem}</Note>}
          {now && open && sales && (
            <>
              <dl class="dk-figures">
                {now.profit !== undefined && <div><dt>Profit</dt><dd class="num">{now.uncosted && !now.profit ? 'Not known' : money(now.profit)}<small>{now.uncosted && !now.profit ? 'Fill in what your products cost you' : now.uncosted ? `Without ${count(now.uncosted, 'item', 'items')} that ${now.uncosted === 1 ? 'has' : 'have'} no cost, and without repairs` : 'Goods only, without repairs and delivery'}</small></dd></div>}
                <div><dt>Sales</dt><dd class="num">{now.deals}<small>{!now.deals ? 'None yet' : now.sales > 0 ? `${money(Math.round(now.sales / now.deals))} on average` : ''}</small></dd></div>
                <div><dt>Still to collect</dt><dd class="num">{money(Number(open.amount))}<small>{open.orders ? `${count(open.orders, 'open order', 'open orders')}${open.unpriced ? `, ${open.unpriced} without a price yet` : ''}` : 'No open orders'}</small></dd></div>
              </dl>
              <Bars days={sales.days} span={days} />
              <Where now={now} />
              <p class="dk-foot">An order counts on the day it is delivered, a repair on the day it is collected.</p>
            </>
          )}
        </section>

        <div class="dk-aside">
          <section><header><h2>Next visits</h2>{visits.length > 0 && <a class="link" href={linkTo('Repairs', 'visits')}>All visits</a>}</header>
            {visits.length ? <ul class="dk-next">{visits.slice(0, 4).map((r) => <li key={r.number}><a href={linkTo('Repairs', '', r.number)}><span class="dk-day"><b>{dayName(r.preferred_date!)}</b><small>{r.preferred_time || 'No time yet'}</small></span><span><b>{r.model}</b><small>{own(r.customer_name)}, {r.services.map(repairName).join(', ')}</small></span></a></li>)}</ul> : <p class="soft">No repair visit is confirmed yet.</p>}
          </section>
          <Latest data={data} />
        </div>
      </div>

      <div class="dk-three">
        <section><header><h2>Sold most</h2></header>
          {sales?.top.length ? <ol class="dk-rank">{sales.top.map((t) => <li key={t.name}><span>{t.name}</span><small class="num">{t.quantity} sold</small><b class="num">{money(Number(t.sales))}</b></li>)}</ol> : <p class="soft">Nothing sold in this period yet.</p>}
        </section>
        <section><header><h2>Running low</h2>{low.length > 0 && <a class="link" href={linkTo('Stock', 'low')}>Restock</a>}</header>
          {low.length ? <ul class="dk-rank">{low.slice(0, 6).map((p) => <li key={p.id}><span>{nameOf(p)}</span><b class="num" data-low>{p.stock === 0 ? 'Sold out' : `${p.stock} left`}</b></li>)}</ul> : <p class="soft">{data.products.length ? 'Everything is well stocked.' : 'No products yet.'}</p>}
        </section>
        {sales && <Visitors seen={sales.visitors} span={span[1]} />}
      </div>
      <Missing data={data} owner={owner} />
    </>
  );
}

/** What a shop needs before customers can use it well. It leaves the dashboard once all of it is there. */
function Ready({ data, owner }: { data: DeskData; owner: boolean }) {
  const s = data.settings;
  const steps: [boolean, string, string, string, Area, string?][] = [
    [Boolean(s.whatsapp && s.phoneDisplay), 'Phone and WhatsApp', 'So customers can call and write to you', 'Add your numbers', 'Settings'],
    [Boolean(s.addressEn && s.hoursEn), 'Address and opening hours', 'So they know where to come, and when', 'Add your address', 'Settings'],
    [Boolean(s.warrantyNew && s.warrantyUsed && s.warrantyRepair && s.returns), 'Warranty and returns', 'What you promise after somebody buys', 'Write your promises', 'Settings', 'promises'],
    [data.zones.some((z) => z.active), 'Delivery areas', 'Where you deliver, and what it costs', 'Add an area', 'Prices', 'delivery'],
    ...(owner && data.ledger ? [[Boolean(data.ledger.link?.lookedAt), 'Your ledger', 'So your phones come here by themselves', 'Connect your ledger', 'Settings', 'ledger'] as [boolean, string, string, string, Area, string]] : []),
    [data.products.some((p) => p.active), 'Your first product', 'With a price, photos and how many you have', 'Add a product', 'Products'],
    [data.repairPrices.length > 0, 'Repair prices', 'So customers see an estimate before they come', 'Add repair prices', 'Prices'],
    [data.tradeInValues.length > 0, 'Trade-in values', 'So they see what their phone is worth', 'Add trade-in values', 'Prices', 'trade-in'],
  ];
  const done = steps.filter(([ok]) => ok).length;
  if (done === steps.length) return null;
  steps.sort(([a], [b]) => Number(a) - Number(b));
  const next = steps[0];
  return (
    <details class="dk-ready">
      <summary><h2>Get the shop ready</h2>
        <div class="dk-meter" aria-hidden="true">{steps.map(([, name], i) => <i key={name} data-done={i < done || undefined} />)}</div>
        <span>{done ? `${done} of ${steps.length} done` : `${steps.length} things to fill in`}</span><Ico name="right" size={20} /></summary>
      <p>The site leaves out what is missing.</p>
      <ul>{steps.map(([ok, name, why, , area, show]) => <li key={name} data-done={ok || undefined}><a href={linkTo(area, show)}><i aria-hidden="true">{ok && <Ico name="check" size={16} />}</i><span><b>{name}{ok && <span class="sr">, done</span>}</b><small>{why}</small></span></a></li>)}</ul>
      <a class="btn" href={next[4] === 'Products' ? linkTo('Products', '', 'add') : linkTo(next[4], next[5])}>{next[3]}</a>
    </details>
  );
}

/** Details of single products that customers would ask about. */
function Missing({ data, owner }: { data: DeskData; owner: boolean }) {
  const shown = data.products.filter((p) => p.active);
  const lacks = (test: (what: string) => boolean) => shown.filter((p) => toFinish(p, false).some(test)).length;
  const photos = shown.filter((p) => !p.images.length).length, costs = data.products.filter((p) => p.cost_price == null && !p.ledger).length;
  const proof = lacks((w) => proofLabels.some((l) => l.toLowerCase() === w)), fits = lacks((w) => w === 'which iPhones it fits');
  const tries = shown.filter((p) => tryPrice(p) !== null);
  const missing = ([
    [tries.length > 0, tries.length === 1 ? `A real price for ${tries[0]?.name_en}. Customers can order it for ${money(tryPrice(tries[0])!)}` : `A real price for ${tries.length} iPhones. Customers can order them for almost nothing`, 'Products', 'finish'],
    [photos > 0, `Your own photos for ${count(photos, 'product', 'products')}`, 'Products', 'finish'],
    [proof > 0, `Battery health, marks or repairs of ${count(proof, 'pre-owned phone', 'pre-owned phones')}`, 'Products', 'finish'],
    [fits > 0, `Which iPhones ${fits === 1 ? '1 accessory fits' : `${fits} accessories fit`}`, 'Products', 'finish'],
    [shown.some((p) => p.storage_options.some((o) => p.storage_prices[o] == null)), 'A price for every storage size', 'Products', 'finish'],
    [data.products.some((p) => p.active && unlisted(p).length), 'Pieces the shop cannot sell, because their colour or size is not on the list', 'Stock', 'loose'],
    [owner && costs > 0, `What ${count(costs, 'product', 'products')} cost you, to know your profit`, 'Products', 'finish'],
  ] as [boolean, string, Area, string][]).filter(([yes]) => yes);
  if (!missing.length) return null;
  return (
    <section class="dk-missing"><h2>Still to fill in</h2>
      <ul>{missing.map(([, text, area, show]) => <li key={text}><a class="link" href={linkTo(area, show)}>{text}</a></li>)}</ul>
    </section>
  );
}

const kinds: Record<string, Area> = { order: 'Orders', repair: 'Repairs', trade_in: 'Trade-ins', message: 'Messages' };

/** Alerts that did not reach any phone. The work itself is in the lists, so nothing is lost. */
function Failed({ data, save }: Part) {
  const { busy, message, run } = useSubmit();
  return (
    <section class="dk-failed"><h2>{count(data.failed.length, 'alert', 'alerts')} did not reach any phone</h2><p>What they are about is safe here in the desk.</p>
      {message && <Note>{message}</Note>}
      <ul>{data.failed.map((n) => <li key={n.id}><p><b>{n.body.split('\n')[0]}</b><small>{niceTime(n.created_at)}. Tried {n.attempts === 1 ? 'once' : `${n.attempts} times`}, the answer was {n.last_error}</small></p>
        <p class="dk-links">{kinds[n.kind] && <a class="btn small quiet" href={`#${kinds[n.kind]}${n.ref && n.kind !== 'message' ? `/${n.ref}` : ''}`}>Open it</a>}<button class="btn small" type="button" disabled={busy} onClick={() => void run(() => save({ type: 'notice_again', id: n.id }))}>Send again</button><button class="link" type="button" onClick={() => void run(() => save({ type: 'notice_done', id: n.id }))}>I have seen it</button></p></li>)}</ul>
    </section>
  );
}

/** The site makes a copy every week by itself. The owner hears about it only when that stopped. */
function Unsaved({ data }: { data: DeskData }) {
  if (!data.backup || !(data.products.length || data.orders.length)) return null;
  const last = [data.backup.last ?? '', justMade.at].sort().pop()!;
  const days = last ? Math.floor((Date.now() - Date.parse(last)) / 86_400_000) : 0;
  if (last && days < 8) return null;
  return (
    <section class="dk-failed" data-slim><h2>{last ? `Your last backup is ${days} days old` : 'There is no backup of your shop yet'}</h2>
      <p>{last ? 'The site makes one every week, and something stopped it.' : 'The site makes the first one by itself within 15 minutes.'} You can make one yourself now.</p>
      <p class="dk-links"><a class="btn small" href={linkTo('Settings', 'backups')}>Open backups</a></p>
    </section>
  );
}

/** What people did on the site. Only counted, so nobody can be recognised. */
function Visitors({ seen: v, span }: { seen: Sales['visitors']; span: string }) {
  return (
    <section><header><h2>On the site</h2></header>
      <ul class="dk-rank">{([['Went to the bag to order', v.bags], ['Orders from the site', v.orders], ['WhatsApp opened', v.chats], ['Searches', v.searches]] as const).map(([label, n]) => <li key={label}><span>{label}</span><b class="num">{n}</b></li>)}</ul>
      {v.words.length > 0 && <><h3>Looked for, not found</h3><p class="dk-words">{v.words.map((w) => <span key={w.words}>{w.words}<b class="num">{w.times}</b></span>)}</p></>}
      <p class="dk-foot">{span === 'Today' ? 'Today' : `The last ${span}`}, counted without knowing who it was.</p>
    </section>
  );
}

const ways = [['Online', 'online'], ['At the counter', 'shop'], ['Repairs', 'repairs'], ['Delivery fees', 'fees']] as const;
/** Where the money came from: one bar, and the same numbers in words under it. */
function Where({ now }: { now: Sales['totals']['now'] }) {
  const all = ways.reduce((n, [, key]) => n + Math.max(0, now[key]), 0);
  if (!all) return null;
  return (
    <figure class="dk-where"><figcaption>Where it came from</figcaption>
      <div aria-hidden="true">{ways.map(([, key], i) => now[key] > 0 && <i key={key} data-n={i} style={`flex-grow:${now[key] / all}`} />)}</div>
      <ul>{ways.map(([name, key], i) => (key !== 'fees' || now.fees > 0) && <li key={key}><i data-n={i} aria-hidden="true" /><span>{name}</span><b class="num">{money(now[key])}</b><small class="num">{Math.round((Math.max(0, now[key]) / all) * 100)}%</small></li>)}</ul>
    </figure>
  );
}

/** The largest number of the desk. It counts up when it is there, so somebody sees that it is new. Until then its place is kept. */
function Sum({ value }: { value: number | undefined }) {
  const shown = useCount(value ?? 0);
  return <p class="dk-grand num" data-wait={value === undefined || undefined}><span aria-hidden="true">{value === undefined ? '$0' : money(shown === Math.round(value) ? value : shown)}</span>{value !== undefined && <span class="sr">{money(value)}</span>}</p>;
}

interface Line { at: string; key: string; area: Area; title: string; about: string; end: string; status: string; photo: string | null; icon: IconName }
/** What came in last, day by day, each with a picture of what it is about. */
function Latest({ data }: { data: DeskData }) {
  const photo = new Map(data.products.map((p) => [p.id, p.photo]));
  const all: Line[] = [
    ...data.orders.map((o): Line => ({
      at: o.created_at, key: o.number, area: 'Orders', title: o.order_items.map((i) => (i.quantity > 1 ? `${i.quantity} × ${own(i.name)}` : own(i.name))).join(', '), about: own(o.customer_name),
      end: o.has_price_on_request ? 'To agree' : money(Number(o.total)), status: o.status, photo: o.order_items.map((i) => photo.get(i.product_id ?? 0)).find(Boolean) ?? null, icon: 'bag',
    })),
    ...data.repairs.map((r): Line => ({ at: r.created_at, key: r.number, area: 'Repairs', title: r.model, about: `${own(r.customer_name)}, ${r.services.map(repairName).join(', ')}`, end: r.quote ? money(Number(r.quote)) : '', status: r.status, photo: null, icon: 'repair' })),
    ...data.tradeIns.map((t): Line => ({ at: t.created_at, key: t.number, area: 'Trade-ins', title: `${t.model}, ${t.storage}`, about: `${own(t.customer_name)}, trade-in`, end: t.offer ? money(Number(t.offer)) : '', status: t.status, photo: null, icon: 'trade' })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 7);
  const days = [...new Set(all.map((l) => dayName(l.at)))];
  return (
    <section><header><h2>Latest</h2>{data.orders.length > 0 && <a class="link" href="#Orders">All orders</a>}</header>
      {all.length ? days.map((day) => (
        <div class="dk-dayof" key={day}><h3>{day}</h3>
          <ul class="dk-next dk-latest">{all.filter((l) => dayName(l.at) === day).map((l) => (
            <li key={l.key}><a href={linkTo(l.area, '', l.key)}>
              {l.photo ? <img src={l.photo} alt="" width="44" height="44" loading="lazy" /> : <i><Ico name={l.icon} size={20} /></i>}
              <span><b>{l.title}</b><small>{l.about}, {clock(new Date(l.at))}</small></span>
              <span class="dk-end">{l.end && <b class="num">{l.end}</b>}<Status status={l.status} /></span>
            </a></li>
          ))}</ul>
        </div>
      )) : <p class="soft">Nothing yet. Orders, repairs and trade-ins appear here by themselves.</p>}
    </section>
  );
}

function Change({ now, before, than }: { now: number; before: number; than: string }) {
  if (now < 0) return <small>More came back than was sold</small>;
  if (before <= 0) return <small>{before < 0 ? `More came back than was sold ${than}` : now > 0 ? `Nothing sold ${than}` : `The same as ${than}`}</small>;
  const percent = Math.round(((now - before) / before) * 100);
  return <small>{percent === 0 ? `The same as ${than}` : `${Math.abs(percent)}% ${percent > 0 ? 'more' : 'less'} than ${than}`}</small>;
}

/** The next round number for the top of the chart: 1, 2, 2.5 or 5 with zeros. */
const roundUp = (n: number) => {
  const zeros = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 2.5, 5, 10].find((m) => m * zeros >= n)! * zeros;
};

/** Sales per day for a month, with the chosen period in ink. Point at a day, or read the table underneath with a screen reader. */
function Bars({ days, span }: { days: Sales['days']; span: number }) {
  const [at, setAt] = useState<number | null>(null);
  const most = Math.max(0, ...days.map((d) => d.sales));
  if (!most && days.some((d) => d.sales < 0)) return <p class="dk-none">More came back than was sold in the last 30 days.</p>;
  if (!most) return <p class="dk-none">No sales in the last 30 days. Online orders, sales you record under Stock and collected repairs add up here.</p>;
  const top = roundUp(most);
  const point = (e: PointerEvent) => {
    const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setAt(Math.min(days.length - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * days.length))));
  };
  const day = at === null ? null : days[at];
  return (
    <figure class="dk-chart">
      <figcaption>Each day of the last 30{span < 30 && (span === 1 ? ', with today in black' : `, with the last ${span} in black`)}</figcaption>
      <div class="dk-plot">
        {[top, top / 2, 0].map((v) => <span class="dk-grid num" key={v} style={`bottom:${(v / top) * 100}%`}><span>{money(v)}</span></span>)}
        <div class="dk-bars" onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(null)} aria-hidden="true">
          {days.map((d, i) => <span key={d.day} data-in={i >= days.length - span || undefined} data-on={i === at || undefined}><i style={`height:${(Math.max(0, d.sales) / top) * 100}%`} /></span>)}
          {day && <p class="dk-tip" style={`left:${((at! + 0.5) / days.length) * 100}%`} data-side={at! < 5 ? 'start' : at! > 24 ? 'end' : undefined}><b class="num">{money(day.sales)}</b>{niceDate(day.day)}<br />{count(day.deals, 'sale', 'sales')}</p>}
        </div>
      </div>
      <p class="dk-ends" aria-hidden="true"><span>{niceDate(days[0].day)}</span><span>Today</span></p>
      <div class="sr"><table><caption>Sales per day</caption><thead><tr><th scope="col">Day</th><th scope="col">Sold</th></tr></thead><tbody>{days.filter((d) => d.deals).map((d) => <tr key={d.day}><th scope="row">{niceDate(d.day)}</th><td>{money(d.sales)}</td></tr>)}</tbody></table></div>
    </figure>
  );
}
