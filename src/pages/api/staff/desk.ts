import { z } from 'zod';
import { lastVisitDay, orderSteps, repairs, repairSteps, tradeInSteps } from '~/config/services';
import { ApiError, body, endpoint, field } from '~/lib/api';
import { brandsFrom } from '~/lib/brands';
import { BUILD } from '~/lib/build';
import { clearPages } from '~/lib/catalog';
import { cleanCode } from '~/lib/codes';
import { MOST_DAYS_OFF, shopDay } from '~/lib/day';
import { listening, pushKey } from '~/lib/devices';
import { env } from '~/lib/env';
import { openAndRecent } from '~/lib/desk-rows';
import { ledgerOn, ledgerState, lookSoon } from '~/lib/ledger';
import { deliverNotifications } from '~/lib/notify';
import { cancelNames, payNames } from '~/lib/pay';
import { homeParts, LINE, MOST_SLIDES, places, TITLE, WORD } from '~/lib/home';
import { ANSWER, MOST_ABOUT, MOST_ANSWERS, MOST_HOME, QUESTION, topics } from '~/lib/answers';
import { fullNumber } from '~/lib/phone';
import { photosFor, small } from '~/lib/photos';
import type { Product } from '~/lib/types';
import { shots } from '~/lib/proof';
import { MOST_REVIEWS, WORDS } from '~/lib/reviews';
import { readSettings, type SettingRow } from '~/lib/shop';
import { spell } from '~/lib/spelling';
import { backupsOn, lastCopy } from '~/lib/backup';
import { readHouse } from '~/lib/house';
import { isLeaked, LEAKED } from '~/lib/leaked';
import { rowOf, saidOf, settingsSaid } from '~/lib/log';
import { lastTried } from '~/lib/sharper';
import { note, readSession, requireOwner, requireStaff } from '~/lib/staff';
import { DbError, insert, remove, rpc, select, selectAll, update, upsert } from '~/lib/supabase';
import { filmAddress } from '~/lib/video';
import { lessons } from '~/lib/words';
import { isTaken } from '~/lib/kind';
import { newPassword } from './password';

/**
 * Everything the staff screen shows, in one round trip. Order items are embedded, not fetched per order.
 *
 * An open desk looks again every minute, and says with `seen` what it has. It gets only what changed: nothing at all, everything but the products, which
 * are by far the largest part, or everything. The marks are read before anything else, so what changes in between counts as new the next time. A database
 * that does not know them yet sends everything, as before.
 */
export const GET = endpoint('LIMIT_STAFF', async (ctx) => {
  await readSession(ctx);
  const [staff, now] = await Promise.all([requireStaff(ctx), rpc<{ goods: string; rest: string }>('desk_marks', {}).catch(() => null)]);
  const owner = staff.role === 'owner';
  // Somebody who became the owner, or is it no more, gets all of it anew: only the owner sees what goods cost.
  const marks = now && [`${staff.role}-${now.goods}`, now.rest], seen = ctx.url.searchParams.getAll('seen');
  const goods = !marks || seen[0] !== marks[0], some = goods || seen[1] !== marks[1];
  // While the desk opens, the site looks whether the ledger changed. What it finds is on the screen the next time the desk loads.
  lookSoon(ctx);
  if (!some) return { staff, marks, build: BUILD, link: ledgerOn() ? await ledgerState(owner) : null };
  const message = 'messages?select=id,name,phone,body,ref,topic,read,created_at&order=created_at.desc,id.desc';
  const [orders, repairs, tradeIns, unread, answered, products, categories, alerts, failed, repairPrices, tradeInValues, zones, promos, settings, team, copy, devices, key, link, phones, requests, missing, bills, gifts, people, wishes, notes, sharper] = await Promise.all([
    openAndRecent('orders'),
    openAndRecent('repairs'),
    openAndRecent('tradeIns'),
    // Everything that still waits, however much it is. Only the finished part of a list is cut short.
    selectAll(`${message}&read=is.false`),
    select(`${message}&read=is.true&limit=60`),
    // What the goods cost is the owner's business only, so for others it never leaves the database.
    !goods ? null : selectAll<Product>(`products?select=id,slug,code,name_en,description_en,brand,category_id,price,compare_at_price,${owner ? 'cost_price,' : ''}stock,low_stock_threshold,active,featured,best_seller,preorder,arrives,price_on_request,condition,storage_options,storage_prices,colors,images,video_url,specs,compatible_models,fits_all,goes_with,shows_from,coming,place,checks,lows,archived_at,pieces:product_stock(storage,color,stock${owner ? ',cost' : ''}),codes:product_codes(code,storage,color)&order=sort_order,id`),
    select('categories?select=id,slug,name_en,sort_order,active&order=sort_order,id'),
    selectAll('stock_alerts?select=id,product_id,phone,storage,color,created_at&notified=is.false&order=created_at,id'),
    // Alerts for the shop's own phone that did not arrive. The order itself is safe: it is in the lists above.
    select('notifications?select=id,kind,ref,body,attempts,last_error,created_at&sent_at=is.null&last_error=not.is.null&order=created_at.desc&limit=20'),
    select('repair_prices?select=model,service,price,minutes&order=id'),
    select('trade_in_values?select=model,storage,value&order=id'),
    select('delivery_zones?select=id,name_en,fee,eta_en,active&order=sort_order,id'),
    select('promo_codes?select=id,code,type,value,min_subtotal,max_uses,used_count,expires_at,active,first_only&order=created_at.desc&limit=100'),
    select<SettingRow>('settings?select=key,value'),
    // Who works here too.
    owner ? select<{ second: { on_since: string | null } | null }>('admins?select=id,email,name,role,active,last_login_at,second:staff_second(on_since)&order=id') : [],
    // The desk works without this one, so a store that does not answer never closes it.
    owner ? lastCopy().catch((error) => { console.error(JSON.stringify({ event: 'backup_unknown', error: String(error) })); return undefined; }) : null,
    listening().catch((error) => { console.error(JSON.stringify({ event: 'devices_unknown', error: String(error) })); return []; }),
    pushKey(),
    ledgerOn() ? ledgerState(owner) : null,
    // Phones that are in the ledger now, and those that an order took lately, so staff know which one to hand over.
    ledgerOn() ? selectAll<{ product_id: number | null; gone_at: string | null }>(`ledger_phones?select=id,name,imei,storage,color,battery,is_new,asking,no_customs,first_seen,gone_at,skipped,product_id,piece_storage,piece_color,order:orders(number,status)&or=(gone_at.is.null,and(order_id.not.is.null,gone_at.gt.${new Date(Date.now() - 60 * 86_400_000).toISOString()}))&order=first_seen.desc,id`) : [],
    // What the ledger was asked to write down: everything that is not settled, and the last 60 days. What suppliers got is for the owner.
    ledgerOn() ? selectAll(`ledger_requests?select=id,kind,amount,booked,note,ref,status,receipt_no,problem,tries,fine,phone_id,created_at,answered_at&over=is.false${owner ? '' : '&payment_id=is.null'}&or=(status.in.(new,sent,declined,voided),created_at.gt.${new Date(Date.now() - 60 * 86_400_000).toISOString()})&order=created_at.desc,id`) : [],
    ledgerOn() ? rpc('ledger_missing', {}) : [],
    // Money for suppliers that is due in the next days, or is late.
    owner ? select(`purchases?select=number,owed,pay_by,supplier:suppliers(name)&owed=gt.0&pay_by=lte.${shopDay(Date.now() + 3 * 86_400_000)}&order=pay_by`) : [],
    rpc('staff_gifts', {}),
    // Names only, so an order can say who looks after it.
    select<{ name: string }>('admins?select=name&active=is.true&name=neq.&order=id'),
    // What people look for and the shop did not have for that price.
    selectAll('wishes?select=id,kind,phone,model,storage,product_id,most,created_at&done_at=is.null&order=created_at,id'),
    // What the team wrote about a customer, next to their orders.
    selectAll('customer_notes?select=phone_key,note,tags&order=phone_key'),
    owner ? lastTried().catch(() => null) : null,
  ]);
  const fromLedger = new Set(phones.filter((f) => !f.gone_at).map((f) => f.product_id));
  return { staff, marks, build: BUILD, orders, repairs, tradeIns, messages: [...unread, ...answered], products: products?.map((p) => ({ ...p, photo: small(photosFor(p)[0]?.url ?? '') || null, ledger: fromLedger.has(p.id) })), categories, alerts, wishes, failed, alertsOn: devices.length > 0 || Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID), pushKey: key,
    devices: devices.filter((d) => d.admin_id === staff.id).map(({ id, label, created_at }) => ({ id, label, created_at })), repairPrices, tradeInValues, zones, promos, settings: readSettings(settings), house: readHouse(settings, owner), notes, team: team.map(({ second, ...m }) => ({ ...m, second: Boolean(second?.on_since) })), people: [...new Set(people.map((m) => m.name))], ledger: ledgerOn() ? { link, phones, requests, missing } : null, bills, gifts, backup: backupsOn() && owner && copy !== undefined ? { last: copy?.at ?? null } : null, sharper };
});

const amount = z.number('Enter a number.').min(0, 'Prices cannot be negative.').max(100_000, 'That is too much.');
const { id } = field;
const link = z.string().trim().max(500)
  .transform((v) => (v && !/^[a-z]+:/i.test(v) ? `https://${v}` : v))
  .refine((v) => !v || (URL.canParse(v) && new URL(v).protocol === 'https:' && new URL(v).hostname.includes('.')), 'Paste the full link, starting with https.');

/** Where a photo lies: with the shop, or somewhere else on the internet. */
const photo = z.string().max(500).regex(/^(https:\/\/|http:\/\/(127\.0\.0\.1|localhost)[:/]|\/(?!\/))/, 'Photo addresses must start with https.');
/** A day, or an empty box. */
const dayOrNone = z.union([z.literal(''), z.iso.date('Choose the day.')]);
/** A text of the settings. Left out, it stays what it was. */
const words = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`).optional();

/** How long something has a warranty. 0 means that the shop has not said it. */
const months = z.number('Enter the months.').int('Enter whole months.').min(0).max(60, 'That is more than five years.').optional();

/** What a scanner read, the way it is kept. */
const barcode = z.string().transform(cleanCode).refine((v) => v.length >= 4 && v.length <= 200, 'That is not a whole barcode. Scan it again.');
const piece = { storage: z.string().max(40).default(''), color: z.string().max(60).default('') };

export const product = z.object({
  // Left empty, the database makes one from the name.
  code: z.string().transform((v) => v.replace(/\s+/g, '').toUpperCase()).refine((v) => !v || (/^[A-Z0-9][A-Z0-9-]{1,11}$/.test(v) && /[A-Z]/.test(v)), 'Use 2 to 12 letters and numbers for the short code, with at least one letter.').optional(),
  // All barcodes of the product. Left out when nobody changed them.
  codes: z.array(z.object({ code: barcode, ...piece })).max(100).optional(),
  name_en: z.string().trim().min(2, 'Enter a product name.').max(120).transform(spell),
  description_en: field.text(2000),
  brand: field.text(60),
  category_id: id.nullable(),
  price: amount,
  compare_at_price: amount.nullable(),
  // Left out by staff who do not see it. The database then keeps the cost it has.
  cost_price: amount.nullable().optional(),
  // How many of each, only for a new product. After that every piece goes through the stock book: see stock.ts.
  pieces: z.array(z.object({ storage: z.string().max(20).default(''), color: z.string().max(40).default(''), quantity: z.number().int().min(0, 'Stock cannot be negative.').max(100_000) })).max(200).default([]),
  // The old name and the new one, so the pieces on the shelf go along.
  renamed: z.object({ sizes: z.record(z.string(), z.string()), colors: z.record(z.string(), z.string()) }).default({ sizes: {}, colors: {} }),
  low_stock_threshold: z.number().int().min(0).max(1000),
  active: z.boolean(),
  featured: z.boolean(),
  best_seller: z.boolean(),
  preorder: z.boolean(),
  arrives: field.text(60),
  price_on_request: z.boolean(),
  condition: z.enum(['new', 'used', 'refurbished']),
  storage_options: z.array(z.string().trim().min(1).max(20)).max(12),
  storage_prices: z.record(z.string(), amount),
  colors: z.array(z.object({ name: z.string().trim().min(1).max(40), hex: z.string().regex(/^#[0-9a-f]{6}$/i, 'Choose a colour.') })).max(16),
  images: z.array(z.object({ url: photo, color: z.string().nullable(), model: z.string().nullable().optional(), cut: z.boolean().optional(), shows: z.enum(shots).optional() })).max(20),
  // Left out when nobody changed it.
  video_url: z.string().regex(filmAddress, 'Choose the video again.').nullable().optional(),
  specs: z.array(z.object({ label: z.string().trim().min(1).max(40), value: z.string().trim().min(1).max(120) })).max(20),
  compatible_models: z.array(z.string().trim().min(1).max(60)).max(60),
  fits_all: z.boolean().default(false),
  // What only some forms know. Left out, it stays as it was.
  goes_with: z.array(id).max(6, 'Choose 6 at most.').optional(),
  shows_from: z.iso.datetime({ offset: true, error: 'Fill in the whole date.' }).nullable().optional(),
  coming: z.boolean().optional(),
  place: field.text(40).optional(),
  checks: z.array(z.string().trim().min(1).max(100)).max(40).optional(),
  lows: z.array(z.object({ ...piece, low: z.number().int().min(0).max(1000) })).max(200).optional(),
}).refine((p) => p.compare_at_price === null || p.compare_at_price > p.price, 'The old price must be higher than the price now. Leave it empty if there is no discount.');

const change = z.discriminatedUnion('type', [
  z.object({ type: z.literal('order'), number: z.string(), status: z.enum([...orderSteps, 'cancelled']), /** Only with a cancelled one. The customer reads it. */ reason: z.enum(cancelNames).optional() }),
  z.object({ type: z.literal('order_not_home'), number: z.string() }),
  z.object({
    type: z.literal('order_return'), number: z.string(), key: field.key, item: id, qty: z.number().int().min(1, 'Enter how many.').max(10), to: z.enum(['shelf', 'broken', 'ledger']),
    amount, pay_how: z.enum(payNames), note: field.text(300), ledger: z.boolean().default(false),
  }),
  // What the desk keeps next to an order, a repair or a trade-in. Whatever is left out stays.
  z.object({
    type: z.literal('about'), kind: z.enum(['order', 'repair', 'trade_in']), number: z.string(),
    expected: field.text(80).optional(), courier_url: link.optional(), pay_how: z.enum(payNames).optional(), paid_on: z.iso.date('Choose the day.').nullable().optional(), cancel_reason: z.enum(cancelNames).optional(),
    responsible: field.text(80).optional(), remind_at: z.iso.datetime({ offset: true }).nullable().optional(), remind_text: field.text(200).optional(), came_in: field.text(500).optional(), asked: z.literal(true).optional(), offer_until: z.iso.date('Choose the day.').nullable().optional(),
  }),
  z.object({ type: z.literal('order_note'), number: z.string(), note: field.text(2000) }),
  z.object({ type: z.literal('order_details'), number: z.string(), name: field.name, phone: field.phone, city: field.text(80), address: field.text(300) }),
  z.object({ type: z.literal('order_delete'), number: z.string() }),
  z.object({ type: z.literal('order_price'), number: z.string(), item: id, price: amount }),
  z.object({ type: z.literal('repair'), number: z.string(), status: z.enum([...repairSteps, 'cancelled']), amount: amount.nullable(), date: z.iso.date('Choose the day.').refine((d) => d <= lastVisitDay(), 'Choose a day in the next 12 months.').nullable().default(null), time: z.string().trim().max(20).nullable().default(null) })
    .refine((r) => r.status !== 'waiting_approval' || r.amount !== null, { path: ['amount'], message: 'Enter the price first.' }),
  z.object({ type: z.literal('trade_in'), number: z.string(), status: z.enum([...tradeInSteps, 'declined', 'cancelled']), amount: amount.nullable() })
    // Nobody can say yes to an offer without knowing it.
    .refine((t) => t.status !== 'offered' || t.amount !== null, { path: ['amount'], message: 'Enter your offer first.' }),
  z.object({ type: z.literal('message_read'), id, read: z.boolean() }),
  z.object({ type: z.literal('message_delete'), id }),
  z.object({ type: z.literal('alert_done'), id }),
  z.object({ type: z.literal('notice_again'), id }),
  z.object({ type: z.literal('notice_done'), id }),
  // A price of null takes the line off the list.
  z.object({ type: z.literal('repair_price'), model: z.string().trim().min(2, 'Enter the model.').max(60), service: z.enum(repairs.map((r) => r.slug)), price: amount.nullable(), minutes: z.number().int().min(1).max(10_000).nullable() }),
  z.object({ type: z.literal('trade_in_value'), model: z.string().trim().min(2, 'Enter the model.').max(60), storage: z.string().trim().min(2, 'Enter the storage.').max(20), value: amount.nullable() }),
  // One that is there already is changed box by box. Whatever is left out stays, so two quick changes never undo each other.
  z.object({ type: z.literal('zone'), id: id.nullable(), name_en: z.string().trim().min(2, 'Enter the area.').max(60).optional(), fee: amount.optional(), eta_en: z.string().trim().max(60, 'Keep this under 60 characters.').optional(), active: z.boolean().optional() })
    .refine((z) => z.id !== null || (z.name_en !== undefined && z.fee !== undefined), 'Enter the area and what it costs.'),
  z.object({ type: z.literal('zone_delete'), id }),
  z.object({ type: z.literal('free_delivery'), over: amount }),
  // Without a last day the timer goes away and the prices stay.
  z.object({ type: z.literal('sale'), title: field.text(60), until: z.iso.date('Choose the last day.').nullable() }),
  z.object({ type: z.literal('sale_end') }),
  z.object({
    type: z.literal('promo'), id: id.nullable(),
    code: z.string().transform((v) => v.replace(/\s+/g, '').toUpperCase()).pipe(z.string().regex(/^[A-Z0-9_-]{3,30}$/, 'Use 3 to 30 letters and numbers for the code.')),
    kind: z.enum(['percent', 'fixed']), value: z.number('Enter how much comes off.').gt(0, 'Enter how much comes off.').max(100_000), min_subtotal: amount,
    max_uses: z.number().int().min(1).max(1_000_000).nullable(), until: z.iso.date('Choose a date.').nullable(), active: z.boolean(), first_only: z.boolean().default(false),
  }),
  z.object({ type: z.literal('promo_delete'), id }),
  z.object({
    type: z.literal('gift_card'), on: z.boolean(), smallest: amount,
    // The first gift is for any six orders. The others need more.
    gifts: z.array(z.object({ from: amount, gift: field.text(80) })).min(1).max(5),
  }),
  z.object({ type: z.literal('gift_given'), key: field.key, phone: z.string().trim().min(6).max(30) }),
  z.object({ type: z.literal('gift_undo'), id }),
  z.object({ type: z.literal('category'), id: id.nullable(), name_en: z.string().trim().min(2, 'Enter a name.').max(60).optional(), sort_order: z.number().int().min(0).max(1000).optional(), active: z.boolean().optional() })
    .refine((c) => c.id !== null || c.name_en !== undefined, 'Enter a name.'),
  z.object({ type: z.literal('category_delete'), id }),
  z.object({ type: z.literal('product'), id: id.nullable(), product }),
  z.object({ type: z.literal('product_delete'), id }),
  z.object({ type: z.literal('product_archive'), id, on: z.boolean() }),
  z.object({ type: z.literal('wish_done'), id }),
  // One line for everybody who opens the desk. Empty takes it away.
  z.object({ type: z.literal('team_note'), text: field.text(200) }),
  z.object({ type: z.literal('customer_note'), phone: z.string().trim().min(6).max(30), note: field.text(1000), tags: z.array(z.string().trim().min(1).max(30, 'Keep a tag under 30 characters.')).max(6, 'Six tags at most.').default([]) }),
  z.object({ type: z.literal('customer_erase'), phone: z.string().trim().min(6).max(30) }),
  z.object({ type: z.literal('month_goal'), amount: z.number('Enter a number.').min(0).max(100_000_000, 'That is too much.') }),
  z.object({ type: z.literal('day_report'), at: z.string().regex(/^(\d{2}:\d{2})?$/) }),
  z.object({ type: z.literal('barcode'), product_id: id, code: barcode, ...piece }),
  z.object({
    type: z.literal('settings'),
    // Each page of the settings sends its own boxes. Whatever is left out stays as it is.
    whatsapp: z.string().max(30).transform(fullNumber).refine((v) => !v || /^\d{10,15}$/.test(v), 'Enter a mobile number, like 70 123 456.').optional(),
    phoneDisplay: z.union([z.literal(''), field.anyPhone]).optional(), email: z.union([z.literal(''), z.email('Check the email address.')]).optional(),
    addressEn: words(300), mapsUrl: link.optional(), hoursEn: words(300), instagram: link.optional(), facebook: link.optional(), tiktok: link.optional(),
    announcementEnabled: z.boolean().optional(), announcementEn: words(140), announcementFrom: dayOrNone.optional(), announcementUntil: dayOrNone.optional(),
    searchWords: z.string().trim().max(3000, 'Keep this under 3000 characters.').refine((v) => v.split('\n').every((l) => !l.trim() || lessons(l).length > 0), 'Write each line like this: what they type = what you call it.').optional(),
    aboutEn: words(2000), aboutTeam: words(600), companyLine: words(160), saleTerms: words(6000),
    aboutPhotos: z.array(z.object({ url: photo, alt: field.text(100) })).max(MOST_ABOUT).optional(),
    daysOff: z.array(z.object({ on: z.iso.date('Choose the day.'), why: field.text(40) })).max(MOST_DAYS_OFF, 'That is a lot of days. Take out the ones that are over.').optional(),
    brands: z.string().trim().transform((v) => brandsFrom(v)).refine((v) => v.length <= 30, 'Keep it to 30 names.').refine((v) => v.every((n) => n.length <= 30), 'Write one name on each line, or put commas between them.').transform((v) => v.join('\n')).optional(),
    warrantyNew: words(400), warrantyUsed: words(400), warrantyRepair: words(400), returns: words(400), usedChecksHow: words(1000), accountsOn: z.boolean().optional(),
    warrantyMonthsNew: months, warrantyMonthsUsed: months, warrantyMonthsRepair: months, callOver: amount.optional(), reviewUrl: link.optional(),
    whishNumber: z.union([z.literal(''), field.anyPhone]).optional(), omtDetails: words(300),
    usedChecks: z.string().trim().transform((v) => [...new Set(v.split('\n').map((l) => l.trim()).filter(Boolean))]).refine((v) => v.length <= 40, 'Keep it to 40 lines.').refine((v) => v.every((l) => l.length <= 100), 'Keep every line under 100 characters.').transform((v) => v.join('\n')).optional(),
  }),
  // The home page: what stands in the banner, with which photo and words, and what stands first in a row. Prices and stock always come from the product.
  z.object({
    type: z.literal('home_banner'),
    slides: z.array(z.object({
      // One made by hand has a number below zero, and says which product its button opens.
      id: id.refine((n) => n !== 0 && n > -1000, 'Refresh the page and try again.'), to: id.refine((n) => n >= 0, 'Refresh the page and try again.').default(0), url: z.union([z.literal(''), photo]), free: z.boolean(), row: z.union([z.literal(0), z.literal(1), z.literal(3)]),
      word: field.text(WORD), title: field.text(TITLE), text: field.text(LINE), from: dayOrNone.default(''), until: dayOrNone.default(''),
    })).max(MOST_SLIDES, `The banner shows ${MOST_SLIDES} at most.`),
  }),
  // Which parts the home page has, and in which order.
  z.object({ type: z.literal('home_parts'), parts: z.array(z.object({ key: z.enum(homeParts.map((p) => p.key)), on: z.boolean() })).max(20) }),
  // Only the owner of the answers writes them. What has no answer is not kept.
  z.object({
    type: z.literal('answers'),
    answers: z.array(z.object({
      id: z.string().regex(/^[a-z0-9-]{2,40}$/), topic: z.enum(topics.map((t) => t.slug)), q: z.string().trim().min(5, 'Write the question.').max(QUESTION, `Keep the question under ${QUESTION} characters.`),
      a: z.string().trim().min(2, 'Write the answer.').max(ANSWER, `Keep the answer under ${ANSWER} characters.`), home: z.boolean().default(false),
    })).max(MOST_ANSWERS, `The site has room for ${MOST_ANSWERS} answers.`).refine((list) => list.filter((x) => x.home).length <= MOST_HOME, `The home page has room for ${MOST_HOME} of them.`),
  }),
  z.object({ type: z.literal('home_row'), row: z.enum(['deals', 'today', 'phones']), ids: z.array(id).max(20) })
    .refine((r) => r.ids.length <= places[r.row], 'There is no room for more here.'),
  // Only what a customer really wrote, and only with their yes. The desk says so next to the form.
  z.object({
    type: z.literal('reviews'),
    reviews: z.array(z.object({
      name: z.string().trim().min(1, 'Write the name of the customer.').max(60), stars: z.number().int().min(1).max(5), words: z.string().trim().min(3, 'Write what they said.').max(WORDS, `Keep it to ${WORDS} letters.`), about: field.text(40),
    })).max(MOST_REVIEWS, `The home page shows ${MOST_REVIEWS} reviews at most.`),
  }),
  z.object({
    type: z.literal('account'), id: id.nullable(), email: z.email('Check the email address.').max(200), name: field.text(80), role: z.enum(['owner', 'staff']), active: z.boolean(),
    password: z.union([z.literal(''), newPassword]), /** For somebody who lost the phone with their codes. */ second_off: z.boolean().default(false),
  }),
]);

/** Changes that no page of the shop shows. */
const quiet = new Set(['wish_done', 'team_note', 'customer_note', 'customer_erase', 'month_goal', 'day_report', 'about', 'order_not_home', 'order_note', 'order_details', 'order_delete', 'order_price', 'repair', 'trade_in', 'message_read', 'message_delete', 'alert_done', 'notice_again', 'notice_done', 'account', 'promo', 'promo_delete', 'barcode', 'gift_given', 'gift_undo']);

export const slugify = (name: string) => name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);

/** The film of a product, when somebody changed it. */
export const saveFilm = async (id: number, video_url?: string | null) => { if (video_url !== undefined) await update(`products?id=eq.${id}`, { video_url }); };

/** An address nobody else has. It stays the same when the name changes, so shared links keep working. A product and a part of the shop both live under /shop/, so neither may take the name of the other. */
export async function newSlug(table: 'products' | 'categories', name: string) {
  const base = slugify(name) || table.slice(0, 4);
  const taken = (await Promise.all(['products', 'categories'].map((t) => select<{ slug: string }>(`${t}?select=slug&slug=eq.${base}`)))).flat();
  return taken.length || isTaken(base) ? `${base}-${crypto.randomUUID().slice(0, 4)}` : base;
}

/** Saves something new under such an address. When somebody else takes it in the same moment, this one gets another. */
export async function withSlug<T>(table: 'products' | 'categories', name: string, save: (slug: string) => Promise<T>): Promise<T> {
  const slug = await newSlug(table, name);
  try {
    return await save(slug);
  } catch (error) {
    // 23505 is the database's word for "there is one like this already".
    if (!(error instanceof DbError) || !error.detail.includes('23505') || !error.detail.includes('(slug)')) throw error;
    return save(`${slug.slice(0, 75)}-${crypto.randomUUID().slice(0, 8)}`);
  }
}

const putSettings = (settings: Record<string, unknown>) =>
  upsert('settings', 'key', Object.entries(settings).filter(([, value]) => value !== undefined).map(([key, value]) => ({ key, value, updated_at: new Date().toISOString() })));

export const POST = endpoint('LIMIT_STAFF', async (ctx) => {
  const staff = await requireStaff(ctx);
  // A phone in many colours and sizes is a long form.
  const c = await body(ctx.request, change, 60_000);
  const by = staff.name || `staff ${staff.id}`;
  /** Changes one row, or says that it is gone. */
  const edit = async (query: string, patch: Record<string, unknown>) => {
    if (!(await update(query, patch)).length) throw new DbError('not_found', '', 404);
  };
  /** Saves settings, and writes down what they said before. */
  const saveSettings = async (settings: Record<string, unknown>) => {
    const keys = Object.keys(settings).filter((key) => settings[key] !== undefined);
    if (!keys.length) return;
    const before = new Map((await select<SettingRow>(`settings?select=key,value&key=in.(${keys})`)).map((r) => [r.key, r.value]));
    await putSettings(settings);
    const said = settingsSaid(before, settings);
    if (said) note(ctx, staff, 'Settings', said.about, said.was);
  };
  const where = rowOf(c), row = where ? (await select<Record<string, unknown>>(where))[0] : undefined;
  switch (c.type) {
    case 'order':
      await rpc('staff_set_order_status', { p_number: c.number, p_status: c.status, p_by: by });
      if (c.status === 'cancelled' && c.reason) await edit(`orders?number=eq.${encodeURIComponent(c.number)}&status=eq.cancelled`, { cancel_reason: c.reason });
      break;
    case 'order_not_home':
      await rpc('staff_not_home', { p_number: c.number, p_by: by });
      break;
    case 'order_return': {
      const { type: _type, ...p } = c;
      await rpc('staff_return_item', { p: { ...p, by } });
      break;
    }
    case 'about': {
      const { type: _type, kind, number, asked, ...given } = c, table = { order: 'orders', repair: 'repair_bookings', trade_in: 'trade_in_requests' }[kind];
      const own = { order: ['expected', 'courier_url', 'pay_how', 'paid_on', 'cancel_reason', 'responsible', 'remind_at', 'remind_text'], repair: ['pay_how', 'responsible', 'remind_at', 'remind_text', 'came_in'], trade_in: ['responsible', 'remind_at', 'remind_text', 'offer_until'] }[kind];
      const patch: Record<string, unknown> = Object.fromEntries(Object.entries(given).filter(([name, value]) => own.includes(name) && value !== undefined));
      // Another time rings again.
      if ('remind_at' in patch) patch.reminded = false;
      if (asked && kind !== 'trade_in') patch.asked_at = new Date().toISOString();
      if (Object.keys(patch).length) await edit(`${table}?number=eq.${encodeURIComponent(number)}`, patch);
      break;
    }
    case 'order_note':
      await edit(`orders?number=eq.${encodeURIComponent(c.number)}`, { admin_note: c.note || null });
      break;
    case 'order_details': {
      // Only while it is on its way: what was delivered stays written down as it happened.
      const changed = await update(`orders?number=eq.${encodeURIComponent(c.number)}&status=in.(pending,confirmed,out_for_delivery)`, { customer_name: c.name, phone: c.phone, ...(c.city && { city: c.city }), ...(c.address && { address: c.address }), updated_at: new Date().toISOString() });
      if (!changed.length) throw new ApiError(409, 'closed', 'This order is finished, so it stays as it is.');
      break;
    }
    case 'order_delete':
      requireOwner(staff);
      // Only cancelled orders: their stock is already back, and a real sale must stay in the books.
      if (!(await remove(`orders?number=eq.${encodeURIComponent(c.number)}&status=eq.cancelled`)).length) throw new ApiError(409, 'not_cancelled', 'Only a cancelled order can be deleted.');
      break;
    case 'order_price':
      await rpc('staff_agree_price', { p_number: c.number, p_item: c.item, p_price: c.price });
      break;
    case 'repair':
      await rpc('staff_update_repair', { p_number: c.number, p_status: c.status, p_quote: c.amount, p_by: by, p_date: c.date, p_time: c.time });
      break;
    case 'trade_in':
      await rpc('staff_update_trade_in', { p_number: c.number, p_status: c.status, p_offer: c.amount, p_by: by });
      break;
    case 'message_read':
      await edit(`messages?id=eq.${c.id}`, { read: c.read });
      break;
    case 'message_delete':
      await remove(`messages?id=eq.${c.id}`);
      break;
    case 'alert_done':
      await edit(`stock_alerts?id=eq.${c.id}`, { notified: true });
      break;
    case 'notice_again':
      await edit(`notifications?id=eq.${c.id}&sent_at=is.null`, { next_attempt_at: new Date().toISOString(), attempts: 0 });
      await deliverNotifications();
      break;
    case 'notice_done':
      // Somebody read it here, so it does not have to arrive any more.
      await edit(`notifications?id=eq.${c.id}&sent_at=is.null`, { sent_at: new Date().toISOString() });
      break;
    case 'repair_price':
      if (c.price === null) await remove(`repair_prices?model=eq.${encodeURIComponent(c.model)}&service=eq.${c.service}`);
      else await upsert('repair_prices', 'model,service', { model: c.model, service: c.service, price: c.price, minutes: c.minutes });
      break;
    case 'trade_in_value':
      if (c.value === null) await remove(`trade_in_values?model=eq.${encodeURIComponent(c.model)}&storage=eq.${encodeURIComponent(c.storage)}`);
      else await upsert('trade_in_values', 'model,storage', { model: c.model, storage: c.storage, value: c.value });
      break;
    case 'zone': {
      const { name_en, fee, eta_en, active } = c, zone = { name_en, fee, eta_en, active };
      if (c.id === null) await insert('delivery_zones', zone);
      else await edit(`delivery_zones?id=eq.${c.id}`, zone);
      break;
    }
    case 'zone_delete':
      await remove(`delivery_zones?id=eq.${c.id}`);
      break;
    case 'free_delivery':
      await saveSettings({ freeDeliveryOver: c.over });
      break;
    case 'sale':
      await rpc('staff_set_sale', { p_title: c.title, p_until: c.until });
      break;
    case 'sale_end':
      await rpc('end_sale', { p_now: true });
      break;
    case 'promo': {
      if (c.kind === 'percent' && c.value > 100) throw new ApiError(422, 'check_fields', 'A percentage cannot be more than 100.', { value: 'A percentage cannot be more than 100.' });
      const promo = { code: c.code, type: c.kind, value: c.value, min_subtotal: c.min_subtotal, max_uses: c.max_uses, expires_at: c.until && `${c.until} 23:59:59 Asia/Beirut`, active: c.active, first_only: c.first_only };
      const [same] = await select<{ id: number }>(`promo_codes?select=id&code=ilike.${c.code.replace(/_/g, '\\_')}&id=neq.${c.id ?? 0}`);
      if (same) throw new ApiError(409, 'taken', 'You already have that code.', { code: 'You already have that code.' });
      if (c.id === null) await insert('promo_codes', promo);
      else await edit(`promo_codes?id=eq.${c.id}`, promo);
      break;
    }
    case 'promo_delete':
      await remove(`promo_codes?id=eq.${c.id}`);
      break;
    case 'category': {
      const { name_en, sort_order, active } = c, category = { name_en, sort_order, active };
      if (c.id === null && name_en) {
        // Two with the same name would split what belongs together. This also makes it safe to send it again.
        const there = (await select<{ id: number; name_en: string; active: boolean }>('categories?select=id,name_en,active')).find((x) => x.name_en.trim().toLowerCase() === name_en.toLowerCase());
        // One that was hidden shows again, or its products would not be found under it.
        if (there && active && !there.active) await edit(`categories?id=eq.${there.id}`, { active: true });
        const [made] = there ? [there] : await withSlug('categories', name_en, (slug) => insert<{ id: number }>('categories', { ...category, slug }));
        await clearPages(ctx);
        return { ok: true, id: made.id };
      }
      await edit(`categories?id=eq.${c.id}`, category);
      break;
    }
    case 'category_delete':
      await remove(`categories?id=eq.${c.id}`);
      break;
    case 'product': {
      const { cost_price, video_url, ...rest } = c.product;
      const p = staff.role === 'owner' && cost_price !== undefined ? { ...rest, cost_price } : rest;
      const put = (more: object) => rpc<number>('staff_save_product', { p_id: c.id, p: { ...p, ...more }, p_by: by });
      const saved = await (c.id === null ? withSlug('products', p.name_en, (slug) => put({ slug })) : put({}));
      await saveFilm(saved, video_url);
      await clearPages(ctx);
      return { ok: true, id: saved };
    }
    case 'barcode':
      await rpc('save_codes', { p_id: c.product_id, p_codes: [{ code: c.code, storage: c.storage, color: c.color }], p_all: false });
      break;
    case 'product_archive':
      // Only what is gone: pieces in a box that nobody sees would be lost.
      if (!(await update(`products?id=eq.${c.id}${c.on ? '&stock=eq.0' : ''}`, { archived_at: c.on ? new Date().toISOString() : null, ...(c.on && { active: false, shows_from: null }), updated_at: new Date().toISOString() })).length) throw new ApiError(409, 'still_there', 'There are pieces of it in stock. Sell them or count them first.');
      break;
    case 'team_note':
      // An empty one means there is none: a setting always holds something.
      await putSettings({ teamNote: { text: c.text, by: staff.name, at: new Date().toISOString() } });
      break;
    case 'customer_note':
      await rpc('staff_note_customer', { p_phone: c.phone, p_note: c.note, p_tags: [...new Set(c.tags)], p_by: by });
      break;
    case 'customer_erase': {
      requireOwner(staff);
      const gone = await rpc<{ orders: number; repairs: number; trades: number }>('erase_customer', { p_phone: c.phone });
      // Never who: that is what was forgotten.
      note(ctx, staff, 'Forgot a customer who asked for it', [[gone.orders, 'orders'], [gone.repairs, 'repairs'], [gone.trades, 'trade-ins']].filter(([n]) => n).map(([n, what]) => `${n} ${what}`).join(', '));
      return gone;
    }
    case 'month_goal':
      requireOwner(staff);
      await saveSettings({ monthGoal: c.amount });
      break;
    case 'day_report':
      requireOwner(staff);
      await saveSettings({ dayReport: c.at });
      break;
    case 'wish_done':
      await edit(`wishes?id=eq.${c.id}`, { done_at: new Date().toISOString() });
      break;
    case 'product_delete':
      await remove(`products?id=eq.${c.id}`);
      break;
    case 'gift_card': {
      const wrong: Record<string, string> = {};
      const gifts = c.gifts.map((g, i) => ({ ...g, from: i ? g.from : 0 }));
      gifts.forEach((g, i) => {
        if (!g.gift && (i || c.on)) wrong[`gift${i}`] = 'Say what they get.';
        if (i && g.gift && !g.from) wrong[`from${i}`] = 'From how much on?';
        else if (i && gifts.some((x, n) => n < i && x.from === g.from)) wrong[`from${i}`] = 'Two gifts cannot start at the same amount.';
      });
      if (Object.keys(wrong).length) throw new ApiError(422, 'check_fields', Object.values(wrong)[0], wrong);
      await saveSettings({ giftCard: { on: c.on, smallest: c.smallest, gifts: gifts.filter((g) => g.gift).sort((a, b) => a.from - b.from) } });
      break;
    }
    case 'gift_given':
      await rpc('staff_give_gift', { p_key: c.key, p_phone: c.phone, p_by: by });
      break;
    case 'gift_undo':
      if (!(await remove(`gifts?id=eq.${c.id}`)).length) throw new DbError('not_found', '', 404);
      break;
    case 'home_banner':
      await saveSettings({ homeBanner: c.slides });
      break;
    case 'home_row':
      await saveSettings({ [{ deals: 'homeDeals', today: 'homeToday', phones: 'homePhones' }[c.row]]: c.ids });
      break;
    case 'reviews':
      await saveSettings({ reviews: c.reviews });
      break;
    case 'home_parts':
      await saveSettings({ homeParts: c.parts });
      break;
    case 'answers':
      await saveSettings({ answers: c.answers });
      break;
    case 'settings': {
      const { type: _type, ...settings } = c;
      await saveSettings(settings);
      break;
    }
    case 'account': {
      requireOwner(staff);
      if (c.id === null && !c.password) throw new ApiError(422, 'check_fields', 'Choose a password for them.', { password: 'Choose a password for them.' });
      if (c.password && await isLeaked(c.password)) throw new ApiError(422, 'check_fields', LEAKED, { password: LEAKED });
      const { type: _type, ...account } = c;
      await rpc('staff_save_account', { p_by: staff.id, p: account });
      break;
    }
  }
  const said = saidOf(c, row);
  if (said) note(ctx, staff, said.what, said.about, said.was);
  if (!quiet.has(c.type)) await clearPages(ctx);
  return { ok: true };
});
