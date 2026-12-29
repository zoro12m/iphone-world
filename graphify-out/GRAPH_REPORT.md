# Graph Report - iphone-world  (2026-12-29)

## Corpus Check
- 274 files · ~271,467 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2350 nodes · 6660 edges · 108 communities (96 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 68 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `495d578b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- money
- package.json
- isAccessory
- build-sample.mjs
- studio.ts
- How it works
- Note
- DeskBuying.tsx
- codes.ts
- DeskProducts.tsx
- staff.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- findCorners
- DeskLedger.tsx
- scan.ts
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- desk.ts
- listed
- Checkout.tsx
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- pages/index.astro
- Finder.tsx
- desk-types.ts
- terms.ts
- api.ts
- firebase.js
- push.ts
- ApiError
- DeskStock.tsx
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
- lib/buying.ts
- launch.md
- Putting it online
- ui.tsx
- GiftCard.tsx
- FitsRow.astro
- catalog.ts
- early.ts
- Guide.tsx
- types.ts
- Editor
- gateway.mjs
- pendulums
- Buy
- public.order_items
- dependencies
- around
- SendError
- DeskPaper.tsx
- Form
- DeskSettings.tsx
- backup.test.ts
- page.js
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
- vitest
- DeskSearch.tsx
- scripts
- build-icons.mjs
- openPhoto
- Header.astro
- build-preview.mjs
- package.json
- Handoff
- Page.astro
- heic
- Truck.tsx
- cloudflare.config.ts

## God Nodes (most connected - your core abstractions)
1. `money()` - 85 edges
2. `Note()` - 69 edges
3. `useSubmit()` - 62 edges
4. `public.products` - 50 edges
5. `public.orders` - 45 edges
6. `SendError` - 44 edges
7. `ApiError` - 42 edges
8. `Field()` - 41 edges
9. `body()` - 40 edges
10. `values()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `The gift card` --references--> `CardLine()`  [INFERRED]
  docs/how-it-works.md → src/islands/GiftCard.tsx
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `Code` --references--> `clearPagesNow()`  [INFERRED]
  handoff.md → src/lib/catalog.ts

## Import Cycles
- None detected.

## Communities (108 total, 12 thin omitted)

### Community 0 - "money"
Cohesion: 0.07
Nodes (55): Again(), areas, Desk(), checkAlerts(), load(), out(), save(), start() (+47 more)

### Community 1 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+6 more)

### Community 2 - "isAccessory"
Cohesion: 0.18
Nodes (20): Phones of the ledger, toFinish(), lacks(), isAvailable(), isGone(), isPreOwned(), choicesOf(), fitsList() (+12 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.18
Nodes (19): Box, buttons(), clamp(), Corners, lab(), light(), line(), linear() (+11 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (24): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, How it works, Motion (+16 more)

### Community 6 - "Note"
Cohesion: 0.08
Nodes (57): Staff desk, Ask(), submit(), StockAlert(), answer(), ask(), attempt(), say() (+49 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.09
Nodes (45): send(), submit(), dayName(), Empty(), onDay(), readPick(), Buying(), Draft (+37 more)

### Community 8 - "codes.ts"
Cohesion: 0.13
Nodes (20): qrCode(), find(), notFound(), DeskLabels(), label(), add(), typed(), cleanCode() (+12 more)

### Community 9 - "DeskProducts.tsx"
Cohesion: 0.08
Nodes (26): FindBox(), Heads(), sorted(), needPrice, blank, Categories(), change(), Draft (+18 more)

### Community 10 - "staff.ts"
Cohesion: 0.25
Nodes (15): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+7 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.11
Nodes (27): notifications_due_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference(), public.notifications, public.repair_bookings, public.repair_prices (+19 more)

### Community 12 - "findCorners"
Cohesion: 0.24
Nodes (8): extent(), findCorners(), meet(), side(), size(), hull(), outline(), turn()

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.14
Nodes (24): named(), aboutPhone(), Doors, FromLedger(), hasWords(), ids(), imeis(), Join() (+16 more)

### Community 14 - "scan.ts"
Cohesion: 0.11
Nodes (24): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+16 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.14
Nodes (25): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+17 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.17
Nodes (16): bag, addPhone(), addToBag(), asOwner(), cards(), choose(), fillCheckout(), newProduct() (+8 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.10
Nodes (26): headers(), kept(), accessories(), Asked, asked(), buy(), decide(), deliver() (+18 more)

### Community 20 - "desk.ts"
Cohesion: 0.12
Nodes (33): canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo(), LedgerState (+25 more)

### Community 21 - "listed"
Cohesion: 0.15
Nodes (15): looseName(), download(), keyOf(), Move(), Stock(), close(), gridRows(), Named (+7 more)

### Community 22 - "Checkout.tsx"
Cohesion: 0.11
Nodes (27): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+19 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.16
Nodes (18): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.suppliers (+10 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.06
Nodes (41): Part, Props, madeFor(), suits(), accessories, animate(), change(), apply() (+33 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.08
Nodes (51): Sales and payments in the ledger, Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn() (+43 more)

### Community 28 - "pages/index.astro"
Cohesion: 0.10
Nodes (25): Props, Fit, Grouped, groupOf(), groups, Kind, onSale(), ownCategories() (+17 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "desk-types.ts"
Cohesion: 0.06
Nodes (53): clock(), dayOf(), kindOf(), Question, Status(), when(), Alert, Area (+45 more)

### Community 31 - "terms.ts"
Cohesion: 0.25
Nodes (10): Shop, Props, Props, GiftRules, ShopSettings, bagTerms(), productTerms(), repairTerms() (+2 more)

### Community 32 - "api.ts"
Cohesion: 0.09
Nodes (53): zod, ApiError, body(), clean(), endpoint(), field, Limiter, messages (+45 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "push.ts"
Cohesion: 0.11
Nodes (25): RFC-8292, fromBase64(), toBase64(), keyFrom(), lockText(), unlockText(), Alert, alertOf() (+17 more)

### Community 36 - "ApiError"
Cohesion: 0.13
Nodes (28): clearPages(), like(), openAndRecent(), searchWords(), work, Work, encoder, endSession() (+20 more)

### Community 37 - "DeskStock.tsx"
Cohesion: 0.14
Nodes (14): Sort, isBack(), Movement, on(), Book(), cols, Reason, reasons (+6 more)

### Community 38 - "public.products"
Cohesion: 0.15
Nodes (21): public.delivery_zones, public.products, public.promo_codes, public.settings, public.price_order(), public.public_history(), public.price_order(), public.staff_move_stock() (+13 more)

### Community 39 - "[slug].astro"
Cohesion: 0.10
Nodes (18): about, accessories, accessory, alike(), credits, facts, fit, fits (+10 more)

### Community 40 - "client/photos.ts"
Cohesion: 0.19
Nodes (14): clear(), draw(), fetchPhoto(), ownAddress(), pack(), Picture, prepare(), Shot (+6 more)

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
Cohesion: 0.19
Nodes (7): Asked, busyShop(), order(), pool, raw(), rpc(), setStock()

### Community 45 - "build.mjs"
Cohesion: 0.09
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 46 - "isPhone"
Cohesion: 0.21
Nodes (10): Props, linkOf(), choiceQuery(), lowestPrice(), priceLabel(), sizesNow(), large, Star (+2 more)

### Community 47 - "lib/cutout.ts"
Cohesion: 0.15
Nodes (15): arrows, corners, FrameWindow(), drag(), findSubject(), Frame, Grip, moveFrame() (+7 more)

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

### Community 56 - "lib/buying.ts"
Cohesion: 0.14
Nodes (20): Props, DeskProduct, Bought, Line, Good, Speed, standing(), Still (+12 more)

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "ui.tsx"
Cohesion: 0.10
Nodes (25): preact, IconName, icons, lastVisitDay(), orderSteps, repairModels, repairName(), RepairSlug (+17 more)

### Community 60 - "GiftCard.tsx"
Cohesion: 0.17
Nodes (21): forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), onCard(), read() (+13 more)

### Community 61 - "FitsRow.astro"
Cohesion: 0.09
Nodes (30): markFits(), linkFor(), listeners, model, myPhone(), onPhone(), setPhone(), cards (+22 more)

### Community 63 - "catalog.ts"
Cohesion: 0.07
Nodes (39): astro, repairs, json(), clearPagesNow(), complete(), example, forgetCatalog(), getCatalog() (+31 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "Guide.tsx"
Cohesion: 0.11
Nodes (28): anything, Choice, Match, match(), pack(), Sold, Wish, colourFamilies (+20 more)

### Community 66 - "types.ts"
Cohesion: 0.10
Nodes (25): Props, fits, inStock, Props, sale, clock, Props, section (+17 more)

### Community 67 - "Editor"
Cohesion: 0.11
Nodes (29): Alike, alike(), fits(), sameProduct(), waitingGroups(), place(), choose(), flip() (+21 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "pendulums"
Cohesion: 0.21
Nodes (8): pendulums(), draw(), step(), tick(), wake(), Room(), flip(), move()

### Community 70 - "Buy"
Cohesion: 0.40
Nodes (3): Buy(), choose(), showColor()

### Community 71 - "public.order_items"
Cohesion: 0.25
Nodes (9): public.order_items, order_items_product_idx, public.place_order(), public.staff_set_order_status(), public.staff_set_order_status(), public.staff_set_order_status(), public.place_order(), public.staff_agree_price() (+1 more)

### Community 72 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+3 more)

### Community 73 - "around"
Cohesion: 0.33
Nodes (5): develop(), around(), cleanEdges(), runOn(), layer()

### Community 74 - "SendError"
Cohesion: 0.11
Nodes (24): @supabase/auth-js, accessToken(), authClient(), AuthConfig, SendError, Account(), Activity, Door() (+16 more)

### Community 75 - "DeskPaper.tsx"
Cohesion: 0.41
Nodes (10): day(), ended(), Foot(), Head(), lines(), orderPaper(), reach(), reached() (+2 more)

### Community 76 - "Form"
Cohesion: 0.18
Nodes (15): nameOf(), Form(), cost(), count(), leave(), put(), putPiece(), scanned() (+7 more)

### Community 77 - "DeskSettings.tsx"
Cohesion: 0.20
Nodes (15): terms(), Backups(), fetchOne(), count(), Details(), submit(), download(), Password() (+7 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.08
Nodes (27): @electric-sql/pglite, esbuild, onnxruntime-web, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, onnxruntime-web@1.31.1, description (+19 more)

### Community 80 - "TradeIn.tsx"
Cohesion: 0.13
Nodes (16): submissionKey(), stored(), key, label(), Next, Props, TradeIn(), submit() (+8 more)

### Community 81 - "public.orders"
Cohesion: 0.08
Nodes (27): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+19 more)

### Community 82 - "buying.spec.ts"
Cohesion: 0.18
Nodes (5): @axe-core/playwright, inDays(), purchase(), signIn(), areas

### Community 83 - "alerts.spec.ts"
Cohesion: 0.15
Nodes (9): RFC-8188, arrived(), order(), Sent, titles(), newDevice(), newKey(), TestDevice (+1 more)

### Community 84 - "cutout.spec.ts"
Cohesion: 0.12
Nodes (5): [file], add(), blue, lit, wall

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "cutout-endpoint.test.ts"
Cohesion: 0.22
Nodes (6): ApiError, asked, env, images, png, said

### Community 91 - "Brands.astro"
Cohesion: 0.21
Nodes (10): Props, round, small, wide, brandsFrom(), rounds(), toShop(), lines() (+2 more)

### Community 92 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 93 - "vitest"
Cohesion: 0.18
Nodes (10): vitest, ours(), SMALL, small(), srcset(), isStorage(), sizeWord(), storageOnly() (+2 more)

### Community 94 - "DeskSearch.tsx"
Cohesion: 0.16
Nodes (8): canOpen(), Go, Group, Hit, places, Search(), key(), move()

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "build-icons.mjs"
Cohesion: 0.26
Nodes (7): font, icon(), shot(), square(), Props, curves, logo

### Community 98 - "openPhoto"
Cohesion: 0.15
Nodes (11): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here, Finding things, kind(), Opened (+3 more)

### Community 99 - "Header.astro"
Cohesion: 0.22
Nodes (8): bagCount(), counts, links, mine, nav, previous, row, show()

### Community 100 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 101 - "package.json"
Cohesion: 0.22
Nodes (8): uqr@0.1.3, engines, node, name, private, type, version, uqr

### Community 102 - "Handoff"
Cohesion: 0.25
Nodes (8): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 6. Next step, 7. Important, 8. Working on it, Handoff

### Community 103 - "Page.astro"
Cohesion: 0.07
Nodes (22): columns, reach, { shop }, socials, whatsapp, here, lines, Props (+14 more)

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 106 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292`, `RFC-8291`, `RFC-8291` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 749 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `money()` connect `DeskBuying.tsx` to `money`, `Note`, `codes.ts`, `DeskProducts.tsx`, `scan.ts`, `listed`, `Checkout.tsx`, `shop/index.astro`, `pages/index.astro`, `desk-types.ts`, `DeskStock.tsx`, `[slug].astro`, `isPhone`, `ui.tsx`, `GiftCard.tsx`, `FitsRow.astro`, `catalog.ts`, `Guide.tsx`, `types.ts`, `Buy`, `SendError`, `Form`, `DeskSettings.tsx`, `TradeIn.tsx`, `DeskSearch.tsx`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `money` be split into smaller, more focused modules?**
  _Cohesion score 0.06875 - nodes in this community are weakly interconnected._
- **Why does `shopDay()` connect `DeskStock.tsx` to `money`, `Note`, `DeskBuying.tsx`, `ledger.spec.ts`, `desk.ts`, `listed`, `desk-types.ts`, `ApiError`, `Handoff`, `buying.spec.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `vitest` to `package.json`, `codes.ts`, `push.ts`, `DeskStock.tsx`, `store.test.ts`, `isPhone`, `lib/cutout.ts`, `ledger-check.ts`, `studio.test.ts`, `lib/buying.ts`, `GiftCard.tsx`, `Guide.tsx`, `Editor`, `backup.test.ts`, `cutout-endpoint.test.ts`, `Brands.astro`, `package.json`, `Page.astro`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._