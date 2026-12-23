# Putting it online

Do these in order. Nothing here costs money.

## 1. Database

The new tables are in `supabase/migrations/20261224000000_checkout_repairs_trade_ins.sql`. It only adds tables, columns and
functions. It does not change or delete anything that is already there.

Run it once against the live project, after the owner says yes:

```bash
npx supabase link --project-ref <project ref>
npx supabase migration list
npx supabase db push --dry-run
```

Compare the list with `supabase/migrations`. Push only if the dry run shows nothing but the new file.

## 2. Website

1. In Cloudflare, open Workers & Pages, create a Worker from the GitHub repository and choose this one
2. Build command `npm run build`, deploy command `npx cf deploy --prebuilt`
3. After the first deploy, open the Worker, then Settings, then Variables and Secrets, and add these as secrets:

| Name | Where it comes from |
| --- | --- |
| `SUPABASE_URL` | Supabase, Project Settings, Data API |
| `SUPABASE_SECRET_KEY` | Supabase, Project Settings, API Keys, secret key |
| `SUPABASE_PUBLISHABLE_KEY` | The same page, publishable key |
| `STAFF_SESSION_SECRET` | Any random text of 32 characters or more |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Optional. A bot from @BotFather and the chat it writes to |

Until the first three are there, the site shows example products and says so.

## 3. Customer sign-in

In Supabase, Authentication, URL Configuration: set the site address and add `https://<address>/account` to the redirect list.
Add an email service under SMTP Settings before inviting customers. Without one, almost no account emails are delivered.

## 4. Shop details

Fill in `src/config/shop.ts`, then sign in at `/admin` with the existing owner account and add products, photos and prices.

## 5. Own domain

Add the domain to the Worker in Cloudflare, and set the build variable `SITE_URL` to `https://<domain>`.

## 6. Try it as a customer

Order something cheap, book a repair, track both with your phone number, then cancel them in the staff desk.
Cancelling an order puts the stock back.
