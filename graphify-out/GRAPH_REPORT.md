# Graph Report - iphone-world  (2026-12-24)

## Corpus Check
- 135 files · ~68,076 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .example 1, .webmanifest 1)

## Summary
- 855 nodes · 2117 edges · 37 communities (34 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 17 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `081c0f04`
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
- pendulum
- TradeIn.tsx
- package.json
- 20261224055924_checkout_repairs_trade_ins.sql
- ui.tsx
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
- DeskPrices.tsx
- shop/index.astro
- catalog.ts
- desk-types.ts
- DeskStock.tsx
- [slug].astro
- pages/index.astro
- Editor
- photos.ts
- [slug].astro
- kind.ts

## God Nodes (most connected - your core abstractions)
1. `Note()` - 40 edges
2. `money()` - 39 edges
3. `useSubmit()` - 33 edges
4. `send()` - 27 edges
5. `ApiError` - 24 edges
6. `body()` - 24 edges
7. `rpc()` - 24 edges
8. `values()` - 24 edges
9. `Field()` - 23 edges
10. `SendError` - 21 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `from()` --calls--> `money()`  [EXTRACTED]
  src/pages/index.astro → src/lib/money.ts
- `public.repair_bookings` --references--> `auth.users`  [EXTRACTED]
  supabase/migrations/20261224055924_checkout_repairs_trade_ins.sql → tests/support/supabase-shim.sql
- `public.trade_in_requests` --references--> `auth.users`  [EXTRACTED]
  supabase/migrations/20261224055924_checkout_repairs_trade_ins.sql → tests/support/supabase-shim.sql
- `submit()` --calls--> `SendError`  [EXTRACTED]
  src/islands/DeskProducts.tsx → src/client/send.ts

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`

## Communities (37 total, 3 thin omitted)

### Community 0 - "supabase.ts"
Cohesion: 0.05
Nodes (92): zod, ApiError, body(), endpoint(), field, Limiter, messages, clearPages() (+84 more)

### Community 1 - "dependencies"
Cohesion: 0.13
Nodes (13): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+5 more)

### Community 2 - "bag.ts"
Cohesion: 0.10
Nodes (26): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+18 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.08
Nodes (22): font, icon(), shot(), square(), categories, extra(), phone(), product() (+14 more)

### Community 4 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 5 - "How it works"
Cohesion: 0.06
Nodes (32): Catalogue, Finding things, How it works, Motion, Notifications, Old links, Orders, Pages and islands (+24 more)

### Community 6 - "Track.tsx"
Cohesion: 0.20
Nodes (11): orderSteps, RepairSlug, repairSteps, statusText, tradeInSteps, Found, Journey(), next (+3 more)

### Community 7 - "DeskProducts.tsx"
Cohesion: 0.19
Nodes (11): SendError, Go, blank, Categories(), Draft, edit(), shrink(), Typed (+3 more)

### Community 8 - "pendulum"
Cohesion: 0.09
Nodes (23): filler, find(), meaning(), split(), pendulum(), paint(), release(), run() (+15 more)

### Community 9 - "TradeIn.tsx"
Cohesion: 0.14
Nodes (30): Ask(), submit(), Buy(), pick(), showColor(), StockAlert(), Mark(), Login() (+22 more)

### Community 10 - "package.json"
Cohesion: 0.12
Nodes (21): devDependencies, @astrojs/check@^0.9.12, cf@^1.4.0, pg@^8.23.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3, vitest@^5.1.2 (+13 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.05
Nodes (67): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+59 more)

### Community 12 - "ui.tsx"
Cohesion: 0.14
Nodes (15): preact, send(), IconName, icons, Customers(), Bars(), count(), roundUp() (+7 more)

### Community 13 - "Account.tsx"
Cohesion: 0.11
Nodes (23): @supabase/auth-js, accessToken(), authClient(), AuthConfig, visitTimes, Account(), Activity, Door() (+15 more)

### Community 14 - "Desk.tsx"
Cohesion: 0.13
Nodes (20): areas, Desk(), leave(), load(), save(), readHash(), Area, runsLow() (+12 more)

### Community 15 - "@playwright/test"
Cohesion: 0.50
Nodes (3): @playwright/test@^1.66.1, launchOptions, @playwright/test

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.19
Nodes (12): @axe-core/playwright@^4.14.1, @axe-core/playwright, headers, addPhone(), choose(), fillCheckout(), owner, phoneNumber() (+4 more)

### Community 19 - "pages/index.astro"
Cohesion: 0.05
Nodes (35): bagCount(), waiting, Props, columns, reach, { shop }, socials, whatsapp (+27 more)

### Community 20 - "build-preview.mjs"
Cohesion: 0.08
Nodes (15): names, out, pages, sample, server, pool, raw(), rpc() (+7 more)

### Community 21 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 22 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "DeskPrices.tsx"
Cohesion: 0.22
Nodes (10): repairModels, Part, Promo, Cell(), blur(), num(), Prices(), Promos() (+2 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.14
Nodes (13): animate(), apply(), grid, inStock, items, max, moved, params (+5 more)

### Community 26 - "catalog.ts"
Cohesion: 0.23
Nodes (12): Props, Catalog, complete(), example, load(), pageCache, photosFor(), Category (+4 more)

### Community 28 - "desk-types.ts"
Cohesion: 0.13
Nodes (21): Props, Alert, Booking, closed, Customer, DeskCategory, DeskData, DeskProduct (+13 more)

### Community 29 - "DeskStock.tsx"
Cohesion: 0.16
Nodes (14): Movement, nameOf(), Book(), download(), Move(), submit(), Reason, reasons (+6 more)

### Community 30 - "[slug].astro"
Cohesion: 0.22
Nodes (13): Props, sale, repairName(), json(), conditionLabel(), isPreOwned(), groupName(), onSale() (+5 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.31
Nodes (8): repairs, isAvailable(), from(), pick(), rank(), rows, schema, tiles

### Community 32 - "Editor"
Cohesion: 0.18
Nodes (4): Editor(), add(), submit(), text()

### Community 33 - "photos.ts"
Cohesion: 0.22
Nodes (7): Props, byModel, LibraryPhoto, photoCredits(), srcset(), ProductImage, photos

### Community 34 - "[slug].astro"
Cohesion: 0.17
Nodes (11): lowestPrice(), ask, credits, facts, forIsland, gallery, group, phone (+3 more)

### Community 36 - "kind.ts"
Cohesion: 0.16
Nodes (15): Grouped, groupOf(), groups, isAccessory(), isPhone(), Kind, kindOf(), ownCategories() (+7 more)

## Knowledge Gaps
- **2 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 295 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `preact` connect `ui.tsx` to `dependencies`, `bag.ts`, `Track.tsx`, `DeskProducts.tsx`, `pendulum`, `TradeIn.tsx`, `package.json`, `Account.tsx`, `Desk.tsx`, `DeskPrices.tsx`, `desk-types.ts`, `DeskStock.tsx`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.052296436797181954 - nodes in this community are weakly interconnected._
- **Why does `getCatalog()` connect `supabase.ts` to `dependencies`, `How it works`, `pages/index.astro`, `shop/index.astro`, `catalog.ts`, `[slug].astro`, `pages/index.astro`, `[slug].astro`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.1323529411764706 - nodes in this community are weakly interconnected._
- **Why does `Catalogue` connect `How it works` to `supabase.ts`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `bag.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._