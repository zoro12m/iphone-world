# Graph Report - iphone-world  (2026-12-24)

## Corpus Check
- 148 files · ~88,928 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 5, .example 1, .webmanifest 1)

## Summary
- 1017 nodes · 2556 edges · 60 communities (55 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1705e55b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- desk-types.ts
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
- DeskDashboard.tsx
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
- Note
- DeskStock.tsx
- 20261224101238_stock_per_colour_and_size.sql
- pages/index.astro
- Editor
- photos.ts
- [slug].astro
- fit.ts
- pendulum
- public.products
- desk.ts
- Header.astro
- 20261224055737_baseline.sql
- public.price_order
- Note
- build-preview.mjs
- build-icons.mjs
- public.staff_login
- store.test.ts
- money.ts
- pieces.ts
- public.settings
- public.staff_save_product
- Buy.tsx
- Handoff
- Roadmap
- ui.tsx
- launch.md
- Putting it online
- Piece

## God Nodes (most connected - your core abstractions)
1. `Note()` - 41 edges
2. `money()` - 39 edges
3. `useSubmit()` - 34 edges
4. `send()` - 27 edges
5. `rpc()` - 26 edges
6. `public.products` - 26 edges
7. `values()` - 25 edges
8. `ApiError` - 24 edges
9. `Field()` - 24 edges
10. `body()` - 24 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `submit()` --calls--> `SendError`  [EXTRACTED]
  src/islands/DeskProducts.tsx → src/client/send.ts
- `submit()` --calls--> `SendError`  [EXTRACTED]
  src/islands/DeskStock.tsx → src/client/send.ts
- `Dashboard()` --indirect_call--> `runsLow()`  [INFERRED]
  src/islands/DeskDashboard.tsx → src/islands/desk-types.ts
- `Repairs()` --indirect_call--> `repairName()`  [INFERRED]
  src/islands/DeskWork.tsx → src/config/services.ts

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`

## Communities (60 total, 5 thin omitted)

### Community 0 - "desk-types.ts"
Cohesion: 0.16
Nodes (14): Alert, Booking, closed, Customer, DeskCategory, DeskZone, Member, Message (+6 more)

### Community 1 - "dependencies"
Cohesion: 0.15
Nodes (12): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+4 more)

### Community 2 - "bag.ts"
Cohesion: 0.06
Nodes (39): @supabase/auth-js, accessToken(), authClient(), AuthConfig, addToBag(), bagLines(), clearBag(), lineKey() (+31 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.13
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 5 - "How it works"
Cohesion: 0.12
Nodes (16): Catalogue, Finding things, How it works, Motion, Notifications, Old links, Orders, Orders by WhatsApp (+8 more)

### Community 6 - "Track.tsx"
Cohesion: 0.15
Nodes (14): repairModels, repairName(), repairs, RepairSlug, repairSteps, tradeInSteps, visitTimes, Booked (+6 more)

### Community 7 - "DeskProducts.tsx"
Cohesion: 0.18
Nodes (12): runsLow(), blank, Categories(), Draft, edit(), add(), Line, Products() (+4 more)

### Community 8 - "api/find.ts"
Cohesion: 0.23
Nodes (10): filler, find(), meaning(), split(), answers(), Finder(), load(), submit() (+2 more)

### Community 9 - "money"
Cohesion: 0.18
Nodes (14): AddLine(), Cell(), blur(), num(), Prices(), Promos(), submit(), SaleTime() (+6 more)

### Community 10 - "package.json"
Cohesion: 0.12
Nodes (21): devDependencies, @astrojs/check@^0.9.12, cf@^1.4.0, pg@^8.23.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3, vitest@^5.1.2 (+13 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.12
Nodes (22): notifications_due_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference(), public.notifications, public.repair_bookings, public.repair_prices (+14 more)

### Community 12 - "ProductCard.astro"
Cohesion: 0.16
Nodes (14): fits, inStock, Props, sale, clock, items, Props, saved() (+6 more)

### Community 13 - "Account.tsx"
Cohesion: 0.18
Nodes (13): SendError, statusText, Account(), Activity, Door(), flip(), submit(), explain() (+5 more)

### Community 14 - "DeskDashboard.tsx"
Cohesion: 0.17
Nodes (13): Area, fresh, Go, isBack(), Part, Sales, Bars(), Change() (+5 more)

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
Nodes (38): waiting, curves, columns, reach, { shop }, socials, whatsapp, here (+30 more)

### Community 20 - "build-preview.mjs"
Cohesion: 0.24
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
Cohesion: 0.21
Nodes (14): orderSteps, terms(), Book(), List(), Messages(), nextStep, Orders(), delivery() (+6 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.11
Nodes (17): accessories, asked, fits, grid, inStock, items, max, moved (+9 more)

### Community 26 - "catalog.ts"
Cohesion: 0.22
Nodes (13): DeskData, Props, Catalog, complete(), example, load(), pageCache, photosFor() (+5 more)

### Community 28 - "Note"
Cohesion: 0.19
Nodes (20): Ask(), StockAlert(), Account(), submit(), Details(), submit(), Password(), Settings() (+12 more)

### Community 29 - "DeskStock.tsx"
Cohesion: 0.15
Nodes (15): looseName(), Movement, keyOf(), Move(), submit(), Reason, reasons, views (+7 more)

### Community 30 - "20261224101238_stock_per_colour_and_size.sql"
Cohesion: 0.22
Nodes (6): public.change_stock(), public.log_stock(), public.price_order(), public.product_stock, public.staff_move_stock(), stock_movements_key_idx

### Community 31 - "pages/index.astro"
Cohesion: 0.15
Nodes (17): Props, Grouped, groupOf(), groups, isPhone(), Kind, kindOf(), ownCategories() (+9 more)

### Community 32 - "Editor"
Cohesion: 0.17
Nodes (4): Editor(), submit(), text(), count()

### Community 33 - "photos.ts"
Cohesion: 0.24
Nodes (7): byModel, LibraryPhoto, photoCredits(), small(), srcset(), ProductImage, photos

### Community 34 - "[slug].astro"
Cohesion: 0.13
Nodes (13): accessories, credits, facts, fit, fits, forIsland, gallery, group (+5 more)

### Community 36 - "fit.ts"
Cohesion: 0.14
Nodes (20): cards, first, perModel, places, Props, rank(), ranked, row (+12 more)

### Community 37 - "pendulum"
Cohesion: 0.21
Nodes (10): pendulum(), paint(), release(), run(), show(), step(), still(), tick() (+2 more)

### Community 38 - "public.products"
Cohesion: 0.25
Nodes (11): public.products, public.staff_set_order_status(), products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_move_stock(), public.staff_sales(), public.staff_set_order_status() (+3 more)

### Community 39 - "desk.ts"
Cohesion: 0.05
Nodes (93): zod, ApiError, body(), endpoint(), field, Limiter, messages, clearPages() (+85 more)

### Community 40 - "Header.astro"
Cohesion: 0.07
Nodes (33): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), setPhone() (+25 more)

### Community 41 - "20261224055737_baseline.sql"
Cohesion: 0.11
Nodes (24): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+16 more)

### Community 42 - "public.price_order"
Cohesion: 0.39
Nodes (4): public.delivery_zones, public.price_order(), public.public_history(), public.price_order()

### Community 43 - "Note"
Cohesion: 0.19
Nodes (15): preact, send(), submit(), areas, Desk(), leave(), load(), out() (+7 more)

### Community 44 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 45 - "build-icons.mjs"
Cohesion: 0.33
Nodes (6): font, icon(), shot(), square(), Props, logo

### Community 46 - "public.staff_login"
Cohesion: 0.31
Nodes (6): public.admins, public.staff_login(), public.staff_login_attempts, public.staff_change_password(), public.staff_login(), public.staff_save_account()

### Community 47 - "store.test.ts"
Cohesion: 0.25
Nodes (3): pool, raw(), rpc()

### Community 48 - "money.ts"
Cohesion: 0.25
Nodes (12): json(), isAvailable(), isPreOwned(), groupName(), cents, lowestPrice(), priceLabel(), whole (+4 more)

### Community 49 - "pieces.ts"
Cohesion: 0.30
Nodes (8): nameOf(), download(), Stock(), Shelf(), listed(), orNone(), same(), unlisted()

### Community 50 - "public.settings"
Cohesion: 0.50
Nodes (3): public.settings, public.end_sale(), public.staff_set_sale()

### Community 53 - "Buy.tsx"
Cohesion: 0.32
Nodes (3): Buy(), pick(), showColor()

### Community 54 - "Handoff"
Cohesion: 0.18
Nodes (11): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 5. What failed, and why, 6. Next step, Code, Decisions and design (+3 more)

### Community 55 - "Roadmap"
Cohesion: 0.22
Nodes (9): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+1 more)

### Community 56 - "ui.tsx"
Cohesion: 0.38
Nodes (5): chat(), errorOf, FieldProps, FormState, fullNumber()

### Community 57 - "launch.md"
Cohesion: 0.32
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.29
Nodes (7): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, Putting it online

### Community 59 - "Piece"
Cohesion: 0.60
Nodes (5): Props, DeskProduct, Range, Color, Piece

## Knowledge Gaps
- **2 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 377 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getCatalog()` connect `desk.ts` to `bag.ts`, `How it works`, `pages/index.astro`, `shop/index.astro`, `catalog.ts`, `pages/index.astro`, `[slug].astro`, `fit.ts`, `money.ts`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `bag.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06168831168831169 - nodes in this community are weakly interconnected._
- **Why does `How it works` connect `How it works` to `launch.md`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.12554112554112554 - nodes in this community are weakly interconnected._
- **Why does `Catalogue` connect `How it works` to `desk.ts`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Should `How it works` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._