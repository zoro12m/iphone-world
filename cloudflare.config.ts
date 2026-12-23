import { existsSync, readFileSync } from 'node:fs';
import { bindings, defineConfig, triggers } from 'cf/config';

/**
 * Everything here fits the Workers Free plan.
 *
 * Secrets (Supabase, staff sign-in, Telegram) are listed in .dev.vars.example. They are added
 * in the Cloudflare dashboard, not declared here, because a declared secret is a required one
 * and the site must also be able to run without them, on sample data. Redeploying keeps them.
 * Locally, whatever is in .dev.vars is declared, so `npm run dev` can read it.
 */
const localSecrets = () =>
  existsSync('.dev.vars') ? [...readFileSync('.dev.vars', 'utf8').matchAll(/^([A-Z_]+)=\S/gm)].map(([, name]) => name) : [];

export default defineConfig(({ mode }) => ({
  worker: {
    name: 'iphone-world',
    entrypoint: './src/worker.ts',
    compatibilityDate: '2026-12-17',
    compatibilityFlags: ['global_fetch_strictly_public'],
    observability: { enabled: true },
    env: {
      ...(mode === 'development' || process.env.LOCAL_SECRETS ? Object.fromEntries(localSecrets().map((name) => [name, bindings.secret()])) : {}),
      ASSETS: bindings.assets(),
      // Per visitor, per minute, in each Cloudflare location.
      LIMIT_WRITES: bindings.rateLimit({ namespace: '4101', simple: { limit: 10, period: 60 } }),
      LIMIT_LOOKUPS: bindings.rateLimit({ namespace: '4102', simple: { limit: 40, period: 60 } }),
    },
    // Retries unsent shop notifications. Its regular database activity also keeps the free
    // Supabase project from being paused after a week without traffic.
    triggers: [triggers.scheduled({ schedule: '*/15 * * * *' })],
  },
}));
