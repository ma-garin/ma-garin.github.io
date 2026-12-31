/* ルール部分。描画・音・入力に依存しない。1 tick = 1/60 秒。row 0 が最下段、row 12 以上は画面の上（おじゃまの待ち場所）。
   時間・得点・速さの表は、公開されている仕様の調査結果に合わせた値。 */
(function (root) {
  'use strict';
  const W = 6, H = 12, ROWS = 28, METAL = 7;
  const IDLE = 0, SWAP = 1, HOVER = 2, FALL = 3, MATCH = 4;
  const SWAP_T = 4, LAND_T = 10, RAISE_T = 16, COUNT_T = 180, LIMIT_T = 7200, SEND_T = 90;
  // 1段せり上がるコマ数（スピード1〜50。51以上は50と同じ）
  const RISE = [942, 983, 838, 790, 755, 695, 649, 604, 570, 515, 474, 444, 394, 370, 347, 325, 306, 289, 271, 256, 240, 227, 213, 201, 189, 178, 169, 158, 148, 138, 129, 120, 112, 105, 99, 92, 86, 82, 77, 73, 69, 66, 62, 59, 56, 54, 52, 50, 48, 47];
  // 次のスピードになるまでに消す枚数
  const NEXT = [9, 12, 12, 12, 12, 12, 15, 15, 18, 18, 24, 24, 24, 24, 24, 24, 21, 18, 18, 18, 36, 36, 36, 36, 36, 36, 36, 36, 36, 36, 39, 39, 39, 39, 39, 39, 39, 39, 39, 39];
  const COMBO = [0, 0, 0, 20, 30, 50, 60, 70, 80, 100, 140, 170, 210, 250, 290, 340, 390, 440, 490, 550, 610, 680, 750, 820, 900, 980, 1060, 1150, 1240, 1330];
  const CHAIN = [0, 50, 80, 150, 300, 400, 500, 700, 900, 1100, 1300, 1500, 1800];
  const SHAKE = [18, 18, 18, 18, 24, 42, 42, 42, 42, 42, 42, 66, 66, 66, 66, 66, 66, 66, 66, 66, 66, 66, 66, 76];
  const SOLO = [
    { colors: 5, adj: 1, hover: 12, flash: 44, face: 17, pop: 9, combo: 120, chain: 300, danger: 600, health: 81 },
    { colors: 6, adj: 0, hover: 9, flash: 36, face: 13, pop: 8, combo: 120, chain: 180, danger: 420, health: 51 },
    { colors: 6, adj: 0, hover: 6, flash: 22, face: 15, pop: 7, combo: 120, chain: 120, danger: 240, health: 31 }];
  const VS = [
    { colors: 5, adj: .7, hover: 11, ghover: 31, flash: 42, face: 17, pop: 8, combo: -12, chain: 74, danger: 144, k: 16, health: 81, speed: 5, metal: 16, cap: 18 },
    { colors: 5, adj: .4, hover: 9, ghover: 21, flash: 38, face: 15, pop: 8, combo: -3, chain: 68, danger: 128, k: 12, health: 51, speed: 13, metal: 23, cap: 15 },
    { colors: 5, adj: .1, hover: 5, ghover: 13, flash: 34, face: 13, pop: 8, combo: 7, chain: 62, danger: 112, k: 8, health: 31, speed: 21, metal: 29, cap: 9 }];
  const WIDTHS = n => n < 4 ? [] : n < 8 ? [n - 1] : n === 8 ? [3, 4] : n === 9 ? [4, 4] : n === 10 ? [5, 5] : n === 11 ? [5, 6] : n === 12 ? [6, 6] : n === 13 ? [6, 6, 6] : n < 20 ? [6, 6, 6, 6] : n < 27 ? [6, 6, 6, 6, 6, 6] : [6, 6, 6, 6, 6, 6, 6, 6];
  const DROP = { 3: [0, 3], 4: [0, 1, 2], 5: [0, 1], 6: [0] };

  function rnd(g) { // mulberry32。状態を保存できるので、続きから再開しても同じ並びになる
    g.seed = (g.seed + 0x6D2B79F5) | 0;
    let t = Math.imul(g.seed ^ (g.seed >>> 15), 1 | g.seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const conf = g => (g.mode === 'vs' || g.gar ? VS : SOLO)[g.diff];
  const cell = (g, c) => ({ id: g.nid++, c, s: IDLE, t: 0, ch: false, land: 0 });
  function colors(g, below) {
    const C = conf(g), row = [];
    for (let x = 0; x < W; x++) {
      let c, a = row[x - 1];
      do c = Math.floor(rnd(g) * C.colors);
      while (c === below[x] || (x > 1 && c === a && a === row[x - 2]) || (x > 0 && c === a && rnd(g) >= C.adj));
      row.push(c);
    }
    return row;
  }
  function newRow(g) {
    const row = colors(g, g.last); g.last = row.slice();
    if (g.metalQ > 0) { g.metalQ--; const x = Math.floor(rnd(g) * W); row[x] = METAL; g.last[x] = METAL; }
    return row.map(c => cell(g, c));
  }
  function create(o) {
    const g = {
      v: 2, mode: o.mode || 'endless', diff: o.diff || 0, seed: (o.seed || 1) | 0, nid: 1, grid: [], next: null, last: [-1, -1, -1, -1, -1, -1],
      off: 0, tick: 0, count: o.count === undefined ? COUNT_T : o.count, stop: 0, shake: 0, health: 0, raising: false, hold: false,
      chain: 1, maxChain: 1, maxCombo: 0, cleared: 0, score: 0, speed: 1, toNext: 0, metalQ: 0, over: false, result: '',
      cx: 2, cy: 5, line: o.line === undefined ? null : -o.line, hp: o.hp || 0, hpMax: o.hp || 0, moves: o.moves || 0, inc: [], dropI: { 3: 0, 4: 0, 5: 0, 6: 0 }, ev: []
    };
    g.speed = g.mode === 'vs' && !o.speed ? conf(g).speed : Math.max(1, Math.min(99, o.speed || 1));
    g.toNext = NEXT[g.speed - 1] || 45; g.health = conf(g).health || 1;
    for (let r = 0; r < ROWS; r++) g.grid.push(new Array(W).fill(null));
    if (o.rows) { // 置いてある盤面から始める（パズル・お手本）
      o.rows.slice().reverse().forEach((t, r) => [...t].forEach((c, x) => { if (c !== '.') g.grid[r][x] = cell(g, +c); }));
      g.next = new Array(W).fill(null); return g;
    }
    const h = new Array(W).fill(7); // 7段ぶんから、上を12枚ぬいた30枚で始まる
    for (let n = 0; n < 12;) { const x = Math.floor(rnd(g) * W); if (h[x] > 2) { h[x]--; n++; } }
    for (let r = 0; r < 7; r++) { const row = colors(g, g.last); g.last = row; for (let x = 0; x < W; x++) if (r < h[x]) g.grid[r][x] = cell(g, row[x]); }
    g.next = newRow(g);
    return g;
  }
  const riseFrames = sp => RISE[Math.min(sp, RISE.length) - 1];
  const topped = g => g.grid[H - 1].some(p => p);
  function each(g, f, max) { for (let r = 0; r < (max || ROWS); r++) for (let x = 0; x < W; x++) if (g.grid[r][x]) f(g.grid[r][x], r, x); }

  function canSwap(g, r, x) {
    if (g.over || g.count > 0 || (g.mode === 'puzzle' && g.moves <= 0) || r < 0 || r >= H || x < 0 || x >= W - 1) return false;
    const a = g.grid[r][x], b = g.grid[r][x + 1];
    if (!a && !b) return false;
    for (let i = 0; i < 2; i++) {
      const p = g.grid[r][x + i], up = g.grid[r + 1][x + i];
      if (p && (p.gb || (p.s !== IDLE && p.s !== FALL))) return false;
      if (up && up.s === HOVER) return false;
    }
    return true;
  }
  function swap(g, r, x) {
    if (!canSwap(g, r, x)) return false;
    const a = g.grid[r][x], b = g.grid[r][x + 1];
    g.grid[r][x] = b; g.grid[r][x + 1] = a;
    if (a) { a.s = SWAP; a.t = SWAP_T; a.d = -1; a.ch = false; }
    if (b) { b.s = SWAP; b.t = SWAP_T; b.d = 1; b.ch = false; }
    if (g.mode === 'puzzle') g.moves--;
    g.ev.push({ e: 'swap' });
    return true;
  }

  /* ---- おじゃまパネル ---- */
  function send(g, a) { g.inc.push(Object.assign({ at: g.tick + SEND_T }, a)); }
  function drop(g) {
    const a = g.inc[0];
    if (!a || a.at > g.tick || topped(g)) return;
    let busy = false, act = false;
    each(g, (p, r) => { if (r >= H || (p.gb && p.s === FALL)) busy = true; if (p.s !== IDLE) act = true; });
    if (busy || (act && a.h < 2)) return;
    g.inc.shift();
    const set = DROP[a.w], x0 = set[g.dropI[a.w]++ % set.length], gb = g.nid++, h = Math.min(a.h, ROWS - H - 2);
    for (let y = 0; y < h; y++) for (let x = 0; x < a.w; x++) g.grid[H + y][x0 + x] = { id: g.nid++, gb, w: a.w, h, xo: x, yo: y, m: !!a.m, s: FALL, t: 0, seen: false };
  }

  function rise(g, held) {
    let active = false, matching = false, gfall = false;
    each(g, p => { if (p.s !== IDLE) active = true; if (p.s === MATCH) matching = true; if (p.gb && p.s === FALL) gfall = true; }, H);
    const lock = active || g.shake > 0, top = topped(g), C = conf(g);
    g.wasTop = top;
    if (g.shake > 0) g.shake--;
    if (!matching && g.stop > 0) g.stop--;
    if (!top) g.health = C.health || 1;
    if (gfall) g.raising = false;
    // 押し続けても、天井の1段手前からは自動では続かない
    if (held && !lock && !top && (!g.hold || !g.grid[H - 2].some(p => p))) g.raising = true;
    g.hold = !!held;
    if (lock) return;
    if (top) {
      g.raising = false;
      if (g.stop === 0 && --g.health <= 0) { g.over = true; g.result = 'top'; g.ev.push({ e: 'over' }); }
      return;
    }
    if (g.raising) { g.stop = 0; g.off += 1 / RAISE_T; }
    else if (g.stop === 0) g.off += 1 / riseFrames(g.speed);
    if (g.off >= 1 - 1e-9) {
      for (let r = ROWS - 1; r > 0; r--) g.grid[r] = g.grid[r - 1];
      g.grid[0] = g.next; g.next = newRow(g); g.off = 0; if (g.line !== null) g.line++; g.cy = Math.min(H - 1, g.cy + 1);
      if (g.raising) { add(g, 1); g.raising = false; }
      g.ev.push({ e: 'row' });
    }
  }
  const add = (g, n) => { g.score = Math.min(99999, g.score + n); };

  function timers(g) {
    const gone = [], C = conf(g);
    each(g, (p, r, x) => {
      if (p.land > 0) p.land--;
      if (p.s === SWAP && --p.t <= 0) p.s = IDLE;
      else if (p.s === MATCH) {
        p.t--;
        if (p.T - p.t === C.flash + C.face + p.n * C.pop) g.ev.push({ e: 'pop', r, x, c: p.gb ? -1 : p.c, n: p.n, chain: p.k });
        if (p.t > 0) return;
        if (!p.gb) gone.push([r, x]);
        else if (p.yo === 0) g.grid[r][x] = Object.assign(cell(g, p.nc), { s: HOVER, t: C.ghover || C.hover, ch: true });
        else { p.yo--; p.h--; p.s = IDLE; }
      }
    });
    for (const [r, x] of gone) g.grid[r][x] = null;
    for (const [r, x] of gone) for (let y = r + 1; y < ROWS; y++) {
      const p = g.grid[y][x];
      if (!p) { if (gone.some(q => q[0] === y && q[1] === x)) continue; break; }
      if (p.gb || p.s === MATCH) break;
      p.ch = true;
      if (p.s === IDLE) { p.s = HOVER; p.t = C.hover; }
    }
  }
  function piece(g, r, x, f) { const p = g.grid[r][x]; for (let y = 0; y < p.h; y++) for (let i = 0; i < p.w; i++) f(r - p.yo + y, x - p.xo + i); }
  function landPiece(g, r, x) {
    const p = g.grid[r][x], first = !p.seen;
    piece(g, r, x, (y, i) => { g.grid[y][i].s = IDLE; g.grid[y][i].seen = true; });
    if (first) { g.shake = Math.max(g.shake, SHAKE[Math.min(SHAKE.length, p.w * p.h) - 1]); g.ev.push({ e: 'thud', n: p.w * p.h }); }
  }
  const land = (g, p) => { p.s = IDLE; p.land = LAND_T; g.ev.push({ e: 'land' }); };
  function gravity(g) {
    const C = conf(g);
    for (let r = 0; r < ROWS; r++) for (let x = 0; x < W; x++) {
      const p = g.grid[r][x];
      if (!p) continue;
      if (p.gb) {
        if (p.xo || p.yo || p.s === MATCH) continue;
        if (r === 0) { if (p.s === FALL) landPiece(g, r, x); continue; }
        let free = true, wait = false;
        for (let i = 0; i < p.w; i++) { const b = g.grid[r - 1][x + i]; if (b) { free = false; if (b.s === FALL) wait = true; } }
        if (free) for (let y = 0; y < p.h; y++) for (let i = 0; i < p.w; i++) { const q = g.grid[r + y][x + i]; q.s = FALL; g.grid[r + y - 1][x + i] = q; g.grid[r + y][x + i] = null; }
        else if (p.s === FALL && !wait) landPiece(g, r, x);
        continue;
      }
      if (r === 0) { if (p.s === FALL || (p.s === HOVER && --p.t <= 0)) land(g, p); continue; }
      const b = g.grid[r - 1][x];
      if (p.s === IDLE) {
        if (!b) { p.s = HOVER; p.t = C.hover; }
        else if (b.s === HOVER) { p.s = HOVER; p.t = b.t; if (b.ch) p.ch = true; }
        else if (b.s === FALL) p.s = FALL;
        continue;
      }
      if (p.s === HOVER && --p.t <= 0) p.s = FALL;
      if (p.s === FALL) {
        if (!b) { g.grid[r - 1][x] = p; g.grid[r][x] = null; }
        else if (b.s === HOVER) { p.s = HOVER; p.t = b.t; }
        else if (b.s !== FALL) land(g, p);
      }
    }
  }
  function solid(g, r, x) {
    const p = g.grid[r][x];
    if (!p || p.gb || p.s !== IDLE) return false;
    if (r === 0) return true;
    const b = g.grid[r - 1][x];
    return !!b && b.s !== HOVER && b.s !== FALL;
  }
  function touching(g, list) { // 消えるパネルに接したおじゃまと、それに同じ種類でくっついたおじゃまを集める
    const seen = new Set(), q = [], D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const visit = (r, x, m) => {
      const p = r >= 0 && r < ROWS && x >= 0 && x < W ? g.grid[r][x] : null;
      if (!p || !p.gb || p.s !== IDLE || seen.has(p.gb) || (m !== null && p.m !== m) || r - p.yo >= H) return;
      seen.add(p.gb); piece(g, r, x, (y, i) => q.push([y, i]));
    };
    for (const [r, x] of list) for (const d of D) visit(r + d[0], x + d[1], null);
    for (let i = 0; i < q.length; i++) { const [r, x] = q[i], m = g.grid[r][x].m; for (const d of D) visit(r + d[0], x + d[1], m); }
    return q.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  }
  function matches(g) {
    const hit = new Set(), C = conf(g);
    const run = (n, at) => {
      let s = 0;
      for (let i = 1; i <= n; i++) {
        const a = at(s), b = i < n ? at(i) : null;
        if (b && solid(g, a[0], a[1]) && solid(g, b[0], b[1]) && g.grid[a[0]][a[1]].c === g.grid[b[0]][b[1]].c) continue;
        if (i - s >= 3) for (let j = s; j < i; j++) { const q = at(j); hit.add(q[0] * W + q[1]); }
        s = i;
      }
    };
    for (let r = 0; r < H; r++) run(W, i => [r, i]);
    for (let x = 0; x < W; x++) run(H, i => [i, x]);
    if (hit.size) {
      const list = [...hit].map(k => [Math.floor(k / W), k % W]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
      const n = list.length, isChain = list.some(([r, x]) => g.grid[r][x].ch), metal = list.filter(([r, x]) => g.grid[r][x].c === METAL).length;
      const gar = touching(g, list), base = C.flash + C.face;
      if (isChain) g.chain++;
      list.forEach(([r, x], i) => Object.assign(g.grid[r][x], { s: MATCH, t: base + n * C.pop, T: base + n * C.pop, n: i, k: g.chain, land: 0 }));
      const T = base + (n + gar.length) * C.pop, low = {};
      gar.forEach(([r, x], i) => {
        const p = g.grid[r][x]; Object.assign(p, { s: MATCH, t: T, T, n: n + i, k: g.chain });
        if (p.yo === 0) { const k = p.gb; low[k] = low[k] || colors(g, [-1, -1, -1, -1, -1, -1]); p.nc = low[k][x]; }
      });
      for (let i = 1; i <= n; i++) if (g.mode === 'vs' && (g.cleared + i) % C.metal === 0) g.metalQ = Math.min(C.cap, g.metalQ + 1);
      g.cleared += n;
      add(g, n * 10 + COMBO[Math.min(n, 30) - 1] + (CHAIN[g.chain - 1] || 0));
      g.maxChain = Math.max(g.maxChain, g.chain); g.maxCombo = Math.max(g.maxCombo, n);
      if (n > 3 || isChain) {
        let s;
        if (g.mode !== 'vs') s = g.wasTop ? C.danger : isChain ? C.chain : C.combo;
        else if (g.wasTop) s = isChain ? C.danger + ((g.chain > 4 ? 6 : g.chain) - 1) * C.k : C.k * (n < 9 ? 2 : 3) + C.chain;
        else s = isChain ? C.k * Math.min(g.chain, 13) + C.chain : C.k * n + C.combo;
        g.stop = Math.max(g.stop, s);
      }
      if (g.mode === 'vs') {
        for (let i = 2; i < metal; i++) g.ev.push({ e: 'attack', w: 6, h: 1, m: true });
        for (const w of WIDTHS(n)) g.ev.push({ e: 'attack', w, h: 1, m: false });
      } else if (g.mode === 'boss') hurt(g, n > 3 ? n - 1 : 0, isChain ? 6 : 0);
      else if (g.mode === 'endless' || g.mode === 'score') for (g.toNext -= n; g.toNext <= 0 && g.speed < 99;) { g.speed++; g.toNext += NEXT[g.speed - 1] || 45; g.ev.push({ e: 'level' }); }
      g.ev.push({ e: 'match', n, chain: g.chain, link: isChain, metal, r: list[0][0], x: list[0][1] });
    }
    let alive = false;
    each(g, (p, r, x) => {
      if (p.gb) return;
      if (p.ch && solid(g, r, x) && (r === 0 || g.grid[r - 1][x].s !== SWAP)) p.ch = false;
      if (p.ch || p.s === MATCH) alive = true;
    });
    if (!alive && g.chain > 1) {
      g.ev.push({ e: 'chainEnd', chain: g.chain });
      if (g.mode === 'vs') g.ev.push({ e: 'attack', w: 6, h: g.chain - 1, m: false });
      g.chain = 1;
    }
  }
  function hurt(g, a, b) { if (a + b > 0) { g.hp = Math.max(0, g.hp - a - b); g.ev.push({ e: 'hit', n: a + b }); } }
  function end(g, result) { g.over = true; g.result = result; g.ev.push({ e: 'over' }); }
  function goals(g) { // 面のクリア判定。動いているパネルがなくなってから見る
    let left = 0, moving = false;
    each(g, (p, r) => { if (p.s !== IDLE) moving = true; if (g.mode === 'puzzle' || r >= g.line) left++; });
    if (moving) return;
    if (g.mode === 'puzzle') { if (!left) end(g, 'clear'); else if (g.moves <= 0) end(g, 'fail'); }
    else if (g.mode === 'stage') { if (g.line >= 0 && !left) end(g, 'clear'); }
    else if (g.mode === 'boss' && g.hp <= 0) end(g, 'clear');
  }
  function step(g, held) {
    if (g.over) return;
    if (g.count > 0) { if (g.count % 60 === 0) g.ev.push({ e: 'count', n: g.count / 60 }); if (--g.count === 0) g.ev.push({ e: 'go' }); return; }
    g.tick++;
    if (g.mode === 'vs' && g.tick % 900 === 0 && g.speed < 99) { g.speed++; g.ev.push({ e: 'level' }); }
    if (g.inc.length) drop(g);
    if (g.mode !== 'puzzle' && g.mode !== 'demo') rise(g, held);
    if (g.over) return;
    timers(g); gravity(g); matches(g);
    if (g.mode === 'puzzle' || g.mode === 'stage' || g.mode === 'boss') goals(g);
    if (g.mode === 'score' && g.tick >= LIMIT_T) { g.over = true; g.result = 'time'; g.ev.push({ e: 'over' }); }
  }
  function find(g, id) {
    for (let r = 0; r < H; r++) for (let x = 0; x < W; x++) if (g.grid[r][x] && g.grid[r][x].id === id) return [r, x];
    return null;
  }
  root.Engine = { W, H, ROWS, METAL, IDLE, SWAP, HOVER, FALL, MATCH, SWAP_T, LAND_T, LIMIT_T, create, step, swap, canSwap, find, piece, topped, riseFrames, conf, send, rnd, WIDTHS };
  if (typeof module !== 'undefined') module.exports = root.Engine;
})(typeof window !== 'undefined' ? window : globalThis);
