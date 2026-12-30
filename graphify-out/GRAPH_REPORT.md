# Graph Report - iphone-world  (2026-12-30)

## Corpus Check
- 277 files · ~278,904 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2380 nodes · 6747 edges · 97 communities (84 shown, 13 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 82 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a50f13ce`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- money
- package.json
- DeskDashboard.tsx
- build-sample.mjs
- studio.ts
- How it works
- DeskWork.tsx
- DeskBuying.tsx
- Checkout.tsx
- desk-types.ts
- lib/backup.ts
- public.orders
- findCorners
- listed
- SendError
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- desk.ts
- DeskScan.tsx
- Note
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- [slug].astro
- Finder.tsx
- build-preview.mjs
- DeskStock.tsx
- api.ts
- firebase.js
- push.ts
- staff.ts
- Page.astro
- public.products
- Buy
- client/photos.ts
- 20261224060054_staff_accounts_stock_and_sales.sql
- 20261226060720_ledger_requests.sql
- Linking the shop with the money ledger
- store.test.ts
- build.mjs
- lib/cutout.ts
- ledger-check.ts
- Store
- core.js
- check.mjs
- 20261224115259_money_fit_and_visits.sql
- studio.test.ts
- ApiError
- Roadmap
- scan.ts
- launch.md
- Putting it online
- Track.tsx
- GiftCard.tsx
- FitsRow.astro
- catalog.ts
- early.ts
- Guide.tsx
- lib/photos.ts
- Editor
- gateway.mjs
- cloudflare.config.ts
- around
- dependencies
- iPhone World: notes for the developer
- SendError
- backup.test.ts
- page.js
- Repair.tsx
- public.order_items
- buying.spec.ts
- alerts.spec.ts
- cutout.spec.ts
- The trial copy
- cutout-endpoint.test.ts
- cloudflare.js
- Brands.astro
- wave
- Desk.tsx
- scripts
- openPhoto
- Handoff
- heic
- package.json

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
- `Buy stock, not money out` --references--> `requestsFor()`  [INFERRED]
  docs/ledger-link.md → src/lib/firestore.ts
- `Phones of the ledger` --references--> `isGone()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts

## Import Cycles
- None detected.

## Communities (97 total, 13 thin omitted)

### Community 0 - "money"
Cohesion: 0.12
Nodes (31): LedgerPhone, about(), areaOf(), Check(), details(), InLedger(), nameOfPhone(), Odd (+23 more)

### Community 1 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+6 more)

### Community 2 - "DeskDashboard.tsx"
Cohesion: 0.16
Nodes (24): repairName(), clock(), linkTo(), Sales, differencesOf(), Bars(), Change(), count() (+16 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.11
Nodes (19): categories, extra(), phone(), plain(), product(), products, q(), repair (+11 more)

### Community 4 - "studio.ts"
Cohesion: 0.16
Nodes (21): 4. What changed, Box, buttons(), clamp(), Corners, lab(), light(), line() (+13 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (26): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, Finding things, How it works (+18 more)

### Community 6 - "DeskWork.tsx"
Cohesion: 0.08
Nodes (50): lastVisitDay(), dayName(), dayOf(), Empty(), kindOf(), onDay(), Question, Status() (+42 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.09
Nodes (30): Buying(), Draft, Form(), cost(), count(), leave(), put(), putPiece() (+22 more)

### Community 8 - "Checkout.tsx"
Cohesion: 0.06
Nodes (49): @supabase/auth-js, accessToken(), authClient(), AuthConfig, addToBag(), bagLines(), clearBag(), lineKey() (+41 more)

### Community 9 - "desk-types.ts"
Cohesion: 0.08
Nodes (38): Props, unsaved, Alert, DeskCategory, DeskProduct, DeskZone, GiftDue, GiftGiven (+30 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.13
Nodes (20): backupsOn(), copies(), lastCopy(), makeCopy(), openCopy(), join(), readEnd(), store() (+12 more)

### Community 11 - "public.orders"
Cohesion: 0.07
Nodes (43): public.orders, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.claim_notifications(), public.my_activity(), public.new_reference() (+35 more)

### Community 12 - "findCorners"
Cohesion: 0.24
Nodes (8): extent(), findCorners(), meet(), side(), size(), hull(), outline(), turn()

### Community 13 - "listed"
Cohesion: 0.16
Nodes (16): isBack(), Doors, ids(), Join(), submit(), pieceKey(), pieceOf(), Tone() (+8 more)

### Community 14 - "SendError"
Cohesion: 0.13
Nodes (19): SendError, Door(), flip(), submit(), explain(), phoneSized(), Pay(), submit() (+11 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.14
Nodes (26): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+18 more)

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
Cohesion: 0.11
Nodes (35): openAndRecent(), canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo() (+27 more)

### Community 21 - "DeskScan.tsx"
Cohesion: 0.12
Nodes (22): Area, canOpen(), find(), Go, nameOf(), pickOf(), phoneLink(), Codes() (+14 more)

### Community 22 - "Note"
Cohesion: 0.07
Nodes (60): preact, send(), Ask(), submit(), StockAlert(), justMade, Member, About() (+52 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.12
Nodes (21): public.book_repair(), public.repair_prices, public.book_repair(), public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases (+13 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.06
Nodes (46): markFits(), Part, Props, madeFor(), suits(), storageOnly(), accessories, animate() (+38 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.09
Nodes (48): about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields(), plainValue() (+40 more)

### Community 28 - "[slug].astro"
Cohesion: 0.04
Nodes (85): Props, cards, first, perModel, places, Props, rank(), ranked (+77 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 31 - "DeskStock.tsx"
Cohesion: 0.10
Nodes (25): Sort, looseName(), Movement, readPick(), runsLow(), aboutPhone(), hasWords(), cols (+17 more)

### Community 32 - "api.ts"
Cohesion: 0.11
Nodes (42): zod, body(), clean(), endpoint(), field, json(), Limiter, messages (+34 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "push.ts"
Cohesion: 0.13
Nodes (24): RFC-8292, fromBase64(), toBase64(), keyFrom(), lockText(), unlockText(), alertOf(), Answer (+16 more)

### Community 36 - "staff.ts"
Cohesion: 0.32
Nodes (10): like(), searchWords(), work, Work, select(), GET, GET, GET (+2 more)

### Community 37 - "Page.astro"
Cohesion: 0.06
Nodes (28): columns, reach, { shop }, socials, whatsapp, Props, help, ways (+20 more)

### Community 38 - "public.products"
Cohesion: 0.09
Nodes (30): public.delivery_zones, public.products, public.settings, public.price_order(), public.public_history(), public.price_order(), public.staff_move_stock(), public.end_sale() (+22 more)

### Community 39 - "Buy"
Cohesion: 0.25
Nodes (6): Buy(), add(), choose(), showColor(), isStorage(), sizeWord()

### Community 40 - "client/photos.ts"
Cohesion: 0.18
Nodes (15): clear(), develop(), draw(), fetchPhoto(), ownAddress(), pack(), Picture, prepare() (+7 more)

### Community 41 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.12
Nodes (18): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_change_password(), public.staff_customers() (+10 more)

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.11
Nodes (22): public.ledger_link, ledger_requests_new_idx, ledger_requests_open_idx, ledger_requests_order_idx, ledger_requests_payment_idx, ledger_requests_phone_idx, ledger_requests_repair_idx, ledger_requests_sale_idx (+14 more)

### Community 43 - "Linking the shop with the money ledger"
Cohesion: 0.25
Nodes (8): Buy stock, not money out, Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 44 - "store.test.ts"
Cohesion: 0.19
Nodes (7): Asked, busyShop(), order(), pool, raw(), rpc(), setStock()

### Community 45 - "build.mjs"
Cohesion: 0.08
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 47 - "lib/cutout.ts"
Cohesion: 0.15
Nodes (15): arrows, corners, FrameWindow(), drag(), findSubject(), Frame, Grip, moveFrame() (+7 more)

### Community 48 - "ledger-check.ts"
Cohesion: 0.12
Nodes (17): DeskData, GiftRules, Difference, differences(), Goods, LedgerRequest, live, Phone (+9 more)

### Community 50 - "core.js"
Cohesion: 0.08
Nodes (45): accounts(), answer(), b64(), makePass(), readPass(), DB, LEDGER, make() (+37 more)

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
Cohesion: 0.11
Nodes (30): ApiError, photoIn(), photoTypes, starts, encoder, endSession(), requireOwner(), requireStaff() (+22 more)

### Community 55 - "Roadmap"
Cohesion: 0.20
Nodes (10): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+2 more)

### Community 56 - "scan.ts"
Cohesion: 0.08
Nodes (36): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+28 more)

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "Track.tsx"
Cohesion: 0.19
Nodes (11): orderSteps, RepairSlug, repairSteps, statusText, tradeInSteps, visitTimes, Found, Journey() (+3 more)

### Community 60 - "GiftCard.tsx"
Cohesion: 0.05
Nodes (56): The gift card, font, icon(), shot(), square(), forgetCard(), keep(), Kept (+48 more)

### Community 61 - "FitsRow.astro"
Cohesion: 0.10
Nodes (22): bagCount(), linkFor(), listeners, model, myPhone(), onPhone(), counts, links (+14 more)

### Community 63 - "catalog.ts"
Cohesion: 0.12
Nodes (23): astro, repairs, clearPages(), clearPagesNow(), complete(), example, forgetCatalog(), getCatalog() (+15 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "Guide.tsx"
Cohesion: 0.08
Nodes (40): setPhone(), Props, amounts, Packed, anything, Choice, choiceQuery(), choicesOf() (+32 more)

### Community 66 - "lib/photos.ts"
Cohesion: 0.25
Nodes (10): ours(), SMALL, small(), srcset(), byModel, LibraryPhoto, photoCredits(), shown() (+2 more)

### Community 67 - "Editor"
Cohesion: 0.06
Nodes (55): FindBox(), Heads(), sorted(), toFinish(), tryPrice(), Alike, fits(), sameProduct() (+47 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 70 - "around"
Cohesion: 0.50
Nodes (3): around(), cleanEdges(), layer()

### Community 72 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+3 more)

### Community 76 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 77 - "SendError"
Cohesion: 0.10
Nodes (38): Staff desk, answer(), ask(), attempt(), say(), sure(), Tabs(), Promo (+30 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.08
Nodes (27): @electric-sql/pglite, esbuild, onnxruntime-web, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, onnxruntime-web@1.31.1, description (+19 more)

### Community 80 - "Repair.tsx"
Cohesion: 0.16
Nodes (14): submissionKey(), stored(), Booked, key, Props, Catalog, bagTerms(), productTerms() (+6 more)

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

### Community 91 - "Brands.astro"
Cohesion: 0.21
Nodes (10): Props, round, small, wide, brandsFrom(), rounds(), toShop(), lines() (+2 more)

### Community 92 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 94 - "Desk.tsx"
Cohesion: 0.11
Nodes (23): Code, Again(), areas, Desk(), checkAlerts(), load(), out(), save() (+15 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 98 - "openPhoto"
Cohesion: 0.32
Nodes (5): kind(), Opened, openPhoto(), other(), readable()

### Community 102 - "Handoff"
Cohesion: 0.17
Nodes (12): 1. The goal, 2. Where things stand, 3. Files involved, 5. What failed, and why, 6. Next step, 7. Important, 8. Working on it, Database (+4 more)

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 107 - "package.json"
Cohesion: 0.22
Nodes (8): uqr@0.1.3, engines, node, name, private, type, version, uqr

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292`, `RFC-8291`, `RFC-8291` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 762 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `cutout-endpoint.test.ts` to `package.json`, `Checkout.tsx`, `desk-types.ts`, `lib/ledger.ts`, `[slug].astro`, `push.ts`, `store.test.ts`, `build.mjs`, `lib/cutout.ts`, `ledger-check.ts`, `studio.test.ts`, `scan.ts`, `GiftCard.tsx`, `Guide.tsx`, `lib/photos.ts`, `Editor`, `SendError`, `backup.test.ts`, `Brands.astro`, `package.json`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `money` be split into smaller, more focused modules?**
  _Cohesion score 0.11596638655462185 - nodes in this community are weakly interconnected._
- **Why does `body()` connect `api.ts` to `desk.ts`, `lib/ledger.ts`, `staff.ts`, `core.js`, `ApiError`, `catalog.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `constructor()` connect `core.js` to `api.ts`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._