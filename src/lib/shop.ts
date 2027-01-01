import { shop as start, type Shop } from '~/config/shop';
import { brandsFrom } from './brands';
import { MOST_ABOUT, readAnswers, type Answer } from './answers';
import { readDaysOff, shopDay, type DayOff } from './day';
import { offerOf, readGiftCard, type GiftRules } from './gift';
import { readHome, type Home } from './home';
import { readReviews, type Review } from './reviews';
import { isConfigured, select } from './supabase';

/**
 * The names the shop details have in the `settings` table. They are the ones the old shop used, so nothing typed there is lost.
 */
export interface ShopSettings {
  whatsapp: string;
  phoneDisplay: string;
  email: string;
  addressEn: string;
  mapsUrl: string;
  hoursEn: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  announcementEnabled: boolean;
  announcementEn: string;
  /** The first and the last day the line shows, as 2026-12-31. Empty: from now on, and until somebody takes it away. */
  announcementFrom: string;
  announcementUntil: string;
  /** Days the shop said it stays closed. They are over by themselves. */
  daysOff: DayOff[];
  /** One brand on each line. */
  brands: string;
  reviews: Review[];
  /** What the owner chose for the home page. */
  home: Home;
  answers: Answer[];
  aboutEn: string;
  aboutTeam: string;
  aboutPhotos: { url: string; alt: string }[];
  companyLine: string;
  saleTerms: string;
  whishNumber: string;
  omtDetails: string;
  reviewUrl: string;
  /** From this amount on, staff call before anything leaves the shop. 0 means never. */
  callOver: number;
  /** For how many months, so each thing that is delivered knows its last day. 0 means nobody has typed it. */
  warrantyMonthsNew: number;
  warrantyMonthsUsed: number;
  warrantyMonthsRepair: number;
  freeDeliveryOver: number;
  saleTitle: string;
  warrantyNew: string;
  warrantyUsed: string;
  warrantyRepair: string;
  returns: string;
  /** What the shop looks at on a pre-owned phone, one on each line, and a few words about how. */
  /** Other words for what the shop sells, as people type them. */
  searchWords: string;
  usedChecks: string;
  usedChecksHow: string;
  accountsOn: boolean;
  giftCard: GiftRules & { on: boolean };
  /** The last second of the sale, or nothing. Only `staff_set_sale` and `end_sale` write it. */
  saleEnds: string;
}
export type SettingRow = { key: string; value: unknown };

/** The old shop's own example number. It is nobody's, so it never counts as an answer. */
const example = /^(961)?70000000$/;

export function readSettings(rows: SettingRow[]): ShopSettings {
  const saved = new Map(rows.map((r) => [r.key, r.value]));
  const text = (key: string) => {
    const value = saved.get(key);
    return typeof value === 'string' && !example.test(value.replace(/\D/g, '')) ? value.trim() : '';
  };
  const number = (key: string) => Number(saved.get(key)) || 0;
  const day = (key: string) => (/^\d{4}-\d{2}-\d{2}$/.test(text(key)) ? text(key) : '');
  return {
    whatsapp: text('whatsapp'), phoneDisplay: text('phoneDisplay'), email: text('email'), addressEn: text('addressEn'), mapsUrl: text('mapsUrl'), hoursEn: text('hoursEn'),
    instagram: text('instagram'), facebook: text('facebook'), tiktok: text('tiktok'), announcementEnabled: saved.get('announcementEnabled') === true, announcementEn: text('announcementEn'), announcementFrom: day('announcementFrom'), announcementUntil: day('announcementUntil'),
    // One day had a box of its own before there was a list.
    daysOff: readDaysOff(saved.get('daysOff'), day('closedOn')),
    answers: readAnswers(saved.get('answers')), aboutEn: text('aboutEn'), aboutTeam: text('aboutTeam'), companyLine: text('companyLine'), saleTerms: text('saleTerms'),
    aboutPhotos: (Array.isArray(saved.get('aboutPhotos')) ? (saved.get('aboutPhotos') as { url?: unknown; alt?: unknown }[]) : []).flatMap((p) => (typeof p?.url === 'string' && p.url ? [{ url: p.url, alt: typeof p.alt === 'string' ? p.alt : '' }] : [])).slice(0, MOST_ABOUT),
    // Until somebody saves this box the names the site starts with count. An empty box means no strip.
    brands: saved.has('brands') ? text('brands') : start.brands.join('\n'),
    reviews: readReviews(saved.get('reviews')), home: readHome((key) => saved.get(key)),
    whishNumber: text('whishNumber'), omtDetails: text('omtDetails'), reviewUrl: text('reviewUrl'), callOver: number('callOver'),
    warrantyMonthsNew: number('warrantyMonthsNew'), warrantyMonthsUsed: number('warrantyMonthsUsed'), warrantyMonthsRepair: number('warrantyMonthsRepair'),
    freeDeliveryOver: number('freeDeliveryOver'), saleTitle: text('saleTitle'),
    warrantyNew: text('warrantyNew'), warrantyUsed: text('warrantyUsed'), warrantyRepair: text('warrantyRepair'), returns: text('returns'), usedChecks: text('usedChecks'), searchWords: text('searchWords'), usedChecksHow: text('usedChecksHow'), accountsOn: saved.get('accountsOn') === true, giftCard: readGiftCard(saved.get('giftCard')),
    saleEnds: Number.isNaN(Date.parse(text('saleEnds'))) ? '' : text('saleEnds'),
  };
}

/** Whether the line at the top has its days today, in Lebanon. */
export const lineShows = (s: Pick<ShopSettings, 'announcementEnabled' | 'announcementEn' | 'announcementFrom' | 'announcementUntil'>, today: string) =>
  s.announcementEnabled && Boolean(s.announcementEn) && (!s.announcementFrom || s.announcementFrom <= today) && (!s.announcementUntil || today <= s.announcementUntil);

function toShop(s: ShopSettings): Shop {
  const today = shopDay();
  const lines = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean);
  const orNothing = (text: string) => (text ? lines(text) : null);
  /** A place begins with a capital letter, however somebody typed it: "Tripoli-maarad" is Tripoli, Maarad. */
  const place = (line: string) => line.replace(/(\p{L})-(?=\p{L})/gu, '$1, ').replace(/(^|, )(\p{Ll})/gu, (_, before, letter) => before + letter.toUpperCase());
  return {
    ...start,
    whatsapp: s.whatsapp || start.whatsapp, phone: s.phoneDisplay || start.phone, email: s.email || start.email, mapUrl: s.mapsUrl || start.mapUrl,
    address: s.addressEn ? lines(s.addressEn).map(place) : start.address, hours: s.hoursEn ? lines(s.hoursEn) : start.hours,
    instagram: s.instagram || start.instagram, facebook: s.facebook || start.facebook, tiktok: s.tiktok || start.tiktok,
    announcement: lineShows(s, today) ? s.announcementEn : start.announcement, daysOff: s.daysOff.filter((d) => d.on >= today), answers: s.answers, company: s.companyLine || null, saleTerms: orNothing(s.saleTerms),
    pay: { whish: s.whishNumber || null, omt: orNothing(s.omtDetails) }, reviewUrl: s.reviewUrl || null,
    about: s.aboutEn ? { text: lines(s.aboutEn), photos: s.aboutPhotos, team: lines(s.aboutTeam) } : null, brands: brandsFrom(s.brands), reviews: s.reviews, home: s.home, freeDeliveryOver: s.freeDeliveryOver || start.freeDeliveryOver,
    terms: { warrantyNew: orNothing(s.warrantyNew), warrantyUsed: orNothing(s.warrantyUsed), warrantyRepair: orNothing(s.warrantyRepair), returns: orNothing(s.returns) },
    searchWords: s.searchWords, usedChecks: lines(s.usedChecks), usedChecksHow: lines(s.usedChecksHow),
    accounts: s.accountsOn,
    // Without a gift there is nothing to promise.
    giftCard: s.giftCard.on && s.giftCard.gifts.length ? offerOf(s.giftCard) : null,
    sale: s.saleEnds ? { title: s.saleTitle, ends: s.saleEnds } : null,
  };
}

const FRESH_FOR = 60_000;
let cached: { at: number; data: Shop } | null = null;

/** The shop details for every page. A database problem never takes a page down: it shows the last known details. */
export async function getShop(): Promise<Shop> {
  // The example shop has an example sale, always a week long.
  if (!isConfigured()) return { ...start, sale: { title: 'Example sale', ends: new Date(Date.now() + 7 * 86_400_000).toISOString() } };
  if (cached && Date.now() - cached.at < FRESH_FOR) return cached.data;
  try {
    cached = { at: Date.now(), data: toShop(readSettings(await select<SettingRow>('settings?select=key,value'))) };
  } catch (error) {
    console.error(JSON.stringify({ event: 'settings_load_failed', error: String(error), stale: Boolean(cached) }));
  }
  return cached?.data ?? start;
}

/** True when a sale has reached its end and its prices still have to go back. */
export const saleIsOver = (shop: Shop) => shop.sale !== null && Date.parse(shop.sale.ends) <= Date.now();

export const forgetShop = () => {
  cached = null;
};
