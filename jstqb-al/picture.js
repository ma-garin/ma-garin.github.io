// 教本の図と絵。Pic.act は人物が出るコマ、Pic.reel は繰り返す図（GIF の代わり）、Pic.clip は教本の中で再生する動画
(() => {
const INK = '#10233f', TAU = Math.PI * 2, AW = 360, AH = 262, still = matchMedia('(prefers-reduced-motion: reduce)');
const BG = {
  plain: ['#eaf1fb', '#d5e2f4'], office: ['#e8f0fa', '#cfdef0'], meeting: ['#eef3ea', '#d3dfcb'], home: ['#fdf1e3', '#efd9bd'], shop: ['#fff3e0', '#f0d6ad'], street: ['#e3f3fb', '#c9d6df'], server: ['#e6e9f5', '#c6cde4'], hospital: ['#e8f7f3', '#c9e4dc'],
};
const ROLE = { tester: { hair: '#4b3326', body: '#f4ac24', skin: '#fbd9bd' }, dev: { hair: '#1f2a44', body: '#4d8fd6', skin: '#f6cfae' }, pm: { hair: '#6b4428', body: '#3ba27e', skin: '#fbdcc4' }, user: { hair: '#8a4a2f', body: '#e5789a', skin: '#fde0cb' }, boss: { hair: '#9aa3b2', body: '#4a5470', skin: '#f3cba9' } };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); }, fs = (c, f, s = INK, l = 2.4) => { c.fillStyle = f; c.fill(); if (s) { c.strokeStyle = s; c.lineWidth = l; c.stroke(); } };
function back(c, k, t) {
  const [a, b] = BG[k] || BG.plain; c.fillStyle = a; c.fillRect(0, 0, AW, AH); c.fillStyle = b; c.fillRect(0, 206, AW, AH - 206); c.save(); c.globalAlpha = .55; c.strokeStyle = b; c.fillStyle = b; c.lineWidth = 3;
  if (k === 'office') { rr(c, 18, 96, 74, 62, 4); c.fill(); rr(c, 24, 102, 62, 50, 2); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.moveTo(55, 102); c.lineTo(55, 152); c.moveTo(24, 127); c.lineTo(86, 127); c.stroke(); c.fillStyle = b; for (let i = 0; i < 5; i++) c.fillRect(276 + i * 13, 112 + (i % 3) * 6, 10, 44 - (i % 3) * 6); c.fillRect(268, 156, 78, 5); }
  else if (k === 'meeting') { rr(c, 104, 94, 152, 82, 5); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(120, 116); c.lineTo(196, 116); c.moveTo(120, 134); c.lineTo(226, 134); c.moveTo(120, 152); c.lineTo(176, 152); c.stroke(); }
  else if (k === 'home') { rr(c, 230, 146, 112, 48, 14); c.fill(); rr(c, 222, 166, 128, 40, 12); c.fill(); c.beginPath(); c.moveTo(36, 112); c.lineTo(76, 112); c.lineTo(66, 88); c.lineTo(46, 88); c.closePath(); c.fill(); c.fillRect(54, 112, 4, 94); }
  else if (k === 'shop') { for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#fff' : '#f0a35c'; c.fillRect(i * 40, 84, 40, 18); c.beginPath(); c.arc(i * 40 + 20, 102, 20, 0, Math.PI); c.fill(); } c.fillStyle = b; c.fillRect(0, 150, AW, 4); c.fillRect(0, 190, AW, 4); for (let i = 0; i < 14; i++) c.fillRect(8 + i * 26, 168 - (i % 3) * 4, 15, 22 + (i % 3) * 4); }
  else if (k === 'street') { [[6, 96, 52], [62, 124, 44], [110, 104, 40], [214, 118, 46], [264, 90, 42], [310, 128, 46]].forEach(([x, y, w]) => { c.fillStyle = b; c.fillRect(x, y, w, 206 - y); c.fillStyle = a; for (let yy = y + 10; yy < 192; yy += 18) for (let xx = x + 7; xx < x + w - 9; xx += 13) c.fillRect(xx, yy, 6, 8); }); }
  else if (k === 'server') { for (const x of [14, 82, 232, 300]) { rr(c, x, 92, 48, 114, 4); c.fillStyle = b; c.fill(); for (let i = 0; i < 6; i++) { c.fillStyle = a; c.fillRect(x + 6, 100 + i * 17, 36, 10); c.fillStyle = (t * 2 + i + x) % 4 < 2 ? '#23a377' : '#f4ac24'; c.fillRect(x + 9, 103 + i * 17, 5, 4); } } }
  else if (k === 'hospital') { c.fillRect(20, 102, 60, 56); c.fillStyle = '#fff'; c.fillRect(44, 112, 12, 36); c.fillRect(32, 124, 36, 12); c.fillStyle = b; rr(c, 246, 168, 104, 24, 6); c.fill(); rr(c, 246, 150, 30, 22, 6); c.fill(); }
  c.restore();
}
function face(c, f, t, hide) {
  const bl = (t % 3.7) < .12 ? .15 : 1; c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 2.4; c.lineCap = 'round'; const L = (a, b, x, y) => { c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); };
  if (f === 'smile') for (const x of [-9, 9]) { c.beginPath(); c.arc(x, 2, 4.4, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } else for (const x of [-9, 9]) { c.beginPath(); c.ellipse(x + (f === 'think' ? 2 : 0), f === 'think' ? -2 : 0, f === 'surprise' ? 3.6 : 2.7, (f === 'surprise' ? 4.6 : 3.4) * bl, 0, 0, TAU); c.fill(); }
  const by = -9; if (f === 'angry') { L(-14, by - 2, -5, by + 2); L(14, by - 2, 5, by + 2); } else if (f === 'worry') { L(-14, by + 2, -5, by - 2); L(14, by + 2, 5, by - 2); } else if (f === 'surprise') { L(-13, by - 4, -6, by - 5); L(13, by - 4, 6, by - 5); } else if (f === 'think') { L(-13, by, -5, by - 1); L(13, by - 4, 5, by - 3); } else { L(-13, by - 1, -6, by - 2); L(13, by - 1, 6, by - 2); }
  c.beginPath(); if (f === 'smile') { c.arc(0, 8, 7, .15, Math.PI - .15); c.closePath(); c.fillStyle = '#c94f45'; c.fill(); c.stroke(); } else if (f === 'worry') { c.moveTo(-6, 14); c.quadraticCurveTo(-2, 9, 1, 13); c.quadraticCurveTo(4, 16, 7, 12); c.stroke(); } else if (f === 'angry') { c.arc(0, 17, 6, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); } else if (f === 'surprise') { c.ellipse(0, 13, 3.6, 4.6, 0, 0, TAU); c.fillStyle = '#c94f45'; c.fill(); c.stroke(); } else if (f === 'think') L(-1, 13, 6, 12); else { c.arc(0, 8, 6, .5, Math.PI - .5); c.stroke(); }
  if (f === 'worry') { c.beginPath(); c.moveTo(25, -18); c.quadraticCurveTo(19, -8, 25, -6); c.quadraticCurveTo(31, -8, 25, -18); c.fillStyle = '#7cc4ef'; c.fill(); c.lineWidth = 1.6; c.stroke(); }
}
function person(c, w, t, flip) {
  const R = ROLE[w.r], y = 164 + Math.sin(t * 2.2 + w.x * 9) * 1.2; c.save(); c.translate(w.x * AW, y); c.lineJoin = c.lineCap = 'round';
  if (!R) { c.scale(1.25, 1.25); c.translate(0, 18); Movie.robot(c, t, false); c.restore(); return; }
  if (w.r === 'user') { c.beginPath(); c.moveTo(-28, -4); c.quadraticCurveTo(-30, -34, 0, -35); c.quadraticCurveTo(30, -34, 28, -4); c.lineTo(31, 34); c.lineTo(-31, 34); c.closePath(); fs(c, R.hair); }
  c.beginPath(); c.moveTo(-42, 104); c.lineTo(-40, 62); c.quadraticCurveTo(-38, 36, -12, 32); c.lineTo(12, 32); c.quadraticCurveTo(38, 36, 40, 62); c.lineTo(42, 104); c.closePath(); fs(c, R.body);
  c.beginPath(); c.moveTo(-9, 20); c.lineTo(-9, 34); c.quadraticCurveTo(0, 42, 9, 34); c.lineTo(9, 20); c.closePath(); fs(c, R.skin);
  if (w.r === 'boss' || w.r === 'pm') { c.beginPath(); c.moveTo(-12, 33); c.lineTo(0, 48); c.lineTo(12, 33); c.lineTo(6, 32); c.lineTo(-6, 32); c.closePath(); fs(c, '#fff', INK, 2); c.beginPath(); c.moveTo(0, 46); c.lineTo(5, 54); c.lineTo(0, 76); c.lineTo(-5, 54); c.closePath(); fs(c, w.r === 'boss' ? '#b8433a' : '#f4ac24', INK, 2); }
  if (w.r === 'dev') { c.beginPath(); c.moveTo(-14, 34); c.quadraticCurveTo(0, 54, 14, 34); c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(-5, 46); c.lineTo(-5, 62); c.moveTo(5, 46); c.lineTo(5, 62); c.stroke(); }
  c.beginPath(); c.ellipse(0, 0, 25, 27, 0, 0, TAU); fs(c, R.skin);
  c.beginPath(); if (w.r === 'tester') { c.moveTo(-27, 8); c.quadraticCurveTo(-32, -34, 2, -33); c.quadraticCurveTo(32, -30, 27, 8); c.quadraticCurveTo(24, -10, 14, -15); c.quadraticCurveTo(-6, -10, -20, -14); c.quadraticCurveTo(-25, -4, -27, 8); } else if (w.r === 'dev') { c.moveTo(-26, -4); c.lineTo(-31, -18); c.lineTo(-20, -24); c.lineTo(-16, -36); c.lineTo(-4, -30); c.lineTo(8, -38); c.lineTo(14, -28); c.lineTo(28, -26); c.lineTo(26, -4); c.quadraticCurveTo(20, -18, 0, -17); c.quadraticCurveTo(-20, -18, -26, -4); } else if (w.r === 'pm') { c.moveTo(-26, -2); c.quadraticCurveTo(-30, -32, 0, -33); c.quadraticCurveTo(30, -32, 26, -2); c.quadraticCurveTo(22, -16, 6, -20); c.quadraticCurveTo(-10, -10, -22, -12); c.closePath(); } else if (w.r === 'user') { c.moveTo(-26, 2); c.quadraticCurveTo(-28, -32, 0, -33); c.quadraticCurveTo(28, -32, 26, 2); c.quadraticCurveTo(20, -14, 0, -18); c.quadraticCurveTo(-20, -14, -26, 2); } else { c.moveTo(-26, 2); c.quadraticCurveTo(-32, -26, -14, -30); c.quadraticCurveTo(0, -36, 14, -30); c.quadraticCurveTo(32, -26, 26, 2); c.quadraticCurveTo(22, -12, 18, -17); c.lineTo(-18, -17); c.quadraticCurveTo(-22, -12, -26, 2); } c.closePath(); fs(c, R.hair);
  face(c, w.f, t + w.x * 5);
  if (w.r === 'dev') { c.strokeStyle = INK; c.lineWidth = 2; for (const x of [-9, 9]) { c.beginPath(); c.roundRect(x - 7.5, -6, 15, 12, 4); c.stroke(); } c.beginPath(); c.moveTo(-1.5, 0); c.lineTo(1.5, 0); c.stroke(); }
  if (w.r === 'boss') { c.beginPath(); c.moveTo(-8, 9); c.quadraticCurveTo(0, 4, 8, 9); c.quadraticCurveTo(0, 8, -8, 9); fs(c, R.hair, INK, 1.4); }
  if (w.r === 'tester') { c.beginPath(); c.roundRect(-9, 52, 18, 22, 3); fs(c, '#fff', INK, 2); c.beginPath(); c.moveTo(-4, 63); c.lineTo(-1, 67); c.lineTo(5, 58); c.strokeStyle = '#23a377'; c.lineWidth = 3; c.stroke(); }
  c.restore();
}
function act(c, s, t) {
  back(c, s.bg, t); c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const w of s.who) person(c, w, t);
  c.fillStyle = '#c79a63'; c.fillRect(0, 226, AW, 36); c.fillStyle = INK; c.fillRect(0, 224.5, AW, 2.4);
  for (const p of s.prop || []) { const x = p.x * AW; Movie.icon(c, p.i, x, p.t ? 181 : 188, .76, t); if (p.t) { c.font = `800 13px ${Movie.FONT}`; const w = Math.max(40, c.measureText(p.t).width + 14); rr(c, x - w / 2, 232, w, 22, 6); fs(c, '#fff', INK, 2); c.fillStyle = INK; c.fillText(p.t, x, 243.5); } }
  const T = s.who.filter(w => w.say).sort((a, b) => a.x - b.x), one = T.length < 2; T.forEach((w, i) => {
    const k = still.matches ? 1 : Math.min(1, Math.max(0, (t - .15 - i * .9) / .25)); if (k <= 0) return; const z = one ? 17 : 15, mw = one ? 286 : 152, L = Movie.lines(c, w.say, mw - 20, z, 700); c.font = `700 ${z}px ${Movie.FONT}`; const tw = Math.min(mw, Math.max(...L.map(l => c.measureText(l).width)) + 24), lh = z * 1.38, hh = L.length * lh + 14, lo = one ? 8 : i ? 184 : 6, hi = one ? AW - 8 : i ? AW - 6 : 176, x = Math.min(hi - tw, Math.max(lo, w.x * AW - tw / 2)), y = Math.max(6, 92 - hh) * .5 + 2, tx = Math.min(x + tw - 20, Math.max(x + 20, w.x * AW));
    c.save(); c.globalAlpha = k; c.translate(0, (1 - k) * 8); c.lineJoin = 'round'; rr(c, x, y, tw, hh, 13); fs(c, '#fff'); c.beginPath(); c.moveTo(tx - 9, y + hh - 1.4); c.lineTo(Math.min(x + tw - 8, Math.max(x + 8, w.x * AW)), Math.max(y + hh + 12, 116)); c.lineTo(tx + 9, y + hh - 1.4); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); c.fillStyle = INK; L.forEach((l, j) => c.fillText(l, x + tw / 2, y + 7 + lh * (j + .5) + 1)); c.restore(); });
}
// 見えているものだけを動かす
const live = new Set(); let raf = 0; const io = new IntersectionObserver(E => E.forEach(e => { const p = e.target._p; if (!p) return; p.vis = e.isIntersecting; if (p.vis) { live.add(p); if (!raf) raf = requestAnimationFrame(tick); } }), { rootMargin: '60px' });
function tick(n) { raf = 0; for (const p of live) { if (!p.cv.isConnected) { p.end?.(); io.unobserve(p.cv); live.delete(p); continue; } if (!p.vis) { p.hide?.(); live.delete(p); continue; } const dt = Math.min(.1, (n - (p.last || n)) / 1000); p.last = n; p.step(dt); } if (live.size) raf = requestAnimationFrame(tick); }
const canvas = (hh, label) => { const cv = h('canvas', { role: 'img', 'aria-label': label }); cv.width = 720; cv.height = hh * 2; cv.style.aspectRatio = `360 / ${hh}`; return cv; };
const paint = (cv, s, t, bg, d) => { const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); if (s.v === 'act') act(c, s, t); else Movie.draw(c, s, t, d || 99, false, bg, false, null); };
const say = s => s.v === 'act' ? [s.cap, ...s.who.filter(w => w.say).map(w => `「${w.say}」`)].join(' ') : s.cap || s.say;
const len = s => Math.max(s.v === 'act' ? 3.2 : 0, Movie.dur({ ...s, say: s.cap || '' })) + .9;
// 1枚の図・1コマの絵
function one(s, bg, no) { const cv = canvas(s.v === 'act' ? AH : 380, say(s)), p = { cv, t: 0, step(dt) { if (still.matches) { if (!p.done) paint(cv, s, 60, bg); p.done = 1; return; } p.t += dt; paint(cv, s, p.t, bg); } }; cv._p = p; io.observe(cv); paint(cv, s, still.matches ? 60 : 0, bg); return h('figure', { class: 'fg' + (s.v === 'act' ? ' ac' : '') }, cv, h('figcaption', {}, no && h('b', {}, no), h('span', {}, s.cap))); }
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
window.Pic = { from, act, one, reel, manga, clip, stop: () => owner?.stop(), AW, AH, live };
})();
