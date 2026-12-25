# Graph Report - iphone-world  (2026-12-25)

## Corpus Check
- 191 files · ~149,263 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 1464 nodes · 4017 edges · 75 communities (69 shown, 6 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 36 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1b9963e9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- DeskWork.tsx
- package.json
- Checkout.tsx
- build-sample.mjs
- scripts
- How it works
- ui.tsx
- DeskProducts.tsx
- Repair.tsx
- 20261224115259_money_fit_and_visits.sql
- lib/backup.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- DeskPrices.tsx
- Finder.tsx
- choice.ts
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- Page.astro
- desk.ts
- Account.tsx
- iPhone World: notes for the developer
- db-local.sh
- DeskDashboard.tsx
- shop/index.astro
- push.ts
- backup.test.ts
- DeskStock.tsx
- public.products
- pages/index.astro
- api.ts
- astro
- [slug].astro
- catalog.ts
- pendulum
- 20261224101238_stock_per_colour_and_size.sql
- ApiError
- DeskSettings.tsx
- 20261224060054_staff_accounts_stock_and_sales.sql
- Repair.tsx
- Desk.tsx
- store.test.ts
- public.price_order
- catalog.ts
- terms.ts
- TradeIn.tsx
- Store
- supabase.ts
- requireStaff
- public.staff_save_product
- Editor
- Handoff
- Roadmap
- desk-types.ts
- launch.md
- Putting it online
- config/shop.ts
- money.ts
- FitsRow.astro
- Icon.astro
- early.ts
- ref_node_fs
- DeskSearch.tsx
- Header.astro
- gateway.mjs
- pendulums
- build-preview.mjs
- Truck.tsx
- Buy
- money
- Linking the shop with the money ledger

## God Nodes (most connected - your core abstractions)
1. `money()` - 58 edges
2. `Note()` - 49 edges
3. `useSubmit()` - 43 edges
4. `send()` - 35 edges
5. `body()` - 33 edges
6. `Desk()` - 31 edges
7. `ApiError` - 29 edges
8. `SendError` - 29 edges
9. `Checkout()` - 29 edges
10. `rpc()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Staff desk` --references--> `ask()`  [INFERRED]
  docs/how-it-works.md → src/islands/desk-parts.tsx
- `Staff desk` --references--> `say()`  [INFERRED]
  docs/how-it-works.md → src/islands/desk-parts.tsx
- `Staff desk` --references--> `go()`  [INFERRED]
  docs/how-it-works.md → src/islands/Desk.tsx

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`

## Communities (75 total, 6 thin omitted)

### Community 0 - "DeskWork.tsx"
Cohesion: 0.14
Nodes (25): Staff desk, attempt(), clock(), dayName(), dayOf(), Empty(), kindOf(), Question (+17 more)

### Community 1 - "package.json"
Cohesion: 0.11
Nodes (23): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, cf@^1.4.0, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1 (+15 more)

### Community 2 - "Checkout.tsx"
Cohesion: 0.13
Nodes (24): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, save(), setQty() (+16 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 5 - "How it works"
Cohesion: 0.09
Nodes (22): Alerts, Backups, Catalogue, Counts, Filters and links, Finding things, How it works, Motion (+14 more)

### Community 6 - "ui.tsx"
Cohesion: 0.13
Nodes (21): preact, send(), Ask(), submit(), StockAlert(), Mark(), Login(), submit() (+13 more)

### Community 7 - "DeskProducts.tsx"
Cohesion: 0.12
Nodes (18): Sort, unsaved, Go, Part, Screen, toFinish(), lacks(), blank (+10 more)

### Community 8 - "Repair.tsx"
Cohesion: 0.18
Nodes (12): orderSteps, RepairSlug, repairSteps, statusText, tradeInSteps, Found, Journey(), next (+4 more)

### Community 9 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.13
Nodes (14): orders_created_idx, orders_number_idx, orders_phone_idx, public.orders, orders_idempotency_idx, orders_user_idx, public.staff_set_order_status(), public.count_event() (+6 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.23
Nodes (15): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+7 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.10
Nodes (23): notifications_due_idx, public.book_repair(), public.claim_notifications(), public.new_reference(), public.notifications, public.repair_bookings, public.repair_prices, public.request_trade_in() (+15 more)

### Community 12 - "DeskPrices.tsx"
Cohesion: 0.15
Nodes (23): answer(), ask(), say(), Promo, AddLine(), Cell(), blur(), num() (+15 more)

### Community 13 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 14 - "choice.ts"
Cohesion: 0.10
Nodes (34): amounts, Packed, pageCache, anything, Choice, choicesOf(), Match, match() (+26 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.13
Nodes (27): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+19 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.09
Nodes (28): launchOptions, @axe-core/playwright, @playwright/test, headers(), arrived(), kept(), order(), Sent (+20 more)

### Community 19 - "Page.astro"
Cohesion: 0.11
Nodes (15): Props, canonical, Props, share, publicAuth(), getShop(), readSettings(), SettingRow (+7 more)

### Community 20 - "desk.ts"
Cohesion: 0.15
Nodes (29): canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo(), deliverNotifications() (+21 more)

### Community 21 - "Account.tsx"
Cohesion: 0.11
Nodes (26): @supabase/auth-js, accessToken(), authClient(), SendError, ease(), Side, wave(), draw() (+18 more)

### Community 22 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "DeskDashboard.tsx"
Cohesion: 0.19
Nodes (17): linkTo(), runsLow(), waited(), Bars(), Change(), count(), Dashboard(), late() (+9 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.08
Nodes (35): madeFor(), suits(), accessories, animate(), change(), apply(), arrive(), asked (+27 more)

### Community 26 - "push.ts"
Cohesion: 0.11
Nodes (27): RFC-8188, RFC-8292, fromBase64(), toBase64(), Alert, alertOf(), Answer, areas (+19 more)

### Community 28 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 29 - "DeskStock.tsx"
Cohesion: 0.10
Nodes (32): Props, Heads(), sorted(), DeskProduct, isBack(), looseName(), Line, Book() (+24 more)

### Community 30 - "public.products"
Cohesion: 0.14
Nodes (21): categories_slug_idx, order_items_order_idx, products_active_idx, products_category_idx, products_slug_idx, promo_codes_code_idx, public.banners, public.categories (+13 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.13
Nodes (23): Grouped, groupOf(), groups, isAccessory(), Kind, kindOf(), onSale(), ownCategories() (+15 more)

### Community 32 - "api.ts"
Cohesion: 0.11
Nodes (37): zod, lastVisitDay(), body(), clean(), field, Limiter, messages, forgetCatalog() (+29 more)

### Community 33 - "astro"
Cohesion: 0.18
Nodes (11): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+3 more)

### Community 34 - "[slug].astro"
Cohesion: 0.08
Nodes (29): families, familyOf(), Fit, fitsList(), fitsText(), fitUnknown(), iphones, modelOf() (+21 more)

### Community 36 - "catalog.ts"
Cohesion: 0.10
Nodes (26): Props, fits, inStock, Props, sale, clock, Props, section (+18 more)

### Community 37 - "pendulum"
Cohesion: 0.21
Nodes (10): pendulum(), paint(), release(), run(), show(), step(), still(), tick() (+2 more)

### Community 38 - "20261224101238_stock_per_colour_and_size.sql"
Cohesion: 0.12
Nodes (13): public.settings, public.stock_alerts, public.end_sale(), public.staff_set_sale(), public.change_stock(), public.log_stock(), public.price_order(), public.product_stock (+5 more)

### Community 39 - "ApiError"
Cohesion: 0.17
Nodes (16): ApiError, encoder, endSession(), requireStaff(), refuse(), signingKey(), Staff, startSession() (+8 more)

### Community 40 - "DeskSettings.tsx"
Cohesion: 0.19
Nodes (17): Member, Failed(), terms(), Account(), Backups(), fetchOne(), count(), Details() (+9 more)

### Community 41 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.14
Nodes (15): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_change_password(), public.staff_customers() (+7 more)

### Community 42 - "Repair.tsx"
Cohesion: 0.15
Nodes (15): AuthConfig, submissionKey(), stored(), repairModels, repairs, visitTimes, Booked, key (+7 more)

### Community 43 - "Desk.tsx"
Cohesion: 0.14
Nodes (18): Again(), areas, Desk(), load(), out(), save(), start(), dock (+10 more)

### Community 44 - "store.test.ts"
Cohesion: 0.25
Nodes (6): busyShop(), order(), pool, raw(), rpc(), setStock()

### Community 45 - "public.price_order"
Cohesion: 0.29
Nodes (6): public.delivery_zones, public.order_receipt(), public.price_order(), public.public_history(), public.price_order(), public.staff_move_stock()

### Community 46 - "catalog.ts"
Cohesion: 0.16
Nodes (13): astro, help, clearPages(), complete(), example, getCatalog(), load(), photosFor() (+5 more)

### Community 47 - "terms.ts"
Cohesion: 0.70
Nodes (4): bagTerms(), productTerms(), repairTerms(), term()

### Community 48 - "TradeIn.tsx"
Cohesion: 0.16
Nodes (15): Repair(), key, label(), Next, TradeIn(), submit(), useCount(), batteries (+7 more)

### Community 50 - "supabase.ts"
Cohesion: 0.20
Nodes (11): env, RateLimiter, oldAddress(), saleIsOver(), call(), DbError, isConfigured(), rpcBytes() (+3 more)

### Community 51 - "requireStaff"
Cohesion: 0.25
Nodes (14): endpoint(), like(), openAndRecent(), searchWords(), work, Work, select(), selectAll() (+6 more)

### Community 52 - "public.staff_save_product"
Cohesion: 0.22
Nodes (4): public.export_shop(), public.export_shop(), public.staff_devices, staff_devices_admin_idx

### Community 53 - "Editor"
Cohesion: 0.12
Nodes (15): Editor(), add(), at(), choose(), leave(), sizePrice(), text(), flip() (+7 more)

### Community 54 - "Handoff"
Cohesion: 0.18
Nodes (11): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 5. What failed, and why, 6. Next step, Code, Decisions and design (+3 more)

### Community 55 - "Roadmap"
Cohesion: 0.22
Nodes (9): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+1 more)

### Community 56 - "desk-types.ts"
Cohesion: 0.14
Nodes (17): Alert, Booking, DeskCategory, DeskData, DeskZone, justMade, Message, Movement (+9 more)

### Community 57 - "launch.md"
Cohesion: 0.36
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "config/shop.ts"
Cohesion: 0.15
Nodes (14): columns, reach, { shop }, socials, whatsapp, ways, whatsapp, phoneLink() (+6 more)

### Community 60 - "money.ts"
Cohesion: 0.19
Nodes (16): linkOf(), json(), isAvailable(), isPreOwned(), choiceQuery(), groupName(), cents, lowestPrice() (+8 more)

### Community 61 - "FitsRow.astro"
Cohesion: 0.13
Nodes (19): markFits(), listeners, model, myPhone(), onPhone(), setPhone(), cards, first (+11 more)

### Community 63 - "Icon.astro"
Cohesion: 0.14
Nodes (11): here, lines, Props, whatsapp, words, Props, Props, points (+3 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 66 - "DeskSearch.tsx"
Cohesion: 0.18
Nodes (11): repairName(), nameOf(), statusName(), Group, places, Search(), key(), move() (+3 more)

### Community 67 - "Header.astro"
Cohesion: 0.18
Nodes (11): bagCount(), onBag(), linkFor(), counts, links, mine, nav, previous (+3 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.24
Nodes (8): b64(), files, jwt(), pushed, session(), telegram, users, view()

### Community 69 - "pendulums"
Cohesion: 0.12
Nodes (15): font, icon(), shot(), square(), Props, curves, logo, pendulums() (+7 more)

### Community 70 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 71 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 72 - "Buy"
Cohesion: 0.33
Nodes (4): Buy(), add(), choose(), showColor()

### Community 73 - "money"
Cohesion: 0.17
Nodes (12): Before(), in_(), Orders(), side(), PaneProps, Repairs(), side(), words() (+4 more)

### Community 74 - "Linking the shop with the money ledger"
Cohesion: 0.33
Nodes (6): Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8188`, `RFC-8291`, `RFC-8292` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 482 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `preact` connect `ui.tsx` to `DeskWork.tsx`, `package.json`, `Checkout.tsx`, `DeskProducts.tsx`, `Repair.tsx`, `DeskPrices.tsx`, `Finder.tsx`, `choice.ts`, `DeskAlerts.tsx`, `Account.tsx`, `DeskDashboard.tsx`, `DeskStock.tsx`, `astro`, `DeskSettings.tsx`, `Repair.tsx`, `Desk.tsx`, `TradeIn.tsx`, `DeskSearch.tsx`, `pendulums`, `Truck.tsx`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8188` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DeskWork.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1350806451612903 - nodes in this community are weakly interconnected._
- **Why does `How it works` connect `How it works` to `DeskWork.tsx`, `launch.md`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.10869565217391304 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `money` to `DeskWork.tsx`, `Checkout.tsx`, `ui.tsx`, `DeskProducts.tsx`, `Repair.tsx`, `DeskPrices.tsx`, `choice.ts`, `Account.tsx`, `DeskDashboard.tsx`, `shop/index.astro`, `DeskStock.tsx`, `pages/index.astro`, `[slug].astro`, `catalog.ts`, `DeskSettings.tsx`, `Repair.tsx`, `TradeIn.tsx`, `money.ts`, `FitsRow.astro`, `DeskSearch.tsx`, `Buy`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `Checkout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12643678160919541 - nodes in this community are weakly interconnected._