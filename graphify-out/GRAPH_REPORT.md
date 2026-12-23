# Graph Report - iphone-world  (2026-12-23)

## Corpus Check
- 103 files · ~43,499 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .example 1, .webmanifest 1)

## Summary
- 641 nodes · 1464 edges · 29 communities (27 shown, 2 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `87ea07ee`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- supabase.ts
- art.ts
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
- [slug].astro
- Account.tsx
- Desk.tsx
- catalog.ts
- compilerOptions
- pages/index.astro
- scripts
- shop/index.astro
- gateway.mjs
- wave
- iPhone World: notes for the developer
- db-local.sh
- DeskPrices.tsx
- getCatalog
- Repair.tsx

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
- `schedule()` --indirect_call--> `update()`  [INFERRED]
  src/components/Exploded.astro → src/lib/supabase.ts
- `Desk()` --indirect_call--> `repairName()`  [INFERRED]
  src/islands/Desk.tsx → src/config/services.ts
- `public.repair_bookings` --references--> `auth.users`  [EXTRACTED]
  supabase/migrations/20261224000000_checkout_repairs_trade_ins.sql → tests/support/supabase-shim.sql
- `public.trade_in_requests` --references--> `auth.users`  [EXTRACTED]
  supabase/migrations/20261224000000_checkout_repairs_trade_ins.sql → tests/support/supabase-shim.sql

## Import Cycles
- None detected.

## Communities (29 total, 2 thin omitted)

### Community 0 - "supabase.ts"
Cohesion: 0.06
Nodes (74): zod, list, root, schedule(), ApiError, body(), endpoint(), field (+66 more)

### Community 1 - "art.ts"
Cohesion: 0.21
Nodes (14): kind, Props, root, accessory(), ArtKind, flash(), lens(), mic() (+6 more)

### Community 2 - "Checkout.tsx"
Cohesion: 0.08
Nodes (30): addToBag(), bagCount(), bagLines(), clearBag(), lineKey(), listeners, onBag(), save() (+22 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.07
Nodes (26): font, icon(), shot(), square(), air, base16, base17, categories (+18 more)

### Community 4 - "Page.astro"
Cohesion: 0.17
Nodes (7): socials, whatsapp, shop, whatsappLink(), canonical, Props, share

### Community 5 - "How it works"
Cohesion: 0.07
Nodes (25): Catalogue, How it works, Motion, Notifications, Orders, Pages and islands, Security, Staff desk (+17 more)

### Community 6 - "Repair.tsx"
Cohesion: 0.21
Nodes (11): orderSteps, repairName(), RepairSlug, repairSteps, statusText, tradeInSteps, Found, Journey() (+3 more)

### Community 7 - "useSubmit"
Cohesion: 0.11
Nodes (20): SendError, submit(), explain(), Props, blank, DeskProduct, Draft, edit() (+12 more)

### Community 8 - "pendulum"
Cohesion: 0.13
Nodes (17): Line, pendulum(), aim(), measure(), paint(), release(), run(), shape() (+9 more)

### Community 9 - "TradeIn.tsx"
Cohesion: 0.18
Nodes (23): preact, send(), Ask(), submit(), Buy(), pick(), StockAlert(), sweep() (+15 more)

### Community 10 - "package.json"
Cohesion: 0.06
Nodes (44): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+36 more)

### Community 11 - "20261224000000_checkout_repairs_trade_ins.sql"
Cohesion: 0.06
Nodes (52): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+44 more)

### Community 12 - "[slug].astro"
Cohesion: 0.22
Nodes (13): Props, Thumb(), artColor(), artKind(), isPhoneArt(), productArt(), ask, facts (+5 more)

### Community 13 - "Account.tsx"
Cohesion: 0.18
Nodes (15): @supabase/auth-js, accessToken(), authClient(), AuthConfig, Account(), Activity, Door(), flip() (+7 more)

### Community 14 - "Desk.tsx"
Cohesion: 0.16
Nodes (17): Booking, closed, Desk(), load(), save(), fresh, List(), Message (+9 more)

### Community 15 - "catalog.ts"
Cohesion: 0.27
Nodes (9): Props, Props, Catalog, Category, Product, ProductImage, RepairPrice, TradeInValue (+1 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "pages/index.astro"
Cohesion: 0.25
Nodes (12): Props, conditionLabel(), isAvailable(), isPreOwned(), lowestPrice(), priceLabel(), extras, isPhone() (+4 more)

### Community 18 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, build:local, check, db, deploy, dev, icons (+3 more)

### Community 19 - "shop/index.astro"
Cohesion: 0.20
Nodes (10): animate(), apply(), grid, group(), items, names, params, search (+2 more)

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
Cohesion: 0.31
Nodes (9): repairs, DeskData, Save, AddLine(), Cell(), blur(), DeskZone, num() (+1 more)

### Community 25 - "getCatalog"
Cohesion: 0.31
Nodes (4): getCatalog(), load(), publicAuth(), GET()

### Community 26 - "Repair.tsx"
Cohesion: 0.22
Nodes (5): submissionKey(), repairModels, visitTimes, Booked, key

## Knowledge Gaps
- **2 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 222 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `preact` connect `TradeIn.tsx` to `Checkout.tsx`, `Repair.tsx`, `useSubmit`, `package.json`, `Account.tsx`, `Desk.tsx`, `DeskPrices.tsx`, `Repair.tsx`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.056633663366336635 - nodes in this community are weakly interconnected._
- **Why does `getCatalog()` connect `getCatalog` to `supabase.ts`, `How it works`, `[slug].astro`, `catalog.ts`, `pages/index.astro`, `shop/index.astro`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Should `Checkout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07926829268292683 - nodes in this community are weakly interconnected._
- **Why does `Catalogue` connect `How it works` to `getCatalog`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.07394957983193277 - nodes in this community are weakly interconnected._