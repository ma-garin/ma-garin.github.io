// 「戻る」（画面の端からのスワイプ、戻るボタン）で、ゲームが終わらないようにする。
// 各ゲームの index.html へは tools/guard.mjs が書きこむ。直すときは、このファイルを直して guard.mjs を実行する。
// 動き：開いている窓があれば閉じる → 閉じるものがなければ知らせを出す → 続けて戻ると、終わるかどうかを選べる
(() => {
  const O = /*@opt*/{}, N = 6, H = history, D = document, st = () => H.state || {}, at = () => typeof st().bg === 'number' ? st().bg : -1;
  if (window.__back) return;
  let cur = -1, off = false, box = null, tip = null, tt = 0, warn = 0, busy = 0;
  // ゲームが履歴の中身を書きかえても、印は残す
  const rs = H.replaceState.bind(H);
  H.replaceState = (s, ...a) => rs(at() < 0 ? s : { ...(s || {}), bg: at() }, ...a);
  try { if (at() < 0) rs({ ...st(), bg: 0 }, ''); } catch {}
  cur = at();
  // 画面にふれたとき（ブラウザは、ふれる前に足した履歴を読みとばす）に、戻る先を何段か用意する
  const arm = (e) => {
    if (off || e && !e.isTrusted) return;
    window.onbeforeunload = null;
    if (at() < 0) return;
    try { for (let k = at() + 1; k <= N; k++) H.pushState({ ...st(), bg: k }, ''); } catch {}
    cur = at();
  };
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, arm, true);
  // 用意した段を使いきったときだけ、ブラウザの確認を最後の備えにする
  const last = () => { if (cur <= 1) window.onbeforeunload = (e) => { e.preventDefault(); return ''; }; };
  const css = D.createElement('style');
  css.textContent = '.bgd{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:24px;background:rgba(10,14,30,.72);font:16px/1.7 "Hiragino Sans","Noto Sans JP",system-ui,sans-serif;touch-action:none}.bgd>div{width:min(340px,100%);display:grid;gap:10px;padding:20px;border-radius:16px;background:#f7f3e8;color:#232a44;box-shadow:0 18px 50px rgba(0,0,0,.4)}.bgd b{font-size:18px;font-weight:700}.bgd p{margin:0 0 4px;font-size:14px}.bgd button{all:unset;box-sizing:border-box;min-height:50px;padding:0 16px;border-radius:12px;text-align:center;font-weight:700;cursor:pointer;background:#e3ddcb}.bgd button.m{background:#2f5fb3;color:#fff}.bgd button:focus-visible{outline:3px solid #e8a33a;outline-offset:2px}.bgt{position:fixed;left:50%;bottom:calc(18% + env(safe-area-inset-bottom));z-index:2147483000;transform:translateX(-50%);width:max-content;max-width:calc(100vw - 40px);padding:10px 16px;border-radius:12px;background:rgba(18,24,46,.92);color:#fff;font:14px/1.5 "Hiragino Sans","Noto Sans JP",system-ui,sans-serif;pointer-events:none;transition:opacity .2s}';
  const say = (s) => { tip?.remove(); tip = D.createElement('div'); tip.className = 'bgt'; tip.setAttribute('role', 'status'); tip.textContent = s; D.body.append(css, tip); clearTimeout(tt); tt = setTimeout(() => { tip?.remove(); tip = null; warn = 0; }, 3000); };
  const close = () => { const f = box?.f; box?.remove(); box = null; f?.focus?.({ preventScroll: true }); };
  const quit = () => {
    try { window.__game?.game?.auto?.(); } catch {}
    off = true; window.onbeforeunload = null; close();
    const to = O.top === undefined ? window.__top : O.top, url = to && new URL(to, location.href).href, base = (u) => u.split(/[?#]/)[0];
    const end = () => { if (url) location.replace(url); else { window.close(); off = false; say('このタブ（画面）を閉じると、終わります'); } };
    // 一覧から来たときは一覧まで戻る。それ以外は、足した段を片づけてから一覧を開く
    if (url && at() >= 0 && base(D.referrer) === base(url)) H.go(-at() - 1);
    else if (url && at() > 0) { addEventListener('popstate', end, { once: true }); H.go(-at()); }
    else if (!url && at() >= 0) H.go(-at() - 1);
    setTimeout(end, 700);
  };
  const ask = () => {
    clearTimeout(tt); tip?.remove(); tip = null; warn = 0;
    box = D.createElement('div'); box.className = 'bgd'; box.f = D.activeElement;
    const p = D.createElement('div'), b = (t, c, f) => { const e = D.createElement('button'); e.type = 'button'; e.className = c; e.textContent = t; e.addEventListener('click', (v) => { v.stopPropagation(); f(); }); return e; };
    p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', 'ゲームを終わりますか');
    const h = D.createElement('b'), q = D.createElement('p'); h.textContent = 'ゲームを終わりますか？'; q.textContent = O.note || '記録していない進みは消えます。';
    p.append(h, q, b('つづける', 'm', close), b('終わる', '', quit)); box.append(p);
    for (const e of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'wheel']) box.addEventListener(e, (v) => v.stopPropagation(), { passive: true });
    D.body.append(css, box); p.querySelector('.m').focus({ preventScroll: true });
  };
  // 選ぶ画面が出ている間は、キーをゲームへ渡さない
  addEventListener('keydown', (e) => {
    if (!box) return;
    e.stopImmediatePropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (/^(Arrow|Tab)/.test(e.key)) { e.preventDefault(); const L = [...box.querySelectorAll('button')]; L[(L.indexOf(D.activeElement) + 1) % L.length].focus(); }
  }, true);
  addEventListener('keyup', (e) => { if (box) e.stopImmediatePropagation(); }, true);
  const q = (s) => s ? [...D.querySelectorAll(s)].filter((e) => e.isConnected && e.getClientRects().length) : [];
  const look = () => q(O.win).map((e) => e.className + e.textContent.length + ':' + e.querySelectorAll('.on').length).join('|') + '#' + (O.app ? D.querySelector(O.app)?.className : '');
  // 取り消しのキーを送る。指で遊んでいるときの見た目は変えない
  const cancel = () => {
    const g = window.__game?.input;
    if (g?.press) { g.press('b'); return; }
    const t = D.body.classList.contains('touch');
    for (const k of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(k, { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
    if (t) D.body.classList.add('touch');
  };
  const none = () => { if (warn || q(O.title).length) return ask(); warn = 1; say('もう一度もどると、終わるか選べます'); };
  const back = () => {
    if (box) return close();
    if (busy) return;
    const w = q(O.win).filter((e) => !O.title || !e.matches(O.title));
    if (w.length || q(O.live).length) {
      const a = look(); busy = 1; cancel();
      setTimeout(() => { busy = 0; if (!box && look() === a) none(); }, 320);
      return;
    }
    none();
  };
  addEventListener('popstate', (e) => {
    if (off) return;
    const k = at(), was = cur; cur = k;
    if (k < 0 || was < 0) return; // ゲームが自分で足した段のやりとり
    if (k > was) { e.stopImmediatePropagation(); return; } // 「進む」
    e.stopImmediatePropagation(); last(); back();
  }, true);
  // ゲームが自分の履歴を足したら、そこから戻ったぶんはゲームに任せる
  const ps = H.pushState.bind(H);
  H.pushState = (s, ...a) => { ps(s, ...a); cur = at(); };
  addEventListener('pageshow', (e) => { if (e.persisted) { off = false; cur = at(); } });
  window.__back = { ask, arm, get depth() { return cur; } };
})();
