// 通信があれば新しいものを、なければ手元のものを出す。公開し直すときは、この版の数を上げる。音声は一度聞いたものを手元に残す
const C = 'eigo-5', A = 'eigo-audio-2', F = ['./', 'app.js', 'words.json', 'phrases.json', 'chunks.json', 'grammar.json', 'kana.json', 'start.json', 'audio/index.json', 'audio/sentences.json', 'audio/radio.json', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^eigo-/.test(x) && x !== C && x !== A).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('.mp3')) { e.respondWith(caches.open(A).then(c => c.match(u.pathname).then(r => r || fetch(u.pathname, { cache: 'reload' }).then(n => { if (n.status === 200) e.waitUntil(c.put(u.pathname, n.clone())); return n; })))); return; }
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; }).catch(() => caches.open(C).then(c => c.match(e.request, { ignoreSearch: true }))));
});
