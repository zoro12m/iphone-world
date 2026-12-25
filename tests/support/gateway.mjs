#!/usr/bin/env node
// Stands in for a Supabase project during local tests: the real Data API (PostgREST) behind
// /rest/v1, plus a small fake of the sign-in and storage endpoints the site uses.
import { execFileSync } from 'node:child_process';
import { createHmac, randomUUID } from 'node:crypto';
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
  reply(404, { url: url.pathname });
}).listen(54420, '127.0.0.1', () => console.log('Local Supabase stand-in on http://127.0.0.1:54420'));
