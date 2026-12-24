# Putting it online

Do these in order. Nothing here costs money.

## 1. Database

The site has its own free Supabase project, `iphone-world` in Frankfurt, made on 24 December 2026 because the owner asked for a new
one. All seven files in `supabase/migrations` are applied to it, and the file names carry the versions Supabase recorded. The fifth
added the sale with a last day, the sixth the stock for each colour and size, and the seventh what came out of the owner's review, all
with the owner's yes. After the seventh, all 21
tables, 33 functions, indexes and rules were compared with the tested copy and were identical, and nothing was open to the public.
After the first four, a trial order, a sale over the counter and a staff sign-in worked. The trial was undone, so the database is
empty. Since then, no order was tried there yet: that is the full trial order together with the owner.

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
3. The Worker's name has to be the `name` in `cloudflare.config.ts`. Extra addresses for each version are off
4. Under Settings, Variables and Secrets, the Worker needs these. A deploy keeps them. `STAFF_SESSION_SECRET` is set on `new`, made
   at random and seen by nobody. `SUPABASE_SECRET_KEY` is for the owner to add:

| Name | What it is |
| --- | --- |
| `SUPABASE_SECRET_KEY` | From the project `iphone-world`: Project Settings, API Keys, secret key |
| `STAFF_SESSION_SECRET` | Signs the staff in. Any long random text, at least 32 characters. The `AUTH_SECRET` of the old Worker also works |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Optional. A bot from @BotFather and the chat it writes to |

The address and the publishable key of the database are in `cloudflare.config.ts`. Both are public.
Without the secret key the site shows example products and says so.

To go back to an earlier version, open the Worker, then Deployments. To go all the way back to the old shop at the old address, also
put the secret key of `iPhone-world-store` back.

Old links keep working: `/ar` and `/en` pages, `/product/…`, `/cart`, `/deals`, `/saved`, `/admin/…` and the old shop filters lead to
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
address, opening hours, social links, and what you promise about warranty and returns. Under Prices: repairs, trade-ins, delivery areas and free delivery. Under Products:
photos, a price for each storage size, and what each product costs you, which is what the profit is worked out from. "To finish" lists
what each product still misses. Every pre-owned phone is a product of its own, with its battery, marks and repairs.

## 5. Own domain

Add the domain to the Worker in Cloudflare, and set the build variable `SITE_URL` to `https://<domain>`.

## 6. Try it as a customer

Order something cheap, ask for a repair visit, track both with your phone number, confirm the visit in the staff desk and see
it change. Then cancel both. Nothing you cancel counts as money.
Cancelling an order puts the stock back.
