# Graph Report - iphone-world  (2026-12-24)

## Corpus Check
- 144 files · ~77,703 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .example 1, .webmanifest 1)

## Summary
- 947 nodes · 2366 edges · 52 communities (48 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f01a184b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- supabase.ts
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
- desk-types.ts
- DeskStock.tsx
- FitsRow.astro
- pages/index.astro
- Editor
- photos.ts
- [slug].astro
- fit.ts
- pendulum
- public.products
- TradeIn.tsx
- PhonePicker.astro
- 20261224055737_baseline.sql
- public.price_order
- send
- build-preview.mjs
- build-icons.mjs
- public.staff_login
- store.test.ts
- Desk
- public.order_items
- public.settings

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
10. `Checkout()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `submit()` --calls--> `SendError`  [EXTRACTED]
  src/islands/DeskProducts.tsx → src/client/send.ts
- `submit()` --calls--> `values()`  [EXTRACTED]
  src/islands/DeskSettings.tsx → src/islands/ui.tsx
- `submit()` --calls--> `values()`  [EXTRACTED]
  src/islands/DeskSettings.tsx → src/islands/ui.tsx
- `oldShopLink()` --indirect_call--> `groupOf()`  [INFERRED]
  src/lib/old-links.ts → src/lib/kind.ts

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`

## Communities (52 total, 4 thin omitted)

### Community 0 - "supabase.ts"
Cohesion: 0.05
Nodes (88): zod, ApiError, body(), endpoint(), field, json(), Limiter, messages (+80 more)

### Community 1 - "dependencies"
Cohesion: 0.15
Nodes (12): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+4 more)

### Community 2 - "bag.ts"
Cohesion: 0.08
Nodes (36): @supabase/auth-js, accessToken(), authClient(), AuthConfig, addToBag(), bagLines(), clearBag(), lineKey() (+28 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.13
Nodes (16): categories, extra(), phone(), product(), products, q(), repair, repairPrices (+8 more)

### Community 4 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 5 - "How it works"
Cohesion: 0.05
Nodes (34): Finding things, How it works, Motion, Notifications, Old links, Orders, Orders by WhatsApp, Pages and islands (+26 more)

### Community 6 - "Track.tsx"
Cohesion: 0.11
Nodes (23): orderSteps, repairModels, repairName(), repairs, RepairSlug, tradeInSteps, visitTimes, Promo (+15 more)

### Community 7 - "DeskProducts.tsx"
Cohesion: 0.23
Nodes (9): Go, blank, Categories(), Draft, edit(), Products(), Typed, typed() (+1 more)

### Community 8 - "api/find.ts"
Cohesion: 0.21
Nodes (11): filler, find(), meaning(), split(), answers(), Finder(), load(), submit() (+3 more)

### Community 9 - "money"
Cohesion: 0.12
Nodes (28): Buy(), pick(), showColor(), StockAlert(), Mark(), Login(), AddLine(), Cell() (+20 more)

### Community 10 - "package.json"
Cohesion: 0.12
Nodes (21): devDependencies, @astrojs/check@^0.9.12, cf@^1.4.0, pg@^8.23.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3, vitest@^5.1.2 (+13 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.12
Nodes (22): notifications_due_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference(), public.notifications, public.repair_bookings, public.repair_prices (+14 more)

### Community 12 - "ProductCard.astro"
Cohesion: 0.13
Nodes (20): Props, fits, Props, sale, clock, items, Props, saved() (+12 more)

### Community 13 - "Account.tsx"
Cohesion: 0.16
Nodes (14): SendError, statusText, Activity, Door(), flip(), submit(), explain(), kinds (+6 more)

### Community 14 - "Desk.tsx"
Cohesion: 0.16
Nodes (14): IconName, icons, areas, Area, fresh, nameOf(), runsLow(), Save (+6 more)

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
Cohesion: 0.05
Nodes (41): bagCount(), waiting, curves, columns, reach, { shop }, socials, whatsapp (+33 more)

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
Cohesion: 0.18
Nodes (14): repairSteps, Booking, closed, Order, Person, Trade, List(), nextStep (+6 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.09
Nodes (25): isPreOwned(), groupName(), GET(), accessories, animate(), apply(), made(), suits() (+17 more)

### Community 26 - "catalog.ts"
Cohesion: 0.14
Nodes (16): Catalogue, DeskData, Catalog, complete(), example, getCatalog(), load(), pageCache (+8 more)

### Community 28 - "desk-types.ts"
Cohesion: 0.13
Nodes (18): Props, Alert, DeskCategory, DeskProduct, DeskZone, Member, Message, Part (+10 more)

### Community 29 - "DeskStock.tsx"
Cohesion: 0.12
Nodes (18): Movement, Book(), download(), Move(), submit(), Reason, reasons, Stock() (+10 more)

### Community 30 - "FitsRow.astro"
Cohesion: 0.13
Nodes (20): markFits(), linkFor(), listeners, model, myPhone(), onPhone(), setPhone(), cards (+12 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.16
Nodes (13): Props, points, groupOf(), groups, ownCategories(), from(), pick(), rank() (+5 more)

### Community 32 - "Editor"
Cohesion: 0.20
Nodes (3): Editor(), submit(), text()

### Community 33 - "photos.ts"
Cohesion: 0.24
Nodes (7): byModel, LibraryPhoto, photoCredits(), small(), srcset(), ProductImage, photos

### Community 34 - "[slug].astro"
Cohesion: 0.14
Nodes (12): accessories, credits, facts, fit, fits, forIsland, gallery, group (+4 more)

### Community 36 - "fit.ts"
Cohesion: 0.23
Nodes (12): families, familyOf(), fitsList(), fitsText(), iphones, modelOf(), isAccessory(), moved (+4 more)

### Community 37 - "pendulum"
Cohesion: 0.21
Nodes (10): pendulum(), paint(), release(), run(), show(), step(), still(), tick() (+2 more)

### Community 38 - "public.products"
Cohesion: 0.23
Nodes (12): products_active_idx, products_slug_idx, public.products, public.stock_alerts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_move_stock() (+4 more)

### Community 39 - "TradeIn.tsx"
Cohesion: 0.20
Nodes (9): submissionKey(), stored(), key, Props, batteries, batteryFactor, Condition, conditions (+1 more)

### Community 40 - "PhonePicker.astro"
Cohesion: 0.15
Nodes (12): centre(), chosen, curves, families, forget, go, groups, models (+4 more)

### Community 41 - "20261224055737_baseline.sql"
Cohesion: 0.19
Nodes (13): categories_slug_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_category_idx, public.banners, public.categories, public.messages (+5 more)

### Community 42 - "public.price_order"
Cohesion: 0.24
Nodes (8): promo_codes_code_idx, public.delivery_zones, public.promo_codes, public.place_order(), public.price_order(), public.public_history(), public.place_order(), public.price_order()

### Community 43 - "send"
Cohesion: 0.24
Nodes (7): preact, send(), Ask(), submit(), Customer, Customers(), submit()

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

### Community 48 - "Desk"
Cohesion: 0.48
Nodes (6): Desk(), leave(), load(), out(), save(), readHash()

### Community 49 - "public.order_items"
Cohesion: 0.40
Nodes (5): order_items_order_idx, public.order_items, order_items_product_idx, public.staff_set_order_status(), public.staff_set_order_status()

### Community 50 - "public.settings"
Cohesion: 0.50
Nodes (3): public.settings, public.end_sale(), public.staff_set_sale()

## Knowledge Gaps
- **2 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 342 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getCatalog()` connect `catalog.ts` to `supabase.ts`, `api/find.ts`, `pages/index.astro`, `shop/index.astro`, `pages/index.astro`, `[slug].astro`, `fit.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05403447776329132 - nodes in this community are weakly interconnected._
- **Why does `preact` connect `send` to `dependencies`, `bag.ts`, `Track.tsx`, `DeskProducts.tsx`, `api/find.ts`, `money`, `package.json`, `Account.tsx`, `Desk.tsx`, `DeskWork.tsx`, `desk-types.ts`, `DeskStock.tsx`, `TradeIn.tsx`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `bag.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07801418439716312 - nodes in this community are weakly interconnected._
- **Why does `Catalogue` connect `catalog.ts` to `How it works`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.13157894736842105 - nodes in this community are weakly interconnected._