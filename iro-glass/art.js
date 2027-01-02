/* 絵。すべて描画命令で作る */
(function () {
  'use strict';
  if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { // iOS 15 以前向け
    const m = Math.min(w, h) / 2, q = (Array.isArray(r) ? r : [r, r, r, r]).map(v => Math.max(0, Math.min(v, m)));
    this.moveTo(x + q[0], y); this.arcTo(x + w, y, x + w, y + h, q[1]); this.arcTo(x + w, y + h, x, y + h, q[2]); this.arcTo(x, y + h, x, y, q[3]); this.arcTo(x, y, x + w, y, q[0]); this.closePath();
  };
  const T2 = Math.PI * 2;
  // つぼみパズルの3色：明るい面・地の色・影
  const BUD = [['#ffb0a0', '#f2584a', '#a3261f'], ['#a5e4ff', '#3aa3ee', '#155f9f'], ['#fff0a8', '#f7bd2e', '#a86f0a']];
  // いろガラスの6種：明るい・中・暗い
  const GLASS = [['#ff9aa0', '#e0313f', '#7c0f1c'], ['#9cc9ff', '#2a6fe8', '#0f2f86'], ['#ffe9a0', '#f0a51c', '#8a5200'], ['#a8f0bd', '#1fa85c', '#0a5430'], ['#dcc0ff', '#8a49dc', '#431a85'], ['#c9fbff', '#20b8c4', '#0a5a68']];
  const THEMES = [['#2b5d50', '#12262f', '#a9e6b4'], ['#8a4f45', '#2f2136', '#ffc49a'], ['#2c3f74', '#111a34', '#a8c8ff'], ['#3b3a78', '#16142f', '#c3b6ff'], ['#1f5a72', '#0e1f33', '#9fe4f2'], ['#5b2c5e', '#1c1028', '#ffb3df'], ['#6b2f38', '#21101c', '#ffb08f']];
  const star = (c, n, a, b, ro) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? b : a, t = (ro || 0) + i * Math.PI / n - Math.PI / 2; c.lineTo(Math.cos(t) * r, Math.sin(t) * r); } c.closePath(); };
  const lin = (c, x0, y0, x1, y1, a) => { const g = c.createLinearGradient(x0, y0, x1, y1); a.forEach((v, i) => g.addColorStop(i / (a.length - 1), v)); return g; };
  function mark(c, k, s) { // 色が見分けにくくても分かるように、形も変える
    c.beginPath();
    if (k === 0) { c.moveTo(0, -s * .2); c.lineTo(s * .2, s * .15); c.lineTo(-s * .2, s * .15); }
    else if (k === 1) c.arc(0, 0, s * .16, 0, T2);
    else return star(c, 4, s * .23, s * .09);
    c.closePath();
  }
  function bead(c, k, s, kind) { // つぶ：角を落とした八角の石
    const C = BUD[k], a = s * .44, b = a * .46, oct = (q, d) => { const e = a - q, f = b - q * .42; c.beginPath(); for (const [x, y] of [[-f, -e], [f, -e], [e, -f], [e, f], [f, e], [-f, e], [-e, f], [-e, -f]]) c.lineTo(x, y + (d || 0)); c.closePath(); }, hot = kind === 'hot';
    oct(0); c.fillStyle = hot ? '#fff' : C[2]; c.fill(); oct(s * .035, -s * .02); c.fillStyle = hot ? '#fffbe8' : lin(c, 0, -a, 0, a, [C[0], C[1], C[1]]); c.fill();
    if (!hot) { c.save(); oct(s * .035, -s * .02); c.clip(); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(-a, -a); c.lineTo(a * .5, -a); c.lineTo(-a, a * .35); c.fill(); c.restore(); }
    c.save(); c.translate(0, -s * .015); mark(c, k, s * 1.08); c.fillStyle = hot ? C[1] : C[2]; c.globalAlpha = hot ? 1 : .5; c.translate(0, s * .025); c.fill(); c.translate(0, -s * .025); mark(c, k, s * 1.08); c.globalAlpha = 1; c.fillStyle = hot ? C[1] : '#fff'; c.fill(); c.restore();
  }
  function bud(c, k, s, kind) { // つぼみ：葉の上の、閉じた花
    const C = BUD[k], hot = kind === 'hot', P = (x, w, h, ro, f) => { c.save(); c.rotate(ro); c.translate(x, 0); c.beginPath(); c.moveTo(0, s * .3); c.bezierCurveTo(-w, s * .18, -w * .8, -h * .5, 0, -h); c.bezierCurveTo(w * .8, -h * .5, w, s * .18, 0, s * .3); c.fillStyle = f; c.fill(); c.restore(); };
    for (const d of [-1, 1]) { c.save(); c.scale(d, 1); c.beginPath(); c.moveTo(0, s * .36); c.quadraticCurveTo(s * .12, s * .06, s * .44, s * .08); c.quadraticCurveTo(s * .42, s * .42, 0, s * .4); c.fillStyle = hot ? '#e9ffe2' : d < 0 ? '#3f9a56' : '#57b56a'; c.fill(); c.restore(); }
    P(-s * .03, s * .27, s * .36, -.42, hot ? '#fff' : C[2]); P(s * .03, s * .27, s * .36, .42, hot ? '#fff' : C[2]); P(0, s * .3, s * .42, 0, hot ? '#fffbe8' : lin(c, 0, -s * .42, 0, s * .3, [C[0], C[1]]));
    if (!hot) { c.save(); c.globalAlpha = .4; c.beginPath(); c.moveTo(-s * .05, -s * .28); c.quadraticCurveTo(-s * .18, -s * .05, -s * .1, s * .14); c.quadraticCurveTo(-s * .1, -s * .08, -s * .05, -s * .28); c.fillStyle = '#fff'; c.fill(); c.restore(); }
    c.save(); c.translate(0, s * .03); mark(c, k, s * .82); c.fillStyle = hot ? C[1] : '#fff'; c.fill(); c.restore();
    c.beginPath(); c.moveTo(-s * .2, s * .4); c.quadraticCurveTo(-s * .16, s * .2, 0, s * .24); c.quadraticCurveTo(s * .16, s * .2, s * .2, s * .4); c.closePath(); c.fillStyle = hot ? '#dff5d8' : '#2f7d45'; c.fill();
  }
  function flower(c, k, s) { // 咲いた花
    const C = BUD[k], n = [6, 8, 5][k]; for (const [q, f] of [[1, C[2]], [.93, C[1]]]) for (let i = 0; i < n; i++) { c.save(); c.rotate(i * T2 / n); c.beginPath(); c.ellipse(0, -s * .27 * q, s * (k === 1 ? .1 : .16) * q, s * .23 * q, 0, 0, T2); c.fillStyle = f; c.fill(); c.restore(); }
    for (let i = 0; i < n; i++) { c.save(); c.rotate(i * T2 / n); c.beginPath(); c.ellipse(0, -s * .22, s * .05, s * .13, 0, 0, T2); c.fillStyle = C[0]; c.fill(); c.restore(); }
    c.beginPath(); c.arc(0, 0, s * .13, 0, T2); c.fillStyle = k === 2 ? '#c8642a' : '#ffe08a'; c.fill();
  }
  function pane(c, k, s, kind) { // ステンドグラス1枚。鉛の枠と、種類ごとの模様
    const a = s / 2, w = s * .055, i = a - w, hot = kind === 'hot', wild = k === 9, C = wild ? ['#fff', '#e8e0ff', '#8a7fc0'] : GLASS[k];
    c.fillStyle = '#0c0e1b'; c.fillRect(-a, -a, s, s); c.save(); c.beginPath(); c.roundRect(-i, -i, i * 2, i * 2, s * .05); c.clip();
    c.fillStyle = hot ? '#fff' : wild ? lin(c, -i, -i, i, i, ['#ff8a90', '#ffd27a', '#a5f0a8', '#8fdcff', '#c9a5ff', '#ffa8dc']) : lin(c, -i, -i, i, i, [C[1], C[1], C[2]]); c.fillRect(-i, -i, i * 2, i * 2);
    const line = () => { c.lineWidth = s * .05; c.strokeStyle = '#0c0e1b'; c.lineJoin = 'round'; c.stroke(); }, put = f => { c.fillStyle = f; c.fill(); line(); }, lt = hot ? '#fffbe8' : lin(c, -i, -i, i * .7, i * .7, [wild ? '#fff' : C[0], wild ? '#fff' : C[0], C[1]]);
    const cross = ro => { c.save(); c.rotate(ro); c.beginPath(); c.moveTo(-s, 0); c.lineTo(s, 0); c.moveTo(0, -s); c.lineTo(0, s); line(); c.restore(); };
    if (k === 0) { cross(Math.PI / 4); c.beginPath(); for (const [x, y] of [[0, -.33], [.33, 0], [0, .33], [-.33, 0]]) c.lineTo(x * s, y * s); c.closePath(); put(lt); }
    else if (k === 1) { cross(0); c.beginPath(); c.arc(0, 0, s * .28, 0, T2); put(lt); c.beginPath(); c.arc(0, 0, s * .11, 0, T2); put(hot ? '#fff' : C[1]); }
    else if (k === 2) { cross(Math.PI / 4); star(c, 4, s * .4, s * .14); put(lt); }
    else if (k === 3) { c.beginPath(); c.moveTo(-i, i); c.lineTo(i, -i); line(); for (const d of [1, -1]) { c.save(); c.scale(d, d); c.beginPath(); c.moveTo(-s * .3, s * .3); c.quadraticCurveTo(-s * .36, -s * .2, s * .3, -s * .3); c.closePath(); put(lt); c.restore(); } }
    else if (k === 4) { c.beginPath(); c.moveTo(0, -i); c.lineTo(0, i); line(); c.beginPath(); c.moveTo(0, -s * .34); c.lineTo(s * .33, s * .26); c.lineTo(-s * .33, s * .26); c.closePath(); put(lt); }
    else if (k === 5) { for (const y of [-.15, .15]) { c.beginPath(); c.moveTo(-i, y * s); c.bezierCurveTo(-s * .2, (y - .22) * s, s * .2, (y + .22) * s, i, y * s); line(); } c.beginPath(); c.moveTo(-i, -s * .15); c.bezierCurveTo(-s * .2, -s * .37, s * .2, s * .07, i, -s * .15); c.lineTo(i, s * .15); c.bezierCurveTo(s * .2, s * .37, -s * .2, -s * .07, -i, s * .15); c.closePath(); put(lt); }
    else { star(c, 5, s * .36, s * .16); put('#fff'); }
    if (!hot) { c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(-i, -i); c.lineTo(-i * .1, -i); c.lineTo(-i, -i * .1); c.fill(); }
    c.restore(); if (kind === 'dim') { c.fillStyle = 'rgba(10,12,28,.3)'; c.fillRect(-a, -a, s, s); }
  }
  const canvas = (px, f) => { const a = document.createElement('canvas'); a.width = a.height = px; const c = a.getContext('2d'); c.translate(px / 2, px / 2); f(c); return a; };
  const made = new Map(); // 大きさごとに1回だけ作って使い回す。古いものは描画メモリを返す
  function build(kind, px) {
    const key = kind + px; if (made.has(key)) { const a = made.get(key); made.delete(key); made.set(key, a); return a; }
    const art = kind === 'bud' ? { bead: [0, 1, 2].map(k => canvas(px, c => bead(c, k, px))), beadHot: [0, 1, 2].map(k => canvas(px, c => bead(c, k, px, 'hot'))), bud: [0, 1, 2].map(k => canvas(px, c => bud(c, k, px))), budHot: [0, 1, 2].map(k => canvas(px, c => bud(c, k, px, 'hot'))), flower: [0, 1, 2].map(k => canvas(px, c => flower(c, k, px))) }
      : { pane: [0, 1, 2, 3, 4, 5, null, null, null, 9].map(k => k === null ? null : canvas(px, c => pane(c, k, px))), hot: [0, 1, 2, 3, 4, 5, null, null, null, 9].map(k => k === null ? null : canvas(px, c => pane(c, k, px, 'hot'))), dim: [0, 1, 2, 3, 4, 5, null, null, null, 9].map(k => k === null ? null : canvas(px, c => pane(c, k, px, 'dim'))) };
    made.set(key, art); if (made.size > 6) { const [k, old] = made.entries().next().value; made.delete(k); for (const n in old) for (const c of old[n]) if (c) c.width = c.height = 0; }
    return art;
  }
  /* 背景。継ぎ目のない絵を2枚だけ描き、動かすのは CSS に任せる */
  let theme = -1; const cache = {};
  function sheet(px, n, seed, a, t, glass) {
    const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d');
    for (let i = 0; i < n; i++) {
      const s = px * (.1 + ((i * .37 + seed) % 1) * .12), cx = ((i * .618 + seed) % 1) * px, cy = ((i * .377 + seed * 2) % 1) * px, ro = (i * 1.7) % T2;
      for (const ox of [-px, 0, px]) for (const oy of [-px, 0, px]) { x.save(); x.translate(cx + ox, cy + oy); x.rotate(ro); x.globalAlpha = a * (.6 + (i % 3) * .25); x.fillStyle = t[2]; x.beginPath(); if (glass) { const m = 3 + i % 3; for (let k = 0; k < m; k++) x.lineTo(Math.cos(k * T2 / m) * s, Math.sin(k * T2 / m) * s * .8); } else { x.moveTo(0, -s); x.quadraticCurveTo(s * .75, -s * .1, 0, s); x.quadraticCurveTo(-s * .75, -s * .1, 0, -s); } x.fill(); x.restore(); }
    }
    return `url(${c.toDataURL()})`;
  }
  function setTheme(n) {
    if (n === theme) return; theme = n; const t = THEMES[n] || THEMES[0], g = n > 2, k = cache[n] = cache[n] || [sheet(320, 7, .13, .1, t, g), sheet(200, 5, .55, .07, t, g)];
    document.body.style.background = `linear-gradient(${t[0]},${t[1]})`; document.documentElement.style.setProperty('--ac', t[2]);
    document.querySelectorAll('#bg i').forEach((e, i) => { e.style.backgroundImage = k[i]; });
  }
  window.Art = { BUD, GLASS, THEMES, bead, bud, flower, pane, star, build, setTheme, made, get theme() { return theme; } };
})();
