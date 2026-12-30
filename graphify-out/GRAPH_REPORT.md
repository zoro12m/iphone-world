# Graph Report - iphone-world  (2026-12-30)

## Corpus Check
- 298 files · ~307,360 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2600 nodes · 7206 edges · 127 communities (110 shown, 17 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 78 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4bd5285a`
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
- api/find.ts
- supabase.ts
- public.orders
- findCorners
- DeskLedger.tsx
- DeskScan.tsx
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
- Track.tsx
- api.ts
- firebase.js
- choiceQuery
- pieces.ts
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
- select
- Putting it online
- Brands.astro
- 5. What failed, and why
- FitsRow.astro
- film.test.ts
- early.ts
- Guide.tsx
- vitest
- Editor
- gateway.mjs
- scan.ts
- Page.astro
- TradeIn.tsx
- work.mjs
- straighten
- wave
- Sale.astro
- pages/index.astro
- desk-types.ts
- backup.test.ts
- page.js
- ApiError
- public.orders
- buying.spec.ts
- alerts.spec.ts
- tests_e2e_helpers_expect
- The trial copy
- openPhoto
- cloudflare.js
- desk.ts
- dependencies
- Header.astro
- Desk.tsx
- scripts
- iPhone World: notes for the developer
- terms.ts
- daily.spec.ts
- cloudflare.config.ts
- goods.mjs
- Handoff
- supabase.ts
- heic
- codes.ts
- DeskPaper.tsx
- shop.mjs
- ledger
- trial/package.json
- dataApi
- films.ts
- ok
- @playwright/test
- Truck.tsx
- Buy
- cleanCode
- Search
- cutter.js
- globals.js
- astro.config.mjs
- restore-backup.mjs
- same
- iPhone World
- big/README.md

## God Nodes (most connected - your core abstractions)
1. `money()` - 87 edges
2. `Note()` - 69 edges
3. `useSubmit()` - 63 edges
4. `public.products` - 51 edges
5. `SendError` - 48 edges
6. `ApiError` - 45 edges
7. `public.orders` - 45 edges
8. `Field()` - 41 edges
9. `body()` - 41 edges
10. `Editor()` - 40 edges

## Surprising Connections (you probably didn't know these)
- `3. Files involved` --references--> `useMore()`  [INFERRED]
  handoff.md → src/islands/desk-parts.tsx
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `Phones of the ledger` --references--> `isGone()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts

## Import Cycles
- None detected.

## Communities (127 total, 17 thin omitted)

### Community 0 - "DeskDashboard.tsx"
Cohesion: 0.09
Nodes (32): Code, IconName, repairName(), clock(), isBack(), tryPrice(), Bars(), Change() (+24 more)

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
Cohesion: 0.24
Nodes (15): Box, buttons(), clamp(), Corners, lab(), light(), line(), linear() (+7 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (25): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, How it works, Motion (+17 more)

### Community 6 - "money"
Cohesion: 0.08
Nodes (53): lastVisitDay(), dayName(), Empty(), onDay(), Status(), sure(), when(), Area (+45 more)

### Community 7 - "DeskProducts.tsx"
Cohesion: 0.16
Nodes (14): needPrice, blank, Draft, earns(), edit(), fromLedger(), Line, put() (+6 more)

### Community 8 - "Checkout.tsx"
Cohesion: 0.08
Nodes (38): @supabase/auth-js, accessToken(), authClient(), AuthConfig, addToBag(), bagLines(), clearBag(), lineKey() (+30 more)

### Community 9 - "api/find.ts"
Cohesion: 0.11
Nodes (27): isAvailable(), isGone(), isPreOwned(), choicesOf(), groupName(), ours(), SMALL, small() (+19 more)

### Community 10 - "supabase.ts"
Cohesion: 0.25
Nodes (13): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+5 more)

### Community 11 - "public.orders"
Cohesion: 0.08
Nodes (41): public.order_items, public.promo_codes, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.book_repair(), public.claim_notifications() (+33 more)

### Community 12 - "findCorners"
Cohesion: 0.24
Nodes (8): extent(), findCorners(), meet(), side(), size(), hull(), outline(), turn()

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.13
Nodes (31): aboutPhone(), ago(), alike(), Doors, FromLedger(), greyProduct(), hasWords(), ids() (+23 more)

### Community 14 - "DeskScan.tsx"
Cohesion: 0.06
Nodes (63): find(), Go, looseName(), nameOf(), pickOf(), Draft, Form(), cost() (+55 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.08
Nodes (41): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+33 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.24
Nodes (13): Product, addPhone(), addToBag(), asOwner(), cards(), choose(), fillCheckout(), owner (+5 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.13
Nodes (20): Asked, asked(), decide(), desk(), everything, has(), inShop(), link() (+12 more)

### Community 20 - "desk.ts"
Cohesion: 0.07
Nodes (45): RFC-8188, RFC-8292, canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey() (+37 more)

### Community 21 - "ledger.mjs"
Cohesion: 0.04
Nodes (41): all_, at, back, bills, book, byName, can, colors (+33 more)

### Community 22 - "Note"
Cohesion: 0.06
Nodes (75): preact, send(), SendError, Account(), Activity, Door(), flip(), submit() (+67 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.15
Nodes (19): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.stock_speed() (+11 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.06
Nodes (46): markFits(), Part, Props, madeFor(), suits(), colourFamily(), accessories, animate() (+38 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.08
Nodes (52): Sales and payments in the ledger, Buy stock, not money out, fromBase64(), toBase64(), clearPagesNow(), about(), allowedIn(), answers (+44 more)

### Community 28 - "lib/card.ts"
Cohesion: 0.18
Nodes (18): Props, Card, cardHtml(), drawn, icon(), photoHtml(), safe(), Shown (+10 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 31 - "Track.tsx"
Cohesion: 0.11
Nodes (19): icons, orderSteps, repairModels, repairs, RepairSlug, repairSteps, statusText, tradeInSteps (+11 more)

### Community 32 - "api.ts"
Cohesion: 0.09
Nodes (46): zod, body(), clean(), endpoint(), field, json(), Limiter, messages (+38 more)

### Community 33 - "firebase.js"
Cohesion: 0.07
Nodes (19): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), EmailAuthProvider, getDocFromServer(), getDocsFromServer() (+11 more)

### Community 34 - "choiceQuery"
Cohesion: 0.33
Nodes (7): Props, lowestPrice(), priceLabel(), sizesNow(), large, Star, starOf()

### Community 36 - "pieces.ts"
Cohesion: 0.17
Nodes (16): Props, Bought, Good, Speed, standing(), Still, ToBuy, toBuy() (+8 more)

### Community 37 - "config/shop.ts"
Cohesion: 0.11
Nodes (19): columns, reach, { shop }, socials, whatsapp, lines, Props, whatsapp (+11 more)

### Community 38 - "public.products"
Cohesion: 0.11
Nodes (29): public.delivery_zones, public.products, public.settings, public.stock_alerts, public.price_order(), public.public_history(), public.log_stock(), public.price_order() (+21 more)

### Community 39 - "vitest"
Cohesion: 0.22
Nodes (6): ApiError, asked, env, images, png, said

### Community 40 - "client/photos.ts"
Cohesion: 0.19
Nodes (14): clear(), draw(), fetchPhoto(), ownAddress(), pack(), Picture, prepare(), Shot (+6 more)

### Community 41 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.15
Nodes (12): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.staff_change_password(), public.staff_customers(), public.staff_login() (+4 more)

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.08
Nodes (33): ledger_phones_order_idx, ledger_phones_product_idx, order_items_keep_ledger_phones, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones (+25 more)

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
Cohesion: 0.12
Nodes (14): font, icon(), shot(), square(), curves, logo, pendulums(), draw() (+6 more)

### Community 47 - "lib/cutout.ts"
Cohesion: 0.14
Nodes (17): develop(), arrows, corners, FrameWindow(), drag(), cleanEdges(), findSubject(), Frame (+9 more)

### Community 48 - "ledger-check.ts"
Cohesion: 0.14
Nodes (15): DeskData, Difference, differences(), Goods, LedgerRequest, live, Phone, Side (+7 more)

### Community 50 - "core.js"
Cohesion: 0.16
Nodes (18): DB, LEDGER, make(), tables, pictures(), web, books(), cents() (+10 more)

### Community 51 - "check.mjs"
Cohesion: 0.08
Nodes (20): wide, drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf(), R (+12 more)

### Community 52 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.12
Nodes (14): public.count_event(), public.site_counts, public.staff_counts(), public.export_shop(), public.export_shop(), public.staff_devices, staff_devices_admin_idx, public.export_shop() (+6 more)

### Community 53 - "studio.test.ts"
Cohesion: 0.31
Nodes (7): at(), Colour, dot, ends(), orange, phone(), picture()

### Community 54 - "catalog.ts"
Cohesion: 0.13
Nodes (18): astro, Props, Props, Catalog, complete(), example, getCatalog(), load() (+10 more)

### Community 55 - "Roadmap"
Cohesion: 0.20
Nodes (10): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+2 more)

### Community 56 - "select"
Cohesion: 0.32
Nodes (11): like(), openAndRecent(), searchWords(), work, Work, select(), selectAll(), GET (+3 more)

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "Brands.astro"
Cohesion: 0.15
Nodes (15): Props, round, small, wide, shop, brandsFrom(), rounds(), GiftRules (+7 more)

### Community 60 - "5. What failed, and why"
Cohesion: 0.40
Nodes (5): 5. What failed, and why, Database, Decisions and design, Going online, Testing

### Community 61 - "FitsRow.astro"
Cohesion: 0.07
Nodes (34): linkFor(), listeners, model, myPhone(), onPhone(), cards, first, perModel (+26 more)

### Community 63 - "film.test.ts"
Cohesion: 0.11
Nodes (21): Film, keep(), put(), makeFilm(), makeFilm(), wrong(), addFilm(), bitsFor() (+13 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "Guide.tsx"
Cohesion: 0.11
Nodes (31): setPhone(), amounts, Guide(), Packed, anything, Choice, choiceQuery(), Match (+23 more)

### Community 66 - "vitest"
Cohesion: 0.14
Nodes (16): vitest, colourFamilies, alike, colourName(), known, Named, shades, short() (+8 more)

### Community 67 - "Editor"
Cohesion: 0.12
Nodes (15): Alike, fits(), Editor(), at(), choose(), leave(), sizePrice(), text() (+7 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "scan.ts"
Cohesion: 0.15
Nodes (16): zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds, Picture (+8 more)

### Community 70 - "Page.astro"
Cohesion: 0.09
Nodes (12): ~/client/move.js?raw, Props, help, points, canonical, chat, end, lies (+4 more)

### Community 71 - "TradeIn.tsx"
Cohesion: 0.14
Nodes (15): submissionKey(), stored(), key, label(), Next, Props, TradeIn(), submit() (+7 more)

### Community 72 - "work.mjs"
Cohesion: 0.08
Nodes (26): act(), list(), cents(), owner, at, book, cell(), counter() (+18 more)

### Community 73 - "straighten"
Cohesion: 0.21
Nodes (8): 4. What changed, around(), origin(), rounded(), runOn(), layer(), straighten(), off()

### Community 74 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 75 - "Sale.astro"
Cohesion: 0.33
Nodes (6): clock, Props, section, tick(), turn(), units

### Community 76 - "pages/index.astro"
Cohesion: 0.07
Nodes (44): toFinish(), families, familyOf(), fitsText(), iphones, Fit, fitUnknown(), Grouped (+36 more)

### Community 77 - "desk-types.ts"
Cohesion: 0.07
Nodes (33): Alert, DeskCategory, DeskProduct, DeskZone, GiftDue, GiftGiven, justMade, LedgerPhone (+25 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 80 - "ApiError"
Cohesion: 0.16
Nodes (19): ApiError, photoIn(), photoTypes, starts, encoder, endSession(), requireStaff(), refuse() (+11 more)

### Community 81 - "public.orders"
Cohesion: 0.08
Nodes (27): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+19 more)

### Community 83 - "alerts.spec.ts"
Cohesion: 0.18
Nodes (6): arrived(), order(), Sent, titles(), phoneNumber(), buy()

### Community 84 - "tests_e2e_helpers_expect"
Cohesion: 0.11
Nodes (8): @axe-core/playwright, add(), blue, lit, wall, signIn(), pages, areas

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "openPhoto"
Cohesion: 0.28
Nodes (6): Finding things, kind(), Opened, openPhoto(), other(), readable()

### Community 91 - "desk.ts"
Cohesion: 0.12
Nodes (29): clearPages(), LedgerState, requireOwner(), update(), upsert(), change, cost, day (+21 more)

### Community 92 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, astro@^7.5.3, @fontsource-variable/mona-sans@^5.3.1, mediabunny@1.66.8, preact@^11.3.0, @supabase/auth-js@^2.121.0, uqr@0.1.3, zod@^4.6.7 (+4 more)

### Community 93 - "Header.astro"
Cohesion: 0.22
Nodes (8): bagCount(), counts, links, mine, nav, previous, row, show()

### Community 94 - "Desk.tsx"
Cohesion: 0.06
Nodes (58): Staff desk, Again(), areas, Desk(), load(), out(), save(), start() (+50 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 98 - "terms.ts"
Cohesion: 0.18
Nodes (10): Props, publicAuth(), getShop(), readSettings(), bagTerms(), productTerms(), repairTerms(), Term (+2 more)

### Community 99 - "daily.spec.ts"
Cohesion: 0.22
Nodes (3): newProduct(), accessories(), deliver()

### Community 101 - "goods.mjs"
Cohesion: 0.19
Nodes (18): between(), chance(), from(), good(), odd, others, phones, price() (+10 more)

### Community 102 - "Handoff"
Cohesion: 0.29
Nodes (7): 1. The goal, 2. Where things stand, 3. Files involved, 6. Next step, 7. Important, 8. Working on it, Handoff

### Community 103 - "supabase.ts"
Cohesion: 0.24
Nodes (13): oldAddress(), saleIsOver(), call(), DbError, headers(), isConfigured(), readPhoto(), rpcBytes() (+5 more)

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 106 - "codes.ts"
Cohesion: 0.16
Nodes (13): qrCode(), DeskLabels(), Coded, findProducts(), isImei(), labelLink(), luhn(), slugIn() (+5 more)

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

### Community 114 - "@playwright/test"
Cohesion: 0.29
Nodes (3): launchOptions, @playwright/test, bag

### Community 115 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 116 - "Buy"
Cohesion: 0.33
Nodes (4): Buy(), add(), choose(), showColor()

### Community 117 - "cleanCode"
Cohesion: 0.29
Nodes (5): notFound(), Codes(), add(), typed(), cleanCode()

### Community 118 - "Search"
Cohesion: 0.33
Nodes (3): Search(), key(), move()

### Community 120 - "cutter.js"
Cohesion: 0.40
Nodes (4): cutter(), follow(), MEAN, SPREAD

### Community 121 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 122 - "astro.config.mjs"
Cohesion: 0.40
Nodes (4): @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @astrojs/cloudflare, @astrojs/preact

### Community 124 - "same"
Cohesion: 0.67
Nodes (4): desk(), keeps(), shelves(), same()

### Community 125 - "iPhone World"
Cohesion: 0.67
Nodes (3): Change the usual things, iPhone World, Run it

## Knowledge Gaps
- **6 isolated node(s):** `JWT_SECRET`, `RFC-8291`, `RFC-8292`, `RFC-8188`, `RFC-8291` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 870 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `DeskDashboard.tsx`, `package.json`, `GiftCard.tsx`, `money`, `Checkout.tsx`, `api/find.ts`, `desk.ts`, `lib/ledger.ts`, `pieces.ts`, `config/shop.ts`, `vitest`, `store.test.ts`, `build.mjs`, `lib/cutout.ts`, `ledger-check.ts`, `studio.test.ts`, `catalog.ts`, `Brands.astro`, `film.test.ts`, `Guide.tsx`, `pages/index.astro`, `desk-types.ts`, `backup.test.ts`, `codes.ts`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `JWT_SECRET`, `RFC-8291`, `RFC-8292` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DeskDashboard.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09176788124156546 - nodes in this community are weakly interconnected._
- **Why does `body()` connect `api.ts` to `desk.ts`, `ApiError`, `desk.ts`, `shop.mjs`, `globals.js`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._
- **Why does `constructor()` connect `globals.js` to `api.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._