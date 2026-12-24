import { useEffect, useRef, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import type { IconName } from '~/config/icons';
import { logo } from '~/config/logo';
import { fresh, runsLow, type Area, type DeskData, type Go, type Save } from './desk-types';
import Customers from './DeskCustomers';
import Dashboard from './DeskDashboard';
import Login from './DeskLogin';
import Prices from './DeskPrices';
import Products from './DeskProducts';
import Settings from './DeskSettings';
import Stock from './DeskStock';
import { Messages, Orders, Repairs, TradeIns } from './DeskWork';
import { Ico, Note } from './ui';
import './desk.css';

const areas: [Area, IconName][] = [
  ['Dashboard', 'chart'], ['Orders', 'bag'], ['Repairs', 'repair'], ['Trade-ins', 'trade'], ['Messages', 'chat'],
  ['Stock', 'box'], ['Products', 'shop'], ['Prices', 'tag'], ['Customers', 'people'], ['Settings', 'settings'],
];
/** "#Stock/low" opens Stock and shows what runs low. The address keeps it, so the back button works. */
const readHash = (): { area: Area; show: string } => {
  const [area, show = ''] = decodeURIComponent(location.hash.slice(1)).split('/');
  return { area: areas.find(([a]) => a === area)?.[0] ?? 'Dashboard', show };
};
const go: Go = (area, show) => { location.hash = show ? `${area}/${show}` : area; };

export const Mark = () => (
  <svg class="dk-mark" viewBox={logo.viewBox} role="img" aria-label="iPhone World">
    <path fill="currentColor" fill-rule="evenodd" d={logo.letters} /><path fill="currentColor" d={logo.body} /><path fill="var(--lime)" d={logo.crescent} /><path fill="var(--lime)" d={logo.leaf} />
    <path fill="none" stroke="currentColor" stroke-width="8.600" stroke-linejoin="round" d={logo.world} />
  </svg>
);

export default function Desk() {
  const [data, setData] = useState<DeskData | null>(null);
  const [state, setState] = useState<'loading' | 'out' | 'in'>('loading');
  const [problem, setProblem] = useState<string | null>(null);
  const [{ area, show }, setPlace] = useState<{ area: Area; show: string }>({ area: 'Dashboard', show: '' });
  const menu = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  const signedIn = useRef(false);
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
      setData(next);
      setState('in');
      setProblem(null);
    } catch (e) {
      const err = e as SendError;
      if (err.code === 'sign_in') out();
      else if (!wait()) setProblem(err.message);
    }
  };
  const out = () => { signedIn.current = false; setState('out'); };
  useEffect(() => {
    void load();
    setPlace(readHash());
    const moved = () => {
      setPlace(readHash());
      menu.current?.close();
      scrollTo({ top: 0, behavior: 'instant' });
      title.current?.focus({ preventScroll: true });
      look();
    };
    // Looks for new work when a part is opened, when someone comes back to the page, and once a minute.
    const look = () => void load(true);
    addEventListener('hashchange', moved);
    document.addEventListener('visibilitychange', look);
    const timer = setInterval(look, 60_000);
    return () => { clearInterval(timer); removeEventListener('hashchange', moved); document.removeEventListener('visibilitychange', look); };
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
    await send('staff/logout', {}).catch(() => {});
    setData(null);
    out();
  };

  if (state === 'out') return <Login onIn={() => { setState('loading'); void load(); }} />;
  if (!data) return <div class="dk-wait">{problem ? <><Note>{problem}</Note><button class="btn" type="button" onClick={() => load()}>Try again</button></> : <><Mark /><p role="status">Opening the desk</p></>}</div>;

  const links = (
    <>
      <nav aria-label="Desk">
        {areas.map(([a, icon]) => (
          <a key={a} href={`#${a}`} aria-current={a === area ? 'page' : undefined}><Ico name={icon} /><span>{a}</span>
            {(counts[a] ?? 0) > 0 && <b class="num">{counts[a]}<span class="sr"> new</span></b>}
            {a === 'Stock' && low > 0 && <b class="num" data-low>{low}<span class="sr"> running low</span></b>}
          </a>
        ))}
      </nav>
      <div class="dk-me"><span><b>{data.staff.name || 'Staff'}</b><small>{data.staff.role === 'owner' ? 'Owner' : 'Staff'}</small></span>
        <a href="/" target="_blank" rel="noopener">See the shop</a><button type="button" onClick={leave}>Sign out</button></div>
    </>
  );
  const part = { data, save };
  return (
    <div class="dk">
      <aside class="dk-side"><Mark />{links}</aside>
      <header class="dk-top"><button type="button" aria-label={waiting ? `Menu, ${waiting} new` : 'Menu'} onClick={() => menu.current?.showModal()}><Ico name="menu" size={26} />{waiting > 0 && <i />}</button><Mark /></header>
      <dialog class="dk-menu" ref={menu} aria-label="Menu" onClick={(e) => { if (e.target === menu.current || (e.target as HTMLElement).closest('a')) menu.current?.close(); }}>
        <div><button class="dk-x" type="button" aria-label="Close the menu" onClick={() => menu.current?.close()}><Ico name="close" size={26} /></button>{links}</div>
      </dialog>
      <div class="dk-main" key={area}>
        <h1 ref={title} tabIndex={-1}>{area}</h1>
        {problem && <Note>{problem}</Note>}
        {area === 'Dashboard' && <Dashboard {...part} go={go} />}
        {area === 'Orders' && <Orders {...part} show={show} go={go} />}
        {area === 'Repairs' && <Repairs {...part} show={show} />}
        {area === 'Trade-ins' && <TradeIns {...part} show={show} />}
        {area === 'Messages' && <Messages {...part} />}
        {area === 'Stock' && <Stock {...part} show={show} go={go} />}
        {area === 'Products' && <Products {...part} show={show} go={go} />}
        {area === 'Prices' && <Prices {...part} />}
        {area === 'Customers' && <Customers go={go} />}
        {area === 'Settings' && <Settings {...part} />}
      </div>
    </div>
  );
}
