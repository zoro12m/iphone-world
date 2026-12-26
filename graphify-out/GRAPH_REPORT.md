# Graph Report - iphone-world  (2026-12-26)

## Corpus Check
- 242 files · ~233,381 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2149 nodes · 6064 edges · 98 communities (86 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 60 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e3f031d1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- desk-types.ts
- package.json
- fit.ts
- build-sample.mjs
- codes.ts
- How it works
- DeskLedger.tsx
- DeskBuying.tsx
- SendError
- supabase.ts
- lib/backup.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- catalog.ts
- DeskOrder.tsx
- choice.ts
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- staff/device.ts
- DeskDashboard.tsx
- iPhone World: notes for the developer
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- push.ts
- scan.ts
- Finder.tsx
- DeskPaper.tsx
- pages/index.astro
- api.ts
- firebase.js
- api/find.ts
- money
- pendulum
- public.products
- public.ledger_phones
- wave
- public.staff_login
- 20261226060720_ledger_requests.sql
- Desk.tsx
- store.test.ts
- build.mjs
- TradeIn.tsx
- Page.astro
- ledger-check.ts
- Store
- core.js
- check.mjs
- public.staff_save_product
- DeskProducts.tsx
- Handoff
- Roadmap
- types.ts
- launch.md
- Putting it online
- page.js
- [slug].astro
- FitsRow.astro
- photos.ts
- early.ts
- ledger
- Repair.tsx
- dataApi
- gateway.mjs
- pendulums
- cloudflare.config.ts
- 20261224055737_baseline.sql
- dependencies
- Linking the shop with the money ledger
- firestore.ts
- trial/package.json
- build-preview.mjs
- config/shop.ts
- backup.test.ts
- Note
- services.ts
- globals.js
- buying.spec.ts
- alerts.spec.ts
- Checkout.tsx
- The trial copy
- terms.ts
- cloudflare.js
- Truck.tsx
- Hero.astro
- Sale.astro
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
10. `rpc()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `Phones of the ledger` --references--> `isGone()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Code` --references--> `clearPagesNow()`  [INFERRED]
  handoff.md → src/lib/catalog.ts
- `Rules` --references--> `isAccessory()`  [INFERRED]
  CLAUDE.md → src/lib/kind.ts

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`
- 3-file cycle: `src/islands/Desk.tsx -> src/islands/DeskWork.tsx -> src/islands/DeskPaper.tsx -> src/islands/Desk.tsx`

## Communities (98 total, 12 thin omitted)

### Community 0 - "desk-types.ts"
Cohesion: 0.11
Nodes (18): Alert, DeskCategory, DeskProduct, DeskZone, Go, Member, Message, Movement (+10 more)

### Community 1 - "package.json"
Cohesion: 0.12
Nodes (21): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+13 more)

### Community 2 - "fit.ts"
Cohesion: 0.15
Nodes (19): The visitor's iPhone, toFinish(), lacks(), families, familyOf(), fitsList(), fitsText(), iphones (+11 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "codes.ts"
Cohesion: 0.13
Nodes (20): qrCode(), find(), notFound(), scanned(), DeskLabels(), label(), add(), cleanCode() (+12 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (25): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, Finding things, How it works (+17 more)

### Community 6 - "DeskLedger.tsx"
Cohesion: 0.07
Nodes (47): FindBox(), Heads(), Sort, sorted(), canOpen(), LedgerPhone, runsLow(), aboutPhone() (+39 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.07
Nodes (39): readPick(), Bought, Buying(), Draft, Form(), cost(), count(), leave() (+31 more)

### Community 8 - "SendError"
Cohesion: 0.07
Nodes (49): Staff desk, SendError, submit(), explain(), submit(), answer(), ask(), attempt() (+41 more)

### Community 9 - "supabase.ts"
Cohesion: 0.11
Nodes (32): like(), openAndRecent(), searchWords(), work, Work, encoder, endSession(), requireOwner() (+24 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.28
Nodes (13): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+5 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.08
Nodes (44): public.order_items, public.orders, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.book_repair(), public.claim_notifications() (+36 more)

### Community 12 - "catalog.ts"
Cohesion: 0.09
Nodes (29): astro, clearPagesNow(), complete(), example, getCatalog(), load(), pageCache, env (+21 more)

### Community 13 - "DeskOrder.tsx"
Cohesion: 0.10
Nodes (30): looseName(), nameOf(), pickOf(), putPiece(), choicesOf(), keyOf(), NewOrder(), add() (+22 more)

### Community 14 - "choice.ts"
Cohesion: 0.10
Nodes (32): amounts, Packed, anything, Choice, Match, match(), pack(), Sold (+24 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.13
Nodes (28): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+20 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.16
Nodes (16): @axe-core/playwright, addPhone(), addToBag(), cards(), choose(), fillCheckout(), newProduct(), owner (+8 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.11
Nodes (25): headers(), kept(), accessories(), Asked, asked(), decide(), deliver(), desk() (+17 more)

### Community 20 - "staff/device.ts"
Cohesion: 0.09
Nodes (44): canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo(), ledgerOn() (+36 more)

### Community 21 - "DeskDashboard.tsx"
Cohesion: 0.09
Nodes (42): isBack(), isRef(), justMade, linkTo(), Part, Screen, about(), areaOf() (+34 more)

### Community 22 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.11
Nodes (21): public.staff_save_product(), public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying() (+13 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.08
Nodes (34): madeFor(), suits(), accessories, animate(), change(), apply(), arrive(), asked (+26 more)

### Community 26 - "push.ts"
Cohesion: 0.14
Nodes (20): RFC-8292, fromBase64(), toBase64(), Alert, alertOf(), Answer, areas, curve (+12 more)

### Community 28 - "scan.ts"
Cohesion: 0.14
Nodes (20): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+12 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "DeskPaper.tsx"
Cohesion: 0.20
Nodes (16): Booking, Order, Person, Trade, day(), ended(), Foot(), Head() (+8 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.12
Nodes (20): Props, groupOf(), groups, onSale(), ownCategories(), big, catalog, deals (+12 more)

### Community 32 - "api.ts"
Cohesion: 0.10
Nodes (44): zod, ApiError, body(), clean(), endpoint(), field, json(), Limiter (+36 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "api/find.ts"
Cohesion: 0.21
Nodes (14): linkOf(), isAvailable(), isGone(), isPreOwned(), choiceQuery(), choicesOf(), GET(), words (+6 more)

### Community 36 - "money"
Cohesion: 0.09
Nodes (40): clock(), dayName(), dayOf(), Empty(), kindOf(), onDay(), Question, Status() (+32 more)

### Community 37 - "pendulum"
Cohesion: 0.21
Nodes (10): pendulum(), paint(), release(), run(), show(), step(), still(), tick() (+2 more)

### Community 38 - "public.products"
Cohesion: 0.11
Nodes (28): public.delivery_zones, public.products, public.promo_codes, public.settings, public.place_order(), public.price_order(), public.public_history(), products_log_stock_insert (+20 more)

### Community 39 - "public.ledger_phones"
Cohesion: 0.13
Nodes (15): ledger_phones_order_idx, ledger_phones_product_idx, order_items_keep_ledger_phones, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones (+7 more)

### Community 40 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 41 - "public.staff_login"
Cohesion: 0.23
Nodes (8): public.admins, public.staff_login(), public.staff_login_attempts, public.staff_change_password(), public.staff_login(), public.staff_save_account(), public.staff_devices, staff_devices_admin_idx

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.11
Nodes (22): ledger_requests_new_idx, ledger_requests_open_idx, ledger_requests_order_idx, ledger_requests_payment_idx, ledger_requests_phone_idx, ledger_requests_repair_idx, ledger_requests_sale_idx, orders_ask_ledger (+14 more)

### Community 43 - "Desk.tsx"
Cohesion: 0.10
Nodes (29): preact, send(), IconName, Again(), areas, Desk(), load(), out() (+21 more)

### Community 44 - "store.test.ts"
Cohesion: 0.19
Nodes (7): Asked, busyShop(), order(), pool, raw(), rpc(), setStock()

### Community 45 - "build.mjs"
Cohesion: 0.09
Nodes (20): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+12 more)

### Community 46 - "TradeIn.tsx"
Cohesion: 0.17
Nodes (14): key, label(), Next, TradeIn(), submit(), useCount(), batteries, batteryFactor (+6 more)

### Community 47 - "Page.astro"
Cohesion: 0.12
Nodes (7): Props, help, points, icons, canonical, Props, share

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
Cohesion: 0.21
Nodes (6): public.stock_alerts, public.staff_save_product(), public.staff_counts(), public.staff_save_product(), public.export_shop(), public.export_shop()

### Community 53 - "DeskProducts.tsx"
Cohesion: 0.05
Nodes (49): unsaved, fits(), needPrice, blank, Codes(), Draft, earns(), edit() (+41 more)

### Community 54 - "Handoff"
Cohesion: 0.15
Nodes (12): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 5. What failed, and why, 6. Next step, Code, Database (+4 more)

### Community 55 - "Roadmap"
Cohesion: 0.22
Nodes (9): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+1 more)

### Community 56 - "types.ts"
Cohesion: 0.11
Nodes (24): Buy(), choose(), Props, showColor(), Good, Still, Wait, Fit (+16 more)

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
Cohesion: 0.07
Nodes (30): Props, fits, inStock, Props, sale, conditionLabel(), Known, otherSpecs() (+22 more)

### Community 61 - "FitsRow.astro"
Cohesion: 0.08
Nodes (29): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), setPhone() (+21 more)

### Community 63 - "photos.ts"
Cohesion: 0.23
Nodes (10): ours(), small(), srcset(), byModel, LibraryPhoto, photoCredits(), shown(), store() (+2 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "ledger"
Cohesion: 0.28
Nodes (13): accounts(), answer(), b64(), makePass(), readPass(), start(), http(), outside() (+5 more)

### Community 66 - "Repair.tsx"
Cohesion: 0.24
Nodes (8): AuthConfig, Booked, key, Props, Props, Term, RepairPrice, TradeInValue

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
Cohesion: 0.15
Nodes (13): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+5 more)

### Community 72 - "dependencies"
Cohesion: 0.14
Nodes (14): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, uqr@0.1.3 (+6 more)

### Community 73 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 74 - "firestore.ts"
Cohesion: 0.09
Nodes (44): Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+36 more)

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
Cohesion: 0.08
Nodes (51): accessToken(), authClient(), orderSteps, repairName(), repairSteps, statusText, tradeInSteps, Account() (+43 more)

### Community 80 - "services.ts"
Cohesion: 0.29
Nodes (9): lastVisitDay(), repairModels, repairs, RepairSlug, visitTimes, schema, slugs, today() (+1 more)

### Community 81 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 82 - "buying.spec.ts"
Cohesion: 0.15
Nodes (6): launchOptions, @playwright/test, inDays(), purchase(), bag, asOwner()

### Community 83 - "alerts.spec.ts"
Cohesion: 0.10
Nodes (14): RFC-8188, [file], arrived(), order(), Sent, titles(), phoneNumber(), buy() (+6 more)

### Community 84 - "Checkout.tsx"
Cohesion: 0.12
Nodes (25): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+17 more)

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "terms.ts"
Cohesion: 0.27
Nodes (9): Shop, Props, Catalog, bagTerms(), productTerms(), repairTerms(), term(), Category (+1 more)

### Community 91 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 92 - "Hero.astro"
Cohesion: 0.29
Nodes (6): here, lines, Props, whatsapp, words, Props

### Community 93 - "Sale.astro"
Cohesion: 0.33
Nodes (6): clock, Props, section, tick(), turn(), units

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 98 - "public.save_codes"
Cohesion: 0.19
Nodes (7): public.export_shop(), product_codes_product, products_code_key, products_short_code, public.product_codes, public.save_codes(), public.set_short_code()

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292`, `RFC-8291`, `RFC-8188` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 693 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `body()` connect `api.ts` to `supabase.ts`, `lib/backup.ts`, `staff/device.ts`, `services.ts`, `globals.js`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `desk-types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._
- **Why does `preact` connect `Desk.tsx` to `package.json`, `codes.ts`, `DeskLedger.tsx`, `DeskBuying.tsx`, `SendError`, `DeskOrder.tsx`, `choice.ts`, `DeskAlerts.tsx`, `DeskDashboard.tsx`, `scan.ts`, `Finder.tsx`, `DeskPaper.tsx`, `money`, `TradeIn.tsx`, `DeskProducts.tsx`, `types.ts`, `Repair.tsx`, `pendulums`, `dependencies`, `Note`, `Checkout.tsx`, `Truck.tsx`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11688311688311688 - nodes in this community are weakly interconnected._
- **Why does `constructor()` connect `globals.js` to `api.ts`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._