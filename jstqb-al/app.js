// 画面の流れ
(() => {
const S = () => Store.s, D = window.DATA, app = document.getElementById('app'), over = document.getElementById('over');
const EX = {
  ta: { code: 'ALTA', name: 'テストアナリスト', ver: 'V4.0', n: 45, pts: 78, pass: 51, min: 120, bg: '#12396b', ch: ['テストプロセスでのタスク', 'リスクベースドテスト', 'テスト分析とテスト設計', '品質特性のテスト', 'ソフトウェア欠陥予防'], mix: [{ 2: 7, 3: 1 }, { 2: 1, 4: 2 }, { 2: 4, 3: 16, 4: 2 }, { 2: 4 }, { 2: 2, 3: 4, 4: 2 }] },
  tm: { code: 'ALTM', name: 'テストマネジメント', ver: 'V3.0', n: 50, pts: 88, pass: 58, min: 120, bg: '#0f4a4d', ch: ['テスト活動のマネジメント', 'プロダクトのマネジメント', 'チームのマネジメント'], mix: [{ 2: 14, 3: 4, 4: 8 }, { 2: 7, 3: 4, 4: 4 }, { 2: 5, 3: 2, 4: 2 }] },
};
const LO = window.LOS, Q = Object.fromEntries(D.q.map(q => [q.id, q])), NODE = Object.fromEntries(D.nodes.map(n => [n.id, n]));
D.q.forEach(q => { q.x = q.id.slice(0, 2).toLowerCase(); q.ch = +q.lo.split('-')[1][0]; q.p = { 2: 1, 3: 2, 4: 3 }[q.k]; });
D.nodes.forEach(n => { n.x = n.id.slice(0, 2); n.ch = +n.id.split('-')[1][0]; n.qs = D.q.filter(q => q.node === n.id); n.lab = Object.keys(LABS).find(k => LABS[k].n === n.id); });
const svg = d => h('span', { html: `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, style: 'display:contents' });
const I = { back: '<path d="M15 5l-7 7 7 7"/>', gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2"/>', redo: '<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5"/>', exam: '<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3"/>', lab: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8"/>', play: '<path d="M7 4l13 8-13 8z"/>', pause: '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>', prev: '<path d="M19 5v14l-9-7zM6 5h2.6v14H6z"/>', next: '<path d="M5 5v14l9-7zM15.4 5H18v14h-2.6z"/>', grid: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>', flag: '<path d="M6 21V4h12l-3 4 3 4H6"/>' };

// ---- 画面の切り替え（端末の「戻る」に対応） ----
let cur = null, stack = [], keys = null;
function show(fn) { cur?.off?.(); over.replaceChildren(); app.replaceChildren(); keys = null; Snd.hold(false); cur = fn() || {}; app.querySelector('.scr')?.classList.toggle('tm', (cur.x || S().last) === 'tm'); document.querySelector('meta[name=theme-color]').content = '#0b2748'; }
let swapping = false; const swap = f => { swapping = true; f(); swapping = false; };
function go(fn, rep) { if (rep || swapping) stack[stack.length - 1] = fn; else { stack.push(fn); if (stack.length > 1) history.pushState({ d: stack.length }, ''); } show(fn); }
function back() { if (stack.length > 1) history.back(); }
addEventListener('popstate', () => { if (over.firstChild) { closeSheet(true); history.pushState({}, ''); return; } if (cur?.leave && !cur.sure) { history.pushState({}, ''); cur.leave(); return; } if (stack.length > 1) { stack.pop(); show(stack[stack.length - 1]); } });
const leave = () => { if (cur) cur.sure = true; back(); };
let sheetOff = null;
function sheet(...k) { const s = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true' }, ...k), v = h('div', { class: 'veil' + (((cur?.x || S().last) === 'tm') ? ' tm' : ''), onclick: e => { if (e.target === v) closeSheet(); } }, s); over.replaceChildren(v); (s.querySelector('.main') || s.querySelector('button'))?.focus({ preventScroll: true }); return s; }
function closeSheet() { over.replaceChildren(); const f = sheetOff; sheetOff = null; f && f(); }
const ask = (t, p, yes, no, f) => sheet(h('h3', {}, t), p && h('p', {}, p), h('button', { class: 'main', onclick: () => { closeSheet(); f(); } }, yes), h('button', { class: 'sub', onclick: () => closeSheet() }, no));
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /TEXTAREA|INPUT/.test(e.target.tagName)) return; Snd.boot();
  if (e.key === 'Escape') { over.firstChild ? closeSheet() : stack.length > 1 && back(); return e.preventDefault(); }
  if (over.firstChild) { if (/^Arrow/.test(e.key)) move(e, over); return; }
  if (keys && keys(e) === true) return e.preventDefault();
  if (e.key === 'Enter' && document.activeElement?.tagName === 'BUTTON' && !document.activeElement.disabled && document.activeElement.dataset.key == null) return;
  const L = [...app.querySelectorAll(`[data-key="${CSS.escape(e.key)}"]`)].filter(b => !b.disabled && b.offsetParent); if (L.length) { e.preventDefault(); return L[L.length - 1].click(); }
  if (/^Arrow/.test(e.key)) move(e, app);
});
function move(e, root) { const L = [...root.querySelectorAll('button:not(:disabled)')].filter(b => b.offsetParent); if (!L.length) return; let i = L.indexOf(document.activeElement); i = i < 0 ? 0 : (i + (/Down|Right/.test(e.key) ? 1 : -1) + L.length) % L.length; L[i].focus(); L[i].scrollIntoView({ block: 'nearest' }); e.preventDefault(); }
addEventListener('pointerdown', () => Snd.boot(), { passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) { cur?.hide?.(); Store.save(); } });

// ---- 記録 ----
const rec = (id, ok) => { const q = S().q[id] ||= { n: 0, ok: 0, b: 0, t: 0 }; q.n++; if (ok) { q.ok++; q.b = Math.min(3, q.b + 1); } else q.b = 0; q.l = ok ? 1 : 0; q.t = Date.now(); Store.day(); Store.save(); };
const DAY = 864e5, due = q => { const r = S().q[q.id]; if (!r) return false; return !r.l || r.b < 3 && Date.now() - r.t > [0, 1, 4][r.b] * DAY; };
const known = q => S().q[q.id]?.l ? 1 : 0;
const slot = (x, f) => EX[x].mix.reduce((a, m, i) => a + Object.entries(m).reduce((b, [k, n]) => { const L = D.q.filter(q => q.x === x && q.ch === i + 1 && q.k === +k); return b + n * { 2: 1, 3: 2, 4: 3 }[k] * L.reduce((s, q) => s + f(q), 0) / L.length; }, 0), 0);
const score = x => Math.floor(slot(x, known) + 1e-6);
const stars = n => h('span', { class: 'st', 'aria-label': `星${n}つ` }, '★'.repeat(n), h('s', {}, '★'.repeat(3 - n)));

// ---- 題 ----
function title() {
  Snd.bgm('map'); const cv = h('canvas', { 'aria-hidden': 'true' }), P = x => Math.min(100, score(x) / EX[x].pass * 100);
  const ex = x => h('button', { class: 'ex ' + (x === 'tm' ? 't2' : ''), 'data-key': x === 'ta' ? '1' : '2', style: `--p:${P(x)}%`, onclick: () => { Snd.se('pick'); S().last = x; Store.save(); go(map); } }, h('b', {}, EX[x].code), h('span', {}, EX[x].name, h('br'), EX[x].ver + ' シラバス対応'), h('i', {}), h('span', {}, `見込み得点 ${score(x)} / 合格 ${EX[x].pass}`));
  app.append(h('main', { class: 'scr title' }, cv, h('div', { class: 'col in' }, h('h1', {}, 'バグ退治で', h('span', {}, '合格')), h('div', { class: 'exams' }, ex('ta'), ex('tm')), h('button', { class: 'sub', onclick: settings }, '設定'), h('p', { class: 'fine' }, '個人が作った非公式の学習ゲームです。JSTQB・ISTQB とは関係がなく、公式の問題は載せていません。'))));
  const c = cv.getContext('2d'); let on = true, t0 = performance.now(); const bugs = Array.from({ length: 7 }, (_, i) => ({ s: i * 5 + 1, a: i / 7 * 6.28, r: .72 + (i % 3) * .16 }));
  const f = n => { if (!on) return; const d = Math.min(3, devicePixelRatio || 1), w = cv.clientWidth, H = cv.clientHeight, t = (n - t0) / 1000; if (w && H) { if (cv.width !== (w * d | 0) || cv.height !== (H * d | 0)) { cv.width = w * d | 0; cv.height = H * d | 0; } c.setTransform(d, 0, 0, d, 0, 0); Movie.grid(c, w, H, '#12396b', 24); const cx = w / 2, cy = H * .54, R = Math.min(w * .4, H * .36), z = Math.min(1.5, Math.min(w, H) / 330); c.strokeStyle = 'rgba(230,240,255,.4)'; c.lineWidth = 2; for (const q of [1, .66]) { c.setLineDash(q === 1 ? [] : [6, 7]); c.beginPath(); c.arc(cx, cy, R * q * 1.12, 0, 6.29); c.stroke(); } c.setLineDash([]); const sw = t * .9; const G = c.createConicGradient ? c.createConicGradient(sw - .9, cx, cy) : null; if (G) { G.addColorStop(0, 'rgba(127,230,192,0)'); G.addColorStop(.143, 'rgba(127,230,192,.42)'); G.addColorStop(.144, 'rgba(127,230,192,0)'); c.fillStyle = G; c.beginPath(); c.arc(cx, cy, R * 1.12, 0, 6.29); c.fill(); } bugs.forEach(b => { const a = b.a + t * .1, x = cx + Math.cos(a) * R * b.r * 1.06, y = cy + Math.sin(a) * R * b.r * 1.06, df = ((sw - a) % 6.283 + 6.283) % 6.283, hit = Math.max(0, 1 - df / 1.6); c.save(); c.translate(x, y); c.scale(z * (.62 + hit * .16), z * (.62 + hit * .16)); c.globalAlpha = .5 + hit * .5; drawBug(c, b.s, t, {}); c.restore(); }); c.save(); c.translate(cx, cy + 16 * z + Math.sin(t * 2.2) * 2); c.scale(z * 1.25, z * 1.25); Movie.robot(c, t, false); c.restore(); } requestAnimationFrame(f); };
  requestAnimationFrame(f); return { off: () => { on = false; } };
}

// ---- 地図 ----
const seedOf = n => D.nodes.indexOf(n) + 1;
const nextOf = x => D.nodes.find(n => n.x === x && !S().node[n.id]?.star);
let keepY = {};
function map() {
  const x = S().last, E = EX[x]; Snd.bgm('map'); const sc = score(x), all = D.q.filter(q => q.x === x), nx = nextOf(x), rv = all.filter(due).length;
  const body = h('div', { class: 'scroll' }), inner = h('div', { class: 'col' }); body.append(inner); let nextEl = null;
  E.ch.forEach((name, i) => {
    const ns = D.nodes.filter(n => n.x === x && n.ch === i + 1), cq = all.filter(q => q.ch === i + 1), pts = Object.entries(E.mix[i]).reduce((a, [k, n]) => a + n * (k - 1), 0), row = (o) => { const { n, boss, j } = o, st = boss ? S().boss[`${x}${i + 1}`] : S().node[n.id]?.star, cv = h('canvas', { width: 160, height: 160 }), off = [0, 46, 92, 46][j % 4], qs = boss ? cq : n.qs, kn = qs.filter(known).length;
      const c = cv.getContext('2d'); c.translate(80, 88); c.scale(boss ? 1.35 : 1.5, boss ? 1.35 : 1.5); if (st) c.globalAlpha = .55; drawBug(c, boss ? 40 + i + (x === 'tm' ? 9 : 0) : seedOf(n), 0, { boss, dead: !!st });
      const e = h('button', { class: 'nd' + (boss ? ' boss' : '') + (st ? ' done' : '') + (n === nx ? ' next' : ''), style: `--x:${off}px`, onclick: () => { Snd.se('tap'); keepY[x] = body.scrollTop; boss ? bossSheet(x, i + 1) : nodeSheet(n); } }, h('span', { class: 'c' }, cv), h('span', {}, n === nx && h('span', { class: 'tagn' }, 'つぎはここ'), h('b', {}, boss ? `${i + 1}章のボス` : n.title), stars(st || 0), h('small', {}, boss ? `章全体から${bossN(cq)}問` : `${n.los.map(l => l.split('-')[1]).join('・').replace(/^(\d\.\d)\.(\d)・.*\.(\d)$/, '$1.$2〜$3')}　正解 ${kn}/${qs.length}`))); if (n === nx) nextEl = e; e.off = off; return e; };
    const list = [...ns.map((n, j) => row({ n, j })), row({ boss: true, j: ns.length })], p = h('div', { class: 'path' }), H = 102; let d = ''; list.forEach((e, j) => { const X = 52 + e.off, Y = 8 + H * j + H / 2; d += j ? ` C ${list[j - 1].off + 52} ${Y - H / 2}, ${X} ${Y - H / 2}, ${X} ${Y}` : `M ${X} ${Y}`; });
    p.innerHTML = `<svg class="ln" aria-hidden="true"><path d="${d}" fill="none" stroke="rgba(230,240,255,.4)" stroke-width="4" stroke-dasharray="2 11" stroke-linecap="round"/></svg>`; p.append(...list);
    inner.append(h('div', { class: 'ch' }, h('h3', {}, `${i + 1}章　${name}`), h('p', {}, `本試験の配点 ${pts}点 / ${E.pts}点`)), p);
  });
  inner.append(h('div', { style: 'height:28px' }));
  const tab = k => h('button', { role: 'tab', 'aria-selected': k === x, onclick: () => { if (k === x) return; Snd.se('page'); keepY[x] = body.scrollTop; S().last = k; Store.save(); go(map, true); } }, EX[k].code);
  app.append(h('main', { class: 'scr' }, h('div', { class: 'col top' }, h('button', { class: 'ico', 'aria-label': '題の画面へ', onclick: back }, svg(I.back)), h('div', { class: 'tabs', role: 'tablist' }, tab('ta'), tab('tm')), h('button', { class: 'ico', 'aria-label': '設定', onclick: settings }, svg(I.gear))),
    h('div', { class: 'col meter' }, h('div', { class: 'r' }, h('span', {}, '見込み得点 ', h('b', {}, sc), ` / ${E.pts}`), h('small', {}, sc >= E.pass ? '合格点に届いています' : `合格 ${E.pass}点まで あと${E.pass - sc}点`)), h('div', { class: 'gauge' }, h('i', { style: `width:${sc / E.pts * 100}%` }), h('u', { style: `left:${E.pass / E.pts * 100}%` }))), body,
    h('nav', { class: 'dock' }, h('button', { onclick: () => review(x) }, svg(I.redo), '復習', rv > 0 && h('em', {}, rv)), h('button', { onclick: () => go(labList) }, svg(I.lab), '実習'), h('button', { onclick: () => examSheet(x) }, svg(I.exam), '模擬試験'))));
  if (keepY[x] != null) body.scrollTop = keepY[x]; else nextEl?.scrollIntoView({ block: 'center' });
  return { x, off: () => { keepY[x] = body.scrollTop; } };
}
const loList = L => h('ul', { class: 'lo' }, L.map(l => { const qs = D.q.filter(q => q.lo === l), k = qs[0]?.k || 2; return h('li', {}, h('span', { class: 'k k' + k }, 'K' + k), h('span', {}, `${l.split('-')[1]} ${LO[l] || ''}`), h('span', {}, `${qs.filter(known).length}/${qs.length}`)); }));
const mvSec = n => n.movie.reduce((a, s) => a + Movie.dur(s), 0) / S().set.speed;
function nodeSheet(n) {
  const r = S().node[n.id] || {}; sheet(h('h3', {}, n.title), loList(n.los), h('button', { class: r.mv ? 'sub' : 'main', onclick: () => go(() => movie(n)) }, `解説動画を見る（約${Math.max(10, Math.round(mvSec(n) / 10) * 10)}秒）`), n.lab && h('button', { class: 'sub', onclick: () => go(() => lab(n.lab)) }, `実習：${LABS[n.lab].t}`), h('button', { class: r.mv ? 'main' : 'sub', onclick: () => startNode(n) }, 'バグと戦う'));
}
// ---- 出題の選び方：未回答 → 前回まちがい → 久しぶりの順 ----
const rank = q => { const r = S().q[q.id]; return !r ? 1 : !r.l ? 0 : 2 + r.b; };
const choose = (L, n) => shuf(L).sort((a, b) => rank(a) - rank(b) || (S().q[a.id]?.t || 0) - (S().q[b.id]?.t || 0)).slice(0, n);
const bossN = L => Math.min(10, L.length);
const startNode = n => go(() => battle({ x: n.x, title: n.title, qs: shuf(choose(n.qs, 6)), seed: seedOf(n), done: s => { const r = S().node[n.id] ||= {}; r.star = Math.max(r.star || 0, s); }, again: () => startNode(n), node: n }));
function bossQs(x, ch) { const L = D.q.filter(q => q.x === x && q.ch === ch), hi = choose(L.filter(q => q.k > 2), 6), lo = choose(L.filter(q => q.k === 2), 10 - hi.length); return shuf([...hi, ...lo]); }
const startBoss = (x, ch) => go(() => battle({ x, title: `${ch}章のボス`, qs: bossQs(x, ch), seed: 39 + ch + (x === 'tm' ? 9 : 0), boss: true, done: s => { const k = `${x}${ch}`; S().boss[k] = Math.max(S().boss[k] || 0, s); }, again: () => startBoss(x, ch) }));
const bossSheet = (x, ch) => { const L = D.q.filter(q => q.x === x && q.ch === ch), ns = D.nodes.filter(n => n.x === x && n.ch === ch), rest = ns.filter(n => !S().node[n.id]?.star).length; sheet(h('h3', {}, `${ch}章のボス`), h('p', {}, `${EX[x].ch[ch - 1]}の全範囲から${bossN(L)}問を出します。3回まちがえると終わりです。`, rest ? `この章で、まだ倒していないバグが${rest}匹います。` : ''), h('button', { class: 'main', onclick: () => startBoss(x, ch) }, 'ボスと戦う')); };
const review = x => { const L = D.q.filter(q => q.x === x && due(q)); if (!L.length) return sheet(h('h3', {}, '復習する問題はありません'), h('p', {}, 'まちがえた問題と、正解から日数がたった問題がここに集まります。'), h('button', { class: 'main', onclick: () => closeSheet() }, '地図へ戻る')); const qs = choose(L, 10); go(() => battle({ x, title: '復習', qs, seed: 60 + (Date.now() / DAY | 0) % 30, rev: true, done: () => {}, again: () => review(x) })); };

// ---- 解説動画 ----
function movie(n) {
  Snd.hold(true); const bg = EX[n.x].bg, cv = h('canvas', { width: 1080, height: 1140, role: 'img', 'aria-label': `解説動画 ${n.title}` }), cap = h('p', {}), segs = n.movie.map((s, i) => h('button', { 'aria-label': `場面${i + 1}`, onclick: () => jump(i) }, h('i', {}))), pl = h('button', { class: 'pl', 'aria-label': '再生と一時停止', onclick: () => toggle() }), sp = h('button', { 'aria-label': '速さ', onclick: () => { const L = [1, 1.25, 1.5, 1.75]; S().set.speed = L[(L.indexOf(S().set.speed) + 1) % 4]; Store.save(); sp.textContent = S().set.speed + '倍'; jump(i); } }, S().set.speed + '倍'), vo = h('button', { onclick: () => { S().set.voice = S().set.voice ? 0 : 1; Store.save(); vl(); jump(i); } });
  const vl = () => { vo.textContent = !Voice.ok ? '音声なし' : S().set.voice ? '音声 入' : '音声 切'; vo.disabled = !Voice.ok; };
  let i = 0, t = 0, play = true, prev = 0, on = true, speak = false, id = 0, late = 0; const c = cv.getContext('2d');
  const ic = () => { pl.replaceChildren(svg(play ? I.pause : I.play)); }, say = () => { Voice.stop(); const k = ++id; speak = play && Voice.say(n.movie[i].say, () => { if (k === id) speak = false; }); };
  const jump = k => { i = Math.max(0, Math.min(n.movie.length - 1, k)); t = 0; late = 0; cap.textContent = n.movie[i].say; segs.forEach((e, j) => e.firstChild.style.setProperty('--p', j < i ? '100%' : '0%')); if (!play && k !== i) play = false; say(); vl(); }, toggle = () => { play = !play; if (play) { if (Voice.on) t = 0; say(); } else { id++; Voice.stop(); speak = false; } ic(); };
  const fin = () => { play = false; ic(); const r = S().node[n.id] ||= {}; if (!r.mv) { r.mv = 1; S().xp += 10; } Store.day(); Store.save(); Snd.se('star'); sheet(h('h3', {}, '見終わりました'), h('p', {}, 'つづけて問題を解くと、覚えた内容が残りやすくなります。'), h('button', { class: 'main', onclick: () => swap(() => startNode(n)) }, 'バグと戦う'), n.lab && h('button', { class: 'sub', onclick: () => swap(() => go(() => lab(n.lab))) }, `実習：${LABS[n.lab].t}`), h('button', { class: 'sub', onclick: () => { closeSheet(); play = true; ic(); jump(0); } }, 'もう一度見る'), h('button', { class: 'sub', onclick: () => { closeSheet(); leave(); } }, '地図へ戻る')); };
  cv.addEventListener('click', toggle);
  app.append(h('main', { class: 'scr' }, h('div', { class: 'col top' }, h('button', { class: 'ico', 'aria-label': '戻る', onclick: back }, svg(I.back)), h('h2', {}, n.title)), h('div', { class: 'mv' }, cv, h('div', { class: 'cap', 'aria-live': 'off' }, cap)), h('div', { class: 'seg' }, ...segs), h('div', { class: 'ctl' }, sp, h('button', { 'aria-label': '前の場面', onclick: () => jump(t > 2 ? i : i - 1) }, svg(I.prev)), pl, h('button', { 'aria-label': '次の場面', onclick: () => i + 1 < n.movie.length ? jump(i + 1) : fin() }, svg(I.next)), vo)));
  ic(); jump(0); const f = now => { if (!on) return; const dt = Math.min(.1, (now - (prev || now)) / 1000); prev = now; const s = n.movie[i], d = Movie.dur(s); if (play && !over.firstChild) { t += dt * S().set.speed; if (t >= d) { late = speak ? late + dt : 9; if (late > 8) { if (i + 1 < n.movie.length) jump(i + 1); else { t = d; fin(); } } } } c.setTransform(3, 0, 0, 3, 0, 0); Movie.draw(c, n.movie[i], t, Movie.dur(n.movie[i]), play && (speak || !Voice.on), bg, !speak && i < n.movie.length - 1); segs[i].firstChild.style.setProperty('--p', Math.min(100, t / d * 100) + '%'); requestAnimationFrame(f); };
  requestAnimationFrame(f); keys = e => { if (e.key === ' ') { toggle(); return true; } if (e.key === 'ArrowRight') { i + 1 < n.movie.length ? jump(i + 1) : fin(); return true; } if (e.key === 'ArrowLeft') { jump(t > 2 ? i : i - 1); return true; } };
  return { x: n.x, off: () => { on = false; id++; Voice.stop(); }, hide: () => { if (play) toggle(); } };
}

// ---- 問題の札（戦い・見直し・模擬試験で共通） ----
const order = q => shuf(q.choices.map((_, i) => i));
function card(q, ord, sel, res, onpick) {
  const n = NODE[q.node], C = ord.map((j, i) => { const ok = q.ans.includes(j), s = sel.includes(j); return h('button', { class: 'cho' + (res ? ' off' + (ok ? ' ok' : s ? ' no' : '') : s ? ' sel' : ''), 'data-key': res ? null : String(i + 1), 'aria-pressed': res ? null : s, onclick: () => !res && onpick(j) }, h('i', {}, i + 1), h('span', {}, q.choices[j], res && !ok && q.ng[j] && h('small', {}, q.ng[j]))); });
  return h('div', { class: 'qa col' }, h('div', { class: 'meta' }, h('span', { class: 'k k' + q.k }, `K${q.k}・${q.p}点`), h('span', {}, `${q.lo.split('-')[1]} ${n.title}`)), h('p', { class: 'stem' }, q.stem), q.table && h('div', { class: 'qt' }, h('table', {}, q.table.map((r, i) => h('tr', {}, r.map(c => h(i ? 'td' : 'th', {}, c)))))), h('div', { class: 'chs' }, C), res && h('div', { class: 'exp' + (res === 'ok' ? '' : ' bad') }, h('b', {}, res === 'ok' ? '正解' : res === 'none' ? '未回答' : '不正解'), h('p', {}, q.why)));
}
const right = (q, sel) => sel.length === q.ans.length && q.ans.every(a => sel.includes(a));

// ---- 戦い ----
function battle(o) {
  Snd.bgm('battle'); const N = o.qs.length, bg = EX[o.x].bg, queue = o.qs.map(q => ({ q })), missed = new Map(); let hp = N, life = 3, combo = 0, mx = 0, ans = 0, over2 = false, sel = [], res = null, it, ord;
  const cv = h('canvas', { class: 'arena', 'aria-hidden': 'true' }), HP = h('div', { class: 'hp', role: 'img' }), LF = h('span', { class: 'life' }), CB = h('span', {}), sc = h('div', { class: 'scroll paper' }), ft = h('button', { class: 'main' });
  app.append(h('main', { class: 'scr' }, h('div', { class: 'col top' }, h('button', { class: 'ico', 'aria-label': '戻る', onclick: back }, svg(I.back)), h('h2', {}, o.title), CB), cv, h('div', { class: 'hud' }, h('span', {}, 'バグ'), HP, LF), sc, h('div', { class: 'foot' }, h('div', { class: 'col' }, ft))));
  const ar = new Arena(cv, o.seed, o.boss, bg);
  const hud = () => { HP.replaceChildren(...Array.from({ length: N }, (_, i) => h('i', { class: i < hp ? 'on' : '' }))); HP.setAttribute('aria-label', `バグの残り ${hp}`); LF.replaceChildren('●'.repeat(Math.max(0, life)), h('s', {}, '●'.repeat(3 - Math.max(0, life)))); LF.setAttribute('aria-label', `残り ${life}回`); CB.textContent = combo > 1 ? `${combo}連続` : ''; CB.style.cssText = 'color:var(--amber);font-weight:800;padding-right:8px'; };
  const paint = top => { sc.replaceChildren(card(it.q, ord, sel, res, j => { Snd.se('tap'); const m = it.q.ans.length; if (m === 1) { if (sel[0] === j) return submit(); sel = [j]; } else sel = sel.includes(j) ? sel.filter(v => v !== j) : [...sel, j].slice(-m); paint(); })); if (top) sc.scrollTop = 0; ft.textContent = res ? (hp <= 0 || life <= 0 ? '結果を見る' : 'つぎの問題へ') : it.q.ans.length > 1 ? `答える（${sel.length}/${it.q.ans.length}）` : '答える'; ft.disabled = !res && sel.length !== it.q.ans.length; };
  const next = () => { it = queue.shift(); ord = order(it.q); sel = []; res = null; hud(); paint(true); };
  const submit = () => { if (res || sel.length !== it.q.ans.length) return; const ok = right(it.q, sel); res = ok ? 'ok' : 'no'; ans++; rec(it.q.id, ok); if (ok) { hp--; combo++; mx = Math.max(mx, combo); S().xp += it.q.p * 10; ar.play(hp <= 0 ? 'down' : it.q.k > 2 || combo >= 3 ? 'crit' : 'hit'); Snd.se(hp <= 0 ? 'crit' : it.q.k > 2 || combo >= 3 ? 'crit' : 'hit'); } else { life--; combo = 0; missed.set(it.q.id, it.q); queue.push({ q: it.q }); ar.play('miss'); Snd.se('miss'); } hud(); paint(); const e = sc.querySelector('.exp'); requestAnimationFrame(() => e.scrollIntoView({ block: 'end', behavior: 'smooth' })); };
  ft.onclick = () => { if (!res) return submit(); if (hp <= 0 || life <= 0) return end(); Snd.se('page'); next(); };
  const end = () => { over2 = true; const win = hp <= 0, st = win ? Math.max(1, life) : 0; if (win) o.done(st); Store.save(); cur.sure = true; go(() => result({ ...o, win, st, ans, mx, missed: [...missed.values()] }), true); };
  keys = e => { if (e.key === 'Enter') { ft.disabled || ft.click(); return true; } if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { sc.scrollBy({ top: e.key === 'ArrowDown' ? 90 : -90 }); return true; } };
  next(); return { x: o.x, off: () => ar.stop(), leave: () => ask('戦いをやめますか', '答えた問題の記録は残ります。', 'やめて戻る', 'つづける', leave) };
}
function result(o) {
  Snd.bgm('map'); Snd.se(o.win ? 'win' : 'lose'); const n = o.node, nx = nextOf(o.x);
  app.append(h('main', { class: 'scr' }, h('div', { class: 'scroll' }, h('div', { class: 'col res' }, h('h1', {}, o.win ? (o.rev ? '復習を終えました' : 'バグをクローズしました') : 'バグが流出しました'), o.win && !o.rev && h('div', { class: 'stars', 'aria-label': `星${o.st}つ` }, '★'.repeat(o.st), h('s', {}, '★'.repeat(3 - o.st))), h('p', {}, `${o.ans}回答えて、まちがいは${o.missed.length}問。最大${o.mx}連続正解。`), o.missed.length > 0 && h('h3', {}, 'まちがえた問題'), o.missed.length > 0 && h('div', { class: 'miss' }, o.missed.map(q => h('button', { onclick: () => peek(q) }, h('span', { class: 'ng' }, 'K' + q.k), h('span', {}, `${q.lo.split('-')[1]} ${LO[q.lo]}`)))),
    !o.win && n && h('button', { class: 'main', onclick: () => go(() => movie(n), true) }, '解説動画を見なおす'), o.win && nx && !o.rev && nx !== n && h('button', { class: 'main', onclick: () => go(() => movie(nx), true) }, `つぎへ：${nx.title}`), h('button', { class: o.win ? 'sub' : n ? 'sub' : 'main', onclick: () => swap(o.again) }, 'もう一度戦う'), h('button', { class: 'sub', 'data-key': 'Enter', onclick: back }, '地図へ戻る')))));
  return { x: o.x };
}
const peek = (q, ord, sel, res) => { const s = sheet(h('div', { class: 'paper', style: 'border-radius:12px' }, card(q, ord || q.choices.map((_, i) => i), sel || q.ans, res || 'ok')), h('button', { class: 'sub', onclick: () => { closeSheet(); go(() => movie(NODE[q.node])); } }, `解説動画：${NODE[q.node].title}`), h('button', { class: 'main', onclick: () => closeSheet() }, '閉じる')); s.scrollTop = 0; if (!res) s.querySelector('.exp b').textContent = '正解の根拠'; };

// ---- 実習 ----
function labList() { const x = S().last; app.append(h('main', { class: 'scr' }, h('div', { class: 'col top' }, h('button', { class: 'ico', 'aria-label': '戻る', onclick: back }, svg(I.back)), h('h2', {}, '実習')), h('div', { class: 'scroll' }, h('div', { class: 'col labs' }, h('p', {}, '手を動かして技法を確かめます。数値や並びは毎回変わります。'), ['ta', 'tm'].map(k => [h('h3', {}, `${EX[k].code}　${EX[k].name}`), Object.entries(LABS).filter(([, l]) => l.n.startsWith(k)).map(([id, l]) => h('button', { onclick: () => go(() => lab(id)) }, h('span', {}, l.t, h('br'), h('small', { style: 'color:var(--dim);font-weight:500' }, NODE[l.n].title)), stars(S().lab[id] || 0)))]))))); return { x }; }
function lab(id) {
  const l = LABS[id], n = NODE[l.n], root = h('div', { class: 'col lab' }); Snd.bgm('map');
  app.append(h('main', { class: 'scr' }, h('div', { class: 'col top' }, h('button', { class: 'ico', 'aria-label': '戻る', onclick: back }, svg(I.back)), h('h2', {}, '実習：' + l.t)), h('div', { class: 'scroll' }, root)));
  const run = () => { root.replaceChildren(); l.f(root, { done: (r, t) => { const s = r >= .99 ? 3 : r >= .75 ? 2 : r >= .5 ? 1 : 0; S().lab[id] = Math.max(S().lab[id] || 0, s); S().xp += s * 15; Store.day(); Store.save(); Snd.se(s ? 'win' : 'lose'); root.replaceChildren(h('div', { class: 'res', style: 'padding:12px 0' }, h('div', { class: 'stars', 'aria-label': `星${s}つ` }, '★'.repeat(s), h('s', {}, '★'.repeat(3 - s))), h('p', {}, t), h('button', { class: 'main', 'data-key': 'Enter', onclick: run }, '別の問題でもう一度'), h('button', { class: 'sub', onclick: () => swap(() => startNode(n)) }, `${n.title}のバグと戦う`), h('button', { class: 'sub', onclick: back }, '戻る'))); } }); };
  run(); return { x: n.x };
}

// ---- 模擬試験 ----
function pickExam(x, half) { const E = EX[x], used = S().exSeen ||= {}, out = []; E.mix.forEach((m, i) => { for (const [k, n0] of Object.entries(m)) { const n = half ? Math.max(1, Math.round(n0 / 3)) : n0, G = {}; shuf(D.q.filter(q => q.x === x && q.ch === i + 1 && q.k === +k)).sort((a, b) => (used[a.id] || 0) - (used[b.id] || 0)).forEach(q => (G[q.lo] ||= []).push(q)); const L = shuf(Object.values(G)); let c = 0; while (c < n) { let any = false; for (const g of L) if (c < n && g.length) { out.push(g.shift()); c++; any = true; } if (!any) break; } } }); out.sort((a, b) => a.lo.localeCompare(b.lo)); return out; }
function examSheet(x) {
  const E = EX[x], c = S().cur[x], H = S().exam[x], st = half => { const qs = pickExam(x, half), pts = qs.reduce((a, q) => a + q.p, 0); S().cur[x] = { ids: qs.map(q => q.id), ord: qs.map(order), sel: qs.map(() => []), flag: [], i: 0, left: Math.round(half ? E.min * 60 * qs.length / E.n : E.min * 60), pts, pass: half ? Math.ceil(pts * .65) : E.pass, half: !!half }; Store.save(); go(() => exam(x)); };
  sheet(h('h3', {}, `${E.code} 模擬試験`), c && h('button', { class: 'main', onclick: () => go(() => exam(x)) }, `つづきから（残り${Math.ceil(c.left / 60)}分・${c.sel.filter(s => s.length).length}/${c.ids.length}問）`), h('button', { class: c ? 'sub' : 'main', onclick: () => c ? ask('新しく始めますか', '途中の模擬試験は消えます。', '新しく始める', 'やめる', () => st(false)) : st(false) }, `本番と同じ構成（${E.n}問・${E.min}分）`), h('button', { class: 'sub', onclick: () => c ? ask('新しく始めますか', '途中の模擬試験は消えます。', '新しく始める', 'やめる', () => st(true)) : st(true) }, '短縮版（約3分の1）'), h('p', { class: 'fine' }, `問題数・配点・合格点は ISTQB が公表している試験構成（${E.pts}点満点・合格${E.pass}点）に合わせています。`), H.length > 0 && h('div', { class: 'rows' }, H.slice(-5).reverse().map(r => h('div', { class: 'row' }, h('span', {}, `${r.d}　${r.half ? '短縮版' : '本番構成'}`), h('b', {}, `${r.s}/${r.p}点 ${r.s >= r.b ? '合格' : '不合格'}`)))));
}
function exam(x) {
  const c = S().cur[x], N = c.ids.length; Snd.hold(true); const ck = h('span', { class: 'clock' }), sc = h('div', { class: 'scroll paper' }), hd = h('h2', {}), fl = h('button', { class: 'ico', 'aria-label': 'あとで見直す印' }, svg(I.flag)), pv = h('button', { class: 'ico', 'aria-label': '前の問題', onclick: () => mv(-1) }, svg(I.back)), nb = h('button', { class: 'main', onclick: () => c.i + 1 < N ? mv(1) : list() });
  app.append(h('main', { class: 'scr' }, h('div', { class: 'col top' }, h('button', { class: 'ico', 'aria-label': '中断する', onclick: back }, svg(I.back)), hd, ck, fl, h('button', { class: 'ico', 'aria-label': '問題の一覧', onclick: () => list() }, svg(I.grid))), sc, h('div', { class: 'foot row' }, pv, nb)));
  const paint = top => { const q = Q[c.ids[c.i]]; hd.textContent = `${c.i + 1} / ${N}`; fl.style.color = c.flag.includes(c.i) ? 'var(--coral)' : ''; fl.setAttribute('aria-pressed', c.flag.includes(c.i)); pv.disabled = !c.i; pv.style.opacity = c.i ? 1 : .3; nb.textContent = c.i + 1 < N ? 'つぎの問題へ' : '一覧と提出へ'; sc.replaceChildren(card(q, c.ord[c.i], c.sel[c.i], null, j => { const m = q.ans.length, s = c.sel[c.i]; c.sel[c.i] = m === 1 ? [j] : s.includes(j) ? s.filter(v => v !== j) : [...s, j].slice(-m); Snd.se('tap'); Store.save(); paint(); })); if (top) sc.scrollTop = 0; };
  const mv = d => { c.i = Math.max(0, Math.min(N - 1, c.i + d)); Store.save(); paint(true); }; fl.onclick = () => { const k = c.flag.indexOf(c.i); k < 0 ? c.flag.push(c.i) : c.flag.splice(k, 1); Store.save(); paint(); };
  const list = () => { const un = c.sel.filter(s => !s.length).length; sheet(h('h3', {}, '問題の一覧'), h('p', {}, un ? `未回答が${un}問あります。` : 'すべて回答しました。'), h('div', { class: 'qn' }, c.ids.map((_, i) => h('button', { class: (c.sel[i].length ? 'a ' : '') + (i === c.i ? 'c ' : '') + (c.flag.includes(i) ? 'f' : ''), 'aria-label': `${i + 1}問目${c.sel[i].length ? '' : ' 未回答'}`, onclick: () => { closeSheet(); c.i = i; paint(true); } }, i + 1))), h('button', { class: 'main', onclick: fin }, '提出して採点する'), h('button', { class: 'sub', onclick: () => closeSheet() }, '試験に戻る')).scrollTop = 0; };
  let last = Date.now(), done = false; const clock = () => { const n = Date.now(); if (!document.hidden) c.left -= Math.min(5, (n - last) / 1000); last = n; const s = Math.max(0, Math.ceil(c.left)); ck.textContent = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; ck.classList.toggle('low', s < 600); if (s <= 0) fin(); }, tm = setInterval(clock, 500); clock();
  const fin = () => { if (done) return; done = true; clearInterval(tm); const it = c.ids.map((id, i) => ({ id, ord: c.ord[i], sel: c.sel[i], ok: right(Q[id], c.sel[i]) })); let s = 0; S().exSeen ||= {}; it.forEach(r => { S().exSeen[r.id] = (S().exSeen[r.id] || 0) + 1; rec(r.id, r.ok); if (r.ok) s += Q[r.id].p; }); const d = new Date(), R = { d: `${d.getMonth() + 1}/${d.getDate()}`, s, p: c.pts, b: c.pass, half: c.half }; S().exam[x].push(R); if (S().exam[x].length > 30) S().exam[x].shift(); S().xp += s * 10; delete S().cur[x]; Store.save(); cur.sure = true; closeSheet(); go(() => report(x, R, it), true); };
  keys = e => { if (e.key === 'Enter' || e.key === 'ArrowRight') { nb.click(); return true; } if (e.key === 'ArrowLeft') { mv(-1); return true; } if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { sc.scrollBy({ top: e.key === 'ArrowDown' ? 90 : -90 }); return true; } };
  paint(true); return { x, off: () => { clearInterval(tm); Store.save(); }, leave: () => ask('試験を中断しますか', '残り時間と回答を保存し、あとでつづきから始められます。', '中断して戻る', 'つづける', leave) };
}
function report(x, R, it) {
  const E = EX[x], ok = R.s >= R.b; Snd.se(ok ? 'win' : 'lose'); Snd.bgm('map'); const by = (nm, f) => { const L = it.filter(r => f(Q[r.id])); if (!L.length) return null; const p = L.reduce((a, r) => a + Q[r.id].p, 0), g = L.reduce((a, r) => a + (r.ok ? Q[r.id].p : 0), 0); return { nm, p, g, r: g / p }; }, ch = E.ch.map((n, i) => by(`${i + 1}章 ${n}`, q => q.ch === i + 1)).filter(Boolean), ks = [2, 3, 4].map(k => by(`K${k}`, q => q.k === k)).filter(Boolean), weak = [...ch].sort((a, b) => (a.r - .65) * a.p - (b.r - .65) * b.p)[0], row = r => h('div', { class: 'row' }, h('span', {}, r.nm), h('b', {}, `${r.g}/${r.p}点`), h('div', { class: 'gauge' }, h('i', { style: `width:${r.r * 100}%${r.r < .65 ? ';background:var(--coral)' : ';background:var(--mint)'}` }), h('u', { style: 'left:65%;background:var(--ink)' })));
  app.append(h('main', { class: 'scr' }, h('div', { class: 'scroll' }, h('div', { class: 'col res' }, h('h1', {}, ok ? '合格点に届きました' : '合格点に届きませんでした'), h('div', { class: 'big' }, R.s, h('small', {}, ` / ${R.p}点（合格 ${R.b}点）`)), weak && weak.r < 1 && h('p', {}, `いちばん点を伸ばせるのは「${weak.nm}」です。残り${weak.p - weak.g}点あります。`), h('h3', {}, '章ごとの得点'), h('div', { class: 'rows' }, ch.map(row)), h('h3', {}, 'Kレベルごとの得点'), h('div', { class: 'rows' }, ks.map(row)), h('h3', {}, '1問ずつ見直す'), h('div', { class: 'miss' }, it.map((r, i) => h('button', { onclick: () => peek(Q[r.id], r.ord, r.sel, r.ok ? 'ok' : r.sel.length ? 'no' : 'none') }, h('span', { class: r.ok ? 'gd' : 'ng' }, `${i + 1} ${r.ok ? '○' : '×'}`), h('span', {}, `${Q[r.id].lo.split('-')[1]} ${LO[Q[r.id].lo]}`)))), h('button', { class: 'main', onclick: back }, '地図へ戻る')))));
  return { x };
}

// ---- 設定 ----
function settings() {
  const s = S().set, sw = (k, t) => { const b = h('button', { class: 'sw', role: 'switch', 'aria-checked': !!s[k], 'aria-label': t, onclick: () => { s[k] = s[k] ? 0 : 1; b.setAttribute('aria-checked', !!s[k]); Store.save(); Snd.se('tap'); } }); return h('div', { class: 'opt' }, t, b); }, P = [1, 1.25, 1.5, 1.75].map(v => h('button', { 'aria-pressed': s.speed === v, onclick: e => { s.speed = v; P.forEach(b => b.setAttribute('aria-pressed', b === e.currentTarget)); Store.save(); } }, v + '倍')), ta = h('textarea', { 'aria-label': '記録の文字', placeholder: '控えた文字をここに貼り付け' }), msg = h('p', { class: 'fine', 'aria-live': 'polite' }, '');
  sheet(h('h3', {}, '設定'), sw('se', '効果音'), sw('bgm', '音楽'), sw('voice', '解説動画の読み上げ'), !Voice.ok && h('p', { class: 'fine' }, 'この端末には日本語の読み上げ音声が見つからないため、解説動画は字幕で再生します。'), h('div', { class: 'opt' }, '動画の速さ', h('div', { class: 'pick' }, P)), h('h3', {}, '記録'), h('p', { class: 'fine' }, '記録はこのブラウザの中に保存しています。別の端末へ移すときは、書き出した文字を貼り付けてください。'), ta, h('div', { class: 'two' }, h('button', { class: 'sub', onclick: () => { ta.value = Store.out(); ta.select(); navigator.clipboard?.writeText(ta.value).then(() => { msg.textContent = '書き出して、コピーしました。'; }, () => { msg.textContent = '書き出しました。文字を選んでコピーしてください。'; }); } }, '書き出す'), h('button', { class: 'sub', onclick: () => { try { Store.in(ta.value); closeSheet(); keepY = {}; show(stack[stack.length - 1]); } catch { msg.textContent = '読み込めませんでした。文字が欠けていないか確かめてください。'; } } }, '読み込む')), msg, h('button', { class: 'sub', onclick: () => ask('記録をすべて消しますか', '星・正解の記録・模擬試験の結果が消え、元に戻せません。', '消す', 'やめる', () => { Store.reset(); keepY = {}; stack.length = 1; show(stack[0]); }) }, '記録を消す'), h('p', { class: 'fine' }, '出題範囲は、公開されているシラバス（テストアナリスト V4.0、テストマネジメント V3.0）の学習目的に沿っています。問題と解説はこのゲームのために作ったもので、公式の問題ではありません。JSTQB・ISTQB は各団体の登録商標です。'), h('button', { class: 'main', onclick: () => closeSheet() }, '閉じる'));
}
window.__game = { D, EX, S, go, map, movie, battle, exam, lab, NODE, Q, right, pickExam, score, bossQs, show, stack };
stack.push(title); show(title);
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
