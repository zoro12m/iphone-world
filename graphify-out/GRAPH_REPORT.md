# Graph Report - iphone-world  (2026-12-23)

## Corpus Check
- 103 files · ~44,063 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .example 1, .webmanifest 1)

## Summary
- 643 nodes · 1466 edges · 29 communities (25 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9f8522b8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- supabase.ts
- catalog.ts
- Checkout.tsx
- build-sample.mjs
- Page.astro
- How it works
- Repair.tsx
- useSubmit
- pendulum
- TradeIn.tsx
- package.json
- 20261224000000_checkout_repairs_trade_ins.sql
- dependencies
- Account.tsx
- Desk.tsx
- store.test.ts
- compilerOptions
- helpers.ts
- scripts
- Truck.tsx
- gateway.mjs
- wave
- iPhone World: notes for the developer
- db-local.sh
- DeskPrices.tsx
- send.ts
- engines

## God Nodes (most connected - your core abstractions)
1. `Note()` - 24 edges
2. `useSubmit()` - 24 edges
3. `money()` - 21 edges
4. `body()` - 20 edges
5. `ApiError` - 19 edges
6. `rpc()` - 18 edges
7. `SendError` - 17 edges
8. `Field()` - 17 edges
9. `values()` - 17 edges
10. `getCatalog()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `Desk()` --indirect_call--> `repairName()`  [INFERRED]
  src/islands/Desk.tsx → src/config/services.ts
- `public.repair_bookings` --references--> `auth.users`  [EXTRACTED]
  supabase/migrations/20261223221518_checkout_repairs_trade_ins.sql → tests/support/supabase-shim.sql
- `public.trade_in_requests` --references--> `auth.users`  [EXTRACTED]
  supabase/migrations/20261223221518_checkout_repairs_trade_ins.sql → tests/support/supabase-shim.sql
- `schedule()` --indirect_call--> `update()`  [INFERRED]
  src/components/Exploded.astro → src/lib/supabase.ts

## Import Cycles
- None detected.

## Communities (29 total, 4 thin omitted)

### Community 0 - "supabase.ts"
Cohesion: 0.06
Nodes (75): zod, list, root, schedule(), repairs, ApiError, body(), endpoint() (+67 more)

### Community 1 - "catalog.ts"
Cohesion: 0.06
Nodes (65): kind, Props, root, Props, Props, Props, Thumb(), Props (+57 more)

### Community 2 - "Checkout.tsx"
Cohesion: 0.18
Nodes (16): addToBag(), bagLines(), clearBag(), lineKey(), listeners, onBag(), save(), setQty() (+8 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.11
Nodes (20): air, base16, base17, categories, extra(), phone(), pro18, product() (+12 more)

### Community 4 - "Page.astro"
Cohesion: 0.07
Nodes (22): font, icon(), shot(), square(), bagCount(), socials, whatsapp, counts (+14 more)

### Community 5 - "How it works"
Cohesion: 0.07
Nodes (27): Catalogue, How it works, Motion, Notifications, Orders, Pages and islands, Security, Staff desk (+19 more)

### Community 6 - "Repair.tsx"
Cohesion: 0.15
Nodes (16): orderSteps, repairModels, repairName(), RepairSlug, repairSteps, statusText, tradeInSteps, visitTimes (+8 more)

### Community 7 - "useSubmit"
Cohesion: 0.13
Nodes (16): SendError, Props, blank, DeskProduct, Draft, edit(), Editor(), add() (+8 more)

### Community 8 - "pendulum"
Cohesion: 0.13
Nodes (17): Line, pendulum(), aim(), measure(), paint(), release(), run(), shape() (+9 more)

### Community 9 - "TradeIn.tsx"
Cohesion: 0.18
Nodes (21): preact, Ask(), Buy(), add(), pick(), StockAlert(), sweep(), Login() (+13 more)

### Community 10 - "package.json"
Cohesion: 0.15
Nodes (17): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, cf@^1.4.0, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3, name (+9 more)

### Community 11 - "20261224000000_checkout_repairs_trade_ins.sql"
Cohesion: 0.06
Nodes (52): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+44 more)

### Community 12 - "dependencies"
Cohesion: 0.15
Nodes (12): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+4 more)

### Community 13 - "Account.tsx"
Cohesion: 0.17
Nodes (17): @supabase/auth-js, accessToken(), authClient(), AuthConfig, Account(), Activity, Door(), flip() (+9 more)

### Community 14 - "Desk.tsx"
Cohesion: 0.15
Nodes (18): send(), submit(), Booking, closed, Desk(), load(), save(), fresh (+10 more)

### Community 15 - "store.test.ts"
Cohesion: 0.17
Nodes (7): pg@^8.23.1, vitest@^5.1.2, pg, vitest, pool, raw(), rpc()

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.26
Nodes (9): @playwright/test@^1.66.1, launchOptions, @playwright/test, addPhone(), choose(), fillCheckout(), phoneNumber(), test (+1 more)

### Community 18 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, build:local, check, db, deploy, dev, icons (+3 more)

### Community 19 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 20 - "gateway.mjs"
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

### Community 24 - "DeskPrices.tsx"
Cohesion: 0.36
Nodes (8): DeskData, Save, AddLine(), Cell(), blur(), DeskZone, num(), Prices()

## Knowledge Gaps
- **2 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 224 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `preact` connect `TradeIn.tsx` to `Checkout.tsx`, `Repair.tsx`, `useSubmit`, `package.json`, `dependencies`, `Account.tsx`, `Desk.tsx`, `Truck.tsx`, `DeskPrices.tsx`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.056105610561056105 - nodes in this community are weakly interconnected._
- **Why does `getCatalog()` connect `catalog.ts` to `supabase.ts`, `Page.astro`, `How it works`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Should `catalog.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.059319482083709726 - nodes in this community are weakly interconnected._
- **Why does `Catalogue` connect `How it works` to `catalog.ts`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11067193675889328 - nodes in this community are weakly interconnected._