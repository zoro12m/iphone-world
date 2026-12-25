/** What the ledger's page needs around it in the trial. Its own code is the one that is online; build.mjs lists the few places that change. */
{
  const native = window.fetch.bind(window);
  // Its settings come from Firebase in life. Nothing else is fetched: copies to Google Drive are not part of the trial.
  window.fetch = async (to, init) => (String(to) === '/__/firebase/init.json' ? Response.json({ apiKey: 'made-up-key', projectId: 'made-up-ledger' }) : /^(blob|data):/.test(to) ? native(to, init) : (() => { trial.tell({ outside: 'link' }); throw new TypeError('The trial does not reach the internet.'); })());
  window.print = () => trial.tell({ outside: 'print' });
  Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true });
  addEventListener('click', (e) => {
    const a = e.composedPath().find((x) => x instanceof Element && x.matches('a[href]'));
    if (!a || a.getAttribute('href').startsWith('#')) return;
    e.preventDefault();
    trial.tell({ outside: a.hasAttribute('download') ? 'download' : /^https:\/\/wa\.me/.test(a.href) ? 'whatsapp' : 'link' });
  }, true);
  /** The browser's own question does not open inside a page like this one. */
  window.trialAsk = (text) => new Promise((done) => {
    const box = document.createElement('dialog');
    box.style.cssText = 'max-width:min(420px,90vw);border:0;border-radius:16px;padding:22px;background:#fff;color:#191931;box-shadow:0 20px 60px #0006;font:15px/1.5 system-ui';
    const p = document.createElement('p');
    p.style.cssText = 'margin:0 0 18px;white-space:pre-line;color:inherit';
    p.textContent = text;
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:10px;justify-content:flex-end';
    for (const [label, value] of [['Cancel', ''], ['OK', 'yes']]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.style.cssText = `min-width:88px;height:44px;border-radius:10px;border:1px solid #d5d7e2;font-weight:600;${value ? 'background:#191931;color:#fff' : 'background:#fff;color:#191931'}`;
      b.onclick = () => box.close(value);
      row.append(b);
    }
    box.append(p, row);
    box.onclose = () => { box.remove(); done(box.returnValue === 'yes'); };
    document.body.append(box);
    box.showModal();
  });
  addEventListener('message', (e) => { if (e.source === parent && e.data?.comeIn) void trial.comeIn(e.data.comeIn, e.data.password); });
  addEventListener('load', () => trial.tell({ shown: document.title }));
}
