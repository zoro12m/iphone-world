# Handoff

Written on 24 December 2026 for whoever continues, with no memory of the work before. Everything here was checked that day.
Rules are in [CLAUDE.md](CLAUDE.md), the full list of work in [docs/roadmap.md](docs/roadmap.md), the way online in
[docs/launch.md](docs/launch.md). When this file and the live site disagree, believe the live site and correct this file.

## 1. The goal

A professional website for **iPhone World**, a shop in Lebanon, that sells all its products and takes repairs, trade-ins and
support questions. It should lead in its city, ahead of Mobile Zone (`mobilezone-leb.com`), with smooth, professional motion.

What the owner decided, and what stays true:

- Free plans only, for Cloudflare and Supabase
- English only. No Arabic version: the owner said so on 24 December 2026
- Real photos only. No 3D renders and no drawn phones
- The site stays calm: somebody who comes in has to understand it at once. The owner said so on 25 December 2026. Something new on a page takes
  the place of something else
- The home page follows the owner's first shop: "Everything your iPhone needs." and "Which iPhone do you have?"
- From Mobile Zone we take ideas, never the logo, photos, text or exact colours
- The old shop stays open and untouched until the owner says **"switch"**
- Keep the graphify graph and the roadmap up to date with every change
- Write to the owner in short, plain sentences

## 2. Where things stand

| What | State on 26 December 2026 |
| --- | --- |
| Test site, https://new.iphoneworld.workers.dev | **Online, on the live database.** The shop is almost empty, because the database is |
| Updates | Automatic. Every push to `claude/charming-noether-s1we56` goes online, so push there only after the owner's yes |
| Work that is not online | The new top of the shop page, its row of parts, pictures in "Help me choose", the day of the shop in the desk, and the strip with the names of the brands on the home page. New work goes on the branch `claude/next-version`, which publishes nothing, until the owner says yes |
| New database, Supabase `iphone-world` (`liwflkbcewmiqbkusrqt`) | All 14 migrations. After the last one its fingerprint was the same as that of the tested copy, and stock, orders and the stock book were as before. 1 product, 1 order. 1 staff login, the owner's, which works. The owner chose their own password on 25 December |
| Worker `new`, Cloudflare account `80d5b9bb2f468eb2e6e68b4c68d9895e` | Has `STAFF_SESSION_SECRET`, `SUPABASE_SECRET_KEY` since 24 December, `PUSH_KEY` since 25 December, and `LEDGER_URL` since 26 December |
| Old shop, https://shop.iphoneworld.workers.dev | Still open, on Worker `shop` and Supabase `iPhone-world-store` (`lofgqytusxvlsazknhgp`) |
| Weekly copy of the data | Online, in the Cloudflare store `iphone-world-backups` |
| Buying stock, and the link with the owner's ledger | **Online since 26 December**, both systems. The owner linked the two the same day. The way back is in [docs/ledger-link.md](docs/ledger-link.md), Going online |
| Scanning, short codes and labels in the desk | **Online since 26 December.** A real phone camera has not been tried yet: that is for the owner |
| Trial copy | The shop, the desk and the ledger on made-up data, in one private page of the owner's Claude account: "نسخة تجريبية: الموقع وسيستمك". New work can be tried there first. How it is made: [trial/README.md](trial/README.md) |
| Tests | 179 database and unit tests and 206 browser tests pass, 1 is skipped on purpose, no type errors |

`main` on GitHub holds only the first commit. That is known and harmless: Cloudflare builds the work branch.

## 3. Files involved

| File or folder | What it is for |
| --- | --- |
| `cloudflare.config.ts` | Name of the Worker (`new`), limits, public database address. The switch changes the name to `shop` |
| `.node-version` | The Node version Cloudflare builds with |
| `supabase/migrations/` | The database. Never edit a file that is applied, add a new one |
| `src/worker.ts`, `src/middleware.ts` | Entry of the site, the job every 15 minutes, old links, the end of a sale |
| `src/pages/`, `src/pages/api/` | Pages and the server side of every form |
| `src/islands/` | Interactive parts: bag, checkout, repairs, tracking, account. `Desk*.tsx` is the staff desk at `/admin` |
| `src/islands/DeskLogin.tsx`, `DeskLamp.tsx` | Sign-in of the desk: the form, and the room with the lamp |
| `src/islands/Desk.tsx`, `desk-parts.tsx`, `DeskSearch.tsx`, `desk.css` | The frame of the desk with its addresses, what its parts share, the search over everything, and its look |
| `src/components/Hero.astro`, `PhonePicker.astro` | First screen of the home page |
| `src/components/ShopTop.astro`, `ShopParts.astro`, `src/lib/star.ts` | Top of the shop page: the large iPhone, which one it is, and the row of parts |
| `src/components/Sale.astro` | Sale with a countdown |
| `src/lib/supabase.ts`, `src/lib/catalog.ts` | Talking to the database, and the example products when there is no key |
| `src/lib/staff.ts` | Staff sign-in |
| `src/lib/push.ts`, `src/lib/devices.ts`, `src/lib/notify.ts` | Alerts on the phones of the staff: locking and signing, who hears them, sending and trying again |
| `src/client/alerts.ts`, `src/islands/DeskAlerts.tsx`, `public/desk-sw.js`, `public/desk.webmanifest` | Turning them on in the desk, showing them, and the desk as an app |
| `src/lib/ledger.ts`, `firestore.ts`, `ledger-names.ts`, `locked.ts`, `src/pages/api/staff/ledger.ts`, `src/islands/DeskLedger.tsx` | The owner's money ledger: reading its phones, sending it sales and payments, understanding its names, keeping the login locked, and the desk for it |
| `src/lib/ledger-check.ts`, `src/islands/DeskCheck.tsx` | Comparing the shop with the ledger, and the page that says what differs |
| `src/lib/codes.ts`, `src/client/scan.ts`, `src/islands/DeskScan.tsx`, `DeskLabels.tsx` | Barcodes and short codes: how they are written and found, the camera, the window "Scan" with the search for a product, and the labels |
| `src/lib/buying.ts`, `src/pages/api/staff/buying.ts`, `src/islands/DeskBuying.tsx` | Purchases, suppliers, payments, what to buy and what stands still |
| `src/lib/backup.ts`, `scripts/restore-backup.mjs` | The weekly copy of the data, and putting one back |
| `src/lib/pieces.ts`, `src/islands/Pieces.tsx` | Which colours and sizes there are and how many of each, for the shop and for the desk |
| `src/lib/choice.ts`, `src/lib/colour.ts` | One size in one colour, with its price and stock: what the filters compare and the links open |
| `src/lib/fit.ts`, `src/client/phone.ts` | What fits which iPhone, and remembering the visitor's answer |
| `src/lib/proof.ts`, `src/lib/terms.ts` | What is known about one pre-owned phone, and what the shop promises |
| `src/lib/guide.ts`, `src/islands/Guide.tsx` | The three questions at `/choose` |
| `src/client/count.ts` | Small counts without anybody in them, for the dashboard |
| `src/config/shop.ts` | Contact details, `null` until the owner types them in the staff desk |
| `src/data/photos.json` | Licensed photos with source and licence |
| `src/styles/global.css` | Colours, type, buttons |
| `tests/unit/`, `tests/db/`, `tests/e2e/`, `tests/support/` | Tests and the local stand-in for Supabase |
| `scripts/db-local.sh`, `scripts/build-preview.mjs` | Local database, and the private preview page |
| `trial/` | The trial copy: both systems in one page, on made-up data, with a check that walks through it |
| `graphify-out/GRAPH_REPORT.md` | Overview of the code graph |

## 4. What changed

23 December:

- Built the shop, checkout, repairs, trade-ins, tracking, accounts and staff desk, then redesigned it with real photos
- Added the admin dashboard, sign-in page and stock book
- With the owner's yes, added `checkout_repairs_trade_ins` to the **old** database. The old shop does not use it. Its one product
  and its login are still there

24 December:

- Made a new, separate free database, because the owner asked for one
- Home page in the style of the first shop. The swinging iPhones moved to the shop page, and left it on 26 December
- Added a sale that really ends, orders by WhatsApp, "Fits your iPhone", a shorter phone home page
- Put the test site online: made the Worker `new`, connected it to GitHub, turned off extra public addresses
- Made `STAFF_SESSION_SECRET` at random, seen by nobody
- Fixed the spacing in the button "Browse the whole shop"
- Fixed the search box: on a slow connection, words typed before it had loaded got no answers
- Stock for each colour and storage size, in the database, the shop and the staff desk, because the owner chose it.
  With the owner's yes, the live database has it too, and it is identical to the tested copy
- Worked through the review the owner sent (31 pages). What was done is in [docs/roadmap.md](docs/roadmap.md), what was left out and
  why is under Next there. It asks for Arabic, which stays out. Its migration is `money_fit_and_visits`, live with
  the owner's yes and identical to the tested copy
- Redesigned the staff desk at `/admin`, because the owner asked for it to be "super professional". They mean the desk of this site. The
  dashboard at `shop.iphoneworld.workers.dev/admin` belongs to the old shop and stays as it is. It needed no database change
- Checked the whole site again, as the owner asked in a long written plan: every journey in the engines of Chrome, Safari and Firefox, slow
  and broken connections, the database going away, wrong input, long words, keyboard only. What was fixed is in
  [docs/roadmap.md](docs/roadmap.md), under Done. It needed no database change. Online since 25 December with the owner's yes, and
  looked at there without writing anything

25 December:

- Built the weekly copy of the shop's data, because the owner asked for it. How it works is in [docs/how-it-works.md](docs/how-it-works.md), Backups.
  Its migration is `weekly_copy`, live with the owner's yes and identical to the tested copy
- Made the home page calmer, because the owner asked for it. What it may hold is in [docs/how-it-works.md](docs/how-it-works.md), The home page.
  It needed no database change. Online with the owner's yes
- Built a new sign-in page for the desk after a video of the owner, with a lamp and a cord to pull: `src/islands/DeskLamp.tsx`. And took away
  what an empty shop promised but did not have. No database change. Both online with the owner's yes
- Looked for what is still wrong: every page and the desk at six sizes in the engines of Safari and Firefox (360 views, nothing found), and
  the logs of the live site and its database since 24 December (clean). `npm audit` names 10 packages below `svgo` and
  `vite-prerender-plugin`. They only run while the site is built and are in nothing that goes online. `npm audit fix --force` would
  put Astro back to version 5, so leave it and look again when Astro has a new version
- Added a ready list of iPhones to the form for a new product, because the owner said yes to it: `src/lib/ready.ts`. The sizes and colours were
  checked against Apple's own pages, through web search, because this session cannot open `support.apple.com` itself. The shades of the
  dots are chosen by us. No database change. Online with the owner's yes
- Built alerts on the phones of the staff, because the owner said yes to it: [docs/how-it-works.md](docs/how-it-works.md), Alerts. Online with the
  owner's yes. Its migration is `staff_devices`, identical to the tested copy, and the secret `PUSH_KEY` on the Worker `new` was made at random
  and seen by nobody. Google's real push service accepted our signature for a phone that does not exist (410) and refused
  a broken one (403). **A real phone has not been tried yet:** that is for the owner, see the next step
- Built part 1 of the link with the owner's money ledger, because they said yes to it: phones that are added there show up in the desk. How it works is in
  [docs/how-it-works.md](docs/how-it-works.md), Phones of the ledger. It was tried only with a made-up ledger, in `tests/support/gateway.mjs`. The
  real one was looked at once and never changed
- Built parts 2, 3 and 4 of the same plan, because the owner said "do the rest now": buying stock, sales and payments that the ledger confirms, and the page that
  compares both. The owner did not want part 1 online by itself. What the site sends was tried in Google's Firestore emulator with a copy of the ledger's own
  rules, and all of it was accepted. That copy holds a number of the owner's account, so it is not in this repository
- Made a trial copy of both systems in one private page, because the owner does not want to begin with the live ones. The real server of the shop and the
  real page of the ledger run in it, on made-up data, all inside the browser. Tried in the engines of Chrome, Safari and Firefox
- Fixed the desk opening again after signing out, when an answer came late: `leave` in `src/islands/Desk.tsx`. Online since 26 December
- Reviewed the code of the ledger, because the owner asked for it. That repository is private and this one is not, so what was found was told to the owner and is
  not written here
- Then the owner asked to look for everything that can be better in both systems, to work on it until it is sure, and only then to go live. What changed on this side is in
  [docs/roadmap.md](docs/roadmap.md), under Done, "A second look". The ledger has its changes on a branch of its own, `quality-2`, with notes in its own
  repository. A push to its `main` puts the ledger online, and needs a yes of its own
- Then the owner asked for three things: both systems on GitHub without going live, goods that are bought as "Buy stock" in the ledger and not as "Money out", and
  adding goods by scanning, with a short code for each so they are quick to find. All of it is built: [docs/ledger-link.md](docs/ledger-link.md), Buy stock, and
  [docs/how-it-works.md](docs/how-it-works.md), Short codes and scanning

26 December:

- Read every line again before going live, and found two mistakes: [docs/roadmap.md](docs/roadmap.md), under Done, "Two mistakes found"
- With the owner's yes, put all of it online: first the ledger, then the five migrations, then the secret `LEDGER_URL`, then the site. Each step was checked
  before the next. Afterwards every page was opened on a phone and a computer without an error, and the desk asks for a login everywhere.
  No order, purchase or request was tried on the live systems: that is for the owner, or together with the owner

## 5. What failed, and why

Do not try these again in the same way.

### Decisions and design

| Status | What was tried | Why it failed | What works |
| --- | --- | --- | --- |
| **FAILED** | 3D models of iPhones | The owner said no | Real, licensed photos |
| **FAILED** | The first design, with drawn phones | The owner called it unprofessional | The redesign with real photos |
| **FAILED** | Using the old database for the new site | It holds the old shop's data, and the owner wanted a separate one | The project `iphone-world` |
| **FAILED** | Finding photos through Unsplash's search pages | They block automated visitors. Wikimedia works but limits how often we ask | Single images, slowly. Photos of iPhone 17 and 18 are still to download |

### Going online

| Status | What was tried | Why it failed | What works |
| --- | --- | --- | --- |
| **FAILED** | Taking the name `iphoneworld` for another Cloudflare account | Error 10031. The name belongs to the old shop's account | Use that account |
| **FAILED** | Going online in the account `iphoneworld-lb` | Error 10034. Its email address is not confirmed | Not needed any more. That account is empty |
| **FAILED** | Reading the old account after reconnecting Cloudflare, twice | Error 403. The connection had no permission for Workers | Remove the connector, add it again and allow Workers |
| **FAILED** | The Cloudflare plugin's own server | The network rules of the cloud session block it | The Cloudflare connector from claude.ai |
| **FAILED** | Connecting the Worker to GitHub at first | Error 8000012, "repository no longer exists". It really means Cloudflare has no access to it | The owner added `iphone-world` under GitHub, Installed GitHub Apps |
| **FAILED** | Putting code online that needs a database change which is not live yet | The owner added the key first, and most pages gave error 500 until the change was in | First the database, then the code |
| **FAILED** | Applying a migration while the owner is away | Supabase asks the owner to confirm, and gives up after about four minutes. Nothing is changed then | Tell the owner before sending it |
| **FAILED** | Trying a sign-in on the test site to see its answer | It is on the live database now, and wrote a line in `staff_login_attempts` for `nobody@example.test`. It is harmless | Try things on the local copy |
| **FAILED** | Cloudflare's default for version addresses | Every version got its own public address, without the "keep out of Google" mark | `previewUrls: false` |

### Code

| Status | What was tried | Why it failed | What works |
| --- | --- | --- | --- |
| **FAILED** | Judging the animation with `npm run dev` only | In the production build the phone had no size and nothing moved | Always check the production build |
| **FAILED** | Pictures of cases and headphones at the top of the shop page | The owner does not find it professional | One iPhone, large, with its price. The parts of the shop in words |
| **FAILED** | Searching Unsplash with a script | Unsplash refuses it (403). Do not go around that | Photos that are in `src/data/photos.json` already, in full size, or ask the owner for photos |
| **FAILED** | `new Date().toLocaleDateString('en-CA')` for today's date | It is the day of the device. After midnight in Beirut a test on another time zone wrote yesterday | `shopDay()` in `src/lib/day.ts` |
| **FAILED** | `click()` in a browser test on something that swings | Playwright waits until it stands still, and gives up | `click({ force: true })`, or the mouse at its place |
| **FAILED** | Checking the live site in the first seconds after publishing | Cloudflare still mixes the old and the new version, so scripts look missing (404) | Wait half a minute, then check |
| **FAILED** | `column-reverse` or `order: -1` to put a photo above the words on a phone | The words arrive first and are pushed down, but only now and then, on a slow start | The photo first in the page, and placed with the grid on large screens |
| **FAILED** | `scroll-padding-top` for the fixed header | The page jumped while typing in the search box | `scroll-margin-top` on things inside `main` |
| **FAILED** | Letting the headline wrap by itself | It went from 2 to 3 lines when the font arrived, and the page moved | Fixed lines with `<br />` |
| **FAILED** | `onCancel` on a window with a file field in it | Closing the file picker sends `cancel` too, and it bubbles up to the window | Compare `e.target` with the window itself |
| **FAILED** | Text and a `<span>` directly inside `.btn` | The button's gap also goes between the words | One `<span>` around the whole text |
| **FAILED** | `cache.purge` of `cloudflare:workers` without a `try` around it | The local preview does not have it and throws at once, not as a promise | `clearPagesNow` in `src/lib/catalog.ts` |
| **FAILED** | `useEffect` to read the link, open a window or move the cursor | It runs after the next picture. A letter or a choice made in between was lost, or landed in another field | `useLayoutEffect` |
| **FAILED** | `canvas.toBlob` with `image/webp` for every photo | No Safari can write it, and it gives back a huge PNG without a word. The owner works on an iPhone | Look at the type of what came back, and make a JPEG instead: `pack` in `src/islands/DeskProducts.tsx` |
| **FAILED** | `Cache-Control: public` on an endpoint, so that Cloudflare keeps it | The Astro adapter adds a header for Cloudflare that says not to | `cache.set` |
| **FAILED** | `overflow-wrap: anywhere` for the whole page | It broke normal words such as "Orders" in 30 of 96 views | `break-word`, and `minmax(0, 1fr)` instead of `1fr` for columns with text |
| **FAILED** | `float: left` on a `<legend>` to get the space above it right | Safari leaves out the padding of the fieldset and the gap of its grid | A plain `<legend>` with its own padding. Where there is a background, a `<section>` with a heading |
| **FAILED** | `@zxing/library`, written in JavaScript, to read codes with the camera | It read clear codes, but no QR code that was far away, turned or a little blurred, and took up to 150 ms for each picture | `zxing-wasm`. It read all of the same pictures except the worst, and reads the same in every browser. The desk needs `'wasm-unsafe-eval'` for it |
| **FAILED** | A narrow `<select>` with a long first choice, in Safari | The hidden words made the page 47 px wider than the phone | `overflow: hidden` on `.field select` |

### Database

| Status | What was tried | Why it failed | What works |
| --- | --- | --- | --- |
| **FAILED** | `update ... where id in (select ... limit 1 for update)` | With a small table Postgres may run the list again for every row, and takes more rows than the limit. It passed for days and then failed in one run | `where id = any (array(select ...))`, which runs once. When a test fails only now and then, find out why before running it again |

### Testing

| Status | What was tried | Why it failed | What works |
| --- | --- | --- | --- |
| **FAILED** | Measuring sideways scroll with `scrollWidth - innerWidth` on a phone | A phone widens its own window when something does not fit, so the answer was always 0 | Compare with the width of the screen |
| **FAILED** | Stopping the browser tests with `timeout`, then starting them again | Only the outer command stopped. The tests went on behind it, used the same database, and took the stand-in server along when they ended, so 20 tests of the next run failed | Let them run in the background to the end. After stopping them, look with `pgrep -af playwright` that nothing is left |
| **FAILED** | Leaving a page in a test right after a tap | On a cold start the page had not taken the tap yet | `addToBag` in `tests/e2e/helpers.ts`, which waits for it |
| **FAILED** | Database tests and browser tests at the same time | They share one database, and one deletes the other's orders | One after the other |
| **FAILED** | `playwright test` directly, a second time | The first run bought the stock | `npm run test:e2e`, which resets the database first |
| **FAILED** | Building the preview while the local site runs | Astro allows one local site at a time | Stop the local site first |
| **FAILED** | A preview folder whose name starts with `_` | It cannot be published | The build script renames it |
| **FAILED** | Checking only a shop that is full of products | The live shop is still empty, and its footer jumped where the full one did not | Look at an empty shop too: `whole-shop.spec.ts` |
| **FAILED** | `git push` with "Claude doesn't have GitHub access", error 403 | The link between Claude and GitHub was gone, although reading still worked | The owner installs the Claude app on the repository and links GitHub again in the settings of Claude. It can take a while to work |
| **FAILED** | Adding a style in a test to see what happens | The site's own rules refuse it without a word, so the test looked at the normal page | `test.use({ bypassCSP: true })`, and check that the style is there |
| **FAILED** | Reading Google's pages about Firebase in a cloud session | The network rules block `firebase.google.com` | Google's own discovery documents on `googleapis.com`, and the source of `@firebase/auth` from npm |
| **FAILED** | The newest Firestore emulator (1.23) in a cloud session | It needs Java 25, and the session has 21 | Version 1.19.8 of the same file, from `storage.googleapis.com/firebase-preview-drop/emulator/` |
| **FAILED** | Playwright's own WebKit and Firefox in a cloud session | They cannot be downloaded there | `apt install webkit2gtk-driver xvfb`, Firefox and geckodriver from conda-forge, and a small WebDriver script |
| **FAILED** | A finished database as one packed file in the trial page | The place it is published on takes no packed files | The browser makes the database at the first opening, from plain files |
| **FAILED** | Saying the trial is ready while its database was still being written to the device | A quick reload found half of it | Wait for the writing, and write one after the other: `trial/server/device.js`. Nothing is shown as done before it is on the device |

- The owner found the swinging phones on the shop page not professional and asked for something world-class. A shelf with cut-out phones, cases and headphones
  was turned down at once. What came instead: one large iPhone in the light, on black, like the stores of the large brands. It waits on `claude/next-version`
  and in the trial copy for the owner's yes

27 December:

- The owner asked for a banner that keeps moving, with the companies the shop deals with: Apple, Samsung, Tecno "and so on". It is on the home page, right below the
  first screen. The other names are for the owner to add, under Settings, Brands. The leaf of the logo stood between the names first. The owner did not
  find it professional and chose a short green dash, and a thinner strip. It waits with the rest
- The money ledger gets an iPhone app and a new look, in a session of its own, on a branch of its own repository. Looked through on 27 December: no money rule, no
  permission and nothing of the link with this site changes, its 38 tests pass, and all 12 walks of `trial/check.mjs` pass with that version. Neither is live. Build a
  throwaway trial with that branch again before it goes live: `node build.mjs <its folder> <another folder>`
- One browser test failed once. It was no chance: a question in the desk could go away by itself when it came right after another. Fixed in `Asker`, with a test

## 6. Next step

**The owner turns alerts on, on their own phone.** At `/admin`, on the dashboard: "Turn on alerts". On an iPhone the desk shows the steps for the Home
Screen first. A first alert has to ring at once. If it does not, look for `push_refused` or `push_failed` in the logs of the Worker `new`.

The owner has their own password since 25 December. The desk has no "forgot my password": if it is lost, make a new temporary one with the owner's yes
and send the database only the hash. Never ask for the password or the key in the chat.

**The big work: stock, buying stock, and the link with the owner's money ledger.** The owner asked for it on 25 December. The plan with its four parts is
in [docs/ledger-link.md](docs/ledger-link.md). All four are online since 26 December, with scanning and the short codes. The owner linked the two on
26 December, and all three permissions are ticked. The phones of the ledger are in the desk, under Products, and the names were understood.
**Next, the owner types their prices, which puts them in the shop, and adds photos.** `select problem, looked_at from ledger_link` says how the link is. Look at the
logs of the Worker `new` for `ledger_` when something does not work.

The owner once typed the login of the ledger into the chat. It is stored nowhere and not used for the link. They were asked to change that password.

**To see that a sign-in arrived,** ask the database. Wait a minute first, because the owner may still be typing:

```sql
select last_login_at from public.admins;
```

**To see that the weekly copy works,** look in the store `iphone-world-backups` in Cloudflare, under Workers KV: `last` says when the newest one was
made. The logs of the Worker `new` have a line `backup_made` or `backup_failed`.

**After that, in this order:**

1. The owner adds products, prices, delivery areas, opening hours, and the warranty and returns at `/admin`. Phone, WhatsApp and address are there
2. Try one full order together. It writes to the live database, so ask the owner first
3. Customer accounts stay off until emails arrive: [docs/launch.md](docs/launch.md), step 3
4. When the owner says "switch", follow the four steps in [docs/launch.md](docs/launch.md), step 2
5. What comes after that is in [docs/roadmap.md](docs/roadmap.md), under Next. Ask the owner which one first
6. **Remind the owner of the gift card once the site is open to customers.** They asked for the reminder on 27 December 2026: six orders, then a gift that depends on
   what those six cost. The idea and what they have to decide are in [docs/roadmap.md](docs/roadmap.md), The gift card

**To test on a fresh machine**, two things are missing from Git: the program PostgREST and the file `.dev.vars`. Postgres 16 has to
be installed. In a cloud session it is. This brings both back, with values that only work locally. These commands were tried on
24 December 2026 in an empty folder, and all tests passed. The lines `PUSH_KEY` and `LEDGER_URL` came a day later:

```bash
mkdir -p ~/.local/bin
curl -sL https://github.com/PostgREST/postgrest/releases/download/v16.8/postgrest-v16.8-linux-static-x86-64.tar.xz | tar xJ -C ~/.local/bin
export PATH="$HOME/.local/bin:$PATH"
cat > .dev.vars <<EOF
SUPABASE_URL=http://127.0.0.1:54420
SUPABASE_SECRET_KEY=local
SUPABASE_PUBLISHABLE_KEY=local-public
STAFF_SESSION_SECRET=$(openssl rand -hex 32)
PUSH_KEY=$(openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -outform DER | base64 -w0)
LEDGER_URL=http://127.0.0.1:54420
EOF
```

Then, one after the other:

```bash
npm ci
npm run check
npm run db reset
npm test
CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:e2e -- --trace off
```

The local staff login is `owner@example.test` with `local-password`.

The browser tests print `cache_clear_failed`. That is normal on a local machine, which has no Cloudflare page cache to clear. On the
live site it has **not been tried yet**: after the owner saves the first product, check that it shows in the shop at once, and that
the logs of the Worker `new` do not have this message. If they do, changes show after about a minute instead.
