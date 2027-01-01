#!/usr/bin/env node
// Stands in for a Supabase project during local tests: the real Data API (PostgREST) behind
// /rest/v1, plus a small fake of the sign-in and storage endpoints the site uses.
import { execFileSync } from 'node:child_process';
import { createHash, createHmac, randomUUID } from 'node:crypto';
import { createServer } from 'node:http';

const REST = 'http://127.0.0.1:54421';
const b64 = (v) => Buffer.from(JSON.stringify(v)).toString('base64url');
const head = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ role: 'service_role' })}`;
const service = `${head}.${createHmac('sha256', 'local-development-secret-that-is-long-enough').update(head).digest('base64url')}`;
const users = new Map();
const files = new Map();
const telegram = [];
/** What arrived for each phone of the tests, still locked. */
const pushed = new Map();
/** A made-up money ledger, and the parts of Google it runs on. The tests fill it: phones, employees, who opened the mail, whether it answers, and what its owner decides. */
const ledger = { rev: 1, phones: [], staff: {}, requests: {}, logins: new Map(), mails: [], away: false, asked: 0 };
/** Set by a test: the database does not answer until it is switched on again. */
let away = false;

const jwt = (user) => `${b64({ alg: 'none' })}.${b64({ sub: user.id, email: user.email, exp: Math.floor(Date.now() / 1000) + 3600, role: 'authenticated' })}.x`;
const session = (user) => ({ access_token: jwt(user), refresh_token: user.id, token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: view(user) });
const view = (u) => ({ id: u.id, email: u.email, aud: 'authenticated', role: 'authenticated', user_metadata: { name: u.name }, app_metadata: {}, identities: [{}], created_at: new Date().toISOString() });

createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks);
  const url = new URL(req.url, 'http://x');
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
  const reply = (status, body, type = 'application/json') => {
    res.writeHead(status, { 'Content-Type': type, ...cors });
    res.end(body === null ? '' : Buffer.isBuffer(body) ? body : JSON.stringify(body));
  };
  if (req.method === 'OPTIONS') return reply(204, null);
  const data = () => JSON.parse(raw.toString() || '{}');
  const who = () => {
    try {
      const { sub } = JSON.parse(Buffer.from(req.headers.authorization.split('.')[1], 'base64url').toString());
      return [...users.values()].find((u) => u.id === sub);
    } catch { return undefined; }
  };

  if (url.pathname === '/__away') { away = url.searchParams.has('on'); return reply(200, away); }
  if (url.pathname.startsWith('/rest/v1/')) {
    if (away) return req.socket.destroy();
    const headers = { 'Content-Type': 'application/json' };
    if (req.headers.prefer) headers.Prefer = req.headers.prefer;
    if (req.headers.apikey === 'local') headers.Authorization = `Bearer ${service}`;
    const up = await fetch(REST + url.pathname.slice(8) + url.search, { method: req.method, headers, body: raw.length ? raw : undefined });
    return reply(up.status, Buffer.from(await up.arrayBuffer()));
  }
  if (url.pathname === '/auth/v1/signup') {
    const { email, password, data: meta } = data();
    if (users.has(email)) return reply(422, { code: 422, error_code: 'user_already_exists', msg: 'User already registered' });
    const user = { id: randomUUID(), email, password, name: meta?.name };
    users.set(email, user);
    // Real sign-ups land in auth.users, which orders and bookings point to.
    execFileSync('psql', ['-h', '127.0.0.1', '-p', '54422', '-U', 'postgres', '-q', '-v', `id=${user.id}`, '-v', `email=${email}`], { input: "insert into auth.users (id, email) values (:'id', :'email');" });
    return reply(200, session(user));
  }
  if (url.pathname === '/auth/v1/token') {
    const { email, password, refresh_token } = data();
    const user = refresh_token ? [...users.values()].find((u) => u.id === refresh_token) : users.get(email);
    if (!user || (!refresh_token && user.password !== password)) return reply(400, { code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' });
    return reply(200, session(user));
  }
  if (url.pathname === '/auth/v1/user') return who() ? reply(200, view(who())) : reply(401, { msg: 'bad token' });
  if (url.pathname === '/auth/v1/logout') return reply(204, null);
  // Only the Worker, with the secret key, takes an account away.
  if (url.pathname.startsWith('/auth/v1/admin/users/') && req.method === 'DELETE') {
    const gone = [...users.values()].find((u) => u.id === url.pathname.slice(21));
    if (req.headers.apikey !== 'local') return reply(401, { msg: 'no' });
    if (!gone) return reply(404, { msg: 'User not found' });
    users.delete(gone.email);
    execFileSync('psql', ['-h', '127.0.0.1', '-p', '54422', '-U', 'postgres', '-q', '-v', `id=${gone.id}`], { input: "delete from auth.users where id = :'id';" });
    return reply(200, {});
  }
  // The list of passwords that leaked somewhere, asked with the first five signs of a print. Here only "password1234" is on it.
  if (url.pathname.startsWith('/range/')) {
    const print = createHash('sha1').update('password1234').digest('hex').toUpperCase();
    return reply(200, Buffer.from(`${'0'.repeat(35)}:0\r\n${print.startsWith(url.pathname.slice(7)) ? `${print.slice(5)}:9000\r\n` : ''}`), 'text/plain');
  }
  if (url.pathname.startsWith('/storage/v1/object/public/')) {
    const f = files.get(url.pathname.slice(26));
    return f ? reply(200, f.raw, f.type) : reply(404, {});
  }
  if (url.pathname.startsWith('/storage/v1/object/')) {
    files.set(url.pathname.slice(19), { raw, type: req.headers['content-type'] });
    return reply(200, { Key: url.pathname });
  }
  // The push services of Apple and Google in one. A phone called "gone" was thrown away, and "busy" stands for a service with trouble.
  if (url.pathname.startsWith('/push/')) {
    const phone = url.pathname.slice(6);
    if (phone.startsWith('gone')) return reply(410, null);
    if (phone.startsWith('busy')) return reply(503, null);
    pushed.set(phone, [...(pushed.get(phone) ?? []), { headers: req.headers, body: raw.toString('base64') }]);
    return reply(201, null);
  }
  if (url.pathname.startsWith('/__push/')) return reply(200, pushed.get(url.pathname.slice(8)) ?? []);
  if (url.pathname === '/__telegram') return reply(200, telegram);

  if (url.pathname === '/__ledger') {
    const { verify, forget, decide, ...change } = data();
    // What the owner does with a request in the ledger. A phone that is not there any more, or has another name by now, cannot be sold.
    for (const { id, ...to } of decide ?? []) {
      const r = ledger.requests[id];
      if (to.status === 'Approved' && r.kind === 'phoneSale') {
        if (!ledger.phones.some((f) => f.id === r.phoneId && f.n === r.name)) return reply(409, { message: 'Phone unavailable or changed' });
        ledger.phones = ledger.phones.filter((f) => f.id !== r.phoneId);
        ledger.rev += 1;
        r.receipt = { sale: { receiptNo: 1000 + Object.values(ledger.requests).filter((x) => x.receipt).length + 1 } };
      }
      Object.assign(r, to);
    }
    if (change.phones || change.staff) change.rev = ledger.rev + 1;
    Object.assign(ledger, change);
    if (verify) ledger.logins.get(verify).verified = true;
    if (forget) ledger.logins.clear();
    return reply(200, { ...ledger, logins: [...ledger.logins].map(([email, { password: _, ...u }]) => ({ email, ...u })) });
  }
  if (url.pathname === '/__/firebase/init.json') return ledger.away ? reply(503, null) : reply(200, { apiKey: 'made-up-key', projectId: 'made-up-ledger' });
  if (/^\/(identitytoolkit|securetoken|firestore)\.googleapis\.com\//.test(url.pathname)) {
    const refuse = (code, message, status = 'INVALID_ARGUMENT') => reply(code, { error: { code, message, status } });
    if (ledger.away) return req.socket.destroy();
    const pass = (u) => `${b64({ alg: 'none' })}.${b64({ email: u.email, email_verified: u.verified, sub: u.id })}.x`;
    const holder = (id) => { try { const says = JSON.parse(Buffer.from(id.split('.')[1], 'base64url').toString()); return { user: [...ledger.logins.values()].find((u) => u.id === says.sub), verified: says.email_verified }; } catch { return {}; } };
    const [, host, ...rest] = url.pathname.split('/'), path = rest.join('/');
    if (host.startsWith('firestore')) {
      ledger.asked += 1;
      // The rules of the ledger: a confirmed email, and an employee who may sell phones.
      const { user, verified } = holder(req.headers.authorization?.slice(7) ?? '');
      const documents = 'projects/made-up-ledger/databases/(default)/documents';
      const what = decodeURIComponent(path.replace('v1/projects/made-up-ledger/databases/(default)/documents/', ''));
      if (!user) return refuse(401, 'Request had invalid authentication credentials.', 'UNAUTHENTICATED');
      const me = ledger.staff[user.email];
      const value = (v) => (v === null ? { nullValue: null } : Array.isArray(v) ? { arrayValue: v.length ? { values: v.map(value) } : {} } : typeof v === 'object' ? { mapValue: { fields: fields(v) } } : typeof v === 'boolean' ? { booleanValue: v } : Number.isInteger(v) ? { integerValue: String(v) } : typeof v === 'number' ? { doubleValue: v } : { stringValue: v });
      const fields = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, value(v)]));
      const plain = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => { const [[type, x]] = Object.entries(v); return [k, type === 'integerValue' ? Number(x) : x]; }));
      const mine = (r) => r && me?.active && verified && r.email === user.email && r.uid === user.id;
      // The same rules as the real ledger has, tried there with Google's own emulator. All of a commit counts, or none of it.
      if (what.endsWith('documents:commit')) {
        const wanted = data().writes.map((w) => ({ id: w.update.name.slice(`${documents}/staffRequests/`.length), r: { ...plain(w.update.fields), ...Object.fromEntries((w.updateTransforms ?? []).map((t) => [t.fieldPath, t.setToServerValue])) }, fresh: w.currentDocument?.exists === false }));
        if (wanted.some((w) => w.fresh && ledger.requests[w.id])) return refuse(409, 'Document already exists.', 'ALREADY_EXISTS');
        const keys = 'amount buyerName buyerPhone buyerTitle email kind name note phoneId status submitted uid', short = { note: 300, name: 120, phoneId: 80, buyerName: 100, buyerPhone: 32 };
        const good = ({ id, r }) => /^[a-z0-9-]{36}$/.test(id) && Object.keys(r).sort().join(' ') === keys && mine(r) && r.status === 'Pending' && r.submitted === 'REQUEST_TIME' && ['phoneSale', 'income', 'expense', 'correction'].includes(r.kind) && (r.kind === 'correction' || me[r.kind] === true)
          && Number.isInteger(r.amount) && r.amount >= 0 && (r.amount > 0 || r.kind === 'correction') && Object.entries(short).every(([k, n]) => typeof r[k] === 'string' && r[k].length <= n) && (r.kind !== 'phoneSale' || r.phoneId);
        if (!wanted.every(good)) return refuse(403, 'Missing or insufficient permissions.', 'PERMISSION_DENIED');
        for (const { id, r } of wanted) ledger.requests[id] = r;
        return reply(200, { writeResults: wanted.map(() => ({ updateTime: new Date().toISOString() })), commitTime: new Date().toISOString() });
      }
      if (what.endsWith('documents:batchGet')) {
        const names = data().documents, asked = names.map((n) => ledger.requests[n.split('/').pop()]);
        if (!asked.every(mine)) return refuse(403, 'Missing or insufficient permissions.', 'PERMISSION_DENIED');
        return reply(200, asked.map(({ status, amount, receipt }, i) => ({ found: { name: names[i], fields: fields({ status, amount, ...(receipt && { receipt }) }) }, readTime: new Date().toISOString() })));
      }
      if (what.startsWith('staffRequests/')) { const r = ledger.requests[what.slice(14)]; return mine(r) ? reply(200, { name: `${documents}/${what}`, fields: fields(r) }) : refuse(403, 'Missing or insufficient permissions.', 'PERMISSION_DENIED'); }
      const found = what === `staff/${user.email}` && verified ? me && { ...me } : what === 'staffView/phones' && verified && me?.active && me.phoneSale ? { rev: ledger.rev, items: ledger.phones } : null;
      if (found === null) return refuse(403, 'Missing or insufficient permissions.', 'PERMISSION_DENIED');
      return found ? reply(200, { name: `projects/made-up-ledger/databases/(default)/documents/${what}`, fields: fields(found) }) : refuse(404, `Document "${what}" not found.`, 'NOT_FOUND');
    }
    if (url.searchParams.get('key') !== 'made-up-key') return refuse(400, 'API key not valid. Please pass a valid API key.');
    if (host.startsWith('securetoken')) {
      const form = new URLSearchParams(raw.toString()), user = [...ledger.logins.values()].find((u) => u.refresh === form.get('refresh_token'));
      return form.get('grant_type') === 'refresh_token' && user ? reply(200, { access_token: pass(user), id_token: pass(user), expires_in: '3600', refresh_token: user.refresh, token_type: 'Bearer', user_id: user.id }) : refuse(400, 'TOKEN_EXPIRED');
    }
    const { email, password, idToken, requestType } = data();
    const { user } = holder(idToken ?? '');
    switch (path) {
      case 'v1/accounts:signUp': {
        if (ledger.logins.has(email)) return refuse(400, 'EMAIL_EXISTS');
        const made = { id: randomUUID(), refresh: randomUUID(), email, password, verified: false };
        ledger.logins.set(email, made);
        return reply(200, { idToken: pass(made), refreshToken: made.refresh, localId: made.id, email, expiresIn: '3600' });
      }
      case 'v1/accounts:signInWithPassword': {
        const known = ledger.logins.get(email);
        return known?.password === password ? reply(200, { idToken: pass(known), refreshToken: known.refresh, localId: known.id, email, expiresIn: '3600', registered: true }) : refuse(400, 'INVALID_LOGIN_CREDENTIALS');
      }
      case 'v1/accounts:sendOobCode':
        if (!user || requestType !== 'VERIFY_EMAIL') return refuse(400, 'INVALID_ID_TOKEN');
        ledger.mails.push({ to: user.email, language: req.headers['x-firebase-locale'] });
        return reply(200, { email: user.email });
      case 'v1/accounts:delete':
        if (!user) return refuse(400, 'INVALID_ID_TOKEN');
        ledger.logins.delete(user.email);
        return reply(200, {});
    }
  }
  reply(404, { url: url.pathname });
}).listen(54420, '127.0.0.1', () => console.log('Local Supabase stand-in on http://127.0.0.1:54420'));
