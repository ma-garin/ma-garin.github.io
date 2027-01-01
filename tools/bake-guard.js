// 立体の形を作る裏方（worker）の見はり。『灯守と夜のくじら』『ヨリビ』の index.html へ、tools/guard.mjs が書きこむ。
// ・1件ずつ渡し、あとから頼まれたもの（戦いなど、いま要るもの）を先に作る
// ・返事がこないとき（スマホが裏方だけを止めることがある）は取りかえ、それでもだめなら画面側で作らせる。暗い画面のまま待ち続けない
// ・作った形は端末に残し、次からは読むだけにする。形の中身（裏方のプログラム）が変わったら捨てる
(() => {
  const DB = /*@name*/'shape', now = () => performance.now();
  let f0 = null, shelf = null, on = false; const kept = new Set();
  const ver = () => { const t = document.getElementById('wk-bake')?.textContent || ''; let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return t.length + '-' + (h >>> 0); };
  const open = () => shelf ||= new Promise((res) => {
    const t = setTimeout(() => res(null), 1500), end = (d) => { clearTimeout(t); res(d); };
    try {
      const q = indexedDB.open(DB, 1); q.onupgradeneeded = () => q.result.createObjectStore('m'); q.onerror = q.onblocked = () => end(null);
      q.onsuccess = () => { const d = q.result, s = d.transaction('m', 'readwrite').objectStore('m'), v = ver(), g = s.get('v'); g.onerror = () => end(null); g.onsuccess = () => { if (g.result !== v) { s.clear(); s.put(v, 'v'); } const a = s.getAllKeys(); a.onerror = () => end(null); a.onsuccess = () => { for (const k of a.result) kept.add(k); on = true; end(d); }; }; };
    } catch { end(null); }
  });
  const read = async (k) => { const d = await open(); if (!d || !kept.has(k)) return null; return new Promise((res) => { let t = setTimeout(() => { t = setTimeout(() => res(null), 800); }, 1200); const end = (x) => { clearTimeout(t); res(x || null); }; try { const q = d.transaction('m').objectStore('m').get(k); q.onsuccess = () => end(q.result); q.onerror = () => end(null); } catch { end(null); } }); };
  const write = (k, m) => { if (on) open().then((d) => { try { const x = d.transaction('m', 'readwrite'); x.onerror = x.onabort = (e) => { e.preventDefault?.(); on = false; }; x.objectStore('m').put(m, k); kept.add(k); } catch { on = false; } }); };
  const keep = (f) => {
    const o = { onmessage: null, onerror: null }, line = []; let w = null, cur = null, tm = 0, most = 0, seen = 0, spare = 2, gone = false;
    const fail = () => {
      clearTimeout(tm); if (gone) return;
      if (w) { w.onmessage = w.onerror = null; try { w.terminate(); } catch {} w = null; }
      if (spare-- > 0) try { hire(); } catch {}
      if (!w) { gone = true; o.onerror?.(new Event('error')); return; }
      if (cur) { line.push(cur); cur = null; } next();
    };
    const watch = () => { const lim = seen < 3 ? 15e3 : Math.min(3e4, Math.max(12e3, most * 4)); tm = setTimeout(() => document.hidden ? watch() : fail(), lim); };
    const hire = () => {
      w = f('bake');
      w.onmessage = (e) => { if (!cur || e.data.n !== cur.d.n) return; clearTimeout(tm); seen++; most = Math.max(most, now() - cur.at); const c = cur; cur = null; next(); if (e.data.m) write(c.k, e.data.m); o.onmessage?.({ data: e.data }); };
      w.onerror = fail;
    };
    const next = () => { if (cur || gone || !line.length) return; cur = line.pop(); cur.at = now(); w.postMessage(cur.d); watch(); };
    hire();
    o.postMessage = async (d) => { const k = d.id + ':' + d.res + ':' + (d.variant ? JSON.stringify(d.variant) : ''), m = await read(k); if (m) return o.onmessage?.({ data: { n: d.n, m } }); if (gone) return o.onerror?.(new Event('error')); line.push({ d, k }); next(); };
    o.terminate = () => { gone = true; clearTimeout(tm); w?.terminate(); };
    return o;
  };
  Object.defineProperty(globalThis, '__worker', { configurable: true, get: () => f0, set(f) { f0 = (n) => n === 'bake' ? keep(f) : f(n); } });
})();
