/* ルール部分。描画・音・入力に依存しない。1 tick = 1/60 秒。row 0 が最下段、row 12 以上は画面の上（おじゃまの待ち場所）。
   時間・得点・速さの表は、公開されている仕様の調査結果に合わせた値。 */
(function (root) {
  'use strict';
  const W = 6, H = 12, ROWS = 28, METAL = 7;
  const IDLE = 0, SWAP = 1, HOVER = 2, FALL = 3, MATCH = 4, LAND = 5;
  const SWAP_T = 4, LAND_T = 12, SUB = 16, COUNT_T = 180, LIMIT_T = 7200, SEND_T = 90;
  // 1段せり上がるコマ数（スピード1〜50。51以上は50と同じ）
  const RISE = [942, 983, 838, 790, 755, 695, 649, 604, 570, 515, 474, 444, 394, 370, 347, 325, 306, 289, 271, 256, 240, 227, 213, 201, 189, 178, 169, 158, 148, 138, 129, 120, 112, 105, 99, 92, 86, 82, 77, 73, 69, 66, 62, 59, 56, 54, 52, 50, 48, 47];
  // 次のスピードになるまでに消す枚数
  const NEXT = [9, 12, 12, 12, 12, 12, 15, 15, 18, 18, 24, 24, 24, 24, 24, 24, 21, 18, 18, 18, 36, 36, 36, 36, 36, 36, 36, 36, 36, 36, 39, 39, 39, 39, 39, 39, 39, 39, 39, 39];
  const COMBO = [0, 0, 0, 20, 30, 50, 60, 70, 80, 100, 140, 170, 210, 250, 290, 340, 390, 440, 490, 550, 610, 680, 750, 820, 900, 980, 1060, 1150, 1240, 1330];
  const CHAIN = [0, 50, 80, 150, 300, 400, 500, 700, 900, 1100, 1300, 1500, 1800];
  const SHAKE = [18, 18, 18, 18, 24, 42, 42, 42, 42, 42, 42, 66, 66, 66, 66, 66, 66, 66, 66, 66, 66, 66, 66, 76];
  const SOLO = [
    { colors: 5, adj: 0, hover: 12, flash: 44, face: 17, pop: 9, combo: 120, chain: 300, danger: 600, health: 1 },
    { colors: 6, adj: 0, hover: 9, flash: 36, face: 13, pop: 8, combo: 120, chain: 180, danger: 420, health: 1 },
    { colors: 6, adj: 0, hover: 6, flash: 22, face: 15, pop: 7, combo: 120, chain: 120, danger: 240, health: 1 }];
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
  const cell = (g, c) => ({ id: g.nid++, c, s: IDLE, t: 0, ch: false, sc: true });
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
    for (let k = g.metalQ > 3 ? 2 : Math.min(1, g.metalQ); k > 0;) { const x = Math.floor(rnd(g) * W); if (row[x] !== METAL) { row[x] = g.last[x] = METAL; g.metalQ--; k--; } }
    return row.map(c => cell(g, c));
  }
  function create(o) {
    const g = {
      v: 3, mode: o.mode || 'endless', diff: o.diff || 0, seed: (o.seed || 1) | 0, nid: 1, grid: [], air: [], next: null, last: [-1, -1, -1, -1, -1, -1],
      off: 0, sub: SUB, rt: 0, tick: 0, count: o.count === undefined ? COUNT_T : o.count, stop: 0, pre: 0, shake: 0, jolt: 0, peak: 0, health: 0, lock: false, act: 0, actP: 0, sq: null, raising: false, raised: false, noRaise: false, wasTop: false,
      chain: 1, maxChain: 1, maxCombo: 0, cleared: 0, score: 0, speed: 1, toNext: 0, metalQ: 0, over: false, result: '',
      cx: 2, cy: 5, line: o.line === undefined ? null : -o.line, hp: o.hp || 0, hpMax: o.hp || 0, moves: o.moves || 0, inc: [], dropI: { 3: 0, 4: 0, 5: 0, 6: 0 }, ev: []
    };
    g.speed = g.mode === 'vs' && !o.speed ? conf(g).speed : Math.max(1, Math.min(99, o.speed || 1));
    g.toNext = NEXT[g.speed - 1] || 45; g.health = conf(g).health || 1; g.rt = riseFrames(g.speed) / SUB;
    for (let r = 0; r < ROWS; r++) { g.grid.push(new Array(W).fill(null)); g.air.push(new Array(W).fill(null)); }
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
  const topped = g => g.grid[H - 1].some(p => p && !(p.gb && p.s === FALL));
  function each(g, f, max) { for (let r = 0; r < (max || ROWS); r++) for (let x = 0; x < W; x++) if (g.grid[r][x]) f(g.grid[r][x], r, x); }
  const garbageFalling = g => { for (let r = 0; r < H + 3; r++) for (const p of g.grid[r]) if (p && p.gb && p.s === FALL) return true; return false; };
  const topRow = g => g.sub === SUB ? H - 1 : H - 2; // せり上がりの途中は、いちばん上の段に枠を置けない
  const idle = g => !g.act && !g.actP && !g.sq;

  /* ---- マスの見かた ----
     空きマスにも状態がある（入れ替えの途中、いま空いたばかり、など）。ふだんは null、状態があるときだけ g.air に置く。
     sc：このコマで状態が変わった　pc：連鎖のもとを上へ伝える　pf：おじゃまが落ちて空いた（上も同時に落ちる）
     ma：滞空に入った直後の1コマだけ、宙に浮いたままでもそろう　qh：入れ替えが終わったら滞空に入る　no：入れ替え直せない */
  const VOID = Object.freeze({ air: true, s: IDLE, t: 0 }), FLOOR = Object.freeze({ s: IDLE, t: 0 });
  const at = (g, r, x) => r < 0 ? FLOOR : g.grid[r][x] || g.air[r][x] || VOID;
  const air = (g, r, x) => g.air[r][x] || (g.air[r][x] = { air: true, s: IDLE, t: 0 });

  /* ---- 入れ替え ---- */
  const half = (a, b) => a.s === SWAP && b.s === SWAP && !a.air !== !b.air; // 片方だけにパネルがある入れ替えの途中
  function canSwap(g, r, x) {
    if (g.over || g.count > 0 || g.sq || (g.mode === 'puzzle' && g.moves <= 0) || r < 0 || r > topRow(g) || x < 0 || x >= W - 1) return false;
    const a = at(g, r, x), b = at(g, r, x + 1);
    if (a.air && b.air) return false;
    for (const p of [a, b]) if (p.no || p.gb || p.s === HOVER || p.s === MATCH) return false;
    if (r < H - 1) {
      const u = at(g, r + 1, x), v = at(g, r + 1, x + 1);
      if (u.s === HOVER || v.s === HOVER) return false;
      if ((a.air || b.air) && half(u, v)) return false;
    }
    return !((a.air || b.air) && r > 0 && half(at(g, r - 1, x), at(g, r - 1, x + 1)));
  }
  function swap(g, r, x) { // 受け付けだけを行い、実際の入れ替えは次のコマの step で行う
    if (!canSwap(g, r, x)) return false;
    g.sq = [r, x];
    if (g.mode === 'puzzle') g.moves--;
    g.ev.push({ e: 'swap' });
    return true;
  }
  function doSwap(g) {
    const [r, x] = g.sq, a = g.grid[r][x], b = g.grid[r][x + 1]; g.sq = null;
    g.grid[r][x] = b; g.grid[r][x + 1] = a;
    g.air[r][x] = b ? null : { air: true }; g.air[r][x + 1] = a ? null : { air: true };
    for (const [i, d] of [[x, 1], [x + 1, -1]]) {
      const p = at(g, r, i), dn = at(g, r - 1, i), up = r < H - 1 ? at(g, r + 1, i) : VOID;
      Object.assign(p, { s: SWAP, t: SWAP_T, d, sc: true, pc: false, ma: false, qh: false });
      p.no = p.air ? !up.air : r > 0 && (!!dn.air || dn.s === FALL);
    }
  }

  /* ---- おじゃまパネル ---- */
  function send(g, a) { g.inc.push(Object.assign({ at: g.tick + SEND_T }, a)); }
  const order = a => a.h > 1 || a.k ? 0 : a.m ? 9 : a.w; // 連鎖のおじゃま → 幅のせまい順 → 鉄
  function drop(g) {
    let i = -1;
    g.inc.forEach((a, k) => { if (a.at <= g.tick && (i < 0 || order(a) < order(g.inc[i]))) i = k; });
    if (i < 0 || topped(g) || garbageFalling(g)) return;
    for (let r = H; r < ROWS; r++) if (g.grid[r].some(p => p)) return;
    const a = g.inc[i];
    if ((g.act || g.actP) && a.h < 2) return;
    g.inc.splice(i, 1);
    const set = DROP[a.w], x0 = set[g.dropI[a.w]++ % set.length], gb = g.nid++, h = Math.min(a.h, ROWS - H - 2);
    for (let y = 0; y < h; y++) for (let x = 0; x < a.w; x++) { g.grid[H + y][x0 + x] = { id: g.nid++, gb, w: a.w, h, xo: x, yo: y, m: !!a.m, s: FALL, t: 0, seen: false }; g.air[H + y][x0 + x] = null; }
  }

  /* ---- せり上がり ---- */
  const add = (g, n) => { g.score = Math.min(99999, g.score + n); };
  const dead = g => { if (!g.over && g.health <= 0 && g.shake <= 0) { g.over = true; g.result = 'top'; g.ev.push({ e: 'over' }); } return g.over; };
  function addRow(g) {
    for (let r = ROWS - 1; r > 0; r--) { g.grid[r] = g.grid[r - 1]; g.air[r] = g.air[r - 1]; }
    g.grid[0] = g.next; g.air[0] = new Array(W).fill(null); g.next = newRow(g); g.sub = SUB;
    for (const p of g.grid[0]) if (p) p.sc = true;
    if (g.sq) g.sq[0]++;
    if (g.line !== null) g.line++;
    g.cy = Math.min(H - 1, g.cy + 1); g.ev.push({ e: 'row' });
  }
  function autoRise(g) {
    if (g.raising) { if (g.sub <= 0) addRow(g); return; }
    if (g.lock || g.stop > 0) return;
    if (topped(g)) { g.health--; dead(g); return; }
    if (--g.rt > 1e-9) return;
    if (--g.sub <= 0) { g.noRaise = false; addRow(g); }
    g.rt += riseFrames(g.speed) / SUB;
  }
  function manualRise(g) {
    if (!g.raising) return;
    if (g.lock) { if (!g.raised || garbageFalling(g)) g.raising = false; return; }
    if (g.wasTop) { g.raising = false; if (g.stop === 0) g.health--; dead(g); return; }
    g.stop = 0; g.raised = true;
    if (--g.sub === 1) { add(g, 1); g.raising = false; g.rt = 1; g.noRaise = true; }
  }

  /* ---- 1コマぶんの状態の更新。下の段から順に見る ---- */
  function fall(g, r, x) {
    const p = g.grid[r][x], a = g.air[r - 1][x];
    g.grid[r - 1][x] = p; g.air[r - 1][x] = null; g.grid[r][x] = null; g.air[r][x] = a;
    if (p.gb) { const q = air(g, r, x); q.pf = q.sc = true; }
    if (p.s !== FALL) { p.s = FALL; p.t = 0; p.sc = true; }
  }
  const float = (p, t, pc, ma) => { p.s = HOVER; p.t = t; p.sc = true; p.pc = !!pc; p.ma = !!ma; p.no = p.qh = false; };
  const land = (g, p) => { p.s = LAND; p.t = LAND_T; p.sc = true; g.ev.push({ e: 'land' }); };
  function rest(g, p, r, x) { // 止まっているパネル。すぐ下の状態が変わったときだけ動く
    const b = at(g, r - 1, x); let t;
    if (!b.sc) return;
    if (b.air) { if (b.pf) return fall(g, r, x); if (b.s !== IDLE) return; t = conf(g).hover; }
    else if (b.s === HOVER) t = b.t;
    else if (b.s === SWAP && b.qh && b.pc) { let q = r - 2; t = b.t; while (at(g, q, x).s === SWAP) t += at(g, q--, x).t; t += at(g, q, x).s === HOVER ? at(g, q, x).t : conf(g).hover; }
    else return;
    let ma = false;
    if (b.pc) {
      p.ch = true; let d = b, q = r - 1;
      if (!d.air && !d.ma) while (d.s === SWAP || (d.s === HOVER && d.sc && d.pc && !d.ma)) d = at(g, --q, x);
      ma = d.pc && (d.air || d.ma);
    }
    float(p, t, b.pc, ma);
  }
  function held(g, p, r, x) { // おじゃまを下で支えるものがあるか
    if (r === 0) return true;
    for (let i = x - p.xo; i < x - p.xo + p.w; i++) { const b = g.grid[r - 1][i]; if (b) return b.gb !== p.gb || b.yo !== p.yo; }
    return false;
  }
  function update(g) {
    const C = conf(g), base = C.flash + C.face, hit = new Set(); g.jolt = 0;
    for (let r = 0; r < ROWS; r++) for (let x = 0; x < W; x++) {
      const p = g.grid[r][x];
      if (!p) {
        const a = g.air[r][x]; if (!a) continue;
        a.sc = a.pc = a.pf = false;
        if (a.s === SWAP) {
          if (--a.t <= 0) { a.s = IDLE; a.no = false; a.sc = true; } else { const b = at(g, r - 1, x); if (b.sc && b.pc) a.sc = a.pc = true; }
        } else g.air[r][x] = null;
        continue;
      }
      p.sc = p.pc = false;
      if (p.s === MATCH) {
        p.t--;
        if (p.T - p.t === base + (p.n + 1) * C.pop) {
          g.ev.push({ e: 'pop', r, x, c: p.gb ? -1 : p.c, n: p.n, chain: p.k });
          if (!p.gb) { add(g, 10); g.cleared++; if (g.mode === 'vs' && g.cleared % C.metal === 0) g.metalQ = Math.min(C.cap, g.metalQ + 1); }
        }
        if (p.t > 0) continue;
        if (!p.gb) { g.grid[r][x] = null; g.air[r][x] = { air: true, s: IDLE, t: 0, sc: true, pc: true }; g.toNext--; }
        else if (p.yo === 0) { const q = g.grid[r][x] = cell(g, p.nc); q.ch = true; float(q, C.ghover || C.hover, true, false); }
        else { p.yo--; p.h--; p.s = IDLE; }
      } else if (p.gb) {
        if (!held(g, p, r, x)) fall(g, r, x);
        else if (p.s === FALL) {
          p.s = IDLE;
          if (!p.seen && r < H) {
            p.seen = true;
            if (!hit.has(p.gb)) { hit.add(p.gb); const n = p.w * p.h; g.jolt = g.peak = Math.max(g.jolt, g.peak, SHAKE[Math.min(SHAKE.length, n) - 1]); g.ev.push({ e: 'thud', n }); }
          }
        }
      } else if (p.s === IDLE || p.s === LAND) {
        rest(g, p, r, x);
        if (!p.sc && p.s === LAND && --p.t <= 0) { p.s = IDLE; p.t = 0; p.sc = true; }
      } else {
        const b = at(g, r - 1, x);
        if (p.s === SWAP) {
          if (--p.t > 0) { if (b.sc && b.pc) p.qh = p.sc = p.pc = true; }
          else if (b.air || b.s === HOVER || p.qh) float(p, C.hover, b.pc, !b.air && b.s === HOVER && b.ma);
          else { p.s = IDLE; p.no = false; p.sc = true; }
        } else if (p.s === HOVER) {
          p.ma = false;
          if (--p.t <= 0) { if (b.s === HOVER) p.t = b.t; else if (b.air) fall(g, r, x); else land(g, p); }
        } else if (b.air) fall(g, r, x);
        else if (b.s === HOVER) float(p, b.t, b.pc, false);
        else land(g, p);
      }
    }
  }
  function piece(g, r, x, f) { const p = g.grid[r][x]; for (let y = 0; y < p.h; y++) for (let i = 0; i < p.w; i++) f(r - p.yo + y, x - p.xo + i); }
  const free = p => !!p && !p.gb && (p.s === IDLE || p.s === LAND || (p.s === HOVER && !!p.ma)); // そろう対象になるか
  function touching(g, list) { // 消えるパネルに接したおじゃまと、それに同じ種類でくっついたおじゃまを集める
    const seen = new Set(), q = [], D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const visit = (r, x, m) => {
      const p = r >= 0 && r < ROWS && x >= 0 && x < W ? g.grid[r][x] : null;
      if (!p || !p.gb || p.s !== IDLE || seen.has(p.gb) || (m !== null && p.m !== m) || (r - p.yo >= H && p.gb > (g.gbMax || 0))) return;
      seen.add(p.gb); piece(g, r, x, (y, i) => q.push([y, i]));
    };
    for (const [r, x] of list) for (const d of D) visit(r + d[0], x + d[1], null);
    for (let i = 0; i < q.length; i++) { const [r, x] = q[i], m = g.grid[r][x].m; for (const d of D) visit(r + d[0], x + d[1], m); }
    return q.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  }
  function matches(g) {
    const hit = new Set(), C = conf(g);
    const run = (n, pos) => { // 同じ絵柄が3枚以上続く所。続きの中に、状態が変わったばかりのパネルが1枚は要る
      let s = 0;
      for (let i = 1; i <= n; i++) {
        const [r, x] = pos(s), a = g.grid[r][x], b = i < n ? g.grid[pos(i)[0]][pos(i)[1]] : null;
        if (b && free(a) && free(b) && a.c === b.c) continue;
        if (i - s >= 3) { let fresh = false; for (let j = s; j < i; j++) if (g.grid[pos(j)[0]][pos(j)[1]].sc !== false) fresh = true; if (fresh) for (let j = s; j < i; j++) hit.add(pos(j)[0] * W + pos(j)[1]); }
        s = i;
      }
    };
    for (let r = 0; r < H; r++) run(W, i => [r, i]);
    for (let x = 0; x < W; x++) run(H, i => [i, x]);
    if (hit.size) {
      const list = [...hit].map(k => [Math.floor(k / W), k % W]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
      for (const [r, x] of list) if (g.grid[r][x].s === HOVER) g.grid[r][x].ch = false;
      const n = list.length, isChain = list.some(([r, x]) => g.grid[r][x].ch), metal = list.filter(([r, x]) => g.grid[r][x].c === METAL).length;
      const gar = touching(g, list), on = gar.filter(q => q[0] < H).length, base = C.flash + C.face;
      if (isChain) g.chain++;
      g.raising = false; g.lock = true;
      let T = base + n * C.pop;
      list.forEach(([r, x], i) => { const p = g.grid[r][x]; Object.assign(p, { s: MATCH, t: T + 1, T, n: i, k: g.chain, no: false, qh: false, ma: false }); if (isChain) p.ch = true; });
      T += on * C.pop; const low = {};
      gar.forEach(([r, x], i) => {
        const p = g.grid[r][x]; Object.assign(p, { s: MATCH, t: T + 1, T, n: n + i, k: g.chain }); g.gbMax = Math.max(g.gbMax || 0, p.gb);
        if (p.yo === 0) { low[r] = low[r] || colors(g, [-1, -1, -1, -1, -1, -1]); p.nc = low[r][x]; if (isChain) p.ch = true; }
      });
      g.pre = Math.max(g.pre, T);
      add(g, COMBO[Math.min(n, 30) - 1] + (CHAIN[g.chain - 1] || 0));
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
      g.ev.push({ e: 'match', n, chain: g.chain, link: isChain, metal, r: list[0][0], x: list[0][1] });
    }
    each(g, (p, r, x) => { if (p.ch && !p.ma && (free(p) || (p.gb && p.s !== MATCH)) && at(g, r - 1, x).s !== SWAP) p.ch = false; }, H + 2);
  }
  function chainEnd(g) {
    if (g.chain < 2) return;
    for (const row of g.grid) for (const p of row) if (p && p.ch) return;
    g.ev.push({ e: 'chainEnd', chain: g.chain });
    if (g.mode === 'vs') g.ev.push({ e: 'attack', w: 6, h: g.chain - 1, m: false, k: true });
    g.chain = 1;
  }
  function hurt(g, a, b) { if (a + b > 0) { g.hp = Math.max(0, g.hp - a - b); g.ev.push({ e: 'hit', n: a + b }); } }
  function end(g, result) { g.over = true; g.result = result; g.ev.push({ e: 'over' }); }
  function goals(g) { // 面のクリア判定。動いているパネルがなくなってから見る
    if (!idle(g)) return;
    let left = 0; each(g, (p, r) => { if (g.mode === 'puzzle' || r >= g.line) left++; });
    if (g.mode === 'puzzle') { if (!left) end(g, 'clear'); else if (g.moves <= 0) end(g, 'fail'); }
    else if (g.mode === 'stage') { if (g.line >= 0 && !left) end(g, 'clear'); }
    else if (g.mode === 'boss' && g.hp <= 0) end(g, 'clear');
  }
  function step(g, held) {
    if (g.over) return;
    if (g.count > 0) { if (g.count % 60 === 0) g.ev.push({ e: 'count', n: g.count / 60 }); if (--g.count === 0) g.ev.push({ e: 'go' }); return; }
    const climb = g.mode !== 'puzzle' && g.mode !== 'demo', was = g.lock;
    g.tick++;
    if (climb && held && !g.noRaise) { g.raising = true; g.raised = false; }
    g.wasTop = topped(g);
    g.shake = Math.max(0, g.shake - 1, g.jolt); if (!g.shake) g.peak = 0;
    if (g.pre > 0) g.pre--; else if (g.stop > 0) g.stop--;
    g.lock = !!g.sq || g.shake > 0 || g.act > 0 || g.actP > 0;
    if (was && !g.lock) g.noRaise = false;
    if (g.speed < 99 && (g.mode === 'vs' ? g.tick % 900 === 0 : (g.mode === 'endless' || g.mode === 'score') && g.toNext <= 0)) { g.speed++; g.toNext += NEXT[g.speed - 1] || 45; g.ev.push({ e: 'level' }); }
    if (climb) autoRise(g);
    if (!g.wasTop && !garbageFalling(g)) g.health = conf(g).health || 1;
    if (!g.over) {
      if (g.sq) doSwap(g);
      matches(g); update(g);
      g.actP = g.act; g.act = 0; each(g, p => { if (p.s !== IDLE && p.s !== LAND) g.act++; }, H);
      chainEnd(g);
      if (climb) { dead(g); g.cy = Math.min(g.cy, topRow(g)); if (!g.over) manualRise(g); }
      if (g.inc.length && !g.over) drop(g);
    }
    g.off = (SUB - g.sub) / SUB;
    if (g.over) return;
    if (g.mode === 'puzzle' || g.mode === 'stage' || g.mode === 'boss') goals(g);
    if (g.mode === 'score' && g.tick >= LIMIT_T) { g.over = true; g.result = 'time'; g.ev.push({ e: 'over' }); }
  }
  function adopt(g) { // 前の版で保存した盤面を、いまの形に直す
    if (!g || g.v === 3) return g;
    each(g, p => { delete p.land; p.sc = true; p.pc = p.ma = p.qh = p.no = false; if (p.s === MATCH && !p.gb && p.t < 1) p.t = 1; });
    return Object.assign(g, { v: 3, air: g.grid.map(() => new Array(W).fill(null)), sub: SUB - Math.min(SUB - 1, Math.max(0, Math.round(g.off * SUB))), rt: riseFrames(g.speed) / SUB, pre: 0, jolt: 0, peak: 0, lock: false, act: 1, actP: 1, sq: null, raising: false, raised: false, noRaise: false, wasTop: false });
  }
  function find(g, id) {
    for (let r = 0; r < H; r++) for (let x = 0; x < W; x++) if (g.grid[r][x] && g.grid[r][x].id === id) return [r, x];
    return null;
  }
  root.Engine = { W, H, ROWS, METAL, IDLE, SWAP, HOVER, FALL, MATCH, LAND, SWAP_T, LAND_T, LIMIT_T, create, adopt, idle, step, swap, canSwap, find, piece, topped, riseFrames, conf, send, rnd, WIDTHS };
  if (typeof module !== 'undefined') module.exports = root.Engine;
})(typeof window !== 'undefined' ? window : globalThis);
