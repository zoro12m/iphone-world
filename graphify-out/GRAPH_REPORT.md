# Graph Report - iphone-world  (2027-01-01)

## Corpus Check
- 365 files · ~387,088 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 5, .woff2 4, .webmanifest 2)

## Summary
- 3207 nodes · 9314 edges · 127 communities (112 shown, 15 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 110 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fa918d4a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- choice.ts
- package.json
- GiftCard.tsx
- build-sample.mjs
- studio.ts
- How it works
- config/shop.ts
- shelf.ts
- Truck.tsx
- desk.ts
- lib/backup.ts
- public.orders
- scan.ts
- DeskLedger.tsx
- DeskBuying.tsx
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- desk.ts
- ledger.mjs
- DeskSettings.tsx
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- pages/index.astro
- client/find.ts
- money
- SendError
- api.ts
- firebase.js
- DeskDashboard.tsx
- DeskHome.tsx
- requireStaff
- public.products
- vitest
- client/photos.ts
- public.staff_login
- 20261226060720_ledger_requests.sql
- Linking the shop with the money ledger
- store.test.ts
- build.mjs
- Planets.astro
- paste.ts
- ledger-check.ts
- Store
- core.js
- check.mjs
- 20261224115259_money_fit_and_visits.sql
- Checkout.tsx
- lib/shop.ts
- Roadmap
- public.orders
- launch.md
- Putting it online
- ask
- client/post.ts
- kind.ts
- film.test.ts
- early.ts
- NewOrder
- ui.tsx
- DeskProducts.tsx
- gateway.mjs
- Header.astro
- Page.astro
- Editor
- work.mjs
- ApiError
- planets.ts
- types.ts
- [slug].astro
- pendulums
- backup.test.ts
- page.js
- Shop
- 20261224055737_baseline.sql
- buying.spec.ts
- alerts.spec.ts
- cutout.spec.ts
- The trial copy
- lib/photos.ts
- cloudflare.js
- repair.astro
- package.json
- Reach.astro
- desk-types.ts
- scripts
- Track.tsx
- 5. What failed, and why
- RepairMessage.astro
- DeskPaper.tsx
- goods.mjs
- iPhone World: notes for the developer
- [model].astro
- heic
- public.staff_set_prices
- DeskWork.tsx
- shop.mjs
- ledger
- trial/package.json
- dataApi
- words.ts
- films.ts
- goods.ts
- sheet.ts
- Handoff
- cloudflare.config.ts
- ok
- wave
- cutter.js
- globals.js
- same
- astro.config.mjs
- PasteProducts
- big/README.md

## God Nodes (most connected - your core abstractions)
1. `money()` - 107 edges
2. `Note()` - 88 edges
3. `useSubmit()` - 82 edges
4. `SendError` - 58 edges
5. `public.products` - 56 edges
6. `public.orders` - 54 edges
7. `say()` - 50 edges
8. `Field()` - 50 edges
9. `ApiError` - 49 edges
10. `body()` - 48 edges

## Surprising Connections (you probably didn't know these)
- `The link of a customer` --references--> `followLink()`  [INFERRED]
  docs/how-it-works.md → src/islands/desk-types.ts
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `A page for each iPhone` --references--> `modelPage()`  [INFERRED]
  docs/how-it-works.md → src/lib/fit.ts
- `The home page` --references--> `arrange()`  [INFERRED]
  docs/how-it-works.md → src/lib/home.ts
- `Filters and links` --references--> `drawCard()`  [INFERRED]
  docs/how-it-works.md → src/lib/look.ts

## Import Cycles
- None detected.

## Communities (127 total, 15 thin omitted)

### Community 0 - "choice.ts"
Cohesion: 0.09
Nodes (41): setPhone(), amounts, Guide(), go(), next(), Packed, Shot(), Steps() (+33 more)

### Community 1 - "package.json"
Cohesion: 0.12
Nodes (20): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+12 more)

### Community 2 - "GiftCard.tsx"
Cohesion: 0.16
Nodes (24): The gift card, forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), onCard() (+16 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.08
Nodes (39): 4. What changed, around(), share(), Box, buttons(), clamp(), Corners, extent() (+31 more)

### Community 5 - "How it works"
Cohesion: 0.07
Nodes (30): A page for each iPhone, Alerts, Backups, Buying stock, Catalogue, Counts, Emails when the site itself needs help, Filters and links (+22 more)

### Community 6 - "config/shop.ts"
Cohesion: 0.10
Nodes (22): ends, known, { shop }, days, Props, ways, whatsapp, phoneLink() (+14 more)

### Community 7 - "shelf.ts"
Cohesion: 0.09
Nodes (34): What people type into the search, madeFor(), matches(), Short, suits(), Wish, answers(), Asked (+26 more)

### Community 8 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 9 - "desk.ts"
Cohesion: 0.10
Nodes (36): clearPages(), ledgerOn(), look(), lookSoon(), requireOwner(), update(), upsert(), change (+28 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.15
Nodes (17): backupsOn(), copies(), lastCopy(), makeCopy(), openCopy(), join(), readEnd(), store() (+9 more)

### Community 11 - "public.orders"
Cohesion: 0.07
Nodes (43): public.order_items, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.book_repair(), public.claim_notifications(), public.my_activity() (+35 more)

### Community 12 - "scan.ts"
Cohesion: 0.07
Nodes (38): zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds, Picture (+30 more)

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.15
Nodes (30): aboutPhone(), ago(), Alike, alike(), Doors, FromLedger(), greyProduct(), hasWords() (+22 more)

### Community 14 - "DeskBuying.tsx"
Cohesion: 0.07
Nodes (55): onDay(), find(), nameOf(), pickOf(), Bought, Draft, Form(), cost() (+47 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.15
Nodes (24): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+16 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.11
Nodes (29): order(), crowd(), Product, bag, addPhone(), addToBag(), allOfIt(), asOwner() (+21 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.12
Nodes (22): accessories(), Asked, asked(), decide(), deliver(), desk(), everything, has() (+14 more)

### Community 20 - "desk.ts"
Cohesion: 0.07
Nodes (44): RFC-8188, RFC-8292, [file], canWriteTo(), forget(), Listening, listening(), mostDevices (+36 more)

### Community 21 - "ledger.mjs"
Cohesion: 0.04
Nodes (42): all_, at, back, bills, book, byName, can, colors (+34 more)

### Community 22 - "DeskSettings.tsx"
Cohesion: 0.07
Nodes (67): SendError, Boxes(), submit(), Room, Rooms(), say(), useSaved(), Promo (+59 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.15
Nodes (18): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.suppliers (+10 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.05
Nodes (45): edges(), Props, iphones, groupName(), groupOf(), moved, oldShopLink(), typed (+37 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.09
Nodes (47): Buy stock, not money out, fromBase64(), toBase64(), about(), allowedIn(), answers, answersIn(), LedgerRow (+39 more)

### Community 28 - "pages/index.astro"
Cohesion: 0.07
Nodes (30): markFits(), listeners, model, onPhone(), small, Props, Props, cards (+22 more)

### Community 29 - "client/find.ts"
Cohesion: 0.16
Nodes (17): find(), Known, known(), none, opened(), one(), read, Results (+9 more)

### Community 30 - "money"
Cohesion: 0.08
Nodes (43): Empty(), Tabs(), when(), followLink(), isRef(), linkTo(), Buying(), Suppliers() (+35 more)

### Community 31 - "SendError"
Cohesion: 0.18
Nodes (17): @supabase/auth-js, accessToken(), authClient(), AuthConfig, hasSession(), Account(), Activity, Door() (+9 more)

### Community 32 - "api.ts"
Cohesion: 0.09
Nodes (54): zod, repairs, body(), clean(), endpoint(), field, Limiter, messages (+46 more)

### Community 33 - "firebase.js"
Cohesion: 0.07
Nodes (19): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), EmailAuthProvider, getDocFromServer(), getDocsFromServer() (+11 more)

### Community 34 - "DeskDashboard.tsx"
Cohesion: 0.08
Nodes (37): repairName(), clock(), runsLow(), saidTo(), toFinish(), tryPrice(), waited(), differencesOf() (+29 more)

### Community 36 - "DeskHome.tsx"
Cohesion: 0.07
Nodes (43): FindBox(), about, Banner(), keep(), Choose(), Keep(), Moves(), moveTo() (+35 more)

### Community 37 - "requireStaff"
Cohesion: 0.12
Nodes (31): clearPagesNow(), complete(), example, load(), like(), openAndRecent(), searchWords(), work (+23 more)

### Community 38 - "public.products"
Cohesion: 0.10
Nodes (32): public.delivery_zones, public.products, public.promo_codes, public.settings, public.price_order(), public.public_history(), products_log_stock_insert, products_log_stock_update (+24 more)

### Community 39 - "vitest"
Cohesion: 0.22
Nodes (6): ApiError, asked, env, images, png, said

### Community 40 - "client/photos.ts"
Cohesion: 0.08
Nodes (32): Finding things, kind(), Opened, openPhoto(), other(), readable(), clear(), develop() (+24 more)

### Community 41 - "public.staff_login"
Cohesion: 0.23
Nodes (8): public.admins, public.staff_login(), public.staff_login_attempts, public.staff_change_password(), public.staff_login(), public.staff_save_account(), public.staff_devices, staff_devices_admin_idx

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.08
Nodes (34): ledger_phones_order_idx, ledger_phones_product_idx, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones, public.ledger_sync() (+26 more)

### Community 43 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 44 - "store.test.ts"
Cohesion: 0.09
Nodes (13): names, out, pages, sample, server, Asked, busyShop(), Marks (+5 more)

### Community 45 - "build.mjs"
Cohesion: 0.08
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 46 - "Planets.astro"
Cohesion: 0.12
Nodes (15): font, icon(), shot(), square(), lines, Props, whatsapp, words (+7 more)

### Community 47 - "paste.ts"
Cohesion: 0.10
Nodes (26): Kind, amount(), Column, columnNames, conditionOf(), fitsOf(), headOf(), heads (+18 more)

### Community 48 - "ledger-check.ts"
Cohesion: 0.14
Nodes (13): Difference, differences(), Goods, live, Phone, Side, Unsent, diff() (+5 more)

### Community 50 - "core.js"
Cohesion: 0.16
Nodes (18): DB, LEDGER, make(), tables, pictures(), web, books(), cents() (+10 more)

### Community 51 - "check.mjs"
Cohesion: 0.08
Nodes (19): drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf(), R, side (+11 more)

### Community 52 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.14
Nodes (15): public.stock_alerts, public.staff_save_product(), public.staff_counts(), public.staff_save_product(), public.export_shop(), public.export_shop(), public.export_shop(), public.staff_save_product() (+7 more)

### Community 53 - "Checkout.tsx"
Cohesion: 0.06
Nodes (57): addToBag(), allInBag(), bagLines(), clearBag(), heed(), held(), inBag(), lineKey() (+49 more)

### Community 54 - "lib/shop.ts"
Cohesion: 0.07
Nodes (35): RFC-9116, astro, Found, brandsFrom(), rounds(), getCatalog(), oldAddress(), MOST_REVIEWS (+27 more)

### Community 55 - "Roadmap"
Cohesion: 0.20
Nodes (10): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+2 more)

### Community 56 - "public.orders"
Cohesion: 0.11
Nodes (21): public.orders, public.count_event(), public.site_counts, orders_ask_ledger, gifts_created, orders_gift, orders_on_card, public.gift_card() (+13 more)

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "ask"
Cohesion: 0.12
Nodes (27): Many products from a list, Small jobs of a day, Staff desk, answer(), ask(), attempt(), dayName(), sure() (+19 more)

### Community 60 - "client/post.ts"
Cohesion: 0.14
Nodes (21): fetchPhoto(), ownAddress(), upload(), put(), lines(), makePost(), ready(), Shape (+13 more)

### Community 61 - "kind.ts"
Cohesion: 0.09
Nodes (41): The visitor's iPhone, curves, Props, show(), lookOf(), families, familyOf(), fitsList() (+33 more)

### Community 63 - "film.test.ts"
Cohesion: 0.10
Nodes (21): Film, keep(), put(), makeFilm(), makeFilm(), wrong(), addFilm(), bitsFor() (+13 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "NewOrder"
Cohesion: 0.42
Nodes (9): choicesOf(), keyOf(), NewOrder(), add(), change(), filled(), leave(), submit() (+1 more)

### Community 66 - "ui.tsx"
Cohesion: 0.05
Nodes (65): Rules, preact, LIMIT, myPhone(), send(), submissionKey(), stored(), IconName (+57 more)

### Community 67 - "DeskProducts.tsx"
Cohesion: 0.08
Nodes (32): Shot, Heads(), Sort, sorted(), looseName(), needPrice, Categories(), change() (+24 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.24
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "Header.astro"
Cohesion: 0.16
Nodes (11): bagCount(), linkFor(), counts, links, mine, nav, pages, previous (+3 more)

### Community 70 - "Page.astro"
Cohesion: 0.08
Nodes (14): ~/client/move.js?raw, Props, Props, help, Props, belt, calm, rounds (+6 more)

### Community 71 - "Editor"
Cohesion: 0.07
Nodes (32): vitest, fits(), Editor(), at(), choose(), sizePrice(), text(), flip() (+24 more)

### Community 72 - "work.mjs"
Cohesion: 0.08
Nodes (26): act(), list(), cents(), owner, at, book, cell(), counter() (+18 more)

### Community 73 - "ApiError"
Cohesion: 0.14
Nodes (15): ApiError, photoIn(), photoTypes, starts, csv(), POST, GET, Row (+7 more)

### Community 74 - "planets.ts"
Cohesion: 0.07
Nodes (64): alpha(), begin(), between(), Bit, blank(), calm(), chips(), circle() (+56 more)

### Community 75 - "types.ts"
Cohesion: 0.16
Nodes (18): Props, Good, standing(), Still, ToBuy, toBuy(), Wait, isPhone() (+10 more)

### Community 76 - "[slug].astro"
Cohesion: 0.06
Nodes (30): place, Known, otherSpecs(), ProofLabel, proofLabels, parts, partTitles(), about (+22 more)

### Community 77 - "pendulums"
Cohesion: 0.21
Nodes (8): pendulums(), draw(), step(), tick(), wake(), Room(), flip(), move()

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 80 - "Shop"
Cohesion: 0.33
Nodes (6): lastDay, Props, strip, tick(), turn(), units

### Community 81 - "20261224055737_baseline.sql"
Cohesion: 0.12
Nodes (14): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+6 more)

### Community 83 - "alerts.spec.ts"
Cohesion: 0.22
Nodes (3): arrived(), Sent, titles()

### Community 84 - "cutout.spec.ts"
Cohesion: 0.11
Nodes (10): launchOptions, @axe-core/playwright, @playwright/test, add(), blue, lit, wall, open() (+2 more)

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "lib/photos.ts"
Cohesion: 0.08
Nodes (39): items, list, part, Props, Props, again, cutOf(), cuts (+31 more)

### Community 91 - "repair.astro"
Cohesion: 0.19
Nodes (10): Props, publicAuth(), bagTerms(), productTerms(), repairTerms(), Term, term(), chat (+2 more)

### Community 92 - "package.json"
Cohesion: 0.17
Nodes (12): dependencies, astro@^7.5.3, @fontsource-variable/mona-sans@^5.3.1, mediabunny@1.66.8, preact@^11.3.0, @supabase/auth-js@^2.121.0, uqr@0.1.3, zod@^4.6.7 (+4 more)

### Community 93 - "Reach.astro"
Cohesion: 0.17
Nodes (21): Hours(), clock(), Day, dayNames, dayOf(), inLebanon(), minutes(), names (+13 more)

### Community 94 - "desk-types.ts"
Cohesion: 0.05
Nodes (61): 3. Files involved, Again(), Desk(), badge(), checkAlerts(), leave(), load(), out() (+53 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "Track.tsx"
Cohesion: 0.14
Nodes (22): keepRef(), myRefs(), orderSteps, repairSteps, statusText, tradeInSteps, answered(), Asked (+14 more)

### Community 98 - "5. What failed, and why"
Cohesion: 0.22
Nodes (9): 5. What failed, and why, Code, Database, Decisions and design, Going online, Testing, Asker(), close() (+1 more)

### Community 99 - "RepairMessage.astro"
Cohesion: 0.15
Nodes (15): count(), countOnce(), countSearch(), Event, isOurs(), ours(), watchChat(), watchTrouble() (+7 more)

### Community 100 - "DeskPaper.tsx"
Cohesion: 0.45
Nodes (10): day(), ended(), Foot(), Head(), lines(), orderPaper(), reach(), reached() (+2 more)

### Community 101 - "goods.mjs"
Cohesion: 0.19
Nodes (18): between(), chance(), from(), good(), odd, others, phones, price() (+10 more)

### Community 102 - "iPhone World: notes for the developer"
Cohesion: 0.40
Nodes (4): Before a commit, iPhone World: notes for the developer, Look and motion, Start here

### Community 103 - "[model].astro"
Cohesion: 0.13
Nodes (13): Props, Next, pageCache, modelPage(), model, offers, prices, query (+5 more)

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 106 - "public.staff_set_prices"
Cohesion: 0.29
Nodes (3): ledger_requests_corrects_idx, public.staff_set_prices(), stock_alerts_product_id_idx

### Community 107 - "DeskWork.tsx"
Cohesion: 0.07
Nodes (45): kindOf(), Status(), Booking, Order, Person, statusName(), Trade, About() (+37 more)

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

### Community 112 - "words.ts"
Cohesion: 0.13
Nodes (16): apart(), filler, goesWith, joined, meant(), Meant, never, others (+8 more)

### Community 113 - "films.ts"
Cohesion: 0.26
Nodes (13): json(), cutOut(), keepFilm(), Kind, kindOf(), partOf(), place(), readFilm() (+5 more)

### Community 114 - "goods.ts"
Cohesion: 0.25
Nodes (12): modelOf(), Goods, goodsOf(), made, groups, isGone(), ownCategories(), Item (+4 more)

### Community 115 - "sheet.ts"
Cohesion: 0.43
Nodes (7): column(), excel(), openSheet(), unzip(), utf8, words(), xml()

### Community 116 - "Handoff"
Cohesion: 0.33
Nodes (6): 1. The goal, 2. Where things stand, 6. Next step, 7. Important, 8. Working on it, Handoff

### Community 118 - "ok"
Cohesion: 0.32
Nodes (8): ago(), look(), near(), staff(), table(), talk(), to(), ok()

### Community 119 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 120 - "cutter.js"
Cohesion: 0.40
Nodes (4): cutter(), follow(), MEAN, SPREAD

### Community 121 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 123 - "same"
Cohesion: 0.67
Nodes (4): desk(), keeps(), shelves(), same()

### Community 124 - "astro.config.mjs"
Cohesion: 0.40
Nodes (4): @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @astrojs/cloudflare, @astrojs/preact

### Community 125 - "PasteProducts"
Cohesion: 0.40
Nodes (3): PasteProducts(), leave(), open()

## Knowledge Gaps
- **9 isolated node(s):** `~/fonts/inter.woff2?url`, `~/fonts/poppins-800.woff2?url`, `RFC-8291`, `RFC-8292`, `RFC-8291` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1030 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `Editor` to `choice.ts`, `package.json`, `GiftCard.tsx`, `studio.ts`, `shelf.ts`, `scan.ts`, `desk.ts`, `DeskSettings.tsx`, `lib/ledger.ts`, `client/find.ts`, `DeskDashboard.tsx`, `DeskHome.tsx`, `vitest`, `client/photos.ts`, `store.test.ts`, `build.mjs`, `paste.ts`, `ledger-check.ts`, `Checkout.tsx`, `lib/shop.ts`, `kind.ts`, `film.test.ts`, `ui.tsx`, `ApiError`, `planets.ts`, `types.ts`, `backup.test.ts`, `lib/photos.ts`, `Reach.astro`, `desk-types.ts`, `DeskWork.tsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `~/fonts/inter.woff2?url`, `~/fonts/poppins-800.woff2?url`, `RFC-8291` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `choice.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09098639455782313 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `money` to `choice.ts`, `GiftCard.tsx`, `config/shop.ts`, `shelf.ts`, `scan.ts`, `DeskBuying.tsx`, `DeskSettings.tsx`, `shop/index.astro`, `SendError`, `DeskDashboard.tsx`, `DeskHome.tsx`, `Checkout.tsx`, `ask`, `kind.ts`, `NewOrder`, `ui.tsx`, `DeskProducts.tsx`, `Editor`, `[slug].astro`, `lib/photos.ts`, `repair.astro`, `desk-types.ts`, `Track.tsx`, `[model].astro`, `DeskWork.tsx`, `PasteProducts`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._
- **Why does `shopDay()` connect `DeskSettings.tsx` to `config/shop.ts`, `desk.ts`, `DeskBuying.tsx`, `ledger.spec.ts`, `DeskDashboard.tsx`, `requireStaff`, `lib/shop.ts`, `ask`, `ui.tsx`, `ApiError`, `buying.spec.ts`, `desk-types.ts`, `5. What failed, and why`, `DeskWork.tsx`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._