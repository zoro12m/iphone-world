# How it works

## The path of a request

Browser → Cloudflare Worker (Astro pages and `/api/*`) → Supabase Data API → Postgres.

The browser never talks to the shop's tables. Only the Worker holds the secret key. The one direct link from the browser
to Supabase is customer sign-in, which uses the publishable key.

## Pages and islands

Pages are HTML from the Worker (`src/pages`, `src/components`). Parts that need state are Preact islands (`src/islands`):
`Buy`, `Checkout` with `Truck`, `Repair`, `TradeIn`, `Track`, `Account`, `Ask`, and the staff desk `Desk` with one file for each
part, from `DeskLogin` to `DeskCheck`. The bag lives in the customer's browser (`src/client/bag.ts`). Each line knows how many there are of it, so nobody
can add more, also before the shop has answered. When everything there is lies in the bag, the button says "In your bag" and leads there.

## Orders

`Checkout` asks `/api/quote` for prices and sends `/api/orders`. The database function `place_order` does everything in one
transaction: it locks the products, checks the stock of the chosen colour and size, works out the price itself, takes the stock and
writes the order and the shop's notification. Each form has a key, so a retry after a lost connection returns the same order instead
of a second one.

The order carries `expected_total`, the total on the customer's screen. If the database works out another one, it answers
`price_changed`, the bag shows the new prices, and nothing is ordered until the customer taps again. When `/api/quote` does not
answer, the bag says "About" and offers to check again. Something with a price on request is "Price to agree": the total is "So far"
until staff type the agreed price into the order (`staff_agree_price`).

## After an order is placed

Everything here came in January 2027 (`supabase/migrations/20270101085827_more_about_orders.sql`).

- **What a customer adds only when it matters** (`orders.facts`): another number, a good time, change for a large note, the name and number of somebody else, and whether they want to hear about offers. It is behind one line in the
  bag. A line of the bag can have a note (`order_items.note`)
- **Ways to pay** (`src/lib/pay.ts`): cash, Whish, OMT, card, another way. A customer sees Whish or OMT only when the owner typed where the money goes (Settings, Ways to pay). `pay_how` is how, `paid_on` is the day when it came
  before the goods. What is paid is not in the cash the driver collects
- **Changing an order** (`staff_edit_order`, `api/staff/change.ts`): items, prices, a gift, delivery area and way, until it is with the customer. Without `seen` and `expected_total` the database only works it out (`order_after`), so the
  desk shows the new total first. A price that staff typed stays, and the rest keeps the price of the day it was ordered
- **Nobody was there** (`staff_not_home`) puts it back to confirmed and says so in the history. The customer can choose another time on the page of the order (`customer_tells`, `api/tell.ts`), where they can also correct the
  address as long as it has not left
- **Something comes back** (`staff_return_item`): which line, how many, to the shelf, broken, or back in the ledger, and the money. That money is taken off the sales of the day it was given back, like goods that come back at the counter
- **How was it** (`rating` 1 to 3): one tap on the page of the order, then words, then the yes to show them with a first name. Only the owner puts them on the home page, under Website, Reviews. Who is not happy is a line on the dashboard.
  A week after somebody got it, the desk offers to ask them, once (`askNow`)
- **Until when it has a warranty**: the months are under Settings, Warranty and returns. The database writes the last day on each line when it is delivered (`warranty_from`), so another number later changes nothing of the past
- **Who looks after it, and a reminder** (`responsible`, `remind_at`): `send_reminders` runs every 15 minutes with the other alerts and says the reference, never who it is
- **How long somebody waits** is counted in opening hours (`openMinutes`): yellow after two hours, red after a day. A repair that is ready turns yellow after three days
- **Count the drawer** (`#Dashboard/cash`, `cash_day`, table `cash_days`): what came in as cash on a day, what was taken out, what lies there, and what is missing
- **Which day it comes** (`src/lib/due.ts`): from what the owner typed for the area ("1 to 2 days") and the opening hours. Days off and Sundays do not count, and nothing is said when one of the two is missing or says something else
- **No internet at that moment**: the order waits on the screen and goes out by itself as soon as there is a connection. Changing something or "Do not send it by itself" stops it. Its key makes sure it cannot become two
- **A bag as a link** (`src/lib/bag-link.ts`): what is in it stands behind the `#`, so no server sees it. Whoever opens it gets names and prices from the shop (`/api/bag`) and taps before anything goes into their own bag
- **An order somebody began to write down** stays in the tab (`sessionStorage`) until it is saved, thrown away or somebody signs out

## The link of a customer

Every order, repair and trade-in has a `link_key`. `/track?ref=IW-ABC234&key=…` opens it without a phone number: the thank-you page leads there, and every ready message of the desk has it (`followLink`). Staff see the key, the public never does: no page, list or answer
holds it, except the answer to the order itself. A wrong key says the same as a wrong number.

There a customer can settle what they would call for: cancel an order that is not confirmed, a visit or a request, and say yes or no to the price of a repair or to an offer. `/api/answer` calls `customer_answer`, which looks at the state again while the row is locked. Whoever taps too late, or
saw another price, is told how it stands now. A cancelled order puts its pieces back through `staff_set_order_status`, like one the desk cancels. An answer to a price stays in the history with the amount, so a new price is a new question.

A phone number can have five open orders a day (`orders_not_too_many`). Orders that staff write down do not count.

With a tap on "Add where I am now" the place goes along in the note of the order, as a link to the map (`src/lib/spot.ts`). The desk makes a link only of exactly that form. `Permissions-Policy` allows the question for the bag alone.

## Catalogue

`getCatalog` reads six small tables in parallel and keeps them for 30 seconds in the Worker. Public pages are also kept at
Cloudflare for 60 seconds. If Supabase is down, customers get the last good copy. A Worker that has just started has no copy yet, and
then `src/pages/500.astro` says that the shop is not answering, with a button to try the same address again. Without Supabase settings
the site uses `src/data/sample.json` and says so on the page.

## The home page

Somebody who comes in for the first time has to understand it at once. The owner asked for that on 25 December 2026, so:

- The first screen has two buttons and one question, and nothing else to choose. A test counts them
- The question leads to what fits that iPhone. In a shop without accessories it leads to a repair, and only speaks of prices when the
  owner has typed some
- Below the names of the brands is the banner with the new arrivals, up to six. Small pictures of all of them lie right under the large one on a phone: one tap shows it, and everybody sees that there is more than one, also on a
  phone that is set to less motion, where nothing moves by itself. Otherwise it goes on after six seconds. Then "What do you need?": every part of the shop on a card of the same size, with a photo of something that is really in it
- Then what costs less, what else is in the shop today, the other iPhones, the message for a repair, the questions the owner answered and the reviews. A part without anything in it is not there. The owner can change this order
- No product is there twice. What costs less is in the sale, and the other rows leave it out. Only when nothing else fits the visitor's
  iPhone does a sale product come back in "For your iPhone"
- One form, the message for a repair. Trade-in, the guide and questions have pages of their own, and the end of the page leads there
- **What stands there is the owner's to choose**, in the desk under Website: the products of the banner, their order, their picture and words, and which products come first in "Pay less today", "In the shop today" and
  "Choose your next iPhone". `src/lib/home.ts` has the one function for both sides, `arrange`: the page and the desk ask it, so the desk always shows what customers see. Each choice is a row of `settings` (`homeBanner`, `homeDeals`,
  `homeToday`, `homePhones`). Without one the shop chooses by itself, as before, and it fills the places of a row that are left. A product that is hidden, sold out in a row, or without a photo leaves the page by itself,
  and the desk keeps the choice and says why it does not show
- A picture of the banner is one of three kinds: a photo with its wall, a product on its own, or the same three times in a row. A new one loses its wall in the browser (`wall = false` in `src/lib/studio.ts`) and keeps
  nothing but the item. It belongs to the banner only: the product keeps its own photos, its name and its price, and the price is never typed there
- **A new arrival of the owner's own** ("Make your own", 1 January 2027) needs no product: a picture, a name, a line. It has a number below zero, and says no price, because the same iPhone can have several. Its "Buy now" opens the
  product that was chosen for it (`to`), where the price stands. Until one is chosen, and when that one is sold or hidden, the button says "Ask us about it" and opens WhatsApp, or the contact page. Without a picture or a
  name it does not show, and the desk says what is missing
- **Reviews** are the setting `reviews`, typed in the desk under Website, Reviews: a name, stars, their words, and what it was about. `src/lib/reviews.ts` reads them and leaves out what is not whole. From four on they pass by,
  before that they stand. Without one there is only the invitation to write the first, which opens WhatsApp

## The visitor's iPhone

`src/client/phone.ts` keeps the answer to "Which iPhone do you have?" in the browser and tells every part of the page when it
changes. Pages are the same for everyone, so Cloudflare can keep them, and the browser does the rest:

- `src/lib/fit.ts` knows what fits what. In the desk, staff choose: every iPhone (`fits_all`), only some (`compatible_models`), or
  not checked yet. The last one never says that it fits: the product page asks people to ask first, and the shop leaves it out of
  "what fits" and says how many it left out
- That is only asked of accessories (`isAccessory` in `src/lib/kind.ts`). A Samsung, an iPad, a watch or a console is a thing of its
  own: its name says nothing about iPhones, so nobody asks which ones it fits, until staff say that it is made for one
- Choosing another iPhone in the shop is only for this search, like for a present. "This is my iPhone now" changes the answer
- `src/components/Today.astro` on the home page holds the best four accessories for each model in a `<template>`
- `src/client/fits.ts` puts "Fits iPhone 15 Pro" on cards made for that phone. Things that fit every iPhone do not say it
- The shop page filters with `?fits=iPhone+15+Pro`. The product page says when something is not made for the visitor's iPhone
- Next to a phone and in the bag, only accessories that fit that phone are suggested

## A page for each iPhone

`/iphone/13-pro` (`src/pages/iphone/[model].astro`, `modelPage` in `src/lib/fit.ts`) puts together what the shop has for one iPhone: those in stock, the repair prices the owner typed, accessories that fit, and what an old one brings. Nothing is made up: without a price the page says how to get one.
It is in the sitemap and open to search engines only when there is something for exactly that model. The shop page and the price list of the repairs lead there.

## Filters and links

A product is a list of choices, one for each size in each colour, with a price and how many are left: `src/lib/choice.ts`. A filter
looks for one choice that is everything at once, so "512GB under $850" does not find a phone from $799 whose 512GB costs $999. The card
then shows the price of that choice, and its link opens it: `/shop/iphone-15-pro?storage=512GB&colour=Blue+titanium`. The same links are
in the data for Google. Real colours belong to a few families (`src/lib/colour.ts`), so "Blue" finds Sierra blue.

The page shows 24 products first, and "Show more" brings 24 at a time; up to six that would be left over come along. The page carries every product in short (`Good` in `src/lib/shelf.ts`),
so search, filters, counts and sorting always look at all of them, at once and without a request. A card is drawn only when somebody gets to it, by `drawCard` in `src/lib/look.ts`. The server and the
browser use the same two files, so the first part, what comes after it and what a link opens can never disagree. How far somebody went stands in the address (`n=48`), so the back button finds the same
place, and "Show more" is a real link that works without scripts. The colour, price and stock on a card are always those of one piece.

Each part has an address of its own: `/shop/case`, `/shop/deals` (`partPath` in `src/lib/kind.ts`). Old links with `?show=` still work. A new product never gets the address of a part (`newSlug`).

Chargers and cables have two filters of their own: the plug and the power (`src/lib/power.ts`), read from the name and the details. What does not say it is not found by it.

The parts of the shop stand in one row under the heading, each with how much is in it (`src/components/ShopParts.astro`): one of them is always chosen, so they are
radio buttons. On a phone the filters unfold in the page and push the list down, on a computer they stand at its side. The filters next to the list only ask what makes sense in that part: no
storage for a charger. Below five products there are no filters at all.

`/choose` asks which iPhone, what for and how much. `src/lib/guide.ts` leaves out what does not fit, costs too much or is sold out,
and then takes up to three different products, each with the reason.

## What people type into the search

`src/lib/words.ts` turns a question into words of the shop: small letters, digits everybody knows, one word for one thing ("cover" is a case, "شاحن" a charger), a price ("under 400"), and "cheapest". A word nobody knows is compared with every
word of the shop, and one that is one or two letters away takes its place. The box then says "Showing charger". Numbers are never guessed, and names of brands neither: whoever looks for a Nokia does not mean something else.
`src/client/find.ts` answers in the search box, `src/lib/shelf.ts` on the page of the shop, with the same words. When fewer than half of the words are there, the answer is that there is none, with a way to ask.

**Words the owner teaches** (Website, Words of the search): lines like "جراب, kafar = case". They count in the box, on the page of the shop and on the server (`teach`). A word that stands only in a description finds the product too, but never a
word for what a thing is: a phone that "comes with a cable" is no answer to "cable".

A phone in the words means two things. `phoneIn` finds it, and `goes` asks: a phone has to be that one, an accessory has to fit it. So "iphone 11 charger" finds what fits every iPhone, and "iphone 11 case" never the one of the 11 Pro Max. A size or a colour in the words picks the piece: its
price, its photo and its link (`meantBy`). When there is no such case, one button shows everything that fits that iPhone.

## What a browser remembers

Only on the device, never sent by itself, and listed on the privacy page. `src/client/mine.ts`: name, number and address (`iw-me`, only when the customer ticks the box), references of orders (`iw-refs`, without the phone number), what somebody looked at
(`iw-seen`), what they looked for (`iw-asked`, the last few, with Clear, never a number of somebody), the delivery area (`iw-area`) and a code from a link. What stands in a form that was not sent lies in the session (`useKept` in `src/islands/ui.tsx`) and goes with it.

## What Google and others read

`src/lib/schema.ts` writes the data of each page, `src/lib/titles.ts` titles and descriptions, `src/pages/feed.xml.ts` the list of all pieces for Google Merchant, Facebook and WhatsApp. They say only what the owner typed: no hours, no returns and no
delivery until those stand in the desk, never a rating, and never a barcode.

## Pre-owned phones and promises

What the shop knows about one pre-owned phone is kept in its `specs`, under the names in `src/lib/proof.ts`: battery health, marks,
repairs and parts, what is in the box, and the day it was checked. Each phone is a product of its own. An empty line is left out, and
a missing battery reading is said. Warranty and returns are the owner's own words from Settings: `src/lib/terms.ts` puts them on
the product, in the bag and on the repair page.

**What the shop looked at.** The owner writes the list under Settings, What you check, and staff tick it on each pre-owned phone (`products.checks`). Customers see what is ticked and nothing else, and `/how-we-check` shows the whole
list with how it is done. Without a list there is no such page. A line that is changed in the list counts as not ticked any more, because nobody looked at the new one.

## Repairs and trade-ins

With a WhatsApp number under Settings, a repair is one message (`src/components/RepairMessage.astro`): the customer writes what is wrong and sends it to the shop in WhatsApp. The iPhone and the problem from a link are written
in already, but what somebody typed always stays. **Such a repair is not in the desk by itself and has no reference**: staff write it down when the phone comes in. Nothing of the message is kept on the site.
Without a number there is the form, and this is how it goes on:

A repair starts as `booked`, shown as "Visit requested". Staff set the day and time and confirm, and see who else comes that day. Only
then does tracking say "Visit confirmed". A repair without a known price says "After a check", never a made-up total. The repair page
shows what the broken phone is worth, and the trade-in page takes the estimate off the price of another iPhone. Both are ranges and
are called estimates.
Every iPhone can be chosen for a trade-in. Those without a price under Settings come after the others, and the shop makes its offer when it has read the answers.

- **The phone when it came in** (`repair_bookings.came_in`): scratches and cracks it had already. It stands on the paper of the repair, for the day somebody asks who made them
- **A last day for an offer** (`trade_in_requests.offer_until`): staff type it, the customer sees it, and a yes after that day is refused (`customer_answer`). A no always counts. The dashboard says which offers end soon
- **Sell it in the shop**: a phone that was bought opens the window for a new product with its model, size, state and cost filled in. Nothing is saved until staff do
- **The paper for a phone we bought** has empty lines for the IMEI, the identity card and the signatures. They are written by hand. Nothing of them is typed or kept on the site
- **What they pay with it**: the estimate comes off the price of three newer phones that are in the shop

## What goes up later, what is to come, and the archive

- **Goes up later** (`products.shows_from`): a product that is written down today and shows by itself at a time. `show_planned` puts it up, in the job that runs every 15 minutes
- **Coming soon** (`products.coming`): on the site without a price in the bag, with "Tell me when it is here". It ends with the first piece that comes in
- **Archive** (`products.archived_at`): out of every list of the desk and out of the shop. Only something without pieces can go there, and it comes back under "Show: Archive"
- **Too few** can be a number for each size and colour (`products.lows`), next to the one for the whole product
- **Where it lies** (`products.place`) shows when somebody scans or searches it. Staff only
- **Goes with it** (`products.goes_with`): up to some products the owner puts next to one. Empty, the shop chooses by what fits

## What people look for

"Did not find yours?" stands under the pre-owned phones, and "Tell me when it costs less" on the page of a product (`src/islands/Wish.tsx`, `api/wishes.ts`, table `wishes`). The desk puts next to each what the shop has now that answers
it (`src/lib/wishes.ts`), with a message ready in WhatsApp. Nothing is sent by itself. The same wish twice stands there once. Most wishes of one visitor are limited by `LIMIT_WRITES`, and they are on the privacy page.

## Sales

The sale is every product with an old price. Staff give it a name and a last day under Website, Sale, which writes `saleTitle` and
`saleEnds` in `settings`. `src/components/Until.astro` counts down to it, on the home page and on `/sale`, the page with everything that costs less. The first visitor after the end makes `src/middleware.ts`
call `end_sale`, which puts the old prices back in one transaction, however many visitors come at that moment. So the countdown
is never a trick. A size that already cost more than the old price keeps its price.

**An offer for many.** `staff_set_offer` takes a percentage off everything that is chosen, until a day, and keeps what every size cost before in `products.sale_before`. `end_sale` puts back exactly that. "Make an offer" under Buying, Standing
still, opens the same window with those products.

**The price book** (`price_book`): a trigger writes down every price that changes, with who did it and why. It shows in the form of a product under "Prices before". Nobody writes there by hand, and it is for the desk only.

## Questions by WhatsApp

With a number in Settings, the product page and the bag offer a chat with everything written out: what, which size and colour, the
price, and a link that opens the same one. The message says it is a question and not an order yet, because nothing is kept aside. When
it becomes an order, staff write it down with "New order" in the desk. It goes through `place_order` like any other, with its
own reference, and is marked `source = staff`.

## The gift card

Six delivered orders fill a card, and a full card brings a gift. The phone number is the card, the way `normalize_phone` writes it, so there is no account. The setting
`giftCard` holds the switch, the smallest order that counts and the gifts. While it is off, or while no gift is typed, `gift_rules()` gives no row, and the site,
`/api/card` and the desk say nothing about it.

- **Counting** happens in the database, in `gift_card`: what an order cost after its discount, without delivery, once it is delivered. The oldest six make a card, and more
  orders already belong to the next one. `staff_give_gift` writes a line in `gifts` with what it was that day and marks the six orders with `gift_id`. Deleting the line
  puts them back, which is what "Undo" in the desk does
- **Whose card.** The shop pages are the same for everybody, so the card is drawn in the browser. `src/client/card.ts` keeps the id of one order and how the card looked, never the
  number. An order placed here, or found on the tracking page, connects it. In another browser it takes the reference and the phone number, as in tracking
- **What it does not tell.** Anybody can place an order with the number of somebody else. So the whole card shows only for an order that was delivered. Until then the answer
  is about that one order (`proven` is false)
- **Where it shows.** `GiftCard.tsx`: in a corner of the shop list next to WhatsApp, where it shrinks to its six places while somebody scrolls down. On a phone it waits until the
  filters have left that corner. On the page of a product it stands below the buttons. Not on the home page. On the thank-you page and in tracking it is one line (`CardLine`). The words
  are in `src/lib/gift.ts`
- **What the shop says.** "The more you buy, the bigger your gift", and the places on the card grow up to the gift. `offerOf` leaves the gifts and their amounts out before the page is
  made, so they are not in it at all. With one gift alone nothing grows, and the shop does not say so. A customer reads their own gift once their card is full
- **In the desk.** Full cards show on the dashboard, under Website, Gift card, in the open order and next to the customer. Staff hand over the gift and press "Gift given". A
  discount they give as a promo code, and a thing from the shelf they take out under Products, with Sell

## Staff desk

`/admin` signs in against the existing `admins` table. The session is a signed cookie for 12 hours, and every request checks
that the person is still active and that the password has not changed since. Five wrong passwords lock that email for 15 minutes.
Only an owner can add or change staff accounts, and only an owner gets costs and profit: `/api/staff/*` leaves them out for the others.

- **Signed in now** (Settings, Your sign-in): each sign-in is a line in `staff_sessions` with the kind of device. Ending it from another device works at once, and signing out ends it for good. An owner sees and ends those of everybody
- **Others use this computer too**, on the sign-in page: the desk signs out after 20 minutes without a touch, and the server does it after 30
- **The second step** is a choice of each person: six digits of an app, next to the password (`src/lib/totp.ts`, RFC 6238). A code works once, five wrong ones lock it for 15 minutes, and eight codes on paper help without the phone. The key is locked with the secret of the
  Worker, so a stolen database or copy makes no codes. Whoever lost the phone and the paper asks an owner, who turns it off under Who works here. An owner who is alone asks the developer: [launch.md](launch.md)
- A new password is looked up among stolen ones at Have I Been Pwned, with five letters of its print and never the password itself (`src/lib/leaked.ts`). When that service does not answer, the password is taken
- Keys at a computer: N writes down an order, `/` searches, `?` lists them

The menu has five places. Whatever belongs to one of them stands in a switch at its top, so nobody looks for something in ten (`menu` in `src/islands/desk-types.ts`).

| Place | What is in it |
| --- | --- |
| Dashboard | Money collected as the largest number, with the four things staff start all day under it, and next to it what waits. Then what needs somebody now, each in one line: alerts that did not arrive, a ledger that cannot be seen, the steps to get a new shop ready. Then the days somebody chose in short (profit, sales, what is still to collect), the next visits and the latest orders, repairs and trade-ins. "All numbers" leads to the rest: the days as bars, where the money came from, what sold most and what visitors looked for and did not find |
| Orders: orders, repairs, trade-ins, messages, customers | Lists with a tab for each stage. The one that is open stands next to its list: the next step first, then the customer, what it is, a note for the team, and what happened, when and by whom. Search also finds finished work of any age. Orders and repairs can be printed for the customer (`DeskPaper.tsx`), with the warranty from Settings, and chat or phone orders written down. Customers are one line per phone number |
| Products: products, in and out, buying, ledger | **One list for the product and its stock**: photo, name, how many there are, the price, and two buttons, Sell and Receive. A touch on the line opens everything about it, with photos, copy and delete. "Show" asks one question of the list: what runs low, is sold out, has somebody waiting, misses something or is hidden. "In and out" is the stock book. Buying is for the owner only: purchases with what is paid and still owed, what to buy next, what stands still, suppliers. Ledger is there once it is linked: what the shop and the ledger do not say the same about |
| Website | What customers see. The home page: the banner and the rows, the line at the top, brands and reviews. Offers: the sale and its last day, promo codes, the gift card. Each one says next to its name what it holds now |
| Settings | The shop: contact and hours, warranty and returns, customer accounts. Prices: repairs, trade-in values, delivery. The desk: alerts, own sign-in, team, the link with the ledger, backups, who changed what, is everything working |

Website and Settings are a list of parts on the left with the open one next to it (`Rooms` in `desk-parts.tsx`). On a phone the list comes first, and a part opens on its own. Each part saves only itself: the server keeps
every setting that a form leaves out.

A new iPhone needs no typing: `src/lib/ready.ts` holds the storage sizes and colours of every iPhone as Apple lists them. The form for a
product reads the iPhone from its name and shows them as buttons, and staff tap only what they have. When Apple brings out an iPhone,
add it there and to `repairModels` in `src/config/services.ts`. A unit test says when one of the two is missing.

Every place has an address, so the back button and links work: `#Products/low` is a view, `#Orders/IW-ABC234` an open order, `#Products//add`
the form for a new product. `Desk.tsx` reads it into `place`, and `go` leads there. Addresses from before 31 December 2026, such as `#Stock` and `#Prices/sale`, lead to where that is now (`areaAt`).

What the parts share is in `desk-parts.tsx`: tabs, sortable columns, the coloured status, the window that asks first (`ask`, `sure`) and
the short word after something is saved (`say`, `attempt`). The browser's own `confirm` and `alert` are not used. `DeskSearch.tsx`
is the one box that finds everything, with Ctrl K, `/` or the button at the top.

Whatever holds text that is not saved carries `data-dirty`. Leaving it, also with the back button, asks first.

The desk asks for new work when a part is opened, when someone comes back to the page, and every minute. It waits while
something is being edited. Everything it reads or changes goes through `/api/staff/*`, with a limit
of 300 requests a minute, because everybody in the shop shares one internet address.

It gets only what changed. `desk_marks` in the database makes two short marks: one for goods (products, stock, barcodes, phones of the ledger) and one for the rest. The desk sends back
the ones it has (`?seen=`), and `src/pages/api/staff/desk.ts` answers with nothing, with everything but the products, or with everything. With 520 products that is 0.1 kB, about 6 kB or
588 kB. The marks come from the counters Postgres keeps anyway, which can be ten seconds late, so products, orders, repairs, trade-ins, messages and reminders are asked for directly as well. After a
change of their own, and every 15 minutes, staff get all of it. A table that is added later counts as "the rest" by itself. The mark for goods holds the role, so somebody who is no owner never keeps what
only the owner sees.

Long lists show their first 60 lines, and more while somebody scrolls (`useMore` in `desk-parts.tsx`). Search, filters and sums always count everything. A name in Arabic goes through `own` (`src/lib/bidi.ts`),
so the numbers next to it stay on their side.

### Small jobs of a day

`src/islands/DeskDaily.tsx`. A repair that came by WhatsApp goes through `book_repair` like one of the site, so it has a reference, a paper and a place in the money. Nobody is told about it: staff wrote it down themselves. The list for the driver holds
every order that is confirmed or on its way, with what to collect. Correcting a name or an address never changes the total, and never an order that is finished. The table of all orders (`api/staff/orders-table.ts`) is for the role `owner`, and a cell that
looks like a formula is only words in it. It can be of one month or one year (`?from=&to=`), by the clock in Lebanon.

A parcel gets a label with the name, the number, the place and what to collect. "All 3 are on their way" moves every confirmed delivery at once.

**A picture to post**: `src/client/post.ts` draws a product for Instagram or WhatsApp on the device of whoever asks, as a post (1080 x 1350) or a story (1080 x 1920). `src/lib/post.ts` writes the words, with what is there now and nothing else, and says when the photo is not of that exact one.

**A sign-in from a device nobody has seen** sends an alert with the name of that person and the kind of device. The browser then keeps a mark for a year (`iw_desk_known`), which opens nothing. It never keeps anybody out.

### Many products from a list

`src/islands/DeskPaste.tsx`. Somebody pastes a list, or opens a file of Excel. `src/client/sheet.ts` reads the file in the browser, without a library and without sending it anywhere. `src/lib/paste.ts` finds out which column is what, and staff correct it above the table. Names that are there already are
left out. They go to `/api/staff/products` in groups of 25, and `staff_add_products` puts in a whole group or none of it. Sending a group again adds nothing, so a lost connection never doubles a product. The cost is read only for the role `owner`.

`src/islands/DeskMany.tsx` changes many prices at once. The desk sends what it showed next to what it wants, and `staff_set_prices` changes all of them or none. What is on sale stays out, because `end_sale` puts its old price back.

### Prices and pieces in one list, and counting the shelf

`src/islands/DeskList.tsx`. `#Products/list` is a list to type in: price, and pieces after a count. It goes to `/api/staff/list`, and `staff_save_list` changes all of it or nothing, with a line in the stock book for each number. Prices that are
reduced, on request or differ by size are links to the product there, because one box cannot say them. `#Products/count` counts box by box with the camera or a scanner: each code adds one, and at the end it shows where the desk says
something else. What was counted stays on the device until it is saved.

`src/islands/DeskMore.tsx` holds the smaller parts of the form for a product. "Write the first words" puts a few plain sentences together from what the form knows (`src/lib/describe.ts`), and nothing else.

## The video of a product

Under Video in the form of a product, staff choose a film from their phone. Everything happens there before it is sent (`src/client/film-maker.ts`, with [Mediabunny](https://mediabunny.dev),
fetched only then): at most one minute, 1280 px on its longer side, H.264 with AAC, so every phone plays it, about 2 Mbit a second, never more than 10 MB. The film does not say any more where and when it was made. A still picture goes
along with it. A very small or very short one goes in as well, with a line that says so. Some phones write more than they were asked for: then it is made again with less, up to three times.

Both lie in Cloudflare KV, in the store `FILMS` (`src/lib/films.ts`), and show from `/video/<name>` (`src/pages/video/[name].ts`), in parts, as iPhones want it. A part is cut out while the film comes from the store, so the Worker never holds a whole film. Not in Supabase: its free plan counts what it sends, and films would use that up.
The name holds the size, so the page keeps the right room. `products.video_url` was there from the start. A film that no product has shown for a day goes away when the next one is added, and all together may take 500 MB: after that the desk says so.

On the page of the product the film is the last of the photos. It loads when somebody opens it, starts by itself without sound, stops when it leaves the screen, and waits for a tap with less motion.
A film that is gone leaves the page without a trace.

## The stock book

`product_stock` holds one number for each colour in each storage size. A product without them has one row with empty names.
`products.stock` is always the sum of its rows. `src/lib/pieces.ts` is the one place that lists them:

- **On the list**: every colour in every size the product has now. Only these are offered in the shop
- **Not on the list**: pieces whose colour or size was taken off, or was never known. They count in the desk, where staff can sell
  them or count them, and the shop leaves them out. Counting them to 0 and the right one up puts them back in the shop

`change_stock` is the only function that moves pieces. `place_order`, `staff_set_order_status`, `staff_move_stock`, a purchase (`save_purchase`,
`undo_purchase`) and the functions for phones of the ledger (`ledger_sync`, `ledger_put`, `ledger_take_out`, `ledger_swap`) go through it.
A new product gets its first pieces from `staff_save_product`, and after that this function never changes a number. When a colour or
size gets another name in the desk, it moves the pieces and the people who wait for them along. A reminder keeps the colour and size,
so the desk says somebody can be told only when that one is back.

Triggers write a line in `stock_movements` whenever the stock changes, whoever changed it, with the colour and size. The functions that
change stock say why: an online order, a cancelled order, or what staff chose in the desk. A change without a reason, such as one
typed straight into the database, is written as an edit. Lines can be added but never changed or removed.

`staff_sales` adds up money that was collected: orders on the day they are delivered, sales at the counter less returns, and repairs
on the day they are picked up. Open orders are shown apart as "Still to collect". Delivery fees are not profit. Days begin at midnight in
Lebanon. Profit counts only products whose cost is known.

## Short codes and scanning

**Short codes.** Every product has one, like `AP2` for the AirPods Pro 2. The database makes it from the name (`short_code` in the migration `product_codes`), adds `-2`, `-3`
when it is taken, and staff can type another one in the form for the product. It finds the product in every search of the desk.

**Barcodes.** `product_codes` says which product a barcode is on, and for iPhones and cases which size and colour, because the maker prints another one on each box. A
barcode nobody knows asks once which product it is, or starts a new product. When a size or colour gets another name, its barcodes go along.

**Scanning.** "Scan" at the top of the desk reads barcodes and QR codes with the camera, a photo or a hand scanner, which types and presses Enter. What it found can be sold,
received or opened. An IMEI leads to the phone in the ledger, or to the stock book. Under Buying the camera stays on: every box counts as one more piece. The reader
is ZXing as WebAssembly (`src/client/scan.ts`), the same in every browser, because Safari has none of its own. It loads the first time somebody scans, about 400 KB, from
this site. A code counts once it was read twice. No picture is kept or sent.

**Labels.** "Print labels" in the form for a product makes stickers for goods without a barcode, 24 on an A4 page. Their QR code is the address of the product in the shop: the desk
knows it, also after the shop gets another address, and a customer who scans it sees the product.

Short codes and barcodes stay in the desk. The shop never shows them. `src/lib/codes.ts` says how codes are written and compared.

## Buying stock

A purchase (`purchases`, `purchase_lines`) says what came in, on which day, from whom, and what each piece cost, with the IMEI of phones. `save_purchase`
writes it and puts the pieces on the shelf in one step, and a form that is sent twice counts once. What is paid is in `purchase_payments`, one line for each
payment, so what is still owed is always the total less the payments. Nothing is deleted: a mistake is undone, and stays readable. A purchase can be
undone only as long as its pieces are still there.

**What a piece costs.** `product_stock.cost` holds it for each size and colour. New pieces do not change what the old ones cost: with 5 for $4 and 15 more
for $8, the 20 cost $7 each. An order keeps the cost of its day, so the profit of a sale never changes afterwards. `products.cost_price` is the average over
everything on the shelf. Typing a cost in the form for a product sets it for all of its pieces.

**What to buy.** `src/lib/buying.ts` looks at what was sold in the last 30 days, for each size and colour: what runs out within two weeks at that speed, what is
sold out, and what people wait for. It suggests enough for a month. "Standing still" is the other end: pre-owned phones nobody bought for 30 days,
everything else for 60, with the money that lies in it.

All of this is about costs, so `/api/staff/buying` answers only an owner, and other staff do not see it in the menu. They can still receive goods under Products,
without a word about the cost.

## Phones of the ledger

The owner keeps every phone, with its IMEI, in a money ledger of their own on Firebase: [ledger-link.md](ledger-link.md) says why the two are linked. The site is an
employee there: it reads the list `staffView/phones`, which has no costs in it, and asks for sales and payments to be written down. `LEDGER_URL` on the
Worker says where the ledger is. Without it, the desk does not mention it.

**Linking.** The owner types an email for the site under Settings, Your ledger. The Worker makes a login with it in the ledger, with a password nobody
ever sees, and Firebase sends a mail to that address. The owner confirms it and adds the address in the ledger under Employee management, with
"Sell phone", "Money in" and "Money out" ticked. The desk names the step that is still missing. The login lies in `ledger_link`, locked with `STAFF_SESSION_SECRET`
(`src/lib/locked.ts`), and never leaves the Worker. "Stop the link" deletes it on both sides.

**Looking.** `look` in `src/lib/ledger.ts` runs every 15 minutes, when somebody opens the desk, on "Look now", and before an order. `ledger_sync` takes over
what it found, all of it or nothing: phones that are new, phones that left, phones that came back. An older answer never undoes a newer one, and
silence never takes a phone out of the shop.

**Into the shop.** Nobody has to fetch the phones. One line over the products says how many wait, and behind it they stand (`Waiting` in `src/islands/DeskLedger.tsx`) with their model,
size, colour, battery and IMEI. Looking for a product, the search of the desk and the scanner find them too. They are no rows in `products` yet: the list is worked out from
`ledger_phones` each time, so a phone that is sold before it had a price leaves nothing behind. A price makes it a product, and only then customers see it. Several prices
are saved with one button. A tap on the name opens the form, for photos and details, which can also follow later: Products, Show, "Something is missing". One that is sold in the meantime
stays out, and the others go in.

**Not mjamrak.** Since 30 December 2026 the ledger can say that no customs were paid for a phone (`noCustoms` there, `no_customs` here). No word means mjamrak. The desk writes "Not mjamrak" wherever
the phone shows. Such a phone is never counted together with those that are, never gets the tap "Add to …" of a product that holds the others, and is handed over last when a product holds both. The order says "Tell the
customer before they take it". The shop itself says nothing: whether customers read it is for the owner to decide. The short note of a phone stays in the ledger, which shows it to its owner only.

Names that Apple writes its own way are put right in one place, `spell` in `src/lib/spelling.ts`: when a product is saved, and whenever a product or a new arrival is shown. What the owner typed for a new arrival stays in the
database as it is. A brand without any capital gets its first.

Names in the ledger are typed by hand. `src/lib/ledger-names.ts` reads "17promax, 256, orange" as an iPhone 17 Pro Max with 256GB in Cosmic
orange. New phones that are the same go in together, a pre-owned one always becomes a product of its own. When the
product is there already, the desk asks whether the phone was counted by hand before, so nothing counts twice.

**Out of the shop.** A phone that is sold in the ledger takes its piece along, and the stock book says "Left your ledger" with the IMEI. A pre-owned phone
also takes its page along. A pre-owned phone that is ordered but still in the ledger is sold too: it leaves the lists, the search and the home page, and
its own page says so and leads to the others (`isGone` in `src/lib/catalog.ts`). While a phone is in the ledger, it cannot be written down as sold in the desk: that would count it twice.

**Orders.** When a bag holds a phone of the ledger and the last look is older than a minute, `place_order` answers `look_first`. The Worker looks, waits at
most 5 seconds, and orders again. When the ledger does not answer, a look from the last half hour still counts. After that nothing is ordered and the
customer is told so. Everything that does not come from the ledger is sold as always. The order says which phone to hand over, with its
IMEI. When that phone leaves the ledger before the customer has it, the desk offers another one of the same (`ledger_swap`).

The IMEI is shown in the desk only. What a phone cost stays in the ledger, so a missing cost is not something to finish here, and the profit on the dashboard
leaves these phones out.

## Sales and payments in the ledger

**Asking.** Every line of `ledger_requests` is one thing the ledger should write down: a phone that was sold (`phoneSale`), other money that came in (`income`),
what was paid to a supplier (`buy`, which the ledger writes as "Buy stock"), what went back to a customer (`expense`), or that something was undone (`correction`). Triggers write them when an order is delivered, a repair is collected
or a payment is saved, and only for what the owner ticked in the ledger. Sales at the counter are asked for when staff tick "Write it in my ledger too".
With a sale goes what its goods cost,
so the Inventory of the ledger goes down with it: [ledger-link.md](ledger-link.md), Buy stock. A promo code takes its part off everything in the order, so each phone counts with
what was paid for it, and accessories next to it still go to the ledger with their cost. Two minutes pass before one is sent, so a wrong tap can be taken back without a trace. What is there already cannot be taken back, so the site asks for a correction.

**Sending.** `tell` in `src/lib/ledger.ts` runs after every look. The id of a request is its number in the ledger too, and the ledger takes each number once, so a lost
answer never books anything twice. When it says no, the reason stays with the request and the site tries again, later each time.

**Answers.** The same visit reads what the owner decided: approved, with the number of the receipt, or declined. For 35 days it looks once a day whether something
that was approved got another amount or was taken out again. Orders, repairs and purchases show it under "In your ledger".

**The check.** `src/lib/ledger-check.ts` compares both sides each time the desk loads: a phone that left while an order keeps it, a sale the ledger does not have,
a request that was declined, taken out, booked with another amount, waits for more than a day or does not get through, a number of pieces that is not the
same, an IMEI that is there twice. Each difference says what to do about it, and is gone once it is done. Staff who are not owners see all of it except what the shop pays.

## Shop details

Phone, address, hours, links and the line above every page are in the `settings` table, under the names the old shop used.
`src/lib/shop.ts` reads them for every page and keeps them for a minute. What is missing is left out of the page.

- **Days off** are the setting `daysOff`, in the desk under Settings: each day with what it is for. "Open now" jumps over them (`openFrom` in `src/lib/hours.ts`), the help page names the next three, and nobody can ask for a
  repair on one, or on a weekday without hours (`noVisit`). The browser says it at once and the server checks it again. The one day of before (`closedOn`) still counts until a list is saved

## In the words of the owner

Everything here is written in the desk, and nothing of it stands on the site before that.

- **Questions and answers** (`src/lib/answers.ts`, setting `answers`, desk: Website): 35 questions people ask a phone shop, sorted by seven topics, each with a hint what an answer should say. They are suggestions for the
  owner. Only one with an answer is on the site: on `/help`, on the page it belongs to (repairs, trading in, a pre-owned phone, after you buy), in the search with the words people use for it ("whish", "taqsit", "mjamrak"), and on
  the home page when the owner ticks it, five at most. `/help#a-whish` opens one answer, so a link to it can go into a chat
- **About the shop** (`/about`) has a story, who works there, and up to six photos. These photos keep their background: here it is what people want to see. Without a story the address leads to the contact page
- **Conditions of sale** (`/terms`) and the name of the company, in the desk under Settings. Without conditions the address leads to the help page
- **The order of the home page** (setting `homeParts`, desk: Website): which parts there are below the first screen, and in which order. A part that is added to the code later stands where the code has it. A slide of the banner can
  have a first and a last day, so a banner for a feast is ready weeks before

## Guides

`/guides` has five short ones everybody with an iPhone can use: before you sell it, before a repair, when it got wet, moving to a new one, and how to check a pre-owned one. They say how a phone works, never what the shop does.
Each step was checked against the support pages of Apple on 1 January 2027, and each guide names them (`src/lib/guides.ts`). Look at them again when a new iOS comes out.

## Old links

This site takes the place of an older shop at the same address. `src/lib/old-links.ts` knows its pages and filters, and
`src/middleware.ts` sends each to the matching page here.

## The next page is there already

`src/client/ready.json` tells the browser to fetch a page while the finger or the mouse rests on its link (speculation rules, in Chrome and on Android). Opening it then takes a few milliseconds. Left out are the desk, the bag, accounts and tracking. Each one is a request
more that counts towards the 100,000 a day, so it waits for a real sign that somebody will tap. Visits are counted in the browser when a page shows, so a page that was only fetched is no visit. Its print stands in the policy like the one of `move.js` (`astro.config.mjs`).

## Without internet

`public/sw.js` does one thing: when somebody opens a page of the shop and there is no connection, they see `/offline` with the phone number, the address and the opening hours instead of the page of the browser. It keeps only that one page, asks for it again once a day, and lets
every other request through. The desk and `/api` never go through it. Who has the shop on the Home Screen gets the same. `src/client/install.ts` offers that in the bag after an order, only where a browser can do it with one tap.

## Alerts

New orders, repairs, trade-ins and questions are written to `notifications` together with the order, sent right after, and tried again every
15 minutes by the scheduled job in `src/worker.ts` when they reached nobody. They say what and which reference, without a name, phone number or
address. What staff write down themselves makes no alert.

- They go to every phone and computer where somebody of the staff turned them on (`staff_devices`), and to Telegram when that is set up.
  Reaching one place is enough. One that reached nobody stays on the dashboard until staff send it again or say they have seen it
- `src/lib/push.ts` locks each text for one device and signs the request, as RFC 8291 and 8292 ask for. The push services of Google, Apple, Mozilla
  and Microsoft carry it and cannot read it. A test compares the result with the example in the standard, letter by letter
- The Worker writes to an address that a browser names, so it only takes addresses of those four
- Everybody turns alerts on themselves, in the desk, on the device in their hand. The first alert comes at once, and only a device it reached is
  kept. At most 10 devices, because locking a text costs work and the free plan gives a Worker 10 ms
- They stop when somebody signs out there, when their account is closed, and on all other devices when they get a new password
  (`session` in `staff_devices`). A phone that threw the desk away answers 404 or 410, and is forgotten
- Nobody listening means nothing is kept for later: whoever turns alerts on tomorrow does not get all the old ones at once
- The icon of the desk carries the number of what waits (`setAppBadge`), and a long press on it opens the camera, the orders or a new order (`public/desk.webmanifest`)
- `public/desk-sw.js` shows them. It belongs to `/admin` only and keeps no pages, so the shop always comes fresh from the site. A tap opens the
  order in the desk that is open already, which asks first when something typed there is not saved
- On an iPhone, Apple allows alerts only for a site on the Home Screen, from iOS 16.4 on. The desk shows the steps, and `public/desk.webmanifest`
  makes it an app of its own there, apart from the shop

### Emails when the site itself needs help

Two alerts in the owner's Cloudflare account, made on 31 December 2026 (Observability, Alerts, Monitors: a beta, free by its documentation). They are not in this repository. Both look every ten minutes.

| Name | Writes when | At most |
| --- | --- | --- |
| Close to the free daily limit | 70,000 requests came in the last 24 hours. The free plan allows 100,000 from midnight to midnight, UTC, and then the site stops until midnight | once a day |
| Errors on the site | the Worker wrote down an error, answered with 500 or more, or was stopped by Cloudflare in the last hour. A ledger that does not answer counts too | every 6 hours |

- The first counts `events.workersCacheRequests`, where every request passes, files and answers from the cache too. `events.workersInvocations` holds only runs of the Worker, about a tenth of them. The number
  "requests" in Cloudflare's own overview is the sum of both, so it is a little higher
- The second reads `logs.workersLogs`. An attribute there can be compared, but not with `IN`
- They do not see a site that nobody can reach at all, an error in the browser of a customer, or Supabase near its limits. Supabase writes to the owner by itself when a free limit is passed
- In the API they are notification policies of the type `custom_analytics` with the source `sql_api`. The query belongs in `selectors`, and `PUT` wants the whole policy

## Backups

The free database plan makes no copies, so the site does. `src/lib/backup.ts` looks every 15 minutes whether the newest copy is a day old and
then makes one. If that fails, it tries again 15 minutes later, and the logs of the Worker have a line `backup_failed`.

- The database function `export_shop` writes every table into one text, all of it from the same moment. New tables come along by themselves. Left
  out are the passwords of staff, wrong sign-ins, where they are signed in, the keys of their second step, alerts that were sent already, the devices they go to, and the login for the ledger
- The copy goes to `BACKUPS`, a private store at Cloudflare. That is another company than the one with the database, so one accident cannot take
  both. A copy without its proper end is not kept
- The newest copy of each of the last 7 days and of each of the last 12 weeks stays, and always the newest three. Old ones go only after a new one is safe
- The owner sees them in the desk under Settings, Backups, takes one home or makes one now. The dashboard warns when the newest is 3 days old or
  older. Other staff see none of it, because a copy holds what goods cost. Whoever downloads one stands under "Who changed what"
- `scripts/restore-backup.mjs` turns a copy into SQL for an empty database. The test "comes back complete" does the whole way with every change:
  copy, new database, compare every row, sign in, sell. The steps for a real emergency are in [launch.md](launch.md), step 7

Not in a copy: the photos the shop uploaded, which the owner keeps, and customer accounts, which live with Supabase Auth. Their orders are in it.

## Counts

`site_counts` holds how often, for each day: visits and the kind of place they came from, which products were opened and put in the bag, searches, searches that found nothing and their words, visits to the bag, orders that were begun, taps on WhatsApp and the
kind of page they were made on, how quick the site was, and pages of ours that broke, with what the browser said. A device where somebody signed in to the desk is left out, so the
owner and staff are no visitors. What breaks for them still counts.
`src/client/count.ts` sends each at most once in a visit. The database drops words that look like a phone number, an email or a
reference, keeps at most 200 different words a day, and deletes everything after about 180 days.

Where somebody came from and on what kind of page they were is one word from a fixed list (`src/lib/visit.ts`), and the database takes no other. A link the shop puts somewhere can say it by itself: `?utm_source=ig`, `fb`, `tiktok`, `whatsapp`, `google` or `gmb`.
How quick the site was is three words, good, ok or slow, by the limits of [web.dev/vitals](https://web.dev/articles/vitals): when the largest part was there, whether the page jumped, and how soon it answered a tap.

## The numbers

"All numbers" on the dashboard shows the money first (`staff_sales`), and under it parts that stay closed until somebody opens them (`staff_numbers`, `DeskNumbers.tsx`): from a visit to an order, when and from where, orders and customers, repairs, who sold what, and what lies in the shop. For a
member of staff who is no owner, costs and who sold how much never leave the server.

- An order or a repair counts for whoever looks after it, a sale at the counter for whoever wrote it down
- `keep_house` runs every 15 minutes with the alerts. It writes down what lies in the shop each day and what it is worth (`day_figures`), throws away what is old, and makes the alert about the day at the hour the owner chose under Settings, Alerts. Only devices of owners get that one
- The goal of the month is the owner's alone. It stands under "Collected" on the dashboard
- Two weeks before a feast the dashboard says so, once, until somebody taps "Not now" (`src/lib/feasts.ts`). Nothing of it shows to customers

## Notes, and who changed what

- One line for everybody who opens the desk stands at the top of the dashboard until somebody taps "Done" (setting `teamNote`)
- What the team should know about a customer, in words and up to six tags (`customer_notes`), belongs to the phone number, however it was written: `phoneKey` in `src/lib/phone.ts` reads it like `normalize_phone` in the database. It shows next to the customer, their orders,
  repairs and trade-ins, and never leaves the desk
- `note()` in `src/lib/staff.ts` writes into `staff_log` who changed a setting, a price, a code or an account, downloaded a copy or a table, or forgot a customer, with what a setting said before. The owner reads it under Settings, Who changed what. Lines are never changed, and go after 400 days.
  Orders, repairs and stock keep their own books
- "Is everything working?" puts the site, the copies, the alerts, the ledger and broken pages into one list

## Forgetting a customer

Everybody can ask for it, and the privacy page says how. An owner does it under Customers, in the note of that person. Somebody with an account takes their data along or deletes the account under `/account`, "Your details and sign-in".

- `erase_customer` refuses while something is still open, because the shop has to call them about it
- Name, number, address, notes, messages, reminders and wishes go. What was sold, when and for how much stays without a name: the books need it
- The link and the number of such an order open nothing any more. An empty number never counts as the same number
- The copies still hold them for up to 12 weeks, and the privacy page says so. After a copy was put back, do it again for those who asked since

## Motion

- Home: the words of the first screen rise once. `src/components/Curves.astro` draws the curves of the logo behind them, and a light runs along them, again when a phone is chosen. `src/components/Planets.astro` holds the
  planets, which float and turn a little with the finger or the mouse. The logos on the two small ones are in `src/config/marks.ts`
- A planet that is tapped breaks: cracks run away from the place that was hit, the second tap opens them, and the third bursts it. Then its dust comes together and it is back, all within 2.6 seconds.
  `src/lib/shatter.ts` works out where the cracks run, only numbers. `src/client/planets.ts` draws it on a canvas, with pieces cut out of the drawing on the page. It loads when the page has nothing better to do, and draws only
  while something moves. While it bursts, the canvas lies on the whole page, so pieces fly over the words and under the header. Cracks that are left alone are gone after 12 seconds. With less motion the planet only fades
- Logo in the header: `src/components/LitLogo.astro` lets a light pass over it all the time
- Everything that never stops asks `src/client/still.ts`, which a button for the keyboard and the setting of the device can switch off
- From page to page: the next page comes in softly in 280 ms and the bars stay where they are. The browser does it with styles alone, "page moves" in `src/styles/global.css`.
  The photo of the product somebody opens goes along. `src/client/move.js` says which one it is. It has to run before the page is drawn, so it is part of every page as it is, and
  `astro.config.mjs` puts its print into the security rules. A browser that cannot do this just opens the page
- The round button for WhatsApp goes away while something with `data-chat-waits` or a form is on the screen
- Names of the brands: `src/components/Brands.astro` shows two equal rounds and moves by one, so it never seems to start again. Only styles move it. With less motion every name stands there once. The names come from the setting `brands`, or from `src/config/shop.ts` until
  somebody saves that box. `src/lib/brands.ts` works out how often they repeat to fill a screen
- Sale: each digit of the countdown pushes the old one out. It runs only while it is on screen
- Order button: `src/islands/Truck.tsx` becomes a truck while the order is sent and leaves only when the order is confirmed.
- Sign-in: `src/client/wave.ts` floods the card and drains to the other side.
- Sign-in of the desk: `src/islands/DeskLamp.tsx`, after a video of the owner. A dark workshop, a lamp, and a cord that switches the light.
  Cord and lamp are two pendulums, and the light, its shine on the card and the shadow follow them. The form also works in the dark:
  a tap or a letter in it brings light, and so do four seconds of waiting. A wrong password makes the lamp shake its head.
  Who asked for less motion gets the light at once, and nothing swings. Signed out while writing: the light is on from the start
- The curve inside the logo is the shared gesture: button hover, colour changes on phones, the truck's side.

## While a page is still loading

On a slow connection people read, type and choose before the scripts have arrived. `src/client/early.ts` is the first script of every page
and small enough to be part of it. It remembers taps, words and choices, and repeats them when a part works: an island at
`astro:hydrate`, the filters and the phone picker at `DOMContentLoaded`.

Two rules keep that right:

- A form that reads the link or the remembered iPhone does it in `useLayoutEffect`, never in `useEffect`. The second one comes after the
  next picture, and would take away a letter or a choice made in between. Windows of the desk open the same way
- `useSubmit` in `src/islands/ui.tsx` moves the cursor to a mistake in the moment it shows, and never away from somebody who is typing in
  another field. Otherwise a number for one colour lands on another

Everything stands still for people who ask their device for less motion.

## Security

`src/middleware.ts` adds the headers. Only our own scripts can run. `src/lib/api.ts` checks the origin, limits tries per
visitor, validates every field and turns errors into plain messages. Cost prices are read only for the owner.

What cannot be right (a number that is too large, half a character, a date in ten years, a file that is no photo) is refused with a reason. Only
a fault of ours is a 500. When the database does not answer, the answer is 503 `unreachable`, without technical words, and the Worker's
logs have a line `api_error`.

Staff whose sign-in ran out while they were writing sign in again over the desk, and what they wrote is still there. When the answer to a
new product gets lost, the desk looks whether it arrived before it sends it again.

## Finding things

- The search box (`src/islands/Finder.tsx`) loads one small list from `/api/find` when it is first used, and searches it in the
  browser with `src/client/find.ts`. "Broken screen 14" leads to the repair page with the phone and the problem already chosen
- `src/lib/kind.ts` sorts products into groups by name, for the tiles, the shop filters and the search box. What the name does not
  say goes by its category, which gets its own place in the shop. The product form says where customers will find it, and makes a new
  category together with the product. On the home page a category has a row once three things are in it. Smaller ones share "Also in the shop"
- `src/lib/photos.ts` gives a product the licensed photo of the same model and colour when it has no photo of its own.
  `/credits` names the sources
- Every photo is opened by `openPhoto` (`src/client/open-photo.ts`), also for the scanner. Samsung phones and iPhones can save HEIC, which Chrome cannot open. Then a reader beside the page
  (`photo-reader.worker.ts`, with libheif, 0.5 MB, loaded the first time it is needed) makes a JPEG of it. It reads tile by tile, so a photo of 200 megapixels takes 17 MB of memory and not 1.4 GB.
  A photo over 10 MB is opened smaller at once. When a file cannot be opened, the message names its kind and size, so a screenshot is enough to find out why.
  The licence of the reader is in `public/licences/libheif.txt`
- A photo added in the desk is worked on in the browser (`src/client/photos.ts`) and sent in up to three sizes under one number: `<id>-2000wm` for who looks closer, `<id>-1320w` for the page of the
  product on a phone, and `<id>-640w` for lists. The number is its short side, and the `m` says that there is one in the middle. Photos from before are called `<id>-1200w`, have no middle one, and still show. So do
  those with one size. All three weigh about 200 KB together. Safari cannot write WebP, so an iPhone sends JPEG, and packs a finished photo again until it has at most 0.08 byte for each pixel: its JPEGs were four
  times too large. The database keeps the address at Supabase, and `photos.ts` turns it into `/img/<name>`, which `src/pages/img/[name].ts` reads from Supabase once and Cloudflare then keeps.
  `src/lib/photo-size.ts` knows the copies
- **Every photo ends up in the same high resolution, 2000 pixels** (1 January 2027), and none is refused for its size or its kind:
  1. One whose longer side has fewer than 1600 pixels is drawn up to four times as large by a network, Real-ESRGAN "general x4 v3". **It runs in the browser of the desk** (`src/client/sharp.ts`, `sharp-net.ts`, a worker beside the
     page): no photo leaves the device for it, it costs nothing, and there is no number of photos a month. Its numbers are `src/data/sharp.bin`, 2.4 MB, loaded the first time a photo needs them. The graphics chip does it
     when it gets the same as the processor for a small piece, otherwise up to four processors do, one piece of the photo each. A photo of 447 pixels takes about 15 seconds on four processors. A device that is too slow goes on
     with number 3. Licences: `public/licences/real-esrgan.txt` and `tensorflow-js.txt`
     Until 2 January 2027 Cloudflare did this (`upscale: 'generate'`). It answered that all was well and only stretched the photo: see [handoff.md](../handoff.md), part 5. So a browser test measures how hard the edges are
     (`tests/e2e/photos.spec.ts`): 44 stretched, 103 with the network, and 118 on the photo all of it came from.
     A photo goes up with the number of the way it was made (`RECIPE`), and one of an older way is refused.
     A photo can also have many pixels and be soft all the same. `detail` in `src/lib/enlarge.ts` looks how small it can become without losing its edges, and from there the network draws it anew. Such a one is also held
     against all of the photo as it came, so a faint scratch stays. An `s` at the end of the name (`-2000wms`, `-s`) says that the desk looked. Those without it get one button in the desk, **Make them sharper**
     (`src/islands/Sharper.tsx`), under New arrivals and in each product. What changes shows to customers once somebody saves
  2. Such a network draws what it has seen elsewhere. In our tests it gave the cloth of a speaker stripes. So the browser holds the answer against the photo it came from (`trueTo` in `src/lib/enlarge.ts`): made small
     again it has to be the same photo, and no place may be darker or lighter than what was around it. A scratch comes back, a wrong colour goes back, stripes disappear, and the sharp edges stay. Measured with eight photos that
     were made small on purpose, the result is closer to the real one than the network alone (33.6 against 30.3 dB) and than plain arithmetic (33.3), and it has clean edges
  3. On a device that cannot do it, the browser makes it larger by plain arithmetic (`enlarge`). Then the photo is softer, and the desk says so
  4. An item that is small in a large photo goes the same way, alone. Its colours come from the photo as it was taken, and no more from what Cloudflare sent back without the background
  5. A browser that makes a photo smaller takes some of its bite. Each finished size gets it back (`crisp`), without anything glowing at the edges and without more grain
  Under 500 pixels the desk asks to look at the photo once. A photo that would weigh more than 4 MB is packed again until it does not. What only shows on a page, like an SVG, goes in as a picture of itself.
  Among many photos, one that is no photo is named, and the others go in. A product has up to 20 (`MOST_PHOTOS`). Somebody can choose more while the first ones are still being prepared: they stand in line, in the order they
  were chosen. Save can be tapped at any time: the button says that it waits, and the product is saved once all are there. When one of them did not work or kept its background, nothing is saved and the desk asks to look first
- **How fast it is.** Nothing of it happens on the page, so the desk never stands still. The photo shows at once, then without its background while it becomes sharper, then finished. The part with the item is made sharper at the same
  time as Cloudflare looks for it, pieces of it on which there is nothing to see are only stretched (`worth` in `src/lib/sharp.ts`), and what is behind the item is left out. The graphics chip is asked through WebGPU first, then through
  WebGL. Each has to give the same as the processor for a small piece, within 15 seconds, and each finished piece has to be the photo it came from, or the processors do the rest. Measured on four processors without a chip, with the page six
  times slowed down: a small picture from the internet shows after 0.3 seconds, without its background after 4.2, and is finished after 26. A photo of a phone with 12 megapixels is finished after 5
- The background of every new photo goes away by itself, so the shop shows only the item. The browser sends the photo to `/api/staff/cutout`, where Cloudflare Images takes everything
  away that is not the product. Nothing is kept there. Then the browser finds the product, leaves out crumbs, cleans the edges of the old colour and puts it in the middle of a square, so all
  products of a list look equally large (`src/lib/cutout.ts`)
- **No piece of an item gets lost** (`src/lib/backdrop.ts`, 2 January 2027). Cloudflare's network, BiRefNet, bites off pieces of something that fills its photo to the edge. So:
  1. It gets the photo in the middle of a square with room around it, 16% on each side, in the colour the photo has at its edge
  2. When the photo has a plain wall, the wall is worked out from its edge (`wallOf`): its colour, also when that changes from one side to the other, and its shadows. What is neither wall nor shadow is the item. A piece the network took
     away comes back, unless it is a shadow: that is the wall with less light on it, with the hard line of the item on one side and none on the other. What the network took along of the wall goes. A ring stays open, and a white screen in
     front of a white wall stays a screen: it has four straight sides
  3. In front of anything else there is only the network. Its answer counts when the photo shows a line wherever it says that the item ends, and another colour on the other side of it (`cutFromScene`). A bite goes right through a
     surface, where there is neither. Of a cable or a headset it goes through so little that nobody would see it, so for something slim it always takes two answers, and the one that holds everything of the other one counts (`decide`)
  4. When that is not certain, it is asked once more with more room, 35%. The same answer twice counts too. So it goes as well when more than a twentieth of the item had to be put back: then the network was wrong about this
     photo. Otherwise the background stays, and the desk says what to do. An outline that ends for a third of the photo where nothing is to be seen never counts, not even twice
  5. A hand over an item is seen by the colour of skin in a bay of the outline (`held`). Then the background stays as well, because a piece would be missing
  The edge is drawn as the photo shows it. Where the item hardly differs from the wall, the line of the network is taken, as long as it is the same line, and steps from a small photo are evened out.
  Tried with 270 made-up photos with a plain wall, 60 on tables and shelves, and 21 real ones, among them the pictures the owner had added, 256 of them with the large set of the
  network's numbers. No item lost a piece. What was missing are hairlines at the edge, under half a hundredth of the item, and of one made-up silver phone its grey rim of a few pixels, in front of the same grey, 1.6%.
  Then the network was made to be wrong on purpose: up to half of the item was bitten off its answer. With a plain wall, in 234 ways, 195 came back whole, and of the others one was taken for a good
  one after one look: a headset with 2% missing. On a table there is no wall to go by. There it went wrong 7 times out of 504, mostly where the bite ran along the edge of a part, like the band of a headset or one phone of four. The network has not done
  that by itself on any of them since it gets room around the photo. To ask twice for every photo on a table was tried too: it takes along a piece of the table where the first answer was right, so it is only for what is slim.
  A cable in front of an uneven wall can keep some of the wall between its turns. That is better than a missing piece
- After that the photo goes through the studio (`src/lib/studio.ts`), in a worker beside the page (`src/client/studio.worker.ts`, the work itself is in `studio-work.ts`), so the desk never stands still. A browser that does not allow that does it in the page. It costs nothing. In this order:
  1. A thing with four straight sides, such as a phone, a case or a box, is pulled straight, as if the camera had been right above it. A line goes through most of the points of each side, so a button or a
     finger does not count. Headphones, cables, speakers and anything seen at a slant stay as they lie. So does a phone with a piece missing where a hand was, and one that runs out of its
     photo: it would look like a short phone otherwise
  2. Its edge becomes steady, at most a few pixels from where it was, and its buttons stay. An edge that is further off stays as it is. So does an opening, like the slot a package
     hangs on: the wall shows through it
  3. The bright part gets the same brightness each time, at most 1.3 times. Red, green and blue change alike, so the colour stays
  4. The wall gets the colour of the item, pale. Black, white and grey things get a quiet grey. One lamp, high on the left, and three soft shadows of the item's own shape
  5. The file is written at quality 0.9 with a little grain, or the soft light would show in steps. A photo of 1600 by 1600 has 40 to 90 KB
- A dent of less than half a millimetre in the outline of a used phone can be lost in step 2. Marks on its surface stay. For those the desk keeps "Use original", and a second photo from close up
- "Frame the item" (`DeskFrame.tsx`) is for a photo with other things in it: only what lies in the frame is sent. The original stays when the answer is a haze, when nothing stands out, or
  when the service does not answer twice, and the desk says why. "Use original" and "Clear background" change between both until the product is saved. After that only the photo that was
  chosen exists. Photos from before have "Clear background" and "Frame the item" too
- Every file a visitor fetches counts towards the 100,000 requests a day, because Cloudflare keeps our pages. So what pages share is joined into three files (`codeSplitting` in `astro.config.mjs`): `preact`, `base` for the bag, prices and
  photos, `parts` for icons and what the shop knows. Only modules that do nothing by themselves belong in there, because a page runs the whole file. `public/_headers` says how long a browser keeps the rest
- Cloudflare keeps an answer only when the page or endpoint calls `cache.set`. A plain `Cache-Control` header is not enough: the Astro adapter tells
  Cloudflare not to keep anything else
