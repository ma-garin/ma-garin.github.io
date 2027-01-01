/* 手元にそろえた版を先に出す（電波が弱くてもすぐ開く）。新しい版は裏で全ファイルをそろえてから入れ替えるので、新旧は混ざらない */
const C = 'panel-puzzle-aaf5b74a';
// ファイルごとの確認用の値。1つでも食い違えば入れ替えを取りやめ、いまの版で動き続ける
const F = { 'ver.js': '486ecc682e4e', './': '0442ef46454d', 'engine.js': '5c23b4bce344', 'ai.js': '9dd66138ed0e', 'content.js': '2b3cc5b8089d', 'puzzles.js': '57a61ac05eb9', 'art.js': '39954adc62cb', 'audio.js': '9fb7d367b06c', 'game.js': '89150b625d52', 'card.webp': '64df40784a13', 'manifest.webmanifest': '64205b44ae26', 'icon-180.png': '51d3ad234e37', 'icon-192.png': '2a951e804070', 'icon-512.png': '0382714961e2' };
async function take(u) {
  const r = await fetch(new Request(u, { cache: 'reload' })); if (!r.ok) throw new Error(u);
  const b = await r.arrayBuffer(), h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 6).map(v => v.toString(16).padStart(2, '0')).join('');
  if (h !== F[u]) throw new Error('版が違う ' + u); return [u, new Response(b, { headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream' } })];
}
self.addEventListener('install', e => e.waitUntil(Promise.all(Object.keys(F).map(take)).then(async a => { const c = await caches.open(C); await Promise.all(a.map(([u, r]) => c.put(u, r))); await self.skipWaiting(); })));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('panel-puzzle-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(C).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
