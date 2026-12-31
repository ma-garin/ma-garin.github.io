(function () {
  'use strict';
  const E = window.Engine, AI = window.AI, S = window.Sound, $ = id => document.getElementById(id);
  const cv = $('cv'), cv2 = $('cv2'), KEY = 'panel-puzzle.', TOP = .55;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches;
  const COL = [['#ff6b61', '#c93f3c'], ['#4bb8ff', '#1f7fc4'], ['#ffc83d', '#cf9109'], ['#5fd07a', '#2c9549'], ['#b48bff', '#7a4fd0'], ['#ff8fce', '#cf4f98'], null, ['#a7b0c2', '#6d7891']];
  const MODE = { endless: 'エンドレス', score: 'スコアアタック', vs: 'コンピューターと対戦' }, DIFF = ['やさしい', 'ふつう', 'むずかしい'], CPU = ['よわい', 'ふつう', 'つよい'];
  const load = (k, d) => { try { const v = localStorage.getItem(KEY + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const save = (k, v) => { try { v === null ? localStorage.removeItem(KEY + k) : localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { /* 保存できない環境でも遊べる */ } };

  let g = E.create({ seed: Date.now(), count: 0 }), o = null, ai = null, mode = 'title', fx = [], view = [], dpr = 1;
  let rec = load('rec', {}), opt = Object.assign({ sound: true, pad: touch, mode: 'endless', diff: 0, cpu: 0, speed: 1 }, load('opt', {}));
  let drag = null, held = false, want = 0, last = 0, acc = 0, danger = false, trapped = false;
  const keys = {};
  S.set(opt.sound);
  const setOpt = p => { Object.assign(opt, p); save('opt', opt); };

  /* ---- 絵（図形はすべて描画命令で作る） ---- */
  function symbol(c, k, s) {
    c.beginPath();
    if (k === 0) { const a = s * .3, b = s * .11; [[-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b], [b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b]].forEach(p => c.lineTo(p[0], p[1])); }
    else if (k === 1) { c.moveTo(0, -s * .32); c.bezierCurveTo(s * .1, -s * .12, s * .24, 0, s * .24, s * .1); c.arc(0, s * .1, s * .24, 0, Math.PI); c.bezierCurveTo(-s * .24, 0, -s * .1, -s * .12, 0, -s * .32); }
    else if (k === 2) for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * Math.PI / 3) * s * .31, Math.sin(i * Math.PI / 3) * s * .31);
    else if (k === 3) { c.moveTo(-s * .26, s * .26); c.quadraticCurveTo(-s * .3, -s * .24, s * .27, -s * .27); c.quadraticCurveTo(s * .26, s * .3, -s * .26, s * .26); }
    else if (k === 4) { c.arc(-s * .02, 0, s * .29, Math.PI * .28, Math.PI * 1.72); c.arc(s * .12, 0, s * .23, Math.PI * 1.62, Math.PI * .38, true); }
    else if (k === 5) { c.arc(0, 0, s * .29, 0, 7); c.moveTo(s * .14, 0); c.arc(0, 0, s * .14, 0, Math.PI * 2, true); }
    else { c.roundRect(-s * .07, -s * .31, s * .14, s * .38, s * .04); c.roundRect(-s * .07, s * .14, s * .14, s * .14, s * .04); }
    c.closePath();
  }
  function tile(c, k, s, kind) {
    const m = s * .03, r = s * .16, w = kind === 'flash', box = (h, f) => { c.beginPath(); c.roundRect(-s / 2 + m, -s / 2 + m, s - 2 * m, s - 2 * m - h, r); c.fillStyle = f; c.fill(); };
    box(0, w ? '#d9dce6' : COL[k][1]); box(s * .07, w ? '#fff' : COL[k][0]);
    c.save(); c.translate(0, -s * .035); if (kind === 'face') { c.scale(1.22, 1.22); } symbol(c, k, s); c.fillStyle = w ? COL[k][0] : '#fff'; c.fill(); c.restore();
    if (kind === 'dim') box(0, 'rgba(16,23,38,.62)');
  }
  function build(u) {
    const px = Math.max(4, Math.round(u * dpr)), art = {};
    for (const kind of ['normal', 'flash', 'face', 'dim']) art[kind] = COL.map((_, k) => {
      if (!COL[k]) return null;
      const a = document.createElement('canvas'); a.width = a.height = px;
      const c = a.getContext('2d'); c.translate(px / 2, px / 2); tile(c, k, px, kind); return a;
    });
    return art;
  }
  function size(c, u) {
    c.width = u * E.W * dpr; c.height = Math.round(u * (E.H + TOP) * dpr); c.style.width = u * E.W + 'px'; c.style.height = c.height / dpr + 'px';
    return { c, x: c.getContext('2d'), u, art: build(u) };
  }
  function resize() {
    $('app').classList.toggle('nopad', !opt.pad);
    cv2.hidden = !o;
    const b = $('stage').getBoundingClientRect(), h = E.H + TOP; let u, v = 0;
    dpr = Math.min(3, devicePixelRatio || 1);
    const tall = Math.min(64, b.height / h);
    if (!o) u = Math.min(tall, b.width / E.W);
    else { // 幅があれば同じ大きさで並べ、なければ相手を小さく出す
      u = Math.min(tall, (b.width - 10) / (E.W * 2)); v = u;
      if (u < tall * .85) { u = Math.min(tall, (b.width - 10) / (E.W * 1.3)); v = u * .3; }
    }
    u = Math.max(12, Math.floor(u)); v = Math.max(6, Math.floor(v));
    view = [size(cv, u)]; if (o) { view.push(size(cv2, v)); cv2.style.marginTop = Math.max(0, (b.height - cv.height / dpr) / 2) + 'px'; }
    draw();
  }
  const yOf = (q, r, u) => u * E.H - (r + 1 + q.off) * u;
  const garb = ['#7d8fb8', '#53648c', '#8b8f99', '#5b5f69'];

  function drawBoard(q, V, mine) {
    const { c, x: cx, u, art } = V, w = u * E.W, h = c.height / dpr, C = E.conf(q);
    const sh = q.shake > 0 && !calm && mode === 'play' ? Math.sin(q.shake * 1.9) * u * .09 * Math.min(1, q.shake / 20) : 0;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.fillStyle = '#101726'; cx.fillRect(0, 0, w, h); cx.fillStyle = '#151e31'; for (let x = 1; x < E.W; x += 2) cx.fillRect(x * u, 0, u, h);
    const high = q.grid[E.H - 2].some(p => p);
    if (high) { cx.fillStyle = 'rgba(255,90,80,.16)'; cx.fillRect(0, 0, w, u * 2); }
    if (mode === 'pause' && mine) return; // 停止中は盤面を隠す
    cx.save(); cx.translate(0, sh);
    for (let r = -1; r < E.H + 1; r++) for (let x = 0; x < E.W; x++) {
      const p = r < 0 ? q.next[x] : q.grid[r][x]; if (!p) continue;
      let px = x * u, py = yOf(q, r, u), sx = 1, sy = 1;
      const el = p.s === E.MATCH ? p.T - p.t : -1, blink = el >= 0 && el < C.flash && (calm || Math.floor(el / 2) % 2 === 0), popped = el >= C.flash + C.face + p.n * C.pop;
      if (p.gb) {
        if (popped && p.yo === 0) { cx.drawImage(art.dim[p.nc], px, py, u, u); continue; }
        const L = p.xo === 0, Rt = p.xo === p.w - 1, T = p.yo === p.h - 1, B = p.yo === 0, m = u * .03, R = u * .16;
        cx.fillStyle = blink ? '#fff' : garb[p.m ? 3 : 1]; cx.beginPath(); cx.roundRect(px + (L ? m : 0), py + (T ? m : 0), u - (L ? m : 0) - (Rt ? m : 0), u - (T ? m : 0) - (B ? m : 0), [L && T ? R : 0, Rt && T ? R : 0, Rt && B ? R : 0, L && B ? R : 0]); cx.fill();
        if (!blink) { cx.fillStyle = garb[p.m ? 2 : 0]; const a = u * .1; cx.beginPath(); cx.roundRect(px + (L ? a : 0), py + (T ? a : 0), u - (L ? a : 0) - (Rt ? a : 0), u - (T ? a : 0) - (B ? u * .16 : 0), [L && T ? R * .7 : 0, Rt && T ? R * .7 : 0, Rt && B ? R * .7 : 0, L && B ? R * .7 : 0]); cx.fill(); }
        if (p.m && !blink) { cx.strokeStyle = garb[3]; cx.lineWidth = u * .1; cx.beginPath(); cx.moveTo(px + u * .3, py + u * .68); cx.lineTo(px + u * .7, py + u * .3); cx.stroke(); }
        continue;
      }
      let img = art[r < 0 ? 'dim' : 'normal'][p.c];
      if (p.s === E.SWAP) px += p.d * u * p.t / E.SWAP_T;
      if (el >= 0) { if (popped) continue; if (el < C.flash) { if (blink) img = art.flash[p.c]; } else img = art.face[p.c]; }
      if (p.land > 0 && !calm) { const k = Math.sin(p.land / E.LAND_T * Math.PI) * .14; sx = 1 + k * .5; sy = 1 - k; }
      else if (p.s === E.IDLE && r >= 0 && !calm && q.grid[E.H - 3][x]) { const k = Math.abs(Math.sin(q.tick / 8)) * .12; sy = 1 - k; sx = 1 + k * .4; } // 天井が近い列は弾む
      cx.drawImage(img, px + u * (1 - sx) / 2, py + u * (1 - sy), u * sx, u * sy);
      if (mine && drag && drag.id === p.id) { cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.beginPath(); cx.roundRect(px + 2, py + 2, u - 4, u - 4, u * .17); cx.stroke(); }
    }
    { // カーソル（横2枚ぶん）
      const z = calm ? 0 : (Math.floor(q.tick / 16) % 2) * u * .05, X = q.cx * u - z, Y = yOf(q, q.cy, u) - z, w2 = u * 2 + z * 2, h2 = u + z * 2, l = u * .3;
      const path = () => { cx.beginPath(); for (const [a, b, dx, dy] of [[X, Y, 1, 1], [X + w2, Y, -1, 1], [X, Y + h2, 1, -1], [X + w2, Y + h2, -1, -1]]) { cx.moveTo(a + dx * l, b); cx.lineTo(a, b); cx.lineTo(a, b + dy * l); } cx.moveTo(X + w2 / 2 - l * .6, Y); cx.lineTo(X + w2 / 2 + l * .6, Y); cx.moveTo(X + w2 / 2 - l * .6, Y + h2); cx.lineTo(X + w2 / 2 + l * .6, Y + h2); };
      cx.lineCap = cx.lineJoin = 'round'; cx.strokeStyle = '#101726'; cx.lineWidth = Math.max(2, u * .2); path(); cx.stroke(); cx.strokeStyle = '#fff'; cx.lineWidth = Math.max(1, u * .1); path(); cx.stroke();
    }
    cx.restore();
    const F = fx[mine ? 0 : 1];
    if (F) {
      for (const p of F.parts) { cx.globalAlpha = Math.max(0, p.l / p.L); cx.fillStyle = p.c; cx.fillRect(p.x * u, p.y * u, p.s * u, p.s * u); }
      cx.globalAlpha = 1;
      cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
      for (const t of F.texts) label(cx, t.s, t.x * u, t.y * u, u * .58, t.c, Math.min(1, t.l / 15), u);
    }
    if (q.inc.length) { // 降ってくるおじゃまの予告
      let X = u * .1; const k = u * .13; cx.globalAlpha = .95;
      for (const a of q.inc) { const hh = Math.min(5, a.h); for (let y = 0; y < hh; y++) { cx.fillStyle = garb[a.m ? 2 : 0]; cx.fillRect(X, u * .08 + y * k * 1.25, a.w * k, k); } if (a.h > 5) label(cx, '×' + a.h, X + a.w * k / 2, u * 1.05, u * .3, '#fff', 1, u); X += a.w * k + u * .14; if (X > w - u) break; }
      cx.globalAlpha = 1;
    }
    if (mine && q.stop > 0 && !q.count) label(cx, '停止 ' + Math.ceil(q.stop / 60), w - u * 1.05, u * .42, u * .42, '#8fe3ff', 1, u);
    if (mine && q.count > 0) label(cx, String(Math.ceil(q.count / 60)), w / 2, h * .36, u * 1.9, '#ffd27a', 1, u);
    if (mode === 'over' && q.result === 'top') { cx.fillStyle = 'rgba(16,23,38,.55)'; cx.fillRect(0, 0, w, h); }
  }
  function label(cx, s, x, y, px, col, a, u) {
    cx.globalAlpha = a; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round'; cx.font = `800 ${Math.round(px)}px "Hiragino Sans","Noto Sans JP",sans-serif`;
    cx.lineWidth = px * .26; cx.strokeStyle = '#101726'; cx.strokeText(s, x, y); cx.fillStyle = col; cx.fillText(s, x, y); cx.globalAlpha = 1;
  }
  function draw() { if (!view.length) return; drawBoard(g, view[0], true); if (o && view[1]) drawBoard(o, view[1], false); }

  /* ---- 進行 ---- */
  function events(q, i) {
    const F = fx[i], me = i === 0, to = i ? g : o; let landed = false;
    for (const e of q.ev) {
      if (e.e === 'attack') { if (to) E.send(to, { w: e.w, h: e.h, m: e.m }); }
      else if (e.e === 'row') { if (!me) AI.rowUp(ai); }
      else if (e.e === 'pop') {
        if (me) S.play('pop', e.n, e.chain);
        if (!calm && e.r < E.H) for (let k = 0; k < (me ? 5 : 2); k++) { const a = Math.random() * 6.3, v = .03 + Math.random() * .05; F.parts.push({ x: e.x + .45, y: E.H - e.r - q.off - .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .03, s: .08 + Math.random() * .1, c: e.c < 0 ? garb[0] : COL[e.c][0], l: 26, L: 26 }); }
      } else if (e.e === 'match') {
        if (me) S.play('match', e.n, e.chain);
        const x = Math.max(1.4, Math.min(E.W - 1.4, e.x + 1)), y = Math.max(1.2, E.H - e.r - 1 - q.off - .2);
        if (e.link) F.texts.push({ s: e.chain + '連鎖', x, y, c: '#ffd27a', l: 60 });
        if (e.n > 3) F.texts.push({ s: e.n + '枚', x, y: y + (e.link ? .7 : 0), c: '#fff', l: 60 });
      } else if (me) { if (e.e === 'land') landed = true; else if (e.e === 'thud') S.play('thud', e.n); else if (e.e === 'swap' || e.e === 'level' || e.e === 'count' || e.e === 'go') S.play(e.e); }
      else if (e.e === 'thud') S.play('thud', 1);
    }
    if (landed) S.play('land');
    q.ev.length = 0;
    for (const p of F.parts) { p.x += p.vx; p.y += p.vy; p.vy += .004; p.l--; }
    for (const t of F.texts) { t.y -= .012; t.l--; }
    F.parts = F.parts.filter(p => p.l > 0); F.texts = F.texts.filter(t => t.l > 0);
  }
  const DAS = 15, rep = k => keys[k] !== undefined && (keys[k] === 0 || (keys[k] > DAS && keys[k] % 2 === 0));
  function input() {
    const x = g.cx, y = g.cy;
    if (rep('ArrowLeft')) g.cx = Math.max(0, g.cx - 1);
    if (rep('ArrowRight')) g.cx = Math.min(E.W - 2, g.cx + 1);
    if (rep('ArrowUp')) g.cy = Math.min(E.H - 1, g.cy + 1);
    if (rep('ArrowDown')) g.cy = Math.max(0, g.cy - 1);
    if (x !== g.cx || y !== g.cy) S.play('move');
    for (const k in keys) keys[k]++;
    if (want > 0 && (E.swap(g, g.cy, g.cx) || --want === 0)) want = 0;
    if (!drag) return;
    const at = E.find(g, drag.id);
    if (!at) { drag = null; return; }
    const p = g.grid[at[0]][at[1]];
    if (p.s === E.HOVER || p.s === E.FALL || p.s === E.MATCH) { drag = null; return; }
    const t = Math.max(0, Math.min(E.W - 1, Math.floor(drag.x / view[0].u))), d = Math.sign(t - at[1]);
    if (d && E.swap(g, at[0], at[1] + (d < 0 ? -1 : 0))) { g.cy = at[0]; g.cx = at[1] + (d < 0 ? -1 : 0); }
  }
  function store() { save('game', { v: 2, g, o, ai }); }
  function tick() {
    input(); E.step(g, held || !!keys.Shift); events(g, 0);
    if (o) { E.step(o, AI.tick(o, ai)); events(o, 1); }
    const d = g.grid[E.H - 3].some(p => p);
    if (d !== danger) S.danger(danger = d);
    if (g.over || (o && o.over)) return finish();
    if (g.tick % 300 === 1) store();
  }
  const clock = t => { const s = Math.max(0, Math.floor(t / 60)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function hud() {
    $('score').textContent = g.score; $('level').textContent = g.speed;
    $('tl').textContent = g.mode === 'score' ? 'のこり' : 'タイム'; $('time').textContent = clock(g.mode === 'score' ? E.LIMIT_T - g.tick + 59 : g.tick);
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
    $('box').innerHTML = html; $('ov').hidden = false; $('ov').scrollTop = 0;
    for (const [id, f] of Object.entries(acts)) $(id).onclick = () => { S.unlock(); S.play('ui'); f(); };
    const m = $('box').querySelector('.main'); if (m && !touch) m.focus({ preventScroll: true });
  }
  const seg = (id, names, v) => `<div class="seg">${names.map((n, i) => `<button id="${id}${i}" aria-pressed="${i === v}">${n}</button>`).join('')}</div>`;
  const pick = (id, names, f) => Object.fromEntries(names.map((_, i) => [id + i, () => f(i)]));
  function reset() { drag = null; held = false; want = 0; for (const k in keys) delete keys[k]; for (const e of document.querySelectorAll('.on')) e.classList.remove('on'); }
  function begin(s) {
    g = s.g; o = s.o || null; ai = s.ai || null; g.ev = []; if (o) o.ev = [];
    reset(); fx = [{ parts: [], texts: [] }, { parts: [], texts: [] }]; acc = 0; danger = false; S.danger(false);
    mode = 'play'; $('ov').hidden = true; if (document.activeElement) document.activeElement.blur();
    if (!trapped) { trapped = true; history.pushState({ pp: 1 }, ''); }
    S.unlock(); S.music(true); resize(); store(); hud();
  }
  function fresh() {
    const seed = (Date.now() ^ (Math.random() * 1e9)) | 0, vs = opt.mode === 'vs', c = { mode: opt.mode, diff: vs ? opt.cpu : opt.diff, speed: opt.mode === 'endless' ? opt.speed : 1, seed };
    begin({ g: E.create(c), o: vs ? E.create(c) : null, ai: vs ? AI.create(opt.cpu) : null });
  }
  const recKey = () => g.mode + g.diff;
  function title() {
    mode = 'title'; S.music(false); reset();
    if (trapped) { trapped = false; history.back(); }
    let s = load('game', null); if (s && !(s.v === 2 && s.g && !s.g.over)) { save('game', null); s = null; }
    show(`<h1>パネルパズル（仮）</h1>${s ? `<button class="main" id="cont">続きから（${MODE[s.g.mode]}）</button>` : ''}<button id="m0" ${s ? '' : 'class="main"'}>エンドレス</button><button id="m1">スコアアタック（2分）</button><button id="m2">コンピューターと対戦</button><button id="how">遊び方</button><button id="set">設定</button><a class="link" href="../himori/">ゲーム一覧へ戻る</a>`,
      Object.assign({ m0: () => setup('endless'), m1: () => setup('score'), m2: () => setup('vs'), how: () => help(title), set: () => settings(title) }, s ? { cont: () => begin(s) } : {}));
  }
  function setup(m) {
    setOpt({ mode: m }); const vs = m === 'vs', names = vs ? CPU : DIFF, r = rec[m + (vs ? opt.cpu : opt.diff)];
    const sp = n => { setOpt({ speed: Math.max(1, Math.min(99, opt.speed + n)) }); setup(m); };
    show(`<h2>${MODE[m]}</h2><p class="lb">${vs ? '相手の強さ' : '難しさ'}</p>${seg('d', names, vs ? opt.cpu : opt.diff)}${m === 'endless' ? `<p class="lb">始めのスピード</p><div class="step"><button id="s0">−10</button><button id="s1">−1</button><b>${opt.speed}</b><button id="s2">＋1</button><button id="s3">＋10</button></div>` : ''}<p>${vs ? (r ? `${r.win || 0}勝 ${r.lose || 0}敗` : 'まだ対戦していません') : r ? `ベスト ${r.score} 点／最大 ${r.chain} 連鎖` : 'まだ記録がありません'}</p><button class="main" id="go">始める</button><button id="bk">戻る</button>`,
      Object.assign(pick('d', names, i => { setOpt(vs ? { cpu: i } : { diff: i }); setup(m); }), { go: fresh, bk: title }, m === 'endless' ? { s0: () => sp(-10), s1: () => sp(-1), s2: () => sp(1), s3: () => sp(10) } : {}));
  }
  function settings(back) {
    show(`<h2>設定</h2><p class="lb">音</p>${seg('a', ['オン', 'オフ'], opt.sound ? 0 : 1)}<p class="lb">十字キーとボタン</p>${seg('p', ['出す', '隠す'], opt.pad ? 0 : 1)}<p>隠すと盤面が大きくなり、パネルをなぞって動かします。</p><button class="main" id="bk">戻る</button>`,
      Object.assign(pick('a', [0, 1], i => { setOpt({ sound: !i }); S.set(opt.sound); settings(back); }), pick('p', [0, 1], i => { setOpt({ pad: !i }); resize(); settings(back); }), { bk: back }));
  }
  function help(back) {
    show(`<h2>遊び方</h2><ul><li>白い枠の中の2枚を、左右に入れ替えます</li><li>同じ絵柄が縦か横に3枚以上並ぶと消えます</li><li>消えたあとに落ちたパネルがまたそろうと連鎖です。消えている間も、ほかのパネルを動かせます</li><li>4枚以上の同時消しと連鎖のあとは、せり上がりがしばらく止まります</li><li>一番上に届いたまま上がろうとすると終了です</li><li>対戦では、同時消しと連鎖でおじゃまパネルを送ります。「！」を3枚消すと鉄のおじゃまです。おじゃまは、接したパネルを消すと下の段から普通のパネルに変わります</li></ul><p>画面：十字キーで枠を動かし、「入れ替え」を押します。盤面のパネルを横になぞっても動きます</p><p>キーボード：矢印、スペースかZで入れ替え、Shift でせり上げ、P で一時停止</p><button class="main" id="bk">戻る</button>`, { bk: back });
  }
  function pause() {
    if (mode !== 'play') return;
    mode = 'pause'; reset(); S.music(false); store(); draw(); paused();
  }
  function resume() { mode = 'play'; $('ov').hidden = true; if (document.activeElement) document.activeElement.blur(); S.unlock(); S.music(true); resize(); }
  function paused() {
    show(`<h2>一時停止</h2><button class="main" id="res">再開する</button><button id="how">遊び方</button><button id="set">設定</button><button id="ttl">タイトルへ（続きは残ります）</button>`,
      { res: resume, how: () => help(paused), set: () => settings(paused), ttl: title });
  }
  function finish() {
    const win = o && o.over && !g.over, k = recKey(), old = rec[k] || {}; let head;
    mode = 'over'; reset(); S.music(false); S.play(win || g.result === 'time' ? 'win' : 'over'); save('game', null); hud(); draw();
    if (o) { rec[k] = { win: (old.win || 0) + (win ? 1 : 0), lose: (old.lose || 0) + (win ? 0 : 1) }; head = win ? 'あなたの勝ち' : 'あなたの負け'; }
    else { head = g.score > (old.score || 0) ? 'ベスト更新' : g.result === 'time' ? '時間です' : 'ゲーム終了'; rec[k] = { score: Math.max(old.score || 0, g.score), chain: Math.max(old.chain || 1, g.maxChain) }; }
    save('rec', rec);
    setTimeout(() => { if (mode === 'over') show(`<h2>${head}</h2><table>${o ? `<tr><td>通算（${CPU[g.diff]}）</td><td>${rec[k].win}勝 ${rec[k].lose}敗</td></tr>` : `<tr><td>スコア</td><td>${g.score}</td></tr><tr><td>ベスト（${DIFF[g.diff]}）</td><td>${rec[k].score}</td></tr>`}<tr><td>最大連鎖</td><td>${g.maxChain}</td></tr><tr><td>最大同時消し</td><td>${g.maxCombo}枚</td></tr><tr><td>時間</td><td>${clock(g.tick)}</td></tr></table><button class="main" id="again">もう一度</button><button id="ttl">タイトルへ</button>`, { again: fresh, ttl: title }); }, 900);
  }

  /* ---- 入力 ---- */
  let tt = 0; const toast = s => { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2200); };
  addEventListener('popstate', () => { // 遊んでいる間に「戻る」が起きても、ゲームを抜けない
    if (!trapped) return;
    if (mode === 'play') { history.pushState({ pp: 1 }, ''); toast('やめるときは、右上の一時停止を押してください'); }
    else { trapped = false; title(); }
  });
  const local = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.addEventListener('pointerdown', e => {
    if (mode !== 'play' || drag) return;
    e.preventDefault(); S.unlock();
    const [x, y] = local(e), u = view[0].u, r = Math.floor((u * E.H - y) / u - g.off), c = Math.floor(x / u);
    if (r < 0 || r >= E.H || c < 0 || c >= E.W) return;
    g.cy = r; g.cx = Math.max(0, Math.min(E.W - 2, x / u - c < .5 ? c - 1 : c));
    const p = g.grid[r][c];
    if (p && !p.gb && (p.s === E.IDLE || p.s === E.SWAP)) { drag = { id: p.id, x, pid: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} }
  });
  cv.addEventListener('pointermove', e => { if (drag && drag.pid === e.pointerId) drag.x = local(e)[0]; });
  const up = e => { if (drag && drag.pid === e.pointerId) { if (e.type === 'pointerup' && mode === 'play') { drag.x = local(e)[0]; input(); } drag = null; } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

  const pad = $('dpad'), arms = [...pad.querySelectorAll('[data-d]')]; let pid = null, dir = null;
  const steer = d => { if (d === dir) return; if (dir) delete keys[dir]; dir = d; if (d) keys[d] = 0; for (const a of arms) a.classList.toggle('on', a.dataset.d === d); };
  const aim = e => { const b = pad.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2; steer(Math.hypot(x, y) < 12 ? dir : Math.abs(x) > Math.abs(y) ? (x > 0 ? 'ArrowRight' : 'ArrowLeft') : y > 0 ? 'ArrowDown' : 'ArrowUp'); };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); if (mode !== 'play' || pid !== null) return; S.unlock(); pid = e.pointerId; dir = null; try { pad.setPointerCapture(pid); } catch (_) {} aim(e); });
  pad.addEventListener('pointermove', e => { if (e.pointerId === pid) aim(e); });
  for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, e => { if (e.pointerId !== pid) return; pid = null; const d = dir; if (d && keys[d] === 0) setTimeout(() => { if (dir !== d) delete keys[d]; }, 34); else if (d) delete keys[d]; dir = null; for (const a of arms) a.classList.remove('on'); });
  const btn = (id, down, off) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); if (mode !== 'play') return; S.unlock(); try { b.setPointerCapture(e.pointerId); } catch (_) {} b.classList.add('on'); down(); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { b.classList.remove('on'); off && off(); }); };
  btn('sw', () => { want = 5; }); btn('raise', () => { held = true; }, () => { setTimeout(() => { held = false; }, 34); });
  $('pause').onclick = pause;
  addEventListener('keydown', e => {
    if (e.repeat && mode === 'play') { if (/^(Arrow| $)/.test(e.key)) e.preventDefault(); return; }
    if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') { if (mode === 'play') pause(); else if (mode === 'pause' && $('res')) resume(); return; }
    if (mode !== 'play') return;
    if (/^(Arrow|Shift$)/.test(e.key)) { e.preventDefault(); S.unlock(); keys[e.key] = 0; }
    else if (/^( |z|x)$/i.test(e.key)) { e.preventDefault(); S.unlock(); want = 5; }
  });
  addEventListener('keyup', e => { const k = e.key; if (keys[k] === 0) setTimeout(() => { if (keys[k] !== undefined) delete keys[k]; }, 34); else delete keys[k]; });
  addEventListener('blur', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('touchmove', e => { if (e.cancelable && !e.target.closest('.ov')) e.preventDefault(); }, { passive: false });
  addEventListener('resize', resize);

  fx = [{ parts: [], texts: [] }, { parts: [], texts: [] }];
  resize(); hud(); title(); requestAnimationFrame(frame);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
  window.__pp = { get g() { return g; }, get o() { return o; }, get mode() { return mode; }, get u() { return view[0].u; }, yOf: r => yOf(g, r, view[0].u), tile };
})();
