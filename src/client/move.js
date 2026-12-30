// From page to page. It runs before the page is drawn, so it is a plain script inside the page and not a part of the bundle.
// The styles do the moving, see "page moves" in src/styles/global.css. This only says which photo goes along, and whether it goes back.
(() => {
  const slug = (url) => (url ? new URL(url).pathname.match(/^\/shop\/([^/]+)/)?.[1] : undefined);
  const inView = (x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  /** One photo at a time: the one of the product somebody opens, or comes back from. */
  function take(move, product) {
    const photo = product && [...document.querySelectorAll('[data-photo-of]')].find((x) => x.dataset.photoOf === product && inView(x));
    if (!photo) return;
    photo.style.viewTransitionName = 'photo';
    move.finished.catch(() => {}).then(() => { photo.style.viewTransitionName = ''; });
  }
  addEventListener('pageswap', (e) => {
    const to = e.activation?.entry?.url;
    if (e.viewTransition) take(e.viewTransition, slug(to) ?? slug(location.href));
  });
  addEventListener('pagereveal', (e) => {
    const { activation: a } = globalThis.navigation ?? {};
    if (!e.viewTransition || !a) return;
    if (a.navigationType === 'traverse' && a.from && a.from.index > a.entry.index) e.viewTransition.types?.add('back');
    take(e.viewTransition, slug(location.href) ?? slug(a.from?.url));
  });
})();
