/**
 * One switch for everything that moves by itself: the names of the brands, the planets, the light on the logo, the reviews and the new iPhones. It stays as
 * somebody left it on every page of this visit. Only whoever moves through the page with the keyboard sees it: the owner wants no button that stops things.
 */
const root = document.documentElement;
export const isStill = () => root.hasAttribute('data-still');
export function setStill(to: boolean) {
  root.toggleAttribute('data-still', to);
  // A browser may keep nothing. Then the choice counts for this page.
  try { if (to) sessionStorage.setItem('iw:still', '1'); else sessionStorage.removeItem('iw:still'); } catch { /* as it is */ }
}
try { if (sessionStorage.getItem('iw:still')) root.setAttribute('data-still', ''); } catch { /* as it is */ }
