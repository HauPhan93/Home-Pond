/* Có mạng thì lấy bản mới, mất mạng thì chơi bằng bản đã lưu. */
const KHO = 'aonha-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('aonha-') && x !== KHO).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const b = r.clone(); caches.open(KHO).then(c => c.put(e.request, b)); } return r; }).catch(() => caches.match(e.request)));
});
