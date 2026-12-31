/**
 * Taps and answers on a page that is still loading. On a slow connection it is readable before its buttons work, so they are
 * remembered and repeated as soon as that part is ready, instead of being lost.
 *
 * An island is ready at `astro:hydrate`. Everything else is ready at `DOMContentLoaded`, because the page's scripts have run then.
 * This has to be the first script of the page, see `src/layouts/Page.astro`.
 */
type Filled = HTMLSelectElement | HTMLInputElement | HTMLTextAreaElement;
const ticks = 'input[type=radio], input[type=checkbox]';
const isTick = (x: HTMLElement): x is HTMLInputElement => x.matches(ticks);
/** Stands for everything outside the islands. */
const page = document.documentElement;
let loading = true;
/** What was tapped, and for a tick whether it is on now. */
const tapped = new Map<Element, Map<HTMLElement, boolean>>();
/** The last words or choice in each field. A part that starts up does not know about them, and may put its own first value back. */
const filled = new Map<Element, Map<Filled, string>>();
const waits = (island: Element | null) => (island ? island.hasAttribute('ssr') : loading);

function remember(e: Event) {
  if (!e.isTrusted) return;
  const from = e.target as Element;
  const island = from.closest('astro-island');
  if (!waits(island)) return;
  const control = e.type === 'submit' ? (e as SubmitEvent).submitter : from.closest<HTMLElement>(`button, ${ticks}`);
  // A form must not be sent the browser's own way: that would reload the page and lose what was typed.
  if (island && (e.type === 'submit' || control?.matches('button:not([type=button])'))) e.preventDefault();
  // The browser opens these by itself. A second time would close them again.
  if (!control || control.matches('[popovertarget]')) return;
  const taps = tapped.get(island ?? page) ?? new Map<HTMLElement, boolean>();
  tapped.set(island ?? page, taps);
  // Only the last answer to a question counts, and it goes behind what was tapped before it.
  for (const other of taps.keys()) if (other === control || ((control as HTMLInputElement).type === 'radio' && (other as HTMLInputElement).name === (control as HTMLInputElement).name)) taps.delete(other);
  taps.set(control, isTick(control) && control.checked);
}

function keep(e: Event) {
  const field = e.target as Filled;
  if (field.matches(`${ticks}, [type=file]`) || !field.matches('select, textarea, input')) return;
  const island = field.closest('astro-island');
  if (waits(island)) filled.set(island ?? page, (filled.get(island ?? page) ?? new Map<Filled, string>()).set(field, field.value));
}

async function repeat(part: Element) {
  const taps = tapped.get(part), answers = filled.get(part);
  tapped.delete(part);
  filled.delete(part);
  // At once: somebody may be in the middle of a word, and the next key has to land behind the others. A part has read the link and
  // the remembered iPhone by now (`useLayoutEffect`), so what was written here wins.
  for (const [field, value] of answers ?? []) {
    if (!field.isConnected) continue;
    if (field.value !== value) field.value = value;
    field.dispatchEvent(new Event(field.matches('select') ? 'change' : 'input', { bubbles: true }));
  }
  for (const [control, on] of taps ?? []) {
    // One at a time, so a chosen size counts before "Add to bag" is repeated. What was drawn anew after the last one is there by the next step
    // of the same moment. A timer would be too late: a real tap can land before it, and "Add to bag" would take the size from before.
    if (part !== page) await Promise.resolve();
    if (!control.isConnected) continue;
    if (!isTick(control)) { control.click(); continue; }
    // Ticked and taken away again: nothing to tell.
    if (control.type === 'checkbox' && on === control.defaultChecked) continue;
    control.checked = on;
    control.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

document.addEventListener('input', keep, true);
document.addEventListener('click', remember, true);
document.addEventListener('submit', remember, true);
document.addEventListener('astro:hydrate', (e) => void repeat(e.target as Element), true);
document.addEventListener('DOMContentLoaded', () => { loading = false; void repeat(page); });
