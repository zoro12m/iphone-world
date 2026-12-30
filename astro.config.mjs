import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import cloudflare from '@astrojs/cloudflare';
import { cacheCloudflare } from '@astrojs/cloudflare/cache';
import preact from '@astrojs/preact';
import { defineConfig } from 'astro/config';

// This script is part of every page as it is, so it may only run when its print is known.
const move = `sha256-${createHash('sha256').update(readFileSync(new URL('src/client/move.js', import.meta.url))).digest('base64')}`;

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
    csp: { scriptDirective: { hashes: [move] }, styleDirective: { resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }] } },
  },
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
});
