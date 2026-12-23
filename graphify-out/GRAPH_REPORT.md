# Graph Report - iphone-world  (2026-12-23)

## Corpus Check
- 116 files · ~49,000 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .example 1, .webmanifest 1)

## Summary
- 688 nodes · 1549 edges · 28 communities (25 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `248f9563`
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
- useSubmit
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
- build-preview.mjs
- wave
- iPhone World: notes for the developer
- db-local.sh
- DeskPrices.tsx
- catalog.ts

## God Nodes (most connected - your core abstractions)
1. `money()` - 25 edges
2. `Note()` - 24 edges
3. `useSubmit()` - 24 edges
4. `body()` - 20 edges
5. `ApiError` - 19 edges
6. `send()` - 18 edges
7. `getCatalog()` - 18 edges
8. `rpc()` - 18 edges
9. `SendError` - 17 edges
10. `Field()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `submit()` --calls--> `SendError`  [EXTRACTED]
  src/islands/DeskProducts.tsx → src/client/send.ts
- `Desk()` --indirect_call--> `repairName()`  [INFERRED]
  src/islands/Desk.tsx → src/config/services.ts
- `look()` --calls--> `values()`  [EXTRACTED]
  src/islands/Track.tsx → src/islands/ui.tsx
- `from()` --calls--> `money()`  [EXTRACTED]
  src/pages/index.astro → src/lib/money.ts

## Import Cycles
- None detected.

## Communities (28 total, 3 thin omitted)

### Community 0 - "supabase.ts"
Cohesion: 0.06
Nodes (70): zod, ApiError, body(), endpoint(), field, Limiter, messages, forgetCatalog() (+62 more)

### Community 1 - "dependencies"
Cohesion: 0.15
Nodes (12): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+4 more)

### Community 2 - "bag.ts"
Cohesion: 0.08
Nodes (32): addToBag(), bagCount(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag() (+24 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.14
Nodes (16): categories, extra(), phone(), product(), products, q(), repair, repairPrices (+8 more)

### Community 4 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 5 - "How it works"
Cohesion: 0.06
Nodes (29): Catalogue, Finding things, How it works, Motion, Notifications, Orders, Pages and islands, Security (+21 more)

### Community 6 - "Repair.tsx"
Cohesion: 0.13
Nodes (21): orderSteps, repairModels, repairName(), repairs, RepairSlug, repairSteps, statusText, tradeInSteps (+13 more)

### Community 7 - "useSubmit"
Cohesion: 0.13
Nodes (14): Props, Save, blank, DeskProduct, Draft, edit(), Editor(), add() (+6 more)

### Community 8 - "pendulum"
Cohesion: 0.09
Nodes (23): filler, find(), meaning(), split(), pendulum(), paint(), release(), run() (+15 more)

### Community 9 - "TradeIn.tsx"
Cohesion: 0.15
Nodes (19): preact, Ask(), submit(), Buy(), pick(), showColor(), StockAlert(), key (+11 more)

### Community 10 - "package.json"
Cohesion: 0.12
Nodes (21): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, cf@^1.4.0, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3, vitest@^5.1.2 (+13 more)

### Community 11 - "20261224000000_checkout_repairs_trade_ins.sql"
Cohesion: 0.06
Nodes (52): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+44 more)

### Community 12 - "store.test.ts"
Cohesion: 0.20
Nodes (5): pg@^8.23.1, pg, pool, raw(), rpc()

### Community 13 - "Account.tsx"
Cohesion: 0.14
Nodes (20): @supabase/auth-js, accessToken(), authClient(), AuthConfig, SendError, Account(), Activity, Door() (+12 more)

### Community 14 - "Desk.tsx"
Cohesion: 0.16
Nodes (18): send(), Booking, closed, Desk(), load(), save(), fresh, List() (+10 more)

### Community 15 - "@playwright/test"
Cohesion: 0.50
Nodes (3): @playwright/test@^1.66.1, launchOptions, @playwright/test

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.41
Nodes (6): addPhone(), choose(), fillCheckout(), phoneNumber(), test, pages

### Community 19 - "pages/index.astro"
Cohesion: 0.07
Nodes (21): waiting, Props, columns, reach, socials, whatsapp, Props, help (+13 more)

### Community 20 - "build-preview.mjs"
Cohesion: 0.08
Nodes (18): font, icon(), shot(), square(), names, out, pages, sample (+10 more)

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
Cohesion: 0.42
Nodes (8): DeskData, AddLine(), Cell(), blur(), DeskZone, num(), Prices(), useSubmit()

### Community 30 - "catalog.ts"
Cohesion: 0.05
Nodes (69): Props, Props, sale, Props, json(), Catalog, conditionLabel(), example (+61 more)

## Knowledge Gaps
- **2 isolated node(s):** `JWT_SECRET`, `astro/tsconfigs/strict`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 248 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `preact` connect `TradeIn.tsx` to `dependencies`, `bag.ts`, `Repair.tsx`, `useSubmit`, `pendulum`, `package.json`, `Account.tsx`, `Desk.tsx`, `DeskPrices.tsx`?**
  _High betweenness centrality (0.110) - this node is a cross-community bridge._
- **What connects `JWT_SECRET`, `astro/tsconfigs/strict` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06118421052631579 - nodes in this community are weakly interconnected._
- **Why does `getCatalog()` connect `catalog.ts` to `supabase.ts`, `How it works`, `pages/index.astro`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Should `bag.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07505285412262157 - nodes in this community are weakly interconnected._
- **Why does `Catalogue` connect `How it works` to `catalog.ts`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.14035087719298245 - nodes in this community are weakly interconnected._