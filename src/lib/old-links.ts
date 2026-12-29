import { iphones } from './fit';
import { groupOf, isAccessory } from './kind';
import type { Product } from './types';

const moved: Record<string, string> = { '/cart': '/checkout', '/deals': '/shop?show=deals', '/saved': '/shop', '/repairs': '/repair', '/preview': '/' };

/** Pages of the shop that was at this address before. Links in chats and search results keep working. */
export function oldAddress({ pathname, search }: URL): string | null {
  const plain = pathname.replace(/^\/(ar|en)(?=\/|$)/, '').replace(/(.)\/$/, '$1') || '/';
  const now = moved[plain] ?? (/^\/admin\/./.test(plain) ? '/admin' : plain.replace(/^\/product\//, '/shop/'));
  return now === pathname || (now === plain && plain === pathname.replace(/(.)\/$/, '$1')) ? null : now + (now.includes('?') ? '' : search);
}

/**
 * The shop at this address before this one had its own filters: /shop?category=cases, ?model=iPhone 15, ?brand=Apple, ?sort=priceAsc.
 * People and search engines still have those links, so each opens the closest thing here.
 */
export function oldShopLink(url: URL, products: Product[]): string | null {
  const old = url.searchParams;
  if (!['category', 'model', 'brand', 'color'].some((k) => old.has(k)) && !/^(price|featured|newest|popular)/.test(old.get('sort') ?? '')) return null;
  const next = new URLSearchParams();

  const inside = products.filter((p) => p.category?.slug === old.get('category'));
  const places = new Set(inside.map(groupOf));
  if (places.size === 1) next.set('show', [...places][0]);
  else if (inside.length && inside.every(isAccessory)) next.set('show', 'accessories');

  const model = old.get('model') ?? '';
  if (iphones.includes(model)) next.set('fits', model);
  const words = ['q', ...(next.has('fits') ? [] : ['model']), 'brand', 'color'].map((k) => old.get(k)).filter(Boolean).join(' ');
  if (words) next.set('q', words);
  if (old.has('max')) next.set('max', old.get('max')!);
  if (old.has('stock')) next.set('stock', '1');
  const sort = { priceAsc: 'low', priceDesc: 'high' }[old.get('sort') ?? ''];
  if (sort) next.set('sort', sort);
  return `/shop${next.size ? `?${next}` : ''}`;
}
