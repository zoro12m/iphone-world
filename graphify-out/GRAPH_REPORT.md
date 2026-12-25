# Graph Report - iphone-world  (2026-12-25)

## Corpus Check
- 176 files · ~134,666 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 5, .example 1, .webmanifest 1)

## Summary
- 1344 nodes · 3666 edges · 62 communities (58 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 32 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cb404a03`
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
- ui.tsx
- 20261224115259_money_fit_and_visits.sql
- lib/backup.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- Sale.astro
- desk-types.ts
- Guide.tsx
- desk.spec.ts
- compilerOptions
- helpers.ts
- Page.astro
- supabase.ts
- Repair.tsx
- iPhone World: notes for the developer
- db-local.sh
- config/shop.ts
- shop/index.astro
- middleware.ts
- backup.test.ts
- DeskStock.tsx
- public.orders
- kind.ts
- body
- astro
- [slug].astro
- lib/shop.ts
- pendulum
- 20261224060054_staff_accounts_stock_and_sales.sql
- api.ts
- FitsRow.astro
- public.staff_login
- DeskDashboard.tsx
- Desk.tsx
- store.test.ts
- public.price_order
- pages/index.astro
- Hero.astro
- getShop
- Store
- desk.ts
- requireStaff
- public.staff_save_product
- terms.ts
- Handoff
- Roadmap
- toShop
- launch.md
- Putting it online
- catalog.ts
- api.ts
- early.ts

## God Nodes (most connected - your core abstractions)
1. `money()` - 58 edges
2. `Note()` - 46 edges
3. `useSubmit()` - 41 edges
4. `send()` - 34 edges
5. `body()` - 31 edges
6. `Desk()` - 30 edges
7. `rpc()` - 29 edges
8. `Checkout()` - 29 edges
9. `public.products` - 29 edges
10. `Field()` - 28 edges

## Surprising Connections (you probably didn't know these)
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Staff desk` --references--> `go()`  [INFERRED]
  docs/how-it-works.md → src/islands/Desk.tsx
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `Staff desk` --references--> `ask()`  [INFERRED]
  docs/how-it-works.md → src/islands/desk-parts.tsx
- `show()` --indirect_call--> `headers()`  [INFERRED]
  tests/e2e/whole-shop.spec.ts → src/lib/supabase.ts

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`

## Communities (62 total, 4 thin omitted)

### Community 0 - "desk-types.ts"
Cohesion: 0.09
Nodes (40): clock(), dayName(), dayOf(), Empty(), kindOf(), Question, Sort, Status() (+32 more)

### Community 1 - "package.json"
Cohesion: 0.12
Nodes (21): devDependencies, @astrojs/check@^0.9.12, cf@^1.4.0, pg@^8.23.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3, vitest@^5.1.2 (+13 more)

### Community 2 - "Checkout.tsx"
Cohesion: 0.05
Nodes (50): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+42 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.07
Nodes (30): categories, extra(), phone(), plain(), product(), products, q(), repair (+22 more)

### Community 4 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 5 - "How it works"
Cohesion: 0.10
Nodes (20): Backups, Counts, Filters and links, Finding things, How it works, Motion, Notifications, Old links (+12 more)

### Community 6 - "Note"
Cohesion: 0.12
Nodes (32): Staff desk, attempt(), say(), sure(), AddLine(), Cell(), blur(), num() (+24 more)

### Community 7 - "DeskProducts.tsx"
Cohesion: 0.08
Nodes (20): answer(), ask(), blank, Draft, earns(), edit(), Editor(), add() (+12 more)

### Community 8 - "ui.tsx"
Cohesion: 0.12
Nodes (30): preact, send(), SendError, Ask(), submit(), StockAlert(), submit(), choicesOf() (+22 more)

### Community 9 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.12
Nodes (7): public.count_event(), public.my_activity(), public.site_counts, public.staff_counts(), public.staff_customers(), public.staff_update_repair(), public.export_shop()

### Community 10 - "lib/backup.ts"
Cohesion: 0.22
Nodes (16): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+8 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.10
Nodes (24): notifications_due_idx, public.book_repair(), public.claim_notifications(), public.new_reference(), public.notifications, public.repair_bookings, public.repair_prices, public.request_trade_in() (+16 more)

### Community 12 - "Sale.astro"
Cohesion: 0.27
Nodes (9): clock, items, Props, saved(), section, tick(), turn(), units (+1 more)

### Community 13 - "desk-types.ts"
Cohesion: 0.10
Nodes (23): Alert, Booking, DeskCategory, DeskData, DeskZone, justMade, Member, Message (+15 more)

### Community 14 - "Guide.tsx"
Cohesion: 0.10
Nodes (38): setPhone(), amounts, Guide(), Packed, anything, Choice, choiceQuery(), choicesOf() (+30 more)

### Community 15 - "desk.spec.ts"
Cohesion: 0.13
Nodes (7): @axe-core/playwright@^4.14.1, @playwright/test@^1.66.1, launchOptions, @axe-core/playwright, @playwright/test, signIn(), areas

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.19
Nodes (17): bag, addPhone(), addToBag(), asOwner(), cards(), choose(), fillCheckout(), newProduct() (+9 more)

### Community 19 - "Page.astro"
Cohesion: 0.15
Nodes (5): Props, help, canonical, Props, share

### Community 20 - "supabase.ts"
Cohesion: 0.23
Nodes (13): call(), DbError, headers(), isConfigured(), remove(), rpcBytes(), update(), uploadPhoto() (+5 more)

### Community 21 - "Repair.tsx"
Cohesion: 0.06
Nodes (47): @supabase/auth-js, accessToken(), authClient(), AuthConfig, submissionKey(), stored(), ease(), Side (+39 more)

### Community 22 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "config/shop.ts"
Cohesion: 0.22
Nodes (7): columns, reach, { shop }, socials, whatsapp, whatsappLink(), fullNumber()

### Community 25 - "shop/index.astro"
Cohesion: 0.07
Nodes (36): madeFor(), suits(), accessories, animate(), change(), apply(), arrive(), asked (+28 more)

### Community 26 - "middleware.ts"
Cohesion: 0.53
Nodes (4): oldAddress(), saleIsOver(), endSale(), onRequest

### Community 28 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 29 - "DeskStock.tsx"
Cohesion: 0.11
Nodes (27): Props, DeskProduct, looseName(), Movement, Line, cols, download(), keyOf() (+19 more)

### Community 30 - "public.orders"
Cohesion: 0.09
Nodes (32): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+24 more)

### Community 31 - "kind.ts"
Cohesion: 0.13
Nodes (21): families, familyOf(), Fit, fitsList(), fitsText(), iphones, modelOf(), Grouped (+13 more)

### Community 32 - "body"
Cohesion: 0.23
Nodes (14): ApiError, body(), endpoint(), signingKey(), startSession(), insert(), POST, schema (+6 more)

### Community 33 - "astro"
Cohesion: 0.15
Nodes (12): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+4 more)

### Community 34 - "[slug].astro"
Cohesion: 0.07
Nodes (37): Props, fits, inStock, Props, sale, conditionLabel(), fitUnknown(), small() (+29 more)

### Community 36 - "lib/shop.ts"
Cohesion: 0.23
Nodes (9): ways, whatsapp, phoneLink(), Shop, shop, Props, forgetShop(), SettingRow (+1 more)

### Community 37 - "pendulum"
Cohesion: 0.21
Nodes (10): pendulum(), paint(), release(), run(), show(), step(), still(), tick() (+2 more)

### Community 38 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.16
Nodes (17): public.products, public.price_order(), products_log_stock_insert, products_log_stock_update, public.log_stock(), public.price_order(), public.staff_move_stock(), public.staff_sales() (+9 more)

### Community 39 - "api.ts"
Cohesion: 0.13
Nodes (25): zod, repairs, field, forgetCatalog(), Notification, notifySoon(), customerId(), rpc() (+17 more)

### Community 40 - "FitsRow.astro"
Cohesion: 0.06
Nodes (37): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), cards (+29 more)

### Community 41 - "public.staff_login"
Cohesion: 0.31
Nodes (6): public.admins, public.staff_login(), public.staff_login_attempts, public.staff_change_password(), public.staff_login(), public.staff_save_account()

### Community 42 - "DeskDashboard.tsx"
Cohesion: 0.09
Nodes (31): IconName, icons, repairName(), Go, isBack(), linkTo(), nameOf(), toFinish() (+23 more)

### Community 43 - "Desk.tsx"
Cohesion: 0.11
Nodes (25): Again(), areas, Desk(), leave(), load(), out(), save(), start() (+17 more)

### Community 44 - "store.test.ts"
Cohesion: 0.05
Nodes (25): font, icon(), shot(), square(), names, out, pages, sample (+17 more)

### Community 45 - "public.price_order"
Cohesion: 0.20
Nodes (4): public.settings, public.end_sale(), public.staff_set_sale(), public.price_order()

### Community 46 - "pages/index.astro"
Cohesion: 0.22
Nodes (8): Props, points, from(), pick(), rank(), rows, schema, tiles

### Community 47 - "Hero.astro"
Cohesion: 0.25
Nodes (6): curves, here, lines, Props, whatsapp, words

### Community 48 - "getShop"
Cohesion: 0.29
Nodes (6): pageCache, publicAuth(), getShop(), parts, whatsapp, steps

### Community 50 - "desk.ts"
Cohesion: 0.18
Nodes (16): lastVisitDay(), openAndRecent(), readSettings(), selectAll(), upsert(), amount, change, GET (+8 more)

### Community 51 - "requireStaff"
Cohesion: 0.22
Nodes (16): clearPages(), like(), searchWords(), work, Work, requireStaff(), refuse(), select() (+8 more)

### Community 52 - "public.staff_save_product"
Cohesion: 0.17
Nodes (3): public.stock_alerts, public.staff_save_product(), public.staff_save_product()

### Community 53 - "terms.ts"
Cohesion: 0.70
Nodes (4): bagTerms(), productTerms(), repairTerms(), term()

### Community 54 - "Handoff"
Cohesion: 0.18
Nodes (11): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 5. What failed, and why, 6. Next step, Code, Decisions and design (+3 more)

### Community 55 - "Roadmap"
Cohesion: 0.22
Nodes (9): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+1 more)

### Community 56 - "toShop"
Cohesion: 1.00
Nodes (3): toShop(), lines(), orNothing()

### Community 57 - "launch.md"
Cohesion: 0.39
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 60 - "catalog.ts"
Cohesion: 0.14
Nodes (21): Catalogue, json(), complete(), example, getCatalog(), isAvailable(), isPreOwned(), load() (+13 more)

### Community 62 - "api.ts"
Cohesion: 0.16
Nodes (11): clean(), Limiter, messages, env, RateLimiter, encoder, endSession(), fromBase64() (+3 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

## Knowledge Gaps
- **2 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 470 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `How it works` connect `How it works` to `Note`, `launch.md`, `catalog.ts`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `desk-types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09019607843137255 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `desk-types.ts` to `Checkout.tsx`, `build-sample.mjs`, `Note`, `DeskProducts.tsx`, `ui.tsx`, `Guide.tsx`, `Repair.tsx`, `shop/index.astro`, `DeskStock.tsx`, `[slug].astro`, `DeskDashboard.tsx`, `Desk.tsx`, `pages/index.astro`, `catalog.ts`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.12121212121212122 - nodes in this community are weakly interconnected._
- **Why does `preact` connect `ui.tsx` to `desk-types.ts`, `package.json`, `Checkout.tsx`, `build-sample.mjs`, `Note`, `DeskProducts.tsx`, `Guide.tsx`, `Repair.tsx`, `DeskStock.tsx`, `astro`, `DeskDashboard.tsx`, `Desk.tsx`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `Checkout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.054274084124830396 - nodes in this community are weakly interconnected._