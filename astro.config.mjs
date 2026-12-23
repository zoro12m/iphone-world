import cloudflare from '@astrojs/cloudflare';
import { cacheCloudflare } from '@astrojs/cloudflare/cache';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://iphone-world.example',
  output: 'server',
  session: false,
  adapter: cloudflare({ imageService: 'passthrough' }),
  cache: { provider: cacheCloudflare() },
  integrations: [preact(), sitemap({ filter: (page) => !/\/(admin|account|checkout|track)/.test(page) })],
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
});
