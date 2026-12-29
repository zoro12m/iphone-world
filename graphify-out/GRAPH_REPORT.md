# Graph Report - iphone-world  (2026-12-29)

## Corpus Check
- 282 files · ~284,170 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2398 nodes · 6799 edges · 109 communities (97 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 86 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d42da435`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Desk.tsx
- package.json
- Repair.tsx
- build-sample.mjs
- studio.ts
- How it works
- desk-types.ts
- DeskBuying.tsx
- Checkout.tsx
- types.ts
- staff.ts
- public.orders
- findCorners
- DeskStock.tsx
- scan.ts
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- desk.ts
- DeskScan.tsx
- YourPhone.astro
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- types.ts
- Finder.tsx
- Editor
- DeskProducts.tsx
- api.ts
- firebase.js
- push.ts
- staff.ts
- Page.astro
- public.products
- [slug].astro
- client/photos.ts
- 20261224060054_staff_accounts_stock_and_sales.sql
- 20261226060720_ledger_requests.sql
- ledger
- store.test.ts
- build.mjs
- money.ts
- lib/cutout.ts
- ledger-check.ts
- Upgrade.astro
- core.js
- check.mjs
- 20261224115259_money_fit_and_visits.sql
- studio.test.ts
- ApiError
- Roadmap
- codes.ts
- launch.md
- Putting it online
- SendError
- GiftCard.tsx
- Header.astro
- catalog.ts
- early.ts
- Guide.tsx
- small
- ledger-names.ts
- gateway.mjs
- pendulums
- firestore.ts
- dataApi
- dependencies
- 5. What failed, and why
- build-icons.mjs
- DeskPaper.tsx
- build-preview.mjs
- Note
- backup.test.ts
- trial/package.json
- TradeIn.tsx
- public.order_items
- buying.spec.ts
- alerts.spec.ts
- cutout.spec.ts
- The trial copy
- cutout-endpoint.test.ts
- cloudflare.js
- Truck.tsx
- wave
- page.js
- DeskDashboard.tsx
- scripts
- Buy
- globals.js
- cutter.js
- cloudflare.config.ts
- Handoff
- terms.ts
- heic
- load
- package.json
- Brands.astro

## God Nodes (most connected - your core abstractions)
1. `money()` - 89 edges
2. `Note()` - 69 edges
3. `useSubmit()` - 63 edges
4. `public.products` - 50 edges
5. `SendError` - 45 edges
6. `public.orders` - 45 edges
7. `ApiError` - 42 edges
8. `Field()` - 41 edges
9. `body()` - 40 edges
10. `Editor()` - 39 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Finding things` --references--> `openPhoto()`  [INFERRED]
  docs/how-it-works.md → src/client/open-photo.ts
- `The home page` --references--> `pointOf()`  [INFERRED]
  docs/how-it-works.md → src/lib/star.ts

## Import Cycles
- None detected.

## Communities (109 total, 12 thin omitted)

### Community 0 - "Desk.tsx"
Cohesion: 0.08
Nodes (36): Again(), areas, Desk(), start(), dock, folded(), go(), menuParts (+28 more)

### Community 1 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+6 more)

### Community 2 - "Repair.tsx"
Cohesion: 0.10
Nodes (22): AuthConfig, icons, lastVisitDay(), orderSteps, repairModels, RepairSlug, repairSteps, statusText (+14 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.14
Nodes (23): 4. What changed, around(), Box, buttons(), clamp(), Corners, lab(), light() (+15 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (24): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, Finding things, How it works (+16 more)

### Community 6 - "desk-types.ts"
Cohesion: 0.06
Nodes (46): dayOf(), kindOf(), Question, Sort, Status(), unsaved, Alert, Area (+38 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.07
Nodes (57): dayName(), Empty(), onDay(), when(), Buying(), Draft, Form(), cost() (+49 more)

### Community 8 - "Checkout.tsx"
Cohesion: 0.10
Nodes (32): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+24 more)

### Community 9 - "types.ts"
Cohesion: 0.12
Nodes (22): Props, Bought, Good, Speed, standing(), Still, ToBuy, toBuy() (+14 more)

### Community 10 - "staff.ts"
Cohesion: 0.13
Nodes (19): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+11 more)

### Community 11 - "public.orders"
Cohesion: 0.07
Nodes (43): public.orders, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.claim_notifications(), public.my_activity(), public.new_reference() (+35 more)

### Community 12 - "findCorners"
Cohesion: 0.24
Nodes (8): extent(), findCorners(), meet(), side(), size(), hull(), outline(), turn()

### Community 13 - "DeskStock.tsx"
Cohesion: 0.06
Nodes (60): FindBox(), Heads(), sorted(), DeskProduct, isBack(), looseName(), readPick(), runsLow() (+52 more)

### Community 14 - "scan.ts"
Cohesion: 0.14
Nodes (17): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+9 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.13
Nodes (27): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+19 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.15
Nodes (18): order(), bag, addPhone(), addToBag(), asOwner(), cards(), choose(), fillCheckout() (+10 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.11
Nodes (24): headers(), accessories(), Asked, asked(), decide(), deliver(), desk(), everything (+16 more)

### Community 20 - "desk.ts"
Cohesion: 0.19
Nodes (11): brandsFrom(), rounds(), LedgerState, amount, barcode, change, link, piece (+3 more)

### Community 21 - "DeskScan.tsx"
Cohesion: 0.10
Nodes (31): IconName, canOpen(), Customer, find(), Go, nameOf(), pickOf(), named() (+23 more)

### Community 22 - "YourPhone.astro"
Cohesion: 0.13
Nodes (22): all, cards, perModel, places, priced, Props, rank(), ranked (+14 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.12
Nodes (21): public.book_repair(), public.repair_prices, public.book_repair(), public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases (+13 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.05
Nodes (50): markFits(), linkFor(), listeners, model, myPhone(), onPhone(), showPhone(), Part (+42 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.10
Nodes (45): ask(), current(), explain(), firestore(), google(), home(), inside(), LedgerError (+37 more)

### Community 28 - "types.ts"
Cohesion: 0.07
Nodes (32): Props, clock, Props, section, tick(), turn(), units, Props (+24 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "Editor"
Cohesion: 0.11
Nodes (14): fetchPhoto(), ownAddress(), upload(), put(), Editor(), add(), at(), leave() (+6 more)

### Community 31 - "DeskProducts.tsx"
Cohesion: 0.17
Nodes (15): needPrice, blank, Draft, earns(), edit(), fromLedger(), Line, put() (+7 more)

### Community 32 - "api.ts"
Cohesion: 0.09
Nodes (47): zod, body(), clean(), endpoint(), field, Limiter, messages, placeOrder() (+39 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "push.ts"
Cohesion: 0.10
Nodes (40): RFC-8292, fromBase64(), toBase64(), canWriteTo(), forget(), Listening, listening(), mostDevices (+32 more)

### Community 36 - "staff.ts"
Cohesion: 0.29
Nodes (14): like(), openAndRecent(), searchWords(), work, Work, requireStaff(), select(), selectAll() (+6 more)

### Community 37 - "Page.astro"
Cohesion: 0.08
Nodes (20): columns, reach, { shop }, socials, whatsapp, Props, help, ways (+12 more)

### Community 38 - "public.products"
Cohesion: 0.09
Nodes (30): public.delivery_zones, public.products, public.settings, public.price_order(), public.public_history(), public.price_order(), public.staff_move_stock(), public.end_sale() (+22 more)

### Community 39 - "[slug].astro"
Cohesion: 0.07
Nodes (31): fits, inStock, Props, sale, conditionLabel(), lowestPrice(), priceLabel(), sizesNow() (+23 more)

### Community 40 - "client/photos.ts"
Cohesion: 0.15
Nodes (15): kind(), Opened, openPhoto(), other(), readable(), clear(), develop(), draw() (+7 more)

### Community 41 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.12
Nodes (18): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_change_password(), public.staff_customers() (+10 more)

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.11
Nodes (22): public.ledger_link, ledger_requests_new_idx, ledger_requests_open_idx, ledger_requests_order_idx, ledger_requests_payment_idx, ledger_requests_phone_idx, ledger_requests_repair_idx, ledger_requests_sale_idx (+14 more)

### Community 43 - "ledger"
Cohesion: 0.28
Nodes (13): accounts(), answer(), b64(), makePass(), readPass(), start(), http(), outside() (+5 more)

### Community 44 - "store.test.ts"
Cohesion: 0.19
Nodes (7): Asked, busyShop(), order(), pool, raw(), rpc(), setStock()

### Community 45 - "build.mjs"
Cohesion: 0.08
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 46 - "money.ts"
Cohesion: 0.12
Nodes (23): Look and motion, Phones of the ledger, The home page, Props, isAvailable(), isGone(), isPreOwned(), choiceQuery() (+15 more)

### Community 47 - "lib/cutout.ts"
Cohesion: 0.15
Nodes (15): arrows, corners, FrameWindow(), drag(), findSubject(), Frame, Grip, moveFrame() (+7 more)

### Community 48 - "ledger-check.ts"
Cohesion: 0.15
Nodes (12): Difference, differences(), Goods, live, Phone, Side, Unsent, ago() (+4 more)

### Community 49 - "Upgrade.astro"
Cohesion: 0.12
Nodes (14): box, known, Props, wanted, worth, c, Facts, iphoneFacts (+6 more)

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

### Community 54 - "ApiError"
Cohesion: 0.14
Nodes (20): ApiError, photoIn(), photoTypes, starts, encoder, endSession(), refuse(), signingKey() (+12 more)

### Community 55 - "Roadmap"
Cohesion: 0.20
Nodes (10): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+2 more)

### Community 56 - "codes.ts"
Cohesion: 0.10
Nodes (23): qrCode(), notFound(), scanned(), DeskLabels(), Codes(), add(), typed(), enter() (+15 more)

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "SendError"
Cohesion: 0.11
Nodes (25): @supabase/auth-js, accessToken(), authClient(), SendError, Account(), Activity, Door(), flip() (+17 more)

### Community 60 - "GiftCard.tsx"
Cohesion: 0.17
Nodes (22): The gift card, forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), onCard() (+14 more)

### Community 61 - "Header.astro"
Cohesion: 0.20
Nodes (9): bagCount(), counts, links, mine, nav, previous, row, show() (+1 more)

### Community 63 - "catalog.ts"
Cohesion: 0.09
Nodes (33): astro, Props, repairs, json(), clearPages(), clearPagesNow(), complete(), example (+25 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "Guide.tsx"
Cohesion: 0.10
Nodes (34): setPhone(), amounts, Guide(), Packed, anything, Choice, Match, match() (+26 more)

### Community 66 - "small"
Cohesion: 0.29
Nodes (8): Before a commit, iPhone World: notes for the developer, Rules, Start here, ours(), SMALL, small(), srcset()

### Community 67 - "ledger-names.ts"
Cohesion: 0.13
Nodes (23): Alike, fits(), choose(), flip(), same(), known(), Taps(), alike (+15 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "pendulums"
Cohesion: 0.21
Nodes (8): pendulums(), draw(), step(), tick(), wake(), Room(), flip(), move()

### Community 70 - "firestore.ts"
Cohesion: 0.11
Nodes (22): Buy stock, not money out, Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for (+14 more)

### Community 71 - "dataApi"
Cohesion: 0.48
Nodes (11): bad(), condition(), dataApi(), columns(), statement(), group(), name(), parts() (+3 more)

### Community 72 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+3 more)

### Community 73 - "5. What failed, and why"
Cohesion: 0.22
Nodes (9): 5. What failed, and why, Code, Database, Decisions and design, Going online, Testing, Asker(), close() (+1 more)

### Community 74 - "build-icons.mjs"
Cohesion: 0.24
Nodes (7): font, icon(), shot(), square(), Props, curves, logo

### Community 75 - "DeskPaper.tsx"
Cohesion: 0.38
Nodes (11): day(), ended(), Foot(), Head(), lines(), orderPaper(), reach(), reached() (+3 more)

### Community 76 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 77 - "Note"
Cohesion: 0.07
Nodes (73): Staff desk, preact, send(), Ask(), submit(), StockAlert(), answer(), ask() (+65 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "trial/package.json"
Cohesion: 0.18
Nodes (12): esbuild, onnxruntime-web, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, onnxruntime-web@1.31.1, description, name (+4 more)

### Community 80 - "TradeIn.tsx"
Cohesion: 0.13
Nodes (17): submissionKey(), stored(), key, label(), Next, Props, TradeIn(), submit() (+9 more)

### Community 81 - "public.order_items"
Cohesion: 0.13
Nodes (24): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+16 more)

### Community 82 - "buying.spec.ts"
Cohesion: 0.18
Nodes (5): @axe-core/playwright, inDays(), purchase(), signIn(), areas

### Community 83 - "alerts.spec.ts"
Cohesion: 0.15
Nodes (9): RFC-8188, arrived(), kept(), Sent, titles(), newDevice(), newKey(), TestDevice (+1 more)

### Community 84 - "cutout.spec.ts"
Cohesion: 0.12
Nodes (5): [file], add(), blue, lit, wall

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "cutout-endpoint.test.ts"
Cohesion: 0.20
Nodes (7): vitest, ApiError, asked, env, images, png, said

### Community 91 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 92 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 93 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 94 - "DeskDashboard.tsx"
Cohesion: 0.12
Nodes (29): repairName(), clock(), linkTo(), toFinish(), tryPrice(), differencesOf(), Bars(), Change() (+21 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "Buy"
Cohesion: 0.33
Nodes (4): Buy(), add(), choose(), showColor()

### Community 99 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 100 - "cutter.js"
Cohesion: 0.40
Nodes (4): cutter(), follow(), MEAN, SPREAD

### Community 102 - "Handoff"
Cohesion: 0.29
Nodes (7): 1. The goal, 2. Where things stand, 3. Files involved, 6. Next step, 7. Important, 8. Working on it, Handoff

### Community 103 - "terms.ts"
Cohesion: 0.39
Nodes (7): Shop, Props, GiftOffer, bagTerms(), productTerms(), repairTerms(), term()

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 106 - "load"
Cohesion: 0.60
Nodes (4): load(), out(), save(), typed()

### Community 107 - "package.json"
Cohesion: 0.22
Nodes (8): uqr@0.1.3, engines, node, name, private, type, version, uqr

### Community 108 - "Brands.astro"
Cohesion: 0.40
Nodes (4): Props, round, small, wide

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292`, `RFC-8291`, `RFC-8291` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 771 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `cutout-endpoint.test.ts` to `package.json`, `Checkout.tsx`, `types.ts`, `desk.ts`, `types.ts`, `push.ts`, `Page.astro`, `store.test.ts`, `build.mjs`, `lib/cutout.ts`, `ledger-check.ts`, `Upgrade.astro`, `studio.test.ts`, `codes.ts`, `GiftCard.tsx`, `Guide.tsx`, `small`, `ledger-names.ts`, `firestore.ts`, `backup.test.ts`, `DeskDashboard.tsx`, `package.json`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Desk.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07505285412262157 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `DeskBuying.tsx` to `Desk.tsx`, `Repair.tsx`, `desk-types.ts`, `Checkout.tsx`, `DeskStock.tsx`, `DeskScan.tsx`, `shop/index.astro`, `DeskProducts.tsx`, `[slug].astro`, `money.ts`, `Upgrade.astro`, `codes.ts`, `SendError`, `GiftCard.tsx`, `catalog.ts`, `Guide.tsx`, `Note`, `TradeIn.tsx`, `DeskDashboard.tsx`, `Buy`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `body()` connect `api.ts` to `desk.ts`, `lib/ledger.ts`, `push.ts`, `staff.ts`, `ApiError`, `globals.js`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._