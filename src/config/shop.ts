import type { Answer } from '~/lib/answers';
import type { DayOff } from '~/lib/day';
import type { GiftOffer } from '~/lib/gift';
import { readHome, type Home } from '~/lib/home';
import type { Review } from '~/lib/reviews';

/** What the site knows about the shop. Anything `null` is not known, and the site leaves it out instead of inventing it. */
export interface Shop {
  name: string;
  tagline: string;
  /** International format without + or spaces, e.g. "96170123456". Turns on every WhatsApp button. */
  whatsapp: string | null;
  /** As customers should read it, e.g. "+961 70 123 456". */
  phone: string | null;
  email: string | null;
  /** One entry per line. */
  address: string[] | null;
  /** Link to the shop on a map. */
  mapUrl: string | null;
  /** One entry per line, e.g. "Monday to Saturday: 9:00 to 20:00". */
  hours: string[] | null;
  /** Days the shop stays closed although its hours say otherwise, as 2026-12-31, each with its name when it has one. From today on, the next one first. */
  daysOff: DayOff[];
  instagram: string | null;
  facebook: string | null;
  tiktok: string | null;
  /** One line above every page, when the shop switches it on. */
  announcement: string | null;
  /** The brands the shop deals with, as names passing by on the home page. Empty: no strip. */
  brands: string[];
  /** What customers really wrote, with their yes. The owner types them. */
  reviews: Review[];
  /** What the owner chose for the banner and the rows of the home page. Nothing chosen: the shop chooses. */
  home: Home;
  /** Questions customers ask, with the answer the owner wrote. */
  answers: Answer[];
  /** The story of the shop in the words of the owner, its photos, and who works there. Without words there is no such page. */
  about: { text: string[]; photos: { url: string; alt: string }[]; team: string[] } | null;
  /** The name and the number the company is registered under. */
  company: string | null;
  /** The conditions of a sale, one entry per line. Without them there is no such page. */
  saleTerms: string[] | null;
  /** Where money can be sent before the goods come: the number for Whish, and what somebody needs at OMT, one entry per line. */
  pay: { whish: string | null; omt: string[] | null };
  /** Where customers can write a review on Google. */
  reviewUrl: string | null;
  /** Delivery is free from this amount. 0 means never. The database applies it to the order. */
  freeDeliveryOver: number;
  /** A sale with a last day. When `ends` has passed, the database puts the old prices back: see src/middleware.ts. */
  sale: { title: string; ends: string } | null;
  /** What the shop promises, one entry per line. */
  terms: { warrantyNew: string[] | null; warrantyUsed: string[] | null; warrantyRepair: string[] | null; returns: string[] | null };
  /** Words the owner taught the search, one line each, like "جراب = case": `teach` in src/lib/words.ts. */
  searchWords: string;
  /** What the shop looks at on every pre-owned phone, and how, in the words of the owner. Without the list there is no such page. */
  usedChecks: string[]; usedChecksHow: string[];
  /** Six orders fill a card, and a full card brings a gift. Null while the owner has not switched it on. */
  giftCard: GiftOffer | null;
  /** Customer accounts need emails that arrive, so the owner switches them on. Guests never need one. */
  accounts: boolean;
}

/** Where the shop is: the owner said so. Its street comes from the desk. */
export const place = { city: 'Tripoli', country: 'Lebanon', code: 'LB' } as const;

/** The starting point. Staff fill in the rest under Settings in the staff desk: see src/lib/shop.ts. */
export const shop: Shop = {
  name: 'iPhone World',
  tagline: 'iPhones, repairs and trade-ins',
  whatsapp: null,
  phone: null,
  email: null,
  address: null,
  mapUrl: null,
  hours: null,
  daysOff: [],
  instagram: null,
  facebook: null,
  tiktok: null,
  announcement: null,
  // The owner named these three on 27 December 2026.
  brands: ['Apple', 'Samsung', 'Tecno'],
  reviews: [],
  home: readHome(() => undefined),
  answers: [],
  about: null,
  company: null,
  saleTerms: null,
  pay: { whish: null, omt: null },
  reviewUrl: null,
  freeDeliveryOver: 0,
  sale: null,
  terms: { warrantyNew: null, warrantyUsed: null, warrantyRepair: null, returns: null },
  searchWords: '',
  usedChecks: [],
  usedChecksHow: [],
  giftCard: null,
  accounts: false,
};

export const whatsappLink = ({ whatsapp }: Pick<Shop, 'whatsapp'>, message: string): string | null =>
  whatsapp ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}` : null;

export const phoneLink = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`;
