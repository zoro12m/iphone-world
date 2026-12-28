# Graph Report - iphone-world  (2026-12-28)

## Corpus Check
- 258 files · ~246,298 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2241 nodes · 6369 edges · 102 communities (89 shown, 13 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 64 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8989c816`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- money
- package.json
- Checkout.tsx
- build-sample.mjs
- DeskProducts.tsx
- How it works
- Desk.tsx
- DeskBuying.tsx
- DeskScan.tsx
- requireStaff
- staff.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- config/shop.ts
- DeskLedger.tsx
- choice.ts
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- desk.ts
- DeskStock.tsx
- desk-parts.tsx
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- pages/index.astro
- Finder.tsx
- DeskWork.tsx
- kind.ts
- api.ts
- firebase.js
- api/find.ts
- Brands.astro
- desk.ts
- public.products
- [slug].astro
- desk-types.ts
- public.staff_login
- 20261226060720_ledger_requests.sql
- Linking the shop with the money ledger
- store.test.ts
- build.mjs
- TradeIn.tsx
- Truck.tsx
- ledger-check.ts
- Store
- core.js
- check.mjs
- public.staff_save_product
- Editor
- Handoff
- Roadmap
- pieces.ts
- launch.md
- Putting it online
- SendError
- GiftCard.tsx
- FitsRow.astro
- photos.ts
- early.ts
- Guide.tsx
- public.price_order
- firestore.ts
- gateway.mjs
- pendulums
- cloudflare.config.ts
- public.notifications
- dependencies
- push.ts
- catalog.ts
- DeskPaper.tsx
- Form
- bag.ts
- backup.test.ts
- Note
- submissionKey
- 20261224055737_baseline.sql
- buying.spec.ts
- alerts.spec.ts
- fromBase64
- The trial copy
- package.json
- cloudflare.js
- Repair.tsx
- tell
- Hero.astro
- Sale.astro
- scripts
- iPhone World: notes for the developer
- public.save_codes
- @astrojs/cloudflare
- Handoff
- push.test.ts

## God Nodes (most connected - your core abstractions)
1. `money()` - 85 edges
2. `Note()` - 69 edges
3. `useSubmit()` - 62 edges
4. `public.products` - 50 edges
5. `public.orders` - 45 edges
6. `Field()` - 41 edges
7. `SendError` - 40 edges
8. `body()` - 40 edges
9. `ApiError` - 38 edges
10. `values()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `The gift card` --references--> `CardLine()`  [INFERRED]
  docs/how-it-works.md → src/islands/GiftCard.tsx
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Code` --references--> `clearPagesNow()`  [INFERRED]
  handoff.md → src/lib/catalog.ts

## Import Cycles
- None detected.

## Communities (102 total, 13 thin omitted)

### Community 0 - "money"
Cohesion: 0.08
Nodes (48): Tabs(), isBack(), isRef(), justMade, linkTo(), Sales, about(), areaOf() (+40 more)

### Community 1 - "package.json"
Cohesion: 0.17
Nodes (12): devDependencies, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3, vitest@^5.1.2 (+4 more)

### Community 2 - "Checkout.tsx"
Cohesion: 0.14
Nodes (19): Checkout(), answerFor(), isAsked(), refresh(), unitOf(), Extra, Goes(), key (+11 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.11
Nodes (19): categories, extra(), phone(), plain(), product(), products, q(), repair (+11 more)

### Community 4 - "DeskProducts.tsx"
Cohesion: 0.12
Nodes (22): Heads(), sorted(), unsaved, runsLow(), blank, Categories(), Draft, earns() (+14 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (26): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, Finding things, How it works (+18 more)

### Community 6 - "Desk.tsx"
Cohesion: 0.10
Nodes (27): preact, turnOff(), send(), Again(), areas, Desk(), leave(), load() (+19 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.13
Nodes (27): dayName(), onDay(), Draft, how(), HowPaid, isLate(), Item, Line (+19 more)

### Community 8 - "DeskScan.tsx"
Cohesion: 0.07
Nodes (44): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+36 more)

### Community 9 - "requireStaff"
Cohesion: 0.12
Nodes (28): like(), openAndRecent(), searchWords(), work, Work, encoder, endSession(), requireStaff() (+20 more)

### Community 10 - "staff.ts"
Cohesion: 0.28
Nodes (13): backupsOn(), copies(), lastCopy(), makeCopy(), openCopy(), join(), readEnd(), store() (+5 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.06
Nodes (45): public.order_items, public.orders, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.book_repair(), public.my_activity(), public.new_reference() (+37 more)

### Community 12 - "config/shop.ts"
Cohesion: 0.15
Nodes (17): columns, reach, { shop }, socials, whatsapp, ways, whatsapp, phoneLink() (+9 more)

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.12
Nodes (30): LedgerPhone, aboutPhone(), alike(), Doors, FromLedger(), hasWords(), ids(), imeis() (+22 more)

### Community 14 - "choice.ts"
Cohesion: 0.10
Nodes (26): vitest, Props, anything, choiceQuery(), choicesOf(), madeFor(), Match, match() (+18 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.15
Nodes (23): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+15 more)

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
Cohesion: 0.19
Nodes (20): canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo(), deliverNotifications() (+12 more)

### Community 21 - "DeskStock.tsx"
Cohesion: 0.10
Nodes (26): FindBox(), Sort, looseName(), Movement, readPick(), Tone(), cols, download() (+18 more)

### Community 22 - "desk-parts.tsx"
Cohesion: 0.13
Nodes (26): Staff desk, ask(), attempt(), sure(), Part, Screen, stop(), dueFor() (+18 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.14
Nodes (19): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.stock_speed() (+11 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.06
Nodes (39): Part, Props, accessories, animate(), change(), apply(), arrive(), asked (+31 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.22
Nodes (20): ask(), current(), explain(), google(), home(), LedgerError, ledgerState(), Link (+12 more)

### Community 28 - "pages/index.astro"
Cohesion: 0.10
Nodes (23): Props, Props, points, IconName, icons, groupOf(), onSale(), ownCategories() (+15 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "DeskWork.tsx"
Cohesion: 0.10
Nodes (34): answer(), clock(), dayOf(), Empty(), kindOf(), Question, Status(), when() (+26 more)

### Community 31 - "kind.ts"
Cohesion: 0.12
Nodes (25): Props, toFinish(), families, familyOf(), fitsList(), fitsText(), iphones, Fit (+17 more)

### Community 32 - "api.ts"
Cohesion: 0.11
Nodes (43): zod, ApiError, body(), clean(), endpoint(), field, Limiter, messages (+35 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "api/find.ts"
Cohesion: 0.19
Nodes (17): Phones of the ledger, repairName(), json(), isAvailable(), isGone(), isPreOwned(), groupName(), cents (+9 more)

### Community 36 - "Brands.astro"
Cohesion: 0.21
Nodes (10): Props, round, small, wide, brandsFrom(), rounds(), toShop(), lines() (+2 more)

### Community 37 - "desk.ts"
Cohesion: 0.10
Nodes (37): repairs, clearPages(), clearPagesNow(), forgetCatalog(), ledgerOn(), look(), lookSoon(), placeOrder() (+29 more)

### Community 38 - "public.products"
Cohesion: 0.09
Nodes (24): public.products, public.stock_alerts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_move_stock(), public.staff_sales(), public.staff_set_order_status() (+16 more)

### Community 39 - "[slug].astro"
Cohesion: 0.07
Nodes (29): fits, inStock, Props, sale, conditionLabel(), Known, otherSpecs(), ProofLabel (+21 more)

### Community 40 - "desk-types.ts"
Cohesion: 0.08
Nodes (26): Alert, canOpen(), Customer, DeskCategory, DeskData, DeskZone, GiftDue, GiftGiven (+18 more)

### Community 41 - "public.staff_login"
Cohesion: 0.23
Nodes (8): public.admins, public.staff_login(), public.staff_login_attempts, public.staff_change_password(), public.staff_login(), public.staff_save_account(), public.staff_devices, staff_devices_admin_idx

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.09
Nodes (31): ledger_phones_order_idx, ledger_phones_product_idx, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones, public.ledger_sync() (+23 more)

### Community 43 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 44 - "store.test.ts"
Cohesion: 0.10
Nodes (12): names, out, pages, sample, server, Asked, busyShop(), order() (+4 more)

### Community 45 - "build.mjs"
Cohesion: 0.05
Nodes (41): @electric-sql/pglite, esbuild, all, built, client, code, extra, { files, remote_package_size: size } (+33 more)

### Community 46 - "TradeIn.tsx"
Cohesion: 0.16
Nodes (14): key, label(), Next, Props, TradeIn(), submit(), batteries, batteryFactor (+6 more)

### Community 47 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 48 - "ledger-check.ts"
Cohesion: 0.15
Nodes (13): Difference, differences(), Goods, LedgerRequest, live, Phone, Side, Unsent (+5 more)

### Community 50 - "core.js"
Cohesion: 0.08
Nodes (43): accounts(), answer(), b64(), makePass(), readPass(), DB, LEDGER, make() (+35 more)

### Community 51 - "check.mjs"
Cohesion: 0.07
Nodes (22): launchOptions, @playwright/test, wide, drawingOf(), fakeCamera(), G, L, madeUpBarcode() (+14 more)

### Community 52 - "public.staff_save_product"
Cohesion: 0.20
Nodes (3): public.staff_save_product(), public.export_shop(), public.export_shop()

### Community 53 - "Editor"
Cohesion: 0.08
Nodes (32): Alike, fits(), Editor(), at(), choose(), erase(), leave(), sizePrice() (+24 more)

### Community 54 - "Handoff"
Cohesion: 0.22
Nodes (9): 5. What failed, and why, Code, Database, Decisions and design, Going online, Testing, Asker(), close() (+1 more)

### Community 55 - "Roadmap"
Cohesion: 0.20
Nodes (10): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+2 more)

### Community 56 - "pieces.ts"
Cohesion: 0.12
Nodes (27): Props, DeskProduct, Bought, choicesOf(), keyOf(), Line, NewOrder(), add() (+19 more)

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "SendError"
Cohesion: 0.11
Nodes (29): SendError, submit(), explain(), submit(), submit(), wait(), say(), submit() (+21 more)

### Community 60 - "GiftCard.tsx"
Cohesion: 0.16
Nodes (22): forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), onCard(), read() (+14 more)

### Community 61 - "FitsRow.astro"
Cohesion: 0.08
Nodes (29): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), setPhone() (+21 more)

### Community 63 - "photos.ts"
Cohesion: 0.21
Nodes (11): ours(), SMALL, small(), srcset(), byModel, LibraryPhoto, photoCredits(), shown() (+3 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "Guide.tsx"
Cohesion: 0.16
Nodes (18): amounts, Packed, Choice, Advice, advise(), age(), byRank(), made() (+10 more)

### Community 66 - "public.price_order"
Cohesion: 0.14
Nodes (11): public.delivery_zones, public.settings, public.order_receipt(), public.price_order(), public.public_history(), public.price_order(), public.end_sale(), public.staff_set_sale() (+3 more)

### Community 67 - "firestore.ts"
Cohesion: 0.20
Nodes (13): Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+5 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "pendulums"
Cohesion: 0.12
Nodes (15): font, icon(), shot(), square(), Props, curves, logo, pendulums() (+7 more)

### Community 71 - "public.notifications"
Cohesion: 0.16
Nodes (13): promo_codes_code_idx, public.promo_codes, notifications_due_idx, public.claim_notifications(), public.notifications, public.place_order(), public.settle_notification(), public.place_order() (+5 more)

### Community 72 - "dependencies"
Cohesion: 0.22
Nodes (9): dependencies, astro@^7.5.3, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, uqr@0.1.3, zod@^4.6.7, @fontsource-variable/mona-sans (+1 more)

### Community 73 - "push.ts"
Cohesion: 0.15
Nodes (14): RFC-8292, Alert, alertOf(), Answer, areas, curve, derive(), join() (+6 more)

### Community 74 - "catalog.ts"
Cohesion: 0.07
Nodes (29): astro, help, canonical, Props, share, complete(), example, getCatalog() (+21 more)

### Community 75 - "DeskPaper.tsx"
Cohesion: 0.22
Nodes (15): Booking, Order, Person, Trade, day(), ended(), Foot(), Head() (+7 more)

### Community 76 - "Form"
Cohesion: 0.18
Nodes (15): nameOf(), Form(), cost(), count(), leave(), notFound(), put(), putPiece() (+7 more)

### Community 77 - "bag.ts"
Cohesion: 0.15
Nodes (14): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+6 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "Note"
Cohesion: 0.17
Nodes (26): Door(), flip(), phoneSized(), Ask(), StockAlert(), About(), Quick(), Failed() (+18 more)

### Community 81 - "20261224055737_baseline.sql"
Cohesion: 0.17
Nodes (12): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+4 more)

### Community 83 - "alerts.spec.ts"
Cohesion: 0.22
Nodes (4): arrived(), order(), Sent, titles()

### Community 84 - "fromBase64"
Cohesion: 0.35
Nodes (8): fromBase64(), toBase64(), keyFrom(), lockText(), unlockText(), openKey(), passFor(), pairOf()

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "package.json"
Cohesion: 0.22
Nodes (8): @astrojs/check@^0.9.12, engines, node, name, private, type, version, @astrojs/check

### Community 91 - "Repair.tsx"
Cohesion: 0.07
Nodes (40): @supabase/auth-js, accessToken(), authClient(), AuthConfig, ease(), Side, wave(), draw() (+32 more)

### Community 92 - "tell"
Cohesion: 0.43
Nodes (7): firestore(), inside(), document(), saysOf(), tell(), commit(), send()

### Community 93 - "Hero.astro"
Cohesion: 0.29
Nodes (6): here, lines, Props, whatsapp, words, Props

### Community 94 - "Sale.astro"
Cohesion: 0.33
Nodes (6): clock, Props, section, tick(), turn(), units

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 98 - "public.save_codes"
Cohesion: 0.19
Nodes (7): public.export_shop(), product_codes_product, products_code_key, products_short_code, public.product_codes, public.save_codes(), public.set_short_code()

### Community 99 - "@astrojs/cloudflare"
Cohesion: 0.40
Nodes (4): @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @astrojs/cloudflare, @astrojs/preact

### Community 102 - "Handoff"
Cohesion: 0.25
Nodes (8): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 6. Next step, 7. Important, 8. Working on it, Handoff

### Community 105 - "push.test.ts"
Cohesion: 0.16
Nodes (8): RFC-8188, [file], newDevice(), newKey(), TestDevice, unlock(), example, RFC-8291

## Knowledge Gaps
- **6 isolated node(s):** `RFC-8188`, `RFC-8291`, `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 730 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `money()` connect `money` to `Checkout.tsx`, `DeskProducts.tsx`, `Desk.tsx`, `DeskBuying.tsx`, `DeskScan.tsx`, `DeskStock.tsx`, `desk-parts.tsx`, `shop/index.astro`, `pages/index.astro`, `DeskWork.tsx`, `api/find.ts`, `[slug].astro`, `desk-types.ts`, `TradeIn.tsx`, `pieces.ts`, `SendError`, `GiftCard.tsx`, `FitsRow.astro`, `Guide.tsx`, `Form`, `bag.ts`, `Repair.tsx`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **What connects `RFC-8188`, `RFC-8291`, `astro/tsconfigs/strict` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `money` be split into smaller, more focused modules?**
  _Cohesion score 0.0803633822501747 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `choice.ts` to `package.json`, `DeskScan.tsx`, `desk-parts.tsx`, `kind.ts`, `Brands.astro`, `store.test.ts`, `ledger-check.ts`, `Editor`, `pieces.ts`, `GiftCard.tsx`, `photos.ts`, `Guide.tsx`, `firestore.ts`, `backup.test.ts`, `package.json`, `push.test.ts`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `Checkout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1383399209486166 - nodes in this community are weakly interconnected._
- **Why does `body()` connect `api.ts` to `requireStaff`, `staff.ts`, `desk.ts`, `desk.ts`, `core.js`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11231884057971014 - nodes in this community are weakly interconnected._