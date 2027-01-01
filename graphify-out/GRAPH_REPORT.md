# Graph Report - iphone-world  (2027-01-01)

## Corpus Check
- 432 files · ~474,452 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 5, .woff2 4, .webmanifest 2)

## Summary
- 3851 nodes · 11855 edges · 131 communities (112 shown, 19 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 138 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b5eb0f8b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- choice.ts
- package.json
- GiftCard.tsx
- build-sample.mjs
- studio.ts
- How it works
- lib/shop.ts
- shelf.ts
- public.products
- desk.ts
- supabase.ts
- public.orders
- scan.ts
- DeskLedger.tsx
- DeskBuying.tsx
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
- DeskHome.tsx
- requireStaff
- public.products
- vitest
- lib/cutout.ts
- public.stock_movements
- 20261226060720_ledger_requests.sql
- Linking the shop with the money ledger
- store.test.ts
- build.mjs
- client/post.ts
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
- types.ts
- film.test.ts
- early.ts
- newProduct
- ui.tsx
- DeskProducts.tsx
- gateway.mjs
- @playwright/test
- Finder.tsx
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
- findCorners
- package.json
- hours.ts
- desk-types.ts
- scripts
- Track.tsx
- shopDay
- RepairMessage.astro
- DeskPaper.tsx
- goods.mjs
- iPhone World: notes for the developer
- [model].astro
- heic
- public.staff_set_prices
- DeskWork.tsx
- shop.mjs
- ledger
- trial/package.json
- dataApi
- words.ts
- films.ts
- pages/index.astro
- openPhoto
- Handoff
- cloudflare.config.ts
- ok
- build-preview.mjs
- cutter.js
- globals.js
- signIn
- same
- studio.test.ts
- submissionKey
- big/README.md
- sw.js
- many.mjs
- Alerts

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

## Communities (131 total, 19 thin omitted)

### Community 0 - "choice.ts"
Cohesion: 0.08
Nodes (42): setPhone(), amounts, Guide(), go(), next(), Packed, Shot(), Steps() (+34 more)

### Community 1 - "package.json"
Cohesion: 0.12
Nodes (20): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+12 more)

### Community 2 - "GiftCard.tsx"
Cohesion: 0.15
Nodes (25): The gift card, forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), onCard() (+17 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.13
Nodes (25): 4. What changed, around(), share(), Box, buttons(), clamp(), Corners, side() (+17 more)

### Community 5 - "How it works"
Cohesion: 0.06
Nodes (36): A page for each iPhone, Backups, Buying stock, Catalogue, Counts, Forgetting a customer, Guides, How it works (+28 more)

### Community 6 - "lib/shop.ts"
Cohesion: 0.04
Nodes (65): ~/client/move.js?raw, ~/client/ready.json?raw, ends, known, { shop, asks }, hours, Props, ways (+57 more)

### Community 7 - "shelf.ts"
Cohesion: 0.11
Nodes (29): What people type into the search, madeFor(), Short, suits(), Goods, Look, answers(), below() (+21 more)

### Community 8 - "public.products"
Cohesion: 0.08
Nodes (40): public.products, public.product_stock, ledger_phones_order_idx, ledger_phones_product_idx, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link (+32 more)

### Community 9 - "desk.ts"
Cohesion: 0.06
Nodes (44): asides, lastVisitDay(), orderSteps, RepairSlug, repairSteps, statusText, topicsOfMessages, tradeInSteps (+36 more)

### Community 10 - "supabase.ts"
Cohesion: 0.08
Nodes (45): backupsOn(), copies(), Copy, dailyCopy(), lastCopy(), makeCopy(), openCopy(), join() (+37 more)

### Community 11 - "public.orders"
Cohesion: 0.05
Nodes (79): public.messages, public.order_items, public.orders, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.claim_notifications() (+71 more)

### Community 12 - "scan.ts"
Cohesion: 0.14
Nodes (17): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+9 more)

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.07
Nodes (57): aboutPhone(), ago(), Alike, alike(), Doors, FromLedger(), greyProduct(), hasWords() (+49 more)

### Community 14 - "DeskBuying.tsx"
Cohesion: 0.05
Nodes (85): find(), named(), nameOf(), pickOf(), Buying(), Cost, Draft, Form() (+77 more)

### Community 15 - "Desk.tsx"
Cohesion: 0.06
Nodes (56): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+48 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.12
Nodes (19): order(), bag, addPhone(), addToBag(), asOwner(), cards(), choose(), fillCheckout() (+11 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.14
Nodes (20): Asked, asked(), decide(), desk(), everything, has(), inShop(), link() (+12 more)

### Community 20 - "desk.ts"
Cohesion: 0.11
Nodes (35): RFC-8292, canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo() (+27 more)

### Community 21 - "ledger.mjs"
Cohesion: 0.04
Nodes (43): all_, at, back, bills, book, byName, can, colors (+35 more)

### Community 22 - "Note"
Cohesion: 0.08
Nodes (53): Boxes(), submit(), useSaved(), Member, About(), About(), submit(), Details() (+45 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.13
Nodes (23): public.book_repair(), public.repair_prices, public.book_repair(), public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases (+15 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.05
Nodes (37): isStorage(), sizeWord(), storageOnly(), about, accessories, asked, brands, charges (+29 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.08
Nodes (53): Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+45 more)

### Community 28 - "Header.astro"
Cohesion: 0.08
Nodes (24): bagCount(), markFits(), linkFor(), listeners, model, onPhone(), counts, links (+16 more)

### Community 29 - "client/find.ts"
Cohesion: 0.14
Nodes (19): find(), Known, known(), none, opened(), one(), read, Results (+11 more)

### Community 30 - "money"
Cohesion: 0.08
Nodes (42): Tabs(), isRef(), linkTo(), about(), areaOf(), Check(), details(), InLedger() (+34 more)

### Community 31 - "SendError"
Cohesion: 0.14
Nodes (24): @supabase/auth-js, accessToken(), authClient(), hasSession(), ease(), Side, wave(), draw() (+16 more)

### Community 32 - "api.ts"
Cohesion: 0.06
Nodes (71): zod, body(), clean(), endpoint(), field, Limiter, messages, clearPages() (+63 more)

### Community 33 - "firebase.js"
Cohesion: 0.07
Nodes (19): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), EmailAuthProvider, getDocFromServer(), getDocsFromServer() (+11 more)

### Community 34 - "staff/second.ts"
Cohesion: 0.20
Nodes (24): passSecond(), secondOf(), SecondRow, staffSecret(), addressOf(), box(), codeAt(), encoder (+16 more)

### Community 36 - "DeskHome.tsx"
Cohesion: 0.09
Nodes (39): fetchPhoto(), ownAddress(), AboutPhotos(), AnswerForm(), submit(), Answers(), drop(), form() (+31 more)

### Community 37 - "requireStaff"
Cohesion: 0.10
Nodes (34): like(), openAndRecent(), searchWords(), work, Work, date, spanOf(), liveSince() (+26 more)

### Community 38 - "public.products"
Cohesion: 0.08
Nodes (26): promo_codes_code_idx, public.delivery_zones, public.promo_codes, public.settings, public.order_receipt(), public.place_order(), public.price_order(), public.public_history() (+18 more)

### Community 39 - "vitest"
Cohesion: 0.12
Nodes (10): vitest, newPrice(), Turn, csv(), ApiError, asked, env, images (+2 more)

### Community 40 - "lib/cutout.ts"
Cohesion: 0.14
Nodes (14): arrows, corners, FrameWindow(), drag(), cleanEdges(), findSubject(), Frame, Grip (+6 more)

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
Cohesion: 0.09
Nodes (22): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+14 more)

### Community 46 - "client/post.ts"
Cohesion: 0.06
Nodes (33): font, icon(), shot(), square(), lines(), makePost(), ready(), Shape (+25 more)

### Community 47 - "paste.ts"
Cohesion: 0.08
Nodes (37): column(), excel(), openSheet(), unzip(), utf8, words(), xml(), count() (+29 more)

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
Cohesion: 0.06
Nodes (62): addToBag(), allInBag(), bagLines(), clearBag(), heed(), held(), inBag(), LIMIT (+54 more)

### Community 54 - "catalog.ts"
Cohesion: 0.07
Nodes (30): RFC-9116, astro, AuthConfig, help, Props, Props, Props, Props (+22 more)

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
Nodes (48): Rules, SendError, say(), Promo, cost(), submit(), submit(), Quick() (+40 more)

### Community 60 - "client/photos.ts"
Cohesion: 0.17
Nodes (18): clear(), develop(), draw(), pack(), Picture, prepare(), Shot, shrink() (+10 more)

### Community 61 - "types.ts"
Cohesion: 0.06
Nodes (70): Props, Props, Props, Extra, age(), cardHtml(), lookOf(), photoHtml() (+62 more)

### Community 63 - "film.test.ts"
Cohesion: 0.10
Nodes (21): Film, keep(), put(), makeFilm(), makeFilm(), wrong(), addFilm(), bitsFor() (+13 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "newProduct"
Cohesion: 0.15
Nodes (9): @axe-core/playwright, open(), newProduct(), openGood(), room(), accessories(), deliver(), pages (+1 more)

### Community 66 - "ui.tsx"
Cohesion: 0.07
Nodes (60): preact, myPhone(), qrCode(), send(), icons, whatsappLink(), Ask(), submit() (+52 more)

### Community 67 - "DeskProducts.tsx"
Cohesion: 0.05
Nodes (69): Heads(), Sort, sorted(), isBack(), looseName(), Movement, Before, Checked() (+61 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "@playwright/test"
Cohesion: 0.19
Nodes (6): launchOptions, @playwright/test, crowd(), Product, allOfIt(), deskAddress

### Community 70 - "Finder.tsx"
Cohesion: 0.29
Nodes (10): dropSearches(), keepSearch(), mySearches(), answers(), Finder(), key(), load(), submit() (+2 more)

### Community 71 - "shelf.test.ts"
Cohesion: 0.23
Nodes (11): Wish, Asked, dress(), upTo(), Ask, card(), found(), names() (+3 more)

### Community 72 - "work.mjs"
Cohesion: 0.08
Nodes (26): act(), list(), cents(), owner, at, book, cell(), counter() (+18 more)

### Community 73 - "ApiError"
Cohesion: 0.08
Nodes (33): ApiError, fromBase64(), toBase64(), deviceOf(), env, Pictures, RateLimiter, hex() (+25 more)

### Community 74 - "planets.ts"
Cohesion: 0.06
Nodes (71): alpha(), begin(), between(), Bit, blank(), calm(), chips(), circle() (+63 more)

### Community 75 - "money.ts"
Cohesion: 0.06
Nodes (54): Props, unsaved, DeskProduct, Go, Bought, After, ChangeOrder(), add() (+46 more)

### Community 76 - "[slug].astro"
Cohesion: 0.06
Nodes (35): bagTerms(), productTerms(), repairTerms(), term(), about, accessories, accessory, area (+27 more)

### Community 77 - "feasts.ts"
Cohesion: 0.38
Nodes (9): at(), blackFriday(), easter(), Feast, feastAhead(), later(), moonDay(), moons (+1 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 80 - "api/find.ts"
Cohesion: 0.09
Nodes (25): edges(), Props, lastDay, Props, strip, tick(), turn(), units (+17 more)

### Community 81 - "20261224055737_baseline.sql"
Cohesion: 0.18
Nodes (11): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+3 more)

### Community 83 - "alerts.spec.ts"
Cohesion: 0.14
Nodes (10): RFC-8188, arrived(), Sent, titles(), newDevice(), newKey(), TestDevice, unlock() (+2 more)

### Community 84 - "team.spec.ts"
Cohesion: 0.10
Nodes (8): [file], add(), blue, lit, wall, open(), member(), say()

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "lib/photos.ts"
Cohesion: 0.09
Nodes (31): Filters and links, items, list, part, Props, again, cutOf(), cuts (+23 more)

### Community 91 - "findCorners"
Cohesion: 0.27
Nodes (7): extent(), findCorners(), meet(), size(), hull(), outline(), turn()

### Community 92 - "package.json"
Cohesion: 0.12
Nodes (15): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, mediabunny@1.66.8, preact@^11.3.0, @supabase/auth-js@^2.121.0 (+7 more)

### Community 93 - "hours.ts"
Cohesion: 0.07
Nodes (41): Shop details, Props, ANSWER, byId, isTopic(), MOST_ABOUT, MOST_ANSWERS, MOST_HOME (+33 more)

### Community 94 - "desk-types.ts"
Cohesion: 0.05
Nodes (63): IconName, FindBox(), Room, Alert, Area, DeskCategory, DeskData, DeskNews (+55 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "Track.tsx"
Cohesion: 0.10
Nodes (33): Details, dropRefs(), get(), keepArea(), keepDetails(), keepRef(), myArea(), myDetails() (+25 more)

### Community 98 - "shopDay"
Cohesion: 0.08
Nodes (30): Code, About(), at(), submit(), local(), Now(), Cash(), show() (+22 more)

### Community 99 - "RepairMessage.astro"
Cohesion: 0.17
Nodes (18): count(), countChat(), countOnce(), countSearch(), Event, isOurs(), level(), watchChat() (+10 more)

### Community 100 - "DeskPaper.tsx"
Cohesion: 0.42
Nodes (10): day(), ended(), Foot(), Head(), lines(), orderPaper(), reach(), reached() (+2 more)

### Community 101 - "goods.mjs"
Cohesion: 0.19
Nodes (18): between(), chance(), from(), good(), odd, others, phones, price() (+10 more)

### Community 102 - "iPhone World: notes for the developer"
Cohesion: 0.40
Nodes (4): Before a commit, iPhone World: notes for the developer, Look and motion, Start here

### Community 103 - "[model].astro"
Cohesion: 0.05
Nodes (38): list, Props, Props, Props, Props, says, belt, calm (+30 more)

### Community 105 - "heic"
Cohesion: 0.29
Nodes (5): libheif-js@1.23.7, libheif-js, heic(), check(), number()

### Community 106 - "public.staff_set_prices"
Cohesion: 0.24
Nodes (5): public.export_shop(), ledger_requests_corrects_idx, public.staff_set_prices(), stock_alerts_product_id_idx, public.export_shop()

### Community 107 - "DeskWork.tsx"
Cohesion: 0.04
Nodes (115): After an order is placed, Many products from a list, Prices and pieces in one list, and counting the shelf, Small jobs of a day, Staff desk, 3. Files involved, repairName(), attempt() (+107 more)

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

### Community 113 - "films.ts"
Cohesion: 0.26
Nodes (13): json(), cutOut(), keepFilm(), Kind, kindOf(), partOf(), place(), readFilm() (+5 more)

### Community 114 - "pages/index.astro"
Cohesion: 0.07
Nodes (26): lines, Props, whatsapp, words, curves, Props, show(), families (+18 more)

### Community 115 - "openPhoto"
Cohesion: 0.28
Nodes (6): Finding things, kind(), Opened, openPhoto(), other(), readable()

### Community 116 - "Handoff"
Cohesion: 0.18
Nodes (11): 1. The goal, 2. Where things stand, 5. What failed, and why, 6. Next step, 7. Important, 8. Working on it, Database, Decisions and design (+3 more)

### Community 118 - "ok"
Cohesion: 0.32
Nodes (8): ago(), look(), near(), staff(), table(), talk(), to(), ok()

### Community 119 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 120 - "cutter.js"
Cohesion: 0.40
Nodes (4): cutter(), follow(), MEAN, SPREAD

### Community 121 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 122 - "signIn"
Cohesion: 0.17
Nodes (6): freshDesk(), signIn(), compare(), desk(), ordered(), say()

### Community 123 - "same"
Cohesion: 0.67
Nodes (4): desk(), keeps(), shelves(), same()

### Community 124 - "studio.test.ts"
Cohesion: 0.31
Nodes (7): at(), Colour, dot, ends(), orange, phone(), picture()

## Knowledge Gaps
- **12 isolated node(s):** `~/fonts/inter.woff2?url`, `~/fonts/poppins-800.woff2?url`, `~/client/ready.json?raw`, `RFC-8291`, `RFC-8292` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1184 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `choice.ts`, `package.json`, `GiftCard.tsx`, `lib/shop.ts`, `DeskLedger.tsx`, `DeskBuying.tsx`, `lib/ledger.ts`, `client/find.ts`, `money`, `staff/second.ts`, `DeskHome.tsx`, `lib/cutout.ts`, `store.test.ts`, `client/post.ts`, `paste.ts`, `Checkout.tsx`, `types.ts`, `film.test.ts`, `ui.tsx`, `shelf.test.ts`, `planets.ts`, `money.ts`, `backup.test.ts`, `alerts.spec.ts`, `hours.ts`, `desk-types.ts`, `DeskWork.tsx`, `studio.test.ts`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `~/fonts/inter.woff2?url`, `~/fonts/poppins-800.woff2?url`, `~/client/ready.json?raw` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `choice.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08078231292517007 - nodes in this community are weakly interconnected._
- **Why does `shopDay()` connect `shopDay` to `lib/shop.ts`, `desk.ts`, `supabase.ts`, `DeskBuying.tsx`, `ledger.spec.ts`, `Note`, `api.ts`, `DeskHome.tsx`, `requireStaff`, `say`, `DeskProducts.tsx`, `planets.ts`, `[slug].astro`, `buying.spec.ts`, `hours.ts`, `desk-types.ts`, `Track.tsx`, `DeskWork.tsx`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `money` to `choice.ts`, `GiftCard.tsx`, `lib/shop.ts`, `shelf.ts`, `desk.ts`, `supabase.ts`, `DeskLedger.tsx`, `DeskBuying.tsx`, `Note`, `shop/index.astro`, `SendError`, `api.ts`, `DeskHome.tsx`, `client/post.ts`, `paste.ts`, `DeskNumbers.tsx`, `Checkout.tsx`, `say`, `types.ts`, `ui.tsx`, `DeskProducts.tsx`, `shelf.test.ts`, `money.ts`, `[slug].astro`, `api/find.ts`, `lib/photos.ts`, `desk-types.ts`, `Track.tsx`, `shopDay`, `DeskPaper.tsx`, `[model].astro`, `DeskWork.tsx`, `pages/index.astro`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._