// ハコニワギアの写し。通信があれば必ず新しいものを出し、なければ手元のものを出す（古い版が残り続けることはない）
const C = 'hakoniwa-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('ver.json')) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.status === 200) { const k = r.clone(); e.waitUntil(caches.open(C).then((c) => c.put(e.request, k)).catch(() => {})); }
    return r;
  }).catch(() => caches.match(e.request).then((m) => m || caches.match(e.request, { ignoreSearch: true }).then((m) => m || Response.error()))));
});
// 画面がいま使っているものの一覧を受けとり、足りないものを写し、使わなくなったものを捨てる
self.addEventListener('message', (e) => {
  const L = Array.isArray(e.data) ? e.data : null; if (!L) return;
  e.waitUntil(caches.open(C).then(async (c) => {
    for (const u of L) if (!await c.match(u)) await c.add(u).catch(() => {});
    for (const k of await c.keys()) if (!L.includes(k.url) && L.some((u) => u.split('?')[0] === k.url.split('?')[0])) await c.delete(k);
  }).catch(() => {}));
});
