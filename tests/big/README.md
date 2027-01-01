# The big check

Runs the shop the way its owner would, for a long time and with a lot in it: 560 made-up products of many brands, prices, sizes and colours, hundreds of orders, repairs,
purchases and phones of a made-up ledger. Each file keeps its own books next to the shop and compares everything at the end, to the cent. It is no part of `npm test`, because
it takes some minutes. Run it after larger work on orders, stock, money, the desk or the ledger.

**Only for the local database and the made-up ledger.** The scripts talk to `127.0.0.1` and nothing else.

| File | What it checks |
| --- | --- |
| `goods.mjs` | Makes the products. Always the same ones |
| `shop.mjs` | Adds them through the desk, then looks at every product page, the list, the filters, the search and prices, and orders from every kind |
| `work.mjs` | The days of a shop: orders, repairs, trade-ins, purchases, counter sales, returns, discounts, and what an employee may not see |
| `ledger.mjs` | The shop next to a ledger with 322 phones: sales, lost answers, declined and changed requests, things undone later, a ledger that is silent |
| `desk.mjs` | Opens 49 screens of the desk on a phone and on a computer, and looks for errors, words that are cut off, buttons that are too small and letters that are too large |

```bash
npm run db reset
```

```bash
npm run build:local && ASTRO_PREVIEW_BACKGROUND=0 npx astro preview --port 4400 --host 127.0.0.1
```

```bash
node tests/support/gateway.mjs
```

Both go on running. Then, in another window, one after the other:

```bash
node tests/big/shop.mjs && node tests/big/work.mjs && node tests/big/ledger.mjs
```

```bash
CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/big/desk.mjs
```

Reset the database afterwards, before the browser tests.

## Very many

`many.sql` puts 5,000 made-up products and 50,000 made-up orders into the database on this machine, and `many.mjs` measures how long the pages and the desk take then. It fails when something needs more than a second. Afterwards
`npm run db reset` takes them out again.
