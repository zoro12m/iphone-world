/**
 * What this browser keeps for whoever uses it: the references of what they sent, and, only when they ask for it, their name, number and address.
 * Nothing of it goes anywhere by itself. The privacy page says so.
 */
const get = <T,>(key: string, none: T): T => { try { return (JSON.parse(localStorage.getItem(key) ?? 'null') as T) ?? none; } catch { return none; } };
const put = (key: string, value: unknown) => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch { /* Private browsing with storage switched off. */ } };

export interface Details { name: string; phone: string; city: string; address: string }
const ME = 'iw-me', REFS = 'iw-refs';

/** Their details, when they said that this device may keep them. */
export function myDetails(): Details | null {
  const d = get<Partial<Details> | null>(ME, null), text = (v: unknown) => (typeof v === 'string' ? v.slice(0, 300) : '');
  return d && typeof d === 'object' ? { name: text(d.name), phone: text(d.phone), city: text(d.city), address: text(d.address) } : null;
}
export const keepDetails = (d: Details | null) => put(ME, d);

export interface Ref { number: string; at: number }
const AGE = 180 * 86_400_000, MOST = 5;
/** The last few references, newest first. The number of the phone is not kept with them, so nobody else who picks this device up can open one. */
export const myRefs = (): Ref[] => {
  const all = get<Ref[]>(REFS, []);
  return (Array.isArray(all) ? all : []).filter((r) => r && /^(IW|RP|TI)-[A-Z0-9]{4,8}$/.test(r.number) && Date.now() - r.at < AGE).slice(0, MOST);
};
export const keepRef = (number: string) => put(REFS, [{ number, at: Date.now() }, ...myRefs().filter((r) => r.number !== number)].slice(0, MOST));
export const dropRefs = () => put(REFS, null);

/** The last few things looked for in the search box, newest first. */
const ASKED = 'iw-asked';
export const mySearches = (): string[] => { const all = get<string[]>(ASKED, []); return (Array.isArray(all) ? all : []).filter((x) => typeof x === 'string' && x.length > 1).slice(0, 4); };
/** A number of a phone or an address of somebody is no search worth keeping. */
export const keepSearch = (text: string) => { const t = text.trim().slice(0, 60); if (t.length > 1 && !/@|\d{6}/.test(t.replace(/[\s-]/g, ''))) put(ASKED, [t, ...mySearches().filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 4)); };
export const dropSearches = () => put(ASKED, null);

/** The delivery area somebody chose, so nobody has to ask twice what delivery costs. */
const AREA = 'iw-area';
export const myArea = (): number | null => { const id = Number(get<unknown>(AREA, 0)); return Number.isInteger(id) && id > 0 ? id : null; };
export const keepArea = (id: number) => put(AREA, id);

/** The last products looked at: address, name, picture, and whether the picture has no wall. Puts this one in front and gives back the others. */
export type Seen = [string, string, string, number];
export function seenBefore(now: Seen): Seen[] {
  const all = get<Seen[]>('iw-seen', []);
  const others = (Array.isArray(all) ? all : []).filter((x) => Array.isArray(x) && /^[a-z0-9-]+$/.test(x[0]) && typeof x[1] === 'string' && /^(\/(?!\/)|$)/.test(String(x[2])) && x[0] !== now[0]).slice(0, 8);
  put('iw-seen', [now, ...others]);
  return others;
}

/** A promo code that came with a link, until this tab is closed. */
const CODE = 'iw-code';
export const linkedCode = () => { try { return sessionStorage.getItem(CODE) ?? ''; } catch { return ''; } };
/** Any page of the shop can carry a code behind its address: /?code=EID10. */
export function keepCode() {
  const code = new URLSearchParams(location.search).get('code')?.trim().slice(0, 30);
  if (code && /^[\w-]{3,30}$/.test(code)) try { sessionStorage.setItem(CODE, code.toUpperCase()); } catch { /* They type it. */ }
}
export const dropCode = () => { try { sessionStorage.removeItem(CODE); } catch { /* Nothing was kept. */ } };
