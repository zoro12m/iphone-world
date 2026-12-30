import { existsSync, readFileSync } from 'node:fs';
import { bindings, defineConfig, triggers } from 'cf/config';

/**
 * Everything here fits the Workers Free plan.
 *
 * The Worker is called "new", so a deploy can never replace the old shop, which is the Worker "shop" in the owner's Cloudflare
 * account. This site takes over shop.iphoneworld.workers.dev when the name here becomes "shop". Only on the owner's word.
 * This site has its own database. The SUPABASE_SECRET_KEY of the old Worker belongs to the old database and does not
 * open this one: see docs/launch.md.
 *
 * Secrets are listed in .dev.vars.example. They are added in the Cloudflare dashboard, not declared here, because a
 * declared secret is a required one and the site must also be able to run without them, on sample data.
 * Locally, whatever is in .dev.vars is declared, so `npm run dev` can read it.
 */
const localSecrets = () =>
  existsSync('.dev.vars') ? [...readFileSync('.dev.vars', 'utf8').matchAll(/^([A-Z_]+)=\S/gm)].map(([, name]) => name) : [];

/** The Supabase project `iphone-world`. Both values are public: every customer's browser gets them to sign in. */
const database = () => ({
  SUPABASE_URL: bindings.text('https://liwflkbcewmiqbkusrqt.supabase.co'),
  SUPABASE_PUBLISHABLE_KEY: bindings.text('sb_publishable_SIVPWTXfbs8riMHLez8tKA_hli1-t-8'),
});

export default defineConfig(({ mode }) => ({
  worker: {
    name: 'new',
    workersDev: true,
    // Otherwise every version gets a public address of its own, which Google could find.
    previewUrls: false,
    entrypoint: './src/worker.ts',
    compatibilityDate: '2026-12-17',
    compatibilityFlags: ['global_fetch_strictly_public'],
    observability: { enabled: true },
    env: {
      ...(mode === 'development' || process.env.LOCAL_SECRETS
        ? Object.fromEntries(localSecrets().map((name) => [name, bindings.secret()]))
        : process.env.SAMPLE_DATA ? {} : database()),
      ASSETS: bindings.assets(),
      // The weekly copies of the shop: private, and not with Supabase, so one accident cannot take both. See src/lib/backup.ts.
      // The number only says which store it is. Nobody can open it with that.
      BACKUPS: bindings.kv({ id: 'af01c1ba1836438f93686da4ea803c9b' }),
      // The films of products: src/lib/films.ts. A store of its own, because everybody may see them. Without a number Cloudflare makes it with the first deploy.
      FILMS: bindings.kv(),
      // Takes the background off a product photo: src/pages/api/staff/cutout.ts. 5,000 photos a month are free, and then it stops until the next
      // month. It cannot cost anything without a paid plan of Cloudflare Images.
      IMAGES: bindings.images(),
      // Per visitor, per minute, in each Cloudflare location.
      LIMIT_WRITES: bindings.rateLimit({ namespace: '4101', simple: { limit: 10, period: 60 } }),
      LIMIT_LOOKUPS: bindings.rateLimit({ namespace: '4102', simple: { limit: 40, period: 60 } }),
      // Everybody in the shop shares one address, and counting the shelves is quick work.
      LIMIT_STAFF: bindings.rateLimit({ namespace: '4103', simple: { limit: 300, period: 60 } }),
    },
    // Makes the weekly copy when it is time, and retries unsent shop notifications. Its regular database activity also keeps the free
    // Supabase project from being paused after a week without traffic.
    triggers: [triggers.scheduled({ schedule: '*/15 * * * *' })],
  },
}));
