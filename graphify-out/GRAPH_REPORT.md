# Graph Report - iphone-world  (2026-12-26)

## Corpus Check
- 246 files · ~234,575 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2165 nodes · 6104 edges · 95 communities (83 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 62 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1a78d331`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- desk-types.ts
- package.json
- Checkout
- build-sample.mjs
- DeskProducts.tsx
- How it works
- DeskLedger.tsx
- DeskBuying.tsx
- desk-parts.tsx
- supabase.ts
- staff.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- catalog.ts
- DeskStock.tsx
- choice.ts
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- staff/device.ts
- Desk.tsx
- iPhone World: notes for the developer
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- push.ts
- DeskScan.tsx
- Finder.tsx
- DeskPaper.tsx
- pages/index.astro
- api.ts
- firebase.js
- money.ts
- money
- NewOrder
- public.products
- package.json
- wave
- public.staff_login
- 20261226060720_ledger_requests.sql
- client/count.ts
- store.test.ts
- build.mjs
- Repair.tsx
- @astrojs/cloudflare
- ledger-check.ts
- Store
- core.js
- check.mjs
- public.staff_save_product
- DeskProducts.tsx
- Handoff
- Roadmap
- pieces.ts
- launch.md
- Putting it online
- page.js
- [slug].astro
- FitsRow.astro
- photos.ts
- early.ts
- ledger
- SendError
- dataApi
- gateway.mjs
- pendulums
- cloudflare.config.ts
- public.orders
- dependencies
- Linking the shop with the money ledger
- firestore.ts
- trial/package.json
- build-preview.mjs
- config/shop.ts
- backup.test.ts
- Note
- globals.js
- buying.spec.ts
- alerts.spec.ts
- bag.ts
- The trial copy
- Checkout.tsx
- cloudflare.js
- Truck.tsx
- submissionKey
- scripts
- public.save_codes

## God Nodes (most connected - your core abstractions)
1. `money()` - 78 edges
2. `Note()` - 65 edges
3. `useSubmit()` - 58 edges
4. `public.products` - 50 edges
5. `SendError` - 39 edges
6. `public.orders` - 39 edges
7. `body()` - 38 edges
8. `send()` - 37 edges
9. `Field()` - 37 edges
10. `Form()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `Phones of the ledger` --references--> `isGone()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Code` --references--> `shopDay()`  [INFERRED]
  handoff.md → src/lib/day.ts

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`
- 3-file cycle: `src/islands/Desk.tsx -> src/islands/DeskWork.tsx -> src/islands/DeskPaper.tsx -> src/islands/Desk.tsx`

## Communities (95 total, 12 thin omitted)

### Community 0 - "desk-types.ts"
Cohesion: 0.09
Nodes (21): Alert, Customer, DeskCategory, DeskZone, Go, justMade, LedgerPhone, Member (+13 more)

### Community 1 - "package.json"
Cohesion: 0.17
Nodes (12): devDependencies, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3, vitest@^5.1.2 (+4 more)

### Community 2 - "Checkout"
Cohesion: 0.19
Nodes (12): Checkout(), answerFor(), isAsked(), refresh(), unitOf(), Goes(), linkOf(), nameOf() (+4 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "DeskProducts.tsx"
Cohesion: 0.11
Nodes (23): Heads(), sorted(), runsLow(), needPrice, Categories(), change(), Draft, earns() (+15 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (26): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, Finding things, How it works (+18 more)

### Community 6 - "DeskLedger.tsx"
Cohesion: 0.11
Nodes (33): nameOf(), aboutPhone(), ago(), Alike, alike(), Doors, FromLedger(), hasWords() (+25 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.08
Nodes (39): dayName(), onDay(), Part, Screen, Buying(), Draft, Form(), cost() (+31 more)

### Community 8 - "desk-parts.tsx"
Cohesion: 0.11
Nodes (32): Staff desk, answer(), ask(), attempt(), clock(), dayOf(), kindOf(), Question (+24 more)

### Community 9 - "supabase.ts"
Cohesion: 0.15
Nodes (24): clearPages(), like(), openAndRecent(), searchWords(), work, Work, requireStaff(), refuse() (+16 more)

### Community 10 - "staff.ts"
Cohesion: 0.12
Nodes (25): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+17 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.07
Nodes (30): notifications_due_idx, order_items_product_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference(), public.repair_bookings, public.repair_prices (+22 more)

### Community 12 - "catalog.ts"
Cohesion: 0.07
Nodes (28): astro, Props, help, canonical, Props, share, complete(), example (+20 more)

### Community 13 - "DeskStock.tsx"
Cohesion: 0.11
Nodes (27): FindBox(), looseName(), readPick(), Book(), cols, download(), keyOf(), Move() (+19 more)

### Community 14 - "choice.ts"
Cohesion: 0.09
Nodes (39): Props, amounts, Guide(), Packed, Next, anything, Choice, choiceQuery() (+31 more)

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
Cohesion: 0.12
Nodes (23): headers(), kept(), Asked, asked(), decide(), desk(), everything, has() (+15 more)

### Community 20 - "staff/device.ts"
Cohesion: 0.09
Nodes (37): lastVisitDay(), repairs, clearPagesNow(), ledgerOn(), LedgerState, look(), lookSoon(), call() (+29 more)

### Community 21 - "Desk.tsx"
Cohesion: 0.09
Nodes (40): repairName(), Again(), areas, Desk(), load(), out(), save(), start() (+32 more)

### Community 22 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.15
Nodes (18): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.suppliers (+10 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.06
Nodes (44): Part, Props, madeFor(), suits(), accessories, animate(), change(), apply() (+36 more)

### Community 26 - "push.ts"
Cohesion: 0.07
Nodes (46): RFC-8188, RFC-8292, [file], fromBase64(), toBase64(), canWriteTo(), forget(), Listening (+38 more)

### Community 28 - "DeskScan.tsx"
Cohesion: 0.07
Nodes (42): zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds, Picture (+34 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.24
Nodes (10): filler, find(), meaning(), split(), answers(), Finder(), load(), submit() (+2 more)

### Community 30 - "DeskPaper.tsx"
Cohesion: 0.20
Nodes (16): Booking, Order, Person, Trade, day(), ended(), Foot(), Head() (+8 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.07
Nodes (41): points, toFinish(), lacks(), families, familyOf(), fitsList(), fitsText(), Fit (+33 more)

### Community 32 - "api.ts"
Cohesion: 0.10
Nodes (42): zod, ApiError, body(), clean(), endpoint(), field, Limiter, messages (+34 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "money.ts"
Cohesion: 0.22
Nodes (15): json(), isAvailable(), isGone(), isPreOwned(), groupName(), cents, lowestPrice(), priceLabel() (+7 more)

### Community 36 - "money"
Cohesion: 0.08
Nodes (51): Empty(), Status(), Tabs(), when(), Area, statusName(), waited(), Suppliers() (+43 more)

### Community 37 - "NewOrder"
Cohesion: 0.24
Nodes (11): choicesOf(), keyOf(), NewOrder(), add(), filled(), leave(), submit(), Picker() (+3 more)

### Community 38 - "public.products"
Cohesion: 0.07
Nodes (34): products_active_idx, products_category_idx, products_slug_idx, public.delivery_zones, public.products, public.settings, public.order_receipt(), public.price_order() (+26 more)

### Community 39 - "package.json"
Cohesion: 0.22
Nodes (8): @astrojs/check@^0.9.12, engines, node, name, private, type, version, @astrojs/check

### Community 40 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 41 - "public.staff_login"
Cohesion: 0.23
Nodes (8): public.admins, public.staff_login(), public.staff_login_attempts, public.staff_change_password(), public.staff_login(), public.staff_save_account(), public.staff_devices, staff_devices_admin_idx

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.08
Nodes (32): ledger_phones_order_idx, ledger_phones_product_idx, order_items_keep_ledger_phones, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones (+24 more)

### Community 43 - "client/count.ts"
Cohesion: 0.53
Nodes (5): count(), countOnce(), countSearch(), Event, watchChat()

### Community 44 - "store.test.ts"
Cohesion: 0.19
Nodes (7): Asked, busyShop(), order(), pool, raw(), rpc(), setStock()

### Community 45 - "build.mjs"
Cohesion: 0.09
Nodes (20): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+12 more)

### Community 46 - "Repair.tsx"
Cohesion: 0.06
Nodes (35): AuthConfig, Props, IconName, icons, orderSteps, repairModels, RepairSlug, repairSteps (+27 more)

### Community 47 - "@astrojs/cloudflare"
Cohesion: 0.40
Nodes (4): @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @astrojs/cloudflare, @astrojs/preact

### Community 48 - "ledger-check.ts"
Cohesion: 0.15
Nodes (13): Difference, differences(), Goods, LedgerRequest, live, Phone, Side, Unsent (+5 more)

### Community 50 - "core.js"
Cohesion: 0.18
Nodes (16): DB, LEDGER, make(), tables, books(), cents(), day(), imei() (+8 more)

### Community 51 - "check.mjs"
Cohesion: 0.08
Nodes (20): wide, drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf(), R (+12 more)

### Community 52 - "public.staff_save_product"
Cohesion: 0.11
Nodes (7): public.stock_alerts, public.staff_save_product(), public.staff_save_product(), public.export_shop(), public.export_shop(), public.staff_save_product(), public.staff_save_product()

### Community 53 - "DeskProducts.tsx"
Cohesion: 0.08
Nodes (30): vitest, fits(), Editor(), at(), choose(), leave(), sizePrice(), text() (+22 more)

### Community 54 - "Handoff"
Cohesion: 0.15
Nodes (12): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 5. What failed, and why, 6. Next step, Code, Database (+4 more)

### Community 55 - "Roadmap"
Cohesion: 0.22
Nodes (9): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+1 more)

### Community 56 - "pieces.ts"
Cohesion: 0.16
Nodes (18): Props, DeskProduct, Bought, Line, Good, Speed, standing(), Still (+10 more)

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 60 - "[slug].astro"
Cohesion: 0.06
Nodes (38): Props, fits, inStock, Props, sale, clock, Props, section (+30 more)

### Community 61 - "FitsRow.astro"
Cohesion: 0.07
Nodes (35): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), setPhone() (+27 more)

### Community 63 - "photos.ts"
Cohesion: 0.22
Nodes (12): ours(), SMALL, small(), srcset(), byModel, LibraryPhoto, photoCredits(), photosFor() (+4 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "ledger"
Cohesion: 0.28
Nodes (13): accounts(), answer(), b64(), makePass(), readPass(), start(), http(), outside() (+5 more)

### Community 66 - "SendError"
Cohesion: 0.10
Nodes (26): @supabase/auth-js, accessToken(), authClient(), SendError, Account(), Activity, Door(), flip() (+18 more)

### Community 67 - "dataApi"
Cohesion: 0.48
Nodes (11): bad(), condition(), dataApi(), columns(), statement(), group(), name(), parts() (+3 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "pendulums"
Cohesion: 0.12
Nodes (15): font, icon(), shot(), square(), Props, curves, logo, pendulums() (+7 more)

### Community 71 - "public.orders"
Cohesion: 0.11
Nodes (28): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, promo_codes_code_idx, public.banners, public.categories (+20 more)

### Community 72 - "dependencies"
Cohesion: 0.20
Nodes (10): dependencies, astro@^7.5.3, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, uqr@0.1.3, zod@^4.6.7, zxing-wasm@3.1.9 (+2 more)

### Community 73 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 74 - "firestore.ts"
Cohesion: 0.09
Nodes (43): Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+35 more)

### Community 75 - "trial/package.json"
Cohesion: 0.20
Nodes (10): esbuild, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, description, name, private, scripts (+2 more)

### Community 76 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 77 - "config/shop.ts"
Cohesion: 0.17
Nodes (11): columns, reach, { shop }, socials, whatsapp, ways, whatsapp, phoneLink() (+3 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "Note"
Cohesion: 0.09
Nodes (46): preact, send(), Ask(), submit(), StockAlert(), About(), Quick(), Customers() (+38 more)

### Community 81 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 82 - "buying.spec.ts"
Cohesion: 0.15
Nodes (6): launchOptions, @playwright/test, inDays(), purchase(), bag, asOwner()

### Community 83 - "alerts.spec.ts"
Cohesion: 0.13
Nodes (11): arrived(), order(), Sent, titles(), newProduct(), phoneNumber(), signIn(), accessories() (+3 more)

### Community 84 - "bag.ts"
Cohesion: 0.22
Nodes (11): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+3 more)

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "Checkout.tsx"
Cohesion: 0.19
Nodes (13): Shop, Extra, key, Props, wait(), bagTerms(), productTerms(), repairTerms() (+5 more)

### Community 91 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 98 - "public.save_codes"
Cohesion: 0.13
Nodes (7): public.export_shop(), public.ledger_put(), product_codes_product, products_code_key, public.product_codes, public.save_codes(), public.change_stock()

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292`, `RFC-8291`, `RFC-8188` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 712 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `How it works` connect `How it works` to `desk-parts.tsx`, `launch.md`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `desk-types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09057971014492754 - nodes in this community are weakly interconnected._
- **Why does `preact` connect `Note` to `desk-types.ts`, `DeskProducts.tsx`, `DeskLedger.tsx`, `DeskBuying.tsx`, `desk-parts.tsx`, `DeskStock.tsx`, `choice.ts`, `DeskAlerts.tsx`, `Desk.tsx`, `DeskScan.tsx`, `Finder.tsx`, `DeskPaper.tsx`, `money`, `package.json`, `Repair.tsx`, `SendError`, `pendulums`, `dependencies`, `Checkout.tsx`, `Truck.tsx`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._
- **Why does `body()` connect `api.ts` to `supabase.ts`, `staff.ts`, `staff/device.ts`, `push.ts`, `globals.js`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `DeskProducts.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._