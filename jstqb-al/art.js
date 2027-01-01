// 3DCGの絵（art/*.webp）を読み込んで、canvas に描く。人物・小物・背景・机。元の絵はすべてプログラム（Blender の Python）で作ったもの。
// どの関数も、絵がまだ届いていないときは false を返す（呼ぶ側は線画で描く）。届いたら描き直しの合図を出す。
(() => {
const V = '10', IMG = {}, wait = new Set(), M = window.ART_MAP || { who: {}, prop: {}, bg: [] }, TAU = Math.PI * 2;
const still = matchMedia('(prefers-reduced-motion: reduce)'), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
function get(n) { // 使う分だけ読む。1回だけ
  const q = IMG[n]; if (q) return q.ok ? q.im : null;
  const o = IMG[n] = { ok: false }, im = new Image(); im.decoding = 'async'; im.src = `art/${n}.webp?v=${V}`;
  const done = () => { o.im = im; o.ok = true; Art.ver++; wait.forEach(f => f(n)); }; im.decode ? im.decode().then(done, () => { if (im.complete && im.naturalWidth) done(); else delete IMG[n]; }) : im.onload = done; return null;
}
const Art = {
  map: M, get, ver: 0,
  // 絵がそろったら1回だけ呼ぶ（一度だけ描く canvas 用）
  then(names, f) { const L = [].concat(names), go = () => { if (L.every(n => get(n))) { wait.delete(go); f(); } }; wait.add(go); go(); },
  all: () => [...Object.keys(M.who), 'props', 'bugs', ...M.bg.flatMap(n => ['bg-' + n, 'desk-' + n])],
  has: (...n) => n.every(k => IMG[k]?.ok),
  // 人物。x＝体の中心、y＝絵の下端、h＝頭の直径にあたる大きさ（px）、flip＝左右を返す
  who(c, r, f, x, y, h, t = 0, talk = false, flip = false) {
    const R = M.who[r]; if (!R) return false; const im = get(r), F = R[f] || R.normal; if (!im) return false;
    const k = h / M.unit, w = M.w * k, hh = M.h * k, q = still.matches || Art.calm ? 0 : 1, ph = (r.length * 1.7 + x * .013), br = Math.sin(t * 2.1 + ph) * q; c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.scale(1 - br * .004, 1 + br * .008); c.transform(1, 0, Math.sin(t * 1.3 + ph) * .006 * q, 1, 0, 0);
    c.drawImage(im, F.x, 0, M.w, M.h, -w / 2, -hh, w, hh);
    const part = p => c.drawImage(im, F.x + p[4], p[5], p[2], p[3], -w / 2 + p[0] * k, -hh + p[1] * k, p[2] * k, p[3] * k);
    if (q && (f !== 'smile' || r !== 'robot') && (t + ph * 3) % 3.9 < .13) part(F.e); if (q && talk && (t * 7.5 + ph) % 2 < 1) part(F.m);
    c.restore(); return true;
  },
  // 小物。x, y＝中心、s＝一辺（px）。影は絵に入っている
  prop(c, n, x, y, s, t = 0) { const i = M.prop[n]; if (i === undefined) return false; const im = get('props'); if (!im) return false; const z = M.ps, b = still.matches ? 0 : Math.sin(t * 2.2 + i) * .012; c.save(); c.translate(x, y + s * .4); c.scale(1 - b * .5, 1 + b); c.drawImage(im, (i % M.pc) * z, (i / M.pc | 0) * z, z, z, -s / 2, -s * .9, s, s); c.restore(); return true; },
  // 敵のバグ。中心が (0,0)、足元が y=27 になる大きさで描く（battle.js の座標）
  bug(c, seed, t, o = {}) {
    if (!M.bug) return false; const im = get('bugs'); if (!im) return false; const i = o.boss ? 8 + seed % 3 : ((seed * 7 >> 1) % 4) * 2 + seed % 2, s = o.boss ? 128 : 122, q = still.matches ? 0 : 1, fly = i === 4 || i === 5 || i === 10, b = Math.sin(t * (fly ? 7 : 3.4) + seed) * q; c.save(); c.translate(0, 27 + (fly && !o.dead ? b * 3 - 6 : 0)); if (!fly) c.scale(1 - b * .018, 1 + b * .03); else c.scale(1 + b * .035, 1); c.drawImage(im, (i % 4) * 300, (i >> 2) * 300, 300, 300, -s / 2, -s * .845, s, s); c.restore(); return true;
  },
  // 舞台の背景。bg は試験ごとの色
  stage(c, w, h, bg, t = 0, floor = 1) {
    const G = bg === '#12396b', k = still.matches ? 0 : t, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, G ? '#1a49b8' : '#0c7a62'); g.addColorStop(.62, G ? '#173f8f' : '#0c5f52'); g.addColorStop(1, G ? '#0e2a63' : '#083f38'); c.fillStyle = g; c.fillRect(-12, -12, w + 24, h + 24); const R = Math.max(w, h);
    for (const [x, y, r, a] of [[.16, .2, .2, .16], [.82, .12, .26, .13], [.6, .46, .15, .09], [.34, .7, .22, .07]]) { const cx = w * x + Math.sin(k * .2 + x * 9) * 10, cy = h * y + Math.cos(k * .17 + y * 9) * 7, q = c.createRadialGradient(cx, cy, 0, cx, cy, R * r); q.addColorStop(0, `rgba(190,225,255,${a})`); q.addColorStop(1, 'rgba(190,225,255,0)'); c.fillStyle = q; c.fillRect(-12, -12, w + 24, h + 24); }
    for (let i = 0; i < 9; i++) { const x = ((i * 137.5 + k * (3 + i % 3)) % (w + 60)) - 30, y = h * (.08 + (i * .37 % 1) * .6) + Math.sin(k * .5 + i) * 5, r = 3 + (i * 5 % 11); c.fillStyle = `rgba(255,255,255,${.05 + (i % 3) * .03})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  },
  // 背景と手前の机（1コマ 360×262 の座標）
  back(c, n, w, h) { const im = get('bg-' + (M.bg.includes(n) ? n : 'plain')); if (!im) return false; c.drawImage(im, 0, 0, w, h); return true; },
  desk(c, n, w, y, h) { const im = get('desk-' + (M.bg.includes(n) ? n : 'plain')); if (!im) return false; c.drawImage(im, 0, y, w, h); return true; },
};
window.Art = Art;
// 手が空いたときに残りも読んでおく（画面を開いた瞬間に絵が遅れて出るのを防ぐ）
addEventListener('load', () => { const L = Art.all(), next = () => { const n = L.shift(); if (!n) return; get(n); setTimeout(next, 60); }; setTimeout(next, 500); });
})();
