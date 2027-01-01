// 教本の図と絵。Pic.act は人物が出るコマ（3DCGの絵を重ねる。art.js）、Pic.reel は繰り返す図（GIF の代わり）、Pic.clip は教本の中で再生する動画
(() => {
const INK = '#10233f', TAU = Math.PI * 2, AW = 360, AH = 262, still = matchMedia('(prefers-reduced-motion: reduce)');
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); }, fs = (c, f, s = INK, l = 2.4) => { c.fillStyle = f; c.fill(); if (s) { c.strokeStyle = s; c.lineWidth = l; c.stroke(); } };
// 1コマ：3DCGの背景・人物・机・小物を重ね、吹き出しを載せる
const mix = (a, b, k) => a + (b - a) * k, ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3), spring = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
const TINT = { office: ['#dcecff', '#a9c9ef'], meeting: ['#e2f4e8', '#b5dcc3'], home: ['#ffeeda', '#edc99a'], shop: ['#fff0d2', '#f0c67f'], street: ['#d9f0ff', '#a7cf9f'], server: ['#dfe2fb', '#a3a9de'], hospital: ['#dcf6f2', '#a8dad0'], plain: ['#e3efff', '#b9d1ee'] };
const shadow = (c, a, b, y) => { c.shadowColor = `rgba(16,35,63,${a})`; c.shadowBlur = b * 2; c.shadowOffsetY = y * 2; }, flat = c => { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; };
function act(c, s, t) {
  const n = s.who.length, T0 = still.matches ? 0 : t, z = 1.035 + Math.sin(T0 * .35) * .012, px = Math.sin(T0 * .27) * 3; // 背景はゆっくり動かして奥行きを出す
  const vr = [...(s.cap || '')].reduce((a, q) => (a * 31 + q.charCodeAt(0)) >>> 0, 7) % 4, zz = z * (vr > 1 ? 1.3 : 1); // 同じ場所でも、向きと寄り方を4通りに変える
  c.save(); c.translate(AW / 2 + px + (vr > 1 ? (vr === 2 ? 34 : -34) : 0), 214); c.scale(vr % 2 ? -zz : zz, zz); c.translate(-AW / 2, -214); if (!Art.back(c, s.bg, AW, AH)) { const [a, b] = TINT[s.bg] || TINT.plain, q = c.createLinearGradient(0, 0, 0, AH); q.addColorStop(0, a); q.addColorStop(1, b); c.fillStyle = q; c.fillRect(-20, -20, AW + 40, AH + 40); } c.restore();
  const u = n === 1 ? 92 : n === 2 ? 82 : 68, hy = n === 1 ? 140 : n === 2 ? 142 : 148, P = s.prop || [], W = [...s.who].sort((a, b) => Math.abs(b.x - .5) - Math.abs(a.x - .5)); c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const w of W) { const o = s.who.filter(q => q !== w), to = o.length ? o.reduce((a, q) => a + q.x, 0) / o.length : P.length ? P.reduce((a, q) => a + q.x, 0) / P.length : .5, x = w.x * AW, hit = Art.who(c, w.r, w.f, x, hy + u * 1.46, u, t + w.x * 7, !!w.say && T0 > .3 && T0 < .5 + w.say.length * .13, to < w.x - .001); if (!hit) { c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(x, 148, u * .5, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x, 236, u * .62, 46, 0, 0, TAU); c.fill(); } }
  if (!Art.desk(c, s.bg, AW, 221, 52)) { c.fillStyle = '#d9b48a'; c.fillRect(0, 225, AW, AH - 225); }
  P.forEach((p, i) => { const k = still.matches ? 1 : spring((t - .1 - i * .15) / .45), x = p.x * AW, b = 112; if (k <= 0) return; c.save(); c.translate(x, 240); c.scale(k, k); if (!Art.prop(c, p.i, 0, -b * .345, b, t)) Movie.icon(c, p.i, 0, -36, .7, t); c.restore(); });
  for (const p of [...P, ...s.who.filter(w => w.n).map(w => ({ x: w.x, t: w.n }))]) if (p.t) { c.font = `800 13px ${Movie.FONT}`; const w = Math.max(44, c.measureText(p.t).width + 18), x = Math.min(AW - w / 2 - 4, Math.max(w / 2 + 4, p.x * AW)); shadow(c, .28, 5, 2); c.fillStyle = '#fff'; rr(c, x - w / 2, 239, w, 21, 7); c.fill(); flat(c); c.fillStyle = INK; c.fillText(p.t, x, 250); }
  const T = s.who.filter(w => w.say).sort((a, b) => a.x - b.x), one = T.length < 2; T.forEach((w, i) => {
    const k = still.matches ? 1 : (t - .2 - i * .9) / .36; if (k <= 0) return; const q = one ? 17 : 15, mw = one ? 292 : 156, L = Movie.lines(c, w.say, mw - 24, q, 800); c.font = `800 ${q}px ${Movie.FONT}`; const tw = Math.min(mw, Math.max(...L.map(l => c.measureText(l).width)) + 28), lh = q * 1.36, hh = L.length * lh + 15, lo = one ? 8 : i ? 184 : 8, hi = one ? AW - 8 : i ? AW - 8 : 176, x = Math.min(hi - tw, Math.max(lo, w.x * AW - tw / 2)), y = Math.max(7, (84 - hh) * .5 + 3), hx = Math.min(x + tw - 22, Math.max(x + 22, w.x * AW)), ty = Math.max(y + hh + 9, hy - u * .62 - 1);
    c.save(); c.globalAlpha = Math.min(1, k * 2); c.translate(hx, y + hh); c.scale(spring(k), spring(k)); c.translate(-hx, -y - hh);
    c.beginPath(); c.roundRect(x, y, tw, hh, 15); c.moveTo(hx + 10, y + hh - 2); c.quadraticCurveTo(hx + 7, y + hh + 2, mix(hx, w.x * AW, .6), ty); c.quadraticCurveTo(hx - 3, y + hh + 2, hx - 10, y + hh - 2); c.closePath(); shadow(c, .30, 9, 4); c.fillStyle = '#fff'; c.fill(); flat(c);
    c.fillStyle = INK; L.forEach((l, j) => c.fillText(l, x + tw / 2, y + 7.5 + lh * (j + .5) + .5)); c.restore(); });
}
// 見えているものだけを動かす
const live = new Set(); let raf = 0; const io = new IntersectionObserver(E => E.forEach(e => { const p = e.target._p; if (!p) return; p.vis = e.isIntersecting; if (p.vis) { live.add(p); if (!raf) raf = requestAnimationFrame(tick); } }), { rootMargin: '60px' });
let cost = 0, skip = false; // 描くのに時間がかかる端末では、1回おきに描く
function tick(n) { raf = 0; if (skip) { skip = false; raf = requestAnimationFrame(tick); return; } const t0 = performance.now(); for (const p of live) { if (!p.cv.isConnected) { p.end?.(); io.unobserve(p.cv); live.delete(p); continue; } if (!p.vis) { p.hide?.(); live.delete(p); continue; } const dt = Math.min(.1, (n - (p.last || n)) / 1000); p.last = n; p.step(dt); } cost = cost * .85 + (performance.now() - t0) * .15; skip = cost > 9; if (live.size) raf = requestAnimationFrame(tick); }
const canvas = (hh, label) => { const cv = h('canvas', { role: 'img', 'aria-label': label }); cv.width = 720; cv.height = hh * 2; cv.style.aspectRatio = `360 / ${hh}`; return cv; };
const paint = (cv, s, t, bg, d) => { const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); if (s.v === 'act') act(c, s, t); else Movie.draw(c, s, t, d || 99, false, bg, false, null); };
const say = s => s.v === 'act' ? [s.cap, ...s.who.filter(w => w.say).map(w => `「${w.say}」`)].join(' ') : s.cap || s.say;
const len = s => Math.max(s.v === 'act' ? 3.2 : 0, Movie.dur({ ...s, say: s.cap || '' })) + .9;
// 1枚の図・1コマの絵
function one(s, bg, no) { const cv = canvas(s.v === 'act' ? AH : 380, say(s)), p = { cv, t: 0, step(dt) { if (still.matches) { const v = window.Art?.ver || 0; if (p.done !== v + 1) paint(cv, s, 60, bg); p.done = v + 1; return; } p.t += dt; paint(cv, s, p.t, bg); } }; cv._p = p; io.observe(cv); paint(cv, s, still.matches ? 60 : 0, bg); return h('figure', { class: 'fg' + (s.v === 'act' ? ' ac' : '') }, cv, h('figcaption', {}, no && h('b', {}, no), h('span', {}, s.cap))); }
// 前の1枚と同じ種類の図なら、もう出ている部分は出たままにして、増えた所だけを動かす
const from = (a, s) => !a ? 0 : Math.max(.34, same(a, s)), same = (a, s) => { if (a.v !== s.v) return 0; switch (s.v) { case 'table': return Math.min(a.rows.length, s.rows.length) * .28 + .25; case 'line': return a.points.length <= s.points.length ? 1.35 + .55 * a.points.length : 0; case 'calc': { let j = 0; while (j < a.lines.length && a.lines[j] === s.lines[j]) j++; return j ? j * 1.5 + .15 : 0; } case 'tree': return 1.2 + s.kids.length * .45; case 'state': return 1.25; case 'flow': { let j = 0; while (j < a.items.length && a.items[j] === s.items[j]) j++; return j === s.items.length ? 4 : j * .8; } case 'vs': case 'bars': return JSON.stringify([a.a, a.b, a.items, a.bars]) === JSON.stringify([s.a, s.b, s.items, s.bars]) ? 4 : 0; default: return 0; } };
// 順に変わる図。自動で進み、くり返す
function reel(G, bg) {
  const S = G.steps, cv = canvas(380, G.t + '。' + S.map(say).join('。')), cap = h('span', {}), pl = h('button', { 'aria-label': '図を止める', onclick: () => set(i, !run) }), dots = S.map((_, j) => h('button', { 'aria-label': `${j + 1}枚目`, onclick: () => { Snd.se('tap'); set(j, false); } }, h('i', {}))); let i = 0, run = !still.matches; const snap = h('canvas', { width: 720, height: 760 }), keep = () => { const c = snap.getContext('2d'); c.clearRect(0, 0, 720, 760); c.drawImage(cv, 0, 0); p.f = 0; }; // 前の1枚をうすく残しながら切り替える
  const st = () => i ? from(S[i - 1], S[i]) : 0, p = { cv, t: 0, f: 9, step(dt) { p.t += dt; p.f += dt; const d = st() + len(S[i]); paint(cv, S[i], still.matches ? 60 : p.t, bg); if (p.f < .3) { const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - p.f / .3; c.drawImage(snap, 0, 0); c.globalAlpha = 1; } if (run && p.t >= d) { i = (i + 1) % S.length; keep(); p.t = st(); show(); } dots[i].firstChild.style.setProperty('--p', (run ? Math.min(100, p.t / d * 100) : 100) + '%'); } };
  const show = () => { cap.textContent = S[i].cap; dots.forEach((b, j) => { b.setAttribute('aria-current', j === i); b.firstChild.style.setProperty('--p', j < i ? '100%' : '0%'); }); pl.textContent = run ? '止める' : '動かす'; pl.setAttribute('aria-label', run ? '図を止める' : '図を動かす'); }, set = (j, r) => { const same = j === i; i = j; run = r; if (!same) keep(); if (!same || r) p.t = st(); show(); };
  cv.addEventListener('click', () => { Snd.se('tap'); set((i + 1) % S.length, false); }); cv._p = p; io.observe(cv); show(); paint(cv, S[0], 0, bg);
  return h('figure', { class: 'fg rl' }, h('div', { class: 'ft' }, h('b', {}, G.t), pl), cv, h('div', { class: 'ds' }, dots), h('figcaption', { 'aria-live': 'off' }, cap));
}
const manga = (M, bg) => h('div', { class: 'mg', style: `--n:${M.length}` }, M.map((s, i) => one(s, bg, `${i + 1}/${M.length}`)));
// 教本の中で再生する動画。声が使えない端末では字幕の長さで進む
let owner = null;
function clip(S, bg, more) {
  const cv = canvas(380, '解説動画'), cap = h('figcaption', {}), pl = h('button', { class: 'main', onclick: () => run ? stop() : play(ended ? 0 : i) }), dots = S.map((_, j) => h('button', { 'aria-label': `場面${j + 1}`, onclick: () => play(j) }, h('i', {}))), sec = Math.round(S.reduce((a, s) => a + Movie.dur(s), 0) / Store.s.set.speed / 5) * 5; let i = 0, run = false, id = 0, talk = false, ended = true, late = 0;
  const lab = () => { pl.textContent = run ? '一時停止' : ended ? `動画で見る ${Math.max(5, sec)}秒` : 'つづきを見る'; }, stop = () => { if (!run) return; run = false; id++; talk = false; Voice.stop(); Snd.hold(false); lab(); };
  const play = j => { if (owner && owner !== p) owner.stop(); owner = p; Snd.hold(true); i = j; p.t = 0; late = 0; run = true; ended = false; const k = ++id; talk = Voice.say(S[i].say, () => { if (k === id) talk = false; }); cap.textContent = S[i].say; dots.forEach((b, q) => b.firstChild.style.setProperty('--p', q < i ? '100%' : '0%')); lab(); };
  const p = { cv, t: 60, stop, end: stop, hide: stop, step(dt) { const s = S[i], d = Movie.dur(s); if (run) { p.t += dt * Store.s.set.speed; if (p.t >= d) { late = talk ? late + dt : 9; if (late > 8) { if (i + 1 < S.length) return play(i + 1); stop(); ended = true; i = 0; p.t = 60; cap.textContent = '見終わりました。下の図と文章で確かめてください。'; lab(); } } dots[i].firstChild.style.setProperty('--p', run ? Math.min(100, p.t / d * 100) + '%' : '100%'); } paint(cv, S[i], p.t, bg); } };
  cv.addEventListener('click', () => pl.click()); cv._p = p; io.observe(cv); lab(); cap.textContent = S[0].say; paint(cv, S[0], 60, bg);
  return h('figure', { class: 'fg cp' }, cv, h('div', { class: 'ds' }, dots), cap, h('div', { class: 'cb' }, pl, more && h('button', { class: 'sub', onclick: () => { stop(); more(); } }, '全体の動画')));
}
document.addEventListener('visibilitychange', () => { if (document.hidden) owner?.stop(); });
// 一覧に出す小さな絵。具体例の1コマ目から、吹き出しと札を外して人物と小物だけを見せる
function thumb(s) { const cv = h('canvas', { class: 'th', 'aria-hidden': 'true', width: 300, height: 208 }), q = { ...s, who: s.who.map(w => ({ ...w, say: '' })), prop: (s.prop || []).map(p => ({ i: p.i, x: p.x })) }, p = { cv, step() { const v = Art.ver; if (p.v === v) return; p.v = v; const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, -30, -52); Art.calm = true; act(c, q, 9); Art.calm = false; } }; cv._p = p; io.observe(cv); return cv; }
// 案内役。文章の横に立つきつね
function coach(f, ...kids) { const cv = h('canvas', { 'aria-hidden': 'true', width: 228, height: 264 }), p = { cv, t: 0, step(dt) { p.t += dt; const c = cv.getContext('2d'); c.setTransform(3, 0, 0, 3, 0, 0); c.clearRect(0, 0, 76, 88); Art.who(c, 'robot', f, 37, 88, 42, still.matches ? 0 : p.t); } }; cv._p = p; io.observe(cv); return h('div', { class: 'coach' }, cv, h('div', {}, ...kids)); }
window.Pic = { thumb, coach, from, act, one, reel, manga, clip, stop: () => owner?.stop(), AW, AH, live };
})();
