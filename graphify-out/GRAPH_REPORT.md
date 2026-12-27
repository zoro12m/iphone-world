# Graph Report - iphone-world  (2026-12-27)

## Corpus Check
- 249 files · ~236,148 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2174 nodes · 6126 edges · 96 communities (82 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 62 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5e476760`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- desk-types.ts
- package.json
- Checkout.tsx
- build-sample.mjs
- DeskProducts.tsx
- How it works
- Repair.tsx
- DeskBuying.tsx
- codes.ts
- supabase.ts
- staff.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- catalog.ts
- DeskStock.tsx
- choice.ts
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- desk.ts
- money
- iPhone World: notes for the developer
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- push.ts
- scan.ts
- Finder.tsx
- DeskPaper.tsx
- [slug].astro
- api.ts
- firebase.js
- money.ts
- money
- DeskScan.tsx
- public.products
- guide.ts
- Buy.tsx
- public.staff_login
- 20261226060720_ledger_requests.sql
- Hero.astro
- store.test.ts
- build.mjs
- TradeIn.tsx
- ref_node_crypto
- ledger-check.ts
- Store
- core.js
- check.mjs
- public.staff_save_product
- DeskProducts.tsx
- Handoff
- Roadmap
- pieces.ts
- launch.md
- Putting it online
- page.js
- Sale.astro
- FitsRow.astro
- small
- early.ts
- ledger
- SendError
- dataApi
- gateway.mjs
- pendulums
- public.orders
- dependencies
- Buy
- lib/ledger.ts
- trial/package.json
- build-preview.mjs
- config/shop.ts
- backup.test.ts
- Note
- DeskLabels.tsx
- globals.js
- buying.spec.ts
- alerts.spec.ts
- ShopParts.astro
- The trial copy
- terms.ts
- cloudflare.js
- Truck.tsx
- submissionKey
- scripts
- public.save_codes

## God Nodes (most connected - your core abstractions)
1. `money()` - 78 edges
2. `Note()` - 65 edges
3. `useSubmit()` - 58 edges
4. `public.products` - 50 edges
5. `SendError` - 39 edges
6. `public.orders` - 39 edges
7. `body()` - 38 edges
8. `send()` - 37 edges
9. `Field()` - 37 edges
10. `Desk()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `Phones of the ledger` --references--> `isGone()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Rules` --references--> `isAccessory()`  [INFERRED]
  CLAUDE.md → src/lib/kind.ts

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`
- 3-file cycle: `src/islands/Desk.tsx -> src/islands/DeskWork.tsx -> src/islands/DeskPaper.tsx -> src/islands/Desk.tsx`

## Communities (96 total, 14 thin omitted)

### Community 0 - "desk-types.ts"
Cohesion: 0.07
Nodes (39): IconName, Again(), areas, Desk(), checkAlerts(), leave(), load(), out() (+31 more)

### Community 1 - "package.json"
Cohesion: 0.11
Nodes (22): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, cf@^1.4.0, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1 (+14 more)

### Community 2 - "Checkout.tsx"
Cohesion: 0.11
Nodes (30): AuthConfig, addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag() (+22 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "DeskProducts.tsx"
Cohesion: 0.09
Nodes (30): SendError, submit(), explain(), FindBox(), Heads(), Sort, sorted(), runsLow() (+22 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (26): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, Finding things, How it works (+18 more)

### Community 6 - "Repair.tsx"
Cohesion: 0.11
Nodes (21): icons, lastVisitDay(), orderSteps, repairModels, repairName(), RepairSlug, repairSteps, statusText (+13 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.08
Nodes (41): dayName(), dayOf(), onDay(), Buying(), Draft, Form(), cost(), count() (+33 more)

### Community 8 - "codes.ts"
Cohesion: 0.14
Nodes (18): notFound(), scanned(), add(), typed(), enter(), pick(), cleanCode(), Coded (+10 more)

### Community 9 - "supabase.ts"
Cohesion: 0.13
Nodes (26): load(), like(), openAndRecent(), searchWords(), work, Work, encoder, endSession() (+18 more)

### Community 10 - "staff.ts"
Cohesion: 0.22
Nodes (16): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+8 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.07
Nodes (30): notifications_due_idx, order_items_product_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference(), public.repair_bookings, public.repair_prices (+22 more)

### Community 12 - "catalog.ts"
Cohesion: 0.06
Nodes (40): astro, Props, help, Props, canonical, Props, share, Catalog (+32 more)

### Community 13 - "DeskStock.tsx"
Cohesion: 0.08
Nodes (40): isBack(), looseName(), readPick(), aboutPhone(), Doors, hasWords(), ids(), Join() (+32 more)

### Community 14 - "choice.ts"
Cohesion: 0.17
Nodes (16): anything, choicesOf(), Match, match(), pack(), Sold, unpack(), Wish (+8 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.14
Nodes (27): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+19 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.19
Nodes (13): @axe-core/playwright, addPhone(), addToBag(), cards(), choose(), fillCheckout(), owner, rest (+5 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.12
Nodes (23): headers(), kept(), Asked, asked(), decide(), desk(), everything, has() (+15 more)

### Community 20 - "desk.ts"
Cohesion: 0.11
Nodes (37): canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo(), env (+29 more)

### Community 21 - "money"
Cohesion: 0.08
Nodes (46): justMade, LedgerPhone, linkTo(), Sales, about(), areaOf(), Check(), details() (+38 more)

### Community 22 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.15
Nodes (18): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.suppliers (+10 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.06
Nodes (42): madeFor(), suits(), accessories, animate(), change(), apply(), arrive(), asked (+34 more)

### Community 26 - "push.ts"
Cohesion: 0.05
Nodes (57): RFC-8188, RFC-8292, Buy stock, not money out, Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order (+49 more)

### Community 28 - "scan.ts"
Cohesion: 0.14
Nodes (17): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+9 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "DeskPaper.tsx"
Cohesion: 0.20
Nodes (16): Booking, Order, Person, Trade, day(), ended(), Foot(), Head() (+8 more)

### Community 31 - "[slug].astro"
Cohesion: 0.04
Nodes (91): Props, cards, first, perModel, places, Props, rank(), ranked (+83 more)

### Community 32 - "api.ts"
Cohesion: 0.10
Nodes (46): zod, ApiError, body(), clean(), endpoint(), field, Limiter, messages (+38 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "money.ts"
Cohesion: 0.17
Nodes (13): vitest, Props, linkOf(), choiceQuery(), cents, lowestPrice(), priceLabel(), whole (+5 more)

### Community 36 - "money"
Cohesion: 0.09
Nodes (46): Staff desk, answer(), ask(), attempt(), clock(), Empty(), kindOf(), Question (+38 more)

### Community 37 - "DeskScan.tsx"
Cohesion: 0.12
Nodes (27): canOpen(), DeskProduct, find(), nameOf(), pickOf(), named(), phoneLink(), choicesOf() (+19 more)

### Community 38 - "public.products"
Cohesion: 0.07
Nodes (34): products_active_idx, products_category_idx, products_slug_idx, public.delivery_zones, public.products, public.settings, public.order_receipt(), public.price_order() (+26 more)

### Community 39 - "guide.ts"
Cohesion: 0.21
Nodes (14): Choice, Advice, advise(), age(), byRank(), made(), Answers, idea() (+6 more)

### Community 40 - "Buy.tsx"
Cohesion: 0.32
Nodes (9): Props, Good, isStorage(), orNone(), Range, sizeWord(), storageOnly(), Color (+1 more)

### Community 41 - "public.staff_login"
Cohesion: 0.23
Nodes (8): public.admins, public.staff_login(), public.staff_login_attempts, public.staff_change_password(), public.staff_login(), public.staff_save_account(), public.staff_devices, staff_devices_admin_idx

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.08
Nodes (32): ledger_phones_order_idx, ledger_phones_product_idx, order_items_keep_ledger_phones, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones (+24 more)

### Community 43 - "Hero.astro"
Cohesion: 0.29
Nodes (6): here, lines, Props, whatsapp, words, Props

### Community 44 - "store.test.ts"
Cohesion: 0.19
Nodes (7): Asked, busyShop(), order(), pool, raw(), rpc(), setStock()

### Community 45 - "build.mjs"
Cohesion: 0.09
Nodes (20): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+12 more)

### Community 46 - "TradeIn.tsx"
Cohesion: 0.16
Nodes (15): key, label(), Next, Props, TradeIn(), submit(), useCount(), batteries (+7 more)

### Community 48 - "ledger-check.ts"
Cohesion: 0.14
Nodes (14): bothSides(), Difference, differences(), Goods, inBook(), live, Phone, Side (+6 more)

### Community 50 - "core.js"
Cohesion: 0.18
Nodes (16): DB, LEDGER, make(), tables, books(), cents(), day(), imei() (+8 more)

### Community 51 - "check.mjs"
Cohesion: 0.08
Nodes (20): wide, drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf(), R (+12 more)

### Community 52 - "public.staff_save_product"
Cohesion: 0.11
Nodes (7): public.stock_alerts, public.staff_save_product(), public.staff_save_product(), public.export_shop(), public.export_shop(), public.staff_save_product(), public.staff_save_product()

### Community 53 - "DeskProducts.tsx"
Cohesion: 0.06
Nodes (36): fits(), Codes(), Editor(), add(), at(), choose(), leave(), sizePrice() (+28 more)

### Community 54 - "Handoff"
Cohesion: 0.15
Nodes (12): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 5. What failed, and why, 6. Next step, Code, Database (+4 more)

### Community 55 - "Roadmap"
Cohesion: 0.22
Nodes (9): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+1 more)

### Community 56 - "pieces.ts"
Cohesion: 0.21
Nodes (11): Bought, Speed, standing(), Still, ToBuy, toBuy(), Wait, ago() (+3 more)

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 60 - "Sale.astro"
Cohesion: 0.33
Nodes (6): clock, Props, section, tick(), turn(), units

### Community 61 - "FitsRow.astro"
Cohesion: 0.09
Nodes (26): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), setPhone() (+18 more)

### Community 63 - "small"
Cohesion: 0.90
Nodes (3): ours(), small(), srcset()

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "ledger"
Cohesion: 0.28
Nodes (13): accounts(), answer(), b64(), makePass(), readPass(), start(), http(), outside() (+5 more)

### Community 66 - "SendError"
Cohesion: 0.15
Nodes (19): @supabase/auth-js, accessToken(), authClient(), ease(), Side, wave(), draw(), rest() (+11 more)

### Community 67 - "dataApi"
Cohesion: 0.48
Nodes (11): bad(), condition(), dataApi(), columns(), statement(), group(), name(), parts() (+3 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.24
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "pendulums"
Cohesion: 0.08
Nodes (25): font, icon(), shot(), square(), Props, round, small, wide (+17 more)

### Community 71 - "public.orders"
Cohesion: 0.11
Nodes (28): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, promo_codes_code_idx, public.banners, public.categories (+20 more)

### Community 72 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, uqr@0.1.3 (+5 more)

### Community 73 - "Buy"
Cohesion: 0.40
Nodes (3): Buy(), choose(), showColor()

### Community 74 - "lib/ledger.ts"
Cohesion: 0.14
Nodes (30): ask(), current(), explain(), google(), home(), LedgerError, ledgerOn(), ledgerState() (+22 more)

### Community 75 - "trial/package.json"
Cohesion: 0.20
Nodes (10): esbuild, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, description, name, private, scripts (+2 more)

### Community 76 - "build-preview.mjs"
Cohesion: 0.20
Nodes (5): names, out, pages, sample, server

### Community 77 - "config/shop.ts"
Cohesion: 0.17
Nodes (11): columns, reach, { shop }, socials, whatsapp, ways, whatsapp, phoneLink() (+3 more)

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "Note"
Cohesion: 0.08
Nodes (58): preact, send(), Ask(), submit(), StockAlert(), Mark(), say(), About() (+50 more)

### Community 80 - "DeskLabels.tsx"
Cohesion: 0.60
Nodes (4): qrCode(), DeskLabels(), label(), labelLink()

### Community 81 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 82 - "buying.spec.ts"
Cohesion: 0.15
Nodes (6): launchOptions, @playwright/test, inDays(), purchase(), bag, asOwner()

### Community 83 - "alerts.spec.ts"
Cohesion: 0.13
Nodes (11): arrived(), order(), Sent, titles(), newProduct(), phoneNumber(), signIn(), accessories() (+3 more)

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "terms.ts"
Cohesion: 0.53
Nodes (5): bagTerms(), productTerms(), repairTerms(), Term, term()

### Community 91 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 98 - "public.save_codes"
Cohesion: 0.13
Nodes (7): public.export_shop(), public.ledger_put(), product_codes_product, products_code_key, public.product_codes, public.save_codes(), public.change_stock()

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8188`, `RFC-8292`, `RFC-8291` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 716 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `body()` connect `api.ts` to `supabase.ts`, `staff.ts`, `desk.ts`, `lib/ledger.ts`, `globals.js`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8188` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `desk-types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06560283687943262 - nodes in this community are weakly interconnected._
- **Why does `constructor()` connect `globals.js` to `api.ts`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11067193675889328 - nodes in this community are weakly interconnected._
- **Why does `shopDay()` connect `DeskBuying.tsx` to `supabase.ts`, `DeskStock.tsx`, `ledger.spec.ts`, `desk.ts`, `money`, `money`, `Handoff`, `Note`, `buying.spec.ts`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `Checkout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10793650793650794 - nodes in this community are weakly interconnected._