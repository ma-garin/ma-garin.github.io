/* つぼみパズルの規則。1秒60コマ。画面や音には触れない（node でも動く）。
   2つ1組のつぶを落とし、同じ色を縦か横に4つ以上並べて消す。つぼみを全部咲かせたらクリア。
   段 0 がいちばん下。マス：{ c 色, b つぼみか, l つながっている相手の向き } */
(function () {
  'use strict';
  const W = 8, H = 16, CLEAR_T = 26, LOOSE_T = 6, COUNT_T = 150, LIMIT_T = 10800;
  const DX = { r: 1, l: -1, u: 0, d: 0 }, DY = { r: 0, l: 0, u: 1, d: -1 }, OP = { r: 'l', l: 'r', u: 'd', d: 'u' };
  const rnd = g => { g.seed = (g.seed * 1103515245 + 12345) & 0x7fffffff; return (g.seed >> 8) / 0x800000; };
  const BASE = [44, 30, 19]; // 1段落ちるまでのコマ数（ゆっくり・ふつう・はやい）
  const pace = g => Math.max(5, Math.round(BASE[g.speed] * Math.pow(.945, Math.floor(g.count1 / 10))));
  /* つぼみの並べ方。面の形はすべて式で決める */
  const SHAPE = [
    (x, r) => (x + r) % 2 === 0,                                  // 市松
    (x, r, h) => r <= Math.floor(x * h / 8),                      // のぼり坂
    (x, r, h) => r < h - Math.abs(x - 3.5) * h / 5,               // 山
    (x, r, h) => r < h * (.25 + Math.abs(x - 3.5) / 5),           // 谷
    (x, r) => x % 3 !== 2 && (x + r) % 4 !== 1,                   // 柱
    (x, r) => r % 2 === 0 && (x + r / 2) % 4 !== 3,               // しま
    (x, r, h) => Math.abs(x - 3.5) + Math.abs(r - h / 2 + .5) * 7 / h < 4.3 && (x * 3 + r) % 5 !== 0, // ひし形
    (x, r) => x % 2 === 1 || r % 3 === 0,                         // 格子
    (x, r, h) => Math.abs(r - h / 2 - Math.sin(x * .9) * h / 4) < h / 4.5, // 波
    (x, r) => (x * 7 + r * 5) % 9 > 2                             // 花畑
  ];
  const run4 = (g, r, x, c) => { // ここに c を置くと、同じ色がいくつ続くか
    let m = 1;
    for (const [dx, dy] of [[1, 0], [0, 1]]) { let n = 1; for (const s of [1, -1]) for (let k = 1; k < 4; k++) { const q = (g.grid[r + dy * s * k] || [])[x + dx * s * k]; if (q && q.c === c) n++; else break; } m = Math.max(m, n); }
    return m;
  };
  function plant(g, shape, h, max) {
    const spots = []; for (let r = 0; r < h; r++) for (let x = 0; x < W; x++) if (SHAPE[shape](x, r, h)) spots.push([r, x]);
    while (spots.length > max) spots.splice(Math.floor(rnd(g) * spots.length), 1);
    let k = Math.floor(rnd(g) * 3);
    for (const [r, x] of spots) { let c = k++ % 3, t = 0; if (rnd(g) < .35) c = Math.floor(rnd(g) * 3); while (run4(g, r, x, c) > 2 && t++ < 3) c = (c + 1) % 3; g.grid[r][x] = { c, b: true, l: '' }; }
  }
  const pair = g => [Math.floor(rnd(g) * 3), Math.floor(rnd(g) * 3)];
  function create(o) {
    const g = { k: 'bud', v: 1, mode: o.mode || 'stage', speed: o.speed === undefined ? 1 : o.speed, seed: (o.seed || 1) & 0x7fffffff, grid: [], cur: null, next: null, st: 'count', t: o.count === undefined ? COUNT_T : o.count, count1: 0, tick: 0, drop: 0, rest: 0, soft: false, lines: 0, cols: [], chain: 0, inc: [], score: 0, left: 0, wave: 0, maxChain: 0, maxLines: 0, over: false, result: null, ev: [] };
    for (let r = 0; r < H; r++) g.grid.push(new Array(W).fill(null));
    for (let i = 0; i < 9; i++) rnd(g);
    if (o.rows) o.rows.slice().reverse().forEach((s, r) => [...s].forEach((ch, x) => { const i = 'RBYrby'.indexOf(ch); if (i >= 0) g.grid[r][x] = { c: i % 3, b: i < 3, l: '' }; }));
    else { g.shape = o.shape || 0; g.h = o.h || 6; g.max = o.max || 20; plant(g, g.shape, g.h, g.max); }
    if (o.spot) { const L = []; g.grid.forEach(row => row.forEach(p => { if (p) L.push(p); })); g.spot = true; const used = []; for (let i = 0; i < o.spot && L.length; i++) { let t = 0, j; do j = Math.floor(rnd(g) * L.length); while (t++ < 20 && used.includes(L[j].c) && used.length < 3); used.push(L[j].c); L.splice(j, 1)[0].s = true; } }
    if (g.mode === 'last') { g.every = o.every || 1260; g.up = g.every; }
    g.pairs = o.pairs || null; g.next = deal(g); g.left = count(g); if (!g.t) spawn(g);
    return g;
  }
  const deal = g => g.pairs && g.pairs.length ? g.pairs.shift() : pair(g);
  const count = g => { let n = 0; for (const row of g.grid) for (const p of row) if (p && p.b && (!g.spot || p.s)) n++; return n; }; // 「光る的」では、光っているつぼみだけを数える
  function rise(g) { // 耐久：下から新しい段がせり上がる。だんだん間隔が短くなる
    if (g.grid[H - 1].some(p => p)) return end(g, 'top');
    g.grid.pop(); g.grid.unshift(new Array(W).fill(null)); let n = 0;
    for (let x = 0; x < W; x++) if (rnd(g) < .5 || (x === W - 1 && !n)) { let c = Math.floor(rnd(g) * 3), t = 0; while (run4(g, 0, x, c) > 2 && t++ < 3) c = (c + 1) % 3; g.grid[0][x] = { c, b: true, l: '' }; n++; }
    g.wave++; g.every = Math.max(480, g.every - 30); g.up = g.every; g.left = count(g); g.ev.push({ e: 'rise' });
  }
  /* 落ちてくる組。向き 0：左a右b　1：上a下b　2：左b右a　3：上b下a。(x,y) は左下のマス */
  const cells = q => q.o === 0 ? [[q.x, q.y, q.a, 'r'], [q.x + 1, q.y, q.b, 'l']] : q.o === 1 ? [[q.x, q.y + 1, q.a, 'd'], [q.x, q.y, q.b, 'u']] : q.o === 2 ? [[q.x, q.y, q.b, 'r'], [q.x + 1, q.y, q.a, 'l']] : [[q.x, q.y + 1, q.b, 'd'], [q.x, q.y, q.a, 'u']];
  const fits = (g, q) => cells(q).every(([x, y]) => x >= 0 && x < W && y >= 0 && (y >= H || !g.grid[y][x]));
  function spawn(g) {
    if (g.inc.length) { // 相手から届いたつぶを、先に落とす
      const a = g.inc.splice(0, 4), xs = [0, 1, 2, 3, 4, 5, 6, 7].filter(x => !g.grid[H - 1][x]); g.ev.push({ e: 'thud', n: a.length });
      for (const c of a) { if (!xs.length) break; const x = xs.splice(Math.floor(rnd(g) * xs.length), 1)[0]; g.grid[H - 1][x] = { c, b: false, l: '' }; for (const d of [-1, 1]) { const i = xs.indexOf(x + d); if (i >= 0 && xs.length > 4) xs.splice(i, 1); } }
      g.st = 'loose'; g.t = LOOSE_T; g.lines = 0; g.cols = []; g.chain = 0; return;
    }
    if (g.mode === 'last' && (g.up <= 0 || !g.left)) { rise(g); if (g.over) return; const m = find(g); if (m.n) return judge(g); }
    const [a, b] = g.next, q = { x: 3, y: H - 1, o: 0, a, b }; g.next = deal(g); g.count1++;
    if (!fits(g, q)) { g.cur = null; return end(g, 'top'); }
    g.cur = q; g.st = 'fall'; g.drop = pace(g); g.rest = 0; g.soft = false; g.lines = 0; g.cols = []; g.chain = 0; g.ev.push({ e: 'next' });
  }
  function end(g, r) { if (g.over) return; g.over = true; g.result = r; g.st = 'done'; g.ev.push({ e: 'over' }); }
  function shift(g, d) { if (g.st !== 'fall') return false; const q = Object.assign({}, g.cur, { x: g.cur.x + d }); if (!fits(g, q)) return false; g.cur = q; g.ev.push({ e: 'move' }); return true; }
  function turn(g, d) { // d 1：右回り　-1：左回り。横にしたとき右がふさがっていれば左へ1マスずらす
    if (g.st !== 'fall') return false;
    const q = Object.assign({}, g.cur, { o: (g.cur.o + d + 4) % 4 });
    for (const k of q.o % 2 ? [0, 1] : [0, -1]) { const p = Object.assign({}, q, { x: q.x + k }); if (q.o % 2 && k && !fits(g, Object.assign({}, g.cur, { x: g.cur.x }))) continue; if (fits(g, p)) { g.cur = p; g.ev.push({ e: 'turn' }); return true; } }
    return false;
  }
  function lock(g) {
    for (const [x, y, c, l] of cells(g.cur)) if (y < H) g.grid[y][x] = { c, b: false, l: l }; // 天井より上へ出た半分は消える
    for (const [x, y, , l] of cells(g.cur)) if (y < H && y + DY[l] >= H) g.grid[y][x].l = '';
    g.cur = null; g.ev.push({ e: 'land' }); judge(g);
  }
  function find(g) {
    const hit = new Set(); let n = 0; const cols = [];
    const go = (len, at) => { let s = 0; for (let i = 1; i <= len; i++) { const a = at(s), b = i < len ? at(i) : null, p = g.grid[a[0]][a[1]], q = b && g.grid[b[0]][b[1]]; if (p && q && p.c === q.c) continue; if (p && i - s >= 4) { n++; cols.push(p.c); for (let j = s; j < i; j++) hit.add(at(j)[0] * W + at(j)[1]); } s = i; } };
    for (let r = 0; r < H; r++) go(W, i => [r, i]); for (let x = 0; x < W; x++) go(H, i => [i, x]);
    return { n, cols, hit: [...hit].map(k => [Math.floor(k / W), k % W]) };
  }
  function judge(g) {
    const m = find(g);
    if (m.n) {
      g.chain++; g.lines += m.n; g.cols.push(...m.cols); g.hit = m.hit; g.st = 'clear'; g.t = CLEAR_T; g.maxChain = Math.max(g.maxChain, g.chain); g.maxLines = Math.max(g.maxLines, g.lines);
      const b = m.hit.filter(([r, x]) => g.grid[r][x].b).length; g.score += (m.hit.length * 10 + b * (b + 1) * 25) * g.chain * (g.speed + 1);
      g.ev.push({ e: 'match', n: m.hit.length, buds: b, chain: g.chain, r: m.hit[0][0], x: m.hit[0][1], c: m.cols[0] }); return;
    }
    if (g.lines > 1) g.ev.push({ e: 'attack', cols: g.cols.slice(0, 4) });
    if (g.left === 0 && g.mode !== 'last') {
      if (g.mode !== 'score') return end(g, 'clear');
      g.wave++; g.score += 1000 * g.wave; g.ev.push({ e: 'wave' }); for (const row of g.grid) row.fill(null); g.shape = (g.shape + 3) % 10; g.max = Math.min(40, g.max + 4); g.h = Math.min(10, g.h + 1); plant(g, g.shape, g.h, g.max); g.left = count(g);
    }
    spawn(g);
  }
  function loose(g) { // 支えのないつぶを1段ずつ落とす。つながった2つは一緒に動く。つぼみは動かない
    let any = false; const done = new Set();
    for (let r = 1; r < H; r++) for (let x = 0; x < W; x++) {
      const p = g.grid[r][x]; if (!p || p.b || done.has(p)) continue;
      const px = x + (DX[p.l] || 0), py = r + (DY[p.l] || 0), q = p.l ? g.grid[py][px] : null, list = q ? [[r, x, p], [py, px, q]] : [[r, x, p]];
      if (list.some(([a]) => a === 0) || !list.every(([a, b]) => { const u = g.grid[a - 1][b]; return !u || u === p || u === q; })) continue;
      list.sort((a, b) => a[0] - b[0]); for (const [a, b, c] of list) { g.grid[a][b] = null; g.grid[a - 1][b] = c; done.add(c); } any = true;
    }
    return any;
  }
  function step(g, held) { // held：下を押しているか
    if (g.over) return;
    if (g.st === 'count') { if (g.t % 50 === 0) g.ev.push({ e: 'count' }); if (--g.t <= 0) { g.ev.push({ e: 'go' }); spawn(g); } return; }
    g.tick++; if (g.mode === 'last' && g.up > 0) g.up--; if (g.mode === 'score' && g.tick >= LIMIT_T && g.st === 'fall') return end(g, 'time');
    if (g.st === 'fall') {
      const q = Object.assign({}, g.cur, { y: g.cur.y - 1 }), can = fits(g, q); g.drop -= held ? Math.max(1, pace(g) / 3) : 1; if (held && g.drop > 2) g.drop = 2;
      if (can) { g.rest = 0; if (g.drop <= 0) { g.cur = q; g.drop = held ? 2 : pace(g); if (held) g.ev.push({ e: 'soft' }); } }
      else if (++g.rest >= (held ? 6 : Math.max(18, Math.min(30, pace(g))))) lock(g);
    } else if (g.st === 'clear') {
      if (--g.t > 0) return;
      for (const [r, x] of g.hit) { const p = g.grid[r][x]; if (!p) continue; if (p.l) { const q = (g.grid[r + DY[p.l]] || [])[x + DX[p.l]]; if (q && q.l === OP[p.l]) q.l = ''; } if (p.b && (!g.spot || p.s)) g.left--; g.grid[r][x] = null; g.ev.push({ e: 'pop', r, x, c: p.c, b: p.b }); }
      g.hit = null; if (g.left === 0 && g.mode !== 'score' && g.mode !== 'last') { if (g.lines > 1) g.ev.push({ e: 'attack', cols: g.cols.slice(0, 4) }); return end(g, 'clear'); }
      g.st = 'loose'; g.t = LOOSE_T;
    } else if (g.st === 'loose') { if (--g.t > 0) return; if (loose(g)) g.t = LOOSE_T; else judge(g); }
  }
  const sound = q => !!q && Array.isArray(q.grid) && q.grid.length === H && q.grid.every(r => Array.isArray(r) && r.length === W && r.every(p => p === null || (p && [0, 1, 2].includes(p.c) && typeof p.l === 'string'))) && Array.isArray(q.next) && Array.isArray(q.inc) && Array.isArray(q.cols) && ['count', 'fall', 'clear', 'loose'].includes(q.st) && ['speed', 'seed', 't', 'tick', 'drop', 'score', 'left', 'chain', 'lines', 'count1'].every(k => Number.isFinite(q[k])) && (q.st !== 'fall' || (q.cur && fits(q, q.cur))) && (q.st !== 'clear' || Array.isArray(q.hit)) && BASE[q.speed] !== undefined;
  const ghost = g => { const q = Object.assign({}, g.cur); while (fits(g, Object.assign({}, q, { y: q.y - 1 }))) q.y--; return cells(q); };
  const api = { W, H, CLEAR_T, LIMIT_T, create, step, shift, turn, find, cells, fits, loose, ghost, pace, sound, count, send: (g, c) => { for (const k of c) if (g.inc.length < 12) g.inc.push(k); } };
  if (typeof module !== 'undefined') module.exports = api; else window.Drop = api;
})();
