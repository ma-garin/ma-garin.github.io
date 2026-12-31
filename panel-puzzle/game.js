(function () {
  'use strict';
  const E = window.Engine, S = window.Sound, $ = id => document.getElementById(id);
  const cv = $('cv'), cx = cv.getContext('2d'), KEY = 'panel-puzzle.';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const COL = [['#ff6b61', '#c93f3c'], ['#4bb8ff', '#1f7fc4'], ['#ffc83d', '#cf9109'], ['#5fd07a', '#2c9549'], ['#b48bff', '#7a4fd0']];
  const load = (k, d) => { try { const v = localStorage.getItem(KEY + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const save = (k, v) => { try { v === null ? localStorage.removeItem(KEY + k) : localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { /* 保存できない環境でも遊べる */ } };

  let g = E.create(Date.now()), mode = 'title', u = 40, dpr = 1, art = null;
  let best = load('best', { score: 0, chain: 1 }), sound = load('sound', true);
  let drag = null, held = false, showCur = false, parts = [], texts = [], last = 0, acc = 0, danger = false;
  const keys = {};
  S.set(sound);

  /* ---- 絵（図形はすべて描画命令で作る） ---- */
  function symbol(c, k, s) {
    c.beginPath();
    if (k === 0) { const a = s * .3, b = s * .11; c.moveTo(-b, -a); c.lineTo(b, -a); c.lineTo(b, -b); c.lineTo(a, -b); c.lineTo(a, b); c.lineTo(b, b); c.lineTo(b, a); c.lineTo(-b, a); c.lineTo(-b, b); c.lineTo(-a, b); c.lineTo(-a, -b); c.lineTo(-b, -b); }
    else if (k === 1) { c.moveTo(0, -s * .32); c.bezierCurveTo(s * .1, -s * .12, s * .24, 0, s * .24, s * .1); c.arc(0, s * .1, s * .24, 0, Math.PI); c.bezierCurveTo(-s * .24, 0, -s * .1, -s * .12, 0, -s * .32); }
    else if (k === 2) for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * Math.PI / 3) * s * .31, Math.sin(i * Math.PI / 3) * s * .31);
    else if (k === 3) { c.moveTo(-s * .26, s * .26); c.quadraticCurveTo(-s * .3, -s * .24, s * .27, -s * .27); c.quadraticCurveTo(s * .26, s * .3, -s * .26, s * .26); }
    else { c.arc(-s * .02, 0, s * .29, Math.PI * .28, Math.PI * 1.72); c.arc(s * .12, 0, s * .23, Math.PI * 1.62, Math.PI * .38, true); }
    c.closePath();
  }
  function tile(c, k, s, kind) {
    const m = s * .035, r = s * .17;
    c.beginPath(); c.roundRect(-s / 2 + m, -s / 2 + m, s - 2 * m, s - 2 * m, r); c.fillStyle = kind === 'flash' ? '#d9dce6' : COL[k][1]; c.fill();
    c.beginPath(); c.roundRect(-s / 2 + m, -s / 2 + m, s - 2 * m, s - 2 * m - s * .07, r); c.fillStyle = kind === 'flash' ? '#fff' : COL[k][0]; c.fill();
    c.save(); c.translate(0, -s * .035); symbol(c, k, s); c.fillStyle = kind === 'flash' ? COL[k][0] : '#fff'; c.fill(); c.restore();
    if (kind === 'dim') { c.beginPath(); c.roundRect(-s / 2 + m, -s / 2 + m, s - 2 * m, s - 2 * m, r); c.fillStyle = 'rgba(16,23,38,.62)'; c.fill(); }
  }
  function build() {
    const px = Math.round(u * dpr); art = {};
    for (const kind of ['normal', 'flash', 'dim']) art[kind] = COL.map((_, k) => {
      const a = document.createElement('canvas'); a.width = a.height = px;
      const c = a.getContext('2d'); c.translate(px / 2, px / 2); tile(c, k, px, kind); return a;
    });
  }
  function resize() {
    const b = $('stage').getBoundingClientRect();
    dpr = Math.min(3, devicePixelRatio || 1);
    u = Math.max(18, Math.floor(Math.min(b.width / E.W, b.height / (E.H + .55), 64)));
    cv.width = u * E.W * dpr; cv.height = Math.round(u * (E.H + .55) * dpr);
    cv.style.width = u * E.W + 'px'; cv.style.height = cv.height / dpr + 'px';
    $('hud').style.width = $('raise').style.width = Math.max(u * E.W, Math.min(280, innerWidth - 20)) + 'px';
    build(); draw();
  }
  const floorY = () => u * E.H; // off=0 のときの最下段の下端
  const yOf = r => floorY() - (r + 1 + g.off) * u;

  function draw() {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = u * E.W, h = cv.height / dpr;
    cx.fillStyle = '#101726'; cx.fillRect(0, 0, w, h);
    cx.fillStyle = '#151e31'; for (let x = 1; x < E.W; x += 2) cx.fillRect(x * u, 0, u, h);
    const high = E.topped(g) || g.grid[E.H - 2].some(p => p);
    if (high) { cx.fillStyle = 'rgba(255,90,80,.16)'; cx.fillRect(0, 0, w, u * 2); }
    const put = (img, x, y, sx, sy) => cx.drawImage(img, x + u * (1 - sx) / 2, y + u * (1 - sy), u * sx, u * sy);
    if (mode === 'pause') { cx.fillStyle = '#a9b4c9'; } // 停止中は盤面を隠す
    else for (let r = -1; r < E.H; r++) for (let x = 0; x < E.W; x++) {
      const p = r < 0 ? g.next[x] : g.grid[r][x]; if (!p) continue;
      let px = x * u, py = yOf(r), sx = 1, sy = 1, img = art[r < 0 ? 'dim' : 'normal'][p.c];
      if (p.s === E.SWAP) px += p.d * u * p.t / E.T.swap;
      if (p.s === E.MATCH) {
        const el = p.T - p.t;
        if (el < E.T.flash) { if (calm || Math.floor(el / 4) % 2 === 0) img = art.flash[p.c]; }
        else if (el >= E.T.flash + p.n * E.T.pop) continue;
      }
      if (p.land > 0 && !calm) { const k = Math.sin(p.land / E.T.land * Math.PI) * .14; sx = 1 + k * .5; sy = 1 - k; }
      else if (high && p.s === E.IDLE && r >= 0 && !calm && g.grid[E.H - 2][x]) py -= Math.abs(Math.sin(g.tick / 9)) * u * .06;
      put(img, px, py, sx, sy);
      if (drag && drag.id === p.id) { cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.beginPath(); cx.roundRect(px + 2, py + 2, u - 4, u - 4, u * .17); cx.stroke(); }
    }
    if (showCur && mode === 'play') {
      cx.lineWidth = 3; cx.strokeStyle = '#fff';
      for (let i = 0; i < 2; i++) { cx.beginPath(); cx.roundRect((g.cx + i) * u + 1.5, yOf(g.cy) + 1.5, u - 3, u - 3, u * .17); cx.stroke(); }
    }
    for (const p of parts) { cx.globalAlpha = Math.max(0, p.l / p.L); cx.fillStyle = p.c; cx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); }
    cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
    for (const t of texts) {
      cx.globalAlpha = Math.min(1, t.l / 15); cx.font = `800 ${Math.round(u * .58)}px "Hiragino Sans","Noto Sans JP",sans-serif`;
      cx.lineWidth = u * .14; cx.strokeStyle = '#101726'; cx.strokeText(t.s, t.x, t.y); cx.fillStyle = t.c; cx.fillText(t.s, t.x, t.y);
    }
    cx.globalAlpha = 1;
  }

  /* ---- 進行 ---- */
  function text(s, x, y, c) { texts.push({ s, x: Math.max(u * 1.4, Math.min(u * (E.W - 1.4), x)), y: Math.max(u * .6, y), c, l: 60 }); }
  function events() {
    let landed = false;
    for (const e of g.ev) {
      if (e.e === 'swap') S.play('swap');
      else if (e.e === 'land') landed = true;
      else if (e.e === 'level') S.play('level');
      else if (e.e === 'pop') {
        S.play('pop', e.n, e.chain);
        if (!calm) for (let i = 0; i < 6; i++) { const a = Math.random() * 6.3, v = u * (.03 + Math.random() * .05); parts.push({ x: (e.x + .5) * u, y: yOf(e.r) + u / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - u * .03, s: u * (.08 + Math.random() * .1), c: COL[e.c][0], l: 26, L: 26 }); }
      } else if (e.e === 'match') {
        S.play('match', e.n, e.chain);
        const x = (e.x + 1) * u, y = yOf(e.r) - u * .2;
        if (e.chain > 1) text(e.chain + '連鎖', x, y, '#ffd27a');
        if (e.n > 3) text(e.n + '個消し', x, y + (e.chain > 1 ? u * .7 : 0), '#fff');
      } else if (e.e === 'over') finish();
    }
    if (landed) S.play('land');
    g.ev.length = 0;
  }
  const rep = k => keys[k] !== undefined && (keys[k] === 0 || (keys[k] > 11 && keys[k] % 3 === 0));
  function input() {
    if (rep('ArrowLeft')) g.cx = Math.max(0, g.cx - 1);
    if (rep('ArrowRight')) g.cx = Math.min(E.W - 2, g.cx + 1);
    if (rep('ArrowUp')) g.cy = Math.min(E.H - 1, g.cy + 1);
    if (rep('ArrowDown')) g.cy = Math.max(0, g.cy - 1);
    if (keys[' '] === 0) E.swap(g, g.cy, g.cx);
    for (const k in keys) keys[k]++;
    if (!drag) return;
    const at = E.find(g, drag.id);
    if (!at) { drag = null; return; }
    const p = g.grid[at[0]][at[1]];
    if (p.s === E.HOVER || p.s === E.FALL || p.s === E.MATCH) { drag = null; return; }
    const want = Math.max(0, Math.min(E.W - 1, Math.floor(drag.x / u)));
    if (want > at[1]) E.swap(g, at[0], at[1]); else if (want < at[1]) E.swap(g, at[0], at[1] - 1);
  }
  function tick() {
    input(); E.step(g, held || !!keys.Shift); events();
    for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += u * .004; p.l--; }
    for (const t of texts) { t.y -= u * .012; t.l--; }
    parts = parts.filter(p => p.l > 0); texts = texts.filter(t => t.l > 0);
    const d = E.topped(g) || g.grid[E.H - 3].some(p => p);
    if (d !== danger) S.danger(danger = d);
    if (g.tick % 300 === 0 && mode === 'play') save('game', g);
  }
  function hud() {
    $('score').textContent = g.score; $('best').textContent = Math.max(best.score, g.score); $('level').textContent = g.level;
  }
  function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min(100, t - last); last = t;
    if (mode !== 'play') return;
    acc += dt * .06;
    while (acc >= 1 && mode === 'play') { acc--; tick(); }
    hud(); draw();
  }

  /* ---- 画面 ---- */
  function show(html, acts) {
    $('box').innerHTML = html; $('ov').hidden = false;
    for (const [id, f] of Object.entries(acts)) $(id).onclick = () => { S.unlock(); S.play('ui'); f(); };
    const m = $('box').querySelector('.main'); if (m) m.focus({ preventScroll: true });
  }
  const sndLabel = () => '音：' + (sound ? 'オン' : 'オフ');
  function toggle() { sound = !sound; S.set(sound); save('sound', sound); $('snd').textContent = sndLabel(); }
  function reset() { drag = null; held = false; for (const k in keys) delete keys[k]; $('raise').classList.remove('on'); }
  function play(state) {
    g = state; g.ev = []; reset(); parts = []; texts = []; acc = 0; danger = false; S.danger(false);
    mode = 'play'; $('ov').hidden = true; if (document.activeElement) document.activeElement.blur(); S.unlock(); S.music(true); save('game', g); hud(); draw();
  }
  const fresh = () => play(E.create((Date.now() ^ (Math.random() * 1e9)) | 0));
  function title() {
    mode = 'title'; S.music(false);
    const s = load('game', null), ok = s && s.v === 1 && !s.over && Array.isArray(s.grid);
    show(`<h1>パネルパズル（仮）</h1><p>ベスト ${best.score} 点／最大 ${best.chain} 連鎖</p>${ok ? `<button class="main" id="cont">続きから（${Number(s.score) || 0} 点）</button>` : ''}<button ${ok ? '' : 'class="main"'} id="new">はじめから</button><button id="how">遊び方</button><button id="snd">${sndLabel()}</button>`,
      Object.assign({ new: fresh, how: () => help(title), snd: toggle }, ok ? { cont: () => play(s) } : {}));
  }
  function help(back) {
    show(`<h2>遊び方</h2><ul><li>パネルを横になぞると、隣と入れ替わります</li><li>同じ絵柄が縦か横に3つ以上並ぶと消えます</li><li>消えたあとに落ちたパネルがまたそろうと連鎖です</li><li>パネルは下から増え続けます。一番上に届いたままだと終了です</li></ul><p>キーボード：矢印で移動、スペースで入れ替え、Shift でせり上げ、P で一時停止</p><button class="main" id="bk">戻る</button>`, { bk: back });
  }
  function pause() {
    if (mode !== 'play') return;
    mode = 'pause'; reset(); S.music(false); save('game', g); draw(); paused();
  }
  function paused() {
    show(`<h2>一時停止</h2><button class="main" id="res">再開する</button><button id="how">遊び方</button><button id="snd">${sndLabel()}</button><button id="ttl">タイトルへ（続きは残ります）</button>`,
      { res: () => play(g), how: () => help(paused), snd: toggle, ttl: title });
  }
  function finish() {
    mode = 'over'; reset(); S.music(false); S.play('over'); save('game', null);
    const rec = g.score > best.score;
    best = { score: Math.max(best.score, g.score), chain: Math.max(best.chain, g.maxChain) }; save('best', best);
    const s = Math.floor(g.tick / 60);
    show(`<h2>${rec ? 'ベスト更新' : 'ゲーム終了'}</h2><table><tr><td>スコア</td><td>${g.score}</td></tr><tr><td>最大連鎖</td><td>${g.maxChain}</td></tr><tr><td>最大同時消し</td><td>${g.maxCombo}</td></tr><tr><td>時間</td><td>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</td></tr></table><button class="main" id="new">もう一度</button><button id="ttl">タイトルへ</button>`, { new: fresh, ttl: title });
  }

  /* ---- 入力 ---- */
  const local = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.addEventListener('pointerdown', e => {
    if (mode !== 'play' || drag) return;
    e.preventDefault(); S.unlock(); showCur = false;
    const [x, y] = local(e), r = Math.floor((floorY() - y) / u - g.off), c = Math.floor(x / u);
    const p = r >= 0 && r < E.H && c >= 0 && c < E.W ? g.grid[r][c] : null;
    if (p && (p.s === E.IDLE || p.s === E.SWAP)) { drag = { id: p.id, x, pid: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} }
  });
  cv.addEventListener('pointermove', e => { if (drag && drag.pid === e.pointerId) drag.x = local(e)[0]; });
  const up = e => { if (drag && drag.pid === e.pointerId) { if (e.type === 'pointerup') { drag.x = local(e)[0]; input(); } drag = null; } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const R = $('raise');
  R.addEventListener('pointerdown', e => { e.preventDefault(); if (mode !== 'play') return; held = true; g.raising = true; R.classList.add('on'); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) R.addEventListener(n, () => { held = false; R.classList.remove('on'); });
  $('pause').onclick = pause;
  addEventListener('keydown', e => {
    if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') { if (mode === 'play') pause(); else if (mode === 'pause' && $('res')) play(g); return; }
    if (mode !== 'play') return;
    if (/^(Arrow|Shift$| $)/.test(e.key)) { e.preventDefault(); S.unlock(); showCur = true; if (keys[e.key] === undefined) keys[e.key] = 0; if (e.key === 'Shift') g.raising = true; }
  });
  addEventListener('keyup', e => { delete keys[e.key]; });
  addEventListener('blur', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('touchmove', e => { if (!e.target.closest('.ov')) e.preventDefault(); }, { passive: false });
  addEventListener('resize', resize);

  resize(); title(); requestAnimationFrame(frame);
  if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker.register('sw.js').catch(() => {});
  window.__pp = { get g() { return g; }, get mode() { return mode; }, get u() { return u; }, yOf, tile };
})();
