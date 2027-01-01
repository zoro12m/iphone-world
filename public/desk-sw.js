// Shows the alerts of the staff desk. It only belongs to /admin and keeps no pages, so the shop itself never goes through it.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

const desks = async () => (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter((c) => /^\/admin\/?$/.test(new URL(c.url).pathname));

self.addEventListener('push', (event) => {
  let alert = {};
  try { alert = event.data.json(); } catch { /* A phone has to show something for every message, so it says the least. */ }
  event.waitUntil(Promise.all([
    self.registration.showNotification(alert.title || 'Something new in the desk', {
      body: alert.body, tag: alert.tag, icon: '/icon-192.png', data: { url: alert.url || '/admin' },
    }),
    // A dot on the icon. The desk puts the number there as soon as it is opened.
    self.navigator.setAppBadge?.()?.catch(() => {}),
    // A desk that is open somewhere on this device shows it at once.
    desks().then((open) => open.forEach((c) => c.postMessage({ desk: 'look' }))),
  ]));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const { url } = event.notification.data;
  event.waitUntil(desks().then(async ([open]) => {
    if (!open) return self.clients.openWindow(url);
    // The open desk goes there by itself, and asks first when somebody typed something in it.
    open.postMessage({ desk: 'open', at: new URL(url, self.location.origin).hash });
    return open.focus().catch(() => null);
  }));
});
