// Keeps a copy of the app on the phone, so it still opens without signal. New versions win whenever there is signal.
const STORE = 'farm-app';
const FILES = ['./', 'style.css', 'runtime.js', 'data.js', 'weather.js', 'saved.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(STORE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const mine = new URL(e.request.url).origin === location.origin;
  if (!mine || e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const c = await caches.open(STORE);
    try {
      const r = await fetch(e.request, { cache: 'no-cache', signal: AbortSignal.timeout(6000) });
      if (r.ok) await c.put(e.request, r.clone());
      return r;
    } catch (err) { const old = await c.match(e.request, { ignoreSearch: true }); if (old) return old; throw err; }
  })());
});
