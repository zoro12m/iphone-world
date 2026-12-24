#!/usr/bin/env node
/**
 * Saves the site as plain files, to show it to someone before it is online.
 *   npm run preview:page -- <folder>
 * It uses the example products, never the live shop, and answers the forms itself: nothing is sent anywhere.
 */
import { spawn } from 'node:child_process';
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const out = resolve(process.argv[2] ?? 'dist/preview');
const port = 4455;
const base = `http://127.0.0.1:${port}`;
const assets = '.cloudflare/output/v1/workers/default/assets';
const sample = JSON.parse(await readFile('src/data/sample.json', 'utf8'));
const names = ['shop', 'repair', 'trade-in', 'track', 'checkout', 'contact', 'credits', 'privacy', 'choose', 'account'];
const pages = { '/': 'index.html', ...Object.fromEntries(names.map((n) => [`/${n}`, `${n}.html`])), ...Object.fromEntries(sample.products.map((p) => [`/shop/${p.slug}`, `product-${p.slug}.html`])), '/nothing-here': 'not-found.html' };

/** Every page sits in one folder, so each address becomes a file beside the others. */
const link = (href) => {
  const [, path, rest] = /^([^?#]*)(.*)$/s.exec(href);
  if (path === '/') return `index.html${rest}`;
  return pages[path] ? pages[path] + rest : href.replace(/^\//, '');
};

const run = (command, args) => spawn(command, args, { stdio: 'ignore', env: { ...process.env, LOCAL_SECRETS: '', SAMPLE_DATA: '1', ASTRO_PREVIEW_BACKGROUND: '0' }, detached: true });
await new Promise((done, fail) => run('npx', ['astro', 'build']).on('exit', (code) => (code ? fail(new Error('The build failed. Run npm run build to see why.')) : done())));
const server = run('npx', ['astro', 'preview', '--port', String(port), '--host', '127.0.0.1']);
let stopped = false;
server.on('exit', () => { stopped = true; });
try {
  for (let i = 0; i < 60; i++) {
    if (stopped) throw new Error('The site did not start. Only one can run at a time: stop the other one with "npx astro preview stop" and try again.');
    if (await fetch(base).then((r) => r.ok, () => false)) break;
    await new Promise((r) => setTimeout(r, 250));
  }
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  const answers = await (await fetch(`${base}/api/find`)).json();
  for (const a of answers) {
    a.h = link(a.h);
    if (a.i) a.i = a.i.replace(/^\//, '');
  }
  const facts = { answers, zones: sample.zones, repairPrices: sample.repairPrices, products: sample.products.map(({ slug, name_en, price, storage_prices, pieces, condition }) => ({ slug, name: name_en, price, prices: storage_prices, pieces, condition })) };
  const answer = (await readFile('scripts/preview-answers.js', 'utf8')).replace('/* facts */ null', () => JSON.stringify(facts));
  await writeFile(join(out, 'preview-answers.js'), answer);

  for (const [path, file] of Object.entries(pages)) {
    let html = await (await fetch(base + path)).text();
    html = html
      .replace(/(component-url|renderer-url|before-hydration-url)="\/_astro/g, '$1="./parts')
      .replaceAll('/_astro/', 'parts/')
      .replace(/<meta http-equiv="content-security-policy"[^>]*>/i, '')
      .replace(/<link rel="(canonical|manifest|preload)"[^>]*>/g, '')
      .replace(/<script type="application\/ld\+json">.*?<\/script>/gs, '')
      .replace(/<meta (property|name)="(og|twitter):[^>]*>/g, '')
      .replace(', viewport-fit=cover', '')
      .replace(/ href="(\/[^"]*)"/g, (_, h) => ` href="${link(h.replaceAll('&amp;', '&')).replaceAll('&', '&amp;')}"`)
      .replace(/ action="(\/[^"]*)"/g, (_, h) => ` action="${link(h)}"`)
      .replaceAll('/photos/', 'photos/')
      .replace(/ src="\//g, ' src="')
      .replace('</title>', '</title><script src="preview-answers.js"></script>');
    if (path === '/') html = html.replace('</title>', '</title><meta name="claude:search" content="Working preview of the iPhone World online shop. Browse iPhones and accessories, add them to the bag, book a repair, estimate a trade-in and track an order. Opens with one question, which iPhone you have, and then shows what fits it. Real photos, a sale with a countdown, and phones that swing on a cable on the shop page. Example products and prices; nothing is sent.">');
    await writeFile(join(out, file), html);
  }

  // Some hosts keep names that start with an underscore for themselves.
  const parts = join(out, 'parts');
  await cp(join(assets, '_astro'), parts, { recursive: true });
  await cp('public/photos', join(out, 'photos'), { recursive: true });
  await cp('public/icon.svg', join(out, 'icon.svg'));
  await cp('public/apple-touch-icon.png', join(out, 'apple-touch-icon.png'));
  const one = new RegExp(`([\`"'])/(${names.join('|')})(?=[\`"'?#$])`, 'g');
  for (const file of await readdir(parts)) {
    const at = join(parts, file);
    if (/^Desk/.test(file)) await rm(at);
    else if (file.endsWith('.css')) await writeFile(at, (await readFile(at, 'utf8')).replaceAll('/_astro/', ''));
    else if (file.endsWith('.js')) {
      const code = await readFile(at, 'utf8');
      await writeFile(at, code.replaceAll('_astro/', 'parts/').replace(/`\/shop\/\$\{([^}]+)\}/g, '`product-${$1}.html').replace(one, '$1$2.html').replace(/return([`"'])\/\1\+/g, 'return '));
    }
  }
  // Leave out what no page uses.
  const texts = await Promise.all((await readdir(out, { recursive: true })).filter((f) => /\.(html|js|css)$/.test(f)).map(async (f) => [f, await readFile(join(out, f), 'utf8')]));
  for (const folder of ['parts', 'photos'])
    for (const file of await readdir(join(out, folder)))
      if (!texts.some(([from, text]) => !from.endsWith(file) && text.includes(file))) await rm(join(out, folder, file));
  console.log(`${Object.keys(pages).length} pages in ${out}`);
} finally {
  if (!stopped) process.kill(-server.pid);
}
