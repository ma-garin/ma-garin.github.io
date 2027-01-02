// 2本をまとめていた入口は終わり。端末に残った写しを消し、登録をはずす
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('puzzle-box-')).map(x => caches.delete(x)))).then(() => self.registration.unregister()).then(() => self.clients.matchAll({ type: 'window' })).then(l => l.forEach(c => c.navigate(c.url)))));
