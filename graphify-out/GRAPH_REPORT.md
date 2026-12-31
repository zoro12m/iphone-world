# Graph Report - iphone-world  (2026-12-31)

## Corpus Check
- 311 files · ~317,561 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 5, .woff2 4, .webmanifest 2)

## Summary
- 2690 nodes · 7429 edges · 125 communities (107 shown, 18 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 85 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8df71dcf`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- DeskDashboard.tsx
- package.json
- GiftCard.tsx
- build-sample.mjs
- studio.ts
- How it works
- money
- DeskProducts.tsx
- Checkout.tsx
- lib/photos.ts
- supabase.ts
- public.orders
- pages/index.astro
- DeskLedger.tsx
- desk-types.ts
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- desk.ts
- ledger.mjs
- Note
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- lib/card.ts
- Finder.tsx
- build-preview.mjs
- Icon.astro
- api.ts
- firebase.js
- Hero.astro
- pieces.ts
- config/shop.ts
- public.products
- vitest
- client/photos.ts
- 20261224060054_staff_accounts_stock_and_sales.sql
- 20261226060720_ledger_requests.sql
- Linking the shop with the money ledger
- store.test.ts
- build.mjs
- DeskPaper.tsx
- lib/cutout.ts
- ledger-check.ts
- Store
- core.js
- check.mjs
- 20261224115259_money_fit_and_visits.sql
- studio.test.ts
- catalog.ts
- Roadmap
- select
- Putting it online
- Brands.astro
- 5. What failed, and why
- Today.astro
- film.test.ts
- early.ts
- Guide.tsx
- vitest
- Editor
- gateway.mjs
- scan.ts
- Page.astro
- Repair.tsx
- work.mjs
- public.order_items
- wave
- Head.astro
- [slug].astro
- DeskPrices.tsx
- backup.test.ts
- page.js
- Until.astro
- 20261224055737_baseline.sql
- buying.spec.ts
- alerts.spec.ts
- tests_e2e_helpers_expect
- The trial copy
- openPhoto
- cloudflare.js
- desk.ts
- dependencies
- Header.astro
- Desk.tsx
- scripts
- iPhone World: notes for the developer
- terms.ts
- daily.spec.ts
- cloudflare.config.ts
- goods.mjs
- Handoff
- supabase.ts
- heic
- codes.ts
- DeskPaper.tsx
- shop.mjs
- ledger
- trial/package.json
- dataApi
- films.ts
- look
- @playwright/test
- Truck.tsx
- submissionKey
- cutter.js
- globals.js
- astro.config.mjs
- restore-backup.mjs
- same
- iPhone World
- big/README.md

## God Nodes (most connected - your core abstractions)
1. `money()` - 86 edges
2. `Note()` - 70 edges
3. `useSubmit()` - 64 edges
4. `public.products` - 51 edges
5. `SendError` - 48 edges
6. `ApiError` - 45 edges
7. `public.orders` - 45 edges
8. `Field()` - 42 edges
9. `body()` - 41 edges
10. `Editor()` - 40 edges

## Surprising Connections (you probably didn't know these)
- `3. Files involved` --references--> `useMore()`  [INFERRED]
  handoff.md → src/islands/desk-parts.tsx
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `4. What changed` --references--> `tryPrice()`  [INFERRED]
  handoff.md → src/islands/desk-types.ts

## Import Cycles
- None detected.

## Communities (125 total, 18 thin omitted)

### Community 0 - "DeskDashboard.tsx"
Cohesion: 0.16
Nodes (19): justMade, linkTo(), Sales, Bars(), Change(), count(), Dashboard(), late() (+11 more)

### Community 1 - "package.json"
Cohesion: 0.12
Nodes (20): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+12 more)

### Community 2 - "GiftCard.tsx"
Cohesion: 0.14
Nodes (26): The gift card, forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), onCard() (+18 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.12
Nodes (27): Box, buttons(), clamp(), Corners, extent(), findCorners(), meet(), side() (+19 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (25): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, How it works, Motion (+17 more)

### Community 6 - "money"
Cohesion: 0.05
Nodes (83): clock(), dayName(), dayOf(), Empty(), kindOf(), onDay(), Question, Sort (+75 more)

### Community 7 - "DeskProducts.tsx"
Cohesion: 0.07
Nodes (44): Staff desk, FindBox(), Heads(), More(), sorted(), useMore(), looseName(), Movement (+36 more)

### Community 8 - "Checkout.tsx"
Cohesion: 0.10
Nodes (30): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+22 more)

### Community 9 - "lib/photos.ts"
Cohesion: 0.18
Nodes (14): again, cuts, ours(), SMALL, small(), srcset(), byModel, LibraryPhoto (+6 more)

### Community 10 - "supabase.ts"
Cohesion: 0.13
Nodes (21): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+13 more)

### Community 11 - "public.orders"
Cohesion: 0.07
Nodes (40): public.orders, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.claim_notifications(), public.my_activity(), public.new_reference() (+32 more)

### Community 12 - "pages/index.astro"
Cohesion: 0.08
Nodes (36): Phones of the ledger, edges(), small, Props, isAvailable(), isGone(), isPhone(), onSale() (+28 more)

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.08
Nodes (51): LedgerPhone, Part, Screen, about(), areaOf(), Check(), differencesOf(), nameOfPhone() (+43 more)

### Community 14 - "desk-types.ts"
Cohesion: 0.07
Nodes (49): qrCode(), Alert, Customer, DeskCategory, DeskData, DeskProduct, DeskZone, find() (+41 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.14
Nodes (25): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+17 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.24
Nodes (13): Product, addPhone(), addToBag(), asOwner(), cards(), choose(), fillCheckout(), owner (+5 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.13
Nodes (20): Asked, asked(), decide(), desk(), everything, has(), inShop(), link() (+12 more)

### Community 20 - "desk.ts"
Cohesion: 0.07
Nodes (45): RFC-8188, RFC-8292, fromBase64(), toBase64(), canWriteTo(), forget(), Listening, listening() (+37 more)

### Community 21 - "ledger.mjs"
Cohesion: 0.04
Nodes (41): all_, at, back, bills, book, byName, can, colors (+33 more)

### Community 22 - "Note"
Cohesion: 0.05
Nodes (81): preact, @supabase/auth-js, accessToken(), authClient(), send(), SendError, statusText, Account() (+73 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.12
Nodes (21): public.book_repair(), public.repair_prices, public.book_repair(), public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases (+13 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.05
Nodes (53): madeFor(), suits(), accessories, animate(), change(), apply(), less(), other() (+45 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.09
Nodes (42): Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+34 more)

### Community 28 - "lib/card.ts"
Cohesion: 0.09
Nodes (30): list, part, Props, Props, Props, Props, wait(), touched() (+22 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 31 - "Icon.astro"
Cohesion: 0.24
Nodes (6): Props, points, IconName, icons, Line, Hit

### Community 32 - "api.ts"
Cohesion: 0.07
Nodes (62): zod, ApiError, body(), clean(), endpoint(), field, json(), Limiter (+54 more)

### Community 33 - "firebase.js"
Cohesion: 0.07
Nodes (19): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), EmailAuthProvider, getDocFromServer(), getDocsFromServer() (+11 more)

### Community 34 - "Hero.astro"
Cohesion: 0.13
Nodes (14): font, icon(), shot(), square(), lines, Props, whatsapp, words (+6 more)

### Community 36 - "pieces.ts"
Cohesion: 0.13
Nodes (20): Props, Bought, Good, Speed, standing(), Still, toBuy(), Wait (+12 more)

### Community 37 - "config/shop.ts"
Cohesion: 0.08
Nodes (25): ends, known, { shop }, Props, ways, whatsapp, Props, says (+17 more)

### Community 38 - "public.products"
Cohesion: 0.09
Nodes (30): public.delivery_zones, public.products, public.settings, public.price_order(), public.public_history(), public.price_order(), public.staff_move_stock(), public.end_sale() (+22 more)

### Community 39 - "vitest"
Cohesion: 0.20
Nodes (7): vitest, ApiError, asked, env, images, png, said

### Community 40 - "client/photos.ts"
Cohesion: 0.18
Nodes (15): clear(), develop(), draw(), fetchPhoto(), ownAddress(), pack(), Picture, prepare() (+7 more)

### Community 41 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.11
Nodes (19): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_change_password(), public.staff_customers() (+11 more)

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.11
Nodes (22): public.ledger_link, ledger_requests_new_idx, ledger_requests_open_idx, ledger_requests_order_idx, ledger_requests_payment_idx, ledger_requests_phone_idx, ledger_requests_repair_idx, ledger_requests_sale_idx (+14 more)

### Community 43 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 44 - "store.test.ts"
Cohesion: 0.19
Nodes (7): Asked, busyShop(), order(), pool, raw(), rpc(), setStock()

### Community 45 - "build.mjs"
Cohesion: 0.08
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 46 - "DeskPaper.tsx"
Cohesion: 0.21
Nodes (8): pendulums(), draw(), step(), tick(), wake(), Room(), flip(), move()

### Community 47 - "lib/cutout.ts"
Cohesion: 0.12
Nodes (18): arrows, corners, FrameWindow(), drag(), around(), cleanEdges(), findSubject(), Frame (+10 more)

### Community 48 - "ledger-check.ts"
Cohesion: 0.20
Nodes (7): Difference, differences(), Goods, live, Phone, Side, diff()

### Community 50 - "core.js"
Cohesion: 0.16
Nodes (18): DB, LEDGER, make(), tables, pictures(), web, books(), cents() (+10 more)

### Community 51 - "check.mjs"
Cohesion: 0.08
Nodes (20): wide, drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf(), R (+12 more)

### Community 52 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.14
Nodes (15): public.stock_alerts, public.staff_save_product(), public.staff_counts(), public.staff_save_product(), public.export_shop(), public.export_shop(), public.export_shop(), public.staff_save_product() (+7 more)

### Community 53 - "studio.test.ts"
Cohesion: 0.31
Nodes (7): at(), Colour, dot, ends(), orange, phone(), picture()

### Community 54 - "catalog.ts"
Cohesion: 0.09
Nodes (27): astro, repairs, clearPagesNow(), complete(), example, forgetCatalog(), getCatalog(), load() (+19 more)

### Community 55 - "Roadmap"
Cohesion: 0.20
Nodes (10): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+2 more)

### Community 56 - "select"
Cohesion: 0.44
Nodes (8): like(), openAndRecent(), searchWords(), work, Work, select(), GET, GET

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "Brands.astro"
Cohesion: 0.17
Nodes (11): isStill(), setStill(), Props, round, wide, brandsFrom(), rounds(), toShop() (+3 more)

### Community 60 - "5. What failed, and why"
Cohesion: 0.22
Nodes (9): 5. What failed, and why, Code, Database, Decisions and design, Going online, Testing, Asker(), close() (+1 more)

### Community 61 - "Today.astro"
Cohesion: 0.16
Nodes (13): markFits(), listeners, model, onPhone(), cards, perModel, places, Props (+5 more)

### Community 63 - "film.test.ts"
Cohesion: 0.11
Nodes (21): Film, keep(), put(), makeFilm(), makeFilm(), wrong(), addFilm(), bitsFor() (+13 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "Guide.tsx"
Cohesion: 0.08
Nodes (47): myPhone(), setPhone(), curves, show(), amounts, Guide(), go(), next() (+39 more)

### Community 66 - "vitest"
Cohesion: 0.12
Nodes (23): fits(), choose(), flip(), same(), known(), Taps(), colourFamilies, alike (+15 more)

### Community 67 - "Editor"
Cohesion: 0.12
Nodes (10): 4. What changed, Editor(), at(), leave(), sizePrice(), text(), shade(), today() (+2 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "scan.ts"
Cohesion: 0.14
Nodes (17): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+9 more)

### Community 70 - "Page.astro"
Cohesion: 0.12
Nodes (6): ~/client/move.js?raw, ~/fonts/inter.woff2?url, ~/fonts/poppins-800.woff2?url, canonical, Props, share

### Community 71 - "Repair.tsx"
Cohesion: 0.09
Nodes (31): AuthConfig, lastVisitDay(), orderSteps, repairModels, repairName(), RepairSlug, repairSteps, tradeInSteps (+23 more)

### Community 72 - "work.mjs"
Cohesion: 0.07
Nodes (27): act(), list(), cents(), owner, person(), at, book, cell() (+19 more)

### Community 73 - "public.order_items"
Cohesion: 0.23
Nodes (15): public.order_items, public.promo_codes, public.notifications, public.place_order(), public.staff_set_order_status(), public.place_order(), public.staff_set_order_status(), public.place_order() (+7 more)

### Community 74 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 75 - "Head.astro"
Cohesion: 0.20
Nodes (6): Props, help, Props, Props, Props, refs

### Community 76 - "[slug].astro"
Cohesion: 0.06
Nodes (49): toFinish(), lacks(), families, familyOf(), fitsText(), iphones, Fit, fitUnknown() (+41 more)

### Community 77 - "DeskPrices.tsx"
Cohesion: 0.10
Nodes (34): answer(), ask(), attempt(), sure(), isBack(), Promo, stop(), leave() (+26 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 80 - "Until.astro"
Cohesion: 0.33
Nodes (6): lastDay, Props, strip, tick(), turn(), units

### Community 81 - "20261224055737_baseline.sql"
Cohesion: 0.15
Nodes (13): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+5 more)

### Community 83 - "alerts.spec.ts"
Cohesion: 0.18
Nodes (6): arrived(), order(), Sent, titles(), phoneNumber(), buy()

### Community 84 - "tests_e2e_helpers_expect"
Cohesion: 0.11
Nodes (8): @axe-core/playwright, add(), blue, lit, wall, signIn(), pages, areas

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "openPhoto"
Cohesion: 0.28
Nodes (6): Finding things, kind(), Opened, openPhoto(), other(), readable()

### Community 91 - "desk.ts"
Cohesion: 0.14
Nodes (16): MOST_REVIEWS, readReviews(), WORDS, readSettings(), SettingRow, upsert(), amount, barcode (+8 more)

### Community 92 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, astro@^7.5.3, @fontsource-variable/mona-sans@^5.3.1, mediabunny@1.66.8, preact@^11.3.0, @supabase/auth-js@^2.121.0, uqr@0.1.3, zod@^4.6.7 (+3 more)

### Community 93 - "Header.astro"
Cohesion: 0.16
Nodes (11): bagCount(), linkFor(), counts, links, mine, nav, pages, previous (+3 more)

### Community 94 - "Desk.tsx"
Cohesion: 0.09
Nodes (24): Again(), areas, Desk(), leave(), load(), out(), save(), start() (+16 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 98 - "terms.ts"
Cohesion: 0.53
Nodes (5): bagTerms(), productTerms(), repairTerms(), Term, term()

### Community 99 - "daily.spec.ts"
Cohesion: 0.22
Nodes (3): newProduct(), accessories(), deliver()

### Community 101 - "goods.mjs"
Cohesion: 0.19
Nodes (18): between(), chance(), from(), good(), odd, others, phones, price() (+10 more)

### Community 102 - "Handoff"
Cohesion: 0.29
Nodes (7): 1. The goal, 2. Where things stand, 3. Files involved, 6. Next step, 7. Important, 8. Working on it, Handoff

### Community 103 - "supabase.ts"
Cohesion: 0.13
Nodes (32): deliverNotifications(), Notification, notifySoon(), telegram(), call(), customerId(), DbError, headers() (+24 more)

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 106 - "codes.ts"
Cohesion: 0.14
Nodes (19): notFound(), scanned(), add(), typed(), enter(), pick(), cleanCode(), Coded (+11 more)

### Community 107 - "DeskPaper.tsx"
Cohesion: 0.14
Nodes (20): Booking, Order, Person, Trade, day(), ended(), Foot(), Head() (+12 more)

### Community 108 - "shop.mjs"
Cohesion: 0.12
Nodes (15): browser, screens, sizes, near(), staff(), to(), all(), base (+7 more)

### Community 109 - "ledger"
Cohesion: 0.28
Nodes (13): accounts(), answer(), b64(), makePass(), readPass(), start(), http(), outside() (+5 more)

### Community 110 - "trial/package.json"
Cohesion: 0.18
Nodes (12): esbuild, onnxruntime-web, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, onnxruntime-web@1.31.1, description, name (+4 more)

### Community 111 - "dataApi"
Cohesion: 0.48
Nodes (11): bad(), condition(), dataApi(), columns(), statement(), group(), name(), parts() (+3 more)

### Community 112 - "films.ts"
Cohesion: 0.35
Nodes (9): keepFilm(), Kind, kindOf(), place(), readFilm(), room(), starts, store() (+1 more)

### Community 113 - "look"
Cohesion: 0.67
Nodes (4): ago(), look(), table(), talk()

### Community 114 - "@playwright/test"
Cohesion: 0.29
Nodes (3): launchOptions, @playwright/test, bag

### Community 115 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 120 - "cutter.js"
Cohesion: 0.40
Nodes (4): cutter(), follow(), MEAN, SPREAD

### Community 121 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 122 - "astro.config.mjs"
Cohesion: 0.40
Nodes (4): @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @astrojs/cloudflare, @astrojs/preact

### Community 124 - "same"
Cohesion: 0.67
Nodes (4): desk(), keeps(), shelves(), same()

### Community 125 - "iPhone World"
Cohesion: 0.67
Nodes (3): Change the usual things, iPhone World, Run it

## Knowledge Gaps
- **8 isolated node(s):** `astro/tsconfigs/strict`, `RFC-8188`, `RFC-8292`, `RFC-8291`, `RFC-8291` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 914 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `package.json`, `GiftCard.tsx`, `money`, `Checkout.tsx`, `lib/photos.ts`, `desk-types.ts`, `desk.ts`, `lib/ledger.ts`, `pieces.ts`, `config/shop.ts`, `store.test.ts`, `build.mjs`, `lib/cutout.ts`, `studio.test.ts`, `Brands.astro`, `film.test.ts`, `Guide.tsx`, `vitest`, `DeskPrices.tsx`, `backup.test.ts`, `desk.ts`, `codes.ts`, `DeskPaper.tsx`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `astro/tsconfigs/strict`, `RFC-8188`, `RFC-8292` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._
- **Why does `preact` connect `Note` to `DeskDashboard.tsx`, `package.json`, `GiftCard.tsx`, `money`, `DeskProducts.tsx`, `Checkout.tsx`, `DeskLedger.tsx`, `desk-types.ts`, `DeskAlerts.tsx`, `Finder.tsx`, `Hero.astro`, `lib/cutout.ts`, `Guide.tsx`, `Repair.tsx`, `DeskPrices.tsx`, `dependencies`, `Desk.tsx`, `DeskPaper.tsx`, `Truck.tsx`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `GiftCard.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1408199643493761 - nodes in this community are weakly interconnected._
- **Why does `@playwright/test` connect `@playwright/test` to `package.json`, `helpers.ts`, `ledger.spec.ts`, `Hero.astro`, `check.mjs`, `buying.spec.ts`, `alerts.spec.ts`, `tests_e2e_helpers_expect`, `daily.spec.ts`, `desk.spec.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._