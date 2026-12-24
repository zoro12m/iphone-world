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
- The home page follows the owner's first shop: "Everything your iPhone needs." and "Which iPhone do you have?"
- From Mobile Zone we take ideas, never the logo, photos, text or exact colours
- The old shop stays open and untouched until the owner says **"switch"**
- Keep the graphify graph and the roadmap up to date with every change
- Write to the owner in short, plain sentences

## 2. Where things stand

| What | State on 24 December 2026 |
| --- | --- |
| Test site, https://new.iphoneworld.workers.dev | **Online.** Shows example products and refuses orders, because the database key is missing |
| Updates | Automatic. Every push to `claude/charming-noether-s1we56` goes online, so test before pushing |
| New database, Supabase `iphone-world` (`liwflkbcewmiqbkusrqt`) | Empty: 6 of 7 migrations, 0 products, 0 orders, **0 staff logins**. **The seventh waits for the owner's yes** |
| Worker `new`, Cloudflare account `80d5b9bb2f468eb2e6e68b4c68d9895e` | Has `STAFF_SESSION_SECRET`. **`SUPABASE_SECRET_KEY` is missing** |
| Old shop, https://shop.iphoneworld.workers.dev | Still open, on Worker `shop` and Supabase `iPhone-world-store` (`lofgqytusxvlsazknhgp`) |
| Tests | 63 database and unit tests and 111 browser tests pass, 1 is skipped on purpose, no type errors |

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
| `src/components/Hero.astro`, `PhonePicker.astro` | First screen of the home page |
| `src/components/SwingHero.astro`, `src/client/pendulum.ts` | The swinging iPhones on the shop page |
| `src/components/Sale.astro` | Sale with a countdown |
| `src/lib/supabase.ts`, `src/lib/catalog.ts` | Talking to the database, and the example products when there is no key |
| `src/lib/staff.ts` | Staff sign-in |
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
| `graphify-out/GRAPH_REPORT.md` | Overview of the code graph |

## 4. What changed

23 December:

- Built the shop, checkout, repairs, trade-ins, tracking, accounts and staff desk, then redesigned it with real photos
- Added the admin dashboard, sign-in page and stock book
- With the owner's yes, added `checkout_repairs_trade_ins` to the **old** database. The old shop does not use it. Its one product
  and its login are still there

24 December:

- Made a new, separate free database, because the owner asked for one
- Home page in the style of the first shop. The swinging iPhones moved to the shop page and swing twice as fast
- Added a sale that really ends, orders by WhatsApp, "Fits your iPhone", a shorter phone home page
- Put the test site online: made the Worker `new`, connected it to GitHub, turned off extra public addresses
- Made `STAFF_SESSION_SECRET` at random, seen by nobody
- Fixed the spacing in the button "Browse the whole shop"
- Fixed the search box: on a slow connection, words typed before it had loaded got no answers
- Stock for each colour and storage size, in the database, the shop and the staff desk, because the owner chose it.
  With the owner's yes, the live database has it too, and it is identical to the tested copy
- Worked through the review the owner sent (31 pages). What was done is in [docs/roadmap.md](docs/roadmap.md), what was left out and
  why is under Next there. It asks for Arabic, which stays out. Its migration is `20261224140000_money_fit_and_visits.sql`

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
| **FAILED** | Cloudflare's default for version addresses | Every version got its own public address, without the "keep out of Google" mark | `previewUrls: false` |

### Code

| Status | What was tried | Why it failed | What works |
| --- | --- | --- | --- |
| **FAILED** | Judging the animation with `npm run dev` only | In the production build the phone had no size and nothing moved | Always check the production build |
| **FAILED** | `scroll-padding-top` for the fixed header | The page jumped while typing in the search box | `scroll-margin-top` on things inside `main` |
| **FAILED** | Letting the headline wrap by itself | It went from 2 to 3 lines when the font arrived, and the page moved | Fixed lines with `<br />` |
| **FAILED** | Text and a `<span>` directly inside `.btn` | The button's gap also goes between the words | One `<span>` around the whole text |

### Testing

| Status | What was tried | Why it failed | What works |
| --- | --- | --- | --- |
| **FAILED** | Measuring sideways scroll with `scrollWidth - innerWidth` on a phone | A phone widens its own window when something does not fit, so the answer was always 0 | Compare with the width of the screen |
| **FAILED** | Leaving a page in a test right after a tap | On a cold start the page had not taken the tap yet | `addToBag` in `tests/e2e/helpers.ts`, which waits for it |
| **FAILED** | Database tests and browser tests at the same time | They share one database, and one deletes the other's orders | One after the other |
| **FAILED** | `playwright test` directly, a second time | The first run bought the stock | `npm run test:e2e`, which resets the database first |
| **FAILED** | Building the preview while the local site runs | Astro allows one local site at a time | Stop the local site first |
| **FAILED** | A preview folder whose name starts with `_` | It cannot be published | The build script renames it |

## 6. Next step

**First the database.** The code on the test site already reads columns that only the seventh migration adds. While the key is missing that
does no harm, because the site shows the example products. Ask the owner for a yes, apply
`supabase/migrations/20261224140000_money_fit_and_visits.sql` to `iphone-world`, rename the file to the version Supabase recorded, compare
with the tested copy and run the security check.

**Then the owner does two things.** Never ask for the password or the key in the chat.

1. Make the admin login: the line to run is in [docs/launch.md](docs/launch.md), step 1
2. In Cloudflare, open the Worker `new`, Settings, Variables and Secrets, and add the secret `SUPABASE_SECRET_KEY` with the secret
   key of the project `iphone-world`. Not in the Worker `shop`

**Then check both.** The login: `select count(*) from public.admins` in `iphone-world` gives 1. The key: this prints 0, a minute
after it was added. It prints 1 as long as the example products are showing.

```bash
curl -s https://new.iphoneworld.workers.dev/ | grep -c "Preview with example products"
```

The shop is then empty. That is right, because the new database is empty.

**After that, in this order:**

1. The owner adds products, prices, delivery areas, the WhatsApp number, and the warranty and returns at `/admin`
2. Try one full order together. It writes to the live database, so ask the owner first
3. Customer accounts stay off until emails arrive: [docs/launch.md](docs/launch.md), step 3
4. When the owner says "switch", follow the four steps in [docs/launch.md](docs/launch.md), step 2
5. What comes after that is in [docs/roadmap.md](docs/roadmap.md), under Next. Ask the owner which one first

**To test on a fresh machine**, two things are missing from Git: the program PostgREST and the file `.dev.vars`. Postgres 16 has to
be installed. In a cloud session it is. This brings both back, with values that only work locally. These commands were tried on
24 December 2026 in an empty folder, and all tests passed:

```bash
mkdir -p ~/.local/bin
curl -sL https://github.com/PostgREST/postgrest/releases/download/v16.8/postgrest-v16.8-linux-static-x86-64.tar.xz | tar xJ -C ~/.local/bin
export PATH="$HOME/.local/bin:$PATH"
cat > .dev.vars <<EOF
SUPABASE_URL=http://127.0.0.1:54420
SUPABASE_SECRET_KEY=local
SUPABASE_PUBLISHABLE_KEY=local-public
STAFF_SESSION_SECRET=$(openssl rand -hex 32)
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
