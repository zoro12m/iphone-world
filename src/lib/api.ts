import { env } from './env';
import type { APIContext } from 'astro';
import { z } from 'zod';
import { phoneProblem, tidyPhone } from './phone';
import { DbError } from './supabase';

export const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
  });

/** What the customer reads when something goes wrong: what happened, then what to do. */
const messages: Record<string, string> = {
  empty_bag: 'Your bag is empty. Add something first.',
  product_gone: 'An item in your bag is no longer sold. Remove it and try again.',
  bad_quantity: 'You can order between 1 and 10 of each item.',
  choose_storage: 'Choose a storage size for %s.',
  choose_color: 'Choose a colour for %s.',
  out_of_stock: 'There are not enough left of %s. Nothing was ordered. Change your bag and try again.',
  price_changed: 'The total is now $%s, because a price changed. Nothing was ordered. Look at your bag, then place the order again.',
  zone_gone: 'That delivery area is not available any more. Choose another one.',
  promo_invalid: 'That code is not valid or has expired.',
  promo_over: 'That code has ended.',
  promo_soon: 'That code does not count yet.',
  promo_used: 'That code was used up.',
  promo_first: 'That code is only for a first order.',
  promo_minimum: 'That code needs an order of at least $%s.',
  prices_changed: 'Somebody changed one of these prices just now, so nothing was saved. Look at the new prices and try again.',
  sale_day_past: 'That day is already over. Choose today or a later day.',
  not_configured: 'This is a preview, so nothing was sent.',
  // The answer can get lost after the work was done, so this never says that nothing was sent.
  unreachable: 'The shop system did not answer. Wait a minute, then try again.',
  upload_failed: 'The photo did not upload. Try again.',
  not_found: 'We could not find that. Refresh and try again.',
  no_match: 'Nothing matches that reference and phone number. Check both and try again.',
  answer_late: 'This has changed since you opened the page, so nothing was done. Look at it again, or call us.',
  too_many_open: 'You have five orders that we have not confirmed yet. We call you about them first. Write to us if you need something else.',
  already_cancelled: 'This order was cancelled, so its status cannot change.',
  owner_only: 'Only the owner can do that.',
  not_that_many: 'You only have %s in stock.',
  bad_amount: 'Enter how many.',
  bad_price: 'Enter the price you agreed.',
  choose_visit_day: 'Choose the day of the visit first.',
  choose_piece: 'Choose which colour and size first.',
  code_taken: 'Another product has that short code. Choose another one.',
  barcode_taken: 'That barcode is on another product already. Take it off there first.',
  // About phones of the shop's own ledger. A customer only ever reads the first one.
  look_first: 'We could not check whether %s is still here. Nothing was ordered. Try again in a few minutes.',
  still_in_ledger: 'That phone is still in your ledger. Sell it there, and it leaves the shop by itself.',
  phone_gone: 'That phone is not in your ledger any more.',
  phone_in_shop: 'That phone is in the shop already. Reload the page to see it.',
  phone_ordered: 'Somebody ordered this phone on the site. Cancel the order first.',
  none_counted: 'All the pieces of that size and colour belong to other phones already. Add this one as one more.',
  ledger_not_allowed: 'Your ledger does not let the website ask for that. Tick it for the website under Employee management.',
  // Buying stock.
  day_ahead: 'That day is still to come. Choose today or an earlier one.',
  bad_amount_paid: 'Enter how much you paid.',
  paid_too_much: 'There is only $%s to pay.',
  choose_supplier: 'Write down who you still owe the money to.',
  too_many_imeis: 'There are more IMEI numbers than phones. Check the numbers.',
  pieces_sold: 'Some pieces of %s are not on the shelf any more, so this purchase cannot be undone. Correct the number under Products.',
  card_not_full: 'That gift card is not full any more. Reload the page to see how it is.',
  // Changing an order, and what comes back of it.
  order_changed: 'Somebody changed this order just now, so nothing was saved. Look at it again.',
  order_closed: 'This order is finished, so it stays as it is.',
  order_empty: 'An order needs at least one thing. Cancel it if they want nothing any more.',
  not_delivered: 'Only what was delivered can come back. Change or cancel the order instead.',
  too_many_back: 'There are only %s of them left to take back.',
  too_much_back: 'They paid $%s for it, so you cannot give back more.',
  say_more: 'Write a few words more, so we know what is wrong.',
  too_many_messages: 'We have your messages and answer as soon as we can. If it cannot wait, call us.',
  customer_open: 'Something of this customer is still open. Finish or cancel it first, then you can forget them.',
  own_account: 'You cannot switch off your own account or stop being the owner. Ask another owner.',
  email_taken: 'Someone already uses that email.',
  short_password: 'Use at least 8 characters for the password.',
  long_password: 'That password is too long.',
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}

type Limiter = 'LIMIT_WRITES' | 'LIMIT_LOOKUPS' | 'LIMIT_STAFF';

/** Wraps an endpoint with rate limiting, same-origin checks and one place for errors. */
export function endpoint(limiter: Limiter, handler: (ctx: APIContext) => Promise<unknown>) {
  return async (ctx: APIContext): Promise<Response> => {
    const { request, url } = ctx;
    try {
      const origin = request.headers.get('Origin');
      if (request.method !== 'GET' && origin && !(URL.canParse(origin) && new URL(origin).host === url.host)) {
        throw new ApiError(403, 'wrong_origin', 'This form can only be sent from our own site.');
      }
      const visitor = request.headers.get('CF-Connecting-IP') ?? 'local';
      const allowed = await env[limiter]?.limit({ key: `${url.pathname}:${visitor}` });
      if (allowed && !allowed.success) {
        throw new ApiError(429, 'slow_down', 'Too many tries. Wait a minute, then try again.');
      }
      const result = await handler(ctx);
      return result instanceof Response ? result : json(result);
    } catch (error) {
      if (error instanceof ApiError) return json({ error: error.code, message: error.message, fields: error.fields }, error.status);
      // Why a code does not count: it has ended, it is used up. The bag only has to know that it does not.
      if (error instanceof DbError && error.reason === 'promo_invalid') return json({ error: 'promo_invalid', message: messages[`promo_${error.detail}`] ?? messages.promo_invalid }, error.status);
      if (error instanceof DbError && messages[error.reason] && error.reason !== 'unreachable') {
        // `about` says which product or size, so the bag can point at the right line.
        return json({ error: error.reason, about: error.detail || undefined, message: messages[error.reason].replace('%s', error.detail || 'this item') }, error.status);
      }
      // Structured, so Workers Logs can search and alert on it. Never includes the request body.
      console.error(JSON.stringify({ event: 'api_error', path: url.pathname, error: String(error), detail: (error as DbError).detail }));
      if ((error as DbError).reason === 'unreachable') return json({ error: 'unreachable', message: messages.unreachable }, 503);
      return json({ error: 'server_error', message: 'Something went wrong on our side. Try again in a minute.' }, 500);
    }
  };
}

// A field without a sentence of its own gets a plain one, not the one of the library.
z.config({
  customError: (issue) => {
    if (issue.code === 'too_big') return issue.origin === 'string' ? `Keep this under ${issue.maximum} characters.` : issue.origin === 'array' ? 'That is too many.' : 'That is too much.';
    if (issue.code === 'too_small') return issue.origin === 'number' || issue.origin === 'int' ? 'That is too little.' : 'Fill this in.';
    return 'Check the form and try again.';
  },
});

/** Half a sign of an emoji and the zero sign come from broken keyboards and copying. The database cannot keep them, so they fall away. */
const clean = (_key: string, value: unknown) => (typeof value === 'string' ? value.toWellFormed().replaceAll('\0', '') : value);

export async function body<T extends z.ZodType>(request: Request, schema: T, most = 20_000): Promise<z.infer<T>> {
  if (!request.headers.get('Content-Type')?.includes('application/json')) {
    throw new ApiError(415, 'json_only', 'Send this as JSON.');
  }
  const text = await request.text();
  if (text.length > most) throw new ApiError(413, 'too_large', 'That is too long to send.');
  let data: unknown;
  try {
    data = JSON.parse(text, clean);
  } catch {
    throw new ApiError(400, 'bad_json', 'That did not arrive in one piece. Try again.');
  }
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0] ?? 'form')] ??= issue.message;
    throw new ApiError(422, 'check_fields', Object.values(fields)[0] ?? 'Check the form and try again.', fields);
  }
  return parsed.data;
}

// ---------------------------------------------------------------- shared fields

export const field = {
  key: z.uuid('Refresh the page and try again.'),
  /** The number of a row. The database has no larger ones. */
  id: z.int32('Refresh the page and try again.'),
  name: z.string().trim().min(2, 'Enter your name.').max(80, 'That name is too long.'),
  /** A number the shop can call. It is kept with digits everybody can read. */
  phone: z.string().max(40, 'That phone number is too long.').transform(tidyPhone).superRefine((v, ctx) => {
    const wrong = v.length > 24 ? 'That phone number is too long.' : phoneProblem(v);
    if (wrong) ctx.addIssue({ code: 'custom', message: wrong });
  }),
  /** The number of an order that is already there, however it was written then: only to look it up, or as the shop shows its own. */
  anyPhone: z.string().transform(tidyPhone).pipe(z.string().max(24, 'That phone number is too long.')
    .refine((v) => /^[+\d(][\d\s()+-]*$/.test(v) && v.replace(/\D/g, '').length >= 7, 'Enter the phone number you gave us.')),
  email: z.union([z.literal(''), z.email('Check the email address.')]).default(''),
  text: (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`).default(''),
};
