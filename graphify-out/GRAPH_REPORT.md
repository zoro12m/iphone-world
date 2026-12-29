# Graph Report - iphone-world  (2026-12-29)

## Corpus Check
- 277 files · ~276,623 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2369 nodes · 6720 edges · 104 communities (90 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 78 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `aadbfd0b`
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
- Checkout
- lib/buying.ts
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
- straighten
- Checkout.tsx
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- pages/index.astro
- Finder.tsx
- Sale.astro
- submissionKey
- api.ts
- firebase.js
- push.ts
- select
- build-preview.mjs
- public.products
- [slug].astro
- client/photos.ts
- 20261224060054_staff_accounts_stock_and_sales.sql
- 20261226060720_ledger_requests.sql
- Linking the shop with the money ledger
- store.test.ts
- build.mjs
- choice.ts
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
- bag.ts
- public.order_items
- dependencies
- Truck.tsx
- SendError
- DeskPaper.tsx
- iPhone World: notes for the developer
- Note
- backup.test.ts
- page.js
- api/orders.ts
- public.orders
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
- Header.astro
- Handoff
- Page.astro
- heic
- cloudflare.config.ts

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
- `Phones of the ledger` --references--> `isGone()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `The gift card` --references--> `CardLine()`  [INFERRED]
  docs/how-it-works.md → src/islands/GiftCard.tsx
- `Staff desk` --references--> `attempt()`  [INFERRED]
  docs/how-it-works.md → src/islands/desk-parts.tsx

## Import Cycles
- None detected.

## Communities (104 total, 14 thin omitted)

### Community 0 - "money"
Cohesion: 0.08
Nodes (51): readHash(), isBack(), isRef(), LedgerPhone, linkTo(), Part, runsLow(), Screen (+43 more)

### Community 1 - "package.json"
Cohesion: 0.12
Nodes (20): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+12 more)

### Community 2 - "isAccessory"
Cohesion: 0.16
Nodes (14): The visitor's iPhone, toFinish(), tryPrice(), lacks(), fitsList(), fitUnknown(), isAccessory(), publicAuth() (+6 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.24
Nodes (15): Box, buttons(), clamp(), Corners, lab(), light(), line(), linear() (+7 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (25): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, How it works, Motion (+17 more)

### Community 6 - "DeskWork.tsx"
Cohesion: 0.09
Nodes (38): lastVisitDay(), answer(), ask(), clock(), dayOf(), Empty(), kindOf(), Question (+30 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.09
Nodes (36): dayName(), onDay(), Buying(), Draft, Form(), cost(), count(), notFound() (+28 more)

### Community 8 - "Checkout"
Cohesion: 0.19
Nodes (12): Checkout(), answerFor(), gone(), isAsked(), refresh(), unitOf(), Goes(), linkOf() (+4 more)

### Community 9 - "lib/buying.ts"
Cohesion: 0.21
Nodes (11): Bought, Good, Speed, Still, ToBuy, toBuy(), Wait, ago() (+3 more)

### Community 10 - "staff.ts"
Cohesion: 0.20
Nodes (18): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+10 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.11
Nodes (27): notifications_due_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference(), public.notifications, public.repair_bookings, public.repair_prices (+19 more)

### Community 12 - "findCorners"
Cohesion: 0.24
Nodes (8): extent(), findCorners(), meet(), side(), size(), hull(), outline(), turn()

### Community 13 - "DeskStock.tsx"
Cohesion: 0.06
Nodes (64): attempt(), FindBox(), Heads(), sorted(), canOpen(), Movement, readPick(), ToBuyList() (+56 more)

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
Cohesion: 0.10
Nodes (35): repairs, canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo() (+27 more)

### Community 21 - "straighten"
Cohesion: 0.21
Nodes (8): 4. What changed, around(), origin(), rounded(), runOn(), layer(), straighten(), off()

### Community 22 - "Checkout.tsx"
Cohesion: 0.19
Nodes (14): Extra, key, Props, wait(), Catalog, bagTerms(), productTerms(), repairTerms() (+6 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.16
Nodes (18): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.suppliers (+10 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.05
Nodes (47): markFits(), Part, Props, madeFor(), suits(), unpack(), accessories, animate() (+39 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.10
Nodes (41): Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+33 more)

### Community 28 - "pages/index.astro"
Cohesion: 0.07
Nodes (34): vitest, Props, Props, points, Fit, Grouped, groupOf(), groups (+26 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "Sale.astro"
Cohesion: 0.22
Nodes (10): clock, Props, section, tick(), turn(), units, Shop, Props (+2 more)

### Community 32 - "api.ts"
Cohesion: 0.07
Nodes (68): zod, ApiError, body(), clean(), endpoint(), field, Limiter, messages (+60 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "push.ts"
Cohesion: 0.11
Nodes (26): RFC-8292, fromBase64(), toBase64(), keyFrom(), lockText(), unlockText(), Alert, alertOf() (+18 more)

### Community 36 - "select"
Cohesion: 0.36
Nodes (9): like(), openAndRecent(), searchWords(), work, Work, select(), GET, GET (+1 more)

### Community 37 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 38 - "public.products"
Cohesion: 0.15
Nodes (21): public.delivery_zones, public.products, public.promo_codes, public.settings, public.price_order(), public.public_history(), public.price_order(), public.staff_move_stock() (+13 more)

### Community 39 - "[slug].astro"
Cohesion: 0.07
Nodes (39): fits, inStock, Props, sale, json(), conditionLabel(), isAvailable(), isGone() (+31 more)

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

### Community 46 - "choice.ts"
Cohesion: 0.12
Nodes (22): Props, Buy(), choose(), showColor(), Next, anything, choiceQuery(), choicesOf() (+14 more)

### Community 47 - "lib/cutout.ts"
Cohesion: 0.14
Nodes (17): develop(), arrows, corners, FrameWindow(), drag(), cleanEdges(), findSubject(), Frame (+9 more)

### Community 48 - "ledger-check.ts"
Cohesion: 0.15
Nodes (12): Difference, differences(), Goods, live, Phone, Side, Unsent, ago() (+4 more)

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
Nodes (85): qrCode(), Props, unsaved, Alert, DeskCategory, DeskProduct, DeskZone, find() (+77 more)

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "Repair.tsx"
Cohesion: 0.10
Nodes (23): IconName, icons, orderSteps, repairName(), RepairSlug, repairSteps, statusText, tradeInSteps (+15 more)

### Community 60 - "GiftCard.tsx"
Cohesion: 0.21
Nodes (13): forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), read(), renewCard() (+5 more)

### Community 61 - "FitsRow.astro"
Cohesion: 0.09
Nodes (26): linkFor(), listeners, model, myPhone(), onPhone(), setPhone(), cards, first (+18 more)

### Community 63 - "catalog.ts"
Cohesion: 0.10
Nodes (25): astro, clearPagesNow(), complete(), example, getCatalog(), load(), pageCache, oldAddress() (+17 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "Guide.tsx"
Cohesion: 0.16
Nodes (18): amounts, Packed, Choice, Advice, advise(), age(), byRank(), made() (+10 more)

### Community 66 - "lib/photos.ts"
Cohesion: 0.23
Nodes (11): ours(), SMALL, small(), srcset(), byModel, LibraryPhoto, photoCredits(), shown() (+3 more)

### Community 67 - "Editor"
Cohesion: 0.08
Nodes (31): fits(), Editor(), at(), choose(), leave(), sizePrice(), text(), flip() (+23 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "pendulums"
Cohesion: 0.12
Nodes (15): font, icon(), shot(), square(), Props, curves, logo, pendulums() (+7 more)

### Community 70 - "bag.ts"
Cohesion: 0.24
Nodes (11): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, save(), setQty() (+3 more)

### Community 71 - "public.order_items"
Cohesion: 0.25
Nodes (9): public.order_items, order_items_product_idx, public.place_order(), public.staff_set_order_status(), public.staff_set_order_status(), public.staff_set_order_status(), public.place_order(), public.staff_agree_price() (+1 more)

### Community 72 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, uqr@0.1.3, zod@^4.6.7 (+4 more)

### Community 73 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 74 - "SendError"
Cohesion: 0.17
Nodes (16): @supabase/auth-js@^2.121.0, @supabase/auth-js, accessToken(), authClient(), AuthConfig, Side, Account(), Activity (+8 more)

### Community 75 - "DeskPaper.tsx"
Cohesion: 0.24
Nodes (14): Booking, Order, Person, day(), ended(), Foot(), Head(), lines() (+6 more)

### Community 76 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 77 - "Note"
Cohesion: 0.05
Nodes (87): preact, send(), SendError, submit(), explain(), Ask(), submit(), StockAlert() (+79 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.08
Nodes (27): @electric-sql/pglite, esbuild, onnxruntime-web, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, onnxruntime-web@1.31.1, description (+19 more)

### Community 80 - "api/orders.ts"
Cohesion: 0.12
Nodes (20): forgetCatalog(), placeOrder(), notifySoon(), customerId(), insert(), batteries, batteryFactor, brokenValue() (+12 more)

### Community 81 - "public.orders"
Cohesion: 0.08
Nodes (27): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+19 more)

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
Cohesion: 0.22
Nodes (6): ApiError, asked, env, images, png, said

### Community 91 - "Brands.astro"
Cohesion: 0.21
Nodes (10): Props, round, small, wide, brandsFrom(), rounds(), toShop(), lines() (+2 more)

### Community 92 - "wave"
Cohesion: 0.53
Nodes (5): ease(), wave(), draw(), rest(), topEdge()

### Community 94 - "Desk.tsx"
Cohesion: 0.11
Nodes (27): Staff desk, onCard(), Again(), areas, Desk(), load(), out(), save() (+19 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 98 - "openPhoto"
Cohesion: 0.28
Nodes (6): Finding things, kind(), Opened, openPhoto(), other(), readable()

### Community 99 - "Header.astro"
Cohesion: 0.20
Nodes (9): bagCount(), onBag(), counts, links, mine, nav, previous, row (+1 more)

### Community 102 - "Handoff"
Cohesion: 0.29
Nodes (7): 1. The goal, 2. Where things stand, 3. Files involved, 6. Next step, 7. Important, 8. Working on it, Handoff

### Community 103 - "Page.astro"
Cohesion: 0.08
Nodes (21): columns, reach, { shop }, socials, whatsapp, here, lines, Props (+13 more)

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292`, `RFC-8291`, `RFC-8291` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 758 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `money()` connect `money` to `isAccessory`, `DeskWork.tsx`, `DeskBuying.tsx`, `Checkout`, `DeskStock.tsx`, `Checkout.tsx`, `shop/index.astro`, `pages/index.astro`, `[slug].astro`, `choice.ts`, `desk-types.ts`, `Repair.tsx`, `GiftCard.tsx`, `FitsRow.astro`, `Guide.tsx`, `SendError`, `Note`, `Desk.tsx`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `money` be split into smaller, more focused modules?**
  _Cohesion score 0.07706766917293233 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `pages/index.astro` to `package.json`, `isAccessory`, `DeskBuying.tsx`, `lib/buying.ts`, `push.ts`, `store.test.ts`, `choice.ts`, `lib/cutout.ts`, `ledger-check.ts`, `studio.test.ts`, `desk-types.ts`, `GiftCard.tsx`, `FitsRow.astro`, `Guide.tsx`, `lib/photos.ts`, `Editor`, `bag.ts`, `backup.test.ts`, `cutout-endpoint.test.ts`, `Brands.astro`, `Page.astro`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._
- **Why does `preact` connect `Note` to `money`, `package.json`, `DeskWork.tsx`, `DeskBuying.tsx`, `DeskStock.tsx`, `DeskAlerts.tsx`, `Checkout.tsx`, `Finder.tsx`, `lib/cutout.ts`, `desk-types.ts`, `Repair.tsx`, `Guide.tsx`, `pendulums`, `dependencies`, `Truck.tsx`, `SendError`, `DeskPaper.tsx`, `Desk.tsx`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._