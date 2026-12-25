# Graph Report - iphone-world  (2026-12-25)

## Corpus Check
- 176 files · ~134,576 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 5, .example 1, .webmanifest 1)

## Summary
- 1331 nodes · 3642 edges · 78 communities (72 shown, 6 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 32 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `47a784ad`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- desk-types.ts
- package.json
- Checkout.tsx
- build-sample.mjs
- scripts
- How it works
- DeskSettings.tsx
- DeskProducts.tsx
- money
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
- TradeIn.tsx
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
- api.ts
- desk.ts
- public.staff_login
- DeskDashboard.tsx
- Desk.tsx
- store.test.ts
- public.price_order
- send
- lib/shop.ts
- repair.astro
- Store
- desk-parts.tsx
- requireStaff
- public.staff_save_product
- Note
- Handoff
- Roadmap
- fit.ts
- launch.md
- Putting it online
- desk-types.ts
- api/find.ts
- Header.astro
- Page.astro
- Checkout
- early.ts
- ref_node_fs
- fit.ts
- build-preview.mjs
- gateway.mjs
- build-icons.mjs
- Hero.astro
- Truck.tsx
- client/count.ts
- money.ts
- terms.ts
- submissionKey
- Footer.astro
- Sale.astro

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
10. `values()` - 28 edges

## Surprising Connections (you probably didn't know these)
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `Staff desk` --references--> `go()`  [INFERRED]
  docs/how-it-works.md → src/islands/Desk.tsx
- `Staff desk` --references--> `say()`  [INFERRED]
  docs/how-it-works.md → src/islands/desk-parts.tsx
- `show()` --indirect_call--> `headers()`  [INFERRED]
  tests/e2e/whole-shop.spec.ts → src/lib/supabase.ts

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`

## Communities (78 total, 6 thin omitted)

### Community 0 - "desk-types.ts"
Cohesion: 0.07
Nodes (41): lastVisitDay(), orderSteps, RepairSlug, repairSteps, tradeInSteps, visitTimes, Empty(), kindOf() (+33 more)

### Community 1 - "package.json"
Cohesion: 0.12
Nodes (21): devDependencies, @astrojs/check@^0.9.12, cf@^1.4.0, pg@^8.23.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3, vitest@^5.1.2 (+13 more)

### Community 2 - "Checkout.tsx"
Cohesion: 0.17
Nodes (17): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+9 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 5 - "How it works"
Cohesion: 0.10
Nodes (21): Backups, Counts, Filters and links, Finding things, How it works, Motion, Notifications, Old links (+13 more)

### Community 6 - "DeskSettings.tsx"
Cohesion: 0.27
Nodes (12): Account(), Backups(), fetchOne(), count(), Details(), download(), Password(), Settings() (+4 more)

### Community 7 - "DeskProducts.tsx"
Cohesion: 0.07
Nodes (25): Heads(), sorted(), Go, toFinish(), lacks(), blank, Categories(), change() (+17 more)

### Community 8 - "money"
Cohesion: 0.17
Nodes (12): statusText, Promos(), terms(), Book(), Found, Journey(), next, stepsFor() (+4 more)

### Community 9 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.16
Nodes (7): public.count_event(), public.my_activity(), public.request_trade_in(), public.site_counts, public.staff_counts(), public.staff_customers(), public.staff_update_repair()

### Community 10 - "lib/backup.ts"
Cohesion: 0.22
Nodes (16): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+8 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.11
Nodes (28): order_items_order_idx, public.order_items, public.orders, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.my_activity(), public.new_reference() (+20 more)

### Community 12 - "ui.tsx"
Cohesion: 0.13
Nodes (14): preact, Buy(), add(), choose(), showColor(), Customer, Customers(), Group (+6 more)

### Community 13 - "Finder.tsx"
Cohesion: 0.24
Nodes (10): filler, find(), meaning(), split(), answers(), Finder(), load(), submit() (+2 more)

### Community 14 - "choice.ts"
Cohesion: 0.10
Nodes (33): amounts, Guide(), Packed, anything, Choice, choiceQuery(), Match, match() (+25 more)

### Community 15 - "desk.spec.ts"
Cohesion: 0.13
Nodes (7): @axe-core/playwright@^4.14.1, @playwright/test@^1.66.1, launchOptions, @axe-core/playwright, @playwright/test, signIn(), areas

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.19
Nodes (17): bag, addPhone(), addToBag(), asOwner(), cards(), choose(), fillCheckout(), newProduct() (+9 more)

### Community 19 - "config/shop.ts"
Cohesion: 0.24
Nodes (7): ways, whatsapp, phoneLink(), whatsappLink(), fullNumber(), parts, whatsapp

### Community 20 - "supabase.ts"
Cohesion: 0.34
Nodes (12): call(), DbError, headers(), insert(), isConfigured(), remove(), rpcBytes(), update() (+4 more)

### Community 21 - "Account.tsx"
Cohesion: 0.14
Nodes (19): @supabase/auth-js, authClient(), AuthConfig, ease(), Side, wave(), draw(), rest() (+11 more)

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
Cohesion: 0.08
Nodes (33): madeFor(), suits(), accessories, animate(), change(), apply(), arrive(), asked (+25 more)

### Community 26 - "TradeIn.tsx"
Cohesion: 0.13
Nodes (16): repairModels, Booked, key, Repair(), key, label(), TradeIn(), submit() (+8 more)

### Community 28 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 29 - "DeskStock.tsx"
Cohesion: 0.10
Nodes (35): Props, DeskProduct, looseName(), Movement, nameOf(), choicesOf(), keyOf(), Line (+27 more)

### Community 30 - "20261224055737_baseline.sql"
Cohesion: 0.18
Nodes (11): categories_slug_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx, public.banners (+3 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.15
Nodes (18): Grouped, groupOf(), groups, Kind, onSale(), ownCategories(), taken, deals (+10 more)

### Community 32 - "ApiError"
Cohesion: 0.14
Nodes (17): ApiError, encoder, endSession(), fromBase64(), refuse(), signingKey(), Staff, startSession() (+9 more)

### Community 33 - "astro"
Cohesion: 0.15
Nodes (12): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+4 more)

### Community 34 - "[slug].astro"
Cohesion: 0.09
Nodes (25): fits, inStock, Props, sale, conditionLabel(), Known, otherSpecs(), ProofLabel (+17 more)

### Community 36 - "catalog.ts"
Cohesion: 0.13
Nodes (20): Props, DeskData, Props, Props, Catalog, example, small(), srcset() (+12 more)

### Community 37 - "pendulum"
Cohesion: 0.21
Nodes (10): pendulum(), paint(), release(), run(), show(), step(), still(), tick() (+2 more)

### Community 38 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.16
Nodes (15): public.products, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_move_stock(), public.staff_sales(), public.staff_set_order_status(), public.stock_movements (+7 more)

### Community 39 - "api.ts"
Cohesion: 0.13
Nodes (32): zod, body(), clean(), endpoint(), field, Limiter, messages, forgetCatalog() (+24 more)

### Community 40 - "desk.ts"
Cohesion: 0.13
Nodes (16): repairs, load(), openAndRecent(), env, RateLimiter, photosFor(), readSettings(), selectAll() (+8 more)

### Community 41 - "public.staff_login"
Cohesion: 0.31
Nodes (6): public.admins, public.staff_login(), public.staff_login_attempts, public.staff_change_password(), public.staff_login(), public.staff_save_account()

### Community 42 - "DeskDashboard.tsx"
Cohesion: 0.18
Nodes (20): repairName(), dayName(), when(), isBack(), linkTo(), runsLow(), Bars(), Change() (+12 more)

### Community 43 - "Desk.tsx"
Cohesion: 0.12
Nodes (21): Again(), areas, Desk(), load(), out(), save(), start(), dock (+13 more)

### Community 44 - "store.test.ts"
Cohesion: 0.23
Nodes (6): busyShop(), order(), pool, raw(), rpc(), setStock()

### Community 45 - "public.price_order"
Cohesion: 0.16
Nodes (9): public.delivery_zones, public.settings, public.price_order(), public.public_history(), public.price_order(), public.end_sale(), public.staff_set_sale(), public.price_order() (+1 more)

### Community 46 - "send"
Cohesion: 0.13
Nodes (20): accessToken(), send(), SendError, submit(), explain(), submit(), submit(), leave() (+12 more)

### Community 47 - "lib/shop.ts"
Cohesion: 0.21
Nodes (12): shop, oldAddress(), forgetShop(), getShop(), saleIsOver(), SettingRow, ShopSettings, toShop() (+4 more)

### Community 48 - "repair.astro"
Cohesion: 0.32
Nodes (4): Props, pageCache, publicAuth(), steps

### Community 50 - "desk-parts.tsx"
Cohesion: 0.16
Nodes (16): Staff desk, answer(), ask(), attempt(), clock(), dayOf(), Question, Sort (+8 more)

### Community 51 - "requireStaff"
Cohesion: 0.21
Nodes (16): clearPages(), like(), searchWords(), work, Work, requireStaff(), select(), GET (+8 more)

### Community 52 - "public.staff_save_product"
Cohesion: 0.22
Nodes (4): public.stock_alerts, public.staff_save_product(), public.staff_save_product(), public.export_shop()

### Community 53 - "Note"
Cohesion: 0.23
Nodes (17): Ask(), StockAlert(), say(), AddLine(), Cell(), blur(), num(), parts (+9 more)

### Community 54 - "Handoff"
Cohesion: 0.18
Nodes (11): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 5. What failed, and why, 6. Next step, Code, Decisions and design (+3 more)

### Community 55 - "Roadmap"
Cohesion: 0.22
Nodes (9): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+1 more)

### Community 56 - "fit.ts"
Cohesion: 0.13
Nodes (18): markFits(), listeners, model, myPhone(), onPhone(), setPhone(), cards, first (+10 more)

### Community 57 - "launch.md"
Cohesion: 0.39
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "desk-types.ts"
Cohesion: 0.12
Nodes (16): Alert, DeskCategory, DeskZone, justMade, Member, Message, Notice, Part (+8 more)

### Community 60 - "api/find.ts"
Cohesion: 0.19
Nodes (18): Catalogue, Next, json(), getCatalog(), isAvailable(), isPreOwned(), choicesOf(), pack() (+10 more)

### Community 61 - "Header.astro"
Cohesion: 0.20
Nodes (10): bagCount(), linkFor(), counts, links, mine, nav, previous, row (+2 more)

### Community 62 - "Page.astro"
Cohesion: 0.11
Nodes (9): Props, help, points, IconName, icons, Hit, canonical, Props (+1 more)

### Community 63 - "Checkout"
Cohesion: 0.24
Nodes (9): Checkout(), answerFor(), isAsked(), refresh(), unitOf(), linkOf(), nameOf(), Promo() (+1 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 66 - "fit.ts"
Cohesion: 0.18
Nodes (14): families, familyOf(), Fit, fitsList(), fitsText(), fitUnknown(), iphones, isAccessory() (+6 more)

### Community 67 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 68 - "gateway.mjs"
Cohesion: 0.31
Nodes (7): b64(), files, jwt(), session(), telegram, users, view()

### Community 69 - "build-icons.mjs"
Cohesion: 0.33
Nodes (6): font, icon(), shot(), square(), Props, logo

### Community 70 - "Hero.astro"
Cohesion: 0.22
Nodes (7): curves, here, lines, Props, whatsapp, words, Props

### Community 71 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 72 - "client/count.ts"
Cohesion: 0.53
Nodes (5): count(), countOnce(), countSearch(), Event, watchChat()

### Community 73 - "money.ts"
Cohesion: 0.53
Nodes (5): cents, lowestPrice(), priceLabel(), whole, sizesNow()

### Community 74 - "terms.ts"
Cohesion: 0.53
Nodes (5): bagTerms(), productTerms(), repairTerms(), Term, term()

### Community 76 - "Footer.astro"
Cohesion: 0.25
Nodes (7): columns, reach, { shop }, socials, whatsapp, Shop, Props

### Community 77 - "Sale.astro"
Cohesion: 0.33
Nodes (6): clock, Props, section, tick(), turn(), units

## Knowledge Gaps
- **2 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 447 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `How it works` connect `How it works` to `desk-parts.tsx`, `launch.md`, `api/find.ts`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `desk-types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06711915535444947 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `money` to `desk-types.ts`, `Checkout.tsx`, `DeskProducts.tsx`, `ui.tsx`, `choice.ts`, `Account.tsx`, `shop/index.astro`, `TradeIn.tsx`, `DeskStock.tsx`, `pages/index.astro`, `[slug].astro`, `catalog.ts`, `DeskDashboard.tsx`, `Desk.tsx`, `send`, `Note`, `api/find.ts`, `Checkout`, `money.ts`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.12121212121212122 - nodes in this community are weakly interconnected._
- **Why does `preact` connect `ui.tsx` to `desk-types.ts`, `package.json`, `Checkout.tsx`, `DeskSettings.tsx`, `DeskProducts.tsx`, `money`, `Finder.tsx`, `choice.ts`, `Account.tsx`, `TradeIn.tsx`, `DeskStock.tsx`, `astro`, `DeskDashboard.tsx`, `Desk.tsx`, `desk-parts.tsx`, `Note`, `Truck.tsx`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._