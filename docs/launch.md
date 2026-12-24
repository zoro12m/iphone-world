# Putting it online

Do these in order. Nothing here costs money.

## 1. Database

The site has its own free Supabase project, `iphone-world` in Frankfurt, made on 24 December 2026 because the owner asked for a new
one. All four files in `supabase/migrations` are applied to it, and the file names carry the versions Supabase recorded. Afterwards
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

Two ways. Both are free.

- **A new address, in the connected Cloudflare account.** It is empty, so nothing can break, and the old shop stays online until
  the owner turns it off. Cloudflare asks once for a name for the free address, which becomes `shop.<name>.workers.dev`
- **The old address, `shop.iphoneworld.workers.dev`.** Use the Worker `shop` in the account that owns it, and do not create a
  second one. Its `SUPABASE_SECRET_KEY` belongs to the old database: replace it right before the first deploy. The old shop stops
  working at that moment, so do both in one go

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
