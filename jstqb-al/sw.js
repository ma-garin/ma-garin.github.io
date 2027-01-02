// 通信があれば新しいものを、なければ手元のものを出す。公開し直すときは、この版と index.html の ?v= を同じ数だけ上げる（新旧のファイルが混ざるのを防ぐ）
const C = 'jstqb-al-15', F = ['./', 'style.css', 'core.js', 'movie.js', 'picture.js', 'labs.js', 'hunt.js', 'spot.js', 'exams.js', 'data.js', 'judge.js', 'book-data.js', 'vis.js', 'book.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  ...'zk5 zk7 zk9 in5 in7 in8'.split(' ').map(n => `fonts/${n}.woff2`)];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('jstqb-al-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // 書体は版ごとに入れ替わるので、手元にあればそれを使う
  if (u.pathname.includes('/fonts/')) { e.respondWith(caches.open(C).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(n => { if (n.ok) c.put(u.pathname, n.clone()); return n; })))); return; }
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); }
    return r;
  }).catch(() => caches.open(C).then(c => c.match(e.request, { ignoreSearch: true }))));
});
