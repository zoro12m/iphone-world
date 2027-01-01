# Putting it online

Do these in order. Nothing here costs money.

## 1. Database

The site has its own free Supabase project, `iphone-world` in Frankfurt, made on 24 December 2026 because the owner asked for a new
one. All 16 files in `supabase/migrations` are applied to it. The file names carry the versions Supabase recorded. The fifth
added the sale with a last day, the sixth the stock for each colour and size, the seventh what came out of the owner's review, the
eighth the weekly copy, the ninth the alerts on phones, the next five the phones of the ledger, codes, purchases and requests, the fifteenth
the gift card and the last the word "Not mjamrak", all with the owner's yes. After the seventh, all 21 tables, 33 functions, indexes and rules were compared with the tested copy and were
identical, and nothing was open to the public. All later ones were compared the same way. On 29 December everything was looked through once more, and nothing had changed.
After the first four, a trial order, a sale over the counter and a staff sign-in worked. The trial was undone. Since then, no order was
tried there by us: that is the full trial order together with the owner.

The old project `iPhone-world-store` holds one product, one staff login and no orders, and the old shop still uses it. On 23 December,
before there was a new project, `checkout_repairs_trade_ins` was added to it with the owner's yes. The old shop does not use that part,
and nothing was changed there since.
The free plan allows two projects, and both are now in use.

**Make the owner's sign-in once.** In Supabase, open the project `iphone-world`, then SQL Editor, put your own details in this
line and run it. The password needs at least 8 characters, and only a hash of it is kept:

```sql
insert into public.admins (email, name, role, password_hash)
values ('you@example.com', 'Your name', 'owner', public.hash_password('your password'))
returning name, role, 'login made' as result;
```

The answer has to be one line with "login made". Without it there is no login, and the site says that the email and password do not
match. Check that the project at the top is `iphone-world` and not the old one, and that the quotes are still there. This login is
only for `/admin`: the one for supabase.com does not work there. After five wrong tries, wait 15 minutes.

Clear the line from the editor afterwards, so the password is not saved with your queries. Everyone else on the team is added in
the staff desk, under Settings.

For the next database change, add a new file, and put it in the live database **before** the code that needs it goes online. Never edit
one that is already live:

```bash
npx supabase link --project-ref liwflkbcewmiqbkusrqt
```

```bash
npx supabase db push --dry-run
```

## 2. Website

Cloudflare's free address always has two names in it: `<Worker>.<account name>.workers.dev`. The account name is unique in the
whole of Cloudflare, and `iphoneworld` belongs to the old shop's account. Switching the old Worker off, or deleting it, does not
free that name. Two ways, both free:

- **Keep the name: `shop.iphoneworld.workers.dev`.** Put this site in the old shop's account. First next to the old shop, as the
  Worker `new` at `new.iphoneworld.workers.dev`: the new database is empty, so the owner signs in there, adds products and tries
  everything while the old shop stays open. Google is asked to leave that address out. Then the switch, on the owner's word:
  1. Finish the open orders of the old shop. They stay in the old database
  2. In the Worker `shop`, replace `SUPABASE_SECRET_KEY` with the one of `iphone-world` and disconnect the old repository. The old
     shop stops working at that moment, so do the rest in one go
  3. Change `name` in `cloudflare.config.ts` from `new` to `shop`, connect this repository to the Worker `shop`, and deploy
  4. Try an order at the old address, then remove the Worker `new`
- **A new address: `shop.iphoneworld-lb.workers.dev`.** The connected Cloudflare account holds the name `iphoneworld-lb` since
  24 December 2026 and is otherwise empty. The old shop stays online until the owner turns it off. Cloudflare refuses the first
  Worker until the account's email address is confirmed: My Profile, Email Address, Send verification email

Moving the name `iphoneworld` from one account to the other means renaming the old account first: Workers & Pages, then Change next
to Your subdomain. Every old link breaks at once, and Cloudflare does not say when, or whether, another account can have the
name afterwards. Not recommended.

Then:

The test site is online since 24 December 2026 at `new.iphoneworld.workers.dev`, in the old shop's account and with the owner's yes.
How it is set up, for the switch or a new account:

1. On GitHub, under Settings, Applications, Installed GitHub Apps, Cloudflare Workers and Pages has access to `iphone-world`.
   Only the owner can give it
2. The Worker is connected to this repository: branch `claude/charming-noether-s1we56`, build command `npm run build`, deploy
   command `npx cf deploy --prebuilt`, builds for other branches off. **Every push to that branch puts it online**, so test
   first. The file `.node-version` makes Cloudflare build with the version of Node that was tested
3. The daily copies go to the store `iphone-world-backups` under Workers KV, made on 25 December 2026. Its number is in `cloudflare.config.ts`.
   In another account, make a new one and change the number. The videos of products go to a second store, `FILMS`. It has no number in the file, so
   the first deploy with it makes the store by itself. Look afterwards that it is there and that a video plays
4. The Worker's name has to be the `name` in `cloudflare.config.ts`. Extra addresses for each version are off
5. Under Settings, Variables and Secrets, the Worker needs these. A deploy keeps them. `STAFF_SESSION_SECRET` and `PUSH_KEY`
   are set on `new`, made at random and seen by nobody. `SUPABASE_SECRET_KEY` is for the owner to add:

| Name | What it is |
| --- | --- |
| `SUPABASE_SECRET_KEY` | From the project `iphone-world`: Project Settings, API Keys, secret key |
| `STAFF_SESSION_SECRET` | Signs the staff in, and locks the login for the ledger. Any long random text, at least 32 characters. With another one, everybody signs in again, the owner links the ledger again, and a second step stops taking codes: turn it off before the change, or see step 8. The `AUTH_SECRET` of the old Worker also works |
| `PUSH_KEY` | Signs the alerts on the phones of the staff. The command that makes one is in `.dev.vars.example`. Never change it without a reason: every phone would have to turn its alerts on again |
| `LEDGER_URL` | Optional. The address of the owner's money ledger, whose phones then show in the desk: [ledger-link.md](ledger-link.md). It is a secret only so that it is not in this public repository |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Optional. A bot from @BotFather and the chat it writes to |

The address and the publishable key of the database are in `cloudflare.config.ts`. Both are public.
Without the secret key the site shows example products and says so.

To go back to an earlier version, open the Worker, then Deployments. To go all the way back to the old shop at the old address, also
put the secret key of `iPhone-world-store` back.

Old links keep working: `/ar` and `/en` pages, `/product/…`, `/cart`, `/deals`, `/saved`, `/repairs`, `/admin/…` and the old shop filters lead to
the same thing on the new site.

## 3. Customer sign-in

Accounts are off. Nothing on the site leads to one until the owner turns on "Customers can make an account" under Settings in the
staff desk. Everybody can buy, book and track without one. Before turning it on:

1. In the Supabase project `iphone-world`, Authentication, URL Configuration: set the site address and add `https://<address>/account`
   to the redirect list
2. Add an email service under SMTP Settings. Without one, almost no account emails are delivered
3. Make an account yourself and ask for a new password once. When both emails arrive, turn it on

## 4. Shop details

Sign in at `/admin` with the owner account from step 1. The dashboard lists what is still missing. Under Settings: phone, WhatsApp,
address, opening hours, social links, what you promise about warranty and returns, repair prices, trade-in values, delivery areas and free delivery. Under Products:
choose the iPhone and tap the sizes and colours you have, then photos, a price for each storage size, and what each product costs you, which is what the profit is worked out from. The list says
what each product still misses, under Show, "Something is missing". Every pre-owned phone is a product of its own, with its battery, marks and repairs.

## 5. Own domain

Add the domain to the Worker in Cloudflare, and set the build variable `SITE_URL` to `https://<domain>`.

## 6. Try it as a customer

Order something cheap, ask for a repair visit, track both with your phone number, confirm the visit in the staff desk and see
it change. Then cancel both. Nothing you cancel counts as money.
Cancelling an order puts the stock back.

## 7. If the data is lost

A copy is made every day: [how-it-works.md](how-it-works.md), Backups. Everything after the newest copy is lost, up to a day of work. The alerts on
the shop's phone and the chats help to write the last orders down again.

Something small went wrong, like a deleted product: take those rows out of the file by hand. Do not put the whole copy back over a shop that is running.

The whole database is gone:

1. Take the newest good copy: `/admin`, Settings, Backups. When the desk does not open, it is in Cloudflare under Storage & Databases, Workers KV, the
   store of `BACKUPS`, under `copy/` and the date. A copy over 20 MB goes on under `part/` with the same date and 1, 2 and so on: put them together in
   that order
2. Make a new, empty Supabase project (two are free, so pause the broken one first if both places are taken) and run every file of `supabase/migrations` in it, as in step 1. Make no login yet and do not connect the site
3. Turn the copy into SQL and run it. The connection string is in Supabase under Connect:

   ```bash
   node scripts/restore-backup.mjs iphone-world-2026-12-25.json > restore.sql
   ```

   ```bash
   psql "<connection string>" -v ON_ERROR_STOP=1 -f restore.sql
   ```

   It works as a whole or not at all, and ends with "The copy is back". It refuses a database that has rows already
4. Nobody can sign in yet. Set a new password for each person in the SQL Editor, and clear the line afterwards:

   ```sql
   update public.admins set password_hash = public.hash_password('a new password') where email = 'you@example.com' returning name;
   ```

5. Put the address and the public key of the new project in `cloudflare.config.ts` and its secret key in the Worker, then deploy
6. Somebody who asked us to delete their details after that copy is in it again. Delete them once more

`restore.sql` and the copy hold customers. Delete both when you are done, and never put them in this repository: everyone can read it.

## 8. If something is wrong with the site, somebody cannot get in, or something got out

- **The site does not open, or a page broke after a new version**: in Cloudflare open Workers, `new`, Deployments, and go back to the version before. It takes a minute and loses nothing: orders lie in the database, and database changes only
  add things, so an older site still works with a newer database
- **The site opens, but shows no products or takes no order**: look at [status.supabase.com](https://status.supabase.com) and at the project in Supabase (a free project that nobody used for a week is paused, and has a button to start it again).
  `/admin`, Settings, "Is everything working?" says which part does not answer. Until it is back, take orders by phone and write them down in the desk afterwards: nobody is sold twice, because stock is counted when an order is written down
- **Nobody should order just now** (a wrong price on many products, a flooded shop): take the products off in the desk (Products, choose several, take them off the site), or write it into the line at the top under Website
- **An owner lost the phone with their codes and the paper**: another owner turns the second step off under Settings, Who works here. When there is none, run this in the SQL Editor, with their email. Ask them in person first, not by chat

  ```sql
  delete from public.staff_second where admin_id = (select id from public.admins where email = 'you@example.com');
  ```

- **A password of the desk got out**: change it (Settings, Your sign-in). Every other device is signed out at once. Look under "Signed in now" and "Who changed what" at what happened since
- **`SUPABASE_SECRET_KEY` got out**: Supabase, Project Settings, API Keys, make a new secret key, put it into the Worker, and then delete the old one there. The site keeps running in between
- **`STAFF_SESSION_SECRET` got out**: put another long random text into the Worker. Everybody signs in again, the owner links the ledger again, and whoever has a second step needs it turned off with the line above and sets it up again
- **The login of the site for the ledger got out**: the owner takes it away in the ledger, and links the shop again with a new one
- **Data of customers got out**: write down what, whose and since when, close the way it got out, and tell the customers it is about, in plain words. Ask a lawyer in Lebanon what else has to be done

## 9. Phones to try before something large goes live

The tests run in Chromium with the size of a phone. Once in a while, and after a new look, try a whole order by hand on real ones: an iPhone with Safari, a small or older iPhone, a Samsung with its own browser, a Samsung or Huawei with Chrome,
the browser inside Instagram and the one inside WhatsApp, and a computer. Look at the bag, the order, the picture of a product, the video, and the desk with its camera.

