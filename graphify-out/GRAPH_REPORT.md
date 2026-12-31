# Graph Report - iphone-world  (2026-12-31)

## Corpus Check
- 320 files · ~337,752 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 5, .woff2 4, .webmanifest 2)

## Summary
- 2858 nodes · 8005 edges · 121 communities (108 shown, 13 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 95 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6f9fd2ea`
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
- Editor
- Checkout.tsx
- pages/index.astro
- lib/backup.ts
- public.orders
- pieces.ts
- DeskLedger.tsx
- DeskBuying.tsx
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- desk.ts
- ledger.mjs
- useSubmit
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- types.ts
- Finder.tsx
- build-preview.mjs
- readHome
- api.ts
- firebase.js
- Hero.astro
- DeskHome.tsx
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
- DeskCheck.tsx
- Store
- core.js
- check.mjs
- 20261224115259_money_fit_and_visits.sql
- bag.ts
- catalog.ts
- Roadmap
- requireStaff
- launch.md
- Putting it online
- Brands.astro
- 5. What failed, and why
- fit.ts
- film.test.ts
- early.ts
- Guide.tsx
- Account.tsx
- DeskScan.tsx
- gateway.mjs
- scan.ts
- Page.astro
- Note
- work.mjs
- public.order_items
- planets.ts
- small
- [slug].astro
- DeskProducts.tsx
- backup.test.ts
- page.js
- Until.astro
- 20261224055737_baseline.sql
- buying.spec.ts
- alerts.spec.ts
- cutout.spec.ts
- The trial copy
- between
- cloudflare.js
- desk.ts
- package.json
- Track.tsx
- Desk.tsx
- scripts
- iPhone World: notes for the developer
- shatter.ts
- @playwright/test
- Buy.tsx
- goods.mjs
- paint
- supabase.ts
- heic
- SendError
- desk-types.ts
- shop.mjs
- ledger
- trial/package.json
- dataApi
- films.ts
- ok
- findCorners
- openPhoto
- submissionKey
- Planets.astro
- cutter.js
- globals.js
- big/README.md

## God Nodes (most connected - your core abstractions)
1. `money()` - 87 edges
2. `Note()` - 76 edges
3. `useSubmit()` - 70 edges
4. `public.products` - 51 edges
5. `SendError` - 50 edges
6. `Field()` - 47 edges
7. `ApiError` - 45 edges
8. `public.orders` - 45 edges
9. `body()` - 41 edges
10. `Editor()` - 41 edges

## Surprising Connections (you probably didn't know these)
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `3. Files involved` --references--> `Rooms()`  [INFERRED]
  handoff.md → src/islands/desk-parts.tsx
- `3. Files involved` --references--> `useMore()`  [INFERRED]
  handoff.md → src/islands/desk-parts.tsx
- `4. What changed` --references--> `tryPrice()`  [INFERRED]
  handoff.md → src/islands/desk-types.ts

## Import Cycles
- None detected.

## Communities (121 total, 13 thin omitted)

### Community 0 - "DeskDashboard.tsx"
Cohesion: 0.14
Nodes (27): repairName(), runsLow(), toFinish(), tryPrice(), differencesOf(), Bars(), Change(), count() (+19 more)

### Community 1 - "package.json"
Cohesion: 0.10
Nodes (21): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, cf@^1.4.0, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1 (+13 more)

### Community 2 - "GiftCard.tsx"
Cohesion: 0.14
Nodes (27): The gift card, forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), onCard() (+19 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.11
Nodes (19): categories, extra(), phone(), plain(), product(), products, q(), repair (+11 more)

### Community 4 - "studio.ts"
Cohesion: 0.10
Nodes (32): 4. What changed, around(), cleanEdges(), share(), Box, buttons(), clamp(), Corners (+24 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (24): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, How it works, Motion (+16 more)

### Community 6 - "money"
Cohesion: 0.07
Nodes (46): clock(), dayName(), dayOf(), Empty(), kindOf(), More(), onDay(), Question (+38 more)

### Community 7 - "Editor"
Cohesion: 0.06
Nodes (39): answer(), ask(), leave(), give(), fits(), Editor(), at(), choose() (+31 more)

### Community 8 - "Checkout.tsx"
Cohesion: 0.12
Nodes (22): Checkout(), answerFor(), gone(), isAsked(), refresh(), submit(), unitOf(), Extra (+14 more)

### Community 9 - "pages/index.astro"
Cohesion: 0.07
Nodes (32): items, list, part, Props, small, again, cutOf(), cuts (+24 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.29
Nodes (13): backupsOn(), copies(), lastCopy(), makeCopy(), openCopy(), join(), readEnd(), store() (+5 more)

### Community 11 - "public.orders"
Cohesion: 0.07
Nodes (40): public.orders, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.claim_notifications(), public.my_activity(), public.new_reference() (+32 more)

### Community 12 - "pieces.ts"
Cohesion: 0.14
Nodes (20): Props, DeskProduct, Bought, Line, Good, Speed, standing(), Still (+12 more)

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.13
Nodes (36): Staff desk, attempt(), sure(), aboutPhone(), ago(), Alike, alike(), Doors (+28 more)

### Community 14 - "DeskBuying.tsx"
Cohesion: 0.08
Nodes (36): unsaved, readPick(), Buying(), Draft, Form(), cost(), count(), put() (+28 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.13
Nodes (27): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+19 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.13
Nodes (22): @axe-core/playwright, order(), bag, addPhone(), addToBag(), cards(), choose(), fillCheckout() (+14 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.12
Nodes (22): accessories(), Asked, asked(), decide(), deliver(), desk(), everything, has() (+14 more)

### Community 20 - "desk.ts"
Cohesion: 0.10
Nodes (36): RFC-8292, canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo() (+28 more)

### Community 21 - "ledger.mjs"
Cohesion: 0.04
Nodes (45): all_, at, back, bills, book, byName, can, colors (+37 more)

### Community 22 - "useSubmit"
Cohesion: 0.09
Nodes (51): Boxes(), submit(), Room, Rooms(), useSaved(), Quick(), dueFor(), GiftCards() (+43 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.12
Nodes (21): public.book_repair(), public.repair_prices, public.book_repair(), public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases (+13 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.04
Nodes (53): edges(), Props, accessories, animate(), change(), apply(), less(), other() (+45 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.08
Nodes (51): Buy stock, not money out, fromBase64(), toBase64(), clearPagesNow(), about(), allowedIn(), answers, answersIn() (+43 more)

### Community 28 - "types.ts"
Cohesion: 0.08
Nodes (40): Props, Props, Props, Props, Card, cardHtml(), drawn, held() (+32 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 31 - "readHome"
Cohesion: 0.50
Nodes (3): readHome(), row(), whole()

### Community 32 - "api.ts"
Cohesion: 0.07
Nodes (58): zod, repairs, ApiError, body(), clean(), endpoint(), field, Limiter (+50 more)

### Community 33 - "firebase.js"
Cohesion: 0.07
Nodes (19): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), EmailAuthProvider, getDocFromServer(), getDocsFromServer() (+11 more)

### Community 34 - "Hero.astro"
Cohesion: 0.29
Nodes (6): font, icon(), shot(), square(), curves, logo

### Community 36 - "DeskHome.tsx"
Cohesion: 0.07
Nodes (44): The home page, fetchPhoto(), ownAddress(), about, Banner(), keep(), Keep(), Moves() (+36 more)

### Community 37 - "config/shop.ts"
Cohesion: 0.10
Nodes (23): ends, known, { shop }, Props, ways, whatsapp, belt, calm (+15 more)

### Community 38 - "public.products"
Cohesion: 0.09
Nodes (30): public.delivery_zones, public.products, public.settings, public.price_order(), public.public_history(), public.price_order(), public.staff_move_stock(), public.end_sale() (+22 more)

### Community 39 - "vitest"
Cohesion: 0.15
Nodes (8): vitest@^5.1.2, vitest, ApiError, asked, env, images, png, said

### Community 40 - "client/photos.ts"
Cohesion: 0.14
Nodes (22): clear(), develop(), draw(), pack(), Picture, prepare(), Shot, shrink() (+14 more)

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
Cohesion: 0.09
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 46 - "DeskPaper.tsx"
Cohesion: 0.21
Nodes (8): pendulums(), draw(), step(), tick(), wake(), Room(), flip(), move()

### Community 47 - "lib/cutout.ts"
Cohesion: 0.15
Nodes (13): arrows, corners, FrameWindow(), drag(), findSubject(), Frame, Grip, moveFrame() (+5 more)

### Community 48 - "DeskCheck.tsx"
Cohesion: 0.08
Nodes (37): DeskData, LedgerPhone, about(), areaOf(), Check(), details(), InLedger(), nameOfPhone() (+29 more)

### Community 50 - "core.js"
Cohesion: 0.16
Nodes (18): DB, LEDGER, make(), tables, pictures(), web, books(), cents() (+10 more)

### Community 51 - "check.mjs"
Cohesion: 0.08
Nodes (20): wide, drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf(), R (+12 more)

### Community 52 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.14
Nodes (15): public.stock_alerts, public.staff_save_product(), public.staff_counts(), public.staff_save_product(), public.export_shop(), public.export_shop(), public.export_shop(), public.staff_save_product() (+7 more)

### Community 53 - "bag.ts"
Cohesion: 0.20
Nodes (20): addToBag(), allInBag(), bagLines(), clearBag(), heed(), held(), inBag(), lineKey() (+12 more)

### Community 54 - "catalog.ts"
Cohesion: 0.09
Nodes (27): astro, clearPages(), complete(), example, getCatalog(), load(), pageCache, env (+19 more)

### Community 55 - "Roadmap"
Cohesion: 0.20
Nodes (10): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+2 more)

### Community 56 - "requireStaff"
Cohesion: 0.14
Nodes (25): like(), openAndRecent(), searchWords(), work, Work, ledgerState(), encoder, endSession() (+17 more)

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "Brands.astro"
Cohesion: 0.38
Nodes (5): isStill(), setStill(), Props, round, wide

### Community 60 - "5. What failed, and why"
Cohesion: 0.15
Nodes (12): 1. The goal, 2. Where things stand, 5. What failed, and why, 6. Next step, 7. Important, 8. Working on it, Code, Database (+4 more)

### Community 61 - "fit.ts"
Cohesion: 0.06
Nodes (41): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), setPhone() (+33 more)

### Community 63 - "film.test.ts"
Cohesion: 0.11
Nodes (21): Film, keep(), put(), makeFilm(), makeFilm(), wrong(), addFilm(), bitsFor() (+13 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "Guide.tsx"
Cohesion: 0.08
Nodes (43): amounts, Guide(), Packed, Shot(), Steps(), Next, anything, Choice (+35 more)

### Community 66 - "Account.tsx"
Cohesion: 0.11
Nodes (25): @supabase/auth-js, accessToken(), authClient(), AuthConfig, ease(), Side, wave(), draw() (+17 more)

### Community 67 - "DeskScan.tsx"
Cohesion: 0.11
Nodes (33): canOpen(), find(), Go, nameOf(), Part, pickOf(), putPiece(), phoneLink() (+25 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "scan.ts"
Cohesion: 0.07
Nodes (39): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+31 more)

### Community 70 - "Page.astro"
Cohesion: 0.07
Nodes (17): ~/client/move.js?raw, help, Props, Props, Props, ~/fonts/inter.woff2?url, ~/fonts/poppins-800.woff2?url, canonical (+9 more)

### Community 71 - "Note"
Cohesion: 0.07
Nodes (42): preact, send(), Props, points, IconName, icons, lastVisitDay(), Ask() (+34 more)

### Community 72 - "work.mjs"
Cohesion: 0.08
Nodes (26): act(), list(), cents(), owner, at, book, cell(), counter() (+18 more)

### Community 73 - "public.order_items"
Cohesion: 0.23
Nodes (15): public.order_items, public.promo_codes, public.notifications, public.place_order(), public.staff_set_order_status(), public.place_order(), public.staff_set_order_status(), public.place_order() (+7 more)

### Community 74 - "planets.ts"
Cohesion: 0.17
Nodes (17): begin(), blank(), cutUp(), lessMotion, looks, met(), photograph(), sheet() (+9 more)

### Community 75 - "small"
Cohesion: 0.73
Nodes (4): ours(), SMALL, small(), srcset()

### Community 76 - "[slug].astro"
Cohesion: 0.05
Nodes (51): The visitor's iPhone, Props, fitsList(), Fit, fitUnknown(), Grouped, groupName(), groupOf() (+43 more)

### Community 77 - "DeskProducts.tsx"
Cohesion: 0.07
Nodes (41): FindBox(), Heads(), sorted(), useMore(), isBack(), isRef(), linkTo(), looseName() (+33 more)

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

### Community 82 - "buying.spec.ts"
Cohesion: 0.25
Nodes (4): on(), shopDay(), inDays(), purchase()

### Community 83 - "alerts.spec.ts"
Cohesion: 0.14
Nodes (10): RFC-8188, arrived(), Sent, titles(), newDevice(), newKey(), TestDevice, unlock() (+2 more)

### Community 84 - "cutout.spec.ts"
Cohesion: 0.12
Nodes (5): [file], add(), blue, lit, wall

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "between"
Cohesion: 0.27
Nodes (18): alpha(), between(), circle(), clamp(), drawBits(), drawBurst(), drawCracks(), stroke() (+10 more)

### Community 91 - "desk.ts"
Cohesion: 0.09
Nodes (27): brandsFrom(), rounds(), MOST_REVIEWS, readReviews(), WORDS, SettingRow, update(), upsert() (+19 more)

### Community 92 - "package.json"
Cohesion: 0.13
Nodes (15): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, mediabunny@1.66.8, preact@^11.3.0, @supabase/auth-js@^2.121.0 (+7 more)

### Community 93 - "Track.tsx"
Cohesion: 0.18
Nodes (12): orderSteps, RepairSlug, repairSteps, statusText, tradeInSteps, visitTimes, Found, Journey() (+4 more)

### Community 94 - "Desk.tsx"
Cohesion: 0.12
Nodes (22): 3. Files involved, Again(), Desk(), badge(), load(), out(), save(), start() (+14 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 98 - "shatter.ts"
Cohesion: 0.23
Nodes (13): Bit, Piece, World, away(), Broken, chance(), cut(), massOf() (+5 more)

### Community 99 - "@playwright/test"
Cohesion: 0.14
Nodes (5): launchOptions, @playwright/test, Product, asOwner(), signIn()

### Community 100 - "Buy.tsx"
Cohesion: 0.21
Nodes (8): LIMIT, onBag(), Buy(), add(), choose(), showColor(), linkOf(), choiceQuery()

### Community 101 - "goods.mjs"
Cohesion: 0.19
Nodes (18): between(), chance(), from(), good(), odd, others, phones, price() (+10 more)

### Community 102 - "paint"
Cohesion: 0.22
Nodes (11): calm(), chips(), explode(), hit(), knock(), paint(), pick(), run() (+3 more)

### Community 103 - "supabase.ts"
Cohesion: 0.35
Nodes (8): call(), DbError, headers(), readPhoto(), rpcBytes(), uploadPhoto(), GET(), types

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 106 - "SendError"
Cohesion: 0.26
Nodes (10): SendError, say(), submit(), start(), submit(), productOf(), number(), optional() (+2 more)

### Community 107 - "desk-types.ts"
Cohesion: 0.08
Nodes (36): Alert, Booking, Customer, DeskCategory, DeskZone, Doing, GiftDue, GiftGiven (+28 more)

### Community 108 - "shop.mjs"
Cohesion: 0.14
Nodes (12): browser, screens, sizes, all(), base, COUNT, data, parts (+4 more)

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
Cohesion: 0.27
Nodes (11): json(), keepFilm(), Kind, kindOf(), place(), readFilm(), room(), starts (+3 more)

### Community 113 - "ok"
Cohesion: 0.32
Nodes (8): ago(), look(), near(), staff(), table(), talk(), to(), ok()

### Community 114 - "findCorners"
Cohesion: 0.24
Nodes (8): extent(), findCorners(), meet(), side(), size(), hull(), outline(), turn()

### Community 115 - "openPhoto"
Cohesion: 0.28
Nodes (6): Finding things, kind(), Opened, openPhoto(), other(), readable()

### Community 117 - "Planets.astro"
Cohesion: 0.36
Nodes (5): idle(), wake(), worlds, huawei, samsung

### Community 120 - "cutter.js"
Cohesion: 0.40
Nodes (4): cutter(), follow(), MEAN, SPREAD

### Community 121 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

## Knowledge Gaps
- **8 isolated node(s):** `astro/tsconfigs/strict`, `RFC-8292`, `RFC-8291`, `JWT_SECRET`, `~/fonts/inter.woff2?url` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 941 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `DeskDashboard.tsx`, `package.json`, `GiftCard.tsx`, `studio.ts`, `money`, `Editor`, `pieces.ts`, `lib/ledger.ts`, `DeskHome.tsx`, `config/shop.ts`, `store.test.ts`, `lib/cutout.ts`, `DeskCheck.tsx`, `bag.ts`, `film.test.ts`, `Guide.tsx`, `DeskScan.tsx`, `scan.ts`, `small`, `[slug].astro`, `backup.test.ts`, `buying.spec.ts`, `alerts.spec.ts`, `desk.ts`, `shatter.ts`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `astro/tsconfigs/strict`, `RFC-8292`, `RFC-8291` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DeskDashboard.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14112903225806453 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `DeskDashboard.tsx` to `GiftCard.tsx`, `money`, `Checkout.tsx`, `DeskBuying.tsx`, `useSubmit`, `shop/index.astro`, `types.ts`, `DeskHome.tsx`, `DeskCheck.tsx`, `catalog.ts`, `Guide.tsx`, `Account.tsx`, `DeskScan.tsx`, `scan.ts`, `Note`, `[slug].astro`, `DeskProducts.tsx`, `Track.tsx`, `Buy.tsx`, `desk-types.ts`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Why does `preact` connect `Note` to `DeskDashboard.tsx`, `package.json`, `GiftCard.tsx`, `money`, `Checkout.tsx`, `DeskLedger.tsx`, `DeskBuying.tsx`, `DeskAlerts.tsx`, `useSubmit`, `Finder.tsx`, `Hero.astro`, `DeskHome.tsx`, `lib/cutout.ts`, `DeskCheck.tsx`, `Guide.tsx`, `Account.tsx`, `DeskScan.tsx`, `scan.ts`, `DeskProducts.tsx`, `package.json`, `Track.tsx`, `Desk.tsx`, `Buy.tsx`, `desk-types.ts`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._