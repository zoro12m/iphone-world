import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { alertsHere, turnOff, type Alerts } from '~/client/alerts';
import { send, SendError } from '~/client/send';
import type { IconName } from '~/config/icons';
import { ask, Asker, Said, unsaved } from './desk-parts';
import { canOpen, fresh, isRef, linkTo, runsLow, type Area, type DeskData, type Go, type Place, type Save } from './desk-types';
import { stopAndLeave } from './DeskAlerts';
import Buying from './DeskBuying';
import Check, { differencesOf } from './DeskCheck';
import Customers from './DeskCustomers';
import Dashboard from './DeskDashboard';
import Login from './DeskLogin';
import Prices from './DeskPrices';
import Products from './DeskProducts';
import Scan from './DeskScan';
import Search from './DeskSearch';
import Settings from './DeskSettings';
import Stock from './DeskStock';
import { Messages, Orders, Repairs, TradeIns } from './DeskWork';
import { Mark } from './Logo';
import { Ico, Note } from './ui';
import './desk.css';

/** The menu: the day, the work for customers, the goods, and how it is all set up. */
const menuParts: [Area, IconName][][] = [
  [['Dashboard', 'chart']],
  [['Orders', 'bag'], ['Repairs', 'repair'], ['Trade-ins', 'trade'], ['Messages', 'chat'], ['Customers', 'people']],
  [['Stock', 'box'], ['Buying', 'cash'], ['Products', 'shop'], ['Prices', 'tag'], ['Ledger', 'approve']],
  [['Settings', 'settings']],
];
const areas = menuParts.flat();
/** What a thumb reaches on a phone. The rest is under Menu. */
const dock: Area[] = ['Dashboard', 'Orders', 'Repairs', 'Stock'];

let moves = 0;
/** The menu as icons only, for somebody who wants more room. Remembered on this device. */
const FOLD = 'iw-desk-fold';
const folded = () => { try { return localStorage.getItem(FOLD) === '1'; } catch { return false; } };
/** What somebody typed and did not save yet. */
const typed = () => document.querySelectorAll<HTMLElement>('.dk [data-dirty]');
/** "#Stock/low" opens Stock and shows what runs low, "#Orders/IW-ABC234" opens that order. The address keeps it, so the back button works. */
const readHash = (): Place => {
  const [area, show = '', pick = ''] = location.hash.slice(1).split('/').map((part) => { try { return decodeURIComponent(part); } catch { return ''; } });
  const known = areas.find(([a]) => a === area)?.[0] ?? 'Dashboard';
  return { area: known, ...(isRef(show) && !pick ? { show: '', pick: show } : { show, pick }), n: ++moves };
};
const go: Go = (area, show, pick) => {
  const to = linkTo(area, show, pick);
  if (location.hash === to) dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = to;
};

function Again({ onIn }: { onIn(): void }) {
  const box = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => { box.current?.showModal(); box.current?.querySelector('input')?.focus(); }, []);
  return <dialog class="dk-again" ref={box} aria-label="Sign in again" onCancel={(e) => e.preventDefault()}><Login again onIn={onIn} /></dialog>;
}

export default function Desk() {
  const [data, setData] = useState<DeskData | null>(null);
  /** `again`: signed out by the clock while something is being written. The desk stays below the sign-in, so nothing is lost. */
  const [state, setState] = useState<'loading' | 'out' | 'again' | 'in'>('loading');
  const [problem, setProblem] = useState<string | null>(null);
  const [place, setPlace] = useState<Place>({ area: 'Dashboard', show: '', pick: '', n: 0 });
  const area = data && !canOpen(place.area, data) ? 'Dashboard' : place.area;
  const [searching, setSearching] = useState(false);
  const [fold, setFold] = useState(folded);
  const turnFold = () => { setFold(!fold); try { localStorage.setItem(FOLD, fold ? '0' : '1'); } catch { /* Remembered until the page closes. */ } };
  const [scanning, setScanning] = useState(false);
  const fresher = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  const signedIn = useRef(false);
  /** Whose desk this is. */
  const who = useRef<number | null>(null);
  const asked = useRef(0);
  const shown = useRef(0);

  /** `quiet` is a refresh nobody asked for: it never changes the screen under someone who is editing. */
  const load = async (quiet = false) => {
    const wait = () => quiet && (!signedIn.current || document.visibilityState !== 'visible' || Boolean(document.querySelector('dialog[open], form[data-dirty]')));
    if (wait()) return;
    const turn = ++asked.current;
    try {
      const next = await send<DeskData>('staff/desk');
      // A slow answer must not replace a newer one.
      if (wait() || turn < shown.current) return;
      shown.current = turn;
      signedIn.current = true;
      // Somebody else signed in: nothing of the one before stays on the screen.
      if (who.current !== null && who.current !== next.staff.id) { typed().forEach((x) => x.removeAttribute('data-dirty')); location.reload(); return; }
      who.current = next.staff.id;
      setData(next);
      setState('in');
      setProblem(null);
    } catch (e) {
      if (turn < shown.current) return;
      const err = e as SendError;
      if (err.code === 'sign_in') out();
      else if (!wait()) setProblem(err.message);
    }
  };
  const out = () => { signedIn.current = false; setState(who.current !== null && (typed().length || document.querySelector('.dk dialog[open]')) ? 'again' : 'out'); };
  useEffect(() => {
    void load();
    let here = readHash();
    let address = location.hash;
    let undone: (() => void) | null = null;
    setPlace(here);
    // Every place somebody has been to carries a mark, so a new move and the back button can be told apart.
    const mark = () => { if (!history.state) history.replaceState({ seen: true }, ''); };
    mark();
    const moved = async () => {
      if (undone) { undone(); undone = null; return; }
      const to = location.hash;
      if (to !== address && typed().length) {
        // Returns to where the text is, until somebody says it can go.
        if (history.state) history.pushState({ seen: true }, '', address || location.pathname);
        else await new Promise<void>((done) => { undone = done; history.back(); });
        if (!(await ask(unsaved))) return;
        typed().forEach((x) => x.removeAttribute('data-dirty'));
        location.hash = to;
        return;
      }
      address = to;
      mark();
      const next = readHash();
      const away = next.area !== here.area;
      here = next;
      setPlace(next);
      menu.current?.close();
      // The back button of a phone leaves a form that a link opened. Nothing is typed in it, or somebody said that it can go.
      if (!next.pick) document.querySelectorAll<HTMLDialogElement>('.dk :is(.dk-edit, .dk-move)[open]').forEach((d) => d.close());
      // Another tab or another order in the same list leaves the page where it is.
      if (!away) return;
      scrollTo({ top: 0, behavior: 'instant' });
      title.current?.focus({ preventScroll: true });
      look();
    };
    // Looks for new work when a part is opened, when someone comes back to the page, and once a minute.
    const look = () => void load(true);
    const shut = (e: BeforeUnloadEvent) => { if (typed().length) e.preventDefault(); };
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable]');
      if (!(e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) && !(e.key === '/' && !typing)) return;
      if (!signedIn.current || document.querySelector('dialog[open]')) return;
      e.preventDefault();
      setSearching(true);
    };
    addEventListener('hashchange', moved);
    addEventListener('keydown', key);
    addEventListener('beforeunload', shut);
    document.addEventListener('visibilitychange', look);
    const timer = setInterval(look, 60_000);
    return () => { clearInterval(timer); removeEventListener('hashchange', moved); removeEventListener('keydown', key); removeEventListener('beforeunload', shut); document.removeEventListener('visibilitychange', look); };
  }, []);

  // Alerts on this device: looked at whenever somebody signed in, and when they come back from the settings of their phone.
  const [alerts, setAlerts] = useState<Alerts | null>(null);
  const key = data?.pushKey ?? null;
  const checkAlerts = () => { if (key && signedIn.current) void alertsHere(key).then(setAlerts, () => {}); };
  useEffect(() => { if (state === 'in') checkAlerts(); }, [state, key]);
  const offHere = alerts !== null && alerts.state !== 'on';
  useEffect(() => {
    if (!offHere) return;
    const back = () => { if (document.visibilityState === 'visible') checkAlerts(); };
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, [offHere, key]);
  // The service worker tells an open desk that something came in, or which order somebody tapped.
  useEffect(() => {
    const heard = ({ data: told }: MessageEvent<{ desk?: string; at?: string }>) => {
      if (told?.desk === 'open' && told.at?.startsWith('#')) {
        if (location.hash === told.at) dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = told.at;
      }
      if (told?.desk) void load(true);
    };
    const { serviceWorker } = navigator;
    serviceWorker?.addEventListener('message', heard);
    return () => serviceWorker?.removeEventListener('message', heard);
  }, []);

  const counts: Partial<Record<Area, number>> = data ? {
    Orders: data.orders.filter((o) => fresh.has(o.status)).length,
    Repairs: data.repairs.filter((o) => fresh.has(o.status)).length,
    'Trade-ins': data.tradeIns.filter((o) => fresh.has(o.status)).length,
    Messages: data.messages.filter((m) => !m.read).length,
  } : {};
  const waiting = Object.values(counts).reduce((n, c) => n + c, 0);
  const low = data?.products.filter(runsLow).length ?? 0;
  useEffect(() => { document.title = `${waiting ? `(${waiting}) ` : ''}${state === 'out' ? 'Staff sign in' : area} | iPhone World`; }, [waiting, area, state]);

  const save: Save = async <T,>(change: Record<string, unknown>) => {
    const { path = 'desk', ...rest } = change as { path?: string };
    let result: T;
    try {
      result = await send<T>(`staff/${path}`, rest);
    } catch (e) {
      if ((e as SendError).code === 'sign_in') out();
      throw e;
    }
    await load();
    return result;
  };
  const leave = async () => {
    if (alerts?.state === 'on') {
      if (!(await stopAndLeave())) return;
      await turnOff((change) => send('staff/device', change)).catch(() => {});
    }
    setAlerts(null);
    await send('staff/logout', {}).catch(() => {});
    // An answer that is still on its way belongs to who just left, and must not open the desk again.
    shown.current = ++asked.current;
    setData(null);
    setProblem(null);
    who.current = null;
    signedIn.current = false;
    setState('out');
  };

  if (state === 'out') return <Login onIn={() => { setState('loading'); void load(); }} />;
  if (!data) return <div class="dk-wait">{problem ? <><Note>{problem}</Note><button class="btn" type="button" onClick={() => load()}>Try again</button></> : <><Mark /><p role="status">Opening the desk</p></>}</div>;

  const name = data.staff.name || 'Staff', owner = data.staff.role === 'owner';
  const odd = differencesOf(data).length;
  const badge = (a: Area) => <>
    {(counts[a] ?? 0) > 0 && <b class="num">{counts[a]}<span class="sr"> new</span></b>}
    {a === 'Ledger' && odd > 0 && <b class="num" data-low>{odd}<span class="sr"> not the same</span></b>}
    {a === 'Stock' && low > 0 && <b class="num" data-low>{low}<span class="sr"> running low</span></b>}
  </>;
  const links = (
    <>
      <nav aria-label="Desk">{menuParts.map((part) => (
        <ul key={part[0][0]}>{part.filter(([a]) => canOpen(a, data)).map(([a, icon]) => <li key={a}><a href={`#${a}`} aria-current={a === area ? 'page' : undefined} title={fold ? a : undefined}><Ico name={icon} size={20} /><span>{a}</span>{badge(a)}</a></li>)}</ul>
      ))}</nav>
      <div class="dk-me"><i aria-hidden="true">{name.trim().slice(0, 1).toUpperCase()}</i><span><b>{name}</b><small>{owner ? 'Owner' : 'Staff'}</small></span>
        <a href="/" target="_blank" rel="noopener">See the shop</a><button type="button" onClick={leave}>Sign out</button></div>
    </>
  );
  const start = (a: Area, pick = '') => () => { (fresher.current as HTMLElement & { hidePopover?(): void })?.hidePopover?.(); go(a, '', pick); };
  const part = { data, save, go, place, alerts: { now: alerts, set: setAlerts, check: checkAlerts } };
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <div class="dk" data-fold={fold || undefined}>
      {state === 'again' && <Again onIn={() => { setState('in'); void load(); }} />}
      <header class="dk-top">
        <a class="dk-home" href="#Dashboard" aria-label="iPhone World desk, dashboard"><Mark /></a>
        <button class="dk-find-all" type="button" aria-keyshortcuts="Control+K Meta+K" onClick={() => setSearching(true)}><Ico name="search" size={20} /><span>Search orders, customers and products</span><kbd aria-hidden="true">{/Mac|iP/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</kbd></button>
        <button class="dk-scan-all" type="button" onClick={() => setScanning(true)}><Ico name="scan" size={22} /><span>Scan</span></button>
        <button class="btn lime dk-new" type="button" {...{ popovertarget: 'dk-new' }}><Ico name="plus" size={20} /><span>New</span></button>
        <div class="dk-pop" id="dk-new" ref={fresher} {...{ popover: 'auto' }}>
          <button type="button" onClick={start('Orders', 'add')}><Ico name="bag" /><span><b>Order</b><small>Somebody ordered by chat or by phone</small></span></button>
          <button type="button" onClick={start('Stock')}><Ico name="box" /><span><b>{owner ? 'Sale at the counter' : 'Sale or delivery of goods'}</b><small>{owner ? 'Somebody bought it in the shop' : 'Sold at the counter, or new pieces'}</small></span></button>
          {owner && <button type="button" onClick={start('Buying', 'add')}><Ico name="cash" /><span><b>Purchase</b><small>Goods came in from a supplier</small></span></button>}
          <button type="button" onClick={start('Products', 'add')}><Ico name="shop" /><span><b>Product</b><small>Something new for the shop</small></span></button>
        </div>
      </header>
      <aside class="dk-side">{links}
        <button class="dk-narrow" type="button" aria-pressed={fold ? 'true' : 'false'} title={fold ? 'Show the words' : undefined} onClick={turnFold}><Ico name={fold ? 'right' : 'left'} size={20} /><span>Only icons</span></button>
      </aside>
      <nav class="dk-dock" aria-label="Quick menu">
        {dock.map((a) => <a key={a} href={`#${a}`} aria-current={a === area ? 'page' : undefined}><Ico name={areas.find(([x]) => x === a)![1]} size={24} /><span>{a}</span>{badge(a)}</a>)}
        <button type="button" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}><Ico name="menu" size={24} /><span>Menu</span></button>
      </nav>
      <dialog class="dk-menu" ref={menu} aria-label="Menu" onClick={(e) => { if (e.target === menu.current || (e.target as HTMLElement).closest('a')) menu.current?.close(); }}>
        <div><button class="dk-x" type="button" aria-label="Close the menu" onClick={() => menu.current?.close()}><Ico name="close" size={26} /></button>{links}</div>
      </dialog>
      <div class="dk-main" key={area} data-area={area}>
        <header class="dk-head"><h1 ref={title} tabIndex={-1}>{area}</h1>{area === 'Dashboard' && <p>{today}</p>}</header>
        {problem && <Note>{problem}</Note>}
        {area === 'Dashboard' && <Dashboard {...part} />}
        {area === 'Orders' && <Orders {...part} />}
        {area === 'Repairs' && <Repairs {...part} />}
        {area === 'Trade-ins' && <TradeIns {...part} />}
        {area === 'Messages' && <Messages {...part} />}
        {area === 'Stock' && <Stock {...part} />}
        {area === 'Buying' && <Buying {...part} />}
        {area === 'Ledger' && <Check {...part} />}
        {area === 'Products' && <Products {...part} />}
        {area === 'Prices' && <Prices {...part} />}
        {area === 'Customers' && <Customers {...part} />}
        {area === 'Settings' && <Settings {...part} />}
      </div>
      {searching && <Search data={data} go={go} onClose={() => setSearching(false)} />}
      {scanning && <Scan data={data} save={save} go={go} onClose={() => setScanning(false)} />}
      <Asker />
      <Said />
    </div>
  );
}
