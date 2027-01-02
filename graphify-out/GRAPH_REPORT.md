# Graph Report - iphone-world  (2027-01-02)

## Corpus Check
- 448 files · ~514,068 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: (none) 5, .woff2 4, .webmanifest 2)

## Summary
- 4051 nodes · 12490 edges · 139 communities (126 shown, 13 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 163 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `97177d8b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- choice.ts
- package.json
- backdrop.ts
- build-sample.mjs
- studio.ts
- How it works
- config/shop.ts
- shelf.ts
- 20270101090143_numbers_and_team.sql
- desk.ts
- notify.ts
- public.orders
- ledger-check.ts
- DeskLedger.tsx
- DeskScan.tsx
- Desk.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- lib/post.ts
- ledger.mjs
- useSubmit
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- Today.astro
- answers.ts
- dependencies
- SendError
- api.ts
- firebase.js
- staff/second.ts
- studio-work.ts
- requireStaff
- public.products
- ApiError
- lib/cutout.ts
- public.stock_movements
- 20261226060720_ledger_requests.sql
- Linking the shop with the money ledger
- store.test.ts
- build.mjs
- GiftCard.tsx
- paste.ts
- DeskDashboard.tsx
- Store
- core.js
- check.mjs
- 20261224115259_money_fit_and_visits.sql
- Checkout.tsx
- catalog.ts
- Roadmap
- 20261228120000_gift_card.sql
- launch.md
- Putting it online
- scan.ts
- client/photos.ts
- types.ts
- film.test.ts
- early.ts
- DeskHome.tsx
- Note
- DeskProducts.tsx
- lib/buying.ts
- Track.tsx
- codes.ts
- client/bag.ts
- work.mjs
- newProduct
- planets.ts
- money
- [slug].astro
- feasts.ts
- backup.test.ts
- page.js
- openPhoto
- 20261224055737_baseline.sql
- team.spec.ts
- alerts.spec.ts
- cutout.spec.ts
- The trial copy
- vitest
- cloudflare.js
- words.ts
- DeskPaper.tsx
- hours.ts
- DeskWork.tsx
- scripts
- Editor
- terms.ts
- supabase.ts
- mine.ts
- desk-types.ts
- goods.mjs
- iPhone World: notes for the developer
- sharp-net.ts
- 5. What failed, and why
- shelf.test.ts
- hours.test.ts
- schema.ts
- shop.mjs
- ledger
- trial/package.json
- dataApi
- Arrivals.astro
- sheet.ts
- pages/index.astro
- kind.ts
- Handoff
- DeskLabels.tsx
- ok
- client/count.ts
- cutter.js
- globals.js
- Staff desk
- wave
- TradeIn.tsx
- big/README.md
- sw.js
- pendulums
- Dress
- cutout-endpoint.test.ts
- 20270101055154_customers_answer.sql
- heic
- enlarge.ts
- load
- same
- Room
- toShop
- many.mjs

## God Nodes (most connected - your core abstractions)
1. `money()` - 146 edges
2. `Note()` - 124 edges
3. `useSubmit()` - 114 edges
4. `public.orders` - 83 edges
5. `Field()` - 81 edges
6. `public.products` - 81 edges
7. `say()` - 78 edges
8. `SendError` - 71 edges
9. `values()` - 71 edges
10. `Ico()` - 67 edges

## Surprising Connections (you probably didn't know these)
- `The link of a customer` --references--> `followLink()`  [INFERRED]
  docs/how-it-works.md → src/islands/desk-types.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `What a browser remembers` --references--> `useKept()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `The rest of the ideas, January 2027` --references--> `useFollow()`  [INFERRED]
  docs/roadmap.md → src/islands/ui.tsx
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts

## Import Cycles
- None detected.

## Communities (139 total, 13 thin omitted)

### Community 0 - "choice.ts"
Cohesion: 0.08
Nodes (46): setPhone(), amounts, Guide(), go(), next(), Packed, Shot(), Steps() (+38 more)

### Community 1 - "package.json"
Cohesion: 0.11
Nodes (16): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, cf@^1.4.0, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1 (+8 more)

### Community 2 - "backdrop.ts"
Cohesion: 0.09
Nodes (38): agree(), alike(), bare(), changeOf(), corners(), covers(), curveOf(), cutFromScene() (+30 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.08
Nodes (38): 4. What changed, Box, boxOf(), buttons(), clamp(), Corners, extent(), findCorners() (+30 more)

### Community 5 - "How it works"
Cohesion: 0.05
Nodes (38): A page for each iPhone, After an order is placed, Alerts, Backups, Buying stock, Catalogue, Counts, Emails when the site itself needs help (+30 more)

### Community 6 - "config/shop.ts"
Cohesion: 0.06
Nodes (38): Props, hours, Props, ways, whatsapp, belt, calm, rounds (+30 more)

### Community 7 - "shelf.ts"
Cohesion: 0.11
Nodes (30): What people type into the search, madeFor(), Short, suits(), Wish, Goods, Look, answers() (+22 more)

### Community 8 - "20270101090143_numbers_and_team.sql"
Cohesion: 0.15
Nodes (13): public.messages, public.desk_marks(), public.count_event(), public.customer_notes, public.day_figures, public.desk_marks(), public.erase_customer(), public.keep_house() (+5 more)

### Community 9 - "desk.ts"
Cohesion: 0.05
Nodes (66): asides, orderSteps, RepairSlug, repairSteps, tradeInSteps, visitTimes, BUILD, clearPages() (+58 more)

### Community 10 - "notify.ts"
Cohesion: 0.11
Nodes (33): RFC-8292, canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo() (+25 more)

### Community 11 - "public.orders"
Cohesion: 0.06
Nodes (81): public.order_items, public.orders, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.book_repair(), public.claim_notifications() (+73 more)

### Community 12 - "ledger-check.ts"
Cohesion: 0.15
Nodes (12): Difference, differences(), Goods, live, Phone, Side, diff(), ago() (+4 more)

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.14
Nodes (28): attempt(), aboutPhone(), ago(), Doors, FromLedger(), greyProduct(), hasWords(), ids() (+20 more)

### Community 14 - "DeskScan.tsx"
Cohesion: 0.06
Nodes (72): Props, again(), answer(), ask(), unsaved, DeskProduct, find(), named() (+64 more)

### Community 15 - "Desk.tsx"
Cohesion: 0.13
Nodes (26): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+18 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.09
Nodes (29): launchOptions, @playwright/test, RECIPE, crowd(), Product, bag, addPhone(), addToBag() (+21 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.13
Nodes (22): accessories(), Asked, asked(), decide(), deliver(), desk(), everything, has() (+14 more)

### Community 20 - "lib/post.ts"
Cohesion: 0.15
Nodes (18): fetchPhoto(), ownAddress(), lines(), makePost(), ready(), Shape, shapes, DeskPost() (+10 more)

### Community 21 - "ledger.mjs"
Cohesion: 0.04
Nodes (42): all_, at, back, bills, book, byName, can, colors (+34 more)

### Community 22 - "useSubmit"
Cohesion: 0.07
Nodes (63): 3. Files involved, repairModels, Boxes(), submit(), dayOf(), Question, Room, Rooms() (+55 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.16
Nodes (19): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.suppliers (+11 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.05
Nodes (34): about, accessories, asked, brands, charges, cheapest, costs, dearest (+26 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.08
Nodes (49): Buy stock, not money out, fromBase64(), toBase64(), about(), allowedIn(), answers, answersIn(), LedgerRow (+41 more)

### Community 28 - "Today.astro"
Cohesion: 0.06
Nodes (35): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), counts (+27 more)

### Community 29 - "answers.ts"
Cohesion: 0.21
Nodes (13): ANSWER, byId, isTopic(), MOST_ANSWERS, MOST_HOME, QUESTION, readAnswers(), Suggested (+5 more)

### Community 30 - "dependencies"
Cohesion: 0.08
Nodes (31): print, src, dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, mediabunny@1.66.8 (+23 more)

### Community 31 - "SendError"
Cohesion: 0.11
Nodes (28): @supabase/auth-js, accessToken(), authClient(), AuthConfig, hasSession(), SendError, Account(), Activity (+20 more)

### Community 32 - "api.ts"
Cohesion: 0.07
Nodes (66): zod, repairs, topicsOfMessages, body(), clean(), endpoint(), field, json() (+58 more)

### Community 33 - "firebase.js"
Cohesion: 0.07
Nodes (19): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), EmailAuthProvider, getDocFromServer(), getDocsFromServer() (+11 more)

### Community 34 - "staff/second.ts"
Cohesion: 0.19
Nodes (25): passSecond(), secondOf(), SecondRow, SignedIn, staffSecret(), addressOf(), box(), codeAt() (+17 more)

### Community 36 - "studio-work.ts"
Cohesion: 0.10
Nodes (37): around(), ask(), came(), Canvas, canvasOf(), closer(), develop(), draw() (+29 more)

### Community 37 - "requireStaff"
Cohesion: 0.09
Nodes (34): like(), openAndRecent(), searchWords(), work, Work, date, spanOf(), requireStaff() (+26 more)

### Community 38 - "public.products"
Cohesion: 0.09
Nodes (38): public.delivery_zones, public.products, public.promo_codes, public.settings, public.price_order(), public.public_history(), public.price_order(), public.end_sale() (+30 more)

### Community 39 - "ApiError"
Cohesion: 0.13
Nodes (25): ApiError, deviceOf(), photoIn(), photoTypes, starts, encoder, endSession(), isNewDevice() (+17 more)

### Community 40 - "lib/cutout.ts"
Cohesion: 0.15
Nodes (15): arrows, corners, FrameWindow(), drag(), cleanEdges(), findSubject(), Frame, Grip (+7 more)

### Community 41 - "public.stock_movements"
Cohesion: 0.12
Nodes (21): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_change_password(), public.staff_login() (+13 more)

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.07
Nodes (38): ledger_phones_order_idx, ledger_phones_product_idx, order_items_keep_ledger_phones, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones (+30 more)

### Community 43 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 44 - "store.test.ts"
Cohesion: 0.07
Nodes (22): names, out, pages, sample, server, Asked, busyShop(), Marks (+14 more)

### Community 45 - "build.mjs"
Cohesion: 0.08
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 46 - "GiftCard.tsx"
Cohesion: 0.14
Nodes (27): The gift card, forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), onCard() (+19 more)

### Community 47 - "paste.ts"
Cohesion: 0.09
Nodes (30): shade(), Kind, shadeOf(), amount(), Column, columnNames, conditionOf(), fitsOf() (+22 more)

### Community 48 - "DeskDashboard.tsx"
Cohesion: 0.06
Nodes (60): repairName(), clock(), isBack(), linkTo(), runsLow(), saidTo(), tryPrice(), askNow() (+52 more)

### Community 50 - "core.js"
Cohesion: 0.16
Nodes (18): DB, LEDGER, make(), tables, pictures(), web, books(), cents() (+10 more)

### Community 51 - "check.mjs"
Cohesion: 0.08
Nodes (20): wide, drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf(), R (+12 more)

### Community 52 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.11
Nodes (22): public.stock_alerts, public.staff_save_product(), public.site_counts, public.staff_counts(), public.staff_save_product(), public.export_shop(), public.export_shop(), public.export_shop() (+14 more)

### Community 53 - "Checkout.tsx"
Cohesion: 0.06
Nodes (44): canInstall(), install(), Offer, dropCode(), keepDetails(), Back(), Checkout(), answerFor() (+36 more)

### Community 54 - "catalog.ts"
Cohesion: 0.04
Nodes (58): RFC-9116, astro, ~/client/move.js?raw, ~/client/ready.json?raw, list, Props, Props, help (+50 more)

### Community 55 - "Roadmap"
Cohesion: 0.18
Nodes (11): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+3 more)

### Community 56 - "20261228120000_gift_card.sql"
Cohesion: 0.19
Nodes (8): gifts_created, orders_gift, orders_on_card, public.gift_card(), public.gift_rules(), public.gifts, public.staff_gifts(), public.staff_give_gift()

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.20
Nodes (10): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, 8. If something is wrong with the site, somebody cannot get in, or something got out (+2 more)

### Community 59 - "scan.ts"
Cohesion: 0.14
Nodes (17): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+9 more)

### Community 60 - "client/photos.ts"
Cohesion: 0.09
Nodes (24): apart(), cut(), Free, prepare(), prepareFree(), Shot, Show, Tell (+16 more)

### Community 61 - "types.ts"
Cohesion: 0.10
Nodes (31): Filters and links, Props, Props, Props, cardHtml(), photoHtml(), waiting, conditionLabel() (+23 more)

### Community 63 - "film.test.ts"
Cohesion: 0.08
Nodes (33): Film, keep(), put(), makeFilm(), makeFilm(), wrong(), addFilm(), cutOut() (+25 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "DeskHome.tsx"
Cohesion: 0.06
Nodes (53): FindBox(), More(), useMore(), AboutPhotos(), about, Banner(), addOwn(), change() (+45 more)

### Community 66 - "Note"
Cohesion: 0.05
Nodes (97): preact, send(), Ask(), submit(), Cheaper(), StockAlert(), say(), touched() (+89 more)

### Community 67 - "DeskProducts.tsx"
Cohesion: 0.05
Nodes (64): Heads(), sorted(), looseName(), Part, Screen, Before, Checked(), FirstWords() (+56 more)

### Community 68 - "lib/buying.ts"
Cohesion: 0.16
Nodes (13): Bought, Low, lowOf(), Speed, standing(), Still, ToBuy, toBuy() (+5 more)

### Community 69 - "Track.tsx"
Cohesion: 0.12
Nodes (24): keepRef(), myDetails(), myRefs(), Answer(), answered(), Found, Journey(), next (+16 more)

### Community 70 - "codes.ts"
Cohesion: 0.14
Nodes (19): notFound(), scanned(), scanned(), add(), typed(), enter(), pick(), cleanCode() (+11 more)

### Community 71 - "client/bag.ts"
Cohesion: 0.12
Nodes (27): addToBag(), allInBag(), bagLines(), clearBag(), heed(), held(), inBag(), LIMIT (+19 more)

### Community 72 - "work.mjs"
Cohesion: 0.08
Nodes (26): act(), list(), cents(), owner, at, book, cell(), counter() (+18 more)

### Community 73 - "newProduct"
Cohesion: 0.14
Nodes (7): freshDesk(), newProduct(), signIn(), compare(), desk(), ordered(), say()

### Community 74 - "planets.ts"
Cohesion: 0.06
Nodes (67): alpha(), begin(), between(), Bit, blank(), calm(), chips(), circle() (+59 more)

### Community 75 - "money"
Cohesion: 0.07
Nodes (60): dayName(), Empty(), sure(), Tabs(), Buying(), Cost, Draft, Form() (+52 more)

### Community 76 - "[slug].astro"
Cohesion: 0.05
Nodes (43): Props, answerLink(), wordsOf(), guides, groupName(), lowestPrice(), priceLabel(), sizesNow() (+35 more)

### Community 77 - "feasts.ts"
Cohesion: 0.38
Nodes (9): at(), blackFriday(), easter(), Feast, feastAhead(), later(), moonDay(), moons (+1 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 80 - "openPhoto"
Cohesion: 0.31
Nodes (6): kind(), Opened, openPhoto(), other(), readable(), shown()

### Community 81 - "20261224055737_baseline.sql"
Cohesion: 0.17
Nodes (12): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+4 more)

### Community 82 - "team.spec.ts"
Cohesion: 0.18
Nodes (5): @axe-core/playwright, inDays(), purchase(), member(), say()

### Community 83 - "alerts.spec.ts"
Cohesion: 0.13
Nodes (11): RFC-8188, arrived(), order(), Sent, titles(), newDevice(), newKey(), TestDevice (+3 more)

### Community 84 - "cutout.spec.ts"
Cohesion: 0.08
Nodes (12): [file], add(), blue, expect, lit, near(), wall, open() (+4 more)

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "vitest"
Cohesion: 0.14
Nodes (25): Alike, alike(), pieceOf(), sameProduct(), place(), choose(), flip(), same() (+17 more)

### Community 91 - "words.ts"
Cohesion: 0.07
Nodes (38): find(), Known, known(), none, opened(), one(), read, Results (+30 more)

### Community 92 - "DeskPaper.tsx"
Cohesion: 0.12
Nodes (21): font, icon(), shot(), square(), idle(), wake(), worlds, curves (+13 more)

### Community 93 - "hours.ts"
Cohesion: 0.17
Nodes (19): Shop details, lateMessage(), waits(), sayDay(), daysOf(), dueText(), Day, dayOf() (+11 more)

### Community 94 - "DeskWork.tsx"
Cohesion: 0.05
Nodes (76): lastVisitDay(), kindOf(), onDay(), Status(), Booking, closed, followLink(), Order (+68 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 96 - "Editor"
Cohesion: 0.12
Nodes (11): Editor(), archive(), at(), leave(), prepareAll(), recount(), show(), sizePrice() (+3 more)

### Community 97 - "terms.ts"
Cohesion: 0.23
Nodes (11): Props, Props, Catalog, bagTerms(), productTerms(), repairTerms(), Term, term() (+3 more)

### Community 98 - "supabase.ts"
Cohesion: 0.10
Nodes (36): statusText, backupsOn(), copies(), Copy, dailyCopy(), lastCopy(), makeCopy(), openCopy() (+28 more)

### Community 99 - "mine.ts"
Cohesion: 0.15
Nodes (21): Details, dropRefs(), dropSearches(), get(), keepArea(), keepSearch(), linkedCode(), myArea() (+13 more)

### Community 100 - "desk-types.ts"
Cohesion: 0.04
Nodes (74): turnOff(), Again(), Desk(), badge(), leave(), start(), folded(), go() (+66 more)

### Community 101 - "goods.mjs"
Cohesion: 0.19
Nodes (18): between(), chance(), from(), good(), odd, others, phones, price() (+10 more)

### Community 102 - "iPhone World: notes for the developer"
Cohesion: 0.40
Nodes (4): Before a commit, iPhone World: notes for the developer, Look and motion, Start here

### Community 103 - "sharp-net.ts"
Cohesion: 0.11
Nodes (25): ask(), Crew, gather(), hire(), leave(), MOST, draw(), full() (+17 more)

### Community 104 - "5. What failed, and why"
Cohesion: 0.22
Nodes (9): 5. What failed, and why, Code, Database, Decisions and design, Going online, Testing, Asker(), close() (+1 more)

### Community 105 - "shelf.test.ts"
Cohesion: 0.29
Nodes (9): dress(), upTo(), Ask, card(), found(), names(), none, phone() (+1 more)

### Community 106 - "hours.test.ts"
Cohesion: 0.43
Nodes (6): Hours(), clock(), openNow(), sayHours(), of(), days()

### Community 107 - "schema.ts"
Cohesion: 0.43
Nodes (6): dayNames, Data, siteSchema(), spot(), storeId(), storeSchema()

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
Cohesion: 0.50
Nodes (11): bad(), condition(), dataApi(), columns(), statement(), group(), name(), parts() (+3 more)

### Community 112 - "Arrivals.astro"
Cohesion: 0.11
Nodes (25): Rules, Phones of the ledger, items, list, part, Props, again, cutOf() (+17 more)

### Community 113 - "sheet.ts"
Cohesion: 0.43
Nodes (7): column(), excel(), openSheet(), unzip(), utf8, words(), xml()

### Community 114 - "pages/index.astro"
Cohesion: 0.07
Nodes (35): edges(), ends, known, { shop, asks }, Props, canHelp(), fill(), best() (+27 more)

### Community 115 - "kind.ts"
Cohesion: 0.07
Nodes (60): toFinish(), lookOf(), describe(), Known, line(), families, familyOf(), fitsList() (+52 more)

### Community 116 - "Handoff"
Cohesion: 0.33
Nodes (6): 1. The goal, 2. Where things stand, 6. Next step, 7. Important, 8. Working on it, Handoff

### Community 117 - "DeskLabels.tsx"
Cohesion: 0.60
Nodes (4): qrCode(), DeskLabels(), label(), labelLink()

### Community 118 - "ok"
Cohesion: 0.27
Nodes (10): ago(), look(), near(), staff(), table(), talk(), to(), ok() (+2 more)

### Community 119 - "client/count.ts"
Cohesion: 0.17
Nodes (18): count(), countChat(), countOnce(), countSearch(), Event, isOurs(), level(), watchChat() (+10 more)

### Community 120 - "cutter.js"
Cohesion: 0.40
Nodes (4): cutter(), follow(), MEAN, SPREAD

### Community 121 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 122 - "Staff desk"
Cohesion: 0.50
Nodes (4): Many products from a list, Prices and pieces in one list, and counting the shelf, Small jobs of a day, Staff desk

### Community 123 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 125 - "TradeIn.tsx"
Cohesion: 0.12
Nodes (17): submissionKey(), stored(), key, label(), Next, TradeIn(), age(), usual (+9 more)

### Community 134 - "pendulums"
Cohesion: 0.36
Nodes (5): pendulums(), draw(), step(), tick(), wake()

### Community 135 - "Dress"
Cohesion: 0.15
Nodes (16): sharper(), standFree(), upload(), put(), Dress(), add(), cut(), put() (+8 more)

### Community 136 - "cutout-endpoint.test.ts"
Cohesion: 0.15
Nodes (8): vitest, csv(), ApiError, asked, env, images, png, said

### Community 138 - "20270101055154_customers_answer.sql"
Cohesion: 0.29
Nodes (5): orders_not_too_many, public.count_event(), public.order_receipt(), public.orders_not_too_many(), public.staff_add_products()

### Community 139 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 140 - "enlarge.ts"
Cohesion: 0.12
Nodes (22): Finding things, roomy(), Pixels, between(), crisp(), detail(), lost(), enlarge() (+14 more)

### Community 142 - "load"
Cohesion: 0.43
Nodes (6): ours(), load(), out(), renew(), save(), typed()

### Community 144 - "same"
Cohesion: 0.67
Nodes (4): desk(), keeps(), shelves(), same()

### Community 145 - "Room"
Cohesion: 0.50
Nodes (3): Room(), flip(), move()

### Community 147 - "toShop"
Cohesion: 0.50
Nodes (4): lineShows(), toShop(), lines(), orNothing()

## Knowledge Gaps
- **12 isolated node(s):** `JWT_SECRET`, `~/fonts/inter.woff2?url`, `~/fonts/poppins-800.woff2?url`, `~/client/ready.json?raw`, `RFC-8291` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1225 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `cutout-endpoint.test.ts` to `choice.ts`, `package.json`, `backdrop.ts`, `studio.ts`, `desk.ts`, `ledger-check.ts`, `lib/post.ts`, `useSubmit`, `lib/ledger.ts`, `answers.ts`, `dependencies`, `staff/second.ts`, `lib/cutout.ts`, `store.test.ts`, `build.mjs`, `GiftCard.tsx`, `paste.ts`, `Checkout.tsx`, `film.test.ts`, `DeskHome.tsx`, `Note`, `lib/buying.ts`, `codes.ts`, `client/bag.ts`, `planets.ts`, `backup.test.ts`, `alerts.spec.ts`, `vitest`, `words.ts`, `hours.ts`, `DeskWork.tsx`, `desk-types.ts`, `shelf.test.ts`, `hours.test.ts`, `Arrivals.astro`, `kind.ts`, `enlarge.ts`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `JWT_SECRET`, `~/fonts/inter.woff2?url`, `~/fonts/poppins-800.woff2?url` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `choice.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07662337662337662 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `money` to `choice.ts`, `shelf.ts`, `desk.ts`, `DeskScan.tsx`, `lib/post.ts`, `useSubmit`, `shop/index.astro`, `SendError`, `api.ts`, `requireStaff`, `GiftCard.tsx`, `DeskDashboard.tsx`, `Checkout.tsx`, `catalog.ts`, `types.ts`, `DeskHome.tsx`, `Note`, `DeskProducts.tsx`, `Track.tsx`, `client/bag.ts`, `[slug].astro`, `DeskPaper.tsx`, `DeskWork.tsx`, `Editor`, `desk-types.ts`, `shelf.test.ts`, `pages/index.astro`, `kind.ts`, `DeskLabels.tsx`, `TradeIn.tsx`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
- **Why does `shopDay()` connect `useSubmit` to `desk.ts`, `ledger.spec.ts`, `api.ts`, `requireStaff`, `DeskDashboard.tsx`, `catalog.ts`, `DeskHome.tsx`, `Note`, `DeskProducts.tsx`, `Track.tsx`, `money`, `[slug].astro`, `team.spec.ts`, `hours.ts`, `DeskWork.tsx`, `supabase.ts`, `5. What failed, and why`, `toShop`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._