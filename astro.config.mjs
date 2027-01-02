import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import cloudflare from '@astrojs/cloudflare';
import { cacheCloudflare } from '@astrojs/cloudflare/cache';
import preact from '@astrojs/preact';
import { defineConfig } from 'astro/config';

// This script is part of every page as it is, so it may only run when its print is known.
const hash = (file) => `sha256-${createHash('sha256').update(readFileSync(new URL(file, import.meta.url))).digest('base64')}`;

/** A print of all the code. The desk sees with it that it was left open since an older version: src/lib/build.ts. */
const src = new URL('src/', import.meta.url), print = createHash('sha256');
for (const f of readdirSync(src, { recursive: true, withFileTypes: true }).filter((x) => x.isFile()).map((x) => `${x.parentPath}/${x.name}`).sort()) print.update(f.slice(src.pathname.length)).update(readFileSync(f));

export default defineConfig({
  // Set SITE_URL once the shop has its own domain. Until then every page uses the address it was opened at.
  site: process.env.SITE_URL || undefined,
  output: 'server',
  session: false,
  adapter: cloudflare({ imageService: 'passthrough' }),
  cache: { provider: cacheCloudflare() },
  integrations: [preact()],
  markdown: { syntaxHighlight: false },
  // Only our own scripts can run. The other rules are added in src/middleware.ts, where the Supabase address is known.
  security: {
    csp: { scriptDirective: { hashes: [hash('src/client/move.js'), hash('src/client/ready.json')] }, styleDirective: { resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }] } },
  },
  build: { inlineStylesheets: 'auto' },
  // What several pages share comes in a few files instead of twenty tiny ones. Every file a visitor fetches counts towards the 100,000 requests a day that are free, because Cloudflare keeps
  // our pages, and a phone waits less. Only modules that do nothing by themselves belong here: a page then runs the whole file.
  vite: {
    define: { __BUILD__: JSON.stringify(print.digest('hex').slice(0, 12)) },
    environments: {
      client: {
        build: {
          rolldownOptions: {
            output: {
              codeSplitting: {
                groups: [
                  { name: 'preact', test: /node_modules\/(preact\/|@astrojs\/preact\/dist\/client\.)|vite\/preload-helper/, priority: 3 },
                  { name: 'base', test: /src\/(client\/(phone|still|bag|count|fits|edges|send)|lib\/(money|pieces|choice|photo-size|colour))\.ts$/, priority: 2 },
                  { name: 'parts', test: /src\/(config\/(icons|logo|shop|services)|lib\/(shop|home|kind|fit|gift|brands|reviews))\.ts$/, priority: 1, minShareCount: 2 },
                ],
              },
            },
          },
        },
      },
    },
  },
  devToolbar: { enabled: false },
});
