/**
 * Taps on a part of the page that is still loading. On a slow connection the page is readable before its buttons
 * work, so a tap is remembered and repeated as soon as that part is ready, instead of being lost.
 */
const waiting = new Map<Element, Set<HTMLElement>>();

function remember(e: Event) {
  if (!e.isTrusted) return;
  const from = e.target as Element;
  const island = from.closest('astro-island[ssr]');
  if (!island) return;
  const control = e.type === 'submit' ? (e as SubmitEvent).submitter : from.closest<HTMLElement>('button, input[type=radio], input[type=checkbox]');
  // A form must not be sent the browser's own way: that would reload the page and lose what was typed.
  if (e.type === 'submit' || control?.matches('button:not([type=button])')) e.preventDefault();
  if (control) waiting.set(island, (waiting.get(island) ?? new Set()).add(control));
}
document.addEventListener('click', remember, true);
document.addEventListener('submit', remember, true);
document.addEventListener('astro:hydrate', async (e) => {
  const taps = waiting.get(e.target as Element);
  waiting.delete(e.target as Element);
  for (const control of taps ?? []) {
    // One at a time, so a chosen size counts before "Add to bag" is repeated.
    await new Promise((next) => setTimeout(next));
    if (!control.isConnected) continue;
    // The browser has already ticked a choice by itself. Only the news of it was missed.
    if (control instanceof HTMLInputElement) control.dispatchEvent(new Event('change', { bubbles: true }));
    else control.click();
  }
}, true);
