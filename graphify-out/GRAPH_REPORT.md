# Graph Report - iphone-world  (2027-01-01)

## Corpus Check
- 440 files · ~486,517 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 5, .woff2 4, .webmanifest 2)

## Summary
- 3903 nodes · 12058 edges · 137 communities (119 shown, 18 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 151 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c84962dd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- choice.ts
- package.json
- DeskDashboard.tsx
- build-sample.mjs
- studio.ts
- How it works
- config/shop.ts
- shelf.ts
- public.products
- desk.ts
- lib/backup.ts
- public.orders
- DeskCheck.tsx
- DeskLedger.tsx
- money.ts
- Desk.tsx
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
- Today.astro
- goods.ts
- ledger-check.ts
- SendError
- api.ts
- firebase.js
- staff/second.ts
- gateway.mjs
- requireStaff
- public.products
- cutout-endpoint.test.ts
- lib/cutout.ts
- public.stock_movements
- 20261226060720_ledger_requests.sql
- Linking the shop with the money ledger
- store.test.ts
- build.mjs
- GiftCard.tsx
- paste.ts
- DeskNumbers.tsx
- Store
- core.js
- check.mjs
- 20261224115259_money_fit_and_visits.sql
- Checkout.tsx
- desk.ts
- Roadmap
- 20261228120000_gift_card.sql
- launch.md
- Putting it online
- say
- client/photos.ts
- lib/card.ts
- film.test.ts
- early.ts
- DeskHome.tsx
- Note
- DeskProducts.tsx
- guides/[slug].astro
- kind.ts
- scan.ts
- 5. What failed, and why
- work.mjs
- requireStaff
- planets.ts
- money
- [slug].astro
- feasts.ts
- backup.test.ts
- page.js
- openPhoto
- 20261224055737_baseline.sql
- buying.spec.ts
- alerts.spec.ts
- team.spec.ts
- The trial copy
- lib/photos.ts
- cloudflare.js
- DeskGifts.tsx
- package.json
- hours.ts
- desk-types.ts
- scripts
- useMore
- ordered
- Track.tsx
- desk-types.ts
- goods.mjs
- iPhone World: notes for the developer
- Page.astro
- heic
- public.staff_set_prices
- DeskDaily.tsx
- shop.mjs
- ledger
- trial/package.json
- dataApi
- playwright.config.ts
- pages/index.astro
- fit.ts
- Handoff
- cloudflare.config.ts
- ok
- client/count.ts
- cutter.js
- globals.js
- repair.astro
- day.ts
- Repair.tsx
- big/README.md
- sw.js
- many.mjs
- client/post.ts
- pendulums
- readSettings
- team.spec.ts
- enlarge.ts
- films.ts
- Icon.astro
- same
- lib/phone.ts

## God Nodes (most connected - your core abstractions)
1. `money()` - 146 edges
2. `Note()` - 122 edges
3. `useSubmit()` - 112 edges
4. `public.orders` - 83 edges
5. `Field()` - 81 edges
6. `public.products` - 81 edges
7. `say()` - 75 edges
8. `SendError` - 72 edges
9. `values()` - 71 edges
10. `body()` - 67 edges

## Surprising Connections (you probably didn't know these)
- `What a browser remembers` --references--> `useKept()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `The rest of the ideas, January 2027` --references--> `useFollow()`  [INFERRED]
  docs/roadmap.md → src/islands/ui.tsx
- `The link of a customer` --references--> `followLink()`  [INFERRED]
  docs/how-it-works.md → src/islands/desk-types.ts

## Import Cycles
- None detected.

## Communities (137 total, 18 thin omitted)

### Community 0 - "choice.ts"
Cohesion: 0.08
Nodes (46): setPhone(), linkOf(), amounts, Guide(), go(), next(), Packed, Shot() (+38 more)

### Community 1 - "package.json"
Cohesion: 0.12
Nodes (20): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+12 more)

### Community 2 - "DeskDashboard.tsx"
Cohesion: 0.08
Nodes (41): repairName(), clock(), isBack(), linkTo(), runsLow(), saidTo(), toFinish(), tryPrice() (+33 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.09
Nodes (36): 4. What changed, Box, buttons(), clamp(), Corners, extent(), findCorners(), meet() (+28 more)

### Community 5 - "How it works"
Cohesion: 0.06
Nodes (35): After an order is placed, Alerts, Backups, Buying stock, Catalogue, Counts, Emails when the site itself needs help, Forgetting a customer (+27 more)

### Community 6 - "config/shop.ts"
Cohesion: 0.13
Nodes (20): ends, known, { shop, asks }, Props, says, lastDay, Props, strip (+12 more)

### Community 7 - "shelf.ts"
Cohesion: 0.04
Nodes (75): What people type into the search, find(), Known, known(), none, opened(), one(), read (+67 more)

### Community 8 - "public.products"
Cohesion: 0.08
Nodes (40): public.products, public.product_stock, ledger_phones_order_idx, ledger_phones_product_idx, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link (+32 more)

### Community 9 - "desk.ts"
Cohesion: 0.07
Nodes (39): MOST_ABOUT, brandsFrom(), rounds(), openAndRecent(), readHouse(), isTaken(), hex(), isLeaked() (+31 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.13
Nodes (30): backupsOn(), copies(), Copy, dailyCopy(), lastCopy(), makeCopy(), openCopy(), join() (+22 more)

### Community 11 - "public.orders"
Cohesion: 0.05
Nodes (79): public.messages, public.order_items, public.orders, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.claim_notifications() (+71 more)

### Community 12 - "DeskCheck.tsx"
Cohesion: 0.12
Nodes (27): about(), areaOf(), Check(), details(), differencesOf(), InLedger(), nameOfPhone(), Odd (+19 more)

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.07
Nodes (62): answer(), ask(), attempt(), sure(), stop(), leave(), leave(), give() (+54 more)

### Community 14 - "money.ts"
Cohesion: 0.04
Nodes (99): Props, unsaved, DeskProduct, find(), named(), looseName(), nameOf(), pickOf() (+91 more)

### Community 15 - "Desk.tsx"
Cohesion: 0.13
Nodes (28): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+20 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.09
Nodes (31): @axe-core/playwright, @playwright/test, crowd(), Product, bag, addPhone(), addToBag(), allOfIt() (+23 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.11
Nodes (25): freshDesk(), accessories(), Asked, asked(), buy(), compare(), decide(), deliver() (+17 more)

### Community 20 - "desk.ts"
Cohesion: 0.10
Nodes (40): RFC-8292, canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo() (+32 more)

### Community 21 - "ledger.mjs"
Cohesion: 0.04
Nodes (42): all_, at, back, bills, book, byName, can, colors (+34 more)

### Community 22 - "useSubmit"
Cohesion: 0.06
Nodes (71): Boxes(), Room, Rooms(), touched(), useSaved(), justMade, Member, About() (+63 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.13
Nodes (23): public.book_repair(), public.repair_prices, public.book_repair(), public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases (+15 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.05
Nodes (38): Props, plugNames, parts, partTitles(), about, accessories, asked, brands (+30 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.08
Nodes (54): Buy stock, not money out, fromBase64(), toBase64(), about(), allowedIn(), answers, answersIn(), LedgerRow (+46 more)

### Community 28 - "Today.astro"
Cohesion: 0.09
Nodes (24): bagCount(), markFits(), linkFor(), listeners, model, onPhone(), counts, links (+16 more)

### Community 29 - "goods.ts"
Cohesion: 0.22
Nodes (17): lookOf(), shorten(), Goods, goodsOf(), made, groupOf(), ownCategories(), ends (+9 more)

### Community 30 - "ledger-check.ts"
Cohesion: 0.24
Nodes (7): differences(), diff(), ago(), goods(), kinds(), now, request()

### Community 31 - "SendError"
Cohesion: 0.14
Nodes (23): @supabase/auth-js, accessToken(), authClient(), AuthConfig, hasSession(), ease(), Side, wave() (+15 more)

### Community 32 - "api.ts"
Cohesion: 0.06
Nodes (74): zod, lastVisitDay(), repairs, body(), clean(), endpoint(), field, Limiter (+66 more)

### Community 33 - "firebase.js"
Cohesion: 0.07
Nodes (19): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), EmailAuthProvider, getDocFromServer(), getDocsFromServer() (+11 more)

### Community 34 - "staff/second.ts"
Cohesion: 0.20
Nodes (24): passSecond(), secondOf(), SecondRow, staffSecret(), addressOf(), box(), codeAt(), encoder (+16 more)

### Community 36 - "gateway.mjs"
Cohesion: 0.19
Nodes (10): away(), b64(), files, jwt(), ledger, pushed, session(), telegram (+2 more)

### Community 37 - "requireStaff"
Cohesion: 0.13
Nodes (21): like(), searchWords(), work, Work, select(), GET, GET, GET (+13 more)

### Community 38 - "public.products"
Cohesion: 0.08
Nodes (26): promo_codes_code_idx, public.delivery_zones, public.promo_codes, public.settings, public.order_receipt(), public.place_order(), public.price_order(), public.public_history() (+18 more)

### Community 39 - "cutout-endpoint.test.ts"
Cohesion: 0.22
Nodes (6): ApiError, asked, env, images, png, said

### Community 40 - "lib/cutout.ts"
Cohesion: 0.14
Nodes (14): arrows, corners, FrameWindow(), drag(), findSubject(), Frame, Grip, LARGEST (+6 more)

### Community 41 - "public.stock_movements"
Cohesion: 0.10
Nodes (28): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_change_password(), public.staff_login() (+20 more)

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.10
Nodes (22): ledger_requests_new_idx, ledger_requests_open_idx, ledger_requests_order_idx, ledger_requests_payment_idx, ledger_requests_phone_idx, ledger_requests_repair_idx, ledger_requests_sale_idx, orders_ask_ledger (+14 more)

### Community 43 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 44 - "store.test.ts"
Cohesion: 0.16
Nodes (8): Asked, busyShop(), Marks, order(), pool, raw(), rpc(), setStock()

### Community 45 - "build.mjs"
Cohesion: 0.08
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 46 - "GiftCard.tsx"
Cohesion: 0.07
Nodes (47): The gift card, font, icon(), shot(), square(), forgetCard(), keep(), Kept (+39 more)

### Community 47 - "paste.ts"
Cohesion: 0.07
Nodes (39): column(), excel(), openSheet(), unzip(), utf8, words(), xml(), PasteProducts() (+31 more)

### Community 48 - "DeskNumbers.tsx"
Cohesion: 0.18
Nodes (14): All, Bars(), change(), Count, days, Fold(), Marks, MoreNumbers() (+6 more)

### Community 50 - "core.js"
Cohesion: 0.16
Nodes (18): DB, LEDGER, make(), tables, pictures(), web, books(), cents() (+10 more)

### Community 51 - "check.mjs"
Cohesion: 0.08
Nodes (20): wide, drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf(), R (+12 more)

### Community 52 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.12
Nodes (15): public.stock_alerts, public.staff_save_product(), public.staff_counts(), public.staff_save_product(), public.export_shop(), public.export_shop(), public.staff_devices, staff_devices_admin_idx (+7 more)

### Community 53 - "Checkout.tsx"
Cohesion: 0.05
Nodes (67): addToBag(), allInBag(), bagLines(), clearBag(), heed(), held(), inBag(), LIMIT (+59 more)

### Community 54 - "desk.ts"
Cohesion: 0.07
Nodes (31): RFC-9116, astro, Props, place, complete(), example, getCatalog(), load() (+23 more)

### Community 55 - "Roadmap"
Cohesion: 0.18
Nodes (11): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+3 more)

### Community 56 - "20261228120000_gift_card.sql"
Cohesion: 0.19
Nodes (8): gifts_created, orders_gift, orders_on_card, public.gift_card(), public.gifts, public.staff_customers(), public.staff_gifts(), public.staff_give_gift()

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.20
Nodes (10): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, 8. If something is wrong with the site, somebody cannot get in, or something got out (+2 more)

### Community 59 - "say"
Cohesion: 0.06
Nodes (58): qrCode(), SendError, submit(), explain(), submit(), say(), Promo, submit() (+50 more)

### Community 60 - "client/photos.ts"
Cohesion: 0.15
Nodes (27): alone(), atCloudflare(), beside(), came(), clear(), develop(), draw(), grow() (+19 more)

### Community 61 - "lib/card.ts"
Cohesion: 0.14
Nodes (21): Props, cardHtml(), photoHtml(), waiting, Card, drawCard(), drawn, held() (+13 more)

### Community 63 - "film.test.ts"
Cohesion: 0.10
Nodes (22): Film, keep(), put(), makeFilm(), makeFilm(), wrong(), addFilm(), bitsFor() (+14 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "DeskHome.tsx"
Cohesion: 0.06
Nodes (48): Phones of the ledger, The home page, items, list, part, Props, about, addOwn() (+40 more)

### Community 66 - "Note"
Cohesion: 0.09
Nodes (45): Rules, preact, send(), Ask(), submit(), Cheaper(), StockAlert(), Closed (+37 more)

### Community 67 - "DeskProducts.tsx"
Cohesion: 0.04
Nodes (75): FindBox(), Heads(), sorted(), Movement, needPrice, Before, Checked(), FirstWords() (+67 more)

### Community 68 - "guides/[slug].astro"
Cohesion: 0.24
Nodes (7): list, Props, Guide, guideAt(), guides, guide, schema

### Community 69 - "kind.ts"
Cohesion: 0.07
Nodes (40): edges(), stateOf(), answerLink(), wordsOf(), canHelp(), conditionLabel(), Fit, Grouped (+32 more)

### Community 70 - "scan.ts"
Cohesion: 0.14
Nodes (17): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+9 more)

### Community 71 - "5. What failed, and why"
Cohesion: 0.22
Nodes (9): 5. What failed, and why, Code, Database, Decisions and design, Going online, Testing, Asker(), close() (+1 more)

### Community 72 - "work.mjs"
Cohesion: 0.08
Nodes (26): act(), list(), cents(), owner, at, book, cell(), counter() (+18 more)

### Community 73 - "requireStaff"
Cohesion: 0.08
Nodes (45): ApiError, deviceOf(), photoIn(), photoTypes, starts, How, pictured(), SignedIn (+37 more)

### Community 74 - "planets.ts"
Cohesion: 0.07
Nodes (64): alpha(), begin(), between(), Bit, blank(), calm(), chips(), circle() (+56 more)

### Community 75 - "money"
Cohesion: 0.06
Nodes (52): Bought, Buying(), Cost, Draft, how(), HowPaid, isLate(), Item (+44 more)

### Community 76 - "[slug].astro"
Cohesion: 0.06
Nodes (30): otherSpecs(), about, accessories, accessory, area, asked, chosen, cost (+22 more)

### Community 77 - "feasts.ts"
Cohesion: 0.38
Nodes (9): at(), blackFriday(), easter(), Feast, feastAhead(), later(), moonDay(), moons (+1 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.10
Nodes (16): names, out, pages, sample, server, answer(), asked, bytesOf() (+8 more)

### Community 79 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 80 - "openPhoto"
Cohesion: 0.31
Nodes (6): kind(), Opened, openPhoto(), other(), readable(), shown()

### Community 81 - "20261224055737_baseline.sql"
Cohesion: 0.18
Nodes (11): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+3 more)

### Community 83 - "alerts.spec.ts"
Cohesion: 0.13
Nodes (11): RFC-8188, arrived(), order(), Sent, titles(), newDevice(), newKey(), TestDevice (+3 more)

### Community 84 - "team.spec.ts"
Cohesion: 0.24
Nodes (6): add(), blue, expect, lit, near(), wall

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "lib/photos.ts"
Cohesion: 0.17
Nodes (17): again, cutOf(), cuts, photoName(), HEAVIEST, MIDDLE, ours(), SMALL (+9 more)

### Community 91 - "DeskGifts.tsx"
Cohesion: 0.33
Nodes (8): dueFor(), GiftCards(), submit(), GiftHere(), Give(), LEVELS, num(), PLACES

### Community 92 - "package.json"
Cohesion: 0.12
Nodes (15): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, mediabunny@1.66.8, preact@^11.3.0, @supabase/auth-js@^2.121.0 (+7 more)

### Community 93 - "hours.ts"
Cohesion: 0.16
Nodes (21): waits(), daysOf(), dueText(), clock(), Day, dayNames, dayOf(), inLebanon() (+13 more)

### Community 94 - "desk-types.ts"
Cohesion: 0.06
Nodes (77): dayName(), dayOf(), Empty(), kindOf(), onDay(), Question, Sort, Status() (+69 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "useMore"
Cohesion: 0.29
Nodes (7): Many products from a list, Prices and pieces in one list, and counting the shelf, Small jobs of a day, Staff desk, 3. Files involved, More(), useMore()

### Community 98 - "ordered"
Cohesion: 0.40
Nodes (3): desk(), ordered(), say()

### Community 99 - "Track.tsx"
Cohesion: 0.06
Nodes (52): Details, dropRefs(), dropSearches(), get(), keepArea(), keepRef(), keepSearch(), myArea() (+44 more)

### Community 100 - "desk-types.ts"
Cohesion: 0.05
Nodes (54): IconName, Again(), Desk(), badge(), load(), out(), save(), start() (+46 more)

### Community 101 - "goods.mjs"
Cohesion: 0.19
Nodes (18): between(), chance(), from(), good(), odd, others, phones, price() (+10 more)

### Community 102 - "iPhone World: notes for the developer"
Cohesion: 0.40
Nodes (4): Before a commit, iPhone World: notes for the developer, Look and motion, Start here

### Community 103 - "Page.astro"
Cohesion: 0.11
Nodes (11): ~/client/move.js?raw, ~/client/ready.json?raw, ~/fonts/inter.woff2?url, ~/fonts/poppins-800.woff2?url, Props, Data, siteSchema(), spot() (+3 more)

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 106 - "public.staff_set_prices"
Cohesion: 0.24
Nodes (5): public.export_shop(), ledger_requests_corrects_idx, public.staff_set_prices(), stock_alerts_product_id_idx, public.export_shop()

### Community 107 - "DeskDaily.tsx"
Cohesion: 0.15
Nodes (19): toCollect(), also(), collect(), Deliveries(), leave(), goods(), NewRepair(), filled() (+11 more)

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

### Community 114 - "pages/index.astro"
Cohesion: 0.07
Nodes (27): small, lines, Props, whatsapp, words, curves, Props, show() (+19 more)

### Community 115 - "fit.ts"
Cohesion: 0.08
Nodes (35): A page for each iPhone, Filters and links, The visitor's iPhone, Extra, age(), families, familyOf(), fitsList() (+27 more)

### Community 116 - "Handoff"
Cohesion: 0.33
Nodes (6): 1. The goal, 2. Where things stand, 6. Next step, 7. Important, 8. Working on it, Handoff

### Community 118 - "ok"
Cohesion: 0.32
Nodes (8): ago(), look(), near(), staff(), table(), talk(), to(), ok()

### Community 119 - "client/count.ts"
Cohesion: 0.16
Nodes (19): count(), countChat(), countOnce(), countSearch(), Event, isOurs(), level(), ours() (+11 more)

### Community 120 - "cutter.js"
Cohesion: 0.40
Nodes (4): cutter(), follow(), MEAN, SPREAD

### Community 121 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 122 - "repair.astro"
Cohesion: 0.23
Nodes (9): publicAuth(), bagTerms(), productTerms(), repairTerms(), term(), asked, chat, priced (+1 more)

### Community 124 - "day.ts"
Cohesion: 0.10
Nodes (26): Shop details, Props, aboutTopic(), ANSWER, byId, isTopic(), MOST_ANSWERS, MOST_HOME (+18 more)

### Community 125 - "Repair.tsx"
Cohesion: 0.08
Nodes (31): myPhone(), submissionKey(), stored(), icons, repairModels, visitTimes, Props, Booked (+23 more)

### Community 133 - "client/post.ts"
Cohesion: 0.14
Nodes (18): fetchPhoto(), ownAddress(), lines(), makePost(), ready(), Shape, shapes, Dress() (+10 more)

### Community 135 - "pendulums"
Cohesion: 0.21
Nodes (8): pendulums(), draw(), step(), tick(), wake(), Room(), flip(), move()

### Community 137 - "readSettings"
Cohesion: 0.15
Nodes (10): vitest, newPrice(), Turn, MOST_REVIEWS, readReviews(), WORDS, readSettings(), day() (+2 more)

### Community 138 - "team.spec.ts"
Cohesion: 0.20
Nodes (3): [file], open(), openGood()

### Community 140 - "enlarge.ts"
Cohesion: 0.18
Nodes (15): Finding things, Job, work(), around(), cleanEdges(), between(), crisp(), enlarge() (+7 more)

### Community 141 - "films.ts"
Cohesion: 0.26
Nodes (13): json(), cutOut(), keepFilm(), Kind, kindOf(), partOf(), place(), readFilm() (+5 more)

### Community 142 - "Icon.astro"
Cohesion: 0.12
Nodes (11): Props, Props, help, Props, belt, calm, rounds, { shop } (+3 more)

### Community 144 - "same"
Cohesion: 0.67
Nodes (4): desk(), keeps(), shelves(), same()

### Community 147 - "lib/phone.ts"
Cohesion: 0.19
Nodes (9): hours, Props, ways, whatsapp, phoneLink(), asSaid(), chat, GET() (+1 more)

## Knowledge Gaps
- **12 isolated node(s):** `~/client/ready.json?raw`, `~/fonts/inter.woff2?url`, `~/fonts/poppins-800.woff2?url`, `astro/tsconfigs/strict`, `RFC-8292` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1188 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `money()` connect `money` to `choice.ts`, `DeskDashboard.tsx`, `shelf.ts`, `desk.ts`, `DeskCheck.tsx`, `money.ts`, `useSubmit`, `shop/index.astro`, `goods.ts`, `SendError`, `api.ts`, `requireStaff`, `GiftCard.tsx`, `paste.ts`, `DeskNumbers.tsx`, `Checkout.tsx`, `say`, `lib/card.ts`, `DeskHome.tsx`, `Note`, `DeskProducts.tsx`, `kind.ts`, `[slug].astro`, `DeskGifts.tsx`, `desk-types.ts`, `Track.tsx`, `desk-types.ts`, `DeskDaily.tsx`, `pages/index.astro`, `fit.ts`, `repair.astro`, `day.ts`, `Repair.tsx`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `~/client/ready.json?raw`, `~/fonts/inter.woff2?url`, `~/fonts/poppins-800.woff2?url` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `choice.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07727272727272727 - nodes in this community are weakly interconnected._
- **Why does `shopDay()` connect `desk-types.ts` to `DeskDashboard.tsx`, `desk.ts`, `ledger.spec.ts`, `useSubmit`, `api.ts`, `requireStaff`, `desk.ts`, `say`, `DeskHome.tsx`, `Note`, `DeskProducts.tsx`, `5. What failed, and why`, `requireStaff`, `money`, `[slug].astro`, `buying.spec.ts`, `hours.ts`, `Track.tsx`, `DeskDaily.tsx`, `day.ts`, `readSettings`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `readSettings` to `choice.ts`, `package.json`, `DeskDashboard.tsx`, `studio.ts`, `shelf.ts`, `desk.ts`, `DeskLedger.tsx`, `money.ts`, `lib/ledger.ts`, `ledger-check.ts`, `staff/second.ts`, `cutout-endpoint.test.ts`, `lib/cutout.ts`, `store.test.ts`, `build.mjs`, `GiftCard.tsx`, `paste.ts`, `Checkout.tsx`, `film.test.ts`, `DeskHome.tsx`, `Note`, `kind.ts`, `planets.ts`, `money`, `backup.test.ts`, `alerts.spec.ts`, `lib/photos.ts`, `hours.ts`, `desk-types.ts`, `DeskDaily.tsx`, `fit.ts`, `day.ts`, `enlarge.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._