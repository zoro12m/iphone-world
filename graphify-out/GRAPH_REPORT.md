# Graph Report - iphone-world  (2027-01-01)

## Corpus Check
- 437 files · ~484,877 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 5, .woff2 4, .webmanifest 2)

## Summary
- 3894 nodes · 12003 edges · 149 communities (130 shown, 19 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 146 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `54a1d98e`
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
- staff/ledger.ts
- lib/backup.ts
- public.orders
- pieces.ts
- DeskLedger.tsx
- nameOf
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
- Today.astro
- client/find.ts
- ledger-check.ts
- SendError
- api.ts
- firebase.js
- staff/second.ts
- DeskWebsite.tsx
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
- DeskPrices.tsx
- client/photos.ts
- lib/card.ts
- film.test.ts
- early.ts
- DeskHome.tsx
- ui.tsx
- DeskProducts.tsx
- ledger-names.ts
- kind.ts
- DeskScan.tsx
- mine.ts
- work.mjs
- staff.ts
- planets.ts
- DeskBuying.tsx
- [slug].astro
- feasts.ts
- backup.test.ts
- page.js
- lib/post.ts
- 20261224055737_baseline.sql
- newProduct
- alerts.spec.ts
- team.spec.ts
- The trial copy
- lib/photos.ts
- cloudflare.js
- client/bag.ts
- package.json
- hours.ts
- desk-types.ts
- scripts
- Finder.tsx
- csv
- Track.tsx
- Desk.tsx
- goods.mjs
- iPhone World: notes for the developer
- Page.astro
- heic
- public.staff_set_prices
- money
- shop.mjs
- ledger
- trial/package.json
- dataApi
- words.ts
- place
- pages/index.astro
- fit.ts
- Handoff
- cloudflare.config.ts
- ok
- client/count.ts
- cutter.js
- globals.js
- types.ts
- listed
- DeskAnswers.tsx
- submissionKey
- big/README.md
- sw.js
- many.mjs
- logo.ts
- DeskOrder.tsx
- Buy.tsx
- client/post.ts
- sheet.ts
- pendulums
- wave
- readSettings
- team.spec.ts
- Truck.tsx
- enlarge.ts
- films.ts
- Reviews.astro
- Until.astro
- same
- Alerts
- client/card.ts
- lib/phone.ts
- productOf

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
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `The home page` --references--> `arrange()`  [INFERRED]
  docs/how-it-works.md → src/lib/home.ts
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `What a browser remembers` --references--> `useKept()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx

## Import Cycles
- None detected.

## Communities (149 total, 19 thin omitted)

### Community 0 - "choice.ts"
Cohesion: 0.10
Nodes (37): amounts, Guide(), Packed, Shot(), Steps(), anything, Choice, choicesOf() (+29 more)

### Community 1 - "package.json"
Cohesion: 0.12
Nodes (20): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+12 more)

### Community 2 - "DeskDashboard.tsx"
Cohesion: 0.10
Nodes (33): IconName, repairName(), clock(), Spot, toFinish(), tryPrice(), offerEnds(), useMinute() (+25 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.09
Nodes (37): 4. What changed, Box, boxOf(), buttons(), clamp(), Corners, extent(), findCorners() (+29 more)

### Community 5 - "How it works"
Cohesion: 0.06
Nodes (34): Backups, Buying stock, Catalogue, Counts, Forgetting a customer, Guides, How it works, In the words of the owner (+26 more)

### Community 6 - "config/shop.ts"
Cohesion: 0.25
Nodes (12): ends, known, { shop, asks }, Shop, shop, Props, Answer, DayOff (+4 more)

### Community 7 - "shelf.ts"
Cohesion: 0.09
Nodes (37): What people type into the search, madeFor(), Match, suits(), Wish, answers(), Asked, below() (+29 more)

### Community 8 - "public.products"
Cohesion: 0.08
Nodes (40): public.products, public.product_stock, ledger_phones_order_idx, ledger_phones_product_idx, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link (+32 more)

### Community 9 - "staff/ledger.ts"
Cohesion: 0.10
Nodes (31): clearPages(), isTaken(), plain(), Row, rowOf(), saidOf(), at(), settingNames (+23 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.13
Nodes (29): backupsOn(), copies(), Copy, dailyCopy(), lastCopy(), makeCopy(), openCopy(), join() (+21 more)

### Community 11 - "public.orders"
Cohesion: 0.05
Nodes (79): public.messages, public.order_items, public.orders, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.claim_notifications() (+71 more)

### Community 12 - "pieces.ts"
Cohesion: 0.10
Nodes (30): Props, DeskProduct, Bought, Line, Row, Line, Good, Low (+22 more)

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.06
Nodes (56): DeskData, LedgerPhone, about(), nameOfPhone(), Odd, Row(), act(), button() (+48 more)

### Community 14 - "nameOf"
Cohesion: 0.14
Nodes (28): More(), useMore(), find(), named(), nameOf(), counts(), CountShelf(), add() (+20 more)

### Community 15 - "Desk.tsx"
Cohesion: 0.09
Nodes (40): Many products from a list, Prices and pieces in one list, and counting the shelf, Small jobs of a day, Staff desk, Alerts, alertsHere(), AlertState, can() (+32 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.09
Nodes (29): launchOptions, @axe-core/playwright, @playwright/test, order(), crowd(), Product, bag, addPhone() (+21 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.13
Nodes (22): accessories(), Asked, asked(), decide(), deliver(), desk(), everything, has() (+14 more)

### Community 20 - "desk.ts"
Cohesion: 0.09
Nodes (38): RFC-8292, canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo() (+30 more)

### Community 21 - "ledger.mjs"
Cohesion: 0.04
Nodes (42): all_, at, back, bills, book, byName, can, colors (+34 more)

### Community 22 - "Note"
Cohesion: 0.07
Nodes (57): 3. Files involved, send(), Boxes(), FindBox(), Question, Room, Rooms(), useSaved() (+49 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.13
Nodes (23): public.book_repair(), public.repair_prices, public.book_repair(), public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases (+15 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.04
Nodes (44): Filters and links, Props, partPath(), moved, oldShopLink(), typed, isStorage(), sizeWord() (+36 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.09
Nodes (48): Buy stock, not money out, fromBase64(), toBase64(), about(), allowedIn(), answers, answersIn(), LedgerRow (+40 more)

### Community 28 - "Today.astro"
Cohesion: 0.06
Nodes (37): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), setPhone() (+29 more)

### Community 29 - "client/find.ts"
Cohesion: 0.12
Nodes (22): find(), Known, known(), none, opened(), one(), read, Results (+14 more)

### Community 30 - "ledger-check.ts"
Cohesion: 0.15
Nodes (12): Difference, differences(), Goods, live, Phone, Side, diff(), ago() (+4 more)

### Community 31 - "SendError"
Cohesion: 0.16
Nodes (18): @supabase/auth-js, accessToken(), authClient(), AuthConfig, hasSession(), Account(), Activity, flip() (+10 more)

### Community 32 - "api.ts"
Cohesion: 0.07
Nodes (64): zod, repairs, body(), clean(), endpoint(), field, Limiter, messages (+56 more)

### Community 33 - "firebase.js"
Cohesion: 0.07
Nodes (19): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), EmailAuthProvider, getDocFromServer(), getDocsFromServer() (+11 more)

### Community 34 - "staff/second.ts"
Cohesion: 0.19
Nodes (25): passSecond(), secondOf(), SecondRow, SignedIn, staffSecret(), addressOf(), box(), codeAt() (+17 more)

### Community 36 - "DeskWebsite.tsx"
Cohesion: 0.18
Nodes (16): About(), Answers(), drop(), form(), keep(), put(), nameOfRow(), seenBy() (+8 more)

### Community 37 - "requireStaff"
Cohesion: 0.08
Nodes (41): like(), searchWords(), work, Work, payNames, date, spanOf(), liveSince() (+33 more)

### Community 38 - "public.products"
Cohesion: 0.08
Nodes (26): promo_codes_code_idx, public.delivery_zones, public.promo_codes, public.settings, public.order_receipt(), public.place_order(), public.price_order(), public.public_history() (+18 more)

### Community 39 - "ApiError"
Cohesion: 0.13
Nodes (19): ApiError, photoIn(), photoTypes, starts, How, pictured(), GET, look() (+11 more)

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
Cohesion: 0.07
Nodes (22): names, out, pages, sample, server, Asked, busyShop(), Marks (+14 more)

### Community 45 - "build.mjs"
Cohesion: 0.08
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 46 - "GiftCard.tsx"
Cohesion: 0.20
Nodes (16): The gift card, onCard(), CardLine(), GiftCard(), headline(), Mini(), useCard(), Whole() (+8 more)

### Community 47 - "paste.ts"
Cohesion: 0.09
Nodes (28): shade(), Kind, shadeOf(), Column, columnNames, conditionOf(), fitsOf(), headOf() (+20 more)

### Community 48 - "DeskNumbers.tsx"
Cohesion: 0.16
Nodes (16): touched(), All, Bars(), change(), Count, days, Fold(), Marks (+8 more)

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
Cohesion: 0.09
Nodes (29): canInstall(), install(), Offer, Back(), Checkout(), answerFor(), isAsked(), unitOf() (+21 more)

### Community 54 - "desk.ts"
Cohesion: 0.06
Nodes (38): RFC-9116, astro, help, Props, Props, place, complete(), example (+30 more)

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

### Community 59 - "DeskPrices.tsx"
Cohesion: 0.20
Nodes (16): Rules, Promo, AddLine(), amounts, Box(), keep(), Cell(), Delivery() (+8 more)

### Community 60 - "client/photos.ts"
Cohesion: 0.10
Nodes (37): kind(), Opened, openPhoto(), other(), readable(), shown(), alone(), atCloudflare() (+29 more)

### Community 61 - "lib/card.ts"
Cohesion: 0.11
Nodes (34): cardHtml(), lookOf(), photoHtml(), waiting, Short, Goods, goodsOf(), made (+26 more)

### Community 63 - "film.test.ts"
Cohesion: 0.10
Nodes (22): Film, keep(), put(), makeFilm(), makeFilm(), wrong(), addFilm(), bitsFor() (+14 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "DeskHome.tsx"
Cohesion: 0.07
Nodes (53): items, AboutPhotos(), about, Banner(), addOwn(), change(), keep(), Choose() (+45 more)

### Community 66 - "ui.tsx"
Cohesion: 0.05
Nodes (97): preact, SendError, icons, lastVisitDay(), Door(), submit(), Ask(), submit() (+89 more)

### Community 67 - "DeskProducts.tsx"
Cohesion: 0.07
Nodes (39): Sort, needPrice, Before, Checked(), FirstWords(), GoesWith(), Later(), MissingShots() (+31 more)

### Community 68 - "ledger-names.ts"
Cohesion: 0.13
Nodes (22): fits(), choose(), flip(), same(), known(), Taps(), alike, colourName() (+14 more)

### Community 69 - "kind.ts"
Cohesion: 0.13
Nodes (20): edges(), answerLink(), wordsOf(), Fit, Grouped, groupName(), groups, isPreOwned() (+12 more)

### Community 70 - "DeskScan.tsx"
Cohesion: 0.07
Nodes (38): zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds, Picture (+30 more)

### Community 71 - "mine.ts"
Cohesion: 0.17
Nodes (19): Details, dropRefs(), get(), keepArea(), keepDetails(), keepRef(), linkedCode(), myArea() (+11 more)

### Community 72 - "work.mjs"
Cohesion: 0.08
Nodes (26): act(), list(), cents(), owner, at, book, cell(), counter() (+18 more)

### Community 73 - "staff.ts"
Cohesion: 0.12
Nodes (23): deviceOf(), hex(), isLeaked(), LEAKED, encoder, endSession(), isNewDevice(), later() (+15 more)

### Community 74 - "planets.ts"
Cohesion: 0.05
Nodes (75): alpha(), begin(), between(), Bit, blank(), calm(), chips(), circle() (+67 more)

### Community 75 - "DeskBuying.tsx"
Cohesion: 0.08
Nodes (37): readPick(), Buying(), Cost, Draft, Form(), cost(), count(), leave() (+29 more)

### Community 76 - "[slug].astro"
Cohesion: 0.04
Nodes (46): Props, age(), aboutTopic(), modelOf(), lowestPrice(), sizesNow(), at, has() (+38 more)

### Community 77 - "feasts.ts"
Cohesion: 0.38
Nodes (9): at(), blackFriday(), easter(), Feast, feastAhead(), later(), moonDay(), moons (+1 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 80 - "lib/post.ts"
Cohesion: 0.16
Nodes (14): conditionLabel(), safe(), Posted, postLines(), postText(), some(), proofOf(), aboutProduct() (+6 more)

### Community 81 - "20261224055737_baseline.sql"
Cohesion: 0.18
Nodes (11): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+3 more)

### Community 82 - "newProduct"
Cohesion: 0.12
Nodes (9): inDays(), purchase(), freshDesk(), newProduct(), signIn(), compare(), desk(), ordered() (+1 more)

### Community 83 - "alerts.spec.ts"
Cohesion: 0.14
Nodes (10): RFC-8188, arrived(), Sent, titles(), newDevice(), newKey(), TestDevice, unlock() (+2 more)

### Community 84 - "team.spec.ts"
Cohesion: 0.23
Nodes (7): add(), blue, expect, lit, near(), wall, open()

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "lib/photos.ts"
Cohesion: 0.16
Nodes (18): again, cutOf(), cuts, photoName(), HEAVIEST, MIDDLE, ours(), SMALL (+10 more)

### Community 91 - "client/bag.ts"
Cohesion: 0.20
Nodes (20): addToBag(), allInBag(), bagLines(), clearBag(), heed(), held(), inBag(), lineKey() (+12 more)

### Community 92 - "package.json"
Cohesion: 0.12
Nodes (16): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, mediabunny@1.66.8, preact@^11.3.0, @supabase/auth-js@^2.121.0 (+8 more)

### Community 93 - "hours.ts"
Cohesion: 0.14
Nodes (25): Shop details, vitest, isDay(), readDaysOff(), sayDay(), daysOf(), dueText(), clock() (+17 more)

### Community 94 - "desk-types.ts"
Cohesion: 0.04
Nodes (82): After an order is placed, kindOf(), Status(), Alert, Area, Booking, closed, DeskCategory (+74 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "Finder.tsx"
Cohesion: 0.24
Nodes (13): countSearch(), dropSearches(), keepSearch(), mySearches(), whatsappLink(), answers(), Finder(), key() (+5 more)

### Community 99 - "Track.tsx"
Cohesion: 0.08
Nodes (29): Ref, asides, orderSteps, RepairSlug, repairSteps, statusText, topicsOfMessages, tradeInSteps (+21 more)

### Community 100 - "Desk.tsx"
Cohesion: 0.06
Nodes (46): Code, ours(), Again(), Desk(), badge(), load(), out(), save() (+38 more)

### Community 101 - "goods.mjs"
Cohesion: 0.19
Nodes (18): between(), chance(), from(), good(), odd, others, phones, price() (+10 more)

### Community 102 - "iPhone World: notes for the developer"
Cohesion: 0.40
Nodes (4): Before a commit, iPhone World: notes for the developer, Look and motion, Start here

### Community 103 - "Page.astro"
Cohesion: 0.06
Nodes (22): ~/client/move.js?raw, ~/client/ready.json?raw, list, Props, Props, Props, Props, points (+14 more)

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 106 - "public.staff_set_prices"
Cohesion: 0.24
Nodes (5): public.export_shop(), ledger_requests_corrects_idx, public.staff_set_prices(), stock_alerts_product_id_idx, public.export_shop()

### Community 107 - "money"
Cohesion: 0.05
Nodes (70): dayName(), dayOf(), Empty(), onDay(), sure(), Customer, Go, Holds() (+62 more)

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
Cohesion: 0.12
Nodes (17): apart(), filler, goesWith, joined, meant(), Meant, never, others (+9 more)

### Community 113 - "place"
Cohesion: 0.33
Nodes (7): dropCode(), holdIt(), refresh(), submit(), place(), wait(), mapLink()

### Community 114 - "pages/index.astro"
Cohesion: 0.07
Nodes (27): list, part, Props, small, Data, siteSchema(), spot(), storeId() (+19 more)

### Community 115 - "fit.ts"
Cohesion: 0.10
Nodes (26): A page for each iPhone, repairModels, families, familyOf(), fitsList(), fitsText(), modelPage(), fitUnknown() (+18 more)

### Community 116 - "Handoff"
Cohesion: 0.18
Nodes (11): 1. The goal, 2. Where things stand, 5. What failed, and why, 6. Next step, 7. Important, 8. Working on it, Database, Decisions and design (+3 more)

### Community 118 - "ok"
Cohesion: 0.32
Nodes (8): ago(), look(), near(), staff(), table(), talk(), to(), ok()

### Community 119 - "client/count.ts"
Cohesion: 0.17
Nodes (17): count(), countChat(), countOnce(), Event, isOurs(), level(), watchChat(), watchSpeed() (+9 more)

### Community 120 - "cutter.js"
Cohesion: 0.40
Nodes (4): cutter(), follow(), MEAN, SPREAD

### Community 121 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 122 - "types.ts"
Cohesion: 0.16
Nodes (13): Props, Props, Props, Catalog, bagTerms(), productTerms(), repairTerms(), term() (+5 more)

### Community 123 - "listed"
Cohesion: 0.11
Nodes (21): Heads(), sorted(), looseName(), runsLow(), earns(), edit(), fromLedger(), fromTrade() (+13 more)

### Community 124 - "DeskAnswers.tsx"
Cohesion: 0.18
Nodes (17): AnswerForm(), submit(), Draft, nameOfTopic(), ANSWER, byId, isTopic(), MOST_ABOUT (+9 more)

### Community 129 - "logo.ts"
Cohesion: 0.23
Nodes (9): font, icon(), shot(), square(), curves, logo, phoneLink(), GET() (+1 more)

### Community 131 - "DeskOrder.tsx"
Cohesion: 0.23
Nodes (16): again(), choicesOf(), Draft, dropDraft(), keyOf(), NewOrder(), add(), change() (+8 more)

### Community 132 - "Buy.tsx"
Cohesion: 0.21
Nodes (8): LIMIT, onBag(), Buy(), add(), choose(), showColor(), linkOf(), choiceQuery()

### Community 133 - "client/post.ts"
Cohesion: 0.20
Nodes (13): fetchPhoto(), ownAddress(), lines(), makePost(), ready(), Shape, shapes, DeskPost() (+5 more)

### Community 134 - "sheet.ts"
Cohesion: 0.19
Nodes (12): column(), excel(), openSheet(), unzip(), utf8, words(), xml(), count() (+4 more)

### Community 135 - "pendulums"
Cohesion: 0.21
Nodes (8): pendulums(), draw(), step(), tick(), wake(), Room(), flip(), move()

### Community 136 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 137 - "readSettings"
Cohesion: 0.23
Nodes (8): readGiftCard(), MOST_REVIEWS, readReviews(), WORDS, readSettings(), day(), text(), one

### Community 138 - "team.spec.ts"
Cohesion: 0.14
Nodes (5): [file], open(), openGood(), member(), say()

### Community 139 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 140 - "enlarge.ts"
Cohesion: 0.18
Nodes (15): Finding things, Job, work(), around(), cleanEdges(), between(), crisp(), enlarge() (+7 more)

### Community 141 - "films.ts"
Cohesion: 0.26
Nodes (13): json(), cutOut(), keepFilm(), Kind, kindOf(), partOf(), place(), readFilm() (+5 more)

### Community 142 - "Reviews.astro"
Cohesion: 0.29
Nodes (5): belt, calm, rounds, { shop }, write

### Community 143 - "Until.astro"
Cohesion: 0.33
Nodes (6): lastDay, Props, strip, tick(), turn(), units

### Community 144 - "same"
Cohesion: 0.67
Nodes (4): desk(), keeps(), shelves(), same()

### Community 146 - "client/card.ts"
Cohesion: 0.36
Nodes (9): forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), read(), renewCard() (+1 more)

### Community 147 - "lib/phone.ts"
Cohesion: 0.17
Nodes (11): Notes, and who changed what, hours, Props, ways, whatsapp, amount(), asSaid(), phoneKey() (+3 more)

### Community 150 - "productOf"
Cohesion: 0.47
Nodes (4): productOf(), number(), optional(), whole()

## Knowledge Gaps
- **12 isolated node(s):** `~/client/ready.json?raw`, `~/fonts/inter.woff2?url`, `~/fonts/poppins-800.woff2?url`, `astro/tsconfigs/strict`, `RFC-8292` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1186 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `money()` connect `money` to `choice.ts`, `DeskDashboard.tsx`, `shelf.ts`, `staff/ledger.ts`, `pieces.ts`, `DeskLedger.tsx`, `nameOf`, `Note`, `shop/index.astro`, `SendError`, `api.ts`, `requireStaff`, `GiftCard.tsx`, `DeskNumbers.tsx`, `Checkout.tsx`, `DeskPrices.tsx`, `lib/card.ts`, `DeskHome.tsx`, `ui.tsx`, `DeskProducts.tsx`, `kind.ts`, `DeskScan.tsx`, `DeskBuying.tsx`, `[slug].astro`, `lib/post.ts`, `desk-types.ts`, `Track.tsx`, `Desk.tsx`, `place`, `pages/index.astro`, `fit.ts`, `listed`, `DeskOrder.tsx`, `Buy.tsx`, `sheet.ts`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `~/client/ready.json?raw`, `~/fonts/inter.woff2?url`, `~/fonts/poppins-800.woff2?url` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `choice.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09797979797979799 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `hours.ts` to `choice.ts`, `package.json`, `DeskDashboard.tsx`, `studio.ts`, `shelf.ts`, `pieces.ts`, `Note`, `lib/ledger.ts`, `client/find.ts`, `ledger-check.ts`, `staff/second.ts`, `ApiError`, `lib/cutout.ts`, `store.test.ts`, `build.mjs`, `GiftCard.tsx`, `paste.ts`, `film.test.ts`, `DeskHome.tsx`, `ledger-names.ts`, `DeskScan.tsx`, `planets.ts`, `backup.test.ts`, `lib/post.ts`, `alerts.spec.ts`, `lib/photos.ts`, `client/bag.ts`, `csv`, `Desk.tsx`, `money`, `fit.ts`, `readSettings`, `enlarge.ts`, `lib/phone.ts`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._
- **Why does `shopDay()` connect `Note` to `DeskDashboard.tsx`, `ledger.spec.ts`, `api.ts`, `DeskWebsite.tsx`, `requireStaff`, `desk.ts`, `DeskPrices.tsx`, `DeskHome.tsx`, `ui.tsx`, `staff.ts`, `planets.ts`, `DeskBuying.tsx`, `[slug].astro`, `newProduct`, `hours.ts`, `desk-types.ts`, `Track.tsx`, `Desk.tsx`, `money`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._