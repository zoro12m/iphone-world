# Graph Report - iphone-world  (2026-12-25)

## Corpus Check
- 201 files · ~168,535 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 1598 nodes · 4525 edges · 85 communities (76 shown, 9 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dd70a960`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- DeskWork.tsx
- package.json
- money
- build-sample.mjs
- scripts
- How it works
- NewOrder
- DeskProducts.tsx
- Repair.tsx
- lib/ledger.ts
- lib/backup.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- Note
- Finder.tsx
- choice.ts
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- catalog.ts
- desk.ts
- Account.tsx
- iPhone World: notes for the developer
- db-local.sh
- DeskDashboard.tsx
- shop/index.astro
- push.ts
- backup.test.ts
- DeskStock.tsx
- public.orders
- pages/index.astro
- api.ts
- astro
- [slug].astro
- photos.ts
- pendulum
- 20261224101238_stock_per_colour_and_size.sql
- alerts.spec.ts
- ledger.spec.ts
- public.staff_login
- 20261226090000_ledger_phones.sql
- Desk.tsx
- store.test.ts
- public.products
- QuickHelp.astro
- Checkout.tsx
- TradeIn.tsx
- Store
- choose.astro
- staff.ts
- public.staff_counts
- Editor
- Handoff
- Roadmap
- desk-types.ts
- launch.md
- Putting it online
- config/shop.ts
- types.ts
- FitsRow.astro
- Icon.astro
- early.ts
- ref_node_fs
- DeskLedger.tsx
- Header.astro
- gateway.mjs
- pendulums
- build-preview.mjs
- Truck.tsx
- Buy
- bag.ts
- Linking the shop with the money ledger
- public.price_order
- Hero.astro
- Page.astro
- read
- wave
- Sale.astro
- client/count.ts
- Footer.astro
- engines
- playwright.config.ts

## God Nodes (most connected - your core abstractions)
1. `money()` - 60 edges
2. `Note()` - 53 edges
3. `useSubmit()` - 47 edges
4. `public.products` - 36 edges
5. `body()` - 35 edges
6. `send()` - 35 edges
7. `ApiError` - 33 edges
8. `Desk()` - 31 edges
9. `rpc()` - 31 edges
10. `public.orders` - 31 edges

## Surprising Connections (you probably didn't know these)
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `Code` --references--> `clearPagesNow()`  [INFERRED]
  handoff.md → src/lib/catalog.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Staff desk` --references--> `attempt()`  [INFERRED]
  docs/how-it-works.md → src/islands/desk-parts.tsx
- `Staff desk` --references--> `say()`  [INFERRED]
  docs/how-it-works.md → src/islands/desk-parts.tsx

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`

## Communities (85 total, 9 thin omitted)

### Community 0 - "DeskWork.tsx"
Cohesion: 0.08
Nodes (45): send(), clock(), dayName(), dayOf(), Empty(), kindOf(), Question, Said() (+37 more)

### Community 1 - "package.json"
Cohesion: 0.12
Nodes (21): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, cf@^1.4.0, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1 (+13 more)

### Community 2 - "money"
Cohesion: 0.14
Nodes (18): Checkout(), answerFor(), isAsked(), refresh(), submit(), unitOf(), Goes(), linkOf() (+10 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.11
Nodes (19): categories, extra(), phone(), plain(), product(), products, q(), repair (+11 more)

### Community 4 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 5 - "How it works"
Cohesion: 0.09
Nodes (23): Alerts, Backups, Catalogue, Counts, Filters and links, Finding things, How it works, Motion (+15 more)

### Community 6 - "NewOrder"
Cohesion: 0.36
Nodes (7): choicesOf(), keyOf(), NewOrder(), add(), filled(), leave(), submit()

### Community 7 - "DeskProducts.tsx"
Cohesion: 0.12
Nodes (21): Heads(), toFinish(), lacks(), blank, Draft, earns(), edit(), add() (+13 more)

### Community 8 - "Repair.tsx"
Cohesion: 0.18
Nodes (13): orderSteps, repairName(), repairs, RepairSlug, repairSteps, tradeInSteps, visitTimes, Found (+5 more)

### Community 9 - "lib/ledger.ts"
Cohesion: 0.15
Nodes (29): ask(), current(), explain(), google(), home(), LedgerError, ledgerOn(), ledgerState() (+21 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.25
Nodes (14): backupsOn(), copies(), lastCopy(), makeCopy(), openCopy(), join(), readEnd(), store() (+6 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.10
Nodes (25): notifications_due_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference(), public.notifications, public.repair_bookings, public.repair_prices (+17 more)

### Community 12 - "Note"
Cohesion: 0.09
Nodes (47): Ask(), submit(), StockAlert(), say(), sure(), Part, Promo, Screen (+39 more)

### Community 13 - "Finder.tsx"
Cohesion: 0.22
Nodes (11): filler, find(), meaning(), split(), answers(), Finder(), load(), submit() (+3 more)

### Community 14 - "choice.ts"
Cohesion: 0.09
Nodes (34): setPhone(), amounts, Guide(), Packed, anything, Choice, Match, match() (+26 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.12
Nodes (31): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+23 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.14
Nodes (19): @axe-core/playwright, @playwright/test, bag, addPhone(), addToBag(), cards(), choose(), fillCheckout() (+11 more)

### Community 19 - "catalog.ts"
Cohesion: 0.10
Nodes (27): astro, clearPages(), clearPagesNow(), complete(), example, forgetCatalog(), getCatalog(), load() (+19 more)

### Community 20 - "desk.ts"
Cohesion: 0.13
Nodes (34): canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo(), env (+26 more)

### Community 21 - "Account.tsx"
Cohesion: 0.13
Nodes (21): @supabase/auth-js, accessToken(), authClient(), AuthConfig, SendError, statusText, Account(), Activity (+13 more)

### Community 22 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "DeskDashboard.tsx"
Cohesion: 0.17
Nodes (21): isBack(), linkTo(), runsLow(), Bars(), Change(), count(), Dashboard(), Failed() (+13 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.08
Nodes (33): madeFor(), suits(), accessories, animate(), change(), apply(), arrive(), asked (+25 more)

### Community 26 - "push.ts"
Cohesion: 0.11
Nodes (23): RFC-8292, fromBase64(), toBase64(), keyFrom(), lockText(), unlockText(), Alert, alertOf() (+15 more)

### Community 28 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 29 - "DeskStock.tsx"
Cohesion: 0.11
Nodes (27): sorted(), looseName(), Movement, Book(), cols, download(), keyOf(), Move() (+19 more)

### Community 30 - "public.orders"
Cohesion: 0.08
Nodes (33): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+25 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.11
Nodes (26): Props, pageCache, Grouped, groupName(), groupOf(), groups, isAccessory(), Kind (+18 more)

### Community 32 - "api.ts"
Cohesion: 0.11
Nodes (42): zod, lastVisitDay(), ApiError, body(), clean(), endpoint(), field, json() (+34 more)

### Community 33 - "astro"
Cohesion: 0.18
Nodes (11): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+3 more)

### Community 34 - "[slug].astro"
Cohesion: 0.08
Nodes (30): fits, inStock, Props, sale, conditionLabel(), families, familyOf(), Fit (+22 more)

### Community 36 - "photos.ts"
Cohesion: 0.19
Nodes (10): Props, small(), srcset(), byModel, LibraryPhoto, photoCredits(), Product, ProductImage (+2 more)

### Community 37 - "pendulum"
Cohesion: 0.21
Nodes (10): pendulum(), paint(), release(), run(), show(), step(), still(), tick() (+2 more)

### Community 38 - "20261224101238_stock_per_colour_and_size.sql"
Cohesion: 0.13
Nodes (14): public.stock_alerts, public.stock_movements, stock_movements_created_idx, stock_movements_product_idx, public.change_stock(), public.log_stock(), public.product_stock, public.staff_move_stock() (+6 more)

### Community 39 - "alerts.spec.ts"
Cohesion: 0.14
Nodes (11): RFC-8188, arrived(), order(), Sent, titles(), newDevice(), newKey(), TestDevice (+3 more)

### Community 40 - "ledger.spec.ts"
Cohesion: 0.17
Nodes (16): headers(), kept(), asOwner(), buy(), desk(), has(), inShop(), link() (+8 more)

### Community 41 - "public.staff_login"
Cohesion: 0.31
Nodes (6): public.admins, public.staff_login(), public.staff_login_attempts, public.staff_change_password(), public.staff_login(), public.staff_save_account()

### Community 42 - "20261226090000_ledger_phones.sql"
Cohesion: 0.20
Nodes (11): ledger_phones_order_idx, ledger_phones_product_idx, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones, public.ledger_put() (+3 more)

### Community 43 - "Desk.tsx"
Cohesion: 0.09
Nodes (27): Staff desk, preact, Again(), areas, Desk(), checkAlerts(), leave(), load() (+19 more)

### Community 44 - "store.test.ts"
Cohesion: 0.25
Nodes (6): busyShop(), order(), pool, raw(), rpc(), setStock()

### Community 45 - "public.products"
Cohesion: 0.19
Nodes (12): public.delivery_zones, public.products, public.price_order(), public.public_history(), public.staff_set_order_status(), products_log_stock_insert, products_log_stock_update, public.log_stock() (+4 more)

### Community 47 - "Checkout.tsx"
Cohesion: 0.19
Nodes (13): Shop, Extra, key, Props, Catalog, bagTerms(), productTerms(), repairTerms() (+5 more)

### Community 48 - "TradeIn.tsx"
Cohesion: 0.11
Nodes (23): myPhone(), submissionKey(), stored(), Booked, key, Props, Repair(), key (+15 more)

### Community 50 - "choose.astro"
Cohesion: 0.30
Nodes (12): Next, isAvailable(), isPreOwned(), choiceQuery(), choicesOf(), pack(), isPhone(), kindOf() (+4 more)

### Community 51 - "staff.ts"
Cohesion: 0.12
Nodes (27): like(), openAndRecent(), searchWords(), work, Work, encoder, endSession(), requireStaff() (+19 more)

### Community 52 - "public.staff_counts"
Cohesion: 0.23
Nodes (5): public.staff_counts(), public.export_shop(), public.staff_devices, staff_devices_admin_idx, public.export_shop()

### Community 53 - "Editor"
Cohesion: 0.09
Nodes (25): fits(), Editor(), at(), choose(), sizePrice(), text(), flip(), same() (+17 more)

### Community 54 - "Handoff"
Cohesion: 0.18
Nodes (11): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 5. What failed, and why, 6. Next step, Code, Decisions and design (+3 more)

### Community 55 - "Roadmap"
Cohesion: 0.22
Nodes (9): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+1 more)

### Community 56 - "desk-types.ts"
Cohesion: 0.11
Nodes (21): Alert, Customer, DeskCategory, DeskData, DeskZone, Go, justMade, LedgerPhone (+13 more)

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "config/shop.ts"
Cohesion: 0.29
Nodes (6): ways, whatsapp, phoneLink(), shop, whatsappLink(), fullNumber()

### Community 60 - "types.ts"
Cohesion: 0.24
Nodes (13): Props, DeskProduct, Line, cents, lowestPrice(), priceLabel(), whole, Range (+5 more)

### Community 61 - "FitsRow.astro"
Cohesion: 0.15
Nodes (14): markFits(), listeners, model, onPhone(), cards, first, perModel, places (+6 more)

### Community 63 - "Icon.astro"
Cohesion: 0.28
Nodes (5): Props, points, IconName, icons, Hit

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 66 - "DeskLedger.tsx"
Cohesion: 0.23
Nodes (20): nameOf(), aboutPhone(), Alike, alike(), FromLedger(), add(), title(), ids() (+12 more)

### Community 67 - "Header.astro"
Cohesion: 0.20
Nodes (10): bagCount(), linkFor(), counts, links, mine, nav, previous, row (+2 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "pendulums"
Cohesion: 0.12
Nodes (15): font, icon(), shot(), square(), Props, curves, logo, pendulums() (+7 more)

### Community 70 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 71 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 72 - "Buy"
Cohesion: 0.40
Nodes (3): Buy(), choose(), showColor()

### Community 73 - "bag.ts"
Cohesion: 0.22
Nodes (11): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+3 more)

### Community 74 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Linking the shop with the money ledger, One rule, Part 1: going online, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 75 - "public.price_order"
Cohesion: 0.25
Nodes (5): public.settings, public.end_sale(), public.staff_set_sale(), public.price_order(), public.price_order()

### Community 76 - "Hero.astro"
Cohesion: 0.22
Nodes (8): here, lines, Props, whatsapp, words, curves, Props, show()

### Community 77 - "Page.astro"
Cohesion: 0.22
Nodes (3): canonical, Props, share

### Community 78 - "read"
Cohesion: 0.39
Nodes (7): LedgerRow, phonesIn(), plainFields(), plainValue(), text(), read(), saysOf()

### Community 79 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 80 - "Sale.astro"
Cohesion: 0.33
Nodes (6): clock, Props, section, tick(), turn(), units

### Community 81 - "client/count.ts"
Cohesion: 0.53
Nodes (5): count(), countOnce(), countSearch(), Event, watchChat()

### Community 82 - "Footer.astro"
Cohesion: 0.33
Nodes (5): columns, reach, { shop }, socials, whatsapp

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8188`, `RFC-8292`, `RFC-8291` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 504 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `How it works` connect `How it works` to `Desk.tsx`, `launch.md`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8188` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DeskWork.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07706766917293233 - nodes in this community are weakly interconnected._
- **Why does `preact` connect `Desk.tsx` to `DeskWork.tsx`, `package.json`, `DeskProducts.tsx`, `Repair.tsx`, `Note`, `Finder.tsx`, `choice.ts`, `DeskAlerts.tsx`, `Account.tsx`, `DeskDashboard.tsx`, `DeskStock.tsx`, `astro`, `Checkout.tsx`, `TradeIn.tsx`, `desk-types.ts`, `types.ts`, `DeskLedger.tsx`, `pendulums`, `Truck.tsx`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.12121212121212122 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `money` to `DeskWork.tsx`, `NewOrder`, `DeskProducts.tsx`, `Repair.tsx`, `Note`, `Finder.tsx`, `choice.ts`, `Account.tsx`, `DeskDashboard.tsx`, `shop/index.astro`, `DeskStock.tsx`, `pages/index.astro`, `[slug].astro`, `photos.ts`, `Desk.tsx`, `Checkout.tsx`, `TradeIn.tsx`, `choose.astro`, `desk-types.ts`, `types.ts`, `DeskLedger.tsx`, `Buy`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `money` be split into smaller, more focused modules?**
  _Cohesion score 0.14210526315789473 - nodes in this community are weakly interconnected._