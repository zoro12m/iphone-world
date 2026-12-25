# Graph Report - iphone-world  (2026-12-25)

## Corpus Check
- 176 files · ~134,675 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 5, .example 1, .webmanifest 1)

## Summary
- 1339 nodes · 3666 edges · 64 communities (60 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 32 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d89ac652`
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
- Sale.astro
- Finder.tsx
- guide.ts
- desk.spec.ts
- compilerOptions
- helpers.ts
- Page.astro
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
- PhonePicker.astro
- public.staff_login
- DeskDashboard.tsx
- Desk.tsx
- store.test.ts
- public.price_order
- choice.ts
- lib/shop.ts
- checkout.astro
- Store
- apply
- requireStaff
- public.staff_save_product
- Tabs
- Handoff
- Roadmap
- myPhone
- launch.md
- Putting it online
- Guide.tsx
- ProductCard.astro
- Header.astro
- Search
- early.ts

## God Nodes (most connected - your core abstractions)
1. `money()` - 58 edges
2. `Note()` - 46 edges
3. `useSubmit()` - 41 edges
4. `send()` - 34 edges
5. `body()` - 31 edges
6. `Desk()` - 30 edges
7. `Checkout()` - 29 edges
8. `rpc()` - 29 edges
9. `public.products` - 29 edges
10. `Field()` - 28 edges

## Surprising Connections (you probably didn't know these)
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `Staff desk` --references--> `go()`  [INFERRED]
  docs/how-it-works.md → src/islands/Desk.tsx
- `Staff desk` --references--> `say()`  [INFERRED]
  docs/how-it-works.md → src/islands/desk-parts.tsx
- `Staff desk` --references--> `ask()`  [INFERRED]
  docs/how-it-works.md → src/islands/desk-parts.tsx

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`

## Communities (64 total, 4 thin omitted)

### Community 0 - "desk-types.ts"
Cohesion: 0.05
Nodes (56): kindOf(), Status(), Alert, Area, Booking, Customer, DeskCategory, DeskData (+48 more)

### Community 1 - "package.json"
Cohesion: 0.12
Nodes (21): devDependencies, @astrojs/check@^0.9.12, cf@^1.4.0, pg@^8.23.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3, vitest@^5.1.2 (+13 more)

### Community 2 - "Checkout.tsx"
Cohesion: 0.07
Nodes (37): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+29 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 5 - "How it works"
Cohesion: 0.10
Nodes (21): Backups, Catalogue, Counts, Filters and links, Finding things, How it works, Motion, Notifications (+13 more)

### Community 6 - "Note"
Cohesion: 0.15
Nodes (26): Door(), Ask(), StockAlert(), say(), SaleTime(), submit(), Categories(), change() (+18 more)

### Community 7 - "DeskProducts.tsx"
Cohesion: 0.07
Nodes (25): SendError, submit(), explain(), answer(), ask(), blank, Draft, earns() (+17 more)

### Community 8 - "Repair.tsx"
Cohesion: 0.07
Nodes (39): preact, IconName, icons, lastVisitDay(), orderSteps, repairModels, repairName(), repairs (+31 more)

### Community 9 - "20261224115259_money_fit_and_visits.sql"
Cohesion: 0.16
Nodes (7): public.count_event(), public.my_activity(), public.request_trade_in(), public.site_counts, public.staff_counts(), public.staff_customers(), public.staff_update_repair()

### Community 10 - "lib/backup.ts"
Cohesion: 0.16
Nodes (17): copies(), Copy, makeCopy(), openCopy(), join(), readEnd(), store(), tooOld() (+9 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.11
Nodes (28): order_items_order_idx, public.order_items, public.orders, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.my_activity(), public.new_reference() (+20 more)

### Community 12 - "Sale.astro"
Cohesion: 0.27
Nodes (9): clock, items, Props, saved(), section, tick(), turn(), units (+1 more)

### Community 13 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 14 - "guide.ts"
Cohesion: 0.19
Nodes (15): Choice, colourFamilies, Advice, advise(), age(), byRank(), made(), Answers (+7 more)

### Community 15 - "desk.spec.ts"
Cohesion: 0.13
Nodes (7): @axe-core/playwright@^4.14.1, @playwright/test@^1.66.1, launchOptions, @axe-core/playwright, @playwright/test, signIn(), areas

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.20
Nodes (16): bag, addPhone(), addToBag(), asOwner(), cards(), choose(), fillCheckout(), newProduct() (+8 more)

### Community 19 - "Page.astro"
Cohesion: 0.08
Nodes (21): columns, reach, { shop }, socials, whatsapp, Props, help, ways (+13 more)

### Community 20 - "supabase.ts"
Cohesion: 0.30
Nodes (13): call(), DbError, headers(), insert(), isConfigured(), remove(), rpcBytes(), update() (+5 more)

### Community 21 - "Account.tsx"
Cohesion: 0.14
Nodes (19): @supabase/auth-js, accessToken(), authClient(), AuthConfig, ease(), Side, wave(), draw() (+11 more)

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
Nodes (22): srcset(), accessories, asked, Asked, dress(), first, fits, gone (+14 more)

### Community 26 - "TradeIn.tsx"
Cohesion: 0.16
Nodes (15): key, label(), Next, Props, TradeIn(), submit(), batteries, batteryFactor (+7 more)

### Community 28 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 29 - "DeskStock.tsx"
Cohesion: 0.08
Nodes (41): Props, Heads(), sorted(), unsaved, DeskProduct, isBack(), looseName(), nameOf() (+33 more)

### Community 30 - "20261224055737_baseline.sql"
Cohesion: 0.18
Nodes (11): categories_slug_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx, public.banners (+3 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.11
Nodes (27): cards, first, perModel, places, Props, rank(), ranked, row (+19 more)

### Community 32 - "ApiError"
Cohesion: 0.13
Nodes (22): ApiError, clearPages(), encoder, endSession(), fromBase64(), requireStaff(), refuse(), signingKey() (+14 more)

### Community 33 - "astro"
Cohesion: 0.15
Nodes (12): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+4 more)

### Community 34 - "[slug].astro"
Cohesion: 0.11
Nodes (21): families, familyOf(), Fit, fitsText(), fitUnknown(), modelOf(), about, accessories (+13 more)

### Community 36 - "catalog.ts"
Cohesion: 0.16
Nodes (15): Props, Catalog, complete(), example, load(), byModel, LibraryPhoto, photoCredits() (+7 more)

### Community 37 - "pendulum"
Cohesion: 0.21
Nodes (10): pendulum(), paint(), release(), run(), show(), step(), still(), tick() (+2 more)

### Community 38 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.16
Nodes (15): public.products, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_move_stock(), public.staff_sales(), public.staff_set_order_status(), public.stock_movements (+7 more)

### Community 39 - "api.ts"
Cohesion: 0.12
Nodes (34): zod, body(), clean(), endpoint(), field, Limiter, messages, forgetCatalog() (+26 more)

### Community 40 - "PhonePicker.astro"
Cohesion: 0.15
Nodes (12): centre(), chosen, curves, families, forget, go, groups, models (+4 more)

### Community 41 - "public.staff_login"
Cohesion: 0.31
Nodes (6): public.admins, public.staff_login(), public.staff_login_attempts, public.staff_change_password(), public.staff_login(), public.staff_save_account()

### Community 42 - "DeskDashboard.tsx"
Cohesion: 0.13
Nodes (27): clock(), dayName(), dayOf(), Question, Sort, when(), closed, fresh (+19 more)

### Community 43 - "Desk.tsx"
Cohesion: 0.11
Nodes (26): send(), submit(), Again(), areas, Desk(), leave(), load(), out() (+18 more)

### Community 44 - "store.test.ts"
Cohesion: 0.05
Nodes (25): font, icon(), shot(), square(), names, out, pages, sample (+17 more)

### Community 45 - "public.price_order"
Cohesion: 0.16
Nodes (9): public.delivery_zones, public.settings, public.price_order(), public.public_history(), public.price_order(), public.end_sale(), public.staff_set_sale(), public.price_order() (+1 more)

### Community 46 - "choice.ts"
Cohesion: 0.21
Nodes (13): anything, choiceQuery(), choicesOf(), Match, Sold, Wish, colourFamily(), isPhone() (+5 more)

### Community 47 - "lib/shop.ts"
Cohesion: 0.12
Nodes (19): curves, here, lines, Props, whatsapp, words, shop, oldAddress() (+11 more)

### Community 48 - "checkout.astro"
Cohesion: 0.20
Nodes (8): Props, publicAuth(), bagTerms(), productTerms(), repairTerms(), term(), ideas, steps

### Community 50 - "apply"
Cohesion: 0.19
Nodes (15): madeFor(), match(), suits(), animate(), change(), apply(), arrive(), has() (+7 more)

### Community 51 - "requireStaff"
Cohesion: 0.15
Nodes (22): backupsOn(), lastCopy(), like(), openAndRecent(), searchWords(), work, Work, select() (+14 more)

### Community 52 - "public.staff_save_product"
Cohesion: 0.22
Nodes (4): public.stock_alerts, public.staff_save_product(), public.staff_save_product(), public.export_shop()

### Community 53 - "Tabs"
Cohesion: 0.23
Nodes (12): Staff desk, attempt(), sure(), Tabs(), Cell(), blur(), num(), Prices() (+4 more)

### Community 54 - "Handoff"
Cohesion: 0.18
Nodes (11): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 5. What failed, and why, 6. Next step, Code, Decisions and design (+3 more)

### Community 55 - "Roadmap"
Cohesion: 0.22
Nodes (9): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+1 more)

### Community 56 - "myPhone"
Cohesion: 0.25
Nodes (8): markFits(), linkFor(), listeners, model, myPhone(), onPhone(), showPhone(), show()

### Community 57 - "launch.md"
Cohesion: 0.39
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "Guide.tsx"
Cohesion: 0.24
Nodes (8): setPhone(), amounts, Guide(), Packed, unpack(), Need, needs, items

### Community 60 - "ProductCard.astro"
Cohesion: 0.12
Nodes (29): fits, inStock, Props, sale, json(), conditionLabel(), isAvailable(), isPreOwned() (+21 more)

### Community 61 - "Header.astro"
Cohesion: 0.22
Nodes (8): bagCount(), counts, links, mine, nav, previous, row, show()

### Community 62 - "Search"
Cohesion: 0.33
Nodes (3): Search(), key(), move()

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

## Knowledge Gaps
- **2 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 454 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `preact` connect `Repair.tsx` to `desk-types.ts`, `package.json`, `Checkout.tsx`, `Note`, `DeskProducts.tsx`, `Finder.tsx`, `Account.tsx`, `TradeIn.tsx`, `DeskStock.tsx`, `astro`, `DeskDashboard.tsx`, `Desk.tsx`, `Guide.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `desk-types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05443371378402107 - nodes in this community are weakly interconnected._
- **Why does `How it works` connect `How it works` to `Tabs`, `launch.md`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.12121212121212122 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `desk-types.ts` to `Checkout.tsx`, `DeskProducts.tsx`, `Repair.tsx`, `guide.ts`, `Account.tsx`, `shop/index.astro`, `TradeIn.tsx`, `DeskStock.tsx`, `pages/index.astro`, `[slug].astro`, `DeskDashboard.tsx`, `Desk.tsx`, `apply`, `Tabs`, `Guide.tsx`, `ProductCard.astro`, `Search`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `Checkout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07058823529411765 - nodes in this community are weakly interconnected._