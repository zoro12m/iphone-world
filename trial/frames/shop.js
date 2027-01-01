/**
 * One page of the shop or of its desk. The page comes from the made-up server, so whatever would leave for the internet goes there instead:
 * requests, links and forms. The code of the shop itself is the one that goes online.
 */
(async () => {
  const native = window.fetch.bind(window), { path, base, ledger } = await trial.linked;
  const known = /^(blob|data):/;
  const go = (to) => trial.tell({ go: to.pathname + to.search + to.hash });
  window.fetch = async (input, init) => {
    const from = input instanceof Request ? input.url : new URL(input, location.href).href;
    if (known.test(from) || from.startsWith(location.origin + base)) return native(input, init);
    const r = new Request(input instanceof Request ? input : from, init), body = r.method === 'GET' ? undefined : new Uint8Array(await r.arrayBuffer());
    const headers = Object.fromEntries(r.headers), text = body && /json|text|urlencoded/.test(headers['content-type'] ?? '');
    const answer = trial.ask('http', { path: from.startsWith(location.origin) ? from.slice(location.origin.length) : from, method: r.method, headers, body: text ? new TextDecoder().decode(body) : body });
    const stopped = new Promise((_, no) => { const { signal } = r; if (signal.aborted) no(signal.reason); signal.addEventListener('abort', () => no(signal.reason)); });
    const { status, type, body: said } = await Promise.race([answer, stopped]);
    return new Response([204, 304].includes(status) ? null : said, { status, headers: { 'Content-Type': type ?? '' } });
  };
  navigator.sendBeacon = (to, body) => { void window.fetch(to, { method: 'POST', body, headers: { 'Content-Type': 'application/json' } }).catch(() => {}); return true; };
  // The built scripts of the shop use these in place of `location`, see build.mjs.
  window.trialPlace = { get href() { return location.href; }, set href(to) { go(new URL(to, location.href)); }, assign(to) { go(new URL(to, location.href)); }, reload() { go(location); } };
  for (const way of ['pushState', 'replaceState']) { const was = history[way].bind(history); history[way] = (...a) => { was(...a); trial.tell({ at: location.pathname + location.search + location.hash, more: way === 'pushState' }); }; }
  // The page around this one asks for the camera, because only that one may.
  const eyes = navigator.mediaDevices, live = eyes?.getUserMedia.bind(eyes);
  if (eyes) eyes.getUserMedia = async (what) => { try { return await parent.navigator.mediaDevices.getUserMedia(what); } catch (e) { if (e.name !== 'SecurityError') throw e; return live(what); } };
  // No page for no internet, and no page fetched early: both would ask the real address of this copy, where the shop is not.
  if (navigator.serviceWorker) navigator.serviceWorker.register = async () => { throw new Error('The trial copy has no service worker'); };
  window.print = () => trial.tell({ outside: 'print' });
  trial.on((event) => { if (event === 'shop') document.dispatchEvent(new Event('visibilitychange')); });

  /** Called from the head of every page, because a page that is written anew forgets who listens. */
  window.trialPage = () => {
    addEventListener('click', (e) => {
      const a = e.composedPath().find((x) => x instanceof Element && x.matches('a[href]'));
      if (!a || e.defaultPrevented) return;
      const to = new URL(a.href, location.href);
      if (to.origin === location.origin && !a.hasAttribute('download')) {
        if (to.pathname === location.pathname && to.search === location.search && to.hash) return;
        e.preventDefault();
        go(to);
      } else { e.preventDefault(); trial.tell(to.origin === ledger ? { open: 'ledger' } : { outside: a.hasAttribute('download') ? 'download' : to.protocol === 'tel:' ? 'call' : /(^|\.)(wa\.me|whatsapp\.com)$/.test(to.hostname) ? 'whatsapp' : 'link' }); }
    });
    addEventListener('submit', (e) => {
      if (e.defaultPrevented) return;
      e.preventDefault();
      const to = new URL(e.target.action, location.href);
      to.search = String(new URLSearchParams(new FormData(e.target, e.submitter)));
      go(to);
    });
    addEventListener('hashchange', () => trial.tell({ at: location.pathname + location.search + location.hash, more: true }));
    addEventListener('load', () => trial.tell({ shown: document.title }));
    delete window.trialPage;
  };
  let at = path, page;
  for (let i = 0; i < 5; i++) { page = await trial.ask('http', { path: at }); if (!page.to) break; at = page.to + (page.to.includes('#') ? '' : new URL(at, location.origin).hash); }
  history.replaceState(null, '', at);
  document.open();
  document.write(page.body.replace(/<script type="speculationrules">.*?<\/script>/s, '').replace(/<head>/, '<head><script>trialPage()</script>'));
  document.close();
})();
