// 記録の見はり。各ゲームの index.html へ、tools/guard.mjs が書きこむ。ゲームより先に動く（ヨリビ3Dは控えを自分で持つので、知らせだけ）
// ・起動のたびに、読める記録を「1つ前」として控える。こわれていたら、こわれたものも残したうえで控えから戻す
// ・空きがない、保存が禁じられているなどで残せないときは、だまっていないで知らせる
(() => {
  const KEYS = /*@keys*/[], si = Storage.prototype.setItem; let ls = null, told = 0, box = null;
  const say = (a, b) => {
    const go = () => { box?.remove(); box = document.createElement('div'); box.setAttribute('role', 'status'); box.style.cssText = 'position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top));transform:translateX(-50%);z-index:2147482999;width:min(360px,calc(100vw - 24px));box-sizing:border-box;padding:12px 16px;border-radius:12px;background:#fff3cf;color:#3a2a08;font:14px/1.6 "Hiragino Sans","Noto Sans JP",system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35)'; const t = document.createElement('b'); t.textContent = a; t.style.display = 'block'; box.append(t, b); box.addEventListener('click', () => box.remove()); document.body.append(box); setTimeout(() => box?.remove(), 9000); };
    document.body ? go() : addEventListener('DOMContentLoaded', go);
  };
  const lost = () => { if (performance.now() < told) return; told = performance.now() + 3e5; say('記録を残せていません', '端末の空きをふやすか、プライベートモードをやめると残せます。このまま閉じると、ここまでの進みは消えます。'); };
  try { ls = localStorage; const k = '__t' + KEYS.length; si.call(ls, k, '1'); ls.removeItem(k); } catch { addEventListener('pointerup', lost, { once: true }); }
  Storage.prototype.setItem = function (k, v) { try { si.call(this, k, v); } catch (e) { if (this === ls) lost(); throw e; } };
  if (!ls) return;
  // 灯守と夜のくじらの記録は、終わりの4バイトが確かめ用の数
  const hm = (s) => { const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', o = []; let a = 0, n = 0; for (const c of s.slice(3)) { const v = L.indexOf(c); if (v < 0) return false; a = a << 6 | v; n += 6; if (n >= 8) { n -= 8; o.push(a >> n & 255); a &= (1 << n) - 1; } } if (o.length < 5) return false; const t = o.splice(-4); let c = 4294967295; for (const b of o) { c ^= b; for (let k = 0; k < 8; k++) c = c & 1 ? c >>> 1 ^ 3988292384 : c >>> 1; } return (c ^ 4294967295) >>> 0 === (t[0] << 24 | t[1] << 16 | t[2] << 8 | t[3]) >>> 0; };
  const good = (s) => { if (s.startsWith('Hi1')) return hm(s); try { const o = JSON.parse(s); return !!o && typeof o === 'object'; } catch { return false; } };
  let back = 0, gone = 0;
  for (const k of KEYS) try {
    const s = ls.getItem(k); if (s === null) continue;
    if (good(s)) { const o = ls.getItem(k + '.bak'); if (o !== s) { if (o && s.length * 3 < o.length) si.call(ls, k + '.bak2', o); si.call(ls, k + '.bak', s); } continue; }
    try { si.call(ls, k + '.broken', s); } catch {}
    const b = ls.getItem(k + '.bak'); if (b && good(b)) { si.call(ls, k, b); back++; } else gone++;
  } catch {}
  if (back) say('1つ前の記録に戻しました', '記録の一部がこわれていたため、前に遊んだときの記録からつづけられます。');
  else if (gone) say('記録がこわれていて、読みこめませんでした', 'こわれた記録は、消さずに端末へ残してあります。');
})();
