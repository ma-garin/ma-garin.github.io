// 通信があれば新しいものを、なければ手元のものを出す。公開し直すときは、この版と index.html の ?v= を同じ数だけ上げる（新旧のファイルが混ざるのを防ぐ）
const V = '18', C = 'jstqb-al-' + V, AU = 'jstqb-al-au', F = ['./', 'style.css', 'core.js', 'exams.js', 'boot.js', 'home.js', 'movie.js', 'picture.js', 'player.js', 'book.js', 'more.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  ...'zk5 zk7 zk9 in5 in7 in8'.split(' ').map(n => `fonts/${n}.woff2`)];
const own = k => k.startsWith('jstqb-al-') && k !== C && k !== AU;
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
// 前の版で開いた試験の教材は、新しい版でも通信なしで使えるように取り直す。取れなければ前のものを残す
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(C);
  for (const k of (await caches.keys()).filter(own)) { const o = await caches.open(k); for (const r of await o.keys()) { const u = new URL(r.url); if (!/\/(d|c)\/[a-z0-9]+\.(js|webp)$/.test(u.pathname)) continue; const n = u.pathname + '?v=' + V; try { const x = await fetch(n, { cache: 'reload' }); if (!x.ok) throw 0; await c.put(n, x); } catch { const x = await o.match(r); x && await c.put(n, x); } } await caches.delete(k); }
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // 動画の音声は大きいので、一度見たら手元に残し、つぎからはそれを使う（中身が変わると ?h= が変わる）
  if (/\/a\/[a-z0-9]+\/[^/]+\.ogg$/.test(u.pathname)) { e.respondWith(caches.open(AU).then(c => c.match(e.request.url).then(r => r || fetch(e.request.url).then(n => { if (n.ok && n.status === 200) e.waitUntil(c.put(e.request.url, n.clone())); return n; })))); return; }
  // 書体は版ごとに入れ替わるので、手元にあればそれを使う
  if (u.pathname.includes('/fonts/')) { e.respondWith(caches.open(C).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(n => { if (n.ok) c.put(u.pathname, n.clone()); return n; })))); return; }
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request.mode === 'navigate' ? './' : e.request, k))); }
    return r;
  }).catch(() => caches.open(C).then(c => e.request.mode === 'navigate' ? c.match('./') : c.match(e.request, { ignoreSearch: true }))));
});
