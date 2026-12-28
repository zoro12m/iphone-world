# Graph Report - iphone-world  (2026-12-28)

## Corpus Check
- 274 files · ~270,148 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2343 nodes · 6646 edges · 107 communities (95 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 67 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `69b62546`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- money
- package.json
- kind.ts
- build-sample.mjs
- studio.ts
- How it works
- DeskPrices.tsx
- DeskBuying.tsx
- codes.ts
- supabase.ts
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
- DeskProducts.tsx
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
- ledger
- ApiError
- desk.ts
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
- Note
- GiftCard.tsx
- FitsRow.astro
- photos.ts
- early.ts
- Guide.tsx
- Sale.astro
- Editor
- gateway.mjs
- pendulums
- Buy
- public.order_items
- dependencies
- around
- config/shop.ts
- DeskPaper.tsx
- trial/package.json
- DeskLabels.tsx
- backup.test.ts
- page.js
- submissionKey
- public.orders
- @playwright/test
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
- build-preview.mjs
- Handoff
- Page.astro
- heic
- Truck.tsx
- globals.js
- pictures.js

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
10. `Editor()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `The gift card` --references--> `CardLine()`  [INFERRED]
  docs/how-it-works.md → src/islands/GiftCard.tsx
- `Phones of the ledger` --references--> `isGone()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx

## Import Cycles
- None detected.

## Communities (107 total, 12 thin omitted)

### Community 0 - "money"
Cohesion: 0.09
Nodes (44): isRef(), linkTo(), about(), areaOf(), Check(), details(), differencesOf(), InLedger() (+36 more)

### Community 1 - "package.json"
Cohesion: 0.11
Nodes (22): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, cf@^1.4.0, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1 (+14 more)

### Community 2 - "kind.ts"
Cohesion: 0.14
Nodes (22): toFinish(), families, familyOf(), fitsList(), fitsText(), Fit, fitUnknown(), Grouped (+14 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.18
Nodes (19): Box, buttons(), clamp(), Corners, lab(), light(), line(), linear() (+11 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (26): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, How it works, Motion (+18 more)

### Community 6 - "DeskPrices.tsx"
Cohesion: 0.10
Nodes (34): answer(), ask(), say(), sure(), Part, Promo, Screen, dueFor() (+26 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.07
Nodes (58): dayName(), dayOf(), onDay(), canOpen(), nameOf(), pickOf(), Buying(), Draft (+50 more)

### Community 8 - "codes.ts"
Cohesion: 0.13
Nodes (19): notFound(), scanned(), add(), typed(), enter(), pick(), Barcode, cleanCode() (+11 more)

### Community 9 - "supabase.ts"
Cohesion: 0.24
Nodes (12): oldAddress(), saleIsOver(), call(), DbError, isConfigured(), readPhoto(), rpcBytes(), uploadPhoto() (+4 more)

### Community 10 - "staff.ts"
Cohesion: 0.23
Nodes (15): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+7 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.11
Nodes (27): notifications_due_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference(), public.notifications, public.repair_bookings, public.repair_prices (+19 more)

### Community 12 - "findCorners"
Cohesion: 0.24
Nodes (8): extent(), findCorners(), meet(), side(), size(), hull(), outline(), turn()

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.11
Nodes (34): attempt(), aboutPhone(), ago(), Alike, alike(), Doors, FromLedger(), hasWords() (+26 more)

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
Nodes (19): @axe-core/playwright, order(), addPhone(), addToBag(), cards(), choose(), fillCheckout(), newProduct() (+11 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.11
Nodes (24): headers(), accessories(), Asked, asked(), decide(), deliver(), desk(), everything (+16 more)

### Community 20 - "desk.ts"
Cohesion: 0.09
Nodes (36): RFC-8292, canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo() (+28 more)

### Community 21 - "DeskProducts.tsx"
Cohesion: 0.06
Nodes (55): Props, FindBox(), Heads(), Sort, sorted(), Tabs(), DeskProduct, find() (+47 more)

### Community 22 - "Checkout.tsx"
Cohesion: 0.11
Nodes (29): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+21 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.16
Nodes (18): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.suppliers (+10 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.06
Nodes (42): Part, Props, madeFor(), suits(), accessories, animate(), change(), apply() (+34 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.08
Nodes (48): fromBase64(), toBase64(), about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn() (+40 more)

### Community 28 - "pages/index.astro"
Cohesion: 0.09
Nodes (34): astro, Props, repairs, json(), getCatalog(), isAvailable(), isGone(), isPreOwned() (+26 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "desk-types.ts"
Cohesion: 0.05
Nodes (69): Staff desk, Again(), areas, Desk(), start(), dock, go(), menuParts (+61 more)

### Community 31 - "terms.ts"
Cohesion: 0.53
Nodes (5): bagTerms(), productTerms(), repairTerms(), Term, term()

### Community 32 - "api.ts"
Cohesion: 0.09
Nodes (50): zod, ApiError, body(), clean(), endpoint(), field, Limiter, messages (+42 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "ledger"
Cohesion: 0.28
Nodes (13): accounts(), answer(), b64(), makePass(), readPass(), start(), http(), outside() (+5 more)

### Community 36 - "ApiError"
Cohesion: 0.12
Nodes (29): like(), openAndRecent(), searchWords(), work, Work, encoder, endSession(), requireStaff() (+21 more)

### Community 37 - "desk.ts"
Cohesion: 0.14
Nodes (25): clearPages(), clearPagesNow(), forgetCatalog(), ledgerOn(), look(), lookSoon(), forgetShop(), update() (+17 more)

### Community 38 - "public.products"
Cohesion: 0.15
Nodes (21): public.delivery_zones, public.products, public.promo_codes, public.settings, public.price_order(), public.public_history(), public.price_order(), public.staff_move_stock() (+13 more)

### Community 39 - "[slug].astro"
Cohesion: 0.07
Nodes (29): fits, inStock, Props, sale, conditionLabel(), Known, otherSpecs(), ProofLabel (+21 more)

### Community 40 - "client/photos.ts"
Cohesion: 0.18
Nodes (15): clear(), develop(), draw(), fetchPhoto(), ownAddress(), pack(), Picture, prepare() (+7 more)

### Community 41 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.11
Nodes (19): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_change_password(), public.staff_customers() (+11 more)

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.08
Nodes (33): ledger_phones_order_idx, ledger_phones_product_idx, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones, public.ledger_put() (+25 more)

### Community 43 - "Linking the shop with the money ledger"
Cohesion: 0.25
Nodes (8): Buy stock, not money out, Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 44 - "store.test.ts"
Cohesion: 0.19
Nodes (7): Asked, busyShop(), order(), pool, raw(), rpc(), setStock()

### Community 45 - "build.mjs"
Cohesion: 0.09
Nodes (20): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+12 more)

### Community 46 - "isPhone"
Cohesion: 0.21
Nodes (13): Props, Next, choiceQuery(), choicesOf(), isPhone(), lowestPrice(), priceLabel(), sizesNow() (+5 more)

### Community 47 - "lib/cutout.ts"
Cohesion: 0.15
Nodes (15): arrows, corners, FrameWindow(), drag(), findSubject(), Frame, Grip, moveFrame() (+7 more)

### Community 48 - "ledger-check.ts"
Cohesion: 0.16
Nodes (11): Difference, differences(), Goods, live, Phone, Side, ago(), goods() (+3 more)

### Community 50 - "core.js"
Cohesion: 0.18
Nodes (16): DB, LEDGER, make(), tables, books(), cents(), day(), imei() (+8 more)

### Community 51 - "check.mjs"
Cohesion: 0.08
Nodes (20): wide, drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf(), R (+12 more)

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
Cohesion: 0.20
Nodes (12): Bought, Good, Speed, standing(), Still, ToBuy, toBuy(), Wait (+4 more)

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "Note"
Cohesion: 0.04
Nodes (95): preact, @supabase/auth-js, accessToken(), authClient(), send(), SendError, lastVisitDay(), orderSteps (+87 more)

### Community 60 - "GiftCard.tsx"
Cohesion: 0.17
Nodes (21): forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), onCard(), read() (+13 more)

### Community 61 - "FitsRow.astro"
Cohesion: 0.07
Nodes (35): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), setPhone() (+27 more)

### Community 63 - "photos.ts"
Cohesion: 0.11
Nodes (26): vitest, Props, Props, Props, Catalog, complete(), example, load() (+18 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "Guide.tsx"
Cohesion: 0.09
Nodes (33): amounts, Packed, anything, Choice, Match, match(), pack(), Sold (+25 more)

### Community 66 - "Sale.astro"
Cohesion: 0.33
Nodes (6): clock, Props, section, tick(), turn(), units

### Community 67 - "Editor"
Cohesion: 0.07
Nodes (29): fits(), Codes(), Editor(), at(), choose(), leave(), sizePrice(), text() (+21 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "pendulums"
Cohesion: 0.12
Nodes (15): font, icon(), shot(), square(), Props, curves, logo, pendulums() (+7 more)

### Community 70 - "Buy"
Cohesion: 0.40
Nodes (3): Buy(), choose(), showColor()

### Community 71 - "public.order_items"
Cohesion: 0.25
Nodes (9): public.order_items, order_items_product_idx, public.place_order(), public.staff_set_order_status(), public.staff_set_order_status(), public.staff_set_order_status(), public.place_order(), public.staff_agree_price() (+1 more)

### Community 72 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, uqr@0.1.3 (+5 more)

### Community 73 - "around"
Cohesion: 0.40
Nodes (4): around(), cleanEdges(), runOn(), layer()

### Community 74 - "config/shop.ts"
Cohesion: 0.12
Nodes (18): AuthConfig, columns, reach, { shop }, socials, whatsapp, ways, whatsapp (+10 more)

### Community 75 - "DeskPaper.tsx"
Cohesion: 0.22
Nodes (15): Booking, Order, Person, Trade, day(), ended(), Foot(), Head() (+7 more)

### Community 76 - "trial/package.json"
Cohesion: 0.20
Nodes (10): esbuild, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, description, name, private, scripts (+2 more)

### Community 77 - "DeskLabels.tsx"
Cohesion: 0.83
Nodes (3): qrCode(), DeskLabels(), labelLink()

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 81 - "public.orders"
Cohesion: 0.08
Nodes (27): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+19 more)

### Community 82 - "@playwright/test"
Cohesion: 0.15
Nodes (6): launchOptions, @playwright/test, inDays(), purchase(), bag, asOwner()

### Community 83 - "alerts.spec.ts"
Cohesion: 0.14
Nodes (11): RFC-8188, arrived(), kept(), Sent, titles(), newDevice(), newKey(), TestDevice (+3 more)

### Community 84 - "cutout.spec.ts"
Cohesion: 0.11
Nodes (5): [file], add(), blue, lit, wall

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "cutout-endpoint.test.ts"
Cohesion: 0.22
Nodes (6): ApiError, asked, env, images, png, said

### Community 91 - "Brands.astro"
Cohesion: 0.16
Nodes (12): Props, round, small, wide, brandsFrom(), rounds(), readSettings(), SettingRow (+4 more)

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

### Community 100 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 102 - "Handoff"
Cohesion: 0.25
Nodes (8): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 6. Next step, 7. Important, 8. Working on it, Handoff

### Community 103 - "Page.astro"
Cohesion: 0.11
Nodes (9): Props, help, points, IconName, icons, Hit, canonical, Props (+1 more)

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 106 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 108 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 109 - "pictures.js"
Cohesion: 0.40
Nodes (3): onlyPractice, pictures, practice

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292`, `RFC-8291`, `RFC-8291` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 746 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `photos.ts` to `package.json`, `kind.ts`, `DeskPrices.tsx`, `codes.ts`, `lib/ledger.ts`, `store.test.ts`, `build.mjs`, `lib/cutout.ts`, `ledger-check.ts`, `studio.test.ts`, `lib/buying.ts`, `GiftCard.tsx`, `Guide.tsx`, `Editor`, `config/shop.ts`, `backup.test.ts`, `alerts.spec.ts`, `cutout-endpoint.test.ts`, `Brands.astro`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `money` be split into smaller, more focused modules?**
  _Cohesion score 0.0946938775510204 - nodes in this community are weakly interconnected._
- **Why does `body()` connect `api.ts` to `staff.ts`, `desk.ts`, `ApiError`, `desk.ts`, `globals.js`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11067193675889328 - nodes in this community are weakly interconnected._
- **Why does `constructor()` connect `globals.js` to `api.ts`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `kind.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13756613756613756 - nodes in this community are weakly interconnected._