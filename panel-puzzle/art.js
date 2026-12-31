/* 絵。図形はすべて描画命令で作る。 */
(function () {
  'use strict';
  if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { // iOS 15 以前向け
    const q = Array.isArray(r) ? r : [r, r, r, r], m = Math.min(w, h) / 2, [a, b, c, d] = q.map(v => Math.max(0, Math.min(v, m)));
    this.moveTo(x + a, y); this.lineTo(x + w - b, y); this.arcTo(x + w, y, x + w, y + b, b); this.lineTo(x + w, y + h - c); this.arcTo(x + w, y + h, x + w - c, y + h, c); this.lineTo(x + d, y + h); this.arcTo(x, y + h, x, y + h - d, d); this.lineTo(x, y + a); this.arcTo(x, y, x + a, y, a); this.closePath();
  };
  // 明るい面・地の色・影
  const COL = [['#ff9a8c', '#f4493f', '#b3221f'], ['#8fdcff', '#2a9df4', '#1263ad'], ['#ffe27a', '#fbb21c', '#b87404'], ['#9cf0a4', '#33b95b', '#167a37'], ['#d3b5ff', '#8f5cf0', '#5a2fb0'], ['#ffc0e4', '#f264b4', '#ad2e7a'], null, ['#dfe5f0', '#8d98ad', '#525c70']];
  // 上の色・下の色・枠や光の色
  const THEMES = [['#233a78', '#122047', '#7db4ff'], ['#1c6675', '#0d2f45', '#7ff0e0'], ['#5a3a86', '#241a4e', '#d3a6ff'], ['#7a3d63', '#2d1a3f', '#ffa3cf'], ['#2f6a48', '#12323a', '#a4f0a0'], ['#87502f', '#36202f', '#ffc98a'], ['#2f5f9e', '#152a55', '#a8e0ff'], ['#5a5426', '#2a2b2c', '#fff0a0'], ['#3a4a5e', '#161d2b', '#c9d8ee'], ['#8a2f2f', '#2b1220', '#ff9d7a'], ['#1f2f6a', '#1a0f33', '#9d8cff'], ['#3b1640', '#0f0a1c', '#ff6f9f']];
  function symbol(c, k, s) {
    c.beginPath();
    if (k === 0) { const a = s * .3, b = s * .115; [[-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b], [b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b]].forEach(p => c.lineTo(p[0], p[1])); }
    else if (k === 1) { c.moveTo(0, -s * .32); c.bezierCurveTo(s * .1, -s * .12, s * .24, 0, s * .24, s * .1); c.arc(0, s * .1, s * .24, 0, Math.PI); c.bezierCurveTo(-s * .24, 0, -s * .1, -s * .12, 0, -s * .32); }
    else if (k === 2) for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * Math.PI / 3) * s * .31, Math.sin(i * Math.PI / 3) * s * .31);
    else if (k === 3) { c.moveTo(-s * .26, s * .26); c.quadraticCurveTo(-s * .3, -s * .24, s * .27, -s * .27); c.quadraticCurveTo(s * .26, s * .3, -s * .26, s * .26); }
    else if (k === 4) { c.arc(-s * .02, 0, s * .29, Math.PI * .28, Math.PI * 1.72); c.arc(s * .12, 0, s * .23, Math.PI * 1.62, Math.PI * .38, true); }
    else if (k === 5) { c.arc(0, 0, s * .29, 0, 7); c.moveTo(s * .14, 0); c.arc(0, 0, s * .14, 0, Math.PI * 2, true); }
    else { c.roundRect(-s * .075, -s * .31, s * .15, s * .38, s * .04); c.roundRect(-s * .075, s * .14, s * .15, s * .15, s * .04); }
    c.closePath();
  }
  const lin = (c, y0, y1, a) => { const g = c.createLinearGradient(0, y0, 0, y1); a.forEach((v, i) => g.addColorStop(i / (a.length - 1), v)); return g; };
  function tile(c, k, s, kind) {
    const m = s * .025, z = s - 2 * m, r = s * .19, o = -s / 2 + m, C = COL[k], hot = kind === 'flash', lip = s * .085;
    c.beginPath(); c.roundRect(o, o, z, z, r); c.fillStyle = hot ? '#cfd6e6' : C[2]; c.fill();
    c.beginPath(); c.roundRect(o, o, z, z - lip, r); c.fillStyle = hot ? '#fff' : lin(c, o, o + z, [C[0], C[1], C[1]]); c.fill();
    if (!hot) {
      c.save(); c.beginPath(); c.roundRect(o, o, z, z - lip, r); c.clip();
      c.beginPath(); c.ellipse(0, o + z * .04, z * .62, z * .3, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill();
      c.beginPath(); c.roundRect(o + s * .03, o + s * .03, z - s * .06, z - lip - s * .06, r * .85); c.lineWidth = s * .03; c.strokeStyle = 'rgba(255,255,255,.32)'; c.stroke(); c.restore();
    }
    c.save(); c.translate(0, -s * .04); if (kind === 'face') c.scale(1.24, 1.24);
    if (!hot) { c.save(); c.translate(0, s * .035); symbol(c, k, s); c.fillStyle = C[2]; c.globalAlpha = .55; c.fill(); c.restore(); }
    symbol(c, k, s); c.fillStyle = hot ? C[1] : lin(c, -s * .3, s * .3, ['#fff', '#fff', '#eef1fa']); c.fill(); c.restore();
    if (kind === 'dim') { c.beginPath(); c.roundRect(o, o, z, z, r); c.fillStyle = 'rgba(12,17,32,.64)'; c.fill(); }
    if (kind === 'gray') { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(70,76,92,.78)'; c.fillRect(-s / 2, -s / 2, s, s); c.restore(); }
  }
  const canvas = (px, f) => { const a = document.createElement('canvas'); a.width = a.height = px; const c = a.getContext('2d'); c.translate(px / 2, px / 2); f(c); return a; };
  const made = new Map(); // 大きさごとに1回だけ作って使い回す。古いものは描画メモリを返す
  function build(px) {
    if (made.has(px)) { const a = made.get(px); made.delete(px); made.set(px, a); return a; }
    const art = {}; made.set(px, art);
    if (made.size > 5) { const [k, old] = made.entries().next().value; made.delete(k); for (const n in old) for (const c of old[n]) if (c) c.width = c.height = 0; }
    for (const kind of ['normal', 'flash', 'face', 'dim', 'gray']) art[kind] = COL.map((C, k) => C && canvas(px, c => tile(c, k, px, kind)));
    return art;
  }
  function garbage(cx, px, py, u, p, hot) { // おじゃまの1マスぶん。となりとつながって見えるように端だけ丸める
    const L = p.xo === 0, R = p.xo === p.w - 1, T = p.yo === p.h - 1, B = p.yo === 0, m = u * .025, q = u * .19;
    const box = (a, b, f) => { cx.fillStyle = f; cx.beginPath(); cx.roundRect(px + (L ? a : 0), py + (T ? a : 0), u - (L ? a : 0) - (R ? a : 0), u - (T ? a : 0) - (B ? b : 0), [L && T ? q : 0, R && T ? q : 0, R && B ? q : 0, L && B ? q : 0]); cx.fill(); };
    if (hot) return box(m, m, '#fff');
    box(m, m, p.m ? '#474d59' : '#3d4a7a'); box(m * 2.4, u * .1, p.m ? '#8f96a5' : '#7486c4');
    cx.fillStyle = p.m ? '#a9b0be' : '#8b9cd8'; if (T) cx.fillRect(px + (L ? u * .16 : 0), py + u * .1, u - (L ? u * .16 : 0) - (R ? u * .16 : 0), u * .07);
    if (p.m) { cx.strokeStyle = '#5d6473'; cx.lineWidth = u * .11; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(px + u * .32, py + u * .68); cx.lineTo(px + u * .68, py + u * .34); cx.stroke(); }
    else if ((L || R) && (T || B)) { cx.fillStyle = '#4c5b96'; cx.beginPath(); cx.arc(px + (L ? u * .3 : u * .7), py + (T ? u * .34 : u * .62), u * .075, 0, 7); cx.fill(); }
  }
  /* 背景。継ぎ目のない絵を2枚だけ描き、動かすのは CSS に任せる（ゲーム中の計算を増やさない） */
  let theme = -1; const cache = {};
  function sheet(px, n, seed, a, t) {
    const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d');
    for (let i = 0; i < n; i++) {
      const s = px * (.2 + ((i * .37 + seed) % 1) * .2), cx = ((i * .618 + seed) % 1) * px, cy = ((i * .377 + seed * 2) % 1) * px, ro = (i * 1.7) % 6.28;
      for (const ox of [-px, 0, px]) for (const oy of [-px, 0, px]) { x.save(); x.translate(cx + ox, cy + oy); x.rotate(ro); symbol(x, (i + Math.round(seed * 10)) % 6, s * 1.5); x.globalAlpha = a * (.6 + (i % 3) * .25); x.fillStyle = t[2]; x.fill(); x.restore(); }
    }
    return `url(${c.toDataURL()})`;
  }
  function setTheme(n) {
    n %= THEMES.length; if (n === theme) return; theme = n; const t = THEMES[n], L = document.querySelectorAll('#bg i'), k = cache[n] = cache[n] || [sheet(320, 5, .13, .11, t), sheet(200, 4, .55, .07, t)];
    document.body.style.background = `linear-gradient(${t[0]},${t[1]})`; document.documentElement.style.setProperty('--ac', t[2]);
    L.forEach((e, i) => { e.style.backgroundImage = k[i]; });
  }
  window.Art = { COL, THEMES, tile, build, garbage, setTheme, made };
})();
