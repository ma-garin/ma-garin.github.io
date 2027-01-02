// 解説動画と、教本の動く図。場面データを受け取り、紙色の地に、白い面・墨の線・赤と緑だけで描く。
(() => {
const TAU = Math.PI * 2, W = 360, H = 380;
const C = { bg: '#f3f2ee', box: '#ffffff', ink: '#141414', sub: '#65635d', ln: '#e3e0d7', pa: '#e6e2d7', pd: '#d3cebf', red: '#dc2f1f', rs: '#fde7e3', gr: '#0f6b39', gs: '#dbf0e2' };
const FONT = 'Inter,"Zen Kaku Gothic New",sans-serif';
const still = matchMedia('(prefers-reduced-motion: reduce)');
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const out = x => 1 - Math.pow(1 - cl(x), 3);
let g;
const font = (s, w = 700) => { g.font = `${w} ${s}px ${FONT}`; };
function tx(s, x, y, size, o = {}) {
  s = String(s); let z = size; font(z, o.w || 700);
  if (o.max) { const m = g.measureText(s).width; if (m > o.max) { z = Math.max(11, size * o.max / m); font(z, o.w || 700); } }
  g.fillStyle = o.c || C.ink; g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y);
}
function wrap(s, max, size, w) {
  font(size, w); const L = []; let l = '';
  for (const ch of s) { if (ch === '\n') { L.push(l); l = ''; continue; } if (g.measureText(l + ch).width > max && !'、。）」！？ー'.includes(ch)) { const k = '（「『('.includes(l.slice(-1)) ? l.slice(-1) : ''; L.push(k ? l.slice(0, -1) : l); l = k + ch; } else l += ch; }
  if (l) L.push(l);
  if (L.length !== 2 || s.includes('\n')) return L;
  const cut = []; let p = 0; if (window.Intl?.Segmenter) for (const q of new Intl.Segmenter('ja', { granularity: 'word' }).segment(s)) { p = q.index; if (p) cut.push(p); } else for (p = 1; p < s.length; p++) cut.push(p);
  const best = cut.filter(i => !'（「『(ッ'.includes(s[i - 1]) && !'、。）」！？ー・≠'.includes(s[i]) && (!'はがをにでともへのばてるくりれろっずかゃゅょッャュョー'.includes(s[i]) || '、。・！？'.includes(s[i - 1]))).map(i => { const a = g.measureText(s.slice(0, i)).width, b = g.measureText(s.slice(i)).width; return [i, Math.max(a, b) > max ? 1e9 : Math.abs(a - b) - ('、。・！？'.includes(s[i - 1]) ? max : 0) - (/[はがをにでとのも]/.test(s[i - 1]) ? max * .16 : 0)]; }).sort((a, b) => a[1] - b[1])[0];
  if (best && best[1] < 1e8) return [s.slice(0, best[0]), s.slice(best[0])]; L.bad = true; return L; // bad：言葉の途中で切れている
}
const LC = new Map();
function lay(s, max, mh, size, w = 700, min = 13, keep = .8) {
  s = String(s); const key = `${s}|${max | 0}|${mh | 0}|${size}|${w}`; let r = LC.get(key), bad = null; if (r) return r; if (LC.size > 3000) LC.clear();
  font(size, w); const m = g.measureText(s).width || 1, one = Math.min(size, size * max / m);
  if (one >= Math.max(min, size * keep)) r = { z: one, L: [s] };
  for (let z = size; !r && z >= min; z -= .5) { const L = wrap(s, max, z, w); font(z, w); if (L.length * z * 1.22 <= mh + 2 && L.every(l => g.measureText(l).width <= max + .5)) { if (L.bad) bad ||= { z, L }; else r = { z, L }; } } r ||= bad;
  if (r && r.L.length > 1 && one >= min && [...r.L[r.L.length - 1]].length < 2) r = { z: one, L: [s] }; r ||= { z: Math.min(size, Math.max(one, 11)), L: [s] }; LC.set(key, r); return r;
}
// 大きな見出し。2行に収まる大きさを先に探し、1字だけの行を作らない
function big(s, max, size, min, w = 900) { for (let z = size; z >= min; z -= 1) { const L = wrap(s, max, z, w); if (L.length < 3 && !L.bad) return { z, L }; } for (let z = size; z >= min; z -= 1) { const L = wrap(s, max, z, w); if (L.length < 3) return { z, L }; } for (let z = size; z >= min; z -= 1) { const L = wrap(s, max, z, w); if ([...L[L.length - 1]].length > 2) return { z, L }; } return { z: min, L: wrap(s, max, min, w) }; }
function tl(s, x, y, size, o = {}) { const w = o.w || 700, q = lay(s, o.max, o.mh || size * 1.3, size, w, o.min, o.keep), lh = q.z * 1.24; q.L.forEach((l, i) => tx(l, x, y + (i - (q.L.length - 1) / 2) * lh, q.z, { al: o.al, c: o.c, w })); return q; }
function rr(x, y, w, h, r = 14) { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, h / 2, w / 2)); }
// 平らな面。f 面の色、s 線の色（なければ線なし）
function face(x, y, w, h, r, f = C.box, s, lw = 1.5) { rr(x, y, w, h, r); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } }
function line(a, b, c, d, k = 1, col = C.ink, lw = 2) { if (k <= 0) return; g.beginPath(); g.moveTo(a, b); g.lineTo(a + (c - a) * k, b + (d - b) * k); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }
function path(col, lw, ...p) { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }
// 線だけの矢じり
function head(x, y, ang, col = C.ink, s = 7, lw = 2.4) { g.save(); g.translate(x, y); g.rotate(ang); path(col, lw, [-s, -s * .8], [0, 0], [-s, s * .8]); g.restore(); }
// 下から出てくる。p は 0→1、b は強調の弾み
function rise(x, y, p, f, b = 1) { if (p <= 0) return; const k = out(p); g.save(); g.globalAlpha *= cl(p * 2.4); g.translate(x, y + (1 - k) * 16); if (b !== 1) g.scale(b, b); f(); g.restore(); }
const bump = T => T > 0 && T < .4 ? 1 + .04 * Math.sin(Math.PI * T / .4) : 1;
function tick(x, y, s, q, col, lw) { if (q <= 0) return; g.beginPath(); g.moveTo(x - s, y); const a = cl(q * 2), b = cl(q * 2 - 1); g.lineTo(x - s + s * .7 * a, y + s * .7 * a); if (b > 0) g.lineTo(x - s * .3 + s * 1.35 * b, y + s * .7 - s * 1.45 * b); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }
function cross(x, y, e, col, lw) { line(x - e, y - e, x + e, y + e, 1, col, lw); line(x + e, y - e, x - e, y + e, 1, col, lw); }
// 番号の札
function no(x, y, r, s, f = C.pa, c = C.ink) { face(x - r, y - r, r * 2, r * 2, 8, f); if (s != null) tx(s, x, y + .8, Math.max(12, r * 1.1), { w: 800, c }); }
// 白い面。T は強調が始まってからの秒数。墨の面に変わったら true を返す
function chip(w, h, T, r = 14, f = C.box, s = C.ln) { face(-w / 2, -h / 2, w, h, r, f, s); const k = cl(T / .25); if (k > 0) { g.save(); g.globalAlpha *= k; face(-w / 2, -h / 2, w, h, r, C.ink, C.ink); g.restore(); } return k > .5; }
// スマホの枠。下は地の外へ切れてもよい
function phone(x, y, w, h, r = 30, f = C.box) { face(x + 3, y + 3, w - 6, h - 6, r, f, C.ink, 6); line(x + w / 2 - 20, y + 17, x + w / 2 + 20, y + 17, 1, C.ink, 5); }

// 線だけのアイコン。約 ±45 の枠に描く。太さは、縮めた後に 2 前後になるように決める
let lw = 2.4;
function ico(n, k = 1) { lw = (k > .9 ? 3 : 2.2) / k; g.lineCap = g.lineJoin = 'round'; (ICON[n] || ICON.doc)(); }
const L = (...p) => path(C.ink, lw, ...p), B = (x, y, w, h, r = 7, f = C.box) => face(x, y, w, h, r, f, C.ink, lw), O = (x, y, r, f = C.box) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = f; g.fill(); g.strokeStyle = C.ink; g.lineWidth = lw; g.stroke(); }, F = (...p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = C.box; g.fill(); g.strokeStyle = C.ink; g.lineWidth = lw; g.stroke(); };
const ICON = {
  bug() { g.save(); g.rotate(-.1); face(-46, -23, 92, 46, 9, C.box, C.red, lw * 1.5); tx('不具合', 0, 1.5, 25, { w: 900, c: C.red }); g.restore(); },
  people() { B(-34, -22, 68, 60, 9); L([-12, -22], [-5, -42], [5, -42], [12, -22]); L([-8, -12], [8, -12]); L([-19, 6], [19, 6]); L([-19, 21], [8, 21]); },
  robot() { ICON.pc(); },
  doc() { F([-30, -42], [12, -42], [30, -24], [30, 42], [-30, 42]); L([12, -42], [12, -24], [30, -24]); L([-16, -6], [16, -6]); L([-16, 9], [16, 9]); L([-16, 24], [4, 24]); },
  shield() { g.beginPath(); g.moveTo(0, -43); g.quadraticCurveTo(18, -30, 35, -30); g.quadraticCurveTo(38, 22, 0, 43); g.quadraticCurveTo(-38, 22, -35, -30); g.quadraticCurveTo(-18, -30, 0, -43); g.fillStyle = C.box; g.fill(); g.strokeStyle = C.ink; g.lineWidth = lw; g.stroke(); tick(-1, 0, 15, 1, C.gr, lw * 1.5); },
  gear() { const p = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = (d, r) => p.push([Math.cos(a + d) * r, Math.sin(a + d) * r]); q(-.24, 30); q(-.16, 41); q(.16, 41); q(.24, 30); } F(...p); O(0, 0, 13); },
  clock() { O(0, 0, 40); L([0, -24], [0, 0], [16, 10]); },
  money() { B(-44, -26, 88, 52, 8); tx('¥', 0, 1, 34, { w: 800 }); L([-34, -4], [-34, 4]); L([34, -4], [34, 4]); },
  chart() { L([-40, -40], [-40, 40], [42, 40]); [20, 38, 28, 60].forEach((h, i) => { rr(-29 + i * 18, 40 - h - lw, 11, h, 2); g.fillStyle = i === 3 ? C.ink : C.pd; g.fill(); }); },
  search() { O(-7, -8, 28); path(C.ink, lw * 1.5, [14, 13], [37, 36]); },
  flag() { F([-24, -38], [34, -38], [22, -19], [34, 0], [-24, 0]); L([-24, -42], [-24, 44]); },
  book() { for (const s of [-1, 1]) { F([0, -26], [s * 42, -34], [s * 42, 28], [0, 36]); L([s * 11, -11], [s * 31, -15]); L([s * 11, 5], [s * 31, 1]); } },
  alert() { F([0, -40], [44, 36], [-44, 36]); path(C.red, lw * 1.9, [0, -12], [0, 10]); g.beginPath(); g.arc(0, 23, lw * 1.2, 0, TAU); g.fillStyle = C.red; g.fill(); },
  phone() { B(-24, -44, 48, 88, 11); path(C.ink, lw * 1.3, [-6, -35], [6, -35]); L([-13, -16], [13, -16]); L([-13, -2], [13, -2]); rr(-13, 18, 26, 12, 4); g.fillStyle = C.ink; g.fill(); },
  pc() { B(-44, -36, 88, 58, 7); L([-20, 38], [20, 38]); L([0, 22], [0, 38]); L([-29, -19], [14, -19]); L([-29, -6], [26, -6]); L([-29, 7], [2, 7]); },
  calendar() { B(-37, -32, 74, 72, 8); L([-37, -12], [37, -12]); L([-18, -41], [-18, -25]); L([18, -41], [18, -25]); for (let i = 0; i < 8; i++) { rr(-27 + (i % 4) * 15, 0 + (i >> 2) * 17, 9, 9, 2); g.fillStyle = i === 5 ? C.ink : C.pd; g.fill(); } },
  box() { F([0, -40], [38, -20], [38, 20], [0, 40], [-38, 20], [-38, -20]); L([-38, -20], [0, 0], [38, -20]); L([0, 0], [0, 40]); L([-19, -30], [19, -10]); },
  card() { B(-44, -29, 88, 58, 8); g.fillStyle = C.ink; g.fillRect(-44, -15, 88, 11); L([-32, 14], [-10, 14]); L([20, 14], [32, 14]); },
  cart() { F([-26, -20], [40, -20], [29, 13], [-18, 13]); L([-44, -33], [-30, -33], [-18, 13]); O(-11, 29, 6); O(21, 29, 6); },
  car() { F([-46, 18], [-46, 0], [-30, -5], [-18, -26], [16, -26], [30, -5], [46, 1], [46, 18]); L([-28, -5], [28, -5]); L([-1, -26], [-1, -5]); O(-25, 20, 9); O(25, 20, 9); },
  train() { B(-32, -40, 64, 66, 12); B(-23, -27, 46, 24, 4); L([0, -27], [0, -3]); O(-18, 12, 4); O(18, 12, 4); L([-20, 27], [-31, 42]); L([20, 27], [31, 42]); },
  pill() { g.save(); g.rotate(-.6); B(-40, -16, 80, 32, 16); L([0, -16], [0, 16]); g.restore(); },
  lock() { g.beginPath(); g.arc(0, -16, 18, Math.PI, 0); g.strokeStyle = C.ink; g.lineWidth = lw; g.stroke(); L([-18, -16], [-18, -8]); L([18, -16], [18, -8]); B(-30, -8, 60, 46, 8); L([0, 9], [0, 21]); },
  mail() { B(-43, -29, 86, 58, 8); L([-41, -24], [0, 8], [41, -24]); },
  check() { O(0, 0, 38, C.gs); tick(-1, 0, 18, 1, C.gr, lw * 1.9); },
  cross() { O(0, 0, 38, C.rs); cross(0, 0, 14, C.red, lw * 1.9); },
  server() { for (let i = 0; i < 3; i++) { B(-36, -41 + i * 29, 72, 23, 6); L([-25, -29.5 + i * 29], [-19, -29.5 + i * 29]); L([2, -29.5 + i * 29], [25, -29.5 + i * 29]); } },
  cloud() { g.beginPath(); g.arc(-20, 8, 18, Math.PI * .5, Math.PI * 1.5); g.arc(-4, -12, 22, Math.PI, Math.PI * 1.85); g.arc(24, 6, 20, Math.PI * 1.5, Math.PI * .5); g.closePath(); g.fillStyle = C.box; g.fill(); g.strokeStyle = C.ink; g.lineWidth = lw; g.stroke(); },
  map() { F([-42, -26], [-14, -36], [14, -26], [42, -36], [42, 26], [14, 36], [-14, 26], [-42, 36]); L([-14, -36], [-14, 26]); L([14, -26], [14, 36]); },
  list() { B(-34, -40, 68, 82, 8); B(-13, -47, 26, 13, 4); for (let i = 0; i < 3; i++) { const y = -17 + i * 21; tick(-18, y - 1, 6, 1, C.gr, lw * 1.2); L([-4, y], [22, y]); } },
  ticket() { F([-44, -25], [44, -25], [44, -8], [37, 0], [44, 8], [44, 25], [-44, 25], [-44, 8], [-37, 0], [-44, -8]); g.setLineDash([lw * 1.6, lw * 2.4]); L([16, -23], [16, 23]); g.setLineDash([]); L([-27, -7], [3, -7]); L([-27, 8], [-8, 8]); },
  star() { F(...[...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 18 : 41; return [Math.cos(a) * q, Math.sin(a) * q]; })); },
};
const icon = (n, x, y, k) => { g.save(); g.translate(x, y); g.scale(k, k); ico(n, k); g.restore(); };

const GOOD = /^(合格|正しい|有効|正解|○|OK)$/;
const V = {
  // 題の場面。テスト結果の画面と、題の文字
  open(s, t) {
    const T = big(s.title, 328, 36, 28), n = T.L.length, lh = T.z * 1.24, top = 380 - 70 - n * lh;
    rise(180, 0, t * 2, () => { face(-168, 16, 336, top - 34, 20, C.pa); g.save(); rr(-168, 16, 336, top - 34, 20); g.clip(); phone(-96, 34, 192, 300, 26); for (let i = 0; i < 4; i++) { const y = 82 + i * 34, q = out(t * 1.6 - .5 - i * .25); if (i) line(-78, y - 17, 78, y - 17, 1, C.ln, 1.5); line(-74, y, -74 + [92, 74, 84, 62][i], y, q, C.ink, 5); if (i === 2) { if (q > 0) cross(66, y, 6 * q, C.red, 3.6); } else tick(65, y - 1, 8, q, C.gr, 3.6); } g.restore(); });
    T.L.forEach((l, i) => rise(14, top + lh * (i + .5), t * 2 - .3 - i * .2, () => tx(l, 0, 0, T.z, { al: 'left', w: 900, max: 334 })));
    rise(14, 380 - 36, t * 2 - .8, () => tx(s.sub + (s.los > 1 ? `　学習目的 ${s.los}つ` : ''), 0, 0, 16, { al: 'left', c: C.sub, max: 334 }));
  },
  quiz(s, t, d, z) {
    z ||= { ph: 1, sel: -1, left: 0 }; const Q = qa(s), ok0 = z.ph && z.sel === s.a, T = z.ph ? 9 : t;
    rise(20, Q.top / 2 + 2, T * 3, () => { const S = z.ph ? z.sel < 0 ? '答え合わせ' : ok0 ? '正解' : '不正解' : '確認クイズ'; font(16, 900); const w = g.measureText(S).width + 24; face(0, -15, w, 30, 8, z.ph && z.sel >= 0 ? ok0 ? C.gr : C.red : C.ink); tx(S, w / 2, 1, 16, { c: '#fff', w: 900 }); });
    Q.L.forEach((l, i) => rise(20, Q.top + 14 + i * 28, T * 2.4 - .2 - i * .15, () => tx(l, 0, 0, 20, { al: 'left', w: 900 })));
    s.o.forEach((o, i) => { const [x, y, w, h] = opt(s, i), ok = i === s.a, me = i === z.sel, good = z.ph && ok, bad = z.ph && me && !ok; rise(x + w / 2, y + h / 2, T * 2.2 - .7 - i * .3, () => {
      face(-w / 2, -h / 2, w, h, 14, good ? C.gs : bad ? C.rs : C.box, good ? C.gr : bad ? C.red : C.ln, good || bad ? 2.4 : 1.5);
      tl(o, -w / 2 + 52, 1, s.o.length < 3 ? 21 : 19, { al: 'left', max: w - 66, mh: h - 4, w: 700, c: z.ph && !ok && !me ? C.sub : C.ink }); const bx = -w / 2 + 27, br = Math.min(14, h / 2 - 5); no(bx, 0, br, good || bad ? null : i + 1, good ? C.gr : bad ? C.red : C.pa); if (good) tick(bx + .5, 0, br * .5, out(t * 2.4), '#fff', 3); if (bad) cross(bx, 0, br * .36, '#fff', 3); }, good ? bump(t) : 1); });
    if (!z.ph) { rise(180, 364, t * 2 - 1, () => tx('タップして答える', 0, 0, 14, { c: C.sub })); if (z.left < 1) { const y = Q.top / 2 + 2; line(220, y, 340, y, 1, C.pa, 8); if (z.left > 0) line(220, y, 340, y, z.left, C.ink, 8); } }
  },
  // 問いかけ。業務チャットの画面か、スマホの通知で見せる。どちらにするかは文字から決め、いつも同じにする
  talk(s, t) {
    if ([...s.text].reduce((a, q) => a + q.charCodeAt(0), 0) % 3 || /[？?]$/.test(s.text)) {
      const T = big(s.text, 276, 29, 23), n = T.L.length, lh = T.z * 1.34, bh = n * lh + 30, ih = 380 - 24 - 50 - 14 - 12 - bh - 18, y1 = 24 + 50 + ih;
      rise(180, 0, t * 2.4, () => { face(-168, 12, 336, 356, 20, C.box, C.ln); tx('テストチーム', -150, 39, 17, { al: 'left', w: 900 }); line(-150, 62, 150, 62, 1, C.ln, 1.5); });
      rise(30, 74, t * 2.2 - .3, () => { face(0, 0, 300, ih, 14, C.pa); if (s.icon) icon(s.icon, 150, ih / 2, Math.min(1.35, (ih - 24) / 90)); });
      rise(30, 74 + ih + 12, t * 2.2 - .8, () => { rr(0, 0, 300, bh, 14); g.beginPath(); g.roundRect(0, 0, 300, bh, [4, 14, 14, 14]); g.fillStyle = C.ink; g.fill(); T.L.forEach((l, i) => rise(14, 15 + lh * (i + .5), t * 2 - 1 - i * .25, () => tx(l, 0, 0, T.z, { al: 'left', w: 900, c: '#fff', max: 276 }))); });
      return;
    }
    const T = big(s.text, 262, 29, 23), n = T.L.length, lh = T.z * 1.34, ch = 70 + n * lh + 8, y0 = 128 + (380 - 128 - ch) * .32;
    rise(180, 0, t * 2.4, () => { phone(-162, 14, 324, 420, 40, C.pa); tx('9:41', 0, 84, 50, { w: 800 }); });
    rise(180, y0, t * 2.2 - .5, () => { face(-146, 0, 292, ch, 20, C.box, C.ln); face(-132, 14, 44, 44, 10, C.pa); if (s.icon) icon(s.icon, -110, 36, .38); tx('テストチーム', -78, 28, 15, { al: 'left', w: 900 }); tx('いま', -78, 47, 13, { al: 'left', c: C.sub }); T.L.forEach((l, i) => rise(-131, 68 + lh * (i + .5), t * 2 - .8 - i * .25, () => tx(l, 0, 0, T.z, { al: 'left', w: 900, max: 264 }))); });
  },
  flow(s, t, d) {
    const n = s.items.length, bh = Math.min(72, 318 / n - 18), gap = Math.min(42, (346 - bh * n) / Math.max(1, n - 1)), y0 = 190 - (bh * n + gap * (n - 1)) / 2, st = Math.min(.8, d * .55 / n), T = t - n * st;
    s.items.forEach((it, i) => {
      const y = y0 + i * (bh + gap), hi = s.hi === i ? T : 0;
      if (i) { const q = out((t - i * st + .25) / .3), a = y - gap + 4, b = y - 4; line(180, a, 180, b, q, C.ink, 2.4); if (q > .9) head(180, b, Math.PI / 2, C.ink, Math.min(7, gap * .32)); }
      rise(180, y + bh / 2, (t - i * st) / .42, () => { const on = chip(312, bh, hi); const r = Math.min(16, bh * .34); no(-156 + 12 + r, 0, r, i + 1); tl(it, -156 + 24 + r * 2, 1, n < 5 ? 22 : 20, { al: 'left', max: 312 - 36 - r * 2, mh: bh - 8, c: on ? '#fff' : C.ink, w: 700 }); }, hi ? bump(hi) : 1);
    });
  },
  list(s, t, d) {
    const n = s.items.length, st = Math.min(.85, d * .6 / n), hh = Math.min(70, 288 / n), ph = hh * n + 62, y0 = 190 - ph / 2;
    rise(180, y0, t * 2.2, () => { face(-168, 0, 336, ph, 20, C.box, C.ln); tx(s.head, -150, 31, 22, { al: 'left', w: 900, max: 300 }); });
    s.items.forEach((it, i) => rise(12, y0 + 56 + hh * (i + .5), (t - .3 - i * st) / .42, () => { const q = out((t - .6 - i * st) / .35), r = Math.min(13, hh * .3); line(18, -hh / 2, 318, -hh / 2, 1, C.ln, 1.5); face(18, -r, r * 2, r * 2, 7, q > .3 ? C.ink : C.box, C.ink, 2); tick(18 + r + .5, 0, r * .5, q, '#fff', 2.8); tl(it, 30 + r * 2, 1, n < 5 ? 21 : 19, { al: 'left', max: 288 - r * 2, mh: hh - 8, w: 700 }); }));
  },
  table(s, t) {
    const R = s.rows.length, N = s.rows[0].length, FW = 340, x0 = 10, h = Math.min(R < 4 ? 80 : R < 5 ? 74 : 60, 344 / R), plus = N < 4 && R < 6 ? 3 : N < 4 || R < 5 ? 1 : 0, y0 = 190 - h * R / 2, st = .28, CW = cols(s.rows, FW), T = t - (R * st + .3), XS = CW.map((_, j) => x0 + CW.slice(0, j).reduce((a, b) => a + b, 0)); let H1 = 0; for (let i = 0; i < R; i++) H1 += h * out((t - i * st) / .3); if (H1 < 2) return;
    rr(x0, y0, FW, H1, 14); g.fillStyle = C.box; g.fill(); g.save(); rr(x0, y0, FW, H1, 14); g.clip(); g.fillStyle = C.ink; g.fillRect(x0, y0, FW, h); for (let i = 2; i < R; i++) line(x0, y0 + i * h, x0 + FW, y0 + i * h, 1, C.ln, 1.5); g.restore(); rr(x0, y0, FW, H1, 14); g.strokeStyle = C.ln; g.lineWidth = 1.5; g.stroke();
    // 強調する枠。ひと続きの四角なら、1つの枠にまとめる
    const hi = (s.hi || []).filter(a => a[0] < R && a[1] < N), is = hi.map(a => a[0]), js = hi.map(a => a[1]), i0 = Math.min(...is), i1 = Math.max(...is), j0 = Math.min(...js), j1 = Math.max(...js), one = hi.length && (i1 - i0 + 1) * (j1 - j0 + 1) === new Set(hi.map(String)).size, box = one ? [[i0, j0, i1, j1]] : hi.map(([a, b]) => [a, b, a, b]);
    if (T > 0) box.forEach(([a, b, c, e]) => { const x = XS[b] + 3, y = y0 + a * h + 3, w = XS[e] + CW[e] - 3 - x, hh = y0 + (c + 1) * h - 3 - y, k = bump(T); g.save(); g.globalAlpha *= cl(T / .25); g.translate(x + w / 2, y + hh / 2); g.scale(k, k); rr(-w / 2, -hh / 2, w, hh, 10); g.strokeStyle = s.rows.slice(a, c + 1).every(q => q.slice(b, e + 1).every(v => GOOD.test(v))) ? C.gr : C.red; g.lineWidth = 2.6; g.stroke(); g.restore(); });
    s.rows.forEach((r, i) => { const p = (t - i * st) / .35; if (p <= 0) return; r.forEach((c, j) => { const w = CW[j], on = T > .12 && hi.some(a => a[0] === i && a[1] === j), v = String(c), ok = j && GOOD.test(v), ng = j && /^(不合格|誤り|無効|エラー|×|NG)$/.test(v), lf = !j && N > 1; rise(lf ? XS[j] + 11 : XS[j] + w / 2, y0 + i * h + h / 2, p, () => tl(c, 0, 1, (i ? 17 : 15) + plus, { al: lf ? 'left' : 'center', max: w - (lf ? 15 : 12), mh: h - 8, w: on ? 900 : 700, c: i ? ok ? C.gr : ng && on ? C.red : C.ink : '#fff' })); }); });
  },
  line(s, t) {
    const x0 = 38, x1 = 322, y = 248, X = v => x0 + (v - s.min) / (s.max - s.min) * (x1 - x0), n = s.max - s.min, q0 = out(t * 1.6);
    rise(180, 190, t * 2.6, () => face(-170, -176, 340, 352, 20, C.box, C.ln)); rise(28, 46, t * 2.4, () => tl(s.label, 0, 0, 24, { al: 'left', max: 304, mh: 50, w: 900, min: 17 }));
    line(x0 - 12, y, x1 + 12, y, q0, C.pa, 6);
    if (s.range) { const k = out(t * 1.4 - .6), a = X(s.range[0]), b = X(s.range[1]); if (k > 0) line(a, y, Math.max(b, a + .1), y, k, C.gr, 8); }
    const step = n <= 12 ? 1 : n <= 24 ? 2 : 5; for (let v = Math.ceil(s.min); v <= s.max; v++) { const bg = (v - s.min) % step === 0, a = out(t * 2 - .5); if (a <= 0) break; g.save(); g.globalAlpha *= a; line(X(v), y + 13, X(v), y + (bg ? 19 : 16), 1, C.pd, 2); if (bg) tx(v, X(v), y + 30, 13, { c: C.sub }); g.restore(); }
    const Z = pins(s, X);
    s.points.map((p, i) => i).sort((a, b) => s.points[a].x - s.points[b].x).forEach((j, i) => { const p = s.points[j], e = Z[i], x = X(p.x), T = (t - 1.4 - i * .55) / .42; if (T <= 0) return; const inn = s.range && p.x >= s.range[0] && p.x <= s.range[1], c = inn ? C.gr : C.ink, ty = y - 62 - e.lv * 36; line(x, ty + 14, x, y - 10, out(T * 1.4), c, 2); g.beginPath(); g.arc(x, y, 9 * out(T), 0, TAU); g.fillStyle = C.box; g.fill(); g.lineWidth = 4; g.strokeStyle = c; g.stroke();
      rise(x, ty, T, () => { face(e.x - x - e.w / 2, -15, e.w, 30, 8, c); tx(p.t, e.x - x, 1, 15, { c: '#fff' }); }); rise(e.vx, y + 52 + e.vl * 19, T, () => tx(p.x, 0, 0, 18, { c, w: 800 })); });
    if (s.range && t > 1 && /[≦≧≤≥＜＞<>以未超]/.test(s.label)) rise(cl(X((s.range[0] + s.range[1]) / 2), 46, 314), y + 98, (t - 1) * 2.4, () => { face(-28, -13, 56, 26, 8, C.gs); tx('有効', 0, 1, 15, { c: C.gr }); });
  },
  state(s, t) {
    const fit = k => { const v = s.nodes.map(n => n[k]), a = Math.min(...v), b = Math.max(...v); return n => b - a > .2 ? (n[k] - a) / (b - a) : n[k]; }, fx = fit('x'), fy = fit('y'), Q = s.nodes.map(n => [52 + fx(n) * 256, 68 + fy(n) * 240]), E = s.edges, r = 33, step = 1.05, T = t - 1.4, cur = Math.floor(T / step);
    const geo = ([a, b]) => { const [ax, ay] = Q[a], [bx, by] = Q[b]; if (a === b) { const up = ay < 180 ? -1 : 1; return { loop: 1, x: ax, y: ay + up * 42, up, cx: ax, cy: ay + up * 66 }; } const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, two = E.filter(e => e[0] === b && e[1] === a).length || E.filter(e => e[0] === a && e[1] === b).length > 1, o = two ? 34 : 10; return { ax, ay, bx, by, cx: (ax + bx) / 2 - dy / L * o, cy: (ay + by) / 2 + dx / L * o }; };
    const pt = (q, u) => { if (q.loop) { const a = -Math.PI / 2 * -q.up + u * TAU; return [q.x + Math.cos(a) * 19, q.y + Math.sin(a) * 19]; } const v = 1 - u; return [v * v * q.ax + 2 * v * u * q.cx + u * u * q.bx, v * v * q.ay + 2 * v * u * q.cy + u * u * q.by]; }, lab = [];
    E.forEach((e, i) => { const k = out(t * 1.6 - .5 - i * .08); if (k <= 0) return; const q = geo(e), done = s.path.slice(0, Math.max(0, cur + 1)).includes(i) && T > 0, c = done ? C.ink : '#b9b4a6', lw = done ? 3.4 : 2.2; g.save(); g.globalAlpha *= k; g.strokeStyle = c; g.lineWidth = lw;
      if (q.loop) { g.beginPath(); g.arc(q.x, q.y, 19, 0, TAU); g.stroke(); lab.push([e[2], q.x, q.y + q.up * 20, done, k]); } else { const L = Math.hypot(q.bx - q.ax, q.by - q.ay), u0 = r / L, u1 = 1 - (r + 5) / L; g.beginPath(); for (let j = 0; j <= 20; j++) { const p = pt(q, u0 + (u1 - u0) * j / 20); g.lineTo(p[0], p[1]); } g.stroke(); const p = pt(q, u1), p0 = pt(q, u1 - .05); head(p[0], p[1], Math.atan2(p[1] - p0[1], p[0] - p0[0]), c, 9, lw); const m = pt(q, .5); font(14, 700); const lw2 = g.measureText(e[2]).width + 14, flat = Math.abs(q.by - q.ay) < 40; lab.push([e[2], m[0], m[1] - (flat && L - r * 2 < lw2 + 42 ? 21 : 0), done, k]); } g.restore(); });
    const here0 = T > 0 && s.path.length ? E[s.path[Math.min(cur, s.path.length - 1)]] : null, fr = T > 0 ? cl((T - cur * step) / (step * .8)) : 0, here = here0 ? (cur >= s.path.length || fr >= 1 ? here0[1] : -1) : (s.path.length ? E[s.path[0]][0] : 0), since = T > 0 ? cur >= s.path.length ? T - s.path.length * step + step * .2 : T - cur * step - step * .8 : 9;
    s.nodes.forEach((n, i) => { const on = here === i; rise(Q[i][0], Q[i][1], t * 2.4 - i * .3, () => { g.beginPath(); g.arc(0, 0, r - 1, 0, TAU); g.fillStyle = on ? C.ink : C.box; g.fill(); g.lineWidth = 2.4; g.strokeStyle = C.ink; g.stroke(); tl(n.n, 0, 1, 17, { max: 57, mh: 44, keep: .95, w: 900, c: on ? '#fff' : C.ink }); }, on ? bump(since) : 1); });
    font(14, 800); const LB = lab.map(a => { const w = g.measureText(a[0]).width + 14; return [cl(a[1], w / 2 + 3, W - w / 2 - 3), a[2], w]; }); for (let u = 0; u < 8; u++) for (let i = 0; i < LB.length; i++) for (let j = 0; j < i; j++) { const A = LB[i], B = LB[j], dx = (A[2] + B[2]) / 2 + 3 - Math.abs(A[0] - B[0]), dy = 25 - Math.abs(A[1] - B[1]); if (dx > 0 && dy > 0) { const v = (A[1] < B[1] || A[1] === B[1] && i < j ? -1 : 1) * dy / 2; A[1] += v; B[1] -= v; } }
    lab.forEach(([l, , , done, k], i) => { g.save(); g.globalAlpha *= k; const [xx, y, w] = LB[i]; face(xx - w / 2, y - 11, w, 22, 7, C.box, done ? C.ink : C.pd, 1.5); tx(l, xx, y + .8, 14, { c: done ? C.ink : C.sub }); g.restore(); });
    if (here0 && cur < s.path.length && fr < 1) { const p = pt(geo(here0), out(fr)); g.beginPath(); g.arc(p[0], p[1], 9, 0, TAU); g.fillStyle = C.ink; g.fill(); g.lineWidth = 3; g.strokeStyle = C.box; g.stroke(); }
    if (T > 0 && s.path.length > 1) tx(`遷移 ${Math.min(cur + 1, s.path.length)} / ${s.path.length}`, 350, 367, 14, { al: 'right', w: 800 });
  },
  quad(s, t) {
    const k0 = out(t * 1.6), T = t - 3; line(42, 346, 42, 14, k0); line(42, 346, 352, 346, k0); if (t > .6) { head(42, 14, -Math.PI / 2); head(352, 346, 0); }
    rise(198, 366, t * 2 - .6, () => tx(s.x + ' →', 0, 0, 15)); g.save(); g.globalAlpha *= out(t * 2 - .6); g.translate(20, 186); g.rotate(-Math.PI / 2); tx(s.y + ' →', 0, 0, 15); g.restore();
    s.cells.forEach((c, i) => { const x = 53 + (i % 2) * 150, y = 26 + (i >> 1) * 157, hi = s.hi === i ? T : 0, un = c === '？'; rise(x + 71, y + 75, t * 1.7 - .6 - i * .8, () => { const on = chip(142, 149, hi, 14, un ? C.pa : C.box, un ? C.pa : C.ln); tl(c, 0, 0, 20, { max: 124, mh: 110, w: 900, c: on ? '#fff' : un ? C.sub : C.ink }); }, hi ? bump(hi) : 1); });
  },
  bars(s, t) {
    const n = s.bars.length, m = Math.max(...s.bars.map(b => b.n), /[%％]/.test(s.unit || '') ? 100 : 1), hh = Math.min(n < 4 ? 92 : 78, 336 / n), ph = hh * n + 22, y0 = 190 - ph / 2, few = n < 4;
    rise(180, 190, t * 2.6, () => face(-170, -ph / 2, 340, ph, 20, C.box, C.ln));
    s.bars.forEach((b, i) => { const a = t * .9 - .2 - i * .28, k = out(a), hi = s.hi === i, y = y0 + 11 + i * hh, bh = Math.min(few ? 16 : 13, hh * .24), by = y + hh * .64, z = few ? 25 : 21; if (a <= 0) return; g.save(); g.globalAlpha *= cl(a * 5); const S = (Number.isInteger(b.n) ? Math.round(b.n * k) : (b.n * k).toFixed(1)) + (s.unit || ''), F = b.n + (s.unit || ''); font(z, 800); const vw = Math.min(150, g.measureText(F).width);
      tl(b.t, 28, y + hh * .35, few ? 19 : 16, { al: 'left', max: 304 - vw - 10, mh: hh * .5, w: 700 }); tx(S, 332, y + hh * .35, z, { al: 'right', w: 800, c: hi ? C.red : C.ink, max: 150 }); rr(28, by, 304, bh, bh / 2); g.fillStyle = C.pa; g.fill(); const w = Math.max(b.n ? bh : 0, 304 * b.n / m * k); if (w > 0) { rr(28, by, w, bh, bh / 2); g.fillStyle = hi ? C.red : C.ink; g.fill(); } g.restore(); });
  },
  vs(s, t, d) {
    const mx = Math.max(s.a.items.length, s.b.items.length), hh = mx > 3 ? 70 : mx > 2 ? 86 : 104, ch = 62 + mx * hh, y0 = 190 - ch / 2; [['a', 8, C.ink, '#fff'], ['b', 185, C.pd, C.ink]].forEach(([k, x, f, c], q) => { const o = s[k]; rise(x + 83.5, 190, t * 2 - q * .5, () => { face(-83.5, -ch / 2, 167, ch, 20); g.save(); rr(-83.5, -ch / 2, 167, ch, 20); g.clip(); g.fillStyle = f; g.fillRect(-83.5, -ch / 2, 167, 50); g.restore(); rr(-83.5, -ch / 2, 167, ch, 20); g.strokeStyle = q ? C.pd : C.ink; g.lineWidth = 1.5; g.stroke(); tl(o.t, 0, -ch / 2 + 26, 19, { c, w: 900, max: 150, mh: 46 }); });
      o.items.forEach((it, i) => { const st = Math.min(.8, d * .6 / 8), y = y0 + 54 + hh * (i + .5); rise(x, y, (t - 1 - (i * 2 + q) * st) / .42, () => { if (i) line(14, -hh / 2, 153, -hh / 2, 1, C.ln, 1.5); tl(it, 14, 1, 17, { al: 'left', max: 142, mh: hh - 10, w: 700 }); }); }); });
  },
  // 計算。行の頭の「何々：」は、小さな見出しにして上に置く
  calc(s, t, d) {
    const n = s.lines.length, st = Math.min(1.5, d * .8 / n), hh = Math.min(88, 332 / n), H1 = hh * n + 16, y0 = 190 - H1 / 2; rise(180, 190, t * 2.6, () => face(-170, -H1 / 2, 340, H1, 20, C.box, C.ln));
    s.lines.forEach((l, i) => { const T = t - .2 - i * st; if (T <= 0) return; const last = i === n - 1, m = hh >= 60 && /^([^：＝=]{1,14})：(.+)$/.exec(l), z = last ? 25 : n < 4 ? 22 : 20, c = last ? '#fff' : C.ink; if (i && !last) line(28, y0 + 8 + hh * i, 332, y0 + 8 + hh * i, out(T * 2), C.ln, 1.5);
      rise(180, y0 + 8 + hh * (i + .5), T / .42, () => { if (last) face(-162, -hh / 2, 324, hh, 14, C.ink); if (m) { tx(m[1], -150, -hh * .24, 14, { al: 'left', c: last ? C.pd : C.sub }); tl(m[2], -150, hh * .15, z, { al: 'left', max: 300, mh: hh * .6, w: 800, c, min: 15 }); } else tl(l, -150, 1, z, { al: 'left', max: 300, mh: hh - 8, w: 800, c, min: 15 }); }, last ? bump(T - .4) : 1); });
  },
  cycle(s, t) {
    const n = s.items.length, R = 126, RX = 118, pw = n > 5 ? 104 : 116, ph = 50, st = .5, cur = !still.matches && t > n * st + .3 ? Math.floor((t - n * st) / .9) % n : -1, since = (t - n * st) % .9, P = a => [180 + Math.cos(a) * RX, 190 + Math.sin(a) * R], hit = (a, c) => { const p = P(a), q = P(c); return Math.abs(p[0] - q[0]) < pw / 2 + 7 && Math.abs(p[1] - q[1]) < ph / 2 + 7; };
    g.save(); g.globalAlpha *= out(t * 2); for (const a of [0, Math.PI]) { g.beginPath(); g.arc(180, 190, 24, a + .3, a + 2.6); g.strokeStyle = C.pd; g.lineWidth = 4; g.stroke(); head(180 + Math.cos(a + 2.66) * 24, 190 + Math.sin(a + 2.66) * 24, a + 2.66 + Math.PI / 2 - .2, C.pd, 9, 4); } g.restore();
    s.items.forEach((it, i) => { const a = -Math.PI / 2 + i / n * TAU, b = a + TAU / n, q = out((t - i * st - .2) / .4); let u = a, v = b; while (u < b && hit(u, a)) u += .02; while (v > a && hit(v, b)) v -= .02; if (q > 0 && v - u > .06) { const e = u + (v - u) * q; g.beginPath(); for (let j = 0; j <= 20; j++) g.lineTo(...P(u + (e - u) * j / 20)); g.strokeStyle = C.ink; g.lineWidth = 2.6; g.stroke(); if (q > .97) { const p = P(v), o = P(v - .08); head(p[0], p[1], Math.atan2(p[1] - o[1], p[0] - o[0]), C.ink, 8, 2.6); } } });
    s.items.forEach((it, i) => { const p = P(-Math.PI / 2 + i / n * TAU), hi = cur === i ? since : 0; rise(p[0], p[1], (t - i * st) / .42, () => { const on = chip(pw, ph, hi, 14, C.box, C.ink); tl(it, 0, 1, 17, { max: pw - 12, mh: 44, w: 900, c: on ? '#fff' : C.ink }); }, hi ? bump(hi) : 1); });
  },
  tree(s, t) {
    const n = s.kids.length, hh = Math.min(104, 300 / n), y0 = 68 + (300 - hh * n) / 2;
    font(20, 900); const rw = cl(g.measureText(s.root).width + 36, 150, 336), ky = i => y0 + hh * (i + .5), q0 = out(t * 1.2 - .25); line(24, 50, 24, ky(n - 1), q0, C.ink, 2.2);
    rise(12 + rw / 2, 34, t * 2.2, () => { face(-rw / 2, -23, rw, 46, 14, C.ink); tx(s.root, 0, 1, 20, { w: 900, c: '#fff', max: rw - 24 }); });
    s.kids.forEach((k, i) => { const y = ky(i), ks = k.kids || [], p = t * 1.4 - .6 - i * .6, pitch = Math.min(38, (hh - 4) / Math.max(1, ks.length)), lh = Math.min(32, pitch - 4), yy = j => y + (j - (ks.length - 1) / 2) * pitch;
      line(24, y, 40, y, out(p * 2), C.ink, 2.2);
      ks.forEach((c, j) => { const b = t * 1.4 - 1.1 - i * .6 - j * .3; if (b <= 0) return; line(168, y, 177, y, 1, C.ink, 2); line(177, y, 177, yy(j), out(b), C.ink, 2); line(177, yy(j), 186, yy(j), out(b * 2), C.ink, 2); rise(268, yy(j), b, () => { face(-82, -lh / 2, 164, lh, 8, C.pa); tl(c, -73, .8, 16, { al: 'left', max: 148, mh: lh, w: 700 }); }); });
      const w = ks.length ? 128 : 308, h = Math.min(56, hh - 12); rise(40 + w / 2, y, p, () => { face(-w / 2, -h / 2, w, h, 14, C.box, C.ink, 2); tl(k.t, ks.length ? 0 : -w / 2 + 16, 1, ks.length ? 17 : 19, { al: ks.length ? 'center' : 'left', w: 700, max: w - (ks.length ? 14 : 30), mh: h - 6 }); }); });
  },
};
// 列の幅。均等で収まるなら均等、字が小さくなるなら中身に合わせて配る
let CC = new WeakMap();
function cols(R, full) {
  let r = CC.get(R); if (r) return r; const N = R[0].length, eq = full / N, M = R[0].map((_, j) => Math.max(...R.map((a, i) => { font(i ? 16 : 15, 700); return g.measureText(String(a[j])).width; })) + 16);
  if (Math.max(...M) * .88 <= eq) r = M.map(() => eq); else { const X = M.map(m => cl(m, 46, 130)), S = X.reduce((a, b) => a + b, 0); r = X.map(m => m * full / S); } CC.set(R, r); return r;
}
// 数直線の札の段と位置。重なるときだけ上の段、数字は下の段へずらす
let PC = new WeakMap();
function pins(s, X) {
  let r = PC.get(s); if (r) return r; const B = [], Q = [-99, -99]; r = [...s.points].sort((a, b) => a.x - b.x).map(p => { font(15, 800); const w = Math.max(40, g.measureText(p.t).width + 20), x = cl(X(p.x), 16 + w / 2, 344 - w / 2); let lv = 0; while (lv < 3 && B[lv] > x - w / 2 - 3) lv++; if (lv === 3) lv = B.indexOf(Math.min(...B)); B[lv] = x + w / 2; font(18, 900); const vw = g.measureText(p.x).width / 2 + 3, vx = X(p.x); const vl = Q[0] > vx - vw ? 1 : 0; Q[vl] = vx + vw; return { w, x, lv, vx, vl }; }); PC.set(s, r); return r;
}
// 書体が届いたら、前の書体で測った大きさを捨てる
document.fonts?.addEventListener?.('loadingdone', () => { LC.clear(); CC = new WeakMap(); PC = new WeakMap(); });
const qa = s => { const L = wrap(s.q, 320, 20, 900), top = 56; return { L, top, h: L.length * 28 }; };
const opt = (s, i) => { const q = qa(s), y = q.top + q.h + 11, n = s.o.length, h = Math.min(n < 3 ? 78 : 62, (348 - y) / n - 8); return [20, y + i * (h + 8), 320, h]; };
const Movie = {
  bg: C.bg, V, W, H,
  dur: s => s.v === 'open' ? 2.6 : Math.max(3.6, [...s.say].length / 6.4 + .7, s.v === 'state' ? 2.2 + s.path.length * 1.05 : 0, s.v === 'calc' ? s.lines.length * 1.3 : 0),
  hit(s, x, y) { return s.o.findIndex((_, i) => { const [a, b, w, h] = opt(s, i); return x >= a && x <= a + w && y >= b - 4 && y <= b + h + 4; }); },
  // 部品の線画を1つだけ描く
  icon(c, n, x, y, k = 1) { const p = g; g = c; icon(n, x, y, k); g = p; },
  lines(c, s, max, size, w) { const p = g; g = c; const L = wrap(s, max, size, w); g = p; return L; }, FONT,
  // 画面に何個目の要素が出たか（効果音の合図）
  beats(s, t, d) { const n = (s.items || s.lines || s.bars || s.kids || s.points || s.path || []).length, f = (a, st) => cl(Math.floor((t - a) / st) + 1, 0, n); switch (s.v) { case 'list': return f(.3, Math.min(.85, d * .6 / n)); case 'flow': return f(0, Math.min(.8, d * .55 / n)); case 'calc': return f(.2, Math.min(1.5, d * .8 / n)); case 'bars': return f(.22, .31); case 'tree': return f(.43, .43); case 'cycle': return f(0, .5); case 'line': return f(1.4, .55); case 'state': return f(1.4, 1.05); case 'quad': return cl(Math.floor((t * 1.7 - .6) / .8) + 1, 0, 4); default: return 0; } },
  // 地。平らな紙色だけ（色と幅の引数は、前の呼び方のために残す）
  grid(c, w, h) { c.fillStyle = C.bg; c.fillRect(0, 0, w, h); },
  // bg は受け取るだけで、見た目は変えない
  draw(ctx, scene, t, d, talk, bg, fade, qz) {
    g = ctx; if (still.matches) { t = Math.max(t, 60); fade = false; } g.save(); g.lineCap = g.lineJoin = 'round'; g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
    g.globalAlpha = fade ? cl((d - t) / .22) : 1; (V[scene.v] || V.talk)(scene, t, d, qz); g.restore();
  },
};
window.Movie = Movie;
})();
