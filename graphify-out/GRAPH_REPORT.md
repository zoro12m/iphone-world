# Graph Report - iphone-world  (2026-12-31)

## Corpus Check
- 348 files · ~364,889 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 5, .woff2 4, .webmanifest 2)

## Summary
- 3043 nodes · 8733 edges · 118 communities (104 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 102 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c94394b7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- choice.ts
- package.json
- GiftCard.tsx
- build-sample.mjs
- studio.ts
- How it works
- config/shop.ts
- shelf.ts
- Checkout.tsx
- desk.ts
- lib/backup.ts
- public.orders
- scan.ts
- DeskLedger.tsx
- DeskBuying.tsx
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- desk.ts
- ledger.mjs
- DeskSettings.tsx
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- types.ts
- words.ts
- build-preview.mjs
- SendError
- api.ts
- firebase.js
- DeskDashboard.tsx
- DeskHome.tsx
- requireStaff
- public.products
- vitest
- client/photos.ts
- public.staff_login
- 20261226060720_ledger_requests.sql
- Linking the shop with the money ledger
- store.test.ts
- build.mjs
- Planets.astro
- lib/cutout.ts
- ledger-check.ts
- Store
- core.js
- check.mjs
- 20261224115259_money_fit_and_visits.sql
- bag.ts
- catalog.ts
- Roadmap
- submissionKey
- launch.md
- Putting it online
- supabase.ts
- Icon.astro
- fit.ts
- film.test.ts
- early.ts
- SendError
- Repair.tsx
- DeskProducts.tsx
- gateway.mjs
- Header.astro
- Page.astro
- Editor
- work.mjs
- public.order_items
- planets.ts
- findCorners
- [slug].astro
- pendulums
- backup.test.ts
- page.js
- Shop
- 20261224055737_baseline.sql
- @playwright/test
- alerts.spec.ts
- cutout.spec.ts
- The trial copy
- lib/photos.ts
- cloudflare.js
- repair.astro
- package.json
- Reach.astro
- desk-types.ts
- scripts
- Track.tsx
- 5. What failed, and why
- studio.test.ts
- DeskPaper.tsx
- goods.mjs
- iPhone World: notes for the developer
- around
- heic
- public.staff_set_prices
- DeskWork.tsx
- shop.mjs
- ledger
- trial/package.json
- dataApi
- Handoff
- cloudflare.config.ts
- cutter.js
- globals.js
- same
- big/README.md

## God Nodes (most connected - your core abstractions)
1. `money()` - 100 edges
2. `Note()` - 82 edges
3. `useSubmit()` - 78 edges
4. `SendError` - 53 edges
5. `public.products` - 53 edges
6. `Field()` - 49 edges
7. `ApiError` - 47 edges
8. `public.orders` - 46 edges
9. `Ico()` - 45 edges
10. `say()` - 45 edges

## Surprising Connections (you probably didn't know these)
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `The home page` --references--> `arrange()`  [INFERRED]
  docs/how-it-works.md → src/lib/home.ts
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `What a browser remembers` --references--> `useKept()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx

## Import Cycles
- None detected.

## Communities (118 total, 14 thin omitted)

### Community 0 - "choice.ts"
Cohesion: 0.08
Nodes (44): vitest, setPhone(), amounts, Guide(), go(), next(), Packed, Shot() (+36 more)

### Community 1 - "package.json"
Cohesion: 0.12
Nodes (20): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+12 more)

### Community 2 - "GiftCard.tsx"
Cohesion: 0.16
Nodes (24): The gift card, forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), onCard() (+16 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.16
Nodes (21): 4. What changed, Box, buttons(), clamp(), Corners, lab(), light(), line() (+13 more)

### Community 5 - "How it works"
Cohesion: 0.07
Nodes (30): Alerts, Backups, Buying stock, Catalogue, Counts, Emails when the site itself needs help, Filters and links, How it works (+22 more)

### Community 6 - "config/shop.ts"
Cohesion: 0.16
Nodes (15): Rules, ends, known, { shop }, days, Props, ways, whatsapp (+7 more)

### Community 7 - "shelf.ts"
Cohesion: 0.08
Nodes (39): madeFor(), Short, suits(), Wish, modelOf(), Goods, goodsOf(), made (+31 more)

### Community 8 - "Checkout.tsx"
Cohesion: 0.09
Nodes (30): AuthConfig, dropCode(), Checkout(), answerFor(), isAsked(), refresh(), submit(), unitOf() (+22 more)

### Community 9 - "desk.ts"
Cohesion: 0.11
Nodes (28): brandsFrom(), rounds(), ledgerOn(), LedgerState, look(), lookSoon(), update(), upsert() (+20 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.14
Nodes (20): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+12 more)

### Community 11 - "public.orders"
Cohesion: 0.07
Nodes (40): public.orders, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.claim_notifications(), public.my_activity(), public.new_reference() (+32 more)

### Community 12 - "scan.ts"
Cohesion: 0.15
Nodes (16): zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds, Picture (+8 more)

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.07
Nodes (66): Small jobs of a day, Staff desk, attempt(), Empty(), sure(), Tabs(), when(), DeskData (+58 more)

### Community 14 - "DeskBuying.tsx"
Cohesion: 0.07
Nodes (47): dayName(), dayOf(), onDay(), Bought, Buying(), Draft, Form(), cost() (+39 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.13
Nodes (27): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+19 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.12
Nodes (26): order(), crowd(), Product, bag, addPhone(), addToBag(), allOfIt(), asOwner() (+18 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.12
Nodes (22): accessories(), Asked, asked(), decide(), deliver(), desk(), everything, has() (+14 more)

### Community 20 - "desk.ts"
Cohesion: 0.10
Nodes (38): RFC-8292, fromBase64(), toBase64(), canWriteTo(), forget(), Listening, listening(), mostDevices (+30 more)

### Community 21 - "ledger.mjs"
Cohesion: 0.04
Nodes (44): all_, at, back, bills, book, byName, can, colors (+36 more)

### Community 22 - "DeskSettings.tsx"
Cohesion: 0.10
Nodes (44): 3. Files involved, Boxes(), More(), Question, Room, Rooms(), useMore(), useSaved() (+36 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.12
Nodes (21): public.book_repair(), public.repair_prices, public.book_repair(), public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases (+13 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.06
Nodes (30): Props, partTitles(), about, accessories, asked, brands, charges, cheapest (+22 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.09
Nodes (43): Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+35 more)

### Community 28 - "types.ts"
Cohesion: 0.08
Nodes (26): edges(), fill(), best(), groupName(), groupOf(), onSale(), { banner, deals, today, phones }, base (+18 more)

### Community 29 - "words.ts"
Cohesion: 0.07
Nodes (38): count(), countOnce(), countSearch(), Event, watchChat(), find(), Known, known() (+30 more)

### Community 30 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 31 - "SendError"
Cohesion: 0.14
Nodes (20): @supabase/auth-js@^2.121.0, @supabase/auth-js, accessToken(), authClient(), ease(), Side, wave(), draw() (+12 more)

### Community 32 - "api.ts"
Cohesion: 0.08
Nodes (57): zod, repairs, ApiError, body(), clean(), endpoint(), field, json() (+49 more)

### Community 33 - "firebase.js"
Cohesion: 0.07
Nodes (19): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), EmailAuthProvider, getDocFromServer(), getDocsFromServer() (+11 more)

### Community 34 - "DeskDashboard.tsx"
Cohesion: 0.10
Nodes (36): repairName(), clock(), runsLow(), toFinish(), tryPrice(), differencesOf(), Bars(), Change() (+28 more)

### Community 36 - "DeskHome.tsx"
Cohesion: 0.07
Nodes (48): fetchPhoto(), ownAddress(), upload(), put(), about, Banner(), Choose(), Dress() (+40 more)

### Community 37 - "requireStaff"
Cohesion: 0.10
Nodes (35): clearPages(), like(), openAndRecent(), searchWords(), work, Work, encoder, endSession() (+27 more)

### Community 38 - "public.products"
Cohesion: 0.10
Nodes (30): public.delivery_zones, public.products, public.settings, public.order_receipt(), public.price_order(), public.public_history(), products_log_stock_insert, products_log_stock_update (+22 more)

### Community 39 - "vitest"
Cohesion: 0.22
Nodes (6): ApiError, asked, env, images, png, said

### Community 40 - "client/photos.ts"
Cohesion: 0.15
Nodes (17): Finding things, kind(), Opened, openPhoto(), other(), readable(), clear(), draw() (+9 more)

### Community 41 - "public.staff_login"
Cohesion: 0.23
Nodes (8): public.admins, public.staff_login(), public.staff_login_attempts, public.staff_change_password(), public.staff_login(), public.staff_save_account(), public.staff_devices, staff_devices_admin_idx

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.07
Nodes (35): ledger_phones_order_idx, ledger_phones_product_idx, order_items_keep_ledger_phones, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones (+27 more)

### Community 43 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 44 - "store.test.ts"
Cohesion: 0.16
Nodes (8): Asked, busyShop(), Marks, order(), pool, raw(), rpc(), setStock()

### Community 45 - "build.mjs"
Cohesion: 0.08
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 46 - "Planets.astro"
Cohesion: 0.12
Nodes (15): font, icon(), shot(), square(), lines, Props, whatsapp, words (+7 more)

### Community 47 - "lib/cutout.ts"
Cohesion: 0.15
Nodes (15): arrows, corners, FrameWindow(), drag(), findSubject(), Frame, Grip, moveFrame() (+7 more)

### Community 48 - "ledger-check.ts"
Cohesion: 0.13
Nodes (15): bothSides(), Difference, differences(), Goods, inBook(), live, Phone, Side (+7 more)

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
Cohesion: 0.12
Nodes (28): addToBag(), allInBag(), bagLines(), clearBag(), heed(), held(), inBag(), LIMIT (+20 more)

### Community 54 - "catalog.ts"
Cohesion: 0.07
Nodes (36): RFC-9116, astro, clearPagesNow(), complete(), example, getCatalog(), load(), pageCache (+28 more)

### Community 55 - "Roadmap"
Cohesion: 0.20
Nodes (10): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+2 more)

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "supabase.ts"
Cohesion: 0.38
Nodes (9): call(), DbError, headers(), isConfigured(), readPhoto(), rpcBytes(), uploadPhoto(), GET() (+1 more)

### Community 60 - "Icon.astro"
Cohesion: 0.17
Nodes (8): Props, belt, calm, rounds, { shop }, write, points, icons

### Community 61 - "fit.ts"
Cohesion: 0.06
Nodes (40): markFits(), listeners, model, onPhone(), Props, curves, Props, show() (+32 more)

### Community 63 - "film.test.ts"
Cohesion: 0.08
Nodes (32): Film, keep(), put(), makeFilm(), makeFilm(), wrong(), addFilm(), cutOut() (+24 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "SendError"
Cohesion: 0.06
Nodes (53): SendError, submit(), explain(), answer(), ask(), submit(), say(), submit() (+45 more)

### Community 66 - "Repair.tsx"
Cohesion: 0.11
Nodes (28): myPhone(), Ask(), submit(), Booked, key, Props, Repair(), submit() (+20 more)

### Community 67 - "DeskProducts.tsx"
Cohesion: 0.05
Nodes (84): qrCode(), Props, FindBox(), Heads(), Sort, sorted(), DeskProduct, find() (+76 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "Header.astro"
Cohesion: 0.16
Nodes (12): bagCount(), linkFor(), at(), counts, links, mine, nav, pages (+4 more)

### Community 70 - "Page.astro"
Cohesion: 0.08
Nodes (13): ~/client/move.js?raw, help, Props, Props, place, ~/fonts/inter.woff2?url, ~/fonts/poppins-800.woff2?url, Props (+5 more)

### Community 71 - "Editor"
Cohesion: 0.08
Nodes (33): Alike, pieceOf(), place(), Editor(), at(), choose(), sizePrice(), text() (+25 more)

### Community 72 - "work.mjs"
Cohesion: 0.07
Nodes (27): act(), list(), all(), cents(), owner, at, book, cell() (+19 more)

### Community 73 - "public.order_items"
Cohesion: 0.27
Nodes (13): public.order_items, public.promo_codes, public.notifications, public.place_order(), public.staff_set_order_status(), public.place_order(), public.place_order(), public.staff_set_order_status() (+5 more)

### Community 74 - "planets.ts"
Cohesion: 0.07
Nodes (65): alpha(), begin(), between(), Bit, blank(), calm(), chips(), circle() (+57 more)

### Community 75 - "findCorners"
Cohesion: 0.24
Nodes (8): extent(), findCorners(), meet(), side(), size(), hull(), outline(), turn()

### Community 76 - "[slug].astro"
Cohesion: 0.06
Nodes (47): Props, Props, Props, cardHtml(), lookOf(), photoHtml(), waiting, conditionLabel() (+39 more)

### Community 77 - "pendulums"
Cohesion: 0.21
Nodes (8): pendulums(), draw(), step(), tick(), wake(), Room(), flip(), move()

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 80 - "Shop"
Cohesion: 0.18
Nodes (12): lastDay, Props, strip, tick(), turn(), units, Shop, Props (+4 more)

### Community 81 - "20261224055737_baseline.sql"
Cohesion: 0.12
Nodes (14): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+6 more)

### Community 82 - "@playwright/test"
Cohesion: 0.11
Nodes (6): launchOptions, @axe-core/playwright, @playwright/test, inDays(), purchase(), pages

### Community 83 - "alerts.spec.ts"
Cohesion: 0.14
Nodes (10): RFC-8188, arrived(), Sent, titles(), newDevice(), newKey(), TestDevice, unlock() (+2 more)

### Community 84 - "cutout.spec.ts"
Cohesion: 0.12
Nodes (6): [file], add(), blue, lit, wall, open()

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "lib/photos.ts"
Cohesion: 0.09
Nodes (34): items, list, part, Props, again, cutOf(), cuts, photoName() (+26 more)

### Community 91 - "repair.astro"
Cohesion: 0.23
Nodes (9): repairModels, publicAuth(), bagTerms(), productTerms(), repairTerms(), term(), chat, priced (+1 more)

### Community 92 - "package.json"
Cohesion: 0.13
Nodes (15): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, mediabunny@1.66.8, preact@^11.3.0, uqr@0.1.3 (+7 more)

### Community 93 - "Reach.astro"
Cohesion: 0.21
Nodes (16): clock(), Day, dayNames, dayOf(), inLebanon(), minutes(), names, openNow() (+8 more)

### Community 94 - "desk-types.ts"
Cohesion: 0.05
Nodes (53): IconName, Again(), Desk(), badge(), load(), out(), save(), start() (+45 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "Track.tsx"
Cohesion: 0.10
Nodes (29): Details, dropRefs(), get(), keepDetails(), keepRef(), linkedCode(), myDetails(), myRefs() (+21 more)

### Community 98 - "5. What failed, and why"
Cohesion: 0.22
Nodes (9): 5. What failed, and why, Code, Database, Decisions and design, Going online, Testing, Asker(), close() (+1 more)

### Community 99 - "studio.test.ts"
Cohesion: 0.31
Nodes (7): at(), Colour, dot, ends(), orange, phone(), picture()

### Community 100 - "DeskPaper.tsx"
Cohesion: 0.41
Nodes (10): day(), ended(), Foot(), Head(), lines(), orderPaper(), reach(), reached() (+2 more)

### Community 101 - "goods.mjs"
Cohesion: 0.19
Nodes (18): between(), chance(), from(), good(), odd, others, phones, price() (+10 more)

### Community 102 - "iPhone World: notes for the developer"
Cohesion: 0.40
Nodes (4): Before a commit, iPhone World: notes for the developer, Look and motion, Start here

### Community 103 - "around"
Cohesion: 0.40
Nodes (4): develop(), around(), cleanEdges(), layer()

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 106 - "public.staff_set_prices"
Cohesion: 0.29
Nodes (3): ledger_requests_corrects_idx, public.staff_set_prices(), stock_alerts_product_id_idx

### Community 107 - "DeskWork.tsx"
Cohesion: 0.06
Nodes (67): preact, send(), lastVisitDay(), StockAlert(), kindOf(), Status(), unsaved, Booking (+59 more)

### Community 108 - "shop.mjs"
Cohesion: 0.12
Nodes (17): browser, screens, sizes, ago(), look(), near(), table(), talk() (+9 more)

### Community 109 - "ledger"
Cohesion: 0.28
Nodes (13): accounts(), answer(), b64(), makePass(), readPass(), start(), http(), outside() (+5 more)

### Community 110 - "trial/package.json"
Cohesion: 0.18
Nodes (12): esbuild, onnxruntime-web, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, onnxruntime-web@1.31.1, description, name (+4 more)

### Community 111 - "dataApi"
Cohesion: 0.48
Nodes (11): bad(), condition(), dataApi(), columns(), statement(), group(), name(), parts() (+3 more)

### Community 116 - "Handoff"
Cohesion: 0.33
Nodes (6): 1. The goal, 2. Where things stand, 6. Next step, 7. Important, 8. Working on it, Handoff

### Community 120 - "cutter.js"
Cohesion: 0.40
Nodes (4): cutter(), follow(), MEAN, SPREAD

### Community 121 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 123 - "same"
Cohesion: 0.67
Nodes (4): desk(), keeps(), shelves(), same()

## Knowledge Gaps
- **9 isolated node(s):** `astro/tsconfigs/strict`, `RFC-8292`, `RFC-8291`, `JWT_SECRET`, `RFC-9116` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 987 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `choice.ts` to `package.json`, `GiftCard.tsx`, `config/shop.ts`, `shelf.ts`, `desk.ts`, `lib/backup.ts`, `DeskBuying.tsx`, `DeskSettings.tsx`, `lib/ledger.ts`, `words.ts`, `DeskDashboard.tsx`, `DeskHome.tsx`, `vitest`, `store.test.ts`, `build.mjs`, `lib/cutout.ts`, `ledger-check.ts`, `bag.ts`, `film.test.ts`, `SendError`, `DeskProducts.tsx`, `Editor`, `planets.ts`, `[slug].astro`, `backup.test.ts`, `alerts.spec.ts`, `lib/photos.ts`, `Reach.astro`, `desk-types.ts`, `studio.test.ts`, `DeskWork.tsx`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `astro/tsconfigs/strict`, `RFC-8292`, `RFC-8291` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `choice.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08116883116883117 - nodes in this community are weakly interconnected._
- **Why does `say()` connect `page.js` to `config/shop.ts`, `fit.ts`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `DeskDashboard.tsx` to `choice.ts`, `GiftCard.tsx`, `shelf.ts`, `Checkout.tsx`, `DeskLedger.tsx`, `DeskBuying.tsx`, `DeskSettings.tsx`, `shop/index.astro`, `SendError`, `DeskHome.tsx`, `bag.ts`, `catalog.ts`, `SendError`, `Repair.tsx`, `DeskProducts.tsx`, `Page.astro`, `Editor`, `[slug].astro`, `lib/photos.ts`, `repair.astro`, `desk-types.ts`, `Track.tsx`, `DeskWork.tsx`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._