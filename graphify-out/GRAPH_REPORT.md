# Graph Report - iphone-world  (2026-12-25)

## Corpus Check
- 229 files · ~212,727 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 1978 nodes · 5504 edges · 84 communities (73 shown, 11 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 49 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c6aa32cb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- DeskWork.tsx
- package.json
- lib/buying.ts
- build-sample.mjs
- DeskDashboard.tsx
- How it works
- DeskProducts.tsx
- DeskBuying.tsx
- Track.tsx
- supabase.ts
- lib/backup.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- Note
- Finder.tsx
- choice.ts
- DeskAlerts.tsx
- compilerOptions
- ledger.spec.ts
- DeskSettings.tsx
- staff/device.ts
- values
- iPhone World: notes for the developer
- db-local.sh
- 20261226100000_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- DeskCheck.tsx
- DeskStock.tsx
- 20261224055737_baseline.sql
- pages/index.astro
- api.ts
- firebase.js
- [slug].astro
- desk.ts
- pendulum
- public.products
- backup.test.ts
- staff/ledger.ts
- public.staff_login
- 20261226110000_ledger_requests.sql
- Desk.tsx
- store.test.ts
- build.mjs
- ApiError
- TradeIn.tsx
- Store
- core.js
- check.mjs
- public.staff_save_product
- Editor
- Handoff
- Roadmap
- desk-types.ts
- Putting it online
- page.js
- [slug].astro
- FitsRow.astro
- fit.ts
- early.ts
- ledger
- DeskLedger.tsx
- dataApi
- gateway.mjs
- pendulums
- ref_node_fs
- Checkout.tsx
- Linking the shop with the money ledger
- trial/package.json
- build-preview.mjs
- Page.astro
- Account.tsx
- Sale.astro
- globals.js
- The trial copy
- iPhone World
- cloudflare.js

## God Nodes (most connected - your core abstractions)
1. `money()` - 76 edges
2. `Note()` - 62 edges
3. `useSubmit()` - 55 edges
4. `public.products` - 45 edges
5. `public.orders` - 39 edges
6. `body()` - 38 edges
7. `send()` - 37 edges
8. `rpc()` - 36 edges
9. `Desk()` - 35 edges
10. `SendError` - 35 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `Phones of the ledger` --references--> `isGone()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Staff desk` --references--> `go()`  [INFERRED]
  docs/how-it-works.md → src/islands/Desk.tsx
- `Code` --references--> `clearPagesNow()`  [INFERRED]
  handoff.md → src/lib/catalog.ts

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`

## Communities (84 total, 11 thin omitted)

### Community 0 - "DeskWork.tsx"
Cohesion: 0.09
Nodes (39): repairName(), clock(), dayName(), dayOf(), Empty(), kindOf(), onDay(), Question (+31 more)

### Community 1 - "package.json"
Cohesion: 0.05
Nodes (45): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+37 more)

### Community 2 - "lib/buying.ts"
Cohesion: 0.15
Nodes (18): Props, DeskProduct, Bought, Line, Good, Speed, standing(), Still (+10 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "DeskDashboard.tsx"
Cohesion: 0.17
Nodes (17): justMade, Sales, Bars(), Change(), count(), Dashboard(), late(), kinds (+9 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (25): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, Finding things, How it works (+17 more)

### Community 6 - "DeskProducts.tsx"
Cohesion: 0.14
Nodes (17): Heads(), Sort, toFinish(), lacks(), blank, Categories(), Draft, earns() (+9 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.11
Nodes (31): Buying(), Draft, Form(), cost(), count(), submit(), how(), HowPaid (+23 more)

### Community 8 - "Track.tsx"
Cohesion: 0.24
Nodes (8): statusText, Found, Journey(), next, stepsFor(), Track(), look(), Vehicle()

### Community 9 - "supabase.ts"
Cohesion: 0.16
Nodes (21): like(), openAndRecent(), searchWords(), work, Work, call(), DbError, select() (+13 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.23
Nodes (16): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+8 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.08
Nodes (50): public.order_items, public.orders, public.promo_codes, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.book_repair() (+42 more)

### Community 12 - "Note"
Cohesion: 0.14
Nodes (19): preact, send(), icons, Ask(), submit(), StockAlert(), submit(), leave() (+11 more)

### Community 13 - "Finder.tsx"
Cohesion: 0.21
Nodes (12): filler, find(), meaning(), split(), myPhone(), answers(), Finder(), load() (+4 more)

### Community 14 - "choice.ts"
Cohesion: 0.09
Nodes (39): amounts, Packed, anything, Choice, choicesOf(), madeFor(), Match, match() (+31 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.14
Nodes (25): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+17 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "ledger.spec.ts"
Cohesion: 0.06
Nodes (50): launchOptions, @axe-core/playwright, @playwright/test, headers(), arrived(), kept(), order(), Sent (+42 more)

### Community 19 - "DeskSettings.tsx"
Cohesion: 0.22
Nodes (16): Member, LedgerSettings(), Account(), Backups(), fetchOne(), count(), Details(), download() (+8 more)

### Community 20 - "staff/device.ts"
Cohesion: 0.16
Nodes (22): canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo(), env (+14 more)

### Community 21 - "values"
Cohesion: 0.07
Nodes (42): SendError, answer(), ask(), say(), Promo, stop(), About(), submit() (+34 more)

### Community 22 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226100000_buying_stock.sql"
Cohesion: 0.11
Nodes (19): public.add_payment(), public.change_stock(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying() (+11 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.08
Nodes (31): accessories, animate(), change(), apply(), arrive(), asked, Asked, first (+23 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.05
Nodes (67): RFC-8188, RFC-8292, fromBase64(), toBase64(), allowedIn(), answers, answersIn(), LedgerRow (+59 more)

### Community 28 - "DeskCheck.tsx"
Cohesion: 0.13
Nodes (26): isRef(), linkTo(), about(), areaOf(), Check(), differencesOf(), Odd, Row() (+18 more)

### Community 29 - "DeskStock.tsx"
Cohesion: 0.09
Nodes (37): sorted(), unsaved, canOpen(), isBack(), looseName(), Movement, runsLow(), ToBuyList() (+29 more)

### Community 30 - "20261224055737_baseline.sql"
Cohesion: 0.15
Nodes (13): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+5 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.11
Nodes (21): Props, points, Grouped, groupOf(), groups, Kind, onSale(), ownCategories() (+13 more)

### Community 32 - "api.ts"
Cohesion: 0.12
Nodes (36): zod, body(), clean(), endpoint(), field, Limiter, messages, clearPages() (+28 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "[slug].astro"
Cohesion: 0.08
Nodes (31): Code, Props, fits, inStock, Props, sale, Catalog, clearPagesNow() (+23 more)

### Community 36 - "desk.ts"
Cohesion: 0.14
Nodes (21): lastVisitDay(), orderSteps, repairModels, repairs, RepairSlug, repairSteps, tradeInSteps, visitTimes (+13 more)

### Community 37 - "pendulum"
Cohesion: 0.21
Nodes (10): pendulum(), paint(), release(), run(), show(), step(), still(), tick() (+2 more)

### Community 38 - "public.products"
Cohesion: 0.11
Nodes (27): public.delivery_zones, public.products, public.settings, public.price_order(), public.public_history(), products_log_stock_insert, products_log_stock_update, public.log_stock() (+19 more)

### Community 39 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 40 - "staff/ledger.ts"
Cohesion: 0.31
Nodes (9): ledgerOn(), look(), lookSoon(), product, phone, phones, POST, schema (+1 more)

### Community 41 - "public.staff_login"
Cohesion: 0.23
Nodes (8): public.admins, public.staff_login(), public.staff_login_attempts, public.staff_change_password(), public.staff_login(), public.staff_save_account(), public.staff_devices, staff_devices_admin_idx

### Community 42 - "20261226110000_ledger_requests.sql"
Cohesion: 0.08
Nodes (32): ledger_phones_order_idx, ledger_phones_product_idx, order_items_keep_ledger_phones, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones (+24 more)

### Community 43 - "Desk.tsx"
Cohesion: 0.07
Nodes (29): IconName, Again(), areas, Desk(), load(), out(), save(), start() (+21 more)

### Community 44 - "store.test.ts"
Cohesion: 0.21
Nodes (7): Asked, busyShop(), order(), pool, raw(), rpc(), setStock()

### Community 45 - "build.mjs"
Cohesion: 0.09
Nodes (20): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+12 more)

### Community 46 - "ApiError"
Cohesion: 0.15
Nodes (18): ApiError, encoder, endSession(), requireStaff(), refuse(), signingKey(), Staff, startSession() (+10 more)

### Community 48 - "TradeIn.tsx"
Cohesion: 0.10
Nodes (25): AuthConfig, submissionKey(), stored(), Booked, key, Props, Repair(), submit() (+17 more)

### Community 50 - "core.js"
Cohesion: 0.18
Nodes (16): DB, LEDGER, make(), tables, books(), cents(), day(), imei() (+8 more)

### Community 51 - "check.mjs"
Cohesion: 0.12
Nodes (11): dir, is(), jobs, missing, only, pictures, server, sizes (+3 more)

### Community 52 - "public.staff_save_product"
Cohesion: 0.22
Nodes (8): public.stock_alerts, public.staff_save_product(), public.staff_counts(), public.staff_save_product(), public.export_shop(), public.export_shop(), public.export_shop(), public.staff_save_product()

### Community 53 - "Editor"
Cohesion: 0.06
Nodes (35): vitest, fits(), Editor(), add(), at(), choose(), sizePrice(), text() (+27 more)

### Community 54 - "Handoff"
Cohesion: 0.20
Nodes (10): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 5. What failed, and why, 6. Next step, Decisions and design, Going online (+2 more)

### Community 55 - "Roadmap"
Cohesion: 0.22
Nodes (9): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+1 more)

### Community 56 - "desk-types.ts"
Cohesion: 0.13
Nodes (20): Alert, Booking, DeskCategory, DeskData, DeskZone, LedgerPhone, Message, Notice (+12 more)

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 60 - "[slug].astro"
Cohesion: 0.10
Nodes (28): Next, json(), isAvailable(), isGone(), isPreOwned(), choiceQuery(), groupName(), isPhone() (+20 more)

### Community 61 - "FitsRow.astro"
Cohesion: 0.09
Nodes (25): bagCount(), markFits(), linkFor(), listeners, model, onPhone(), setPhone(), cards (+17 more)

### Community 63 - "fit.ts"
Cohesion: 0.15
Nodes (17): curves, show(), families, familyOf(), Fit, fitsList(), fitsText(), fitUnknown() (+9 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "ledger"
Cohesion: 0.28
Nodes (13): accounts(), answer(), b64(), makePass(), readPass(), start(), http(), outside() (+5 more)

### Community 66 - "DeskLedger.tsx"
Cohesion: 0.19
Nodes (25): Staff desk, attempt(), sure(), nameOf(), nameOfPhone(), aboutPhone(), ago(), Alike (+17 more)

### Community 67 - "dataApi"
Cohesion: 0.48
Nodes (11): bad(), condition(), dataApi(), columns(), statement(), group(), name(), parts() (+3 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "pendulums"
Cohesion: 0.12
Nodes (15): font, icon(), shot(), square(), Props, curves, logo, pendulums() (+7 more)

### Community 73 - "Checkout.tsx"
Cohesion: 0.07
Nodes (40): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+32 more)

### Community 74 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 75 - "trial/package.json"
Cohesion: 0.20
Nodes (10): esbuild, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, description, name, private, scripts (+2 more)

### Community 76 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 77 - "Page.astro"
Cohesion: 0.05
Nodes (47): astro, columns, reach, { shop }, socials, whatsapp, here, lines (+39 more)

### Community 79 - "Account.tsx"
Cohesion: 0.14
Nodes (21): @supabase/auth-js, accessToken(), authClient(), ease(), Side, wave(), draw(), rest() (+13 more)

### Community 80 - "Sale.astro"
Cohesion: 0.33
Nodes (6): clock, Props, section, tick(), turn(), units

### Community 81 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 86 - "The trial copy"
Cohesion: 0.50
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "iPhone World"
Cohesion: 0.67
Nodes (3): Change the usual things, iPhone World, Run it

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `RFC-8188`, `RFC-8292`, `RFC-8291`, `RFC-8291` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 648 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `body()` connect `api.ts` to `supabase.ts`, `lib/backup.ts`, `staff/device.ts`, `desk.ts`, `staff/ledger.ts`, `ApiError`, `globals.js`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `RFC-8188`, `RFC-8292` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DeskWork.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08979591836734693 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `DeskBuying.tsx` to `DeskWork.tsx`, `DeskDashboard.tsx`, `DeskProducts.tsx`, `Track.tsx`, `Note`, `Finder.tsx`, `choice.ts`, `values`, `shop/index.astro`, `DeskCheck.tsx`, `DeskStock.tsx`, `pages/index.astro`, `[slug].astro`, `Desk.tsx`, `TradeIn.tsx`, `[slug].astro`, `DeskLedger.tsx`, `Checkout.tsx`, `Account.tsx`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05180388529139685 - nodes in this community are weakly interconnected._
- **Why does `constructor()` connect `globals.js` to `api.ts`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._