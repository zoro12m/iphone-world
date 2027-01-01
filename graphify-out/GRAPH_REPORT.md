# Graph Report - iphone-world  (2027-01-01)

## Corpus Check
- 432 files · ~476,352 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 5, .woff2 4, .webmanifest 2)

## Summary
- 3856 nodes · 11882 edges · 139 communities (117 shown, 22 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 141 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9df3c697`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- choice.ts
- package.json
- desk-types.ts
- build-sample.mjs
- studio.ts
- How it works
- config/shop.ts
- shelf.ts
- public.products
- desk.ts
- supabase.ts
- public.orders
- scan.ts
- DeskLedger.tsx
- DeskScan.tsx
- Desk.tsx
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
- Header.astro
- client/find.ts
- money
- SendError
- api.ts
- firebase.js
- staff/second.ts
- DeskWebsite.tsx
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
- catalog.ts
- Roadmap
- 20261228120000_gift_card.sql
- launch.md
- Putting it online
- say
- client/photos.ts
- goods.ts
- film.test.ts
- early.ts
- DeskHome.tsx
- ui.tsx
- DeskProducts.tsx
- gateway.mjs
- playwright.config.ts
- Form
- shelf.test.ts
- work.mjs
- ApiError
- planets.ts
- money.ts
- [slug].astro
- feasts.ts
- backup.test.ts
- page.js
- api/find.ts
- 20261224055737_baseline.sql
- buying.spec.ts
- alerts.spec.ts
- team.spec.ts
- The trial copy
- lib/photos.ts
- cloudflare.js
- client/bag.ts
- package.json
- hours.ts
- DeskDashboard.tsx
- scripts
- mine.ts
- money
- RepairMessage.astro
- Desk.tsx
- goods.mjs
- iPhone World: notes for the developer
- Page.astro
- heic
- public.staff_set_prices
- DeskWork.tsx
- shop.mjs
- ledger
- trial/package.json
- dataApi
- words.ts
- vitest
- pages/index.astro
- kind.ts
- Handoff
- cloudflare.config.ts
- ok
- staff/ledger.ts
- cutter.js
- globals.js
- ordered
- listed
- DeskAnswers.tsx
- submissionKey
- big/README.md
- sw.js
- many.mjs
- Alerts
- types.ts
- lib/card.ts
- client/post.ts
- sheet.ts
- Truck.tsx
- wave
- member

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
- `The link of a customer` --references--> `followLink()`  [INFERRED]
  docs/how-it-works.md → src/islands/desk-types.ts
- `The rest of the ideas, January 2027` --references--> `useFollow()`  [INFERRED]
  docs/roadmap.md → src/islands/ui.tsx
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `The home page` --references--> `arrange()`  [INFERRED]
  docs/how-it-works.md → src/lib/home.ts

## Import Cycles
- None detected.

## Communities (139 total, 22 thin omitted)

### Community 0 - "choice.ts"
Cohesion: 0.09
Nodes (39): setPhone(), linkOf(), amounts, Guide(), go(), next(), Packed, Shot() (+31 more)

### Community 1 - "package.json"
Cohesion: 0.12
Nodes (20): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+12 more)

### Community 2 - "desk-types.ts"
Cohesion: 0.06
Nodes (49): preact, IconName, kindOf(), Question, Room, touched(), unsaved, Alert (+41 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.08
Nodes (37): 4. What changed, around(), Box, buttons(), clamp(), Corners, extent(), findCorners() (+29 more)

### Community 5 - "How it works"
Cohesion: 0.06
Nodes (36): After an order is placed, Backups, Buying stock, Catalogue, Counts, Forgetting a customer, Guides, How it works (+28 more)

### Community 6 - "config/shop.ts"
Cohesion: 0.06
Nodes (35): ends, known, { shop, asks }, Props, Props, help, Props, hours (+27 more)

### Community 7 - "shelf.ts"
Cohesion: 0.12
Nodes (27): What people type into the search, madeFor(), matches(), Short, suits(), answers(), below(), buried (+19 more)

### Community 8 - "public.products"
Cohesion: 0.08
Nodes (40): public.products, public.product_stock, ledger_phones_order_idx, ledger_phones_product_idx, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link (+32 more)

### Community 9 - "desk.ts"
Cohesion: 0.05
Nodes (51): brandsFrom(), rounds(), isDay(), readDaysOff(), openAndRecent(), pushKey(), readHouse(), isTaken() (+43 more)

### Community 10 - "supabase.ts"
Cohesion: 0.11
Nodes (32): backupsOn(), copies(), Copy, dailyCopy(), lastCopy(), makeCopy(), openCopy(), join() (+24 more)

### Community 11 - "public.orders"
Cohesion: 0.05
Nodes (79): public.messages, public.order_items, public.orders, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.claim_notifications() (+71 more)

### Community 12 - "scan.ts"
Cohesion: 0.14
Nodes (17): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+9 more)

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.11
Nodes (33): aboutPhone(), ago(), Alike, alike(), Doors, FromLedger(), greyProduct(), hasWords() (+25 more)

### Community 14 - "DeskScan.tsx"
Cohesion: 0.11
Nodes (34): More(), useMore(), find(), named(), nameOf(), pickOf(), named(), phoneLink() (+26 more)

### Community 15 - "Desk.tsx"
Cohesion: 0.09
Nodes (39): Many products from a list, Prices and pieces in one list, and counting the shelf, Small jobs of a day, Staff desk, Alerts, alertsHere(), AlertState, can() (+31 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.09
Nodes (32): @axe-core/playwright, @playwright/test, crowd(), Product, bag, open(), addPhone(), addToBag() (+24 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.11
Nodes (25): freshDesk(), accessories(), Asked, asked(), buy(), compare(), decide(), deliver() (+17 more)

### Community 20 - "desk.ts"
Cohesion: 0.11
Nodes (28): RFC-8292, fromBase64(), toBase64(), canWriteTo(), Listening, mostDevices, keyFrom(), lockText() (+20 more)

### Community 21 - "ledger.mjs"
Cohesion: 0.04
Nodes (46): all_, at, back, bills, book, byName, can, colors (+38 more)

### Community 22 - "Note"
Cohesion: 0.09
Nodes (42): Boxes(), submit(), useSaved(), Save, LedgerSettings(), Log(), ReviewForm(), submit() (+34 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.13
Nodes (23): public.book_repair(), public.repair_prices, public.book_repair(), public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases (+15 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.05
Nodes (42): Filters and links, partPath(), moved, oldShopLink(), typed, isStorage(), sizeWord(), storageOnly() (+34 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.10
Nodes (39): Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+31 more)

### Community 28 - "Header.astro"
Cohesion: 0.05
Nodes (46): A page for each iPhone, bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone() (+38 more)

### Community 29 - "client/find.ts"
Cohesion: 0.18
Nodes (13): find(), Known, known(), none, opened(), one(), read, Results (+5 more)

### Community 30 - "money"
Cohesion: 0.08
Nodes (34): LedgerPhone, about(), areaOf(), Check(), details(), nameOfPhone(), Odd, Row() (+26 more)

### Community 31 - "SendError"
Cohesion: 0.15
Nodes (21): @supabase/auth-js@^2.121.0, @supabase/auth-js, accessToken(), authClient(), AuthConfig, hasSession(), statusText, Account() (+13 more)

### Community 32 - "api.ts"
Cohesion: 0.06
Nodes (70): zod, lastVisitDay(), body(), clean(), endpoint(), field, Limiter, messages (+62 more)

### Community 33 - "firebase.js"
Cohesion: 0.07
Nodes (19): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), EmailAuthProvider, getDocFromServer(), getDocsFromServer() (+11 more)

### Community 34 - "staff/second.ts"
Cohesion: 0.20
Nodes (24): passSecond(), secondOf(), SecondRow, staffSecret(), addressOf(), box(), codeAt(), encoder (+16 more)

### Community 36 - "DeskWebsite.tsx"
Cohesion: 0.12
Nodes (24): About(), AboutPhotos(), Answers(), drop(), form(), keep(), put(), Keep() (+16 more)

### Community 37 - "requireStaff"
Cohesion: 0.09
Nodes (35): json(), like(), searchWords(), work, Work, date, spanOf(), requireStaff() (+27 more)

### Community 38 - "public.products"
Cohesion: 0.08
Nodes (26): promo_codes_code_idx, public.delivery_zones, public.promo_codes, public.settings, public.order_receipt(), public.place_order(), public.price_order(), public.public_history() (+18 more)

### Community 39 - "cutout-endpoint.test.ts"
Cohesion: 0.22
Nodes (6): ApiError, asked, env, images, png, said

### Community 40 - "lib/cutout.ts"
Cohesion: 0.13
Nodes (18): develop(), arrows, corners, FrameWindow(), drag(), cleanEdges(), findSubject(), Frame (+10 more)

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
Cohesion: 0.06
Nodes (47): The gift card, font, icon(), shot(), square(), forgetCard(), keep(), Kept (+39 more)

### Community 47 - "paste.ts"
Cohesion: 0.09
Nodes (30): PasteProducts(), leave(), open(), Kind, amount(), Column, columnNames, conditionOf() (+22 more)

### Community 48 - "DeskNumbers.tsx"
Cohesion: 0.18
Nodes (14): All, Bars(), change(), Count, days, Fold(), Marks, MoreNumbers() (+6 more)

### Community 50 - "core.js"
Cohesion: 0.16
Nodes (18): DB, LEDGER, make(), tables, pictures(), web, books(), cents() (+10 more)

### Community 51 - "check.mjs"
Cohesion: 0.08
Nodes (19): drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf(), R, side (+11 more)

### Community 52 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.12
Nodes (15): public.stock_alerts, public.staff_save_product(), public.staff_counts(), public.staff_save_product(), public.export_shop(), public.export_shop(), public.staff_devices, staff_devices_admin_idx (+7 more)

### Community 53 - "Checkout.tsx"
Cohesion: 0.07
Nodes (38): canInstall(), install(), Offer, dropCode(), linkedCode(), Back(), Checkout(), answerFor() (+30 more)

### Community 54 - "catalog.ts"
Cohesion: 0.07
Nodes (32): RFC-9116, astro, Props, clearPagesNow(), complete(), example, forgetCatalog(), getCatalog() (+24 more)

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
Cohesion: 0.07
Nodes (57): SendError, say(), Promo, submit(), submit(), submit(), submit(), submit() (+49 more)

### Community 60 - "client/photos.ts"
Cohesion: 0.10
Nodes (27): Finding things, kind(), Opened, openPhoto(), other(), readable(), clear(), draw() (+19 more)

### Community 61 - "goods.ts"
Cohesion: 0.11
Nodes (29): FirstWords(), age(), lookOf(), shorten(), describe(), Known, line(), modelOf() (+21 more)

### Community 63 - "film.test.ts"
Cohesion: 0.08
Nodes (32): Film, keep(), put(), makeFilm(), makeFilm(), wrong(), addFilm(), cutOut() (+24 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "DeskHome.tsx"
Cohesion: 0.08
Nodes (42): items, FindBox(), about, Banner(), addOwn(), change(), keep(), Choose() (+34 more)

### Community 66 - "ui.tsx"
Cohesion: 0.05
Nodes (87): Rules, keepRef(), myRefs(), send(), icons, asides, orderSteps, repairModels (+79 more)

### Community 67 - "DeskProducts.tsx"
Cohesion: 0.06
Nodes (47): Heads(), Sort, sorted(), readPick(), needPrice, Before, Checked(), Later() (+39 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.19
Nodes (10): away(), b64(), files, jwt(), ledger, pushed, session(), telegram (+2 more)

### Community 70 - "Form"
Cohesion: 0.10
Nodes (27): qrCode(), Form(), cost(), count(), leave(), notFound(), put(), putPiece() (+19 more)

### Community 71 - "shelf.test.ts"
Cohesion: 0.23
Nodes (11): Wish, Asked, dress(), upTo(), Ask, card(), found(), names() (+3 more)

### Community 72 - "work.mjs"
Cohesion: 0.08
Nodes (26): act(), list(), cents(), owner, at, book, cell(), counter() (+18 more)

### Community 73 - "ApiError"
Cohesion: 0.11
Nodes (30): ApiError, deviceOf(), photoIn(), photoTypes, starts, SignedIn, encoder, endSession() (+22 more)

### Community 74 - "planets.ts"
Cohesion: 0.08
Nodes (59): alpha(), begin(), between(), Bit, blank(), calm(), chips(), circle() (+51 more)

### Community 75 - "money.ts"
Cohesion: 0.09
Nodes (31): Props, DeskProduct, runsLow(), Bought, Line, Row, Line, Good (+23 more)

### Community 76 - "[slug].astro"
Cohesion: 0.06
Nodes (28): about, accessories, accessory, area, asked, chosen, cost, credits (+20 more)

### Community 77 - "feasts.ts"
Cohesion: 0.38
Nodes (9): at(), blackFriday(), easter(), Feast, feastAhead(), later(), moonDay(), moons (+1 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.10
Nodes (16): names, out, pages, sample, server, answer(), asked, bytesOf() (+8 more)

### Community 79 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 80 - "api/find.ts"
Cohesion: 0.07
Nodes (38): edges(), Props, place, answerLink(), wordsOf(), conditionLabel(), groupName(), isAvailable() (+30 more)

### Community 81 - "20261224055737_baseline.sql"
Cohesion: 0.18
Nodes (11): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+3 more)

### Community 83 - "alerts.spec.ts"
Cohesion: 0.13
Nodes (11): RFC-8188, arrived(), order(), Sent, titles(), newDevice(), newKey(), TestDevice (+3 more)

### Community 84 - "team.spec.ts"
Cohesion: 0.12
Nodes (5): [file], add(), blue, lit, wall

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "lib/photos.ts"
Cohesion: 0.17
Nodes (15): again, cutOf(), cuts, photoName(), ours(), SMALL, small(), srcset() (+7 more)

### Community 91 - "client/bag.ts"
Cohesion: 0.12
Nodes (27): addToBag(), allInBag(), bagLines(), clearBag(), heed(), held(), inBag(), LIMIT (+19 more)

### Community 92 - "package.json"
Cohesion: 0.13
Nodes (14): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, mediabunny@1.66.8, preact@^11.3.0, uqr@0.1.3 (+6 more)

### Community 93 - "hours.ts"
Cohesion: 0.14
Nodes (24): Shop details, lateMessage(), waits(), Hours(), daysOf(), dueText(), clock(), Day (+16 more)

### Community 94 - "DeskDashboard.tsx"
Cohesion: 0.08
Nodes (50): clock(), Rooms(), isBack(), justMade, linkTo(), Sales, Cash(), show() (+42 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "mine.ts"
Cohesion: 0.13
Nodes (23): Details, dropRefs(), dropSearches(), get(), keepArea(), keepDetails(), keepSearch(), myArea() (+15 more)

### Community 98 - "money"
Cohesion: 0.05
Nodes (66): Empty(), sure(), Tabs(), About(), Buying(), Cost, Draft, how() (+58 more)

### Community 99 - "RepairMessage.astro"
Cohesion: 0.17
Nodes (18): count(), countChat(), countOnce(), countSearch(), Event, isOurs(), level(), watchChat() (+10 more)

### Community 100 - "Desk.tsx"
Cohesion: 0.07
Nodes (43): Code, ours(), Again(), Desk(), badge(), load(), out(), save() (+35 more)

### Community 101 - "goods.mjs"
Cohesion: 0.19
Nodes (18): between(), chance(), from(), good(), odd, others, phones, price() (+10 more)

### Community 102 - "iPhone World: notes for the developer"
Cohesion: 0.40
Nodes (4): Before a commit, iPhone World: notes for the developer, Look and motion, Start here

### Community 103 - "Page.astro"
Cohesion: 0.05
Nodes (30): ~/client/move.js?raw, ~/client/ready.json?raw, Props, list, Props, Props, ~/fonts/inter.woff2?url, ~/fonts/poppins-800.woff2?url (+22 more)

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 106 - "public.staff_set_prices"
Cohesion: 0.24
Nodes (5): public.export_shop(), ledger_requests_corrects_idx, public.staff_set_prices(), stock_alerts_product_id_idx, public.export_shop()

### Community 107 - "DeskWork.tsx"
Cohesion: 0.05
Nodes (81): dayName(), dayOf(), onDay(), Status(), when(), Booking, followLink(), Order (+73 more)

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

### Community 112 - "words.ts"
Cohesion: 0.10
Nodes (22): wordsOf(), apart(), asTaught(), filler, goesWith, joined, meant(), Meant (+14 more)

### Community 113 - "vitest"
Cohesion: 0.11
Nodes (25): vitest, tryPrice(), fits(), choose(), flip(), same(), known(), isPhone() (+17 more)

### Community 114 - "pages/index.astro"
Cohesion: 0.06
Nodes (33): isStill(), setStill(), list, part, Props, Props, round, small (+25 more)

### Community 115 - "kind.ts"
Cohesion: 0.13
Nodes (21): toFinish(), pack(), fitsList(), Fit, fitUnknown(), Grouped, groups, isAccessory() (+13 more)

### Community 116 - "Handoff"
Cohesion: 0.17
Nodes (12): 1. The goal, 2. Where things stand, 3. Files involved, 5. What failed, and why, 6. Next step, 7. Important, 8. Working on it, Database (+4 more)

### Community 118 - "ok"
Cohesion: 0.32
Nodes (8): ago(), look(), near(), staff(), table(), talk(), to(), ok()

### Community 119 - "staff/ledger.ts"
Cohesion: 0.17
Nodes (22): clearPages(), askedFirst(), ledgerOn(), look(), lookSoon(), requireOwner(), update(), change (+14 more)

### Community 120 - "cutter.js"
Cohesion: 0.40
Nodes (4): cutter(), follow(), MEAN, SPREAD

### Community 121 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 122 - "ordered"
Cohesion: 0.40
Nodes (3): desk(), ordered(), say()

### Community 123 - "listed"
Cohesion: 0.15
Nodes (14): looseName(), add(), choicesOf(), download(), keyOf(), Move(), Named, none (+6 more)

### Community 124 - "DeskAnswers.tsx"
Cohesion: 0.19
Nodes (17): AnswerForm(), submit(), Draft, nameOfTopic(), ANSWER, byId, isTopic(), MOST_ABOUT (+9 more)

### Community 131 - "types.ts"
Cohesion: 0.16
Nodes (14): Props, Props, Props, Props, Catalog, bagTerms(), productTerms(), repairTerms() (+6 more)

### Community 132 - "lib/card.ts"
Cohesion: 0.20
Nodes (17): cardHtml(), photoHtml(), waiting, Card, drawCard(), drawn, held(), icon() (+9 more)

### Community 133 - "client/post.ts"
Cohesion: 0.23
Nodes (12): fetchPhoto(), ownAddress(), lines(), makePost(), ready(), Shape, shapes, DeskPost() (+4 more)

### Community 134 - "sheet.ts"
Cohesion: 0.43
Nodes (7): column(), excel(), openSheet(), unzip(), utf8, words(), xml()

### Community 135 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 136 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

## Knowledge Gaps
- **12 isolated node(s):** `~/client/ready.json?raw`, `~/fonts/inter.woff2?url`, `~/fonts/poppins-800.woff2?url`, `astro/tsconfigs/strict`, `RFC-8292` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1183 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `money()` connect `money` to `choice.ts`, `desk-types.ts`, `shelf.ts`, `desk.ts`, `DeskLedger.tsx`, `DeskScan.tsx`, `shop/index.astro`, `Header.astro`, `money`, `SendError`, `api.ts`, `DeskWebsite.tsx`, `requireStaff`, `GiftCard.tsx`, `paste.ts`, `DeskNumbers.tsx`, `Checkout.tsx`, `say`, `goods.ts`, `DeskHome.tsx`, `ui.tsx`, `DeskProducts.tsx`, `Form`, `shelf.test.ts`, `money.ts`, `[slug].astro`, `api/find.ts`, `client/bag.ts`, `DeskDashboard.tsx`, `Desk.tsx`, `Page.astro`, `DeskWork.tsx`, `pages/index.astro`, `kind.ts`, `lib/card.ts`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `~/client/ready.json?raw`, `~/fonts/inter.woff2?url`, `~/fonts/poppins-800.woff2?url` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `choice.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08888888888888889 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `vitest` to `choice.ts`, `package.json`, `desk-types.ts`, `studio.ts`, `desk.ts`, `supabase.ts`, `lib/ledger.ts`, `client/find.ts`, `money`, `staff/second.ts`, `cutout-endpoint.test.ts`, `lib/cutout.ts`, `store.test.ts`, `build.mjs`, `GiftCard.tsx`, `paste.ts`, `Checkout.tsx`, `film.test.ts`, `DeskHome.tsx`, `ui.tsx`, `Form`, `shelf.test.ts`, `planets.ts`, `money.ts`, `backup.test.ts`, `api/find.ts`, `alerts.spec.ts`, `lib/photos.ts`, `client/bag.ts`, `hours.ts`, `DeskWork.tsx`, `words.ts`, `kind.ts`, `DeskAnswers.tsx`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._
- **Why does `shopDay()` connect `DeskWork.tsx` to `desk-types.ts`, `desk.ts`, `supabase.ts`, `ledger.spec.ts`, `Note`, `api.ts`, `DeskWebsite.tsx`, `requireStaff`, `catalog.ts`, `say`, `DeskHome.tsx`, `ui.tsx`, `[slug].astro`, `buying.spec.ts`, `hours.ts`, `DeskDashboard.tsx`, `money`, `Desk.tsx`, `listed`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._