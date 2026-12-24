import { myPhone, onPhone } from './phone';

/**
 * Says on every card made for the visitor's iPhone that it fits. Things that fit every iPhone do not need it.
 * `model` is another iPhone, while somebody looks for a present.
 */
export function markFits(root: Document | HTMLElement = document, model = myPhone()) {
  for (const el of root.querySelectorAll<HTMLElement>('[data-made-for]')) {
    el.hidden = !model || !el.dataset.madeFor!.includes(`|${model.toLowerCase()}|`);
    if (!el.hidden) el.querySelector('span')!.textContent = `Fits ${model}`;
  }
}

markFits();
onPhone(() => markFits());
