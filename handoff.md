# Handoff

Written anew on 28 December 2026 for whoever continues, with no memory of the work before. The state below was looked up on 29 December, on the live systems, without
changing anything there. The file before this one is in Git: `git show 5b76604:handoff.md`.

**Brought up to date on 1 January 2027, 09:30 UTC.** At 09:04 UTC the rest of the ideas of the report went live, with four migrations and the owner's yes ("do the rest of the ideas in the trial copy and make them live"). At 05:54 UTC the two rounds of checks and everything they asked for went live, 90 changes with two migrations, with the owner's yes. Before that, 31 December was a day with four releases: in the morning the look of the third test page, the video, the corrections of the desk and "Not mjamrak", and at 08:46 UTC the simpler desk with Website. At 09:32 UTC came the bag that never holds more than there are, and the planets that break. At 14:09 UTC came the faster shop and desk, with one migration. **No code waits for a yes.** Section 4 begins with the newest.

**Read this first.** While work waits for a yes, the newest version of this file is on the branch `claude/next-version`. The branch that is
live holds an older one. Rules are in [CLAUDE.md](CLAUDE.md), everything that is done in [docs/roadmap.md](docs/roadmap.md), how it works in
[docs/how-it-works.md](docs/how-it-works.md). When this file and the live site disagree, believe the live site and correct this file.

## 1. The goal

A professional website for **iPhone World**, a shop in Tripoli, Lebanon. It sells iPhones, other products and accessories, and takes repairs, trade-ins and questions.
It should lead in its city, ahead of Mobile Zone (`mobilezone-leb.com`), and stay calm and clear to somebody who sees it for the first time. The desk at `/admin`
runs the shop: orders, stock, buying, prices. It is linked with the money ledger the owner has already, so that stock and money are written down once and confirmed on both sides.

What the owner decided, and what stays true:

- Free plans only, for Cloudflare and Supabase. Say so before adding anything that could cost money
- English only. No Arabic version
- Real photos only. No 3D renders and no drawn phones
- Calm pages. Something new takes the place of something else, or gets a page of its own
- New work is tried in the trial copy first. **Nothing goes live without a yes for that release**
- The old shop stays open and untouched until the owner says **"switch"**
- From Mobile Zone we take ideas, never the logo, photos, text or exact colours
- The owner writes in Lebanese Arabic or in English, and asks for the best quality. Answer in the language of the message, short and plain

## 2. Where things stand

| What | State on 1 January 2027 |
| --- | --- |
| Live site, https://new.iphoneworld.workers.dev | **Live since 2 January 2027, 14:35 UTC: commit `6782136`**, no item loses a piece and the desk does not wait for a photo (section 4). Afterwards 15 pages on a phone and on a computer: nothing wrong, and three photos went whole through the very files of the live site, with the saved answers of the network that ran here. Before that, since 07:12 UTC, commit `228e50d`, photos that really become sharper and a banner that shows all it has (section 4), since 06:17 UTC, commit `0e7c434`, a desk that notices when it is old. Afterwards 15 pages on a phone and on a computer: nothing wrong. Before that, since 1 January, 21:41 UTC, commit `c84962d`, what a look at the live site as a customer found (section 4). Afterwards 15 pages on a phone and on a computer: nothing wrong. Nothing was sent, and nobody has looked at the desk signed in. Before that, since 21:18 UTC, commit `22c95dc`, with every photo in high resolution, since 20:22 UTC, commit `1fdd466`, which refuses no photo for its size, and since 10:21 UTC, commit `9df3c69`, with the new arrivals of the owner's own, and since 09:04 UTC, commit `b5eb0f8`, Cloudflare version `1e28d908`, with the rest of the ideas. Afterwards 208 checks on the live site, on a phone and on a computer, the new pages among them: nothing wrong, and no error in the logs of the database. No order was sent, and nobody but the owner can look at the desk signed in. The version before was `7d4b601d`, commit `6befc95`, live since 05:54 UTC. Afterwards 128 checks on the live site, on a phone and on a computer: every page opens, fits and has no error. No order was sent. Customers cancel and answer by themselves with a link of their own, every iPhone has a page, and the desk takes many products from a list. The version before was `2c3d293f`, commit `a7bdac2`. The shop shows 24 products first, and the desk is sent only what changed. The bag never holds more than there are, and the planets of the home page break. The desk has five places, and under Website the owner chooses what stands on the home page. Until they choose something, the home page is the same as before. **It has the look of the third test page on every page of the shop**, a video for each product, reviews typed in the desk, the corrections of the desk and "Not mjamrak". Every page was opened on a phone and a computer afterwards: nothing missing, nothing too wide. |
| Gift card | Online but switched off: the owner types the gifts first, more than one, or the card does not say that the gift grows |
| Database, Supabase `iphone-world` (`liwflkbcewmiqbkusrqt`) | Live, with all 23 migrations. The newest four are `more_about_orders`, `more_about_goods`, `numbers_and_team` and `offers_and_topics`, put in on 1 January 2027 between 08:58 and 09:02 UTC, before the code, with the owner's yes. Afterwards all 101 functions, 452 columns, every index, rule and trigger were the same, letter for letter, as the tested ones, and orders, links, goods, stock, the stock book and settings were as before. Nothing in it is open to the public |
| Link with the ledger | Works, looked at every few minutes, no problem reported, all three permissions ticked. Since 31 December the site knows "Not mjamrak", the word the ledger got on 30 December. Of its phones, two are in the shop. The others are in the desk and wait for a price |
| Still empty in the desk | Opening hours, delivery areas, warranty and returns, trade-in values, and nearly all repair prices |
| Emails when the site needs help | On since 31 December, with the owner's yes: two alerts in their Cloudflare account, near the free daily limit and when errors begin. A third one made only for a test went off by itself with the true number of requests, nine minutes after it was made, and Cloudflare noted the email as sent. It was deleted again. Whether the emails reached the inbox only the owner can say. What they count and what they cannot see is in how-it-works, under Alerts |
| Alerts for new orders | On for one Windows computer since 25 December. **Not on for the owner's phone yet** |
| Copy of the data | The weekly one came by itself on 1 January 2027, 08:45 UTC. Since 09:04 UTC the shop makes one **every day**. The owner can make one at any time, under Settings, Backups |
| Old shop, https://shop.iphoneworld.workers.dev | Still online on the Worker `shop`, with its own database `iPhone-world-store` (`lofgqytusxvlsazknhgp`) |
| Test page, apart from the site | A redesign of the views of the shop, inspired by Mobile Zone, in one private page of the owner's Claude account: **"TEST: iPhone World"**. It holds the first version with the new home page of 30 December, afternoon, since the evening the menu, filters and cards that move like Mobile Zone's, and since the night the new letters and words: see section 4. The owner turned down an earlier second round of changes on the style, and they were taken out the same day. Its source is `design-test/`, which is **not in Git**: it lies only in the container of the session that made it. It is not the trial copy, and nothing of it is on the site |
| Second test page | **"TEST 2: iPhone World"**, a page of its own in the same account, private to the owner. A second look for the same views, made on 30 December, late: see section 4. The first one was not touched. Its source is `design-test-2/`, also **not in Git**. The owner judged it on 30 December: see the third one |
| Third test page | **"TEST 3: iPhone World"**, a page of its own, private to the owner. **Its look is the look of the site since 31 December.** Its source is `design-test-3/`, not in Git, and nothing needs it any more |
| Trial copy | The shop, the desk and the ledger on made-up data, in one private page of the owner's Claude account: "نسخة تجريبية: الموقع وسيستمك". The same as the live site was on 1 January 2027, 09:04 UTC: the new arrivals of the owner's own and the small photos are not in it yet |
| Tests, run on 2 January, for the version that is live | 432 for the database and the rules and 361 in the browser pass, 1 is skipped on purpose, no type errors |
| Tests, run on 1 January, for the version of that day | 383 for the database and the rules and 348 in the browser pass, 1 is skipped on purpose, no type errors. All 28 walks of the trial copy pass. The code of before ran 246 browser tests on the new database, so going back to `7d4b601d` needs no change of the database. Tried with 5,000 products and 50,000 orders (`tests/big/many.sql`): every part answers in less than a second |
| Tests, run on 1 January, for the version before it | 312 for the database and the rules and 296 in the browser pass, 1 is skipped on purpose, no type errors. All 28 walks of the trial copy pass, with a new one for an order a customer cancels, the page of an iPhone, a list of products and a picture to post. The big check (`tests/big/`): about 40,000 comparisons, nothing wrong |
| Tests, run on 31 December, for the versions before it | 250 for the database and the rules and 256 in the browser pass, 1 is skipped on purpose, no type errors. All walks of the trial copy pass, with a new one for the planets and the bag. The big check (`tests/big/`, 560 products, more than 33,000 comparisons, 49 screens of the desk on a phone and on a computer) ran for the version before it and found nothing wrong. **For the version that is live since 14:09 UTC**: 260 and 258 pass, 1 is skipped on purpose, all 24 walks of the trial copy, the big check with nothing wrong, and a rush of 150 people at once without an error |

The branches of this repository, which everybody can read:

| Branch | What it is |
| --- | --- |
| `claude/charming-noether-s1we56` | **Live.** Cloudflare publishes every push to it within about a minute |
| `claude/next-version` | Where new work goes. Pushing to it publishes nothing |
| `main` | Only the first commit. That is known and harmless |

## 3. Files involved

What the newest work touches:

| File | What it is for |
| --- | --- |
| `src/lib/shelf.ts`, `look.ts`, `goods.ts`, `src/pages/shop/index.astro` | **The list of the shop**: which products, in which order, how many, and how a card is drawn. The same on the server and in the browser |
| `src/lib/staff.ts`, `src/pages/api/staff/desk.ts`, `src/islands/Desk.tsx`, `supabase/migrations/20261231140820_desk_marks.sql` | The desk that is sent only what changed |
| `src/pages/video/[name].ts`, `src/lib/films.ts` | A film in parts |
| `astro.config.mjs` (`codeSplitting`), `public/_headers` | Fewer files for each visit |
| `src/lib/home.ts` | **What stands on the home page**: what the owner chose, what the shop adds, and why something does not show. The page and the desk use the same function |
| `src/islands/DeskWebsite.tsx`, `DeskHome.tsx` | The place Website in the desk, and in it the banner and the rows |
| `src/islands/desk-types.ts` (`menu`, `areaAt`), `Desk.tsx`, `desk-parts.tsx` (`Rooms`) | The five places, old addresses, the list of parts of Website and Settings |
| `src/islands/DeskProducts.tsx`, `DeskStock.tsx` | One list for products and stock, the window to sell and receive, the stock book |
| `src/client/film.ts`, `film-maker.ts`, `src/lib/video.ts`, `films.ts`, `src/pages/api/staff/video.ts`, `src/pages/video/` | The video of a product: made small in the browser, kept in Cloudflare KV, shown in parts |
| `supabase/migrations/20261231063242_not_mjamrak.sql`, `src/lib/firestore.ts`, `src/islands/DeskLedger.tsx` | Phones that are not mjamrak |
| `src/islands/desk-parts.tsx` (`useMore`), `src/lib/bidi.ts` | Long lists in parts, names in Arabic next to numbers |
| `src/client/sharp.ts`, `src/client/sharp-net.ts`, `src/lib/sharp.ts`, `src/lib/enlarge.ts`, `src/client/studio-work.ts` | Every photo in high resolution: drawn larger by a network in the browser of the desk, held against the one it came from |
| `tests/big/` | The big check, with its own README |
| `src/styles/shop.css`, `src/layouts/Page.astro` | **The look of the shop**, for pages with the class `site` on `<html>`. The desk is not one of them |
| `src/lib/card.ts`, `src/components/CardLook.astro` | The card of a product, written once for every list |
| `src/components/Planets.astro`, `src/config/marks.ts`, `LitLogo.astro`, `Arrivals.astro`, `Brands.astro` | What moves on the home page and in the header. `src/client/still.ts` stops all of it |
| `src/client/planets.ts`, `src/lib/shatter.ts` | The planets that break: what is drawn, and the numbers behind it |
| `src/client/bag.ts` | The bag, and how many of a piece can be in it |
| `src/lib/reviews.ts`, `src/components/Reviews.astro`, `src/islands/DeskSettings.tsx` | Reviews: read, shown, typed |
| `src/components/RepairMessage.astro`, `src/pages/repair.astro` | A repair as one message |
| `src/data/cuts.ts`, `public/cut/` | The shop's own photos without their wall |
| `src/styles/global.css`, "page moves", and `src/client/move.js` | The change from page to page. The trial copy does the same by hand in `trial/index.html`, because its pages lie in frames |
| `src/islands/DeskDashboard.tsx`, `Desk.tsx`, `desk.css` | The dashboard, and the menu that folds |
| `src/pages/api/staff/cutout.ts`, `cloudflare.config.ts` | Asks Cloudflare Images for the product without its background. The binding `IMAGES` |
| `src/lib/backdrop.ts` | **Where an item ends**: the plain wall, its shadows, the answer of Cloudflare held against the photo, a hand over the item |
| `src/lib/cutout.ts` | Only arithmetic: where the product is, clean edges, its place in the square |
| `src/client/photos.ts`, `src/islands/DeskFrame.tsx` | Everything the desk does with a photo before it is sent, which was in `DeskProducts.tsx` before. The frame around an item |
| `src/lib/photo-file.ts` | Looks whether a file is a photo, for both addresses that take one |
| `trial/server/pictures.js`, `cutter.js` | The stand-in of the trial. A small open model in the browser, so any photo works there |

The rest of the site:

| File or folder | What it is for |
| --- | --- |
| `cloudflare.config.ts`, `.node-version` | Name of the Worker (`new`), limits, public address of the database, the Node version Cloudflare builds with |
| `supabase/migrations/` | The database. Never edit a file that is applied, add a new one |
| `src/worker.ts`, `src/middleware.ts` | Entry of the site, the job every 15 minutes, old links, the end of a sale, security headers |
| `src/pages/`, `src/pages/api/` | Pages, and the server side of every form |
| `src/islands/` | Interactive parts: bag, checkout, repairs, tracking. `Desk*.tsx` is the desk at `/admin`, `Desk.tsx` its frame |
| `src/lib/supabase.ts`, `catalog.ts`, `staff.ts` | Talking to the database, the products, the sign-in of staff |
| `src/lib/ledger.ts`, `firestore.ts`, `ledger-names.ts`, `ledger-check.ts`, `locked.ts`, `src/islands/DeskLedger.tsx`, `DeskCheck.tsx` | The link with the ledger: reading its phones, sending sales and payments, comparing both |
| `src/lib/buying.ts`, `src/islands/DeskBuying.tsx` | Purchases, suppliers, what to buy |
| `src/client/open-photo.ts`, `src/client/photo-reader.worker.ts` | Opens the photos a browser cannot: HEIC, and very large ones |
| `src/lib/codes.ts`, `src/client/scan.ts`, `src/islands/DeskScan.tsx`, `DeskLabels.tsx` | Barcodes, short codes, the camera, labels |
| `src/lib/pieces.ts`, `choice.ts`, `fit.ts`, `kind.ts` | Stock for each colour and size, what a filter compares, what fits which iPhone, what is no iPhone |
| `src/lib/push.ts`, `devices.ts`, `notify.ts`, `src/client/alerts.ts`, `public/desk-sw.js` | Alerts on the phones of the staff |
| `src/pages/img/`, `src/islands/DeskProducts.tsx`, `DeskPaper.tsx` | Photos in two sizes, the form of a product, orders and repairs on paper |
| `src/lib/gift.ts`, `src/client/card.ts`, `src/pages/api/card.ts`, `src/islands/GiftCard.tsx`, `DeskGifts.tsx` | The gift card: its rules, what the browser remembers, the small and the whole card, and the gifts in the desk |
| `src/lib/backup.ts`, `scripts/restore-backup.mjs` | The copy of every day, and putting one back |
| `src/components/ShopParts.astro`, `src/components/Brands.astro`, `src/lib/brands.ts` | The parts of the shop page, and the strip with the names of the brands |
| `src/data/photos.json`, `src/config/shop.ts`, `src/styles/global.css` | Licensed photos, contact details, colours and type |
| `tests/`, `scripts/db-local.sh` | Tests, the made-up ledger in `tests/support/gateway.mjs`, the local database |
| `trial/` | The trial copy: [trial/README.md](trial/README.md) |
| `graphify-out/` | The graph of code and notes. Ask it before reading files one by one |

The test page, all in `design-test/` (not in Git, and no file of the site was changed for it):

| File | What it is for |
| --- | --- |
| `snapshot.mjs`, `data/` | Reads the public pages of the site once, as a visitor. `data/` holds the shop's contact details: never commit it |
| `src/*.tsx`, `src/style.css`, `src/shop.ts` | The views and the whole look of the test. The forms and the rules for stock and fit are the real ones of `src/islands` and `src/lib` |
| `src/safe.ts` | Stands where the network, the storage and the address of the browser would be, so nothing can be sent or saved |
| `build.mjs`, `out/` | Makes one HTML file, and `out/link/index.html` for the private page |
| `check.mjs`, `README.md` | Checks every view at 320, 390, 820 and 1440 px and fills in every form. How to build it |

`design-test-2/` is built the same way, with its own `README.md`. New there: `src/moves.ts` (the photo that grows into its page, the list that glides), `src/letters.tsx` (the switch between typefaces) and `letters/` (three free ones with their licences).

`design-test-3/` too. New there: `src/repair-message.tsx` (a repair as one message), `cut/` (the shop's own photos without their coloured walls, and the two scripts that make them), a new `src/style.css` from the first line on, and in `check.mjs` a part that measures whether the cards of a row have one height and their prices and buttons one line.

## 4. What changed

**2 January 2027, afternoon: no item loses a piece any more, and the desk does not wait for a photo. Live since 14:35 UTC, with the owner's yes.** The owner added the iPhone 17 Pro Max in silver and in orange, and both came out with pieces missing. The screen stood still for a moment with each photo, and one took about 20 seconds. They also wrote about photos that looked cut off on their laptop, and took that back: nothing was changed there. What changed: [docs/roadmap.md](docs/roadmap.md), the same list, number 13, and how it works in [docs/how-it-works.md](docs/how-it-works.md), under the background of a photo. No database change. Cloudflare itself could not be asked from here, because the photos would have to go through the owner's account: BiRefNet, the network Cloudflare says it uses, ran here instead, with the large and with the small set of its numbers. The large set found one more case late in the day, white earphones in a box on a pure white wall: their lid was gone, and the program was sure. Since then whatever had to be put back is asked for twice, and the lid is found because it is four steps darker than the wall. On a table, where there is no wall to go by, a cable or a headset takes two answers as well, because a piece that is missing there shows nowhere. Tests of this version: see the table in section 2. **Not seen yet: Cloudflare's own answers with room around the photo, and how fast it is on the phone of the owner.** Both photos on the live site stay broken until the owner adds them again: of the silver one the shop holds no original.

**2 January 2027, midday: photos that really become sharper, and a banner that shows all it has. Live since 07:12 UTC, commit `228e50d`, with the owner's yes ("once everything is finished and checked and has the green light, put it live").** They had added both pictures again in a desk that was loaded anew, and still saw no difference, only in the chat. They were right: see part 5, the first two lines. They also asked why only the iPhone Duo shows, and whether a product can have several photos. What changed: [docs/roadmap.md](docs/roadmap.md), the same list, number 12. No database change. Both live pictures were put through the new button on this machine, and came out with clean edges. **Not seen yet: how fast it is on the phone of the owner**, and whether its graphics chip does it. There is none here. When it does not, the processors do, and after 75 seconds plain arithmetic. Looked at afterwards, only reading: 30 pages without a mistake, both new arrivals show at once also with less motion, and the network was run in a browser from the files of the live site, on the live photo of the iPhone 18 Pro Max: the rings of its cameras came out clean. The photos themselves are still the old ones until the owner taps the button and saves. `check/larger` and `check/larger.webp` in the private store are left from the daily try and are not used any more.

**2 January 2027, morning: why the owner saw no sharper photos. Live since 06:17 UTC, commit `0e7c434`, with the owner's yes.** They wrote that they did not feel the change of the evening. Looked at what the live shop holds: the photo they had added that morning was made by the old program, because their desk was still open from before the update. The photo of the iPhone Duo is older than the update. What changed: [docs/roadmap.md](docs/roadmap.md), the same list, number 11. No database change. Both photos of the owner were put through the new program here, with the stand-in for the network: the noise of the small files is gone and the edges are clean. Both have to be added again in a desk that was loaded anew.

**1 January 2027, night: a look at the live site as a customer. Live since 21:41 UTC, commit `c84962d`, with the owner's yes ("see whether something else can be better, and put it live right away").** The live shop had no products that evening, only two new arrivals of the owner's own, so the pages without products were looked at most. What changed: [docs/roadmap.md](docs/roadmap.md), the same list, number 10. No database change, and nothing of the live data was touched: the names are put right while they are shown.

**1 January 2027, night: every photo in high resolution. Live since 21:18 UTC, commit `22c95dc`, with the owner's yes ("once you are sure of it, put it live").** The owner wants each photo to be made better always, with a high resolution. What changed: [docs/roadmap.md](docs/roadmap.md), the same list, number 9. No database change. **Not seen yet: what the real network of Cloudflare draws.** The one on this machine only stretches, and the tests were done with another network of the same family (Real-ESRGAN). If the real one refuses, the desk goes on by itself with plain arithmetic, as since this evening. So look at the first small photo after it is live, and at the log for `larger_failed`.

**1 January 2027, evening: no photo is refused for its size any more. Live since 20:22 UTC, commit `1fdd466`, with the owner's yes.** The owner added a picture of 447 by 447 pixels to a new arrival of their own, and the desk said no because it wanted 500. They asked to solve this, and everything like it, completely. What changed: [docs/roadmap.md](docs/roadmap.md), the same list, number 8. No database change. Tried with the very picture the owner had chosen (it is not in the repository), and with photos of 24 pixels, a strip, an SVG, a file that is no photo, and a small video. Cloudflare's own cutting out was made up in these tests, as always here: nobody has seen yet how it cuts that picture. Afterwards, on the live site and only reading: the main pages answer, and its own worker made the 447 pixels into 1200 in half a second. 390 tests for the database and the rules and 352 in the browser pass, 1 is skipped on purpose. The trial copy does not have it.

**1 January 2027, midday: a new arrival of the owner's own. Live since 10:21 UTC, commit `9df3c69`.** The owner wanted to put something under New arrivals without choosing a product or a price first, with a picture and words of their own, and "Buy now" going to the page of the product, because the same iPhone can have several prices. They asked for it live at once, **without the trial copy**, to save work. In the desk: Website, New arrivals, "Make your own". No database change: it is part of the setting `homeBanner`, a slide with a number below zero and `to`, the product it opens. Before one is chosen the button says "Ask us about it". The trial copy does not have it yet: build it again with the next larger change.

**1 January 2027, morning: the rest of the ideas of the report. Live since 09:04 UTC, with the owner's yes.** The owner wrote: do the rest of the ideas of the report in the trial copy, and make them live. All 587 ideas were read and sorted.
What was built: [docs/roadmap.md](docs/roadmap.md), "The rest of the ideas, January 2027". How it works: [docs/how-it-works.md](docs/how-it-works.md). Which idea is done, and why each of the others is not, stands in the report in the owner's account. Things to know:

1. The four migrations only add: new columns have a default, and one function (`staff_set_prices`) came back with a second, optional value. They were rehearsed on a copy of the live state first. The links that customers already have stay the same
2. The cookie of a desk that was signed in before still works. Nobody had to sign in again
3. Most of it stays out of sight until the owner types or ticks something: days off, warranty months, a goal, the report of the day, the checks for pre-owned phones, questions and answers, the page about the shop
4. Mistakes of before that were found on the way and put right: an owner whose name was corrected in the desk became staff; a price typed in the moment the page opened could be gone; and a total that grew in the moment of the tap was ordered without asking. On the live site nobody was hit by the first one: there is one account, and it is an owner
5. The second step to sign in is locked with the secret of the Worker. Everybody has to turn it off before that secret changes
6. The walk `planet-computer` of the trial sometimes says "Cannot read properties of null (reading 'base')". It comes from the page of the ledger, which draws once before its data is there. It belongs to the owner's ledger, so nothing was changed. It happened 2 times in 15. The walk `sale` also failed now and then, for another reason: the trial asks the counters of the database once, right after a change, and they can come seconds late. Put right in `trial/server/core.js`: 2 misses in 12 before, none in 12 after. The live desk asks every minute, so there it is a minute at most
7. Not seen: Safari and Firefox, and the live desk signed in

**1 January 2027: a second round of checks and changes. Live since 05:54 UTC, with the owner's yes.** The owner wrote "do still more checks, see what else makes the site better, and do it", tried it in the trial copy, and then wrote that everything in the report should go live. What was done: [docs/roadmap.md](docs/roadmap.md), under Done.
How it works: [docs/how-it-works.md](docs/how-it-works.md), "The link of a customer", "A page for each iPhone", "Small jobs of a day" and "Many products from a list". Things to know:

1. Two migrations went first: `20270101055044_prices_together.sql` and `20270101055154_customers_answer.sql`. The second added a column with a key to orders, repairs and trade-ins, and filled it for those that were there. It replaced
   `track`, `staff_sales`, `staff_counts` and `count_event` by ones that take more. The version before still works with them, because what is new has a default: 50 browser tests of orders, repairs and the desk passed with the old code on the new database. So going back to `2c3d293f` needs no change of the database
2. Customers can cancel by themselves as long as the shop has not confirmed. The owner was told
3. The first sign-in on every computer and phone of the shop sends one alert, because none of them was known. The owner was told
4. The trial copy has all of it. The report in the owner's account has the numbers of both rounds
5. Visits count from the release on, and a device that opened the desk once is left out. So the first numbers are small, and that is right

**31 December, night: a large check of the whole site, and what it asked for. Live since 1 January 2027, 05:54 UTC, with the owner's yes.** The owner asked for more than 3,000 checks and more than 500 ideas, and then for all the changes, with full authority, in the trial copy, and to be told each one of them. What was done: [docs/roadmap.md](docs/roadmap.md), under Done. How it works: [docs/how-it-works.md](docs/how-it-works.md), "What people type into the search", "What a browser remembers", "What Google and others read" and "Small jobs of a day". Things to know:

1. `supabase/migrations/20270101055044_prices_together.sql` added one function and two indexes and changed no row
2. The report with every check, every change and 587 ideas is a private page in the owner's Claude account
3. What the owner has to type before much of it shows: opening hours, delivery areas, warranty and returns, repair prices, trade-in values
4. Not seen: Safari and Firefox, because only Chromium is on this machine, and the live desk signed in


**31 December, last: ready for many products and a rush. Live since 14:09 UTC, with the owner's yes.** Afterwards every public page was opened on the live site, on a phone and on a computer: nothing missing, nothing too wide. Search, filters, the way back and the bag work there, and no order was sent. The desk was not looked at signed in, because nobody but the owner has the password. The owner sent a PDF, a study of the speed of the site that somebody made on a local copy with 520 products, and asked to check it and put it
right. What was done, with the numbers before and after: [docs/roadmap.md](docs/roadmap.md), under Done. How it works: [docs/how-it-works.md](docs/how-it-works.md), "Filters and links", "Staff desk" and "The video of a product". Things to know:

1. The migration `supabase/migrations/20261231140820_desk_marks.sql` is one function that only reads. On the live database it is the same, letter for letter, as the tested one, and closed to visitors. The code also works without it: the desk is then sent everything, as before
2. The study was right about the list of the shop, the desk and the video. It could not see the live site: 8 products, so nobody feels any of it yet
3. The study, and our own notes, thought that files do not count towards the 100,000 free requests a day. They do. See "Free plan limits" in the roadmap
4. Postgres counts changes a little late, up to ten seconds. The first version of `desk_marks` relied on that alone, and a product a colleague had just added stayed away for a minute. So goods and what customers send are asked for directly as well
5. A browser test that looks for one product on `/shop` has to search for it: only 24 show at first
6. One of 33,000 comparisons of the big check was wrong once. It was the check itself: five made-up products are called "iPhone 11", and it knew them by name only
7. Not seen: a real rush on the live site, and how fast Cloudflare answers during one. Everything was measured on this machine

**31 December, before that: the bag and the planets. Live since 09:32 UTC, with the owner's yes.** On the live site, on a phone and on a computer, all three planets burst and came back, five taps on a card put one piece in the bag, and nothing is missing or too wide on any page. No order was sent. The owner found that the bag took as many as somebody tapped, also of a phone that is there once, and asked for planets that crack with each tap and burst with
the third, "professional to the highest degree". Things to know:

1. The bag had the mistake in two places: the button on the cards, and "+" in the bag before the answer of the shop. The database always refused such an order, so nothing was sold that was not there
2. A bag that holds too much, also one from before, puts itself right and says so. It used to ask the customer to take fewer
3. Whether somebody is signed in makes no difference: it is the same bag
4. The browser tests found something older: whoever chose 512GB while the page was still loading, and tapped "Add to bag" in the very moment it was ready, got 256GB. `src/client/early.ts` repeats taps without a timer now.
   The test for it failed four times out of four before that
5. The planets break also for whoever sees them on a slow phone: the pictures depend on the time, not on how many of them there are. Seen only in Chromium so far, on a phone and on a computer. **Not seen in Safari**

**31 December, later: a simpler desk, and the home page in the hands of the owner. Live since 08:46 UTC, with the owner's yes.** Every public page was opened on a phone and a computer afterwards: nothing missing, nothing too wide. Signed in, the desk was looked at only on the local copy and in the trial, because nobody but the owner has the password. The owner sent a photo of the banner "New arrivals" on their screen and asked how to change its picture and what shows there. They want a list for it in the
desk, and a desk that is easier: "not many things that complicate it, simple and professional, with everything it needs". What it is: [docs/roadmap.md](docs/roadmap.md), under Done, and [docs/how-it-works.md](docs/how-it-works.md), "Staff desk". Things to know:

1. Nothing that the desk could do was taken away. It has five places in place of ten, and what is read only now and then is one tap further
2. As long as the owner chooses nothing, the home page is the same as before
3. The choices are rows of the table `settings`, so there is no migration. Going back to the version before only means that nobody reads them
4. The banner reads the price, the size and "Sold out for now" from the product. The owner can change the picture and the words, not those
5. The iPhone 17 Pro Max of the banner has a small photo (600 px). A larger one goes in there now, in the desk

**31 December: the look of the third test page is the look of the site, on every page, and everything that waited went live with it.** The owner wrote that the changes they had asked for did not show, because they stood
only on the test page, and wanted them "live, at once". So the calmer design of 30 December that waited on `claude/next-version` never went live: this one took its place. What it is: [docs/roadmap.md](docs/roadmap.md), under
Done, and its rules in [CLAUDE.md](CLAUDE.md), "Look and motion". Things to know:

1. The examples of the test page did not come along. **Reviews show only when the owner types real ones**, in the desk under Website, Reviews. Until then the home page invites customers to write the first
2. A repair on WhatsApp has no reference and is not in the desk by itself. Staff write it down when the phone comes in
3. The logos of Samsung and Huawei stand on the two small planets because the owner wants them there. The end of every page says that the shop is no dealer of either
4. The desk has the look it had. Its styles and those of the shop are two files that do not touch each other

**30 December, night: the video, the desk and the ledger. Live since 31 December.** The owner liked the third test page and asked for four things:

1. The planets of Samsung and Huawei smaller, **with the logos of both, no longer their names**. Done in the third test page. This is the owner's own wish and holds for these two planets only: the rule in [CLAUDE.md](CLAUDE.md) about names in the strip of brands stays.
   Both logos belong to those companies. The end of every page says that the shop does not belong to them
2. **A video for a product**, to promote it on its page. Built: [docs/how-it-works.md](docs/how-it-works.md), "The video of a product"
3. **Everything in the desk checked as if we were the owner**, with more than 1,000 checks and 500 products of every price, size, colour and brand, and every mistake put right. More than 33,000 comparisons on the last run. The mistakes are in [docs/roadmap.md](docs/roadmap.md), under Done
4. **Everything linked with the ledger, properly.** 5,900 comparisons between the shop, a made-up ledger and books of our own: equal to the cent. While the trial copy was built, it came out that the ledger had learned "Not mjamrak" the same morning and that the site
   would have sold such a phone as an ordinary one. Now it knows. **When the ledger changes, look at its `AGENTS.md` and at `projection` for new fields of a phone**

The owner has to decide whether customers read in the shop that a phone is not mjamrak. Until then only the desk says it.

All of it is live since 31 December.

**30 December, last round of the evening, the third test page only.** The owner liked how the planets move, and asked for this:

- **Reviews were too large.** They are small white squares now, 172 px on a phone in place of about 240, with a small planet that holds the first letter of the name
- **A repair is only the message.** The words to touch (battery, screen and so on) confused the owner, and they want no example of a chat. One field, one button
- **No button to stop the brands or the reviews. They never stop, and they are slower**: reviews about 15 px a second in place of 32, brands about 19 on a phone and 26 on a computer in place of 34 and 48. The banner with the new iPhones lost its button too. The keyboard still finds one switch, which shows only then, and with less motion nothing moves
- **The two small planets are larger and are called Samsung and Huawei**, in the letters of the site, never a logo. Huawei is not among the brands under Settings

**30 December, after that, the third test page only.** The owner wrote "بلش الموقع يعجبني" and asked for four things, with a drawing on their screenshots and a video of Mobile Zone's first screen:

1. **The colours of the logo** in place of navy and turquoise, "but green need not be on everything, you can use black". So: black for words, main buttons and the end of the page, the green only for the one thing that comes next, for what is chosen and for small signs. Grounds are neutral, not green
2. **A light that passes over the logo in the header all the time**, like the one on the word "ZONE" in the video (there about 1.5 seconds for one round, here 2.4). It colours the letters green, so they can be read all the time
3. **Planets on the first screen**, where the owner drew circles: a large Saturn with the apple in it, a moon around it and two small ones. The apple is the one of the shop's own logo, not Apple's, because the site says that it does not belong to Apple. This changes the first screen, by the owner's own wish, in this test only
4. **Reviews as squares that pass by all the time** in place of three large cards. A finger or the mouse holds them, and they can be pulled. All six are examples

The first try kept a phone's processor three times as busy as before (26 % in place of 7 %, measured four times slower than this computer). With the light and the moon made another way it is 14 % against 9 %, at 60 pictures a second.

**30 December, last, the third test page only.** The owner looked at the second one and said three things: the four promises ("Pay cash when you get it." and so on) mean nothing to them and can go, the lime end of the page looks wrong and its colour is not nice at all,
and for a repair somebody should only send one message about the problem, and the shop answers with what it may be and what it costs. With it came a brief in English for the whole design: Poppins for headings, extra bold and tight, Inter for the rest, small labels in capitals above
the main headings, steps of 8 px, rounded corners with soft shadows, navy and charcoal letters, turquoise as the accent, soft neutral grounds, clean white cards of equal height with prices and buttons on one line, one system on every page.

This brief goes against rules in [CLAUDE.md](CLAUDE.md) (lime, Mona Sans, no labels above headings, the curve at the end of each page). **It counts for the third test page only.** When the owner chooses this look for the site, change those rules in the same commit.

1. The four promises are gone
2. The end of the page is navy: the address, WhatsApp, the phone, the email address and Instagram, each with its name in front, then two lists of links. It is left out on the page to contact the shop, which has the same five already
3. A repair is one text field and eight words to touch, then "Send on WhatsApp". Next to it an example of such a chat, marked as one, with the only repair price the shop has. **A repair that comes this way has no reference and is not in the staff desk by itself**: tell the owner before it goes on the site
4. The first screen of the home page keeps its places and its words. It has the new letters, colours and corners, because the brief asks for one system everywhere
5. The products stand on the same pale ground, cut out of their own photos. The black spot beside the stylus is gone, nothing on an item was changed
6. The logo keeps its green. Navy and turquoise went the same evening: see above

The checks pass on both files: 19 views at 320, 390, 820 and 1440 px, every form, the menu and the filters, the keyboard. Weak points: the three reviews are examples, the photo of the iPhone 17 Pro Max is small, and Poppins with turquoise and small labels is a common look today, also of pages made by AI. The owner had asked before that it should not look that way.

**30 December, late, the second test page only.** The owner asked whether the skill had really been used for the letters and against the look "made by AI". Honest answer: only for the words. Then they asked for a trial version that shows the right work, with all the time it needs.
What made the first look seem generated: everything in white rounded cards with one shadow, icons in pale green squares, pills with numbers everywhere, all things the same size, three equal cards for reviews, and the letters: Mona Sans draws "a" with one storey, and its file holds no other "a".
The second look has four rules:

1. Round is what you press. Photos and grounds are cut straight and touch each other like tiles, from edge to edge on a phone
2. Nothing stands in a box and nothing throws a shadow. Room, a thin line or a ground of its own keeps things apart
3. Lime in full is what is chosen or what comes next, never made pale
4. The curve of the logo is the one drawn gesture: under a word that is open, along the photo of the workshop, at the end of the page

So: the banner stands in front of a wall in the colour of the phone, "What do you need?" is a list of large words with a strip of photos, the parts of the shop are words, filters are boxes to tick, choices in a form are one table, reviews read like letters in a newspaper, and the four promises are said in large words without icons.
A photo that is touched grows into the page of its product, and a list that changes glides, both in 280 ms and not with less motion.
The letters are Hanken Grotesk. "Letters" in the top line switches to Public Sans, Schibsted Grotesk or Mona Sans, also on the first screen for whoever ticks that. Without that the first screen, the header and the strip of brands are the same as today.
The check passes on both files, with a new part for the moves and the letters.
Weak points: the photo of the iPhone 17 Pro Max is only 600 px, so it is a little soft in the banner, and the three reviews are examples.

**30 December, night, the test page only.** The owner wrote "ممتاز" about the menu, the filters and the cards. Then they asked for the skill `design-taste-frontend` from GitHub and to use it, so that the writing, the gaps between words and everything else look professional.
Done and on the private page, not seen by them yet:

1. **The gaps between words.** A space in Mona Sans is 0.22 of the letters, against 0.28 in Arial, and the headings also pulled their letters together by 0.03, so words nearly touched. Now 0.24 in headings and 0.28 in text: `word-spacing` at the top of `design-test/src/style.css`.
   The live site has the same narrow gaps. Nothing was changed there
2. One scale for letters: 13, 14, 15, 16, 17, 20 and 24 px, one size for the heading of a part, one for a page. Before, 36 sizes and 12 weights were in use. Now the test's own styles use four weights. The forms keep some of their own
3. No line ends in one lonely word: 25 did, now one does, in a made-up review. "iPhone 17" and "Pro Max" stay together, a phone number stands in groups, the colour stands right after its dot
4. The same thing has the same words everywhere: "In the shop today", "Everything else" in place of "More", "Notify me" on a small card, "What is your budget?", "Pick it up" next to "Deliver it"
5. "Iphone" typed in the desk shows as "iPhone"

The first screen of the home page is the same to the pixel, because of the rule. What the skill wants and the rules of the owner do not was left out: new layouts, at least eight sections, a heading of two lines there.

**The skill** is in no folder of the project: it has 3,500 files, 122 MB, and this repository is public. It was read first, at commit `033b4aa` of 26 December, and it is gone with its session. To have it again:

```bash
DISABLE_TELEMETRY=1 npx skills@1.13.1 add Leonxlnx/taste-skill --skill design-taste-frontend -g -a claude-code --copy -y
```

It brings a hook that runs `scripts/gate.mjs` each time Claude stops, once the skill was called. Without a build of its own (`.taste-skill/build.json`) that ends at once. Its scripts can be used without calling it: `scripts/look.mjs` looks at a page, `scripts/copy-lint.mjs` at the
words. In a cloud session they need `CHROME_PATH` to name a small script that starts Chromium with `--no-sandbox`.

**30 December, evening, the test page only.** The owner wrote "تمام" about the new home page, then sent a screen recording of Mobile Zone's site and asked for changes to style and motion like in the video. They wrote "ممتاز" about it the same day:

1. A menu button on a phone. The menu unfolds under the header and pushes the page down, and the three lines turn into a cross. It is not on the first screen of the home page, which has to stay as it is: there it comes with the scroll
2. The filters unfold in the page in place of the sheet from below: pills with a number, colours as dots, two lists. The button counts what is chosen. A choice that leads to nothing is pale. A computer keeps them at the side
3. On the shop page of a phone the header goes away with the page, and the search with the filters stays at the top. One bar, never two
4. White cards with a soft shadow and "Add to bag" over the whole width in pale lime. What is saved stands under the price: nothing lies on a photo
5. What is chosen is pale lime with a green edge, no longer black. The sale page has no dark band any more
6. Products come in one after the other. Nothing takes longer than 0.3 seconds, and nothing moves with less motion

Left out on purpose: the five stars on every card, because nobody wrote a review, and the rows of smaller categories, because the shop has 6 products. The check passes, with a new part for the menu and the filters.
Measured in the video: the menu and the filters take about 0.3 seconds there, a pill about 0.1.

**30 December, afternoon, the test page only.** The owner sent pictures of its home page and one of Mobile Zone's banner, and asked for four things. They wrote "تمام" about it the same day:

1. The two large cards "Trade in your old iPhone" and "Not sure what to choose?" are gone from the home page: too large and not comfortable. Trade-in stays in the menu and under "What do you need?", the three questions at the end of every page
2. "On sale now" has another style: cards in the colour of the wall on their own photo, a row to swipe on a phone. No dark band any more
3. "New arrivals", arranged like Mobile Zone's banner because the owner wants it very close to that: a small label, the name, a line, one button, dots, the phone on the right with the same one going into the dark behind it. This is the one place with a label
   above a heading. The pictures are the shop's own. It says what is true: both iPhones are sold out, so the button is "Tell me when it is back", and "Order now" as soon as there is stock. It moves on every 6 seconds and can be stopped
4. "What customers say", with a button that opens WhatsApp. **The three cards are examples that only say what goes there.** Real ones have to come from customers, with their yes. The site has no place for them in the desk or the database yet

The check passes: 18 views at four sizes, the forms, the keyboard and the banner. For the live site a photo without its background is needed for the banner, and the desk only keeps the finished studio photo today.

**30 December, the test page only. The site, the database and the branches of the site did not change.**

1. The owner asked for a test redesign of the shop that feels like Mobile Zone's and keeps its own look. It was made with the real products, prices and photos of that day. It has the home page with picture categories below the unchanged first screen,
   a shop with search, filters, sorting and grid or list, product pages with a gallery and tabs, a sale page, and repair, trade-in, quiz, tracking, contact and bag. Nothing in it can order, send or save. It passed its check: 18 views at four sizes
2. They then asked for a second round over all views. It was built and checked, and they said they **do not want those changes on the style**. It was taken out the same day: the first version is back, in the folder and on the private page.
   No tool reads an older version of such a page, so the folder was built again from the record of the chat, and came out the same size to the byte
3. In the middle of the second round they asked for Arabic on the test page, and then wrote that there is no need for Arabic. There is none

Seen on the public site that day, for the owner: 6 products, all on sale, none with a description. No delivery area is typed, only the notice "Free delivery in Tripoli". The only repair price is the screen of an iPhone 18 Pro, $48.
The box of the lens protector has a sticker that says **15 Pro / 15 Pro Max**, and print under it that says **16 Pro / 16 Pro Max**. The product called "Pad" is a stylus by its box, with something black beside it on the photo. The power bank has no iPhones ticked.

**Live since 30 December, 05:59 UTC, with the owner's yes: the new dashboard, and nothing else.** The owner had sent six videos of a web designer. A new home page, new cards and a comparison of iPhones were built after them
and shown in the trial copy. They did not like those at all: "only the dashboard, and leave the rest as it is". Every script and style of the shop is the same file as before. Every public page was opened on a phone and a
computer afterwards. The dashboard itself was tried in the tests and in the trial copy only, because nobody but the staff can sign in on the live site.

**Live since 29 December, 14:30 UTC, with the owner's yes.** Every page was opened on a phone and a computer afterwards, and nothing was wrong. The owner had asked for three things: nicer lettering in the strip with the brands, another look at Mobile Zone, and whether every button of the desk works.
They chose the letters of the menu for the strip. Then they asked for two more things: headings that are not so wide and heavy (`--bold` in `src/styles/global.css` and the sizes next to it), and a gift card that says
"the more you buy, the bigger your gift" in place of a list of gifts and amounts (`offerOf` in `src/lib/gift.ts`).
The mistakes of the desk are listed in [docs/roadmap.md](docs/roadmap.md), under Done, and what Mobile Zone has that we do not under The competition. The new tests are in `tests/e2e/daily.spec.ts`.

**Live since 29 December, 09:59 UTC, with the owner's yes:** the corrections from a full check, which the owner asked for. An opening in a package came out black in the studio (`runOn` and `straighten` in `src/lib/studio.ts`),
photos from an iPhone were four times too large (`pack` in `src/client/photos.ts`), "Buy now" twice made two phones (`src/client/bag.ts`), an iPhone for less than $30 now stands under "To finish"
(`tryPrice` in `src/islands/desk-types.ts`), a typed colour gets its shade from its name (`shadeOf` in `src/lib/ledger-names.ts`), and three small things of the look. The list is in [docs/roadmap.md](docs/roadmap.md).
Tried on the live site afterwards. The owner still has to add the photo of the memory stick again, and nobody has seen yet how large a photo from a real iPhone becomes: it was tried with a browser that
writes JPEG as finely.

What only the owner can correct, said to them that day: one pre-owned iPhone 17 Pro has a price that was typed to try the form, and the photo of another model, a pre-owned 17 Pro Max has a picture that is not of the
phone itself, a stylus is called "Pad" and has something black next to it on both photos, nobody has ticked which iPhones the power bank and the lens protector fit, and the line at the top promises free delivery in Tripoli
while there is no delivery area. See whether that is done. Said to them on 30 December, all words that customers read: "Iphone duo", "Tripoli-maarad", "xiaomi" with a small x, the storage "64" of the SanDisk without GB, and "Pad" for the stylus.

Live since the afternoon of 28 December: **backgrounds of product photos go away by themselves** when they are added in the desk, with a frame for photos with other things in them.

Also live since that day, but **switched off**: the **gift card**. Six delivered orders fill a card, by phone number, and what they cost decides the gift. It shows small on
the shop list and on products, with "Your gift starts here" for somebody who has not bought yet. The site says nothing about it until the owner types the gifts and turns it on in the desk.

Before that, all live. The details are in [docs/roadmap.md](docs/roadmap.md), under Done:

| Day | What |
| --- | --- |
| 23 December | The shop, checkout, repairs, trade-ins, tracking and the first desk, then all of it again with real photos |
| 24 December | A database of its own, stock for each colour and size, the review of the owner worked through, a new desk, the site online |
| 25 December | Weekly copies, a calmer home page, the sign-in page with the lamp, the ready list of iPhones, alerts. Built: the link with the ledger, buying stock, scanning, the trial copy |
| 26 December | The link, buying and scanning online, and linked by the owner. Phones of the ledger show in the desk by themselves. Products that are no iPhone. Photos from an iPhone, small copies, orders and repairs on paper |
| 28 December | Published: the large iPhone at the top of the shop page, pictures in "Help me choose", the day in Beirut for the whole desk, the strip with the brands, and questions in the desk that no longer go away by themselves. In the afternoon the gift card, first its database change, then the code |
| 27 December | The strip with the brands. Looked through the coming iPhone app of the ledger. Looked up what an own domain costs. Wrote down the gift card |

## 5. What failed, and why

Do not try these again in the same way.

### Decisions and design

| Status | What was tried | Why it failed | What works |
| --- | --- | --- | --- |
| **FAILED** | Asking whether to put the desk live while the look the owner had just approved stood only on its test page | They opened the site, saw nothing of what they had asked for, and were angry | Move what they approve on a test page to the real pages at once, and say in every answer where a change can be seen |
| **FAILED** | 3D models of iPhones | The owner said no | Real, licensed photos |
| **FAILED** | The first design, with drawn phones | The owner called it unprofessional | The redesign with real photos |
| **FAILED** | Using the old database for the new site | It holds the old shop's data, and the owner wanted a separate one | The project `iphone-world` |
| **FAILED** | Swinging iPhones at the top of the shop page | The owner found them unprofessional | One iPhone, large and still, in the light |
| **FAILED** | Pictures of cases and headphones at the top of the shop page | The owner does not find it professional | One iPhone, large, with its price. The parts of the shop in words |
| **FAILED** | A home page with one dark photo on the whole first screen, one button and four choices, after videos of a web designer | The owner did not like it at all, and wants the shop to stay as it is | The home page of before. The code of the other one is in commit `3e46709` |
| **FAILED** | "What changes from your iPhone?", a comparison of two iPhones on the page of a phone, and new gaps on the cards | Turned down together with that home page | Ask before changing pages of the shop. Show a picture before building all of it |
| **FAILED** | Letting the script of the page change run with `Astro.csp.insertScriptHash` in the layout | It works with `npm run dev` and is blocked in the finished build: the rules are sent before the layout runs | Its print stands in `astro.config.mjs` |
| **FAILED** | An iPhone on a hill of lime on the first screen, with the question in a pane of glass over it, sheets that slide over each other, and a hill of lime that carries the next page | The owner found it crowded: "everything smooth and clear" | The first screen as it was, one thing at a time below it, and a soft change of pages. The other one is in commit `3b8a7f8` |
| **FAILED** | Wide and heavy headings, like the letters of the logo | Too wide and too black for the owner, on every page | The normal width of the same type, weight 620 |
| **FAILED** | Telling customers which gift comes from which amount on | The owner does not want "buy this, get that" | One sentence: the more you buy, the bigger your gift |
| **FAILED** | The leaf of the logo between the names of the brands | The owner did not find it professional | A short green dash, which the owner chose from five |
| **FAILED** | A strip of 86 px for those names, 61 px on a phone | Too thick for the owner | 54 px, and 44 px on a phone |
| **FAILED** | Testing photos only as JPEG and PNG | The first photo of the owner's Samsung was HEIC, and was refused on the live site | `tests/support/phone.heic`, written in tiles and turned, like a phone does |
| **FAILED** | The position of tiles as libheif 1.23 gives it for a turned photo | It gives the rest of the last tile, so the picture came out in stripes | `out()` in `photo-reader.worker.ts` |
| **FAILED** | A second round on the test page: four category cards and an offers panel on the home page, a bar with the chosen filters in the shop, the facts in one card beside the button in place of tabs, delivery areas with their own total in the bag, a repair price line and made-up tracking examples | The owner does not want those changes on the style. No reason was given | The first version. Before another round, show a picture of one view and ask |
| **FAILED** | Arabic and right to left on the test page | The owner dropped it the same day: no need for Arabic | English only |
| **FAILED** | Finding photos on Unsplash with a script | It refuses automated visitors (403). Do not go around that. Wikimedia works but limits how often we ask | Photos that are in `src/data/photos.json` already, or the shop's own. iPhone 17 and 18 are still to download |

### Going online

| Status | What was tried | Why it failed | What works |
| --- | --- | --- | --- |
| **FAILED** | Taking the name `iphoneworld` for another Cloudflare account | Error 10031. The name belongs to the old shop's account | Use that account |
| **FAILED** | Going online in the account `iphoneworld-lb` | Error 10034. Its email address is not confirmed | Not needed any more. That account is empty |
| **FAILED** | Reading the old account after reconnecting Cloudflare, twice | Error 403. The connection had no permission for Workers | Remove the connector, add it again and allow Workers |
| **FAILED** | The Cloudflare plugin's own server | The network rules of the cloud session block it | The Cloudflare connector from claude.ai |
| **FAILED** | Connecting the Worker to GitHub at first | Error 8000012, "repository no longer exists". It really means Cloudflare has no access to it | The owner added `iphone-world` under GitHub, Installed GitHub Apps |
| **FAILED** | Putting code online that needs a database change which is not live yet | The owner added the key first, and most pages gave error 500 until the change was in | First the database, then the code |
| **FAILED** | Applying a migration while the owner is away | Supabase asks the owner to confirm, and gives up after about four minutes. Nothing is changed then | Tell the owner before sending it |
| **FAILED** | Trying a sign-in on the test site to see its answer | It is on the live database now, and wrote a line in `staff_login_attempts` for `nobody@example.test`. It is harmless | Try things on the local copy |
| **FAILED** | Cloudflare's default for version addresses | Every version got its own public address, without the "keep out of Google" mark | `previewUrls: false` |
| **FAILED** | Seeing the phones of the ledger right after linking | The mail with the link was not confirmed, and only the first step of the page said so | The desk now says in every place which step is missing |

### Code

| Status | What was tried | Why it failed | What works |
| --- | --- | --- | --- |
| **FAILED** | Judging the animation with `npm run dev` only | In the production build the phone had no size and nothing moved | Always check the production build |
| **FAILED** | `new Date().toLocaleDateString('en-CA')` for today's date | It is the day of the device. After midnight in Beirut a test on another time zone wrote yesterday | `shopDay()` in `src/lib/day.ts` |
| **FAILED** | `click()` in a browser test on something that swings | Playwright waits until it stands still, and gives up | `click({ force: true })`, or the mouse at its place |
| **FAILED** | Checking the live site in the first seconds after publishing | Cloudflare still mixes the old and the new version, so scripts and styles look missing (404), and visitors can see a page without its style | It took two minutes on 28 December. Wait that long, then check. Publish at a quiet hour |
| **FAILED** | `column-reverse` or `order: -1` to put a photo above the words on a phone | The words arrive first and are pushed down, but only now and then, on a slow start | The photo first in the page, and placed with the grid on large screens |
| **FAILED** | `scroll-padding-top` for the fixed header | The page jumped while typing in the search box | `scroll-margin-top` on things inside `main` |
| **FAILED** | Letting the headline wrap by itself | It went from 2 to 3 lines when the font arrived, and the page moved | Fixed lines with `<br />` |
| **FAILED** | `onCancel` on a window with a file field in it | Closing the file picker sends `cancel` too, and it bubbles up to the window | Compare `e.target` with the window itself |
| **FAILED** | Text and a `<span>` directly inside `.btn` | The button's gap also goes between the words | One `<span>` around the whole text |
| **FAILED** | `cache.purge` of `cloudflare:workers` without a `try` around it | The local preview does not have it and throws at once, not as a promise | `clearPagesNow` in `src/lib/catalog.ts` |
| **FAILED** | `useEffect` to read the link, open a window or move the cursor | It runs after the next picture. A letter or a choice made in between was lost, or landed in another field | `useLayoutEffect` |
| **FAILED** | `canvas.toBlob` with `image/webp` for every photo | No Safari can write it, and it gives back a huge PNG without a word. The owner works on an iPhone | Look at the type of what came back, and make a JPEG instead: `pack` in `src/islands/DeskProducts.tsx` |
| **FAILED** | `Cache-Control: public` on an endpoint, so that Cloudflare keeps it | The Astro adapter adds a header for Cloudflare that says not to | `cache.set` |
| **FAILED** | A new class in the desk with a name that was there already (`dk-fold`) | The style of the button in the menu also changed the folding lines in Buying. Only the test for contrast noticed | Search `desk.css` for the name first |
| **FAILED** | `overflow-wrap: anywhere` for the whole page | It broke normal words such as "Orders" in 30 of 96 views | `break-word`, and `minmax(0, 1fr)` instead of `1fr` for columns with text |
| **FAILED** | `float: left` on a `<legend>` to get the space above it right | Safari leaves out the padding of the fieldset and the gap of its grid | A plain `<legend>` with its own padding. Where there is a background, a `<section>` with a heading |
| **FAILED** | `@zxing/library`, written in JavaScript, to read codes with the camera | It read clear codes, but no QR code that was far away, turned or a little blurred, and took up to 150 ms for each picture | `zxing-wasm`. It read all of the same pictures except the worst, and reads the same in every browser. The desk needs `'wasm-unsafe-eval'` for it |
| **FAILED** | A narrow `<select>` with a long first choice, in Safari | The hidden words made the page 47 px wider than the phone | `overflow: hidden` on `.field select` |
| **FAILED** | Reading a number box with `value` alone | When somebody types a sign that is no number, a browser gives back an empty text, and an empty box means "no price" | `validity.badInput`: `useSubmit` in `src/islands/ui.tsx`, and `Box` in `src/islands/DeskPrices.tsx` |
| **FAILED** | One window for all questions of the desk ("Close without saving?") | A browser says a frame later that a window closed. That late word answered the next question with no | Every question has a window of its own: `Asker` in `src/islands/desk-parts.tsx` |
| **FAILED** | Repeating the taps of a loading page with `setTimeout`, one after the other | A real tap can land before the timer, and then the bag gets the size from before | `await Promise.resolve()`: nothing the browser does can get in between |

### Database

| Status | What was tried | Why it failed | What works |
| --- | --- | --- | --- |
| **FAILED** | Showing a gift card to whoever knows the reference of an order and its phone number | Anybody can order with the number of somebody else, and then saw how often that person bought and for how much | The whole card only for an order that was delivered |
| **FAILED** | `update ... where id in (select ... limit 1 for update)` | With a small table Postgres may run the list again for every row, and takes more rows than the limit. It passed for days and then failed in one run | `where id = any (array(select ...))`, which runs once. When a test fails only now and then, find out why before running it again |

### Testing

| Status | What was tried | Why it failed | What works |
| --- | --- | --- | --- |
| **FAILED** | Measuring sideways scroll with `scrollWidth - innerWidth` on a phone | A phone widens its own window when something does not fit, so the answer was always 0 | Compare with the width of the screen |
| **FAILED** | Stopping the browser tests with `timeout`, then starting them again | Only the outer command stopped. The tests went on behind it, used the same database, and took the stand-in server along when they ended, so 20 tests of the next run failed | Let them run in the background to the end. After stopping them, look with `pgrep -af playwright` that nothing is left |
| **FAILED** | Looking for a new product in the list of the desk without a search | The list shows 60 at first. With more tests there were more products, and the new one was behind "Show more" | Type its name under "Find a product" first |
| **FAILED** | Leaving a page in a test right after a tap | On a cold start the page had not taken the tap yet | `addToBag` in `tests/e2e/helpers.ts`, which waits for it |
| **FAILED** | Database tests and browser tests at the same time | They share one database, and one deletes the other's orders | One after the other |
| **FAILED** | The tests of the whole shop and of the alerts with two workers and `--no-deps` | One adds a product while the other counts them | One worker, or a database for each |
| **FAILED** | `playwright test` directly, a second time | The first run bought the stock | `npm run test:e2e`, which resets the database first |
| **FAILED** | Building the preview while the local site runs | Astro allows one local site at a time | Stop the local site first |
| **FAILED** | A preview folder whose name starts with `_` | It cannot be published | The build script renames it |
| **FAILED** | Checking only a shop that is full of products | The live shop is still empty, and its footer jumped where the full one did not | Look at an empty shop too: `whole-shop.spec.ts` |
| **FAILED** | Giving `word-spacing` to everything except what is inside the first screen | The box around it still got it, and hands it on to all that is in it. The comparison with the version before found it, no eye did | `word-spacing: normal` on that box itself, and compare every style value of the first screen before and after |
| **FAILED** | Fixed waits in `design-test/check.mjs`, and checking both files at the same time | The computer was too busy, and three checks failed that were right | Wait until nothing moves any more, and one file after the other: 22 seconds each |
| **FAILED** | Believing what the network says about where an item ends | It bites pieces off something that fills its photo to the edge. Two pictures of the owner went live with holes | Room around the photo before it is asked, and `src/lib/backdrop.ts` holds the answer against the photo. When they do not agree, the background stays |
| **FAILED** | Counting two equal answers of the network as sure | Of a phone with a white screen in front of a white wall it saw only the frame, twice. 90% of the phone was gone, and the program was sure | An answer that is mostly haze never counts (`vague`), and a gap with four straight sides is a screen |
| **FAILED** | Trying the cutting only on the photos it was written with | 150 new ones showed the white screen, and the same photo made small in another way showed a piece of shadow | New photos at the end, and each one made small in several ways |
| **FAILED** | `worker.format: 'es'`, so that the network comes in parts | A part loads the file of the worker once more, and with another address it runs twice and gives garbage | One file for each worker |
| **FAILED** | `upscale: 'generate'` of Cloudflare Images, to make a small photo sharper | It answers "ok" and gives back a photo that is only stretched: 1.3 of 255 away from plain stretching. The shop even tried it once a day, and was content with the "ok" | The network runs in the browser of the desk, and a test measures how hard the edges are |
| **FAILED** | Showing the owner a picture of the result that a stand-in had made | On the live site nothing was better, and the owner had to say so twice | Show only what the program itself made, on the way it really takes |
| **FAILED** | Short class names in the test page (`.word`, `.long`, `.paper`) | The site's own parts use the same names, and the heading of the first screen shrank to small letters | Look for a name in `src/` before using it, and compare the first screen with the version before |
| **FAILED** | Comparing pictures of the first screen only once | At 390 and 320 px a few rows of the curves differ by chance, also between two pictures of the same version | Compare a version with itself first. What differs there too is noise |
| **FAILED** | Moving a light inside an SVG with a mask, and changing `z-index` in an animation | The browser has to paint anew for every picture, which costs battery all the time the page is open | Slide one element with `transform` behind a `mask-image`, and hide with `opacity` |
| **FAILED** | Measuring a round thing that is turned with `getBoundingClientRect` | The box around a turned box is larger, so the check said that a planet lies on the search field | Measure what is around it and not turned |
| **FAILED** | Changing the look of the site's own parts in a test page with a plain class (`.s-Header`) | Their own styles weigh the same and come later, so they win without a word | One class more: `.own.s-Header`, `.view .btn.btn` |
| **FAILED** | Changing a folder that is not in Git, without a copy of it | When the owner wanted the version before, nothing held it. It had to be built again from the record of the chat | Copy the folder aside before a new round |
| **FAILED** | `git push` with "Claude doesn't have GitHub access", error 403 | The link between Claude and GitHub was gone, although reading still worked | The owner installs the Claude app on the repository and links GitHub again in the settings of Claude. It can take a while to work |
| **FAILED** | Adding a style in a test to see what happens | The site's own rules refuse it without a word, so the test looked at the normal page | `test.use({ bypassCSP: true })`, and check that the style is there |
| **FAILED** | Reading Google's pages about Firebase in a cloud session | The network rules block `firebase.google.com` | Google's own discovery documents on `googleapis.com`, and the source of `@firebase/auth` from npm |
| **FAILED** | The newest Firestore emulator (1.23) in a cloud session | It needs Java 25, and the session has 21 | Version 1.19.8 of the same file, from `storage.googleapis.com/firebase-preview-drop/emulator/` |
| **FAILED** | Playwright's own WebKit and Firefox in a cloud session | They cannot be downloaded there | `apt install webkit2gtk-driver xvfb`, Firefox and geckodriver from conda-forge, and a small WebDriver script |
| **FAILED** | A finished database as one packed file in the trial page | The place it is published on takes no packed files | The browser makes the database at the first opening, from plain files |
| **FAILED** | Saying the trial is ready while its database was still being written to the device | A quick reload found half of it | Wait for the writing, and write one after the other: `trial/server/device.js`. Nothing is shown as done before it is on the device |
| **FAILED** | Running a test again because it failed only once | Three times there was a real mistake behind it | Find the reason, make it happen every time in a test, then fix it |
| **FAILED** | Showing the phones of the ledger in the list of products only while somebody searches | A price typed there was gone with the next search, without a word | The list stays as long as a price in it is not saved: `onTyped` in `DeskLedger.tsx` |
| **FAILED** | Two things with one class name in the desk (`.dk-sum`) | The new large number on the dashboard made every line of an opened order just as large. All tests passed, because the words were right. It went live | Look at every opened thing in a picture, not only at lists. `tests/big/desk.mjs` now looks for letters that are too large |
| **FAILED** | Naming the button for a file with `input[type=file]` alone | The form has two now, photos and the video | `input[type=file][accept^=image]` |
| **FAILED** | Building the trial copy with an old copy of the ledger | The owner's ledger goes on in another chat, and the trial showed a page of last week | Fetch its repository first, take `origin/main` out with `git archive` into a folder of its own, and read what changed |
| **FAILED** | `npm run db start` after the machine of the session had slept | The database had stopped, but its folder was still there, so it does not start and 94 tests are skipped | `npm run db reset`. It is a throwaway database |
| **FAILED** | Opening `docs.github.com`, `www.apple.com`, `www.wipo.int` or the old shop from a cloud session | The network rules refuse them | Web search for the first three, and Cloudflare's API for the old shop |

## 6. Next step

**First of all: the owner adds both photos of the iPhone 17 Pro Max again**, in a desk that was loaded anew. Then we look at the photos themselves on the live site: is everything of the phone there, and how long did it take on their phone?

**Before anything else: the live shop had no products on the night of 1 January 2027**, only two new arrivals of the owner's own. The owner was told. And ask how **Make them sharper** went on their own phone, under Website, New arrivals: how long it took, and whether they see the difference now. Then look at the photo itself on the live site.

**First: hear how the owner gets on with the rest of the ideas**, live since 1 January, 09:04 UTC. Show them what they have to type, one thing at a time: opening hours and days off, delivery areas, warranty months, the checks for a pre-owned phone.

**Also: hear how the two rounds of checks do on the live site**, which has them since the same morning: whether a customer uses their link, whether the list of products works with the owner's own file, and how it looks in Safari, which nobody has seen. Much of it shows only after the owner typed opening hours, delivery areas, warranty and returns, repair prices and trade-in values.

On 31 December no iPhone was in stock on the live shop, only the camera lens and the power bank. The owner was told.

**First: hear how the owner gets on with the simpler desk.** They have it since 31 December. The planets were never seen in Safari: ask whether somebody with an iPhone tried them. The photo of the iPhone 17 Pro Max in the banner is small (600 px): a larger one goes in under Website, New arrivals.

These questions are open, asked and not answered:

1. Whether customers read in the shop that a phone is not mjamrak. Until then only the desk says it
2. Answered by the owner's "make all the changes" for the trial copy: a repair sent on WhatsApp can be written into the desk with a button. Whether they like it is open
3. Which iPhones the lens protector fits, 15 Pro or 16 Pro. A customer could buy the wrong one
4. Whether the three folders `design-test/`, `design-test-2/` and `design-test-3/` are saved on a branch of their own, without the contact details in `data/`. Without that they are gone with their session, and only the private pages stay. The owner had said no push for that work
5. Whether the two pre-owned phones that showed as "Sold" were really sold

**Then, also by the owner: the gifts.** In the desk under Website, Gift card: what a full card brings, the smallest order that counts, and then "Customers can collect". Before the site is open
to customers nobody can collect, so there is no hurry.

**To publish later work**, always with a yes for that release:

1. When it needs a change of the database, that goes first. Tell the owner before sending it, because Supabase can ask them to confirm. Compare the live functions with the file afterwards
2. Run the three checks at the end of this file. Look through what is pushed for anything private: the address and the logins of the ledger, email addresses, keys
3. The code:

   ```bash
   git push origin claude/next-version:claude/charming-noether-s1we56
   ```

4. Wait two minutes. Then look at the home page, `/shop`, a product and the sign-in of `/admin` on the live site, on a phone and on a computer
5. When something is wrong: in Cloudflare, Worker `new`, Deployments, go back to the version before. Before the rest of the ideas it was `7d4b601d`. Before the two rounds of checks it was `2c3d293f`. Before the faster shop and desk it was `65af8de7`. Before the bag and the planets it was `0d391f22`. Before the simpler desk it was `15e5dc47`. Before the new look of 31 December it was `a1d8ae0a`. Before the new dashboard it was `3819ee58`. Before the corrections of 29 December it was `5629a5ca`, before the studio for photos `78836b7c`, before HEIC photos `49fa8735`, before the backgrounds `b9fd7036`, and before the gift card `039bb5d6`. All of them work with the database of today
6. Correct [docs/roadmap.md](docs/roadmap.md) and this file

**Live since 28 December: the background of every product photo goes away by itself.** The owner wants **always only the item** in the shop, because there is no clear background there
to take a picture on. So a photo goes in without its background even when it is not a good one, and "Frame the item" is for photos with other things in them. The binding `IMAGES` is on the Worker, and the address answers
401 without a sign-in, as it should. The owner's first eleven photos went through on 28 and 29 December, all without a mistake, in 4 to 5 seconds each. Its local stand-in cannot do it, so photos tried here go through BiRefNet
Lite, an open model of the same family. When it fails, `cutout_failed` stands in the logs of the Worker `new`, the photo stays as it is, and nothing else breaks. It is free: 5,000 photos a month, then it stops instead of charging. The plan of the account could not be read from here, so that rests on the documentation and on the owner never having bought Cloudflare Images.

**Live since the evening of 28 December: photos of a phone in the format HEIC.** The reader on the live site opened four photos of phones, up to 200 megapixels. The first photo the owner took (Samsung, 12 megapixels) was refused with "That file is not a photo we can read". Chrome cannot open HEIC. The logs show that
nothing was sent to `/api/staff/cutout`, so it stopped in the phone. The file itself was not seen: that it was HEIC follows from the size, which opens well as a JPEG, and from the same error with real HEIC photos. Now
`src/client/open-photo.ts` opens it. Tried through the real desk with 21 photos: 12, 24, 50 and 200 megapixels, HEIC, JPEG, PNG, WebP, all four directions, and real ones of a Galaxy S24 Ultra, two iPhones and a Xiaomi. The new
message names the kind and the size of a file that still does not open.

**Live since 29 December: the studio, one look for every product photo.** The owner tried it in the trial copy first and said yes. The live site made one of their photos exactly as here, and since then their
own photos went through the live desk. They said on 29 December that the photos are good for now. On the evening of 28 December the owner added the first photos. Cloudflare's result is clean, even with a hand around the phone, but the owner found the
pictures not professional, and wants one fixed style for all. The reasons: the phone leaned and was wider on top, its lower edge was wavy, the light was dull, and without a shadow it looked glued on. After three first looks
they said it should come close to the style **companies use to market their products**. So each photo is pulled straight and stands on a pale wall in its own colour, with one lamp and a soft shadow (`src/lib/studio.ts`, how it works is in
[docs/how-it-works.md](docs/how-it-works.md)). Built, tested and in the trial copy. At first the trial only knew a few practice photos and refused every other one, so the owner
tried their own and saw no change at all. Since that evening it takes any photo: a small model runs in the browser there, and when it cannot, the desk says why. Things to know: a box behind a phone does not go away by itself, so one item in each photo, or a frame. Photos added before have to be added again,
because only the finished photo is kept: three of them on 28 December.

**Then the owner fills the shop.** Only they can do it, and without it the shop cannot open:

1. A price for each phone of the ledger that has none, at `/admin` under Products. The price puts it in the shop. Then photos
2. Delivery areas and opening hours
3. Warranty and returns, repair prices, trade-in values. Until then the site promises nothing and says "After a check"
4. Alerts on their own phone: `/admin`, dashboard, "Turn on alerts". On an iPhone the desk has to be on the Home Screen first. The first alert has to ring at once.
   If it does not, look for `push_refused` or `push_failed` in the logs of the Worker `new`
5. One order from start to end with a phone of the ledger. It writes to both live systems, so do it together with the owner

**Then the shop opens**, in one of two ways. The owner has not decided:

- **An own domain.** They asked on 27 December. A `.com` cost $11.17 a year at Cloudflare that day, also from the second year on, and everything else stays free. `.store` looks
  cheap in the first year and costs $42.20 after it. The owner buys it in the Cloudflare account of the site, under Domain Registration and not under the Worker, because there it
  would open the site at once. Then: add it to the Worker, set `SITE_URL`, send the old address there, and try everything. Any address that does not begin
  with `new.` is open to Google by itself. **Do not write names that are still free into this file: everybody can read it.** They are in the chat
- **The address of the old shop**, when the owner says "switch": the four steps in [docs/launch.md](docs/launch.md), step 2

After a change of address everybody signs in to the desk again and turns alerts on again, and labels that were printed before hold the old address. So print few until then.

**After the opening:** see that the gift card has its gifts and is switched on. A reminder about it is also set in the chat of 27 December for 4 January, 11:00 in Beirut.
What else can come is under Next in [docs/roadmap.md](docs/roadmap.md). Ask the owner which one first.

## 7. Important

Never:

- Push to the live branch, run a migration, or change live data without a yes for exactly that
- Ask for a password or a key in the chat. The owner once typed the login of the ledger there. It is stored nowhere, must not be used, and they were asked to change it
- Write to the real ledger in a test, or put its address, logins or figures into this repository. **This repository is public**
- Touch the old shop: its Worker, its database, its repository
- Put a new version of the code online before the database it needs

Good to know:

- **The ledger is being made into an iPhone app** in another chat, on a branch of its own private repository. Do not work on that branch from here. Looked through on 27 and 28 December: no money rule,
  no permission and nothing of the link changes. But its newest file was built without the tests in the simulator. The last full round of them failed, and the corrections made after it have not been tried there.
  So the owner should not rely on that file before a full round passes
- That branch also holds a new look for the ledger. The app works without it. Publishing the branch would put the new look live for everybody, so the owner should see it first. Before that, build a
  throwaway trial with it: `node build.mjs <its folder> <another folder>` in `trial/`
- Building that app uses up the free Mac minutes of GitHub quickly. When they are gone, publishing the ledger may stop too until the new month. This was read on other sites,
  not confirmed by GitHub. The owner sees the number under Settings, Billing
- Apple does not allow its product names in the name of a site or a shop, and can object to both. An adviser should look at the name and the logo before money goes into signs and a domain
- Customer accounts are off, and stay off until emails arrive: [docs/launch.md](docs/launch.md), step 3
- The desk has no "forgot my password". When it is lost, make a temporary one with the owner's yes and send the database only its hash
- The secrets on the Worker `new`: `SUPABASE_SECRET_KEY`, `STAFF_SESSION_SECRET`, `PUSH_KEY`, `LEDGER_URL`. With another `PUSH_KEY`, every phone has to turn its alerts on again. With another
  `STAFF_SESSION_SECRET`, everybody signs in again and the owner links the ledger again
- The owner writes in Lebanese Arabic, often in Latin letters, or in English. Answer in the same language, in short, plain sentences, and end with the one thing they have to decide

Not tried yet, so look at it when it happens for the first time: the camera of the scanner on a real phone, printing from a real phone, and whether a saved product shows in the live shop at once. When the logs
of the Worker `new` have `cache_clear_failed`, changes show after about a minute instead.

To see how the link and the copies are doing: `select problem, looked_at from ledger_link` in the database, and the key `last` in the store `iphone-world-backups` under Workers KV.

## 8. Working on it

Before each commit, one after the other, because the tests share one database:

```bash
npm run check
```

```bash
npm test
```

```bash
CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:e2e -- --trace off
```

Update the notes and the graph (`graphify update .`) in the same commit. After a change the owner should see, update the trial copy: [trial/README.md](trial/README.md).

**On a fresh machine** two things are missing from Git: the program PostgREST and the file `.dev.vars`. Postgres 16 has to be installed. In a cloud session it is. This brings
both back, with values that only work locally:

```bash
mkdir -p ~/.local/bin
curl -sL https://github.com/PostgREST/postgrest/releases/download/v16.8/postgrest-v16.8-linux-static-x86-64.tar.xz | tar xJ -C ~/.local/bin
export PATH="$HOME/.local/bin:$PATH"
cat > .dev.vars <<EOF
SUPABASE_URL=http://127.0.0.1:54420
SUPABASE_SECRET_KEY=local
SUPABASE_PUBLISHABLE_KEY=local-public
STAFF_SESSION_SECRET=$(openssl rand -hex 32)
PUSH_KEY=$(openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -outform DER | base64 -w0)
LEDGER_URL=http://127.0.0.1:54420
EOF
```

Then, one after the other:

```bash
npm ci
npm run check
npm run db reset
npm test
CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:e2e -- --trace off
```

The local login of the desk is `owner@example.test` with `local-password`. The browser tests print `cache_clear_failed`. That is normal on a local machine.
