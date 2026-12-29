# Graph Report - iphone-world  (2026-12-29)

## Corpus Check
- 276 files · ~273,657 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2359 nodes · 6700 edges · 108 communities (93 shown, 15 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 73 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2758b51f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- money
- package.json
- isAccessory
- build-sample.mjs
- studio.ts
- How it works
- DeskWork.tsx
- DeskBuying.tsx
- codes.ts
- Editor
- staff.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- findCorners
- DeskStock.tsx
- scan.ts
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- desk.ts
- ApiError
- Checkout.tsx
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- pages/index.astro
- Finder.tsx
- SendError
- Repair.tsx
- api.ts
- firebase.js
- firestore.ts
- ApiError
- page.js
- public.products
- [slug].astro
- client/photos.ts
- 20261224060054_staff_accounts_stock_and_sales.sql
- 20261226060720_ledger_requests.sql
- Linking the shop with the money ledger
- store.test.ts
- build.mjs
- isPhone
- lib/cutout.ts
- ledger-check.ts
- Store
- core.js
- check.mjs
- 20261224115259_money_fit_and_visits.sql
- studio.test.ts
- Handoff
- Roadmap
- desk-types.ts
- Putting it online
- Track.tsx
- GiftCard.tsx
- FitsRow.astro
- supabase.ts
- early.ts
- Guide.tsx
- catalog.ts
- Editor
- gateway.mjs
- pendulums
- bag.ts
- public.order_items
- dependencies
- services.ts
- SendError
- DeskPaper.tsx
- iPhone World: notes for the developer
- Desk.tsx
- backup.test.ts
- trial/package.json
- TradeIn.tsx
- public.orders
- buying.spec.ts
- alerts.spec.ts
- cutout.spec.ts
- The trial copy
- cutout-endpoint.test.ts
- cloudflare.js
- Brands.astro
- wave
- cutter.js
- Desk
- scripts
- DeskLabels.tsx
- openPhoto
- Header.astro
- iPhone World
- package.json
- Handoff
- Page.astro
- heic
- Device
- cloudflare.config.ts

## God Nodes (most connected - your core abstractions)
1. `money()` - 88 edges
2. `Note()` - 69 edges
3. `useSubmit()` - 62 edges
4. `public.products` - 50 edges
5. `public.orders` - 45 edges
6. `SendError` - 44 edges
7. `ApiError` - 42 edges
8. `Field()` - 41 edges
9. `body()` - 40 edges
10. `Editor()` - 39 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `Phones of the ledger` --references--> `isGone()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `The gift card` --references--> `CardLine()`  [INFERRED]
  docs/how-it-works.md → src/islands/GiftCard.tsx

## Import Cycles
- None detected.

## Communities (108 total, 15 thin omitted)

### Community 0 - "money"
Cohesion: 0.08
Nodes (42): readHash(), DeskData, isBack(), isRef(), LedgerPhone, linkTo(), Sales, about() (+34 more)

### Community 1 - "package.json"
Cohesion: 0.17
Nodes (12): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, vitest@^5.1.2 (+4 more)

### Community 2 - "isAccessory"
Cohesion: 0.18
Nodes (20): json(), getCatalog(), isAvailable(), isGone(), isPreOwned(), pageCache, choicesOf(), pack() (+12 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.13
Nodes (25): 4. What changed, around(), Pixels, Box, buttons(), clamp(), Corners, side() (+17 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (26): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, How it works, Motion (+18 more)

### Community 6 - "DeskWork.tsx"
Cohesion: 0.07
Nodes (64): Staff desk, answer(), ask(), attempt(), clock(), dayName(), dayOf(), kindOf() (+56 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.09
Nodes (39): unsaved, Bought, Buying(), Draft, how(), HowPaid, isLate(), Item (+31 more)

### Community 8 - "codes.ts"
Cohesion: 0.13
Nodes (19): notFound(), scanned(), add(), typed(), enter(), pick(), Barcode, cleanCode() (+11 more)

### Community 9 - "Editor"
Cohesion: 0.17
Nodes (6): Editor(), at(), leave(), sizePrice(), text(), today()

### Community 10 - "staff.ts"
Cohesion: 0.25
Nodes (13): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+5 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.11
Nodes (27): notifications_due_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference(), public.notifications, public.repair_bookings, public.repair_prices (+19 more)

### Community 12 - "findCorners"
Cohesion: 0.27
Nodes (7): extent(), findCorners(), meet(), size(), hull(), outline(), turn()

### Community 13 - "DeskStock.tsx"
Cohesion: 0.08
Nodes (49): Empty(), FindBox(), Heads(), sorted(), Movement, readPick(), runsLow(), aboutPhone() (+41 more)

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
Nodes (19): @axe-core/playwright, bag, addPhone(), addToBag(), asOwner(), cards(), choose(), fillCheckout() (+11 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.10
Nodes (26): headers(), kept(), accessories(), Asked, asked(), buy(), decide(), deliver() (+18 more)

### Community 20 - "desk.ts"
Cohesion: 0.07
Nodes (47): RFC-8292, canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo() (+39 more)

### Community 21 - "ApiError"
Cohesion: 0.15
Nodes (19): ApiError, photoIn(), photoTypes, starts, encoder, endSession(), refuse(), signingKey() (+11 more)

### Community 22 - "Checkout.tsx"
Cohesion: 0.10
Nodes (26): Checkout(), answerFor(), isAsked(), refresh(), unitOf(), Extra, Goes(), key (+18 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.16
Nodes (18): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.suppliers (+10 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.06
Nodes (44): Part, Props, madeFor(), match(), suits(), accessories, animate(), change() (+36 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.12
Nodes (38): ask(), current(), explain(), firestore(), google(), home(), inside(), LedgerError (+30 more)

### Community 28 - "pages/index.astro"
Cohesion: 0.09
Nodes (32): repairs, Fit, Grouped, groupOf(), groups, isAccessory(), Kind, onSale() (+24 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "SendError"
Cohesion: 0.21
Nodes (11): SendError, submit(), Categories(), change(), submit(), nextCategory(), productOf(), number() (+3 more)

### Community 31 - "Repair.tsx"
Cohesion: 0.25
Nodes (7): AuthConfig, submissionKey(), stored(), Booked, key, Props, Term

### Community 32 - "api.ts"
Cohesion: 0.10
Nodes (41): zod, lastVisitDay(), body(), clean(), endpoint(), field, Limiter, messages (+33 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "firestore.ts"
Cohesion: 0.13
Nodes (20): Buy stock, not money out, fromBase64(), toBase64(), about(), allowedIn(), answers, answersIn(), LedgerRow (+12 more)

### Community 36 - "ApiError"
Cohesion: 0.14
Nodes (27): clearPages(), clearPagesNow(), forgetCatalog(), like(), openAndRecent(), searchWords(), work, Work (+19 more)

### Community 37 - "page.js"
Cohesion: 0.29
Nodes (9): answer(), lines, listen(), load(), open(), say(), bundle(), extension() (+1 more)

### Community 38 - "public.products"
Cohesion: 0.15
Nodes (21): public.delivery_zones, public.products, public.promo_codes, public.settings, public.price_order(), public.public_history(), public.price_order(), public.staff_move_stock() (+13 more)

### Community 39 - "[slug].astro"
Cohesion: 0.08
Nodes (26): toFinish(), tryPrice(), lacks(), fitUnknown(), Known, otherSpecs(), proofOf(), proofValue() (+18 more)

### Community 40 - "client/photos.ts"
Cohesion: 0.20
Nodes (13): draw(), fetchPhoto(), ownAddress(), pack(), Picture, prepare(), Shot, shrink() (+5 more)

### Community 41 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.11
Nodes (19): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_change_password(), public.staff_customers() (+11 more)

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.08
Nodes (33): ledger_phones_order_idx, ledger_phones_product_idx, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones, public.ledger_put() (+25 more)

### Community 43 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 44 - "store.test.ts"
Cohesion: 0.08
Nodes (13): names, out, pages, sample, server, [file], Asked, busyShop() (+5 more)

### Community 45 - "build.mjs"
Cohesion: 0.08
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 46 - "isPhone"
Cohesion: 0.21
Nodes (10): vitest, Props, cents, lowestPrice(), priceLabel(), whole, sizesNow(), large (+2 more)

### Community 47 - "lib/cutout.ts"
Cohesion: 0.13
Nodes (17): clear(), develop(), arrows, corners, FrameWindow(), drag(), cleanEdges(), findSubject() (+9 more)

### Community 48 - "ledger-check.ts"
Cohesion: 0.15
Nodes (13): Difference, differences(), Goods, LedgerRequest, live, Phone, Side, Unsent (+5 more)

### Community 50 - "core.js"
Cohesion: 0.08
Nodes (45): accounts(), answer(), b64(), makePass(), readPass(), DB, LEDGER, make() (+37 more)

### Community 51 - "check.mjs"
Cohesion: 0.07
Nodes (22): launchOptions, @playwright/test, wide, drawingOf(), fakeCamera(), G, L, madeUpBarcode() (+14 more)

### Community 52 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.11
Nodes (19): public.stock_alerts, public.staff_save_product(), public.count_event(), public.my_activity(), public.site_counts, public.staff_counts(), public.staff_save_product(), public.staff_update_repair() (+11 more)

### Community 53 - "studio.test.ts"
Cohesion: 0.31
Nodes (7): at(), Colour, dot, ends(), orange, phone(), picture()

### Community 54 - "Handoff"
Cohesion: 0.22
Nodes (9): 5. What failed, and why, Code, Database, Decisions and design, Going online, Testing, Asker(), close() (+1 more)

### Community 55 - "Roadmap"
Cohesion: 0.20
Nodes (10): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+2 more)

### Community 56 - "desk-types.ts"
Cohesion: 0.05
Nodes (73): Props, Alert, canOpen(), Customer, DeskCategory, DeskProduct, DeskZone, find() (+65 more)

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "Track.tsx"
Cohesion: 0.27
Nodes (7): Found, Journey(), next, stepsFor(), Track(), look(), Vehicle()

### Community 60 - "GiftCard.tsx"
Cohesion: 0.17
Nodes (21): forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), onCard(), read() (+13 more)

### Community 61 - "FitsRow.astro"
Cohesion: 0.10
Nodes (25): markFits(), linkFor(), listeners, model, myPhone(), onPhone(), setPhone(), cards (+17 more)

### Community 63 - "supabase.ts"
Cohesion: 0.16
Nodes (15): astro, oldAddress(), saleIsOver(), call(), DbError, isConfigured(), readPhoto(), rpcBytes() (+7 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "Guide.tsx"
Cohesion: 0.10
Nodes (31): amounts, Guide(), Packed, anything, Choice, choiceQuery(), Match, Sold (+23 more)

### Community 66 - "catalog.ts"
Cohesion: 0.08
Nodes (34): Props, fits, inStock, Props, sale, clock, Props, section (+26 more)

### Community 67 - "Editor"
Cohesion: 0.08
Nodes (40): Sort, Alike, fits(), needPrice, blank, Draft, earns(), edit() (+32 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.24
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "pendulums"
Cohesion: 0.12
Nodes (15): font, icon(), shot(), square(), Props, curves, logo, pendulums() (+7 more)

### Community 70 - "bag.ts"
Cohesion: 0.14
Nodes (16): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+8 more)

### Community 71 - "public.order_items"
Cohesion: 0.25
Nodes (9): public.order_items, order_items_product_idx, public.place_order(), public.staff_set_order_status(), public.staff_set_order_status(), public.staff_set_order_status(), public.place_order(), public.staff_agree_price() (+1 more)

### Community 72 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, uqr@0.1.3, zod@^4.6.7 (+4 more)

### Community 73 - "services.ts"
Cohesion: 0.25
Nodes (7): orderSteps, repairModels, RepairSlug, repairSteps, statusText, tradeInSteps, visitTimes

### Community 74 - "SendError"
Cohesion: 0.17
Nodes (16): @supabase/auth-js@^2.121.0, @supabase/auth-js, accessToken(), authClient(), Account(), Activity, Door(), flip() (+8 more)

### Community 75 - "DeskPaper.tsx"
Cohesion: 0.22
Nodes (15): Booking, Order, Person, Trade, day(), ended(), Foot(), Head() (+7 more)

### Community 76 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 77 - "Desk.tsx"
Cohesion: 0.07
Nodes (49): preact, send(), IconName, repairName(), Ask(), submit(), StockAlert(), submit() (+41 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "trial/package.json"
Cohesion: 0.16
Nodes (13): @electric-sql/pglite, esbuild, onnxruntime-web, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, onnxruntime-web@1.31.1, description (+5 more)

### Community 80 - "TradeIn.tsx"
Cohesion: 0.15
Nodes (16): key, label(), Next, Props, TradeIn(), submit(), useCount(), batteries (+8 more)

### Community 81 - "public.orders"
Cohesion: 0.08
Nodes (27): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+19 more)

### Community 83 - "alerts.spec.ts"
Cohesion: 0.14
Nodes (11): RFC-8188, arrived(), order(), Sent, titles(), newDevice(), newKey(), TestDevice (+3 more)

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
Cohesion: 0.23
Nodes (9): Props, round, small, wide, brandsFrom(), rounds(), toShop(), lines() (+1 more)

### Community 92 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 93 - "cutter.js"
Cohesion: 0.40
Nodes (4): cutter(), follow(), MEAN, SPREAD

### Community 94 - "Desk"
Cohesion: 0.17
Nodes (11): Desk(), load(), out(), save(), start(), go(), Said(), typed() (+3 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "DeskLabels.tsx"
Cohesion: 0.60
Nodes (4): qrCode(), DeskLabels(), label(), labelLink()

### Community 98 - "openPhoto"
Cohesion: 0.28
Nodes (6): Finding things, kind(), Opened, openPhoto(), other(), readable()

### Community 99 - "Header.astro"
Cohesion: 0.22
Nodes (8): bagCount(), counts, links, mine, nav, previous, row, show()

### Community 100 - "iPhone World"
Cohesion: 0.67
Nodes (3): Change the usual things, iPhone World, Run it

### Community 101 - "package.json"
Cohesion: 0.22
Nodes (8): typescript@^6.0.3, engines, node, name, private, type, version, typescript

### Community 102 - "Handoff"
Cohesion: 0.29
Nodes (7): 1. The goal, 2. Where things stand, 3. Files involved, 6. Next step, 7. Important, 8. Working on it, Handoff

### Community 103 - "Page.astro"
Cohesion: 0.06
Nodes (35): Props, columns, reach, { shop }, socials, whatsapp, here, lines (+27 more)

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `RFC-8292`, `RFC-8291`, `JWT_SECRET`, `RFC-8188` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 751 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `money()` connect `DeskBuying.tsx` to `money`, `isAccessory`, `DeskWork.tsx`, `DeskStock.tsx`, `Checkout.tsx`, `shop/index.astro`, `pages/index.astro`, `Repair.tsx`, `[slug].astro`, `isPhone`, `desk-types.ts`, `Track.tsx`, `GiftCard.tsx`, `Guide.tsx`, `catalog.ts`, `Editor`, `bag.ts`, `SendError`, `Desk.tsx`, `TradeIn.tsx`, `Desk`, `DeskLabels.tsx`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `RFC-8292`, `RFC-8291` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `money` be split into smaller, more focused modules?**
  _Cohesion score 0.08233117483811286 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `isPhone` to `package.json`, `DeskWork.tsx`, `codes.ts`, `pages/index.astro`, `firestore.ts`, `[slug].astro`, `store.test.ts`, `build.mjs`, `lib/cutout.ts`, `ledger-check.ts`, `studio.test.ts`, `desk-types.ts`, `GiftCard.tsx`, `FitsRow.astro`, `Guide.tsx`, `catalog.ts`, `Editor`, `bag.ts`, `backup.test.ts`, `alerts.spec.ts`, `cutout-endpoint.test.ts`, `Brands.astro`, `package.json`, `Page.astro`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._
- **Why does `preact` connect `Desk.tsx` to `money`, `DeskWork.tsx`, `DeskBuying.tsx`, `DeskStock.tsx`, `DeskAlerts.tsx`, `Checkout.tsx`, `Finder.tsx`, `Repair.tsx`, `lib/cutout.ts`, `desk-types.ts`, `Track.tsx`, `GiftCard.tsx`, `Guide.tsx`, `Editor`, `pendulums`, `dependencies`, `SendError`, `DeskPaper.tsx`, `TradeIn.tsx`, `DeskLabels.tsx`, `package.json`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `studio.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1310344827586207 - nodes in this community are weakly interconnected._