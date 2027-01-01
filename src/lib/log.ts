import { money } from './money';
import { repairName } from '~/config/services';

/** The names the settings have in the desk, for the list of who changed what. */
const settingNames: Record<string, string> = {
  whatsapp: 'WhatsApp number', phoneDisplay: 'Phone number', email: 'Email', addressEn: 'Address', mapsUrl: 'Google Maps link', hoursEn: 'Opening hours', instagram: 'Instagram link', facebook: 'Facebook link', tiktok: 'TikTok link',
  announcementEnabled: 'Line at the top, on or off', announcementEn: 'Line at the top', announcementFrom: 'First day of the line', announcementUntil: 'Last day of the line', searchWords: 'Words of the search', aboutEn: 'About the shop', aboutTeam: 'Who works in the shop',
  companyLine: 'Name of the company', saleTerms: 'Conditions of sale', aboutPhotos: 'Photos of the shop', daysOff: 'Days off', brands: 'Brands', warrantyNew: 'Warranty on new products', warrantyUsed: 'Warranty on pre-owned phones',
  warrantyRepair: 'Warranty on repairs', returns: 'Giving something back', warrantyMonthsNew: 'Months of warranty, new', warrantyMonthsUsed: 'Months of warranty, pre-owned', warrantyMonthsRepair: 'Months of warranty, repairs',
  callOver: 'Call first from this amount', reviewUrl: 'Link for reviews', whishNumber: 'Number for Whish', omtDetails: 'What they need at OMT', usedChecks: 'What you check', usedChecksHow: 'How you check', accountsOn: 'Customer accounts',
  freeDeliveryOver: 'Free delivery from', giftCard: 'Gift card', homeBanner: 'Banner', homeDeals: 'Row of offers', homeToday: 'Row of today', homePhones: 'Row of iPhones', homeParts: 'Parts of the home page', reviews: 'Reviews', answers: 'Questions and answers',
  monthGoal: 'Goal of the month', dayReport: 'Evening report',
};
const plain = (value: unknown) => (typeof value === 'string' ? value : typeof value === 'boolean' ? (value ? 'On' : 'Off') : typeof value === 'number' ? String(value) : Array.isArray(value) ? `${value.length} in the list` : value == null ? '' : 'Something else');

/** Which settings are really different now, and what they said before, so an old text can be typed again. */
export function settingsSaid(before: Map<string, unknown>, now: Record<string, unknown>): { about: string; was: string } | null {
  const keys = Object.keys(now).filter((key) => now[key] !== undefined && JSON.stringify(now[key]) !== JSON.stringify(before.get(key) ?? (typeof now[key] === 'string' ? '' : typeof now[key] === 'boolean' ? false : typeof now[key] === 'number' ? 0 : undefined)));
  if (!keys.length) return null;
  return { about: keys.map((key) => settingNames[key] ?? key).join(', '), was: keys.map((key) => [settingNames[key] ?? key, plain(before.get(key))]).filter(([, was]) => was).map(([name, was]) => `${name}: ${was}`).join('\n') };
}

type Row = Record<string, unknown> | undefined;
/** Everything else that is changed without a book of its own. `row` is what stood there before. Orders, repairs, stock and prices write down who did what by themselves. */
export function saidOf(c: { type: string } & Record<string, unknown>, row: Row): { what: string; about: string; was?: string } | null {
  const at = (v: unknown) => money(Number(v));
  switch (c.type) {
    case 'repair_price': return { what: c.price === null ? 'Took out a repair price' : 'Repair price', about: `${c.model}, ${repairName(String(c.service))}${c.price === null ? '' : `: ${at(c.price)}`}`, was: row ? at(row.price) : '' };
    case 'trade_in_value': return { what: c.value === null ? 'Took out a trade-in value' : 'Trade-in value', about: `${c.model}, ${c.storage}${c.value === null ? '' : `: ${at(c.value)}`}`, was: row ? at(row.value) : '' };
    case 'zone': return { what: c.id === null ? 'New delivery area' : 'Delivery area', about: [c.name_en ?? row?.name_en, c.fee !== undefined && at(c.fee), c.active === false && 'not offered'].filter(Boolean).join(', '), was: row ? `${row.name_en}, ${at(row.fee)}${row.active === false ? ', not offered' : ''}` : '' };
    case 'zone_delete': return { what: 'Took out a delivery area', about: String(row?.name_en ?? ''), was: row ? at(row.fee) : '' };
    case 'sale': return { what: 'Sale', about: [c.title, c.until ? `until ${c.until}` : 'without a last day'].filter(Boolean).join(', ') };
    case 'sale_end': return { what: 'Ended the sale', about: '' };
    case 'promo': return { what: c.id === null ? 'New code' : 'Code', about: `${c.code}, ${c.kind === 'percent' ? `${c.value}%` : at(c.value)} off${c.active ? '' : ', switched off'}`, was: row ? `${row.code}, ${row.type === 'percent' ? `${Number(row.value)}%` : at(row.value)} off${row.active ? '' : ', switched off'}` : '' };
    case 'promo_delete': return { what: 'Took out a code', about: String(row?.code ?? '') };
    case 'category': return { what: c.id === null ? 'New category' : 'Category', about: String(c.name_en ?? row?.name_en ?? ''), was: row && c.name_en && row.name_en !== c.name_en ? String(row.name_en) : '' };
    case 'category_delete': return { what: 'Took out a category', about: String(row?.name_en ?? '') };
    case 'product_delete': return { what: 'Deleted a product', about: String(row?.name_en ?? '') };
    case 'product_archive': return { what: c.on ? 'Put in the archive' : 'Out of the archive', about: String(row?.name_en ?? '') };
    case 'order_delete': return { what: 'Deleted a cancelled order', about: String(c.number) };
    case 'message_delete': return { what: 'Deleted a message', about: '' };
    case 'gift_undo': return { what: 'Took back a gift that was noted', about: '' };
    case 'account': return { what: c.id === null ? 'New account' : 'Account', about: `${c.name || c.email}, ${c.role}${c.active ? '' : ', cannot sign in'}${c.password && c.id !== null ? ', new password' : ''}${c.second_off ? ', second step off' : ''}`, was: row ? `${row.name}, ${row.role}${row.active ? '' : ', could not sign in'}` : '' };
    default: return null;
  }
}
/** Where the row stands that a change is about, to be read before it. */
export function rowOf(c: { type: string } & Record<string, unknown>): string | null {
  const text = (v: unknown) => encodeURIComponent(String(v));
  switch (c.type) {
    case 'repair_price': return `repair_prices?select=price&model=eq.${text(c.model)}&service=eq.${text(c.service)}`;
    case 'trade_in_value': return `trade_in_values?select=value&model=eq.${text(c.model)}&storage=eq.${text(c.storage)}`;
    case 'zone': case 'zone_delete': return c.id === null ? null : `delivery_zones?select=name_en,fee,active&id=eq.${c.id}`;
    case 'promo': case 'promo_delete': return c.id === null ? null : `promo_codes?select=code,type,value,active&id=eq.${c.id}`;
    case 'category': case 'category_delete': return c.id === null ? null : `categories?select=name_en&id=eq.${c.id}`;
    case 'product_delete': case 'product_archive': return `products?select=name_en&id=eq.${c.id}`;
    case 'account': return c.id === null ? null : `admins?select=name,role,active&id=eq.${c.id}`;
    default: return null;
  }
}
