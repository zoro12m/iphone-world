import { getCatalog, isAvailable } from './catalog';
import { canHelp } from './guide';
import { onSale } from './kind';

/** Two pages need products of their own kind. Without any, the menu and the end of the page leave them out, so no link leads to an empty page. When the shop cannot be read, they stay. */
export async function emptyPages(): Promise<Set<string>> {
  const all = await getCatalog().then((c) => c.products, () => null), empty = new Set<string>();
  if (!all) return empty;
  if (!all.some((p) => onSale(p) && isAvailable(p))) empty.add('/sale');
  if (!all.some(canHelp)) empty.add('/choose');
  return empty;
}
