# Graph Report - iphone-world  (2026-12-28)

## Corpus Check
- 269 files · ~254,096 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2309 nodes · 6514 edges · 105 communities (88 shown, 17 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 64 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `39d154c8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- money
- package.json
- catalog.ts
- build-sample.mjs
- fromLedger
- How it works
- Desk.tsx
- DeskBuying.tsx
- codes.ts
- requireStaff
- staff.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- config/shop.ts
- DeskLedger.tsx
- scan.ts
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- desk.ts
- DeskProducts.tsx
- DeskPrices.tsx
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- pages/index.astro
- Checkout
- DeskWork.tsx
- kind.ts
- api.ts
- firebase.js
- api/find.ts
- supabase.ts
- staff/ledger.ts
- public.products
- [slug].astro
- client/photos.ts
- public.staff_login
- 20261226060720_ledger_requests.sql
- Linking the shop with the money ledger
- store.test.ts
- build.mjs
- trade-ins.ts
- lib/cutout.ts
- ledger-check.ts
- Store
- core.js
- check.mjs
- public.staff_save_product
- Editor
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
- public.price_order
- Editor
- gateway.mjs
- pendulums
- public.notifications
- dependencies
- push.ts
- lib/shop.ts
- DeskPaper.tsx
- trial/package.json
- build-icons.mjs
- backup.test.ts
- page.js
- submissionKey
- 20261224055737_baseline.sql
- buying.spec.ts
- alerts.spec.ts
- cutout.spec.ts
- The trial copy
- cutout-endpoint.test.ts
- cloudflare.js
- Track.tsx
- wave
- load
- Sale.astro
- scripts
- iPhone World: notes for the developer
- public.save_codes
- cutout.test.ts
- Device
- playwright.config.ts
- Handoff

## God Nodes (most connected - your core abstractions)
1. `money()` - 85 edges
2. `Note()` - 69 edges
3. `useSubmit()` - 62 edges
4. `public.products` - 50 edges
5. `public.orders` - 45 edges
6. `ApiError` - 42 edges
7. `SendError` - 42 edges
8. `Field()` - 41 edges
9. `body()` - 40 edges
10. `send()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `Phones of the ledger` --references--> `isGone()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `The gift card` --references--> `CardLine()`  [INFERRED]
  docs/how-it-works.md → src/islands/GiftCard.tsx

## Import Cycles
- None detected.

## Communities (105 total, 17 thin omitted)

### Community 0 - "money"
Cohesion: 0.09
Nodes (47): DeskData, isBack(), LedgerPhone, linkTo(), about(), areaOf(), Check(), details() (+39 more)

### Community 1 - "package.json"
Cohesion: 0.11
Nodes (22): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, cf@^1.4.0, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1 (+14 more)

### Community 2 - "catalog.ts"
Cohesion: 0.10
Nodes (23): astro, Props, Props, Props, Catalog, complete(), example, getCatalog() (+15 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.11
Nodes (19): categories, extra(), phone(), plain(), product(), products, q(), repair (+11 more)

### Community 4 - "fromLedger"
Cohesion: 0.67
Nodes (3): fromLedger(), put(), typed()

### Community 5 - "How it works"
Cohesion: 0.07
Nodes (27): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, Finding things, How it works (+19 more)

### Community 6 - "Desk.tsx"
Cohesion: 0.09
Nodes (35): deviceName(), thisDevice(), turnOff(), Again(), areas, Desk(), leave(), start() (+27 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.08
Nodes (43): preact, dayName(), dayOf(), Empty(), onDay(), Buying(), Draft, how() (+35 more)

### Community 8 - "codes.ts"
Cohesion: 0.11
Nodes (22): qrCode(), notFound(), scanned(), DeskLabels(), Codes(), add(), typed(), enter() (+14 more)

### Community 9 - "requireStaff"
Cohesion: 0.15
Nodes (23): like(), openAndRecent(), searchWords(), work, Work, encoder, endSession(), requireStaff() (+15 more)

### Community 10 - "staff.ts"
Cohesion: 0.14
Nodes (20): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+12 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.06
Nodes (45): public.order_items, public.orders, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.book_repair(), public.my_activity(), public.new_reference() (+37 more)

### Community 12 - "config/shop.ts"
Cohesion: 0.15
Nodes (15): columns, reach, { shop }, socials, whatsapp, ways, whatsapp, phoneLink() (+7 more)

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.10
Nodes (33): IconName, aboutPhone(), ago(), alike(), Doors, FromLedger(), hasWords(), ids() (+25 more)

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
Cohesion: 0.14
Nodes (21): @axe-core/playwright, @playwright/test, bag, addPhone(), addToBag(), asOwner(), cards(), choose() (+13 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.10
Nodes (26): headers(), kept(), accessories(), Asked, asked(), buy(), decide(), deliver() (+18 more)

### Community 20 - "desk.ts"
Cohesion: 0.13
Nodes (31): canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo(), LedgerState (+23 more)

### Community 21 - "DeskProducts.tsx"
Cohesion: 0.04
Nodes (94): Props, FindBox(), Heads(), sorted(), Alert, canOpen(), Customer, DeskCategory (+86 more)

### Community 22 - "DeskPrices.tsx"
Cohesion: 0.20
Nodes (17): Staff desk, attempt(), sure(), Tabs(), GiftCards(), AddLine(), Cell(), blur() (+9 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.14
Nodes (19): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.stock_speed() (+11 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.06
Nodes (42): Part, Props, madeFor(), suits(), accessories, animate(), change(), apply() (+34 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.09
Nodes (45): Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+37 more)

### Community 28 - "pages/index.astro"
Cohesion: 0.11
Nodes (24): repairs, Fit, Grouped, groupOf(), groups, Kind, onSale(), ownCategories() (+16 more)

### Community 29 - "Checkout"
Cohesion: 0.06
Nodes (41): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+33 more)

### Community 30 - "DeskWork.tsx"
Cohesion: 0.09
Nodes (32): clock(), kindOf(), Question, Sort, Status(), unsaved, when(), Area (+24 more)

### Community 31 - "kind.ts"
Cohesion: 0.14
Nodes (20): toFinish(), lacks(), families, familyOf(), fitsList(), fitsText(), iphones, modelOf() (+12 more)

### Community 32 - "api.ts"
Cohesion: 0.10
Nodes (42): zod, ApiError, body(), clean(), endpoint(), field, Limiter, messages (+34 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "api/find.ts"
Cohesion: 0.14
Nodes (24): Props, Next, json(), isAvailable(), isGone(), isPreOwned(), choiceQuery(), choicesOf() (+16 more)

### Community 36 - "supabase.ts"
Cohesion: 0.12
Nodes (25): lastVisitDay(), call(), customerId(), DbError, isConfigured(), readPhoto(), rpc(), rpcBytes() (+17 more)

### Community 37 - "staff/ledger.ts"
Cohesion: 0.31
Nodes (9): ledgerOn(), look(), lookSoon(), product, phone, phones, POST, schema (+1 more)

### Community 38 - "public.products"
Cohesion: 0.09
Nodes (24): public.products, public.stock_alerts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_move_stock(), public.staff_sales(), public.staff_set_order_status() (+16 more)

### Community 39 - "[slug].astro"
Cohesion: 0.08
Nodes (27): fits, inStock, Props, sale, conditionLabel(), Known, otherSpecs(), ProofLabel (+19 more)

### Community 40 - "client/photos.ts"
Cohesion: 0.18
Nodes (16): clear(), draw(), fetchPhoto(), ownAddress(), pack(), Picture, prepare(), Shot (+8 more)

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
Cohesion: 0.08
Nodes (13): names, out, pages, sample, server, [file], Asked, busyShop() (+5 more)

### Community 45 - "build.mjs"
Cohesion: 0.09
Nodes (20): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+12 more)

### Community 46 - "trade-ins.ts"
Cohesion: 0.23
Nodes (9): batteries, batteryFactor, brokenValue(), Condition, conditions, estimate(), Value, POST (+1 more)

### Community 47 - "lib/cutout.ts"
Cohesion: 0.16
Nodes (11): arrows, corners, FrameWindow(), drag(), around(), Frame, Grip, moveFrame() (+3 more)

### Community 48 - "ledger-check.ts"
Cohesion: 0.15
Nodes (12): Difference, differences(), Goods, live, Phone, Side, Unsent, ago() (+4 more)

### Community 50 - "core.js"
Cohesion: 0.07
Nodes (46): accounts(), answer(), b64(), makePass(), readPass(), DB, LEDGER, make() (+38 more)

### Community 51 - "check.mjs"
Cohesion: 0.08
Nodes (19): drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf(), R, side (+11 more)

### Community 52 - "public.staff_save_product"
Cohesion: 0.20
Nodes (3): public.staff_save_product(), public.export_shop(), public.export_shop()

### Community 53 - "Editor"
Cohesion: 0.13
Nodes (23): vitest, Alike, sameProduct(), place(), flip(), same(), Taps(), alike (+15 more)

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
Cohesion: 0.05
Nodes (81): @supabase/auth-js, accessToken(), authClient(), AuthConfig, send(), SendError, icons, visitTimes (+73 more)

### Community 60 - "GiftCard.tsx"
Cohesion: 0.17
Nodes (21): forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), onCard(), read() (+13 more)

### Community 61 - "FitsRow.astro"
Cohesion: 0.07
Nodes (33): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), cards (+25 more)

### Community 63 - "photos.ts"
Cohesion: 0.14
Nodes (16): Props, Extra, ours(), SMALL, small(), srcset(), byModel, LibraryPhoto (+8 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "Guide.tsx"
Cohesion: 0.10
Nodes (34): setPhone(), amounts, Guide(), Packed, anything, Choice, Match, match() (+26 more)

### Community 66 - "public.price_order"
Cohesion: 0.14
Nodes (11): public.delivery_zones, public.settings, public.order_receipt(), public.price_order(), public.public_history(), public.price_order(), public.end_sale(), public.staff_set_sale() (+3 more)

### Community 67 - "Editor"
Cohesion: 0.15
Nodes (9): Editor(), at(), choose(), leave(), sizePrice(), text(), known(), today() (+1 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "pendulums"
Cohesion: 0.21
Nodes (8): pendulums(), draw(), step(), tick(), wake(), Room(), flip(), move()

### Community 71 - "public.notifications"
Cohesion: 0.16
Nodes (13): promo_codes_code_idx, public.promo_codes, notifications_due_idx, public.claim_notifications(), public.notifications, public.place_order(), public.settle_notification(), public.place_order() (+5 more)

### Community 72 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, uqr@0.1.3 (+5 more)

### Community 73 - "push.ts"
Cohesion: 0.14
Nodes (23): RFC-8292, fromBase64(), toBase64(), Alert, alertOf(), Answer, areas, curve (+15 more)

### Community 74 - "lib/shop.ts"
Cohesion: 0.08
Nodes (22): Props, round, small, wide, Props, help, points, canonical (+14 more)

### Community 75 - "DeskPaper.tsx"
Cohesion: 0.22
Nodes (15): Booking, Order, Person, day(), ended(), Foot(), Head(), lines() (+7 more)

### Community 76 - "trial/package.json"
Cohesion: 0.18
Nodes (11): @electric-sql/pglite, esbuild, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, description, name, private (+3 more)

### Community 77 - "build-icons.mjs"
Cohesion: 0.26
Nodes (7): font, icon(), shot(), square(), Props, curves, logo

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.29
Nodes (9): answer(), lines, listen(), load(), open(), say(), bundle(), extension() (+1 more)

### Community 81 - "20261224055737_baseline.sql"
Cohesion: 0.17
Nodes (12): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+4 more)

### Community 83 - "alerts.spec.ts"
Cohesion: 0.15
Nodes (9): RFC-8188, arrived(), order(), Sent, titles(), newDevice(), newKey(), TestDevice (+1 more)

### Community 84 - "cutout.spec.ts"
Cohesion: 0.20
Nodes (4): add(), blue, dark, mist

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "cutout-endpoint.test.ts"
Cohesion: 0.22
Nodes (6): ApiError, asked, env, images, png, said

### Community 91 - "Track.tsx"
Cohesion: 0.21
Nodes (11): orderSteps, repairName(), RepairSlug, repairSteps, statusText, tradeInSteps, Found, Journey() (+3 more)

### Community 92 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 93 - "load"
Cohesion: 0.60
Nodes (4): load(), out(), save(), typed()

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

### Community 99 - "cutout.test.ts"
Cohesion: 0.60
Nodes (3): findSubject(), find(), picture()

### Community 102 - "Handoff"
Cohesion: 0.25
Nodes (8): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 6. Next step, 7. Important, 8. Working on it, Handoff

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292`, `RFC-8291`, `RFC-8291` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 758 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `body()` connect `api.ts` to `requireStaff`, `staff.ts`, `desk.ts`, `supabase.ts`, `staff/ledger.ts`, `trade-ins.ts`, `core.js`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `money` be split into smaller, more focused modules?**
  _Cohesion score 0.08672699849170437 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `money` to `DeskBuying.tsx`, `DeskLedger.tsx`, `DeskProducts.tsx`, `DeskPrices.tsx`, `shop/index.astro`, `pages/index.astro`, `Checkout`, `DeskWork.tsx`, `api/find.ts`, `[slug].astro`, `Note`, `GiftCard.tsx`, `Guide.tsx`, `Track.tsx`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11067193675889328 - nodes in this community are weakly interconnected._
- **Why does `constructor()` connect `core.js` to `api.ts`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `catalog.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0962566844919786 - nodes in this community are weakly interconnected._