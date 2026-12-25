# Graph Report - iphone-world  (2026-12-25)

## Corpus Check
- 179 files · ~139,326 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 5, .example 1, .webmanifest 1)

## Summary
- 1360 nodes · 3716 edges · 67 communities (63 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 33 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d3737fea`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- desk-types.ts
- package.json
- Checkout.tsx
- build-sample.mjs
- scripts
- How it works
- Note
- DeskProducts.tsx
- Repair.tsx
- 20261224115259_money_fit_and_visits.sql
- lib/backup.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- ui.tsx
- Finder.tsx
- choice.ts
- desk.spec.ts
- compilerOptions
- helpers.ts
- config/shop.ts
- supabase.ts
- Account.tsx
- iPhone World: notes for the developer
- db-local.sh
- public.notifications
- shop/index.astro
- Hero.astro
- backup.test.ts
- DeskStock.tsx
- 20261224055737_baseline.sql
- pages/index.astro
- ApiError
- astro
- [slug].astro
- catalog.ts
- pendulum
- 20261224060054_staff_accounts_stock_and_sales.sql
- @playwright/test
- toShop
- public.staff_login
- DeskDashboard.tsx
- Desk.tsx
- store.test.ts
- public.price_order
- getShop
- rpc
- Store
- middleware.ts
- requireStaff
- public.staff_save_product
- Editor
- Handoff
- Roadmap
- fit.ts
- launch.md
- Putting it online
- choose.astro
- Header.astro
- Page.astro
- early.ts
- ref_node_fs
- build-preview.mjs
- gateway.mjs
- pendulums
- money

## God Nodes (most connected - your core abstractions)
1. `money()` - 58 edges
2. `Note()` - 46 edges
3. `useSubmit()` - 41 edges
4. `send()` - 34 edges
5. `body()` - 31 edges
6. `Desk()` - 30 edges
7. `Checkout()` - 29 edges
8. `rpc()` - 29 edges
9. `Editor()` - 29 edges
10. `public.products` - 29 edges

## Surprising Connections (you probably didn't know these)
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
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
Cohesion: 0.07
Nodes (43): clock(), dayOf(), kindOf(), Question, Sort, Status(), Alert, Area (+35 more)

### Community 1 - "package.json"
Cohesion: 0.13
Nodes (19): devDependencies, @astrojs/check@^0.9.12, cf@^1.4.0, pg@^8.23.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3, engines (+11 more)

### Community 2 - "Checkout.tsx"
Cohesion: 0.06
Nodes (48): AuthConfig, addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag() (+40 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 5 - "How it works"
Cohesion: 0.09
Nodes (22): Backups, Catalogue, Counts, Filters and links, Finding things, How it works, Motion, Notifications (+14 more)

### Community 6 - "Note"
Cohesion: 0.09
Nodes (48): Staff desk, Ask(), submit(), StockAlert(), answer(), ask(), attempt(), say() (+40 more)

### Community 7 - "DeskProducts.tsx"
Cohesion: 0.17
Nodes (12): unsaved, blank, Draft, earns(), edit(), Line, Products(), proofHelp (+4 more)

### Community 8 - "Repair.tsx"
Cohesion: 0.12
Nodes (22): lastVisitDay(), orderSteps, repairModels, repairName(), repairs, RepairSlug, repairSteps, statusText (+14 more)

### Community 9 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.16
Nodes (7): public.count_event(), public.my_activity(), public.request_trade_in(), public.site_counts, public.staff_counts(), public.staff_customers(), public.staff_update_repair()

### Community 10 - "lib/backup.ts"
Cohesion: 0.22
Nodes (17): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+9 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.11
Nodes (28): order_items_order_idx, public.order_items, public.orders, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.my_activity(), public.new_reference() (+20 more)

### Community 12 - "ui.tsx"
Cohesion: 0.10
Nodes (27): preact, send(), SendError, IconName, icons, submit(), explain(), submit() (+19 more)

### Community 13 - "Finder.tsx"
Cohesion: 0.16
Nodes (16): filler, find(), meaning(), split(), answers(), Finder(), load(), submit() (+8 more)

### Community 14 - "choice.ts"
Cohesion: 0.09
Nodes (37): vitest@^5.1.2, vitest, setPhone(), linkOf(), amounts, Guide(), Packed, anything (+29 more)

### Community 15 - "desk.spec.ts"
Cohesion: 0.17
Nodes (4): @axe-core/playwright@^4.14.1, @axe-core/playwright, signIn(), areas

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.20
Nodes (16): bag, addPhone(), addToBag(), asOwner(), cards(), choose(), fillCheckout(), newProduct() (+8 more)

### Community 19 - "config/shop.ts"
Cohesion: 0.16
Nodes (12): columns, reach, { shop }, socials, whatsapp, ways, whatsapp, phoneLink() (+4 more)

### Community 20 - "supabase.ts"
Cohesion: 0.16
Nodes (23): call(), DbError, headers(), insert(), isConfigured(), remove(), rpcBytes(), update() (+15 more)

### Community 21 - "Account.tsx"
Cohesion: 0.15
Nodes (19): @supabase/auth-js, accessToken(), authClient(), ease(), Side, wave(), draw(), rest() (+11 more)

### Community 22 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "public.notifications"
Cohesion: 0.14
Nodes (13): promo_codes_code_idx, public.promo_codes, notifications_due_idx, public.book_repair(), public.claim_notifications(), public.notifications, public.place_order(), public.repair_prices (+5 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.07
Nodes (35): madeFor(), suits(), accessories, animate(), change(), apply(), arrive(), asked (+27 more)

### Community 26 - "Hero.astro"
Cohesion: 0.29
Nodes (6): here, lines, Props, whatsapp, words, Props

### Community 28 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 29 - "DeskStock.tsx"
Cohesion: 0.09
Nodes (39): Props, Heads(), sorted(), DeskProduct, isBack(), looseName(), nameOf(), choicesOf() (+31 more)

### Community 30 - "20261224055737_baseline.sql"
Cohesion: 0.18
Nodes (11): categories_slug_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx, public.banners (+3 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.13
Nodes (23): Grouped, groupName(), groupOf(), groups, isAccessory(), Kind, onSale(), ownCategories() (+15 more)

### Community 32 - "ApiError"
Cohesion: 0.10
Nodes (35): zod, ApiError, body(), clean(), endpoint(), field, json(), Limiter (+27 more)

### Community 33 - "astro"
Cohesion: 0.15
Nodes (12): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+4 more)

### Community 34 - "[slug].astro"
Cohesion: 0.08
Nodes (25): toFinish(), lacks(), fitUnknown(), Known, otherSpecs(), ProofLabel, proofLabels, proofOf() (+17 more)

### Community 36 - "catalog.ts"
Cohesion: 0.09
Nodes (31): Props, fits, inStock, Props, sale, clock, Props, section (+23 more)

### Community 37 - "pendulum"
Cohesion: 0.21
Nodes (10): pendulum(), paint(), release(), run(), show(), step(), still(), tick() (+2 more)

### Community 38 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.16
Nodes (15): public.products, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_move_stock(), public.staff_sales(), public.staff_set_order_status(), public.stock_movements (+7 more)

### Community 39 - "@playwright/test"
Cohesion: 0.50
Nodes (3): @playwright/test@^1.66.1, launchOptions, @playwright/test

### Community 40 - "toShop"
Cohesion: 1.00
Nodes (3): toShop(), lines(), orNothing()

### Community 41 - "public.staff_login"
Cohesion: 0.31
Nodes (6): public.admins, public.staff_login(), public.staff_login_attempts, public.staff_change_password(), public.staff_login(), public.staff_save_account()

### Community 42 - "DeskDashboard.tsx"
Cohesion: 0.18
Nodes (20): dayName(), when(), linkTo(), runsLow(), Bars(), Change(), count(), Dashboard() (+12 more)

### Community 43 - "Desk.tsx"
Cohesion: 0.09
Nodes (24): Again(), areas, Desk(), leave(), load(), out(), save(), start() (+16 more)

### Community 44 - "store.test.ts"
Cohesion: 0.25
Nodes (6): busyShop(), order(), pool, raw(), rpc(), setStock()

### Community 45 - "public.price_order"
Cohesion: 0.16
Nodes (9): public.delivery_zones, public.settings, public.price_order(), public.public_history(), public.price_order(), public.end_sale(), public.staff_set_sale(), public.price_order() (+1 more)

### Community 47 - "getShop"
Cohesion: 0.27
Nodes (5): Props, publicAuth(), getShop(), readSettings(), steps

### Community 48 - "rpc"
Cohesion: 0.11
Nodes (25): forgetCatalog(), deliverNotifications(), Notification, notifySoon(), customerId(), rpc(), batteries, batteryFactor (+17 more)

### Community 49 - "Store"
Cohesion: 0.18
Nodes (3): env, RateLimiter, Store

### Community 50 - "middleware.ts"
Cohesion: 0.29
Nodes (8): shop, clearPages(), oldAddress(), forgetShop(), saleIsOver(), SettingRow, endSale(), onRequest

### Community 51 - "requireStaff"
Cohesion: 0.23
Nodes (15): load(), like(), openAndRecent(), searchWords(), work, Work, select(), selectAll() (+7 more)

### Community 52 - "public.staff_save_product"
Cohesion: 0.22
Nodes (4): public.stock_alerts, public.staff_save_product(), public.staff_save_product(), public.export_shop()

### Community 53 - "Editor"
Cohesion: 0.11
Nodes (17): Editor(), add(), at(), choose(), leave(), sizePrice(), text(), flip() (+9 more)

### Community 54 - "Handoff"
Cohesion: 0.18
Nodes (11): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 5. What failed, and why, 6. Next step, Code, Decisions and design (+3 more)

### Community 55 - "Roadmap"
Cohesion: 0.22
Nodes (9): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+1 more)

### Community 56 - "fit.ts"
Cohesion: 0.10
Nodes (24): markFits(), listeners, model, myPhone(), onPhone(), cards, first, perModel (+16 more)

### Community 57 - "launch.md"
Cohesion: 0.39
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 60 - "choose.astro"
Cohesion: 0.20
Nodes (16): Next, getCatalog(), isAvailable(), isPreOwned(), pageCache, choicesOf(), fitsList(), isPhone() (+8 more)

### Community 61 - "Header.astro"
Cohesion: 0.20
Nodes (10): bagCount(), linkFor(), counts, links, mine, nav, previous, row (+2 more)

### Community 62 - "Page.astro"
Cohesion: 0.13
Nodes (6): Props, help, points, canonical, Props, share

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 67 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 68 - "gateway.mjs"
Cohesion: 0.27
Nodes (7): b64(), files, jwt(), session(), telegram, users, view()

### Community 69 - "pendulums"
Cohesion: 0.12
Nodes (15): font, icon(), shot(), square(), Props, curves, logo, pendulums() (+7 more)

### Community 73 - "money"
Cohesion: 0.20
Nodes (11): terms(), in_(), Orders(), side(), Repairs(), side(), words(), TradeIns() (+3 more)

## Knowledge Gaps
- **2 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 450 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `How it works` connect `How it works` to `Note`, `launch.md`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `desk-types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06980392156862746 - nodes in this community are weakly interconnected._
- **Why does `preact` connect `ui.tsx` to `desk-types.ts`, `package.json`, `Checkout.tsx`, `Note`, `DeskProducts.tsx`, `Repair.tsx`, `Finder.tsx`, `choice.ts`, `Account.tsx`, `DeskStock.tsx`, `astro`, `DeskDashboard.tsx`, `Desk.tsx`, `pendulums`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.13157894736842105 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `money` to `desk-types.ts`, `Checkout.tsx`, `Note`, `DeskProducts.tsx`, `Repair.tsx`, `ui.tsx`, `Finder.tsx`, `choice.ts`, `Account.tsx`, `shop/index.astro`, `DeskStock.tsx`, `pages/index.astro`, `[slug].astro`, `catalog.ts`, `DeskDashboard.tsx`, `Desk.tsx`, `choose.astro`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `Checkout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.056051587301587304 - nodes in this community are weakly interconnected._