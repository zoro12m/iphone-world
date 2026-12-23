# How it works

## The path of a request

Browser → Cloudflare Worker (Astro pages and `/api/*`) → Supabase Data API → Postgres.

The browser never talks to the shop's tables. Only the Worker holds the secret key. The one direct link from the browser
to Supabase is customer sign-in, which uses the publishable key.

## Pages and islands

Pages are HTML from the Worker (`src/pages`, `src/components`). Parts that need state are Preact islands (`src/islands`):
`Buy`, `Checkout` with `Truck`, `Repair`, `TradeIn`, `Track`, `Account`, `Ask`, and the staff desk `Desk` with
`DeskProducts` and `DeskPrices`. The bag lives in the customer's browser (`src/client/bag.ts`).

## Orders

`Checkout` asks `/api/quote` for prices and sends `/api/orders`. The database function `place_order` does everything in one
transaction: it locks the products, checks stock, works out the price itself, takes the stock and writes the order and the
shop's notification. Each form has a key, so a retry after a lost connection returns the same order instead of a second one.

## Catalogue

`getCatalog` reads five small tables in parallel and keeps them for 30 seconds in the Worker. Public pages are also kept at
Cloudflare for 60 seconds. If Supabase is down, customers get the last good copy. Without Supabase settings the site uses
`src/data/sample.json` and says so on the page.

## Staff desk

`/admin` signs in against the existing `admins` table. The session is a signed cookie for 12 hours, and every request checks
that the person is still active. Five wrong passwords lock that email for 15 minutes.

## Notifications

New orders, repairs, trade-ins and questions are written to `notifications` together with the order, sent to Telegram right
after, and retried every 15 minutes by the scheduled job in `src/worker.ts`.

## Motion

- Hero: `src/client/pendulum.ts` swings the phone on its cable. The cable divides the question from the answer.
- Order button: `src/islands/Truck.tsx` becomes a truck while the order is sent and leaves only when the order is confirmed.
- Sign-in: `src/client/wave.ts` floods the card and drains to the other side.
- The curve inside the logo is the shared gesture: button hover, colour changes on phones, the truck's side.

Everything stands still for people who ask their device for less motion.

## Security

`src/middleware.ts` adds the headers. Only our own scripts can run. `src/lib/api.ts` checks the origin, limits tries per
visitor, validates every field and turns errors into plain messages. Cost prices are read only by the staff desk.
