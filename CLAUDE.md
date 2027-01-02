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
- Stock changes only through `place_order`, `staff_set_order_status`, `staff_edit_order`, `staff_return_item`, `staff_move_stock`, `staff_save_list`, `customer_answer` when a customer cancels, purchases (`save_purchase`, `undo_purchase`) and the functions for phones
  of the ledger (`ledger_sync`, `ledger_put`, `ledger_take_out`, `ledger_swap`), which all use `change_stock`, and through `staff_save_product` (also for `staff_add_products`) for the first pieces
  of a new product. So the stock book stays complete.
  Lines in `stock_movements` are never changed or deleted
- Nothing in `public` is granted to `anon` or `authenticated`. The Worker uses the secret key
- A countdown is only for a sale that really ends: `end_sale` puts the old prices back
- Nobody can put more of a piece into the bag than there are, on a card, on its page, in the bag or in an order staff write down. The line of the bag knows how many there are (`most`), and
  the answer of the shop always wins. What was too much goes out again, and the bag says so. The database refuses it as well
- An order carries the total the customer saw. When the database works out another one, nothing is ordered until they agree
- The link of a customer (`link_key`) opens their order without a phone number. It goes only to that customer: in the answer to the order and in the ready messages of the desk. No page, list, log or alert shows it
- A customer cancels only what nobody has started. Once an order is confirmed, they talk to the shop
- Where somebody is, is asked only after their own tap in the bag, goes along with that one order, and is kept nowhere else
- What a customer wrote about an order shows in the shop only with their yes, and only when the owner puts it there. Whish and OMT show only when the owner typed where the money goes
- Money counts as earned when it is collected: an order on the day it is delivered, a repair on the day it is picked up
- What goods cost, what the shop owes its suppliers and what it earns is only for the role `owner`. For other staff it never leaves the server
- Every purchase keeps its own cost: `product_stock.cost` is the average of what lies there, and new goods never change the cost of a sale of the past
- An accessory fits every iPhone only when `fits_all` says so. Without it and without a list, the site says nobody has checked. A Samsung, an iPad or a watch is no
  accessory (`isAccessory`), so nothing is said or asked about iPhones there
- What was checked on a pre-owned phone shows only where staff ticked it on that one. An offer for many keeps every old price in `sale_before`, and every price that changes writes itself into `price_book`
- Size, colour, price and stock in a filter always have to be true of the same piece: `src/lib/choice.ts`
- The shop shows 24 products first, but search, filters, counts and sorting always look at all of them. Its cards are drawn by `src/lib/look.ts` and `src/lib/shelf.ts`, on the server and in the
  browser alike. A browser test that looks for one product searches for its name: it may not be among the first 24
- The desk is sent only what changed since it looked last (`desk_marks`). What it reads from a new table counts as "the rest" by itself. Goods that somebody has to see at once also need `products.updated_at`
- What somebody typed or chose always wins: a form reads the link and the remembered iPhone in `useLayoutEffect`, and the cursor never
  leaves a field somebody is typing in. A box that also follows the database uses `useFollow` (`src/islands/ui.tsx`), never `useEffect`
- The gift card belongs to a phone number. Anybody can order with the number of somebody else, so the whole card shows only for an order that was delivered. The gifts are what the owner typed.
  The shop never says which gift belongs to which amount, only that the gift grows with what somebody buys: the owner does not want "buy this, get that"
- Counts of what visitors do never hold who it was. Anything new the site keeps also goes on the privacy page
- Where a visit began and how quick it was are words from a fixed list, in `src/lib/visit.ts` and in `count_event` alike. Never an address
- What the team writes about a customer never leaves the desk. A customer who asks is forgotten (`erase_customer`): their name goes, what was sold stays. Anything new that holds a name or a number belongs into that function too
- A setting, a price or an account that changes goes into `staff_log` through `note()`. Who sold how much, the goal and the log are only for the role `owner`
- The second step to sign in is a choice of each person. Its key is locked with the secret of the Worker, so it has to be off before that secret changes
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
  `src/data/photos.json`. No 3D renders and no drawn phones. A photo of the shop cut out of its wall lies in `public/cut/`, and `src/data/cuts.ts` says which belongs to which
- A photo that is uploaded goes up in two sizes and shows from `/img`, never straight from Supabase, whose free plan counts what it sends. A list uses `small()`
- Every new photo loses its background, always: the shop has no clear place to take pictures, and the owner wants only the item to show (`src/client/photos.ts`). Only photos of the shop itself on the About page keep it. Then it goes through the studio
  (`src/lib/studio.ts`), so all photos look like one series, in the style large brands show their products: straight, in the same light, on a pale wall in the colour of the item, with a soft shadow. Nothing on the item
  itself is painted or made up, and its colour stays: a customer has to see what they get
- **An item never loses a piece.** What Cloudflare answers is only an opinion: it gets the photo with room around it, and `src/lib/backdrop.ts` holds its answer against the photo. Where the two do not agree the background stays, and the desk says why.
  Whoever changes something there tries it on many photos first, also on those that fill their photo to the edge, and looks at the pictures, not only at the numbers
- The desk never stands still for a photo and never makes somebody wait for it: what takes time runs in a worker, and Save waits by itself
- No photo is refused for being small, heavy or of a rare kind, and every photo ends up with 2000 pixels: the owner wants all of them in high resolution, always. A network in the browser of the desk (`src/client/sharp.ts`) draws a small or a soft one anew, and what it drew is always held against the photo it came from (`trueTo` in `src/lib/enlarge.ts`), so nothing is on it that was not there. Never show what such a network drew without that, and never believe that it worked because it says so: measure the edges
- A desk can stay open for days. It compares its own print with the one of the server (`src/lib/build.ts`) and loads again or asks. Whoever changes how a photo is made raises `RECIPE` in `src/lib/photo-size.ts`, so an old desk
  cannot go on with the old way
- A photo somebody chose is opened with `openPhoto` (`src/client/open-photo.ts`), never with `createImageBitmap` alone: phones save HEIC, which Chrome cannot open, and the owner's Samsung does
- What the customer gets on paper (`DeskPaper.tsx`) has nothing on it that only staff need, and promises only what the owner typed under Settings
- A phone number is checked by `phoneProblem` and written by `tidyPhone` (`src/lib/phone.ts`), in the browser and on the server. Search and the shop page understand words in one place, `src/lib/words.ts`
- What a browser remembers (`src/client/mine.ts`) stays on the device, never holds a phone number without the customer's yes, and stands on the privacy page
- `public/sw.js` keeps one page, the one for no internet, and nothing else. It never touches `/admin` or `/api`, and never answers in place of the site while there is a connection
- The day an order comes is worked out from what the owner typed for the area and the opening hours (`src/lib/due.ts`). When one of the two is missing, no day is said
- A bag somebody sent goes into a bag only with a tap, and its names and prices come from the shop, never from the link
- Guests can always buy, book and track without an account

## Look and motion

- **The look of the shop is the third test page of 30 December 2026**, which the owner likes, asked to change until it was right, and wanted live on 31 December. It holds on every page of the shop.
  It lives in `src/styles/shop.css`, for pages whose `<html>` has the class `site`. **The desk has a look of its own**: `src/styles/global.css` and `desk.css`, in Mona Sans
- Colours: the lime of the logo `#a7ca28` and black `#141512`. Black is for words, the main buttons and the end of the page. Lime is only for the one thing that comes next, for what is chosen and for small signs, never for everything
- Letters: Poppins for headings, prices and names, Inter for text. Both lie on the site, never on another server. Spaces in steps of 8 px, corners from `--r1` to `--r4`, two shadows
- A small word in capitals stands over the heading of a part (`.eyebrow`). It is the only place with capitals
- Cards are white, all of one height in a row, with the price and the button of all of them on one line. Nothing lies on a photo
- The phone comes first: most customers and the owner use one. Design there, then adapt it to a computer
- The first screen of the home page keeps its places and its words: the three lines, both buttons, the question. Behind them are the curves of the logo and the planets: a large Saturn with the apple of the shop's own logo,
  and two small ones with the logos of **Samsung and Huawei**. The owner asked for those two logos. Everywhere else a brand is a name only, and nothing sounds like an official partner. The end of every page says that the shop is
  no dealer of either
- A planet cracks with each tap, bursts with the third and comes back (`src/client/planets.ts`). The owner asked for it on 31 December 2026, for all three. Its pieces are cut out of the drawing on the page, so there is
  only one drawing. It takes no tap away from a button, and nothing on the page says that it is there
- A light passes over the logo in the header all the time. The names of the brands and the reviews pass by slowly and never stop, and there is no button for it to see: the owner said so. Whoever comes with the keyboard
  finds one (`[data-stop]`), because standing still has to be possible for everybody. With less motion everything stands
- **Reviews are real or they are not there.** The owner types them in the desk under Website, Reviews, with the yes of the customer. They are small white squares: large ones were too much for the owner
- **A repair is one message**: one field, one button, WhatsApp. No words to touch and no example of a chat, the owner found both confusing. Without a WhatsApp number in the desk the old form is there
- "Which iPhone do you have?" comes first, and the shop follows the answer
- The owner wants every page calm and clear to somebody who sees it for the first time. Something new takes the place of something else, or gets a page of its own. They found large cards and heavy letters too much, more than once
- **The desk has five places and no more**: Dashboard, Orders, Products, Website, Settings. The owner asked on 31 December 2026 for a desk that is simple, professional and has everything. Something new goes into one of the
  five, as a part of a switch or a list, never as a sixth. A product and its stock are one line of one list. Something read only now and then is one tap further
- **What stands on the home page is the owner's choice**, under Website: which products, in which order, their picture and words. What the desk shows there is what customers see, from the same function (`src/lib/home.ts`).
  Without a choice the shop chooses. Prices and stock are never typed there. A new arrival may stand there without a product, with the owner's own picture and words. Then it says no price, and its "Buy now" opens the product
  chosen for it: the owner asked for that on 1 January 2027
- A form of the desk saves only its own part. What it leaves out stays as it was
- The desk opens with the money collected as the largest number, what staff do all day right under it, and what waits next to it. Notices come after that. The owner chose it on 30 December 2026
- The curve from the logo is the one shared gesture. Reuse it instead of adding a new effect
- Interface motion stays under 300 ms, except the planets, the light on the logo, what passes by, the banner with the new iPhones, the truck, the wave and the lamp of the desk. Always support reduced motion
- Plain sentences, and the same words for the same thing everywhere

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
