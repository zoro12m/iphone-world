import { pageKind, sourceOf } from '~/lib/visit';

/**
 * Adds one to a small count for the shop: how often somebody came and from which kind of website, opened a product or the bag, put something into it,
 * began to order, tapped the chat or searched for something we do not have, and how quick the site was. No name, no number, no cookie and nothing that
 * says who it was. See /privacy.
 */
type Event = 'search' | 'search_none' | 'bag' | 'chat' | 'visit' | 'look' | 'error' | 'from' | 'put' | 'start' | 'speed';

/** The shop itself is no visitor: whoever signed in to the desk here looks at the shop all day, and the numbers are about customers. What breaks for them still counts. */
const OURS = 'iw-desk-here';
export const ours = () => { try { localStorage.setItem(OURS, '1'); } catch { /* They are counted, then. */ } };
const isOurs = () => { try { return location.pathname.startsWith('/admin') || localStorage.getItem(OURS) === '1'; } catch { return false; } };

export function count(event: Event, label = '') {
  if (event !== 'error' && isOurs()) return;
  try {
    navigator.sendBeacon('/api/count', new Blob([JSON.stringify({ event, label })], { type: 'application/json' }));
  } catch {
    // A count is never worth a problem on the page.
  }
}

/** The same, but only the first time in one visit. Says whether it was. `as` is what makes it the same when the words differ. */
export function countOnce(event: Event, label = '', as = label): boolean {
  const key = `iw-count-${event}-${as}`;
  try {
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, '1');
  } catch {
    return false;
  }
  count(event, label);
  return true;
}
/** One chat in a visit, and the kind of page it began on. */
export const countChat = () => countOnce('chat', pageKind(location.pathname), '');

let timer: ReturnType<typeof setTimeout> | undefined;
/** Counts a search once somebody has stopped typing. The words are only sent when there was no answer. */
export function countSearch(words: string, found: boolean) {
  clearTimeout(timer);
  const text = words.trim().toLowerCase();
  if (text.length < 3) return;
  timer = setTimeout(() => countOnce(found ? 'search' : 'search_none', found ? '' : text.slice(0, 60)), 1500);
}

/** Every link to WhatsApp, wherever it is. */
export const watchChat = () => document.addEventListener('click', (e) => {
  if ((e.target as Element).closest?.('a[href^="https://wa.me/"]')) countChat();
});

/** One visit, and which product a page shows. Once the page has nothing better to do. */
export function watchVisit() {
  const product = document.querySelector<HTMLElement>('[data-product-id]')?.dataset.productId;
  const go = () => {
    // Where somebody came from counts once, as a word like "instagram", and never which address it was.
    if (countOnce('visit')) countOnce('from', sourceOf(document.referrer, location.href), '');
    if (product) countOnce('look', product);
  };
  if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 4000 }); else setTimeout(go, 1500);
}

const level = (n: number, good: number, ok: number) => (n <= good ? 'good' : n <= ok ? 'ok' : 'slow');
/**
 * How quick the first page of a visit was for somebody: when its largest part was there, whether it jumped, and how soon it answered a tap. The limits are those
 * of Google (web.dev/vitals). One word each goes out when they leave the page. A browser that cannot measure it says nothing.
 */
export function watchSpeed() {
  if (isOurs() || !('PerformanceObserver' in window) || !PerformanceObserver.supportedEntryTypes?.includes('largest-contentful-paint')) return;
  type Entry = PerformanceEntry & { value?: number; hadRecentInput?: boolean };
  let show = 0, jump = 0, part = 0, first = 0, last = 0, tap = 0, tapped = false;
  const see = (type: string, each: (e: Entry) => void, more = {}) => {
    try { new PerformanceObserver((list) => list.getEntries().forEach(each)).observe({ type, buffered: true, ...more } as PerformanceObserverInit); } catch { /* Not measured here. */ }
  };
  see('largest-contentful-paint', (e) => { show = e.startTime; });
  // What jumps within a second of each other belongs together, for five seconds at most. The worst of these counts.
  see('layout-shift', (e) => {
    if (e.hadRecentInput) return;
    if (e.startTime - last > 1000 || e.startTime - first > 5000) { part = 0; first = e.startTime; }
    last = e.startTime;
    part += e.value ?? 0;
    jump = Math.max(jump, part);
  });
  see('first-input', (e) => { tapped = true; tap = Math.max(tap, e.duration); });
  see('event', (e) => { if ((e as Entry & { interactionId?: number }).interactionId) { tapped = true; tap = Math.max(tap, e.duration); } }, { durationThreshold: 200 });
  const away = () => {
    if (document.visibilityState !== 'hidden' || !show) return;
    document.removeEventListener('visibilitychange', away);
    countOnce('speed', `${level(show, 2500, 4000)} ${level(jump, 0.1, 0.25)} ${tapped ? level(tap, 200, 500) : 'none'}`, '');
  };
  // A page that was opened behind another one waited there, so its time says nothing.
  if (document.visibilityState === 'visible') document.addEventListener('visibilitychange', away);
}

/** A page of ours that breaks tells the shop where and what, and nothing else: what an extension of the browser does is not ours, nor a line that is down. */
export function watchTrouble() {
  let told = 0;
  const tell = (error: unknown) => {
    const { name = 'Error', message = '', stack = '' } = (error ?? {}) as Error;
    if (told >= 2 || !message || /fetch|network|load failed|aborted/i.test(message) || !stack.includes(`${location.origin}/`) || /extension:\/\//.test(stack)) return;
    told++;
    countOnce('error', `${location.pathname.replace(/[?#].*/, '').slice(0, 40)} ${name}: ${message}`.slice(0, 120));
  };
  addEventListener('error', (e) => tell(e.error));
  addEventListener('unhandledrejection', (e: PromiseRejectionEvent) => tell(e.reason));
  // Something our own files asked for and the rules of the page forbid. What an extension adds does not come from our files.
  document.addEventListener('securitypolicyviolation', (e) => {
    if (told >= 2 || !e.sourceFile?.startsWith(`${location.origin}/_astro/`)) return;
    told++;
    countOnce('error', `${location.pathname.slice(0, 40)} Blocked ${e.effectiveDirective}: ${URL.canParse(e.blockedURI) ? new URL(e.blockedURI).host : e.blockedURI}`.slice(0, 120));
  });
}
