# Roadmap

Updated 24 December 2026. Change this file in the same commit as the work it describes.

## Done

- Redesigned on 23 December 2026 after walking through the site and Mobile Zone's as a customer: white pages, real photos,
  smaller headings, one search box for phones, repairs, trade-ins and help, category tiles, stock and "Add to bag" on every
  card, a photo gallery and amount on the product page, filters by price, storage and stock, a contact page
- The home page opens like the owner's current shop: "Everything your iPhone needs." with the curves of the logo, and "Which
  iPhone do you have?" as the first question. The answer is remembered, and then the whole shop shows what fits: a row on the
  home page, a filter, a sign on the product cards, a line on the product page and suggestions next to the bag
- The phones on a cable moved to the top of the shop page and swing twice as fast
- From the owner's comparison with Mobile Zone, 24 December 2026: a sale with a last day and a countdown, after which the old
  prices really come back; orders by WhatsApp from the product page and the bag, with the message written; the shop's filters
  stay on screen and open as a sheet on phones; search within reach on every page of a phone; a shorter home page on phones
- Checkout with cash on delivery or pick up, promo codes, delivery areas, and the truck button
- Repair booking with estimates, trade-in requests, questions, back-in-stock reminders
- Tracking by reference and phone number, customer accounts with the wave
- Staff desk with a new sign-in page and a dashboard: what needs doing, sales and profit, what sold most, what runs low
- Stock: sell, receive, take back, write off or count, with a book of every piece in and out, and a list to download
- Everything the old admin could do that the live shop uses: shop details, old prices, categories, promo codes, free delivery,
  own password and staff accounts. Not carried over, because they were empty: banners, review pages, prices in pounds, the ad pixel
- The switch is prepared: same Worker name as the old shop, and old links lead to the new pages
- A privacy page that says what the site keeps and why
- A new free database of its own since 24 December 2026, because the owner asked for one: the Supabase project `iphone-world`,
  complete, checked and empty. The old project was left as it was: see [launch.md](launch.md)
- Pages that make sense while the shop is still empty: no lonely category tile, and a shop page that says there is nothing yet
- A working preview the owner can open before the site is online: `npm run preview:page -- <folder>` saves every page as
  plain files with example products. Its forms answer by themselves and send nothing
- New work shows in the staff desk as soon as someone opens a part or comes back to the page, not only once a minute
- Tests: 27 for the database, 76 in the browser on desktop and phone, including an accessibility scan of every page and every
  part of the staff desk

## Before opening

Needs the owner:

1. Make the owner's sign-in in the new database, with the line in [launch.md](launch.md)
2. Choose the address: `shop.iphoneworld.workers.dev`, by putting this site in the old shop's Cloudflare account, or
   `shop.iphoneworld-lb.workers.dev` in the connected one, which needs its email address confirmed first
3. Connect Cloudflare to this repository and add the two secrets, as described in [launch.md](launch.md)
4. Delivery areas and their prices. Until then the checkout says "We tell you by phone"
5. Real products with photos, a price per storage size and what each costs you, in the staff desk. The new database starts empty,
   so the iPhone 17 Pro Max from the old shop has to be added again
6. Apply the fifth database change, `20261224090000_sale_with_an_end.sql`, to the new database. It only adds two functions, and
   the sale in the staff desk needs them. Waits for the owner's yes
7. Repair prices and trade-in values. Until then customers see "After a check" and "We will price it for you"
8. Phone, WhatsApp, address, hours, social links and the line "Cash on delivery all over Lebanon", under Settings in the staff
   desk. The WhatsApp buttons appear as soon as the number is there
9. Decide the warranty and return terms, so they can be written on the site. Nothing is promised there yet
10. Read the privacy page once and say whether it is right
11. Have a trademark adviser look at the logo and name. Both use Apple's marks, and Apple can object

## Next

In this order:

1. Arabic, right to left. Mobile Zone, the leading shop in the city, already has it, but half translated. To do it better:
   one typeface family that has both scripts, the logo always left to right, a name in both languages required for each product,
   and a native speaker who checks the wording. Our layout uses direction-neutral spacing in most places; the text is not split
   out yet
2. Short product videos with name and price, once the shop has its own. Under 1 MB each, loaded when reached, played when seen
3. Emails: order confirmations, and an email service for account emails. Supabase's built-in one is only for testing
4. Paying online, with Whish or a card provider that serves Lebanon. Needs a merchant account of the shop, and costs per payment
5. Reviews from real customers, only after there are some
6. Stock for each colour and storage size. Today a product has one number for all of them
7. A dark look with its own design, and saved items. The old shop has both
8. A short guide of three questions that ends with three products, for people who do not know what they need

## The competition

Seen on 23 December 2026 at mobilezone-leb.com. It sells cases and accessories and has a sale page, a product quiz, order
tracking, a preorder for a new model, WhatsApp ordering and Arabic. Its home page and menu show no repairs, no trade-in and
no pre-owned phones. Those are the reasons to choose iPhone World, so they stay in the main menu and on the home page.

What we took from it: search in the header, category tiles, photos everywhere, old prices and savings, stock on the card, add
to bag without opening the product, a short list of reasons to buy, a contact page. What we left out: its counters and reviews
that cannot be checked, and the pop-up on arrival.

The owner's own comparison of 24 December 2026 found more. Weak there and settled here: stars without reviews, a buy button that
scrolls away on phones, search without suggestions, tracking with only a phone number, pale button text, no product title or photo
for WhatsApp and Google. Left out on purpose: numbers that count up, a strip of brands that never stops, fireworks, cards that
tilt, a magazine view.

## Ready for 1,000 users?

The ten points from the owner's video, with the honest state of each.

| Point | State |
| --- | --- |
| Two people buying the last one | Done. 60 orders at the same moment for one phone sell exactly one |
| Slow repeated queries | Done. Five reads load the whole catalogue, whatever its size |
| Error tracking | Partly. Errors are logged in Cloudflare in a searchable form. Nobody is alerted yet |
| Rate limits | Done. 10 orders or bookings and 40 lookups a minute per visitor, 300 requests for the staff desk |
| Background jobs | Done. Shop notifications are sent after the reply and retried |
| Spending alerts | Not needed on the free plans, which stop at their limit instead of charging |
| Rollback | Cloudflare keeps earlier versions. Database changes only add things, so an older site version still works |
| Not testing on the live database | Done. Tests use a local copy |
| Webhooks | None yet. Needed when card payments arrive |
| Backups | **Not done.** The free Supabase plan has no automatic backups. Export the tables weekly, or move to the paid plan |

## Photos

`src/data/photos.json` lists licensed photos per model and colour, with their source and licence. A product without its own
photos shows the one that matches, with a note that it is not the exact item. The shop's own photos always come first. Photos of
the iPhone 17 and 18 are chosen but not downloaded yet: the library limits how often we may ask.

## Watching

- `npm audit` lists 10 warnings in packages that run only while the site is being built (`svgo`, `node-html-parser`). None of
  them are in the files that go online. No compatible fix was published on 24 December 2026. Check again with each update

## Free plan limits

- Cloudflare Workers: 100,000 requests a day, 10 ms of processing each. Files do not count
- Supabase: 500 MB database, 1 GB of photos. The project pauses after a week without use; the scheduled job prevents that
