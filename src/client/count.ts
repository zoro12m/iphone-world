/**
 * Adds one to a small count for the shop: how often somebody opened the bag, tapped the chat or searched for something
 * we do not have. No name, no number, no cookie and nothing that says who it was. See /privacy.
 */
type Event = 'search' | 'search_none' | 'bag' | 'chat';

export function count(event: Event, label = '') {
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
