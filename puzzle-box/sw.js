/* 手元にそろえた版を先に出す（電波が弱くてもすぐ開く）。新しい版は裏で全ファイルをそろえてから入れ替えるので、新旧は混ざらない */
const C = 'puzzle-box-0f526af0';
// ファイルごとの確認用の値。1つでも食い違えば入れ替えを取りやめ、いまの版で動き続ける
const F = { 'ver.js': 'ee100bdc8a86', './': 'dac253a99854', 'drop.js': '9a0372996d6d', 'slide.js': '0ba01feb9c0c', 'cpu.js': '15d5052f1aca', 'stages.js': '2b4aaadb1108', 'art.js': '2d08bb0cf5fc', 'audio.js': 'd32c6285824b', 'app.js': 'd778cda557d5', 'card.webp': 'f0ac32dbf76c', 'manifest.webmanifest': '80038cdaf2d8', 'icon-180.png': '43a308fd07cb', 'icon-192.png': '6502e5d7324f', 'icon-512.png': 'c2e74bc4991f' };
async function take(u) {
  const r = await fetch(new Request(u, { cache: 'reload' })); if (!r.ok) throw new Error(u);
  const b = await r.arrayBuffer(), h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 6).map(v => v.toString(16).padStart(2, '0')).join('');
  if (h !== F[u]) throw new Error('版が違う ' + u); return [u, new Response(b, { headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream' } })];
}
self.addEventListener('install', e => e.waitUntil(Promise.all(Object.keys(F).map(take)).then(async a => { const c = await caches.open(C); await Promise.all(a.map(([u, r]) => c.put(u, r))); await self.skipWaiting(); })));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('puzzle-box-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(C).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
