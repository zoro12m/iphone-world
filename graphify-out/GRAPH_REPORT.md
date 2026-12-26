# Graph Report - iphone-world  (2026-12-26)

## Corpus Check
- 238 files · ~225,929 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2092 nodes · 5852 edges · 100 communities (88 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 52 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2ea30494`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- money
- package.json
- lib/buying.ts
- build-sample.mjs
- codes.ts
- How it works
- DeskProducts.tsx
- DeskBuying.tsx
- Repair.tsx
- supabase.ts
- lib/backup.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- catalog.ts
- Finder.tsx
- choice.ts
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- staff/device.ts
- DeskDashboard.tsx
- iPhone World: notes for the developer
- db-local.sh
- 20261226100000_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- ledger-check.ts
- DeskStock.tsx
- desk-types.ts
- pages/index.astro
- api.ts
- firebase.js
- photos.ts
- push.ts
- pendulum
- public.products
- public.ledger_phones
- Page.astro
- public.staff_login
- 20261226110000_ledger_requests.sql
- Desk.tsx
- store.test.ts
- build.mjs
- Checkout.tsx
- scan.ts
- trade-in.ts
- Store
- core.js
- check.mjs
- public.export_shop
- Editor
- Handoff
- Roadmap
- alerts.spec.ts
- Putting it online
- page.js
- [slug].astro
- ProductCard.astro
- firestore.ts
- early.ts
- ledger
- useSubmit
- dataApi
- gateway.mjs
- pendulums
- ref_node_fs
- 20261224055737_baseline.sql
- dependencies
- bag.ts
- Linking the shop with the money ledger
- trial/package.json
- build-preview.mjs
- Icon.astro
- Header.astro
- Note
- Sale.astro
- globals.js
- scan.spec.ts
- phoneNumber
- Checkout
- The trial copy
- iPhone World
- cloudflare.js
- submissionKey
- Truck.tsx
- wave
- myPhone
- scripts
- DeskLabels.tsx
- fromBase64
- public.export_shop
- tell

## God Nodes (most connected - your core abstractions)
1. `money()` - 80 edges
2. `Note()` - 65 edges
3. `useSubmit()` - 58 edges
4. `public.products` - 50 edges
5. `public.orders` - 39 edges
6. `body()` - 38 edges
7. `send()` - 37 edges
8. `Field()` - 37 edges
9. `SendError` - 36 edges
10. `rpc()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `Phones of the ledger` --references--> `isGone()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Staff desk` --references--> `go()`  [INFERRED]
  docs/how-it-works.md → src/islands/Desk.tsx
- `Buy stock, not money out` --references--> `requestsFor()`  [INFERRED]
  docs/ledger-link.md → src/lib/firestore.ts

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`

## Communities (100 total, 12 thin omitted)

### Community 0 - "money"
Cohesion: 0.07
Nodes (47): preact, orderSteps, repairName(), RepairSlug, repairSteps, statusText, tradeInSteps, visitTimes (+39 more)

### Community 1 - "package.json"
Cohesion: 0.11
Nodes (22): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, cf@^1.4.0, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1 (+14 more)

### Community 2 - "lib/buying.ts"
Cohesion: 0.17
Nodes (16): Props, Bought, Good, Speed, standing(), Still, ToBuy, toBuy() (+8 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "codes.ts"
Cohesion: 0.11
Nodes (20): notFound(), scanned(), Codes(), add(), typed(), enter(), pick(), Barcode (+12 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (26): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, Finding things, How it works (+18 more)

### Community 6 - "DeskProducts.tsx"
Cohesion: 0.08
Nodes (33): SendError, FindBox(), Heads(), sorted(), unsaved, toFinish(), Quick(), submit() (+25 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.11
Nodes (34): dayName(), dayOf(), Empty(), onDay(), Buying(), Draft, how(), HowPaid (+26 more)

### Community 8 - "Repair.tsx"
Cohesion: 0.13
Nodes (16): @supabase/auth-js, accessToken(), authClient(), submissionKey(), stored(), load(), out(), Booked (+8 more)

### Community 9 - "supabase.ts"
Cohesion: 0.10
Nodes (39): like(), openAndRecent(), searchWords(), work, Work, encoder, endSession(), requireOwner() (+31 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.15
Nodes (18): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+10 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.08
Nodes (48): public.order_items, public.orders, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.book_repair(), public.claim_notifications() (+40 more)

### Community 12 - "catalog.ts"
Cohesion: 0.10
Nodes (28): astro, repairs, clearPages(), clearPagesNow(), complete(), example, forgetCatalog(), getCatalog() (+20 more)

### Community 13 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 14 - "choice.ts"
Cohesion: 0.10
Nodes (33): amounts, Packed, anything, Choice, choicesOf(), Match, pack(), Sold (+25 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.19
Nodes (14): Alerts, alertsHere(), AlertState, can(), current(), installed(), isApple(), sameKey() (+6 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.19
Nodes (13): @axe-core/playwright, addPhone(), addToBag(), cards(), choose(), fillCheckout(), owner, rest (+5 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.13
Nodes (20): headers(), kept(), Asked, asked(), decide(), desk(), everything, has() (+12 more)

### Community 20 - "staff/device.ts"
Cohesion: 0.12
Nodes (33): canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo(), deliverNotifications() (+25 more)

### Community 21 - "DeskDashboard.tsx"
Cohesion: 0.08
Nodes (47): Tabs(), when(), isBack(), isRef(), linkTo(), runsLow(), waited(), about() (+39 more)

### Community 22 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226100000_buying_stock.sql"
Cohesion: 0.15
Nodes (18): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.suppliers (+10 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.07
Nodes (42): isGone(), isPreOwned(), madeFor(), match(), suits(), groupName(), GET(), accessories (+34 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.14
Nodes (32): ask(), current(), explain(), google(), home(), LedgerError, ledgerOn(), ledgerState() (+24 more)

### Community 28 - "ledger-check.ts"
Cohesion: 0.15
Nodes (13): Difference, differences(), Goods, LedgerRequest, live, Phone, Side, Unsent (+5 more)

### Community 29 - "DeskStock.tsx"
Cohesion: 0.07
Nodes (56): StockAlert(), Sort, canOpen(), DeskProduct, find(), Go, looseName(), Movement (+48 more)

### Community 30 - "desk-types.ts"
Cohesion: 0.09
Nodes (25): clock(), Question, Alert, Area, Booking, closed, DeskCategory, DeskData (+17 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.12
Nodes (19): Props, points, Next, isAvailable(), choiceQuery(), groups, isPhone(), catalog (+11 more)

### Community 32 - "api.ts"
Cohesion: 0.11
Nodes (35): zod, lastVisitDay(), ApiError, body(), clean(), endpoint(), field, json() (+27 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "photos.ts"
Cohesion: 0.23
Nodes (8): small(), srcset(), byModel, LibraryPhoto, photoCredits(), ProductImage, photos, dress()

### Community 36 - "push.ts"
Cohesion: 0.15
Nodes (14): RFC-8292, Alert, alertOf(), Answer, areas, curve, derive(), join() (+6 more)

### Community 37 - "pendulum"
Cohesion: 0.21
Nodes (10): pendulum(), paint(), release(), run(), show(), step(), still(), tick() (+2 more)

### Community 38 - "public.products"
Cohesion: 0.11
Nodes (25): public.products, public.stock_alerts, public.log_stock(), public.staff_move_stock(), public.stock_movements, stock_movements_product_idx, public.change_stock(), public.log_stock() (+17 more)

### Community 39 - "public.ledger_phones"
Cohesion: 0.12
Nodes (15): ledger_phones_order_idx, ledger_phones_product_idx, order_items_keep_ledger_phones, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones (+7 more)

### Community 40 - "Page.astro"
Cohesion: 0.15
Nodes (7): canonical, Props, share, pageCache, publicAuth(), ideas, steps

### Community 41 - "public.staff_login"
Cohesion: 0.20
Nodes (9): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.staff_change_password(), public.staff_login(), public.staff_save_account() (+1 more)

### Community 42 - "20261226110000_ledger_requests.sql"
Cohesion: 0.11
Nodes (21): ledger_requests_new_idx, ledger_requests_open_idx, ledger_requests_order_idx, ledger_requests_payment_idx, ledger_requests_phone_idx, ledger_requests_repair_idx, ledger_requests_sale_idx, orders_ask_ledger (+13 more)

### Community 43 - "Desk.tsx"
Cohesion: 0.08
Nodes (33): deviceName(), thisDevice(), turnOff(), IconName, Again(), areas, Desk(), leave() (+25 more)

### Community 44 - "store.test.ts"
Cohesion: 0.19
Nodes (7): Asked, busyShop(), order(), pool, raw(), rpc(), setStock()

### Community 45 - "build.mjs"
Cohesion: 0.09
Nodes (20): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+12 more)

### Community 46 - "Checkout.tsx"
Cohesion: 0.22
Nodes (13): AuthConfig, Shop, Extra, key, Props, bagTerms(), productTerms(), repairTerms() (+5 more)

### Community 47 - "scan.ts"
Cohesion: 0.14
Nodes (17): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+9 more)

### Community 48 - "trade-in.ts"
Cohesion: 0.25
Nodes (7): batteries, batteryFactor, brokenValue(), Condition, conditions, estimate(), Value

### Community 50 - "core.js"
Cohesion: 0.18
Nodes (16): DB, LEDGER, make(), tables, books(), cents(), day(), imei() (+8 more)

### Community 51 - "check.mjs"
Cohesion: 0.08
Nodes (20): wide, drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf(), R (+12 more)

### Community 52 - "public.export_shop"
Cohesion: 0.32
Nodes (4): public.export_shop(), public.export_shop(), public.staff_devices, staff_devices_admin_idx

### Community 53 - "Editor"
Cohesion: 0.06
Nodes (43): vitest, Alike, alike(), fits(), sameProduct(), Editor(), add(), at() (+35 more)

### Community 54 - "Handoff"
Cohesion: 0.15
Nodes (12): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 5. What failed, and why, 6. Next step, Code, Database (+4 more)

### Community 55 - "Roadmap"
Cohesion: 0.22
Nodes (9): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+1 more)

### Community 56 - "alerts.spec.ts"
Cohesion: 0.25
Nodes (7): RFC-8188, newDevice(), newKey(), TestDevice, unlock(), example, RFC-8291

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 60 - "[slug].astro"
Cohesion: 0.09
Nodes (24): conditionLabel(), fitUnknown(), Known, otherSpecs(), ProofLabel, proofLabels, proofOf(), proofValue() (+16 more)

### Community 61 - "ProductCard.astro"
Cohesion: 0.08
Nodes (36): cards, first, perModel, places, Props, rank(), ranked, rest (+28 more)

### Community 63 - "firestore.ts"
Cohesion: 0.22
Nodes (12): allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields(), plainValue(), text() (+4 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "ledger"
Cohesion: 0.28
Nodes (13): accounts(), answer(), b64(), makePass(), readPass(), start(), http(), outside() (+5 more)

### Community 66 - "useSubmit"
Cohesion: 0.10
Nodes (41): Staff desk, answer(), ask(), attempt(), say(), sure(), Promo, About() (+33 more)

### Community 67 - "dataApi"
Cohesion: 0.48
Nodes (11): bad(), condition(), dataApi(), columns(), statement(), group(), name(), parts() (+3 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "pendulums"
Cohesion: 0.12
Nodes (15): font, icon(), shot(), square(), Props, curves, logo, pendulums() (+7 more)

### Community 71 - "20261224055737_baseline.sql"
Cohesion: 0.11
Nodes (23): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+15 more)

### Community 72 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, uqr@0.1.3 (+5 more)

### Community 73 - "bag.ts"
Cohesion: 0.15
Nodes (14): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+6 more)

### Community 74 - "Linking the shop with the money ledger"
Cohesion: 0.18
Nodes (10): Buy stock, not money out, Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for (+2 more)

### Community 75 - "trial/package.json"
Cohesion: 0.20
Nodes (10): esbuild, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, description, name, private, scripts (+2 more)

### Community 76 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 77 - "Icon.astro"
Cohesion: 0.09
Nodes (20): columns, reach, { shop }, socials, whatsapp, here, lines, Props (+12 more)

### Community 78 - "Header.astro"
Cohesion: 0.20
Nodes (10): bagCount(), linkFor(), counts, links, mine, nav, previous, row (+2 more)

### Community 79 - "Note"
Cohesion: 0.07
Nodes (46): send(), Account(), Activity, Door(), flip(), submit(), explain(), Home() (+38 more)

### Community 80 - "Sale.astro"
Cohesion: 0.33
Nodes (6): clock, Props, section, tick(), turn(), units

### Community 81 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 82 - "scan.spec.ts"
Cohesion: 0.15
Nodes (6): launchOptions, @playwright/test, inDays(), purchase(), signIn(), areas

### Community 83 - "phoneNumber"
Cohesion: 0.13
Nodes (11): arrived(), order(), Sent, titles(), bag, asOwner(), newProduct(), phoneNumber() (+3 more)

### Community 84 - "Checkout"
Cohesion: 0.17
Nodes (14): Checkout(), answerFor(), isAsked(), refresh(), submit(), unitOf(), Goes(), linkOf() (+6 more)

### Community 86 - "The trial copy"
Cohesion: 0.50
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "iPhone World"
Cohesion: 0.67
Nodes (3): Change the usual things, iPhone World, Run it

### Community 91 - "submissionKey"
Cohesion: 0.60
Nodes (4): load(), out(), save(), typed()

### Community 92 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 93 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 94 - "myPhone"
Cohesion: 0.23
Nodes (9): markFits(), listeners, model, myPhone(), onPhone(), setPhone(), curves, show() (+1 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 96 - "DeskLabels.tsx"
Cohesion: 0.83
Nodes (3): qrCode(), DeskLabels(), labelLink()

### Community 97 - "fromBase64"
Cohesion: 0.35
Nodes (8): fromBase64(), toBase64(), keyFrom(), lockText(), unlockText(), openKey(), passFor(), pairOf()

### Community 99 - "tell"
Cohesion: 0.67
Nodes (5): firestore(), inside(), tell(), commit(), send()

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292`, `RFC-8291`, `RFC-8188` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 689 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `body()` connect `api.ts` to `supabase.ts`, `lib/backup.ts`, `catalog.ts`, `staff/device.ts`, `lib/ledger.ts`, `globals.js`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `money` be split into smaller, more focused modules?**
  _Cohesion score 0.06715063520871144 - nodes in this community are weakly interconnected._
- **Why does `constructor()` connect `globals.js` to `api.ts`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11067193675889328 - nodes in this community are weakly interconnected._
- **Why does `preact` connect `money` to `package.json`, `DeskProducts.tsx`, `DeskBuying.tsx`, `Repair.tsx`, `Finder.tsx`, `choice.ts`, `DeskDashboard.tsx`, `DeskStock.tsx`, `desk-types.ts`, `Desk.tsx`, `Checkout.tsx`, `useSubmit`, `pendulums`, `dependencies`, `Note`, `Truck.tsx`, `DeskLabels.tsx`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._