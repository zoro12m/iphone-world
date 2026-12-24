# Putting it online

Do these in order. Nothing here costs money.

## 1. Database

The site has its own free Supabase project, `iphone-world` in Frankfurt, made on 24 December 2026 because the owner asked for a new
one. The first four files in `supabase/migrations` are applied to it, and the file names carry the versions Supabase recorded. The
fifth, `20261224090000_sale_with_an_end.sql`, is not yet: it waits for the owner's yes, and until then the sale in the staff desk
cannot be started. After the first four
its 19 tables, 24 functions, indexes and rules were compared with the tested copy and were identical, nothing was open to the
public, and a trial order, a sale over the counter and a staff sign-in worked. The trial was undone, so the database is empty.

The old project `iPhone-world-store` was not changed. It holds one product and no orders, and the old shop still uses it.
The free plan allows two projects, and both are now in use.

**Make the owner's sign-in once.** In Supabase, open the project `iphone-world`, then SQL Editor, put your own details in this
line and run it. The password needs at least 8 characters, and only a hash of it is kept:

```sql
insert into public.admins (email, name, role, password_hash)
values ('you@example.com', 'Your name', 'owner', public.hash_password('your password'));
```

Clear the line from the editor afterwards, so the password is not saved with your queries. Everyone else on the team is added in
the staff desk, under Settings.

For the next database change, add a new file. Never edit one that is already live:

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

- **Keep the name: `shop.iphoneworld.workers.dev`.** Put this site in the old shop's account, into its Worker `shop`, and do not
  create a second one. Customers keep their link and nobody else can get hold of the name. The Worker's `SUPABASE_SECRET_KEY`
  belongs to the old database: replace it right before the first deploy. The old shop stops working at that moment, so do both in
  one go, and finish its open orders first: they stay in the old database
- **A new address: `shop.iphoneworld-lb.workers.dev`.** The connected Cloudflare account holds the name `iphoneworld-lb` since
  24 December 2026 and is otherwise empty. The old shop stays online until the owner turns it off. Cloudflare refuses the first
  Worker until the account's email address is confirmed: My Profile, Email Address, Send verification email

Moving the name `iphoneworld` from one account to the other means renaming the old account first: Workers & Pages, then Change next
to Your subdomain. Every old link breaks at once, and Cloudflare does not say when, or whether, another account can have the
name afterwards. Not recommended.

Then:

1. In Cloudflare, open Workers & Pages. For a new address choose Create, then import this repository. For the old address open the
   Worker `shop`, then Settings, then Build, disconnect the old repository and connect this one
2. Choose the branch that holds this site as the production branch, and turn off builds for other branches
3. Build command `npm run build`, deploy command `npx cf deploy --prebuilt`
4. Under Settings, Variables and Secrets, add these. A deploy keeps them:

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

In the Supabase project `iphone-world`, Authentication, URL Configuration: set the site address and add `https://<address>/account` to the redirect list.
Add an email service under SMTP Settings before inviting customers. Without one, almost no account emails are delivered.

## 4. Shop details

Sign in at `/admin` with the owner account from step 1. The dashboard lists what is still missing. Under Settings: phone, WhatsApp,
address, opening hours and social links. Under Prices: repairs, trade-ins, delivery areas and free delivery. Under Products:
photos, a price for each storage size, and what each product costs you, which is what the profit is worked out from.

## 5. Own domain

Add the domain to the Worker in Cloudflare, and set the build variable `SITE_URL` to `https://<domain>`.

## 6. Try it as a customer

Order something cheap, book a repair, track both with your phone number, then cancel them in the staff desk.
Cancelling an order puts the stock back.
