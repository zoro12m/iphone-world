/** What the small counts of the shop call a page and a place somebody came from. Never the address itself: that could say who it was. */

/** The kind of page an address is. */
export function pageKind(path: string): string {
  if (path === '/') return 'home';
  const [first, second] = path.split('/').filter(Boolean);
  if (first === 'shop') return second ? 'product' : 'shop';
  if (['sale', 'choose', 'iphone'].includes(first)) return 'shop';
  if (['repair', 'trade-in', 'contact'].includes(first)) return first;
  if (first === 'checkout' || first === 'track') return 'bag';
  return ['help', 'guides', 'how-we-check', 'terms'].includes(first) ? 'help' : 'other';
}

const hosts: [RegExp, string][] = [
  [/^(maps\.google\.|maps\.app\.goo\.gl$)/, 'maps'], [/(^|\.)google\.|^com\.google\./, 'google'], [/(^|\.)(bing|duckduckgo|yahoo|ecosia|yandex|qwant|startpage|brave)\./, 'search'],
  [/(^|\.)instagram\.com$/, 'instagram'], [/(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$/, 'facebook'], [/(^|\.)tiktok\.com$/, 'tiktok'], [/(^|\.)(whatsapp\.com|wa\.me)$/, 'whatsapp'],
];
const named: Record<string, string> = { ig: 'instagram', instagram: 'instagram', fb: 'facebook', facebook: 'facebook', tiktok: 'tiktok', whatsapp: 'whatsapp', wa: 'whatsapp', google: 'google', gmb: 'maps', gbp: 'maps', maps: 'maps' };

/** Where a visit began, in one word. A link of our own can say it with `utm_source`, because the apps often hide where somebody comes from. */
export function sourceOf(referrer: string, address: string): string {
  const here = new URL(address), q = here.searchParams, said = q.get('utm_source')?.trim().toLowerCase();
  if (said) return named[said] ?? 'other';
  if (q.has('ttclid')) return 'tiktok';
  if (q.has('gclid')) return 'google';
  if (!URL.canParse(referrer)) return q.has('fbclid') ? 'facebook' : 'direct';
  const from = new URL(referrer);
  if (from.host === here.host) return 'direct';
  if (/(^|\.)google\./.test(from.host) && from.pathname.startsWith('/maps')) return 'maps';
  return hosts.find(([is]) => is.test(from.host))?.[1] ?? (q.has('fbclid') ? 'facebook' : 'other');
}
