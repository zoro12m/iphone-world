import { iphones } from './fit';
import { groupOf, isAccessory } from './kind';
import type { Product } from './types';

const moved: Record<string, string> = { '/cart': '/checkout', '/deals': '/shop?show=deals', '/saved': '/shop', '/repairs': '/repair', '/preview': '/' };
/** What people type behind the address by themselves, and what other shops call the same page. */
const typed: [string, string][] = [
  ['/checkout', 'bag basket'], ['/', 'home index.html index.php'], ['/shop', 'store products search catalog'], ['/shop?q=phone', 'iphone iphones phones phone'], ['/shop?show=accessories', 'accessories'], ['/shop?show=pre-owned', 'used pre-owned preowned refurbished'],
  ['/shop?show=new', 'new'], ['/shop?show=case', 'cases covers'], ['/shop?show=power', 'chargers cables'], ['/shop?show=audio', 'airpods'], ['/sale', 'sales offers offer discounts'], ['/repair', 'fix service'], ['/trade-in', 'tradein trade sell'],
  ['/track', 'order orders tracking status'], ['/account', 'login signin sign-in register signup profile'], ['/contact', 'about about-us contact-us location map whatsapp'], ['/help', 'faq terms info'], ['/help#delivery', 'delivery shipping'], ['/help#payment', 'payment'],
  ['/help#warranty', 'warranty'], ['/help#returns', 'returns return refund'],
];
for (const [to, words] of typed) for (const word of words.split(' ')) moved[`/${word}`] = to;

/** Pages of the shop that was at this address before. Links in chats and search results keep working. */
export function oldAddress({ pathname, search }: URL): string | null {
  // Capital letters do no harm: /Shop and /shop/IPHONE-16 open what they say. Names of files keep theirs.
  const small = /^\/(api|img|video|photos|cut|_|\.)/.test(pathname) ? pathname : pathname.toLowerCase();
  const plain = small.replace(/^\/(ar|en)(?=\/|$)/, '').replace(/(.)\/$/, '$1') || '/';
  const now = moved[plain] ?? (/^\/admin\/./.test(plain) ? '/admin' : plain.replace(/^\/product\//, '/shop/'));
  return now === pathname || (now === plain && plain === pathname.replace(/(.)\/$/, '$1')) ? null : /[?#]/.test(now) ? now : now + search;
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
