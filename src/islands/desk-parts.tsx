import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { shopDay } from '~/lib/day';
import type { IconName } from '~/config/icons';
import { closed, fresh, linkTo, statusName, type Area, type Save } from './desk-types';
import { Ico, Note, useSubmit, values } from './ui';

interface Question { title: string; text?: string; yes: string; no?: string; bad?: boolean }

let show: ((q: Question & { answer(yes: boolean): void }) => void) | null = null;
/** Asks before something that cannot be undone, in a window of the desk itself. */
export const ask = (q: Question) => new Promise<boolean>((answer) => { if (show) show({ ...q, answer }); else answer(false); });

/** Shows the question of `ask`. There is one, in the frame of the desk. */
export function Asker() {
  const [q, setQ] = useState<(Question & { answer(yes: boolean): void; n: number }) | null>(null);
  const box = useRef<HTMLDialogElement>(null);
  const n = useRef(0);
  useEffect(() => { show = (next) => setQ({ ...next, n: ++n.current }); return () => { show = null; }; }, []);
  useLayoutEffect(() => { if (q) box.current?.showModal(); }, [q]);
  if (!q) return null;
  // A browser tells a moment later that a window closed. By then the next question can stand there, so every question has a window of its own and ends only itself.
  const end = (yes: boolean) => { q.answer(yes); setQ((now) => (now === q ? null : now)); };
  const close = (yes: boolean) => { box.current?.close(); end(yes); };
  return (
    <dialog key={q.n} class="dk-ask" ref={box} role="alertdialog" aria-labelledby="dk-ask-title" aria-describedby={q.text ? 'dk-ask-text' : undefined} onClose={() => end(false)}>
      <h2 id="dk-ask-title">{q.title}</h2>{q.text && <p id="dk-ask-text">{q.text}</p>}
      <p class="dk-links"><button class="btn quiet" type="button" autofocus onClick={() => close(false)}>{q.no ?? 'Keep it'}</button><button class={q.bad === false ? 'btn lime' : 'btn dk-danger'} type="button" onClick={() => close(true)}>{q.yes}</button></p>
    </dialog>
  );
}

/** Asked before somebody loses what they typed. */
export const unsaved: Question = { title: 'Close without saving?', text: 'What you typed is lost then.', yes: 'Close without saving', no: 'Keep writing' };

let tell: ((text: string, bad: boolean) => void) | null = null;
/** A short word at the bottom of the screen after something is saved, or why it was not. */
export const say = (text: string, bad = false) => tell?.(text, bad);
/** Does something small, a switch or a delete, and says how it went. */
export const attempt = (work: () => Promise<unknown>, done?: string) => void work().then(() => { if (done) say(done); }, (e: Error) => say(e.message || 'Something went wrong. Try again.', true));
/** The same, after asking first. */
export const sure = (q: Question, work: () => Promise<unknown>, done?: string) => void ask(q).then((yes) => { if (yes) attempt(work, done); });

export function Said() {
  const [text, setText] = useState<{ text: string; bad: boolean; n: number } | null>(null);
  useEffect(() => {
    tell = (t, bad) => setText((was) => ({ text: t, bad, n: (was?.n ?? 0) + 1 }));
    return () => { tell = null; };
  }, []);
  useEffect(() => {
    if (!text) return;
    const t = setTimeout(() => setText(null), text.bad ? 7000 : 3200);
    return () => clearTimeout(t);
  }, [text]);
  return <div class="dk-said" role="status">{text && <p key={text.n} data-bad={text.bad || undefined}>{text.text}</p>}</div>;
}

/** Tabs that are links, so each one has an address, works with the back button and opens from a list of things to do. */
export function Tabs({ area, at, items, label, onPick }: { area: Area; at: string; items: { key: string; label: string; n?: number; late?: boolean }[]; label: string; onPick?(): void }) {
  const row = useRef<HTMLElement>(null);
  // On a phone the chosen one can lie outside the screen.
  useEffect(() => {
    const [nav, tab] = [row.current, row.current?.querySelector<HTMLElement>('[aria-current]')];
    if (nav && tab) nav.scrollLeft = tab.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2;
  }, [at]);
  return (
    <nav class="dk-tabs" aria-label={label} ref={row}>{items.map((t) => (
      <a key={t.key} href={linkTo(area, t.key)} aria-current={t.key === at ? 'true' : undefined} data-late={t.late || undefined} onClick={onPick}>{t.label}{t.n !== undefined && <span class="num">{t.n}</span>}</a>
    ))}</nav>
  );
}

export interface Room { key: string; icon: IconName; name: string; /** What it says now, or what is still missing there. */ now?: string | null; missing?: boolean; body(): ComponentChildren }
/**
 * A place of the desk that is a list of rooms, like the settings of a phone: each line says what is in it now, and opens it. On a computer the open one stands next
 * to the list. On a phone it takes the screen, and "back" leads to the list again.
 */
export function Rooms({ area, at, groups, foot, wide = false }: { area: Area; at: string; groups: { name: string; rooms: Room[] }[]; foot?: ComponentChildren; wide?: boolean }) {
  const all = groups.flatMap((g) => g.rooms), room = all.find((r) => r.key === at), box = useRef<HTMLDivElement>(null), was = useRef(0);
  useLayoutEffect(() => {
    // On a computer nothing moves: the list and the room are both there.
    if (!matchMedia('(max-width: 900px)').matches) return;
    if (room) { scrollTo({ top: 0, behavior: 'instant' }); return () => { requestAnimationFrame(() => scrollTo({ top: was.current, behavior: 'instant' })); }; }
    const seen = () => { was.current = scrollY; };
    addEventListener('scroll', seen, { passive: true });
    return () => removeEventListener('scroll', seen);
  }, [room?.key]);
  const open = room ?? all[0];
  return (
    <div class="dk-rooms" data-open={room ? 'true' : undefined} data-wide={wide || undefined} ref={box}>
      <nav aria-label={area}>{groups.map((g) => (
        <section key={g.name}><h2>{g.name}</h2>
          <ul>{g.rooms.map((r) => <li key={r.key}><a href={linkTo(area, r.key)} aria-current={r === open ? (room ? 'page' : 'true') : undefined}><Ico name={r.icon} size={20} /><span><b>{r.name}</b>{r.now && <small data-missing={r.missing || undefined}>{r.now}</small>}</span><Ico name="right" size={18} /></a></li>)}</ul></section>
      ))}{foot}</nav>
      <div class="dk-room" key={open.key}><a class="dk-back" href={linkTo(area)}><Ico name="left" />{area}</a>{open.body()}</div>
    </div>
  );
}

/** Says "Saved" for a moment after a form went through. */
export function useSaved() {
  const [saved, setSaved] = useState(false);
  return [saved, () => { setSaved(true); setTimeout(() => setSaved(false), 2400); }] as const;
}
/** Marks a form in which somebody typed, so nobody leaves it by mistake. */
export const touched = (e: Event) => (e.currentTarget as HTMLElement).setAttribute('data-dirty', '');

/** Some boxes of the shop's settings with one button. Only these boxes are sent, so everything else stays as it is. */
export function Boxes({ save, button, read, children }: { save: Save; button: string; read?(v: Record<string, string>): Record<string, unknown>; children(fields: Record<string, string>): ComponentChildren }) {
  const { busy, message, fields, form, run } = useSubmit();
  const [saved, done] = useSaved();
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      await save({ type: 'settings', ...(read ? read(v) : v) });
      form.current?.removeAttribute('data-dirty');
      done();
    });
  };
  return (
    <form method="post" class="dk-form" ref={form} noValidate onSubmit={submit} onInput={touched}>
      {children(fields)}
      {message && !Object.keys(fields).length && <Note>{message}</Note>}
      <p class="dk-links dk-wide"><button class="btn lime" disabled={busy}>{busy ? 'Saving' : button}</button>{saved && <span role="status">Saved. The site shows it now.</span>}</p>
    </form>
  );
}

/** The box above a list. Enter selects what is in it, so the next thing somebody types or scans takes its place. */
export const FindBox = ({ label, placeholder = label, value, onValue }: { label: string; placeholder?: string; value: string; onValue(v: string): void }) => (
  <label class="field"><span class="sr">{label}</span><input type="search" placeholder={placeholder} value={value} onInput={(e) => onValue((e.target as HTMLInputElement).value)} onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).select(); }} /></label>
);

export const kindOf = (status: string) => (fresh.has(status) ? 'new' : status === 'cancelled' || status === 'declined' ? 'gone' : closed.has(status) ? 'done' : 'open');
export const Status = ({ status }: { status: string }) => <span class="dk-status" data-kind={kindOf(status)}>{statusName(status)}</span>;

/** Nothing here yet: what will show up, and how to start. */
export const Empty = ({ title, children, action, more }: { title: string; children?: ComponentChildren; action?: ComponentChildren; more?: ComponentChildren }) => (
  <div class="dk-empty"><h2>{title}</h2>{children && <p>{children}</p>}{action}{more}</div>
);

export const clock = (d: Date) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const dayOf = (d: Date) => d.toLocaleDateString('en-CA');
/** The day as people say it: today, yesterday, tomorrow, or the date. */
export function dayName(iso: string): string {
  const d = new Date(iso.length === 10 ? `${iso}T12:00` : iso);
  // A day that was written down is a day of the shop. A moment shows in the time of the device, like the clock next to it.
  const [day, dayAt] = iso.length === 10 ? [iso, shopDay] : [dayOf(d), dayOf];
  const near = [['Yesterday', -1], ['Today', 0], ['Tomorrow', 1]].find(([, n]) => dayAt(new Date(Date.now() + Number(n) * 86_400_000)) === day);
  if (near) return String(near[0]);
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', ...(d.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) });
}
/** The same day in the middle of a sentence: today, or Sun 27 Dec. */
export const onDay = (iso: string) => dayName(iso).replace(/^(Yesterday|Today|Tomorrow)$/, (s) => s.toLowerCase());
export const when = (iso: string) => `${dayName(iso)}, ${clock(new Date(iso))}`;

const STEP = 60;
/**
 * A long list shows its first part, and the rest while somebody scrolls down: with some hundred products a phone needed seconds to draw all of
 * them. `about` is what the list was asked for, a word or an order. When that changes it starts at the top again.
 */
export function useMore<T>(rows: T[], about: string) {
  const [state, setState] = useState({ about, n: STEP });
  const n = state.about === about ? state.n : STEP;
  return { rows: rows.slice(0, n), done: n >= rows.length, more: n < rows.length && <More key={n} left={rows.length - n} onMore={() => setState({ about, n: n + STEP })} /> };
}
function More({ left, onMore }: { left: number; onMore(): void }) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const near = new IntersectionObserver((seen) => { if (seen.some((e) => e.isIntersecting)) onMore(); }, { rootMargin: '1200px 0px' });
    near.observe(button.current!);
    return () => near.disconnect();
  }, []);
  return <button class="btn quiet dk-rest" type="button" ref={button} onClick={onMore}>Show more, {left} left</button>;
}

export interface Sort { by: string; down: boolean }
/** Column headings that sort. Choosing the same one again turns the order around. */
export const Heads = ({ cols, sort, onSort, class: name = '' }: { cols: [key: string, label: string][]; sort: Sort; onSort(sort: Sort): void; class?: string }) => (
  <div class={`dk-cols ${name}`} role="group" aria-label="Sort">{cols.map(([key, label], i) => (key ? (
    <button key={key} type="button" aria-pressed={sort.by === key ? 'true' : 'false'} aria-label={`Sort by ${label.toLowerCase()}`} data-down={(sort.by === key && sort.down) || undefined} onClick={() => onSort({ by: key, down: sort.by === key ? !sort.down : false })}>{label}</button>
  ) : <span key={i} />))}</div>
);
/** Sorts by a word or a number. Rows without a value always come last. */
export function sorted<T>(rows: T[], sort: Sort, value: (row: T, by: string) => string | number | null): T[] {
  if (!sort.by) return rows;
  return [...rows].sort((a, b) => {
    const [x, y] = [value(a, sort.by), value(b, sort.by)];
    if (x === null || y === null) return Number(x === null) - Number(y === null);
    const order = typeof x === 'number' ? x - Number(y) : x.localeCompare(String(y), 'en', { numeric: true });
    return sort.down ? -order : order;
  });
}
