# How it works

## The path of a request

Browser → Cloudflare Worker (Astro pages and `/api/*`) → Supabase Data API → Postgres.

The browser never talks to the shop's tables. Only the Worker holds the secret key. The one direct link from the browser
to Supabase is customer sign-in, which uses the publishable key.

## Pages and islands

Pages are HTML from the Worker (`src/pages`, `src/components`). Parts that need state are Preact islands (`src/islands`):
`Buy`, `Checkout` with `Truck`, `Repair`, `TradeIn`, `Track`, `Account`, `Ask`, and the staff desk `Desk` with one file for each
part, from `DeskLogin` to `DeskSettings`. The bag lives in the customer's browser (`src/client/bag.ts`).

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
that the person is still active and that the password has not changed since. Five wrong passwords lock that email for 15 minutes.
Only an owner can add or change staff accounts.

| Part | What it does |
| --- | --- |
| Dashboard | What needs doing now, sales next to the period before, 30 days as bars, what sold most, what runs low, what is still missing |
| Orders, Repairs, Trade-ins, Messages | The work, newest first. Search also finds finished work of any age. Orders can be printed |
| Stock | What is on the shelf and what it is worth. Sell, receive, take back, write off or count. Everything in and out below it |
| Products | Everything about a product, with photos, copy and delete, and the categories |
| Prices | Repairs, trade-in values, delivery areas, free delivery, promo codes |
| Customers | One line per phone number, from orders, repairs and trade-ins |
| Settings | Shop details, own password, team |

The desk asks for new work when a part is opened, when someone comes back to the page, and every minute. It waits while
something is being edited. Everything it reads or changes goes through `/api/staff/*`, with a limit
of 300 requests a minute, because everybody in the shop shares one internet address.

## The stock book

Two triggers on `products` write a line in `stock_movements` whenever the stock changes, whoever changed it. The functions that
change stock say why: an online order, a cancelled order, or what staff chose in the desk. A change without a reason, such as one
typed straight into the database, is written as an edit. Lines can be added but never changed or removed.

`staff_sales` adds up online orders that were not cancelled, sales at the counter less returns, and collected repairs. Days begin at
midnight in Lebanon. Profit counts only products whose cost is known.

## Shop details

Phone, address, hours, links and the line above every page are in the `settings` table, under the names the old shop used.
`src/lib/shop.ts` reads them for every page and keeps them for a minute. What is missing is left out of the page.

## Old links

This site takes the place of an older shop at the same address. `src/lib/old-links.ts` knows its pages and filters, and
`src/middleware.ts` sends each to the matching page here.

## Notifications

New orders, repairs, trade-ins and questions are written to `notifications` together with the order, sent to Telegram right
after, and retried every 15 minutes by the scheduled job in `src/worker.ts`.

## Motion

- Hero: `src/client/pendulum.ts` swings the phones on their cable. The cable wipes the question away; the question changes at
  the far left, where nobody sees it, and the way back reveals the next one. It can be grabbed, thrown and paused
- Order button: `src/islands/Truck.tsx` becomes a truck while the order is sent and leaves only when the order is confirmed.
- Sign-in: `src/client/wave.ts` floods the card and drains to the other side.
- The curve inside the logo is the shared gesture: button hover, colour changes on phones, the truck's side.

Taps before a part of the page has finished loading are kept and repeated by `src/client/early.ts`.

Everything stands still for people who ask their device for less motion.

## Security

`src/middleware.ts` adds the headers. Only our own scripts can run. `src/lib/api.ts` checks the origin, limits tries per
visitor, validates every field and turns errors into plain messages. Cost prices are read only by the staff desk.

## Finding things

- The search box (`src/islands/Finder.tsx`) loads one small list from `/api/find` when it is first used, and searches it in the
  browser with `src/client/find.ts`. "Broken screen 14" leads to the repair page with the phone and the problem already chosen
- `src/lib/kind.ts` sorts products into groups by name, for the tiles, the shop filters and the search box
- `src/lib/photos.ts` gives a product the licensed photo of the same model and colour when it has no photo of its own.
  `/credits` names the sources
