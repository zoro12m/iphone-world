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
- Stock for each colour and storage size, since 24 December 2026. The shop marks what is gone, offers what is there instead, and
  remembers which one somebody waits for. In the live database since the same day, with the owner's yes
- Everything the old admin could do that the live shop uses: shop details, old prices, categories, promo codes, free delivery,
  own password and staff accounts. Not carried over, because they were empty: banners, review pages, prices in pounds, the ad pixel
- The switch is prepared: a deploy goes to a test address and can never replace the old shop, and old links lead to the new pages
- A privacy page that says what the site keeps and why
- A new free database of its own since 24 December 2026, because the owner asked for one: the Supabase project `iphone-world`,
  complete, checked and empty. The old project still serves the old shop: see [launch.md](launch.md)
- Pages that make sense while the shop is still empty: no lonely category tile, and a shop page that says there is nothing yet
- A working preview the owner can open before the site is online: `npm run preview:page -- <folder>` saves every page as
  plain files with example products. Its forms answer by themselves and send nothing
- New work shows in the staff desk as soon as someone opens a part or comes back to the page, not only once a minute
- From the review the owner sent on 24 December 2026 (31 pages, tasks A01 to C05):
  - Shop: size, budget, colour and stock are asked of the same phone, the card shows that price, and its link opens that one.
    When nothing matches, one tap changes the one filter that stands in the way
  - Fit: an accessory nobody has checked says so and stays out of "what fits". Looking for a present keeps your own iPhone
  - Pre-owned phones: battery, marks, repairs, what is in the box and the day of the check, for each phone on its own
  - Bag: a total that could not be checked is called an estimate, with a button to try again. A changed price is shown and agreed on
    before anything is ordered. Something without a price is never part of a total that looks final
  - WhatsApp messages are a question, not an order. Staff write the order down in the desk, once, and the stock follows
  - Repairs: a visit is asked for, and only becomes a visit when staff confirm the day and time. The repair page says what the
    broken phone is worth, and the trade-in page what is left to pay for another one
  - Warranty and returns, in the owner's own words, on the product, in the bag and on the repair page. Until then nothing is promised
  - A guide with three questions, at `/choose`, that ends with at most three products inside the budget
  - Staff desk: collected money apart from open orders, costs and profit only for the owner, alerts that did not arrive, work that
    nobody touched for two days, products that still miss something, and what visitors looked for and did not find
  - Customer accounts are a switch in Settings, off until emails arrive
  - Google gets every size and colour with its own price, stock and link. More than 500 products are found everywhere
  - A phone picked from a list before the page has finished loading is no longer forgotten. The repair page fits a 320 px screen
- Tests: 63 for the database and the rules behind the shop, 111 in the browser on desktop and phone, including an accessibility
  scan of every page and every part of the staff desk

## Before opening

Needs the owner:

1. Say yes to the seventh database change, `money_fit_and_visits`. Without it the site cannot read the live database
2. Make the owner's sign-in in the new database, with the line in [launch.md](launch.md)
3. Add `SUPABASE_SECRET_KEY` to the Worker `new`, as described in [launch.md](launch.md). The test site is online at
   `new.iphoneworld.workers.dev` and shows example products until then
4. Say "switch" when the shop is filled and tried. Then this site takes over `shop.iphoneworld.workers.dev`
5. Delivery areas and their prices. Until then the checkout says "We tell you by phone"
6. Real products with photos, a price per storage size and what each costs you, in the staff desk. The new database starts empty,
   so the iPhone 17 Pro Max from the old shop has to be added again
7. Repair prices and trade-in values. Until then customers see "After a check" and "We will price it for you"
8. Phone, WhatsApp, address, hours, social links and the line "Cash on delivery all over Lebanon", under Settings in the staff
   desk. The WhatsApp buttons appear as soon as the number is there
9. Decide the warranty and return terms and type them under Settings, What you promise. Nothing is promised until then
10. Read the privacy page once and say whether it is right
11. Have a trademark adviser look at the logo and name. Both use Apple's marks, and Apple can object

## Next

In this order:

1. Short product videos with name and price, once the shop has its own. Under 1 MB each, loaded when reached, played when seen
2. Emails: order confirmations, and an email service for account emails. Supabase's built-in one is only for testing
3. Paying online, with Whish or a card provider that serves Lebanon. Needs a merchant account of the shop, and costs per payment
4. Reviews from real customers, only after there are some
5. A dark look with its own design, and saved items. The old shop has both

The review asks for these too, and they wait for a reason: 1 needs the shop's own footage, 2 a provider, 3 a contract and fees,
4 delivered orders, 5 visitors who come back. Its Arabic version is left out: the owner wants the site in English only.

## The competition

Seen on 23 December 2026 at mobilezone-leb.com. It sells cases and accessories and has a sale page, a product quiz, order
tracking, a preorder for a new model, WhatsApp ordering and Arabic. Its home page and menu show no repairs, no trade-in and
no pre-owned phones. Those are the reasons to choose iPhone World, so they stay in the main menu and on the home page.

What we took from it: search in the header, category tiles, photos everywhere, old prices and savings, stock on the card, add
to bag without opening the product, a short list of reasons to buy, a contact page. What we left out: its counters and reviews
that cannot be checked, the pop-up on arrival, and Arabic: the owner wants the site in English only.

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
