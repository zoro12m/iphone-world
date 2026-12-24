# Graph Report - iphone-world  (2026-12-24)

## Corpus Check
- 145 files · ~79,699 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 5, .example 1, .webmanifest 1)

## Summary
- 959 nodes · 2380 edges · 60 communities (56 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8ddf9898`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- staff.ts
- dependencies
- bag.ts
- build-sample.mjs
- scripts
- How it works
- Track.tsx
- DeskProducts.tsx
- api/find.ts
- money
- package.json
- 20261224055924_checkout_repairs_trade_ins.sql
- ProductCard.astro
- Account.tsx
- Desk.tsx
- @playwright/test
- compilerOptions
- helpers.ts
- pages/index.astro
- build-preview.mjs
- wave
- iPhone World: notes for the developer
- db-local.sh
- DeskWork.tsx
- shop/index.astro
- catalog.ts
- TradeIn.tsx
- DeskStock.tsx
- api.ts
- pages/index.astro
- Editor
- photos.ts
- [slug].astro
- fit.ts
- pendulum
- public.products
- rpc
- Header.astro
- 20261224055737_baseline.sql
- public.price_order
- Note
- build-preview.mjs
- build-icons.mjs
- public.staff_login
- store.test.ts
- desk.ts
- public.order_items
- public.settings
- stock.ts
- middleware.ts
- Handoff
- Roadmap
- ui.tsx
- launch.md
- Putting it online
- repair.astro

## God Nodes (most connected - your core abstractions)
1. `Note()` - 41 edges
2. `money()` - 39 edges
3. `useSubmit()` - 34 edges
4. `send()` - 27 edges
5. `rpc()` - 26 edges
6. `values()` - 25 edges
7. `ApiError` - 24 edges
8. `body()` - 24 edges
9. `Field()` - 24 edges
10. `SendError` - 21 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `submit()` --calls--> `SendError`  [EXTRACTED]
  src/islands/DeskProducts.tsx → src/client/send.ts
- `Desk()` --indirect_call--> `runsLow()`  [INFERRED]
  src/islands/Desk.tsx → src/islands/desk-types.ts
- `others` --calls--> `isAvailable()`  [EXTRACTED]
  src/pages/shop/[slug].astro → src/lib/catalog.ts
- `oldShopLink()` --indirect_call--> `groupOf()`  [INFERRED]
  src/lib/old-links.ts → src/lib/kind.ts

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`

## Communities (60 total, 4 thin omitted)

### Community 0 - "staff.ts"
Cohesion: 0.15
Nodes (19): ApiError, encoder, endSession(), fromBase64(), requireOwner(), requireStaff(), refuse(), signingKey() (+11 more)

### Community 1 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+3 more)

### Community 2 - "bag.ts"
Cohesion: 0.09
Nodes (30): AuthConfig, addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag() (+22 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.13
Nodes (16): categories, extra(), phone(), product(), products, q(), repair, repairPrices (+8 more)

### Community 4 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 5 - "How it works"
Cohesion: 0.12
Nodes (16): Catalogue, Finding things, How it works, Motion, Notifications, Old links, Orders, Orders by WhatsApp (+8 more)

### Community 6 - "Track.tsx"
Cohesion: 0.13
Nodes (21): orderSteps, repairModels, repairName(), repairs, RepairSlug, repairSteps, statusText, tradeInSteps (+13 more)

### Community 7 - "DeskProducts.tsx"
Cohesion: 0.23
Nodes (9): blank, Categories(), Draft, edit(), Products(), shrink(), Typed, typed() (+1 more)

### Community 8 - "api/find.ts"
Cohesion: 0.23
Nodes (10): filler, find(), meaning(), split(), answers(), Finder(), load(), submit() (+2 more)

### Community 9 - "money"
Cohesion: 0.12
Nodes (26): Member, Part, submit(), AddLine(), Cell(), blur(), num(), Prices() (+18 more)

### Community 10 - "package.json"
Cohesion: 0.12
Nodes (21): devDependencies, @astrojs/check@^0.9.12, cf@^1.4.0, pg@^8.23.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3, vitest@^5.1.2 (+13 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.12
Nodes (22): notifications_due_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference(), public.notifications, public.repair_bookings, public.repair_prices (+14 more)

### Community 12 - "ProductCard.astro"
Cohesion: 0.17
Nodes (13): fits, Props, sale, clock, items, Props, saved(), section (+5 more)

### Community 13 - "Account.tsx"
Cohesion: 0.14
Nodes (19): @supabase/auth-js, accessToken(), authClient(), SendError, Account(), Activity, Door(), flip() (+11 more)

### Community 14 - "Desk.tsx"
Cohesion: 0.11
Nodes (24): areas, readHash(), Alert, Area, closed, Customer, DeskCategory, DeskData (+16 more)

### Community 15 - "@playwright/test"
Cohesion: 0.50
Nodes (3): @playwright/test@^1.66.1, launchOptions, @playwright/test

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.19
Nodes (12): @axe-core/playwright@^4.14.1, @axe-core/playwright, addPhone(), choose(), fillCheckout(), owner, phoneNumber(), signIn() (+4 more)

### Community 19 - "pages/index.astro"
Cohesion: 0.06
Nodes (31): waiting, curves, columns, reach, { shop }, socials, whatsapp, here (+23 more)

### Community 20 - "build-preview.mjs"
Cohesion: 0.27
Nodes (7): b64(), files, jwt(), session(), telegram, users, view()

### Community 21 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 22 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "DeskWork.tsx"
Cohesion: 0.22
Nodes (13): Booking, Order, Person, Trade, List(), nextStep, OrderNote(), Orders() (+5 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.11
Nodes (17): accessories, asked, fits, grid, inStock, items, max, moved (+9 more)

### Community 26 - "catalog.ts"
Cohesion: 0.17
Nodes (15): astro, Props, Catalog, complete(), example, getCatalog(), load(), pageCache (+7 more)

### Community 28 - "TradeIn.tsx"
Cohesion: 0.15
Nodes (14): preact, Buy(), pick(), Props, showColor(), StockAlert(), DeskProduct, key (+6 more)

### Community 29 - "DeskStock.tsx"
Cohesion: 0.17
Nodes (14): Movement, nameOf(), Book(), download(), Move(), Reason, reasons, Stock() (+6 more)

### Community 30 - "api.ts"
Cohesion: 0.18
Nodes (19): zod, body(), endpoint(), field, Limiter, messages, forgetCatalog(), insert() (+11 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.15
Nodes (17): Props, Grouped, groupOf(), groups, isPhone(), Kind, kindOf(), ownCategories() (+9 more)

### Community 32 - "Editor"
Cohesion: 0.18
Nodes (4): Editor(), add(), submit(), text()

### Community 33 - "photos.ts"
Cohesion: 0.16
Nodes (15): json(), isPreOwned(), groupName(), lowestPrice(), priceLabel(), byModel, LibraryPhoto, photoCredits() (+7 more)

### Community 34 - "[slug].astro"
Cohesion: 0.13
Nodes (13): accessories, credits, facts, fit, fits, forIsland, gallery, group (+5 more)

### Community 36 - "fit.ts"
Cohesion: 0.14
Nodes (21): cards, first, perModel, places, Props, rank(), ranked, row (+13 more)

### Community 37 - "pendulum"
Cohesion: 0.21
Nodes (10): pendulum(), paint(), release(), run(), show(), step(), still(), tick() (+2 more)

### Community 38 - "public.products"
Cohesion: 0.23
Nodes (12): products_active_idx, products_slug_idx, public.products, public.stock_alerts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_move_stock() (+4 more)

### Community 39 - "rpc"
Cohesion: 0.14
Nodes (19): deliverNotifications(), Notification, notifySoon(), customerId(), rpc(), batteries, batteryFactor, Condition (+11 more)

### Community 40 - "Header.astro"
Cohesion: 0.07
Nodes (33): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), setPhone() (+25 more)

### Community 41 - "20261224055737_baseline.sql"
Cohesion: 0.19
Nodes (13): categories_slug_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_category_idx, public.banners, public.categories, public.messages (+5 more)

### Community 42 - "public.price_order"
Cohesion: 0.24
Nodes (8): promo_codes_code_idx, public.delivery_zones, public.promo_codes, public.place_order(), public.price_order(), public.public_history(), public.place_order(), public.price_order()

### Community 43 - "Note"
Cohesion: 0.22
Nodes (13): send(), Ask(), submit(), Desk(), leave(), load(), out(), save() (+5 more)

### Community 44 - "build-preview.mjs"
Cohesion: 0.20
Nodes (5): names, out, pages, sample, server

### Community 45 - "build-icons.mjs"
Cohesion: 0.33
Nodes (6): font, icon(), shot(), square(), Props, logo

### Community 46 - "public.staff_login"
Cohesion: 0.31
Nodes (6): public.admins, public.staff_login(), public.staff_login_attempts, public.staff_change_password(), public.staff_login(), public.staff_save_account()

### Community 47 - "store.test.ts"
Cohesion: 0.29
Nodes (3): pool, raw(), rpc()

### Community 48 - "desk.ts"
Cohesion: 0.18
Nodes (19): call(), DbError, headers(), isConfigured(), remove(), update(), uploadPhoto(), upsert() (+11 more)

### Community 49 - "public.order_items"
Cohesion: 0.40
Nodes (5): order_items_order_idx, public.order_items, order_items_product_idx, public.staff_set_order_status(), public.staff_set_order_status()

### Community 50 - "public.settings"
Cohesion: 0.50
Nodes (3): public.settings, public.end_sale(), public.staff_set_sale()

### Community 52 - "stock.ts"
Cohesion: 0.32
Nodes (11): like(), openAndRecent(), searchWords(), work, Work, select(), GET, GET (+3 more)

### Community 53 - "middleware.ts"
Cohesion: 0.22
Nodes (8): clearPages(), env, RateLimiter, oldAddress(), saleIsOver(), endSale(), onRequest, POST

### Community 54 - "Handoff"
Cohesion: 0.18
Nodes (11): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 5. What failed, and why, 6. Next step, Code, Decisions and design (+3 more)

### Community 55 - "Roadmap"
Cohesion: 0.22
Nodes (9): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+1 more)

### Community 56 - "ui.tsx"
Cohesion: 0.31
Nodes (6): IconName, icons, errorOf, FieldProps, FormState, fullNumber()

### Community 57 - "launch.md"
Cohesion: 0.32
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.29
Nodes (7): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, Putting it online

### Community 59 - "repair.astro"
Cohesion: 0.38
Nodes (3): Props, publicAuth(), steps

## Knowledge Gaps
- **2 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 350 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getCatalog()` connect `catalog.ts` to `How it works`, `shop/index.astro`, `api.ts`, `pages/index.astro`, `photos.ts`, `[slug].astro`, `fit.ts`, `rpc`, `desk.ts`, `middleware.ts`, `repair.astro`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `bag.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08536585365853659 - nodes in this community are weakly interconnected._
- **Why does `Catalogue` connect `How it works` to `catalog.ts`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.13157894736842105 - nodes in this community are weakly interconnected._
- **Why does `How it works` connect `How it works` to `launch.md`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `How it works` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._