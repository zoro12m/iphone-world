# Graph Report - iphone-world  (2026-12-29)

## Corpus Check
- 277 files · ~277,250 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2375 nodes · 6729 edges · 108 communities (96 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 80 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4b133df4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- money
- package.json
- desk-types.ts
- build-sample.mjs
- studio.ts
- How it works
- DeskWork.tsx
- DeskBuying.tsx
- Checkout.tsx
- types.ts
- staff.ts
- public.orders
- findCorners
- DeskLedger.tsx
- scan.ts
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
- pages/index.astro
- Finder.tsx
- Sale.astro
- DeskStock.tsx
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
- Linking the shop with the money ledger
- store.test.ts
- build.mjs
- money.ts
- lib/cutout.ts
- ledger-check.ts
- Store
- core.js
- check.mjs
- 20261224115259_money_fit_and_visits.sql
- studio.test.ts
- ApiError
- Roadmap
- codes.ts
- launch.md
- Putting it online
- Repair.tsx
- GiftCard.tsx
- FitsRow.astro
- catalog.ts
- early.ts
- Guide.tsx
- lib/photos.ts
- Editor
- gateway.mjs
- pendulums
- firestore.ts
- send
- dependencies
- support/device.ts
- build-icons.mjs
- DeskPaper.tsx
- iPhone World: notes for the developer
- SendError
- backup.test.ts
- trial/package.json
- TradeIn.tsx
- public.order_items
- @playwright/test
- alerts.spec.ts
- cutout.spec.ts
- The trial copy
- cutout-endpoint.test.ts
- cloudflare.js
- Brands.astro
- wave
- page.js
- Desk.tsx
- scripts
- supabase.ts
- openPhoto
- tell
- cutter.js
- locked.ts
- Handoff
- Page.astro
- heic
- Device
- package.json

## God Nodes (most connected - your core abstractions)
1. `money()` - 86 edges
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
- `Phones of the ledger` --references--> `isGone()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `Finding things` --references--> `openPhoto()`  [INFERRED]
  docs/how-it-works.md → src/client/open-photo.ts
- `4. What changed` --references--> `tryPrice()`  [INFERRED]
  handoff.md → src/islands/desk-types.ts

## Import Cycles
- None detected.

## Communities (108 total, 12 thin omitted)

### Community 0 - "money"
Cohesion: 0.14
Nodes (26): about(), areaOf(), Check(), details(), differencesOf(), InLedger(), nameOfPhone(), Odd (+18 more)

### Community 1 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+6 more)

### Community 2 - "desk-types.ts"
Cohesion: 0.08
Nodes (28): Alert, DeskCategory, DeskData, DeskProduct, DeskZone, GiftDue, GiftGiven, justMade (+20 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.15
Nodes (23): 4. What changed, around(), Box, buttons(), clamp(), Corners, lab(), light() (+15 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (25): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, Finding things, How it works (+17 more)

### Community 6 - "DeskWork.tsx"
Cohesion: 0.10
Nodes (33): lastVisitDay(), clock(), dayOf(), Empty(), kindOf(), Question, Status(), Tabs() (+25 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.12
Nodes (28): dayName(), onDay(), Buying(), Draft, how(), HowPaid, isLate(), Item (+20 more)

### Community 8 - "Checkout.tsx"
Cohesion: 0.09
Nodes (33): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+25 more)

### Community 9 - "types.ts"
Cohesion: 0.09
Nodes (26): vitest, Buy(), add(), choose(), Props, showColor(), Bought, Good (+18 more)

### Community 10 - "staff.ts"
Cohesion: 0.15
Nodes (21): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+13 more)

### Community 11 - "public.orders"
Cohesion: 0.07
Nodes (43): public.orders, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.claim_notifications(), public.my_activity(), public.new_reference() (+35 more)

### Community 12 - "findCorners"
Cohesion: 0.24
Nodes (8): extent(), findCorners(), meet(), side(), size(), hull(), outline(), turn()

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.15
Nodes (28): aboutPhone(), ago(), alike(), Doors, FromLedger(), hasWords(), ids(), imeis() (+20 more)

### Community 14 - "scan.ts"
Cohesion: 0.14
Nodes (17): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+9 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.12
Nodes (29): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+21 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.14
Nodes (17): @axe-core/playwright, addPhone(), addToBag(), cards(), choose(), fillCheckout(), newProduct(), owner (+9 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.10
Nodes (26): headers(), kept(), accessories(), Asked, asked(), buy(), decide(), deliver() (+18 more)

### Community 20 - "desk.ts"
Cohesion: 0.10
Nodes (43): openAndRecent(), canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo() (+35 more)

### Community 21 - "DeskScan.tsx"
Cohesion: 0.09
Nodes (30): canOpen(), find(), Go, nameOf(), pickOf(), Form(), cost(), count() (+22 more)

### Community 22 - "Note"
Cohesion: 0.13
Nodes (31): preact, Ask(), StockAlert(), Again(), About(), Quick(), LedgerSettings(), Login() (+23 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.12
Nodes (21): public.book_repair(), public.repair_prices, public.book_repair(), public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases (+13 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.06
Nodes (42): Part, Props, madeFor(), suits(), accessories, animate(), change(), apply() (+34 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.19
Nodes (22): ToSend, ask(), current(), explain(), google(), home(), LedgerError, ledgerState() (+14 more)

### Community 28 - "pages/index.astro"
Cohesion: 0.07
Nodes (42): The visitor's iPhone, Props, Props, points, families, familyOf(), fitsList(), fitsText() (+34 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "Sale.astro"
Cohesion: 0.33
Nodes (6): clock, Props, section, tick(), turn(), units

### Community 31 - "DeskStock.tsx"
Cohesion: 0.10
Nodes (29): Heads(), Sort, isBack(), looseName(), Movement, readPick(), Book(), cols (+21 more)

### Community 32 - "api.ts"
Cohesion: 0.13
Nodes (35): zod, body(), clean(), endpoint(), field, Limiter, messages, getCatalog() (+27 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "push.ts"
Cohesion: 0.14
Nodes (21): RFC-8292, fromBase64(), toBase64(), Alert, alertOf(), Answer, areas, curve (+13 more)

### Community 36 - "staff.ts"
Cohesion: 0.17
Nodes (19): like(), searchWords(), work, Work, encoder, endSession(), requireStaff(), signingKey() (+11 more)

### Community 37 - "Page.astro"
Cohesion: 0.12
Nodes (8): Props, help, IconName, icons, Hit, canonical, Props, share

### Community 38 - "public.products"
Cohesion: 0.09
Nodes (30): public.delivery_zones, public.products, public.settings, public.price_order(), public.public_history(), public.price_order(), public.staff_move_stock(), public.end_sale() (+22 more)

### Community 39 - "[slug].astro"
Cohesion: 0.07
Nodes (34): fits, inStock, Props, sale, conditionLabel(), Known, otherSpecs(), ProofLabel (+26 more)

### Community 40 - "client/photos.ts"
Cohesion: 0.19
Nodes (14): clear(), draw(), fetchPhoto(), ownAddress(), pack(), Picture, prepare(), Shot (+6 more)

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
Cohesion: 0.09
Nodes (12): names, out, pages, sample, server, Asked, busyShop(), order() (+4 more)

### Community 45 - "build.mjs"
Cohesion: 0.08
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 46 - "money.ts"
Cohesion: 0.14
Nodes (24): Props, json(), isAvailable(), isGone(), isPreOwned(), choiceQuery(), choicesOf(), groupName() (+16 more)

### Community 47 - "lib/cutout.ts"
Cohesion: 0.13
Nodes (17): develop(), arrows, corners, FrameWindow(), drag(), cleanEdges(), findSubject(), Frame (+9 more)

### Community 48 - "ledger-check.ts"
Cohesion: 0.15
Nodes (12): Difference, differences(), Goods, live, Phone, Side, Unsent, ago() (+4 more)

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
Cohesion: 0.19
Nodes (13): ApiError, photoIn(), photoTypes, starts, refuse(), startSession(), POST, POST (+5 more)

### Community 55 - "Roadmap"
Cohesion: 0.20
Nodes (10): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+2 more)

### Community 56 - "codes.ts"
Cohesion: 0.14
Nodes (19): qrCode(), notFound(), DeskLabels(), label(), add(), typed(), cleanCode(), Coded (+11 more)

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "Repair.tsx"
Cohesion: 0.08
Nodes (34): @supabase/auth-js, accessToken(), authClient(), AuthConfig, orderSteps, repairModels, repairs, RepairSlug (+26 more)

### Community 60 - "GiftCard.tsx"
Cohesion: 0.16
Nodes (24): The gift card, forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), onCard() (+16 more)

### Community 61 - "FitsRow.astro"
Cohesion: 0.08
Nodes (29): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), setPhone() (+21 more)

### Community 63 - "catalog.ts"
Cohesion: 0.07
Nodes (32): astro, clearPages(), clearPagesNow(), complete(), example, forgetCatalog(), load(), pageCache (+24 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "Guide.tsx"
Cohesion: 0.10
Nodes (32): amounts, Packed, anything, Choice, Match, match(), pack(), Sold (+24 more)

### Community 66 - "lib/photos.ts"
Cohesion: 0.21
Nodes (11): ours(), SMALL, small(), srcset(), byModel, LibraryPhoto, photoCredits(), shown() (+3 more)

### Community 67 - "Editor"
Cohesion: 0.06
Nodes (50): FindBox(), sorted(), Alike, fits(), needPrice, blank, Categories(), change() (+42 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "pendulums"
Cohesion: 0.21
Nodes (8): pendulums(), draw(), step(), tick(), wake(), Room(), flip(), move()

### Community 70 - "firestore.ts"
Cohesion: 0.21
Nodes (12): Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+4 more)

### Community 71 - "send"
Cohesion: 0.22
Nodes (11): send(), unsaved, Customer, Customers(), choicesOf(), keyOf(), NewOrder(), add() (+3 more)

### Community 72 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, uqr@0.1.3 (+5 more)

### Community 73 - "support/device.ts"
Cohesion: 0.15
Nodes (6): RFC-8188, [file], newDevice(), newKey(), TestDevice, unlock()

### Community 74 - "build-icons.mjs"
Cohesion: 0.26
Nodes (7): font, icon(), shot(), square(), Props, curves, logo

### Community 75 - "DeskPaper.tsx"
Cohesion: 0.20
Nodes (16): Booking, Order, Person, Trade, day(), ended(), Foot(), Head() (+8 more)

### Community 76 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 77 - "SendError"
Cohesion: 0.07
Nodes (50): Staff desk, SendError, submit(), answer(), ask(), attempt(), say(), sure() (+42 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "trial/package.json"
Cohesion: 0.16
Nodes (13): @electric-sql/pglite, esbuild, onnxruntime-web, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, onnxruntime-web@1.31.1, description (+5 more)

### Community 80 - "TradeIn.tsx"
Cohesion: 0.11
Nodes (21): submissionKey(), stored(), Props, key, label(), Next, Props, TradeIn() (+13 more)

### Community 81 - "public.order_items"
Cohesion: 0.13
Nodes (24): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+16 more)

### Community 82 - "@playwright/test"
Cohesion: 0.15
Nodes (6): launchOptions, @playwright/test, inDays(), purchase(), bag, asOwner()

### Community 83 - "alerts.spec.ts"
Cohesion: 0.22
Nodes (4): arrived(), order(), Sent, titles()

### Community 84 - "cutout.spec.ts"
Cohesion: 0.20
Nodes (4): add(), blue, lit, wall

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "cutout-endpoint.test.ts"
Cohesion: 0.22
Nodes (6): ApiError, asked, env, images, png, said

### Community 91 - "Brands.astro"
Cohesion: 0.27
Nodes (7): Props, round, small, wide, brandsFrom(), rounds(), change

### Community 92 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 93 - "page.js"
Cohesion: 0.29
Nodes (9): answer(), lines, listen(), load(), open(), say(), bundle(), extension() (+1 more)

### Community 94 - "Desk.tsx"
Cohesion: 0.09
Nodes (37): Code, repairName(), areas, Desk(), load(), out(), save(), start() (+29 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "supabase.ts"
Cohesion: 0.38
Nodes (8): call(), DbError, isConfigured(), readPhoto(), rpcBytes(), uploadPhoto(), GET(), types

### Community 98 - "openPhoto"
Cohesion: 0.32
Nodes (5): kind(), Opened, openPhoto(), other(), readable()

### Community 99 - "tell"
Cohesion: 0.43
Nodes (7): firestore(), inside(), document(), saysOf(), tell(), commit(), send()

### Community 100 - "cutter.js"
Cohesion: 0.40
Nodes (4): cutter(), follow(), MEAN, SPREAD

### Community 101 - "locked.ts"
Cohesion: 0.60
Nodes (3): keyFrom(), lockText(), unlockText()

### Community 102 - "Handoff"
Cohesion: 0.17
Nodes (12): 1. The goal, 2. Where things stand, 3. Files involved, 5. What failed, and why, 6. Next step, 7. Important, 8. Working on it, Database (+4 more)

### Community 103 - "Page.astro"
Cohesion: 0.10
Nodes (21): columns, reach, { shop }, socials, whatsapp, here, lines, Props (+13 more)

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 107 - "package.json"
Cohesion: 0.22
Nodes (8): cf@^1.4.0, engines, node, name, private, type, version, cf

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292`, `RFC-8291`, `RFC-8291` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 761 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `preact` connect `Note` to `money`, `DeskWork.tsx`, `DeskBuying.tsx`, `Checkout.tsx`, `types.ts`, `DeskLedger.tsx`, `DeskAlerts.tsx`, `DeskScan.tsx`, `Finder.tsx`, `DeskStock.tsx`, `lib/cutout.ts`, `codes.ts`, `Repair.tsx`, `GiftCard.tsx`, `Guide.tsx`, `Editor`, `send`, `dependencies`, `build-icons.mjs`, `DeskPaper.tsx`, `SendError`, `TradeIn.tsx`, `Desk.tsx`, `package.json`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `money` be split into smaller, more focused modules?**
  _Cohesion score 0.14039408866995073 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `types.ts` to `package.json`, `desk-types.ts`, `Checkout.tsx`, `push.ts`, `store.test.ts`, `build.mjs`, `lib/cutout.ts`, `ledger-check.ts`, `studio.test.ts`, `codes.ts`, `GiftCard.tsx`, `Guide.tsx`, `lib/photos.ts`, `Editor`, `firestore.ts`, `SendError`, `backup.test.ts`, `cutout-endpoint.test.ts`, `Brands.astro`, `Page.astro`, `package.json`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `money` to `desk-types.ts`, `DeskWork.tsx`, `DeskBuying.tsx`, `Checkout.tsx`, `types.ts`, `DeskScan.tsx`, `Note`, `shop/index.astro`, `pages/index.astro`, `DeskStock.tsx`, `[slug].astro`, `money.ts`, `codes.ts`, `Repair.tsx`, `GiftCard.tsx`, `FitsRow.astro`, `Guide.tsx`, `Editor`, `send`, `SendError`, `TradeIn.tsx`, `Desk.tsx`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._