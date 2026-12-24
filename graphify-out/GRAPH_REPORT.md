# Graph Report - iphone-world  (2026-12-24)

## Corpus Check
- 171 files · ~127,824 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 5, .example 1, .webmanifest 1)

## Summary
- 1285 nodes · 3517 edges · 67 communities (63 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 31 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bb77ef1f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- desk-types.ts
- dependencies
- Checkout.tsx
- build-sample.mjs
- scripts
- How it works
- Note
- DeskProducts.tsx
- Repair.tsx
- public.orders
- package.json
- 20261224055924_checkout_repairs_trade_ins.sql
- Hero.astro
- desk-types.ts
- Guide.tsx
- edges.spec.ts
- compilerOptions
- helpers.ts
- Page.astro
- build-preview.mjs
- Account.tsx
- iPhone World: notes for the developer
- db-local.sh
- config/shop.ts
- shop/index.astro
- lib/shop.ts
- TradeIn.tsx
- DeskStock.tsx
- public.products
- pages/index.astro
- staff.ts
- catalog.ts
- [slug].astro
- FitsRow.astro
- pendulum
- 20261224060054_staff_accounts_stock_and_sales.sql
- api.ts
- Header.astro
- public.staff_login
- DeskDashboard.tsx
- Desk.tsx
- build-preview.mjs
- build-icons.mjs
- Finder.tsx
- store.test.ts
- terms.ts
- PhonePicker.astro
- desk.ts
- requireStaff
- public.staff_save_product
- client/count.ts
- Handoff
- Roadmap
- submissionKey
- launch.md
- Putting it online
- fit.ts
- photos.ts
- Checkout
- notify.ts
- Truck.tsx
- early.ts
- desk.spec.ts
- Buy

## God Nodes (most connected - your core abstractions)
1. `money()` - 58 edges
2. `Note()` - 45 edges
3. `useSubmit()` - 40 edges
4. `send()` - 32 edges
5. `Desk()` - 30 edges
6. `body()` - 29 edges
7. `rpc()` - 29 edges
8. `Checkout()` - 29 edges
9. `public.products` - 29 edges
10. `Field()` - 28 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Staff desk` --references--> `go()`  [INFERRED]
  docs/how-it-works.md → src/islands/Desk.tsx
- `Staff desk` --references--> `ask()`  [INFERRED]
  docs/how-it-works.md → src/islands/desk-parts.tsx
- `Staff desk` --references--> `attempt()`  [INFERRED]
  docs/how-it-works.md → src/islands/desk-parts.tsx

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`

## Communities (67 total, 4 thin omitted)

### Community 0 - "desk-types.ts"
Cohesion: 0.09
Nodes (41): send(), submit(), leave(), answer(), clock(), dayName(), dayOf(), Empty() (+33 more)

### Community 1 - "dependencies"
Cohesion: 0.20
Nodes (10): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, zod@^4.6.7, @astrojs/cloudflare (+2 more)

### Community 2 - "Checkout.tsx"
Cohesion: 0.15
Nodes (19): AuthConfig, addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag() (+11 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 5 - "How it works"
Cohesion: 0.10
Nodes (20): Catalogue, Counts, Filters and links, Finding things, How it works, Motion, Notifications, Old links (+12 more)

### Community 6 - "Note"
Cohesion: 0.11
Nodes (42): Staff desk, Door(), Ask(), StockAlert(), ask(), attempt(), say(), sure() (+34 more)

### Community 7 - "DeskProducts.tsx"
Cohesion: 0.08
Nodes (22): SendError, Sort, sorted(), unsaved, blank, Draft, earns(), edit() (+14 more)

### Community 8 - "Repair.tsx"
Cohesion: 0.09
Nodes (29): preact, IconName, icons, orderSteps, repairModels, repairName(), repairs, RepairSlug (+21 more)

### Community 9 - "public.orders"
Cohesion: 0.10
Nodes (21): order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, public.order_items, public.orders, order_items_product_idx, orders_idempotency_idx (+13 more)

### Community 10 - "package.json"
Cohesion: 0.13
Nodes (19): devDependencies, @astrojs/check@^0.9.12, cf@^1.4.0, pg@^8.23.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3, engines (+11 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.11
Nodes (23): notifications_due_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference(), public.notifications, public.repair_bookings, public.repair_prices (+15 more)

### Community 12 - "Hero.astro"
Cohesion: 0.13
Nodes (17): curves, here, lines, Props, whatsapp, words, clock, items (+9 more)

### Community 13 - "desk-types.ts"
Cohesion: 0.11
Nodes (21): Alert, Booking, DeskCategory, DeskData, DeskZone, Member, Message, Notice (+13 more)

### Community 14 - "Guide.tsx"
Cohesion: 0.10
Nodes (32): vitest@^5.1.2, vitest, Next, anything, Choice, choiceQuery(), choicesOf(), Match (+24 more)

### Community 15 - "edges.spec.ts"
Cohesion: 0.22
Nodes (4): @playwright/test@^1.66.1, launchOptions, @playwright/test, bag

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.21
Nodes (13): addPhone(), addToBag(), asOwner(), cards(), choose(), fillCheckout(), newProduct(), owner (+5 more)

### Community 19 - "Page.astro"
Cohesion: 0.17
Nodes (4): help, canonical, Props, share

### Community 20 - "build-preview.mjs"
Cohesion: 0.27
Nodes (7): b64(), files, jwt(), session(), telegram, users, view()

### Community 21 - "Account.tsx"
Cohesion: 0.12
Nodes (22): @supabase/auth-js@^2.121.0, @supabase/auth-js, accessToken(), authClient(), ease(), Side, wave(), draw() (+14 more)

### Community 22 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "config/shop.ts"
Cohesion: 0.17
Nodes (11): columns, reach, { shop }, socials, whatsapp, ways, whatsapp, phoneLink() (+3 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.07
Nodes (38): markFits(), madeFor(), suits(), unpack(), accessories, animate(), change(), apply() (+30 more)

### Community 26 - "lib/shop.ts"
Cohesion: 0.18
Nodes (14): clearPages(), forgetCatalog(), oldAddress(), forgetShop(), getShop(), readSettings(), saleIsOver(), SettingRow (+6 more)

### Community 28 - "TradeIn.tsx"
Cohesion: 0.18
Nodes (13): onPhone(), key, label(), Props, TradeIn(), batteries, batteryFactor, brokenValue() (+5 more)

### Community 29 - "DeskStock.tsx"
Cohesion: 0.09
Nodes (36): Props, Heads(), DeskProduct, looseName(), Movement, nameOf(), choicesOf(), keyOf() (+28 more)

### Community 30 - "public.products"
Cohesion: 0.10
Nodes (24): categories_slug_idx, products_active_idx, products_category_idx, products_slug_idx, promo_codes_code_idx, public.banners, public.categories, public.delivery_zones (+16 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.11
Nodes (23): Props, Props, points, Grouped, groupOf(), groups, isAccessory(), isPhone() (+15 more)

### Community 32 - "staff.ts"
Cohesion: 0.13
Nodes (19): ApiError, encoder, endSession(), fromBase64(), refuse(), signingKey(), Staff, startSession() (+11 more)

### Community 33 - "catalog.ts"
Cohesion: 0.19
Nodes (14): astro, Catalog, complete(), example, getCatalog(), load(), photosFor(), count() (+6 more)

### Community 34 - "[slug].astro"
Cohesion: 0.07
Nodes (38): fits, inStock, Props, sale, toFinish(), lacks(), conditionLabel(), isPreOwned() (+30 more)

### Community 36 - "FitsRow.astro"
Cohesion: 0.24
Nodes (9): cards, first, perModel, places, Props, rank(), ranked, row (+1 more)

### Community 37 - "pendulum"
Cohesion: 0.21
Nodes (10): pendulum(), paint(), release(), run(), show(), step(), still(), tick() (+2 more)

### Community 38 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.14
Nodes (15): products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_customers(), public.staff_move_stock(), public.staff_sales(), public.stock_movements, stock_movements_created_idx (+7 more)

### Community 39 - "api.ts"
Cohesion: 0.12
Nodes (34): zod, lastVisitDay(), body(), clean(), endpoint(), field, json(), Limiter (+26 more)

### Community 40 - "Header.astro"
Cohesion: 0.15
Nodes (14): bagCount(), linkFor(), listeners, model, myPhone(), counts, links, mine (+6 more)

### Community 41 - "public.staff_login"
Cohesion: 0.31
Nodes (6): public.admins, public.staff_login(), public.staff_login_attempts, public.staff_change_password(), public.staff_login(), public.staff_save_account()

### Community 42 - "DeskDashboard.tsx"
Cohesion: 0.14
Nodes (21): fresh, isBack(), Sales, Bars(), Change(), count(), Dashboard(), Failed() (+13 more)

### Community 43 - "Desk.tsx"
Cohesion: 0.10
Nodes (25): Again(), areas, Desk(), load(), out(), save(), start(), dock (+17 more)

### Community 44 - "build-preview.mjs"
Cohesion: 0.15
Nodes (5): names, out, pages, sample, server

### Community 45 - "build-icons.mjs"
Cohesion: 0.33
Nodes (6): font, icon(), shot(), square(), Props, logo

### Community 46 - "Finder.tsx"
Cohesion: 0.24
Nodes (10): filler, find(), meaning(), split(), answers(), Finder(), load(), submit() (+2 more)

### Community 47 - "store.test.ts"
Cohesion: 0.22
Nodes (3): pool, raw(), rpc()

### Community 48 - "terms.ts"
Cohesion: 0.21
Nodes (9): Props, Props, publicAuth(), bagTerms(), productTerms(), repairTerms(), Term, term() (+1 more)

### Community 49 - "PhonePicker.astro"
Cohesion: 0.15
Nodes (12): centre(), chosen, curves, families, forget, go, groups, models (+4 more)

### Community 50 - "desk.ts"
Cohesion: 0.19
Nodes (19): requireOwner(), call(), DbError, insert(), isConfigured(), remove(), update(), uploadPhoto() (+11 more)

### Community 51 - "requireStaff"
Cohesion: 0.26
Nodes (15): like(), openAndRecent(), searchWords(), work, Work, requireStaff(), select(), selectAll() (+7 more)

### Community 52 - "public.staff_save_product"
Cohesion: 0.17
Nodes (3): public.stock_alerts, public.staff_save_product(), public.staff_save_product()

### Community 53 - "client/count.ts"
Cohesion: 0.53
Nodes (5): count(), countOnce(), countSearch(), Event, watchChat()

### Community 54 - "Handoff"
Cohesion: 0.18
Nodes (11): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 5. What failed, and why, 6. Next step, Code, Decisions and design (+3 more)

### Community 55 - "Roadmap"
Cohesion: 0.22
Nodes (9): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+1 more)

### Community 57 - "launch.md"
Cohesion: 0.32
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.29
Nodes (7): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, Putting it online

### Community 59 - "fit.ts"
Cohesion: 0.20
Nodes (12): setPhone(), amounts, Guide(), Packed, pageCache, families, familyOf(), Fit (+4 more)

### Community 60 - "photos.ts"
Cohesion: 0.18
Nodes (11): fitsList(), small(), srcset(), byModel, LibraryPhoto, photoCredits(), ProductImage, extras (+3 more)

### Community 61 - "Checkout"
Cohesion: 0.19
Nodes (12): Checkout(), answerFor(), isAsked(), refresh(), submit(), unitOf(), linkOf(), nameOf() (+4 more)

### Community 62 - "notify.ts"
Cohesion: 0.21
Nodes (7): env, RateLimiter, deliverNotifications(), Notification, parts, whatsapp, scheduled()

### Community 63 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "desk.spec.ts"
Cohesion: 0.21
Nodes (7): @axe-core/playwright@^4.14.1, @axe-core/playwright, headers(), signIn(), pages, areas, show()

### Community 66 - "Buy"
Cohesion: 0.33
Nodes (4): Buy(), add(), choose(), showColor()

## Knowledge Gaps
- **2 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 450 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `How it works` connect `How it works` to `Note`, `launch.md`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Desk()` (e.g. with `go()` and `runsLow()`) actually correct?**
  _`Desk()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `desk-types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0889894419306184 - nodes in this community are weakly interconnected._
- **Why does `preact` connect `Repair.tsx` to `desk-types.ts`, `dependencies`, `Checkout.tsx`, `Note`, `DeskProducts.tsx`, `package.json`, `Account.tsx`, `TradeIn.tsx`, `DeskStock.tsx`, `DeskDashboard.tsx`, `Desk.tsx`, `Finder.tsx`, `fit.ts`, `Truck.tsx`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `desk-types.ts` to `Checkout.tsx`, `Note`, `DeskProducts.tsx`, `Repair.tsx`, `Guide.tsx`, `Account.tsx`, `shop/index.astro`, `TradeIn.tsx`, `DeskStock.tsx`, `pages/index.astro`, `[slug].astro`, `DeskDashboard.tsx`, `Desk.tsx`, `fit.ts`, `photos.ts`, `Checkout`, `Buy`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._