import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { alertsHere, turnOff, type Alerts } from '~/client/alerts';
import { ours } from '~/client/count';
import { send, SendError } from '~/client/send';
import { BUILD } from '~/lib/build';
import { ask, Asker, Said, unsaved } from './desk-parts';
import { areaAt, canOpen, fresh, isRef, linkTo, menu, type Area, type DeskData, type DeskNews, type Go, type Place, type Save } from './desk-types';
import { stopAndLeave } from './DeskAlerts';
import Buying from './DeskBuying';
import Check, { differencesOf } from './DeskCheck';
import Customers from './DeskCustomers';
import Dashboard from './DeskDashboard';
import Login, { SHARED } from './DeskLogin';
import Products from './DeskProducts';
import Scan from './DeskScan';
import Search from './DeskSearch';
import Settings from './DeskSettings';
import Website from './DeskWebsite';
import { Messages, Orders, Repairs, TradeIns } from './DeskWork';
import { Mark } from './Logo';
import { Ico, Note } from './ui';
import './desk.css';

let moves = 0;
/** The menu as icons only, for somebody who wants more room. Remembered on this device. */
const FOLD = 'iw-desk-fold';
const folded = () => { try { return localStorage.getItem(FOLD) === '1'; } catch { return false; } };
/** What somebody typed and did not save yet. */
const typed = () => document.querySelectorAll<HTMLElement>('.dk [data-dirty]');
/** "#Products/low" shows what runs low, "#Orders/IW-ABC234" opens that order. The address keeps it, so the back button works. */
const readHash = (): Place => {
  const [name, said = '', pick = ''] = location.hash.slice(1).split('/').map((part) => { try { return decodeURIComponent(part); } catch { return ''; } });
  const [area, show] = areaAt(name, said);
  return { area, ...(isRef(show) && !pick ? { show: '', pick: show } : { show, pick }), n: ++moves };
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

/** What the keys do, for whoever works at a computer all day. */
function Keys({ onClose }: { onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => { box.current?.showModal(); }, []);
  return (
    <dialog class="dk-move dk-keys" ref={box} aria-labelledby="dk-keys" onClose={onClose} onClick={(e) => { if (e.target === box.current) box.current?.close(); }}>
      <div><header><h2 id="dk-keys">Keys</h2><button class="btn small quiet" type="button" onClick={() => box.current?.close()}>Close</button></header>
        <dl>{[['N', 'Write down a new order'], ['/', 'Search everything'], [/Mac|iP/.test(navigator.platform) ? '⌘ K' : 'Ctrl K', 'Search, also while you type'], ['Esc', 'Close what is open'], ['?', 'This list']].map(([k, what]) => <div key={k}><dt><kbd>{k}</kbd></dt><dd>{what}</dd></div>)}</dl></div>
    </dialog>
  );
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
  const title = useRef<HTMLHeadingElement>(null);

  /** The list of the keys, and whether the desk signed out because nobody was there. */
  const [keys, setKeys] = useState(false), [idle, setIdle] = useState(false);
  const signedIn = useRef(false);
  /** Whose desk this is. */
  const who = useRef<number | null>(null);
  const asked = useRef(0);
  const shown = useRef(0);
  /** What the desk on the screen was read with, and when all of it was. */
  const seen = useRef<{ marks: string[] | null; at: number }>({ marks: null, at: 0 });
  /** A change was made and the desk is being read again. */
  const reading = useRef(0);

  /** The site was renewed while this desk was open. Left alone it would go on with its old program for days. */
  const [newer, setNewer] = useState(false);
  const touched = useRef(Date.now());
  /** Loads the page again by itself only when nobody has been at it for half an hour and nothing is typed, and once for each version. Otherwise it asks. */
  const renew = (build: string, left: number) => {
    const alone = left > 30 * 60_000 && !typed().length && !document.querySelector('dialog[open]');
    try {
      if (alone && sessionStorage.getItem('iw-desk-build') !== build) { sessionStorage.setItem('iw-desk-build', build); location.reload(); return; }
    } catch { /* Then it asks. */ }
    setNewer(true);
  };
  const again = async () => {
    if (typed().length && !(await ask(unsaved))) return;
    typed().forEach((x) => x.removeAttribute('data-dirty'));
    location.reload();
  };

  /** `quiet` is a refresh nobody asked for: it never changes the screen under someone who is editing. */
  const load = async (quiet = false) => {
    const wait = () => quiet && (!signedIn.current || document.visibilityState !== 'visible' || Boolean(document.querySelector('dialog[open], form[data-dirty]')));
    // All of it is on its way already.
    if (wait() || (quiet && reading.current)) return;
    const turn = ++asked.current, { marks, at } = seen.current, left = Date.now() - touched.current;
    // Only what changed. All of it from time to time, because some of it changes with the clock: bills that are due, or phones sold long ago.
    const news = quiet && marks && Date.now() - at < 15 * 60_000;
    if (!quiet) reading.current += 1;
    try {
      const next = await send<DeskNews>(`staff/desk${news ? `?${new URLSearchParams(marks.map((m) => ['seen', m]))}` : ''}`);
      // A slow answer must not replace a newer one.
      if (wait() || turn < shown.current) return;
      shown.current = turn;
      if (!signedIn.current) ours();
      signedIn.current = true;
      // Somebody else signed in: nothing of the one before stays on the screen.
      if (who.current !== null && who.current !== next.staff.id) { typed().forEach((x) => x.removeAttribute('data-dirty')); location.reload(); return; }
      who.current = next.staff.id;
      if (next.build && BUILD && next.build !== BUILD) renew(next.build, left);
      seen.current = { marks: next.marks, at: next.products ? Date.now() : at };
      const { link, build: _, ...rest } = next;
      setData((old) => {
        const now = { ...old, ...rest } as DeskData;
        return link && now.ledger ? { ...now, ledger: { ...now.ledger, link } } : now;
      });
      setState('in');
      setProblem(null);
    } catch (e) {
      if (turn < shown.current) return;
      const err = e as SendError;
      if (err.code === 'sign_in') out();
      else if (!wait()) setProblem(err.message);
    } finally {
      if (!quiet) reading.current -= 1;
    }
  };
  const out = () => { signedIn.current = false; setState(who.current !== null && (typed().length || document.querySelector('.dk dialog[open]')) ? 'again' : 'out'); };
  useEffect(() => {
    void load();
    // The shortcut on the icon of the desk opens the camera at once.
    if (location.hash === '#scan') { history.replaceState(history.state, '', `${location.pathname}#Dashboard`); setScanning(true); }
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
      const typing = (e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable]'), held = e.ctrlKey || e.metaKey || e.altKey, key = e.key.toLowerCase();
      const search = (key === 'k' && (e.ctrlKey || e.metaKey)) || (key === '/' && !typing && !held), alone = !typing && !held && (key === 'n' || key === '?');
      if (!search && !alone) return;
      if (!signedIn.current || document.querySelector('dialog[open]')) return;
      e.preventDefault();
      if (search) setSearching(true); else if (key === 'n') location.hash = linkTo('Orders', '', 'add'); else setKeys(true);
    };
    // A computer that several people use does not stay open when everybody has left.
    const alive = () => { touched.current = Date.now(); };
    const left = () => {
      let many = false;
      try { many = localStorage.getItem(SHARED) === '1'; } catch { /* Then it is nobody else's. */ }
      if (!many || !signedIn.current || Date.now() - touched.current < 20 * 60_000) return;
      setIdle(true);
      void send('staff/logout', {}).catch(() => {});
      out();
      shown.current = ++asked.current;
    };
    for (const what of ['pointerdown', 'keydown', 'scroll'] as const) addEventListener(what, alive, { passive: true, capture: true });
    addEventListener('hashchange', moved);
    addEventListener('keydown', key);
    addEventListener('beforeunload', shut);
    document.addEventListener('visibilitychange', look);
    const timer = setInterval(() => { left(); look(); }, 60_000);
    return () => { clearInterval(timer); for (const what of ['pointerdown', 'keydown', 'scroll'] as const) removeEventListener(what, alive, { capture: true }); removeEventListener('hashchange', moved); removeEventListener('keydown', key); removeEventListener('beforeunload', shut); document.removeEventListener('visibilitychange', look); };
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
  // The same number on the icon, for whoever put the desk on their Home Screen.
  useEffect(() => { void (waiting ? navigator.setAppBadge?.(waiting) : navigator.clearAppBadge?.())?.catch(() => {}); }, [waiting]);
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
    // Who uses this browser next does not find a half written order with somebody's number.
    try { sessionStorage.removeItem('iw-desk-order'); } catch { /* Nothing was kept. */ }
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
    seen.current = { marks: null, at: 0 };
    signedIn.current = false;
    setState('out');
  };

  if (state === 'out') return <Login idle={idle} onIn={() => { setIdle(false); setState('loading'); void load(); }} />;
  if (!data) return <div class="dk-wait">{problem ? <><Note>{problem}</Note><button class="btn" type="button" onClick={() => load()}>Try again</button></> : <><Mark /><p role="status">Opening the desk</p></>}</div>;

  const name = data.staff.name || 'Staff', owner = data.staff.role === 'owner';
  const odd = differencesOf(data).length;
  /** What waits in a part of the desk. What is not the same in the ledger is no new work, and looks different. */
  const badge = (areas: Area[]) => {
    const n = areas.reduce((sum, a) => sum + (counts[a] ?? 0), 0), wrong = areas.includes('Ledger') && canOpen('Ledger', data) ? odd : 0;
    return n ? <b class="num">{n}<span class="sr"> new</span></b> : wrong ? <b class="num" data-low>{wrong}<span class="sr"> not the same</span></b> : null;
  };
  const here = menu.find((m) => m.spots.some((s) => s.area === area))!;
  /** What stands next to each other in this place, without what this person may not open. */
  const spots = here.spots.filter((s) => canOpen(s.area, data)), at = spots.find((s) => s.area === area && (s.show ?? '') === place.show) ?? spots.find((s) => s.area === area)!;
  const links = menu.map((m) => <a key={m.name} href={`#${m.name}`} aria-current={m === here ? 'page' : undefined} title={fold ? m.name : undefined}><Ico name={m.icon} size={22} /><span>{m.name}</span>{badge(m.spots.map((s) => s.area))}</a>);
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
          <button type="button" onClick={start('Products')}><Ico name="cash" /><span><b>{owner ? 'Sale at the counter' : 'Sale or delivery of goods'}</b><small>{owner ? 'Somebody bought it in the shop' : 'Sold at the counter, or new pieces'}</small></span></button>
          {owner && <button type="button" onClick={start('Buying', 'add')}><Ico name="box" /><span><b>Purchase</b><small>Goods came in from a supplier</small></span></button>}
          <button type="button" onClick={start('Products', 'add')}><Ico name="plus" /><span><b>Product</b><small>Something new for the shop</small></span></button>
        </div>
      </header>
      <aside class="dk-side">
        <nav aria-label="Desk"><ul>{links.map((l) => <li key={l.key}>{l}</li>)}</ul></nav>
        <div class="dk-me"><i aria-hidden="true">{name.trim().slice(0, 1).toUpperCase()}</i><span><b>{name}</b><small>{owner ? 'Owner' : 'Staff'}</small></span>
          <a href="/" target="_blank" rel="noopener">See the shop</a><button type="button" onClick={leave}>Sign out</button></div>
        <button class="dk-narrow" type="button" aria-pressed={fold ? 'true' : 'false'} title={fold ? 'Show the words' : undefined} onClick={turnFold}><Ico name={fold ? 'right' : 'left'} size={20} /><span>Only icons</span></button>
      </aside>
      <nav class="dk-dock" aria-label="Quick menu">{links}</nav>
      <div class="dk-main" key={area} data-area={area}>
        <header class="dk-head" data-quiet={spots.length > 1 || undefined}><h1 ref={title} tabIndex={-1}>{at.name}</h1>{area === 'Dashboard' && <p>{today}</p>}</header>
        {spots.length > 1 && <nav class="dk-switch" aria-label={here.name}>{spots.map((s) => <a key={s.name} href={linkTo(s.area, s.show)} aria-current={s === at ? 'page' : undefined}><Ico name={s.icon} size={20} /><span>{s.name}</span>{badge([s.area])}</a>)}</nav>}
        {newer && <div class="notice dk-newer" role="status"><p><b>The desk was updated.</b> Load it again to work with the new one.</p><button class="btn small" type="button" onClick={again}>Load again</button></div>}
        {problem && <Note>{problem}</Note>}
        {area === 'Dashboard' && <Dashboard {...part} />}
        {area === 'Orders' && <Orders {...part} />}
        {area === 'Repairs' && <Repairs {...part} />}
        {area === 'Trade-ins' && <TradeIns {...part} />}
        {area === 'Messages' && <Messages {...part} />}
        {area === 'Buying' && <Buying {...part} />}
        {area === 'Ledger' && <Check {...part} />}
        {area === 'Products' && <Products {...part} />}
        {area === 'Website' && <Website {...part} />}
        {area === 'Customers' && <Customers {...part} />}
        {area === 'Settings' && <Settings {...part} leave={leave} />}
      </div>
      {searching && <Search data={data} go={go} onClose={() => setSearching(false)} />}
      {keys && <Keys onClose={() => setKeys(false)} />}
      {scanning && <Scan data={data} save={save} go={go} onClose={() => setScanning(false)} />}
      <Asker />
      <Said />
    </div>
  );
}
