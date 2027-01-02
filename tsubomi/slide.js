/* いろガラスの規則。段や列を1マスずつ回し、端から端まで同じガラスにそろえて消す。全部なくなったらクリア。
   左下につめた R 段 C 列の板。上からは段が、右からは列が近づいてきて、届くと板に加わる。天井か右端まで届くと終了 */
(function () {
  'use strict';
  const MC = 8, MR = 9, TURN_T = 5, CLEAR_T = 26, COUNT_T = 150, LIMIT_T = 10800, WILD = 9, FULL = 4;
  const rnd = g => { g.seed = (g.seed * 1103515245 + 12345) & 0x7fffffff; return (g.seed >> 8) / 0x800000; };
  /* 枚数だけを見て、全部消しきれる組み合わせかを調べる。回して並べ替えられるので、置き場所は関係しない */
  function can(R, C, n, w, memo) {
    if (R <= 0 || C <= 0) return true; if (R === 1 && C === 1) return false;
    memo = memo || new Map(); const key = R + ',' + C + ',' + w + ',' + n.slice().sort((a, b) => a - b).join(); if (memo.has(key)) return memo.get(key);
    let ok = false;
    for (let k = 0; k < n.length && !ok; k++) for (const [len, r, c] of [[C, R - 1, C], [R, R, C - 1]]) {
      if (len < 2 || n[k] + w < len) continue; const use = Math.min(n[k], len), m = n.slice(); m[k] -= use; if (can(r, c, m, w - (len - use), memo)) { ok = true; break; }
    }
    memo.set(key, ok); return ok;
  }
  const tally = g => { const n = new Array(g.kinds).fill(0); let w = 0; for (const row of g.a) for (const p of row) p.k === WILD ? w++ : n[p.k]++; return [n, w]; };
  const piece = (g, k) => ({ k, id: g.nid++ });
  function stock(g, R, C) { // 1種類ずつの段や列を積み、まぜる。だから必ず消しきれる
    let r = R, c = C; const bag = []; let k = Math.floor(rnd(g) * g.kinds);
    while (r > 0 && c > 0) { const row = c > 1 && (r === 1 || rnd(g) < .5 || c > r); const n = row ? c : r; for (let i = 0; i < n; i++) bag.push(k % g.kinds); k += 1 + Math.floor(rnd(g) * 2); row ? r-- : c--; }
    for (let t = 0; t < 300; t++) {
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd(g) * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
      g.a = []; for (let y = 0; y < R; y++) g.a.push(bag.slice(y * C, y * C + C).map(v => piece(g, v))); g.R = R; g.C = C; if (!lines(g).length) break;
    }
    g.cx = Math.min(g.cx, C - 1); g.cy = Math.min(g.cy, R - 1);
  }
  /* ---- 対戦専用の規則 ---- 5×5の板。消えた分はすぐ補充される。先に GOAL 列消すか、相手の時間が切れると勝ち */
  const N = 5, GOAL = 25, LIFE = 1260, TRICK = ['くもり', 'まぜる', '時間を減らす'], FOG_T = 330;
  const fresh1 = g => piece(g, rnd(g) < .05 ? WILD : Math.floor(rnd(g) * g.kinds));
  function refill(g) { // 残りを左下へつめ、上と右から新しいガラスを足す
    while (g.a.length && g.a[0].length < N) g.a.forEach(w => w.push(fresh1(g)));
    while (g.a.length < N) g.a.push(Array.from({ length: N }, () => fresh1(g)));
    g.R = g.C = N; for (let t = 0; t < 40; t++) { const n = new Array(g.kinds).fill(0); let w = 0; g.a.forEach(r => r.forEach(p => p.k === WILD ? w++ : n[p.k]++)); if (Math.max(...n) + w >= N) break; g.a[N - 1] = Array.from({ length: N }, () => fresh1(g)); }
  }
  function mix(g) { const L = g.a.flat(); for (let t = 0; t < 60; t++) { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(rnd(g) * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } g.a = Array.from({ length: N }, (_, r) => L.slice(r * N, r * N + N)); if (!lines(g).length) break; } g.mixed++; }
  function trick(g, n) { // 相手から届いたしかけ
    g.ev.push({ e: 'trick', n }); if (n === 0) g.fog = FOG_T; else if (n === 1) { if (g.st === 'play' && !g.turn) mix(g); else g.mixNext = true; } else g.life = Math.max(120, g.life - Math.round(g.lifeMax / 3));
  }
  function create(o) {
    const g = { k: 'glass', v: 1, mode: o.mode || 'stage', kinds: o.kinds || 4, gap: o.gap || 600, seed: (o.seed || 1) & 0x7fffffff, nid: 1, a: [], R: 0, C: 0, cx: 1, cy: 1, st: o.count === 0 ? 'play' : 'count', t: o.count === undefined ? COUNT_T : o.count, tick: 0, inc: [], wait: 0, side: 0, push: 0, got: [0, 0, 0, 0, 0, 0], life: LIFE, lifeMax: LIFE, fog: 0, slot: 0, mixed: 0, mixNext: false, turn: null, hit: null, chain: 0, bonus: 0, score: 0, cleared: 0, wave: 0, maxChain: 0, maxLines: 0, over: false, result: null, ev: [], quiet: !!o.quiet };
    for (let i = 0; i < 9; i++) rnd(g);
    if (g.mode === 'duel') { g.kinds = 5; for (let t = 0; t < 60; t++) { g.a = []; refill(g); if (!lines(g).length) break; } }
    else if (o.rows) { g.a = o.rows.slice().reverse().map(s => [...s].map(c => piece(g, c === '*' ? WILD : +c))); g.R = g.a.length; g.C = g.a[0].length; } else { g.r0 = o.R || 4; g.c0 = o.C || 4; stock(g, g.r0, g.c0); }
    g.wait = Math.round(g.gap * .5); return g;
  }
  /* 近づいてくる段・列。いま板にある枚数と合わせて、消しきれる組み合わせになるように選ぶ */
  function line(g) {
    const top = g.side++ % 2 === 0, len = top ? MC : MR, now = top ? g.C : g.R, [n, w] = tally(g); let best = null;
    for (const q of g.inc) for (const p of q.p.slice(0, q.top ? g.C : g.R)) p.k === WILD ? 0 : n[p.k]++;
    const dR = g.R + (top ? 1 : 0) + g.inc.filter(q => q.top).length, dC = g.C + (top ? 0 : 1) + g.inc.filter(q => !q.top).length;
    for (let t = 0; t < 40; t++) {
      const pick = []; const m = 2 + Math.floor(rnd(g) * 2), ks = []; while (ks.length < Math.min(m, g.kinds)) { const k = Math.floor(rnd(g) * g.kinds); if (!ks.includes(k)) ks.push(k); }
      for (let i = 0; i < len; i++) pick.push(ks[Math.floor(rnd(g) * ks.length)]); if (now > 1 && pick.slice(0, now).every(k => k === pick[0])) continue;
      best = pick; const c = n.slice(); for (let i = 0; i < now; i++) c[pick[i]]++; if (can(dR, dC, c, w)) break;
    }
    if (g.bonus > 0) { g.bonus--; best[Math.floor(rnd(g) * Math.max(1, now))] = WILD; }
    g.inc.push({ top, p: best.map(k => piece(g, k)), d: top ? MR : MC, fast: false }); g.ev.push({ e: 'come' });
  }
  function lines(g) {
    const out = [], same = l => { if (l.length < 2) return false; const c = l.find(p => p.k !== WILD); return l.every(p => p.k === WILD || p.k === c.k); };
    for (let r = 0; r < g.R; r++) if (same(g.a[r])) out.push(['r', r]);
    for (let x = 0; x < g.C; x++) if (same(g.a.map(w => w[x]))) out.push(['c', x]);
    return out;
  }
  function judge(g) {
    const L = lines(g); if (!L.length) { g.chain = 0; g.st = 'play'; return; }
    g.chain++; g.hit = L; g.st = 'clear'; g.t = CLEAR_T; g.cleared += L.length; g.maxChain = Math.max(g.maxChain, g.chain); g.maxLines = Math.max(g.maxLines, L.length);
    let n = 0; for (const [k] of L) n += k === 'r' ? g.C : g.R; g.score += n * 20 * L.length * g.chain;
    for (const [k, i] of L) { // 消した種類のゲージがたまる。4列ぶんで、どれにも合う虹のガラスが届く
      const p = (k === 'r' ? g.a[i] : g.a.map(w => w[i])).find(v => v.k !== WILD); if (!p) { g.bonus = Math.min(3, g.bonus + 1); continue; }
      if (g.mode !== 'duel' && ++g.got[p.k] >= FULL) { g.got[p.k] = 0; g.bonus = Math.min(3, g.bonus + 1); g.ev.push({ e: 'full', k: p.k }); }
    }
    if (g.mode === 'duel') { g.lifeMax = Math.max(480, LIFE - g.cleared * 22); g.life = g.lifeMax; if (L.some(([k, i]) => (k === 'r' ? g.a[i] : g.a.map(w => w[i])).some(v => v.k === WILD))) g.ev.push({ e: 'attack', n: Math.floor(g.slot / 120) % 3 }); }
    const f = L[0]; g.ev.push({ e: 'match', n: L.length, chain: g.chain, r: f[0] === 'r' ? f[1] : g.R / 2, x: f[0] === 'c' ? f[1] : g.C / 2 });
  }
  function take(g) { // そろった段と列を抜いて、左下へつめる
    const rs = new Set(g.hit.filter(l => l[0] === 'r').map(l => l[1])), cs = new Set(g.hit.filter(l => l[0] === 'c').map(l => l[1]));
    g.a.forEach((row, r) => row.forEach((p, x) => { if (rs.has(r) || cs.has(x)) g.ev.push({ e: 'pop', r, x, c: p.k }); }));
    g.a = g.a.filter((_, r) => !rs.has(r)).map(row => row.filter((_, x) => !cs.has(x))).filter(row => row.length); g.R = g.a.length; g.C = g.R ? g.a[0].length : 0; g.hit = null;
    g.cx = Math.max(0, Math.min(g.cx, g.C - 1)); g.cy = Math.max(0, Math.min(g.cy, g.R - 1));
    if (g.mode === 'duel') { if (g.cleared >= GOAL) return end(g, 'clear'); refill(g); if (g.mixNext) { g.mixNext = false; mix(g); } return judge(g); }
    if (g.R) return judge(g);
    if (g.mode !== 'score') return end(g, 'clear');
    g.wave++; g.score += 500 + g.wave * 250; g.ev.push({ e: 'wave' }); g.kinds = Math.min(6, g.kinds + (g.wave % 2)); g.gap = Math.max(260, Math.round(g.gap * .93)); g.inc = []; g.cx = g.cy = 1; stock(g, Math.min(7, g.r0 + Math.floor(g.wave / 2)), Math.min(6, g.c0 + Math.floor((g.wave + 1) / 2))); g.wait = Math.round(g.gap * .5); g.chain = 0; g.st = 'play';
  }
  function end(g, r) { if (g.over) return; g.over = true; g.result = r; g.st = 'done'; g.ev.push({ e: 'over' }); }
  const DIR = { L: ['r', -1], R: ['r', 1], U: ['c', 1], D: ['c', -1] };
  function rotate(g, axis, i, d) { // 回し始める。並びはすぐ変え、見た目だけ TURN_T コマかけて動かす
    if (g.over || g.st !== 'play' || g.turn || i < 0 || i >= (axis === 'r' ? g.R : g.C) || (axis === 'r' ? g.C : g.R) < 2) return false;
    if (axis === 'r') { const w = g.a[i]; d > 0 ? w.unshift(w.pop()) : w.push(w.shift()); g.cx = (g.cx + d + g.C) % g.C; }
    else { const w = g.a.map(r => r[i]); d > 0 ? w.unshift(w.pop()) : w.push(w.shift()); w.forEach((p, r) => { g.a[r][i] = p; }); g.cy = (g.cy + d + g.R) % g.R; }
    g.turn = { axis, i, d, t: TURN_T }; g.ev.push({ e: 'turn' }); return true;
  }
  const grab = (g, k) => rotate(g, DIR[k][0], DIR[k][0] === 'r' ? g.cy : g.cx, DIR[k][1]);
  function move(g, k) { const x = g.cx, y = g.cy; if (k === 'L') g.cx = Math.max(0, x - 1); else if (k === 'R') g.cx = Math.min(g.C - 1, x + 1); else if (k === 'U') g.cy = Math.min(g.R - 1, y + 1); else g.cy = Math.max(0, y - 1); if (x !== g.cx || y !== g.cy) g.ev.push({ e: 'move' }); }
  function step(g, held) { // held：「はやく」を押しているか
    if (g.over) return;
    if (g.st === 'count') { if (g.t % 50 === 0) g.ev.push({ e: 'count' }); if (--g.t <= 0) { g.st = 'play'; g.ev.push({ e: 'go' }); judge(g); } return; }
    g.tick++; if (g.mode === 'score' && g.tick >= LIMIT_T && g.st === 'play') return end(g, 'time');
    if (g.mode === 'duel') { g.slot++; if (g.fog > 0) g.fog--; if (g.st === 'play' && --g.life <= 0) return end(g, 'top'); }
    if (g.turn) { if (--g.turn.t <= 0) { g.turn = null; judge(g); if (g.mixNext && g.st === 'play') { g.mixNext = false; mix(g); } } return; } // 回している間と消えている間は、段も列も近づかない
    if (g.st === 'clear') { if (--g.t <= 0) take(g); return; }
    if (g.quiet || g.mode === 'duel') return;
    const late = g.tick > 3600 ? Math.min(1.8, 1 + (g.tick - 3600) / 9000) : 1;
    g.wait -= (held ? 8 : 1) * late; if ((g.wait <= 0 || g.push > 0) && g.inc.length < 2 && !g.inc.some(q => q.top === (g.side % 2 === 0))) { line(g); if (g.push > 0) { g.push--; g.inc[g.inc.length - 1].fast = true; } if (g.wait <= 0) g.wait = g.gap; }
    for (const q of g.inc) { const to = q.top ? g.R : g.C, v = (q.fast ? .05 : held ? .16 : 4.2 / g.gap * late); q.d = Math.max(to, q.d - v); if (q.d <= to) q.hit = true; }
    const i = g.inc.findIndex(q => q.hit); if (i < 0) return;
    const q = g.inc.splice(i, 1)[0]; g.ev.push({ e: 'land' });
    if (q.top) g.a.push(q.p.slice(0, g.C)); else g.a.forEach((w, r) => w.push(q.p[r])); g.R = g.a.length; g.C = g.a[0].length;
    if (g.R >= MR || g.C >= MC) { judge(g); if (g.st !== 'clear') end(g, 'top'); return; }
    judge(g);
  }
  const sound = q => !!q && Array.isArray(q.a) && q.a.length === q.R && q.R >= 1 && q.R <= MR && q.C >= 1 && q.C <= MC && q.a.every(r => Array.isArray(r) && r.length === q.C && r.every(p => p && (p.k === WILD || (p.k >= 0 && p.k < 6)))) && Array.isArray(q.inc) && q.inc.every(i => Array.isArray(i.p) && i.p.length >= (i.top ? MC : MR) && Number.isFinite(i.d)) && ['count', 'play', 'clear'].includes(q.st) && (q.st !== 'clear' || Array.isArray(q.hit)) && q.cx >= 0 && q.cx < q.C && q.cy >= 0 && q.cy < q.R && Array.isArray(q.got) && q.got.length === 6 && (q.mode !== 'duel' || (q.R === N && q.C === N)) && ['life', 'lifeMax', 'fog', 'slot', 'mixed', 'seed', 't', 'tick', 'wait', 'gap', 'score', 'kinds', 'nid', 'push', 'bonus', 'chain'].every(k => Number.isFinite(q[k]));
  const api = { W: MC, H: MR, TURN_T, CLEAR_T, LIMIT_T, WILD, create, step, move, grab, rotate, lines, can, tally, sound, N, GOAL, FULL, TRICK, FOG_T, refill, mix, send: trick };
  if (typeof module !== 'undefined') module.exports = api; else window.Slide = api;
})();
