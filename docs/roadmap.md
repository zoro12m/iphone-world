# Roadmap

Updated 2 January 2027. Change this file in the same commit as the work it describes.

## Done

- Redesigned on 23 December 2026 after walking through the site and Mobile Zone's as a customer: white pages, real photos,
  smaller headings, one search box for phones, repairs, trade-ins and help, category tiles, stock and "Add to bag" on every
  card, a photo gallery and amount on the product page, filters by price, storage and stock, a contact page
- The home page opens like the owner's current shop: "Everything your iPhone needs." with the curves of the logo, and "Which
  iPhone do you have?" as the first question. The answer is remembered, and then the whole shop shows what fits: a row on the
  home page, a filter, a sign on the product cards, a line on the product page and suggestions next to the bag
- From the owner's comparison with Mobile Zone, 24 December 2026: a sale with a last day and a countdown, after which the old
  prices really come back; orders by WhatsApp from the product page and the bag, with the message written; the shop's filters
  stay on screen and open as a sheet on phones; search within reach on every page of a phone; a shorter home page on phones
- Checkout with cash on delivery or pick up, promo codes, delivery areas, and the truck button
- Repair booking with estimates, trade-in requests, questions, back-in-stock reminders
- Tracking by reference and phone number, customer accounts with the wave
- Staff desk with a new sign-in page and a dashboard: what needs doing, sales and profit, what sold most, what runs low
- The staff desk redesigned on 24 December 2026, because the owner wants it fully professional:
  - One frame in the ink of the brand around a white page, with the curve of the logo as its corner. On phones the parts used most are
    at the bottom, under the thumb
  - One search for everything: a reference, a name, a phone number, a product or a part of the desk
  - Orders, repairs and trade-ins as lists with a tab for each stage. The open one stands next to the list, says the next step first,
    and shows what happened, when and by whom
  - A dashboard that starts with the work of the day, and with seven steps while the shop is still being set up
  - Products and stock in columns that sort, prices and settings in tabs, and every place with an address of its own
  - Its own windows for questions, a short word after every save, and nothing typed is lost without asking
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
  - Its database change is live since the same day, with the owner's yes, and identical to the tested copy
  - A phone picked from a list before the page has finished loading is no longer forgotten. The repair page fits a 320 px screen
- A full check of the site on 24 December 2026, as the owner asked, also in the engine of Safari and in Firefox. Fixed, each with a test:
  - In Safari the shop page could be pushed sideways on phones
  - On a slow connection a letter could get lost while typing, and filters or the chosen iPhone could be forgotten
  - A mistake found late took the cursor away, so a number of pieces could land on another colour
  - The bag, the account and the filtered shop no longer jump while they load. On 25 December the live site showed that this was not yet
    true for a shop without products: the empty shop page and the empty bag moved the footer. Now they stay put too
  - When the shop's database does not answer, there is a page that says so instead of an empty one, and nobody is told that
    "nothing was sent" when that is not certain
  - Staff who are signed out while writing keep what they wrote, and a lost answer never adds a product twice
  - Pre-owned phones have titles of their own in Google. "+961 03 ..." also opens the right WhatsApp chat
  - Wrong input gets a clear reason everywhere, very long words break, and everything to tap on the desk is at least 24 px
  - The search of the desk takes the first letter after its shortcut, and the repair ticket fits when text gets more space
- A weekly copy of the shop's data, 25 December 2026, because the free database has none. It makes itself, the owner can see, make and download
  copies under Settings, Backups, and hears on the dashboard when they stop. Online with the owner's yes
- A calmer home page, 25 December 2026, because the owner wants a new visitor to understand it at once. On a phone the first screen has 13
  things to tap instead of 23: "Which iPhone do you have?" is one list now, and two links are gone. The parts of the shop come right after
  it, no product is there twice, the long forms at the end are two short questions, and the four promises say what they mean in one line.
  Online with the owner's yes
- A new sign-in page for the desk, 25 December 2026, after a video the owner sent: a dark workshop, and a lamp with a cord to pull. It also
  says when Caps Lock is on. Online with the owner's yes
- As long as the shop is empty, nothing promises what is not there: no repair prices, no estimate for an old iPhone and no guide without
  products. The home, contact, trade-in and "Help me choose" pages say what they can do instead. Online with the same yes
- A ready list of every iPhone from 11 on, 25 December 2026: when a product is added, staff choose the model and tap the sizes and colours
  they have. What is left to type is the price and how many. The list is Apple's own. iPhone Duo, new since October, was missing on the
  whole site and is there now. The desk asks when nobody has counted anything, and the filter knows that Midnight green is a green.
  Online with the owner's yes
- Alerts on the phones of the staff, 25 December 2026, because until then nobody heard about a new order unless the desk was open. Each new
  order, repair, trade-in and question rings on every phone and computer where somebody turned them on, with one tap and without a new
  account. On an iPhone the desk goes on the Home Screen first, which also makes it an app. Online with the
  owner's yes. Still to try: an alert on a real phone
- In Safari the titles in the form for a product stood too close to the line above. Now they are the same in all three browsers
- On small screens the photo of the repair and trade-in pages could push the words down while the page was arriving. Now it arrives first
- The search button of the desk has the same name for a screen reader as the words on it. The scans now also use the first rules of WCAG 2.1,
  which had been left out
- Phones of the owner's money ledger in the staff desk, 25 December 2026, because the owner wants the two systems to work together. A phone that is
  added there shows up in the desk by itself, with model, size, colour, battery and IMEI. Staff add the price and photos. When it is sold there, it
  leaves the shop, and before an order the site asks the ledger once more, so nobody buys it twice. The site never sees a cost.
  Online since 26 December
- Buying stock, 25 December 2026: a page of its own in the desk, for the owner only. A purchase says what came in, from whom, what each piece cost, the IMEI of
  phones, what is paid and what is still owed, and puts the pieces on the shelf. New goods do not change the cost of the old ones any more. The dashboard
  reminds of payments that are due. "What to buy" lists what runs out at the speed it sells, "Standing still" what nobody buys. Online since 26 December
- The shop and the ledger confirm each other, 25 December 2026. A delivered order, a collected repair and a payment to a supplier are sent to the ledger as a
  request, and the desk shows whether it waits, is in the ledger with its receipt number, or was declined. The page "Ledger" says exactly what the two do not
  say the same about, with a button to put it right. Tried in Google's Firestore emulator with the rules of the ledger. Online since 26 December
- Signing out of the desk is final, 25 December 2026. When the desk was still waiting for an answer, that answer opened it again after somebody had signed out,
  for up to a minute, with the names of customers on it. A test that failed once led there. Online since 26 December
- A trial copy, 25 December 2026, because the owner wants to try new work before it goes live. One private page with the shop, the desk and the ledger next to
  each other, on made-up data, with steps to try. It needs no database and no server of its own, and costs nothing
- A second look at everything as somebody who sees it for the first time, 25 December 2026, because the owner wants it clear, easy and exact before it goes live.
  Online since 26 December. Several phones of the ledger go in the shop at once. A pre-owned phone that is sold leaves the lists, and its page says "Sold" and shows
  the others, where it used to promise that it comes back. Undoing a purchase puts the cost back that was there before, also when nobody knew one. The page
  "Ledger" no longer says that everything matches while the link is broken. On a phone, orders say who and where without being cut off, customers say
  what the amount is, and the words above a list say that they sort it
- Goods that were bought are "Buy stock" in the ledger, not "Money out", 25 December 2026, because the owner said that goods are not spending. Its Inventory goes up with
  a purchase and down with each sale, by what the goods cost. Online since 26 December
- Scanning, short codes and labels in the staff desk, 25 December 2026, because the owner wants to add and find goods quickly. One button reads any barcode or QR code: a
  known one can be sold or received at once, an unknown one is asked about once. A purchase is written down by scanning box after box, and something new is
  added on the spot. Every product has a short code that finds it in every search, and goods without a barcode get printed labels. Free, and nothing of the camera is
  kept. Online since 26 December
- Two mistakes found while reading everything once more before going live, 26 December 2026. With a small table the database could keep more phones of the ledger for
  one order than were ordered, and send more alerts in one go than asked for: `keep_ledger_phones` and `claim_notifications`. And with a promo code the ledger
  was told that a phone brought in the money of the accessories next to it. Each has a test that fails without the correction
- While the shop and the ledger are only half linked, the desk says what is missing, 26 December 2026. The owner had tapped "Check now" and saw nothing change: the
  mail with the link was not confirmed, and only the first step said so. Now a look answers with the reason, the first step says to look in Spam too, and
  Products shows "From your ledger" from the start, with the step that is left. Online since 26 December
- Phones of the ledger are in the desk by themselves, 26 December 2026. The owner had linked the two, did not see the phones, and wanted them to come down into the desk without
  tapping anything. They now stand between the products and in the stock with everything the ledger knows, each with a field for its price. A price puts the phone in the shop,
  and until then no customer sees it. The window "Put several in the shop" is gone, because the list does the same. No change to the database. While testing: the camera of the scanner went off
  a moment after its window, and now goes off with it. Online since 26 December
- Products that are no iPhone, 26 December 2026. The owner wants to sell other things too. Adding them worked, but the shop took a Samsung, an iPad or a watch for an accessory
  and said nobody had checked which iPhones it fits. Now it is a thing of its own, with its own category, made in the same form. A pre-owned one shows its battery and marks, and
  leaves the lists once it is sold. 45mm is a size, not storage. A Samsung from the ledger no longer lands under Pre-owned iPhones. Online since 26 December
- Photos from an iPhone, 26 December 2026, found while looking for what matters next. The desk made each photo smaller before sending it, in a format that Safari cannot write. So
  an iPhone sent it many times larger than needed, or it was refused as too large. Now Safari sends a JPEG. Each photo also gets a copy of 640 pixels for lists, and the
  shop shows both from its own address, where Cloudflare keeps them. The list for the search box and the sitemap are kept there too. Tried in the engines of Safari and Firefox.
  Online since 26 December
- Orders and repairs on paper, 26 December 2026. They had only the name of the shop in plain letters, days without a year and headings meant for staff. Now the customer gets the logo, the
  address and phone number, the day it was ordered and paid, the IMEI, and the warranty and returns as the owner typed them under Settings. What is not typed is left out.
  Online since 26 December
- A full shop, 26 December 2026: tried with 300 made-up products. A page of the shop takes about 25 ms of processing when it is made again, which happens at most once a minute, and
  everybody else gets the kept one. Nothing had to change
- A new top for the shop page, 26 December 2026, because the owner found the swinging phones not professional: one large iPhone in the light with its name, its price
  and one button, the way the stores of the large brands open. It is always a phone that can be bought today, at its real price. Below it the parts of the
  shop in one row of words, which used to hide behind "Filters" on a phone. The filters only ask what makes sense in each part. "Help me choose" has pictures for
  its answers and no empty half any more. Online since 28 December
- A mistake found while testing after midnight, 26 December 2026: the desk took today's date from the device, not from the shop. On a phone or a computer set to another
  time zone a purchase could be written down on the day before. Now the whole desk uses the day in Beirut (`src/lib/day.ts`), like the database. Online since 28 December
- The names of the brands the shop deals with pass by below the first screen of the home page, 27 December 2026, because the owner asked for a banner that keeps
  moving. Apple, Samsung and Tecno for a start. The owner changes them under Settings, Brands, and an empty box takes the strip away. Names and no logos, because
  a logo belongs to its brand. A short green dash stands between them: the owner chose it in place of the leaf of the logo, and
  wanted the strip thinner. Online since 28 December
- A mistake found by a test that failed once, 27 December 2026: "Close without saving?" could go away by itself when it came up right after the one before. A browser
  tells a moment later that a window closed, and that late word answered the next question with no. Nothing was lost. Now every question has a window of its own. Online since 28 December
- The gift card, 28 December 2026: six delivered orders fill a card, by phone number. Online since the same day, with the owner's yes, and switched off until they type the gifts. See below
- A mistake the owner found with the first photo of their Samsung, 28 December 2026: "That file is not a photo we can read". The phone saves HEIC, which Chrome does not know, and the tests only had
  JPEG and PNG. Now every kind of photo opens: 12, 24, 50 and 200 megapixels, HEIC, JPEG, PNG and WebP, held in every direction. Online since the same day, with the owner's yes
- Everything read and tried once more on 29 December 2026, because the owner asked: the code, the live database, the logs, and the live site as a customer on a phone and a computer. The database,
  the link with the ledger and the alerts are in order. Corrected, each with a test, and online since the same day, with the owner's yes:
  - An opening in a package, like the slot it hangs on, came out black in the studio. Now the wall shows through it. The photo of the memory stick has to be added again after that
  - Photos added with an iPhone were about four times as large as they have to be, because Safari writes JPEG much finer than others. Now they are packed until they are small
  - "Buy now" a second time, after going back for another look, put a second phone in the bag. And nothing goes in the bag more often than there are pieces
  - An iPhone for less than $30 stands on the dashboard and under "To finish" as a price that was typed to try the form
  - A colour typed by hand gets its shade from its name, until somebody chooses one. "Titanium gray" had a black dot
  - The envelope next to a long email address in the footer, the space below the pictures on the home page on phones, and `/repairs`, which leads to the page for repairs
- Every button of the desk tried, 29 December 2026, because the owner asked whether each one works. Those that no test pressed have one now, in `tests/e2e/daily.spec.ts`. Online since the
  same day, with the owner's yes. Corrected on the way:
  - A sign that is no number, like `50-`, in the box of a repair price, a trade-in value or a fee read as an empty box, and that took the price away. Now it says "Enter a number." and the old price stays.
    The same goes for every form of the desk and of the shop
  - "We made an offer" and "Wait for their approval" went to the customer without any amount. Now the desk and the server ask for it first. A trade-in or a repair that ends without an amount asks once
  - Two quick changes in one row could undo each other. Each box now sends only itself
  - A supplier whose only purchase was undone could never leave the list. Now they leave it by themselves
  - New: the time of a delivery area can be changed. Before, it had to be deleted and written again. On a phone each area has two lines, so nothing hides to the right
- Calmer lettering, 29 December 2026, because the owner always found the black letters too wide. Online since the same day, with the owner's yes. Headings, prices and large numbers of the whole site and the desk are
  in the normal width of Mona Sans, less heavy and a little smaller. The names in the strip have the letters of the menu, which the owner chose from four
- The gift card says one thing, 29 December 2026: "The more you buy, the bigger your gift". The owner did not want a list of what to buy for which gift, so gifts and amounts show in the desk only,
  and a customer reads their own once the card is full. The places on the card grow up to the gift. Online since the same day, with the owner's yes
- Mobile Zone looked through again on 29 December 2026: see The competition
- The dashboard opens with the money collected as the largest number, 30 December 2026. Under it are the four things staff do all day, and next to it what waits. Notices take one line each. The latest orders,
  repairs and trade-ins stand day by day with a picture, and the menu folds to icons. It comes from six videos of a web designer the owner sent. The rest that was built after them, a home page with one dark photo,
  other gaps on the cards and a comparison of two iPhones, the owner did not like at all, so the shop stayed as it was
- A new design of the shop, the phone first, 30 December 2026, because the owner found that the site looks cheap. It takes its ideas from two videos the owner sent, about the end of a site and the
  change from page to page. It never went live: the look of 31 December, further down, took its place:
  - The first try had an iPhone on a hill of lime on the first screen, sheets that slid over each other and a hill that carried the next page. The owner found it crowded, and wants the first screen as it
    was. So that one is the same as before, to the dot, on every size of screen
  - Below it the home page is shorter and says one thing at a time: what can be bought today, the parts of the shop in words, four promises, and then repairs, trade-in and the three questions with one button each
  - Cards say one thing under the price at most, and nothing lies on the photo. A round button puts the product in the bag
  - On a phone the shop has one line of tools. Its search box comes with the button in the header, as on every page but the home page
  - On the page of a product the photo goes from edge to edge, and both buttons stand side by side
  - Every page ends in the curve of the logo, with a short end of the site in lime under it
  - The next page comes in softly, and the photo somebody touched goes along
- A video for each product, 30 December 2026, asked for by the owner. Chosen in the desk, made small on the phone, played on the page of the product. Live since 31 December. It needs no change of the database, and a second free
  store at Cloudflare that the first deploy makes
- The desk looked through as its owner would, 30 December 2026, with 560 made-up products, 322 phones of a made-up ledger and more than 33,000 checks (`tests/big/`). Live since 31 December. Put right:
  - Every line of an opened order, purchase or repair was in letters of 44 px, also on paper. **The live desk has this mistake since the new dashboard**: one class name stood for two things
  - Two people who save a product with the same name in the same moment: one of them got an error
  - The price of a product "on request" stood in the code of its page
  - The list of the shop took 58 ms with 560 products, and the free plan wants 10. Now 20. The shop has 7 products today, so it is far from both
  - Stock and Products took seconds to open on a phone with that many products
  - The back button left a form open that a link had opened
  - Numbers next to a name in Arabic jumped to its other side. "iPhone" was written "IPhone" in a trade-in. Codes ran off the screen of a phone
  - "-120 % more than before" on the dashboard, when more came back than was sold. It says so in words now
- Phones that are not mjamrak, 30 December 2026. The ledger got that word the same day, and the site did not know it: two phones, one with customs paid and one without, counted as the same. Live since 31 December
- **The new look of the shop, on every page, 31 December 2026.** The owner tried it as a test page of its own, changed it four times until it was right, and wanted it live at once. White cards on a pale ground, Poppins and
  Inter, black with the lime of the logo, planets with the apple and the logos of Samsung and Huawei behind the first screen, a light that passes over the logo in the header, a banner with the new iPhones, every part of the shop
  on a card, a page of its own for what costs less (`/sale`), filters that unfold in the page, a product page with its details behind four words, three questions one after the other, a repair as one message, and reviews as small
  squares that pass by. The large iPhone in the light at the top of the shop page is gone. The desk looks as before
- Reviews in the desk, 31 December 2026: Website, Reviews. The home page shows what the owner types there, and nothing else
- The bag never holds more than there are, and the planets break, both on 31 December 2026 at the wish of the owner. Live since the same day, 09:32 UTC. No change of the database:
  - "Add to bag" on a card did not know how many there are, and "+" in the bag did not know it before the shop had answered. Both went up to ten of one phone. No order went through that way, because the database always refused it
  - Now every place knows it: the card, the page of the product, the bag, and "New order" in the desk, which says at once "You have only 1 in stock"
  - A size that is chosen while the page is still loading always counts, also for a tap in the very moment the page is ready
  - A tap on a planet cracks it, the third one bursts it into pieces, the rings of Saturn too, and it comes back out of its dust
- **A simpler desk, and the home page in the hands of the owner, 31 December 2026.** Asked for by the owner with a photo of the banner "New arrivals". Live since the same day, 08:46 UTC. No change of the database:
  - Website is a new place in the desk. The banner stands there as customers see it: up and down for the order, take out, add a product, and for each one another picture, small words on top, a name and a line under it.
    A new photo loses its background by itself and stands with its wall, on its own, or three in a row. "Let the shop choose" gives it back
  - The same for "Pay less today", "In the shop today" and "Choose your next iPhone": what the owner puts first comes first, the shop fills the rest. What cannot show says why
  - Ten places in the menu are five. Products and Stock are one list with Sell and Receive on each line. Repairs, trade-ins, messages and customers stand with the orders. What customers see left Prices and Settings for Website
  - The dashboard says what matters today. Bars, best sellers and what visitors looked for are one tap further, under "All numbers"
  - Old addresses, bookmarks and alerts still lead to the right place
- **Ready for 520 products and for a rush, 31 December 2026. Live since the same day, 14:09 UTC, with the owner's yes.** The owner sent a study of the speed of the site and asked to check it and put it right. It was made on
  a local copy with 520 products. Its measurements hold. Put right, each measured with 520 products on the same machine, a phone four times slower than this computer and a line of 5 Mbit:
  - The shop shows 24 products first and "Show more" brings the next. Search, filters, counts and sorting still look at all of them. The page went from 895 to 309 kB (81 to 46 kB on the way), from 12,187 parts to 1,052,
    a search from 221 to 80 ms, taking filters away from 810 to 67 ms, the longest time the phone was busy from 878 to 159 ms, the work of the server from 23 to 9 ms
  - The desk is sent only what changed. An open desk used 588 kB every minute, now 0.1 kB when nothing is new. With the migration `desk_marks`, live since 14:08 UTC
  - A video is sent in the part a phone asks for, without holding the whole film
  - Files that pages share come together: 14 scripts in place of 21 on a first visit of the home page, and a page that was seen before costs one request in place of two
  - A rush: 150 people at once, each with the home page, the shop, a product, the price and an order, 750 requests without an error, 95 of 100 within 0.81 s. The same 150 one after the other: within 0.05 s. 150 orders for one last piece: one was
    accepted, 149 heard that it is sold out
  - Left as they are, because the measurements were good: `/choose`, the search box, the home page, the sale, and for how long Cloudflare keeps a page
- Found and put right on the way: the header was 8 px too wide for the smallest phones, a very long name of a colour pushed the page of a product wide, "See repair prices" led to a page without prices when there is a WhatsApp
  number, and an accessory said only behind a word which iPhones it fits
- Tests: 260 for the database and the rules behind the shop, 258 in the browser on desktop and phone, including an accessibility
  scan of every page and every part of the staff desk, and the big check in `tests/big/`

- **A second round of checks and changes, 1 January 2027. Live since 05:54 UTC that day, with the owner's yes, together with the large check under it.** The owner asked for still more checks and for whatever else makes the site
  better. New kinds of checks this time: a hand that taps at random, a browser that keeps nothing or kept rubbish, 5,000 products and 50,000 orders, every address as a guest, as staff and as the owner, requests nobody should send, words
  made by chance, and whole orders with a connection that is lost, taps that come twice and prices that change in between. It came with one more migration, `20270101055154_customers_answer.sql`:
  - **Customers settle things by themselves.** Each order, repair and trade-in has a link of its own. It opens the right page without typing anything, and there they cancel what nobody has started, or say yes or no to a price or an offer.
    The desk hears it at once. The ready messages for WhatsApp carry that link
  - Whoever left the page while the truck was still driving found a full bag again and could have ordered twice. The bag is empty now as soon as the order is in. A phone number can have five open orders a day, and the desk shows the others that are open
  - **A page for every iPhone** (`/iphone/15-pro`): which ones are in the shop, what a repair costs, what fits, what an old one is worth
  - Search knows that the phone in the words can be the one somebody has: "iphone 11 charger" finds chargers that fit every iPhone, "iphone 11 case" no longer finds one for the 11 Pro Max, and "iphone 15 pro 512 blue" shows that one, with its price and photo
  - In the bag, one tap tells the driver where somebody is. Only after that tap, only with this order, and only when the place is exact
  - A pre-owned phone says how much less it costs than the new one of the same size
  - The desk: **many products at once from a list or a file of Excel**, labels for parcels, all deliveries on their way with one tap, the numbers of any days with last month and what sold by kind, which products are looked at most, which page broke, the table of orders
    by month or year, a **picture to post** on Instagram or WhatsApp with its words, and an alert when somebody signs in from a device nobody has seen
  - Opening hours are understood in more ways of writing, and the desk shows what the site understood. The account page opens also with half a session in the browser
  - Found late, and put right: one product for $0 kept "Put the old prices back" from giving any product its old price again. In a pasted message, "20$ 40 pcs" could become 20 pieces for $40. The owner and staff were counted as visitors
  - The checks: about 236,000, most of them made by a machine out of chance, 40,000 of them the big check with 560 products. 312 tests for the rules and the database, and 296 in the browser pass, 1 is skipped on purpose
  - Left out on purpose: a bag that can be shared by link, and a description that writes itself, because the page says already what is known

- **A large check of the whole site, and what it asked for, 31 December 2026. Live since 1 January 2027, with the owner's yes.** The owner asked for more than 3,000 checks, for more than
  500 ideas, and then for all changes that can be made without them, in the trial copy. 17,888 new checks found 914 things that were not right, next to the tests there were. It came with one migration, `20270101055044_prices_together.sql`:
  - Phone numbers: `71/123456`, `76.123.456` and Arabic digits are accepted and written in one way, numbers nobody can have are not, and a mistake shows when somebody leaves the field
  - Search understands slips of the finger, `iphone15`, words such as cover or refurbished, Arabic words, also in Latin letters ("sha7en"), prices ("under 400", "cheapest") and references. Without an answer it offers to ask the shop. The search box and the page of the shop use the same rules (`src/lib/words.ts`)
  - The shop: filters by condition, brand, model and battery, sorting by newest and by battery, and what is chosen stands above the list, each to be taken away with one tap. "Which iPhone" comes first
  - A product: photos to swipe, to count and to see on the whole screen, a button to share, what somebody looked at before, and the closest one in stock when a phone is sold
  - The bag: no email field, everything that is missing at once, a way to put back what was taken out, how much is missing for free delivery, a code from a link, details remembered on the device when somebody agrees, and a page of thanks with what was ordered
  - Forms keep what was typed when the page loads again. A box that was ticked right after an error lost its tick: put right in every form
  - Tracking remembers the orders of this device, looks again by itself, and offers to ask about an order or to buy the same again
  - New pages: help with delivery, payment and warranty, only with what the owner typed. A page that is not there has a search, and one that failed says how to reach the shop. Many addresses people type by hand lead somewhere
  - For Google and others: titles with the name of the city, a description for every product, one address for every part of the shop, data about the shop, its hours, its delivery and its products, `/feed.xml` for Google, Facebook and WhatsApp, `/llms.txt`, `/.well-known/security.txt`
  - Repair prices stand on the repair page as soon as they are typed. "Open now" shows when the hours are typed, and a day off closes the shop by itself
  - The page of a phone says when the same one is there new or pre-owned, and `/links` holds everything of the shop behind one link, for its page on Instagram
  - The desk: what is left of a price shows while the owner types it, a repair that came by WhatsApp is written down in a minute, a list for the driver, messages ready for every step, a reason for each cancelled order, name and address to correct, all orders as a table for the owner, many prices at once with a way back, a question before a price under cost, a link for a promo code, and a line at the top of the site with a first and a last day
  - Left out on purpose: changing the pieces of an order, because every piece has to stay in the stock book, and everything that needs facts of the shop, a contract or money

## Before opening

Needs the owner:

1. Turn on alerts at `/admin`, on the phone that should ring, and see that the first one arrives. So far they are on for one Windows computer only. The temporary password is gone since
   25 December 2026: the owner chose their own
2. Say "switch" when the shop is filled and tried. Then this site takes over `shop.iphoneworld.workers.dev`
3. Delivery areas and their prices. Until then the checkout says "We tell you by phone"
4. Real products with photos, a price per storage size and what each costs you, in the staff desk. The new database starts empty,
   so the iPhone 17 Pro Max from the old shop has to be added again
5. Repair prices and trade-in values. Until then customers see "After a check" and "We will price it for you"
6. Opening hours, under Settings in the staff desk. Phone, WhatsApp, address, map and Instagram are there since 26 December 2026
7. Decide the warranty and return terms and type them under Settings, What you promise. Nothing is promised until then
8. Read the privacy page once and say whether it is right
9. Have a trademark adviser look at the logo and name. Both use Apple's marks, and Apple can object

## Next

The owner asked on 25 December 2026 to work on stock and buying stock, and to link the shop with their money ledger. The plan has four parts, in
[ledger-link.md](ledger-link.md). It comes before the rest:

1. Phones from the ledger into the shop
2. Buying stock: suppliers, what came in, what each piece cost, what is still owed
3. Sales confirm each other
4. The daily check that compares both

All four are online since 26 December 2026, with the owner's yes. The owner linked the two the same day. Then, in this order:

1. In the ledger: what sold goods cost comes back as cash, and only the net profit is added. The owner's plan of 26 December 2026, for a later version
2. The background of every product photo goes away by itself when it is added. **Live since 28 December 2026, with the owner's yes**, and in the trial copy with any photo. The owner's first eleven went through Cloudflare without a mistake, in 4 to 5 seconds each. The
   owner wants it always, because the shop has no clear place to take pictures. How it works is in [how-it-works.md](how-it-works.md). Tried with an open model of the same family as the one of Cloudflare: clean on the 26 photos in
   `public/photos`, except for holes where fingers cover a phone. On eight photos made to be hard, with other things under and around the item, three were right at once and four more after a frame was
   drawn close around the item. A loose frame lets other things in again. White AirPods on a white phone did not work
   Since the evening of 28 December every new photo also goes through a **studio**, in the style large brands show their products: straight, the same light, a pale wall in the colour of the item and a soft shadow. The owner
   asked for one professional style for all photos of the shop. **Live since 29 December 2026, with the owner's yes**. Tried on both photos of the owner and the 26 in `public/photos`. The photos added before it have to be added again
3. Emails: order confirmations, and an email service for account emails. Supabase's built-in one is only for testing
4. Paying online, with Whish or a card provider that serves Lebanon. Needs a merchant account of the shop, and costs per payment
5. Reviews that only somebody whose order was delivered can write. The owner types real ones by hand since 31 December 2026
6. A dark look with its own design, and saved items. The old shop has both

The review asks for these too, and they wait for a reason: emails need a provider, paying online a contract and fees,
reviews delivered orders, and saved items visitors who come back. Its Arabic version is left out: the owner wants the site in English only.

## The gift card

The owner asked for it on 27 December 2026, and on 28 December for it to show where people shop: small, so it hides nothing, with a few words that lead somebody who never
bought here to a first order, and tied to the phone number. Six orders fill a card. What the six cost together decides the gift.

**Online since 28 December 2026, and switched off** until the owner types the gifts and turns it on. How it works: [how-it-works.md](how-it-works.md), The gift card.

For the owner to decide, all of it typed in the desk under Website, Gift card:

- The gifts: one for any six orders, and up to two better ones from an amount on. A gift is words, like "A MagSafe charger" or "$25 off your next order"
- The smallest order that counts, so that six cheap cables do not fill a card
- When to turn it on. Before the site is open to customers nobody can collect

Phones count like everything else. A phone costs much and leaves little, so the gift for a large amount should be one the shop can carry with six thin sales behind it.

Left for later, when it turns out to be needed: a gift that makes its own promo code or takes itself off the shelf. Now staff do that by hand. Repairs, and what is bought
in the shop without an order in the desk, do not count.

## The competition

Seen on 23 December 2026 at mobilezone-leb.com. It sells cases and accessories and has a sale page, a product quiz, order
tracking, a preorder for a new model, WhatsApp ordering and Arabic. Its home page and menu show no repairs, no trade-in and
no pre-owned phones. Those are the reasons to choose iPhone World, so they stay in the main menu and on the home page.

What we took from it: search in the header, category tiles, photos everywhere, old prices and savings, stock on the card, add
to bag without opening the product, a short list of reasons to buy, a contact page. What we left out: its counters and reviews
that cannot be checked, the pop-up on arrival, and Arabic: the owner wants the site in English only.

The owner's own comparison of 24 December 2026 found more. Weak there and settled here: stars without reviews, a buy button that
scrolls away on phones, search without suggestions, tracking with only a phone number, pale button text, no product title or photo
for WhatsApp and Google. Left out on purpose: numbers that count up, fireworks, cards that tilt, a magazine view.

Looked at again on 29 December 2026, its public pages only. The products themselves could not be seen, because the cloud session does not reach their database. New since then: product
videos, "Best Sellers", saved items, a pop-up with a countdown for New Year, and the pixel of Facebook. The reviews on its home page stand in the code of the page.
Worth doing here, in this order, when the owner says so:

1. A photo that opens large on the page of a product. It matters most for the marks on a pre-owned phone. No change of the database
2. Reviews that only somebody whose order was delivered can write, and that the owner approves. Needs a change of the database

Short product videos, the third point of that list, are built since 30 December.

Left out: the pop-up and saved items, for a calm site, and the pixel, unless the owner pays for ads on Facebook. Then it also goes on the privacy page.

What the desk still cannot do, found the same day: change the pieces or the area of an order that was placed (today: cancel it and write it again), put a whole category on sale with one
percentage, and choose the order of the products in the shop. **The first two are there since 1 January 2027**: an order can be changed until it is delivered, and an offer takes many products at once. The order of the products in the shop is still open:
on the home page the owner chooses it, in the shop the customer does.

## The rest of the ideas, January 2027

On 1 January 2027 the owner asked for the rest of the ideas of the report, in the trial copy and then live. **Live since that day, 09:04 UTC**, with four migrations. They were built in parts. What only the owner knows is never made up: it gets one place in the desk where they type it,
and shows once it is there.

1. **The words of the owner**: questions and answers, a page about the shop, conditions of sale, the name of the company, a list of days off, the order of the home page, days for a slide of the banner, and five guides
2. **Orders and daily work**: changing an order with the new total first, "nobody was there", returns with money back, ways to pay, notes, a second number, a gift for somebody else, the day a warranty ends, how it was, reminders,
   who looks after what, the drawer at the end of the day, and codes for a first order. On the way a mistake of before was found and put right: a list in the desk always opened with its first choice, so an owner whose name was
   corrected became staff, and a review lost its stars
3. **Goods**: what the shop checks on a pre-owned phone, goes up later, coming soon, an archive, too few for each size, where it lies, what goes with it, every price it ever had, an offer for many until a day, prices and pieces
   typed in one list, counting the shelf with the camera, and "did not find yours?". On the way: a form at the end of the shop lost its first tap, because leaving a field drew the list again
4. **Numbers and the team**: where visits begin and where they end, days and hours, towns, returning customers, who sold what, what the stock is worth, a goal and an alert about the day, a note for everybody, notes about customers, who changed what,
   where the desk is signed in, a second step to sign in, a computer of everybody, stolen passwords refused, a copy every day instead of every week, and forgetting a customer, or an account, when they ask
5. **The shop for customers**: an address for each part of the shop, filters for the lowest price, the plug and the power, words the owner teaches the search, the last searches, the delivery area on a product with the day it comes, a bag as a link for somebody else,
   an order that waits for the internet, a page for no internet, the shop on the Home Screen, a last day for an offer, what is left to pay with their phone, a bought phone that goes straight into the shop with its paper, what a question is about, and the number of what waits on the icon of the desk
6. **Small ones at the end**: the next page is fetched while somebody rests on its link, the state a phone was in when it came for a repair, customers found by what they bought and by their yes to offers, and a test that fails when a page grows heavy.
   On the way a mistake was found and put right: what somebody typed in the moment a box of the desk was drawn could disappear again (`useFollow`).
   And when a total grew in the very moment somebody tapped “Place order”, the order went out with a number nobody had read. Within a second of such a change the bag now asks first (`Checkout.tsx`)
7. **A new arrival of the owner's own**, later the same day, straight to the live site because the owner asked for it that way: a picture and words first, without a product and without a price, and "Buy now" opens the product once one is
   chosen. The price of an iPhone can differ by storage size. By colour it cannot yet: each colour with a price of its own would have to be a product of its own
8. **The desk refuses no photo for its size any more**, the same evening. The owner added the picture of an iPhone with 447 pixels to the banner, and the desk wanted 500. A small photo now grows by plain arithmetic, without anything made up,
   and a line under it says that it looks a little soft. The same kind of refusal is gone everywhere: products, the banner, the photos of the shop, a heavy photo, an SVG, a very small or very short video, and a video that a phone
   made larger than asked. Among many photos the desk names the one that is no photo. What is still refused, and has to be: a file that is no photo or no video, and a video when the free 500 MB for all of them are full
9. **Every photo in high resolution**, the same night, because the owner asked for it: always better, always sharp. All photos of products now come out with 2000 pixels instead of at most 1600, however small they came. A small one
   is made sharp by a network of Cloudflare, free of charge, and then held against the photo it came from, so nothing is on it that was not there. A phone gets a size of its own in the middle, so no page became heavier.
   How: [how-it-works.md](how-it-works.md)
10. **A look at the live site as a customer**, the same night: the owner asked for what else could be better, and to have it live at once. The shop had no products that day, and that showed in several places:
    - "Browse the shop" led to an empty page. It now shows the new arrivals of the home page and a button to WhatsApp, in the shop and under "Help me choose". The menu and the end of the page leave out "On sale" and
      "Help me choose" while there is nothing behind them
    - Trade in only knew iPhones with a price, so the iPhone from a link or from the first question was lost. Every iPhone can be chosen now, with its storage in one tap, and its name goes into the WhatsApp message
    - "IPhone duo" and "xiaomi" are shown as "iPhone Duo" and "Xiaomi", however a phone wrote them: products, new arrivals and brands (`src/lib/spelling.ts`)
    - Smaller: one green button in the offer instead of two, an empty bag without a tall empty card, two tiles on the home page fill the row, fewer single words on a last line

11. **A desk that was left open notices that it is old**, 2 January 2027. The owner added a photo ten hours after number 9 was live and saw no difference: their desk was still open from before, and made the photo the old way, with 900
    pixels. Nothing had said so. Now the desk says that it was updated, with a button, and loads again by itself when nobody was at it for half an hour and nothing is typed. The shop takes no photo from a desk that makes them the
    old way, and says what to do. And once a day the shop tries by itself whether Cloudflare makes small photos sharp: the answer stands under "Is everything working?"

12. **Photos that really become sharper, and a banner that shows all it has**, 2 January 2027. The owner still saw no difference, and only one of two new arrivals. They were right about both:
    - Cloudflare had said "done" and only stretched the photos. The network now runs in the desk itself. The hardest edges of a small photo become more than twice as hard, and nearly as hard as on the real photo. Photos that are
      there already get one button, "Make them sharper", and nobody has to look for the first file again
    - The second new arrival came after eight seconds, and never on a phone that is set to less motion. Small pictures of all of them now lie under the large one
    - Several photos for one product: tried from the first tap to the page of the product. Photos that were chosen while others were still being prepared used to get lost without a word. Now they wait in line. A product has
      up to 20, and the desk says so before somebody waits for the 21st

   Found by the tests on the way, both older than this: with much larger letters "Ask for price" ran out of its card, and an order that waited for the internet could still go out when somebody said no in the very moment the
   connection came back

13. **No item loses a piece any more, and the desk does not wait for a photo**, 2 January 2027. Two pictures the owner had added came out with pieces missing, the screen stood still for a moment with each photo, and one took about 20
    seconds:
    - The network of Cloudflare bites pieces off something that fills its photo to the edge, as most pictures from the internet do. It gets the photo with room around it now, and what it answers is held against the photo itself: a
      piece it took away comes back, a shadow it took along goes, and where nobody can be sure the background stays and the desk says why (`src/lib/backdrop.ts`)
    - A hand over an item is seen. Without it the item would have a hole, so the desk asks to lay it down
    - Everything that takes time happens beside the page. The photo shows after less than half a second, without its background after about four, and it becomes sharper after that. Save can be tapped at once: it waits for the photos
      by itself, and does not save one that did not work
    - The sharper photo is begun while Cloudflare is still at work, flat pieces are left out, and the newer way to the graphics chip (WebGPU) is used where there is one and where it gives the same as the processor

Tried with 5,000 made-up products and 50,000 orders on this machine (`tests/big/many.sql`): every page and every part of the desk answers in less than a second. Only "All numbers" did not answer at all, and was put right before it went
live. What to change before the shop really gets there: the page with all products then weighs 150 KB packed, and the copy of every day 75 MB, which is more than one request of the Worker should hold.

## Ready for 1,000 users?

The ten points from the owner's video, with the honest state of each.

| Point | State |
| --- | --- |
| Two people buying the last one | Done. 60 orders at the same moment for one phone sell exactly one |
| Slow repeated queries | Done. Five reads load the whole catalogue, whatever its size. An open desk is sent only what changed |
| Error tracking | Done on 31 December 2026. Errors are logged in Cloudflare in a searchable form, also when the database does not answer, and Cloudflare writes the owner an email when one happens. See "Alerts" in how-it-works |
| Rate limits | Done. 10 orders or bookings and 40 lookups a minute per visitor, 300 requests for the staff desk |
| Background jobs | Done. Alerts to the staff are sent after the reply and tried again |
| Spending alerts | Not needed on the free plans, which stop at their limit instead of charging. An email comes at 70,000 of the 100,000 free requests, before the site stops |
| Rollback | Cloudflare keeps earlier versions. Database changes only add things, so an older site version still works |
| Not testing on the live database | Done. Tests use a local copy |
| Webhooks | None yet. Needed when card payments arrive |
| Backups | Done on 25 December 2026, and **every day since 1 January 2027**. A copy of all data: the last 7 days and the last 12 weeks, in a private place at Cloudflare. Putting one back into an empty database is tested with every change. Uploaded photos are not in it |

## Photos

`src/data/photos.json` lists licensed photos per model and colour, with their source and licence. A product without its own
photos shows the one that matches, with a note that it is not the exact item. The shop's own photos always come first. Photos of
the iPhone 17 and 18 are chosen but not downloaded yet: the library limits how often we may ask.

## Watching

- `npm audit` lists 10 warnings in packages that run only while the site is being built (`svgo`, `node-html-parser`). None of
  them are in the files that go online. No compatible fix was published on 24 December 2026. Check again with each update

## Free plan limits

- Cloudflare Workers: 100,000 requests a day, 10 ms of processing each. **Files count too**, because Cloudflare keeps our pages ("Caching bills requests that are normally free", in its
  documentation of Workers Cache, read on 31 December 2026). This file said the opposite before. The live site had between 99 and 7,593 a day from 25 to 31 December, mostly our own tests. Somebody new who looks at four pages asks for about 65
  files with photos, later pages take one each. So the free plan is enough for roughly 1,500 new visitors a day. When the shop comes near that, the files can go to a Worker of their own without that cache, where they are free
- None of the requests of those days was refused, though many first ones take more than 10 ms. Measured on 25 December 2026: the first
  requests after an update take 20 to 47 ms, later ones 1 to 7 ms. None of about 480 requests was refused, and every version so far
  behaved the same. Look at it again when the shop has products and visitors: Workers, `new`, Metrics, CPU time.
  Looked at again on 1 January 2027, right after the release: 69 requests, half of them under 12.5 ms, the slowest 89 ms, none refused. Of 48 pages asked for after that, the Worker had to make only 4. Cloudflare had the others, in 0.14 seconds
- Cloudflare KV, for the copies, one a day, of which about 19 are kept: 1 GB, and 1,000 writes, deletions and lists a day. It stops at the limit and does not charge. An order takes
  about 1.6 KB in a copy, so 12 copies of 25,000 orders are half of it. Tried with that many: a copy takes 2.5 seconds. Look at the processing time
  of the scheduled job from about 5,000 orders on
- The same 1 GB also holds the videos of the products. A minute takes at most 10 MB, a usual one of 20 seconds about 5. All together may take 500 MB, so the copies always have room. Reading is free up to 100,000 times a day, and a phone asks a
  few times for each video. When the store is full, it refuses and does not charge
- Cloudflare Images, for backgrounds of product photos and for making small ones sharp: 5,000 pictures a month, so at least 2,500 photos. Then it answers with an error until the next month and does not charge, as long as nobody buys its paid plan.
  Photos then stay as they are, and the desk says why
- Supabase also counts what it sends out: 5 GB a month, and 5 GB more for what its own cache answers. Above that it stops the project until the next month, or until somebody pays. Photos were
  the one thing that could reach it, so the shop shows them from its own address and Cloudflare asks Supabase for each one only now and then
- Supabase: 500 MB database, 1 GB of photos. The project pauses after a week without use; the scheduled job prevents that
