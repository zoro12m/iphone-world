# iPhone World

The shop's website: iPhones and accessories, repair booking, trade-ins, order tracking, customer accounts and a staff desk.
It runs on the free plans of Cloudflare Workers and Supabase.

- What is done and what comes next: [docs/roadmap.md](docs/roadmap.md)
- Putting it online, step by step: [docs/launch.md](docs/launch.md)
- How the pieces fit together: [docs/how-it-works.md](docs/how-it-works.md)

## Run it

```bash
npm install
npm run dev
```

Without any settings the site shows example products and nothing is sent anywhere.
To try real orders on your machine, copy `.dev.vars.example` to `.dev.vars` and follow the notes in it.

| Command | What it does |
| --- | --- |
| `npm run dev` | Site at http://localhost:4321, updates as you edit |
| `npm run check` | Finds type errors |
| `npm run db start` | Local copy of the database with example data (needs Postgres and PostgREST) |
| `npm test` | Database and unit tests: filters, the guide, double orders, overselling, the stock book, sales figures, tracking privacy, staff accounts |
| `npm run test:e2e` | Browser tests on desktop and phone sizes |
| `npm run build` | Production build |
| `npm run deploy` | Build and publish to Cloudflare |

## Change the usual things

- Phone, WhatsApp, address, opening hours, social links, the line above every page, warranty and returns: Settings in the staff desk at `/admin`
- Products, photos, stock, prices, repair prices, trade-in values, delivery areas, promo codes: the same staff desk
- Colours, type and buttons: the top of `src/styles/global.css`
- The iPhone at the top of the shop page: it follows the products. Its pictures are listed in `src/lib/star.ts`, its words are in `src/components/ShopTop.astro`
- The brands that pass by on the home page: Settings in the staff desk, Brands
- The first words on the home page: `src/components/Hero.astro`
