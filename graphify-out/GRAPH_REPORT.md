# Graph Report - iphone-world  (2026-12-31)

## Corpus Check
- 326 files · ~344,769 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 5, .woff2 4, .webmanifest 2)

## Summary
- 2870 nodes · 8072 edges · 122 communities (108 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 93 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6e81db4b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- choice.ts
- package.json
- GiftCard.tsx
- build-sample.mjs
- studio.ts
- How it works
- money
- ledger-names.ts
- Checkout.tsx
- kind.ts
- lib/backup.ts
- public.orders
- pieces.ts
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
- Finder.tsx
- build-preview.mjs
- readHome
- api.ts
- firebase.js
- DeskDashboard.tsx
- DeskHome.tsx
- lib/shop.ts
- public.products
- vitest
- client/photos.ts
- 20261224060054_staff_accounts_stock_and_sales.sql
- 20261226060720_ledger_requests.sql
- Linking the shop with the money ledger
- store.test.ts
- build.mjs
- Planets.astro
- lib/cutout.ts
- ledger-check.ts
- Store
- core.js
- check.mjs
- 20261224115259_money_fit_and_visits.sql
- bag.ts
- catalog.ts
- Roadmap
- TradeIn.tsx
- launch.md
- Putting it online
- ApiError
- codes.ts
- Header.astro
- film.test.ts
- early.ts
- DeskStock.tsx
- Note
- scan.ts
- gateway.mjs
- DeskScan.tsx
- Page.astro
- Editor
- work.mjs
- public.ledger_phones
- planets.ts
- lib/card.ts
- [slug].astro
- DeskProducts.tsx
- backup.test.ts
- page.js
- films.ts
- public.orders
- buying.spec.ts
- alerts.spec.ts
- cutout.spec.ts
- The trial copy
- lib/photos.ts
- cloudflare.js
- desk.ts
- package.json
- client/card.ts
- desk-types.ts
- scripts
- iPhone World: notes for the developer
- cleanCode
- @playwright/test
- Buy.tsx
- goods.mjs
- ready.ts
- openPhoto
- heic
- plain
- DeskPaper.tsx
- shop.mjs
- ledger
- trial/package.json
- dataApi
- Truck.tsx
- ok
- wave
- reviews.ts
- Handoff
- row
- cutter.js
- globals.js
- same
- big/README.md

## God Nodes (most connected - your core abstractions)
1. `money()` - 89 edges
2. `Note()` - 76 edges
3. `useSubmit()` - 70 edges
4. `public.products` - 52 edges
5. `SendError` - 50 edges
6. `Field()` - 47 edges
7. `public.orders` - 46 edges
8. `ApiError` - 45 edges
9. `values()` - 41 edges
10. `Editor()` - 41 edges

## Surprising Connections (you probably didn't know these)
- `Finding things` --references--> `openPhoto()`  [INFERRED]
  docs/how-it-works.md → src/client/open-photo.ts
- `The home page` --references--> `arrange()`  [INFERRED]
  docs/how-it-works.md → src/lib/home.ts
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts

## Import Cycles
- None detected.

## Communities (122 total, 14 thin omitted)

### Community 0 - "choice.ts"
Cohesion: 0.05
Nodes (73): setPhone(), amounts, Guide(), go(), next(), Packed, Shot(), Steps() (+65 more)

### Community 1 - "package.json"
Cohesion: 0.10
Nodes (22): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, cf@^1.4.0, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1 (+14 more)

### Community 2 - "GiftCard.tsx"
Cohesion: 0.22
Nodes (15): The gift card, onCard(), CardLine(), GiftCard(), headline(), Mini(), useCard(), Whole() (+7 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.08
Nodes (40): 4. What changed, develop(), around(), cleanEdges(), Box, buttons(), clamp(), Corners (+32 more)

### Community 5 - "How it works"
Cohesion: 0.07
Nodes (27): Alerts, Backups, Buying stock, Catalogue, Counts, Emails when the site itself needs help, Finding things, How it works (+19 more)

### Community 6 - "money"
Cohesion: 0.06
Nodes (63): kindOf(), Status(), Tabs(), when(), closed, isRef(), linkTo(), Screen (+55 more)

### Community 7 - "ledger-names.ts"
Cohesion: 0.21
Nodes (10): colourFamilies, alike, known, Named, shades, short(), spelled, tidy() (+2 more)

### Community 8 - "Checkout.tsx"
Cohesion: 0.14
Nodes (21): heed(), Checkout(), answerFor(), isAsked(), refresh(), submit(), unitOf(), Extra (+13 more)

### Community 9 - "kind.ts"
Cohesion: 0.11
Nodes (24): toFinish(), tryPrice(), families, familyOf(), fitsList(), fitsText(), Fit, fitUnknown() (+16 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.15
Nodes (23): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+15 more)

### Community 11 - "public.orders"
Cohesion: 0.09
Nodes (33): notifications_due_idx, orders_idempotency_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference(), public.notifications, public.order_receipt() (+25 more)

### Community 12 - "pieces.ts"
Cohesion: 0.18
Nodes (14): Bought, Good, Speed, standing(), Still, ToBuy, toBuy(), Wait (+6 more)

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.13
Nodes (31): aboutPhone(), ago(), alike(), Doors, FromLedger(), greyProduct(), hasWords(), ids() (+23 more)

### Community 14 - "DeskBuying.tsx"
Cohesion: 0.09
Nodes (37): dayName(), dayOf(), onDay(), Buying(), Draft, Form(), cost(), count() (+29 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.13
Nodes (27): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+19 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.16
Nodes (17): crowd(), Product, addPhone(), addToBag(), allOfIt(), cards(), choose(), deskAddress (+9 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.13
Nodes (21): asOwner(), Asked, asked(), decide(), desk(), everything, has(), inShop() (+13 more)

### Community 20 - "desk.ts"
Cohesion: 0.06
Nodes (52): RFC-8188, RFC-8292, [file], fromBase64(), toBase64(), canWriteTo(), forget(), Listening (+44 more)

### Community 21 - "ledger.mjs"
Cohesion: 0.04
Nodes (42): all_, at, back, bills, book, byName, can, colors (+34 more)

### Community 22 - "DeskSettings.tsx"
Cohesion: 0.09
Nodes (43): Boxes(), submit(), Room, Rooms(), say(), useSaved(), Promo, seenBy() (+35 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.15
Nodes (18): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.suppliers (+10 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.08
Nodes (25): isStorage(), orNone(), sizeWord(), storageOnly(), accessories, asked, cheapest, costs (+17 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.10
Nodes (40): Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+32 more)

### Community 28 - "pages/index.astro"
Cohesion: 0.09
Nodes (25): edges(), small, Props, groupName(), groupOf(), onSale(), { banner, deals, today, phones }, chat (+17 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 31 - "readHome"
Cohesion: 0.50
Nodes (3): readHome(), row(), whole()

### Community 32 - "api.ts"
Cohesion: 0.11
Nodes (42): zod, body(), clean(), endpoint(), field, Limiter, messages, placeOrder() (+34 more)

### Community 33 - "firebase.js"
Cohesion: 0.07
Nodes (19): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), EmailAuthProvider, getDocFromServer(), getDocsFromServer() (+11 more)

### Community 34 - "DeskDashboard.tsx"
Cohesion: 0.10
Nodes (31): repairName(), clock(), isBack(), runsLow(), differencesOf(), Bars(), Change(), count() (+23 more)

### Community 36 - "DeskHome.tsx"
Cohesion: 0.09
Nodes (33): about, Banner(), keep(), Choose(), Keep(), Moves(), moveTo(), RowOf() (+25 more)

### Community 37 - "lib/shop.ts"
Cohesion: 0.06
Nodes (42): ends, known, { shop }, lines, Props, whatsapp, words, Props (+34 more)

### Community 38 - "public.products"
Cohesion: 0.12
Nodes (25): public.delivery_zones, public.products, public.promo_codes, public.settings, public.price_order(), public.public_history(), public.place_order(), public.price_order() (+17 more)

### Community 39 - "vitest"
Cohesion: 0.20
Nodes (7): vitest, ApiError, asked, env, images, png, said

### Community 40 - "client/photos.ts"
Cohesion: 0.15
Nodes (22): clear(), draw(), fetchPhoto(), ownAddress(), pack(), Picture, prepare(), Shot (+14 more)

### Community 41 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.12
Nodes (18): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_change_password(), public.staff_customers() (+10 more)

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.12
Nodes (20): ledger_requests_new_idx, ledger_requests_open_idx, ledger_requests_order_idx, ledger_requests_payment_idx, ledger_requests_phone_idx, ledger_requests_repair_idx, ledger_requests_sale_idx, public.ask_ledger() (+12 more)

### Community 43 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 44 - "store.test.ts"
Cohesion: 0.16
Nodes (8): Asked, busyShop(), Marks, order(), pool, raw(), rpc(), setStock()

### Community 45 - "build.mjs"
Cohesion: 0.08
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 46 - "Planets.astro"
Cohesion: 0.09
Nodes (19): font, icon(), shot(), square(), idle(), wake(), worlds, curves (+11 more)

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
Cohesion: 0.08
Nodes (20): wide, drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf(), R (+12 more)

### Community 52 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.14
Nodes (15): public.stock_alerts, public.staff_save_product(), public.staff_counts(), public.staff_save_product(), public.export_shop(), public.export_shop(), public.export_shop(), public.staff_save_product() (+7 more)

### Community 53 - "bag.ts"
Cohesion: 0.17
Nodes (22): addToBag(), allInBag(), bagLines(), clearBag(), held(), inBag(), LIMIT, lineKey() (+14 more)

### Community 54 - "catalog.ts"
Cohesion: 0.12
Nodes (24): astro, AuthConfig, Props, Props, Catalog, complete(), example, getCatalog() (+16 more)

### Community 55 - "Roadmap"
Cohesion: 0.20
Nodes (10): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+2 more)

### Community 56 - "TradeIn.tsx"
Cohesion: 0.13
Nodes (16): submissionKey(), stored(), key, label(), Next, Props, TradeIn(), submit() (+8 more)

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "ApiError"
Cohesion: 0.12
Nodes (30): ApiError, like(), searchWords(), work, Work, photoIn(), photoTypes, starts (+22 more)

### Community 60 - "codes.ts"
Cohesion: 0.14
Nodes (17): qrCode(), scanned(), DeskLabels(), enter(), pick(), Coded, findProducts(), isImei() (+9 more)

### Community 61 - "Header.astro"
Cohesion: 0.07
Nodes (32): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), counts (+24 more)

### Community 63 - "film.test.ts"
Cohesion: 0.10
Nodes (21): Film, keep(), put(), makeFilm(), makeFilm(), wrong(), addFilm(), bitsFor() (+13 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "DeskStock.tsx"
Cohesion: 0.14
Nodes (15): looseName(), Movement, keyOf(), Move(), submit(), Reason, reasons, toLedger (+7 more)

### Community 66 - "Note"
Cohesion: 0.06
Nodes (66): preact, @supabase/auth-js, accessToken(), authClient(), send(), SendError, icons, lastVisitDay() (+58 more)

### Community 67 - "scan.ts"
Cohesion: 0.15
Nodes (16): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+8 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "DeskScan.tsx"
Cohesion: 0.16
Nodes (25): Props, DeskProduct, find(), Go, nameOf(), Part, label(), phoneLink() (+17 more)

### Community 70 - "Page.astro"
Cohesion: 0.06
Nodes (19): ~/client/move.js?raw, Props, Props, help, Props, belt, calm, rounds (+11 more)

### Community 71 - "Editor"
Cohesion: 0.13
Nodes (9): Editor(), at(), leave(), recount(), sizePrice(), text(), shade(), today() (+1 more)

### Community 72 - "work.mjs"
Cohesion: 0.08
Nodes (26): act(), list(), cents(), owner, at, book, cell(), counter() (+18 more)

### Community 73 - "public.ledger_phones"
Cohesion: 0.16
Nodes (14): ledger_phones_order_idx, ledger_phones_product_idx, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones, public.ledger_sync() (+6 more)

### Community 74 - "planets.ts"
Cohesion: 0.06
Nodes (70): alpha(), begin(), between(), Bit, blank(), calm(), chips(), circle() (+62 more)

### Community 75 - "lib/card.ts"
Cohesion: 0.13
Nodes (26): Filters and links, Props, cardHtml(), lookOf(), photoHtml(), waiting, conditionLabel(), Card (+18 more)

### Community 76 - "[slug].astro"
Cohesion: 0.09
Nodes (21): about, accessories, accessory, credits, delivery, facts, fit, fits (+13 more)

### Community 77 - "DeskProducts.tsx"
Cohesion: 0.06
Nodes (54): Staff desk, answer(), ask(), attempt(), Empty(), FindBox(), Heads(), More() (+46 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 80 - "films.ts"
Cohesion: 0.26
Nodes (13): json(), cutOut(), keepFilm(), Kind, kindOf(), partOf(), place(), readFilm() (+5 more)

### Community 81 - "public.orders"
Cohesion: 0.07
Nodes (33): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+25 more)

### Community 83 - "alerts.spec.ts"
Cohesion: 0.11
Nodes (11): arrived(), order(), Sent, titles(), bag, newProduct(), phoneNumber(), shift() (+3 more)

### Community 84 - "cutout.spec.ts"
Cohesion: 0.12
Nodes (9): @axe-core/playwright, add(), blue, lit, wall, open(), signIn(), pages (+1 more)

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "lib/photos.ts"
Cohesion: 0.12
Nodes (25): items, list, part, Props, again, cutOf(), cuts, photoName() (+17 more)

### Community 91 - "desk.ts"
Cohesion: 0.08
Nodes (40): clearPages(), clearPagesNow(), forgetCatalog(), openAndRecent(), ledgerOn(), LedgerState, ledgerState(), look() (+32 more)

### Community 92 - "package.json"
Cohesion: 0.13
Nodes (15): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, mediabunny@1.66.8, preact@^11.3.0, @supabase/auth-js@^2.121.0 (+7 more)

### Community 93 - "client/card.ts"
Cohesion: 0.36
Nodes (9): forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), read(), renewCard() (+1 more)

### Community 94 - "desk-types.ts"
Cohesion: 0.05
Nodes (56): Code, IconName, Again(), Desk(), badge(), load(), out(), save() (+48 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 98 - "cleanCode"
Cohesion: 0.25
Nodes (7): notFound(), Codes(), add(), Camera(), look(), typed(), cleanCode()

### Community 100 - "Buy.tsx"
Cohesion: 0.29
Nodes (5): onBag(), whatsappLink(), Buy(), choose(), showColor()

### Community 101 - "goods.mjs"
Cohesion: 0.19
Nodes (18): between(), chance(), from(), good(), odd, others, phones, price() (+10 more)

### Community 102 - "ready.ts"
Cohesion: 0.33
Nodes (6): colourName(), sizeName(), list, readyFor(), readyIphones, named()

### Community 103 - "openPhoto"
Cohesion: 0.32
Nodes (5): kind(), Opened, openPhoto(), other(), readable()

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 106 - "plain"
Cohesion: 0.32
Nodes (8): Alike, fits(), choose(), flip(), same(), known(), Taps(), plain()

### Community 107 - "DeskPaper.tsx"
Cohesion: 0.51
Nodes (9): day(), ended(), Foot(), Head(), lines(), orderPaper(), reach(), reached() (+1 more)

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

### Community 112 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 113 - "ok"
Cohesion: 0.32
Nodes (8): ago(), look(), near(), staff(), table(), talk(), to(), ok()

### Community 114 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 115 - "reviews.ts"
Cohesion: 0.43
Nodes (4): MOST_REVIEWS, readReviews(), WORDS, one

### Community 116 - "Handoff"
Cohesion: 0.17
Nodes (12): 1. The goal, 2. Where things stand, 3. Files involved, 5. What failed, and why, 6. Next step, 7. Important, 8. Working on it, Database (+4 more)

### Community 117 - "row"
Cohesion: 0.50
Nodes (3): nameOfRow(), chosen(), row()

### Community 120 - "cutter.js"
Cohesion: 0.40
Nodes (4): cutter(), follow(), MEAN, SPREAD

### Community 121 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 123 - "same"
Cohesion: 0.67
Nodes (4): desk(), keeps(), shelves(), same()

## Knowledge Gaps
- **8 isolated node(s):** `astro/tsconfigs/strict`, `RFC-8188`, `RFC-8292`, `RFC-8291`, `RFC-8291` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 927 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `choice.ts`, `package.json`, `GiftCard.tsx`, `studio.ts`, `money`, `kind.ts`, `pieces.ts`, `desk.ts`, `DeskSettings.tsx`, `lib/ledger.ts`, `DeskHome.tsx`, `lib/shop.ts`, `store.test.ts`, `build.mjs`, `lib/cutout.ts`, `ledger-check.ts`, `bag.ts`, `codes.ts`, `film.test.ts`, `planets.ts`, `backup.test.ts`, `lib/photos.ts`, `desk-types.ts`, `ready.ts`, `reviews.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `astro/tsconfigs/strict`, `RFC-8188`, `RFC-8292` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `choice.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.054061624649859946 - nodes in this community are weakly interconnected._
- **Why does `say()` connect `page.js` to `Header.astro`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09538461538461539 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `money` to `choice.ts`, `GiftCard.tsx`, `Checkout.tsx`, `kind.ts`, `DeskBuying.tsx`, `DeskSettings.tsx`, `shop/index.astro`, `DeskDashboard.tsx`, `DeskHome.tsx`, `catalog.ts`, `TradeIn.tsx`, `codes.ts`, `DeskStock.tsx`, `Note`, `DeskScan.tsx`, `lib/card.ts`, `[slug].astro`, `DeskProducts.tsx`, `desk-types.ts`, `Buy.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._