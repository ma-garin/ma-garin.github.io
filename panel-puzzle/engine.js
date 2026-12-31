/* ルール部分。描画・音・入力に依存しない。1 tick = 1/60 秒。row 0 が最下段。 */
(function (root) {
  'use strict';
  const W = 6, H = 12, COLORS = 5;
  const IDLE = 0, SWAP = 1, HOVER = 2, FALL = 3, MATCH = 4;
  const T = { swap: 4, hover: 10, flash: 36, pop: 8, land: 10, grace: 90, raise: 7 };

  function rnd(g) { // mulberry32。状態を保存できるので続きから再開しても同じ並びになる
    g.seed = (g.seed + 0x6D2B79F5) | 0;
    let t = Math.imul(g.seed ^ (g.seed >>> 15), 1 | g.seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const cell = (g, c) => ({ id: g.nid++, c, s: IDLE, t: 0, ch: false, land: 0 });
  const col = (g, r, x) => { const p = r >= 0 && r < H && x >= 0 && x < W ? g.grid[r][x] : null; return p ? p.c : -1; };

  function pick(g, bad) {
    const ok = [];
    for (let c = 0; c < COLORS; c++) if (!bad.includes(c)) ok.push(c);
    return ok[Math.floor(rnd(g) * ok.length)];
  }
  function newRow(g) {
    const row = [];
    for (let x = 0; x < W; x++) {
      const bad = [];
      if (x > 1 && row[x - 1].c === row[x - 2].c) bad.push(row[x - 1].c);
      if (col(g, 0, x) >= 0 && col(g, 0, x) === col(g, 1, x)) bad.push(col(g, 0, x));
      row.push(cell(g, pick(g, bad)));
    }
    return row;
  }
  function create(seed) {
    const g = {
      v: 1, seed: seed | 0, nid: 1, grid: [], next: null, off: 0, tick: 0, stop: 0, grace: T.grace,
      raising: false, chain: 1, maxChain: 1, maxCombo: 0, cleared: 0, score: 0, level: 1, over: false,
      cx: 2, cy: 4, ev: []
    };
    for (let r = 0; r < H; r++) g.grid.push(new Array(W).fill(null));
    for (let x = 0; x < W; x++) {
      const h = 4 + Math.floor(rnd(g) * 3);
      for (let r = 0; r < h; r++) {
        const bad = [];
        if (x > 1 && col(g, r, x - 1) >= 0 && col(g, r, x - 1) === col(g, r, x - 2)) bad.push(col(g, r, x - 1));
        if (r > 1 && col(g, r - 1, x) === col(g, r - 2, x)) bad.push(col(g, r - 1, x));
        g.grid[r][x] = cell(g, pick(g, bad));
      }
    }
    g.next = newRow(g);
    return g;
  }
  const framesPerRow = lv => Math.max(50, 620 * Math.pow(0.9, lv - 1));

  function canSwap(g, r, x) {
    if (g.over || r < 0 || r >= H || x < 0 || x >= W - 1) return false;
    const a = g.grid[r][x], b = g.grid[r][x + 1];
    if (!a && !b) return false;
    for (let i = 0; i < 2; i++) {
      const p = g.grid[r][x + i];
      if (p && p.s !== IDLE) return false;
      const up = r + 1 < H ? g.grid[r + 1][x + i] : null;
      if (!p && up && up.s === HOVER) return false;
    }
    return true;
  }
  function swap(g, r, x) {
    if (!canSwap(g, r, x)) return false;
    const a = g.grid[r][x], b = g.grid[r][x + 1];
    g.grid[r][x] = b; g.grid[r][x + 1] = a;
    if (a) { a.s = SWAP; a.t = T.swap; a.d = -1; }
    if (b) { b.s = SWAP; b.t = T.swap; b.d = 1; }
    g.ev.push({ e: 'swap' });
    return true;
  }
  function each(g, f) { for (let r = 0; r < H; r++) for (let x = 0; x < W; x++) if (g.grid[r][x]) f(g.grid[r][x], r, x); }
  const topped = g => g.grid[H - 1].some(p => p);

  function rise(g, held) {
    let matching = false, moving = false;
    each(g, p => { if (p.s === MATCH) matching = true; if (p.s === HOVER || p.s === FALL) moving = true; });
    if (topped(g)) {
      g.raising = false;
      if (matching || moving) return;
      if (g.stop > 0) { g.stop--; return; }
      if (--g.grace <= 0) { g.over = true; g.ev.push({ e: 'over' }); }
      return;
    }
    g.grace = T.grace;
    if (matching) return;
    if (held) g.raising = true;
    if (g.raising) { g.stop = 0; g.off += 1 / T.raise; g.score += 0; }
    else if (g.stop > 0) { g.stop--; return; }
    else g.off += 1 / framesPerRow(g.level);
    if (g.off >= 1 - 1e-9) {
      for (let r = H - 1; r > 0; r--) g.grid[r] = g.grid[r - 1];
      g.grid[0] = g.next;
      g.next = newRow(g);
      g.cy = Math.min(H - 1, g.cy + 1);
      g.off = g.raising ? 0 : Math.max(0, g.off - 1);
      if (g.raising) { g.score += 1; g.raising = !!held; }
      g.ev.push({ e: 'row' });
    }
  }
  function timers(g) {
    const gone = [];
    each(g, (p, r, x) => {
      if (p.land > 0) p.land--;
      if (p.s === SWAP && --p.t <= 0) p.s = IDLE;
      else if (p.s === MATCH) {
        p.t--;
        if (p.T - p.t === T.flash + p.n * T.pop) g.ev.push({ e: 'pop', r, x, c: p.c, n: p.n, chain: p.k });
        if (p.t <= 0) gone.push([r, x]);
      }
    });
    for (const [r, x] of gone) g.grid[r][x] = null;
    for (const [r, x] of gone) for (let y = r + 1; y < H; y++) {
      const p = g.grid[y][x];
      if (!p) { if (gone.some(q => q[0] === y && q[1] === x)) continue; break; }
      if (p.s === MATCH) break;
      p.ch = true;
      if (p.s === IDLE) { p.s = HOVER; p.t = T.hover; }
    }
  }
  function gravity(g) {
    for (let r = 1; r < H; r++) for (let x = 0; x < W; x++) {
      const p = g.grid[r][x];
      if (!p) continue;
      const b = g.grid[r - 1][x];
      if (p.s === IDLE) {
        if (!b) { p.s = HOVER; p.t = T.hover; }
        else if (b.s === HOVER) { p.s = HOVER; p.t = b.t; if (b.ch) p.ch = true; }
        else if (b.s === FALL) p.s = FALL;
        continue;
      }
      if (p.s === HOVER && --p.t <= 0) p.s = FALL;
      if (p.s === FALL) {
        if (!b) { g.grid[r - 1][x] = p; g.grid[r][x] = null; }
        else if (b.s === HOVER) { p.s = HOVER; p.t = b.t; }
        else if (b.s !== FALL) { p.s = IDLE; p.land = T.land; g.ev.push({ e: 'land' }); }
      }
    }
    for (let x = 0; x < W; x++) { // 最下段に着いたパネル
      const p = g.grid[0][x];
      if (p && (p.s === FALL || p.s === HOVER)) { p.s = IDLE; p.land = T.land; g.ev.push({ e: 'land' }); }
    }
  }
  function solid(g, r, x) {
    const p = g.grid[r][x];
    if (!p || p.s !== IDLE) return false;
    if (r === 0) return true;
    const b = g.grid[r - 1][x];
    return !!b && b.s !== HOVER && b.s !== FALL;
  }
  function matches(g) {
    const hit = new Set();
    const run = (n, at) => {
      let s = 0;
      for (let i = 1; i <= n; i++) {
        const a = at(s), b = i < n ? at(i) : null;
        if (i < n && solid(g, a[0], a[1]) && solid(g, b[0], b[1]) && col(g, a[0], a[1]) === col(g, b[0], b[1])) continue;
        if (i - s >= 3) for (let j = s; j < i; j++) { const q = at(j); hit.add(q[0] * W + q[1]); }
        s = i;
      }
    };
    for (let r = 0; r < H; r++) run(W, i => [r, i]);
    for (let x = 0; x < W; x++) run(H, i => [i, x]);
    if (hit.size) {
      const list = [...hit].map(k => [Math.floor(k / W), k % W]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
      const n = list.length;
      if (list.some(([r, x]) => g.grid[r][x].ch)) g.chain++;
      const total = T.flash + n * T.pop;
      list.forEach(([r, x], i) => Object.assign(g.grid[r][x], { s: MATCH, t: total, T: total, n: i, k: g.chain, land: 0 }));
      g.cleared += n;
      g.score += n * 10 + (n > 3 ? (n - 3) * (n - 2) * 10 : 0) + (g.chain > 1 ? 50 * g.chain * (g.chain - 1) : 0);
      g.maxChain = Math.max(g.maxChain, g.chain);
      g.maxCombo = Math.max(g.maxCombo, n);
      if (n > 3) g.stop = Math.max(g.stop, 30 + n * 10);
      if (g.chain > 1) g.stop = Math.max(g.stop, 60 + g.chain * 30);
      const lv = 1 + Math.floor(g.cleared / 30);
      if (lv > g.level) { g.level = lv; g.ev.push({ e: 'level', lv }); }
      g.ev.push({ e: 'match', n, chain: g.chain, r: list[0][0], x: list[0][1] });
    }
    let alive = false;
    each(g, (p, r, x) => {
      if (p.ch && p.s === IDLE && solid(g, r, x) && (r === 0 || g.grid[r - 1][x].s !== SWAP)) p.ch = false;
      if (p.ch || p.s === MATCH) alive = true;
    });
    if (!alive && g.chain > 1) { g.ev.push({ e: 'chainEnd', chain: g.chain }); g.chain = 1; }
  }
  function step(g, held) {
    if (g.over) return;
    g.tick++;
    rise(g, held);
    if (g.over) return;
    timers(g); gravity(g); matches(g);
  }
  function find(g, id) {
    for (let r = 0; r < H; r++) for (let x = 0; x < W; x++) if (g.grid[r][x] && g.grid[r][x].id === id) return [r, x];
    return null;
  }
  root.Engine = { W, H, COLORS, IDLE, SWAP, HOVER, FALL, MATCH, T, create, step, swap, canSwap, find, topped, framesPerRow, rnd };
  if (typeof module !== 'undefined') module.exports = root.Engine;
})(typeof window !== 'undefined' ? window : globalThis);
