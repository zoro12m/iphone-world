import { shop as start, type Shop } from '~/config/shop';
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
  freeDeliveryOver: number;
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
  return {
    whatsapp: text('whatsapp'), phoneDisplay: text('phoneDisplay'), email: text('email'), addressEn: text('addressEn'), mapsUrl: text('mapsUrl'), hoursEn: text('hoursEn'),
    instagram: text('instagram'), facebook: text('facebook'), tiktok: text('tiktok'), announcementEnabled: saved.get('announcementEnabled') === true, announcementEn: text('announcementEn'),
    freeDeliveryOver: Number(saved.get('freeDeliveryOver')) || 0,
  };
}

function toShop(s: ShopSettings): Shop {
  const lines = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean);
  return {
    ...start,
    whatsapp: s.whatsapp || start.whatsapp, phone: s.phoneDisplay || start.phone, email: s.email || start.email, mapUrl: s.mapsUrl || start.mapUrl,
    address: s.addressEn ? lines(s.addressEn) : start.address, hours: s.hoursEn ? lines(s.hoursEn) : start.hours,
    instagram: s.instagram || start.instagram, facebook: s.facebook || start.facebook, tiktok: s.tiktok || start.tiktok,
    announcement: (s.announcementEnabled && s.announcementEn) || start.announcement, freeDeliveryOver: s.freeDeliveryOver || start.freeDeliveryOver,
  };
}

const FRESH_FOR = 60_000;
let cached: { at: number; data: Shop } | null = null;

/** The shop details for every page. A database problem never takes a page down: it shows the last known details. */
export async function getShop(): Promise<Shop> {
  if (!isConfigured()) return start;
  if (cached && Date.now() - cached.at < FRESH_FOR) return cached.data;
  try {
    cached = { at: Date.now(), data: toShop(readSettings(await select<SettingRow>('settings?select=key,value'))) };
  } catch (error) {
    console.error(JSON.stringify({ event: 'settings_load_failed', error: String(error), stale: Boolean(cached) }));
  }
  return cached?.data ?? start;
}

export const forgetShop = () => {
  cached = null;
};
