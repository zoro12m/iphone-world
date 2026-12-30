# Graph Report - iphone-world  (2026-12-30)

## Corpus Check
- 278 files · ~284,740 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2389 nodes · 6759 edges · 103 communities (88 shown, 15 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 81 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f1ca5163`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Desk.tsx
- package.json
- GiftCard.tsx
- build-sample.mjs
- studio.ts
- How it works
- DeskWork.tsx
- DeskBuying.tsx
- Checkout.tsx
- api/find.ts
- supabase.ts
- public.orders
- findCorners
- listed
- DeskScan.tsx
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- desk.ts
- pages/index.astro
- Note
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- [slug].astro
- Finder.tsx
- build-preview.mjs
- Track.tsx
- api.ts
- firebase.js
- choiceQuery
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
- Repair.tsx
- Roadmap
- catalog.ts
- launch.md
- Putting it online
- Brands.astro
- 5. What failed, and why
- FitsRow.astro
- early.ts
- Guide.tsx
- lib/photos.ts
- Editor
- gateway.mjs
- scan.ts
- Page.astro
- TradeIn.tsx
- straighten
- wave
- Sale.astro
- kind.ts
- desk-types.ts
- backup.test.ts
- page.js
- public.order_items
- buying.spec.ts
- alerts.spec.ts
- cutout.spec.ts
- The trial copy
- openPhoto
- cloudflare.js
- desk.ts
- Account.tsx
- Header.astro
- money
- scripts
- iPhone World: notes for the developer
- terms.ts
- cloudflare.config.ts
- Handoff
- submissionKey
- heic

## God Nodes (most connected - your core abstractions)
1. `money()` - 86 edges
2. `Note()` - 69 edges
3. `useSubmit()` - 63 edges
4. `public.products` - 50 edges
5. `SendError` - 45 edges
6. `public.orders` - 45 edges
7. `ApiError` - 42 edges
8. `Field()` - 41 edges
9. `body()` - 40 edges
10. `Editor()` - 39 edges

## Surprising Connections (you probably didn't know these)
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `Phones of the ledger` --references--> `isGone()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `4. What changed` --references--> `tryPrice()`  [INFERRED]
  handoff.md → src/islands/desk-types.ts

## Import Cycles
- None detected.

## Communities (103 total, 15 thin omitted)

### Community 0 - "Desk.tsx"
Cohesion: 0.07
Nodes (52): IconName, icons, repairName(), Again(), areas, Desk(), load(), out() (+44 more)

### Community 1 - "package.json"
Cohesion: 0.08
Nodes (33): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, libheif-js@1.23.7, preact@^11.3.0, uqr@0.1.3 (+25 more)

### Community 2 - "GiftCard.tsx"
Cohesion: 0.14
Nodes (27): The gift card, forgetCard(), keep(), Kept, linkCard(), listeners, myCard(), onCard() (+19 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "studio.ts"
Cohesion: 0.24
Nodes (15): Box, buttons(), clamp(), Corners, lab(), light(), line(), linear() (+7 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (25): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, How it works, Motion (+17 more)

### Community 6 - "DeskWork.tsx"
Cohesion: 0.09
Nodes (32): lastVisitDay(), kindOf(), Status(), Area, Booking, Order, Part, Person (+24 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.08
Nodes (40): Empty(), onDay(), Customer, Buying(), Draft, Form(), cost(), count() (+32 more)

### Community 8 - "Checkout.tsx"
Cohesion: 0.11
Nodes (24): Checkout(), answerFor(), isAsked(), refresh(), submit(), unitOf(), Extra, Goes() (+16 more)

### Community 9 - "api/find.ts"
Cohesion: 0.24
Nodes (15): json(), isAvailable(), isGone(), isPreOwned(), pageCache, choicesOf(), groupName(), isPhone() (+7 more)

### Community 10 - "supabase.ts"
Cohesion: 0.15
Nodes (17): backupsOn(), copies(), lastCopy(), makeCopy(), openCopy(), join(), readEnd(), store() (+9 more)

### Community 11 - "public.orders"
Cohesion: 0.07
Nodes (43): public.orders, notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.claim_notifications(), public.my_activity(), public.new_reference() (+35 more)

### Community 12 - "findCorners"
Cohesion: 0.24
Nodes (8): extent(), findCorners(), meet(), side(), size(), hull(), outline(), turn()

### Community 13 - "listed"
Cohesion: 0.06
Nodes (59): FindBox(), Heads(), sorted(), canOpen(), find(), nameOf(), readPick(), runsLow() (+51 more)

### Community 14 - "DeskScan.tsx"
Cohesion: 0.05
Nodes (62): qrCode(), looseName(), pickOf(), notFound(), putPiece(), scanned(), DeskLabels(), label() (+54 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.14
Nodes (26): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+18 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.16
Nodes (14): bag, addPhone(), addToBag(), asOwner(), cards(), choose(), fillCheckout(), owner (+6 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.12
Nodes (23): headers(), kept(), Asked, asked(), decide(), desk(), everything, has() (+15 more)

### Community 20 - "desk.ts"
Cohesion: 0.07
Nodes (47): RFC-8188, RFC-8292, [file], fromBase64(), toBase64(), canWriteTo(), forget(), Listening (+39 more)

### Community 21 - "pages/index.astro"
Cohesion: 0.13
Nodes (23): small, groupOf(), onSale(), ownCategories(), best(), few, goods, mine (+15 more)

### Community 22 - "Note"
Cohesion: 0.06
Nodes (86): Staff desk, preact, send(), SendError, Door(), Ask(), submit(), StockAlert() (+78 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.12
Nodes (21): public.book_repair(), public.repair_prices, public.book_repair(), public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases (+13 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.06
Nodes (41): Part, Props, madeFor(), suits(), accessories, animate(), change(), apply() (+33 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.09
Nodes (44): Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+36 more)

### Community 28 - "[slug].astro"
Cohesion: 0.07
Nodes (32): Props, fits, inStock, Props, sale, Catalog, conditionLabel(), Known (+24 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 31 - "Track.tsx"
Cohesion: 0.17
Nodes (12): orderSteps, repairModels, RepairSlug, repairSteps, statusText, tradeInSteps, visitTimes, Found (+4 more)

### Community 32 - "api.ts"
Cohesion: 0.09
Nodes (50): zod, ApiError, body(), clean(), endpoint(), field, Limiter, messages (+42 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "choiceQuery"
Cohesion: 0.21
Nodes (10): Props, linkOf(), choiceQuery(), lowestPrice(), priceLabel(), sizesNow(), large, Star (+2 more)

### Community 36 - "pieces.ts"
Cohesion: 0.12
Nodes (19): Buy(), choose(), Props, showColor(), Bought, Good, Speed, standing() (+11 more)

### Community 37 - "config/shop.ts"
Cohesion: 0.11
Nodes (19): columns, reach, { shop }, socials, whatsapp, lines, Props, whatsapp (+11 more)

### Community 38 - "public.products"
Cohesion: 0.09
Nodes (30): public.delivery_zones, public.products, public.settings, public.price_order(), public.public_history(), public.price_order(), public.staff_move_stock(), public.end_sale() (+22 more)

### Community 39 - "vitest"
Cohesion: 0.15
Nodes (8): vitest@^5.1.2, vitest, ApiError, asked, env, images, png, said

### Community 40 - "client/photos.ts"
Cohesion: 0.19
Nodes (14): clear(), draw(), fetchPhoto(), ownAddress(), pack(), Picture, prepare(), Shot (+6 more)

### Community 41 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.12
Nodes (18): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_change_password(), public.staff_customers() (+10 more)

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
Cohesion: 0.10
Nodes (24): font, icon(), shot(), square(), curves, logo, pendulums(), draw() (+16 more)

### Community 47 - "lib/cutout.ts"
Cohesion: 0.14
Nodes (17): develop(), arrows, corners, FrameWindow(), drag(), cleanEdges(), findSubject(), Frame (+9 more)

### Community 48 - "ledger-check.ts"
Cohesion: 0.16
Nodes (11): Difference, differences(), Goods, live, Phone, Side, ago(), goods() (+3 more)

### Community 50 - "core.js"
Cohesion: 0.08
Nodes (45): accounts(), answer(), b64(), makePass(), readPass(), DB, LEDGER, make() (+37 more)

### Community 51 - "check.mjs"
Cohesion: 0.08
Nodes (21): @axe-core/playwright, wide, drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf() (+13 more)

### Community 52 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.14
Nodes (15): public.stock_alerts, public.staff_save_product(), public.staff_counts(), public.staff_save_product(), public.export_shop(), public.export_shop(), public.export_shop(), public.staff_save_product() (+7 more)

### Community 53 - "studio.test.ts"
Cohesion: 0.31
Nodes (7): at(), Colour, dot, ends(), orange, phone(), picture()

### Community 54 - "Repair.tsx"
Cohesion: 0.23
Nodes (9): accessToken(), AuthConfig, Booked, key, Props, submit(), Term, RepairPrice (+1 more)

### Community 55 - "Roadmap"
Cohesion: 0.20
Nodes (10): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+2 more)

### Community 56 - "catalog.ts"
Cohesion: 0.10
Nodes (31): astro, clearPagesNow(), complete(), example, load(), like(), openAndRecent(), searchWords() (+23 more)

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "Brands.astro"
Cohesion: 0.23
Nodes (9): Props, round, wide, brandsFrom(), rounds(), toShop(), lines(), orNothing() (+1 more)

### Community 60 - "5. What failed, and why"
Cohesion: 0.22
Nodes (9): 5. What failed, and why, Code, Database, Decisions and design, Going online, Testing, Asker(), close() (+1 more)

### Community 61 - "FitsRow.astro"
Cohesion: 0.13
Nodes (19): markFits(), listeners, model, myPhone(), onPhone(), setPhone(), cards, first (+11 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "Guide.tsx"
Cohesion: 0.10
Nodes (32): amounts, Packed, anything, Choice, Match, match(), pack(), Sold (+24 more)

### Community 66 - "lib/photos.ts"
Cohesion: 0.23
Nodes (10): ours(), SMALL, small(), srcset(), byModel, LibraryPhoto, photoCredits(), shown() (+2 more)

### Community 67 - "Editor"
Cohesion: 0.08
Nodes (29): fits(), Editor(), at(), choose(), sizePrice(), text(), flip(), same() (+21 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "scan.ts"
Cohesion: 0.14
Nodes (17): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+9 more)

### Community 70 - "Page.astro"
Cohesion: 0.10
Nodes (11): Props, help, points, canonical, chat, end, lies, Props (+3 more)

### Community 71 - "TradeIn.tsx"
Cohesion: 0.17
Nodes (14): key, label(), Next, Props, TradeIn(), useCount(), batteries, batteryFactor (+6 more)

### Community 73 - "straighten"
Cohesion: 0.21
Nodes (8): 4. What changed, around(), origin(), rounded(), runOn(), layer(), straighten(), off()

### Community 74 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 75 - "Sale.astro"
Cohesion: 0.33
Nodes (6): clock, Props, section, tick(), turn(), units

### Community 76 - "kind.ts"
Cohesion: 0.13
Nodes (22): families, familyOf(), fitsList(), fitsText(), iphones, Fit, fitUnknown(), Grouped (+14 more)

### Community 77 - "desk-types.ts"
Cohesion: 0.09
Nodes (28): Alert, DeskCategory, DeskData, DeskProduct, DeskZone, GiftDue, GiftGiven, justMade (+20 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "page.js"
Cohesion: 0.08
Nodes (27): @electric-sql/pglite, esbuild, onnxruntime-web, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, onnxruntime-web@1.31.1, description (+19 more)

### Community 81 - "public.order_items"
Cohesion: 0.13
Nodes (24): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+16 more)

### Community 82 - "buying.spec.ts"
Cohesion: 0.15
Nodes (6): launchOptions, @playwright/test, inDays(), purchase(), signIn(), areas

### Community 83 - "alerts.spec.ts"
Cohesion: 0.16
Nodes (9): arrived(), order(), Sent, titles(), newProduct(), phoneNumber(), accessories(), buy() (+1 more)

### Community 84 - "cutout.spec.ts"
Cohesion: 0.18
Nodes (4): add(), blue, lit, wall

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "openPhoto"
Cohesion: 0.28
Nodes (6): Finding things, kind(), Opened, openPhoto(), other(), readable()

### Community 91 - "desk.ts"
Cohesion: 0.08
Nodes (48): repairs, clearPages(), ledgerOn(), look(), lookSoon(), placeOrder(), oldAddress(), getShop() (+40 more)

### Community 92 - "Account.tsx"
Cohesion: 0.17
Nodes (14): @supabase/auth-js@^2.121.0, @supabase/auth-js, authClient(), Account(), Activity, flip(), submit(), explain() (+6 more)

### Community 93 - "Header.astro"
Cohesion: 0.11
Nodes (23): addToBag(), bagCount(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag() (+15 more)

### Community 94 - "money"
Cohesion: 0.13
Nodes (28): readHash(), isRef(), LedgerPhone, about(), areaOf(), Check(), details(), InLedger() (+20 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 97 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 98 - "terms.ts"
Cohesion: 0.26
Nodes (7): Props, publicAuth(), bagTerms(), productTerms(), repairTerms(), term(), steps

### Community 102 - "Handoff"
Cohesion: 0.29
Nodes (7): 1. The goal, 2. Where things stand, 3. Files involved, 6. Next step, 7. Important, 8. Working on it, Handoff

### Community 105 - "heic"
Cohesion: 0.40
Nodes (3): heic(), check(), number()

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `RFC-8188`, `RFC-8292`, `RFC-8291`, `RFC-8291` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 767 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `Desk.tsx`, `package.json`, `GiftCard.tsx`, `DeskScan.tsx`, `desk.ts`, `lib/ledger.ts`, `choiceQuery`, `pieces.ts`, `config/shop.ts`, `store.test.ts`, `lib/cutout.ts`, `ledger-check.ts`, `studio.test.ts`, `Brands.astro`, `Guide.tsx`, `lib/photos.ts`, `Editor`, `kind.ts`, `desk-types.ts`, `backup.test.ts`, `Header.astro`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useSubmit()` (e.g. with `While a page is still loading` and `Code`) actually correct?**
  _`useSubmit()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `astro/tsconfigs/strict`, `RFC-8188`, `RFC-8292` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Desk.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06538461538461539 - nodes in this community are weakly interconnected._
- **Why does `body()` connect `api.ts` to `supabase.ts`, `desk.ts`, `core.js`, `catalog.ts`, `desk.ts`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07563025210084033 - nodes in this community are weakly interconnected._
- **Why does `constructor()` connect `core.js` to `api.ts`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._