import type { AlertBox } from './DeskAlerts';
import type { IconName } from '~/config/icons';
import { statusText } from '~/config/services';
import { findProducts, type Barcode } from '~/lib/codes';
import { fitUnknown, isAccessory, isPhone, kindOf } from '~/lib/kind';
import { money } from '~/lib/money';
import { listed, pieceName } from '~/lib/pieces';
import type { House } from '~/lib/house';
import type { LedgerState } from '~/lib/ledger';
import type { LedgerRequest, Unsent } from '~/lib/ledger-check';
import { proofLabels, proofValue } from '~/lib/proof';
import type { ShopSettings } from '~/lib/shop';
import type { SoldKind } from '~/pages/api/staff/sales';
import { lowOf, type Low } from '~/lib/buying';
import type { Tried } from '~/lib/sharper';
import type { Color, Piece, ProductImage, RepairPrice, TradeInValue } from '~/lib/types';
import type { Wanted } from '~/lib/wishes';

/** What happened, oldest first. `by` is the member of staff, and is empty when the customer did it on the site. */
export interface Step { status: string; at: string; by?: string; /** The price somebody said yes or no to. */ amount?: number }
interface Person { number: string; /** For the link of the customer: it opens this one without typing anything. */ link_key?: string; customer_name: string; phone: string; status: string; history: Step[]; created_at: string; updated_at: string; /** Who looks after it, and when the desk reminds the shop of what. */ responsible: string; remind_at: string | null; remind_text: string }
/** What a customer said about it, from 1 to 3, and since when somebody of the shop asked. The name is there only with their yes to show it. */
interface Rated { asked_at: string | null; rating: number | null; rating_said: string; rating_name: string }
/** What only some customers write down with an order. */
export interface OrderFacts { second_phone?: string; best_time?: string; change_for?: string; for_name?: string; for_phone?: string; offers?: boolean }
export interface Order extends Person, Rated { facts: OrderFacts; pay_how: string; paid_on: string | null; expected: string; courier_url: string; cancel_reason: string; delivered_at: string | null; email: string | null; city: string | null; address: string | null; notes: string | null; admin_note: string | null; subtotal: number; discount: number; promo_code: string | null; total: number; zone_id: number | null; delivery_fee: number; payment_method: string; source: string; has_price_on_request: boolean; order_items: { id: number; product_id: number | null; name: string; quantity: number; storage: string | null; color: string | null; unit_price: number; price_on_request: boolean; note: string; returned: number; refunded: number; warranty_until: string | null }[] }
export interface Booking extends Person, Rated { pay_how: string; warranty_until: string | null; model: string; services: string[]; details: string | null; /** Scratches and cracks it had already, for the paper. */ came_in: string; preferred_date: string | null; preferred_time: string | null; estimate: number | null; quote: number | null }
export interface Trade extends Person { model: string; storage: string; condition: string; battery: string | null; estimate_low: number | null; estimate_high: number | null; offer: number | null; /** The last day on which it still stands, when the shop said one. */ offer_until: string | null; wanted: string | null }
export type { Person };
export interface Message { id: number; name: string; phone: string; body: string; /** The order or repair it is about, when it was written on that page. */ ref: string; /** What it is about, as they chose it: `topicsOfMessages`. */ topic: string; read: boolean; created_at: string }
export interface DeskProduct {
  /** A short word for the desk, like AP2, and the barcodes on its boxes. */
  code: string | null; codes: Barcode[];
  id: number; slug: string; name_en: string; description_en: string; brand: string; category_id: number | null; price: number; compare_at_price: number | null;
  /** What one cost on average. Only the owner gets this, and what the pieces of each size and colour cost. */
  cost_price?: number | null;
  /** All pieces together, also those the shop does not offer because their colour or size is not on the list. */
  stock: number; pieces: (Piece & { cost?: number | null })[]; low_stock_threshold: number; active: boolean; featured: boolean; best_seller: boolean; preorder: boolean; arrives: string; price_on_request: boolean; condition: 'new' | 'used' | 'refurbished';
  storage_options: string[]; storage_prices: Record<string, number>; colors: Color[]; images: Pick<ProductImage, 'url' | 'color' | 'model' | 'cut' | 'shows'>[]; video_url: string | null;
  specs: { label: string; value: string }[]; compatible_models: string[]; fits_all: boolean;
  /** What stands next to it, where it lies, what was looked at, how few of a piece are too few. */
  goes_with: number[]; place: string; checks: string[]; lows: Low[];
  /** When a hidden one goes up, one that was never here yet, and one that was put away. */
  shows_from: string | null; coming: boolean; archived_at: string | null;
  /** What customers see first: the shop's own photo, or a licensed one of the same model. */
  photo: string | null;
  /** Whether phones of the shop's ledger are in it. What those cost is in the ledger. */
  ledger: boolean;
}
/** A phone of the shop's money ledger, as somebody typed it there. `gone_at` is since when it is not there any more. */
export interface LedgerPhone {
  id: string; name: string; imei: string; storage: string; color: string; battery: string; is_new: boolean; asking: number | null; no_customs: boolean; first_seen: string; gone_at: string | null; skipped: boolean;
  /** Where it is in the shop, and the order it is for. */
  product_id: number | null; piece_storage: string; piece_color: string; order: { number: string; status: string } | null;
}
export interface DeskCategory { id: number; slug: string; name_en: string; sort_order: number; active: boolean }
export interface DeskZone { id: number; name_en: string; fee: number; eta_en: string; active: boolean }
export interface Promo { id: number; code: string; type: 'percent' | 'fixed'; value: number; min_subtotal: number; max_uses: number | null; used_count: number; expires_at: string | null; active: boolean; first_only: boolean }
export interface Member { id: number; email: string; name: string; role: 'owner' | 'staff'; active: boolean; last_login_at: string | null; /** Signs in with a code of an app as well. */ second: boolean }
export interface Alert { id: number; product_id: number; phone: string; storage: string | null; color: string | null; created_at: string }
/** Somebody whose gift card is full, and what their six orders cost. */
export interface GiftDue { phone: string; name: string; spent: number; gift: string }
export interface GiftGiven extends GiftDue { id: number; given_by: string | null; created_at: string }
/** An alert for the shop's phone that did not arrive. */
export interface Notice { id: number; kind: string; ref: string | null; body: string; attempts: number; last_error: string; created_at: string }
export interface DeskData {
  staff: { id: number; name: string; role: string };
  /** What the database had counted when this was read. The desk sends it along when it looks again, and gets only what changed. */
  marks: string[] | null;
  orders: Order[]; repairs: Booking[]; tradeIns: Trade[]; messages: Message[]; products: DeskProduct[]; categories: DeskCategory[]; alerts: Alert[]; /** Who looks for a pre-owned iPhone or a lower price. */ wishes: Wanted[]; failed: Notice[];
  /** Whether anybody hears about new work, what a browser needs to turn that on, and where the person at this desk hears it. */
  alertsOn: boolean; pushKey: string | null; devices: { id: number; label: string; created_at: string }[];
  repairPrices: RepairPrice[]; tradeInValues: TradeInValue[]; zones: DeskZone[]; promos: Promo[]; settings: ShopSettings; team: Member[]; /** The note for the team, and what only the owner set for the desk. */ house: House; /** What the team wrote about customers, by `phoneKey`. */ notes: { phone_key: string; note: string; tags: string[] }[]; /** The names of everybody who can sign in. */ people: string[];
  /** The link with the money ledger and its phones. Null where there is no ledger to link. */
  ledger: { link: LedgerState | null; phones: LedgerPhone[]; /** What the ledger was asked to write down. */ requests: LedgerRequest[]; /** Finished work it never heard of. */ missing: Unsent[] } | null;
  /** For the owner: what is due to suppliers within three days, or late. */
  bills: { number: string; owed: number; pay_by: string; supplier: { name: string } | null }[];
  /** Full gift cards, and the last gifts that were given. */
  gifts: { due: GiftDue[]; given: GiftGiven[] };
  /** When the newest copy of all this was made. For the owner, and only where copies can be made. */
  backup: { last: string | null } | null;
  /** Whether Cloudflare made a small photo sharper when the shop last tried. */
  sharper: Tried | null;
}
/** The answer to a desk that is open already: only what changed since `marks`. With nothing new it says how the link with the ledger is. */
export type DeskNews = Pick<DeskData, 'staff' | 'marks'> & Partial<DeskData> & { link?: LedgerState | null; build?: string };
/** A copy this screen just made. The desk itself can take a minute to hear about it. */
export const justMade = { at: '' };
export interface Movement { id: number; product_id: number | null; product_name: string; storage: string | null; color: string | null; change: number; stock_after: number; reason: string; unit_price: number | null; pay_how: string | null; note: string | null; ref: string | null; by_name: string | null; created_at: string }
/** `profit` and `uncosted` are for the owner. `uncosted` is how many sold lines have no cost, so they are not in the profit. */
interface Total { sales: number; deals: number; profit?: number; uncosted?: number; online: number; shop: number; repairs: number; fees: number }
/** What visitors did, counted without knowing who they are. */
interface Visitors { visits: number; looks: number; looked: { id: number; name: string; times: number }[]; /** Pages that broke, as the browser said it. */ errors: { what: string; times: number }[]; searches: number; none: number; bags: number; chats: number; orders: number; words: { words: string; times: number }[] }
export interface Sales { visitors: Visitors; /** How far this month is, for an owner who set a goal. */ month?: { goal: number; now: number }; waiting: { orders: number; amount: number; unpriced: number }; totals: { now: Total; before: Total }; days: { day: string; sales: number; deals: number }[]; top: { name: string; quantity: number; sales: number }[]; kinds: SoldKind[] }
export interface Customer { name: string; phone: string; city: string | null; note: string; tags: string[]; orders: number; repairs: number; trades: number; spent: number; last: string; /** Orders that were cancelled, and whether they want to hear about offers. */ lost: number; offers: boolean; /** How many places of their gift card are full. Null without a card. */ card: number | null }

/** Sends a change and loads the desk again, so the screen always shows what the database has. */
export type Save = <T = void>(change: Record<string, unknown>) => Promise<T>;
export type Area = 'Dashboard' | 'Orders' | 'Repairs' | 'Trade-ins' | 'Messages' | 'Customers' | 'Products' | 'Buying' | 'Ledger' | 'Website' | 'Settings';
/**
 * The menu has five places, the same ones on a phone and on a computer: the day, what customers want, the goods, what customers see, and how it is all set up.
 * What belongs together stands next to each other at the top of its place.
 */
export interface Spot { name: string; area: Area; show?: string; icon: IconName }
export const menu: { name: Area; icon: IconName; spots: Spot[] }[] = [
  { name: 'Dashboard', icon: 'chart', spots: [{ name: 'Dashboard', area: 'Dashboard', icon: 'chart' }] },
  { name: 'Orders', icon: 'bag', spots: [
    { name: 'Orders', area: 'Orders', icon: 'bag' }, { name: 'Repairs', area: 'Repairs', icon: 'repair' }, { name: 'Trade-ins', area: 'Trade-ins', icon: 'trade' },
    { name: 'Messages', area: 'Messages', icon: 'chat' }, { name: 'Customers', area: 'Customers', icon: 'people' },
  ] },
  { name: 'Products', icon: 'box', spots: [
    { name: 'Products', area: 'Products', icon: 'box' }, { name: 'In and out', area: 'Products', show: 'book', icon: 'list' }, { name: 'Buying', area: 'Buying', icon: 'cash' }, { name: 'Ledger', area: 'Ledger', icon: 'approve' },
  ] },
  { name: 'Website', icon: 'shop', spots: [{ name: 'Website', area: 'Website', icon: 'shop' }] },
  { name: 'Settings', icon: 'settings', spots: [{ name: 'Settings', area: 'Settings', icon: 'settings' }] },
];
/** Where parts of the desk are that had an address of their own before 31 December 2026. A bookmark or an alert may still lead there. */
const moved: Record<string, (show: string) => [Area, string]> = {
  Stock: (show) => ['Products', show],
  Prices: (show) => (['sale', 'codes', 'gifts'].includes(show) ? ['Website', show] : ['Settings', show || 'repair-prices']),
  Settings: (show) => (show === 'reviews' ? ['Website', show] : ['Settings', show]),
};
export function areaAt(name: string, show: string): [Area, string] {
  if (moved[name]) return moved[name](show);
  return menu.some((m) => m.spots.some((s) => s.area === name)) ? [name as Area, show] : ['Dashboard', ''];
}
/** Opens a part of the desk: which tab or words to show there, and which order, repair or product to open. */
export type Go = (area: Area, show?: string, pick?: string) => void;
/** Buying says what goods cost, so it is for the owner. The ledger is there once it is linked. */
export const canOpen = (area: Area, { staff, ledger }: Pick<DeskData, 'staff' | 'ledger'>) => (area === 'Buying' ? staff.role === 'owner' : area === 'Ledger' ? Boolean(ledger?.link?.lookedAt) : true);
/** An order, repair, trade-in or purchase has a reference, so its address can do without the tab: "#Orders/IW-ABC234". */
export const isRef = (text: string) => /^(IW|RP|TI|BU)-[A-Z0-9]+$/i.test(text);
export const linkTo = (area: Area, show = '', pick = '') => `#${(!show && isRef(pick) ? [area, pick] : [area, show, pick]).map(encodeURIComponent).join('/').replace(/\/+$/, '')}`;
export interface Part { data: DeskData; save: Save }
/** What every screen of the desk gets. */
export interface Screen extends Part { go: Go; place: Place; alerts: AlertBox }
/** Where somebody is. `n` counts every move, so opening the same thing twice opens it twice. */
export interface Place { area: Area; show: string; pick: string; n: number }

/** Statuses that wait for the shop to do something first, and statuses that need nothing more. */
export const fresh = new Set(['pending', 'booked', 'requested']);
export const closed = new Set(['delivered', 'collected', 'completed', 'cancelled', 'declined']);
/** The same steps the customer sees, in the words of the shop. */
export const statusName = (status: string) => ({ pending: 'New order', requested: 'New request', out_for_delivery: 'On its way', waiting_approval: 'Waiting for approval', price_yes: 'They said yes to the price', price_no: 'They said no to the price', changed: 'The order was changed', not_home: 'Nobody was there', returned: 'Something came back' })[status] ?? statusText[status] ?? status;
/** The page that shows a customer how it stands. With the key of the row it opens by itself, and they can answer there. */
export const followLink = (row: Person) => `${location.origin}/track?ref=${row.number}${row.link_key ? `&key=${row.link_key}` : ''}`;
/** What the customer said to the price that stands there now. */
export function saidTo(r: Booking): 'yes' | 'no' | null {
  const last = (r.history ?? []).findLast((h) => h.status.startsWith('price_'));
  return r.status === 'waiting_approval' && last && Number(last.amount) === Number(r.quote) ? (last.status === 'price_yes' ? 'yes' : 'no') : null;
}
const DAY = 86_400_000;
/** Days since anything happened to unfinished work, once that is two or more. A visit that is agreed only counts from its day on. */
export function waited(row: Person & { preferred_date?: string | null }): number {
  if (closed.has(row.status)) return 0;
  const visit = row.status === 'visit_confirmed' && row.preferred_date ? Date.parse(`${row.preferred_date}T23:59:59`) : 0;
  const days = Math.floor((Date.now() - Math.max(Date.parse(row.updated_at), visit)) / DAY);
  return days >= 2 ? days : 0;
}
/** Two iPhone 13 Pro in the list, one new and one pre-owned, need a different name. */
export const nameOf = (p: DeskProduct) => (p.condition === 'new' ? p.name_en : `${p.name_en}, ${p.condition === 'used' ? 'pre-owned' : 'refurbished'}`);
/** The products somebody means with a name, a brand, a short code or a barcode. All of them when nothing is typed. */
export function find(products: DeskProduct[], text: string) {
  // Somebody who types the whole name means that one: "iPhone 15" comes before "iPhone 15 Pro", whichever is newer.
  const all = text.trim().toLowerCase(), named = (p: DeskProduct) => Number(nameOf(p).toLowerCase() === all || p.name_en.toLowerCase() === all);
  return findProducts(products, text, (p) => `${nameOf(p)} ${p.brand} ${p.place}`).sort((a, b) => named(b) - named(a));
}
type Doing = 'sell' | 'in' | 'count' | 'add';
/** In an address: something to do with one product, and with which of its pieces. "sell-12", or "sell-12|256GB|Black". */
export const pickOf = (what: Doing, p: DeskProduct, x?: Pick<Piece, 'storage' | 'color'>) => `${what}-${p.id}${x && (x.storage || x.color) ? `|${x.storage}|${x.color}` : ''}`;
export function readPick(pick: string) {
  const [, what, id, storage = '', color = ''] = /^(sell|in|count|add)-(\d+)(?:\|([^|]*)\|([^|]*))?$/.exec(pick) ?? [];
  return what ? { what: what as Doing, id: Number(id), piece: storage || color ? { storage, color } : null } : null;
}
/** A pre-owned phone from the ledger is one of a kind. When somebody orders it, there is nothing to buy again. */
export const runsLow = (p: DeskProduct) => p.active && !p.preorder && !p.coming && !(p.ledger && p.condition !== 'new') && (p.stock <= p.low_stock_threshold || (p.lows.length > 0 && listed(p).some((x) => x.stock <= (lowOf(p, x) ?? -1))));
/** A piece whose size or colour is not on the product's list: either nobody said which one it is, or it was taken off. */
export function looseName(p: DeskProduct, x: Piece) {
  const open = [p.storage_options.length > 0 && !x.storage && 'size', p.colors.length > 0 && !x.color && 'colour'].filter(Boolean).join(' and ');
  return [pieceName(x), open ? `${open} not known yet` : 'not in the shop'].filter(Boolean).join(', ');
}
/** Whether the size and colour somebody waits for can be sold again. */
export const isBack = (products: DeskProduct[], a: Alert) => {
  const p = products.find((x) => x.id === a.product_id);
  return Boolean(p && listed(p).some((x) => x.stock > 0 && (!a.storage || x.storage === a.storage) && (!a.color || x.color === a.color)));
};

/** No iPhone costs this little: somebody typed a number to try the form, or forgot a few of its digits. */
const TRY = 30;
export const tryPrice = (p: DeskProduct) => {
  if (p.price_on_request || !isPhone(p)) return null;
  const least = Math.min(Number(p.price), ...p.storage_options.map((s) => Number(p.storage_prices[s] ?? p.price)));
  return least < TRY ? least : null;
};

/** What a customer would still ask about this product. The shop leaves out whatever is not filled in. */
export function toFinish(p: DeskProduct, owner: boolean): string[] {
  const proof = proofLabels.filter((l) => l !== 'In the box' && l !== 'Checked on' && !proofValue(p, l)).map((l) => l.toLowerCase());
  const tried = tryPrice(p);
  return [
    tried !== null && `a real price, it says ${money(tried)}`,
    !p.images.length && 'your own photo',
    !p.description_en.trim() && 'a description',
    ...(p.condition === 'new' ? [] : proof),
    isAccessory(p) && fitUnknown(p) && 'which iPhones it fits',
    // Its name does not say what it is, so customers only find it under More.
    kindOf(p.name_en) === 'other' && p.category_id === null && 'a category',
    !p.price_on_request && p.storage_options.length > 1 && p.storage_options.some((s) => p.storage_prices[s] == null) && 'a price for every size',
    p.preorder && !p.arrives && 'when it arrives',
    owner && !p.ledger && p.cost_price == null && 'what it cost you',
  ].filter((x) => x !== false);
}
