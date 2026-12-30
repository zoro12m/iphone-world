# The trial copy

One private page with the shop, the staff desk and the owner's ledger side by side, linked to each other, on made-up data. The owner tries
new work there before it goes live. The owner asked for it on 25 December 2026.

Nothing in it is live. Everything runs inside the browser of whoever opens it: no database, no server and no mail outside, and no costs. What somebody does
there stays on their own device until they press "start over".

## How it works

- `server/page.js` runs in a worker of the browser. It starts Postgres ([PGlite](https://pglite.dev)), puts the shop's real migrations in it, and answers with the
  real built server of the shop. So the trial shows what will go online, not an imitation of it
- `server/rest.js` stands in for the Data API of Supabase, `server/accounts.js` for its accounts, and `server/ledger.js` for Firebase
- `server/pictures.js` stands in for Cloudflare Images, which takes backgrounds away. It works with any photo: `server/cutter.js` runs a small open
  model in the browser (U²-Net, Apache 2.0, with [ONNX Runtime](https://onnxruntime.ai)). The 19 MB for it come when the desk opens. Cloudflare's own model is much larger, so edges are finer in the real shop
- Videos of products lie in the made-up database too, and are made small by the same code as in the real desk
- `server/seed.js` holds the made-up shop, the made-up ledger and their logins
- `frames/` connects both sites to that server. The page of the ledger is its real one, with a stand-in for Firebase
- `index.html` is the frame around both, with steps to try, in the owner's language. The shop itself stays in English
- Where it is published, packed files are refused. So the database is made in the browser when the page opens for the first time, which takes a few seconds, and is
  kept on the device after that
- One thing differs on purpose: a sale goes to the ledger at once. Live, it waits two minutes first
- Scanning works here too. Only the outer page may ask for the camera, so `frames/shop.js` asks through it, and the page has to be declared with the
  camera where it is published. The apps of Claude on a phone may keep the camera closed: a photo or typing the number still works

## Building and checking

The ledger has a private repository of its own. It is only read here, never changed. Its address stays out of this one, which everybody can read.
It changes in a chat of its own, so fetch it first, and put its newest version in a folder outside with `git archive origin/main`.

```bash
cd trial
npm ci
node build.mjs <folder of the ledger> dist
CHROMIUM_PATH=/opt/pw-browsers/chromium node check.mjs dist
```

`--keep` takes the last build of the shop, `--only sale-phone` runs one walk, `--pictures <folder>` keeps pictures. The build stops when anything of the real
ledger is left in the result: the number of the owner's account, its address, or a key.

## Publishing

Publish every file of `dist` as one private artifact, over the one that is there: "نسخة تجريبية: الموقع وسيستمك". It is private to the owner. Read
what changed in the ledger's page before publishing it. When the data of a new version differs, the page makes a new database and starts over by itself.
