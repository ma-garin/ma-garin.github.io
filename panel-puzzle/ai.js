/* 対戦相手。人と同じくカーソルを1マスずつ動かし、入れ替えとせり上げだけで戦う。盤面の先読みは入れ替え1回（つよいは2回）。 */
(function (root) {
  'use strict';
  const E = root.Engine || require('./engine.js'), W = E.W, H = E.H;
  // 強さ-4〜11。0より下は、手が遅く、同時消しや連鎖をねらわない。数が大きいほど、カーソルが速く、迷う時間が短い。8以上は2手先まで読む
  const level = n => ({ move: Math.max(2, Math.round(14 - n * 1.1)), rest: Math.round(52 * Math.pow(.72, n)), deep: n >= 8, low: Math.round(17 + n * .65), aim: Math.max(0, Math.min(1, 1 + n / 3)) });
  const create = lv => ({ lv, to: [], mt: 0, wait: 40, up: 0, miss: 0, d: null, hot: false });
  function matrix(g) {
    const m = new Int8Array(W * H).fill(-1);
    for (let r = 0; r < H; r++) for (let x = 0; x < W; x++) { const p = g.grid[r][x]; if (p) m[r * W + x] = p.gb || p.s === E.MATCH ? 9 : p.c; }
    return m;
  }
  const mark = new Uint8Array(W * H);
  function resolve(m) { // 色だけの盤面を落ち着くまで進め、消えた枚数・連鎖・おじゃまに触れた数を返す
    let total = 0, first = 0, chain = 0, garb = 0;
    for (;;) {
      for (let x = 0; x < W; x++) { let w = 0; for (let r = 0; r < H; r++) { const c = m[r * W + x]; if (c === 9) w = r + 1; else if (c >= 0) { if (w !== r) { m[w * W + x] = c; m[r * W + x] = -1; } w++; } } }
      mark.fill(0); let n = 0;
      for (let r = 0; r < H; r++) for (let x = 0; x < W; x++) {
        const i = r * W + x, c = m[i]; if (c < 0 || c === 9) continue;
        if (x < W - 2 && m[i + 1] === c && m[i + 2] === c) mark[i] = mark[i + 1] = mark[i + 2] = 1;
        if (r < H - 2 && m[i + W] === c && m[i + 2 * W] === c) mark[i] = mark[i + W] = mark[i + 2 * W] = 1;
      }
      for (let i = 0; i < W * H; i++) if (mark[i]) {
        n++; const x = i % W;
        if ((x > 0 && m[i - 1] === 9) || (x < W - 1 && m[i + 1] === 9) || m[i + W] === 9 || (i >= W && m[i - W] === 9)) garb++;
      }
      if (!n) return { total, first, chain, garb };
      for (let i = 0; i < W * H; i++) if (mark[i]) m[i] = -1;
      if (!chain) first = n; total += n; chain++;
    }
  }
  const value = (q, k = 1) => q.chain ? 6 + k * (q.total * 2 - 6 + (q.first > 3 ? (q.first - 3) * 14 : 0) + (q.chain - 1) * 45) + (q.garb ? 60 : 0) : 0; // k：攻撃をねらう度合い
  const swapped = (m, r, x) => { const k = m.slice(), i = r * W + x, a = k[i]; k[i] = k[i + 1]; k[i + 1] = a; return k; };
  const legal = (m, r, x) => { const a = m[r * W + x], b = m[r * W + x + 1]; return a !== b && a !== 9 && b !== 9; };
  function gather(g, m, h, only) { // 同じ色を縦3段か横3枚に集める、いちばん手数の少ない一手
    let best = null;
    const near = Math.max(...m.map((c, i) => c === 9 ? 1 : 0)) > 0;
    const walk = (b, from, to) => { for (let j = Math.min(from, to); j <= Math.max(from, to); j++) if (m[b + j] < 0 || m[b + j] === 9) return false; return true; };
    const offer = (cost, mv, cells) => {
      if (!mv || !E.canSwap(g, mv[0], mv[1])) return;
      let s = cost * 6 + Math.abs(mv[0] - g.cy) + Math.abs(mv[1] - g.cx);
      if (near && cells.some(i => m[i + W] === 9 || (i >= W && m[i - W] === 9) || (i % W && m[i - 1] === 9) || (i % W < W - 1 && m[i + 1] === 9))) s -= 24; else if (only) return; if (only && cost > 3) return;
      if (!best || s < best.s) best = { s, mv };
    };
    for (let r = 0; r < H; r++) for (let c = 0; c < 8; c++) {
      if (r < H - 2) for (let x = 0; x < W; x++) {
        let cost = 0, mv = null;
        for (let k = 0; k < 3 && cost < 99; k++) {
          const b = (r + k) * W; let d = 99, at = -1;
          for (let i = 0; i < W; i++) if (m[b + i] === c && Math.abs(i - x) < d && walk(b, i, x)) { d = Math.abs(i - x); at = i; }
          cost += d; if (d > 0 && d < 99 && !mv) mv = [r + k, at > x ? at - 1 : at];
        }
        if (cost < 99) offer(cost, mv, [0, 1, 2].map(k => (r + k) * W + x));
      }
      const b = r * W, at = []; for (let i = 0; i < W; i++) if (m[b + i] === c) at.push(i);
      for (let k = 0; k + 2 < at.length; k++) if (walk(b, at[k], at[k + 2])) {
        const [p, q, z] = [at[k], at[k + 1], at[k + 2]], cost = z - p - 2;
        if (cost > 0) offer(cost, q - p > 1 ? [r, p] : [r, z - 1], [b + q - 1, b + q, b + q + 1]);
      }
    }
    return best && best.mv;
  }
  function flatten(g, m) { // おじゃまを除いた自分のパネルの、いちばん高い列から低い隣へ1枚落とす。隣が低くなければ、低い所へ向かって運ぶ
    const h = []; let best = null;
    for (let x = 0; x < W; x++) { let t = 0; while (t < H && m[t * W + x] >= 0 && m[t * W + x] !== 9) t++; h.push(t); }
    for (let x = 0; x < W - 1; x++) for (const [a, b] of [[x, x + 1], [x + 1, x]]) {
      const d = h[a] - h[b], r = h[a] - 1;
      if (d > 1 && E.canSwap(g, r, x)) { const s = h[a] * 4 + d - (Math.abs(r - g.cy) + Math.abs(x - g.cx)) * .3; if (!best || s > best.s) best = { s, mv: [r, x] }; }
    }
    return best && best.mv;
  }
  function decide(g, a) {
    const L = level(a.lv), m = matrix(g), h = [], one = [];
    for (let x = 0; x < W; x++) { let t = 0; for (let r = 0; r < H; r++) if (m[r * W + x] >= 0) t = r + 1; h.push(t); }
    const top = Math.max(...h), own = m.filter(c => c >= 0 && c !== 9).length;
    let best = null; a.hot = top >= 8;
    for (let r = 0; r < H; r++) for (let x = 0; x < W - 1; x++) if (legal(m, r, x) && E.canSwap(g, r, x)) {
      const v = value(resolve(swapped(m, r, x)), L.aim);
      if (v) { const s = v - (Math.abs(r - g.cy) + Math.abs(x - g.cx)) * .8; if (!best || s > best.s) best = { s, v, mv: [r, x] }; } else one.push([r, x]);
    }
    if (own < L.low && top < 7 && !g.inc.length && !m.includes(9)) { a.up = 17; return; }
    if (L.deep && top < 9 && (!best || best.v < 40)) { a.d = { list: one, i: 0, best: best ? { v: best.v + 8, mv: [best.mv] } : null }; return; }
    if (a.hot && a.lv > 2 && m.includes(9) && best && best.v < 60) { const f = gather(g, m, h, true); if (f) { a.to = [f]; return; } }
    pickPlan(g, a, m, h, top, best && [best.mv]);
  }
  function pickPlan(g, a, m, h, top, mv) {
    if (!mv && top >= 9 && !m.includes(9)) { const lo = Math.min(...h); if (top - lo > 4) { const f = flatten(g, m); mv = f && [f]; } }
    if (!mv) { const f = gather(g, m, h) || flatten(g, m); mv = f && [f]; }
    if (mv) a.to = mv; else if (top < 9) a.up = 17; else a.wait = 10;
  }
  function deep(g, a) { // つよい用。1回目の入れ替えを毎コマ2通りずつ調べる
    const D = a.d, m = matrix(g);
    for (let k = 0; k < 2 && D.i < D.list.length; k++, D.i++) {
      const [r, x] = D.list[D.i]; if (!legal(m, r, x)) continue;
      const n = swapped(m, r, x); resolve(n);
      for (let r2 = 0; r2 < H; r2++) for (let x2 = 0; x2 < W - 1; x2++) if (legal(n, r2, x2)) {
        const v = value(resolve(swapped(n, r2, x2))) - 6;
        if (v > 30 && (!D.best || v > D.best.v)) D.best = { v, mv: [[r, x], [r2, x2]] };
      }
    }
    if (D.i < D.list.length) return;
    a.d = null; const h = [];
    for (let x = 0; x < W; x++) { let t = 0; for (let r = 0; r < H; r++) if (m[r * W + x] >= 0) t = r + 1; h.push(t); }
    pickPlan(g, a, m, h, Math.max(...h), D.best && D.best.mv);
  }
  function tick(g, a) { // 戻り値：せり上げボタンを押しているか
    if (g.over || g.count > 0) return false;
    if (a.up > 0) { a.up--; return true; }
    if (a.d) { deep(g, a); return false; }
    if (!a.to.length) { if (a.wait > 0) { a.wait--; return false; } decide(g, a); a.miss = 0; return false; }
    const L = level(a.lv), [r, x] = a.to[0];
    if (g.cy !== r || g.cx !== x) {
      if (++a.mt < L.move) return false;
      a.mt = 0; if (g.cy !== r) g.cy += Math.sign(r - g.cy); else g.cx += Math.sign(x - g.cx);
      return false;
    }
    if (++a.mt < L.move) return false;
    if (E.swap(g, r, x)) { a.to.shift(); a.mt = 0; a.wait = a.hot && a.lv > 2 ? Math.min(4, L.rest) : L.rest; } else if (++a.miss > 20) { a.to = []; a.wait = 5; }
    return false;
  }
  function rowUp(a) { for (const t of a.to) t[0]++; if (a.d) { a.d = null; a.wait = 2; } if (a.to.some(t => t[0] >= H - 1)) a.to = []; }
  root.AI = { create, tick, rowUp };
  if (typeof module !== 'undefined') module.exports = root.AI;
})(typeof window !== 'undefined' ? window : globalThis);
