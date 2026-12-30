# Graph Report - iphone-world  (2026-12-30)

## Corpus Check
- 277 files · ~281,455 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2384 nodes · 6759 edges · 101 communities (89 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 81 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4edf23d0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- money
- package.json
- GiftCard.tsx
- build-sample.mjs
- studio.ts
- How it works
- DeskWork.tsx
- DeskBuying.tsx
- Checkout.tsx
- choose.astro
- supabase.ts
- public.orders
- findCorners
- listed
- DeskScan.tsx
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- desk.ts
- pages/index.astro
- Note
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- [slug].astro
- Header.astro
- build-preview.mjs
- DeskStock.tsx
- api.ts
- firebase.js
- push.ts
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
- ApiError
- Roadmap
- DeskProduct
- Putting it online
- Brands.astro
- pendulums
- FitsRow.astro
- DeskProducts.tsx
- early.ts
- Guide.tsx
- types.ts
- Editor
- gateway.mjs
- scan.ts
- build-icons.mjs
- Field
- dependencies
- client/card.ts
- wave
- Sale.astro
- kind.ts
- desk-types.ts
- backup.test.ts
- page.js
- Search
- public.order_items
- buying.spec.ts
- alerts.spec.ts
- cutout.spec.ts
- The trial copy
- cloudflare.js
- lib/shop.ts
- SendError
- 5. What failed, and why
- Desk.tsx
- scripts
- Truck.tsx
- iPhone World
- Handoff
- heic

## God Nodes (most connected - your core abstractions)
1. `money()` - 88 edges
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
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `4. What changed` --references--> `tryPrice()`  [INFERRED]
  handoff.md → src/islands/desk-types.ts
- `4. What changed` --references--> `offerOf()`  [INFERRED]
  handoff.md → src/lib/gift.ts

## Import Cycles
- None detected.

## Communities (101 total, 12 thin omitted)

### Community 0 - "money"
Cohesion: 0.08
Nodes (53): clock(), when(), DeskData, isBack(), isRef(), linkTo(), tryPrice(), about() (+45 more)

### Community 1 - "package.json"
Cohesion: 0.10
Nodes (21): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, cf@^1.4.0, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1 (+13 more)

### Community 2 - "GiftCard.tsx"
Cohesion: 0.20
Nodes (18): The gift card, onCard(), Shop, CardLine(), GiftCard(), headline(), Mini(), Props (+10 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.15
Nodes (22): 4. What changed, Pixels, Box, buttons(), clamp(), Corners, lab(), light() (+14 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (24): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, How it works, Motion (+16 more)

### Community 6 - "DeskWork.tsx"
Cohesion: 0.08
Nodes (34): lastVisitDay(), Status(), Booking, Order, Person, statusName(), Trade, waited() (+26 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.09
Nodes (36): dayName(), dayOf(), Empty(), onDay(), About(), submit(), Buying(), Draft (+28 more)

### Community 8 - "Checkout.tsx"
Cohesion: 0.08
Nodes (31): addToBag(), lineKey(), save(), setQty(), send(), submissionKey(), stored(), Buy() (+23 more)

### Community 9 - "choose.astro"
Cohesion: 0.12
Nodes (26): Phones of the ledger, Props, Next, json(), isAvailable(), isGone(), isPreOwned(), choiceQuery() (+18 more)

### Community 10 - "supabase.ts"
Cohesion: 0.13
Nodes (26): copies(), Copy, makeCopy(), openCopy(), join(), readEnd(), store(), tooOld() (+18 more)

### Community 11 - "public.orders"
Cohesion: 0.07
Nodes (43): public.orders, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.claim_notifications(), public.my_activity(), public.new_reference() (+35 more)

### Community 12 - "findCorners"
Cohesion: 0.21
Nodes (9): extent(), findCorners(), meet(), side(), size(), hull(), line(), outline() (+1 more)

### Community 13 - "listed"
Cohesion: 0.14
Nodes (28): nameOf(), aboutPhone(), ago(), Doors, FromLedger(), hasWords(), ids(), imeis() (+20 more)

### Community 14 - "DeskScan.tsx"
Cohesion: 0.12
Nodes (27): canOpen(), pickOf(), Form(), cost(), count(), leave(), notFound(), put() (+19 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.13
Nodes (27): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+19 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.15
Nodes (19): @axe-core/playwright, order(), bag, addPhone(), addToBag(), asOwner(), cards(), choose() (+11 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.11
Nodes (24): headers(), accessories(), Asked, asked(), decide(), deliver(), desk(), everything (+16 more)

### Community 20 - "desk.ts"
Cohesion: 0.11
Nodes (37): backupsOn(), lastCopy(), weeklyCopy(), openAndRecent(), canWriteTo(), forget(), Listening, listening() (+29 more)

### Community 21 - "pages/index.astro"
Cohesion: 0.13
Nodes (22): points, groupOf(), onSale(), ownCategories(), best(), few, from(), mine (+14 more)

### Community 22 - "Note"
Cohesion: 0.09
Nodes (51): Staff desk, Ask(), submit(), attempt(), say(), sure(), Tabs(), justMade (+43 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.12
Nodes (21): public.book_repair(), public.repair_prices, public.book_repair(), public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases (+13 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.06
Nodes (41): Part, Props, madeFor(), suits(), accessories, animate(), change(), apply() (+33 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.08
Nodes (49): Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+41 more)

### Community 28 - "[slug].astro"
Cohesion: 0.07
Nodes (31): fits, inStock, Props, sale, conditionLabel(), Known, otherSpecs(), ProofLabel (+23 more)

### Community 29 - "Header.astro"
Cohesion: 0.07
Nodes (33): bagCount(), bagLines(), clearBag(), lines, listeners, onBag(), count(), countOnce() (+25 more)

### Community 30 - "build-preview.mjs"
Cohesion: 0.20
Nodes (5): names, out, pages, sample, server

### Community 31 - "DeskStock.tsx"
Cohesion: 0.10
Nodes (24): Heads(), Sort, looseName(), readPick(), Book(), cols, download(), keyOf() (+16 more)

### Community 32 - "api.ts"
Cohesion: 0.11
Nodes (40): zod, body(), clean(), endpoint(), field, Limiter, messages, placeOrder() (+32 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "push.ts"
Cohesion: 0.12
Nodes (25): RFC-8292, fromBase64(), toBase64(), keyFrom(), lockText(), unlockText(), Alert, alertOf() (+17 more)

### Community 36 - "pieces.ts"
Cohesion: 0.16
Nodes (18): Props, Bought, Good, Speed, standing(), Still, ToBuy, toBuy() (+10 more)

### Community 37 - "config/shop.ts"
Cohesion: 0.08
Nodes (19): ~/client/move.js?raw, columns, reach, { shop }, socials, whatsapp, lines, Props (+11 more)

### Community 38 - "public.products"
Cohesion: 0.09
Nodes (30): public.delivery_zones, public.products, public.settings, public.price_order(), public.public_history(), public.price_order(), public.staff_move_stock(), public.end_sale() (+22 more)

### Community 39 - "vitest"
Cohesion: 0.13
Nodes (8): vitest@^5.1.2, vitest, ApiError, asked, env, images, png, said

### Community 40 - "client/photos.ts"
Cohesion: 0.15
Nodes (14): Finding things, kind(), Opened, openPhoto(), other(), readable(), clear(), draw() (+6 more)

### Community 41 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.12
Nodes (18): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_change_password(), public.staff_customers() (+10 more)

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
Cohesion: 0.09
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 46 - "DeskPaper.tsx"
Cohesion: 0.32
Nodes (12): day(), ended(), Foot(), Head(), lines(), orderPaper(), reach(), reached() (+4 more)

### Community 47 - "lib/cutout.ts"
Cohesion: 0.13
Nodes (17): develop(), arrows, corners, FrameWindow(), drag(), around(), cleanEdges(), findSubject() (+9 more)

### Community 48 - "ledger-check.ts"
Cohesion: 0.27
Nodes (6): differences(), ago(), goods(), kinds(), now, request()

### Community 50 - "core.js"
Cohesion: 0.08
Nodes (45): accounts(), answer(), b64(), makePass(), readPass(), DB, LEDGER, make() (+37 more)

### Community 51 - "check.mjs"
Cohesion: 0.08
Nodes (20): wide, drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf(), R (+12 more)

### Community 52 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.14
Nodes (15): public.stock_alerts, public.staff_save_product(), public.staff_counts(), public.staff_save_product(), public.export_shop(), public.export_shop(), public.export_shop(), public.staff_save_product() (+7 more)

### Community 53 - "studio.test.ts"
Cohesion: 0.31
Nodes (7): at(), Colour, dot, ends(), orange, phone(), picture()

### Community 54 - "ApiError"
Cohesion: 0.11
Nodes (31): ApiError, like(), searchWords(), work, Work, photoIn(), photoTypes, starts (+23 more)

### Community 55 - "Roadmap"
Cohesion: 0.20
Nodes (10): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+2 more)

### Community 56 - "DeskProduct"
Cohesion: 0.12
Nodes (18): qrCode(), DeskProduct, find(), DeskLabels(), label(), Line, Barcode, Coded (+10 more)

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "Brands.astro"
Cohesion: 0.21
Nodes (10): Props, round, small, wide, brandsFrom(), rounds(), toShop(), lines() (+2 more)

### Community 60 - "pendulums"
Cohesion: 0.21
Nodes (8): pendulums(), draw(), step(), tick(), wake(), Room(), flip(), move()

### Community 61 - "FitsRow.astro"
Cohesion: 0.12
Nodes (17): markFits(), listeners, model, onPhone(), setPhone(), cards, first, perModel (+9 more)

### Community 63 - "DeskProducts.tsx"
Cohesion: 0.07
Nodes (33): fetchPhoto(), ownAddress(), upload(), put(), FindBox(), sorted(), runsLow(), blank (+25 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "Guide.tsx"
Cohesion: 0.10
Nodes (32): amounts, Packed, anything, Choice, Match, match(), pack(), Sold (+24 more)

### Community 66 - "types.ts"
Cohesion: 0.09
Nodes (25): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here, Props, Extra, Catalog (+17 more)

### Community 67 - "Editor"
Cohesion: 0.12
Nodes (28): Alike, alike(), fits(), sameProduct(), waitingGroups(), place(), choose(), flip() (+20 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.24
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "scan.ts"
Cohesion: 0.15
Nodes (16): zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds, Picture (+8 more)

### Community 70 - "build-icons.mjs"
Cohesion: 0.27
Nodes (7): font, icon(), shot(), square(), Props, curves, logo

### Community 71 - "Field"
Cohesion: 0.08
Nodes (36): myPhone(), orderSteps, repairModels, repairName(), repairs, RepairSlug, repairSteps, statusText (+28 more)

### Community 72 - "dependencies"
Cohesion: 0.14
Nodes (14): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, uqr@0.1.3 (+6 more)

### Community 73 - "client/card.ts"
Cohesion: 0.36
Nodes (9): forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), read(), renewCard() (+1 more)

### Community 74 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 75 - "Sale.astro"
Cohesion: 0.33
Nodes (6): clock, Props, section, tick(), turn(), units

### Community 76 - "kind.ts"
Cohesion: 0.12
Nodes (25): toFinish(), families, familyOf(), fitsList(), fitsText(), iphones, modelOf(), Fit (+17 more)

### Community 77 - "desk-types.ts"
Cohesion: 0.06
Nodes (41): IconName, icons, Alert, Area, closed, Customer, DeskCategory, DeskZone (+33 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.08
Nodes (27): @electric-sql/pglite, esbuild, onnxruntime-web, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, onnxruntime-web@1.31.1, description (+19 more)

### Community 80 - "Search"
Cohesion: 0.33
Nodes (3): Search(), key(), move()

### Community 81 - "public.order_items"
Cohesion: 0.13
Nodes (24): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+16 more)

### Community 82 - "buying.spec.ts"
Cohesion: 0.11
Nodes (6): launchOptions, @playwright/test, inDays(), purchase(), signIn(), areas

### Community 83 - "alerts.spec.ts"
Cohesion: 0.15
Nodes (9): RFC-8188, arrived(), kept(), Sent, titles(), newDevice(), newKey(), TestDevice (+1 more)

### Community 84 - "cutout.spec.ts"
Cohesion: 0.12
Nodes (5): [file], add(), blue, lit, wall

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 91 - "lib/shop.ts"
Cohesion: 0.09
Nodes (26): astro, Props, clearPages(), clearPagesNow(), complete(), example, forgetCatalog(), getCatalog() (+18 more)

### Community 92 - "SendError"
Cohesion: 0.10
Nodes (26): @supabase/auth-js, accessToken(), authClient(), AuthConfig, SendError, Account(), Activity, Door() (+18 more)

### Community 93 - "5. What failed, and why"
Cohesion: 0.22
Nodes (9): 5. What failed, and why, Code, Database, Decisions and design, Going online, Testing, Asker(), close() (+1 more)

### Community 94 - "Desk.tsx"
Cohesion: 0.09
Nodes (31): preact, Again(), areas, Desk(), load(), out(), save(), start() (+23 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 99 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 101 - "iPhone World"
Cohesion: 0.67
Nodes (3): Change the usual things, iPhone World, Run it

### Community 102 - "Handoff"
Cohesion: 0.29
Nodes (7): 1. The goal, 2. Where things stand, 3. Files involved, 6. Next step, 7. Important, 8. Working on it, Handoff

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292`, `RFC-8291`, `RFC-8188` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 761 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `package.json`, `GiftCard.tsx`, `DeskBuying.tsx`, `lib/ledger.ts`, `Header.astro`, `push.ts`, `pieces.ts`, `config/shop.ts`, `store.test.ts`, `lib/cutout.ts`, `ledger-check.ts`, `studio.test.ts`, `DeskProduct`, `Brands.astro`, `Guide.tsx`, `types.ts`, `Editor`, `kind.ts`, `backup.test.ts`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `money` be split into smaller, more focused modules?**
  _Cohesion score 0.0777323202805377 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `money` to `GiftCard.tsx`, `DeskWork.tsx`, `DeskBuying.tsx`, `Checkout.tsx`, `choose.astro`, `DeskScan.tsx`, `pages/index.astro`, `Note`, `shop/index.astro`, `[slug].astro`, `DeskStock.tsx`, `DeskProduct`, `DeskProducts.tsx`, `Guide.tsx`, `types.ts`, `Field`, `kind.ts`, `desk-types.ts`, `Search`, `SendError`, `Desk.tsx`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Why does `body()` connect `api.ts` to `supabase.ts`, `desk.ts`, `lib/ledger.ts`, `core.js`, `ApiError`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._