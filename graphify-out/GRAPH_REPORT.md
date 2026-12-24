# Graph Report - iphone-world  (2026-12-24)

## Corpus Check
- 166 files · ~113,099 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 5, .example 1, .webmanifest 1)

## Summary
- 1182 nodes · 3178 edges · 67 communities (63 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f2eb13a8`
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
- api/find.ts
- public.orders
- package.json
- 20261224055924_checkout_repairs_trade_ins.sql
- ProductCard.astro
- Account.tsx
- Guide.tsx
- @playwright/test
- compilerOptions
- helpers.ts
- lib/shop.ts
- build-preview.mjs
- wave
- iPhone World: notes for the developer
- db-local.sh
- config/shop.ts
- shop/index.astro
- catalog.ts
- TradeIn.tsx
- DeskStock.tsx
- public.products
- pages/index.astro
- Editor
- photos.ts
- [slug].astro
- fit.ts
- pendulum
- 20261224060054_staff_accounts_stock_and_sales.sql
- desk.ts
- Header.astro
- 20261224055737_baseline.sql
- apply
- Desk.tsx
- build-preview.mjs
- build-icons.mjs
- terms.ts
- store.test.ts
- money.ts
- PhonePicker.astro
- choice.ts
- advise
- public.staff_save_product
- Buy.tsx
- Handoff
- Roadmap
- Page.astro
- launch.md
- Putting it online
- choose.astro
- Hero.astro
- Icon.astro
- Truck.tsx
- client/count.ts
- early.ts
- @axe-core/playwright
- submissionKey

## God Nodes (most connected - your core abstractions)
1. `money()` - 51 edges
2. `Note()` - 45 edges
3. `useSubmit()` - 39 edges
4. `Checkout()` - 29 edges
5. `rpc()` - 29 edges
6. `public.products` - 29 edges
7. `send()` - 28 edges
8. `Field()` - 28 edges
9. `body()` - 28 edges
10. `public.orders` - 28 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `show()` --indirect_call--> `headers()`  [INFERRED]
  tests/e2e/whole-shop.spec.ts → src/lib/supabase.ts
- `wish()` --calls--> `match()`  [EXTRACTED]
  tests/unit/choice.test.ts → src/lib/choice.ts
- `names()` --calls--> `advise()`  [EXTRACTED]
  tests/unit/guide.test.ts → src/lib/guide.ts
- `add()` --calls--> `addToBag()`  [EXTRACTED]
  src/islands/Buy.tsx → src/client/bag.ts

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`

## Communities (67 total, 4 thin omitted)

### Community 0 - "desk-types.ts"
Cohesion: 0.08
Nodes (32): Alert, Booking, closed, Customer, DeskCategory, DeskData, DeskZone, Message (+24 more)

### Community 1 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+3 more)

### Community 2 - "Checkout.tsx"
Cohesion: 0.12
Nodes (27): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+19 more)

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
Cohesion: 0.07
Nodes (52): orderSteps, repairModels, repairName(), repairs, RepairSlug, repairSteps, tradeInSteps, visitTimes (+44 more)

### Community 7 - "DeskProducts.tsx"
Cohesion: 0.17
Nodes (13): runsLow(), blank, Categories(), Draft, edit(), add(), Line, Products() (+5 more)

### Community 8 - "api/find.ts"
Cohesion: 0.24
Nodes (10): filler, find(), meaning(), split(), answers(), Finder(), load(), submit() (+2 more)

### Community 9 - "public.orders"
Cohesion: 0.15
Nodes (19): order_items_order_idx, public.order_items, public.orders, order_items_product_idx, orders_idempotency_idx, orders_user_idx, public.order_receipt(), public.place_order() (+11 more)

### Community 10 - "package.json"
Cohesion: 0.13
Nodes (19): devDependencies, @astrojs/check@^0.9.12, cf@^1.4.0, pg@^8.23.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3, engines (+11 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.11
Nodes (26): notifications_due_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference(), public.notifications, public.repair_bookings, public.repair_prices (+18 more)

### Community 12 - "ProductCard.astro"
Cohesion: 0.16
Nodes (14): fits, inStock, Props, sale, clock, items, Props, saved() (+6 more)

### Community 13 - "Account.tsx"
Cohesion: 0.11
Nodes (25): @supabase/auth-js, accessToken(), authClient(), AuthConfig, SendError, statusText, Account(), Activity (+17 more)

### Community 14 - "Guide.tsx"
Cohesion: 0.17
Nodes (14): setPhone(), amounts, Guide(), Packed, Choice, choiceQuery(), colourFamilies, Advice (+6 more)

### Community 15 - "@playwright/test"
Cohesion: 0.50
Nodes (3): @playwright/test@^1.66.1, launchOptions, @playwright/test

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.18
Nodes (16): addPhone(), addToBag(), asOwner(), cards(), choose(), fillCheckout(), newProduct(), owner (+8 more)

### Community 19 - "lib/shop.ts"
Cohesion: 0.20
Nodes (12): shop, oldAddress(), forgetShop(), getShop(), readSettings(), saleIsOver(), SettingRow, toShop() (+4 more)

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

### Community 24 - "config/shop.ts"
Cohesion: 0.18
Nodes (11): columns, reach, { shop }, socials, whatsapp, ways, whatsapp, phoneLink() (+3 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.08
Nodes (23): markFits(), onPhone(), accessories, asked, Asked, choices, fits, gone (+15 more)

### Community 26 - "catalog.ts"
Cohesion: 0.22
Nodes (13): Props, Props, Catalog, complete(), example, load(), photosFor(), count() (+5 more)

### Community 28 - "TradeIn.tsx"
Cohesion: 0.21
Nodes (11): key, label(), TradeIn(), useCount(), batteries, batteryFactor, Condition, conditions (+3 more)

### Community 29 - "DeskStock.tsx"
Cohesion: 0.10
Nodes (36): Props, DeskProduct, isBack(), looseName(), nameOf(), choicesOf(), keyOf(), Line (+28 more)

### Community 30 - "public.products"
Cohesion: 0.17
Nodes (16): public.delivery_zones, public.products, public.promo_codes, public.settings, public.price_order(), public.public_history(), public.price_order(), public.end_sale() (+8 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.20
Nodes (13): Grouped, groupOf(), groups, Kind, ownCategories(), taken, from(), pick() (+5 more)

### Community 32 - "Editor"
Cohesion: 0.14
Nodes (4): Editor(), submit(), text(), today()

### Community 33 - "photos.ts"
Cohesion: 0.25
Nodes (7): small(), srcset(), byModel, LibraryPhoto, photoCredits(), ProductImage, photos

### Community 34 - "[slug].astro"
Cohesion: 0.08
Nodes (25): toFinish(), lacks(), fitUnknown(), Known, otherSpecs(), ProofLabel, proofLabels, proofOf() (+17 more)

### Community 36 - "fit.ts"
Cohesion: 0.14
Nodes (20): cards, first, perModel, places, Props, rank(), ranked, row (+12 more)

### Community 37 - "pendulum"
Cohesion: 0.21
Nodes (10): pendulum(), paint(), release(), run(), show(), step(), still(), tick() (+2 more)

### Community 38 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.15
Nodes (15): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_change_password(), public.staff_login() (+7 more)

### Community 39 - "desk.ts"
Cohesion: 0.06
Nodes (93): zod, ApiError, body(), endpoint(), field, Limiter, messages, clearPages() (+85 more)

### Community 40 - "Header.astro"
Cohesion: 0.15
Nodes (14): bagCount(), linkFor(), listeners, model, myPhone(), counts, links, mine (+6 more)

### Community 41 - "20261224055737_baseline.sql"
Cohesion: 0.17
Nodes (12): categories_slug_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx, promo_codes_code_idx (+4 more)

### Community 42 - "apply"
Cohesion: 0.21
Nodes (14): match(), animate(), change(), apply(), arrive(), has(), looks(), made() (+6 more)

### Community 43 - "Desk.tsx"
Cohesion: 0.09
Nodes (34): preact, send(), areas, Desk(), leave(), load(), out(), save() (+26 more)

### Community 44 - "build-preview.mjs"
Cohesion: 0.15
Nodes (5): names, out, pages, sample, server

### Community 45 - "build-icons.mjs"
Cohesion: 0.33
Nodes (6): font, icon(), shot(), square(), Props, logo

### Community 46 - "terms.ts"
Cohesion: 0.22
Nodes (9): Props, Shop, Props, publicAuth(), bagTerms(), productTerms(), repairTerms(), term() (+1 more)

### Community 47 - "store.test.ts"
Cohesion: 0.22
Nodes (3): pool, raw(), rpc()

### Community 48 - "money.ts"
Cohesion: 0.20
Nodes (11): astro, json(), getCatalog(), groupName(), lowestPrice(), priceLabel(), sizesNow(), GET() (+3 more)

### Community 49 - "PhonePicker.astro"
Cohesion: 0.15
Nodes (12): centre(), chosen, curves, families, forget, go, groups, models (+4 more)

### Community 50 - "choice.ts"
Cohesion: 0.22
Nodes (11): anything, Match, pack(), Sold, unpack(), Wish, colourFamily(), items (+3 more)

### Community 51 - "advise"
Cohesion: 0.23
Nodes (11): vitest@^5.1.2, vitest, advise(), age(), byRank(), made(), idea(), item() (+3 more)

### Community 52 - "public.staff_save_product"
Cohesion: 0.31
Nodes (4): public.stock_alerts, public.staff_save_product(), public.staff_counts(), public.staff_save_product()

### Community 53 - "Buy.tsx"
Cohesion: 0.33
Nodes (4): Buy(), add(), choose(), showColor()

### Community 54 - "Handoff"
Cohesion: 0.18
Nodes (11): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 5. What failed, and why, 6. Next step, Code, Decisions and design (+3 more)

### Community 55 - "Roadmap"
Cohesion: 0.22
Nodes (9): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+1 more)

### Community 56 - "Page.astro"
Cohesion: 0.18
Nodes (4): help, canonical, Props, share

### Community 57 - "launch.md"
Cohesion: 0.32
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.29
Nodes (7): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, Putting it online

### Community 59 - "choose.astro"
Cohesion: 0.40
Nodes (9): Next, isAvailable(), isPreOwned(), pageCache, choicesOf(), isPhone(), kindOf(), options (+1 more)

### Community 60 - "Hero.astro"
Cohesion: 0.25
Nodes (6): curves, here, lines, Props, whatsapp, words

### Community 61 - "Icon.astro"
Cohesion: 0.32
Nodes (4): Props, points, IconName, icons

### Community 62 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 63 - "client/count.ts"
Cohesion: 0.53
Nodes (5): count(), countOnce(), countSearch(), Event, watchChat()

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (3): Filled, filled, waiting

### Community 65 - "@axe-core/playwright"
Cohesion: 0.50
Nodes (3): @axe-core/playwright@^4.14.1, @axe-core/playwright, pages

## Knowledge Gaps
- **2 isolated node(s):** `JWT_SECRET`, `astro/tsconfigs/strict`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 405 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getCatalog()` connect `money.ts` to `How it works`, `lib/shop.ts`, `shop/index.astro`, `catalog.ts`, `pages/index.astro`, `[slug].astro`, `fit.ts`, `desk.ts`, `terms.ts`, `choose.astro`, `Hero.astro`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **What connects `JWT_SECRET`, `astro/tsconfigs/strict` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `desk-types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08250355618776671 - nodes in this community are weakly interconnected._
- **Why does `How it works` connect `How it works` to `launch.md`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Should `Checkout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11742424242424243 - nodes in this community are weakly interconnected._
- **Why does `Catalogue` connect `How it works` to `money.ts`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._