/** The line from one part of the trial (shop, desk or ledger) to the made-up server. The page around it hands it over. */
(() => {
  const waiting = new Map(), heard = [];
  let line, last = 0, open;
  const linked = new Promise((ok) => { open = ok; });
  addEventListener('message', (e) => {
    if (e.source !== parent || !e.data?.line) return;
    [line] = e.ports;
    line.onmessage = ({ data }) => {
      if (data.event) { for (const f of heard) f(data.event, data.detail); return; }
      const w = waiting.get(data.id);
      waiting.delete(data.id);
      if (data.error) w?.no(Object.assign(new Error(data.error.message), { code: data.error.code })); else w?.ok(data.result);
    };
    open(e.data);
  });
  window.trial = {
    linked,
    ask: async (op, args) => { await linked; return new Promise((ok, no) => { const id = ++last; waiting.set(id, { ok, no }); line.postMessage({ id, op, args }); }); },
    on: (f) => heard.push(f),
    /** Something for the page around it, such as "open the ledger". */
    tell: (what) => parent.postMessage({ trial: what }, '*'),
  };
  // A page like this may not save files. Say so, instead of a button that does nothing.
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (this.hasAttribute('download')) trial.tell({ outside: 'download' }); else click.call(this); };
  trial.tell({ hello: true });
})();
