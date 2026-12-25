# Graph Report - iphone-world  (2026-12-25)

## Corpus Check
- 237 files · ~224,933 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2074 nodes · 5845 edges · 97 communities (85 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 53 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5ce821b8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- DeskWork.tsx
- package.json
- lib/buying.ts
- build-sample.mjs
- codes.ts
- How it works
- DeskProducts.tsx
- DeskBuying.tsx
- Checkout.tsx
- supabase.ts
- lib/backup.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- api/find.ts
- Finder.tsx
- choice.ts
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- staff/device.ts
- productOf
- iPhone World: notes for the developer
- db-local.sh
- 20261226100000_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- ledger-check.ts
- DeskStock.tsx
- public.orders
- pages/index.astro
- api.ts
- firebase.js
- [slug].astro
- push.ts
- pendulum
- public.products
- backup.test.ts
- staff/ledger.ts
- public.staff_login
- 20261226110000_ledger_requests.sql
- desk-types.ts
- store.test.ts
- build.mjs
- ApiError
- scan.ts
- TradeIn.tsx
- Store
- core.js
- check.mjs
- public.staff_save_product
- Editor
- Handoff
- Roadmap
- alerts.spec.ts
- Putting it online
- page.js
- [slug].astro
- FitsRow.astro
- ledger-names.ts
- early.ts
- ledger
- DeskLedger.tsx
- dataApi
- gateway.mjs
- pendulums
- ref_node_fs
- public.price_order
- barcode.ts
- bag.ts
- Linking the shop with the money ledger
- trial/package.json
- build-preview.mjs
- Page.astro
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
- buying.spec.ts
- client/count.ts
- DeskLabels.tsx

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
- `Buy stock, not money out` --references--> `requestsFor()`  [INFERRED]
  docs/ledger-link.md → src/lib/firestore.ts
- `Sales and payments in the ledger` --references--> `tell()`  [INFERRED]
  docs/how-it-works.md → src/lib/ledger.ts

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`

## Communities (97 total, 12 thin omitted)

### Community 0 - "DeskWork.tsx"
Cohesion: 0.06
Nodes (58): Staff desk, answer(), ask(), attempt(), clock(), dayName(), dayOf(), kindOf() (+50 more)

### Community 1 - "package.json"
Cohesion: 0.05
Nodes (47): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, uqr@0.1.3 (+39 more)

### Community 2 - "lib/buying.ts"
Cohesion: 0.20
Nodes (12): Bought, Good, Speed, standing(), Still, ToBuy, toBuy(), Wait (+4 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "codes.ts"
Cohesion: 0.10
Nodes (22): vitest, notFound(), scanned(), Codes(), add(), typed(), enter(), pick() (+14 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (25): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, Finding things, How it works (+17 more)

### Community 6 - "DeskProducts.tsx"
Cohesion: 0.11
Nodes (23): FindBox(), Heads(), sorted(), toFinish(), lacks(), blank, Categories(), change() (+15 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.09
Nodes (40): Empty(), Buying(), Draft, how(), HowPaid, isLate(), Item, Line (+32 more)

### Community 8 - "Checkout.tsx"
Cohesion: 0.08
Nodes (30): preact, IconName, icons, lastVisitDay(), orderSteps, repairModels, repairName(), RepairSlug (+22 more)

### Community 9 - "supabase.ts"
Cohesion: 0.24
Nodes (16): like(), openAndRecent(), searchWords(), work, Work, requireStaff(), refuse(), select() (+8 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.15
Nodes (21): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+13 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.10
Nodes (32): notifications_due_idx, orders_user_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference(), public.notifications, public.repair_bookings (+24 more)

### Community 12 - "api/find.ts"
Cohesion: 0.13
Nodes (22): astro, Next, json(), getCatalog(), isAvailable(), isGone(), isPreOwned(), groupName() (+14 more)

### Community 13 - "Finder.tsx"
Cohesion: 0.24
Nodes (10): filler, find(), meaning(), split(), answers(), Finder(), load(), submit() (+2 more)

### Community 14 - "choice.ts"
Cohesion: 0.10
Nodes (36): setPhone(), amounts, Guide(), Packed, anything, Choice, choiceQuery(), choicesOf() (+28 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.14
Nodes (26): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+18 more)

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
Cohesion: 0.13
Nodes (32): canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo(), deliverNotifications() (+24 more)

### Community 21 - "productOf"
Cohesion: 0.38
Nodes (5): submit(), productOf(), number(), optional(), whole()

### Community 22 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226100000_buying_stock.sql"
Cohesion: 0.16
Nodes (18): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.suppliers (+10 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.07
Nodes (36): madeFor(), suits(), accessories, animate(), change(), apply(), arrive(), asked (+28 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.09
Nodes (44): Sales and payments in the ledger, Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn() (+36 more)

### Community 28 - "ledger-check.ts"
Cohesion: 0.15
Nodes (13): Difference, differences(), Goods, LedgerRequest, live, Phone, Side, Unsent (+5 more)

### Community 29 - "DeskStock.tsx"
Cohesion: 0.06
Nodes (61): Props, Sort, DeskProduct, find(), isBack(), looseName(), Movement, nameOf() (+53 more)

### Community 30 - "public.orders"
Cohesion: 0.14
Nodes (23): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, promo_codes_code_idx, public.banners, public.categories (+15 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.10
Nodes (26): Props, points, repairs, Grouped, groupOf(), groups, isAccessory(), Kind (+18 more)

### Community 32 - "api.ts"
Cohesion: 0.11
Nodes (37): zod, body(), clean(), endpoint(), field, Limiter, messages, forgetCatalog() (+29 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "[slug].astro"
Cohesion: 0.12
Nodes (22): Props, Props, Catalog, clearPagesNow(), complete(), example, load(), small() (+14 more)

### Community 36 - "push.ts"
Cohesion: 0.13
Nodes (20): RFC-8292, fromBase64(), toBase64(), saysOf(), Alert, alertOf(), Answer, areas (+12 more)

### Community 37 - "pendulum"
Cohesion: 0.21
Nodes (10): pendulum(), paint(), release(), run(), show(), step(), still(), tick() (+2 more)

### Community 38 - "public.products"
Cohesion: 0.12
Nodes (26): products_active_idx, products_category_idx, products_slug_idx, public.products, public.stock_alerts, public.log_stock(), public.staff_move_stock(), public.stock_movements (+18 more)

### Community 39 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 40 - "staff/ledger.ts"
Cohesion: 0.16
Nodes (18): clearPages(), ledgerOn(), look(), lookSoon(), requireOwner(), change, cost, day (+10 more)

### Community 41 - "public.staff_login"
Cohesion: 0.15
Nodes (12): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.staff_change_password(), public.staff_customers(), public.staff_login() (+4 more)

### Community 42 - "20261226110000_ledger_requests.sql"
Cohesion: 0.09
Nodes (32): ledger_phones_order_idx, ledger_phones_product_idx, order_items_keep_ledger_phones, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones (+24 more)

### Community 43 - "desk-types.ts"
Cohesion: 0.06
Nodes (59): Again(), areas, Desk(), start(), dock, go(), Mark(), menuParts (+51 more)

### Community 44 - "store.test.ts"
Cohesion: 0.21
Nodes (7): Asked, busyShop(), order(), pool, raw(), rpc(), setStock()

### Community 45 - "build.mjs"
Cohesion: 0.09
Nodes (20): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+12 more)

### Community 46 - "ApiError"
Cohesion: 0.17
Nodes (15): ApiError, encoder, endSession(), signingKey(), Staff, staffSecret(), startSession(), POST (+7 more)

### Community 47 - "scan.ts"
Cohesion: 0.14
Nodes (17): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+9 more)

### Community 48 - "TradeIn.tsx"
Cohesion: 0.13
Nodes (16): Buy(), choose(), showColor(), key, label(), TradeIn(), submit(), useCount() (+8 more)

### Community 50 - "core.js"
Cohesion: 0.18
Nodes (16): DB, LEDGER, make(), tables, books(), cents(), day(), imei() (+8 more)

### Community 51 - "check.mjs"
Cohesion: 0.12
Nodes (11): dir, is(), jobs, missing, only, pictures, server, sizes (+3 more)

### Community 52 - "public.staff_save_product"
Cohesion: 0.16
Nodes (10): public.staff_counts(), public.export_shop(), public.export_shop(), public.export_shop(), product_codes_product, products_code_key, products_short_code, public.product_codes (+2 more)

### Community 53 - "Editor"
Cohesion: 0.12
Nodes (14): Alike, fits(), Editor(), at(), choose(), sizePrice(), text(), flip() (+6 more)

### Community 54 - "Handoff"
Cohesion: 0.17
Nodes (11): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 5. What failed, and why, 6. Next step, Code, Decisions and design (+3 more)

### Community 55 - "Roadmap"
Cohesion: 0.22
Nodes (9): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+1 more)

### Community 56 - "alerts.spec.ts"
Cohesion: 0.15
Nodes (10): RFC-8188, arrived(), Sent, titles(), newDevice(), newKey(), TestDevice, unlock() (+2 more)

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 60 - "[slug].astro"
Cohesion: 0.07
Nodes (35): fits, inStock, Props, sale, conditionLabel(), families, familyOf(), Fit (+27 more)

### Community 61 - "FitsRow.astro"
Cohesion: 0.12
Nodes (19): markFits(), listeners, model, myPhone(), onPhone(), cards, first, perModel (+11 more)

### Community 63 - "ledger-names.ts"
Cohesion: 0.18
Nodes (13): alike, colourName(), known, Named, shades, short(), sizeName(), Typed (+5 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "ledger"
Cohesion: 0.28
Nodes (13): accounts(), answer(), b64(), makePass(), readPass(), start(), http(), outside() (+5 more)

### Community 66 - "DeskLedger.tsx"
Cohesion: 0.12
Nodes (33): LedgerPhone, about(), areaOf(), nameOfPhone(), Odd, Row(), act(), button() (+25 more)

### Community 67 - "dataApi"
Cohesion: 0.48
Nodes (11): bad(), condition(), dataApi(), columns(), statement(), group(), name(), parts() (+3 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.24
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "pendulums"
Cohesion: 0.12
Nodes (15): font, icon(), shot(), square(), Props, curves, logo, pendulums() (+7 more)

### Community 71 - "public.price_order"
Cohesion: 0.23
Nodes (10): public.delivery_zones, public.settings, public.order_receipt(), public.price_order(), public.public_history(), public.price_order(), public.end_sale(), public.staff_set_sale() (+2 more)

### Community 72 - "barcode.ts"
Cohesion: 0.18
Nodes (8): drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf(), R, side

### Community 73 - "bag.ts"
Cohesion: 0.20
Nodes (12): addToBag(), clearBag(), lineKey(), lines, listeners, onBag(), save(), setQty() (+4 more)

### Community 74 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 75 - "trial/package.json"
Cohesion: 0.20
Nodes (10): esbuild, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, description, name, private, scripts (+2 more)

### Community 76 - "build-preview.mjs"
Cohesion: 0.20
Nodes (5): names, out, pages, sample, server

### Community 77 - "Page.astro"
Cohesion: 0.06
Nodes (40): AuthConfig, columns, reach, { shop }, socials, whatsapp, here, lines (+32 more)

### Community 78 - "Header.astro"
Cohesion: 0.20
Nodes (10): bagCount(), linkFor(), counts, links, mine, nav, previous, row (+2 more)

### Community 79 - "Note"
Cohesion: 0.07
Nodes (59): @supabase/auth-js, accessToken(), authClient(), send(), SendError, Account(), Activity, Door() (+51 more)

### Community 80 - "Sale.astro"
Cohesion: 0.33
Nodes (6): clock, Props, section, tick(), turn(), units

### Community 81 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 82 - "scan.spec.ts"
Cohesion: 0.20
Nodes (5): launchOptions, @playwright/test, signIn(), wide, areas

### Community 83 - "phoneNumber"
Cohesion: 0.20
Nodes (8): order(), bag, asOwner(), newProduct(), phoneNumber(), accessories(), buy(), deliver()

### Community 84 - "Checkout"
Cohesion: 0.27
Nodes (9): bagLines(), Checkout(), answerFor(), isAsked(), refresh(), unitOf(), linkOf(), nameOf() (+1 more)

### Community 86 - "The trial copy"
Cohesion: 0.50
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "iPhone World"
Cohesion: 0.67
Nodes (3): Change the usual things, iPhone World, Run it

### Community 91 - "submissionKey"
Cohesion: 0.31
Nodes (6): submissionKey(), stored(), load(), out(), save(), typed()

### Community 92 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 93 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 95 - "client/count.ts"
Cohesion: 0.53
Nodes (5): count(), countOnce(), countSearch(), Event, watchChat()

### Community 96 - "DeskLabels.tsx"
Cohesion: 0.83
Nodes (3): qrCode(), DeskLabels(), labelLink()

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292`, `RFC-8291`, `RFC-8188` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 672 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `preact` connect `Checkout.tsx` to `DeskWork.tsx`, `package.json`, `DeskProducts.tsx`, `DeskBuying.tsx`, `Finder.tsx`, `choice.ts`, `DeskAlerts.tsx`, `DeskStock.tsx`, `desk-types.ts`, `TradeIn.tsx`, `DeskLedger.tsx`, `pendulums`, `Note`, `Truck.tsx`, `DeskLabels.tsx`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DeskWork.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05754527162977867 - nodes in this community are weakly interconnected._
- **Why does `body()` connect `api.ts` to `supabase.ts`, `lib/backup.ts`, `staff/device.ts`, `staff/ledger.ts`, `ApiError`, `globals.js`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.050170068027210885 - nodes in this community are weakly interconnected._
- **Why does `constructor()` connect `globals.js` to `api.ts`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._