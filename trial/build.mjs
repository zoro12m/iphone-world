#!/usr/bin/env node
/**
 * Builds the trial copy: the shop and the ledger on made-up data, inside one page. See README.md.
 *   node build.mjs <folder of the ledger's repository> <folder to write> [--keep]     --keep uses the last build of the shop
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url)), shop = resolve(here, '..');
const [ledger, out] = process.argv.slice(2).filter((a) => !a.startsWith('--')).map((a) => resolve(a));
if (!ledger || !out || !statSync(join(ledger, 'client.js')).isFile()) throw new Error('Say where the ledger is, and where to write.');
const built = join(shop, '.cloudflare/output/v1/workers/default'), pg = join(here, 'node_modules/@electric-sql/pglite/dist');
if (!process.argv.includes('--keep')) execFileSync('npx', ['astro', 'build'], { cwd: shop, stdio: 'inherit' });
mkdirSync(out, { recursive: true });
for (const f of readdirSync(out)) rmSync(join(out, f), { recursive: true });
for (const d of ['data', 'site', 'ledger', 'frames', 'cutter']) mkdirSync(join(out, d));
/** A place in the code that has to be there, or the trial would quietly stop being like the real thing. */
const swap = (code, from, to, times = 1) => { const found = code.split(from).length - 1; if (found !== times) throw new Error(`Expected ${times} of "${from}", found ${found}`); return code.replaceAll(from, () => to); };

// ------------------------------------------------------------------ the server, and the parts of its database
const server = { bundle: true, format: 'esm', target: 'es2022', logLevel: 'warning', alias: { 'shop-worker': join(built, 'bundle/entry.mjs'), 'cloudflare:workers': join(here, 'server/cloudflare.js') } };
await build({ ...server, entryPoints: [join(here, 'server/page.js')], outfile: join(out, 'server.js'), minify: true,
  // The database asks for parts of Node that a browser does not have, and then does without them.
  plugins: [{ name: 'no-node', setup(b) { b.onResolve({ filter: /^(node:.*|fs|fs\/promises|path|util|module|crypto|url)$/ }, () => ({ path: 'nothing', namespace: 'none' })); b.onLoad({ filter: /.*/, namespace: 'none' }, () => ({ contents: 'module.exports = {};' })); } }] });
// What takes a background away: the engine, and a small open model that is fetched once and has to be exactly this one.
const ort = join(here, 'node_modules/onnxruntime-web/dist'), model = join(here, 'node_modules/.u2netp.onnx'), print = '309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8';
if (!existsSync(model)) execFileSync('curl', ['-sSfL', '-o', model, 'https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx']);
if (createHash('sha256').update(readFileSync(model)).digest('hex') !== print) throw new Error('The model for the backgrounds is not the one it was');
await build({ bundle: true, format: 'esm', target: 'es2022', logLevel: 'warning', minify: true, entryPoints: [join(here, 'server/cutter.js')], outfile: join(out, 'cutter/cutter.js') });
cpSync(model, join(out, 'cutter/u2netp.onnx'));
cpSync(join(ort, 'ort-wasm-simd-threaded.wasm'), join(out, 'cutter/ort-wasm-simd-threaded.wasm'));
// The page may load no packed files, so Postgres goes along the way it is: its programs, and its small files in a list that can be read.
const text = (f) => readFileSync(f, 'utf8'), json = (rows) => `[\n${rows.map((r) => JSON.stringify(r)).join(',\n')}\n]`;
const code = readdirSync(pg).filter((f) => f.endsWith('.js')).map((f) => text(join(pg, f))).find((c) => c.includes('{files:[{filename')), whole = readFileSync(join(pg, 'pglite.data'));
const { files, remote_package_size: size } = new Function(`return ${/\{files:\[\{filename.*?remote_package_size:\d+\}/s.exec(code)[0]}`)();
if (size !== whole.length) throw new Error('The files of Postgres are not where they were');
/** What this database never opens: tools to build Postgres with, old ways of writing other languages, and the clocks of other countries. */
const spare = /\/pgxs\/|\/LICENSE$|\/timezone\/(?!Asia\/Beirut$|UTC$|GMT$|Etc\/UTC$)|\/postgresql\/(utf8_and|libpqwal|cyrillic|euc|latin|pgoutput)/, postgres = [];
for (const f of files.filter((x) => !spare.test(x.filename) && x.end > x.start)) {
  const body = whole.subarray(f.start, f.end), program = f.filename.endsWith('.so') && f.filename.replace(/^.*\/|\.so$/g, '') + '.wasm', words = body.toString();
  if (program) writeFileSync(join(out, 'data', program), body);
  postgres.push({ name: f.filename, at: f.start, ...(program ? { program } : Buffer.from(words).equals(body) ? { text: words } : { base64: body.toString('base64') }) });
}
const unpacked = join(here, 'node_modules/.pgcrypto');
mkdirSync(unpacked, { recursive: true });
execFileSync('tar', ['-xzf', join(pg, 'pgcrypto.tar.gz'), '-C', unpacked]);
cpSync(join(unpacked, 'lib/postgresql/pgcrypto.so'), join(out, 'data/pgcrypto.wasm'));
const extra = readdirSync(join(unpacked, 'share/postgresql/extension')).map((f) => ({ name: `share/postgresql/extension/${f}`, text: text(join(unpacked, 'share/postgresql/extension', f)) }));
writeFileSync(join(out, 'data/files.json'), `{"postgres":{"size":${size},"files":${json(postgres)}},"pgcrypto":${json([...extra, { name: 'lib/postgresql/pgcrypto.so', program: 'pgcrypto.wasm' }])}}`);
for (const f of ['pglite.wasm', 'initdb.wasm']) cpSync(join(pg, f), join(out, 'data', f));
const sql = ['tests/support/supabase-shim.sql', ...readdirSync(join(shop, 'supabase/migrations')).sort().map((f) => `supabase/migrations/${f}`), 'supabase/seed.sql'].map((f) => ({ name: f, sql: text(join(shop, f)) }));
writeFileSync(join(out, 'data/shop.json'), json(sql));

// ------------------------------------------------------------------ the files of the shop
for (const d of ['photos', 'cut']) cpSync(join(built, 'assets', d), join(out, 'site', d), { recursive: true });
for (const f of ['icon.svg', 'apple-touch-icon.png', 'share.png']) cpSync(join(built, 'assets', f), join(out, 'site', f));
mkdirSync(join(out, 'site/parts'));
for (const f of readdirSync(join(built, 'assets/_astro'))) {
  const from = join(built, 'assets/_astro', f), to = join(out, 'site/parts', f);
  if (f.endsWith('.css')) writeFileSync(to, readFileSync(from, 'utf8').replaceAll('/_astro/', ''));
  else if (f.endsWith('.js')) writeFileSync(to, readFileSync(from, 'utf8').replace(/(?:window\.)?location\.(?=href=(?!=)|reload\(|assign\()/g, 'trialPlace.').replace(/startsWith\((["'`])\/photos\/\1\)/g, 'includes($1/photos/$1)')
    // What a part needs is fetched ahead from the top of an address, where nothing lies here. It comes with the part itself.
    .replace(/__vite__mapDeps\(\[[\d,]*\]\)/g, '[]')
    // The readers of barcodes and of HEIC photos, and the letters of a picture to post, lie next to the scripts here.
    .replace(/(["'`])\/_astro\/([\w.-]+\.worker-[\w-]+\.js)\1/g, '$1$2$1').replace(/(["'`])\/_astro\/([\w.-]+\.(?:wasm|woff2))\1/g, 'new URL($1$2$1,import.meta.url).href'));
  else cpSync(from, to);
}

// ------------------------------------------------------------------ the ledger: its own page and its own client.js, on made-up documents
let client = readFileSync(join(ledger, 'client.js'), 'utf8');
if (!/const ownerId='[^']+'/.test(client)) throw new Error('The owner is not where it was in client.js');
client = client.replace(/const ownerId='[^']+'/, "const ownerId='trial-owner'");
const firebase = join(here, 'frames/firebase.js');
await build({ stdin: { contents: client, resolveDir: ledger, loader: 'js' }, outfile: join(out, 'ledger/firebase-client.js'), bundle: true, platform: 'browser', globalName: 'FirebaseLedger', target: 'es2022', logLevel: 'warning', alias: { 'firebase/app': firebase, 'firebase/auth': firebase, 'firebase/firestore': firebase } });
let page = readFileSync(join(ledger, 'public/index.html'), 'utf8');
page = page.replace(/<link rel="(preconnect|dns-prefetch)"[^>]*>/g, '').replace(',viewport-fit=cover', '').replaceAll('/iphone-world.jpg', 'ledger/iphone-world.jpg');
page = swap(page, '<script src="/firebase-client.js" defer></script>', '<script src="frames/bridge.js"></script><script src="frames/ledger.js"></script><script src="ledger/firebase-client.js" defer></script>');
page = page.replaceAll("x.src='/firebase-client.js'", "x.src='ledger/firebase-client.js'").replace(/(?<![\w.])confirm\(/g, 'await trialAsk(');
new Function(page.split('<script>')[1].split('</script>')[0]);
writeFileSync(join(out, 'ledger.html'), page);
cpSync(join(ledger, 'public/iphone-world.jpg'), join(out, 'ledger/iphone-world.jpg'));

// ------------------------------------------------------------------ the page around both
for (const f of ['bridge.js', 'shop.js', 'ledger.js']) cpSync(join(here, 'frames', f), join(out, 'frames', f));
cpSync(join(here, 'frame.html'), join(out, 'frame.html'));
const heavy = Object.fromEntries(readdirSync(join(out, 'data')).map((f) => [`data/${f}`, statSync(join(out, 'data', f)).size]));
const version = createHash('sha256').update(json(sql)).update(text(join(here, 'server/seed.js'))).update(text(join(here, 'server/ledger.js'))).digest('hex').slice(0, 10);
writeFileSync(join(out, 'index.html'), swap(readFileSync(join(here, 'index.html'), 'utf8'), '/* files */ null', JSON.stringify({ heavy, version })));

// Nothing private may slip in: the real ledger's owner and address stay out.
const address = /--project (\S+)/.exec(readFileSync(join(ledger, '.github/workflows/hosting.yml'), 'utf8'))[1];
const uid = /const ownerId='([^']+)'/.exec(readFileSync(join(ledger, 'client.js'), 'utf8'))[1];
const all = readdirSync(out, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name));
for (const f of all) if (/\.(html|js|css|json|svg)$/.test(f)) for (const secret of [uid, address, 'AIza']) if (readFileSync(f, 'utf8').includes(secret)) throw new Error(`${f} holds something of the real ledger`);
console.log(`${all.length} files, ${(all.reduce((n, f) => n + statSync(f).size, 0) / 1e6).toFixed(1)} MB, version ${version}`);
