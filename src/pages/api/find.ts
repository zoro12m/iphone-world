import { json } from '~/lib/api';
import { getCatalog, isAvailable, isGone, isPreOwned, pageCache } from '~/lib/catalog';
import { repairName, repairs } from '~/config/services';
import { answerLink, wordsOf } from '~/lib/answers';
import { guides } from '~/lib/guides';
import { fitsList } from '~/lib/fit';
import { groupName, onSale } from '~/lib/kind';
import { lowestPrice, money, priceLabel } from '~/lib/money';
import { small } from '~/lib/photos';
import { getShop } from '~/lib/shop';
import type { APIRoute } from 'astro';

/** One thing the search box can answer with. Short names, because every visitor who searches downloads the list. */
export interface Answer {
  /** Heading it is listed under. */
  t: 'Products' | 'Repairs' | 'Trade in' | 'Help';
  n: string;
  d: string;
  h: string;
  /** Other words a customer may use for it. */
  k: string;
  i?: string;
  /** What it costs at least, for "under 500". Not there when it is sold out or has no price yet. */
  p?: number;
  /** Which iPhones an accessory fits, the way `fitsList` says it. */
  f?: string;
  /** Its sizes and its colours, when there is something to choose. */
  z?: string[];
  c?: string[];
}

const words: Record<string, string> = {
  screen: 'cracked broken display glass lcd touch dead lines', battery: 'dying dead drains weak health empty charge', camera: 'blurry lens shaking photo',
  port: 'charging charge usb socket loose', speaker: 'sound microphone mic quiet calls hear', back: 'glass cracked rear', water: 'wet liquid dropped sea pool',
  software: 'update stuck data transfer move storage full backup slow',
};

/** Everything the search box knows. The browser filters it, so answers appear while typing. */
export const GET: APIRoute = async ({ cache }) => {
  cache.set(pageCache);
  const [{ products, repairPrices, tradeInValues }, shop] = await Promise.all([getCatalog(), getShop()]);
  const best = new Map<string, number>();
  for (const t of tradeInValues) best.set(t.model, Math.max(best.get(t.model) ?? 0, Number(t.value)));
  const answers: Answer[] = [
    ...products.filter((p) => !isGone(p)).sort((a, b) => Number(isAvailable(b)) - Number(isAvailable(a))).map((p): Answer => ({
      t: 'Products', n: p.name_en, h: `/shop/${p.slug}`, i: p.images[0] && small(p.images[0].url),
      d: isAvailable(p) ? `${isPreOwned(p) ? 'Pre-owned, ' : ''}${priceLabel(p)}` : p.coming ? 'Coming soon' : 'Sold out for now', p: isAvailable(p) && !p.price_on_request ? lowestPrice(p) : undefined, f: fitsList(p) ?? undefined, z: p.storage_options.length ? p.storage_options : undefined, c: p.colors.length ? p.colors.map((c) => c.name) : undefined,
      k: [p.brand, groupName(p), isPreOwned(p) ? 'used' : 'new', onSale(p) ? 'sale' : '', ...p.compatible_models].join(' '),
    })),
    ...repairs.map((r): Answer => ({ t: 'Repairs', n: `${r.name} repair`, d: r.what, h: `/repair?fix=${r.slug}`, k: `repair ${words[r.slug]}` })),
    ...repairPrices.map((r): Answer => ({
      t: 'Repairs', n: `${r.model} ${repairName(r.service).toLowerCase()} repair`, d: `${money(Number(r.price))}${r.minutes ? `, about ${r.minutes} minutes` : ''}`,
      h: `/repair?${new URLSearchParams({ fix: r.service, model: r.model })}`, k: `repair ${words[r.service] ?? ''}`,
    })),
    ...[...best].map(([model, value]): Answer => ({ t: 'Trade in', n: `Trade in ${model}`, d: `Up to ${money(value)}`, h: `/trade-in?${new URLSearchParams({ model })}`, k: 'tradein sell old value worth' })),
    ...(best.size ? [] : [{ t: 'Trade in', n: 'Trade in your old iPhone', d: 'Tell us about it and get an offer', h: '/trade-in', k: 'tradein sell old value worth' } as const]),
    ...(products.some((p) => onSale(p) && isAvailable(p)) ? [{ t: 'Help', n: 'What is on sale', d: 'Everything that costs less today', h: '/sale', k: 'sale discount offer deal' } as const] : []),
    { t: 'Help', n: 'Track an order or repair', d: 'With your reference and phone number', h: '/track', k: 'where status parcel my order tracking' },
    { t: 'Help', n: 'Delivery, payment and warranty', d: 'How buying from us works', h: '/help', k: 'delivery shipping payment cash installment warranty return refund pickup exchange' },
    { t: 'Help', n: 'Help me choose', d: 'Three questions, then what suits you', h: '/choose', k: 'recommend advice gift present which suggest guide budget cheap' },
    { t: 'Help', n: 'Contact the shop', d: shop.hours ? shop.hours[0] : 'Write to us and we reply', h: '/contact', k: 'ask question help phone number call whatsapp address hours open location support icloud unlock locked' },
    ...shop.answers.map((x): Answer => ({ t: 'Help', n: x.q, d: x.a.split('\n')[0].slice(0, 110), h: answerLink(x.id), k: wordsOf(x.id) })),
    ...guides.map((g): Answer => ({ t: 'Help', n: g.title, d: g.short, h: `/guides/${g.slug}`, k: 'guide how' })),
    ...(shop.about ? [{ t: 'Help', n: 'About the shop', d: 'Who we are and where', h: '/about', k: 'story team who' } as const] : []),
    ...(shop.accounts ? [{ t: 'Help', n: 'Your account', d: 'Orders, repairs and trade-ins in one place', h: '/account', k: 'login sign in password' } as const] : []),
  ];
  return json(answers, 200, { 'Cache-Control': 'public, max-age=60' });
};
