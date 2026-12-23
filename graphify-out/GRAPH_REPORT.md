# Graph Report - iphone-world  (2026-12-23)

## Corpus Check
- 114 files · ~47,516 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .example 1, .webmanifest 1)

## Summary
- 675 nodes · 1532 edges · 29 communities (27 shown, 2 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0e9212b8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- supabase.ts
- [slug].astro
- bag.ts
- build-sample.mjs
- Page.astro
- How it works
- Repair.tsx
- useSubmit
- pendulum
- TradeIn.tsx
- package.json
- 20261224000000_checkout_repairs_trade_ins.sql
- money
- Account.tsx
- Desk.tsx
- Page.astro
- compilerOptions
- helpers.ts
- pages/index.astro
- gateway.mjs
- wave
- iPhone World: notes for the developer
- db-local.sh
- DeskPrices.tsx
- catalog.ts
- shop/index.astro
- api/find.ts

## God Nodes (most connected - your core abstractions)
1. `money()` - 25 edges
2. `Note()` - 24 edges
3. `useSubmit()` - 24 edges
4. `body()` - 20 edges
5. `ApiError` - 19 edges
6. `rpc()` - 18 edges
7. `send()` - 18 edges
8. `getCatalog()` - 18 edges
9. `SendError` - 17 edges
10. `Field()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `Desk()` --indirect_call--> `repairName()`  [INFERRED]
  src/islands/Desk.tsx → src/config/services.ts
- `from()` --calls--> `money()`  [EXTRACTED]
  src/pages/index.astro → src/lib/money.ts
- `public.repair_bookings` --references--> `auth.users`  [EXTRACTED]
  supabase/migrations/20261223221518_checkout_repairs_trade_ins.sql → tests/support/supabase-shim.sql
- `public.trade_in_requests` --references--> `auth.users`  [EXTRACTED]
  supabase/migrations/20261223221518_checkout_repairs_trade_ins.sql → tests/support/supabase-shim.sql

## Import Cycles
- None detected.

## Communities (29 total, 2 thin omitted)

### Community 0 - "supabase.ts"
Cohesion: 0.06
Nodes (71): zod, ApiError, body(), endpoint(), field, json(), Limiter, messages (+63 more)

### Community 1 - "[slug].astro"
Cohesion: 0.14
Nodes (16): Props, sale, conditionLabel(), isAvailable(), small(), srcset(), GET(), ask (+8 more)

### Community 2 - "bag.ts"
Cohesion: 0.09
Nodes (28): addToBag(), bagCount(), bagLines(), clearBag(), lineKey(), listeners, onBag(), save() (+20 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.09
Nodes (22): font, icon(), shot(), square(), categories, extra(), phone(), product() (+14 more)

### Community 4 - "Page.astro"
Cohesion: 0.21
Nodes (9): example, getCatalog(), load(), withPhotos(), photosFor(), publicAuth(), ideas, steps (+1 more)

### Community 5 - "How it works"
Cohesion: 0.06
Nodes (29): Catalogue, Finding things, How it works, Motion, Notifications, Orders, Pages and islands, Security (+21 more)

### Community 6 - "Repair.tsx"
Cohesion: 0.15
Nodes (17): orderSteps, repairModels, repairName(), repairs, RepairSlug, tradeInSteps, visitTimes, Booked (+9 more)

### Community 7 - "useSubmit"
Cohesion: 0.15
Nodes (13): SendError, Save, blank, Draft, edit(), Editor(), add(), submit() (+5 more)

### Community 8 - "pendulum"
Cohesion: 0.16
Nodes (13): pendulum(), paint(), release(), run(), show(), step(), still(), tick() (+5 more)

### Community 9 - "TradeIn.tsx"
Cohesion: 0.15
Nodes (19): preact, send(), submissionKey(), Ask(), submit(), submit(), Login(), submit() (+11 more)

### Community 10 - "package.json"
Cohesion: 0.05
Nodes (46): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+38 more)

### Community 11 - "20261224000000_checkout_repairs_trade_ins.sql"
Cohesion: 0.06
Nodes (52): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+44 more)

### Community 12 - "money"
Cohesion: 0.22
Nodes (11): Buy(), pick(), Props, showColor(), StockAlert(), cents, lowestPrice(), money() (+3 more)

### Community 13 - "Account.tsx"
Cohesion: 0.18
Nodes (16): @supabase/auth-js, accessToken(), authClient(), AuthConfig, Account(), Activity, Door(), flip() (+8 more)

### Community 14 - "Desk.tsx"
Cohesion: 0.13
Nodes (21): repairSteps, statusText, Booking, closed, Desk(), load(), save(), DeskData (+13 more)

### Community 15 - "Page.astro"
Cohesion: 0.18
Nodes (4): waiting, canonical, Props, share

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.26
Nodes (9): @playwright/test@^1.66.1, launchOptions, @playwright/test, addPhone(), choose(), fillCheckout(), phoneNumber(), test (+1 more)

### Community 19 - "pages/index.astro"
Cohesion: 0.10
Nodes (19): Props, columns, reach, socials, whatsapp, Props, help, ways (+11 more)

### Community 20 - "gateway.mjs"
Cohesion: 0.13
Nodes (10): pool, raw(), rpc(), b64(), files, jwt(), session(), telegram (+2 more)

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
Cohesion: 0.57
Nodes (6): AddLine(), Cell(), blur(), num(), Prices(), useSubmit()

### Community 29 - "catalog.ts"
Cohesion: 0.16
Nodes (14): Props, Props, Catalog, byModel, LibraryPhoto, photoCredits(), Category, Product (+6 more)

### Community 30 - "shop/index.astro"
Cohesion: 0.10
Nodes (25): isPreOwned(), Group, groupOf(), groups, isPhone(), Kind, kindOf(), onSale() (+17 more)

### Community 31 - "api/find.ts"
Cohesion: 0.21
Nodes (11): filler, find(), meaning(), split(), answers(), Finder(), load(), submit() (+3 more)

## Knowledge Gaps
- **2 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 240 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `preact` connect `TradeIn.tsx` to `bag.ts`, `Repair.tsx`, `useSubmit`, `package.json`, `money`, `Account.tsx`, `Desk.tsx`, `DeskPrices.tsx`, `api/find.ts`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.060352233676975946 - nodes in this community are weakly interconnected._
- **Why does `getCatalog()` connect `Page.astro` to `supabase.ts`, `[slug].astro`, `How it works`, `pages/index.astro`, `shop/index.astro`, `api/find.ts`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Should `[slug].astro` be split into smaller, more focused modules?**
  _Cohesion score 0.1437908496732026 - nodes in this community are weakly interconnected._
- **Why does `Catalogue` connect `How it works` to `Page.astro`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `bag.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08961593172119488 - nodes in this community are weakly interconnected._