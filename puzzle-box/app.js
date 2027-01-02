(function () {
  'use strict';
  const D = window.Drop, G2 = window.Slide, CPU = window.Cpu, S = window.Sound, A = window.Art, K = window.Stages, VER = window.VER || { v: '-', t: '-' }, $ = id => document.getElementById(id);
  const cv = $('cv'), cv2 = $('cv2'), fxc = $('fx'), KEY = 'puzzle-box.';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches;
  const SPEED = ['ゆっくり', 'ふつう', 'はやい'], POWER = ['よわい', 'ふつう', 'つよい'], FONT = '"Hiragino Sans","Noto Sans JP",sans-serif';
  const GAME = { bud: { name: 'つぼみパズル', E: D, song: 'bud', theme: 0, a: '回す', b: '逆に回す', st: K.BUD }, glass: { name: 'いろガラス', E: G2, song: 'glass', theme: 3, a: 'つかむ', b: 'はやく', st: K.GLASS } };
  const load = (k, d) => { try { const v = localStorage.getItem(KEY + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const save = (k, v) => { try { v === null ? localStorage.removeItem(KEY + k) : localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { /* 保存できない環境でも遊べる */ } };
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};

  let kind = 'bud', g = D.create({ count: 0 }), o = null, ai = null, ses = { game: 'bud', kind: 'stage', n: 0 }, mode = 'title', fx = [], view = null, view2 = null, dpr = 1, sharp = 3;
  let rec = obj(load('rec', {})), prog = obj(load('prog', {})), opt = Object.assign({ snd: 2, pad: touch, hand: 0, big: 1, speed: 0, cpu: 0, lad: 0, ghost: 0 }, obj(load('opt', {})));
  for (const [k, lo, hi, d] of [['snd', 0, 2, 2], ['hand', 0, 1, 0], ['big', 0, 2, 1], ['speed', 0, 2, 0], ['cpu', 0, 2, 0], ['lad', 0, 2, 0], ['ghost', 0, 1, 0]]) if (!(Number.isInteger(opt[k]) && opt[k] >= lo && opt[k] <= hi)) opt[k] = d; // 壊れた値で動かなくならないように
  for (const k of ['bud', 'glass']) { const p = prog[k] = Object.assign({ stage: 0, ladder: {}, won: {} }, obj(prog[k])); if (!(Number.isInteger(p.stage) && p.stage >= 0 && p.stage <= 30)) p.stage = 0; p.ladder = obj(p.ladder); p.won = obj(p.won); rec[k] = obj(rec[k]); }
  let drag = null, last = 0, acc = 0, danger = false, demo = null, dead = 0, orbs = [], sparks = [], banner = null, back = null, fresh = false;
  const player = () => ({ q: [], keys: {}, hold: false, held: false, wait: false }), pl = [player(), player()];
  S.set(opt.snd);
  const setOpt = p => { Object.assign(opt, p); save('opt', opt); }, E = () => GAME[kind].E, duel = () => kind === 'glass' && g.mode === 'duel', H = () => kind === 'bud' ? D.H : duel() ? 6.2 : G2.H, foot = () => kind === 'glass' && !duel() ? .95 : 0; let W = 8;
  const newFx = () => [0, 1].map(() => ({ parts: [], texts: [], rings: [] }));

  /* ---- 大きさ ---- */
  function size(c, u, wide, oy) {
    const cw = Math.round(u * wide * dpr), ch = Math.round(u * (H() + foot() + oy) * dpr); if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; } // 同じ大きさなら作り直さない（iPhone の描画メモリを使い切らないため）
    c.style.width = u * wide + 'px'; c.style.height = c.height / dpr + 'px'; return { c, x: c.getContext('2d'), u, wide, oy, art: A.build(kind, Math.max(4, Math.round(u * dpr))) };
  }
  function resize() {
    const cl = $('app').classList; cl.toggle('nopad', !opt.pad); cl.toggle('left', opt.hand === 1); cl.toggle('small', opt.big === 0); cl.toggle('large', opt.big === 2); cl.toggle('demo', !!demo);
    $('sw').textContent = GAME[kind].a; $('raise').textContent = GAME[kind].b; $('raise').style.visibility = duel() ? 'hidden' : '';
    const b = $('stage').getBoundingClientRect(), bw = b.width - 6, bh = b.height - 6, h = (W = duel() ? 5 : 8, H() + foot()), side = kind === 'bud' ? 2.9 : 0; dpr = Math.max(1, Math.min(sharp, devicePixelRatio || 1));
    const tall = Math.min(64, bh / h); let u = Math.min(tall, bw / (W + side)), two = false, sd = side, oy = 0;
    if (o) { const v = Math.min(tall, (bw - 16) / ((W + side) * 2)); if (v >= tall * .8) { u = v; two = true; } else if (duel()) { oy = 2.9; u = Math.min(64, bh / (h + oy), bw / W); } else { sd = 2.9; u = Math.min(tall, bw / (W + sd)); } }
    u = Math.max(10, Math.floor(u)); cv2.hidden = !two; view = size(cv, u, W + sd, oy); view.side = sd; view.mini = o && !two; view2 = two ? size(cv2, u, W + side, 0) : null; if (view2) view2.side = side; else if (cv2.width > 1) cv2.width = cv2.height = 1;
    view.small = view.mini ? A.build(kind, Math.max(4, Math.round(u * (oy ? .42 : .33) * dpr))) : null;
    const fw = Math.round(innerWidth * Math.min(2, dpr)), fh = Math.round(innerHeight * Math.min(2, dpr)); if (fxc.width !== fw || fxc.height !== fh) { fxc.width = fw; fxc.height = fh; } else fxc.dirty = true;
    draw();
  }

  /* ---- 盤面 ---- */
  function label(cx, s, x, y, px, col, a, al) {
    cx.globalAlpha = a === undefined ? 1 : a; cx.textAlign = al || 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round'; cx.font = `800 ${Math.round(px)}px ${FONT}`;
    cx.lineWidth = px * .26; cx.strokeStyle = '#0d1424'; cx.strokeText(s, x, y); cx.fillStyle = col; cx.fillText(s, x, y); cx.globalAlpha = 1;
  }
  function card(cx, t, u) { // 連鎖・まとめ消しの札
    const age = t.L - t.l, k = calm ? 1 : age < 5 ? .5 + age * .16 : age < 9 ? 1.3 - (age - 5) * .075 : 1, px = u * .62;
    cx.save(); cx.globalAlpha = Math.min(1, t.l / 12); cx.font = `800 ${Math.round(px)}px ${FONT}`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; const w = cx.measureText(t.s).width + u * .5, h = u * .9, X = Math.max(w / 2 + 2, Math.min(W * u - w / 2 - 2, t.x * u));
    cx.translate(X, t.y * u); cx.scale(k, k); cx.beginPath(); cx.roundRect(-w / 2, -h / 2, w, h, u * .24); cx.fillStyle = '#0d1424'; cx.fill(); cx.beginPath(); cx.roundRect(-w / 2 + u * .06, -h / 2 + u * .06, w - u * .12, h - u * .12, u * .2); cx.fillStyle = t.c; cx.fill(); cx.fillStyle = '#1b1430'; cx.fillText(t.s, 0, px * .05); cx.restore();
  }
  const HEAT = ['#fff', '#fff', '#ffe08a', '#ffb870', '#ff9a8c', '#f5a3ff'];
  function clasp(cx, x, y, u, vert) { // 2つ組をつなぐ金具
    const a = u * .3, b = u * .24; cx.fillStyle = '#6b4a16'; cx.beginPath(); cx.roundRect(x - (vert ? b : a) / 2 - u * .03, y - (vert ? a : b) / 2 - u * .03, (vert ? b : a) + u * .06, (vert ? a : b) + u * .06, u * .09); cx.fill(); cx.fillStyle = '#f2cf7a'; cx.beginPath(); cx.roundRect(x - (vert ? b : a) / 2, y - (vert ? a : b) / 2, vert ? b : a, vert ? a : b, u * .07); cx.fill();
  }
  const lost = q => mode === 'over' && q.result === 'top';
  function paintBud(cx, q, X, Y, u, art, mini) {
    const R = D.H, yy = r => Y + (R - 1 - r) * u; cx.fillStyle = '#0d2022'; cx.fillRect(X, Y, W * u, R * u); cx.fillStyle = '#123031'; for (let x = 1; x < W; x += 2) cx.fillRect(X + x * u, Y, u, R * u);
    if (!mini) { const e = cx.createLinearGradient(0, Y + (R - 1.2) * u, 0, Y + R * u); e.addColorStop(0, 'rgba(92,58,32,0)'); e.addColorStop(1, 'rgba(122,78,42,.55)'); cx.fillStyle = e; cx.fillRect(X, Y + (R - 1.2) * u, W * u, 1.2 * u); }
    if (q.grid[R - 3].some(p => p)) { cx.fillStyle = `rgba(255,90,70,${calm || mini ? .2 : .14 + Math.sin(q.tick / 8) * .07})`; cx.fillRect(X, Y, W * u, u * 3); }
    const hot = q.st === 'clear' ? new Set(q.hit.map(([r, x]) => r * W + x)) : null, el = D.CLEAR_T - q.t;
    for (let r = 0; r < R; r++) for (let x = 0; x < W; x++) {
      const p = q.grid[r][x]; if (!p) continue; const px = X + x * u, py = yy(r); let img = p.b ? art.bud[p.c] : art.bead[p.c], k = 1, ro = 0;
      if (hot && hot.has(r * W + x)) { if (el < 9) { if (calm || Math.floor(el / 2) % 2 === 0) img = p.b ? art.budHot[p.c] : art.beadHot[p.c]; } else if (p.b) { img = art.flower[p.c]; k = calm ? 1 : Math.min(1.25, .6 + (el - 9) * .07); ro = calm ? 0 : (el - 9) * .05; } else k = Math.max(.1, 1 - (el - 9) * .055); }
      else if (p.b && !mini && !calm) ro = Math.sin(q.tick / 26 + x * 1.3 + r) * .05;
      if (lost(q) && r < dead / 2) cx.globalAlpha = .35;
      if (k !== 1 || ro) { cx.save(); cx.translate(px + u / 2, py + u / 2); cx.rotate(ro); cx.drawImage(img, -u * k / 2, -u * k / 2, u * k, u * k); cx.restore(); } else cx.drawImage(img, px, py, u, u);
      if (p.s && !(hot && hot.has(r * W + x))) { const t = calm ? .5 : (Math.sin(q.tick / 9) + 1) / 2; cx.strokeStyle = '#fff6c8'; cx.globalAlpha = .55 + t * .45; cx.lineWidth = Math.max(1.5, u * .09); cx.beginPath(); cx.arc(px + u / 2, py + u / 2, u * (.44 + t * .06), 0, 7); cx.stroke(); }
      cx.globalAlpha = 1;
    }
    for (let r = 0; r < R; r++) for (let x = 0; x < W; x++) { const p = q.grid[r][x]; if (!p || !p.l || (hot && hot.has(r * W + x))) continue; if (p.l === 'r') clasp(cx, X + (x + 1) * u, yy(r) + u / 2, u); else if (p.l === 'u') clasp(cx, X + (x + .5) * u, yy(r), u, true); }
    if (q.cur && q.st === 'fall') {
      if (!mini && opt.ghost) for (const [x, y, c] of D.ghost(q)) if (y < R) { cx.strokeStyle = A.BUD[c][0]; cx.globalAlpha = .55; cx.lineWidth = Math.max(1.5, u * .07); cx.beginPath(); cx.roundRect(X + x * u + u * .16, yy(y) + u * .16, u * .68, u * .68, u * .18); cx.stroke(); cx.globalAlpha = 1; }
      const L = D.cells(q.cur); for (const [x, y, c] of L) if (y < R) cx.drawImage(art.bead[c], X + x * u, yy(y), u, u);
      const [[x0, y0, , l0]] = L; if (l0 === 'r' || l0 === 'l') clasp(cx, X + (x0 + (l0 === 'r' ? 1 : 0)) * u, yy(y0) + u / 2, u); else { const t = Math.max(L[0][1], L[1][1]); if (t < R) clasp(cx, X + (x0 + .5) * u, yy(t) + u, u, true); }
    }
    if (q.mode === 'last' && q.up > 0) { const k = q.up / q.every; cx.fillStyle = 'rgba(0,0,0,.45)'; cx.fillRect(X, Y + R * u - u * .16, W * u, u * .16); cx.fillStyle = k < .2 ? '#ff9a8c' : '#a9e6b4'; cx.fillRect(X, Y + R * u - u * .16, W * u * (1 - k), u * .16); }
    if (q.inc.length) { let i = 0; for (const c of q.inc) { cx.drawImage(art.bead[c], X + u * (.1 + i * .62), Y + u * .08, u * .6, u * .6); i++; } }
  }
  function paintGlass(cx, q, X, Y, u, art, mini, P) {
    const vs = q.mode === 'duel', MR = vs ? 5 : G2.H, MC = vs ? 5 : G2.W; if (vs) { bars(cx, q, X, Y, u); Y += 1.2 * u; } const yy = r => Y + (MR - 1 - r) * u, lim = !vs && (q.R >= MR - 2 || q.C >= MC - 2);
    cx.save(); cx.beginPath(); cx.rect(X, Y, MC * u, MR * u); cx.clip(); cx.fillStyle = '#0c0f22'; cx.fillRect(X, Y, MC * u, MR * u);
    cx.strokeStyle = 'rgba(190,200,255,.09)'; cx.lineWidth = 1; cx.beginPath(); for (let i = 1; i < MC; i++) { cx.moveTo(X + i * u, Y); cx.lineTo(X + i * u, Y + MR * u); } for (let i = 1; i < MR; i++) { cx.moveTo(X, Y + i * u); cx.lineTo(X + MC * u, Y + i * u); } cx.stroke();
    if (lim) { cx.fillStyle = `rgba(255,90,70,${calm || mini ? .2 : .15 + Math.sin(q.tick / 8) * .08})`; if (q.R >= MR - 2) cx.fillRect(X, Y, MC * u, u); if (q.C >= MC - 2) cx.fillRect(X + (MC - 1) * u, Y, u, MR * u); }
    for (const n of q.inc) { // 近づいてくる段と列
      if (n.top) for (let x = 0; x < q.C; x++) cx.drawImage(art.dim[n.p[x].k], X + x * u, Y + (MR - 1 - n.d) * u, u, u); else for (let r = 0; r < q.R; r++) cx.drawImage(art.dim[n.p[r].k], X + n.d * u, yy(r), u, u);
      const t = (q.tick / 40) % 1; cx.fillStyle = n.fast ? '#ff9a8c' : '#fff'; cx.globalAlpha = calm ? .7 : .9 - t * .6; const gap = n.top ? n.d - q.R : n.d - q.C;
      if (!mini && gap > .7) for (let i = 0; i < (n.top ? q.C : q.R); i++) { cx.beginPath(); if (n.top) { const ax = X + (i + .5) * u, ay = Y + (MR - n.d + .12 + t * .2) * u; cx.moveTo(ax - u * .13, ay); cx.lineTo(ax + u * .13, ay); cx.lineTo(ax, ay + u * .16); } else { const ax = X + (n.d - .12 - t * .2) * u, ay = yy(i) + u / 2; cx.moveTo(ax, ay - u * .13); cx.lineTo(ax, ay + u * .13); cx.lineTo(ax - u * .16, ay); } cx.fill(); } cx.globalAlpha = 1;
    }
    const el = G2.CLEAR_T - q.t, rs = new Set(), cs = new Set(); if (q.st === 'clear') for (const [k, i] of q.hit) (k === 'r' ? rs : cs).add(i);
    cx.save(); cx.beginPath(); cx.rect(X, yy(q.R - 1), q.C * u, q.R * u); cx.clip();
    const T = q.turn, f = T ? T.d * T.t / G2.TURN_T : 0;
    for (let r = 0; r < q.R; r++) for (let x = 0; x < q.C; x++) {
      const p = q.a[r][x]; let px = X + x * u, py = yy(r), img = art.pane[p.k], k = 1; const h = rs.has(r) || cs.has(x);
      if (h) { if (el < 12) { if (calm || Math.floor(el / 2) % 2 === 0) img = art.hot[p.k]; } else { img = art.hot[p.k]; k = Math.max(.02, 1 - (el - 12) / 14); } }
      if (T && T.axis === 'r' && T.i === r) { px -= f * u; cx.drawImage(img, px + (f > 0 ? q.C : -q.C) * u, py, u, u); } else if (T && T.axis === 'c' && T.i === x) { py += f * u; cx.drawImage(img, px, py - (f > 0 ? q.R : -q.R) * u, u, u); }
      if (lost(q) && r < dead / 3) cx.globalAlpha = .35; cx.globalAlpha *= h ? k : 1; cx.drawImage(img, px + u * (1 - k) / 2 * (calm ? 0 : 1), py + u * (1 - k) / 2 * (calm ? 0 : 1), calm ? u : u * k, calm ? u : u * k); cx.globalAlpha = 1;
    }
    cx.restore(); cx.strokeStyle = A.THEMES[Math.max(0, A.theme)][2]; cx.globalAlpha = .9; cx.lineWidth = Math.max(1.5, u * .07); if (q.R) cx.strokeRect(X + 1, yy(q.R - 1), q.C * u, q.R * u - 1); cx.globalAlpha = 1;
    if (vs && q.fog > 0) { const k = Math.min(1, q.fog / 30, (G2.FOG_T - q.fog) / 15); cx.globalAlpha = Math.max(0, k); cx.fillStyle = '#aebbd8'; cx.beginPath(); cx.roundRect(X + u, Y + u, 3 * u, 3 * u, u * .3); cx.fill(); cx.fillStyle = '#c9d4ea'; for (let i = 0; i < 5; i++) { cx.beginPath(); cx.ellipse(X + u * (1.5 + (i * 1.3) % 2.1), Y + u * (1.5 + (i * .9) % 2), u * .5, u * .3, i, 0, 7); cx.fill(); } cx.globalAlpha = 1; }
    if (q.R && q.st !== 'count' && mode !== 'over' && !(mini)) { // カーソル
      const hold = P && P.hold, z = calm || hold ? 0 : (Math.floor(performance.now() / 270) % 2) * u * .05, cxx = X + q.cx * u - (T && T.axis === 'r' ? f * u : 0), cyy = yy(q.cy) + (T && T.axis === 'c' ? f * u : 0), l = u * .3;
      if (hold) { cx.fillStyle = 'rgba(255,255,255,.2)'; cx.fillRect(X, yy(q.cy), q.C * u, u); cx.fillRect(X + q.cx * u, yy(q.R - 1), u, q.R * u); }
      const a = cxx - z, b = cyy - z, w = u + z * 2, path = () => { cx.beginPath(); for (const [e, h, dx, dy] of [[a, b, 1, 1], [a + w, b, -1, 1], [a, b + w, 1, -1], [a + w, b + w, -1, -1]]) { cx.moveTo(e + dx * l, h); cx.lineTo(e, h); cx.lineTo(e, h + dy * l); } };
      cx.lineCap = cx.lineJoin = 'round'; cx.strokeStyle = '#0d1424'; cx.lineWidth = u * .2; path(); cx.stroke(); cx.strokeStyle = hold ? '#ffe08a' : '#fff'; cx.lineWidth = u * .11; path(); cx.stroke();
    }
    cx.restore();
  }
  const TRICK1 = ['#aebbd8', '#ffb3df', '#ffb870'];
  function bars(cx, q, X, Y, u) { // 対戦の板の上：消した列の数、残り時間、次に届けるしかけ
    const w = W * u, k = Math.max(0, q.life / q.lifeMax), t = Math.floor(q.slot / 120) % 3; cx.fillStyle = '#141a33'; cx.fillRect(X, Y, w, u * 1.2);
    cx.fillStyle = '#39456e'; cx.fillRect(X + u * .15, Y + u * .86, w - u * .3, u * .22); cx.fillStyle = k < .3 ? '#ff7a6b' : '#9fe4f2'; cx.fillRect(X + u * .15, Y + u * .86, (w - u * .3) * k, u * .22);
    cx.textBaseline = 'middle'; cx.textAlign = 'left'; cx.fillStyle = '#fff'; cx.font = `800 ${Math.round(u * .5)}px ${FONT}`; cx.fillText(`${Math.min(G2.GOAL, q.cleared)}/${G2.GOAL}`, X + u * .18, Y + u * .46);
    cx.fillStyle = TRICK1[t]; cx.beginPath(); cx.roundRect(X + w - u * 2.55, Y + u * .14, u * 2.4, u * .62, u * .14); cx.fill(); cx.fillStyle = '#1b1430'; cx.textAlign = 'center'; cx.font = `700 ${Math.round(u * .34)}px ${FONT}`; cx.fillText(G2.TRICK[t], X + w - u * 1.35, Y + u * .47);
  }
  function gauge(cx, q, Y, u, art) { // 1人用の板の下：種類ごとのゲージ。たまると虹のガラスが届く
    const n = q.kinds, w = 8 * u / (n + 1), z = Math.min(u * .62, w * .5); for (let i = 0; i < n; i++) { const X = i * w + u * .12; cx.drawImage(art.pane[i], X, Y + u * .18, z, z); for (let j = 0; j < G2.FULL; j++) { cx.fillStyle = j < q.got[i] ? A.GLASS[i][0] : 'rgba(255,255,255,.16)'; cx.fillRect(X + z + u * .07, Y + u * .18 + z - (j + 1) * z / G2.FULL + 1, u * .2, z / G2.FULL - 2); } }
    const X = n * w + u * .12; cx.globalAlpha = q.bonus ? 1 : .3; cx.drawImage(art.pane[9], X, Y + u * .18, z, z); cx.globalAlpha = 1; if (q.bonus) { cx.fillStyle = '#fff'; cx.font = `800 ${Math.round(u * .42)}px ${FONT}`; cx.textAlign = 'left'; cx.textBaseline = 'middle'; cx.fillText('×' + q.bonus, X + z + 2, Y + u * .5); }
  }
  const paint1 = (cx, q, X, Y, u, art, mini, P) => (kind === 'bud' ? paintBud : paintGlass)(cx, q, X, Y, u, art, mini, P);
  function drawBoard(q, V, i) {
    const { c, x: cx, u, art } = V, w = W * u, h = H() * u, F = fx[i]; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.fillStyle = '#0d1424'; cx.fillRect(0, 0, c.width, c.height);
    if (mode === 'pause') return; // 停止中は盤面を隠す
    const sh = calm ? 0 : F && F.shake > 0 ? Math.sin(F.shake * 1.9) * u * .1 * Math.min(1, F.shake / 10) : lost(q) && dead < 24 ? Math.sin(dead * 2.2) * u * .08 : 0;
    if (V.oy && o) { const m = u * .42, X = u * .15, n = V.small; cx.save(); cx.beginPath(); cx.rect(X, u * .12, W * m, H() * m); cx.clip(); paint1(cx, o, X, u * .12, m, n, true); cx.restore(); V.om = [X + W * m / 2, H() * m * .6]; cx.fillStyle = '#d5dcec'; cx.textAlign = 'left'; cx.textBaseline = 'middle'; cx.font = `700 ${Math.round(u * .38)}px ${FONT}`; cx.fillText('相手', X + W * m + u * .3, u * .55); cx.fillStyle = '#fff'; cx.font = `800 ${Math.round(u * .8)}px ${FONT}`; cx.fillText(Math.min(G2.GOAL, o.cleared), X + W * m + u * .3, u * 1.35); cx.fillStyle = '#d5dcec'; cx.font = `600 ${Math.round(u * .34)}px ${FONT}`; cx.fillText(`${G2.GOAL}列で勝ち`, X + W * m + u * .3, u * 2.15); cx.translate(0, V.oy * u); }
    cx.save(); cx.beginPath(); cx.rect(0, 0, w, h); cx.clip(); paint1(cx, q, 0, sh, u, art, false, pl[i]); cx.restore(); if (foot()) gauge(cx, q, h, u, art);
    if (F) {
      for (const p of F.rings) { const k = 1 - p.l / p.L; cx.globalAlpha = (1 - k) * .8; cx.strokeStyle = p.c; cx.lineWidth = u * .1 * (1 - k) + 1; cx.beginPath(); cx.arc(p.x * u, p.y * u, u * (.3 + k * .9), 0, 7); cx.stroke(); }
      for (const p of F.parts) { const s = p.s * u * (.4 + .6 * p.l / p.L); cx.globalAlpha = Math.min(1, p.l / p.L * 1.6); cx.fillStyle = p.c; cx.save(); cx.translate(p.x * u, p.y * u); cx.rotate(p.l * .15 + p.x); cx.beginPath(); if (kind === 'bud') cx.ellipse(0, 0, s * .5, s, 0, 0, 7); else { cx.moveTo(0, -s); cx.lineTo(s * .8, s * .5); cx.lineTo(-s * .6, s * .7); } cx.fill(); cx.restore(); }
      cx.globalAlpha = 1; for (const t of F.texts) card(cx, t, u);
    }
    if (V.side) { // 横の欄：次の組、残りの数、相手の盤面
      const X = w + u * .25, C = X + u * 1.3; cx.fillStyle = 'rgba(255,255,255,.05)'; cx.fillRect(w, 0, u * V.side, c.height / dpr); let y = u * .3;
      if (kind === 'bud') {
        cx.fillStyle = '#d5e5e0'; cx.font = `700 ${Math.max(11, Math.round(u * .5))}px ${FONT}`; cx.textAlign = 'center'; cx.textBaseline = 'top'; cx.fillText('次', C, y); y += u * .8;
        cx.drawImage(art.bead[q.next[0]], C - u, y, u, u); cx.drawImage(art.bead[q.next[1]], C, y, u, u); clasp(cx, C, y + u / 2, u); y += u * 1.5;
        const n = [0, 0, 0]; for (const r of q.grid) for (const p of r) if (p && p.b) n[p.c]++;
        cx.font = `700 ${Math.max(12, Math.round(u * .62))}px ${FONT}`; for (let k = 0; k < 3; k++) { cx.globalAlpha = n[k] ? 1 : .35; cx.drawImage(art.bud[k], X, y, u, u); cx.fillStyle = '#fff'; cx.textAlign = 'left'; cx.textBaseline = 'middle'; cx.fillText(n[k], X + u * 1.15, y + u * .55); y += u * 1.1; } cx.globalAlpha = 1; y += u * .2;
      }
      if (V.mini && o) { const m = u * .33, mh = H() * m, top = Math.max(y + u * .8, kind === 'bud' ? 0 : u); cx.fillStyle = '#d5e5e0'; cx.font = `700 ${Math.max(11, Math.round(u * .46))}px ${FONT}`; cx.textAlign = 'center'; cx.textBaseline = 'bottom'; cx.fillText('相手', C, top - 3); cx.save(); cx.beginPath(); cx.rect(w + u * .13, top, W * m, mh); cx.clip(); paint1(cx, o, w + u * .13, top, m, V.small, true); cx.restore(); V.om = [w + u * .13 + W * m / 2, top + mh * .2]; }
    }
    if (i === 0 && q.st === 'count') { const k = (q.t % 50) / 50; label(cx, String(Math.ceil(q.t / 50)), w / 2, h * .4, u * (kind === 'bud' ? 1 : .7) * (calm ? 2.6 : 2.2 + k), '#ffe08a'); if (ses.head) label(cx, ses.head, w / 2, h * .4 - u * (kind === 'bud' ? 2.8 : 2), u * (kind === 'bud' ? .85 : .6), '#fff'); }
    if (i === 0 && banner) { const a = banner.L - banner.l, k = calm ? 1 : Math.min(1, a / 8); label(cx, banner.s, w / 2, h * .4, u * (kind === 'bud' ? 1.3 : 1) * (1.6 - .6 * k), banner.c, Math.min(1, banner.l / 10)); }
  }
  let half = 0;
  function draw(live) { if (!view) return; drawBoard(g, view, 0); if (o && view2 && !(live && ++half % 2)) drawBoard(o, view2, 1); }

  /* ---- 画面全体の演出 ---- */
  const screen = (i, x, y) => { if (i && !view2) { const b = cv.getBoundingClientRect(), m = (view && view.om) || [0, 0]; return [b.left + m[0], b.top + m[1]]; } const b = (i ? cv2 : cv).getBoundingClientRect(), u = (i ? view2 : view).u; return [b.left + x * u, b.top + (y + (i ? 0 : view.oy)) * u]; };
  function drawFx() {
    if (!orbs.length && !sparks.length) { if (fxc.dirty) { fxc.getContext('2d').clearRect(0, 0, fxc.width, fxc.height); fxc.dirty = false; } return; }
    const c = fxc.getContext('2d'), k = Math.min(2, dpr); fxc.dirty = true; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, innerWidth, innerHeight);
    for (const b of orbs) for (let i = 0; i < 7; i++) { const t = Math.max(0, b.t - i * .035), x = b.a[0] + (b.b[0] - b.a[0]) * t, y = b.a[1] + (b.b[1] - b.a[1]) * t - Math.sin(t * Math.PI) * b.h; c.globalAlpha = (1 - i / 7) * .9; c.fillStyle = i ? b.c : '#fff'; c.beginPath(); c.arc(x, y, b.s * (1 - i / 9), 0, 7); c.fill(); }
    for (const p of sparks) { c.globalAlpha = Math.max(0, p.l / p.L); c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.s, 0, 7); c.fill(); }
    c.globalAlpha = 1; for (const b of orbs) b.t += .045; orbs = orbs.filter(b => b.t < 1.2); for (const p of sparks) { p.x += p.vx; p.y += p.vy; p.vx *= .975; p.vy = p.vy * .975 + .05; p.l--; } sparks = sparks.filter(p => p.l > 0);
  }
  const PAL = ['#ffb0a0', '#a5e4ff', '#fff0a8', '#a8f0bd', '#dcc0ff', '#c9fbff'], hue = c => c === 9 ? '#fff' : (kind === 'bud' ? A.BUD : A.GLASS)[c][0];
  function firework() { const x = innerWidth * (.15 + Math.random() * .7), y = innerHeight * (.12 + Math.random() * .4), c = PAL[Math.floor(Math.random() * 6)]; for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, v = 2 + Math.random() * 2.4; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c, s: 2 + Math.random() * 1.6, l: 60, L: 60 }); } }
  const party = n => { if (calm) return; for (let i = 0; i < n; i++) setTimeout(() => { if (mode === 'over') firework(); }, i * 260); };

  /* ---- 進行 ---- */
  function events(q, i) {
    const F = fx[i], me = i === 0 || ses.kind === 'p2', to = i ? g : o, top = H(); let n = 0, bloom = 0;
    for (const e of q.ev) {
      if (e.e === 'attack') { if (to && !demo) { const m = kind === 'bud' ? e.cols.length : 2; E().send(to, kind === 'bud' ? e.cols : e.n); if (!calm) { const s = F.at || [4, 5]; for (let k = 0; k < m; k++) orbs.push({ a: screen(i, s[0], s[1]), b: screen(1 - i, 4, .5), t: -k * .1, h: 60 + Math.random() * 50, s: 7, c: kind === 'bud' ? hue(e.cols[k]) : TRICK1[e.n] }); } if (me) S.play('send'); } }
      else if (e.e === 'pop') {
        n++; if (e.b) bloom++; if (calm || (i && !view2)) continue; const x = e.x + .5, y = top - e.r - .5, c = hue(e.c); if (n < 12) F.rings.push({ x, y, c, l: 16, L: 16 });
        for (let k = 0; k < (F.parts.length > 90 ? 1 : e.b ? 7 : 4); k++) { const a = Math.random() * 6.3, v = .03 + Math.random() * .06; F.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .04, s: .1 + Math.random() * .13, c: k % 3 ? c : '#fff', l: 34, L: 34 }); }
      } else if (e.e === 'match') {
        if (me) { S.play('match', kind === 'bud' ? Math.max(1, e.buds) : e.n, e.chain); if (e.chain > 1) S.play('fanfare', e.chain); } const x = Math.max(1.6, Math.min(W - 1.6, e.x + 1)), y = Math.max(1, top - e.r - 1.3); F.at = [x, y];
        if (e.chain > 1) F.texts.push({ s: e.chain + '連鎖', x, y, c: HEAT[Math.min(5, e.chain)], l: 64, L: 64 }); else if (kind === 'glass' && e.n > 1) F.texts.push({ s: e.n + '列いちどに', x, y, c: '#fff', l: 64, L: 64 }); else if (kind === 'bud' && e.buds > 1) F.texts.push({ s: e.buds + '輪', x, y, c: '#fff', l: 50, L: 50 });
      } else if (e.e === 'thud') { F.shake = 14; S.play('thud', me ? e.n : 1); } else if (e.e === 'go') { if (!i) { S.play('go'); banner = { s: 'スタート', c: '#ffe08a', l: 40, L: 40 }; } } else if (e.e === 'count') { if (!i) S.play('count'); }
      else if (e.e === 'wave') { if (!i) { S.play('wave'); banner = { s: kind === 'bud' ? '満開' : '全部消した', c: '#ffe08a', l: 60, L: 60 }; } } else if (e.e === 'next') { pl[i].wait = true; } else if (e.e === 'trick') { F.shake = 12; F.texts.push({ s: G2.TRICK[e.n], x: 2.5, y: 2.2, c: TRICK1[e.n], l: 70, L: 70 }); if (me) S.play('thud', 3); } else if (e.e === 'rise') { F.shake = 8; if (me) S.play('come'); } else if (e.e === 'full') { if (me) S.play('wave'); F.texts.push({ s: '虹のガラス', x: 4, y: 1.5, c: '#fff', l: 64, L: 64 }); } else if (me && ['move', 'turn', 'land', 'soft', 'come'].includes(e.e)) { if (e.e === 'land' && kind === 'glass') F.shake = 6; S.play(e.e); }
    }
    if (me && bloom) S.play('bloom', bloom, q.chain || 1); else if (me && n) S.play(kind === 'bud' ? 'bloom' : 'shine', n, q.chain || 1); q.ev.length = 0;
  }
  function moveFx() {
    for (const F of fx) { if (F.shake > 0) F.shake--; for (const p of F.parts) { p.x += p.vx; p.y += p.vy; p.vy += .0035; p.l--; } for (const t of F.texts) { t.y -= .012; t.l--; } for (const p of F.rings) p.l--; F.parts = F.parts.filter(p => p.l > 0); F.texts = F.texts.filter(t => t.l > 0); F.rings = F.rings.filter(p => p.l > 0); }
    if (banner && --banner.l <= 0) banner = null;
  }
  const fingers = new Map(); // 指の番号 → いま受け持っている部品
  function control(q, P) { // 戻り値：「下」または「はやく」を押しているか。押した順に1コマ1つずつ処理し、すぐ動けないときは12コマで捨てる
    const k = P.keys; for (const e of P.q) e.t++; P.q = P.q.filter(e => e.t < 14);
    if (kind === 'bud') {
      if (q.st === 'fall') { const e = P.q.shift(); if (e) { if (e.k === 'L' || e.k === 'R') D.shift(q, e.k === 'L' ? -1 : 1); else if (e.k === 'S') D.turn(q, 1); else if (e.k === 'T') D.turn(q, -1); } }
      for (const n of ['L', 'R']) if (k[n] !== undefined) { const t = ++k[n]; if (t > 13 && t % 4 === 0) D.shift(q, n === 'L' ? -1 : 1); }
      if (k.D === undefined) P.wait = false; return k.D !== undefined && !P.wait; // 下を押したまま次の組へ移ったときは、いったん離すまで速く落とさない
    }
    const e = P.q[0]; if (e) { if (!e.g) { if ('LRUD'.includes(e.k)) G2.move(q, e.k); P.q.shift(); } else if (G2.grab(q, e.k)) P.q.shift(); }
    for (const n in k) { const t = ++k[n]; if (P.hold) { if (t > 12 && !P.q.length) G2.grab(q, n); } else if (t > (touch ? 16 : 11) && t % 3 === 0) G2.move(q, n); }
    return P.held;
  }
  const push = (P, k, gr) => { if (P.q.length < 14) P.q.push({ k, g: !!gr, t: 0 }); };
  const quiet = q => q.over || (kind === 'bud' ? q.st === 'fall' : q.st === 'play' && !q.turn);
  function play1() { // お手本を1コマ進める
    const M = demo, s = M.s[M.i]; if (s === undefined) { M.done = true; return false; } M.t++;
    if (typeof s === 'number') { if (M.t >= s) { M.i++; M.t = 0; } return false; }
    if (s === 'z') { if (M.t > 8 && quiet(g)) { M.i++; M.t = 0; } return false; }
    if (s === 'down') { if (M.t > 2 && g.count1 !== M.c0 && M.c0) { M.i++; M.t = 0; M.c0 = 0; return false; } if (!M.c0) M.c0 = g.count1; if (g.st !== 'fall' && M.t > 2) { M.i++; M.t = 0; M.c0 = 0; } return true; }
    if (s.length > 2) $('say').textContent = s; else if (s[0] === 'g') { pl[0].hold = true; if (!G2.grab(g, s[1])) return false; } else { pl[0].hold = false; if (kind === 'glass') G2.move(g, s); else if (s === 'S') D.turn(g, 1); else D.shift(g, s === 'L' ? -1 : 1); }
    M.i++; M.t = 0; return false;
  }
  const store = () => { if (!demo && ses.kind !== 'p2') save('game', { v: 1, ses, g, o, ai }); };
  const high = q => kind === 'bud' ? q.grid[D.H - 4].some(p => p) : q.mode === 'duel' ? q.life < q.lifeMax * .3 : q.R >= G2.H - 2 || q.C >= G2.W - 2;
  function tick() {
    const h = demo ? play1() : control(g, pl[0]); E().step(g, h); events(g, 0);
    if (o) { const h2 = ses.kind === 'p2' ? control(o, pl[1]) : CPU.tick(o, ai); E().step(o, h2); events(o, 1); }
    moveFx(); const d = !demo && high(g); if (d !== danger) S.danger(danger = d);
    if (demo) { if (g.over && demo.done) { mode = 'idle'; draw(); } return; }
    if (g.over || (o && o.over)) return finish(); if (g.tick % 300 === 1) store();
  }
  const clock = t => { const s = Math.max(0, Math.floor(t / 60)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const left = q => kind === 'bud' ? q.left : q.R * q.C;
  function hud() {
    let a = ['スコア', g.score], b = ['残り', left(g) + (kind === 'bud' ? '輪' : '枚')], c = ['タイム', clock(g.tick)];
    if (demo) { a = ['お手本', ses.name]; b = c = ['', '']; } else if (ses.kind === 'score') c = ['のこり', clock(E().LIMIT_T - g.tick + 59)]; else if (ses.kind === 'stage') c = ['面', ses.n + 1]; else if (ses.w) { c = ['取った数', `${ses.w[0]} − ${ses.w[1]}`]; if (kind === 'glass') b = ['消した列', g.cleared]; } if (ses.kind === 'last') b = ['せり上がり', g.wave + '段'];
    [a, b, c].forEach((v, i) => { const l = $('l' + (i + 1)), t = $('v' + (i + 1)); l.parentNode.hidden = !v[0]; if (l.textContent !== v[0]) l.textContent = v[0]; if (t.textContent !== String(v[1])) t.textContent = v[1]; });
  }
  let slow = 0, seen = 0, late = 0, work = 0;
  function pace(dt, ms) { // 描画が追いつかない端末でだけ、絵の細かさを下げる
    seen++; work += ms; if (dt > 24) slow++; if (dt > 42) late++; if (seen < 90) return;
    if (dpr > 1 && ((slow > 40 && work / seen > 9) || late > 20)) { sharp = Math.max(1, dpr - .5); resize(); } seen = slow = late = work = 0;
  }
  function crash(e) { // 異常が起きても固まらせず、戻れる画面を出す
    if (mode === 'crash') return; mode = 'crash'; try { console.warn(e); S.song(null); } catch (_) { /* 続行 */ }
    document.body.classList.add('menu'); show(`<h2>問題が起きました</h2><p>途中の盤面は、少し前の状態で残っています。</p>${btn('rl', '続きから開き直す', 'main')}${btn('cl', '途中の盤面を消して最初の画面へ')}`, { rl: () => location.reload(), cl: () => { save('game', null); location.reload(); } });
  }
  function frame(t) { requestAnimationFrame(frame); try { paint(t); } catch (e) { crash(e); } }
  function paint(t) {
    const dt = Math.min(100, t - last); last = t; drawFx(); if (mode !== 'play' && mode !== 'over') { seen = slow = late = work = 0; return; }
    acc += dt * .06; if (acc < 1) return; const t0 = performance.now(); // 120Hz の画面でも、盤面が進んだときだけ描く
    while (acc >= 1) { acc--; if (mode === 'play') tick(); else if (mode === 'over') { dead++; moveFx(); } }
    hud(); draw(true); if (mode === 'play') pace(dt, performance.now() - t0);
  }

  /* ---- 画面 ---- */
  let deaf = 0, hush = false, touched = 0;
  function showLate(html, acts, cb) { // 遊んでいる最中に出る画面。連打の指がボタンを押してしまわないよう、少しの間（連打が続く間は最長2.5秒）受け付けない
    hush = true; show(html, acts, cb); hush = false; const t0 = performance.now(); deaf = t0 + 700; $('box').classList.add('wait');
    const w = () => { const n = performance.now(); if (!deaf) return; if (touched > deaf - 400 && touched < deaf) deaf = Math.min(t0 + 2500, touched + 400); if (n < deaf) setTimeout(w, 60); else $('box').classList.remove('wait'); }; w();
  }
  const isDeaf = () => performance.now() < deaf || (touched && touched < deaf && touched > deaf - 2600);
  document.addEventListener('click', e => { if (deaf && isDeaf()) { e.stopPropagation(); e.preventDefault(); } }, true);
  function show(html, acts, cb, home) {
    $('box').innerHTML = html; $('box').className = 'box ' + (home ? 'home' : 'sub'); $('ov').hidden = false; $('ov').scrollTop = 0; back = cb || null; if (!hush) deaf = 0;
    for (const [id, f] of Object.entries(acts)) $(id).onclick = () => { S.unlock(); S.play('ui'); f(); }; const m = $('box').querySelector('.main'); if (m && !touch) m.focus({ preventScroll: true });
  }
  const btn = (id, s, c) => `<button id="${id}" class="${c || ''}">${s}</button>`;
  const seg = (id, names, v) => `<div class="seg">${names.map((n, i) => `<button id="${id}${i}" aria-pressed="${i === v}">${n}</button>`).join('')}</div>`;
  const pick = (id, names, f) => Object.fromEntries(names.map((_, i) => [id + i, () => f(i)])), row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
  function ask(text, yes, no) { show(`<h2>確認</h2><p>${text}</p>${btn('yes', '新しく始める', 'main')}${btn('no', '戻る')}`, { yes, no }, no); }
  const over1 = (f, no) => { const s = saved(); if (!s) return f(); ask(`続きの盤面（${label1(s)}）があります。新しく始めると消えます。`, f, no); };
  function reset() { drag = null; for (const P of pl) Object.assign(P, player()); fingers.clear(); lean.x = lean.y = 0; lean.at = used = -1e9; for (const e of $('app').querySelectorAll('.on')) e.classList.remove('on'); }
  function begin(s, q, r, a) { // すべての遊びはここから始まる
    ses = s; kind = s.game; g = q; o = r || null; ai = a || null; g.ev = []; if (o) o.ev = []; reset(); fx = newFx(); acc = 0; danger = false; dead = 0; orbs = []; sparks = []; banner = null; S.danger(false); A.setTheme(s.theme);
    mode = 'play'; document.body.classList.remove('menu'); $('ov').hidden = true; if (document.activeElement) document.activeElement.blur(); back = null; deaf = 0; S.unlock(); S.song(s.song); resize(); store(); hud();
  }
  const seed = () => (Date.now() ^ (Math.random() * 1e9)) & 0x7fffffff;
  const mk = (k, x) => GAME[k].E.create(x), VS = { bud: (n) => ({ shape: n % 10, h: 6, max: 18 }), glass: () => ({ mode: 'duel' }) };
  const start = {
    stage(k, n) { demo = null; const T = GAME[k].st[n]; begin({ game: k, kind: 'stage', n, theme: T.theme, song: GAME[k].song, name: T.name, head: T.name }, mk(k, Object.assign({}, T, { mode: 'stage', speed: opt.speed }))); },
    score(k) { demo = null; begin({ game: k, kind: 'score', theme: GAME[k].theme + 2, song: GAME[k].song, d: opt.speed }, mk(k, k === 'bud' ? { mode: 'score', shape: Math.floor(Math.random() * 10), h: 5, max: 12, speed: opt.speed, seed: seed() } : { mode: 'score', R: 4, C: 4, kinds: 4, gap: [760, 600, 440][opt.speed], seed: seed() })); },
    spot(k) { demo = null; begin({ game: k, kind: 'spot', d: opt.speed, theme: 1, song: 'think', head: '光るつぼみ' }, mk(k, { mode: 'spot', spot: 3, shape: Math.floor(Math.random() * 10), h: 9, max: 34, speed: opt.speed, seed: seed() })); },
    last(k) { demo = null; begin({ game: k, kind: 'last', d: opt.speed, theme: 2, song: 'bud' }, mk(k, { mode: 'last', shape: Math.floor(Math.random() * 10), h: 4, max: 12, speed: opt.speed, seed: seed() })); },
    vs(k, s, lv, speed, gap, n) { s.w = s.w || [0, 0]; s.arg = [lv, speed, gap, n]; const x = Object.assign({ mode: 'vs', speed, gap, seed: seed() }, VS[k](n)); begin(s, mk(k, x), mk(k, x), lv === null ? null : CPU.create(k, lv)); },
    ladder(k, d, n, cont) { demo = null; const R = K.rival(d, n); start.vs(k, { game: k, kind: 'ladder', d, n, cont: cont || 0, theme: R.boss ? 6 : GAME[k].theme + n % 3, song: 'battle', head: `${n + 1}人目` }, R.lv, R.speed, R.gap, n); },
    free(k) { demo = null; start.vs(k, { game: k, kind: 'free', cpu: opt.cpu, theme: GAME[k].theme + 2, song: 'battle', head: POWER[opt.cpu] }, [-1, 3, 7.5][opt.cpu], opt.cpu, [800, 620, 460][opt.cpu], Math.floor(Math.random() * 10)); },
    p2(k) { demo = null; start.vs(k, { game: k, kind: 'p2', theme: GAME[k].theme + 1, song: 'battle' }, null, 1, 640, Math.floor(Math.random() * 10)); }
  };
  const next1 = () => start.vs(ses.game, Object.assign({}, ses), ...ses.arg);
  const again = () => ses.kind === 'stage' ? start.stage(ses.game, ses.n) : ses.kind === 'ladder' ? start.ladder(ses.game, ses.d, ses.n, ses.cont) : start[ses.kind](ses.game);
  const NAME = { stage: 'ステージ', score: 'スコアアタック', spot: '光るつぼみ', last: '耐久', ladder: '勝ち抜き対戦', free: '1回対戦' }, label1 = s => GAME[s.ses.game].name + '・' + NAME[s.ses.kind] + (s.ses.kind === 'ladder' ? ` ${s.ses.n + 1}人目` : s.ses.kind === 'stage' ? ` ${s.ses.n + 1}` : '');
  const intact = s => { try { const t = s.ses, Q = GAME[t.game].E, vs = t.kind === 'ladder' || t.kind === 'free'; return s.v === 1 && !s.g.over && Q.sound(s.g) && Number.isInteger(t.theme) && (vs ? Q.sound(s.o) && !s.o.over && s.ai.kind === t.game && Number.isFinite(s.ai.lv) && Array.isArray(t.w) && Array.isArray(t.arg) : !s.o) && (vs || (t.kind === 'stage' && !!GAME[t.game].st[t.n]) || ['score', 'spot', 'last'].includes(t.kind)) && (t.kind !== 'ladder' || (!!K.LADDER[t.d] && t.n >= 0 && t.n < K.LADDER[t.d].n)); } catch (e) { return false; } };
  function saved() { const s = load('game', null); if (s && !intact(s)) { save('game', null); return null; } return s; }
  function title() {
    mode = 'title'; demo = null; document.body.classList.add('menu'); S.song('title'); S.danger(false); reset(); orbs = []; sparks = []; A.setTheme(2); if (fresh && navigator.onLine !== false) { location.reload(); return; } const s = saved();
    show(`<h1><img src="card.webp" width="960" height="540" alt="パズルばこ（仮）"></h1>${s ? btn('cont', `続きから（${label1(s)}）`, 'main') : ''}<button id="gb" class="pk"><canvas width="156" height="104"></canvas><span><b>つぼみパズル</b>2つ組を落とし、同じ色を4つ並べて花を咲かせる</span></button><button id="gg" class="pk"><canvas width="156" height="104"></canvas><span><b>いろガラス</b>段や列を回し、1列を同じガラスでそろえて消す</span></button><a class="pk" id="gp" href="../panel-puzzle/"><canvas width="156" height="104"></canvas><span><b>パネルパズル</b>隣どうしを入れ替え、3枚以上そろえて消す</span></a><div class="two">${btn('set', '設定')}<a class="link" href="../himori/">ゲーム一覧へ戻る</a></div>`,
      Object.assign({ gb: () => menu('bud'), gg: () => menu('glass'), set: () => settings(title) }, s ? { cont: () => { demo = null; begin(s.ses, s.g, s.o, s.ai && Object.assign(CPU.create(s.ses.game, s.ai.lv), { to: null })); } } : {}), null, true); icons();
  }
  function icons() { // 入口の小さな見本
    const p = (id, f) => { const c = $(id).querySelector('canvas').getContext('2d'); f(c); }, at = (c, x, y, f) => { c.save(); c.translate(x, y); f(); c.restore(); };
    p('gb', c => { c.fillStyle = '#0d2022'; c.fillRect(0, 0, 156, 104); [[0, 0, 'f'], [1, 1, 'b'], [2, 0, 'b'], [0, 1, 'n'], [1, 0, 'n'], [2, 1, 'f']].forEach(([x, y, t], i) => at(c, 26 + x * 52, 26 + y * 52, () => t === 'f' ? A.flower(c, i % 3, 50) : t === 'b' ? A.bud(c, i % 3, 50) : A.bead(c, i % 3, 50))); });
    p('gg', c => [0, 1, 2, 3, 4, 5].forEach(i => at(c, 26 + (i % 3) * 52, 26 + Math.floor(i / 3) * 52, () => A.pane(c, i, 52))));
    p('gp', c => { c.fillStyle = '#151f38'; c.fillRect(0, 0, 156, 104); const C = ['#f4493f', '#2a9df4', '#fbb21c', '#33b95b', '#8f5cf0', '#f264b4']; C.forEach((v, i) => { const x = (i % 3) * 52 + 3, y = Math.floor(i / 3) * 52 + 3; c.fillStyle = v; c.beginPath(); c.roundRect(x, y, 46, 46, 9); c.fill(); c.fillStyle = '#fff'; at(c, x + 23, y + 23, () => { if (i % 3 === 0) { c.beginPath(); c.arc(0, 0, 12, 0, 7); } else if (i % 3 === 1) { c.beginPath(); c.roundRect(-11, -11, 22, 22, 4); } else A.star(c, 4, 16, 7); c.fill(); }); }); });
  }
  function menu(k) {
    kind = k; A.setTheme(GAME[k].theme); S.song('title'); const B = GAME[k], n = prog[k].stage;
    show(`<h2>${B.name}</h2><p>${k === 'bud' ? 'つぼみを全部咲かせたらクリアです。上までつまると終わります。' : 'ガラスを全部消したらクリアです。上か右の端まで届くと終わります。'}</p>${btn('m1', `ステージ（${n}/30）`, 'main')}<div class="two">${btn('m2', '勝ち抜き対戦')}${btn('m3', '1回対戦')}${k === 'bud' ? btn('m6', '光るつぼみ') + btn('m7', '耐久') : ''}${btn('m4', 'スコアアタック')}${touch ? btn('dem', 'お手本') : btn('m5', '2人で対戦')}</div><div class="three">${touch ? '' : btn('dem', 'お手本')}${btn('how', '遊び方')}${btn('rec', '記録')}${btn('bk', '戻る')}</div>`,
      Object.assign({ m1: () => stages(k), m2: () => ladder(k), m3: () => setup(k, 'free'), m4: () => setup(k, 'score'), dem: () => lesson(k, 0), how: () => help(() => menu(k), k), rec: () => records(k), bk: title }, k === 'bud' ? { m6: () => setup(k, 'spot'), m7: () => setup(k, 'last') } : {}, touch ? {} : { m5: () => two(k) }), title);
  }
  function stages(k) {
    const T = GAME[k].st, p = prog[k].stage, me = () => stages(k);
    show(`<h2>ステージ</h2><h3>速さ</h3>${k === 'bud' ? seg('d', SPEED, opt.speed) : '<p>進むほど、広く、種類が多く、速くなります。</p>'}${btn('go', p >= T.length ? '最初から遊ぶ' : `${p + 1}面「${T[p].name}」から始める`, 'main')}<div class="grid">${T.map((s, i) => `<button id="q${i}" aria-label="${i + 1}面 ${s.name}" class="${i < p ? 'done' : i === p ? 'now' : ''}" ${i > p ? 'disabled' : ''}>${i + 1}</button>`).join('')}</div>${btn('bk', '戻る')}`.replace(k === 'bud' ? '\u0000' : '<h3>速さ</h3>', ''),
      Object.assign(pick('q', T, i => over1(() => start.stage(k, i), me)), k === 'bud' ? pick('d', SPEED, i => { setOpt({ speed: i }); me(); }) : {}, { go: () => over1(() => start.stage(k, p >= T.length ? 0 : p), me), bk: () => menu(k) }), () => menu(k));
  }
  const best = (m, v) => m === 'spot' ? clock(v) : m === 'last' ? v + '段' : v + '点';
  function setup(k, m) {
    const vs = m === 'free', r = rec[k][m + (vs ? opt.cpu : opt.speed)], me = () => setup(k, m);
    show(`<h2>${NAME[m]}${m === 'score' ? '（3分）' : ''}</h2><h3>${vs ? '相手の強さ' : '速さ'}</h3>${seg('d', vs ? POWER : SPEED, vs ? opt.cpu : opt.speed)}<p>${vs ? (k === 'bud' ? '先につぼみを全部咲かせるか、相手がつまると1本です。' : '先に25列消すか、相手の時間が切れると1本です。') + '2本先取です。' + (r ? `　${r.win}勝 ${r.lose}敗` : '') : ({ spot: 'たくさんのつぼみの中で、光っている3輪だけを咲かせます。早いほどよい記録です。', last: 'つぼみが下からせり上がってきます。上までつまるまで、どれだけ続くかを競います。' }[m] || '') + (r ? `　ベスト ${best(m, r.score)}` : '　まだ記録がありません')}</p>${btn('go', '始める', 'main')}${btn('bk', '戻る')}`,
      Object.assign(pick('d', SPEED, i => { setOpt(vs ? { cpu: i } : { speed: i }); me(); }), { go: () => over1(() => start[m](k), me), bk: () => menu(k) }), () => menu(k));
  }
  function ladder(k) {
    const d = opt.lad, L = K.LADDER[d], P = prog[k].ladder[d] || {}, at = P.n > 0 && P.n < L.n ? P.n : 0, w = prog[k].won[d], me = () => ladder(k);
    show(`<h2>勝ち抜き対戦</h2><p>${L.n}人の相手と、1人ずつ順に戦います。先へ進むほど相手が強くなります。</p><h3>難しさ</h3>${seg('d', K.LADDER.map(l => l.name), d)}<p>${w ? (w === 1 ? 'コンティニューなしで勝ち抜き済み' : '勝ち抜き済み') : at ? `${at}人に勝利` : 'まだ挑戦していません'}</p>${at ? btn('go', `${at + 1}人目から続ける`, 'main') + btn('ne', '1人目から始める') : btn('go', '始める', 'main')}${btn('bk', '戻る')}`,
      Object.assign(pick('d', K.LADDER, i => { setOpt({ lad: i }); me(); }), { go: () => over1(() => start.ladder(k, d, at, P.cont), me), bk: () => menu(k) }, at ? { ne: () => over1(() => start.ladder(k, d, 0, 0), me) } : {}), () => menu(k));
  }
  function two(k) { const a = k === 'bud' ? ['回す', '逆に回す'] : ['つかむ（押しながら）', 'はやく']; show(`<h2>2人で対戦</h2><table>${row('左の人：移動', 'W A S D')}${row('左の人：' + a[0], 'F')}${row('左の人：' + a[1], 'G')}${row('右の人：移動', '矢印')}${row('右の人：' + a[0], 'Enter')}${row('右の人：' + a[1], '右 Shift')}</table>${btn('go', '始める', 'main')}${btn('bk', '戻る')}`, { go: () => start.p2(k), bk: () => menu(k) }, () => menu(k)); }
  function records(k) { const R = rec[k]; show(`<h2>${GAME[k].name}の記録</h2><table>${row('ステージ', `${prog[k].stage}/30 面`)}${SPEED.map((d, i) => row('スコアアタック ' + d, R['score' + i] ? R['score' + i].score + '点' : '－')).join('')}${k === 'bud' ? ['spot', 'last'].map(m => SPEED.map((d, i) => row(NAME[m] + ' ' + d, R[m + i] ? best(m, R[m + i].score) : '－')).join('')).join('') : ''}${K.LADDER.map((l, i) => row('勝ち抜き ' + l.name, prog[k].won[i] ? '達成' : `${(prog[k].ladder[i] || {}).n || 0}/${l.n} 人`)).join('')}${POWER.map((d, i) => row('1回対戦 ' + d, R['free' + i] ? `${R['free' + i].win}勝 ${R['free' + i].lose}敗` : '－')).join('')}</table>${btn('bk', '戻る', 'main')}`, { bk: () => menu(k) }, () => menu(k)); }
  function settings(b) {
    show(`<h2>設定</h2><h3>音</h3>${seg('a', ['なし', '効果音だけ', '曲と効果音'], opt.snd)}<h3>十字キーとボタン</h3>${seg('p', ['出す', '隠す'], opt.pad ? 0 : 1)}<p>隠すと盤面が大きくなり、盤面をなぞって動かします。</p><h3>つぼみパズルの、落ちる位置の目印</h3>${seg('g', ['出さない', '出す'], opt.ghost)}${opt.pad ? `<h3>ボタンの大きさ</h3>${seg('b', ['小', '標準', '大'], opt.big)}<h3>大きいボタンの位置</h3>${seg('h', ['右', '左'], opt.hand)}` : ''}${btn('bk', '戻る', 'main')}${mode === 'title' ? btn('upd', '更新を確認') : ''}<p class="ver">版 ${VER.t}（${VER.v}）</p>`,
      Object.assign(pick('a', [0, 1, 2], i => { setOpt({ snd: i }); S.set(i); settings(b); }), pick('p', [0, 1], i => { setOpt({ pad: !i }); resize(); settings(b); }), pick('g', [0, 1], i => { setOpt({ ghost: i }); settings(b); }), opt.pad ? Object.assign(pick('b', [0, 1, 2], i => { setOpt({ big: i }); resize(); settings(b); }), pick('h', [0, 1], i => { setOpt({ hand: i }); resize(); settings(b); })) : {}, mode === 'title' ? { upd: update } : {}, { bk: b }), b);
  }
  function help(b, k) {
    const lean1 = opt.pad && touch ? `<li>十字キーは、絵から外れても${opt.hand === 1 ? '右下' : '左下'}のどこでも効きます</li>` : '';
    show(`<h2>${GAME[k].name}の遊び方</h2>${k === 'bud' ? `<ul><li>2つ1組のつぶが落ちてきます。左右に動かし、回して置きます</li><li>同じ色を縦か横に4つ以上並べると消えます。つぼみも1つに数えます</li><li>つぼみを全部咲かせるとクリアです</li><li>消えて支えがなくなったつぶは下へ落ちます。落ちた先でまたそろうと連鎖です</li>${lean1}<li>対戦では、2つ以上まとめて消すと、相手につぶが降ります</li></ul><p>画面：左右で移動、下で早く落とす、「回す」で回転。盤面を横になぞっても動き、軽くたたくと回ります</p><p>キーボード：矢印で移動、スペースかZで回す、Xで逆に回す、Pで一時停止</p>` : `<ul><li>「つかむ」を押しながら方向を押すと、段や列がまるごと1マス動きます。端から出たガラスは反対側から戻ります</li><li>端から端まで同じガラスがそろうと、その段や列が消えます</li><li>全部消すとクリアです</li><li>上からは段が、右からは列が近づいてきます。板が上か右の端まで届くと終わりです</li><li>同じ種類を4列ぶん消してゲージをためると、どのガラスにも合う虹のガラスが届きます</li>${lean1}<li>対戦は5×5の板で、消した分はすぐ補充されます。先に25列消すか、相手の時間が切れると1本です。虹のガラスを含む列を消すと、右上に出ているしかけが相手に届きます</li></ul><p>画面：盤面のガラスを指でなぞっても、段や列が動きます</p><p>キーボード：矢印で移動、スペースかZを押しながら矢印で動かす、Xではやく、Pで一時停止</p>`}${btn('bk', '戻る', 'main')}`, { bk: b }, b);
  }
  function lesson(k, n) {
    const L = K.DEMO[k][n], q = mk(k, { mode: 'demo', rows: L.rows, pairs: L.pairs && L.pairs.map(p => p.slice()), count: 0, seed: 5, speed: 0, gap: L.gap || 900, quiet: k === 'glass' && !L.gap }); if (k === 'bud') { q.next = q.next || [0, 1]; } else { q.cx = 0; q.cy = 1; }
    demo = { s: L.s, i: 0, t: 0, c0: 0 }; begin({ game: k, kind: 'demo', name: `${n + 1}/${K.DEMO[k].length} ${L.t}`, theme: GAME[k].theme, song: 'think' }, q); const end = n >= K.DEMO[k].length - 1;
    $('cnext').hidden = end; $('cpre').onclick = () => lesson(k, n); $('cend').onclick = () => { demo = null; document.body.classList.add('menu'); mode = 'title'; menu(k); }; $('cnext').onclick = () => lesson(k, n + 1);
  }
  function pause() { if (mode !== 'play') return; if (demo) { $('cend').onclick(); return; } mode = 'pause'; reset(); S.song('think'); S.danger(false); store(); draw(); paused(); }
  function resume() { mode = 'play'; $('ov').hidden = true; if (document.activeElement) document.activeElement.blur(); back = null; S.unlock(); S.song(ses.song); S.danger(danger); resize(); }
  function paused() {
    const d = ses.kind === 'p2'; show(`<h2>一時停止</h2>${btn('res', '再開する', 'main')}${d ? '' : btn('re', '最初からやり直す')}<div class="two">${btn('how', '遊び方')}${btn('set', '設定')}</div>${btn('ttl', d ? '最初の画面へ' : '最初の画面へ（続きは残ります）')}`,
      Object.assign({ res: resume, how: () => help(paused, kind), set: () => settings(paused), ttl: title }, d ? {} : { re: () => ask('いまの盤面は消えます。最初からやり直しますか。', again, paused) }), resume);
  }
  function finish() {
    const win = o ? (g.over && o.over ? g.result === 'clear' : g.over ? g.result === 'clear' : o.result === 'top') : g.result !== 'top', k = ses.game, kd = ses.kind, home = () => { document.body.classList.add('menu'); mode = 'title'; menu(k); }; let h, rows = [], acts = [];
    mode = 'over'; dead = 0; reset(); S.song(null); S.danger(false); S.play(win ? 'win' : 'over'); save('game', null); hud(); const keep = () => save('prog', prog);
    const late1 = () => setTimeout(() => { if (mode !== 'over') return; showLate(`<h2>${h}</h2><table>${rows.map(r => row(...r)).join('')}</table>${acts.map((a, i) => btn('z' + i, a[0], i ? '' : 'main')).join('')}`, Object.fromEntries(acts.map((a, i) => ['z' + i, a[1]])), home); }, 1100);
    const stats = [['最大連鎖', g.maxChain], ['いちどに消した列', g.maxLines], ['時間', clock(g.tick)]];
    if (ses.w) { // 対戦は2本先取
      const w = ses.w = [ses.w[0] + (win ? 1 : 0), ses.w[1] + (win ? 0 : 1)]; if (w[0] < 2 && w[1] < 2) { h = kd === 'p2' ? (win ? '左の人が1本' : '右の人が1本') : win ? '1本取りました' : '1本取られました'; rows = [['取った数', `${w[0]} − ${w[1]}`], ...stats]; acts = [['次の勝負へ', next1], ['メニューへ', home]]; banner = { s: win ? '勝ち' : '負け', c: win ? '#ffe08a' : '#a8c8ff', l: 70, L: 70 }; draw(); return late1(); }
      rows = [['取った数', `${w[0]} − ${w[1]}`]];
    }
    if (kd === 'stage') {
      const n = ses.n, end = n === 29; if (win) { prog[k].stage = Math.max(prog[k].stage, n + 1); keep(); party(end ? 24 : 3); } h = win ? (end ? '全ステージクリア' : `${n + 1}面 クリア`) : `${n + 1}面 失敗`; rows = [['スコア', g.score], ...stats]; const sel = () => { home(); stages(k); };
      acts = win ? [[end ? '面を選ぶ' : '次の面へ', end ? sel : () => start.stage(k, n + 1)], [end ? 'メニューへ' : '面を選ぶ', end ? home : sel]] : [['やり直す', again], ['面を選ぶ', sel]];
    } else if (kd === 'score' || kd === 'spot' || kd === 'last') {
      const r = kd + ses.d, old = rec[k][r], v = kd === 'spot' ? g.tick : kd === 'last' ? g.wave : g.score, up = (kd !== 'spot' || win) && (!old || (kd === 'spot' ? v < old.score : v > old.score)); h = up ? 'ベスト更新' : g.result === 'time' ? '時間です' : win ? 'クリア' : 'ゲーム終了'; if (up) { party(4); rec[k][r] = { score: v }; save('rec', rec); }
      rows = [[{ score: 'スコア', spot: '時間', last: 'せり上がり' }[kd], best(kd, v)], ...(rec[k][r] ? [[`ベスト（${SPEED[ses.d]}）`, best(kd, rec[k][r].score)]] : []), ...stats.slice(0, 2)]; acts = [['もう一度', again], ['メニューへ', home]];
    } else if (kd === 'ladder') {
      const d = ses.d, L = K.LADDER[d], end = win && ses.n === L.n - 1; if (win) { prog[k].ladder[d] = end ? { n: 0, cont: 0 } : { n: ses.n + 1, cont: ses.cont }; if (end) prog[k].won[d] = !ses.cont || prog[k].won[d] === 1 ? 1 : 2; party(end ? 24 : 3); } else prog[k].ladder[d] = { n: ses.n, cont: ses.cont + 1 }; keep();
      h = end ? `${L.name} 勝ち抜き達成` : win ? `${ses.n + 1}人目に勝利` : `${ses.n + 1}人目に敗北`; rows = rows.concat(end ? [['コンティニュー', ses.cont ? ses.cont + '回' : 'なし'], ...stats] : stats);
      acts = end ? [['メニューへ', home]] : win ? [[`${ses.n + 2}人目へ`, () => start.ladder(k, d, ses.n + 1, ses.cont)], ['メニューへ', home]] : [['コンティニュー', () => start.ladder(k, d, ses.n, ses.cont + 1)], ['メニューへ', home]];
    } else if (kd === 'free') {
      const r = 'free' + ses.cpu, old = rec[k][r] || { win: 0, lose: 0 }; rec[k][r] = { win: old.win + (win ? 1 : 0), lose: old.lose + (win ? 0 : 1) }; save('rec', rec); h = win ? 'あなたの勝ち' : 'あなたの負け'; rows = [...rows, [`通算（${POWER[ses.cpu]}）`, `${rec[k][r].win}勝 ${rec[k][r].lose}敗`], ...stats]; acts = [['もう一度', again], ['メニューへ', home]]; if (win) party(5);
    } else { h = win ? '左の人の勝ち' : '右の人の勝ち'; party(5); acts = [['もう一度', again], ['メニューへ', home]]; }
    banner = win ? { s: kd === 'stage' || kd === 'spot' ? 'クリア' : g.result === 'time' ? '終了' : kd === 'p2' ? '勝負あり' : '勝ち', c: '#ffe08a', l: 70, L: 70 } : null; draw();
    late1();
  }

  /* ---- 更新 ---- 新しい版は裏で全部そろえてから、最初の画面に戻ったときに切り替える */
  let reg = null, asked = 0;
  function check() { if (reg && Date.now() - asked > 6e5) { asked = Date.now(); reg.update().catch(() => {}); } }
  async function update() { if (!reg) return toast('この環境では、開き直すと最新の版になります'); try { await reg.update(); toast(reg.installing || reg.waiting ? '新しい版を読み込んでいます' : '最新の版です'); } catch (e) { toast('通信できませんでした。いまの版で遊べます'); } }
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const had = !!navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(v => { reg = v; asked = Date.now(); }).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had && !fresh) return; fresh = true; if (mode === 'title' && !back && performance.now() - touched > 1500) location.reload(); });
  }

  /* ---- 入力 ---- */
  let tt = 0; const toast = s => { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2200); };
  const local = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top - (view ? view.oy * view.u : 0)]; };
  const press = (P, k) => { P.keys[k] = 0; if (!(kind === 'bud' && (k === 'D' || k === 'U'))) push(P, k, kind === 'glass' && P.hold); }, release = (P, k) => { delete P.keys[k]; };
  const pad = $('dpad'), arms = [...pad.querySelectorAll('[data-d]')], AR = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R' };
  const steer = (f, d) => { if (d === f.dir) return; if (f.dir) release(pl[0], AR[f.dir]); f.dir = d; if (d) press(pl[0], AR[d]); for (const a of arms) a.classList.toggle('on', a.dataset.d === d); };
  /* 十字キーは絵の上だけでなく、左下の全体で受ける。向きは「中心」からのずれで決め、親指が少しずつずれたら中心もついていく */
  const VEC = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }, ARM = 45, LEAN = 26, TRAIL = 60, SNAP = .5;
  const lean = { x: 0, y: 0, dir: null, at: -1e9 }; let used = -1e9;
  const aim = (f, e) => {
    const now = performance.now(), k = f.k; if (f.dir && now - f.t > 70) { const v = VEC[f.dir]; f.x += (f.px - v[0] * ARM * k - f.x) * SNAP; f.y += (f.py - v[1] * ARM * k - f.y) * SNAP; } // 指が止まっていた所を、その向きの位置とみなす
    f.t = now; f.px = e.clientX; f.py = e.clientY; const x = e.clientX - f.x, y = e.clientY - f.y, far = Math.hypot(x, y); if (far < (f.dir ? 9 : 14) * k) return steer(f, null);
    const was = f.dir || (now - lean.at < 700 ? lean.dir : null), side = was === 'ArrowLeft' || was === 'ArrowRight', w = !was ? 1 : side ? 1.3 : 1 / 1.3; // 直前の向きを少し優先する
    steer(f, Math.abs(x) * w > Math.abs(y) ? (x > 0 ? 'ArrowRight' : 'ArrowLeft') : y > 0 ? 'ArrowDown' : 'ArrowUp'); if (far > TRAIL * k) { const m = 1 - TRAIL * k / far; f.x += x * m; f.y += y * m; }
  };
  const learn = (f, e) => { // 押した場所から、親指がいま思っている中心を見積もる
    if (!f.dir) return; const b = pad.getBoundingClientRect(), v = VEC[f.dir], X = e.clientX - v[0] * ARM * f.k - b.left - b.width / 2, Y = e.clientY - v[1] * ARM * f.k - b.top - b.height / 2;
    lean.x += (X - lean.x) * .3; lean.y += (Y - lean.y) * .3; const d = Math.hypot(lean.x, lean.y), m = LEAN * f.k; if (d > m) { lean.x *= m / d; lean.y *= m / d; } lean.dir = f.dir; lean.at = performance.now();
  };
  const side = e => { // ボタンと盤面から外れた所に触れたとき、どちらの手の操作として受けるか
    const p = pad.getBoundingClientRect(); if (!p.width) return null; const a = $('act').getBoundingClientRect(), first = p.left < a.left, mid = first ? (p.right + a.left) / 2 : (a.right + p.left) / 2;
    if (e.clientX < mid === first) return e.clientY > p.top - 64 ? 'pad' : null; return e.clientY > a.top - 64 && e.clientY < $('raise').getBoundingClientRect().top ? 'sw' : null;
  };
  function down(id, e, el) { // 指とマウスを同じ手順で扱う。新しく触れた指をいつも優先する
    if (mode !== 'play' || demo) return; S.unlock(); if (fingers.has(id)) up(id); const only = z => { for (const [i, f] of fingers) if (f.z === z) up(i); }, P = pl[0];
    const b = el && el.closest && el.closest('#sw,#raise,#pause'), [x, y] = local(e), u = view.u, on = el === cv && x < u * W && y >= 0, now = performance.now(); if (b && b.id === 'pause') return;
    let z = b ? b.id : !on || (now - used < 1500 && y > u * H() - 56) ? side(e) : null; // ボタンを使っている最中に盤面の下の端へ指がかかったら、ボタンの操作とみなす
    if (z === 'raise' && $('sw').offsetWidth && e.clientY < $('raise').getBoundingClientRect().top + (now - used < 1500 ? 10 : 0)) z = 'sw'; if (z) used = now;
    if (z === 'pad') { only('pad'); const q = pad.getBoundingClientRect(), f = { z, dir: null, k: q.width / 148, x: q.left + q.width / 2 + lean.x, y: q.top + q.height / 2 + lean.y, x0: e.clientX, y0: e.clientY }; fingers.set(id, f); aim(f, e); learn(f, e); return; }
    if (z) { only(z); fingers.set(id, { z }); $(z).classList.add('on'); if (z === 'sw') { if (kind === 'bud') push(P, 'S'); else P.hold = true; } else if (kind === 'bud') push(P, 'T'); else P.held = true; return; }
    if (!on) return; only('cv'); fingers.set(id, { z: 'cv' });
    if (kind === 'bud') { drag = { x0: x, y0: y, n: 0, moved: false, t: now }; return; }
    const r = Math.floor((u * H() - y) / u), c = Math.floor(x / u); if (r < 0 || c < 0 || r >= g.R || c >= g.C || g.st === 'count') return; g.cx = c; g.cy = r; drag = { x0: x, y0: y, n: 0, ax: null };
  }
  function pull(e) { // 盤面を直接なぞる操作
    if (!drag) return; const [x, y] = local(e), u = view.u, P = pl[0], dx = x - drag.x0, dy = y - drag.y0;
    if (kind === 'bud') { const n = Math.trunc(dx / (u * .95)); if (Math.abs(dx) > u * .5) drag.moved = true; while (drag.n !== n) { const s = Math.sign(n - drag.n); push(P, s > 0 ? 'R' : 'L'); drag.n += s; drag.moved = true; } if (dy > u * 1.6 && P.keys.D === undefined) { P.keys.D = 0; drag.moved = drag.soft = true; } else if (dy < u * .8 && drag.soft) { delete P.keys.D; drag.soft = false; } return; }
    if (!drag.ax) { if (Math.max(Math.abs(dx), Math.abs(dy)) < u * .4) return; drag.ax = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; }
    const v = drag.ax === 'x' ? dx : -dy, n = Math.round(v / u); while (drag.n !== n) { const s = Math.sign(n - drag.n); push(P, drag.ax === 'x' ? (s > 0 ? 'R' : 'L') : s > 0 ? 'U' : 'D', true); drag.n += s; }
  }
  function move(id, e) { const f = fingers.get(id); if (!f) return; if (f.z === 'pad') aim(f, e); else if (f.z === 'cv') pull(e); }
  function up(id, e) {
    const f = fingers.get(id), P = pl[0]; if (!f) return; fingers.delete(id);
    if (f.z === 'pad') { used = performance.now(); if (e && Math.hypot(e.clientX - f.x0, e.clientY - f.y0) > 20 * f.k) learn(f, e); steer(f, null); }
    else if (f.z === 'cv') { if (drag && e && mode === 'play') { pull(e); if (kind === 'bud' && !drag.moved && performance.now() - drag.t < 350) push(P, 'S'); } if (drag && drag.soft) delete P.keys.D; drag = null; }
    else { $(f.z).classList.remove('on'); if (kind === 'glass') { if (f.z === 'sw') P.hold = false; else P.held = false; } }
  }
  const sync = e => { const on = new Set([...e.touches].map(t => 't' + t.identifier)); for (const id of [...fingers.keys()]) if (id[0] === 't' && !on.has(id)) up(id); }; // 画面に残っていない指を片づける
  const byTouch = 'ontouchstart' in window, skip = e => byTouch && e.pointerType === 'touch';
  $('app').addEventListener('pointerdown', e => { if (skip(e) || e.button > 0) return; e.preventDefault(); down('p' + e.pointerId, e, e.target); });
  addEventListener('pointermove', e => { if (!skip(e)) move('p' + e.pointerId, e); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (!skip(e)) up('p' + e.pointerId, n === 'pointerup' ? e : null); });
  $('pause').onclick = pause;
  const SOLO = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D', Space: 'S', KeyZ: 'S', KeyX: 'T', ShiftLeft: 'T', ShiftRight: 'T' };
  const DUO = { KeyA: [0, 'L'], KeyD: [0, 'R'], KeyW: [0, 'U'], KeyS: [0, 'D'], KeyF: [0, 'S'], KeyG: [0, 'T'], ArrowLeft: [1, 'L'], ArrowRight: [1, 'R'], ArrowUp: [1, 'U'], ArrowDown: [1, 'D'], Enter: [1, 'S'], ShiftRight: [1, 'T'] };
  const map = c => ses.kind === 'p2' ? DUO[c] : SOLO[c] && [0, SOLO[c]];
  addEventListener('keydown', e => {
    touched = performance.now(); if (e.code === 'KeyP' || e.key === 'Escape') { if (e.repeat) return; if (mode === 'play' || mode === 'idle') { if (demo) $('cend').onclick(); else pause(); } else if (back) { S.play('ui'); back(); } return; }
    if (mode !== 'play' || demo) return; const m = map(e.code); if (!m) return; e.preventDefault(); if (e.repeat) return; S.unlock(); const P = pl[m[0]];
    if (m[1] === 'S') { if (kind === 'bud') push(P, 'S'); else P.hold = true; } else if (m[1] === 'T') { if (kind === 'bud') push(P, 'T'); else P.held = true; } else press(P, m[1]);
  });
  addEventListener('keyup', e => { const m = map(e.code); if (!m) return; const P = pl[m[0]]; if (m[1] === 'S') P.hold = false; else if (m[1] === 'T') P.held = false; else release(P, m[1]); });
  document.addEventListener('mousedown', () => { touched = performance.now(); });
  addEventListener('blur', reset); addEventListener('pagehide', () => { if (!demo) pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!demo) pause(); S.sleep(true); } else { S.sleep(false); check(); } });
  document.addEventListener('contextmenu', e => e.preventDefault());
  /* iPhone の拡大・虫めがね・文字選択を止める。ボタンの反応は、下の touchend で代わりに呼び出す */
  const CLICK = '#pause,#cap button', free = e => e.target.closest && e.target.closest('.ov,.bgd'), big = () => window.visualViewport && visualViewport.scale > 1.01;
  document.addEventListener('touchstart', e => { touched = performance.now(); if (e.cancelable && !free(e) && !(big() && e.touches.length > 1)) e.preventDefault(); sync(e); if (!free(e)) for (const t of e.changedTouches) down('t' + t.identifier, t, t.target); }, { passive: false });
  document.addEventListener('touchmove', e => { if (e.cancelable && ((!free(e) && !big()) || (e.touches.length > 1 && !big()))) e.preventDefault(); sync(e); for (const t of e.changedTouches) move('t' + t.identifier, t); }, { passive: false });
  document.addEventListener('touchcancel', e => { for (const t of e.changedTouches) up('t' + t.identifier); sync(e); });
  let lt = 0;
  document.addEventListener('touchend', e => {
    for (const t of e.changedTouches) up('t' + t.identifier, t); sync(e); S.unlock(); const now = performance.now(), quick = now - lt < 400, ui = free(e); lt = now; if (!e.cancelable || (ui && !quick)) return;
    e.preventDefault(); const p = e.changedTouches[0], b = e.target.closest && e.target.closest(ui ? 'button,a' : CLICK), at = document.elementFromPoint(p.clientX, p.clientY); if (b && !b.disabled && at && b.contains(at)) b.click();
  }, { passive: false });
  for (const n of ['gesturestart', 'gesturechange', 'dblclick', 'selectstart', 'dragstart']) document.addEventListener(n, e => { if (!(n[0] === 'g' && big())) e.preventDefault(); }, { passive: false });
  addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));
  addEventListener('error', e => { if (e.error) crash(e.error); });
  fx = newFx(); A.setTheme(2); resize(); hud(); title(); requestAnimationFrame(frame);
  window.__pp = { fingers, lean, pl, pace, start, lesson, menu, get deaf() { return deaf; }, get sharp() { return sharp; }, get g() { return g; }, get o() { return o; }, get ai() { return ai; }, get mode() { return mode; }, get ses() { return ses; }, get demo() { return demo; }, get prog() { return prog; }, get u() { return view.u; } };
})();
