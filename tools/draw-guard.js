// 画面の描画の見はり。スマホが絵を描くしくみを取り上げたまま返さないとき、固まった画面のままにせず、開き直せるようにする
(() => {
  let tm = 0, box = null, c0 = null;
  const show = () => {
    if (box || !c0?.isConnected || !c0.getClientRects().length) return;
    box = document.createElement('div'); box.setAttribute('role', 'alertdialog'); box.setAttribute('aria-label', '画面の描画が止まりました');
    box.style.cssText = 'position:fixed;inset:0;z-index:2147482998;display:grid;place-items:center;padding:24px;background:rgba(10,14,30,.78);font:16px/1.7 "Hiragino Sans","Noto Sans JP",system-ui,sans-serif';
    const p = document.createElement('div'), b = document.createElement('b'), t = document.createElement('p'), g = document.createElement('button');
    p.style.cssText = 'width:min(340px,100%);display:grid;gap:10px;padding:20px;border-radius:16px;background:#f7f3e8;color:#232a44'; b.textContent = '画面の描画が止まりました'; t.style.cssText = 'margin:0 0 4px;font-size:14px'; t.textContent = '端末のメモリが足りなくなったときなどに起こります。開き直すと、記録したところから遊べます。';
    g.type = 'button'; g.textContent = '開き直す'; g.style.cssText = 'all:unset;box-sizing:border-box;min-height:50px;border-radius:12px;text-align:center;font-weight:700;cursor:pointer;background:#2f5fb3;color:#fff'; g.addEventListener('click', (e) => { e.stopPropagation(); window.onbeforeunload = null; location.reload(); });
    p.append(b, t, g); box.append(p); document.body.append(box); g.focus({ preventScroll: true });
  };
  const wait = () => { clearTimeout(tm); tm = setTimeout(() => document.hidden ? wait() : show(), 5000); };
  addEventListener('webglcontextlost', (e) => { c0 = e.target; wait(); }, true);
  addEventListener('webglcontextrestored', () => { clearTimeout(tm); box?.remove(); box = null; }, true);
})();
