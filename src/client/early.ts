/**
 * Taps and answers on a part of the page that is still loading. On a slow connection the page is readable before its
 * buttons work, so they are remembered and repeated as soon as that part is ready, instead of being lost.
 */
type Filled = HTMLSelectElement | HTMLInputElement | HTMLTextAreaElement;
const waiting = new Map<Element, Set<HTMLElement>>();
const filled = new Map<Element, Map<Filled, string>>();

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
/** What somebody chose from a list or typed. A part that starts up does not know about it, and may put its own first value back. */
function keep(e: Event) {
  const field = e.target as Filled;
  const island = field.closest('astro-island[ssr]');
  if (!island || !field.matches('select, textarea, input:not([type=radio], [type=checkbox], [type=file])')) return;
  filled.set(island, (filled.get(island) ?? new Map<Filled, string>()).set(field, field.value));
}
document.addEventListener('input', keep, true);
document.addEventListener('click', remember, true);
document.addEventListener('submit', remember, true);
document.addEventListener('astro:hydrate', async (e) => {
  const island = e.target as Element;
  const taps = waiting.get(island), answers = filled.get(island);
  waiting.delete(island);
  filled.delete(island);
  if (answers) await new Promise((next) => setTimeout(next));
  for (const [field, value] of answers ?? []) {
    if (!field.isConnected) continue;
    if (field.value !== value) field.value = value;
    field.dispatchEvent(new Event(field.matches('select') ? 'change' : 'input', { bubbles: true }));
  }
  for (const control of taps ?? []) {
    // One at a time, so a chosen size counts before "Add to bag" is repeated.
    await new Promise((next) => setTimeout(next));
    if (!control.isConnected) continue;
    // The browser has already ticked a choice by itself. Only the news of it was missed.
    if (control instanceof HTMLInputElement) control.dispatchEvent(new Event('change', { bubbles: true }));
    else control.click();
  }
}, true);
