# Graph Report - iphone-world  (2026-12-27)

## Corpus Check
- 249 files · ~236,894 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2176 nodes · 6127 edges · 107 communities (95 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 62 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `49e68f6a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Desk.tsx
- package.json
- Checkout.tsx
- build-sample.mjs
- DeskProducts.tsx
- How it works
- supabase.ts
- DeskBuying.tsx
- DeskScan.tsx
- requireStaff
- staff.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- config/shop.ts
- DeskStock.tsx
- choice.ts
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- desk.ts
- DeskStock.tsx
- DeskDashboard.tsx
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- Editor
- Finder.tsx
- DeskWork.tsx
- pages/index.astro
- api.ts
- firebase.js
- api/find.ts
- SendError
- DeskSearch.tsx
- public.products
- [slug].astro
- Icon.astro
- public.staff_login
- 20261226060720_ledger_requests.sql
- Linking the shop with the money ledger
- store.test.ts
- build.mjs
- TradeIn.tsx
- firestore.ts
- desk-types.ts
- Store
- core.js
- check.mjs
- public.staff_save_product
- nameLedgerPhone
- Handoff
- Roadmap
- desk-types.ts
- launch.md
- Putting it online
- page.js
- Sale.astro
- FitsRow.astro
- photos.ts
- early.ts
- ledger
- SendError
- dataApi
- gateway.mjs
- build-icons.mjs
- cloudflare.config.ts
- public.orders
- dependencies
- push.ts
- catalog.ts
- trial/package.json
- build-preview.mjs
- money.ts
- backup.test.ts
- Note
- Header.astro
- globals.js
- buying.spec.ts
- alerts.spec.ts
- Page.astro
- The trial copy
- Repair.tsx
- cloudflare.js
- Track.tsx
- push.test.ts
- fromBase64
- staff.ts
- scripts
- package.json
- public.save_codes
- pendulums
- tell
- NewOrder
- Handoff
- Hero.astro
- @astrojs/cloudflare
- restore-backup.mjs
- Room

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
10. `Desk()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `Phones of the ledger` --references--> `isGone()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Code` --references--> `clearPagesNow()`  [INFERRED]
  handoff.md → src/lib/catalog.ts
- `Code` --references--> `shopDay()`  [INFERRED]
  handoff.md → src/lib/day.ts

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`
- 3-file cycle: `src/islands/Desk.tsx -> src/islands/DeskWork.tsx -> src/islands/DeskPaper.tsx -> src/islands/Desk.tsx`

## Communities (107 total, 12 thin omitted)

### Community 0 - "Desk.tsx"
Cohesion: 0.09
Nodes (30): Staff desk, Again(), areas, Desk(), load(), out(), save(), start() (+22 more)

### Community 1 - "package.json"
Cohesion: 0.17
Nodes (12): devDependencies, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3, vitest@^5.1.2 (+4 more)

### Community 2 - "Checkout.tsx"
Cohesion: 0.07
Nodes (39): preact, addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag() (+31 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "DeskProducts.tsx"
Cohesion: 0.10
Nodes (27): FindBox(), Heads(), sorted(), toFinish(), lacks(), needPrice, blank, Categories() (+19 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (25): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, Finding things, How it works (+17 more)

### Community 6 - "supabase.ts"
Cohesion: 0.26
Nodes (11): call(), DbError, isConfigured(), readPhoto(), rpcBytes(), uploadPhoto(), POST, starts (+3 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.08
Nodes (44): dayName(), dayOf(), Empty(), onDay(), Customer, Bought, Buying(), Draft (+36 more)

### Community 8 - "DeskScan.tsx"
Cohesion: 0.07
Nodes (49): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+41 more)

### Community 9 - "requireStaff"
Cohesion: 0.14
Nodes (24): clearPages(), like(), openAndRecent(), searchWords(), work, Work, forgetShop(), requireStaff() (+16 more)

### Community 10 - "staff.ts"
Cohesion: 0.24
Nodes (15): backupsOn(), copies(), lastCopy(), makeCopy(), openCopy(), join(), readEnd(), store() (+7 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.07
Nodes (30): notifications_due_idx, order_items_product_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference(), public.repair_bookings, public.repair_prices (+22 more)

### Community 12 - "config/shop.ts"
Cohesion: 0.17
Nodes (11): columns, reach, { shop }, socials, whatsapp, ways, whatsapp, phoneLink() (+3 more)

### Community 13 - "DeskStock.tsx"
Cohesion: 0.14
Nodes (27): attempt(), aboutPhone(), ago(), Doors, FromLedger(), hasWords(), ids(), imeis() (+19 more)

### Community 14 - "choice.ts"
Cohesion: 0.10
Nodes (32): amounts, Packed, anything, Choice, Match, match(), pack(), Sold (+24 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.13
Nodes (27): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+19 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.19
Nodes (13): @axe-core/playwright, addPhone(), addToBag(), cards(), choose(), fillCheckout(), owner, rest (+5 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.12
Nodes (23): headers(), kept(), Asked, asked(), decide(), desk(), everything, has() (+15 more)

### Community 20 - "desk.ts"
Cohesion: 0.12
Nodes (32): canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo(), env (+24 more)

### Community 21 - "DeskStock.tsx"
Cohesion: 0.09
Nodes (31): Sort, isBack(), looseName(), Movement, readPick(), runsLow(), putPiece(), Book() (+23 more)

### Community 22 - "DeskDashboard.tsx"
Cohesion: 0.14
Nodes (21): justMade, Sales, today(), Bars(), Change(), count(), Dashboard(), Failed() (+13 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.15
Nodes (18): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.suppliers (+10 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.06
Nodes (42): Part, Props, madeFor(), suits(), accessories, animate(), change(), apply() (+34 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.14
Nodes (32): clearPagesNow(), ask(), current(), explain(), google(), home(), LedgerError, ledgerOn() (+24 more)

### Community 28 - "Editor"
Cohesion: 0.13
Nodes (13): Alike, fits(), Editor(), at(), choose(), sizePrice(), text(), flip() (+5 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.11
Nodes (23): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+15 more)

### Community 30 - "DeskWork.tsx"
Cohesion: 0.08
Nodes (43): Mark(), kindOf(), Status(), Area, Booking, Order, Person, statusName() (+35 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.07
Nodes (39): The visitor's iPhone, Props, families, familyOf(), fitsText(), iphones, Fit, fitUnknown() (+31 more)

### Community 32 - "api.ts"
Cohesion: 0.11
Nodes (40): zod, lastVisitDay(), ApiError, body(), clean(), endpoint(), field, Limiter (+32 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "api/find.ts"
Cohesion: 0.17
Nodes (20): repairName(), Next, json(), isAvailable(), isGone(), isPreOwned(), choicesOf(), fitsList() (+12 more)

### Community 36 - "SendError"
Cohesion: 0.14
Nodes (22): SendError, say(), submit(), submit(), submit(), start(), submit(), AddLine() (+14 more)

### Community 37 - "DeskSearch.tsx"
Cohesion: 0.16
Nodes (10): alike(), phoneLink(), sameProduct(), waitingGroups(), place(), Group, places, Search() (+2 more)

### Community 38 - "public.products"
Cohesion: 0.07
Nodes (34): products_active_idx, products_category_idx, products_slug_idx, public.delivery_zones, public.products, public.settings, public.order_receipt(), public.price_order() (+26 more)

### Community 39 - "[slug].astro"
Cohesion: 0.08
Nodes (29): Props, fits, inStock, Props, sale, conditionLabel(), Known, otherSpecs() (+21 more)

### Community 40 - "Icon.astro"
Cohesion: 0.17
Nodes (8): Props, round, small, wide, Props, points, IconName, Hit

### Community 41 - "public.staff_login"
Cohesion: 0.23
Nodes (8): public.admins, public.staff_login(), public.staff_login_attempts, public.staff_change_password(), public.staff_login(), public.staff_save_account(), public.staff_devices, staff_devices_admin_idx

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.08
Nodes (32): ledger_phones_order_idx, ledger_phones_product_idx, order_items_keep_ledger_phones, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones (+24 more)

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
Cohesion: 0.15
Nodes (14): submissionKey(), stored(), key, label(), TradeIn(), submit(), batteries, batteryFactor (+6 more)

### Community 47 - "firestore.ts"
Cohesion: 0.20
Nodes (13): Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+5 more)

### Community 48 - "desk-types.ts"
Cohesion: 0.09
Nodes (35): Tabs(), DeskData, isRef(), linkTo(), about(), areaOf(), Check(), differencesOf() (+27 more)

### Community 50 - "core.js"
Cohesion: 0.18
Nodes (16): DB, LEDGER, make(), tables, books(), cents(), day(), imei() (+8 more)

### Community 51 - "check.mjs"
Cohesion: 0.08
Nodes (20): wide, drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf(), R (+12 more)

### Community 52 - "public.staff_save_product"
Cohesion: 0.11
Nodes (7): public.stock_alerts, public.staff_save_product(), public.staff_save_product(), public.export_shop(), public.export_shop(), public.staff_save_product(), public.staff_save_product()

### Community 53 - "nameLedgerPhone"
Cohesion: 0.17
Nodes (18): vitest, isPhone(), alike, colourName(), known, Named, nameLedgerPhone(), shades (+10 more)

### Community 54 - "Handoff"
Cohesion: 0.29
Nodes (6): 5. What failed, and why, Code, Database, Decisions and design, Going online, Testing

### Community 55 - "Roadmap"
Cohesion: 0.20
Nodes (10): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+2 more)

### Community 56 - "desk-types.ts"
Cohesion: 0.08
Nodes (35): Props, unsaved, Alert, DeskCategory, DeskProduct, DeskZone, Go, LedgerPhone (+27 more)

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 60 - "Sale.astro"
Cohesion: 0.33
Nodes (6): clock, Props, section, tick(), turn(), units

### Community 61 - "FitsRow.astro"
Cohesion: 0.19
Nodes (12): markFits(), onPhone(), cards, first, perModel, places, Props, rank() (+4 more)

### Community 63 - "photos.ts"
Cohesion: 0.14
Nodes (15): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here, ours(), small(), srcset() (+7 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "ledger"
Cohesion: 0.28
Nodes (13): accounts(), answer(), b64(), makePass(), readPass(), start(), http(), outside() (+5 more)

### Community 66 - "SendError"
Cohesion: 0.13
Nodes (22): @supabase/auth-js, accessToken(), authClient(), ease(), Side, wave(), draw(), rest() (+14 more)

### Community 67 - "dataApi"
Cohesion: 0.48
Nodes (11): bad(), condition(), dataApi(), columns(), statement(), group(), name(), parts() (+3 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "build-icons.mjs"
Cohesion: 0.26
Nodes (7): font, icon(), shot(), square(), Props, curves, logo

### Community 71 - "public.orders"
Cohesion: 0.11
Nodes (28): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, promo_codes_code_idx, public.banners, public.categories (+20 more)

### Community 72 - "dependencies"
Cohesion: 0.22
Nodes (9): dependencies, astro@^7.5.3, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, uqr@0.1.3, zod@^4.6.7, @fontsource-variable/mona-sans (+1 more)

### Community 73 - "push.ts"
Cohesion: 0.15
Nodes (14): RFC-8292, Alert, alertOf(), Answer, areas, curve, derive(), join() (+6 more)

### Community 74 - "catalog.ts"
Cohesion: 0.09
Nodes (27): astro, brandsFrom(), rounds(), complete(), example, getCatalog(), load(), pageCache (+19 more)

### Community 75 - "trial/package.json"
Cohesion: 0.20
Nodes (10): esbuild, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, description, name, private, scripts (+2 more)

### Community 76 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 77 - "money.ts"
Cohesion: 0.23
Nodes (9): Props, cents, lowestPrice(), priceLabel(), whole, sizesNow(), large, Star (+1 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "Note"
Cohesion: 0.12
Nodes (35): send(), Ask(), submit(), About(), Pay(), Quick(), Login(), submit() (+27 more)

### Community 80 - "Header.astro"
Cohesion: 0.18
Nodes (10): bagCount(), linkFor(), counts, links, mine, nav, previous, row (+2 more)

### Community 81 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 82 - "buying.spec.ts"
Cohesion: 0.15
Nodes (6): launchOptions, @playwright/test, inDays(), purchase(), bag, asOwner()

### Community 83 - "alerts.spec.ts"
Cohesion: 0.13
Nodes (11): arrived(), order(), Sent, titles(), newProduct(), phoneNumber(), signIn(), accessories() (+3 more)

### Community 84 - "Page.astro"
Cohesion: 0.17
Nodes (4): help, canonical, Props, share

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "Repair.tsx"
Cohesion: 0.10
Nodes (26): AuthConfig, icons, repairModels, repairs, RepairSlug, visitTimes, Shop, Props (+18 more)

### Community 91 - "Track.tsx"
Cohesion: 0.20
Nodes (9): orderSteps, repairSteps, statusText, tradeInSteps, Found, Journey(), next, stepsFor() (+1 more)

### Community 92 - "push.test.ts"
Cohesion: 0.25
Nodes (7): RFC-8188, newDevice(), newKey(), TestDevice, unlock(), example, RFC-8291

### Community 93 - "fromBase64"
Cohesion: 0.35
Nodes (8): fromBase64(), toBase64(), keyFrom(), lockText(), unlockText(), openKey(), passFor(), pairOf()

### Community 94 - "staff.ts"
Cohesion: 0.27
Nodes (8): encoder, endSession(), signingKey(), Staff, startSession(), POST, schema, POST

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "package.json"
Cohesion: 0.22
Nodes (8): @astrojs/check@^0.9.12, engines, node, name, private, type, version, @astrojs/check

### Community 98 - "public.save_codes"
Cohesion: 0.13
Nodes (7): public.export_shop(), public.ledger_put(), product_codes_product, products_code_key, public.product_codes, public.save_codes(), public.change_stock()

### Community 99 - "pendulums"
Cohesion: 0.36
Nodes (5): pendulums(), draw(), step(), tick(), wake()

### Community 100 - "tell"
Cohesion: 0.43
Nodes (7): firestore(), inside(), document(), saysOf(), tell(), commit(), send()

### Community 101 - "NewOrder"
Cohesion: 0.43
Nodes (6): choicesOf(), keyOf(), NewOrder(), add(), filled(), leave()

### Community 102 - "Handoff"
Cohesion: 0.33
Nodes (6): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 6. Next step, Handoff

### Community 103 - "Hero.astro"
Cohesion: 0.33
Nodes (5): here, lines, Props, whatsapp, words

### Community 104 - "@astrojs/cloudflare"
Cohesion: 0.40
Nodes (4): @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @astrojs/cloudflare, @astrojs/preact

### Community 106 - "Room"
Cohesion: 0.50
Nodes (3): Room(), flip(), move()

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `RFC-8292`, `RFC-8291`, `JWT_SECRET`, `RFC-8188` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 716 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `money()` connect `DeskBuying.tsx` to `Checkout.tsx`, `DeskProducts.tsx`, `DeskScan.tsx`, `choice.ts`, `DeskStock.tsx`, `DeskDashboard.tsx`, `shop/index.astro`, `Finder.tsx`, `DeskWork.tsx`, `pages/index.astro`, `api/find.ts`, `SendError`, `DeskSearch.tsx`, `[slug].astro`, `TradeIn.tsx`, `desk-types.ts`, `desk-types.ts`, `SendError`, `money.ts`, `Note`, `Repair.tsx`, `Track.tsx`, `NewOrder`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `RFC-8292`, `RFC-8291` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Desk.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09411764705882353 - nodes in this community are weakly interconnected._
- **Why does `body()` connect `api.ts` to `requireStaff`, `staff.ts`, `desk.ts`, `lib/ledger.ts`, `globals.js`, `staff.ts`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Should `Checkout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07329462989840348 - nodes in this community are weakly interconnected._
- **Why does `constructor()` connect `globals.js` to `api.ts`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._