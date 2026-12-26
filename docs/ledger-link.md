# Linking the shop with the money ledger

A plan, written on 25 December 2026. The owner has to say yes to each part. **All four parts are built and tested on made-up data, and wait for the owner's
yes to go online.** How they work is in [how-it-works.md](how-it-works.md), from "Buying stock" on.

The owner asked for it: stock and buying stock matter most, and the two systems should confirm to each other what happened. This file holds no
figures of the shop, because everybody can read this repository.

## The two systems

| | The shop: this repository | The ledger: `zoro12m/8alet-bassam` |
| --- | --- | --- |
| Runs on | Cloudflare and Supabase | Firebase Hosting, sign-in and Firestore, all on the free plan |
| Knows | Products, photos, prices, pieces for each colour and size, online orders, repairs | Cash, Whish, debts, spending, and every used phone with what it cost, its IMEI, its seller and its buyer |
| Does not know | IMEI, suppliers, what is still owed for goods | Photos, pieces of accessories, online orders |

The ledger is one long text that only its owner can write. It calculates every balance from the first entry on. So the shop never writes into it.

## The door that is already there

The ledger has employees. Its Firestore rules let an active employee:

- read `staffView/phones`: the phones in stock with `id`, name, IMEI, colour, storage, battery, new or used and selling price. **Not** the cost
- write a request in `staffRequests` (`income`, `expense`, `credit`, `collect`, `phoneSale`, `correction`), with a random id of 36 signs
- read the answer to their own requests: `Pending`, `Approved`, `Declined`, with the receipt number

The shop becomes an employee named "Website", with a login of its own and only the permissions it needs. The Worker makes the login, the owner adds it in
Employee management. The login lies locked in the shop's database, and only the Worker speaks to Firestore, never the browser. The password of the owner is
never used for this.

What follows from that:

- A request is booked when the owner taps Approve, in their open ledger. Nothing on a server books it, so the shop says "waiting" until then
- The id of a request is made once for each order and never changes, so trying again cannot book it twice
- No part needs new rules in the ledger's Firestore. This was tried in Google's own Firestore emulator, with the rules of the ledger and with the code of this site
- One thing needs the ledger's own page to know it: goods that were bought are "Buy stock" there, not "Money out". So the ledger is published first

## One rule

Everything is typed once, in the place it belongs to, and the other side hears about it. Used phones and money: the ledger. Products, prices, photos,
new phones and accessories by the piece: the shop.

## The parts, in this order

1. **Phones from the ledger into the shop.** A list in the desk: phones that are in the ledger and not in the shop yet. Model, size, colour, battery and new
   or used are filled in, staff add the price and photos. Several can go in at once, where only the price of each is asked. When a phone is sold in the ledger, it leaves the shop by itself. The Worker looks every 15
   minutes, when the desk opens, and once more right before somebody orders such a phone, so one phone is never sold twice. The names in the
   ledger are typed by hand ("17 pro", "17 Pro"), so the desk suggests the model and staff confirm it. The IMEI stays in the desk.
2. **Buying stock.** A page in the desk: supplier, day, what came in (model, size, colour, how many, cost of each, IMEI for phones), what was paid and
   what is still owed. Saving it puts the pieces on the shelf. Each purchase keeps its own cost, and the pieces of one size and colour cost their average.
   The payment goes to the ledger as a request, when the owner leaves that ticked, and lands there as "Buy stock"
3. **Sales confirm each other.** A delivered order with a phone from the ledger sends `phoneSale`, and one with accessories `income`. The order
   shows "waiting", "in the ledger" with the receipt number, or "declined". Orders that wait longer than a day show on the dashboard
4. **The daily check.** One page that compares both: phones, pieces, sales, and says exactly what differs. With it: how long each phone lies there, what
   runs out soon at the speed it sells, and how much money is in the stock. Costs only for the owner

## Buy stock, not money out

The owner said so on 25 December 2026: goods are not spending. What the ledger does with them is its own rule of 18 December, and the site follows it:

| What happens | In the ledger |
| --- | --- |
| A supplier is paid in the desk | "Buy stock": its cash and its total go down, Inventory goes up by the same amount. It is not an expense |
| A sale or repair with goods in it is approved | Money in, with the whole price. What the goods cost leaves Inventory |
| It is undone, or money goes back to a customer | The goods come back into Inventory at what they cost |

An employee of the ledger can only ask for the kinds its rules know, and "buy" is not one of them. So a payment travels as `expense` with the name "Buy stock", and what
goods cost as `cost:<cents>` in the field for a phone (`requestsFor` in `src/lib/firestore.ts`). The page of the ledger reads both. An older page of the ledger
would write "Money out" instead: that is why it goes online first. What goods cost is only sent there and never shown to staff who are not owners.

## Going online

The owner tries everything in the trial copy first ([trial/README.md](../trial/README.md)). Then each step needs the owner's yes, in this order:

1. Publish the ledger: its branch `quality-2` into its `main`. It works with the shop of today, and without it a purchase would be "Money out"
2. Put the migrations `ledger_phones`, `product_codes`, `buying_stock` and `ledger_requests` on the live database, one after the other, and give each local file the
   version number it got there
3. Add the address of the ledger to the Worker `new` as the secret `LEDGER_URL`. It is not in this repository, because everybody can read that
4. Push `claude/next-version` to `claude/charming-noether-s1we56`, the branch Cloudflare publishes. The desk then shows "Buying" in the menu, "Scan" at the top and
   "Your ledger" under Settings

Rehearsed on 25 December 2026. The live database was read, not changed: its tables, columns, rules, functions and indexes have the same fingerprint as
a local one made from the nine files that are live. The new ones, without `product_codes`, which is younger, went on such a copy with products, orders and a stock book in it. Each took less than
a tenth of a second, and stock, orders and book were the same before and after. A second run of the same file is refused as a whole. Between step 2 and
step 4 the site of today runs on the new database: all 160 of its own browser tests pass there

The way back, when something is wrong after step 4: in Cloudflare, open the Worker `new`, Deployments, and go back to the version before. The database can
stay as it is, because the site of today works with it. Do not take the four migrations out again: new purchases and requests would be lost

After that the owner links the two, at `/admin` under Settings, Your ledger. The page leads through it: an email for the website, a mail to confirm, and
"Website" under Employee management with **Sell phone**, **Money in** and **Money out** ticked, and nothing else. Nobody else can do this, and nobody should
ask for the password of the ledger. With only Sell phone ticked, phones work and the rest stays quiet: the desk says what is not ticked.

What the owner should know:

- What the site asks for waits in the ledger until the owner approves it there, like the request of an employee. The desk shows what became of each one
- When a phone is bought in the ledger, its money is written down there already. So a purchase with a phone in it leaves "in my ledger too" off by itself
- A phone that an employee sold stays in the shop until the owner approves the sale in the ledger. So approve those soon
- The ledger writes its list of phones anew when the owner saves something. A page of the ledger whose employees have not loaded yet does not. Then the
  next save does it
- Phones without a price in the ledger need one in the desk before they can go in the shop
- Goods written down in the desk as "Broken or lost", or corrected with "Counted the shelf", leave the shelf here and nothing goes to the ledger. Its
  Inventory still holds them, until the owner corrects it there

What the owner plans for later, said on 26 December 2026, and **not built**: when goods are sold, what they cost comes back as cash, and only the net profit makes
the shop's cash grow. Today the cost leaves Inventory and the whole price is money in, and the owner confirmed that for this version. The site sends the cost
with every sale already, so the change is one in the ledger. Its own notes say what has to be decided first.

## Watch out for

- Free plan of Firestore: [50,000 reads and 20,000 writes a day](https://firebase.google.com/pricing). A look reads
  two documents and each request that waits for an answer. With the desk open for ten hours and ten requests waiting, that is about 7,000 a day
- A free Worker may ask other servers 50 times in one visit. So what waits for the ledger goes there together, at most six at a time
- No Cloud Functions: they need the [paid plan](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)
- When Firebase does not answer, the shop goes on, says how old its knowledge is, and does not sell a linked phone it could not check
- Costs are not in what an employee may read. The owner types them in the desk, or the ledger gets a second view for them later
- Test with a made-up ledger and the Firebase emulator, never with the real one
