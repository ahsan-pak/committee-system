// AN Committees service worker: always network first, so a new deploy reaches installed apps immediately.
const V = 'anc-v4';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(['/icon-v2-192.png', '/manifest.webmanifest'])).catch(() => {})); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;   // never touch Supabase or CDN calls
  if (u.searchParams.has('_')) return;                                  // update checks always go straight to the network
  const key = r.mode === 'navigate' ? '/' : r;
  e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(key, cp)); } return res; })
    .catch(() => caches.match(key).then(m => m || (r.mode === 'navigate' ? caches.match('/') : null) || Response.error())));
});
