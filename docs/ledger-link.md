# Linking the shop with the money ledger

A plan, written on 25 December 2026. Nothing of it is built. The owner has to say yes to each part.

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

The shop becomes an employee named "Website", with a login of its own and only the permissions it needs. The owner makes it in Employee management. The
Worker keeps that login as a secret and speaks to Firestore itself, never the browser. The password of the owner is never used for this.

What follows from that:

- A request is booked when the owner taps Approve, in their open ledger. Nothing on a server books it, so the shop says "waiting" until then
- The id of a request is made once for each order and never changes, so trying again cannot book it twice
- Parts 1 and 3 need no change in the ledger. Part 2 needs a new kind of request there, and rules that the owner puts online by hand

## One rule

Everything is typed once, in the place it belongs to, and the other side hears about it. Used phones and money: the ledger. Products, prices, photos,
new phones and accessories by the piece: the shop.

## The parts, in this order

1. **Phones from the ledger into the shop.** A list in the desk: phones that are in the ledger and not in the shop yet. Model, size, colour, battery and new
   or used are filled in, staff add the price and photos. When a phone is sold in the ledger, it leaves the shop by itself. The Worker looks every 15
   minutes, when the desk opens, and once more right before somebody orders such a phone, so one phone is never sold twice. The names in the
   ledger are typed by hand ("17 pro", "17 Pro"), so the desk suggests the model and staff confirm it. The IMEI stays in the desk
2. **Buying stock.** A page in the desk: supplier, day, what came in (model, size, colour, how many, cost of each, IMEI for phones), what was paid and
   what is still owed. Saving it puts the pieces on the shelf through `staff_move_stock`. Each purchase keeps its own cost: today a new
   delivery changes the cost of the old pieces too, because a product has only one `cost_price`. The payment goes to the ledger as a request
3. **Sales confirm each other.** A delivered order with a phone from the ledger sends `phoneSale`, and one with accessories `income`. The order
   shows "waiting", "in the ledger" with the receipt number, or "declined". Orders that wait longer than a day show on the dashboard
4. **The daily check.** One page that compares both: phones, pieces, sales, and says exactly what differs. With it: how long each phone lies there, what
   runs out soon at the speed it sells, and how much money is in the stock. Costs only for the owner

## Watch out for

- Free plan of Firestore: [50,000 reads and 20,000 writes a day](https://firebase.google.com/pricing). Looking every 15 minutes is about 100 reads a day
- No Cloud Functions: they need the [paid plan](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)
- When Firebase does not answer, the shop goes on, says how old its knowledge is, and does not sell a linked phone it could not check
- Costs are not in what an employee may read. The owner types them in the desk, or the ledger gets a second view for them later
- Test with a made-up ledger and the Firebase emulator, never with the real one
