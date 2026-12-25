/** The sign-in of customers and the store for photos: Supabase has both, and here they are made up. */
const b64 = (v) => btoa(String.fromCharCode(...new TextEncoder().encode(typeof v === 'string' ? v : JSON.stringify(v)))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
export const readPass = (pass) => { try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(pass.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0)))); } catch { return {}; } };
export const makePass = (says) => `${b64({ alg: 'none' })}.${b64(says)}.x`;
export const answer = (status, body, type = 'application/json') => ({ status, body: body === null ? null : typeof body === 'string' || body instanceof Uint8Array ? body : JSON.stringify(body), type });

export function accounts(db, keep) {
  const view = (u) => ({ id: u.id, email: u.email, aud: 'authenticated', role: 'authenticated', user_metadata: { name: u.name }, app_metadata: {}, identities: [{}], created_at: u.created });
  const session = (u) => { const until = Math.floor(Date.now() / 1000) + 3600; return { access_token: makePass({ sub: u.id, email: u.email, exp: until, role: 'authenticated' }), refresh_token: u.id, token_type: 'bearer', expires_in: 3600, expires_at: until, user: view(u) }; };
  return async (path, headers, body) => {
    const all = keep.customers, data = () => JSON.parse(body || '{}');
    if (path === 'signup') {
      const { email, password, data: about } = data();
      if (all.some((u) => u.email === email)) return answer(422, { code: 422, error_code: 'user_already_exists', msg: 'User already registered' });
      const u = { id: crypto.randomUUID(), email, password, name: about?.name, created: new Date().toISOString() };
      await db.query('insert into auth.users (id, email) values ($1, $2)', [u.id, email]);
      all.push(u);
      await keep.save();
      return answer(200, session(u));
    }
    if (path === 'token') {
      const { email, password, refresh_token } = data();
      const u = all.find((x) => (refresh_token ? x.id === refresh_token : x.email === email && x.password === password));
      return u ? answer(200, session(u)) : answer(400, { code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' });
    }
    if (path === 'user') { const u = all.find((x) => x.id === readPass(headers.get('Authorization')?.slice(7) ?? '').sub); return u ? answer(200, view(u)) : answer(401, { msg: 'bad token' }); }
    if (path === 'logout') return answer(204, null);
    return answer(404, { msg: 'Not part of the trial' });
  };
}
