/* コンピューターの相手。人と同じ操作だけで動く。lv 0〜10：高いほど、速く正確 */
(function () {
  'use strict';
  const D = typeof require !== 'undefined' ? require('./drop.js') : window.Drop, S = typeof require !== 'undefined' ? require('./slide.js') : window.Slide;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* ---- つぼみパズル：置ける場所をすべて試し、いちばんよい所を選ぶ ---- */
  const Q = { bud: 1069, junk: 49, over: 35, run: 8.4, free: 4.3, high: 1 };
  function look(grid, list, out) { // list を置いたあとの盤面のよさ。out を渡すと、消えたあとの盤面を入れて返す
    const a = grid.map(r => r.slice()); for (const [x, y, c] of list) { if (y >= D.H) return -1e9; a[y][x] = { c, b: false, l: '' }; }
    let v = 0; const m = D.find({ grid: a }); for (const [r, x] of m.hit) v += a[r][x].b ? Q.bud : 30;
    for (const [r, x] of m.hit) a[r][x] = null; if (m.n > 1) v += 500 * (m.n - 1);
    for (const [x, y] of list) v -= y * y * Q.high + (y > 11 && x > 1 && x < 6 ? 700 : 0);
    const win = at => { let c = -1, n = 0, b = 0; for (let i = 0; i < 4; i++) { const [r, x] = at(i), p = a[r][x]; if (!p) continue; if (c < 0) c = p.c; if (p.c !== c) return; n++; if (p.b) b++; } if (n > 1) v += b ? n * n * Q.run + (n === 3 ? Q.run * 5 : 0) : n * n * Q.free; };
    for (let r = 0; r < D.H; r++) for (let x = 0; x < D.W; x++) { if (x < D.W - 3) win(i => [r, x + i]); if (r < D.H - 3) win(i => [r + i, x]); if (a[r][x] && !a[r][x].b) v -= Q.junk; }
    for (let x = 0; x < D.W; x++) { let c = -1, over = 0, bud = 0; for (let r = 0; r < D.H; r++) { const p = a[r][x]; if (!p) continue; if (p.b) { over = 0; bud = 1; c = p.c; } else if (bud && p.c !== c) { over++; } } v -= over * Q.over; }
    if (out) out.a = a; return v;
  }
  function spots(grid, q) { // まっすぐ落として置ける場所
    const g = { grid }, L = []; for (let o = 0; o < 4; o++) { if (q.a === q.b && o > 1) break; for (let x = 0; x < D.W; x++) {
      const p = { x, y: q.y, o, a: q.a, b: q.b }; if (!D.fits(g, p)) continue; let ok = true; const s = Math.sign(x - q.x); for (let i = q.x; i !== x; i += s) if (!D.fits(g, Object.assign({}, p, { x: i }))) ok = false; if (!ok) continue;
      while (D.fits(g, Object.assign({}, p, { y: p.y - 1 }))) p.y--; L.push(p);
    } } return L;
  }
  function planD(g, a) {
    const L = spots(g.grid, g.cur).map(p => { const out = {}; return { p, out, v: look(g.grid, D.cells(p), out) + (Math.random() - .5) * a.fuzz }; }).sort((p, q) => q.v - p.v);
    if (a.deep && L.length > 1) { const nx = { x: 3, y: D.H - 1, o: 0, a: g.next[0], b: g.next[1] }, T = L.slice(0, 7); for (const t of T) if (t.out.a) { let m = -1e9; for (const p of spots(t.out.a, nx)) m = Math.max(m, look(t.out.a, D.cells(p))); t.v += m * .9; } T.sort((p, q) => q.v - p.v); return { x: T[0].p.x, o: T[0].p.o }; }
    return L.length ? { x: L[0].p.x, o: L[0].p.o } : null;
  }
  function drop(g, a) { // 戻り値：下を押しているか
    if (g.st !== 'fall') { a.to = null; return false; }
    if (a.no !== g.count1) { a.no = g.count1; a.to = null; a.w = a.think; }
    if (a.w > 0) { a.w--; return false; }
    if (!a.to) { a.to = planD(g, a) || { x: g.cur.x, o: g.cur.o }; a.try = 0; }
    const q = g.cur; if (q.o !== a.to.o && a.try < 8) { a.try++; a.w = a.rest; D.turn(g, (a.to.o - q.o + 4) % 4 === 3 ? -1 : 1); return false; }
    if (q.x !== a.to.x && a.try < 24) { a.try++; a.w = a.rest; if (!D.shift(g, Math.sign(a.to.x - q.x))) a.try += 4; return false; }
    return a.fast;
  }
  /* ---- いろガラス：そろえる段か列と種類を決め、1マスずつ運ぶ ---- */
  function route(a0, R, C, row, i, k) { // i 番目の段（列）を k でそろえる手順。作れないときは null
    const T = row ? a0.map(r => r.slice()) : Array.from({ length: C }, (_, x) => a0.map(r => r[x])), n = row ? R : C, m = row ? C : R, out = [], hit = p => p === k || p === S.WILD; // T[段][列] の形にそろえて考える
    if (n < 2 || m < 2) return null; const wrap = (d, l) => { d = ((d % l) + l) % l; return d > l / 2 ? d - l : d; };
    for (let x = 0; x < m; x++) {
      if (hit(T[i][x])) continue; let b = null;
      for (let r = 0; r < n; r++) if (r !== i) for (let q = 0; q < m; q++) if (hit(T[r][q])) { const h = wrap(x - q, m), v = wrap(i - r, n), c = Math.abs(h) + Math.abs(v); if (!b || c < b.c) b = { c, r, h, v }; }
      if (!b) return null;
      if (b.h) { out.push([row ? 'r' : 'c', b.r, b.h]); const w = T[b.r]; for (let t = 0; t < Math.abs(b.h); t++) b.h > 0 ? w.unshift(w.pop()) : w.push(w.shift()); }
      out.push([row ? 'c' : 'r', x, b.v]); const w = T.map(r => r[x]); for (let t = 0; t < Math.abs(b.v); t++) b.v > 0 ? w.unshift(w.pop()) : w.push(w.shift()); w.forEach((p, r) => { T[r][x] = p; });
    }
    return out;
  }
  function planS(g, a) {
    const [n, w] = S.tally(g), A = g.a.map(r => r.map(p => p.k)), L = [];
    for (let k = 0; k < g.kinds; k++) for (const row of [true, false]) {
      const len = row ? g.C : g.R, num = row ? g.R : g.C; if (len < 2 || n[k] + w < len) continue; const m = n.slice(), use = Math.min(n[k], len); m[k] -= use;
      const good = !a.wise || g.mode === 'duel' || S.can(row ? g.R - 1 : g.R, row ? g.C : g.C - 1, m, w - (len - use));
      for (let i = 0; i < num; i++) { const s = route(A, g.R, g.C, row, i, k); if (s) { const cost = s.reduce((t, v) => t + Math.abs(v[2]), 0); L.push([cost + (good ? 0 : 30) + Math.random() * a.fuzz - len * .8 - (row ? g.R : g.C) * .6, s]); } }
    }
    L.sort((p, q) => p[0] - q[0]); return L.length ? L[0][1].map(s => s.slice()) : [];
  }
  function slide(g, a) { // 戻り値：「はやく」を押しているか
    if (g.st !== 'play' || g.turn) return false; const sig = g.R * 100 + g.C + g.mixed * 1e4 + g.cleared * 1e6;
    if (a.sig !== sig) { a.to = null; a.sig = sig; a.w = Math.max(a.w, a.think); }
    if (g.fog > 0 && g.tick % 3) return false; // くもっている間は、手が遅くなる
    if (a.w > 0) { a.w--; return false; }
    if (!a.to || !a.to.length) { a.to = planS(g, a); if (!a.to.length) { a.w = 20; a.to = null; return a.fast; } }
    const [ax, i, d] = a.to[0], row = ax === 'r'; a.w = a.rest;
    if (row ? g.cy !== i : g.cx !== i) { S.move(g, row ? (g.cy < i ? 'U' : 'D') : (g.cx < i ? 'R' : 'L')); return false; }
    if (S.grab(g, row ? (d > 0 ? 'R' : 'L') : (d > 0 ? 'U' : 'D'))) { a.to[0][2] -= Math.sign(d); if (!a.to[0][2]) a.to.shift(); } else a.to = null;
    return false;
  }
  const create = (kind, lv) => kind === 'bud'
    ? { kind, lv, think: Math.round(clamp(70 - lv * 6.8, 2, 90)), rest: Math.round(clamp(20 - lv * 1.7, 3, 26)), fuzz: clamp(230 - lv * 30, 0, 300), fast: lv >= 5, deep: lv >= 7, w: 30, to: null, try: 0 }
    : { kind, lv, think: Math.round(clamp(90 - lv * 8, 4, 110)), rest: Math.round(clamp(44 - lv * 3.9, 4, 54)), fuzz: clamp(14 - lv * 1.4, 0, 20), wise: lv >= 4, fast: lv >= 5, w: 40, to: null, sig: 0 };
  const api = { Q, create, tick: (g, a) => (a.kind === 'bud' ? drop : slide)(g, a), route };
  if (typeof module !== 'undefined') module.exports = api; else window.Cpu = api;
})();
