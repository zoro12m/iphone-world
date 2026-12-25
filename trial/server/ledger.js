/**
 * The made-up Firebase that both sides use: the ledger's own page (through frames/firebase.js) and the shop's Worker (as Google's web
 * addresses). One list of documents, so what the owner does on one side is there on the other. What the website may do follows the rules
 * of the real ledger. Those were tried with Google's own emulator, see docs/ledger-link.md.
 */
import { answer, makePass, readPass } from './accounts.js';

const project = 'made-up-ledger', documents = `projects/${project}/databases/(default)/documents`;
const now = () => ({ $time: Date.now() });
const fail = (code, message) => Object.assign(new Error(message ?? code), { code });

export function ledger(db, keep, tell) {
  /** path → { data, v } */
  const docs = new Map();
  let turn = 0;
  const load = async () => { docs.clear(); for (const r of (await db.query('select path, data from trial.docs')).rows) docs.set(r.path, { data: r.data, v: ++turn }); };

  const settle = (data) => Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v?.$now ? now() : v]));
  /** All of it, or nothing. `reads` are the versions the change was made from. */
  async function commit({ reads = [], writes }) {
    for (const { path, v } of reads) if ((docs.get(path)?.v ?? 0) !== v) throw fail('aborted', 'Something changed in the meantime.');
    for (const w of writes) if (w.op === 'update' && !docs.has(w.path)) throw fail('not-found', `No document to update: ${w.path}`);
    const changed = [];
    for (const w of writes) {
      if (w.op === 'delete') docs.delete(w.path);
      else docs.set(w.path, { data: w.op === 'update' ? { ...docs.get(w.path).data, ...settle(w.data) } : settle(w.data), v: ++turn });
      changed.push(w.path);
    }
    await db.transaction(async (tx) => {
      for (const path of new Set(changed)) {
        const doc = docs.get(path);
        if (doc) await tx.query('insert into trial.docs (path, data) values ($1, $2::json) on conflict (path) do update set data = excluded.data', [path, JSON.stringify(doc.data)]);
        else await tx.query('delete from trial.docs where path = $1', [path]);
      }
    });
    tell('docs', changed);
    return changed;
  }
  const snap = (path) => { const d = docs.get(path); return { id: path.split('/').pop(), path, v: d?.v ?? 0, data: d?.data ?? null }; };
  const sortable = (v) => v?.$time ?? v;
  function find({ collection, where = [], order, limit, after }) {
    let found = [...docs.keys()].filter((p) => p.startsWith(`${collection}/`) && !p.slice(collection.length + 1).includes('/')).map(snap)
      .filter((d) => where.every(([field, , value]) => d.data[field] === value));
    if (order) found.sort((a, b) => { const [x, y] = [a, b].map((d) => sortable(d.data[order[0]])); return (x < y ? -1 : x > y ? 1 : 0) * (order[1] === 'desc' ? -1 : 1); });
    if (after) found = found.slice(found.findIndex((d) => d.id === after) + 1);
    return limit ? found.slice(0, limit) : found;
  }

  // ---------------------------------------------------------------- logins
  const login = (email) => keep.logins.find((u) => u.email === email);
  const mail = (to, about) => { const m = { id: crypto.randomUUID(), to, about, at: Date.now() }; keep.mails.push(m); tell('mail', m); };
  const shown = (u) => ({ uid: u.id, email: u.email, emailVerified: u.verified });
  const people = {
    async signIn({ email, password }) { const u = login(email.toLowerCase()); if (!u || u.password !== password) throw fail('auth/invalid-credential'); return shown(u); },
    async signUp({ email, password }) {
      if (login(email.toLowerCase())) throw fail('auth/email-already-in-use', 'This email has a login already.');
      const u = { id: crypto.randomUUID().replaceAll('-', '').slice(0, 28), email: email.toLowerCase(), password, verified: false };
      keep.logins.push(u);
      await keep.save();
      return shown(u);
    },
    async verifyMail({ email }) { mail(email, 'verify'); await keep.save(); },
    async resetMail({ email }) { if (login(email.toLowerCase())) mail(email.toLowerCase(), 'reset'); await keep.save(); },
    async who({ uid }) { const u = keep.logins.find((x) => x.id === uid); return u ? shown(u) : null; },
    /** Somebody opened the link in a mail. */
    async open({ id }) {
      const m = keep.mails.find((x) => x.id === id), u = m && login(m.to);
      if (u && m.about === 'verify') u.verified = true;
      keep.mails = keep.mails.filter((x) => x.id !== id);
      await keep.save();
      tell('people', u ? shown(u) : null);
    },
  };

  // ---------------------------------------------------------------- the same, as Google's web addresses for the shop's Worker
  const refuse = (code, message, status = 'INVALID_ARGUMENT') => answer(code, { error: { code, message, status } });
  const denied = () => refuse(403, 'Missing or insufficient permissions.', 'PERMISSION_DENIED');
  const value = (v) => (v === null ? { nullValue: null } : v.$time !== undefined ? { timestampValue: new Date(v.$time).toISOString() } : Array.isArray(v) ? { arrayValue: v.length ? { values: v.map(value) } : {} } : typeof v === 'object' ? { mapValue: { fields: fields(v) } } : typeof v === 'boolean' ? { booleanValue: v } : Number.isInteger(v) ? { integerValue: String(v) } : typeof v === 'number' ? { doubleValue: v } : { stringValue: v });
  const fields = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => [k, value(v)]));
  const plain = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => { const [[type, x]] = Object.entries(v); return [k, type === 'integerValue' ? Number(x) : x]; }));
  const pass = (u) => makePass({ email: u.email, email_verified: u.verified, sub: u.id });

  async function web(url, headers, body) {
    if (url.pathname === '/__/firebase/init.json') return answer(200, { apiKey: 'made-up-key', projectId: project });
    const path = decodeURIComponent(url.pathname.slice(1)), data = () => JSON.parse(body || '{}');
    if (url.hostname.startsWith('firestore')) {
      const says = readPass(headers.get('Authorization')?.slice(7) ?? ''), user = keep.logins.find((u) => u.id === says.sub);
      if (!user) return refuse(401, 'Request had invalid authentication credentials.', 'UNAUTHENTICATED');
      const me = docs.get(`staff/${user.email}`)?.data, verified = says.email_verified === true;
      const mine = (r) => r && me?.active && verified && r.email === user.email && r.uid === user.id;
      if (path.endsWith('documents:commit')) {
        const wanted = data().writes.map((w) => ({ id: w.update.name.slice(`${documents}/staffRequests/`.length), r: { ...plain(w.update.fields), ...Object.fromEntries((w.updateTransforms ?? []).map((t) => [t.fieldPath, t.setToServerValue === 'REQUEST_TIME' ? { $now: true } : null])) } }));
        if (wanted.some((w) => docs.has(`staffRequests/${w.id}`))) return refuse(409, 'Document already exists.', 'ALREADY_EXISTS');
        const keys = 'amount buyerName buyerPhone buyerTitle email kind name note phoneId status submitted uid', short = { note: 300, name: 120, phoneId: 80, buyerName: 100, buyerPhone: 32 };
        const good = ({ id, r }) => /^[a-z0-9-]{36}$/.test(id) && Object.keys(r).sort().join(' ') === keys && mine(r) && r.status === 'Pending' && r.submitted?.$now && ['phoneSale', 'income', 'expense', 'correction'].includes(r.kind) && (r.kind === 'correction' || me[r.kind] === true)
          && Number.isInteger(r.amount) && r.amount >= 0 && (r.amount > 0 || r.kind === 'correction') && Object.entries(short).every(([k, n]) => typeof r[k] === 'string' && r[k].length <= n) && (r.kind !== 'phoneSale' || r.phoneId);
        if (!wanted.every(good)) return denied();
        await commit({ writes: wanted.map(({ id, r }) => ({ op: 'set', path: `staffRequests/${id}`, data: r })) });
        const at = new Date().toISOString();
        return answer(200, { writeResults: wanted.map(() => ({ updateTime: at })), commitTime: at });
      }
      if (path.endsWith('documents:batchGet')) {
        const names = data().documents, asked = names.map((n) => docs.get(`staffRequests/${n.split('/').pop()}`)?.data);
        if (!asked.every(mine)) return denied();
        return answer(200, asked.map(({ status, amount, receipt }, i) => ({ found: { name: names[i], fields: fields({ status, amount, ...(receipt && { receipt }) }) }, readTime: new Date().toISOString() })));
      }
      const what = path.slice(`v1/${documents}/`.length), found = docs.get(what)?.data;
      const may = what.startsWith('staffRequests/') ? mine(found) : verified && (what === `staff/${user.email}` || (what === 'staffView/phones' && me?.active && me.phoneSale));
      if (!may) return denied();
      return found ? answer(200, { name: `${documents}/${what}`, fields: fields(found) }) : refuse(404, `Document "${what}" not found.`, 'NOT_FOUND');
    }
    if (url.searchParams.get('key') !== 'made-up-key') return refuse(400, 'API key not valid. Please pass a valid API key.');
    if (url.hostname.startsWith('securetoken')) {
      const u = keep.logins.find((x) => `again-${x.id}` === new URLSearchParams(body).get('refresh_token'));
      return u ? answer(200, { access_token: pass(u), id_token: pass(u), expires_in: '3600', refresh_token: `again-${u.id}`, token_type: 'Bearer', user_id: u.id }) : refuse(400, 'TOKEN_EXPIRED');
    }
    const { email, password, idToken, requestType } = data(), user = keep.logins.find((u) => u.id === readPass(idToken ?? '').sub);
    const signedIn = (u) => answer(200, { idToken: pass(u), refreshToken: `again-${u.id}`, localId: u.id, email: u.email, expiresIn: '3600' });
    switch (path) {
      case 'v1/accounts:signUp': return login(email.toLowerCase()) ? refuse(400, 'EMAIL_EXISTS') : signedIn(login((await people.signUp({ email, password })).email));
      case 'v1/accounts:signInWithPassword': { const u = login(email.toLowerCase()); return u?.password === password ? signedIn(u) : refuse(400, 'INVALID_LOGIN_CREDENTIALS'); }
      case 'v1/accounts:sendOobCode': if (!user || requestType !== 'VERIFY_EMAIL') return refuse(400, 'INVALID_ID_TOKEN'); mail(user.email, 'verify'); await keep.save(); return answer(200, { email: user.email });
      case 'v1/accounts:delete': if (!user) return refuse(400, 'INVALID_ID_TOKEN'); keep.logins = keep.logins.filter((u) => u !== user); await keep.save(); return answer(200, {});
    }
    return refuse(404, 'NOT_FOUND', 'NOT_FOUND');
  }
  const ops = { get: ({ path }) => snap(path), find, commit, ...people };
  return { load, web, call: async (op, args) => ops[op](args ?? {}) };
}
