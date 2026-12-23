# Graph Report - iphone-world  (2026-12-23)

## Corpus Check
- 134 files · ~67,440 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .example 1, .webmanifest 1)

## Summary
- 852 nodes · 2108 edges · 39 communities (34 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 17 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dc4bc7d0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- supabase.ts
- dependencies
- bag.ts
- build-sample.mjs
- scripts
- How it works
- Repair.tsx
- DeskProducts.tsx
- pendulum
- TradeIn.tsx
- package.json
- 20261224000000_checkout_repairs_trade_ins.sql
- store.test.ts
- Account.tsx
- Desk.tsx
- @playwright/test
- compilerOptions
- helpers.ts
- pages/index.astro
- gateway.mjs
- wave
- iPhone World: notes for the developer
- db-local.sh
- DeskPrices.tsx
- shop/index.astro
- catalog.ts
- DeskStock.tsx
- [slug].astro
- pages/index.astro
- Editor
- photos.ts
- build-preview.mjs
- build-icons.mjs
- kind.ts
- middleware.ts

## God Nodes (most connected - your core abstractions)
1. `Note()` - 40 edges
2. `money()` - 39 edges
3. `useSubmit()` - 33 edges
4. `send()` - 27 edges
5. `values()` - 24 edges
6. `ApiError` - 24 edges
7. `body()` - 24 edges
8. `rpc()` - 24 edges
9. `Field()` - 23 edges
10. `SendError` - 21 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `leave()` --calls--> `send()`  [EXTRACTED]
  src/islands/Desk.tsx → src/client/send.ts
- `submit()` --calls--> `SendError`  [EXTRACTED]
  src/islands/DeskProducts.tsx → src/client/send.ts
- `submit()` --calls--> `SendError`  [EXTRACTED]
  src/islands/DeskStock.tsx → src/client/send.ts
- `GET()` --calls--> `getCatalog()`  [EXTRACTED]
  src/pages/sitemap.xml.ts → src/lib/catalog.ts

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`

## Communities (39 total, 5 thin omitted)

### Community 0 - "supabase.ts"
Cohesion: 0.05
Nodes (92): zod, ApiError, body(), endpoint(), field, Limiter, messages, clearPages() (+84 more)

### Community 1 - "dependencies"
Cohesion: 0.13
Nodes (13): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+5 more)

### Community 2 - "bag.ts"
Cohesion: 0.10
Nodes (24): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+16 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.14
Nodes (16): categories, extra(), phone(), product(), products, q(), repair, repairPrices (+8 more)

### Community 4 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 5 - "How it works"
Cohesion: 0.06
Nodes (32): Catalogue, Finding things, How it works, Motion, Notifications, Old links, Orders, Pages and islands (+24 more)

### Community 6 - "Repair.tsx"
Cohesion: 0.09
Nodes (31): orderSteps, repairModels, repairName(), RepairSlug, repairSteps, statusText, tradeInSteps, visitTimes (+23 more)

### Community 7 - "DeskProducts.tsx"
Cohesion: 0.16
Nodes (13): SendError, Props, DeskProduct, blank, Categories(), Draft, edit(), shrink() (+5 more)

### Community 8 - "pendulum"
Cohesion: 0.09
Nodes (23): filler, find(), meaning(), split(), pendulum(), paint(), release(), run() (+15 more)

### Community 9 - "TradeIn.tsx"
Cohesion: 0.12
Nodes (36): preact, send(), Ask(), submit(), Buy(), pick(), showColor(), StockAlert() (+28 more)

### Community 10 - "package.json"
Cohesion: 0.12
Nodes (21): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, cf@^1.4.0, pg@^8.23.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+13 more)

### Community 11 - "20261224000000_checkout_repairs_trade_ins.sql"
Cohesion: 0.05
Nodes (67): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+59 more)

### Community 12 - "store.test.ts"
Cohesion: 0.22
Nodes (5): vitest@^5.1.2, vitest, pool, raw(), rpc()

### Community 13 - "Account.tsx"
Cohesion: 0.18
Nodes (16): @supabase/auth-js, accessToken(), authClient(), AuthConfig, Account(), Activity, Door(), flip() (+8 more)

### Community 14 - "Desk.tsx"
Cohesion: 0.09
Nodes (31): areas, Desk(), leave(), load(), save(), readHash(), Alert, Area (+23 more)

### Community 15 - "@playwright/test"
Cohesion: 0.50
Nodes (3): @playwright/test@^1.66.1, launchOptions, @playwright/test

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.24
Nodes (8): addPhone(), choose(), fillCheckout(), phoneNumber(), test, pages, areas, owner

### Community 19 - "pages/index.astro"
Cohesion: 0.05
Nodes (35): bagCount(), waiting, columns, reach, { shop }, socials, whatsapp, counts (+27 more)

### Community 20 - "gateway.mjs"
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

### Community 24 - "DeskPrices.tsx"
Cohesion: 0.23
Nodes (10): Part, Promo, AddLine(), Cell(), blur(), num(), Prices(), Promos() (+2 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.13
Nodes (19): groupOf(), isAccessory(), moved, oldShopLink(), animate(), apply(), grid, inStock (+11 more)

### Community 26 - "catalog.ts"
Cohesion: 0.17
Nodes (17): DeskData, Props, Catalog, complete(), example, load(), photosFor(), forgetShop() (+9 more)

### Community 29 - "DeskStock.tsx"
Cohesion: 0.14
Nodes (15): Movement, Book(), download(), Move(), submit(), Reason, reasons, Stock() (+7 more)

### Community 30 - "[slug].astro"
Cohesion: 0.12
Nodes (24): Props, sale, json(), conditionLabel(), isAvailable(), isPreOwned(), groupName(), onSale() (+16 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.16
Nodes (11): Props, points, repairs, groups, ownCategories(), from(), pick(), rank() (+3 more)

### Community 32 - "Editor"
Cohesion: 0.18
Nodes (4): Editor(), add(), submit(), text()

### Community 33 - "photos.ts"
Cohesion: 0.24
Nodes (6): Props, byModel, LibraryPhoto, photoCredits(), srcset(), photos

### Community 34 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 35 - "build-icons.mjs"
Cohesion: 0.33
Nodes (6): font, icon(), shot(), square(), Props, logo

### Community 36 - "kind.ts"
Cohesion: 0.40
Nodes (5): Grouped, isPhone(), Kind, kindOf(), taken

## Knowledge Gaps
- **2 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 294 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `preact` connect `TradeIn.tsx` to `dependencies`, `bag.ts`, `Repair.tsx`, `DeskProducts.tsx`, `pendulum`, `package.json`, `Account.tsx`, `Desk.tsx`, `DeskPrices.tsx`, `DeskStock.tsx`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.052296436797181954 - nodes in this community are weakly interconnected._
- **Why does `getCatalog()` connect `supabase.ts` to `dependencies`, `How it works`, `pages/index.astro`, `shop/index.astro`, `catalog.ts`, `[slug].astro`, `pages/index.astro`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.1323529411764706 - nodes in this community are weakly interconnected._
- **Why does `Catalogue` connect `How it works` to `supabase.ts`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `bag.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10338680926916222 - nodes in this community are weakly interconnected._