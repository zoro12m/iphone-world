/**
 * The whole trial: the shop's own Worker as it is built for Cloudflare, on a Postgres inside the page with the shop's own migrations, and the
 * made-up ledger. Nothing here can reach the internet: `fetch` only knows the made-up addresses.
 */
import './globals.js';
import worker from 'shop-worker';
import { accounts, answer } from './accounts.js';
import { ledger } from './ledger.js';
import { pictures } from './pictures.js';
import { dataApi } from './rest.js';
import { OWNER, PASSWORD, seed, STAFF } from './seed.js';

export const DB = 'https://database.trial', LEDGER = 'https://ledger.trial';
const google = /^(identitytoolkit|securetoken|firestore)\.googleapis\.com$/;

export async function start({ db, origin, base = '/', tell = () => {}, addressOf = null, stored = async () => {} }) {
  /** What is remembered beside the shop's own database: logins, mails nobody opened yet, and who is signed in to the desk. */
  const keep = { customers: [], logins: [], mails: [], cookies: {}, async save() { const { save: _, ...all } = keep; await db.query("insert into trial.kept (id, data) values (1, $1::json) on conflict (id) do update set data = excluded.data", [JSON.stringify(all)]); } };
  Object.assign(keep, (await db.query('select data from trial.kept where id = 1')).rows[0]?.data);
  const rest = dataApi(db), people = accounts(db, keep), book = ledger(db, keep, tell);
  await book.load();
  /** Photos of products: a page can only show them from an address of its own. */
  const photos = new Map();
  const show = (path, type, bytes) => {
    if (!addressOf) return;
    const at = addressOf(new Blob([bytes], { type }));
    if (path.startsWith('film/')) return void photos.set(`/video/${path.slice(5)}`, at);
    // As the desk saves it, and as the shop shows it. A form that comes back gets the first one.
    photos.set(`${DB}/storage/v1/object/public/${path}`, at).set(path.replace(/^products\/products\//, '/img/'), at);
  };
  /** Films of products, which lie in Cloudflare KV in the real shop. Here they lie next to the photos, and show from an address of their own too. */
  const films = {
    async put(name, bytes, { metadata }) {
      const type = name.endsWith('.jpg') ? 'image/jpeg' : 'video/mp4';
      await db.query('insert into trial.files (path, type, bytes) values ($1, $2, $3) on conflict (path) do update set bytes = excluded.bytes', [`${name}?${metadata.at}`, type, bytes]);
      show(name, type, bytes);
    },
    async list() { return { keys: (await db.query("select path, length(bytes) as bytes from trial.files where path like 'film/%'")).rows.map((f) => { const [name, at] = f.path.split('?'); return { name, metadata: { bytes: Number(f.bytes), at: Number(at) } }; }), list_complete: true }; },
    async delete(name) { await db.query("delete from trial.files where split_part(path, '?', 1) = $1", [name]); },
    async get(name) { const [f] = (await db.query("select bytes from trial.files where split_part(path, '?', 1) = $1", [name])).rows; return f ? new Response(f.bytes).body : null; },
  };
  for (const f of (await db.query('select path, type, bytes from trial.files')).rows) show(f.path.split('?')[0], f.type, f.bytes);

  const images = pictures(base);
  globalThis.trialEnv = {
    SUPABASE_URL: DB, SUPABASE_SECRET_KEY: 'made-up', SUPABASE_PUBLISHABLE_KEY: 'made-up', STAFF_SESSION_SECRET: 'only-for-the-trial-only-for-the-trial', LEDGER_URL: LEDGER,
    ASSETS: { fetch: async () => new Response(null, { status: 404 }) }, IMAGES: images, FILMS: films,
  };

  /** Every address outside the shop. */
  async function outside(url, method, headers, body) {
    const text = () => (body instanceof Uint8Array ? new TextDecoder().decode(body) : body ?? '');
    if (url.origin === DB) {
      if (url.pathname.startsWith('/rest/v1/')) return rest({ method, path: url.pathname.slice(9), query: url.searchParams, body: text(), prefer: headers.get('Prefer') ?? '' }).then((r) => answer(r.status, r.body));
      if (url.pathname.startsWith('/auth/v1/')) return people(url.pathname.slice(9), headers, text());
      if (url.pathname.startsWith('/storage/v1/object/') && method === 'POST') {
        const path = url.pathname.slice(19), type = headers.get('Content-Type') ?? 'image/webp', bytes = body instanceof Uint8Array ? body : new TextEncoder().encode(body);
        await db.query('insert into trial.files (path, type, bytes) values ($1, $2, $3) on conflict (path) do update set bytes = excluded.bytes', [path, type, bytes]);
        show(path, type, bytes);
        return answer(200, { Key: path });
      }
    }
    if (url.origin === LEDGER || google.test(url.hostname)) return book.web(url, headers, text());
    return answer(503, { message: 'The trial does not reach the internet.' });
  }
  globalThis.fetch = async (input, init = {}) => {
    const request = input instanceof Request ? input : null, url = new URL(request?.url ?? input);
    let body = init.body ?? (request ? new Uint8Array(await request.arrayBuffer()) : undefined);
    if (body instanceof ArrayBuffer || ArrayBuffer.isView(body)) body = new Uint8Array(body.buffer ?? body);
    const r = await outside(url, (init.method ?? request?.method ?? 'GET').toUpperCase(), new Headers(init.headers ?? request?.headers), body);
    return new Response(r.body, { status: r.status, headers: { 'Content-Type': r.type } });
  };

  const waiting = new Set();
  const ctx = { waitUntil(p) { const done = Promise.resolve(p).catch((e) => console.error(e)).finally(() => waiting.delete(done)); waiting.add(done); }, passThroughOnException() {} };
  /** Files of the shop lie beside the page here, not at the top of an address. */
  const there = (text) => { let t = text.replaceAll('/_astro/', `${base}site/parts/`).replace(/(["'`(\s,=]|&quot;|&#34;)\/(photos|cut)\//g, `$1${base}site/$2/`).replace(/="\/((?:icon|apple-touch-icon|share)[\w-]*\.(?:svg|png))"/g, `="${base}site/$1"`); for (const [at, shown] of photos) t = t.replaceAll(at, shown); return t; };
  const back = (text) => { let t = text.replaceAll(`${base}site/photos/`, '/photos/').replaceAll(`${base}site/cut/`, '/cut/'); for (const [at, shown] of photos) t = t.replaceAll(shown, at); return t; };

  /** One request of a page of the shop, or of a form in it. */
  async function http({ path, method = 'GET', headers = {}, body }) {
    const url = new URL(path, origin);
    if (url.origin !== origin) { const r = await outside(url, method, new Headers(headers), body); return { status: r.status, type: r.type, body: r.body }; }
    if (url.pathname === '/admin') images.load().catch((e) => console.warn('The photos wait:', e.message));
    const h = new Headers(headers);
    h.set('CF-Connecting-IP', '127.0.0.1');
    if (method !== 'GET') h.set('Origin', origin);
    const cookies = Object.entries(keep.cookies).filter(([, c]) => !c.until || c.until > Date.now());
    if (cookies.length) h.set('Cookie', cookies.map(([k, c]) => `${k}=${c.value}`).join('; '));
    const res = await worker.fetch(new Request(url, { method, headers: h, ...(body != null && method !== 'GET' && { body: typeof body === 'string' ? back(body) : body }) }), globalThis.trialEnv, ctx);
    if (url.pathname === '/api/staff/cutout' && res.status === 502) return { status: 502, type: 'application/json', body: JSON.stringify({ error: 'cutout_failed', message: `The background could not be taken away on this device. Tap Clear background to try again. If it stays, send a picture of this: ${images.trouble}` }) };
    const set = res.headers.getSetCookie?.() ?? [];
    for (const line of set) {
      const [, k, value] = /^([^=]+)=([^;]*)/.exec(line), age = /max-age=(-?\d+)/i.exec(line)?.[1], date = /expires=([^;]+)/i.exec(line)?.[1];
      const until = age ? Date.now() + age * 1000 : date ? Date.parse(date) : 0;
      if (!value || (until && until <= Date.now())) delete keep.cookies[k]; else keep.cookies[k] = { value, until };
    }
    if (set.length) await keep.save();
    const type = res.headers.get('Content-Type') ?? '', to = res.headers.get('Location');
    if (to && res.status >= 300 && res.status < 400) return { status: res.status, to: new URL(to, url).href.slice(origin.length) };
    const text = /^(text|application\/(json|xml))/.test(type);
    if (method !== 'GET' && res.status < 400) { await stored(); soon(); }
    return { status: res.status, type, body: text ? there(await res.text()) : new Uint8Array(await res.arrayBuffer()) };
  }

  /**
   * What Cloudflare does by itself every 15 minutes, and the desk once a minute: look at the ledger, send what is waiting and fetch the
   * answers. Here it follows every change at once, so nobody has to wait while trying things.
   */
  let timer, running = Promise.resolve();
  const together = () => (running = running.catch(() => {}).then(async () => {
    await Promise.all(waiting);
    await db.query("update public.ledger_link set tried_at = now() - interval '2 minutes'");
    // In life a sale waits two minutes, so somebody who tapped the wrong button can take it back before the ledger hears of it.
    await db.query("update public.ledger_requests set next_try_at = now() where status = 'new' and next_try_at > now()");
    await worker.scheduled();
    // The desk asks the counters of the database whether something is new. They may come seconds late, and here it asks only once.
    await db.query('select pg_stat_force_next_flush()');
    // Only what is on the device counts as done, so closing the page the moment something shows up loses nothing.
    await stored();
    tell('shop');
  }));
  const soon = () => { clearTimeout(timer); timer = setTimeout(() => together().catch((e) => console.error(e)), 700); };

  return {
    http, together, soon,
    async book(op, args) { const result = await book.call(op, args); if (op === 'commit') { await stored(); soon(); } return result; },
    mails: () => keep.mails,
    async addLogin(login) { keep.logins.push(login); await keep.save(); },
    /** The buttons that go in to the desk without typing: the owner, or an employee who sees no costs. */
    async comeIn(who) { return (await http({ path: '/api/staff/login', method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: who === 'staff' ? STAFF : OWNER, password: PASSWORD }) })).status; },
    /** What the two told each other, and which steps of the trial are done. The first ones came with it: see seed.js. */
    async news() {
      const [{ told }] = (await db.query(`select json_build_object('steps', json_build_object('look', exists (select 1 from public.site_counts where event in ('search', 'search_none')), 'mend', (select count(*) > 1 from public.repair_bookings),
          'answer', exists (select 1 from public.notifications where body like '%cancelled it on the site%' or body like 'Yes to %'), 'list', coalesce((select (select count(*) > 1 from public.products where id > (value ->> 'last')::bigint and not exists (select 1 from public.ledger_phones f where f.product_id = products.id)) from public.settings where key = 'trialPrices'), false),
          'many', coalesce((select (select sum(price) from public.products where id <= (value ->> 'last')::bigint) <> (value ->> 'sum')::numeric from public.settings where key = 'trialPrices'), false), 'banner', exists (select 1 from public.settings where key = 'homeBanner' and jsonb_array_length(value) > 0), 'buy', (select count(*) > 9 from public.orders), 'deliver', exists (select 1 from public.ledger_requests where kind = 'phoneSale' and order_id is not null), 'approve', exists (select 1 from public.ledger_requests where kind = 'phoneSale' and status = 'approved'),
          'stock', (select count(*) > 1 from public.purchases), 'scan', exists (select 1 from public.product_codes), 'gift', exists (select 1 from public.gifts), 'cut', exists (select 1 from public.products p, jsonb_array_elements(to_jsonb(p.images)) i where i ->> 'cut' = 'true'), 'film', exists (select 1 from public.products where video_url is not null), 'sell', exists (select 1 from public.ledger_phones p where gone_at is not null and not exists (select 1 from public.ledger_requests r where r.phone_id = p.id and r.status = 'approved')), 'add', (select count(*) > 11 from public.ledger_phones)),
        'talk', (select coalesce(json_agg(x order by x.at desc), '[]') from (
          select r.id::text, r.kind, r.status, r.amount, r.ref, r.receipt_no as receipt, p.name as phone, coalesce(r.answered_at, r.sent_at, r.created_at) as at from public.ledger_requests r left join public.ledger_phones p on p.id = r.phone_id
          union all select 'gone-' || p.id, 'gone', '', null, '', null, p.name, p.gone_at from public.ledger_phones p where gone_at is not null and not exists (select 1 from public.ledger_requests r where r.phone_id = p.id and r.status = 'approved')
          union all select 'came-' || p.id, 'came', '', null, '', null, p.name, p.first_seen from public.ledger_phones p where p.first_seen > (select min(first_seen) + interval '1 minute' from public.ledger_phones)
          order by at desc limit 12) x)) as told`)).rows;
      return told;
    },
    signOut: async () => { keep.cookies = {}; await keep.save(); },
  };
}
/** Beside the tables of the shop, never between them. */
export const tables = `create schema trial;
create table trial.docs (path text primary key, data json not null);
create table trial.kept (id int primary key, data json not null);
create table trial.files (path text primary key, type text not null, bytes bytea not null);`;
export { seed, OWNER, STAFF, PASSWORD };

/** A new trial: the shop's own migrations and example products, and then a few days of made-up business. */
export async function make(how, shop) {
  for (const { sql } of shop) await how.db.transaction((tx) => tx.exec(sql));
  await how.db.exec(tables);
  // What happens while it is being made is no news for anybody.
  let news = false;
  const trial = await start({ ...how, tell: (...what) => { if (news) how.tell?.(...what); } });
  await seed(trial, how.db);
  news = true;
  return trial;
}
