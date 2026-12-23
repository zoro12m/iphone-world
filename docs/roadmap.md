# Roadmap

Updated 23 December 2026. Change this file in the same commit as the work it describes.

## Done

- Home page with the swinging-phone hero, colour picker, line-up, repair view, trade-in estimate, pre-owned list
- Shop with filters and search, product pages with colours, storage sizes and stock
- Checkout with cash on delivery or pick up, promo codes, delivery areas, and the truck button
- Repair booking with estimates, trade-in requests, questions, back-in-stock reminders
- Tracking by reference and phone number, customer accounts with the wave
- Staff desk: orders, repairs, trade-ins, messages, products with photos, all prices
- The live database has the tables for all of this since 23 December 2026
- Tests: 14 for the database, 44 in the browser on desktop and phone, including an accessibility scan of every page

## Before opening

Needs the owner:

1. Say whether another website already uses this database. The live product was added on 22 December and already counted 26
   views, so something is showing it. Decide if that site is replaced before two sites sell the same stock
2. Connect the repository to Cloudflare and add the settings from [launch.md](launch.md)
3. Delivery areas and their prices. Until then the checkout says "We tell you by phone"
4. A price per storage size. 512GB of the live iPhone 17 Pro Max now costs the same as 256GB, because it has no own price
5. Real products, photos, repair prices and trade-in values, in the staff desk
6. Fill in `src/config/shop.ts`: phone, WhatsApp, address, hours, social links
7. Decide the warranty and return terms, so they can be written on the site. Nothing is promised there yet
8. Have a trademark adviser look at the logo and name. Both use Apple's marks, and Apple can object

## Next

In this order:

1. Arabic, right to left. Mobile Zone, the leading shop in the city, already has it. Our layout uses direction-neutral
   spacing in most places; the text is not split out yet, and a native speaker should check the wording
2. WhatsApp ordering next to the normal checkout. A WhatsApp link appears in the footer as soon as the number is in
   `src/config/shop.ts`; sending the bag as a ready-made message is still to build
3. Emails: order confirmations, and an email service for account emails. Supabase's built-in one is only for testing
4. Card payments, once there is a payment provider that serves Lebanon
5. Reviews from real customers, only after there are some

## The competition

Seen on 23 December 2026 at mobilezone-leb.com. It sells cases and accessories and has a sale page, a product quiz, order
tracking, a preorder for a new model, WhatsApp ordering and Arabic. Its home page and menu show no repairs, no trade-in and
no pre-owned phones. Those are the reasons to choose iPhone World, so they stay in the main menu and in the hero.

## Ready for 1,000 users?

The ten points from the owner's video, with the honest state of each.

| Point | State |
| --- | --- |
| Two people buying the last one | Done. 60 orders at the same moment for one phone sell exactly one |
| Slow repeated queries | Done. Five reads load the whole catalogue, whatever its size |
| Error tracking | Partly. Errors are logged in Cloudflare in a searchable form. Nobody is alerted yet |
| Rate limits | Done. 10 orders or bookings and 40 lookups a minute per visitor |
| Background jobs | Done. Shop notifications are sent after the reply and retried |
| Spending alerts | Not needed on the free plans, which stop at their limit instead of charging |
| Rollback | Cloudflare keeps earlier versions. Database changes only add things, so an older site version still works |
| Not testing on the live database | Done. Tests use a local copy |
| Webhooks | None yet. Needed when card payments arrive |
| Backups | **Not done.** The free Supabase plan has no automatic backups. Export the tables weekly, or move to the paid plan |

## Watching

- `npm audit` lists 10 warnings in packages that run only while the site is being built (`svgo`, `node-html-parser`). None of
  them are in the files that go online. No compatible fix was published on 23 December 2026. Check again with each update

## Free plan limits

- Cloudflare Workers: 100,000 requests a day, 10 ms of processing each. Files do not count
- Supabase: 500 MB database, 1 GB of photos. The project pauses after a week without use; the scheduled job prevents that
