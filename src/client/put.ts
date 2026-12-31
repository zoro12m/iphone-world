import type { BagLine } from '~/lib/types';
import { addToBag, allInBag, bagLines, onBag } from './bag';

/** The button "Add to bag" of every card on a page. */

/** Buttons that were tapped a moment ago. They say "In your bag" for as long, and a second tap by accident leads nowhere. */
const fresh = new Map<HTMLButtonElement, number>();
const lineOf = (button: HTMLButtonElement): BagLine => JSON.parse(button.dataset.add!);
/** When everything there is lies in the bag, the button keeps saying so. */
const tell = (button: HTMLButtonElement) => {
  const inside = fresh.has(button) || allInBag(lineOf(button)), label = button.querySelector('span')!;
  if (inside === button.hasAttribute('data-in')) return;
  button.toggleAttribute('data-in', inside);
  label.textContent = inside ? 'In your bag' : 'Add to bag';
};
/** Also for cards that came onto the page just now. */
export const tellAll = () => document.querySelectorAll<HTMLButtonElement>('[data-add]').forEach(tell);
// One listener for every card on the page, also for cards that are moved while sorting.
document.addEventListener('click', (e) => {
  const button = (e.target as Element).closest<HTMLButtonElement>('[data-add]');
  if (!button) return;
  const line = lineOf(button);
  if (allInBag(line)) {
    // Nothing more to add: the bag is where it goes on.
    if (!fresh.has(button)) location.assign('/checkout');
    return;
  }
  clearTimeout(fresh.get(button));
  fresh.set(button, window.setTimeout(() => { fresh.delete(button); tell(button); }, 2200));
  button.querySelector('span')!.setAttribute('role', 'status');
  addToBag(line);
});
onBag(tellAll);
if (bagLines().length) tellAll();
