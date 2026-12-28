# Graph Report - iphone-world  (2026-12-28)

## Corpus Check
- 249 files · ~236,531 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .webmanifest 2, .example 1)

## Summary
- 2178 nodes · 6130 edges · 97 communities (84 shown, 13 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 64 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5b766041`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Desk.tsx
- package.json
- Checkout.tsx
- build-sample.mjs
- DeskProducts.tsx
- How it works
- scan.ts
- DeskBuying.tsx
- DeskScan.tsx
- requireStaff
- staff.ts
- 20261224055924_checkout_repairs_trade_ins.sql
- lib/shop.ts
- DeskLedger.tsx
- choice.ts
- DeskAlerts.tsx
- compilerOptions
- helpers.ts
- ledger.spec.ts
- desk.ts
- DeskStock.tsx
- desk-parts.tsx
- db-local.sh
- 20261226060606_buying_stock.sql
- shop/index.astro
- lib/ledger.ts
- pages/index.astro
- Finder.tsx
- DeskWork.tsx
- kind.ts
- api.ts
- firebase.js
- api/find.ts
- Brands.astro
- Repair.tsx
- public.products
- [slug].astro
- Icon.astro
- public.staff_login
- 20261226060720_ledger_requests.sql
- Linking the shop with the money ledger
- store.test.ts
- build.mjs
- TradeIn.tsx
- Truck.tsx
- desk-types.ts
- Store
- core.js
- check.mjs
- public.staff_save_product
- nameLedgerPhone
- Handoff
- Roadmap
- pieces.ts
- launch.md
- Putting it online
- page.js
- wave
- FitsRow.astro
- photos.ts
- early.ts
- ledger
- SendError
- dataApi
- gateway.mjs
- pendulums
- cloudflare.config.ts
- public.orders
- dependencies
- push.ts
- catalog.ts
- trial/package.json
- build-preview.mjs
- Buy
- backup.test.ts
- Note
- submissionKey
- globals.js
- buying.spec.ts
- alerts.spec.ts
- Page.astro
- The trial copy
- terms.ts
- cloudflare.js
- Track.tsx
- scripts
- public.save_codes
- Handoff
- restore-backup.mjs

## God Nodes (most connected - your core abstractions)
1. `money()` - 78 edges
2. `Note()` - 65 edges
3. `useSubmit()` - 58 edges
4. `public.products` - 50 edges
5. `SendError` - 39 edges
6. `public.orders` - 39 edges
7. `body()` - 38 edges
8. `send()` - 37 edges
9. `Field()` - 37 edges
10. `Desk()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `The visitor's iPhone` --references--> `isAccessory()`  [INFERRED]
  docs/how-it-works.md → src/lib/kind.ts
- `Phones of the ledger` --references--> `isGone()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `Catalogue` --references--> `getCatalog()`  [INFERRED]
  docs/how-it-works.md → src/lib/catalog.ts
- `While a page is still loading` --references--> `useSubmit()`  [INFERRED]
  docs/how-it-works.md → src/islands/ui.tsx
- `3. Files involved` --references--> `Asker()`  [INFERRED]
  handoff.md → src/islands/desk-parts.tsx

## Import Cycles
- 2-file cycle: `src/islands/Desk.tsx -> src/islands/DeskLogin.tsx -> src/islands/Desk.tsx`
- 3-file cycle: `src/islands/Desk.tsx -> src/islands/DeskWork.tsx -> src/islands/DeskPaper.tsx -> src/islands/Desk.tsx`

## Communities (97 total, 13 thin omitted)

### Community 0 - "Desk.tsx"
Cohesion: 0.09
Nodes (41): Again(), areas, Desk(), load(), out(), save(), start(), dock (+33 more)

### Community 1 - "package.json"
Cohesion: 0.12
Nodes (20): devDependencies, @astrojs/check@^0.9.12, @axe-core/playwright@^4.14.1, pg@^8.23.1, @playwright/test@^1.66.1, supabase@^3.8.0, @types/pg@^8.23.1, typescript@^6.0.3 (+12 more)

### Community 2 - "Checkout.tsx"
Cohesion: 0.11
Nodes (29): addToBag(), bagLines(), clearBag(), lineKey(), lines, listeners, onBag(), save() (+21 more)

### Community 3 - "build-sample.mjs"
Cohesion: 0.12
Nodes (18): categories, extra(), phone(), plain(), product(), products, q(), repair (+10 more)

### Community 4 - "DeskProducts.tsx"
Cohesion: 0.06
Nodes (42): SendError, submit(), explain(), FindBox(), Heads(), sorted(), needPrice, blank (+34 more)

### Community 5 - "How it works"
Cohesion: 0.08
Nodes (26): Alerts, Backups, Buying stock, Catalogue, Counts, Filters and links, Finding things, How it works (+18 more)

### Community 6 - "scan.ts"
Cohesion: 0.14
Nodes (17): zxing-wasm@3.1.9, zxing-wasm, beside(), CameraError, canvas(), codesIn(), Eye, kinds (+9 more)

### Community 7 - "DeskBuying.tsx"
Cohesion: 0.10
Nodes (41): dayName(), Empty(), onDay(), Buying(), Draft, how(), HowPaid, isLate() (+33 more)

### Community 8 - "DeskScan.tsx"
Cohesion: 0.08
Nodes (42): qrCode(), canOpen(), find(), nameOf(), pickOf(), Form(), cost(), count() (+34 more)

### Community 9 - "requireStaff"
Cohesion: 0.12
Nodes (28): like(), openAndRecent(), searchWords(), work, Work, encoder, endSession(), requireStaff() (+20 more)

### Community 10 - "staff.ts"
Cohesion: 0.19
Nodes (19): backupsOn(), copies(), Copy, lastCopy(), makeCopy(), openCopy(), join(), readEnd() (+11 more)

### Community 11 - "20261224055924_checkout_repairs_trade_ins.sql"
Cohesion: 0.07
Nodes (30): notifications_due_idx, order_items_product_idx, public.book_repair(), public.claim_notifications(), public.my_activity(), public.new_reference(), public.repair_bookings, public.repair_prices (+22 more)

### Community 12 - "lib/shop.ts"
Cohesion: 0.12
Nodes (18): here, lines, Props, whatsapp, words, Props, ways, whatsapp (+10 more)

### Community 13 - "DeskLedger.tsx"
Cohesion: 0.09
Nodes (39): Customer, Go, aboutPhone(), Alike, alike(), Doors, FromLedger(), hasWords() (+31 more)

### Community 14 - "choice.ts"
Cohesion: 0.11
Nodes (29): anything, Choice, madeFor(), Match, match(), Sold, suits(), Wish (+21 more)

### Community 15 - "DeskAlerts.tsx"
Cohesion: 0.14
Nodes (26): Alerts, alertsHere(), AlertState, can(), current(), deviceName(), installed(), isApple() (+18 more)

### Community 16 - "compilerOptions"
Cohesion: 0.17
Nodes (11): astro/tsconfigs/strict, compilerOptions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, jsxImportSource, paths (+3 more)

### Community 17 - "helpers.ts"
Cohesion: 0.19
Nodes (13): @axe-core/playwright, addPhone(), addToBag(), cards(), choose(), fillCheckout(), owner, rest (+5 more)

### Community 19 - "ledger.spec.ts"
Cohesion: 0.12
Nodes (23): headers(), kept(), Asked, asked(), decide(), desk(), everything, has() (+15 more)

### Community 20 - "desk.ts"
Cohesion: 0.10
Nodes (36): repairs, canWriteTo(), forget(), Listening, listening(), mostDevices, pushKey(), writeTo() (+28 more)

### Community 21 - "DeskStock.tsx"
Cohesion: 0.10
Nodes (25): looseName(), Movement, readPick(), Tone(), Book(), cols, download(), keyOf() (+17 more)

### Community 22 - "desk-parts.tsx"
Cohesion: 0.11
Nodes (30): Staff desk, answer(), ask(), attempt(), clock(), dayOf(), Question, Sort (+22 more)

### Community 23 - "db-local.sh"
Cohesion: 0.60
Nodes (5): as_pg(), JWT_SECRET, db-local.sh script, start(), stop()

### Community 24 - "20261226060606_buying_stock.sql"
Cohesion: 0.15
Nodes (18): public.add_payment(), public.pay_purchase(), public.purchase_lines, public.purchase_payments, public.purchases, public.save_purchase(), public.staff_buying(), public.suppliers (+10 more)

### Community 25 - "shop/index.astro"
Cohesion: 0.06
Nodes (39): Part, Props, accessories, animate(), change(), apply(), arrive(), asked (+31 more)

### Community 26 - "lib/ledger.ts"
Cohesion: 0.08
Nodes (52): Buy stock, not money out, about(), allowedIn(), answers, answersIn(), LedgerRow, phonesIn(), plainFields() (+44 more)

### Community 28 - "pages/index.astro"
Cohesion: 0.15
Nodes (18): groupOf(), onSale(), ownCategories(), big, catalog, deals, from(), own (+10 more)

### Community 29 - "Finder.tsx"
Cohesion: 0.17
Nodes (15): count(), countOnce(), countSearch(), Event, watchChat(), filler, find(), meaning() (+7 more)

### Community 30 - "DeskWork.tsx"
Cohesion: 0.06
Nodes (54): Mark(), kindOf(), Status(), Alert, Area, Booking, DeskCategory, DeskZone (+46 more)

### Community 31 - "kind.ts"
Cohesion: 0.13
Nodes (24): toFinish(), lacks(), pack(), fitsList(), iphones, Fit, fitUnknown(), Grouped (+16 more)

### Community 32 - "api.ts"
Cohesion: 0.10
Nodes (47): zod, ApiError, body(), clean(), endpoint(), field, Limiter, messages (+39 more)

### Community 33 - "firebase.js"
Cohesion: 0.08
Nodes (18): became(), browserLocalPersistence, browserSessionPersistence, clean(), createUserWithEmailAndPassword(), getDocFromServer(), getDocsFromServer(), indexedDBLocalPersistence (+10 more)

### Community 34 - "api/find.ts"
Cohesion: 0.14
Nodes (24): Props, repairName(), json(), isAvailable(), isGone(), isPreOwned(), choiceQuery(), choicesOf() (+16 more)

### Community 36 - "Brands.astro"
Cohesion: 0.21
Nodes (10): Props, round, small, wide, brandsFrom(), rounds(), toShop(), lines() (+2 more)

### Community 37 - "Repair.tsx"
Cohesion: 0.24
Nodes (10): AuthConfig, lastVisitDay(), Booked, key, Props, Repair(), submit(), Term (+2 more)

### Community 38 - "public.products"
Cohesion: 0.07
Nodes (34): products_active_idx, products_category_idx, products_slug_idx, public.delivery_zones, public.products, public.settings, public.order_receipt(), public.price_order() (+26 more)

### Community 39 - "[slug].astro"
Cohesion: 0.06
Nodes (36): Props, fits, inStock, Props, sale, clock, Props, section (+28 more)

### Community 40 - "Icon.astro"
Cohesion: 0.15
Nodes (10): columns, reach, { shop }, socials, whatsapp, Props, points, IconName (+2 more)

### Community 41 - "public.staff_login"
Cohesion: 0.23
Nodes (8): public.admins, public.staff_login(), public.staff_login_attempts, public.staff_change_password(), public.staff_login(), public.staff_save_account(), public.staff_devices, staff_devices_admin_idx

### Community 42 - "20261226060720_ledger_requests.sql"
Cohesion: 0.08
Nodes (32): ledger_phones_order_idx, ledger_phones_product_idx, order_items_keep_ledger_phones, orders_free_ledger_phones, public.free_ledger_phones(), public.keep_ledger_phones(), public.ledger_link, public.ledger_phones (+24 more)

### Community 43 - "Linking the shop with the money ledger"
Cohesion: 0.29
Nodes (7): Going online, Linking the shop with the money ledger, One rule, The door that is already there, The parts, in this order, The two systems, Watch out for

### Community 44 - "store.test.ts"
Cohesion: 0.19
Nodes (7): Asked, busyShop(), order(), pool, raw(), rpc(), setStock()

### Community 45 - "build.mjs"
Cohesion: 0.09
Nodes (20): all, built, client, code, extra, { files, remote_package_size: size }, firebase, heavy (+12 more)

### Community 46 - "TradeIn.tsx"
Cohesion: 0.17
Nodes (14): key, label(), Next, Props, TradeIn(), submit(), useCount(), batteries (+6 more)

### Community 47 - "Truck.tsx"
Cohesion: 0.38
Nodes (4): Props, Truck(), TruckPhase, Wheel()

### Community 48 - "desk-types.ts"
Cohesion: 0.09
Nodes (31): DeskData, LedgerPhone, about(), areaOf(), Check(), nameOfPhone(), Odd, Row() (+23 more)

### Community 50 - "core.js"
Cohesion: 0.18
Nodes (16): DB, LEDGER, make(), tables, books(), cents(), day(), imei() (+8 more)

### Community 51 - "check.mjs"
Cohesion: 0.08
Nodes (20): wide, drawingOf(), fakeCamera(), G, L, madeUpBarcode(), photoOf(), R (+12 more)

### Community 52 - "public.staff_save_product"
Cohesion: 0.11
Nodes (7): public.stock_alerts, public.staff_save_product(), public.staff_save_product(), public.export_shop(), public.export_shop(), public.staff_save_product(), public.staff_save_product()

### Community 53 - "nameLedgerPhone"
Cohesion: 0.17
Nodes (14): vitest, alike, known, Named, shades, short(), sizeName(), spelled (+6 more)

### Community 54 - "Handoff"
Cohesion: 0.20
Nodes (10): 3. Files involved, 5. What failed, and why, Code, Database, Decisions and design, Going online, Testing, Asker() (+2 more)

### Community 55 - "Roadmap"
Cohesion: 0.20
Nodes (10): Before opening, Done, Free plan limits, Next, Photos, Ready for 1,000 users?, Roadmap, The competition (+2 more)

### Community 56 - "pieces.ts"
Cohesion: 0.14
Nodes (20): Props, DeskProduct, Bought, Line, Good, Speed, standing(), Still (+12 more)

### Community 57 - "launch.md"
Cohesion: 0.39
Nodes (3): Change the usual things, iPhone World, Run it

### Community 58 - "Putting it online"
Cohesion: 0.25
Nodes (8): 1. Database, 2. Website, 3. Customer sign-in, 4. Shop details, 5. Own domain, 6. Try it as a customer, 7. If the data is lost, Putting it online

### Community 59 - "page.js"
Cohesion: 0.21
Nodes (11): @electric-sql/pglite, Device, answer(), lines, listen(), load(), open(), say() (+3 more)

### Community 60 - "wave"
Cohesion: 0.43
Nodes (6): ease(), Side, wave(), draw(), rest(), topEdge()

### Community 61 - "FitsRow.astro"
Cohesion: 0.07
Nodes (37): bagCount(), markFits(), linkFor(), listeners, model, myPhone(), onPhone(), setPhone() (+29 more)

### Community 63 - "photos.ts"
Cohesion: 0.13
Nodes (16): Before a commit, iPhone World: notes for the developer, Look and motion, Rules, Start here, ours(), SMALL, small() (+8 more)

### Community 64 - "early.ts"
Cohesion: 0.33
Nodes (8): Filled, filled, isTick(), keep(), remember(), repeat(), tapped, waits()

### Community 65 - "ledger"
Cohesion: 0.28
Nodes (13): accounts(), answer(), b64(), makePass(), readPass(), start(), http(), outside() (+5 more)

### Community 66 - "SendError"
Cohesion: 0.20
Nodes (12): @supabase/auth-js, accessToken(), authClient(), Account(), Activity, flip(), Home(), load() (+4 more)

### Community 67 - "dataApi"
Cohesion: 0.48
Nodes (11): bad(), condition(), dataApi(), columns(), statement(), group(), name(), parts() (+3 more)

### Community 68 - "gateway.mjs"
Cohesion: 0.21
Nodes (9): b64(), files, jwt(), ledger, pushed, session(), telegram, users (+1 more)

### Community 69 - "pendulums"
Cohesion: 0.12
Nodes (15): font, icon(), shot(), square(), Props, curves, logo, pendulums() (+7 more)

### Community 71 - "public.orders"
Cohesion: 0.11
Nodes (28): categories_slug_idx, order_items_order_idx, orders_created_idx, orders_number_idx, orders_phone_idx, promo_codes_code_idx, public.banners, public.categories (+20 more)

### Community 72 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, astro@^7.5.3, @astrojs/cloudflare@^15.0.0, @astrojs/preact@^6.1.7, @fontsource-variable/mona-sans@^5.3.1, preact@^11.3.0, @supabase/auth-js@^2.121.0, uqr@0.1.3 (+5 more)

### Community 73 - "push.ts"
Cohesion: 0.10
Nodes (29): RFC-8188, RFC-8292, fromBase64(), toBase64(), keyFrom(), lockText(), unlockText(), Alert (+21 more)

### Community 74 - "catalog.ts"
Cohesion: 0.16
Nodes (15): astro, clearPages(), clearPagesNow(), complete(), example, forgetCatalog(), getCatalog(), load() (+7 more)

### Community 75 - "trial/package.json"
Cohesion: 0.20
Nodes (10): esbuild, dependencies, @electric-sql/pglite@0.6.4, esbuild@^0.28.0, description, name, private, scripts (+2 more)

### Community 76 - "build-preview.mjs"
Cohesion: 0.22
Nodes (5): names, out, pages, sample, server

### Community 77 - "Buy"
Cohesion: 0.33
Nodes (4): Buy(), add(), choose(), showColor()

### Community 78 - "backup.test.ts"
Cohesion: 0.19
Nodes (11): answer(), asked, bytesOf(), copyOf(), done, env, file(), Kept (+3 more)

### Community 79 - "Note"
Cohesion: 0.09
Nodes (51): preact, send(), Door(), Ask(), submit(), StockAlert(), say(), About() (+43 more)

### Community 81 - "globals.js"
Cohesion: 0.40
Nodes (3): clone(), constructor(), own()

### Community 82 - "buying.spec.ts"
Cohesion: 0.15
Nodes (6): launchOptions, @playwright/test, inDays(), purchase(), bag, asOwner()

### Community 83 - "alerts.spec.ts"
Cohesion: 0.13
Nodes (11): arrived(), order(), Sent, titles(), newProduct(), phoneNumber(), signIn(), accessories() (+3 more)

### Community 84 - "Page.astro"
Cohesion: 0.17
Nodes (4): help, canonical, Props, share

### Community 86 - "The trial copy"
Cohesion: 0.40
Nodes (4): Building and checking, How it works, Publishing, The trial copy

### Community 87 - "terms.ts"
Cohesion: 0.20
Nodes (10): Props, Shop, Props, publicAuth(), bagTerms(), productTerms(), repairTerms(), term() (+2 more)

### Community 91 - "Track.tsx"
Cohesion: 0.17
Nodes (12): orderSteps, repairModels, RepairSlug, repairSteps, statusText, tradeInSteps, visitTimes, Found (+4 more)

### Community 95 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:local, check, db, deploy, dev, icons (+4 more)

### Community 98 - "public.save_codes"
Cohesion: 0.13
Nodes (7): public.export_shop(), public.ledger_put(), product_codes_product, products_code_key, public.product_codes, public.save_codes(), public.change_stock()

### Community 102 - "Handoff"
Cohesion: 0.29
Nodes (7): 1. The goal, 2. Where things stand, 4. What changed, 6. Next step, 7. Important, 8. Working on it, Handoff

## Knowledge Gaps
- **6 isolated node(s):** `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8188`, `RFC-8292`, `RFC-8291` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 717 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `body()` connect `api.ts` to `requireStaff`, `staff.ts`, `desk.ts`, `lib/ledger.ts`, `globals.js`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `JWT_SECRET`, `RFC-8188` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Desk.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08865248226950355 - nodes in this community are weakly interconnected._
- **Why does `constructor()` connect `globals.js` to `api.ts`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._
- **Why does `money()` connect `DeskBuying.tsx` to `Desk.tsx`, `Checkout.tsx`, `DeskProducts.tsx`, `DeskScan.tsx`, `DeskLedger.tsx`, `choice.ts`, `DeskStock.tsx`, `desk-parts.tsx`, `shop/index.astro`, `pages/index.astro`, `DeskWork.tsx`, `api/find.ts`, `Repair.tsx`, `[slug].astro`, `TradeIn.tsx`, `desk-types.ts`, `FitsRow.astro`, `SendError`, `Buy`, `Note`, `Track.tsx`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `Checkout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11092436974789915 - nodes in this community are weakly interconnected._