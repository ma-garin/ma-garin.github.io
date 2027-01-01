(function () {
  'use strict';
  const E = window.Engine, AI = window.AI, S = window.Sound, A = window.Art, K = window.Content, PZ = window.Puzzles, VER = window.VER || { v: '-', t: '-' }, $ = id => document.getElementById(id);
  const cv = $('cv'), cv2 = $('cv2'), fxc = $('fx'), KEY = 'panel-puzzle.', TOP = .55;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches;
  const DIFF = ['やさしい', 'ふつう', 'むずかしい'], CPU = ['よわい', 'ふつう', 'つよい'], FONT = '"Hiragino Sans","Noto Sans JP",sans-serif';
  const load = (k, d) => { try { const v = localStorage.getItem(KEY + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const save = (k, v) => { try { v === null ? localStorage.removeItem(KEY + k) : localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { /* 保存できない環境でも遊べる */ } };

  let g = E.create({ seed: Date.now(), count: 0 }), o = null, ai = null, ses = { kind: 'solo' }, mode = 'title', fx = [], view = [], dpr = 1;
  let rec = load('rec', {}), opt = Object.assign({ snd: 2, pad: touch, hand: 0, big: 1, diff: 0, cpu: 0, speed: 1, lad: 0, round: 0 }, load('opt', {}));
  if (opt.sound === false) opt.snd = 0; delete opt.sound; delete opt.q;
  for (const [k, lo, hi, d] of [['snd', 0, 2, 2], ['hand', 0, 1, 0], ['big', 0, 2, 1], ['diff', 0, 2, 0], ['cpu', 0, 2, 0], ['speed', 1, 99, 1], ['lad', 0, 3, 0], ['round', 0, 5, 0]]) if (!(Number.isInteger(opt[k]) && opt[k] >= lo && opt[k] <= hi)) opt[k] = d; // 壊れた値で動かなくならないように
  let prog = Object.assign({ stage: 0, puzzle: {}, ladder: {}, won: {} }, load('prog', {})), sharp = 3;
  if (!Number.isInteger(prog.stage)) prog.stage = 0; for (const k of ['puzzle', 'ladder', 'won']) if (!prog[k] || typeof prog[k] !== 'object') prog[k] = {}; if (!rec || typeof rec !== 'object') rec = {};
  let drag = null, last = 0, acc = 0, danger = false, trapped = false, undo = [], demo = null, dead = 0, orbs = [], sparks = [], banner = null, back = null, fresh = false;
  const player = () => ({ q: [], keys: {}, sw: [], held: false, up: false }), pl = [player(), player()];
  S.set(opt.snd);
  const setOpt = p => { Object.assign(opt, p); save('opt', opt); }, keep = () => save('prog', prog);
  const newFx = () => [{ parts: [], texts: [], rings: [] }, { parts: [], texts: [], rings: [] }];

  /* ---- 大きさ ---- */
  function size(c, u) {
    const cw = Math.round(u * E.W * dpr), ch = Math.round(u * (E.H + TOP) * dpr); if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; } // 同じ大きさなら作り直さない（iPhone の描画メモリを使い切らないため）
    c.style.width = u * E.W + 'px'; c.style.height = c.height / dpr + 'px';
    return { c, x: c.getContext('2d'), u, art: A.build(Math.max(4, Math.round(u * dpr))) };
  }
  function resize() {
    const cl = $('app').classList; cl.toggle('nopad', !opt.pad); cl.toggle('left', opt.hand === 1); cl.toggle('small', opt.big === 0); cl.toggle('large', opt.big === 2); cl.toggle('demo', !!demo); cl.toggle('undo', g.mode === 'puzzle');
    $('raise').textContent = g.mode === 'puzzle' ? '1手戻す' : 'せり上げ'; cv2.hidden = !o;
    const b = $('stage').getBoundingClientRect(), h = E.H + TOP, bw = b.width - 6, bh = b.height - 6; let u, v = 0;
    dpr = Math.max(1, Math.min(sharp, devicePixelRatio || 1));
    const tall = Math.min(64, bh / h);
    if (!o) u = Math.min(tall, bw / E.W);
    else { // 幅があれば同じ大きさで並べ、なければ相手を小さく出す
      u = Math.min(tall, (bw - 16) / (E.W * 2)); v = u;
      if (u < tall * .85) { u = Math.min(tall, (bw - 16) / (E.W * 1.3)); v = u * .3; }
    }
    u = Math.max(12, Math.floor(u)); v = Math.max(6, Math.floor(v));
    view = [size(cv, u)]; if (o) { view.push(size(cv2, v)); cv2.style.marginTop = Math.max(3, (b.height - cv.height / dpr) / 2) + 'px'; }
    const fw = Math.round(innerWidth * Math.min(2, dpr)), fh = Math.round(innerHeight * Math.min(2, dpr)); if (fxc.width !== fw || fxc.height !== fh) { fxc.width = fw; fxc.height = fh; } else fxc.dirty = true;
    draw();
  }
  const yOf = (q, r, u) => u * E.H - (r + 1 + q.off) * u;

  /* ---- 盤面 ---- */
  function label(cx, s, x, y, px, col, a) {
    cx.globalAlpha = a; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round'; cx.font = `800 ${Math.round(px)}px ${FONT}`;
    cx.lineWidth = px * .26; cx.strokeStyle = '#101830'; cx.strokeText(s, x, y); cx.fillStyle = col; cx.fillText(s, x, y); cx.globalAlpha = 1;
  }
  function card(cx, t, u) { // 連鎖・同時消しの札
    const age = t.L - t.l, k = calm ? 1 : age < 5 ? .5 + age * .16 : age < 9 ? 1.3 - (age - 5) * .075 : 1, px = u * .5;
    cx.save(); cx.globalAlpha = Math.min(1, t.l / 12); cx.translate(t.x * u, t.y * u); cx.scale(k, k); cx.font = `800 ${Math.round(px)}px ${FONT}`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    const w = cx.measureText(t.s).width + u * .44, h = u * .74;
    cx.beginPath(); cx.roundRect(-w / 2, -h / 2, w, h, u * .2); cx.fillStyle = '#101830'; cx.fill(); cx.beginPath(); cx.roundRect(-w / 2 + u * .05, -h / 2 + u * .05, w - u * .1, h - u * .1, u * .16); cx.fillStyle = t.c; cx.fill();
    cx.fillStyle = '#1b1430'; cx.fillText(t.s, 0, px * .05); cx.restore();
  }
  const HEAT = ['#fff', '#fff', '#ffd978', '#ffb14e', '#ff8a5c', '#ff7fb0', '#d6a2ff', '#8fe3ff'];
  function drawBoard(q, V, mine) {
    const { c, x: cx, u, art } = V, w = u * E.W, h = c.height / dpr, C = E.conf(q), F = fx[mine ? 0 : 1], lost = mode === 'over' && (q.result === 'top' || q.result === 'fail');
    const sh = calm ? 0 : q.shake > 0 && mode === 'play' ? Math.sin(q.shake * 1.9) * u * .1 * Math.min(1, q.shake / 20) : lost && dead < 24 ? Math.sin(dead * 2.2) * u * .08 : 0;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.fillStyle = '#0f1629'; cx.fillRect(0, 0, w, h); cx.fillStyle = '#151f38'; for (let x = 1; x < E.W; x += 2) cx.fillRect(x * u, 0, u, h);
    const high = q.mode !== 'puzzle' && !demo && q.grid[E.H - 2].some(p => p);
    if (high) { cx.fillStyle = `rgba(255,80,70,${calm ? .2 : .16 + Math.sin(q.tick / 7) * .08})`; cx.fillRect(0, 0, w, u * 2.2); }
    if (mode === 'pause') return; // 停止中は盤面を隠す
    cx.save(); cx.translate(0, sh);
    for (let r = -1; r < E.H + 1; r++) for (let x = 0; x < E.W; x++) {
      const p = r < 0 ? q.next[x] : q.grid[r][x]; if (!p) continue;
      let px = x * u, py = yOf(q, r, u), sx = 1, sy = 1;
      const el = p.s === E.MATCH ? p.T - p.t : -1, blink = el >= 0 && el < C.flash && (calm || Math.floor(el / 2) % 2 === 0), popped = el >= C.flash + C.face + (p.n + 1) * C.pop, gray = lost && r < dead / 2.5;
      if (p.gb) { if (popped && p.yo === 0) cx.drawImage(art.dim[p.nc], px, py, u, u); else A.garbage(cx, px, py, u, p, blink); if (gray) { cx.fillStyle = 'rgba(40,44,58,.6)'; cx.fillRect(px, py, u, u); } continue; }
      let img = art[r < 0 ? 'dim' : gray ? 'gray' : 'normal'][p.c];
      if (p.s === E.SWAP) px += p.d * u * p.t / E.SWAP_T;
      if (el >= 0) { if (popped) continue; if (el < C.flash) { if (blink) img = art.flash[p.c]; } else { img = art.face[p.c]; const k = C.flash + C.face + (p.n + 1) * C.pop - el; if (k < 5 && !calm) sx = sy = 1 + (5 - k) * .04; } }
      if (p.s === E.LAND && !calm) { const k = Math.sin(p.t / E.LAND_T * Math.PI) * .16; sx = 1 + k * .5; sy = 1 - k; }
      else if (!lost && high && p.s === E.IDLE && r >= 0 && !calm && q.grid[E.H - 3][x]) { const k = Math.abs(Math.sin(q.tick / 8)) * .14; sy = 1 - k; sx = 1 + k * .4; } // 天井が近い列は弾む
      cx.drawImage(img, px + u * (1 - sx) / 2, py + u * (1 - sy) / (sx === sy ? 2 : 1), u * sx, u * sy);
      if (mine && drag && drag.id === p.id) { cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.beginPath(); cx.roundRect(px + 2, py + 2, u - 4, u - 4, u * .19); cx.stroke(); }
    }
    if (q.line != null && q.mode === 'stage' && q.line + q.off > 0) { // クリアライン
      const y = u * E.H - (q.line + q.off) * u, hh = u * .13; cx.fillStyle = '#101830'; cx.fillRect(0, y - hh / 2 - 1, w, hh + 2);
      for (let i = 0; i < 12; i++) { cx.fillStyle = i % 2 ? '#fff' : '#ff6b9a'; cx.fillRect(i * w / 12, y - hh / 2, w / 12, hh); }
    }
    if (!lost && !(mode === 'over')) { // カーソル（横2枚ぶん）
      const z = calm ? 0 : (Math.floor(performance.now() / 270) % 2) * u * .05, X = q.cx * u - z, Y = yOf(q, q.cy, u) - z, w2 = u * 2 + z * 2, h2 = u + z * 2, l = u * .3;
      const path = () => { cx.beginPath(); for (const [a, b, dx, dy] of [[X, Y, 1, 1], [X + w2, Y, -1, 1], [X, Y + h2, 1, -1], [X + w2, Y + h2, -1, -1]]) { cx.moveTo(a + dx * l, b); cx.lineTo(a, b); cx.lineTo(a, b + dy * l); } cx.moveTo(X + w2 / 2 - l * .6, Y); cx.lineTo(X + w2 / 2 + l * .6, Y); cx.moveTo(X + w2 / 2 - l * .6, Y + h2); cx.lineTo(X + w2 / 2 + l * .6, Y + h2); };
      cx.lineCap = cx.lineJoin = 'round'; cx.strokeStyle = '#101830'; cx.lineWidth = Math.max(2, u * .21); path(); cx.stroke(); cx.strokeStyle = '#fff'; cx.lineWidth = Math.max(1, u * .11); path(); cx.stroke();
    }
    cx.restore();
    if (F) {
      for (const p of F.rings) { const k = 1 - p.l / p.L; cx.globalAlpha = (1 - k) * .8; cx.strokeStyle = p.c; cx.lineWidth = u * .1 * (1 - k) + 1; cx.beginPath(); cx.arc(p.x * u, p.y * u, u * (.3 + k * .75), 0, 7); cx.stroke(); }
      for (const p of F.parts) { const s = p.s * u * (.4 + .6 * p.l / p.L); cx.globalAlpha = Math.min(1, p.l / p.L * 1.6); cx.fillStyle = p.c; cx.save(); cx.translate(p.x * u, p.y * u); cx.rotate(p.l * .2); cx.beginPath(); cx.moveTo(0, -s); cx.lineTo(s * .35, -s * .35); cx.lineTo(s, 0); cx.lineTo(s * .35, s * .35); cx.lineTo(0, s); cx.lineTo(-s * .35, s * .35); cx.lineTo(-s, 0); cx.lineTo(-s * .35, -s * .35); cx.fill(); cx.restore(); }
      cx.globalAlpha = 1; for (const t of F.texts) card(cx, t, u);
    }
    if (q.inc.length) { // 降ってくるおじゃまの予告
      let X = u * .12; const k = u * .13;
      for (const a of q.inc) { const hh = Math.min(5, a.h); for (let y = 0; y < hh; y++) { cx.fillStyle = a.m ? '#b9c0ce' : '#8fa2ea'; cx.fillRect(X, u * .1 + y * k * 1.25, a.w * k, k); } if (a.h > 5) label(cx, '×' + a.h, X + a.w * k / 2, u * 1.05, u * .3, '#fff', 1); X += a.w * k + u * .14; if (X > w - u) break; }
    }
    if (q.mode === 'boss') { const k = q.hp / q.hpMax, X = u * .2, W2 = w - u * .4; cx.fillStyle = '#101830'; cx.beginPath(); cx.roundRect(X - 2, u * .14 - 2, W2 + 4, u * .3 + 4, u * .15); cx.fill(); cx.fillStyle = k > .3 ? '#ff6b9a' : '#ffb14e'; if (k > 0) { cx.beginPath(); cx.roundRect(X, u * .14, Math.max(u * .3, W2 * k), u * .3, u * .13); cx.fill(); } }
    if (q.stop > 0 && !q.count && u > 18) label(cx, '停止 ' + Math.ceil(q.stop / 60), w - u * 1.05, u * (q.mode === 'boss' ? .85 : .42), u * .42, '#8fe3ff', 1);
    if (mine && q.count > 0) { const f = (q.count % 60) / 60; label(cx, String(Math.ceil(q.count / 60)), w / 2, h * .36, u * (calm ? 1.9 : 1.6 + f * .8), '#ffd978', 1); if (ses.head) label(cx, ses.head, w / 2, h * .36 - u * 2, u * .62, '#fff', 1); }
    if (mine && banner) { const a = banner.L - banner.l, k = calm ? 1 : Math.min(1, a / 8); label(cx, banner.s, w / 2, h * .38, u * (banner.s.length > 4 ? .8 : 1.1) * (1.6 - .6 * k), banner.c, Math.min(1, banner.l / 10)); }
  }
  let half = 0;
  function draw(live) { if (!view.length) return; drawBoard(g, view[0], true); if (o && view[1] && !(live && ++half % 2)) drawBoard(o, view[1], false); }

  /* ---- 画面全体の演出（攻撃の玉、花火） ---- */
  const screen = (i, x, y) => { const b = (i ? cv2 : cv).getBoundingClientRect(), u = view[i].u; return [b.left + x * u, b.top + y * u]; };
  function drawFx() {
    if (!orbs.length && !sparks.length) { if (fxc.dirty) { fxc.getContext('2d').clearRect(0, 0, fxc.width, fxc.height); fxc.dirty = false; } return; }
    const c = fxc.getContext('2d'), k = Math.min(2, dpr); fxc.dirty = true; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, innerWidth, innerHeight);
    for (const b of orbs) for (let i = 0; i < 7; i++) { const t = Math.max(0, b.t - i * .035), x = b.a[0] + (b.b[0] - b.a[0]) * t, y = b.a[1] + (b.b[1] - b.a[1]) * t - Math.sin(t * Math.PI) * b.h; c.globalAlpha = (1 - i / 7) * .9; c.fillStyle = i ? b.c : '#fff'; c.beginPath(); c.arc(x, y, b.s * (1 - i / 9), 0, 7); c.fill(); }
    for (const p of sparks) { c.globalAlpha = Math.max(0, p.l / p.L); c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.s, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    for (const b of orbs) b.t += .045; orbs = orbs.filter(b => b.t < 1.2);
    for (const p of sparks) { p.x += p.vx; p.y += p.vy; p.vx *= .975; p.vy = p.vy * .975 + .05; p.l--; } sparks = sparks.filter(p => p.l > 0);
  }
  function firework() { const x = innerWidth * (.15 + Math.random() * .7), y = innerHeight * (.12 + Math.random() * .4), c = A.COL[Math.floor(Math.random() * 6)][0]; for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, v = 2 + Math.random() * 2.4; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c, s: 2 + Math.random() * 1.6, l: 60, L: 60 }); } }
  const party = n => { if (calm) return; for (let i = 0; i < n; i++) setTimeout(() => { if (mode === 'over') firework(); }, i * 260); };

  /* ---- 進行 ---- */
  function events(q, i) {
    const F = fx[i], me = i === 0 || ses.kind === 'p2', to = i ? g : o; let landed = false;
    for (const e of q.ev) {
      if (e.e === 'attack') { if (to && !demo) { E.send(to, { w: e.w, h: e.h, m: e.m, k: !!e.k }); const s = F.at || [3, 6]; if (!calm) orbs.push({ a: screen(i, s[0], s[1]), b: screen(1 - i, 3, .4), t: 0, h: 60 + Math.random() * 50, s: Math.min(11, 4 + e.w * e.h * .3), c: e.m ? '#c9d2e4' : HEAT[Math.min(7, 2 + e.h)] }); if (me) S.play('send'); } }
      else if (e.e === 'row') { if (i && ai) AI.rowUp(ai); for (const w of pl[i].sw) w.r++; if (!i || ses.kind === 'p2') continue; }
      else if (e.e === 'pop') {
        if (me) S.play('pop', e.n, e.chain);
        if (!calm && e.r < E.H) { const x = e.x + .5, y = E.H - e.r - q.off - .5, c = e.c < 0 ? '#aebcf5' : A.COL[e.c][0]; F.rings.push({ x, y, c, l: 14, L: 14 }); for (let k = 0; k < (F.parts.length > 70 ? 1 : view[i] && view[i].u > 18 ? 6 : 2); k++) { const a = Math.random() * 6.3, v = .035 + Math.random() * .055; F.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .03, s: .1 + Math.random() * .12, c: k % 3 ? c : '#fff', l: 28, L: 28 }); } }
      } else if (e.e === 'match') {
        if (me) { S.play('match', e.n, e.chain); if (e.chain > 2 && e.link) S.play('fanfare', e.chain); }
        const x = Math.max(1.3, Math.min(E.W - 1.3, e.x + 1)), y = Math.max(1.3, E.H - e.r - 1 - q.off - .3); F.at = [x, y];
        if (e.link) F.texts.push({ s: e.chain + '連鎖', x, y, c: HEAT[Math.min(7, e.chain)], l: 64, L: 64 });
        if (e.n > 3) F.texts.push({ s: e.n + '枚', x, y: y + (e.link ? .85 : 0), c: '#fff', l: 64, L: 64 });
      } else if (e.e === 'hit') { S.play('hit'); q.shake = Math.max(q.shake, 1); if (!calm) { const a = screen(0, ...(F.at || [3, 6])); orbs.push({ a, b: screen(0, 3, .3), t: 0, h: 30, s: 5 + e.n * .4, c: '#ff8ab0' }); } }
      else if (e.e === 'thud') S.play('thud', me ? e.n : 1);
      else if (e.e === 'go') { if (i === 0) { S.play('go'); banner = { s: 'スタート', c: '#ffd978', l: 40, L: 40 }; } }
      else if (e.e === 'count') { if (i === 0) S.play('count'); }
      else if (me) { if (e.e === 'land') landed = true; else if (e.e === 'swap' || e.e === 'level') S.play(e.e); }
    }
    if (landed) S.play('land');
    q.ev.length = 0;
  }
  function moveFx() {
    for (const F of fx) {
      for (const p of F.parts) { p.x += p.vx; p.y += p.vy; p.vy += .004; p.l--; }
      for (const t of F.texts) { t.y -= .01; t.l--; } for (const p of F.rings) p.l--;
      F.parts = F.parts.filter(p => p.l > 0); F.texts = F.texts.filter(t => t.l > 0); F.rings = F.rings.filter(p => p.l > 0);
    }
    if (banner && --banner.l <= 0) banner = null;
  }
  function doSwap(q, r, x) {
    if (q.mode !== 'puzzle' || demo) return E.swap(q, r, x);
    q.ev.length = 0; const s = JSON.stringify(q); if (!E.swap(q, r, x)) return false; undo.push(s); return true;
  }
  function back1() { if (g.mode !== 'puzzle' || !undo.length) return; g = E.adopt(JSON.parse(undo.pop())); g.ev = []; S.play('undo'); }
  const DAS = 20, KEY_DAS = 10, fingers = new Map(); // 指の番号 → いま受け持っている部品
  function control(q, P) {
    const k = P.keys, x = q.cx, y = q.cy, go = n => { if (n === 'L') q.cx = Math.max(0, q.cx - 1); else if (n === 'R') q.cx = Math.min(E.W - 2, q.cx + 1); else if (n === 'U') q.cy = Math.min(E.H - 1, q.cy + 1); else if (n === 'D') q.cy = Math.max(0, q.cy - 1); };
    // 押した順に処理する。入れ替えは、押したときの枠の位置で行う
    while (P.q.length) { const n = P.q.shift(); if (n === 'S') { if (P.sw.length < 2) P.sw.push({ r: q.cy, x: q.cx, t: 10 }); } else { go(n); break; } }
    for (const n in k) { const t = ++k[n]; if (t > (touch ? DAS : KEY_DAS)) go(n); } // 押し続けると、待ちのあとは1コマに1マス進む
    if (x !== q.cx || y !== q.cy) S.play('move');
    if (P.sw.length && doSwap(q, P.sw[0].r, P.sw[0].x)) P.sw.shift(); // すぐ入れ替えられないときは少しだけ待つ。溜めすぎると遅れて動くので、2回ぶん・10コマで捨てる
    P.sw = P.sw.filter(w => --w.t > 0);
  }
  function dragging() {
    if (!drag) return;
    const at = E.find(g, drag.id); if (!at) { drag = null; return; }
    const p = g.grid[at[0]][at[1]]; if (p.s === E.HOVER || p.s === E.FALL || p.s === E.MATCH) { drag = null; return; }
    const t = Math.max(0, Math.min(E.W - 1, Math.floor(drag.x / view[0].u))), d = Math.sign(t - at[1]), x = at[1] + (d < 0 ? -1 : 0);
    if (d && doSwap(g, at[0], x)) { g.cy = at[0]; g.cx = x; }
  }
  const quiet = q => E.idle(q) && q.grid.every(r => r.every(p => !p || p.s === E.IDLE));
  function play1() { // お手本を1コマ進める
    const D = demo, s = D.steps[D.i]; if (!s) { if (!D.done) { D.done = true; if (D.end) D.end(); } return; }
    D.t++; let ok = false;
    if (s.say !== undefined) { $('say').textContent = s.say; ok = true; }
    else if (s.to) { if (g.cy === s.to[0] && g.cx === s.to[1]) ok = true; else if (D.t % (D.quick || 8) === 0) { if (g.cy !== s.to[0]) g.cy += Math.sign(s.to[0] - g.cy); else g.cx += Math.sign(s.to[1] - g.cx); S.play('move'); } }
    else if (s.swap) ok = E.swap(g, g.cy, g.cx) || D.t > 200;
    else if (s.wait) ok = D.t >= s.wait;
    else if (s.settle) ok = D.t > 6 && quiet(g);
    if (ok) { D.i++; D.t = 0; }
  }
  const store = () => { if (!demo && ses.kind !== 'p2') save('game', { v: 3, ses, g, o, ai, undo: undo.slice(-20) }); };
  const raiseOn = P => { const v = P.held || P.up; P.up = false; return v; }; // 短く押しただけでも1コマは必ず伝える
  function tick() {
    if (demo) play1(); else { control(g, pl[0]); dragging(); if (ses.kind === 'p2') control(o, pl[1]); }
    E.step(g, raiseOn(pl[0])); events(g, 0);
    if (o) { E.step(o, ses.kind === 'p2' ? raiseOn(pl[1]) : AI.tick(o, ai)); events(o, 1); }
    moveFx();
    const d = g.mode !== 'puzzle' && !demo && g.grid[E.H - 3].some(p => p);
    if (d !== danger) S.danger(danger = d);
    if (!demo && (g.over || (o && o.over))) return finish();
    if (g.tick % 300 === 1) store();
  }
  const clock = t => { const s = Math.max(0, Math.floor(t / 60)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const left = () => { let n = 0; g.grid.forEach((r, i) => r.forEach(p => { if (p && (g.mode === 'puzzle' || i >= g.line)) n++; })); return n; };
  function hud() {
    let a = ['スコア', g.score], b = ['タイム', clock(g.tick)], c = ['スピード', g.speed];
    if (demo && g.mode !== 'puzzle') { a = ['お手本', ses.name]; b = c = ['', '']; }
    else if (g.mode === 'score') b = ['のこり', clock(E.LIMIT_T - g.tick + 59)];
    else if (g.mode === 'puzzle') { a = ['のこり回数', g.moves]; b = ['パネル', left() + '枚']; c = ['問題', ses.name]; }
    else if (g.mode === 'stage') { b = g.line < 0 ? ['ラインまで', -g.line + '段'] : ['のこり', left() + '枚']; c = ['面', ses.name]; }
    else if (g.mode === 'boss') { b = ['相手の体力', g.hp]; c = ['面', ses.name]; }
    else if (ses.kind === 'ladder') c = ['相手', `${ses.n + 1}/${K.LADDER[ses.diff].n}`];
    [a, b, c].forEach((v, i) => { const l = $('l' + (i + 1)), t = $('v' + (i + 1)); l.parentNode.hidden = !v[0]; if (l.textContent !== v[0]) l.textContent = v[0]; if (t.textContent !== String(v[1])) t.textContent = v[1]; });
  }
  let slow = 0, seen = 0, late = 0, work = 0;
  function pace(dt, ms) { // 描画が追いつかない端末でだけ、絵の細かさを下げる。低電力モードの毎秒30回は「遅い」と数えない。終了すると元に戻る
    seen++; work += ms; if (dt > 24) slow++; if (dt > 42) late++; if (seen < 90) return;
    if (dpr > 1 && ((slow > 40 && work / seen > 9) || late > 20)) { sharp = Math.max(1, dpr - .5); resize(); } seen = slow = late = work = 0;
  }
  function crash(e) { // 異常が起きても固まらせず、戻れる画面を出す。保存は直前（5秒以内）のものが残る
    if (mode === 'crash') return; mode = 'crash'; try { console.warn(e); S.song(null); } catch (_) { /* 続行 */ }
    document.body.classList.add('menu'); show(`<h2>問題が起きました</h2><p>途中の盤面は、少し前の状態で残っています。</p>${btn('rl', '続きから開き直す', 'main')}${btn('cl', '途中の盤面を消してタイトルへ')}`, { rl: () => location.reload(), cl: () => { save('game', null); location.reload(); } });
  }
  function frame(t) { requestAnimationFrame(frame); try { paint(t); } catch (e) { crash(e); } }
  function paint(t) {
    const dt = Math.min(100, t - last); last = t;
    drawFx();
    if (mode !== 'play' && mode !== 'over') { seen = slow = late = work = 0; return; }
    acc += dt * .06; if (acc < 1) return; // 120Hz の画面でも、盤面が進んだときだけ描く
    const t0 = performance.now();
    while (acc >= 1) { acc--; if (mode === 'play') tick(); else if (mode === 'over') { dead++; moveFx(); } }
    hud(); draw(true); if (mode === 'play') pace(dt, performance.now() - t0);
  }

  /* ---- 画面 ---- */
  let deaf = 0, hush = false, touched = 0;
  const trap = () => { if (!trapped) { trapped = true; history.pushState({ pp: 1 }, ''); } };
  function showLate(html, acts, cb) { // 遊んでいる最中に出る画面。連打の指がボタンを押してしまわないよう、少しの間（連打が続く間は最長2.5秒）受け付けない
    hush = true; show(html, acts, cb); hush = false; const t0 = performance.now(); deaf = t0 + 700; $('box').classList.add('wait');
    const w = () => { const n = performance.now(); if (!deaf) return; if (touched > deaf - 400 && touched < deaf) deaf = Math.min(t0 + 2500, touched + 400); if (n < deaf) setTimeout(w, 60); else $('box').classList.remove('wait'); }; w();
  }
  const isDeaf = () => performance.now() < deaf || (touched && touched < deaf && touched > deaf - 2600);
  document.addEventListener('click', e => { if (deaf && isDeaf()) { e.stopPropagation(); e.preventDefault(); } }, true);
  function ask(text, yes, no) { show(`<h2>確認</h2><p>${text}</p>${btn('yes', '新しく始める', 'main')}${btn('no', '戻る')}`, { yes, no }, no); }
  const over1 = (f, no) => { const s = saved(); if (!s || s.ses.kind === 'puzzle') return f(); ask(`続きの盤面（${label1(s)}）があります。新しく始めると消えます。`, f, no); };
  function show(html, acts, cb) {
    $('box').innerHTML = html; $('ov').hidden = false; $('ov').scrollTop = 0; back = cb || null; if (cb) trap(); if (!hush) { deaf = 0; $('box').classList.remove('wait'); }
    for (const [id, f] of Object.entries(acts)) $(id).onclick = () => { S.unlock(); S.play('ui'); f(); };
    const m = $('box').querySelector('.main'); if (m && !touch) m.focus({ preventScroll: true });
  }
  const btn = (id, s, c) => `<button id="${id}" class="${c || ''}">${s}</button>`;
  const seg = (id, names, v, lock) => `<div class="seg">${names.map((n, i) => `<button id="${id}${i}" aria-pressed="${i === v}" ${lock && lock(i) ? 'disabled' : ''}>${n}</button>`).join('')}</div>`;
  const pick = (id, names, f) => Object.fromEntries(names.map((_, i) => [id + i, () => f(i)]));
  const row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
  function reset() { drag = null; for (const P of pl) Object.assign(P, player()); fingers.clear(); lean.x = lean.y = 0; lean.at = used = -1e9; for (const e of $('app').querySelectorAll('.on')) e.classList.remove('on'); }
  function begin(s, q, r, a) { // すべての遊びはここから始まる
    ses = s; g = q; o = r || null; ai = a || null; g.ev = []; if (o) o.ev = [];
    reset(); fx = newFx(); acc = 0; danger = false; dead = 0; orbs = []; sparks = []; banner = null; S.danger(false); A.setTheme(s.theme || 0);
    mode = 'play'; document.body.classList.remove('menu'); $('ov').hidden = true; if (document.activeElement) document.activeElement.blur();
    back = null; deaf = 0; trap(); S.unlock(); S.song(s.song || 'play'); resize(); store(); hud();
  }
  const seed = () => (Date.now() ^ (Math.random() * 1e9)) | 0;
  const start = {
    solo(m) { demo = null; undo = []; begin({ kind: 'solo', m, theme: [0, 4, 9][opt.diff] + (m === 'score' ? 1 : 0), name: m === 'score' ? 'スコアアタック' : 'エンドレス' }, E.create({ mode: m, diff: opt.diff, speed: m === 'endless' ? opt.speed : 1, seed: seed() })); },
    stage(n) { demo = null; undo = []; const T = K.STAGES[n], name = T.name; begin({ kind: 'stage', n, theme: T.theme, song: T.mode === 'boss' ? 'boss' : 'play', name, head: T.mode === 'boss' ? name : 'ステージ ' + name }, E.create({ mode: T.mode, diff: T.diff, speed: T.speed, line: T.line, hp: T.hp, seed: seed() })); },
    puzzle(n) { demo = null; undo = []; const T = PZ[n]; begin({ kind: 'puzzle', n, theme: Math.floor(n / 10) + 1, song: 'think', name: pname(n) }, E.create({ mode: 'puzzle', diff: 1, rows: T.r.split('/'), moves: T.k, count: 0, seed: 1 })); g.cy = 1; draw(); },
    ladder(d, n, cont) { demo = null; undo = []; const R = K.rival(d, n), s = seed(), c = { mode: 'vs', diff: K.LADDER[d].diff, speed: R.speed, seed: s }; begin({ kind: 'ladder', diff: d, n, cont: cont || 0, theme: R.theme, song: R.boss ? 'boss' : 'battle', head: `${n + 1}人目` }, E.create(c), E.create(c), AI.create(R.lv)); },
    free() { demo = null; undo = []; const c = { mode: 'vs', diff: opt.cpu, seed: seed() }; begin({ kind: 'free', cpu: opt.cpu, theme: 6 + opt.cpu, song: 'battle', head: CPU[opt.cpu] }, E.create(c), E.create(c), AI.create([-1.5, 5, 9][opt.cpu])); },
    p2() { demo = null; undo = []; const c = { mode: 'vs', diff: 1, seed: seed() }; begin({ kind: 'p2', theme: 2, song: 'battle' }, E.create(c), E.create(c)); }
  };
  const pname = n => `${Math.floor(n / 10) + 1}-${n % 10 + 1}`;
  const again = () => ses.kind === 'solo' ? start.solo(ses.m) : ses.kind === 'stage' ? start.stage(ses.n) : ses.kind === 'puzzle' ? start.puzzle(ses.n) : ses.kind === 'ladder' ? start.ladder(ses.diff, ses.n, ses.cont) : start[ses.kind]();
  const NAME = { stage: 'ステージクリア', puzzle: 'パズル', ladder: '勝ち抜き対戦', free: '1回対戦' };
  const label1 = s => (NAME[s.ses.kind] || s.ses.name) + (s.ses.kind === 'ladder' ? ` ${s.ses.n + 1}人目` : s.ses.kind === 'stage' || s.ses.kind === 'puzzle' ? ' ' + s.ses.name : '');
  const sound1 = q => !!q && Array.isArray(q.grid) && q.grid.length === E.ROWS && q.grid.every(r => Array.isArray(r) && r.length === E.W) && Array.isArray(q.next) && q.next.length === E.W && Array.isArray(q.inc) && ['off', 'score', 'stop', 'tick', 'chain', 'speed', 'seed', 'nid', 'count'].every(k => Number.isFinite(q[k])) && q.cx >= 0 && q.cx < E.W - 1 && q.cy >= 0 && q.cy < E.H && [0, 1, 2].includes(q.diff) && (q.v !== 3 || (Array.isArray(q.air) && q.air.length === E.ROWS && q.air.every(r => Array.isArray(r) && r.length === E.W) && ['sub', 'rt', 'pre', 'act', 'actP'].every(k => Number.isFinite(q[k]))));
  const intact = s => { try { const k = s.ses.kind, vs = k === 'ladder' || k === 'free'; return sound1(s.g) && (vs ? sound1(s.o) && Array.isArray(s.ai.to) : !s.o) && (vs || k === 'solo' || (k === 'stage' && !!K.STAGES[s.ses.n]) || (k === 'puzzle' && !!PZ[s.ses.n])); } catch (e) { return false; } };
  function saved() {
    let s = load('game', null);
    if (s && s.v === 2 && s.g) s = { v: 3, g: s.g, o: s.o, ai: s.ai, ses: s.g.mode === 'vs' ? { kind: 'free', cpu: s.g.diff, theme: 6, song: 'battle' } : { kind: 'solo', m: s.g.mode, name: s.g.mode === 'score' ? 'スコアアタック' : 'エンドレス' } };
    if (s && !(s.v === 3 && s.g && s.ses && !s.g.over && intact(s))) { save('game', null); s = null; }
    if (s) { E.adopt(s.g); if (s.o) E.adopt(s.o); }
    return s;
  }
  function title() {
    mode = 'title'; demo = null; document.body.classList.add('menu'); S.song('title'); S.danger(false); reset(); orbs = []; sparks = []; A.setTheme(0);
    if (fresh && navigator.onLine !== false) { location.reload(); return; }
    const s = saved(), nm = s && label1(s);
    show(`<h1><img src="card.webp" width="960" height="540" alt="パネルパズル（仮）"></h1>${s ? btn('cont', `続きから（${nm}）`, 'main') : ''}<div class="two">${btn('m3', '勝ち抜き対戦')}${btn('m1', 'ステージクリア')}${btn('m2', 'パズル')}${btn('m4', '1回対戦')}${btn('m5', 'エンドレス')}${btn('m6', 'スコアアタック')}</div>${touch ? '' : btn('m7', '2人で対戦（キーボード）')}<div class="four">${btn('dem', 'お手本')}${btn('how', '遊び方')}${btn('rec', '記録')}${btn('set', '設定')}</div><a class="link" href="../himori/">ゲーム一覧へ戻る</a>`,
      Object.assign({ m1: stages, m2: () => puzzles(opt.round), m3: ladder, m4: () => setup('vs'), m5: () => setup('endless'), m6: () => setup('score'), dem: () => lesson(0), how: () => help(title), rec: records, set: () => settings(title) }, touch ? {} : { m7: two }, s ? { cont: () => { demo = null; undo = s.undo || []; if (s.ses.kind === 'ladder') s.ai.lv = K.rival(s.ses.diff, s.ses.n).lv; if (s.ses.kind === 'free' && s.ses.cpu === 0) s.ai.lv = -1.5; begin(s.ses, s.g, s.o, s.ai); } } : {}));
  }
  function setup(m) {
    const vs = m === 'vs', names = vs ? CPU : DIFF, v = vs ? opt.cpu : opt.diff, r = rec[m + v], sp = n => { setOpt({ speed: Math.max(1, Math.min(99, opt.speed + n)) }); setup(m); };
    show(`<h2>${vs ? '1回対戦' : m === 'score' ? 'スコアアタック（2分）' : 'エンドレス'}</h2><h3>${vs ? '相手の強さ' : '難しさ'}</h3>${seg('d', names, v)}${m === 'endless' ? `<h3>始めのスピード</h3><div class="step"><button id="s0">−10</button><button id="s1">−1</button><b>${opt.speed}</b><button id="s2">＋1</button><button id="s3">＋10</button></div>` : ''}<p>${vs ? (r ? `${r.win || 0}勝 ${r.lose || 0}敗` : 'まだ対戦していません') : r ? `ベスト ${r.score} 点／最大 ${r.chain} 連鎖` : 'まだ記録がありません'}</p>${btn('go', '始める', 'main')}${btn('bk', '戻る')}`,
      Object.assign(pick('d', names, i => { setOpt(vs ? { cpu: i } : { diff: i }); setup(m); }), { go: () => over1(() => vs ? start.free() : start.solo(m), () => setup(m)), bk: title }, m === 'endless' ? { s0: () => sp(-10), s1: () => sp(-1), s2: () => sp(1), s3: () => sp(10) } : {}), title);
  }
  function stages() {
    const N = K.STAGES.length, u = Math.min(prog.stage, N - 1);
    show(`<h2>ステージクリア</h2><p>クリアラインより上のパネルを全部消すと、次の面へ進みます。特別面と最終面は、同時消しと連鎖だけが効きます。</p>${btn('go', prog.stage >= N ? '最初から遊ぶ' : `${K.STAGES[u].name} から始める`, 'main')}<div class="grid">${K.STAGES.map((s, i) => `<button id="q${i}" class="${s.mode === 'boss' ? 'wide ' : ''}${i < prog.stage ? 'done' : i === prog.stage ? 'now' : ''}" ${i > prog.stage ? 'disabled' : ''}>${s.name}</button>`).join('')}</div>${btn('bk', '戻る')}`,
      Object.assign(pick('q', K.STAGES, i => over1(() => start.stage(i), stages)), { go: () => over1(() => start.stage(prog.stage >= N ? 0 : u), stages), bk: title }), title);
  }
  function puzzles(r) {
    setOpt({ round: r }); const done = i => prog.puzzle[i], cnt = Object.keys(prog.puzzle).length;
    show(`<h2>パズル</h2><p>決められた回数の入れ替えで、パネルを全部消します。${PZ.length}問中 ${cnt}問クリア</p><h3>ラウンド</h3>${seg('r', [1, 2, 3, 4, 5, 6], r)}<div class="grid">${PZ.slice(r * 10, r * 10 + 10).map((_, i) => `<button id="q${i}" class="${done(r * 10 + i) ? 'done' : ''}">${r + 1}-${i + 1}</button>`).join('')}</div>${btn('bk', '戻る')}`,
      Object.assign(pick('r', [0, 1, 2, 3, 4, 5], puzzles), pick('q', new Array(10).fill(0), i => over1(() => start.puzzle(r * 10 + i), () => puzzles(r))), { bk: title }), title);
  }
  function ladder() {
    const d = opt.lad, L = K.LADDER[d], at = (prog.ladder[d] || {}).n || 0, w = prog.won[d];
    show(`<h2>勝ち抜き対戦</h2><p>${L.n}人の相手と、1人ずつ順に戦います。先へ進むほど相手が強くなります。</p><h3>難しさ</h3>${seg('d', K.LADDER.map((l, i) => i === 3 && !prog.won[2] ? '？' : l.name), d, i => i === 3 && !prog.won[2])}<p>${w ? (w === 1 ? 'コンティニューなしで勝ち抜き済み' : '勝ち抜き済み') : at ? `${at}人に勝利` : 'まだ挑戦していません'}${prog.won[2] ? '' : '。むずかしいを勝ち抜くと、4つ目が選べます'}</p>${at ? btn('go', `${at + 1}人目から続ける`, 'main') + btn('ne', '1人目から始める') : btn('go', '始める', 'main')}${btn('bk', '戻る')}`,
      Object.assign(pick('d', K.LADDER, i => { setOpt({ lad: i }); ladder(); }), { go: () => over1(() => start.ladder(d, at, (prog.ladder[d] || {}).cont), ladder), bk: title }, at ? { ne: () => over1(() => start.ladder(d, 0, 0), ladder) } : {}), title);
  }
  function two() { show(`<h2>2人で対戦</h2><table>${row('左の人：移動', 'W A S D')}${row('左の人：入れ替え', 'F')}${row('左の人：せり上げ', 'G')}${row('右の人：移動', '矢印')}${row('右の人：入れ替え', 'Enter')}${row('右の人：せり上げ', '右 Shift')}</table>${btn('go', '始める', 'main')}${btn('bk', '戻る')}`, { go: start.p2, bk: title }, title); }
  function records() {
    const e = Object.keys(prog.puzzle).length, f = k => rec[k] ? `${rec[k].score}点 ${rec[k].chain}連鎖` : '－';
    show(`<h2>記録</h2><table>${DIFF.map((d, i) => row('エンドレス ' + d, f('endless' + i))).join('')}${DIFF.map((d, i) => row('スコアアタック ' + d, f('score' + i))).join('')}${row('ステージクリア', `${Math.min(prog.stage, K.STAGES.length)}/${K.STAGES.length} 面`)}${row('パズル', `${e}/${PZ.length} 問`)}${K.LADDER.slice(0, prog.won[2] ? 4 : 3).map((l, i) => row('勝ち抜き ' + l.name, prog.won[i] ? '達成' : `${(prog.ladder[i] || {}).n || 0}/${l.n} 人`)).join('')}${CPU.map((d, i) => row('1回対戦 ' + d, rec['vs' + i] ? `${rec['vs' + i].win || 0}勝 ${rec['vs' + i].lose || 0}敗` : '－')).join('')}</table>${btn('bk', '戻る', 'main')}`, { bk: title }, title);
  }
  function settings(b) {
    show(`<h2>設定</h2><h3>音</h3>${seg('a', ['なし', '効果音だけ', '曲と効果音'], opt.snd)}<h3>十字キーとボタン</h3>${seg('p', ['出す', '隠す'], opt.pad ? 0 : 1)}<p>隠すと盤面が大きくなり、パネルをなぞって動かします。</p>${opt.pad ? `<h3>ボタンの大きさ</h3>${seg('b', ['小', '標準', '大'], opt.big)}<h3>「入れ替え」の位置</h3>${seg('h', ['右', '左'], opt.hand)}` : ''}${btn('bk', '戻る', 'main')}${mode === 'title' ? btn('upd', '更新を確認') : ''}<p class="ver">版 ${VER.t}（${VER.v}）</p>`,
      Object.assign(pick('a', [0, 1, 2], i => { setOpt({ snd: i }); S.set(i); settings(b); }), pick('p', [0, 1], i => { setOpt({ pad: !i }); resize(); settings(b); }), opt.pad ? Object.assign(pick('b', [0, 1, 2], i => { setOpt({ big: i }); resize(); settings(b); }), pick('h', [0, 1], i => { setOpt({ hand: i }); resize(); settings(b); })) : {}, mode === 'title' ? { upd: update } : {}, { bk: b }), b);
  }
  function help(b) {
    show(`<h2>遊び方</h2><ul><li>白い枠の中の2枚を、左右に入れ替えます</li><li>同じ絵柄が縦か横に3枚以上並ぶと消えます</li><li>消えたあとに落ちたパネルがまたそろうと連鎖です。消えている間も、ほかのパネルを動かせます</li>${opt.pad && touch ? `<li>十字キーは、絵から外れても${opt.hand === 1 ? '右下' : '左下'}のどこでも効きます。親指が少しずれても、ずれに合わせて動きます</li>` : ''}<li>4枚以上の同時消しと連鎖のあとは、せり上がりがしばらく止まります</li><li>パネルが一番上に届き、止まる時間もなくなると終了です。対戦では、そのあと少しだけ猶予があります</li><li>対戦では、同時消しと連鎖でおじゃまパネルを送ります。「！」を3枚消すと鉄のおじゃまです</li></ul><p>画面：十字キーで枠を動かし、「入れ替え」を押します。盤面のパネルを横になぞっても動きます</p><p>キーボード：矢印、スペースかZで入れ替え、Shift でせり上げ、P で一時停止</p>${btn('bk', '戻る', 'main')}`, { bk: b }, b);
  }
  function runDemo(name, q, steps, theme, end) { demo = { steps, i: 0, t: 0, end }; begin({ kind: 'demo', name, theme, song: 'think' }, q); }
  function lesson(n) {
    const L = K.LESSONS[n], q = E.create({ mode: 'demo', diff: 0, rows: L.rows, count: 0, seed: 5 }); q.cx = 2; q.cy = 3;
    if (L.gar) { q.gar = true; for (const [r, x, w, h] of L.gar) { const gb = q.nid++; for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) q.grid[r + y][x + i] = { id: q.nid++, gb, w, h, xo: i, yo: y, m: false, s: 0, t: 0, seen: true }; } }
    runDemo(`${n + 1}/${K.LESSONS.length} ${L.title}`, q, L.steps, n + 1); $('cnext').hidden = n >= K.LESSONS.length - 1;
    $('cpre').onclick = () => lesson(n); $('cend').onclick = title; $('cnext').onclick = () => lesson(n + 1);
  }
  function answer(n) {
    const T = PZ[n], q = E.create({ mode: 'puzzle', diff: 1, rows: T.r.split('/'), moves: T.k, count: 0, seed: 1 }), steps = [{ say: 'お手本です。' }, { wait: 40 }];
    T.p.forEach((m, i) => steps.push({ say: `${i + 1}手目` }, { to: m }, { wait: 24 }, { swap: 1 }, { settle: 1 }, { wait: 20 })); steps.push({ say: '全部消えました。' });
    runDemo(pname(n), q, steps, Math.floor(n / 10) + 1); $('cnext').hidden = true; $('cpre').onclick = () => answer(n); $('cend').onclick = () => start.puzzle(n);
  }
  function pause() {
    if (mode !== 'play') return; if (demo) { $('cend').onclick(); return; }
    mode = 'pause'; reset(); S.song('think'); S.danger(false); store(); draw(); paused();
  }
  function resume() { mode = 'play'; $('ov').hidden = true; if (document.activeElement) document.activeElement.blur(); S.unlock(); S.song(ses.song || 'play'); S.danger(danger); resize(); }
  function paused() {
    const pz = ses.kind === 'puzzle';
    show(`<h2>一時停止</h2>${btn('res', '再開する', 'main')}${pz ? btn('ans', 'お手本を見る') : ''}${ses.kind === 'p2' ? '' : btn('re', '最初からやり直す')}<div class="two">${btn('how', '遊び方')}${btn('set', '設定')}</div>${btn('ttl', ses.kind === 'p2' ? 'タイトルへ' : 'タイトルへ（続きは残ります）')}`,
      Object.assign({ res: resume, how: () => help(paused), set: () => settings(paused), ttl: title }, pz ? { ans: () => answer(ses.n) } : {}, ses.kind === 'p2' ? {} : { re: pz ? again : () => ask('いまの盤面は消えます。最初からやり直しますか。', again, paused) }), resume);
  }
  function finish() {
    const win = o ? o.over && !g.over : g.result === 'clear' || g.result === 'time', kind = ses.kind; let h, rows = [], acts = [], delay = 1100;
    mode = 'over'; dead = 0; reset(); S.song(null); S.danger(false); S.play(win ? 'win' : 'over'); save('game', null); hud();
    const stats = [['最大連鎖', g.maxChain], ['最大同時消し', g.maxCombo + '枚'], ['時間', clock(g.tick)]];
    if (kind === 'solo') {
      const k = ses.m + g.diff, old = rec[k] || {}; h = g.score > (old.score || 0) ? 'ベスト更新' : g.result === 'time' ? '時間です' : 'ゲーム終了';
      rec[k] = { score: Math.max(old.score || 0, g.score), chain: Math.max(old.chain || 1, g.maxChain) }; save('rec', rec);
      rows = [['スコア', g.score], [`ベスト（${DIFF[g.diff]}）`, rec[k].score], ...stats]; acts = [['もう一度', again], ['タイトルへ', title]]; if (h === 'ベスト更新') party(4);
    } else if (kind === 'stage') {
      const n = ses.n, special = K.STAGES[n].mode === 'boss' && n < K.STAGES.length - 1, end = n === K.STAGES.length - 1;
      if (win || special) { prog.stage = Math.max(prog.stage, n + 1); keep(); }
      h = win ? (end ? '全ステージクリア' : `${ses.name} クリア`) : `${ses.name} 失敗`; rows = [['スコア', g.score], ...stats]; if (win) party(end ? 24 : 3);
      acts = win ? [[end ? '面を選ぶ' : '次の面へ', end ? stages : () => start.stage(n + 1)], [end ? 'タイトルへ' : '面を選ぶ', end ? title : stages]] : [['やり直す', again], ...(special ? [['次の面へ進む', () => start.stage(n + 1)]] : []), ['面を選ぶ', stages]];
    } else if (kind === 'puzzle') {
      const n = ses.n; delay = win ? 900 : 500; if (win) { prog.puzzle[n] = 1; keep(); party(2); } h = win ? `${ses.name} クリア` : '回数がなくなりました';
      acts = win ? [n + 1 < PZ.length ? ['次の問題へ', () => start.puzzle(n + 1)] : ['問題を選ぶ', () => puzzles(5)], ['問題を選ぶ', () => puzzles(Math.floor(n / 10))]].slice(0, n + 1 < PZ.length ? 2 : 1) : [['1手戻す', () => { const u = undo; const s = ses; const q = JSON.parse(u.pop()); begin(s, q); undo = u; }], ['最初からやり直す', again], ['お手本を見る', () => answer(n)], ['問題を選ぶ', () => puzzles(Math.floor(n / 10))]];
    } else if (kind === 'ladder') {
      const d = ses.diff, L = K.LADDER[d], end = win && ses.n === L.n - 1; rows = stats;
      if (win) { prog.ladder[d] = end ? { n: 0 } : { n: ses.n + 1, cont: ses.cont }; if (end) prog.won[d] = !ses.cont || prog.won[d] === 1 ? 1 : 2; }
      else prog.ladder[d] = { n: ses.n, cont: ses.cont + 1 }; keep();
      h = end ? `${L.name} 勝ち抜き達成` : win ? `${ses.n + 1}人目に勝利` : `${ses.n + 1}人目に敗北`; if (win) party(end ? 24 : 3);
      if (end) rows = [['コンティニュー', ses.cont ? ses.cont + '回' : 'なし'], ...stats];
      acts = end ? [['タイトルへ', title]] : win ? [[`${ses.n + 2}人目へ`, () => start.ladder(d, ses.n + 1, ses.cont)], ['タイトルへ', title]] : [['コンティニュー', () => start.ladder(d, ses.n, ses.cont + 1)], ['タイトルへ', title]];
    } else if (kind === 'free') {
      const k = 'vs' + ses.cpu, old = rec[k] || {}; rec[k] = { win: (old.win || 0) + (win ? 1 : 0), lose: (old.lose || 0) + (win ? 0 : 1) }; save('rec', rec);
      h = win ? 'あなたの勝ち' : 'あなたの負け'; rows = [[`通算（${CPU[ses.cpu]}）`, `${rec[k].win}勝 ${rec[k].lose}敗`], ...stats]; acts = [['もう一度', again], ['タイトルへ', title]]; if (win) party(5);
    } else { h = g.over && o.over ? '引き分け' : win ? '左の人の勝ち' : '右の人の勝ち'; party(5); acts = [['もう一度', again], ['タイトルへ', title]]; rows = [['時間', clock(g.tick)]]; }
    banner = win ? { s: kind === 'stage' || kind === 'puzzle' ? 'クリア' : g.result === 'time' ? '終了' : '勝ち', c: '#ffd978', l: 70, L: 70 } : null; draw();
    setTimeout(() => { if (mode !== 'over') return; showLate(`<h2>${h}</h2>${rows.length ? `<table>${rows.map(r => row(...r)).join('')}</table>` : ''}${acts.map((a, i) => btn('z' + i, a[0], i ? '' : 'main')).join('')}`, Object.fromEntries(acts.map((a, i) => ['z' + i, a[1]])), title); }, delay);
  }

  /* ---- 更新 ---- 新しい版は裏で全部そろえてから、題名画面に戻ったときに切り替える（遊んでいる途中では切り替えない） */
  let reg = null, asked = 0;
  function check() { if (reg && Date.now() - asked > 6e5) { asked = Date.now(); reg.update().catch(() => {}); } }
  async function update() {
    if (!reg) return toast('この環境では、開き直すと最新の版になります');
    try { await reg.update(); if (reg.installing || reg.waiting) toast('新しい版を読み込んでいます'); else toast('最新の版です'); } catch (e) { toast('通信できませんでした。いまの版で遊べます'); }
  }
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(v => { reg = v; asked = Date.now(); }).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had && !fresh) return; fresh = true; if (mode === 'title' && !back && performance.now() - touched > 1500) location.reload(); }); // メニューを触っている間は割り込まない。次に題名画面へ戻ったときに切り替わる
  }

  /* ---- 入力 ---- */
  let tt = 0; const toast = s => { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2200); };
  addEventListener('popstate', () => { // 「戻る」は、遊んでいる間は無効、メニューでは1つ前の画面、題名画面ではゲームの外へ
    if (!trapped) return; trapped = false;
    if (mode === 'play' && !demo) { trap(); toast('やめるときは、右上の一時停止を押してください'); }
    else if (demo) { trap(); $('cend').onclick(); }
    else if (back) { const f = back; trap(); f(); }
    else if (mode === 'title') history.back();
    else trap();
  });
  const local = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const press = (P, k) => { P.keys[k] = 0; if (P.q.length < 12) P.q.push(k); }, release = (P, k) => { delete P.keys[k]; };
  const pad = $('dpad'), arms = [...pad.querySelectorAll('[data-d]')], AR = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R' };
  const steer = (f, d) => { if (d === f.dir) return; if (f.dir) release(pl[0], AR[f.dir]); f.dir = d; if (d) press(pl[0], AR[d]); for (const a of arms) a.classList.toggle('on', a.dataset.d === d); };
  /* 手元を見なくても動かせるように、十字キーは絵の上だけでなく、左下の全体で受ける。
     向きは「中心」からどちらへずれたかで決める。親指の位置が少しずつずれたら、中心もついていく。
     ついていくのは絵の中心から LEAN まで。絵を見て押しても、必ず絵のとおりに動く範囲にしてある */
  const VEC = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }, ARM = 45, LEAN = 26, TRAIL = 60, SNAP = .5;
  const lean = { x: 0, y: 0, dir: null, at: -1e9 }; let used = -1e9;
  const padK = () => pad.getBoundingClientRect().width / 148;
  const aim = (f, e) => {
    const now = performance.now(), k = f.k;
    if (f.dir && now - f.t > 70) { const v = VEC[f.dir]; f.x += (f.px - v[0] * ARM * k - f.x) * SNAP; f.y += (f.py - v[1] * ARM * k - f.y) * SNAP; } // 指が止まっていた所を、その向きの位置とみなす
    f.t = now; f.px = e.clientX; f.py = e.clientY;
    const x = e.clientX - f.x, y = e.clientY - f.y, far = Math.hypot(x, y);
    if (far < (f.dir ? 9 : 14) * k) return steer(f, null); // 中心へ戻したら止まる
    const was = f.dir || (now - lean.at < 700 ? lean.dir : null), side = was === 'ArrowLeft' || was === 'ArrowRight', w = !was ? 1 : side ? 1.3 : 1 / 1.3; // 直前の向きを少し優先する
    steer(f, Math.abs(x) * w > Math.abs(y) ? (x > 0 ? 'ArrowRight' : 'ArrowLeft') : y > 0 ? 'ArrowDown' : 'ArrowUp');
    if (far > TRAIL * k) { const m = 1 - TRAIL * k / far; f.x += x * m; f.y += y * m; } // 指が外へずれたら中心を引き寄せる。戻す動きがすぐ伝わる
  };
  const learn = (f, e) => { // 押した場所から、親指がいま思っている中心を見積もる
    if (!f.dir) return; const b = pad.getBoundingClientRect(), v = VEC[f.dir], X = e.clientX - v[0] * ARM * f.k - b.left - b.width / 2, Y = e.clientY - v[1] * ARM * f.k - b.top - b.height / 2;
    lean.x += (X - lean.x) * .3; lean.y += (Y - lean.y) * .3; const d = Math.hypot(lean.x, lean.y), m = LEAN * f.k; if (d > m) { lean.x *= m / d; lean.y *= m / d; }
    lean.dir = f.dir; lean.at = performance.now();
  };
  const side = e => { // ボタンと盤面から外れた所に触れたとき、どちらの手の操作として受けるか
    const p = pad.getBoundingClientRect(); if (!p.width) return null;
    const a = $('act').getBoundingClientRect(), first = p.left < a.left, mid = first ? (p.right + a.left) / 2 : (a.right + p.left) / 2;
    if (e.clientX < mid === first) return e.clientY > p.top - 64 ? 'pad' : null;
    return e.clientY > a.top - 64 && e.clientY < $('raise').getBoundingClientRect().top ? 'sw' : null;
  };
  /* 指とマウスを同じ手順で扱う。down／move／up の3つだけ。
     十字キーと盤面は、新しく触れた指をいつも優先する（前の指の「離した」が届かなくても、次に触れれば必ず動く） */
  function down(id, e, el) {
    if (mode !== 'play' || demo) return; S.unlock();
    if (fingers.has(id)) up(id);
    const only = z => { for (const [i, f] of fingers) if (f.z === z) up(i); };
    const b = el && el.closest && el.closest('#sw,#raise,#pause'), [x, y] = local(e), u = view[0].u, on = el === cv && y < u * E.H, now = performance.now();
    if (b && b.id === 'pause') return;
    // ボタンを使っている最中に盤面の下の端へ指がかかったら、盤面ではなくボタンの操作とみなす（枠が急に飛ぶのを防ぐ）
    let z = b ? b.id : !on || (now - used < 1500 && y > u * E.H - 56) ? side(e) : null;
    // 「入れ替え」と「せり上げ」の境目は入れ替えとして受ける（入れ替えのつもりで、せり上がるのを防ぐ）
    if (z === 'raise' && $('sw').offsetWidth && e.clientY < $('raise').getBoundingClientRect().top + (now - used < 1500 ? 10 : 0)) z = 'sw';
    if (z) used = now;
    if (z === 'pad') {
      only('pad'); const q = pad.getBoundingClientRect(), f = { z, dir: null, k: padK(), x: q.left + q.width / 2 + lean.x, y: q.top + q.height / 2 + lean.y, x0: e.clientX, y0: e.clientY };
      fingers.set(id, f); aim(f, e); learn(f, e); return;
    }
    if (z) {
      only(z); fingers.set(id, { z }); $(z).classList.add('on');
      if (z === 'sw') { if (pl[0].q.length < 12) pl[0].q.push('S'); } else if (g.mode === 'puzzle') back1(); else pl[0].held = pl[0].up = true;
      return;
    }
    if (!on) return;
    const r = Math.floor((u * E.H - y) / u - g.off), c = Math.floor(x / u); if (r < 0 || r >= E.H || c < 0 || c >= E.W) return;
    only('cv'); fingers.set(id, { z: 'cv' }); g.cy = r; g.cx = Math.max(0, Math.min(E.W - 2, x / u - c < .5 ? c - 1 : c));
    const p = g.grid[r][c]; if (p && !p.gb && (p.s === E.IDLE || p.s === E.LAND || p.s === E.SWAP)) drag = { id: p.id, x };
  }
  function move(id, e) { const f = fingers.get(id); if (!f) return; if (f.z === 'pad') aim(f, e); else if (f.z === 'cv' && drag) drag.x = local(e)[0]; }
  function up(id, e) {
    const f = fingers.get(id); if (!f) return; fingers.delete(id);
    if (f.z === 'pad') { used = performance.now(); if (e && Math.hypot(e.clientX - f.x0, e.clientY - f.y0) > 20 * f.k) learn(f, e); steer(f, null); }
    else if (f.z === 'cv') { if (drag && e && mode === 'play') { drag.x = local(e)[0]; dragging(); } drag = null; }
    else { $(f.z).classList.remove('on'); if (f.z === 'raise') pl[0].held = false; }
  }
  const sync = e => { const on = new Set([...e.touches].map(t => 't' + t.identifier)); for (const id of [...fingers.keys()]) if (id[0] === 't' && !on.has(id)) up(id); }; // 画面に残っていない指を片づける
  const byTouch = 'ontouchstart' in window, skip = e => byTouch && e.pointerType === 'touch';
  $('app').addEventListener('pointerdown', e => { if (skip(e) || e.button > 0) return; e.preventDefault(); down('p' + e.pointerId, e, e.target); });
  addEventListener('pointermove', e => { if (!skip(e)) move('p' + e.pointerId, e); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (!skip(e)) up('p' + e.pointerId, n === 'pointerup' ? e : null); });
  $('pause').onclick = pause;
  const SOLO = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D', Space: 'S', KeyZ: 'S', KeyX: 'S', ShiftLeft: 'H', ShiftRight: 'H', KeyU: 'B', Backspace: 'B' };
  const DUO = { KeyA: [0, 'L'], KeyD: [0, 'R'], KeyW: [0, 'U'], KeyS: [0, 'D'], KeyF: [0, 'S'], KeyG: [0, 'H'], ArrowLeft: [1, 'L'], ArrowRight: [1, 'R'], ArrowUp: [1, 'U'], ArrowDown: [1, 'D'], Enter: [1, 'S'], ShiftRight: [1, 'H'] };
  const map = c => ses.kind === 'p2' ? DUO[c] : SOLO[c] && [0, SOLO[c]];
  addEventListener('keydown', e => {
    touched = performance.now();
    if (e.code === 'KeyP' || e.key === 'Escape') { if (e.repeat) return; if (mode === 'play') pause(); else if (back) { S.play('ui'); back(); } return; }
    if (mode !== 'play' || demo) return; const m = map(e.code); if (!m) return; e.preventDefault(); if (e.repeat) return;
    S.unlock(); const P = pl[m[0]]; if (m[1] === 'S') P.q.push('S'); else if (m[1] === 'H') P.held = P.up = true; else if (m[1] === 'B') back1(); else press(P, m[1]);
  });
  addEventListener('keyup', e => { const m = map(e.code); if (!m) return; const P = pl[m[0]]; if (m[1] === 'H') P.held = false; else if ('LRUD'.includes(m[1])) release(P, m[1]); });
  document.addEventListener('mousedown', () => { touched = performance.now(); });
  addEventListener('blur', reset); addEventListener('pagehide', () => { if (!demo) pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!demo) pause(); S.sleep(true); } else { S.sleep(false); check(); } });
  document.addEventListener('contextmenu', e => e.preventDefault());
  /* iPhone の拡大・虫めがね・文字選択を止める。iPhone は touch-action だけでは止まらないため、指の操作そのものを引き取る。
     ボタンの反応は、下の touchend で代わりに呼び出す */
  const CLICK = '#pause,#cap button', free = e => e.target.closest && e.target.closest('.ov'), big = () => window.visualViewport && visualViewport.scale > 1.01;
  document.addEventListener('touchstart', e => {
    touched = performance.now();
    if (e.cancelable && !free(e) && !(big() && e.touches.length > 1)) e.preventDefault();
    sync(e); if (!free(e)) for (const t of e.changedTouches) down('t' + t.identifier, t, t.target);
  }, { passive: false });
  document.addEventListener('touchmove', e => { if (e.cancelable && ((!free(e) && !big()) || (e.touches.length > 1 && !big()))) e.preventDefault(); sync(e); for (const t of e.changedTouches) move('t' + t.identifier, t); }, { passive: false });
  document.addEventListener('touchcancel', e => { for (const t of e.changedTouches) up('t' + t.identifier); sync(e); });
  let lt = 0;
  document.addEventListener('touchend', e => {
    for (const t of e.changedTouches) up('t' + t.identifier, t); sync(e);
    S.unlock(); const now = performance.now(), quick = now - lt < 400, ui = free(e); lt = now;
    if (!e.cancelable || (ui && !quick)) return;
    e.preventDefault(); const p = e.changedTouches[0], b = e.target.closest(ui ? 'button,a' : CLICK), at = document.elementFromPoint(p.clientX, p.clientY);
    if (b && !b.disabled && at && b.contains(at)) b.click();
  }, { passive: false });
  for (const n of ['gesturestart', 'gesturechange', 'dblclick', 'selectstart', 'dragstart']) document.addEventListener(n, e => { if (!(n[0] === 'g' && big())) e.preventDefault(); }, { passive: false });
  addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));

  addEventListener('error', e => { if (e.error) crash(e.error); });
  fx = newFx(); A.setTheme(0); resize(); hud(); title(); requestAnimationFrame(frame);
  if (!trapped && history.state && history.state.pp) trapped = true; // 読み込み直しても、戻る操作の扱いを引き継ぐ
  window.__pp = { fingers, lean, pl, get trapped() { return trapped; }, get deaf() { return deaf; }, pace, get sharp() { return sharp; }, get g() { return g; }, get o() { return o; }, get mode() { return mode; }, get ses() { return ses; }, get demo() { return demo; }, get prog() { return prog; }, get u() { return view[0].u; }, yOf: r => yOf(g, r, view[0].u), tile: A.tile };
})();
