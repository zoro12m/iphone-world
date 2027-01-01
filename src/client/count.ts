/**
 * Adds one to a small count for the shop: how often somebody came, opened a product or the bag, tapped the chat or searched for something
 * we do not have. No name, no number, no cookie and nothing that says who it was. See /privacy.
 */
type Event = 'search' | 'search_none' | 'bag' | 'chat' | 'visit' | 'look' | 'error';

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

/** The same, but only the first time in one visit. */
export function countOnce(event: Event, label = '') {
  const key = `iw-count-${event}-${label}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
  } catch {
    return;
  }
  count(event, label);
}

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
  if ((e.target as Element).closest?.('a[href^="https://wa.me/"]')) countOnce('chat');
});

/** One visit, and which product a page shows. Once the page has nothing better to do. */
export function watchVisit() {
  const product = document.querySelector<HTMLElement>('[data-product-id]')?.dataset.productId;
  const go = () => { countOnce('visit'); if (product) countOnce('look', product); };
  if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 4000 }); else setTimeout(go, 1500);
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
}
