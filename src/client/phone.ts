/** The iPhone a visitor says they have. Kept in this browser only, so the shop can show what fits it next time. */
const KEY = 'iw-phone';
const listeners = new Set<() => void>();

function read(): string {
  try {
    const model = localStorage.getItem(KEY) ?? '';
    return /^iPhone [\w ]{1,20}$/.test(model) ? model : '';
  } catch {
    return '';
  }
}

let model = read();
export const myPhone = () => model;
export const onPhone = (fn: () => void) => void listeners.add(fn);

export function setPhone(next: string) {
  model = next;
  try {
    if (next) localStorage.setItem(KEY, next);
    else localStorage.removeItem(KEY);
  } catch {
    // Private browsing with storage switched off: remembered until the page closes.
  }
  listeners.forEach((fn) => fn());
}

/** The same link to the shop, with only what fits this phone. */
export const linkFor = (a: HTMLAnchorElement) => {
  const page = a.getAttribute('href')!.split('?')[0];
  a.setAttribute('href', model ? `${page}?${new URLSearchParams({ fits: model })}` : page);
};
