# Graph Report - iphone-world  (2026-12-25)

## Corpus Check
- 229 files · ~209,882 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 1956 nodes · 5465 edges · 91 communities (80 shown, 11 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 49 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ebce1fde`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- DeskWork.tsx
- package.json
- money
- build-sample.mjs
- scripts
- How it works
- DeskProducts.tsx
- DeskBuying.tsx
- Track.tsx
- desk.ts
- lib/backup.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- Note
- Finder.tsx
- choice.ts
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- catalog.ts
- push.ts
- values
- iPhone World: notes for the developer
- db-local.sh
- 20261226100000_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- money
- DeskStock.tsx
- public.orders
- pages/index.astro
- api.ts
- firebase.js
- [slug].astro
- Repair.tsx
- pendulum
- public.products
- alerts.spec.ts
- ledger.spec.ts
- 20261224060054_staff_accounts_stock_and_sales.sql
- 20261226110000_ledger_requests.sql
- Desk.tsx
- store.test.ts
- build.mjs
- ApiError
- terms.ts
- TradeIn.tsx
- Store
- core.js
- check.mjs
- public.staff_save_product
- Editor
- Handoff
- Roadmap
- ledger-check.ts
- Putting it online
- page.js
- api/find.ts
- FitsRow.astro
- fit.ts
- early.ts
- ledger
- DeskLedger.tsx
- dataApi
- gateway.mjs
- pendulums
- ref_node_fs
- Truck.tsx
- Buy
- bag.ts
- Linking the shop with the money ledger
- trial/package.json
- build-preview.mjs
- Page.astro
- client/count.ts
- wave
- Sale.astro
- globals.js
- load
- submissionKey
- buying.spec.ts
- The trial copy
- iPhone World
- cloudflare.js

## God Nodes (most connected - your core abstractions)
1. `money()` - 76 edges
2. `Note()` - 61 edges
3. `useSubmit()` - 54 edges
4. `public.products` - 45 edges
5. `public.orders` - 39 edges
6. `body()` - 38 edges
7. `send()` - 37 edges
8. `rpc()` - 36 edges
9. `Desk()` - 35 edges
10. `ApiError` - 35 edges

## Surprising Connections (you probably didn't know these)
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `Staff desk` --references--> `go()`  [INFERRED]
  docs/how-it-works.md → src/islands/Desk.tsx
- `Code` --references--> `clearPagesNow()`  [INFERRED]
  handoff.md → src/lib/catalog.ts
- `Sales and payments in the ledger` --references--> `tell()`  [INFERRED]
  docs/how-it-works.md → src/lib/ledger.ts

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`

## Communities (91 total, 11 thin omitted)

### Community 0 - "DeskWork.tsx"
Cohesion: 0.08
Nodes (34): kindOf(), Status(), Area, Booking, Order, Part, Person, Screen (+26 more)

### Community 1 - "package.json"
Cohesion: 0.08
Nodes (33): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+25 more)

### Community 2 - "money"
Cohesion: 0.19
Nodes (12): Checkout(), answerFor(), isAsked(), refresh(), submit(), unitOf(), linkOf(), nameOf() (+4 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (24): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, Finding things, How it works (+16 more)

### Community 6 - "DeskProducts.tsx"
Cohesion: 0.11
Nodes (23): clock(), Heads(), Question, Sort, sorted(), unsaved, closed, fresh (+15 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.10
Nodes (34): dayName(), dayOf(), onDay(), Bought, Buying(), Draft, Form(), cost() (+26 more)

### Community 8 - "Track.tsx"
Cohesion: 0.16
Nodes (14): orderSteps, repairModels, repairs, RepairSlug, repairSteps, statusText, tradeInSteps, Found (+6 more)

### Community 9 - "desk.ts"
Cohesion: 0.10
Nodes (47): backupsOn(), lastCopy(), clearPages(), like(), openAndRecent(), searchWords(), work, Work (+39 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.24
Nodes (14): copies(), Copy, makeCopy(), openCopy(), join(), readEnd(), store(), tooOld() (+6 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.09
Nodes (34): notifications_due_idx, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference() (+26 more)

### Community 12 - "Note"
Cohesion: 0.10
Nodes (39): preact, authClient(), send(), Account(), Activity, Door(), flip(), Home() (+31 more)

### Community 13 - "Finder.tsx"
Cohesion: 0.24
Nodes (10): filler, find(), meaning(), split(), answers(), Finder(), load(), submit() (+2 more)

### Community 14 - "choice.ts"
Cohesion: 0.10
Nodes (38): amounts, Guide(), Packed, isPreOwned(), anything, Choice, choiceQuery(), choicesOf() (+30 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.19
Nodes (14): Alerts, alertsHere(), AlertState, can(), current(), installed(), isApple(), sameKey() (+6 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.19
Nodes (12): addPhone(), addToBag(), cards(), choose(), fillCheckout(), owner, rest, restHeaders (+4 more)

### Community 19 - "catalog.ts"
Cohesion: 0.15
Nodes (16): astro, clearPagesNow(), complete(), example, forgetCatalog(), getCatalog(), load(), oldAddress() (+8 more)

### Community 20 - "push.ts"
Cohesion: 0.07
Nodes (46): RFC-8188, RFC-8292, toBase64(), canWriteTo(), forget(), Listening, listening(), mostDevices (+38 more)

### Community 21 - "values"
Cohesion: 0.10
Nodes (36): Staff desk, SendError, submit(), explain(), answer(), ask(), attempt(), say() (+28 more)

### Community 22 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226100000_buying_stock.sql"
Cohesion: 0.17
Nodes (17): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.suppliers (+9 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.07
Nodes (36): madeFor(), suits(), accessories, animate(), change(), apply(), arrive(), asked (+28 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.09
Nodes (44): Sales and payments in the ledger, fromBase64(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+36 more)

### Community 28 - "money"
Cohesion: 0.10
Nodes (46): Empty(), Tabs(), when(), isRef(), linkTo(), Suppliers(), about(), areaOf() (+38 more)

### Community 29 - "DeskStock.tsx"
Cohesion: 0.07
Nodes (46): Props, DeskProduct, isBack(), looseName(), Movement, choicesOf(), keyOf(), Line (+38 more)

### Community 30 - "public.orders"
Cohesion: 0.13
Nodes (28): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+20 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.11
Nodes (24): Props, points, isAvailable(), Grouped, groupName(), groupOf(), groups, Kind (+16 more)

### Community 32 - "api.ts"
Cohesion: 0.10
Nodes (43): zod, lastVisitDay(), ApiError, body(), clean(), endpoint(), field, Limiter (+35 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "[slug].astro"
Cohesion: 0.06
Nodes (37): Props, fits, inStock, Props, sale, Catalog, conditionLabel(), small() (+29 more)

### Community 36 - "Repair.tsx"
Cohesion: 0.20
Nodes (10): accessToken(), AuthConfig, icons, visitTimes, load(), Booked, key, Props (+2 more)

### Community 37 - "pendulum"
Cohesion: 0.21
Nodes (10): pendulum(), paint(), release(), run(), show(), step(), still(), tick() (+2 more)

### Community 38 - "public.products"
Cohesion: 0.17
Nodes (17): public.delivery_zones, public.products, public.settings, public.price_order(), public.public_history(), public.price_order(), public.end_sale(), public.staff_set_sale() (+9 more)

### Community 39 - "alerts.spec.ts"
Cohesion: 0.13
Nodes (11): arrived(), order(), Sent, titles(), bag, asOwner(), newProduct(), phoneNumber() (+3 more)

### Community 40 - "ledger.spec.ts"
Cohesion: 0.13
Nodes (20): headers(), kept(), Asked, asked(), decide(), desk(), everything, has() (+12 more)

### Community 41 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.12
Nodes (18): public.admins, public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_change_password(), public.staff_customers(), public.staff_login() (+10 more)

### Community 42 - "20261226110000_ledger_requests.sql"
Cohesion: 0.07
Nodes (34): ledger_phones_order_idx, ledger_phones_product_idx, order_items_keep_ledger_phones, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones (+26 more)

### Community 43 - "Desk.tsx"
Cohesion: 0.07
Nodes (38): deviceName(), thisDevice(), turnOff(), IconName, Again(), areas, Desk(), leave() (+30 more)

### Community 44 - "store.test.ts"
Cohesion: 0.21
Nodes (7): Asked, busyShop(), order(), pool, raw(), rpc(), setStock()

### Community 45 - "build.mjs"
Cohesion: 0.09
Nodes (20): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+12 more)

### Community 46 - "ApiError"
Cohesion: 0.21
Nodes (9): encoder, endSession(), signingKey(), Staff, uploadPhoto(), POST, POST, starts (+1 more)

### Community 47 - "terms.ts"
Cohesion: 0.70
Nodes (4): bagTerms(), productTerms(), repairTerms(), term()

### Community 48 - "TradeIn.tsx"
Cohesion: 0.13
Nodes (17): key, label(), Next, Props, TradeIn(), submit(), batteries, batteryFactor (+9 more)

### Community 50 - "core.js"
Cohesion: 0.18
Nodes (16): DB, LEDGER, make(), tables, books(), cents(), day(), imei() (+8 more)

### Community 51 - "check.mjs"
Cohesion: 0.12
Nodes (11): dir, is(), jobs, missing, only, pictures, server, sizes (+3 more)

### Community 52 - "public.staff_save_product"
Cohesion: 0.22
Nodes (9): public.stock_alerts, public.staff_save_product(), public.staff_counts(), public.staff_save_product(), public.export_shop(), public.export_shop(), public.export_shop(), public.staff_save_product() (+1 more)

### Community 53 - "Editor"
Cohesion: 0.06
Nodes (40): vitest, fits(), Editor(), add(), at(), choose(), leave(), sizePrice() (+32 more)

### Community 54 - "Handoff"
Cohesion: 0.17
Nodes (11): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 5. What failed, and why, 6. Next step, Code, Decisions and design (+3 more)

### Community 55 - "Roadmap"
Cohesion: 0.22
Nodes (9): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+1 more)

### Community 56 - "ledger-check.ts"
Cohesion: 0.08
Nodes (29): Alert, DeskCategory, DeskData, DeskZone, justMade, LedgerPhone, Member, Message (+21 more)

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 60 - "api/find.ts"
Cohesion: 0.39
Nodes (7): repairName(), json(), lowestPrice(), priceLabel(), sizesNow(), GET(), words

### Community 61 - "FitsRow.astro"
Cohesion: 0.07
Nodes (34): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), setPhone() (+26 more)

### Community 63 - "fit.ts"
Cohesion: 0.18
Nodes (16): toFinish(), lacks(), families, familyOf(), Fit, fitsList(), fitsText(), fitUnknown() (+8 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "ledger"
Cohesion: 0.28
Nodes (13): accounts(), answer(), b64(), makePass(), readPass(), start(), http(), outside() (+5 more)

### Community 66 - "DeskLedger.tsx"
Cohesion: 0.21
Nodes (23): nameOf(), nameOfPhone(), aboutPhone(), ago(), Alike, alike(), FromLedger(), add() (+15 more)

### Community 67 - "dataApi"
Cohesion: 0.48
Nodes (11): bad(), condition(), dataApi(), columns(), statement(), group(), name(), parts() (+3 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "pendulums"
Cohesion: 0.12
Nodes (15): font, icon(), shot(), square(), Props, curves, logo, pendulums() (+7 more)

### Community 70 - "ref_node_fs"
Cohesion: 0.18
Nodes (3): cf@^1.4.0, cf, [file]

### Community 71 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 72 - "Buy"
Cohesion: 0.33
Nodes (4): Buy(), choose(), showColor(), useCount()

### Community 73 - "bag.ts"
Cohesion: 0.16
Nodes (18): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+10 more)

### Community 74 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 75 - "trial/package.json"
Cohesion: 0.20
Nodes (10): esbuild, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, description, name, private, scripts (+2 more)

### Community 76 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 77 - "Page.astro"
Cohesion: 0.08
Nodes (27): columns, reach, { shop }, socials, whatsapp, Props, help, ways (+19 more)

### Community 78 - "client/count.ts"
Cohesion: 0.53
Nodes (5): count(), countOnce(), countSearch(), Event, watchChat()

### Community 79 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 80 - "Sale.astro"
Cohesion: 0.33
Nodes (6): clock, Props, section, tick(), turn(), units

### Community 81 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 82 - "load"
Cohesion: 0.60
Nodes (4): load(), out(), save(), typed()

### Community 84 - "buying.spec.ts"
Cohesion: 0.15
Nodes (6): launchOptions, @playwright/test, inDays(), purchase(), signIn(), areas

### Community 86 - "The trial copy"
Cohesion: 0.50
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "iPhone World"
Cohesion: 0.67
Nodes (3): Change the usual things, iPhone World, Run it

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `RFC-8188`, `RFC-8292`, `RFC-8291`, `RFC-8291` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 638 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `body()` connect `api.ts` to `desk.ts`, `lib/backup.ts`, `push.ts`, `globals.js`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `RFC-8188`, `RFC-8292` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DeskWork.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.080338266384778 - nodes in this community are weakly interconnected._
- **Why does `constructor()` connect `globals.js` to `api.ts`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07563025210084033 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `money` to `DeskWork.tsx`, `money`, `DeskProducts.tsx`, `DeskBuying.tsx`, `Track.tsx`, `Note`, `choice.ts`, `values`, `shop/index.astro`, `DeskStock.tsx`, `pages/index.astro`, `[slug].astro`, `Repair.tsx`, `Desk.tsx`, `TradeIn.tsx`, `api/find.ts`, `DeskLedger.tsx`, `Buy`, `bag.ts`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._