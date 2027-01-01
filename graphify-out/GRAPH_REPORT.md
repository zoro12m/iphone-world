# Graph Report - iphone-world  (2027-01-01)

## Corpus Check
- 434 files · ~480,107 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 5, .woff2 4, .webmanifest 2)

## Summary
- 3872 nodes · 11928 edges · 153 communities (130 shown, 23 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 142 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1fdd4661`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- choice.ts
- package.json
- IconName
- build-sample.mjs
- studio.ts
- How it works
- config/shop.ts
- shelf.ts
- public.products
- desk.ts
- lib/backup.ts
- public.orders
- scan.ts
- DeskLedger.tsx
- DeskScan.tsx
- Desk.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- desk.ts
- ledger.mjs
- Note
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- Today.astro
- client/find.ts
- money
- SendError
- api.ts
- firebase.js
- staff/second.ts
- DeskWebsite.tsx
- supabase.ts
- public.products
- cutout-endpoint.test.ts
- lib/cutout.ts
- public.stock_movements
- 20261226060720_ledger_requests.sql
- Linking the shop with the money ledger
- store.test.ts
- build.mjs
- GiftCard.tsx
- paste.ts
- DeskNumbers.tsx
- Store
- core.js
- check.mjs
- 20261224115259_money_fit_and_visits.sql
- Checkout.tsx
- security.txt.ts
- Roadmap
- 20261228120000_gift_card.sql
- Putting it online
- say
- client/photos.ts
- types.ts
- film.test.ts
- early.ts
- DeskHome.tsx
- ui.tsx
- DeskProducts.tsx
- gateway.mjs
- playwright.config.ts
- desk-types.ts
- shelf.test.ts
- work.mjs
- ApiError
- planets.ts
- DeskBuying.tsx
- [slug].astro
- feasts.ts
- backup.test.ts
- page.js
- api/find.ts
- 20261224055737_baseline.sql
- buying.spec.ts
- alerts.spec.ts
- team.spec.ts
- The trial copy
- lib/photos.ts
- cloudflare.js
- client/bag.ts
- package.json
- hours.ts
- DeskDashboard.tsx
- scripts
- Finder.tsx
- csv
- Track.tsx
- Desk.tsx
- goods.mjs
- iPhone World: notes for the developer
- Page.astro
- heic
- public.staff_set_prices
- money
- shop.mjs
- ledger
- trial/package.json
- dataApi
- words.ts
- DeskDaily.tsx
- pages/index.astro
- fit.ts
- Handoff
- cloudflare.config.ts
- ok
- DeskPaper.tsx
- cutter.js
- globals.js
- ordered
- DeskStock.tsx
- DeskAnswers.tsx
- submissionKey
- big/README.md
- sw.js
- many.mjs
- logo.ts
- RowOf
- lib/card.ts
- client/post.ts
- sheet.ts
- pendulums
- wave
- member
- sales.ts
- enlarge.ts
- films.ts
- part-five.test.ts
- Dress
- findCorners
- openPhoto
- client/card.ts
- Reach.astro
- studio.test.ts
- readHome
- productOf
- schema.ts
- iPhone World

## God Nodes (most connected - your core abstractions)
1. `money()` - 146 edges
2. `Note()` - 122 edges
3. `useSubmit()` - 112 edges
4. `public.orders` - 83 edges
5. `Field()` - 81 edges
6. `public.products` - 81 edges
7. `say()` - 75 edges
8. `SendError` - 72 edges
9. `values()` - 71 edges
10. `body()` - 67 edges

## Surprising Connections (you probably didn't know these)
- `The link of a customer` --references--> `followLink()`  [INFERRED]
  docs/how-it-works.md → src/islands/desk-types.ts
- `A page for each iPhone` --references--> `modelPage()`  [INFERRED]
  docs/how-it-works.md → src/lib/fit.ts
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `The rest of the ideas, January 2027` --references--> `useFollow()`  [INFERRED]
  docs/roadmap.md → src/islands/ui.tsx
- `The home page` --references--> `arrange()`  [INFERRED]
  docs/how-it-works.md → src/lib/home.ts

## Import Cycles
- None detected.

## Communities (153 total, 23 thin omitted)

### Community 0 - "choice.ts"
Cohesion: 0.10
Nodes (38): setPhone(), amounts, Guide(), go(), next(), Packed, Shot(), Steps() (+30 more)

### Community 1 - "package.json"
Cohesion: 0.12
Nodes (20): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+12 more)

### Community 2 - "IconName"
Cohesion: 0.29
Nodes (5): IconName, Room, Spot, Line, Hit

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.16
Nodes (21): 4. What changed, Box, buttons(), clamp(), Corners, lab(), light(), line() (+13 more)

### Community 5 - "How it works"
Cohesion: 0.05
Nodes (38): A page for each iPhone, Alerts, Backups, Buying stock, Catalogue, Counts, Emails when the site itself needs help, Forgetting a customer (+30 more)

### Community 6 - "config/shop.ts"
Cohesion: 0.09
Nodes (28): ends, known, { shop, asks }, belt, calm, rounds, { shop }, write (+20 more)

### Community 7 - "shelf.ts"
Cohesion: 0.10
Nodes (30): madeFor(), matches(), meets(), Short, suits(), Wish, Goods, Look (+22 more)

### Community 8 - "public.products"
Cohesion: 0.08
Nodes (40): public.products, public.product_stock, ledger_phones_order_idx, ledger_phones_product_idx, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link (+32 more)

### Community 9 - "desk.ts"
Cohesion: 0.05
Nodes (47): brandsFrom(), rounds(), isDay(), readDaysOff(), readHouse(), isTaken(), hex(), isLeaked() (+39 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.22
Nodes (16): backupsOn(), copies(), dailyCopy(), lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+8 more)

### Community 11 - "public.orders"
Cohesion: 0.05
Nodes (79): public.messages, public.order_items, public.orders, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.claim_notifications() (+71 more)

### Community 12 - "scan.ts"
Cohesion: 0.14
Nodes (17): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+9 more)

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.08
Nodes (51): attempt(), aboutPhone(), ago(), Alike, alike(), Doors, FromLedger(), greyProduct() (+43 more)

### Community 14 - "DeskScan.tsx"
Cohesion: 0.07
Nodes (61): answer(), ask(), find(), named(), nameOf(), pickOf(), stop(), leave() (+53 more)

### Community 15 - "Desk.tsx"
Cohesion: 0.14
Nodes (26): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+18 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.09
Nodes (32): @axe-core/playwright, @playwright/test, crowd(), Product, bag, open(), addPhone(), addToBag() (+24 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.11
Nodes (25): freshDesk(), accessories(), Asked, asked(), buy(), compare(), decide(), deliver() (+17 more)

### Community 20 - "desk.ts"
Cohesion: 0.07
Nodes (44): RFC-8292, fromBase64(), toBase64(), canWriteTo(), forget(), Listening, listening(), mostDevices (+36 more)

### Community 21 - "ledger.mjs"
Cohesion: 0.04
Nodes (46): all_, at, back, bills, book, byName, can, colors (+38 more)

### Community 22 - "Note"
Cohesion: 0.10
Nodes (39): Boxes(), useSaved(), when(), justMade, Member, Log(), Said, sinceWhen() (+31 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.13
Nodes (23): public.book_repair(), public.repair_prices, public.book_repair(), public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases (+15 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.04
Nodes (38): edges(), Props, plugNames, partTitles(), about, accessories, asked, brands (+30 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.08
Nodes (56): Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+48 more)

### Community 28 - "Today.astro"
Cohesion: 0.09
Nodes (20): markFits(), listeners, model, onPhone(), lines, Props, whatsapp, words (+12 more)

### Community 29 - "client/find.ts"
Cohesion: 0.17
Nodes (14): find(), Known, known(), none, opened(), one(), read, Results (+6 more)

### Community 30 - "money"
Cohesion: 0.08
Nodes (37): Tabs(), LedgerPhone, Part, Screen, about(), areaOf(), Check(), details() (+29 more)

### Community 31 - "SendError"
Cohesion: 0.17
Nodes (18): @supabase/auth-js, accessToken(), authClient(), hasSession(), Account(), Activity, Door(), flip() (+10 more)

### Community 32 - "api.ts"
Cohesion: 0.05
Nodes (81): astro, zod, help, Props, body(), clean(), endpoint(), field (+73 more)

### Community 33 - "firebase.js"
Cohesion: 0.07
Nodes (19): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), EmailAuthProvider, getDocFromServer(), getDocsFromServer() (+11 more)

### Community 34 - "staff/second.ts"
Cohesion: 0.19
Nodes (25): passSecond(), secondOf(), SecondRow, SignedIn, staffSecret(), addressOf(), box(), codeAt() (+17 more)

### Community 36 - "DeskWebsite.tsx"
Cohesion: 0.21
Nodes (15): Rooms(), About(), Answers(), drop(), form(), keep(), put(), nameOfRow() (+7 more)

### Community 37 - "supabase.ts"
Cohesion: 0.12
Nodes (27): load(), like(), openAndRecent(), searchWords(), work, Work, headers(), readPhoto() (+19 more)

### Community 38 - "public.products"
Cohesion: 0.08
Nodes (26): promo_codes_code_idx, public.delivery_zones, public.promo_codes, public.settings, public.order_receipt(), public.place_order(), public.price_order(), public.public_history() (+18 more)

### Community 39 - "cutout-endpoint.test.ts"
Cohesion: 0.22
Nodes (6): ApiError, asked, env, images, png, said

### Community 40 - "lib/cutout.ts"
Cohesion: 0.15
Nodes (15): arrows, corners, FrameWindow(), drag(), findSubject(), Frame, Grip, moveFrame() (+7 more)

### Community 41 - "public.stock_movements"
Cohesion: 0.10
Nodes (28): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_change_password(), public.staff_login() (+20 more)

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.10
Nodes (22): ledger_requests_new_idx, ledger_requests_open_idx, ledger_requests_order_idx, ledger_requests_payment_idx, ledger_requests_phone_idx, ledger_requests_repair_idx, ledger_requests_sale_idx, orders_ask_ledger (+14 more)

### Community 43 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 44 - "store.test.ts"
Cohesion: 0.08
Nodes (14): names, out, pages, sample, server, [file], Asked, busyShop() (+6 more)

### Community 45 - "build.mjs"
Cohesion: 0.08
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 46 - "GiftCard.tsx"
Cohesion: 0.21
Nodes (16): The gift card, onCard(), CardLine(), GiftCard(), headline(), Mini(), useCard(), Whole() (+8 more)

### Community 47 - "paste.ts"
Cohesion: 0.10
Nodes (28): Kind, amount(), Column, columnNames, conditionOf(), fitsOf(), headOf(), heads (+20 more)

### Community 48 - "DeskNumbers.tsx"
Cohesion: 0.18
Nodes (14): All, Bars(), change(), Count, days, Fold(), Marks, MoreNumbers() (+6 more)

### Community 50 - "core.js"
Cohesion: 0.16
Nodes (18): DB, LEDGER, make(), tables, pictures(), web, books(), cents() (+10 more)

### Community 51 - "check.mjs"
Cohesion: 0.08
Nodes (19): drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf(), R, side (+11 more)

### Community 52 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.12
Nodes (15): public.stock_alerts, public.staff_save_product(), public.staff_counts(), public.staff_save_product(), public.export_shop(), public.export_shop(), public.staff_devices, staff_devices_admin_idx (+7 more)

### Community 53 - "Checkout.tsx"
Cohesion: 0.05
Nodes (55): AuthConfig, onBag(), canInstall(), install(), Offer, Details, dropCode(), dropRefs() (+47 more)

### Community 55 - "Roadmap"
Cohesion: 0.18
Nodes (11): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+3 more)

### Community 56 - "20261228120000_gift_card.sql"
Cohesion: 0.19
Nodes (8): gifts_created, orders_gift, orders_on_card, public.gift_card(), public.gifts, public.staff_customers(), public.staff_gifts(), public.staff_give_gift()

### Community 58 - "Putting it online"
Cohesion: 0.20
Nodes (10): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, 8. If something is wrong with the site, somebody cannot get in, or something got out (+2 more)

### Community 59 - "say"
Cohesion: 0.08
Nodes (48): SendError, repairModels, submit(), say(), submit(), submit(), submit(), submit() (+40 more)

### Community 60 - "client/photos.ts"
Cohesion: 0.14
Nodes (25): alone(), beside(), clear(), develop(), draw(), pack(), Picture, prepare() (+17 more)

### Community 61 - "types.ts"
Cohesion: 0.07
Nodes (52): Props, Props, Props, cardHtml(), lookOf(), photoHtml(), waiting, Catalog (+44 more)

### Community 63 - "film.test.ts"
Cohesion: 0.10
Nodes (22): Film, keep(), put(), makeFilm(), makeFilm(), wrong(), addFilm(), bitsFor() (+14 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "DeskHome.tsx"
Cohesion: 0.10
Nodes (33): about, Banner(), addOwn(), change(), keep(), Scene(), Seen, whyNot() (+25 more)

### Community 66 - "ui.tsx"
Cohesion: 0.07
Nodes (63): Rules, preact, myPhone(), send(), icons, Ask(), submit(), Cheaper() (+55 more)

### Community 67 - "DeskProducts.tsx"
Cohesion: 0.05
Nodes (56): Heads(), Sort, sorted(), Trade, needPrice, Before, Checked(), FirstWords() (+48 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.19
Nodes (10): away(), b64(), files, jwt(), ledger, pushed, session(), telegram (+2 more)

### Community 70 - "desk-types.ts"
Cohesion: 0.05
Nodes (52): qrCode(), Alert, DeskCategory, DeskData, DeskProduct, DeskZone, Doing, GiftDue (+44 more)

### Community 71 - "shelf.test.ts"
Cohesion: 0.25
Nodes (10): dress(), upTo(), wordsOf(), Ask, card(), found(), names(), none (+2 more)

### Community 72 - "work.mjs"
Cohesion: 0.08
Nodes (26): act(), list(), cents(), owner, at, book, cell(), counter() (+18 more)

### Community 73 - "ApiError"
Cohesion: 0.08
Nodes (46): ApiError, deviceOf(), photoIn(), photoTypes, starts, encoder, endSession(), isNewDevice() (+38 more)

### Community 74 - "planets.ts"
Cohesion: 0.06
Nodes (70): alpha(), begin(), between(), Bit, blank(), calm(), chips(), circle() (+62 more)

### Community 75 - "DeskBuying.tsx"
Cohesion: 0.05
Nodes (61): vitest, Props, Bought, Buying(), Cost, Draft, Form(), cost() (+53 more)

### Community 76 - "[slug].astro"
Cohesion: 0.05
Nodes (39): Props, place, aboutTopic(), answerLink(), at, has(), Section, sections (+31 more)

### Community 77 - "feasts.ts"
Cohesion: 0.38
Nodes (9): at(), blackFriday(), easter(), Feast, feastAhead(), later(), moonDay(), moons (+1 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 80 - "api/find.ts"
Cohesion: 0.10
Nodes (29): list, Props, age(), wordsOf(), getCatalog(), pageCache, modelOf(), Guide (+21 more)

### Community 81 - "20261224055737_baseline.sql"
Cohesion: 0.18
Nodes (11): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+3 more)

### Community 83 - "alerts.spec.ts"
Cohesion: 0.13
Nodes (11): RFC-8188, arrived(), order(), Sent, titles(), newDevice(), newKey(), TestDevice (+3 more)

### Community 84 - "team.spec.ts"
Cohesion: 0.20
Nodes (4): add(), blue, lit, wall

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "lib/photos.ts"
Cohesion: 0.13
Nodes (17): items, list, part, Props, again, cutOf(), cuts, photoName() (+9 more)

### Community 91 - "client/bag.ts"
Cohesion: 0.06
Nodes (53): addToBag(), allInBag(), bagCount(), bagLines(), clearBag(), heed(), held(), inBag() (+45 more)

### Community 92 - "package.json"
Cohesion: 0.12
Nodes (15): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, mediabunny@1.66.8, preact@^11.3.0, @supabase/auth-js@^2.121.0 (+7 more)

### Community 93 - "hours.ts"
Cohesion: 0.22
Nodes (17): Shop details, Hours(), clock(), dayOf(), inLebanon(), minutes(), names, night() (+9 more)

### Community 94 - "DeskDashboard.tsx"
Cohesion: 0.05
Nodes (66): After an order is placed, Code, repairName(), clock(), dayName(), saidTo(), waited(), About() (+58 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "Finder.tsx"
Cohesion: 0.22
Nodes (13): What people type into the search, countSearch(), keepSearch(), mySearches(), answers(), Finder(), key(), load() (+5 more)

### Community 98 - "csv"
Cohesion: 0.38
Nodes (3): newPrice(), Turn, csv()

### Community 99 - "Track.tsx"
Cohesion: 0.09
Nodes (31): keepRef(), myRefs(), Ref, asides, orderSteps, RepairSlug, repairSteps, statusText (+23 more)

### Community 100 - "Desk.tsx"
Cohesion: 0.06
Nodes (41): Many products from a list, Prices and pieces in one list, and counting the shelf, Small jobs of a day, Staff desk, 3. Files involved, ours(), Again(), Desk() (+33 more)

### Community 101 - "goods.mjs"
Cohesion: 0.19
Nodes (18): between(), chance(), from(), good(), odd, others, phones, price() (+10 more)

### Community 102 - "iPhone World: notes for the developer"
Cohesion: 0.40
Nodes (4): Before a commit, iPhone World: notes for the developer, Look and motion, Start here

### Community 103 - "Page.astro"
Cohesion: 0.06
Nodes (18): ~/client/move.js?raw, ~/client/ready.json?raw, Props, Props, Props, Props, points, ~/fonts/inter.woff2?url (+10 more)

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 106 - "public.staff_set_prices"
Cohesion: 0.24
Nodes (5): public.export_shop(), ledger_requests_corrects_idx, public.staff_set_prices(), stock_alerts_product_id_idx, public.export_shop()

### Community 107 - "money"
Cohesion: 0.06
Nodes (68): dayOf(), Empty(), kindOf(), onDay(), Question, Status(), sure(), touched() (+60 more)

### Community 108 - "shop.mjs"
Cohesion: 0.14
Nodes (12): browser, screens, sizes, all(), base, COUNT, data, parts (+4 more)

### Community 109 - "ledger"
Cohesion: 0.28
Nodes (13): accounts(), answer(), b64(), makePass(), readPass(), start(), http(), outside() (+5 more)

### Community 110 - "trial/package.json"
Cohesion: 0.18
Nodes (12): esbuild, onnxruntime-web, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, onnxruntime-web@1.31.1, description, name (+4 more)

### Community 111 - "dataApi"
Cohesion: 0.50
Nodes (11): bad(), condition(), dataApi(), columns(), statement(), group(), name(), parts() (+3 more)

### Community 112 - "words.ts"
Cohesion: 0.11
Nodes (21): apart(), asTaught(), filler, goesWith, joined, meant(), Meant, never (+13 more)

### Community 113 - "DeskDaily.tsx"
Cohesion: 0.14
Nodes (20): lastVisitDay(), toCollect(), also(), collect(), Deliveries(), leave(), goods(), NewRepair() (+12 more)

### Community 114 - "pages/index.astro"
Cohesion: 0.12
Nodes (16): asked, { banner, deals, today, phones }, base, box, chat, count(), first, goods (+8 more)

### Community 115 - "fit.ts"
Cohesion: 0.09
Nodes (30): Filters and links, Props, says, repairs, families, familyOf(), iphones, modelPage() (+22 more)

### Community 116 - "Handoff"
Cohesion: 0.18
Nodes (11): 1. The goal, 2. Where things stand, 5. What failed, and why, 6. Next step, 7. Important, 8. Working on it, Database, Decisions and design (+3 more)

### Community 118 - "ok"
Cohesion: 0.32
Nodes (8): ago(), look(), near(), staff(), table(), talk(), to(), ok()

### Community 119 - "DeskPaper.tsx"
Cohesion: 0.20
Nodes (17): Booking, Order, Person, Rated, day(), ended(), Foot(), Head() (+9 more)

### Community 120 - "cutter.js"
Cohesion: 0.40
Nodes (4): cutter(), follow(), MEAN, SPREAD

### Community 121 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 122 - "ordered"
Cohesion: 0.40
Nodes (3): desk(), ordered(), say()

### Community 123 - "DeskStock.tsx"
Cohesion: 0.08
Nodes (34): isBack(), isRef(), linkTo(), looseName(), runsLow(), open(), TypeList(), says() (+26 more)

### Community 124 - "DeskAnswers.tsx"
Cohesion: 0.18
Nodes (18): AnswerForm(), submit(), Draft, nameOfTopic(), ANSWER, byId, isTopic(), MOST_ABOUT (+10 more)

### Community 129 - "logo.ts"
Cohesion: 0.21
Nodes (9): font, icon(), shot(), square(), curves, logo, phoneLink(), GET() (+1 more)

### Community 131 - "RowOf"
Cohesion: 0.20
Nodes (12): FindBox(), AboutPhotos(), Choose(), Keep(), Moves(), moveTo(), Parts(), RowOf() (+4 more)

### Community 132 - "lib/card.ts"
Cohesion: 0.27
Nodes (10): Card, drawCard(), drawn, held(), icon(), noteClass(), photoTag(), Shown (+2 more)

### Community 133 - "client/post.ts"
Cohesion: 0.15
Nodes (19): fetchPhoto(), ownAddress(), lines(), makePost(), ready(), Shape, shapes, DeskPost() (+11 more)

### Community 134 - "sheet.ts"
Cohesion: 0.22
Nodes (10): column(), excel(), openSheet(), unzip(), utf8, words(), xml(), PasteProducts() (+2 more)

### Community 135 - "pendulums"
Cohesion: 0.21
Nodes (8): pendulums(), draw(), step(), tick(), wake(), Room(), flip(), move()

### Community 136 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 139 - "sales.ts"
Cohesion: 0.20
Nodes (11): date, spanOf(), GET, Numbers, Worth, Counted, GET, Good (+3 more)

### Community 140 - "enlarge.ts"
Cohesion: 0.24
Nodes (7): around(), cleanEdges(), enlarge(), growth(), plan(), weight(), layer()

### Community 141 - "films.ts"
Cohesion: 0.32
Nodes (11): cutOut(), keepFilm(), Kind, kindOf(), partOf(), place(), readFilm(), room() (+3 more)

### Community 142 - "part-five.test.ts"
Cohesion: 0.24
Nodes (7): bagLink(), safe(), Sent, daysOf(), dueText(), Day, dayNames

### Community 143 - "Dress"
Cohesion: 0.31
Nodes (7): Dress(), pictureOf(), HEAVIEST, ours(), SMALL, small(), srcset()

### Community 144 - "findCorners"
Cohesion: 0.24
Nodes (8): extent(), findCorners(), meet(), side(), size(), hull(), outline(), turn()

### Community 145 - "openPhoto"
Cohesion: 0.27
Nodes (7): Finding things, kind(), Opened, openPhoto(), other(), readable(), shown()

### Community 146 - "client/card.ts"
Cohesion: 0.36
Nodes (9): forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), read(), renewCard() (+1 more)

### Community 147 - "Reach.astro"
Cohesion: 0.28
Nodes (5): hours, Props, ways, whatsapp, OpenFacts

### Community 148 - "studio.test.ts"
Cohesion: 0.31
Nodes (7): at(), Colour, dot, ends(), orange, phone(), picture()

### Community 149 - "readHome"
Cohesion: 0.33
Nodes (4): readHome(), row(), readParts(), whole()

### Community 150 - "productOf"
Cohesion: 0.47
Nodes (4): productOf(), number(), optional(), whole()

### Community 151 - "schema.ts"
Cohesion: 0.53
Nodes (5): Data, siteSchema(), spot(), storeId(), storeSchema()

### Community 152 - "iPhone World"
Cohesion: 0.67
Nodes (3): Change the usual things, iPhone World, Run it

## Knowledge Gaps
- **12 isolated node(s):** `~/client/ready.json?raw`, `~/fonts/inter.woff2?url`, `~/fonts/poppins-800.woff2?url`, `astro/tsconfigs/strict`, `RFC-8292` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1185 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `money()` connect `money` to `choice.ts`, `shelf.ts`, `desk.ts`, `DeskScan.tsx`, `Note`, `shop/index.astro`, `money`, `SendError`, `api.ts`, `supabase.ts`, `GiftCard.tsx`, `DeskNumbers.tsx`, `Checkout.tsx`, `say`, `types.ts`, `DeskHome.tsx`, `ui.tsx`, `DeskProducts.tsx`, `desk-types.ts`, `shelf.test.ts`, `DeskBuying.tsx`, `[slug].astro`, `api/find.ts`, `DeskDashboard.tsx`, `Track.tsx`, `Desk.tsx`, `DeskDaily.tsx`, `pages/index.astro`, `fit.ts`, `DeskPaper.tsx`, `DeskStock.tsx`, `RowOf`, `lib/card.ts`, `client/post.ts`, `sheet.ts`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `~/client/ready.json?raw`, `~/fonts/inter.woff2?url`, `~/fonts/poppins-800.woff2?url` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `choice.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09595959595959595 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `DeskBuying.tsx` to `choice.ts`, `package.json`, `desk.ts`, `lib/ledger.ts`, `client/find.ts`, `money`, `staff/second.ts`, `cutout-endpoint.test.ts`, `lib/cutout.ts`, `store.test.ts`, `build.mjs`, `GiftCard.tsx`, `paste.ts`, `types.ts`, `film.test.ts`, `DeskHome.tsx`, `ui.tsx`, `desk-types.ts`, `shelf.test.ts`, `planets.ts`, `backup.test.ts`, `alerts.spec.ts`, `client/bag.ts`, `hours.ts`, `DeskDashboard.tsx`, `csv`, `money`, `words.ts`, `DeskDaily.tsx`, `DeskAnswers.tsx`, `client/post.ts`, `enlarge.ts`, `part-five.test.ts`, `Dress`, `studio.test.ts`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._
- **Why does `shopDay()` connect `DeskDashboard.tsx` to `desk.ts`, `ledger.spec.ts`, `Note`, `api.ts`, `DeskWebsite.tsx`, `supabase.ts`, `say`, `DeskHome.tsx`, `ui.tsx`, `ApiError`, `DeskBuying.tsx`, `[slug].astro`, `buying.spec.ts`, `hours.ts`, `Track.tsx`, `money`, `DeskDaily.tsx`, `DeskStock.tsx`, `sales.ts`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._