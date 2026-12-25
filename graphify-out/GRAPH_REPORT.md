# Graph Report - iphone-world  (2026-12-25)

## Corpus Check
- 211 files · ~195,362 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 1800 nodes · 5188 edges · 78 communities (73 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 42 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8ed60c87`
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
- DeskBuying.tsx
- Repair.tsx
- desk.ts
- lib/backup.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- Note
- Finder.tsx
- choice.ts
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- catalog.ts
- staff/device.ts
- Account.tsx
- iPhone World: notes for the developer
- db-local.sh
- 20261226100000_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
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
- 20261224060054_staff_accounts_stock_and_sales.sql
- 20261226110000_ledger_requests.sql
- Desk.tsx
- store.test.ts
- public.price_order
- ApiError
- Checkout.tsx
- TradeIn.tsx
- Store
- choose.astro
- staff.ts
- public.staff_counts
- Editor
- Handoff
- Roadmap
- ledger-check.ts
- launch.md
- Putting it online
- vitest
- money.ts
- FitsRow.astro
- fit.ts
- early.ts
- staff/buying.ts
- money
- Header.astro
- gateway.mjs
- pendulums
- Truck.tsx
- Buy
- bag.ts
- Linking the shop with the money ledger
- Page.astro
- wave
- Sale.astro
- buying.spec.ts

## God Nodes (most connected - your core abstractions)
1. `money()` - 76 edges
2. `Note()` - 61 edges
3. `useSubmit()` - 54 edges
4. `public.products` - 45 edges
5. `public.orders` - 39 edges
6. `body()` - 37 edges
7. `send()` - 37 edges
8. `rpc()` - 36 edges
9. `ApiError` - 35 edges
10. `Desk()` - 35 edges

## Surprising Connections (you probably didn't know these)
- `Code` --references--> `clearPagesNow()`  [INFERRED]
  handoff.md → src/lib/catalog.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `Sales and payments in the ledger` --references--> `tell()`  [INFERRED]
  docs/how-it-works.md → src/lib/ledger.ts
- `Staff desk` --references--> `go()`  [INFERRED]
  docs/how-it-works.md → src/islands/Desk.tsx

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`

## Communities (78 total, 5 thin omitted)

### Community 0 - "DeskWork.tsx"
Cohesion: 0.06
Nodes (51): clock(), kindOf(), Question, Status(), Tabs(), when(), Alert, Area (+43 more)

### Community 1 - "package.json"
Cohesion: 0.12
Nodes (21): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, cf@^1.4.0, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1 (+13 more)

### Community 2 - "money"
Cohesion: 0.18
Nodes (13): Checkout(), answerFor(), isAsked(), refresh(), submit(), unitOf(), Goes(), linkOf() (+5 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (25): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, Finding things, How it works (+17 more)

### Community 6 - "NewOrder"
Cohesion: 0.26
Nodes (10): unsaved, DeskProduct, Go, choicesOf(), keyOf(), Line, NewOrder(), add() (+2 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.10
Nodes (36): send(), dayName(), dayOf(), Empty(), onDay(), Buying(), Draft, Form() (+28 more)

### Community 8 - "Repair.tsx"
Cohesion: 0.09
Nodes (27): preact, IconName, icons, lastVisitDay(), orderSteps, repairModels, repairName(), RepairSlug (+19 more)

### Community 9 - "desk.ts"
Cohesion: 0.14
Nodes (23): repairs, ledgerOn(), look(), lookSoon(), SettingRow, DbError, update(), upsert() (+15 more)

### Community 10 - "lib/backup.ts"
Cohesion: 0.24
Nodes (15): backupsOn(), copies(), lastCopy(), makeCopy(), openCopy(), join(), readEnd(), store() (+7 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.09
Nodes (27): public.book_repair(), public.my_activity(), public.new_reference(), public.repair_bookings, public.repair_prices, public.request_trade_in(), public.staff_update_repair(), public.staff_update_trade_in() (+19 more)

### Community 12 - "Note"
Cohesion: 0.08
Nodes (54): Staff desk, Ask(), submit(), StockAlert(), attempt(), say(), sure(), About() (+46 more)

### Community 13 - "Finder.tsx"
Cohesion: 0.16
Nodes (16): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+8 more)

### Community 14 - "choice.ts"
Cohesion: 0.10
Nodes (33): setPhone(), amounts, Guide(), anything, Choice, choiceQuery(), Match, match() (+25 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.15
Nodes (23): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+15 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.16
Nodes (15): @axe-core/playwright, addPhone(), addToBag(), cards(), choose(), fillCheckout(), owner, rest (+7 more)

### Community 19 - "catalog.ts"
Cohesion: 0.10
Nodes (27): astro, clearPages(), clearPagesNow(), complete(), example, forgetCatalog(), getCatalog(), load() (+19 more)

### Community 20 - "staff/device.ts"
Cohesion: 0.20
Nodes (19): canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo(), deliverNotifications() (+11 more)

### Community 21 - "Account.tsx"
Cohesion: 0.15
Nodes (18): @supabase/auth-js, accessToken(), authClient(), AuthConfig, SendError, Account(), Activity, Door() (+10 more)

### Community 22 - "iPhone World: notes for the developer"
Cohesion: 0.33
Nodes (5): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226100000_buying_stock.sql"
Cohesion: 0.16
Nodes (17): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.suppliers (+9 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.08
Nodes (34): madeFor(), suits(), accessories, animate(), change(), apply(), arrive(), asked (+26 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.06
Nodes (62): RFC-8292, fromBase64(), toBase64(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn() (+54 more)

### Community 28 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 29 - "DeskStock.tsx"
Cohesion: 0.06
Nodes (50): Heads(), sorted(), canOpen(), isBack(), linkTo(), looseName(), Movement, runsLow() (+42 more)

### Community 30 - "public.orders"
Cohesion: 0.09
Nodes (36): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, products_active_idx, products_category_idx, products_slug_idx (+28 more)

### Community 31 - "pages/index.astro"
Cohesion: 0.11
Nodes (24): Props, pageCache, Grouped, groupOf(), groups, isAccessory(), Kind, onSale() (+16 more)

### Community 32 - "api.ts"
Cohesion: 0.12
Nodes (35): zod, body(), clean(), endpoint(), field, json(), Limiter, messages (+27 more)

### Community 33 - "astro"
Cohesion: 0.18
Nodes (11): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, zod@^4.6.7 (+3 more)

### Community 34 - "[slug].astro"
Cohesion: 0.08
Nodes (29): fits, inStock, Props, sale, toFinish(), lacks(), conditionLabel(), fitUnknown() (+21 more)

### Community 36 - "photos.ts"
Cohesion: 0.15
Nodes (17): Props, Props, Catalog, small(), srcset(), byModel, LibraryPhoto, photoCredits() (+9 more)

### Community 37 - "pendulum"
Cohesion: 0.21
Nodes (10): pendulum(), paint(), release(), run(), show(), step(), still(), tick() (+2 more)

### Community 38 - "20261224101238_stock_per_colour_and_size.sql"
Cohesion: 0.14
Nodes (17): public.products, public.stock_alerts, public.change_stock(), public.log_stock(), public.price_order(), public.product_stock, public.staff_move_stock(), public.staff_save_product() (+9 more)

### Community 39 - "alerts.spec.ts"
Cohesion: 0.14
Nodes (11): RFC-8188, arrived(), order(), Sent, titles(), phoneNumber(), buy(), newDevice() (+3 more)

### Community 40 - "ledger.spec.ts"
Cohesion: 0.13
Nodes (20): headers(), kept(), Asked, asked(), decide(), desk(), everything, has() (+12 more)

### Community 41 - "20261224060054_staff_accounts_stock_and_sales.sql"
Cohesion: 0.14
Nodes (16): public.admins, public.staff_login(), public.staff_login_attempts, products_log_stock_insert, products_log_stock_update, public.log_stock(), public.staff_change_password(), public.staff_login() (+8 more)

### Community 42 - "20261226110000_ledger_requests.sql"
Cohesion: 0.09
Nodes (30): ledger_phones_order_idx, ledger_phones_product_idx, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones, public.ledger_sync() (+22 more)

### Community 43 - "Desk.tsx"
Cohesion: 0.08
Nodes (33): turnOff(), Again(), areas, Desk(), leave(), load(), out(), save() (+25 more)

### Community 44 - "store.test.ts"
Cohesion: 0.07
Nodes (13): names, out, pages, sample, server, [file], Asked, busyShop() (+5 more)

### Community 45 - "public.price_order"
Cohesion: 0.20
Nodes (8): public.delivery_zones, public.settings, public.order_receipt(), public.price_order(), public.public_history(), public.price_order(), public.end_sale(), public.staff_set_sale()

### Community 46 - "ApiError"
Cohesion: 0.15
Nodes (16): ApiError, encoder, endSession(), refuse(), signingKey(), Staff, startSession(), uploadPhoto() (+8 more)

### Community 47 - "Checkout.tsx"
Cohesion: 0.24
Nodes (10): Shop, Extra, key, Props, bagTerms(), productTerms(), repairTerms(), Term (+2 more)

### Community 48 - "TradeIn.tsx"
Cohesion: 0.14
Nodes (15): submissionKey(), stored(), key, label(), Next, Props, TradeIn(), submit() (+7 more)

### Community 50 - "choose.astro"
Cohesion: 0.16
Nodes (18): Packed, isAvailable(), isPreOwned(), choicesOf(), pack(), fitsList(), groupName(), isPhone() (+10 more)

### Community 51 - "staff.ts"
Cohesion: 0.21
Nodes (18): like(), openAndRecent(), searchWords(), work, Work, requireStaff(), call(), select() (+10 more)

### Community 52 - "public.staff_counts"
Cohesion: 0.16
Nodes (6): public.staff_counts(), public.export_shop(), public.export_shop(), public.staff_devices, staff_devices_admin_idx, public.export_shop()

### Community 53 - "Editor"
Cohesion: 0.07
Nodes (40): Sort, Alike, fits(), blank, Draft, earns(), edit(), Editor() (+32 more)

### Community 54 - "Handoff"
Cohesion: 0.18
Nodes (11): 1. The goal, 2. Where things stand, 3. Files involved, 4. What changed, 5. What failed, and why, 6. Next step, Code, Decisions and design (+3 more)

### Community 55 - "Roadmap"
Cohesion: 0.22
Nodes (9): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+1 more)

### Community 56 - "ledger-check.ts"
Cohesion: 0.13
Nodes (16): DeskData, Difference, differences(), Goods, LedgerRequest, live, Phone, Side (+8 more)

### Community 57 - "launch.md"
Cohesion: 0.42
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "vitest"
Cohesion: 0.50
Nodes (3): vitest@^5.1.2, vitest, fullNumber()

### Community 60 - "money.ts"
Cohesion: 0.13
Nodes (21): Props, Bought, Good, Speed, Still, ToBuy, toBuy(), Wait (+13 more)

### Community 61 - "FitsRow.astro"
Cohesion: 0.12
Nodes (20): markFits(), linkFor(), listeners, model, myPhone(), onPhone(), cards, first (+12 more)

### Community 63 - "fit.ts"
Cohesion: 0.33
Nodes (6): families, familyOf(), Fit, fitsText(), iphones, modelOf()

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "staff/buying.ts"
Cohesion: 0.29
Nodes (6): change, cost, day, GET, number, paid

### Community 66 - "money"
Cohesion: 0.11
Nodes (44): isRef(), nameOf(), about(), areaOf(), Check(), details(), differencesOf(), InLedger() (+36 more)

### Community 67 - "Header.astro"
Cohesion: 0.22
Nodes (8): bagCount(), counts, links, mine, nav, previous, row, show()

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "pendulums"
Cohesion: 0.12
Nodes (15): font, icon(), shot(), square(), Props, curves, logo, pendulums() (+7 more)

### Community 71 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 72 - "Buy"
Cohesion: 0.33
Nodes (4): Buy(), add(), choose(), showColor()

### Community 73 - "bag.ts"
Cohesion: 0.24
Nodes (10): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+2 more)

### Community 74 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 77 - "Page.astro"
Cohesion: 0.08
Nodes (21): columns, reach, { shop }, socials, whatsapp, here, lines, Props (+13 more)

### Community 79 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 80 - "Sale.astro"
Cohesion: 0.33
Nodes (6): clock, Props, section, tick(), turn(), units

### Community 84 - "buying.spec.ts"
Cohesion: 0.13
Nodes (9): launchOptions, @playwright/test, inDays(), purchase(), bag, asOwner(), newProduct(), accessories() (+1 more)

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292`, `RFC-8291`, `RFC-8291` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 565 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `preact` connect `Repair.tsx` to `DeskWork.tsx`, `package.json`, `NewOrder`, `DeskBuying.tsx`, `Note`, `Finder.tsx`, `choice.ts`, `DeskAlerts.tsx`, `Account.tsx`, `DeskStock.tsx`, `astro`, `Desk.tsx`, `Checkout.tsx`, `TradeIn.tsx`, `Editor`, `money.ts`, `money`, `pendulums`, `Truck.tsx`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8292` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DeskWork.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.061955965181771634 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `money` to `DeskWork.tsx`, `money`, `NewOrder`, `DeskBuying.tsx`, `Repair.tsx`, `Note`, `Finder.tsx`, `choice.ts`, `Account.tsx`, `shop/index.astro`, `DeskStock.tsx`, `pages/index.astro`, `[slug].astro`, `Desk.tsx`, `Checkout.tsx`, `TradeIn.tsx`, `choose.astro`, `Editor`, `money.ts`, `Buy`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11688311688311688 - nodes in this community are weakly interconnected._
- **Why does `How it works` connect `How it works` to `Note`, `launch.md`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `build-sample.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._