/** The trial's server, in a worker of the page: it opens the database, then answers the shop, the desk and the ledger, each on a line of its own. */
import { PGlite } from '@electric-sql/pglite';
import { Device } from './device.js';
import { bundle, extension } from './parts.js';

const lines = new Map();
const say = (event, detail) => { for (const to of [...lines.values(), self]) to.postMessage({ event, detail }); };
let trial;

/** Fetches the big files side by side and says how far they are. */
async function load(files, base) {
  const total = Object.values(files).reduce((a, b) => a + b, 0);
  let done = 0, told = 0;
  return Object.fromEntries(await Promise.all(Object.keys(files).map(async (name) => {
    const r = await fetch(new URL(name, base)), parts = [];
    if (!r.ok) throw new Error(`${name}: ${r.status}`);
    for (const from = r.body.getReader(); ;) {
      const { value, done: end } = await from.read();
      if (end) break;
      parts.push(value);
      done += value.length;
      if (done - told > 200_000) { told = done; say('loading', done / total); }
    }
    return [name.replace(/^.*\//, ''), new Uint8Array(await new Blob(parts).arrayBuffer())];
  })));
}

async function open({ files, base, kept, name, origin }) {
  const got = await load(files, base), read = (file) => JSON.parse(new TextDecoder().decode(got[file]));
  say('loading', 1);
  const { postgres, pgcrypto } = read('files.json'), packed = await extension(pgcrypto, got), at = 'https://parts.trial/pgcrypto', web = self.fetch;
  self.fetch = (what, how) => (String(what?.url ?? what) === at ? Promise.resolve(new Response(packed)) : web.call(self, what, how));
  const settings = { extensions: { pgcrypto: { name: 'pgcrypto', setup: async () => ({ bundlePath: new URL(at) }) } }, pgliteWasmModule: await WebAssembly.compile(got['pglite.wasm']), initdbWasmModule: await WebAssembly.compile(got['initdb.wasm']), fsBundle: bundle(postgres, got), relaxedDurability: true };
  const { start, make } = await import('./core.js');
  let db, device, fresh = true;
  if (name) {
    device = new Device(name);
    try { db = await PGlite.create({ ...settings, fs: device }); if (kept) await db.query('select 1 from trial.kept limit 1'); fresh = !kept; } catch (error) { if (kept) throw error; console.warn('This browser keeps nothing:', error.message); db = device = null; }
  }
  db ??= await PGlite.create(settings);
  const how = { db, origin, base: new URL('.', base).pathname, tell: say, addressOf: (blob) => URL.createObjectURL(blob), stored: async () => { await device?.syncToFs().catch((error) => console.warn('Not kept:', error.message)); } };
  trial = fresh ? await make(how, read('shop.json')) : await start(how);
  // Written down on the device before anybody starts, so closing the page right away loses nothing.
  if (device) { device.waits = false; if (fresh) await device.syncToFs(); }
  say('ready', { where: device ? 'device' : 'memory', mails: trial.mails(), fresh });
  trial.together().catch((error) => console.error(error));
}

async function answer({ op, args = {} }) {
  if (op === 'http') return trial.http(args);
  if (op === 'news') return trial.news();
  if (op === 'come-in') return trial.comeIn(args.who);
  return trial.book(op, args);
}
function listen(number, line) {
  lines.set(number, line);
  line.onmessage = async ({ data }) => {
    try { line.postMessage({ id: data.id, result: await answer(data) }); } catch (error) { line.postMessage({ id: data.id, error: { code: error.code, message: error.message } }); }
  };
}
self.onmessage = ({ data, ports: [line] }) => {
  if (line) listen(data.line, line);
  else if (data.drop) { lines.get(data.drop)?.close(); lines.delete(data.drop); }
  else if (data.open) open(data.open).catch((error) => { console.error(error); say('failed', error.message); });
  else if (data.id) answer(data).then((result) => self.postMessage({ id: data.id, result }), (error) => self.postMessage({ id: data.id, error: { message: error.message } }));
};
