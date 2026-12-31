# Graph Report - iphone-world  (2026-12-31)

## Corpus Check
- 326 files · ~344,364 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 5, .woff2 4, .webmanifest 2)

## Summary
- 2869 nodes · 8071 edges · 126 communities (110 shown, 16 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 93 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fcae264b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- choice.ts
- package.json
- GiftCard.tsx
- build-sample.mjs
- studio.ts
- How it works
- money
- vitest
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
- kind.ts
- Finder.tsx
- build-preview.mjs
- home.ts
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
- ledger-check.ts
- Store
- core.js
- check.mjs
- 20261224115259_money_fit_and_visits.sql
- bag.ts
- catalog.ts
- Roadmap
- requireStaff
- Putting it online
- ApiError
- 5. What failed, and why
- Header.astro
- film.test.ts
- early.ts
- Guide.tsx
- Repair.tsx
- scan.ts
- gateway.mjs
- DeskScan.tsx
- Page.astro
- Icon.astro
- work.mjs
- public.ledger_phones
- planets.ts
- look.ts
- [slug].astro
- DeskProducts.tsx
- backup.test.ts
- page.js
- Until.astro
- public.orders
- buying.spec.ts
- alerts.spec.ts
- cutout.spec.ts
- The trial copy
- lib/photos.ts
- cloudflare.js
- desk.ts
- package.json
- Track.tsx
- desk-types.ts
- scripts
- iPhone World: notes for the developer
- Dress
- @playwright/test
- Buy.tsx
- goods.mjs
- studio.test.ts
- supabase.ts
- heic
- SendError
- DeskPaper.tsx
- shop.mjs
- ledger
- trial/package.json
- dataApi
- Truck.tsx
- ok
- findCorners
- put.ts
- Handoff
- Planets.astro
- cloudflare.config.ts
- around
- cutter.js
- globals.js
- terms.ts
- same
- iPhone World
- big/README.md

## God Nodes (most connected - your core abstractions)
1. `money()` - 89 edges
2. `Note()` - 76 edges
3. `useSubmit()` - 70 edges
4. `public.products` - 52 edges
5. `SendError` - 50 edges
6. `Field()` - 47 edges
7. `public.orders` - 46 edges
8. `ApiError` - 45 edges
9. `Editor()` - 41 edges
10. `values()` - 41 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Staff desk` --references--> `areaAt()`  [INFERRED]
  docs/how-it-works.md → src/islands/desk-types.ts
- `3. Files involved` --references--> `areaAt()`  [INFERRED]
  handoff.md → src/islands/desk-types.ts

## Import Cycles
- None detected.

## Communities (126 total, 16 thin omitted)

### Community 0 - "choice.ts"
Cohesion: 0.09
Nodes (42): Next, anything, choiceQuery(), choicesOf(), lengthen(), madeFor(), Match, match() (+34 more)

### Community 1 - "package.json"
Cohesion: 0.12
Nodes (20): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+12 more)

### Community 2 - "GiftCard.tsx"
Cohesion: 0.15
Nodes (25): The gift card, forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), onCard() (+17 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.11
Nodes (19): categories, extra(), phone(), plain(), product(), products, q(), repair (+11 more)

### Community 4 - "studio.ts"
Cohesion: 0.16
Nodes (21): 4. What changed, Box, buttons(), clamp(), Corners, lab(), light(), line() (+13 more)

### Community 5 - "How it works"
Cohesion: 0.09
Nodes (23): Alerts, Backups, Buying stock, Catalogue, Counts, How it works, Motion, Old links (+15 more)

### Community 6 - "money"
Cohesion: 0.05
Nodes (86): repairName(), clock(), Empty(), kindOf(), Status(), Tabs(), when(), closed (+78 more)

### Community 7 - "vitest"
Cohesion: 0.14
Nodes (20): vitest, colourFamilies, colourFamily(), isPhone(), alike, colourName(), known, Named (+12 more)

### Community 8 - "Checkout.tsx"
Cohesion: 0.16
Nodes (18): Checkout(), answerFor(), gone(), isAsked(), refresh(), submit(), unitOf(), Goes() (+10 more)

### Community 9 - "pages/index.astro"
Cohesion: 0.10
Nodes (21): isStill(), setStill(), list, part, Props, Props, round, small (+13 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.26
Nodes (14): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+6 more)

### Community 11 - "public.orders"
Cohesion: 0.09
Nodes (33): notifications_due_idx, orders_idempotency_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference(), public.notifications, public.order_receipt() (+25 more)

### Community 12 - "pieces.ts"
Cohesion: 0.12
Nodes (22): LIMIT, Props, Bought, Good, Speed, standing(), Still, ToBuy (+14 more)

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.09
Nodes (39): aboutPhone(), Alike, alike(), Doors, FromLedger(), greyProduct(), hasWords(), ids() (+31 more)

### Community 14 - "DeskBuying.tsx"
Cohesion: 0.08
Nodes (41): dayName(), dayOf(), onDay(), Customer, Screen, Buying(), Draft, how() (+33 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.13
Nodes (27): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+19 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.16
Nodes (17): crowd(), Product, addPhone(), addToBag(), allOfIt(), cards(), choose(), deskAddress (+9 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.13
Nodes (21): asOwner(), Asked, asked(), decide(), desk(), everything, has(), inShop() (+13 more)

### Community 20 - "desk.ts"
Cohesion: 0.06
Nodes (50): RFC-8188, RFC-8292, [file], fromBase64(), toBase64(), canWriteTo(), forget(), Listening (+42 more)

### Community 21 - "ledger.mjs"
Cohesion: 0.04
Nodes (42): all_, at, back, bills, book, byName, can, colors (+34 more)

### Community 22 - "useSubmit"
Cohesion: 0.07
Nodes (84): Staff desk, preact, send(), Ask(), submit(), StockAlert(), answer(), ask() (+76 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.15
Nodes (18): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.suppliers (+10 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.08
Nodes (24): iphones, moved, oldShopLink(), accessories, asked, cheapest, costs, dearest (+16 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.08
Nodes (53): Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+45 more)

### Community 28 - "kind.ts"
Cohesion: 0.07
Nodes (43): edges(), Props, Props, cardHtml(), lookOf(), photoHtml(), waiting, conditionLabel() (+35 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 31 - "home.ts"
Cohesion: 0.11
Nodes (19): The home page, arrange(), fill(), Arranged, best(), Good, MOST_SLIDES, places (+11 more)

### Community 32 - "api.ts"
Cohesion: 0.11
Nodes (42): zod, body(), clean(), endpoint(), field, json(), Limiter, messages (+34 more)

### Community 33 - "firebase.js"
Cohesion: 0.07
Nodes (19): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), EmailAuthProvider, getDocFromServer(), getDocsFromServer() (+11 more)

### Community 34 - "Hero.astro"
Cohesion: 0.27
Nodes (6): font, icon(), shot(), square(), curves, logo

### Community 36 - "DeskHome.tsx"
Cohesion: 0.11
Nodes (29): Phones of the ledger, FindBox(), about, Banner(), keep(), Choose(), Keep(), Moves() (+21 more)

### Community 37 - "config/shop.ts"
Cohesion: 0.12
Nodes (19): ends, known, { shop }, Props, ways, whatsapp, Props, says (+11 more)

### Community 38 - "public.products"
Cohesion: 0.12
Nodes (25): public.delivery_zones, public.products, public.promo_codes, public.settings, public.price_order(), public.public_history(), public.place_order(), public.price_order() (+17 more)

### Community 39 - "vitest"
Cohesion: 0.22
Nodes (6): ApiError, asked, env, images, png, said

### Community 40 - "client/photos.ts"
Cohesion: 0.15
Nodes (17): Finding things, kind(), Opened, openPhoto(), other(), readable(), clear(), draw() (+9 more)

### Community 41 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.12
Nodes (18): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_change_password(), public.staff_customers() (+10 more)

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.12
Nodes (20): ledger_requests_new_idx, ledger_requests_open_idx, ledger_requests_order_idx, ledger_requests_payment_idx, ledger_requests_phone_idx, ledger_requests_repair_idx, ledger_requests_sale_idx, public.ask_ledger() (+12 more)

### Community 43 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 44 - "store.test.ts"
Cohesion: 0.16
Nodes (8): Asked, busyShop(), Marks, order(), pool, raw(), rpc(), setStock()

### Community 45 - "build.mjs"
Cohesion: 0.08
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 46 - "DeskPaper.tsx"
Cohesion: 0.21
Nodes (8): pendulums(), draw(), step(), tick(), wake(), Room(), flip(), move()

### Community 47 - "lib/cutout.ts"
Cohesion: 0.15
Nodes (15): arrows, corners, FrameWindow(), drag(), findSubject(), Frame, Grip, moveFrame() (+7 more)

### Community 48 - "ledger-check.ts"
Cohesion: 0.14
Nodes (13): Difference, differences(), Goods, live, Phone, Side, Unsent, diff() (+5 more)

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
Cohesion: 0.26
Nodes (16): addToBag(), allInBag(), bagLines(), clearBag(), heed(), held(), inBag(), lineKey() (+8 more)

### Community 54 - "catalog.ts"
Cohesion: 0.06
Nodes (40): astro, help, Props, Props, clearPages(), clearPagesNow(), complete(), example (+32 more)

### Community 55 - "Roadmap"
Cohesion: 0.20
Nodes (10): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+2 more)

### Community 56 - "requireStaff"
Cohesion: 0.26
Nodes (13): like(), openAndRecent(), searchWords(), work, Work, select(), selectAll(), GET (+5 more)

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "ApiError"
Cohesion: 0.13
Nodes (24): ApiError, photoIn(), photoTypes, starts, encoder, endSession(), readSession(), refuse() (+16 more)

### Community 60 - "5. What failed, and why"
Cohesion: 0.22
Nodes (9): 5. What failed, and why, Code, Database, Decisions and design, Going online, Testing, Asker(), close() (+1 more)

### Community 61 - "Header.astro"
Cohesion: 0.17
Nodes (9): bagCount(), counts, links, mine, nav, pages, previous, row (+1 more)

### Community 63 - "film.test.ts"
Cohesion: 0.08
Nodes (32): Film, keep(), put(), makeFilm(), makeFilm(), wrong(), addFilm(), cutOut() (+24 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "Guide.tsx"
Cohesion: 0.09
Nodes (31): linkFor(), listeners, model, myPhone(), setPhone(), showPhone(), curves, show() (+23 more)

### Community 66 - "Repair.tsx"
Cohesion: 0.06
Nodes (48): @supabase/auth-js@^2.121.0, @supabase/auth-js, accessToken(), authClient(), AuthConfig, submissionKey(), stored(), ease() (+40 more)

### Community 67 - "scan.ts"
Cohesion: 0.15
Nodes (16): zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds, Picture (+8 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "DeskScan.tsx"
Cohesion: 0.07
Nodes (51): qrCode(), find(), nameOf(), pickOf(), Form(), cost(), count(), leave() (+43 more)

### Community 70 - "Page.astro"
Cohesion: 0.12
Nodes (6): ~/client/move.js?raw, ~/fonts/inter.woff2?url, ~/fonts/poppins-800.woff2?url, canonical, Props, share

### Community 71 - "Icon.astro"
Cohesion: 0.17
Nodes (8): Props, belt, calm, rounds, { shop }, write, points, icons

### Community 72 - "work.mjs"
Cohesion: 0.08
Nodes (26): act(), list(), cents(), owner, at, book, cell(), counter() (+18 more)

### Community 73 - "public.ledger_phones"
Cohesion: 0.16
Nodes (14): ledger_phones_order_idx, ledger_phones_product_idx, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones, public.ledger_sync() (+6 more)

### Community 74 - "planets.ts"
Cohesion: 0.08
Nodes (59): alpha(), begin(), between(), Bit, blank(), calm(), chips(), circle() (+51 more)

### Community 75 - "look.ts"
Cohesion: 0.19
Nodes (18): Filters and links, items, Card, drawCard(), drawn, held(), icon(), noteClass() (+10 more)

### Community 76 - "[slug].astro"
Cohesion: 0.06
Nodes (45): markFits(), onPhone(), Props, Props, Props, cards, perModel, places (+37 more)

### Community 77 - "DeskProducts.tsx"
Cohesion: 0.04
Nodes (53): 3. Files involved, Heads(), More(), Sort, sorted(), useMore(), looseName(), Movement (+45 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 80 - "Until.astro"
Cohesion: 0.33
Nodes (6): lastDay, Props, strip, tick(), turn(), units

### Community 81 - "public.orders"
Cohesion: 0.07
Nodes (33): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+25 more)

### Community 83 - "alerts.spec.ts"
Cohesion: 0.11
Nodes (11): arrived(), order(), Sent, titles(), bag, newProduct(), phoneNumber(), shift() (+3 more)

### Community 84 - "cutout.spec.ts"
Cohesion: 0.12
Nodes (9): @axe-core/playwright, add(), blue, lit, wall, open(), signIn(), pages (+1 more)

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "lib/photos.ts"
Cohesion: 0.19
Nodes (12): again, cutOf(), cuts, photoName(), byModel, LibraryPhoto, photoAt(), photoCredits() (+4 more)

### Community 91 - "desk.ts"
Cohesion: 0.09
Nodes (23): lastVisitDay(), repairs, brandsFrom(), rounds(), LedgerState, MOST_REVIEWS, readReviews(), WORDS (+15 more)

### Community 92 - "package.json"
Cohesion: 0.13
Nodes (15): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, mediabunny@1.66.8, preact@^11.3.0, uqr@0.1.3 (+7 more)

### Community 93 - "Track.tsx"
Cohesion: 0.17
Nodes (12): orderSteps, RepairSlug, repairSteps, tradeInSteps, visitTimes, Found, Journey(), next (+4 more)

### Community 94 - "desk-types.ts"
Cohesion: 0.06
Nodes (51): IconName, Again(), Desk(), badge(), load(), out(), save(), start() (+43 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 98 - "Dress"
Cohesion: 0.26
Nodes (12): fetchPhoto(), ownAddress(), upload(), put(), Dress(), add(), cut(), stand() (+4 more)

### Community 100 - "Buy.tsx"
Cohesion: 0.29
Nodes (5): onBag(), Buy(), add(), choose(), showColor()

### Community 101 - "goods.mjs"
Cohesion: 0.19
Nodes (18): between(), chance(), from(), good(), odd, others, phones, price() (+10 more)

### Community 102 - "studio.test.ts"
Cohesion: 0.31
Nodes (7): at(), Colour, dot, ends(), orange, phone(), picture()

### Community 103 - "supabase.ts"
Cohesion: 0.33
Nodes (8): call(), DbError, headers(), rpcBytes(), uploadPhoto(), upsert(), POST, saveSettings()

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 106 - "SendError"
Cohesion: 0.20
Nodes (12): SendError, submit(), explain(), submit(), submit(), productOf(), number(), optional() (+4 more)

### Community 107 - "DeskPaper.tsx"
Cohesion: 0.25
Nodes (15): Booking, Order, Person, day(), ended(), Foot(), Head(), lines() (+7 more)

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

### Community 112 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 113 - "ok"
Cohesion: 0.32
Nodes (8): ago(), look(), near(), staff(), table(), talk(), to(), ok()

### Community 114 - "findCorners"
Cohesion: 0.24
Nodes (8): extent(), findCorners(), meet(), side(), size(), hull(), outline(), turn()

### Community 115 - "put.ts"
Cohesion: 0.38
Nodes (6): fresh, lineOf(), tell(), tellAll(), Extra, BagLine

### Community 116 - "Handoff"
Cohesion: 0.33
Nodes (6): 1. The goal, 2. Where things stand, 6. Next step, 7. Important, 8. Working on it, Handoff

### Community 117 - "Planets.astro"
Cohesion: 0.18
Nodes (10): lines, Props, whatsapp, words, Props, idle(), wake(), worlds (+2 more)

### Community 119 - "around"
Cohesion: 0.40
Nodes (4): develop(), around(), cleanEdges(), layer()

### Community 120 - "cutter.js"
Cohesion: 0.40
Nodes (4): cutter(), follow(), MEAN, SPREAD

### Community 121 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 122 - "terms.ts"
Cohesion: 0.70
Nodes (4): bagTerms(), productTerms(), repairTerms(), term()

### Community 123 - "same"
Cohesion: 0.67
Nodes (4): desk(), keeps(), shelves(), same()

### Community 124 - "iPhone World"
Cohesion: 0.67
Nodes (3): Change the usual things, iPhone World, Run it

## Knowledge Gaps
- **8 isolated node(s):** `astro/tsconfigs/strict`, `RFC-8292`, `RFC-8291`, `JWT_SECRET`, `~/fonts/inter.woff2?url` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 927 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `choice.ts`, `package.json`, `GiftCard.tsx`, `money`, `pieces.ts`, `DeskBuying.tsx`, `desk.ts`, `home.ts`, `config/shop.ts`, `vitest`, `store.test.ts`, `build.mjs`, `lib/cutout.ts`, `ledger-check.ts`, `bag.ts`, `film.test.ts`, `Guide.tsx`, `DeskScan.tsx`, `planets.ts`, `look.ts`, `DeskProducts.tsx`, `backup.test.ts`, `desk.ts`, `desk-types.ts`, `studio.test.ts`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `astro/tsconfigs/strict`, `RFC-8292`, `RFC-8291` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `choice.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08599290780141844 - nodes in this community are weakly interconnected._
- **Why does `shopDay()` connect `DeskProducts.tsx` to `money`, `DeskBuying.tsx`, `ledger.spec.ts`, `useSubmit`, `requireStaff`, `5. What failed, and why`, `buying.spec.ts`, `desk.ts`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._
- **Why does `preact` connect `useSubmit` to `package.json`, `GiftCard.tsx`, `money`, `Checkout.tsx`, `pieces.ts`, `DeskLedger.tsx`, `DeskBuying.tsx`, `DeskAlerts.tsx`, `Finder.tsx`, `Hero.astro`, `DeskHome.tsx`, `lib/cutout.ts`, `Guide.tsx`, `Repair.tsx`, `DeskScan.tsx`, `DeskProducts.tsx`, `package.json`, `Track.tsx`, `desk-types.ts`, `DeskPaper.tsx`, `Truck.tsx`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._