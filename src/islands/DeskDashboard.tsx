import { useEffect, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import type { IconName } from '~/config/icons';
import { money } from '~/lib/money';
import { unlisted } from '~/lib/pieces';
import { proofLabels } from '~/lib/proof';
import { fresh, isBack, nameOf, runsLow, toFinish, waited, type Area, type Go, type Part, type Sales } from './desk-types';
import { Ico, niceDate, niceTime, Note, useSubmit } from './ui';

const spans = [[1, 'Today', 'yesterday'], [7, '7 days', 'the 7 days before'], [30, '30 days', 'the 30 days before']] as const;
const count = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;

export default function Dashboard({ data, save, go }: Part & { go: Go }) {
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
  const todo = ([
    ['bag', isNew(data.orders), 'new order to confirm', 'new orders to confirm', 'Orders'],
    ['repair', isNew(data.repairs), 'repair visit to confirm', 'repair visits to confirm', 'Repairs'],
    ['trade', isNew(data.tradeIns), 'trade-in to price', 'trade-ins to price', 'Trade-ins'],
    ['chat', data.messages.filter((m) => !m.read).length, 'message to answer', 'messages to answer', 'Messages'],
    ['clock', late(data.orders), 'order without news for 2 days', 'orders without news for 2 days', 'Orders', 'late'],
    ['clock', late(data.repairs), 'repair without news for 2 days', 'repairs without news for 2 days', 'Repairs', 'late'],
    ['clock', late(data.tradeIns), 'trade-in without news for 2 days', 'trade-ins without news for 2 days', 'Trade-ins', 'late'],
    ['box', low.length, 'product running low', 'products running low', 'Stock', 'low'],
    ['call', back.length, 'person to tell it is back', 'people to tell it is back', 'Stock', 'waiting'],
  ] as [IconName, number, string, string, Area, string?][]).filter(([, n]) => n > 0);

  const s = data.settings;
  const shown = data.products.filter((p) => p.active);
  const lacks = (test: (what: string) => boolean) => shown.filter((p) => toFinish(p, false).some(test)).length;
  const photos = shown.filter((p) => !p.images.length).length, costs = data.products.filter((p) => p.cost_price == null).length;
  const proof = lacks((w) => proofLabels.some((l) => l.toLowerCase() === w)), fits = lacks((w) => w === 'which iPhones it fits');
  const missing = ([
    [!s.whatsapp || !s.phoneDisplay, 'Your phone and WhatsApp number', 'Settings'],
    [!s.addressEn || !s.hoursEn, 'Your address and opening hours', 'Settings'],
    [!s.warrantyNew || !s.warrantyUsed || !s.warrantyRepair || !s.returns, 'Your warranty and what happens when somebody wants to give something back', 'Settings'],
    [!data.zones.some((z) => z.active), 'Delivery areas and their prices', 'Prices'],
    [!data.repairPrices.length, 'Repair prices, so customers see an estimate', 'Prices'],
    [!data.tradeInValues.length, 'Trade-in values, so customers see an estimate', 'Prices'],
    [!shown.length, 'Your first product', 'Products'],
    [photos > 0, `Your own photos for ${count(photos, 'product', 'products')}`, 'Products', 'finish'],
    [proof > 0, `Battery health, marks or repairs of ${count(proof, 'pre-owned phone', 'pre-owned phones')}`, 'Products', 'finish'],
    [fits > 0, `Which iPhones ${fits === 1 ? '1 accessory fits' : `${fits} accessories fit`}`, 'Products', 'finish'],
    [shown.some((p) => p.storage_options.some((o) => p.storage_prices[o] == null)), 'A price for every storage size', 'Products', 'finish'],
    [data.products.some((p) => p.active && unlisted(p).length), 'Pieces the shop cannot sell, because their colour or size is not on the list', 'Stock', 'loose'],
    [owner && costs > 0, `What ${count(costs, 'product', 'products')} cost you, to know your profit`, 'Products', 'finish'],
  ] as [boolean, string, Area, string?][]).filter(([yes]) => yes);

  const now = sales?.totals.now, open = sales?.waiting;
  const span = spans.find(([d]) => d === days)!;
  return (
    <>
      {todo.length ? (
        <ul class="dk-todo" aria-label="Waiting for you">{todo.map(([icon, n, one, more, area, show]) => <li key={more}><button type="button" onClick={() => go(area, show)}><Ico name={icon} size={26} /><span><b class="num">{n}</b> {n === 1 ? one : more}</span></button></li>)}</ul>
      ) : <p class="notice good">Nothing is waiting for you. New orders, repairs and messages show up here by themselves.</p>}

      {data.failed.length > 0 && <Failed data={data} save={save} />}

      <section class="dk-sales">
        <header><h2>Money</h2>
          <div class="dk-seg" role="group" aria-label="Period">{spans.map(([d, label]) => <button key={d} type="button" aria-pressed={d === days ? 'true' : 'false'} onClick={() => setDays(d)}>{label}</button>)}</div>
        </header>
        {problem && <Note>{problem}</Note>}
        {now && open && sales && (
          <>
            <dl class="dk-figures">
              <div><dt>Collected</dt><dd class="num">{money(now.sales)}<Change now={now.sales} before={sales.totals.before.sales} than={span[2]} /></dd></div>
              <div><dt>Still to collect</dt><dd class="num">{money(Number(open.amount))}<small>{open.orders ? `${count(open.orders, 'open order', 'open orders')}${open.unpriced ? `, ${open.unpriced} without a price yet` : ''}` : 'No open orders'}</small></dd></div>
              {now.profit !== undefined && <div><dt>Profit</dt><dd class="num">{money(now.profit)}<small>{now.uncosted ? `Without ${count(now.uncosted, 'item', 'items')} that ${now.uncosted === 1 ? 'has' : 'have'} no cost, and without repairs` : 'Goods only, without repairs and delivery'}</small></dd></div>}
              <div><dt>Sales</dt><dd class="num">{now.deals}<small>{now.deals ? `${money(Math.round(now.sales / now.deals))} on average` : 'None yet'}</small></dd></div>
              <div><dt>Where</dt><dd><ul><li><span>Online</span><b class="num">{money(now.online)}</b></li><li><span>At the counter</span><b class="num">{money(now.shop)}</b></li><li><span>Repairs</span><b class="num">{money(now.repairs)}</b></li>{now.fees > 0 && <li><span>Delivery fees</span><b class="num">{money(now.fees)}</b></li>}</ul></dd></div>
            </dl>
            <p class="soft">An order counts on the day it is delivered, a repair on the day it is collected.</p>
            <Bars days={sales.days} />
          </>
        )}
      </section>

      <div class="dk-two">
        <section><h2>Sold most</h2>
          {sales?.top.length ? <ol class="dk-rank">{sales.top.map((t) => <li key={t.name}><span>{t.name}</span><small class="num">{t.quantity} sold</small><b class="num">{money(Number(t.sales))}</b></li>)}</ol> : <p class="soft">Nothing sold in this period yet.</p>}
        </section>
        <section><h2>Running low</h2>
          {low.length ? <ul class="dk-rank">{low.slice(0, 6).map((p) => <li key={p.id}><span>{nameOf(p)}</span><b class="num" data-low>{p.stock === 0 ? 'Sold out' : `${p.stock} left`}</b></li>)}</ul> : <p class="soft">{data.products.length ? 'Everything is well stocked.' : 'No products yet.'}</p>}
          {low.length > 0 && <button class="link" type="button" onClick={() => go('Stock', 'low')}>Restock</button>}
        </section>
      </div>

      {sales && <Visitors seen={sales.visitors} span={span[1]} />}

      {missing.length > 0 && (
        <section class="dk-missing"><h2>Still to fill in</h2><p>The site leaves these out until you add them.</p>
          <ul>{missing.map(([, text, area, show]) => <li key={text}><button class="link" type="button" onClick={() => go(area, show)}>{text}</button></li>)}</ul>
          {!data.alertsOn && <p class="soft">Alerts on your own phone through Telegram are off, so look here for new orders.</p>}
        </section>
      )}
    </>
  );
}

const kinds: Record<string, Area> = { order: 'Orders', repair: 'Repairs', trade_in: 'Trade-ins', message: 'Messages' };

/** Alerts that did not reach the shop's phone. The work itself is in the lists, so nothing is lost. */
function Failed({ data, save }: Part) {
  const { busy, message, run } = useSubmit();
  return (
    <section class="dk-failed"><h2>{count(data.failed.length, 'alert', 'alerts')} did not reach your phone</h2><p>What they are about is safe here in the desk.</p>
      {message && <Note>{message}</Note>}
      <ul>{data.failed.map((n) => <li key={n.id}><p><b>{n.body.split('\n')[0]}</b><small>{niceTime(n.created_at)}. Tried {n.attempts === 1 ? 'once' : `${n.attempts} times`}, the answer was {n.last_error}</small></p>
        <p class="dk-links">{kinds[n.kind] && <a class="btn small quiet" href={`#${kinds[n.kind]}${n.ref && n.kind !== 'message' ? `/${n.ref}` : ''}`}>Open it</a>}<button class="btn small" type="button" disabled={busy} onClick={() => void run(() => save({ type: 'notice_again', id: n.id }))}>Send again</button><button class="link" type="button" onClick={() => void run(() => save({ type: 'notice_done', id: n.id }))}>I have seen it</button></p></li>)}</ul>
    </section>
  );
}

/** What people did on the site. Only counted, so nobody can be recognised. */
function Visitors({ seen: v, span }: { seen: Sales['visitors']; span: string }) {
  if (!v.searches && !v.bags && !v.chats && !v.orders) return null;
  return (
    <div class="dk-two">
      <section><h2>On the site</h2><p class="soft">{span === 'Today' ? 'Today' : `The last ${span}`}. Counted without knowing who it was.</p>
        <ul class="dk-rank">{([['Went to the bag to order', v.bags], ['Orders from the site', v.orders], ['WhatsApp opened', v.chats], ['Searches', v.searches]] as const).map(([label, n]) => <li key={label}><span>{label}</span><b class="num">{n}</b></li>)}</ul>
      </section>
      <section><h2>Looked for, not found</h2>
        {v.words.length ? <><p class="soft">Words that led to nothing. They say what to buy in, or which name customers use.</p><ul class="dk-rank">{v.words.map((w) => <li key={w.words}><span>{w.words}</span><b class="num">{w.times}</b></li>)}</ul></> : <p class="soft">Every search found something.</p>}
      </section>
    </div>
  );
}

function Change({ now, before, than }: { now: number; before: number; than: string }) {
  if (before <= 0) return <small>{now > 0 ? `Nothing sold ${than}` : `The same as ${than}`}</small>;
  const percent = Math.round(((now - before) / before) * 100);
  return <small>{percent === 0 ? `The same as ${than}` : `${Math.abs(percent)}% ${percent > 0 ? 'more' : 'less'} than ${than}`}</small>;
}

/** The next round number for the top of the chart: 1, 2, 2.5 or 5 with zeros. */
const roundUp = (n: number) => {
  const zeros = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 2.5, 5, 10].find((m) => m * zeros >= n)! * zeros;
};

/** Sales per day for a month. Point at a day, or read the table underneath with a screen reader. */
function Bars({ days }: { days: Sales['days'] }) {
  const [at, setAt] = useState<number | null>(null);
  const most = Math.max(0, ...days.map((d) => d.sales));
  if (!most) return <p class="soft">No sales in the last 30 days. Online orders, sales you record under Stock and collected repairs add up here.</p>;
  const top = roundUp(most);
  const point = (e: PointerEvent) => {
    const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setAt(Math.min(days.length - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * days.length))));
  };
  const day = at === null ? null : days[at];
  return (
    <figure class="dk-chart">
      <figcaption>Each day of the last 30</figcaption>
      <div class="dk-plot">
        {[top, top / 2, 0].map((v) => <span class="dk-grid num" key={v} style={`bottom:${(v / top) * 100}%`}><span>{money(v)}</span></span>)}
        <div class="dk-bars" onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(null)} aria-hidden="true">
          {days.map((d, i) => <span key={d.day} data-on={i === at || undefined}><i style={`height:${(Math.max(0, d.sales) / top) * 100}%`} /></span>)}
          {day && <p class="dk-tip" style={`left:${((at! + 0.5) / days.length) * 100}%`} data-side={at! < 5 ? 'start' : at! > 24 ? 'end' : undefined}><b class="num">{money(day.sales)}</b>{niceDate(day.day)}<br />{count(day.deals, 'sale', 'sales')}</p>}
        </div>
      </div>
      <p class="dk-ends" aria-hidden="true"><span>{niceDate(days[0].day)}</span><span>Today</span></p>
      <div class="sr"><table><caption>Sales per day</caption><thead><tr><th scope="col">Day</th><th scope="col">Sold</th></tr></thead><tbody>{days.filter((d) => d.deals).map((d) => <tr key={d.day}><th scope="row">{niceDate(d.day)}</th><td>{money(d.sales)}</td></tr>)}</tbody></table></div>
    </figure>
  );
}
