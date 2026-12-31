/* 絵。図形はすべて描画命令で作る。 */
(function () {
  'use strict';
  // 明るい面・地の色・影
  const COL = [['#ff9a8c', '#f4493f', '#b3221f'], ['#8fdcff', '#2a9df4', '#1263ad'], ['#ffe27a', '#fbb21c', '#b87404'], ['#9cf0a4', '#33b95b', '#167a37'], ['#d3b5ff', '#8f5cf0', '#5a2fb0'], ['#ffc0e4', '#f264b4', '#ad2e7a'], null, ['#dfe5f0', '#8d98ad', '#525c70']];
  // 上の色・下の色・枠や光の色
  const THEMES = [['#233a78', '#122047', '#7db4ff'], ['#1c6675', '#0d2f45', '#7ff0e0'], ['#5a3a86', '#241a4e', '#d3a6ff'], ['#7a3d63', '#2d1a3f', '#ffa3cf'], ['#2f6a48', '#12323a', '#a4f0a0'], ['#87502f', '#36202f', '#ffc98a'], ['#2f5f9e', '#152a55', '#a8e0ff'], ['#6a6330', '#2a2b2c', '#fff0a0'], ['#3a4a5e', '#161d2b', '#c9d8ee'], ['#8a2f2f', '#2b1220', '#ff9d7a'], ['#1f2f6a', '#1a0f33', '#9d8cff'], ['#3b1640', '#0f0a1c', '#ff6f9f']];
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
  function build(px) {
    const art = {};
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
  /* 背景。大きな絵柄がゆっくり流れる */
  let theme = 0, bits = null, stamp = [];
  function setTheme(n) {
    theme = n % THEMES.length; const t = THEMES[theme];
    document.body.style.background = `linear-gradient(${t[0]},${t[1]})`; document.documentElement.style.setProperty('--ac', t[2]);
    stamp = COL.slice(0, 6).map((_, k) => canvas(180, c => { symbol(c, k, 250); c.fillStyle = t[2]; c.fill(); }));
  }
  function drawBg(c, w, h, t) {
    if (!bits) bits = Array.from({ length: 16 }, (_, i) => ({ x: (i * .618) % 1, y: (i * .377) % 1, s: .1 + (i * .29 % 1) * .24, k: i % 6, v: .6 + (i * .53 % 1) }));
    c.clearRect(0, 0, w, h); const m = Math.max(w, h * .7);
    for (const b of bits) {
      const s = b.s * m, y = ((b.y - t * .000012 * b.v) % 1 + 1) % 1, x = b.x + Math.sin(t * .0001 * b.v + b.k) * .03;
      c.save(); c.globalAlpha = .05 + b.s * .22; c.translate(x * w, y * (h + s * 2) - s); c.rotate(Math.sin(t * .00012 * b.v + b.x * 9) * .5); c.drawImage(stamp[b.k], -s / 2, -s / 2, s, s); c.restore();
    }
  }
  window.Art = { COL, THEMES, tile, build, garbage, setTheme, drawBg, accent: () => THEMES[theme][2] };
})();
