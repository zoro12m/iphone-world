# Graph Report - iphone-world  (2026-12-28)

## Corpus Check
- 271 files · ~263,258 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2296 nodes · 6546 edges · 111 communities (97 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 68 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b5ec7eae`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- money
- package.json
- catalog.ts
- build-sample.mjs
- DeskProducts.tsx
- How it works
- Desk.tsx
- DeskBuying.tsx
- codes.ts
- select
- staff.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- desk-types.ts
- DeskLedger.tsx
- scan.ts
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- desk.ts
- DeskProducts.tsx
- Checkout.tsx
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- pages/index.astro
- Finder.tsx
- DeskWork.tsx
- Repair.tsx
- api.ts
- firebase.js
- ledger
- ApiError
- staff/ledger.ts
- public.products
- [slug].astro
- client/photos.ts
- 20261224060054_staff_accounts_stock_and_sales.sql
- 20261226060720_ledger_requests.sql
- Linking the shop with the money ledger
- store.test.ts
- build.mjs
- TradeIn.tsx
- lib/cutout.ts
- ledger-check.ts
- Store
- core.js
- check.mjs
- 20261224115259_money_fit_and_visits.sql
- Editor
- Handoff
- Roadmap
- Buy.tsx
- Putting it online
- Note
- GiftCard.tsx
- FitsRow.astro
- photos.ts
- early.ts
- Guide.tsx
- Checkout
- Editor
- gateway.mjs
- pendulums
- cloudflare.config.ts
- public.order_items
- dependencies
- push.ts
- lib/shop.ts
- DeskPaper.tsx
- trial/package.json
- codes.test.ts
- backup.test.ts
- page.js
- submissionKey
- public.orders
- buying.spec.ts
- alerts.spec.ts
- cutout.spec.ts
- The trial copy
- cutout-endpoint.test.ts
- cloudflare.js
- Brands.astro
- wave
- load
- dataApi
- scripts
- iPhone World: notes for the developer
- openPhoto
- package.json
- build-preview.mjs
- client/card.ts
- Handoff
- Icon.astro
- heic
- Truck.tsx
- auth.ts
- globals.js
- pictures.js
- iPhone World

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
10. `send()` - 38 edges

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

## Communities (111 total, 14 thin omitted)

### Community 0 - "money"
Cohesion: 0.10
Nodes (40): isBack(), linkTo(), runsLow(), about(), areaOf(), Check(), details(), differencesOf() (+32 more)

### Community 1 - "package.json"
Cohesion: 0.14
Nodes (14): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+6 more)

### Community 2 - "catalog.ts"
Cohesion: 0.12
Nodes (19): astro, help, repairs, json(), clearPagesNow(), complete(), example, getCatalog() (+11 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.11
Nodes (19): categories, extra(), phone(), plain(), product(), products, q(), repair (+11 more)

### Community 4 - "DeskProducts.tsx"
Cohesion: 0.10
Nodes (27): clock(), dayOf(), FindBox(), Heads(), Question, Sort, sorted(), unsaved (+19 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (25): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, How it works, Motion (+17 more)

### Community 6 - "Desk.tsx"
Cohesion: 0.10
Nodes (33): deviceName(), thisDevice(), turnOff(), Again(), areas, Desk(), leave(), start() (+25 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.09
Nodes (42): Staff desk, attempt(), dayName(), Empty(), onDay(), sure(), Buying(), Draft (+34 more)

### Community 8 - "codes.ts"
Cohesion: 0.16
Nodes (14): notFound(), scanned(), Codes(), add(), typed(), enter(), pick(), Barcode (+6 more)

### Community 9 - "select"
Cohesion: 0.26
Nodes (12): like(), openAndRecent(), searchWords(), work, Work, readSettings(), select(), selectAll() (+4 more)

### Community 10 - "staff.ts"
Cohesion: 0.26
Nodes (14): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+6 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.11
Nodes (27): notifications_due_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference(), public.notifications, public.repair_bookings, public.repair_prices (+19 more)

### Community 12 - "desk-types.ts"
Cohesion: 0.08
Nodes (32): Tabs(), Alert, DeskCategory, DeskData, DeskZone, GiftDue, GiftGiven, justMade (+24 more)

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.10
Nodes (33): aboutPhone(), Alike, alike(), Doors, FromLedger(), hasWords(), ids(), imeis() (+25 more)

### Community 14 - "scan.ts"
Cohesion: 0.14
Nodes (17): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+9 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.19
Nodes (14): Alerts, alertsHere(), AlertState, can(), current(), installed(), isApple(), sameKey() (+6 more)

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
Cohesion: 0.10
Nodes (41): canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo(), env (+33 more)

### Community 21 - "DeskProducts.tsx"
Cohesion: 0.07
Nodes (52): canOpen(), DeskProduct, find(), Go, looseName(), Movement, nameOf(), pickOf() (+44 more)

### Community 22 - "Checkout.tsx"
Cohesion: 0.15
Nodes (19): AuthConfig, addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag() (+11 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.16
Nodes (18): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.suppliers (+10 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.06
Nodes (45): Part, Props, madeFor(), suits(), unpack(), accessories, animate(), change() (+37 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.09
Nodes (45): Sales and payments in the ledger, Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn() (+37 more)

### Community 28 - "pages/index.astro"
Cohesion: 0.09
Nodes (37): Props, toFinish(), lacks(), isAvailable(), fitsList(), Fit, fitUnknown(), Grouped (+29 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "DeskWork.tsx"
Cohesion: 0.07
Nodes (45): preact, send(), lastVisitDay(), orderSteps, repairName(), RepairSlug, repairSteps, statusText (+37 more)

### Community 31 - "Repair.tsx"
Cohesion: 0.18
Nodes (14): visitTimes, Booked, key, Props, Props, Catalog, bagTerms(), productTerms() (+6 more)

### Community 32 - "api.ts"
Cohesion: 0.10
Nodes (43): zod, body(), clean(), endpoint(), field, Limiter, messages, clearPages() (+35 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "ledger"
Cohesion: 0.28
Nodes (13): accounts(), answer(), b64(), makePass(), readPass(), start(), http(), outside() (+5 more)

### Community 36 - "ApiError"
Cohesion: 0.11
Nodes (26): ApiError, photoIn(), photoTypes, starts, encoder, endSession(), requireStaff(), refuse() (+18 more)

### Community 37 - "staff/ledger.ts"
Cohesion: 0.26
Nodes (11): ledgerOn(), look(), lookSoon(), newSlug(), product, slugify(), phone, phones (+3 more)

### Community 38 - "public.products"
Cohesion: 0.15
Nodes (21): public.delivery_zones, public.products, public.promo_codes, public.settings, public.price_order(), public.public_history(), public.price_order(), public.staff_move_stock() (+13 more)

### Community 39 - "[slug].astro"
Cohesion: 0.07
Nodes (30): fits, inStock, Props, sale, conditionLabel(), lowestPrice(), priceLabel(), sizesNow() (+22 more)

### Community 40 - "client/photos.ts"
Cohesion: 0.18
Nodes (15): clear(), draw(), fetchPhoto(), ownAddress(), pack(), Picture, prepare(), Shot (+7 more)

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
Nodes (20): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+12 more)

### Community 46 - "TradeIn.tsx"
Cohesion: 0.17
Nodes (14): key, label(), Next, TradeIn(), submit(), useCount(), batteries, batteryFactor (+6 more)

### Community 47 - "lib/cutout.ts"
Cohesion: 0.13
Nodes (15): arrows, corners, FrameWindow(), drag(), around(), cleanEdges(), findSubject(), Frame (+7 more)

### Community 48 - "ledger-check.ts"
Cohesion: 0.16
Nodes (11): Difference, differences(), Goods, live, Phone, Side, ago(), goods() (+3 more)

### Community 50 - "core.js"
Cohesion: 0.18
Nodes (16): DB, LEDGER, make(), tables, books(), cents(), day(), imei() (+8 more)

### Community 51 - "check.mjs"
Cohesion: 0.07
Nodes (22): launchOptions, @playwright/test, wide, drawingOf(), fakeCamera(), G, L, madeUpBarcode() (+14 more)

### Community 52 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.11
Nodes (19): public.stock_alerts, public.staff_save_product(), public.count_event(), public.my_activity(), public.site_counts, public.staff_counts(), public.staff_save_product(), public.staff_update_repair() (+11 more)

### Community 53 - "Editor"
Cohesion: 0.18
Nodes (14): alike, colourName(), known, Named, shades, short(), sizeName(), spelled (+6 more)

### Community 54 - "Handoff"
Cohesion: 0.22
Nodes (9): 5. What failed, and why, Code, Database, Decisions and design, Going online, Testing, Asker(), close() (+1 more)

### Community 55 - "Roadmap"
Cohesion: 0.20
Nodes (10): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+2 more)

### Community 56 - "Buy.tsx"
Cohesion: 0.10
Nodes (25): Buy(), choose(), Props, showColor(), Bought, Good, Speed, standing() (+17 more)

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "Note"
Cohesion: 0.06
Nodes (67): SendError, Account(), Activity, Door(), flip(), submit(), explain(), Home() (+59 more)

### Community 60 - "GiftCard.tsx"
Cohesion: 0.20
Nodes (14): onCard(), CardLine(), GiftCard(), Mini(), useCard(), Whole(), Card, cardWords() (+6 more)

### Community 61 - "FitsRow.astro"
Cohesion: 0.08
Nodes (32): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), cards (+24 more)

### Community 63 - "photos.ts"
Cohesion: 0.10
Nodes (23): Props, clock, Props, section, tick(), turn(), units, Props (+15 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "Guide.tsx"
Cohesion: 0.08
Nodes (38): vitest, setPhone(), linkOf(), amounts, Guide(), Packed, anything, Choice (+30 more)

### Community 66 - "Checkout"
Cohesion: 0.20
Nodes (12): Checkout(), answerFor(), isAsked(), refresh(), submit(), unitOf(), Goes(), nameOf() (+4 more)

### Community 67 - "Editor"
Cohesion: 0.13
Nodes (14): fits(), Editor(), at(), choose(), leave(), sizePrice(), text(), flip() (+6 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "pendulums"
Cohesion: 0.12
Nodes (15): font, icon(), shot(), square(), Props, curves, logo, pendulums() (+7 more)

### Community 71 - "public.order_items"
Cohesion: 0.25
Nodes (9): public.order_items, order_items_product_idx, public.place_order(), public.staff_set_order_status(), public.staff_set_order_status(), public.staff_set_order_status(), public.place_order(), public.staff_agree_price() (+1 more)

### Community 72 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+3 more)

### Community 73 - "push.ts"
Cohesion: 0.14
Nodes (22): RFC-8292, fromBase64(), toBase64(), Alert, alertOf(), Answer, areas, curve (+14 more)

### Community 74 - "lib/shop.ts"
Cohesion: 0.07
Nodes (34): columns, reach, { shop }, socials, whatsapp, here, lines, Props (+26 more)

### Community 75 - "DeskPaper.tsx"
Cohesion: 0.22
Nodes (15): Booking, Order, Person, Trade, day(), ended(), Foot(), Head() (+7 more)

### Community 76 - "trial/package.json"
Cohesion: 0.20
Nodes (10): esbuild, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, description, name, private, scripts (+2 more)

### Community 77 - "codes.test.ts"
Cohesion: 0.19
Nodes (9): qrCode(), DeskLabels(), findProducts(), labelLink(), all, cover, names(), phone (+1 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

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
Nodes (5): [file], add(), blue, dark, mist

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

### Community 93 - "load"
Cohesion: 0.60
Nodes (4): load(), out(), save(), typed()

### Community 94 - "dataApi"
Cohesion: 0.48
Nodes (11): bad(), condition(), dataApi(), columns(), statement(), group(), name(), parts() (+3 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 98 - "openPhoto"
Cohesion: 0.28
Nodes (6): Finding things, kind(), Opened, openPhoto(), other(), readable()

### Community 99 - "package.json"
Cohesion: 0.22
Nodes (8): uqr@0.1.3, engines, node, name, private, type, version, uqr

### Community 100 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 101 - "client/card.ts"
Cohesion: 0.42
Nodes (8): forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), read(), renewCard()

### Community 102 - "Handoff"
Cohesion: 0.25
Nodes (8): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 6. Next step, 7. Important, 8. Working on it, Handoff

### Community 103 - "Icon.astro"
Cohesion: 0.28
Nodes (5): Props, points, IconName, icons, Hit

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 106 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 107 - "auth.ts"
Cohesion: 0.38
Nodes (5): @supabase/auth-js, accessToken(), authClient(), load(), out()

### Community 108 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 109 - "pictures.js"
Cohesion: 0.40
Nodes (3): onlyPractice, pictures, practice

### Community 110 - "iPhone World"
Cohesion: 0.67
Nodes (3): Change the usual things, iPhone World, Run it

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292`, `RFC-8291`, `RFC-8291` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 734 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `money()` connect `DeskBuying.tsx` to `money`, `catalog.ts`, `DeskProducts.tsx`, `DeskLedger.tsx`, `DeskProducts.tsx`, `Checkout.tsx`, `shop/index.astro`, `pages/index.astro`, `DeskWork.tsx`, `Repair.tsx`, `[slug].astro`, `TradeIn.tsx`, `Buy.tsx`, `Note`, `GiftCard.tsx`, `Guide.tsx`, `Checkout`, `codes.test.ts`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `money` be split into smaller, more focused modules?**
  _Cohesion score 0.09898989898989899 - nodes in this community are weakly interconnected._
- **Why does `shopDay()` connect `Note` to `money`, `DeskProducts.tsx`, `DeskBuying.tsx`, `select`, `ledger.spec.ts`, `desk.ts`, `DeskProducts.tsx`, `Handoff`, `buying.spec.ts`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `preact` connect `DeskWork.tsx` to `money`, `DeskProducts.tsx`, `Desk.tsx`, `DeskBuying.tsx`, `desk-types.ts`, `DeskLedger.tsx`, `DeskProducts.tsx`, `Checkout.tsx`, `Finder.tsx`, `Repair.tsx`, `TradeIn.tsx`, `lib/cutout.ts`, `Buy.tsx`, `Note`, `GiftCard.tsx`, `Guide.tsx`, `pendulums`, `dependencies`, `DeskPaper.tsx`, `codes.test.ts`, `package.json`, `Truck.tsx`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `catalog.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12169312169312169 - nodes in this community are weakly interconnected._