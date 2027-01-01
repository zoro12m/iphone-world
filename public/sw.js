// One thing only: when somebody opens a page of the shop and there is no internet, they see the page "/offline" with the phone number and the opening hours
// instead of the one of the browser. Every page that can be reached comes from the site as always. Nothing else is kept, and the staff desk never goes through here.
const KEPT = 'iw-offline-1', PAGE = '/offline', DAY = 86_400_000;
const keep = async () => (await caches.open(KEPT)).add(new Request(PAGE, { cache: 'reload' }));
/** The shop may have moved or changed its hours since, so it is asked for again once a day. */
const freshen = async () => {
  const at = Number((await caches.match(PAGE))?.headers.get('X-At'));
  if (!at || Date.now() - at > DAY) await keep();
};

self.addEventListener('install', (event) => event.waitUntil(keep().then(() => self.skipWaiting())));
self.addEventListener('activate', (event) => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith('iw-offline') && name !== KEPT) await caches.delete(name);
  // The browser asks for the page while this wakes up, so nobody waits for it.
  await self.registration.navigationPreload?.enable();
})()));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.mode !== 'navigate' || request.method !== 'GET' || /^\/(admin|api)(\/|$)/.test(new URL(request.url).pathname)) return;
  const answer = (async () => (await event.preloadResponse) ?? fetch(request))();
  event.respondWith(answer.catch(async () => (await caches.match(PAGE)) ?? Response.error()));
  event.waitUntil(answer.then(freshen).catch(() => {}));
});
