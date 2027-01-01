// 通信がなくても始められるようにする。sw.js を登録し、いま使っているファイルの一覧を渡す
(() => {
  const s = navigator.serviceWorker; if (!s || !/^https?:/.test(location.protocol)) return;
  const send = (r) => setTimeout(() => r.active?.postMessage([location.href.split(/[?#]/)[0], ...new Set(performance.getEntriesByType('resource').map((e) => e.name).filter((u) => u.startsWith(location.origin) && !u.includes('ver.json')))]), 6000);
  addEventListener('load', () => s.register('sw.js').then(() => s.ready).then(send).catch(() => {}));
})();
