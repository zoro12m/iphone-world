# Graph Report - iphone-world  (2026-12-31)

## Corpus Check
- 317 files · ~328,208 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 5, .woff2 4, .webmanifest 2)

## Summary
- 2775 nodes · 7757 edges · 126 communities (111 shown, 15 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 89 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1a828022`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- DeskDashboard.tsx
- package.json
- GiftCard.tsx
- build-sample.mjs
- studio.ts
- How it works
- money
- DeskProducts.tsx
- Checkout.tsx
- lib/photos.ts
- lib/backup.ts
- public.orders
- types.ts
- DeskLedger.tsx
- DeskBuying.tsx
- DeskAlerts.tsx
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
- lib/card.ts
- Finder.tsx
- build-preview.mjs
- home.ts
- api.ts
- firebase.js
- Hero.astro
- DeskHome.tsx
- config/shop.ts
- public.products
- vitest
- client/photos.ts
- 20261224060054_staff_accounts_stock_and_sales.sql
- 20261226060720_ledger_requests.sql
- Linking the shop with the money ledger
- store.test.ts
- build.mjs
- DeskPaper.tsx
- lib/cutout.ts
- ledger-check.ts
- Store
- core.js
- check.mjs
- 20261224115259_money_fit_and_visits.sql
- studio.test.ts
- catalog.ts
- Roadmap
- requireStaff
- launch.md
- Putting it online
- Brands.astro
- 5. What failed, and why
- fit.ts
- film.test.ts
- early.ts
- Guide.tsx
- Account.tsx
- DeskCheck.tsx
- gateway.mjs
- scan.ts
- Page.astro
- TradeIn.tsx
- work.mjs
- public.order_items
- wave
- Arrivals.astro
- [slug].astro
- DeskStock.tsx
- backup.test.ts
- page.js
- Until.astro
- 20261224055737_baseline.sql
- buying.spec.ts
- alerts.spec.ts
- cutout.spec.ts
- The trial copy
- film-maker.ts
- cloudflare.js
- desk.ts
- package.json
- Dress
- desk-types.ts
- scripts
- iPhone World: notes for the developer
- Repair.tsx
- daily.spec.ts
- cloudflare.config.ts
- goods.mjs
- Handoff
- supabase.ts
- heic
- DeskWebsite.tsx
- DeskPaper.tsx
- shop.mjs
- ledger
- trial/package.json
- dataApi
- films.ts
- ok
- findCorners
- Truck.tsx
- submissionKey
- client/card.ts
- reviews.ts
- around
- cutter.js
- globals.js
- Room
- submit
- same
- big/README.md

## God Nodes (most connected - your core abstractions)
1. `money()` - 87 edges
2. `Note()` - 76 edges
3. `useSubmit()` - 70 edges
4. `public.products` - 51 edges
5. `SendError` - 50 edges
6. `Field()` - 47 edges
7. `ApiError` - 45 edges
8. `public.orders` - 45 edges
9. `Editor()` - 41 edges
10. `values()` - 41 edges

## Surprising Connections (you probably didn't know these)
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `The home page` --references--> `arrange()`  [INFERRED]
  docs/how-it-works.md → src/lib/home.ts
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `4. What changed` --references--> `tryPrice()`  [INFERRED]
  handoff.md → src/islands/desk-types.ts

## Import Cycles
- None detected.

## Communities (126 total, 15 thin omitted)

### Community 0 - "DeskDashboard.tsx"
Cohesion: 0.13
Nodes (29): repairName(), clock(), isBack(), linkTo(), runsLow(), toFinish(), tryPrice(), Bars() (+21 more)

### Community 1 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+6 more)

### Community 2 - "GiftCard.tsx"
Cohesion: 0.21
Nodes (16): The gift card, onCard(), CardLine(), GiftCard(), headline(), Mini(), useCard(), Whole() (+8 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.11
Nodes (19): categories, extra(), phone(), plain(), product(), products, q(), repair (+11 more)

### Community 4 - "studio.ts"
Cohesion: 0.16
Nodes (21): 4. What changed, Box, buttons(), clamp(), Corners, lab(), light(), line() (+13 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (25): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, How it works, Motion (+17 more)

### Community 6 - "money"
Cohesion: 0.06
Nodes (68): dayName(), dayOf(), Empty(), kindOf(), onDay(), Question, Sort, Status() (+60 more)

### Community 7 - "DeskProducts.tsx"
Cohesion: 0.06
Nodes (43): qrCode(), answer(), ask(), Heads(), sorted(), DeskProduct, leave(), give() (+35 more)

### Community 8 - "Checkout.tsx"
Cohesion: 0.11
Nodes (27): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+19 more)

### Community 9 - "lib/photos.ts"
Cohesion: 0.21
Nodes (11): again, cutOf(), cuts, photoName(), byModel, LibraryPhoto, photoAt(), photoCredits() (+3 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.29
Nodes (13): backupsOn(), copies(), lastCopy(), makeCopy(), openCopy(), join(), readEnd(), store() (+5 more)

### Community 11 - "public.orders"
Cohesion: 0.07
Nodes (40): public.orders, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.claim_notifications(), public.my_activity(), public.new_reference() (+32 more)

### Community 12 - "types.ts"
Cohesion: 0.08
Nodes (38): small, Props, Props, Fit, Grouped, groupName(), groupOf(), groups (+30 more)

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.08
Nodes (51): Phones of the ledger, attempt(), aboutPhone(), ago(), Alike, alike(), Doors, FromLedger() (+43 more)

### Community 14 - "DeskBuying.tsx"
Cohesion: 0.04
Nodes (84): Props, unsaved, find(), looseName(), nameOf(), pickOf(), Bought, Buying() (+76 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.13
Nodes (27): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+19 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.14
Nodes (17): @axe-core/playwright, Product, addPhone(), addToBag(), cards(), choose(), fillCheckout(), inside (+9 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.13
Nodes (21): asOwner(), Asked, asked(), decide(), desk(), everything, has(), inShop() (+13 more)

### Community 20 - "desk.ts"
Cohesion: 0.11
Nodes (35): RFC-8292, canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo() (+27 more)

### Community 21 - "ledger.mjs"
Cohesion: 0.04
Nodes (41): all_, at, back, bills, book, byName, can, colors (+33 more)

### Community 22 - "Note"
Cohesion: 0.05
Nodes (85): preact, send(), SendError, Ask(), submit(), Buy(), add(), choose() (+77 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.12
Nodes (21): public.book_repair(), public.repair_prices, public.book_repair(), public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases (+13 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.04
Nodes (57): edges(), Props, madeFor(), suits(), accessories, animate(), change(), apply() (+49 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.08
Nodes (48): Buy stock, not money out, fromBase64(), toBase64(), about(), allowedIn(), answers, answersIn(), LedgerRow (+40 more)

### Community 28 - "lib/card.ts"
Cohesion: 0.07
Nodes (32): Props, Props, Props, Props, points, IconName, icons, Spot (+24 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 31 - "home.ts"
Cohesion: 0.11
Nodes (20): arrange(), fill(), Arranged, belongs, best(), Good, Home, LINE (+12 more)

### Community 32 - "api.ts"
Cohesion: 0.09
Nodes (48): zod, ApiError, body(), clean(), endpoint(), field, Limiter, messages (+40 more)

### Community 33 - "firebase.js"
Cohesion: 0.07
Nodes (19): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), EmailAuthProvider, getDocFromServer(), getDocsFromServer() (+11 more)

### Community 34 - "Hero.astro"
Cohesion: 0.19
Nodes (9): font, icon(), shot(), square(), worlds, curves, logo, huawei (+1 more)

### Community 36 - "DeskHome.tsx"
Cohesion: 0.17
Nodes (21): FindBox(), about, Banner(), keep(), Choose(), Keep(), Moves(), moveTo() (+13 more)

### Community 37 - "config/shop.ts"
Cohesion: 0.10
Nodes (21): ends, known, { shop }, Props, ways, whatsapp, belt, calm (+13 more)

### Community 38 - "public.products"
Cohesion: 0.09
Nodes (30): public.delivery_zones, public.products, public.settings, public.price_order(), public.public_history(), public.price_order(), public.staff_move_stock(), public.end_sale() (+22 more)

### Community 39 - "vitest"
Cohesion: 0.22
Nodes (6): ApiError, asked, env, images, png, said

### Community 40 - "client/photos.ts"
Cohesion: 0.15
Nodes (17): Finding things, kind(), Opened, openPhoto(), other(), readable(), clear(), draw() (+9 more)

### Community 41 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.11
Nodes (19): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_change_password(), public.staff_customers() (+11 more)

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.11
Nodes (22): public.ledger_link, ledger_requests_new_idx, ledger_requests_open_idx, ledger_requests_order_idx, ledger_requests_payment_idx, ledger_requests_phone_idx, ledger_requests_repair_idx, ledger_requests_sale_idx (+14 more)

### Community 43 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 44 - "store.test.ts"
Cohesion: 0.19
Nodes (7): Asked, busyShop(), order(), pool, raw(), rpc(), setStock()

### Community 45 - "build.mjs"
Cohesion: 0.08
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 46 - "DeskPaper.tsx"
Cohesion: 0.36
Nodes (5): pendulums(), draw(), step(), tick(), wake()

### Community 47 - "lib/cutout.ts"
Cohesion: 0.15
Nodes (15): arrows, corners, FrameWindow(), drag(), findSubject(), Frame, Grip, moveFrame() (+7 more)

### Community 48 - "ledger-check.ts"
Cohesion: 0.14
Nodes (13): Difference, differences(), Goods, live, Phone, Side, Unsent, diff() (+5 more)

### Community 50 - "core.js"
Cohesion: 0.16
Nodes (18): DB, LEDGER, make(), tables, pictures(), web, books(), cents() (+10 more)

### Community 51 - "check.mjs"
Cohesion: 0.07
Nodes (22): launchOptions, @playwright/test, wide, drawingOf(), fakeCamera(), G, L, madeUpBarcode() (+14 more)

### Community 52 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.14
Nodes (15): public.stock_alerts, public.staff_save_product(), public.staff_counts(), public.staff_save_product(), public.export_shop(), public.export_shop(), public.export_shop(), public.staff_save_product() (+7 more)

### Community 53 - "studio.test.ts"
Cohesion: 0.31
Nodes (7): at(), Colour, dot, ends(), orange, phone(), picture()

### Community 54 - "catalog.ts"
Cohesion: 0.09
Nodes (25): astro, clearPages(), clearPagesNow(), example, forgetCatalog(), pageCache, env, Pictures (+17 more)

### Community 55 - "Roadmap"
Cohesion: 0.20
Nodes (10): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+2 more)

### Community 56 - "requireStaff"
Cohesion: 0.14
Nodes (23): json(), like(), searchWords(), work, Work, encoder, endSession(), requireStaff() (+15 more)

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "Brands.astro"
Cohesion: 0.19
Nodes (10): isStill(), setStill(), Props, round, wide, brandsFrom(), rounds(), toShop() (+2 more)

### Community 60 - "5. What failed, and why"
Cohesion: 0.22
Nodes (9): 5. What failed, and why, Code, Database, Decisions and design, Going online, Testing, Asker(), close() (+1 more)

### Community 61 - "fit.ts"
Cohesion: 0.06
Nodes (39): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), setPhone() (+31 more)

### Community 63 - "film.test.ts"
Cohesion: 0.15
Nodes (12): FILM, filmAddress, filmName, isWide(), shapeOf(), stillOf(), env, Kept (+4 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "Guide.tsx"
Cohesion: 0.08
Nodes (44): vitest, Props, amounts, Guide(), go(), next(), Packed, Shot() (+36 more)

### Community 66 - "Account.tsx"
Cohesion: 0.17
Nodes (16): @supabase/auth-js, accessToken(), authClient(), Account(), Activity, Door(), flip(), submit() (+8 more)

### Community 67 - "DeskCheck.tsx"
Cohesion: 0.15
Nodes (18): LedgerPhone, Part, Screen, about(), areaOf(), nameOfPhone(), Odd, Row() (+10 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "scan.ts"
Cohesion: 0.08
Nodes (35): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+27 more)

### Community 70 - "Page.astro"
Cohesion: 0.10
Nodes (8): ~/client/move.js?raw, help, Props, ~/fonts/inter.woff2?url, ~/fonts/poppins-800.woff2?url, canonical, Props, share

### Community 71 - "TradeIn.tsx"
Cohesion: 0.18
Nodes (13): key, label(), Next, TradeIn(), submit(), batteries, batteryFactor, brokenValue() (+5 more)

### Community 72 - "work.mjs"
Cohesion: 0.08
Nodes (26): act(), list(), cents(), owner, at, book, cell(), counter() (+18 more)

### Community 73 - "public.order_items"
Cohesion: 0.23
Nodes (15): public.order_items, public.promo_codes, public.notifications, public.place_order(), public.staff_set_order_status(), public.place_order(), public.staff_set_order_status(), public.place_order() (+7 more)

### Community 74 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 75 - "Arrivals.astro"
Cohesion: 0.25
Nodes (11): items, list, part, Props, aboutSlide(), Slide, isCut(), ours() (+3 more)

### Community 76 - "[slug].astro"
Cohesion: 0.09
Nodes (25): fitUnknown(), about, accessories, accessory, alike(), credits, delivery, facts (+17 more)

### Community 77 - "DeskStock.tsx"
Cohesion: 0.16
Nodes (10): Movement, Book(), download(), Figures(), Reason, reasons, toLedger, whatHappened() (+2 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 80 - "Until.astro"
Cohesion: 0.33
Nodes (6): lastDay, Props, strip, tick(), turn(), units

### Community 81 - "20261224055737_baseline.sql"
Cohesion: 0.15
Nodes (13): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+5 more)

### Community 83 - "alerts.spec.ts"
Cohesion: 0.14
Nodes (10): RFC-8188, arrived(), Sent, titles(), newDevice(), newKey(), TestDevice, unlock() (+2 more)

### Community 84 - "cutout.spec.ts"
Cohesion: 0.12
Nodes (6): [file], add(), blue, lit, wall, open()

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "film-maker.ts"
Cohesion: 0.27
Nodes (9): Film, keep(), put(), makeFilm(), makeFilm(), wrong(), addFilm(), bitsFor() (+1 more)

### Community 91 - "desk.ts"
Cohesion: 0.09
Nodes (33): lastVisitDay(), orderSteps, repairs, RepairSlug, repairSteps, statusText, tradeInSteps, visitTimes (+25 more)

### Community 92 - "package.json"
Cohesion: 0.10
Nodes (23): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, libheif-js@1.23.7, mediabunny@1.66.8, preact@^11.3.0 (+15 more)

### Community 93 - "Dress"
Cohesion: 0.26
Nodes (12): fetchPhoto(), ownAddress(), upload(), put(), Dress(), add(), cut(), stand() (+4 more)

### Community 94 - "desk-types.ts"
Cohesion: 0.05
Nodes (55): Staff desk, 3. Files involved, Again(), Desk(), badge(), load(), out(), save() (+47 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 98 - "Repair.tsx"
Cohesion: 0.16
Nodes (16): AuthConfig, Props, Booked, key, Props, Props, Catalog, bagTerms() (+8 more)

### Community 99 - "daily.spec.ts"
Cohesion: 0.13
Nodes (8): order(), bag, newProduct(), phoneNumber(), shift(), accessories(), buy(), deliver()

### Community 101 - "goods.mjs"
Cohesion: 0.19
Nodes (18): between(), chance(), from(), good(), odd, others, phones, price() (+10 more)

### Community 102 - "Handoff"
Cohesion: 0.33
Nodes (6): 1. The goal, 2. Where things stand, 6. Next step, 7. Important, 8. Working on it, Handoff

### Community 103 - "supabase.ts"
Cohesion: 0.13
Nodes (23): call(), DbError, headers(), isConfigured(), readPhoto(), rpcBytes(), update(), uploadPhoto() (+15 more)

### Community 105 - "heic"
Cohesion: 0.40
Nodes (3): heic(), check(), number()

### Community 106 - "DeskWebsite.tsx"
Cohesion: 0.22
Nodes (10): Room, nameOfRow(), seenBy(), Brands(), News(), Website(), chosen(), row() (+2 more)

### Community 107 - "DeskPaper.tsx"
Cohesion: 0.22
Nodes (15): Booking, Order, Person, Trade, day(), ended(), Foot(), Head() (+7 more)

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
Cohesion: 0.48
Nodes (11): bad(), condition(), dataApi(), columns(), statement(), group(), name(), parts() (+3 more)

### Community 112 - "films.ts"
Cohesion: 0.35
Nodes (9): keepFilm(), Kind, kindOf(), place(), readFilm(), room(), starts, store() (+1 more)

### Community 113 - "ok"
Cohesion: 0.32
Nodes (8): ago(), look(), near(), staff(), table(), talk(), to(), ok()

### Community 114 - "findCorners"
Cohesion: 0.24
Nodes (8): extent(), findCorners(), meet(), side(), size(), hull(), outline(), turn()

### Community 115 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 117 - "client/card.ts"
Cohesion: 0.42
Nodes (8): forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), read(), renewCard()

### Community 118 - "reviews.ts"
Cohesion: 0.43
Nodes (4): MOST_REVIEWS, readReviews(), WORDS, one

### Community 119 - "around"
Cohesion: 0.40
Nodes (4): develop(), around(), cleanEdges(), layer()

### Community 120 - "cutter.js"
Cohesion: 0.40
Nodes (4): cutter(), follow(), MEAN, SPREAD

### Community 121 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 122 - "Room"
Cohesion: 0.50
Nodes (3): Room(), flip(), move()

### Community 123 - "submit"
Cohesion: 0.67
Nodes (3): refresh(), submit(), wait()

### Community 124 - "same"
Cohesion: 0.67
Nodes (4): desk(), keeps(), shelves(), same()

## Knowledge Gaps
- **8 isolated node(s):** `astro/tsconfigs/strict`, `RFC-8292`, `RFC-8291`, `JWT_SECRET`, `~/fonts/inter.woff2?url` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 929 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `Guide.tsx` to `DeskDashboard.tsx`, `package.json`, `GiftCard.tsx`, `money`, `Checkout.tsx`, `types.ts`, `DeskLedger.tsx`, `DeskBuying.tsx`, `lib/ledger.ts`, `home.ts`, `config/shop.ts`, `vitest`, `store.test.ts`, `build.mjs`, `lib/cutout.ts`, `ledger-check.ts`, `studio.test.ts`, `Brands.astro`, `film.test.ts`, `scan.ts`, `Arrivals.astro`, `DeskStock.tsx`, `backup.test.ts`, `alerts.spec.ts`, `package.json`, `desk-types.ts`, `reviews.ts`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `astro/tsconfigs/strict`, `RFC-8292`, `RFC-8291` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DeskDashboard.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1319073083778966 - nodes in this community are weakly interconnected._
- **Why does `preact` connect `Note` to `DeskDashboard.tsx`, `GiftCard.tsx`, `money`, `DeskProducts.tsx`, `Checkout.tsx`, `DeskLedger.tsx`, `DeskBuying.tsx`, `DeskAlerts.tsx`, `Finder.tsx`, `DeskHome.tsx`, `lib/cutout.ts`, `Guide.tsx`, `Account.tsx`, `DeskCheck.tsx`, `TradeIn.tsx`, `DeskStock.tsx`, `package.json`, `desk-types.ts`, `Repair.tsx`, `DeskWebsite.tsx`, `DeskPaper.tsx`, `Truck.tsx`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `money` to `DeskDashboard.tsx`, `GiftCard.tsx`, `DeskProducts.tsx`, `Checkout.tsx`, `DeskBuying.tsx`, `Note`, `shop/index.astro`, `lib/card.ts`, `DeskHome.tsx`, `catalog.ts`, `Guide.tsx`, `Account.tsx`, `DeskCheck.tsx`, `TradeIn.tsx`, `[slug].astro`, `DeskStock.tsx`, `desk-types.ts`, `Repair.tsx`, `submit`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._