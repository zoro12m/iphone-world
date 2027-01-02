# Graph Report - iphone-world  (2027-01-02)

## Corpus Check
- 443 files · ~488,332 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 5, .woff2 4, .webmanifest 2)

## Summary
- 3920 nodes · 12104 edges · 135 communities (117 shown, 18 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 151 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `939d5c64`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- choice.ts
- package.json
- DeskDashboard.tsx
- build-sample.mjs
- studio.ts
- How it works
- lib/shop.ts
- shelf.ts
- public.products
- desk.ts
- lib/backup.ts
- public.orders
- Desk.tsx
- DeskLedger.tsx
- DeskScan.tsx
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
- DeskChange.tsx
- ledger-check.ts
- SendError
- api.ts
- firebase.js
- staff/second.ts
- gateway.mjs
- requireStaff
- public.products
- api.ts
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
- money.ts
- film.test.ts
- early.ts
- DeskHome.tsx
- Note
- DeskProducts.tsx
- listed
- kind.ts
- scan.ts
- client/bag.ts
- work.mjs
- staff.ts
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
- words.ts
- DeskPaper.tsx
- DeskAnswers.tsx
- desk-types.ts
- scripts
- client/find.ts
- ordered
- mine.ts
- desk-types.ts
- goods.mjs
- iPhone World: notes for the developer
- PasteProducts
- Buy
- public.staff_set_prices
- DeskDaily.tsx
- shop.mjs
- ledger
- trial/package.json
- dataApi
- playwright.config.ts
- sheet.ts
- pages/index.astro
- lib/wishes.ts
- Handoff
- Truck.tsx
- ok
- client/count.ts
- cutter.js
- globals.js
- place
- wave
- productOf
- submissionKey
- big/README.md
- sw.js
- sharper.test.ts
- Alerts
- client/post.ts
- vitest
- enlarge.ts
- same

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
10. `Ico()` - 67 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `A page for each iPhone` --references--> `modelPage()`  [INFERRED]
  docs/how-it-works.md → src/lib/fit.ts
- `The rest of the ideas, January 2027` --references--> `useFollow()`  [INFERRED]
  docs/roadmap.md → src/islands/ui.tsx
- `The home page` --references--> `arrange()`  [INFERRED]
  docs/how-it-works.md → src/lib/home.ts
- `What a browser remembers` --references--> `useKept()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx

## Import Cycles
- None detected.

## Communities (135 total, 18 thin omitted)

### Community 0 - "choice.ts"
Cohesion: 0.09
Nodes (41): amounts, Guide(), go(), next(), Packed, Shot(), Steps(), anything (+33 more)

### Community 1 - "package.json"
Cohesion: 0.05
Nodes (44): print, src, dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, libheif-js@1.23.7 (+36 more)

### Community 2 - "DeskDashboard.tsx"
Cohesion: 0.07
Nodes (56): Area, justMade, About(), submit(), Suppliers(), Cash(), show(), submit() (+48 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.09
Nodes (37): 4. What changed, Box, buttons(), clamp(), Corners, extent(), findCorners(), meet() (+29 more)

### Community 5 - "How it works"
Cohesion: 0.06
Nodes (35): A page for each iPhone, Backups, Buying stock, Catalogue, Counts, Forgetting a customer, Guides, How it works (+27 more)

### Community 6 - "lib/shop.ts"
Cohesion: 0.06
Nodes (44): items, ends, known, { shop, asks }, Props, hours, Props, ways (+36 more)

### Community 7 - "shelf.ts"
Cohesion: 0.08
Nodes (40): What people type into the search, madeFor(), Short, suits(), Wish, answers(), Asked, below() (+32 more)

### Community 8 - "public.products"
Cohesion: 0.08
Nodes (40): public.products, public.product_stock, ledger_phones_order_idx, ledger_phones_product_idx, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link (+32 more)

### Community 9 - "desk.ts"
Cohesion: 0.06
Nodes (55): BUILD, clearPages(), House, readHouse(), isTaken(), hex(), isLeaked(), LEAKED (+47 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.13
Nodes (30): backupsOn(), copies(), Copy, dailyCopy(), lastCopy(), makeCopy(), openCopy(), join() (+22 more)

### Community 11 - "public.orders"
Cohesion: 0.05
Nodes (79): public.messages, public.order_items, public.orders, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.claim_notifications() (+71 more)

### Community 12 - "Desk.tsx"
Cohesion: 0.08
Nodes (45): Code, Again(), Desk(), again(), badge(), load(), out(), renew() (+37 more)

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.05
Nodes (70): Phones of the ledger, Go, LedgerPhone, aboutPhone(), ago(), Alike, alike(), Doors (+62 more)

### Community 14 - "DeskScan.tsx"
Cohesion: 0.12
Nodes (33): More(), useMore(), canOpen(), find(), named(), nameOf(), pickOf(), Choose() (+25 more)

### Community 15 - "Desk.tsx"
Cohesion: 0.12
Nodes (30): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+22 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.08
Nodes (35): @axe-core/playwright, @playwright/test, RECIPE, crowd(), Product, bag, open(), addPhone() (+27 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.11
Nodes (25): freshDesk(), accessories(), Asked, asked(), buy(), compare(), decide(), deliver() (+17 more)

### Community 20 - "desk.ts"
Cohesion: 0.09
Nodes (36): RFC-8292, canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo() (+28 more)

### Community 21 - "ledger.mjs"
Cohesion: 0.04
Nodes (42): all_, at, back, bills, book, byName, can, colors (+34 more)

### Community 22 - "useSubmit"
Cohesion: 0.09
Nodes (43): Boxes(), submit(), Room, Rooms(), useSaved(), Member, Part, Screen (+35 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.13
Nodes (23): public.book_repair(), public.repair_prices, public.book_repair(), public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases (+15 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.05
Nodes (38): Props, isStorage(), sizeWord(), storageOnly(), about, accessories, asked, brands (+30 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.09
Nodes (46): Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+38 more)

### Community 28 - "Today.astro"
Cohesion: 0.06
Nodes (37): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), setPhone() (+29 more)

### Community 29 - "DeskChange.tsx"
Cohesion: 0.13
Nodes (27): unsaved, After, ChangeOrder(), add(), leave(), choicesOf(), keyOf(), Line (+19 more)

### Community 30 - "ledger-check.ts"
Cohesion: 0.14
Nodes (13): Difference, differences(), Goods, live, Phone, Side, Unsent, diff() (+5 more)

### Community 31 - "SendError"
Cohesion: 0.18
Nodes (18): @supabase/auth-js, accessToken(), authClient(), hasSession(), Account(), Activity, Door(), flip() (+10 more)

### Community 32 - "api.ts"
Cohesion: 0.06
Nodes (61): zod, lastVisitDay(), body(), clean(), field, forgetCatalog(), editOrder(), placeOrder() (+53 more)

### Community 33 - "firebase.js"
Cohesion: 0.07
Nodes (19): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), EmailAuthProvider, getDocFromServer(), getDocsFromServer() (+11 more)

### Community 34 - "staff/second.ts"
Cohesion: 0.16
Nodes (29): fromBase64(), toBase64(), openKey(), passFor(), passSecond(), secondOf(), SecondRow, staffSecret() (+21 more)

### Community 36 - "gateway.mjs"
Cohesion: 0.24
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 37 - "requireStaff"
Cohesion: 0.09
Nodes (37): load(), like(), openAndRecent(), searchWords(), work, Work, date, spanOf() (+29 more)

### Community 38 - "public.products"
Cohesion: 0.08
Nodes (26): promo_codes_code_idx, public.delivery_zones, public.promo_codes, public.settings, public.order_receipt(), public.place_order(), public.price_order(), public.public_history() (+18 more)

### Community 39 - "api.ts"
Cohesion: 0.11
Nodes (25): ApiError, endpoint(), json(), Limiter, messages, photoIn(), photoTypes, starts (+17 more)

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
Cohesion: 0.08
Nodes (13): names, out, pages, sample, server, Asked, busyShop(), Marks (+5 more)

### Community 45 - "build.mjs"
Cohesion: 0.08
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 46 - "GiftCard.tsx"
Cohesion: 0.06
Nodes (43): The gift card, font, icon(), shot(), square(), forgetCard(), keep(), Kept (+35 more)

### Community 47 - "paste.ts"
Cohesion: 0.13
Nodes (23): Kind, amount(), Column, columnNames, conditionOf(), headOf(), heads, namedIn() (+15 more)

### Community 48 - "DeskNumbers.tsx"
Cohesion: 0.17
Nodes (15): All, Bars(), change(), Count, days, Fold(), Marks, MoreNumbers() (+7 more)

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
Cohesion: 0.08
Nodes (33): canInstall(), install(), Offer, Back(), Checkout(), answerFor(), isAsked(), unitOf() (+25 more)

### Community 54 - "catalog.ts"
Cohesion: 0.04
Nodes (55): RFC-9116, astro, ~/client/move.js?raw, ~/client/ready.json?raw, Props, list, Props, Props (+47 more)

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
Nodes (48): SendError, repairModels, answer(), ask(), say(), submit(), submit(), submit() (+40 more)

### Community 60 - "client/photos.ts"
Cohesion: 0.12
Nodes (33): alone(), atCloudflare(), beside(), came(), clear(), develop(), draw(), fetchPhoto() (+25 more)

### Community 61 - "money.ts"
Cohesion: 0.06
Nodes (55): AuthConfig, edges(), Props, Props, Props, Props, Props, Props (+47 more)

### Community 63 - "film.test.ts"
Cohesion: 0.08
Nodes (34): Film, keep(), put(), makeFilm(), makeFilm(), wrong(), addFilm(), cutOut() (+26 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "DeskHome.tsx"
Cohesion: 0.06
Nodes (53): ownAddress(), AboutPhotos(), about, Banner(), addOwn(), change(), keep(), Dress() (+45 more)

### Community 66 - "Note"
Cohesion: 0.05
Nodes (97): Rules, preact, keepRef(), myDetails(), myRefs(), send(), asides, orderSteps (+89 more)

### Community 67 - "DeskProducts.tsx"
Cohesion: 0.04
Nodes (73): FindBox(), Heads(), Sort, sorted(), readHash(), isBack(), isRef(), looseName() (+65 more)

### Community 68 - "listed"
Cohesion: 0.13
Nodes (23): Props, runsLow(), Bought, seenBy(), Good, lowOf(), Speed, Still (+15 more)

### Community 69 - "kind.ts"
Cohesion: 0.07
Nodes (49): Filters and links, answerLink(), wordsOf(), fitsList(), Goods, made, canHelp(), Fit (+41 more)

### Community 70 - "scan.ts"
Cohesion: 0.08
Nodes (36): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+28 more)

### Community 71 - "client/bag.ts"
Cohesion: 0.19
Nodes (21): addToBag(), allInBag(), bagLines(), clearBag(), heed(), held(), inBag(), LIMIT (+13 more)

### Community 72 - "work.mjs"
Cohesion: 0.08
Nodes (26): act(), list(), cents(), owner, at, book, cell(), counter() (+18 more)

### Community 73 - "staff.ts"
Cohesion: 0.13
Nodes (24): deviceOf(), SignedIn, encoder, endSession(), isNewDevice(), later(), liveSince(), mark() (+16 more)

### Community 74 - "planets.ts"
Cohesion: 0.06
Nodes (71): alpha(), begin(), between(), Bit, blank(), calm(), chips(), circle() (+63 more)

### Community 75 - "money"
Cohesion: 0.07
Nodes (37): Buying(), Cost, Draft, Form(), cost(), count(), leave(), notFound() (+29 more)

### Community 76 - "[slug].astro"
Cohesion: 0.06
Nodes (31): productTerms(), repairTerms(), term(), about, accessories, accessory, area, asked (+23 more)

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
Cohesion: 0.18
Nodes (11): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+3 more)

### Community 83 - "alerts.spec.ts"
Cohesion: 0.10
Nodes (12): RFC-8188, [file], arrived(), order(), Sent, titles(), newDevice(), newKey() (+4 more)

### Community 84 - "team.spec.ts"
Cohesion: 0.24
Nodes (6): add(), blue, expect, lit, near(), wall

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "lib/photos.ts"
Cohesion: 0.16
Nodes (18): again, cutOf(), cuts, photoName(), HEAVIEST, MIDDLE, ours(), SMALL (+10 more)

### Community 91 - "words.ts"
Cohesion: 0.11
Nodes (21): apart(), asTaught(), filler, goesWith, joined, meant(), Meant, never (+13 more)

### Community 92 - "DeskPaper.tsx"
Cohesion: 0.21
Nodes (16): Booking, Order, Person, Rated, day(), ended(), Foot(), Head() (+8 more)

### Community 93 - "DeskAnswers.tsx"
Cohesion: 0.06
Nodes (55): Shop details, AnswerForm(), submit(), Draft, nameOfTopic(), Hours(), ANSWER, byId (+47 more)

### Community 94 - "desk-types.ts"
Cohesion: 0.05
Nodes (90): After an order is placed, clock(), dayName(), dayOf(), Empty(), kindOf(), onDay(), Question (+82 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "client/find.ts"
Cohesion: 0.18
Nodes (13): find(), Known, known(), none, opened(), one(), read, Results (+5 more)

### Community 98 - "ordered"
Cohesion: 0.40
Nodes (3): desk(), ordered(), say()

### Community 99 - "mine.ts"
Cohesion: 0.14
Nodes (23): countSearch(), Details, dropRefs(), dropSearches(), get(), keepArea(), keepDetails(), keepSearch() (+15 more)

### Community 100 - "desk-types.ts"
Cohesion: 0.06
Nodes (37): Many products from a list, Prices and pieces in one list, and counting the shelf, Small jobs of a day, Staff desk, 3. Files involved, Alert, areaAt(), DeskCategory (+29 more)

### Community 101 - "goods.mjs"
Cohesion: 0.19
Nodes (18): between(), chance(), from(), good(), odd, others, phones, price() (+10 more)

### Community 102 - "iPhone World: notes for the developer"
Cohesion: 0.40
Nodes (4): Before a commit, iPhone World: notes for the developer, Look and motion, Start here

### Community 103 - "PasteProducts"
Cohesion: 0.20
Nodes (6): PasteProducts(), leave(), open(), line(), readSheet(), split()

### Community 105 - "Buy"
Cohesion: 0.29
Nodes (5): onBag(), Buy(), add(), choose(), showColor()

### Community 106 - "public.staff_set_prices"
Cohesion: 0.24
Nodes (5): public.export_shop(), ledger_requests_corrects_idx, public.staff_set_prices(), stock_alerts_product_id_idx, public.export_shop()

### Community 107 - "DeskDaily.tsx"
Cohesion: 0.20
Nodes (14): toCollect(), also(), collect(), Deliveries(), goods(), ParcelLabels(), label(), person() (+6 more)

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

### Community 113 - "sheet.ts"
Cohesion: 0.43
Nodes (7): column(), excel(), openSheet(), unzip(), utf8, words(), xml()

### Community 114 - "pages/index.astro"
Cohesion: 0.09
Nodes (20): list, part, Props, asked, { banner, deals, today, phones }, base, box, chat (+12 more)

### Community 115 - "lib/wishes.ts"
Cohesion: 0.15
Nodes (15): age(), describe(), Known, line(), families, familyOf(), fitsText(), modelOf() (+7 more)

### Community 116 - "Handoff"
Cohesion: 0.18
Nodes (11): 1. The goal, 2. Where things stand, 5. What failed, and why, 6. Next step, 7. Important, 8. Working on it, Database, Decisions and design (+3 more)

### Community 117 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 118 - "ok"
Cohesion: 0.32
Nodes (8): ago(), look(), near(), staff(), table(), talk(), to(), ok()

### Community 119 - "client/count.ts"
Cohesion: 0.16
Nodes (18): count(), countChat(), countOnce(), Event, isOurs(), level(), ours(), watchChat() (+10 more)

### Community 120 - "cutter.js"
Cohesion: 0.40
Nodes (4): cutter(), follow(), MEAN, SPREAD

### Community 121 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 122 - "place"
Cohesion: 0.33
Nodes (7): dropCode(), holdIt(), refresh(), submit(), place(), wait(), mapLink()

### Community 123 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 124 - "productOf"
Cohesion: 0.47
Nodes (4): productOf(), number(), optional(), whole()

### Community 128 - "sharper.test.ts"
Cohesion: 0.33
Nodes (4): asked, env, kept, noon

### Community 133 - "client/post.ts"
Cohesion: 0.16
Nodes (15): lines(), makePost(), ready(), Shape, shapes, DeskPost(), copy(), made() (+7 more)

### Community 137 - "vitest"
Cohesion: 0.32
Nodes (4): vitest, newPrice(), Turn, csv()

### Community 140 - "enlarge.ts"
Cohesion: 0.19
Nodes (14): Finding things, Job, work(), around(), cleanEdges(), between(), crisp(), enlarge() (+6 more)

### Community 144 - "same"
Cohesion: 0.67
Nodes (4): desk(), keeps(), shelves(), same()

## Knowledge Gaps
- **12 isolated node(s):** `astro/tsconfigs/strict`, `RFC-8292`, `RFC-8291`, `JWT_SECRET`, `RFC-6238` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1195 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `choice.ts`, `package.json`, `studio.ts`, `shelf.ts`, `DeskLedger.tsx`, `lib/ledger.ts`, `ledger-check.ts`, `staff/second.ts`, `api.ts`, `lib/cutout.ts`, `store.test.ts`, `build.mjs`, `GiftCard.tsx`, `paste.ts`, `film.test.ts`, `DeskHome.tsx`, `Note`, `listed`, `kind.ts`, `scan.ts`, `client/bag.ts`, `planets.ts`, `backup.test.ts`, `alerts.spec.ts`, `lib/photos.ts`, `words.ts`, `DeskAnswers.tsx`, `desk-types.ts`, `client/find.ts`, `desk-types.ts`, `DeskDaily.tsx`, `lib/wishes.ts`, `sharper.test.ts`, `client/post.ts`, `enlarge.ts`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `astro/tsconfigs/strict`, `RFC-8292`, `RFC-8291` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `choice.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08843537414965986 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `DeskDashboard.tsx` to `choice.ts`, `shelf.ts`, `desk.ts`, `Desk.tsx`, `DeskLedger.tsx`, `DeskScan.tsx`, `shop/index.astro`, `DeskChange.tsx`, `SendError`, `api.ts`, `requireStaff`, `GiftCard.tsx`, `DeskNumbers.tsx`, `Checkout.tsx`, `catalog.ts`, `say`, `money.ts`, `DeskHome.tsx`, `Note`, `DeskProducts.tsx`, `kind.ts`, `scan.ts`, `money`, `[slug].astro`, `DeskPaper.tsx`, `desk-types.ts`, `desk-types.ts`, `PasteProducts`, `Buy`, `DeskDaily.tsx`, `pages/index.astro`, `lib/wishes.ts`, `place`, `client/post.ts`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05142857142857143 - nodes in this community are weakly interconnected._
- **Why does `shopDay()` connect `desk-types.ts` to `DeskDashboard.tsx`, `lib/shop.ts`, `desk.ts`, `Desk.tsx`, `ledger.spec.ts`, `useSubmit`, `api.ts`, `requireStaff`, `say`, `DeskHome.tsx`, `Note`, `DeskProducts.tsx`, `staff.ts`, `planets.ts`, `money`, `[slug].astro`, `buying.spec.ts`, `DeskAnswers.tsx`, `DeskDaily.tsx`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._