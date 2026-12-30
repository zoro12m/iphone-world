# iPhone World: notes for the developer

## Start here

Read [handoff.md](handoff.md) first: the goal, where things stand, what already failed and why, and the next step.
Update it when one of these changes.

This project keeps a graph of its code and notes, made with [graphify](https://pypi.org/project/graphifyy/).
Ask it before reading files one by one, and refresh it after changing them.

```bash
pip install "graphifyy[sql]"
graphify query "how does an order get placed"
graphify section "Next"
graphify callers src/lib/supabase.ts:rpc
graphify explain "public.place_order()"
graphify update .
```

`graphify-out/GRAPH_REPORT.md` is the overview. `docs/roadmap.md` says what is done and what comes next: update it in the
same commit as the work.

## Rules

- The site is in English only. The owner does not want an Arabic version
- Free plans only, for Cloudflare and Supabase. Say so before adding anything that could cost money
- Never run migrations, change data or deploy to the live project without the owner's yes
- Prices, stock and totals come from the database, never from the browser
- Never select or return `cost_price` outside the staff desk
- Stock is counted for each colour and storage size in `product_stock`. `products.stock` is their sum, never typed by hand
- Stock changes only through `place_order`, `staff_set_order_status`, `staff_move_stock`, purchases (`save_purchase`, `undo_purchase`) and the functions for phones
  of the ledger (`ledger_sync`, `ledger_put`, `ledger_take_out`, `ledger_swap`), which all use `change_stock`, and through `staff_save_product` for the first pieces
  of a new product. So the stock book stays complete.
  Lines in `stock_movements` are never changed or deleted
- Nothing in `public` is granted to `anon` or `authenticated`. The Worker uses the secret key
- A countdown is only for a sale that really ends: `end_sale` puts the old prices back
- An order carries the total the customer saw. When the database works out another one, nothing is ordered until they agree
- Money counts as earned when it is collected: an order on the day it is delivered, a repair on the day it is picked up
- What goods cost, what the shop owes its suppliers and what it earns is only for the role `owner`. For other staff it never leaves the server
- Every purchase keeps its own cost: `product_stock.cost` is the average of what lies there, and new goods never change the cost of a sale of the past
- An accessory fits every iPhone only when `fits_all` says so. Without it and without a list, the site says nobody has checked. A Samsung, an iPad or a watch is no
  accessory (`isAccessory`), so nothing is said or asked about iPhones there
- Size, colour, price and stock in a filter always have to be true of the same piece: `src/lib/choice.ts`
- What somebody typed or chose always wins: a form reads the link and the remembered iPhone in `useLayoutEffect`, and the cursor never
  leaves a field somebody is typing in
- The gift card belongs to a phone number. Anybody can order with the number of somebody else, so the whole card shows only for an order that was delivered. The gifts are what the owner typed.
  The shop never says which gift belongs to which amount, only that the gift grows with what somebody buys: the owner does not want "buy this, get that"
- Counts of what visitors do never hold who it was. Anything new the site keeps also goes on the privacy page
- The site never changes anything in the money ledger of the owner. With a login of its own it reads the phones and asks for a sale or a payment to be written down, and
  the owner approves or declines it there. Each request has one number for ever, so it cannot count twice. Test with the made-up one in `tests/support/gateway.mjs`, never with the real
  one. Its address, its logins and its figures never go into this repository
- An IMEI shows in the staff desk only, never in the shop. So do barcodes and short codes
- Goods that are bought are "Buy stock" in the ledger, never "Money out": the owner said so
- Only `/admin` may use the camera. Nothing of its pictures is kept or sent
- When the ledger does not answer, no phone leaves the shop, and none of its phones is sold after half an hour of silence
- A phone the ledger calls "Not mjamrak" is never one more of those that are, and the desk always says so. The shop does not write it by itself: the owner decides whether customers read it
- A video of a product is made small in the browser and lies in Cloudflare KV, never in Supabase, whose free plan counts what it sends. It never plays with sound by itself, and never says where it was filmed
- An alert on a phone says what came in and its reference, never who the customer is
- The owner tries new work in the trial copy (`trial/`) before it goes live. It holds made-up data only, never anything of the real ledger or of a customer
- A copy of the shop's data holds customers. It never goes into this repository, which everyone can read, and only the role `owner` can take one
- Do not invent facts about the shop: contact details, warranty, returns, the state of a pre-owned phone, reviews, delivery times. The owner types them under
  Settings in the staff desk. Until then they stay `null` in `src/config/shop.ts`, and the site leaves them out
- Product pictures: the shop's own photos, or pictures with a licence that allows a shop to use them, listed in
  `src/data/photos.json`. No 3D renders and no drawn phones
- A photo that is uploaded goes up in two sizes and shows from `/img`, never straight from Supabase, whose free plan counts what it sends. A list uses `small()`
- Every new photo loses its background, always: the shop has no clear place to take pictures, and the owner wants only the item to show (`src/client/photos.ts`). Then it goes through the studio
  (`src/lib/studio.ts`), so all photos look like one series, in the style large brands show their products: straight, in the same light, on a pale wall in the colour of the item, with a soft shadow. Nothing on the item
  itself is painted or made up, and its colour stays: a customer has to see what they get
- A photo somebody chose is opened with `openPhoto` (`src/client/open-photo.ts`), never with `createImageBitmap` alone: phones save HEIC, which Chrome cannot open, and the owner's Samsung does
- What the customer gets on paper (`DeskPaper.tsx`) has nothing on it that only staff need, and promises only what the owner typed under Settings
- Guests can always buy, book and track without an account

## Look and motion

- Lime `#a7ca28`, ink `#1c1c1c`, Mona Sans. Tokens are at the top of `src/styles/global.css`
- The phone comes first: most customers and the owner use one. Design there, then adapt it to a computer
- **The first screen of the home page stays exactly as it is**: the line and the header above it, the three lines of the heading with the curves behind them, both buttons, the card with the question, and the
  quick links on a phone. The owner likes it and said on 30 December 2026 not to touch it, after a new one with an iPhone on a hill of lime
- Below it and on all other pages: calm and clear, one thing at a time. A picture, a sentence and one button. No words on a photo, nothing that slides over something else, no second bar that floats.
  Every page ends in the curve of the logo, with the end of the site in lime under it. Ink is for the top of the shop page, the strip of brands and the repair page, never for several blocks after each other
- A card says one thing under its price at most: sold out, what is saved, or the last pieces. Nothing lies on a photo
- Headings, prices and other large numbers have the letters of the text, a little bolder (`--bold` in `src/styles/global.css`), in normal width. The few words that are really large are lighter (`--show`). The owner found the wide and heavy ones of before too much
- "Which iPhone do you have?" comes first, and the shop follows the answer
- The shop page opens like the stores of the large brands: one iPhone in the light, its name, its price, one lime button. The owner turned down swinging phones
  there, and also a shelf with cases and headphones. The parts of the shop are words, never pictures. The phone at the top is always one that can be bought today
- The owner wants every page calm and clear to somebody who sees it for the first time. The first screen of the home page has two buttons and one
  question. Something new takes the place of something else, or gets a page of its own
- On 30 December 2026 the owner turned down a home page with one dark photo on the whole first screen, other gaps on the cards of products, and a comparison of two iPhones on the page of a phone.
  The same day they said that the site looks cheap, and asked for a new design of the shop, the phone first. They found the first try of it crowded
- The desk opens with the money collected as the largest number, what staff do all day right under it, and what waits next to it. Notices come after that. The owner chose it on 30 December 2026
- The names of the brands pass by below the first screen of the home page: the owner asked for it. Names only, never a logo of another company, and nothing that
  sounds like an official partner. A short green dash stands between two names: the owner chose it, and turned down the leaf of the logo there. The strip stays thin, 54 px on a computer and 44 px
  on a phone: a thicker one was too much for the owner. Its letters are those of the menu, which the owner chose from four. The owner types the names under Settings
- The curve from the logo is the one shared gesture. Reuse it instead of adding a new effect
- Interface motion stays under 300 ms, except the first screen, the light at the top of the shop page, the strip with the names of the brands, the truck, the wave and the lamp of the desk. Always support reduced motion
- Plain sentences. No labels above headings, no numbering that is not a sequence, no words in capitals

## Before a commit

```bash
npm run check
npm test
npm run test:e2e
```

In a cloud session, start the browser tests with `CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:e2e -- --trace off`.

Run `npm test` and the browser tests one after the other. They share one local database, and `npm test` deletes its orders.
`npm run test:e2e` resets that database first. Calling `playwright test` directly does not, and leftovers make tests fail.

Browser tests run against the production build, which can differ from `npm run dev`. Check animations there too.
