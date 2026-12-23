# Putting it online

Do these in order. Nothing here costs money.

## 1. Database

The tables for the shop were added to the live project `iPhone-world-store` on 23 December 2026, with the owner's yes. Supabase recorded
that as version `20261223221518`, the same as the file in `supabase/migrations`. Afterwards all 17 functions were compared with the tested
copy and were identical, the existing product and staff account were unchanged, and nothing was open to the public.

One change is written and tested but **not on the live database yet**: `20261223231050_staff_accounts_stock_and_sales.sql`.
The dashboard, the stock book, sales figures, own password and team need it, so add it before the new site goes online. It only
adds things, and the old shop keeps working with it. It needs the owner's yes. Afterwards rename the file to the version Supabase
recorded, and check that the product, the staff account and the access rights are unchanged.

For the next database change, add a new file. Never edit one that is already live. The baseline file is only for fresh
projects and is not in the live history, so mark it once before the first `db push`:

```bash
npx supabase link --project-ref <project ref>
```

```bash
npx supabase migration repair --status applied 20261221000000
```

```bash
npx supabase db push --dry-run
```

## 2. Website

This site takes the place of the old shop at `shop.iphoneworld.workers.dev`, so it uses the Worker that is already there.
Do not create a second one.

1. In Cloudflare, open Workers & Pages, then the Worker `shop`, then Settings, then Build
2. Disconnect the old repository and connect this one. Choose the branch that holds this site as the production branch, and
   turn off builds for other branches
3. Build command `npm run build`, deploy command `npx cf deploy --prebuilt`
4. Under Variables and Secrets, check that these are there. A deploy keeps them:

| Name | What it is |
| --- | --- |
| `SUPABASE_SECRET_KEY` | Used by the old shop too. Supabase, Project Settings, API Keys, secret key |
| `AUTH_SECRET` | Used by the old shop too. Signs the staff in. At least 32 characters. `STAFF_SESSION_SECRET` can replace it |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Optional. A bot from @BotFather and the chat it writes to |

The address and the publishable key of the database are in `cloudflare.config.ts`. Both are public.
Without the secret key the site shows example products and says so.

To go back, open the Worker, then Deployments, and choose the version from before. The old shop still works with the database.

Old links keep working: `/ar` and `/en` pages, `/product/…`, `/cart`, `/deals`, `/saved`, `/admin/…` and the old shop filters lead to
the same thing on the new site.

## 3. Customer sign-in

In Supabase, Authentication, URL Configuration: set the site address and add `https://<address>/account` to the redirect list.
Add an email service under SMTP Settings before inviting customers. Without one, almost no account emails are delivered.

## 4. Shop details

Sign in at `/admin` with the existing owner account. The dashboard lists what is still missing. Under Settings: phone, WhatsApp,
address, opening hours and social links. Under Prices: repairs, trade-ins, delivery areas and free delivery. Under Products:
photos, a price for each storage size, and what each product costs you, which is what the profit is worked out from.

## 5. Own domain

Add the domain to the Worker in Cloudflare, and set the build variable `SITE_URL` to `https://<domain>`.

## 6. Try it as a customer

Order something cheap, book a repair, track both with your phone number, then cancel them in the staff desk.
Cancelling an order puts the stock back.
