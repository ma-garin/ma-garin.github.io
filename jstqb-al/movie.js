// 解説動画と、教本の動く図。場面データを受け取り、明るい地の上に、影と濃淡のある部品で描く。
(() => {
const TAU = Math.PI * 2, W = 360, H = 380;
const C = { ink: '#12233f', dim: '#8aa0bd', sub: '#5b6b86', amber: '#ff9f1c', coral: '#ff5a5f', mint: '#16b981', fill: 'rgba(18,35,63,.06)', box: '#ffffff' };
const FONT = '"Hiragino Sans","Noto Sans JP","Yu Gothic UI",system-ui,sans-serif';
// 配色。青の組と緑の組。白い文字を載せる面（fm）は、文字の対比が 4.5 を切らない濃さにする
const PAL = {
  b: { id: 'b', a: '#2f6bff', z: '#1d4fe0', tx: '#1d4fe0', fm: ['#5f92ff', '#2f6bff', '#1d4fe0'], soft: '#e7f0ff', mid: ['#b9cffb', '#8fb0f2'], rail: '#d3e0f6', rgb: '47,107,255', sh: '28,62,138', bg: ['#d9ebff', '#eef6ff', '#ffffff'], orb: ['120,178,255', '120,226,255', '186,170,255'], w: '#f4f8ff' },
  g: { id: 'g', a: '#12b886', z: '#0b8f6a', tx: '#08704f', fm: ['#18bd8b', '#0b8562', '#076b4e'], soft: '#dff6ec', mid: ['#aee3cd', '#7fcdb0'], rail: '#cfe9de', rgb: '11,143,106', sh: '14,84,66', bg: ['#d8f5e4', '#eefbf3', '#ffffff'], orb: ['112,226,170', '206,240,130', '130,226,224'], w: '#f3fcf7' },
};
const KIND = { a: { f: ['#ffc25e', '#ff9f1c', '#ff8a1f'], rgb: '255,138,26', tx: '#3b1d00' }, r: { f: ['#ff6f73', '#d9363e', '#c02a34'], rgb: '226,62,70', tx: '#fff' }, k: { f: ['#1cc48b', '#0b8562', '#076b4e'], rgb: '16,160,112', tx: '#fff' } };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const out = x => 1 - Math.pow(1 - cl(x), 3);
const io = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const pop = x => { x = cl(x); return x <= 0 ? 0 : 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); };
let g, P = PAL.b, now = 0;
const font = (s, w = 700) => { g.font = `${w} ${s}px ${FONT}`; };
function tx(s, x, y, size, o = {}) {
  s = String(s); let z = size; font(z, o.w || 700);
  if (o.max) { const m = g.measureText(s).width; if (m > o.max) { z = Math.max(8, size * o.max / m); font(z, o.w || 700); } }
  g.fillStyle = o.c || C.ink; g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y);
}
function wrap(s, max, size, w) {
  font(size, w); const L = []; let l = '';
  for (const ch of s) { if (ch === '\n') { L.push(l); l = ''; continue; } if (g.measureText(l + ch).width > max && !'、。）」！？ー'.includes(ch)) { const k = '（「『('.includes(l.slice(-1)) ? l.slice(-1) : ''; L.push(k ? l.slice(0, -1) : l); l = k + ch; } else l += ch; }
  if (l) L.push(l);
  if (L.length !== 2 || s.includes('\n')) return L;
  const cut = []; let p = 0; if (window.Intl?.Segmenter) for (const q of new Intl.Segmenter('ja', { granularity: 'word' }).segment(s)) { p = q.index; if (p) cut.push(p); } else for (p = 1; p < s.length; p++) cut.push(p);
  const best = cut.filter(i => !'（「『('.includes(s[i - 1]) && !'、。）」！？ー・≠'.includes(s[i]) && (!'はがをにでともへのばてる'.includes(s[i]) || '、。・！？'.includes(s[i - 1]))).map(i => { const a = g.measureText(s.slice(0, i)).width, b = g.measureText(s.slice(i)).width; return [i, Math.max(a, b) > max ? 1e9 : Math.abs(a - b) - ('、。・！？'.includes(s[i - 1]) ? max : 0) - (/[はがをにでとのも]/.test(s[i - 1]) ? max * .16 : 0)]; }).sort((a, b) => a[1] - b[1])[0];
  return best && best[1] < 1e8 ? [s.slice(0, best[0]), s.slice(best[0])] : L;
}
// 枠に入る大きさと行の分け方を決める。13px より小さくするより、行を分ける。結果は覚えておく
const LC = new Map();
function lay(s, max, mh, size, w = 700, min = 13, keep = .8) {
  s = String(s); const key = `${s}|${max | 0}|${mh | 0}|${size}|${w}`; let r = LC.get(key); if (r) return r; if (LC.size > 3000) LC.clear();
  font(size, w); const m = g.measureText(s).width || 1, one = Math.min(size, size * max / m);
  if (one >= Math.max(min, size * keep)) r = { z: one, L: [s] };
  for (let z = size; !r && z >= min; z -= .5) { const L = wrap(s, max, z, w); font(z, w); if (L.length * z * 1.22 <= mh + 2 && L.every(l => g.measureText(l).width <= max + .5)) r = { z, L }; }
  if (r && r.L.length > 1 && one >= min && [...r.L[r.L.length - 1]].length < 2) r = { z: one, L: [s] }; r ||= { z: Math.min(size, Math.max(one, 9)), L: [s] }; LC.set(key, r); return r;
}
// 大きな見出し。2行に収まる大きさを先に探し、1字だけの行を作らない
function big(s, max, size, min, w = 900) { for (let z = size; z >= min; z -= 1) { const L = wrap(s, max, z, w); if (L.length < 3) return { z, L }; } for (let z = size; z >= min; z -= 1) { const L = wrap(s, max, z, w); if ([...L[L.length - 1]].length > 2) return { z, L }; } return { z: min, L: wrap(s, max, min, w) }; }
function tl(s, x, y, size, o = {}) { const w = o.w || 700, q = lay(s, o.max, o.mh || size * 1.3, size, w, o.min, o.keep), lh = q.z * 1.24; q.L.forEach((l, i) => tx(l, x, y + (i - (q.L.length - 1) / 2) * lh, q.z, { al: o.al, c: o.c, w })); return q; }
function rr(x, y, w, h, r = 12) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function box(x, y, w, h, o = {}) { rr(x, y, w, h, o.r ?? 8); g.fillStyle = o.f || C.fill; g.fill(); g.lineWidth = o.lw || 1.8; g.strokeStyle = o.s || C.ink; g.stroke(); }
function line(a, b, c, d, k = 1, col = C.dim, lw = 2) { if (k <= 0) return; g.beginPath(); g.moveTo(a, b); g.lineTo(a + (c - a) * k, b + (d - b) * k); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }
// 丸みのある矢じり
function head(x, y, ang, col = C.dim, s = 8) { g.save(); g.translate(x, y); g.rotate(ang); g.beginPath(); g.moveTo(-1.5, 0); g.lineTo(-s, -s * .62); g.lineTo(-s, s * .62); g.closePath(); g.fillStyle = g.strokeStyle = col; g.lineWidth = s * .42; g.lineJoin = 'round'; g.fill(); g.stroke(); g.restore(); }
// 下から浮き上がり、少し行き過ぎて戻る。p は 0→1、b は強調の弾み
function rise(x, y, p, f, b = 1) { if (p <= 0) return; const k = p >= 1 ? 1 : pop(p), z = (.84 + .16 * k) * b; g.save(); g.globalAlpha *= cl(p * 2.6); g.translate(x, y + (1 - k) * 22); if (Math.abs(z - 1) > 1e-4) g.scale(z, z); f(); g.restore(); }
const bump = T => T > 0 && T < .5 ? 1 + .09 * Math.sin(Math.PI * cl(T / .5)) * (1 - T) : 1;
const vg = (y, h, f) => { const q = g.createLinearGradient(0, y, 0, y + h); f.forEach((c, i) => q.addColorStop(f.length === 3 ? [0, .32, 1][i] : i, c)); return q; };
const skin = k => k === 'm' ? { f: P.fm, rgb: P.rgb, tx: '#fff' } : KIND[k];
// やわらかい2段の影。大きさごとに一度だけ別の canvas に描いて使い回す
const SP = new Map(); let spx = 0;
function shade(x, y, w, h, r, rgb, al = 1, sw = w, sh = h) {
  sw = Math.round(sw); sh = Math.round(sh); if (sw < 2 || sh < 2) return; const M = 34, key = `${sw}|${sh}|${r}|${rgb}`; let c = SP.get(key);
  if (!c) {
    const S = sw * sh > 40000 ? 1 : 1.5, tone = rgb === P.sh; if (spx > 5e6) { SP.clear(); spx = 0; } c = document.createElement('canvas'); c.width = Math.ceil((sw + M * 2) * S); c.height = Math.ceil((sh + M * 2) * S); spx += c.width * c.height; const q = c.getContext('2d'); q.setTransform(S, 0, 0, S, M * S - 5000, M * S); q.shadowOffsetX = 5000; q.fillStyle = '#000';
    for (const [b, oy, a] of tone ? [[22, 9, .2], [4, 1.5, .15]] : [[24, 10, .46], [6, 2.5, .3]]) { q.shadowBlur = b * S; q.shadowOffsetY = oy * S; q.shadowColor = `rgba(${rgb},${a})`; q.beginPath(); q.roundRect(0, 0, sw, sh, r); q.fill(); } SP.set(key, c);
  }
  const a = g.globalAlpha; g.globalAlpha = a * al; const S = c.width / (sw + M * 2);
  if (Math.abs(h - sh) > 1.5) { const q = M + h / 2; g.drawImage(c, 0, 0, c.width, q * S, x - M, y - M, w + M * 2, q); g.drawImage(c, 0, c.height - q * S, c.width, q * S, x - M, y + h / 2, w + M * 2, q); }
  else if (Math.abs(w - sw) > 1.5) { const q = M + w / 2; g.drawImage(c, 0, 0, q * S, c.height, x - M, y - M, q, h + M * 2); g.drawImage(c, c.width - q * S, 0, q * S, c.height, x + w / 2, y - M, q, h + M * 2); }
  else g.drawImage(c, x - M, y - M, w + M * 2, h + M * 2); g.globalAlpha = a;
}
// 白いカード（k なし）と、色の濃淡のカード（k: m 主役 / a 注意 / r 不正解 / k 正解）
function card(x, y, w, h, o = {}) {
  const r = Math.min(o.r ?? 14, h / 2, w / 2), q = o.k && skin(o.k); shade(x, y, w, h, r, q ? q.rgb : P.sh, q ? .8 + .2 * Math.sin(now * 2.1) : 1, o.sw, o.sh); rr(x, y, w, h, r); g.fillStyle = q ? vg(y, h, q.f) : o.f ? vg(y, h, o.f) : vg(y, h, ['#ffffff', P.w]); g.fill();
  if (q) { g.save(); g.clip(); const s = (now * .22 + x * .003) % 1; if (s < .34) { const sx = x - 40 + (w + 80) * s / .34; g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(sx, y); g.lineTo(sx + 22, y); g.lineTo(sx + 4, y + h); g.lineTo(sx - 18, y + h); g.fill(); } g.restore(); }
  g.beginPath(); g.moveTo(x + r * .9, y + .9); g.lineTo(x + w - r * .9, y + .9); g.strokeStyle = q ? 'rgba(255,255,255,.55)' : '#fff'; g.lineWidth = 1.4; g.stroke();
}
function ring(x, y, w, h, r, q, rgb) { if (q <= 0 || q >= 1) return; const e = 16 * out(q); g.save(); g.globalAlpha *= (1 - q) * .75; rr(x - e, y - e, w + e * 2, h + e * 2, r + e); g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 1 + 4 * (1 - q); g.stroke(); g.restore(); }
// 強調できるカード。T は強調が始まってからの秒数。文字を白くする時だけ true を返す
function chip(w, h, T, o = {}) { const k = T > 0 ? cl(T / .25) : 0, e = o.on || 'm', r = o.r ?? 14; if (k < 1) card(-w / 2, -h / 2, w, h, { r, k: o.k, f: o.f }); if (k > 0) { g.save(); g.globalAlpha *= k; card(-w / 2, -h / 2, w, h, { r, k: e }); g.restore(); ring(-w / 2, -h / 2, w, h, r, T / .8, skin(e).rgb); } return k > .5; }
// 番号や印の丸バッジ
function badge(x, y, r, s, o = {}) { g.beginPath(); g.arc(x, y, r, 0, TAU); if (o.inv) g.fillStyle = '#fff'; else g.fillStyle = vg(y - r, r * 2, skin(o.k || 'm').f); g.fill(); if (s != null) tx(s, x, y + .8, r * 1.18, { w: 900, c: o.inv ? o.c || P.tx : skin(o.k || 'm').tx }); }
function tick(x, y, s, q, col, lw) { if (q <= 0) return; g.beginPath(); g.moveTo(x - s, y); const a = cl(q * 2), b = cl(q * 2 - 1); g.lineTo(x - s + s * .7 * a, y + s * .7 * a); if (b > 0) g.lineTo(x - s * .3 + s * 1.35 * b, y + s * .7 - s * 1.45 * b); g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
function halo(x, y, r, a = 1) { const q = g.createRadialGradient(x, y - r * .2, r * .1, x, y, r); q.addColorStop(0, `rgba(255,255,255,${.98 * a})`); q.addColorStop(.62, `rgba(${P.orb[0]},${.34 * a})`); q.addColorStop(1, `rgba(${P.orb[0]},${.16 * a})`); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = q; g.fill(); }
// 小さな飾り。輪・丸・十字がゆっくり浮く
function bits(x, y, r, k) { if (k <= 0) return; [[-1.02, -.42, 6, 0], [1.02, -.56, 8, 1], [1.14, .3, 5, 2], [-1.3, -.06, 6, 1], [-.84, -.84, 4, 2], [.8, -.9, 5, 0]].forEach(([a, b, s, m], i) => { const px = x + a * r * (.7 + .3 * k), py = y + b * r + Math.sin(now * 1.3 + i * 1.7) * 4; g.strokeStyle = g.fillStyle = i % 3 === 1 ? '#ffb13d' : `rgba(${P.rgb},.55)`; g.lineWidth = 3; g.beginPath(); if (m === 1) { g.arc(px, py, s * k, 0, TAU); g.stroke(); } else if (m === 2) { g.arc(px, py, s * k, 0, TAU); g.fill(); } else { g.moveTo(px - s * k, py); g.lineTo(px + s * k, py); g.moveTo(px, py - s * k); g.lineTo(px, py + s * k); g.stroke(); } }); }
// 3D の絵があればそれを、なければ今の線画を使う
// Art.who の大きさは頭の直径なので、絵の全高 h から直す。表情の絵がまだ無いときは、ある表情で代わりをする
const who = (f, x, y, h, t, talk) => { const A = window.Art, M = A?.map, R = M?.who?.robot, e = !R || R[f] ? f : R.normal ? 'normal' : Object.keys(R)[0]; if (e && A?.who?.(g, 'robot', e, x, y, M?.unit ? h * M.unit / M.h : h, t, talk)) return; const z = h / 92; g.save(); g.translate(x, y - 25 * z); g.scale(z, z); robot(g, t, talk); g.restore(); };
// 丸い台に入った案内役。胸から下は丸で切り、頭は丸の上にはみ出す
function guide(f, x, y, r, h, t, talk) { shade(x - r, y - r, r * 2, r * 2, r, P.sh); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = '#fff'; g.fill(); const q = r - Math.max(3, r * .05); g.beginPath(); g.arc(x, y, q, 0, TAU); g.fillStyle = vg(y - r, r * 2, [P.soft, P.mid[0], P.mid[1]]); g.fill(); g.save(); g.beginPath(); g.moveTo(x - h, y - h * 2); g.lineTo(x + h, y - h * 2); g.lineTo(x + h, y); g.lineTo(x + q, y); g.arc(x, y, q, 0, Math.PI); g.lineTo(x - h, y); g.closePath(); g.clip(); who(f, x, y + q + 1, h, t, talk); g.restore(); }
const prop = (n, x, y, s, t) => { if (window.Art?.prop?.(g, n, x, y, s, t)) return; const q = s * .68; card(x - q / 2, y - q / 2, q, q, { r: q * .2 }); g.save(); g.translate(x, y); const z = q / 122; g.scale(z, z); ico(n, t); g.restore(); };
function ico(n, t) { const b = C.box, q = g.createLinearGradient(0, -44, 0, 44); q.addColorStop(0, '#ffffff'); q.addColorStop(1, '#d6e4fb'); C.box = q; g.fillStyle = q; g.strokeStyle = C.ink; g.lineWidth = 2.8; g.lineCap = g.lineJoin = 'round'; (ICON[n] || ICON.search)(t); C.box = b; }

const ICON = {
  bug(t) { for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const q = Math.sin(t * 7 + i * 2 + s) * 4; g.beginPath(); g.moveTo(s * 20, -12 + i * 15); g.lineTo(s * 38, -20 + i * 17 + q); g.lineTo(s * 47, -10 + i * 19 + q); g.stroke(); } g.beginPath(); g.ellipse(0, 6, 26, 33, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -26); g.lineTo(0, 39); g.stroke(); g.beginPath(); g.arc(0, -34, 14, 0, TAU); g.fill(); g.stroke(); dot(-6, -36); dot(6, -36); },
  doc(t) { g.beginPath(); g.moveTo(-30, -42); g.lineTo(14, -42); g.lineTo(32, -24); g.lineTo(32, 42); g.lineTo(-30, 42); g.closePath(); g.fill(); g.stroke(); for (let i = 0; i < 4; i++) line(-18, -16 + i * 14, 20 - (i % 2) * 10, -16 + i * 14, out(t * 1.4 - i * .3), C.amber, 3); },
  people(t) { [[-26, 6, .8], [26, 6, .8], [0, 0, 1]].forEach(([x, y, s], i) => { g.save(); g.translate(x, y + Math.sin(t * 3 + i) * 2); g.scale(s, s); g.beginPath(); g.arc(0, 40, 26, Math.PI, 0); g.closePath(); g.fillStyle = C.box; g.fill(); g.stroke(); g.beginPath(); g.arc(0, -8, 15, 0, TAU); g.fill(); g.stroke(); g.restore(); }); },
  shield(t) { g.beginPath(); g.moveTo(0, -44); g.quadraticCurveTo(20, -30, 36, -30); g.quadraticCurveTo(38, 22, 0, 44); g.quadraticCurveTo(-38, 22, -36, -30); g.quadraticCurveTo(-20, -30, 0, -44); g.fill(); g.stroke(); const k = out(t * 1.6 - .5); g.save(); g.strokeStyle = C.mint; g.lineWidth = 6; g.beginPath(); g.moveTo(-15, 0); g.lineTo(-15 + 12 * cl(k * 2), 13 * cl(k * 2)); if (k > .5) g.lineTo(-3 + 21 * (k * 2 - 1), 13 - 28 * (k * 2 - 1)); g.stroke(); g.restore(); },
  gear(t) { g.save(); g.rotate(t * .8); g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? 40 : 30, b = .1; g.lineTo(Math.cos(a - b) * r, Math.sin(a - b) * r); g.lineTo(Math.cos(a + b) * r, Math.sin(a + b) * r); } g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.stroke(); g.restore(); },
  clock(t) { g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.fill(); g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(Math.cos(a) * 33, Math.sin(a) * 33, Math.cos(a) * 37, Math.sin(a) * 37, 1, C.ink, 2); } const a = t * 2.4 - 1.57; line(0, 0, Math.cos(a) * 28, Math.sin(a) * 28, 1, C.amber, 4); line(0, 0, Math.cos(a / 12) * 18, Math.sin(a / 12) * 18, 1, C.ink, 5); },
  money(t) { for (let i = 0; i < 4; i++) { const k = pop(t * 2 - i * .4); if (k > 0) { g.beginPath(); g.ellipse(0, 30 - i * 17 - (1 - k) * 30, 36, 13, 0, 0, TAU); g.fillStyle = '#7a5a12'; g.fill(); g.strokeStyle = C.amber; g.stroke(); } } tx('¥', 0, -22, 18, { c: C.amber, w: 800 }); },
  chart(t) { line(-40, -40, -40, 40, 1, C.ink, 3); line(-40, 40, 42, 40, 1, C.ink, 3); [22, 40, 30, 64].forEach((h, i) => { const k = out(t * 1.5 - i * .25) * h; g.fillStyle = i === 3 ? C.amber : C.dim; g.fillRect(-32 + i * 18, 38 - k, 12, k); }); },
  search(t) { g.save(); g.translate(Math.sin(t * 2) * 9, Math.cos(t * 2) * 5); g.beginPath(); g.arc(-6, -8, 28, 0, TAU); g.fill(); g.stroke(); line(15, 13, 38, 38, 1, C.amber, 9); g.beginPath(); g.arc(-6, -8, 19, 3.6, 4.8); g.stroke(); g.restore(); },
  flag(t) { line(-24, -42, -24, 44, 1, C.ink, 4); g.beginPath(); g.moveTo(-24, -40); for (let i = 0; i <= 10; i++) g.lineTo(-24 + i * 6.4, -40 + Math.sin(t * 5 + i * .6) * 4 * i / 10); for (let i = 10; i >= 0; i--) g.lineTo(-24 + i * 6.4, -2 + Math.sin(t * 5 + i * .6) * 4 * i / 10); g.closePath(); g.fillStyle = C.amber; g.fill(); },
  book(t) { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(s * 22, -40, s * 44, -28); g.lineTo(s * 44, 30); g.quadraticCurveTo(s * 22, 20, 0, 34); g.closePath(); g.fill(); g.stroke(); for (let i = 0; i < 3; i++) line(s * 9, -12 + i * 13, s * 35, -16 + i * 13, out(t * 1.4 - i * .3), C.amber, 2.5); } },
  alert(t) { const s = 1 + Math.sin(t * 6) * .03; g.scale(s, s); g.beginPath(); g.moveTo(0, -42); g.lineTo(44, 36); g.lineTo(-44, 36); g.closePath(); g.lineJoin = 'round'; g.fill(); g.strokeStyle = C.coral; g.stroke(); g.fillStyle = C.coral; g.fillRect(-4, -16, 8, 28); g.fillRect(-4, 19, 8, 8); },
  phone(t) { box(-22, -42, 44, 84, { f: C.box, r: 9, lw: 2.6 }); g.fillStyle = C.dim; g.globalAlpha *= .35; g.fillRect(-17, -31, 34, 56); g.globalAlpha /= .35; for (let i = 0; i < 3; i++) line(-11, -20 + i * 14, 11 - (i % 2) * 7, -20 + i * 14, out(t * 1.4 - i * .3), C.amber, 3); dot(0, 33, 3.4, C.ink); },
  pc(t) { box(-42, -36, 84, 56, { f: C.box, r: 6, lw: 2.6 }); g.beginPath(); g.moveTo(-54, 30); g.lineTo(54, 30); g.lineTo(44, 20); g.lineTo(-44, 20); g.closePath(); g.fillStyle = C.dim; g.fill(); g.stroke(); for (let i = 0; i < 3; i++) line(-31, -22 + i * 14, 24 - (i % 2) * 22, -22 + i * 14, out(t * 1.4 - i * .3), C.amber, 3); },
  calendar(t) { box(-36, -32, 72, 70, { f: C.box, r: 7, lw: 2.6 }); g.fillStyle = C.coral; g.fillRect(-35, -31, 70, 16); line(-18, -40, -18, -26, 1, C.ink, 4); line(18, -40, 18, -26, 1, C.ink, 4); for (let i = 0; i < 12; i++) { g.fillStyle = i === Math.floor(t * 2) % 12 ? C.amber : C.dim; g.fillRect(-27 + (i % 4) * 15, -7 + (i >> 2) * 14, 9, 9); } },
  box() { g.beginPath(); g.moveTo(0, -38); g.lineTo(38, -20); g.lineTo(38, 20); g.lineTo(0, 40); g.lineTo(-38, 20); g.lineTo(-38, -20); g.closePath(); g.fillStyle = '#d9a867'; g.fill(); g.stroke(); line(-38, -20, 0, -2, 1, C.ink, 2.4); line(38, -20, 0, -2, 1, C.ink, 2.4); line(0, -2, 0, 40, 1, C.ink, 2.4); line(-19, -29, 19, -11, 1, '#f6e3c5', 6); },
  card(t) { g.save(); g.rotate(-.12 + Math.sin(t * 2) * .02); box(-42, -27, 84, 54, { f: C.box, r: 8, lw: 2.6 }); g.fillStyle = C.ink; g.fillRect(-41, -15, 82, 11); g.fillStyle = C.amber; g.fillRect(-32, 5, 18, 12); line(0, 12, 30, 12, 1, C.dim, 4); g.restore(); },
  cart() { g.beginPath(); g.moveTo(-44, -30); g.lineTo(-30, -30); g.lineTo(-18, 14); g.lineTo(28, 14); g.lineTo(40, -18); g.lineTo(-26, -18); g.lineWidth = 4; g.stroke(); for (let i = 0; i < 3; i++) line(-14 + i * 15, -18, -9 + i * 13, 14, 1, C.dim, 2.4); dot(-12, 30, 7, C.amber); dot(22, 30, 7, C.amber); },
  car(t) { g.save(); g.translate(0, Math.sin(t * 9) * .8); g.beginPath(); g.moveTo(-46, 18); g.lineTo(-46, 0); g.lineTo(-30, -4); g.lineTo(-18, -26); g.lineTo(16, -26); g.lineTo(30, -4); g.lineTo(46, 2); g.lineTo(46, 18); g.closePath(); g.fillStyle = '#6fb3e8'; g.fill(); g.stroke(); g.fillStyle = C.box; g.fillRect(-15, -20, 13, 15); g.fillRect(3, -20, 13, 15); g.restore(); for (const x of [-25, 25]) { dot(x, 20, 10, C.ink); dot(x, 20, 4, '#fff'); } },
  train() { box(-34, -40, 68, 66, { f: '#7fc9a8', r: 12, lw: 2.6 }); g.fillStyle = C.box; g.fillRect(-26, -28, 23, 24); g.fillRect(3, -28, 23, 24); g.strokeRect(-26, -28, 23, 24); g.strokeRect(3, -28, 23, 24); dot(-20, 12, 5, C.amber); dot(20, 12, 5, C.amber); line(-22, 28, -34, 42, 1, C.ink, 4); line(22, 28, 34, 42, 1, C.ink, 4); },
  pill() { g.save(); g.rotate(-.6); box(-38, -15, 76, 30, { f: C.box, r: 15, lw: 2.6 }); rr(-38, -15, 38, 30, [15, 0, 0, 15]); g.fillStyle = C.coral; g.fill(); g.stroke(); g.restore(); },
  lock() { g.beginPath(); g.arc(0, -12, 18, Math.PI, 0); g.lineWidth = 6; g.stroke(); g.lineWidth = 2.6; box(-29, -12, 58, 46, { f: C.amber, r: 8, lw: 2.6 }); dot(0, 7, 5, C.ink); line(0, 8, 0, 20, 1, C.ink, 4); },
  mail(t) { g.save(); g.translate(0, Math.sin(t * 3) * 2); box(-42, -27, 84, 56, { f: C.box, r: 6, lw: 2.6 }); g.beginPath(); g.moveTo(-41, -25); g.lineTo(0, 8); g.lineTo(41, -25); g.stroke(); g.restore(); },
  check(t) { g.beginPath(); g.arc(0, 0, 36, 0, TAU); g.fillStyle = C.mint; g.fill(); g.stroke(); const k = out(t * 2); g.beginPath(); g.moveTo(-17, 1); g.lineTo(-17 + 13 * cl(k * 2), 1 + 13 * cl(k * 2)); if (k > .5) g.lineTo(-4 + 23 * (k * 2 - 1), 14 - 28 * (k * 2 - 1)); g.strokeStyle = '#fff'; g.lineWidth = 8; g.stroke(); },
  cross() { g.beginPath(); g.arc(0, 0, 36, 0, TAU); g.fillStyle = C.coral; g.fill(); g.stroke(); line(-14, -14, 14, 14, 1, '#fff', 8); line(14, -14, -14, 14, 1, '#fff', 8); },
  server(t) { for (let i = 0; i < 3; i++) { box(-34, -40 + i * 27, 68, 23, { f: C.box, r: 5, lw: 2.6 }); dot(-22, -28 + i * 27, 4, (t * 3 + i) % 3 < 1.5 ? C.mint : C.amber); line(-8, -28 + i * 27, 24, -28 + i * 27, 1, C.dim, 4); } },
  cloud(t) { g.save(); g.translate(Math.sin(t * 1.6) * 3, 0); g.beginPath(); g.arc(-20, 8, 18, Math.PI * .5, Math.PI * 1.5); g.arc(-4, -12, 22, Math.PI, Math.PI * 1.85); g.arc(24, 6, 20, Math.PI * 1.5, Math.PI * .5); g.closePath(); g.fillStyle = C.box; g.fill(); g.stroke(); g.restore(); },
  map(t) { g.beginPath(); g.moveTo(-42, -26); g.lineTo(-14, -36); g.lineTo(14, -26); g.lineTo(42, -36); g.lineTo(42, 26); g.lineTo(14, 36); g.lineTo(-14, 26); g.lineTo(-42, 36); g.closePath(); g.fillStyle = C.box; g.fill(); g.stroke(); line(-14, -36, -14, 26, 1, C.dim, 2); line(14, -26, 14, 36, 1, C.dim, 2); const y = -6 - Math.abs(Math.sin(t * 3)) * 5; g.beginPath(); g.moveTo(22, y + 22); g.quadraticCurveTo(8, y + 4, 22, y - 6); g.quadraticCurveTo(36, y + 4, 22, y + 22); g.fillStyle = C.coral; g.fill(); g.stroke(); },
  list(t) { box(-32, -40, 64, 80, { f: C.box, r: 7, lw: 2.6 }); g.fillStyle = C.dim; g.fillRect(-13, -46, 26, 11); for (let i = 0; i < 3; i++) { const k = out(t * 1.6 - i * .5), y = -20 + i * 21; g.strokeRect(-23, y - 6, 12, 12); if (k > .3) { g.save(); g.strokeStyle = C.mint; g.lineWidth = 4; g.beginPath(); g.moveTo(-22, y); g.lineTo(-17, y + 5); g.lineTo(-8, y - 8); g.stroke(); g.restore(); } line(-3, y, 23, y, 1, C.dim, 4); } },
  ticket() { g.save(); g.rotate(-.14); g.beginPath(); g.moveTo(-42, -23); g.lineTo(42, -23); g.lineTo(42, -8); g.arc(42, 0, 8, -Math.PI / 2, Math.PI / 2, true); g.lineTo(42, 23); g.lineTo(-42, 23); g.lineTo(-42, 8); g.arc(-42, 0, 8, Math.PI / 2, -Math.PI / 2, true); g.closePath(); g.fillStyle = C.amber; g.fill(); g.stroke(); g.setLineDash([4, 5]); line(15, -20, 15, 20, 1, C.ink, 2); g.setLineDash([]); line(-29, -6, 3, -6, 1, C.ink, 4); line(-29, 7, -6, 7, 1, C.ink, 4); g.restore(); },
  star(t) { g.save(); g.rotate(Math.sin(t * 2) * .08); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 18 : 41; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fillStyle = C.amber; g.fill(); g.stroke(); g.restore(); },
};
function dot(x, y, r = 3, c = C.amber) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); g.fillStyle = C.box; }

const V = {
  open(s, t) {
    const B = big(s.title, 326, 36, 28), L = B.L, n = L.length, y0 = 380 - 84 - n * 43, cy = y0 / 2 + 2, R = Math.min(88, cy - 12), k = pop(t * 2), q0 = out(t * 1.6 - .5);
    bits(180, cy, R * 1.18, k); rise(180, cy + 5, t * 2, () => guide('smile', 0, 0, R * .93, R * 1.98, now, false));
    L.forEach((l, i) => rise(180, y0 + 24 + i * 43, t * 2 - .3 - i * .2, () => tx(l, 0, 0, B.z, { w: 900, max: 340 })));
    const y = y0 + n * 43 + 14, w = 72 * q0; if (q0 > 0) { rr(180 - w / 2, y, w, 6, 3); g.fillStyle = KIND.a.f[1]; g.fill(); }
    rise(180, y + 34, t * 2 - .8, () => { const S = s.sub + (s.los > 1 ? `　学習目的 ${s.los}つ` : ''); font(16, 800); const sw = g.measureText(S).width + 34; card(-sw / 2, -17, sw, 34, { r: 17 }); tx(S, 0, 1, 16, { c: P.tx, w: 800 }); });
  },
  quiz(s, t, d, z, talk) {
    z ||= { ph: 1, sel: -1, left: 0 }; const Q = qa(s), ok0 = z.ph && z.sel === s.a, T = z.ph ? 9 : t;
    who(!z.ph ? 'think' : ok0 ? 'smile' : 'surprise', 58, Q.top + 12, Q.top + 9, now, talk); rise(180, Q.top + Q.h / 2, z.ph ? 1 : t * 2.6, () => card(-164, -Q.h / 2, 328, Q.h, { r: 16 }));
    
    rise(192, Q.top / 2 + 1, T * 3, () => { const S = z.ph ? '答え合わせ' : '確認クイズ', k = z.ph ? (ok0 ? 'k' : 'm') : 'm'; card(-62, -16, 124, 32, { r: 16, k }); tx(S, 0, 1, 16, { c: '#fff', w: 900 }); });
    Q.L.forEach((l, i) => rise(180, Q.top + 12 + 14 + i * 28, T * 2.4 - .2 - i * .15, () => tx(l, 0, 0, 20, { w: 800 })));
    s.o.forEach((o, i) => { const [x, y, w, h] = opt(s, i), ok = i === s.a, me = i === z.sel, good = z.ph && ok, bad = z.ph && me && !ok; g.save(); if (z.ph && !ok && !me) g.globalAlpha *= .62; rise(x + w / 2, y + h / 2, T * 2.2 - .7 - i * .3, () => {
      const on = chip(w, h, good ? Math.max(.001, t) : 0, { on: 'k', f: bad ? ['#fff3f3', '#ffe1e2'] : null }); if (bad) { rr(-w / 2, -h / 2, w, h, Math.min(14, h / 2)); g.strokeStyle = '#ff5a5f'; g.lineWidth = 2.4; g.stroke(); }
      tl(o, 14, 1, s.o.length < 3 ? 21 : 19, { max: w - 76, mh: h - 4, w: 800, c: on ? '#fff' : C.ink }); const bx = -w / 2 + 27, br = Math.min(15, h / 2 - 5); badge(bx, 0, br, good || bad ? null : i + 1, { inv: good, k: bad ? 'r' : 'm' }); if (good) tick(bx + .5, .5, br * .55, out(t * 2.4), '#0b8562', 4); if (bad) { const e = br * .36; line(bx - e, -e, bx + e, e, 1, '#fff', 3.6); line(bx + e, -e, bx - e, e, 1, '#fff', 3.6); } }, good ? bump(t) : 1); g.restore(); });
    if (!z.ph) { rise(180, 362, t * 2 - 1, () => tx('タップして答える', 0, 0, 14, { c: C.sub, w: 800 })); if (z.left < 1) { g.beginPath(); g.arc(328, Q.top / 2 + 1, 13, 0, TAU); g.strokeStyle = P.rail; g.lineWidth = 5; g.stroke(); g.beginPath(); g.arc(328, Q.top / 2 + 1, 13, -Math.PI / 2, -Math.PI / 2 + TAU * z.left); g.strokeStyle = C.amber; g.stroke(); } }
  },
  talk(s, t, d, z, talk) {
    const B = big(s.text, 322, 30, 24), L = B.L, n = L.length; font(B.z, 900); const z0 = n === 1 ? Math.min(40, B.z * 312 / g.measureText(L[0]).width) : B.z, lh = z0 * 1.38, cy = n > 2 ? 112 : 126, R = n > 2 ? 100 : 112, k = pop(t * 2), y0 = (cy + R + 372) / 2 - lh * (n - 1) / 2 + 1;
    g.save(); g.translate(204, cy); g.scale(k, k); halo(0, 0, R); g.restore(); bits(200, cy, R * 1.04, k);
    g.save(); g.beginPath(); g.moveTo(60, -20); g.lineTo(W, -20); g.lineTo(W, cy); g.lineTo(204 + R, cy); g.arc(204, cy, R, 0, Math.PI); g.lineTo(60, cy); g.clip(); rise(206, cy, t * 2.2 - .1, () => prop(s.icon, 0, Math.sin(now * 1.5) * 2.5, R * 2.02, t)); g.restore(); rise(56, cy + R * .5, t * 2.2 - .35, () => guide('normal', 0, 0, 41, 96, now, talk));
    L.forEach((l, i) => { const p = t * 2 - .5 - i * .25; if (i === n - 1) { font(z0, 900); const w = Math.min(336, g.measureText(l).width + 10), q = out(t * 1.5 - .9 - i * .2); if (q > 0) { rr(180 - w / 2, y0 + i * lh + z0 * .2, w * q, z0 * .42, 4); g.fillStyle = 'rgba(255,176,50,.5)'; g.fill(); } } rise(180, y0 + i * lh, p, () => tx(l, 0, 0, z0, { w: 900, max: 336 })); });
  },
  flow(s, t, d) {
    const n = s.items.length, bh = Math.min(72, 318 / n - 18), gap = Math.min(42, (346 - bh * n) / Math.max(1, n - 1)), y0 = 190 - (bh * n + gap * (n - 1)) / 2, st = Math.min(.8, d * .55 / n), T = t - n * st;
    s.items.forEach((it, i) => {
      const y = y0 + i * (bh + gap), hi = s.hi === i ? T : 0;
      if (i) { const q = out((t - i * st + .25) / .3), a = y - gap + 3, b = y - 4; if (q > 0) { line(180, a, 180, b - 7, q, P.a, 5); if (q > .9) head(180, b, Math.PI / 2, P.a, 11); } }
      rise(180, y + bh / 2, (t - i * st) / .42, () => { const on = chip(300, bh, hi, { r: 16 }); badge(-150 + bh * .5 + 2, 0, Math.min(17, bh * .33), i + 1, { inv: on }); tl(it, 20, 1, n < 5 ? 22 : 20, { max: 222, mh: bh - 8, c: on ? '#fff' : C.ink, w: 800 }); }, hi ? bump(hi) : 1);
    });
    if (T > .3 && n > 1) { const p = ((T - .3) / .9) % n, i = Math.floor(p), q = p - i; if (i < n - 1) { const y = y0 + i * (bh + gap) + bh + 3 + (gap - 9) * io(q); g.globalAlpha *= Math.sin(Math.PI * q); g.beginPath(); g.arc(180, y, 7, 0, TAU); g.fillStyle = `rgba(${P.rgb},.28)`; g.fill(); g.beginPath(); g.arc(180, y, 3.6, 0, TAU); g.fillStyle = '#fff'; g.fill(); } }
  },
  list(s, t, d) {
    const n = s.items.length, st = Math.min(.85, d * .6 / n), hh = Math.min(78, 300 / n), y0 = 66 + (300 - hh * n) / 2 * .7, q0 = out(t * 1.8);
    rise(180, 36, t * 2.2, () => { rr(-162, -14, 7, 28, 3.5); g.fillStyle = vg(-14, 28, P.fm); g.fill(); tx(s.head, -146, 1, 24, { al: 'left', w: 900, max: 306 }); });
    s.items.forEach((it, i) => rise(180, y0 + hh * (i + .5), (t - .3 - i * st) / .42, () => { const h = hh - 9, q = out((t - .6 - i * st) / .35), r = Math.min(14, h * .32); card(-162, -h / 2, 324, h, { r: 14 }); const bx = -162 + 12 + r; g.beginPath(); g.arc(bx, 0, r, 0, TAU); g.fillStyle = P.soft; g.fill(); if (q > 0) { g.save(); g.translate(bx, 0); g.scale(.5 + q * .5, .5 + q * .5); badge(0, 0, r, null, { k: 'm' }); g.restore(); tick(bx + .5, .5, r * .52, q, '#fff', 3.6); } tl(it, bx + r + 12, 1, n < 5 ? 21 : 19, { al: 'left', max: 324 - 24 - r * 2 - 14, mh: h - 6, w: 800 }); }));
  },
  table(s, t) {
    const R = s.rows.length, N = s.rows[0].length, FW = 340, x0 = 10, h = Math.min(R < 4 ? 80 : R < 5 ? 74 : 60, 344 / R), plus = N < 4 && R < 6 ? 3 : N < 4 || R < 5 ? 1 : 0, y0 = 190 - h * R / 2, st = .28, CW = cols(s.rows, FW), T = t - (R * st + .3); let H1 = 0; for (let i = 0; i < R; i++) H1 += h * out((t - i * st) / .3); if (H1 < 2) return;
    shade(x0, y0, FW, H1, 16, P.sh, cl(t * 4), FW, h * R); g.save(); rr(x0, y0, FW, H1, 16); g.fillStyle = '#fff'; g.fill(); g.clip();
    s.rows.forEach((r, i) => { const k = out((t - i * st) / .35); if (k <= 0) return; const y = y0 + i * h; if (!i) { g.fillStyle = vg(y, h, P.fm); g.fillRect(x0, y, FW, h); } else { g.fillStyle = i % 2 ? '#fff' : P.w; g.fillRect(x0, y, FW, h); g.fillStyle = P.soft; g.globalAlpha = (g.globalAlpha) * .75; g.fillRect(x0, y, CW[0], h); g.globalAlpha /= .75; g.fillStyle = `rgba(${P.rgb},.13)`; if (i > 1) g.fillRect(x0, y - .5, FW, 1); } });
    for (let j = 1, x = x0; j < N; j++) { x += CW[j - 1]; g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x - .5, y0 + 9, 1, h - 18); g.fillStyle = `rgba(${P.rgb},.09)`; g.fillRect(x - .5, y0 + h, 1, h * (R - 1)); } g.restore();
    s.rows.forEach((r, i) => { const p = (t - i * st) / .35; if (p <= 0) return; let x = x0; r.forEach((c, j) => { const w = CW[j], cx = x + w / 2, cy = y0 + i * h + h / 2; x += w; const hot = (s.hi || []).some(a => a[0] === i && a[1] === j), Q = hot ? T : 0; rise(cx, cy, p, () => { const on = Q > .12, cw = w - 7, ch = h - 7; if (Q > 0) { g.save(); g.globalAlpha *= cl(Q / .25); card(-cw / 2, -ch / 2, cw, ch, { r: 10, k: 'a' }); g.restore(); ring(-cw / 2, -ch / 2, cw, ch, 10, Q / .8, KIND.a.rgb); } tl(c, 0, 1, (i ? 17 : 15) + plus, { max: w - 12, mh: h - 8, w: i && j && !on ? 700 : 800, c: on ? KIND.a.tx : i ? C.ink : '#fff' }); }, Q > 0 ? bump(Q) : 1); }); });
  },
  line(s, t) {
    const x0 = 38, x1 = 322, y = 248, X = v => x0 + (v - s.min) / (s.max - s.min) * (x1 - x0), n = s.max - s.min, q0 = out(t * 1.6);
    rise(180, 40, t * 2.4, () => { const q = lay(s.label, 320, 34, 27, 900); tx(s.label, 0, 0, q.z, { w: 900 }); });
    rise(180, 222, t * 2.6, () => card(-170, -148, 340, 296, { r: 18 }));
    rr(x0 - 14, y - 6, (x1 - x0 + 28) * q0, 12, 6); g.fillStyle = P.rail; g.fill();
    if (s.range) { const k = out(t * 1.4 - .6), a = X(s.range[0]), b = X(s.range[1]); if (k > 0) { const w = Math.max(14, (b - a + 14) * k); shade(a - 7, y - 9, w, 18, 9, KIND.k.rgb, .5, b - a + 14, 18); rr(a - 7, y - 9, w, 18, 9); g.fillStyle = vg(y - 9, 18, ['#3ddba6', '#16b981']); g.fill(); } }
    const step = n <= 12 ? 1 : n <= 24 ? 2 : 5; for (let v = Math.ceil(s.min); v <= s.max; v++) { const bg = (v - s.min) % step === 0, a = out(t * 2 - .5); if (a <= 0) break; g.save(); g.globalAlpha *= a; line(X(v), y + 13, X(v), y + (bg ? 19 : 16), 1, '#9fb0cb', 2); if (bg) tx(v, X(v), y + 30, 13, { c: C.sub, w: 700 }); g.restore(); }
    const Z = pins(s, X);
    s.points.map((p, i) => i).sort((a, b) => s.points[a].x - s.points[b].x).forEach((j, i) => { const p = s.points[j], e = Z[i], x = X(p.x), T = (t - 1.4 - i * .55) / .42; if (T <= 0) return; const inn = !s.range || (p.x >= s.range[0] && p.x <= s.range[1]), k = inn ? s.range ? 'k' : 'm' : 'r', c = skin(k).f[1], ty = y - 62 - e.lv * 36; line(x, ty + 12, x, y - 8, out(T * 1.4), c, 3); g.beginPath(); g.arc(x, y, 9 * cl(pop(T), 0, 1.2), 0, TAU); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 4; g.strokeStyle = c; g.stroke();
      rise(x, ty, T, () => { card(e.x - x - e.w / 2, -15, e.w, 30, { r: 10, k }); g.beginPath(); g.moveTo(-6, 14); g.lineTo(6, 14); g.lineTo(0, 21); g.closePath(); g.fillStyle = skin(k).f[2]; g.fill(); tx(p.t, e.x - x, 1, 15, { c: '#fff', w: 800 }); }); rise(e.vx, y + 52 + e.vl * 19, T, () => tx(p.x, 0, 0, 18, { c, w: 900 })); ring(x - 9, y - 9, 18, 18, 9, (t - 1.5 - i * .55) / .8, skin(k).rgb); });
    if (s.range && t > 1 && /[≦≧≤≥＜＞<>以未超]/.test(s.label)) rise(cl(X((s.range[0] + s.range[1]) / 2), 46, 314), y + 98, (t - 1) * 2.4, () => { rr(-28, -13, 56, 26, 13); g.fillStyle = '#d9f6ea'; g.fill(); tx('有効', 0, 1, 15, { c: '#08704f', w: 800 }); });
  },
  state(s, t) {
    const fit = k => { const v = s.nodes.map(n => n[k]), a = Math.min(...v), b = Math.max(...v); return n => b - a > .2 ? (n[k] - a) / (b - a) : n[k]; }, fx = fit('x'), fy = fit('y'), Q = s.nodes.map(n => [52 + fx(n) * 256, 68 + fy(n) * 240]), E = s.edges, r = 33, step = 1.05, T = t - 1.4, cur = Math.floor(T / step);
    const geo = ([a, b]) => { const [ax, ay] = Q[a], [bx, by] = Q[b]; if (a === b) { const up = ay < 180 ? -1 : 1; return { loop: 1, x: ax, y: ay + up * 42, up, cx: ax, cy: ay + up * 66 }; } const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, two = E.filter(e => e[0] === b && e[1] === a).length || E.filter(e => e[0] === a && e[1] === b).length > 1, o = two ? 34 : 10; return { ax, ay, bx, by, cx: (ax + bx) / 2 - dy / L * o, cy: (ay + by) / 2 + dx / L * o }; };
    const pt = (q, u) => { if (q.loop) { const a = -Math.PI / 2 * -q.up + u * TAU; return [q.x + Math.cos(a) * 19, q.y + Math.sin(a) * 19]; } const v = 1 - u; return [v * v * q.ax + 2 * v * u * q.cx + u * u * q.bx, v * v * q.ay + 2 * v * u * q.cy + u * u * q.by]; }, lab = [];
    E.forEach((e, i) => { const k = out(t * 1.6 - .5 - i * .08); if (k <= 0) return; const q = geo(e), done = s.path.slice(0, Math.max(0, cur + 1)).includes(i) && T > 0, c = done ? P.a : '#a9b9d3', lw = done ? 5 : 3.4; g.save(); g.globalAlpha *= k; g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round';
      if (q.loop) { g.beginPath(); g.arc(q.x, q.y, 19, 0, TAU); g.stroke(); lab.push([e[2], q.x, q.y + q.up * 20, done, k]); } else { const L = Math.hypot(q.bx - q.ax, q.by - q.ay), u0 = r / L, u1 = 1 - (r + 5) / L, ue = u1 - 9 / L; g.beginPath(); for (let j = 0; j <= 20; j++) { const p = pt(q, u0 + (ue - u0) * j / 20); g.lineTo(p[0], p[1]); } g.stroke(); const p = pt(q, u1), p0 = pt(q, u1 - .05); head(p[0], p[1], Math.atan2(p[1] - p0[1], p[0] - p0[0]), c, done ? 13 : 11); if (done) for (let j = 0; j < 3; j++) { const p = pt(q, u0 + (ue - u0) * ((now * .35 + j / 3) % 1)); g.beginPath(); g.arc(p[0], p[1], 1.7, 0, TAU); g.fillStyle = 'rgba(255,255,255,.95)'; g.fill(); } const m = pt(q, .5); font(14, 800); const lw2 = g.measureText(e[2]).width + 14, flat = Math.abs(q.by - q.ay) < 40; lab.push([e[2], m[0], m[1] - (flat && L - r * 2 < lw2 + 42 ? 21 : 0), done, k]); } g.restore(); });
    const here0 = T > 0 && s.path.length ? E[s.path[Math.min(cur, s.path.length - 1)]] : null, fr = T > 0 ? cl((T - cur * step) / (step * .8)) : 0, here = here0 ? (cur >= s.path.length || fr >= 1 ? here0[1] : -1) : (s.path.length ? E[s.path[0]][0] : 0), since = T > 0 ? cur >= s.path.length ? T - s.path.length * step + step * .2 : T - cur * step - step * .8 : 9;
    s.nodes.forEach((n, i) => { const on = here === i; rise(Q[i][0], Q[i][1], t * 2.4 - i * .3, () => { shade(-r, -r, r * 2, r * 2, r, on ? P.rgb : P.sh, on ? .85 + .15 * Math.sin(now * 2.2) : 1); const e = g.createRadialGradient(-r * .35, -r * .5, r * .1, 0, 0, r * 1.15); (on ? [P.fm[0], P.fm[1], P.fm[2]] : ['#ffffff', P.w, P.mid[0]]).forEach((c, j) => e.addColorStop([0, .5, 1][j], c)); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = e; g.fill(); g.lineWidth = 2.4; g.strokeStyle = on ? 'rgba(255,255,255,.75)' : '#fff'; g.beginPath(); g.arc(0, 0, r - 1.4, 0, TAU); g.stroke(); if (on) ring(-r, -r, r * 2, r * 2, r, since / .8, P.rgb); tl(n.n, 0, 1, 17, { max: 57, mh: 44, keep: .95, w: 900, c: on ? '#fff' : C.ink }); }, on ? bump(since) : 1); });
    font(14, 800); const LB = lab.map(a => { const w = g.measureText(a[0]).width + 14; return [cl(a[1], w / 2 + 3, W - w / 2 - 3), a[2], w]; }); for (let u = 0; u < 8; u++) for (let i = 0; i < LB.length; i++) for (let j = 0; j < i; j++) { const A = LB[i], B = LB[j], dx = (A[2] + B[2]) / 2 + 3 - Math.abs(A[0] - B[0]), dy = 25 - Math.abs(A[1] - B[1]); if (dx > 0 && dy > 0) { const v = (A[1] < B[1] || A[1] === B[1] && i < j ? -1 : 1) * dy / 2; A[1] += v; B[1] -= v; } }
    lab.forEach(([l, , , done, k], i) => { g.save(); g.globalAlpha *= k; const [xx, y, w] = LB[i]; shade(xx - w / 2, y - 11, w, 22, 11, P.sh, .8); rr(xx - w / 2, y - 11, w, 22, 11); g.fillStyle = done ? vg(y - 11, 22, P.fm) : '#fff'; g.fill(); tx(l, xx, y + .8, 14, { c: done ? '#fff' : C.ink, w: 800 }); g.restore(); });
    if (here0 && cur < s.path.length && fr < 1) { const p = pt(geo(here0), out(fr)); g.beginPath(); g.arc(p[0], p[1], 13, 0, TAU); g.fillStyle = 'rgba(255,159,28,.3)'; g.fill(); g.beginPath(); g.arc(p[0], p[1], 8, 0, TAU); g.fillStyle = vg(p[1] - 8, 16, KIND.a.f); g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); }
    if (T > 0 && s.path.length > 1) { const S = `遷移 ${Math.min(cur + 1, s.path.length)} / ${s.path.length}`; tx(S, 350, 367, 14, { al: 'right', c: P.tx, w: 900 }); }
  },
  quad(s, t) {
    const k0 = out(t * 1.6), F = [['#f0eaff', '#dccfff'], ['#dfeaff', '#bfd5ff'], ['#eef3f8', '#d6e1ec'], ['#def7ec', '#b9ebd6']], T = t - 3; line(42, 346, 42, 346 - 322 * k0, 1, P.a, 5); line(42, 346, 42 + 302 * k0, 346, 1, P.a, 5); if (t > .6) { head(42, 14, -Math.PI / 2, P.a, 13); head(354, 346, 0, P.a, 13); }
    rise(198, 366, t * 2 - .6, () => tx(s.x + ' →', 0, 0, 15, { c: P.tx, w: 900 })); g.save(); g.globalAlpha *= out(t * 2 - .6); g.translate(20, 186); g.rotate(-Math.PI / 2); tx(s.y + ' →', 0, 0, 15, { c: P.tx, w: 900 }); g.restore();
    s.cells.forEach((c, i) => { const x = 53 + (i % 2) * 150, y = 26 + (i >> 1) * 157, hi = s.hi === i ? T : 0; rise(x + 71, y + 75, t * 1.7 - .6 - i * .8, () => { const on = chip(142, 149, hi, { r: 18, f: F[i] }); tl(c, 0, 0, 20, { max: 124, mh: 110, w: 900, c: on ? '#fff' : C.ink }); }, hi ? bump(hi) : 1); });
  },
  bars(s, t) {
    const n = s.bars.length, m = Math.max(...s.bars.map(b => b.n), /[%％]/.test(s.unit || '') ? 100 : 1), hh = Math.min(n < 4 ? 100 : 80, 336 / n), ph = hh * n + 22, y0 = 190 - ph / 2, few = n < 4;
    rise(180, 190, t * 2.6, () => card(-170, -ph / 2, 340, ph, { r: 18 }));
    s.bars.forEach((b, i) => { const a = t * .9 - .2 - i * .28, k = out(a), hi = s.hi === i, y = y0 + 11 + i * hh, bh = Math.min(few ? 30 : 22, hh * .36), by = y + hh * .5; if (a <= 0) return; g.save(); g.globalAlpha *= cl(a * 5); tx(b.t, 26, y + hh * .27, few ? 19 : 16, { al: 'left', c: C.ink, w: 800, max: 300 }); rr(26, by, 226, bh, bh / 2); g.fillStyle = P.soft; g.fill(); const w = Math.max(b.n ? bh : 0, 226 * b.n / m * k); if (w > 0) { if (hi) shade(26, by, w, bh, bh / 2, P.rgb, .6 + .2 * Math.sin(now * 2), 226 * b.n / m, bh); rr(26, by, w, bh, bh / 2); const q = g.createLinearGradient(26, 0, 26 + w, 0); q.addColorStop(0, hi ? P.fm[2] : P.mid[1]); q.addColorStop(1, hi ? P.fm[0] : P.mid[0]); g.fillStyle = q; g.fill(); g.beginPath(); g.moveTo(26 + bh / 2, by + 3); g.lineTo(26 + Math.max(bh / 2, w - bh / 2), by + 3); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; g.stroke(); }
      tx((Number.isInteger(b.n) ? Math.round(b.n * k) : (b.n * k).toFixed(1)) + (s.unit || ''), 338, by + bh / 2 + .5, few ? 23 : 20, { al: 'right', w: 900, c: hi ? P.tx : C.ink, max: 78 }); g.restore(); });
  },
  vs(s, t, d) {
    const mx = Math.max(s.a.items.length, s.b.items.length), hh = mx > 3 ? 70 : mx > 2 ? 86 : 104, ch = 62 + mx * hh, y0 = 190 - ch / 2; [['a', 8, 'm'], ['b', 185, 'a']].forEach(([k, x, c], q) => { const o = s[k], K = skin(c); rise(x + 83.5, 190, t * 2 - q * .5, () => { card(-83.5, -ch / 2, 167, ch, { r: 18 }); g.save(); rr(-83.5, -ch / 2, 167, ch, 18); g.clip(); g.fillStyle = vg(-ch / 2, 50, K.f); g.fillRect(-83.5, -ch / 2, 167, 50); g.restore(); tl(o.t, q ? 3 : -3, -ch / 2 + 26, 19, { c: K.tx, w: 900, max: 146, mh: 46 }); });
      o.items.forEach((it, i) => { const st = Math.min(.8, d * .6 / 8), y = y0 + 54 + hh * (i + .5); rise(x, y, (t - 1 - (i * 2 + q) * st) / .42, () => { if (i) { g.fillStyle = 'rgba(18,35,63,.09)'; g.fillRect(14, -hh / 2, 139, 1); } g.beginPath(); g.arc(17, 0, 4.5, 0, TAU); g.fillStyle = K.f[1]; g.fill(); tl(it, 29, 1, 17, { al: 'left', max: 130, mh: hh - 10, w: 800 }); }); }); });
    rise(180, y0 + 25, t * 2 - 1, () => { g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fillStyle = '#fff'; g.fill(); tx('VS', 0, .8, 13, { w: 900, c: C.ink }); });
  },
  calc(s, t, d) {
    const n = s.lines.length, st = Math.min(1.5, d * .8 / n), hh = Math.min(84, 316 / n), H1 = hh * n + 20, y0 = 190 - H1 / 2; if (n > 1) rise(180, 190, t * 2.6, () => card(-170, -H1 / 2, 340, H1, { r: 18 }));
    s.lines.forEach((l, i) => { const T = t - .2 - i * st; if (T <= 0) return; const last = i === n - 1, y = y0 + 10 + hh * (i + .5), cut = [...l].slice(0, Math.ceil(T * 26)).join(''), z = lay(l, 306, 30, last ? 26 : n < 4 ? 22 : 20, 900).z, e = T - l.length / 26 * .5; font(z, 900); const w = Math.min(306, g.measureText(l).width); if (last) { const bh = Math.min(56, hh - 8); rise(180, y, T / .42, () => { card(-160, -bh / 2, 320, bh, { r: 14, k: 'm' }); ring(-160, -bh / 2, 320, bh, 14, e / .8, P.rgb); }, bump(e)); } else if (i < n - 2) { g.fillStyle = 'rgba(18,35,63,.08)'; g.fillRect(28, y + hh / 2, 304 * out(T * 2), 1); }
      tx(cut, 180 - w / 2, y + 1, z, { al: 'left', w: last ? 900 : 800, c: last ? '#fff' : C.ink }); });
  },
  cycle(s, t) {
    const n = s.items.length, R = 118, pw = n > 5 ? 104 : 112, st = .5, cur = t > n * st + .3 ? Math.floor((t - n * st) / .9) % n : -1, since = (t - n * st) % .9, pd = (v, d) => { let u = .1; while (u < 1 && Math.abs(Math.cos(v + d * u) - Math.cos(v)) * R < pw / 2 + 5 && Math.abs(Math.sin(v + d * u) - Math.sin(v)) * R < 28) u += .02; return u; }; g.beginPath(); g.arc(180, 190, R, 0, TAU); g.strokeStyle = P.rail; g.globalAlpha *= out(t * 2); g.lineWidth = 15; g.stroke(); halo(180, 190, 62 * pop(t * 2), .9);
    g.save(); g.translate(180, 190); g.rotate(now * .5); for (let i = 0; i < 2; i++) { g.rotate(Math.PI); g.beginPath(); g.arc(0, 0, 26, .35, 2.5); g.strokeStyle = P.a; g.lineWidth = 7; g.stroke(); head(Math.cos(2.78) * 26, Math.sin(2.78) * 26, 2.78 + Math.PI / 2, P.a, 14); } g.restore();
    s.items.forEach((it, i) => { const a = -Math.PI / 2 + i / n * TAU, b = a + TAU / n, q = out((t - i * st - .2) / .4), pa = pd(a, 1), pb = pd(b, -1); if (q > 0 && b - a - pa - pb > .1) { const c = cur === i ? C.amber : P.a; g.beginPath(); g.arc(180, 190, R, a + pa, a + pa + Math.max(.01, b - a - pa - pb - .1) * q); g.strokeStyle = c; g.lineWidth = 9; g.stroke(); if (q > .97) head(180 + Math.cos(b - pb) * R, 190 + Math.sin(b - pb) * R, b - pb + Math.PI / 2 - .04, c, 17); } });
    s.items.forEach((it, i) => { const a = -Math.PI / 2 + i / n * TAU, hi = cur === i ? since : 0; rise(180 + Math.cos(a) * R, 190 + Math.sin(a) * R, (t - i * st) / .42, () => { const on = chip(pw, 46, hi, { r: 23 }); tl(it, 0, 1, 17, { max: pw - 12, mh: 42, w: 900, c: on ? '#fff' : C.ink }); }, hi ? bump(hi) : 1); });
  },
  tree(s, t) {
    const n = s.kids.length, hh = Math.min(104, 300 / n), y0 = 72 + (300 - hh * n) / 2, B = (x1, y1, x2, y2, q, c, w) => { if (q <= 0) return; g.beginPath(); const mx = (x1 + x2) / 2; for (let j = 0; j <= 14; j++) { const u = j / 14 * q, v = 1 - u; g.lineTo(v * v * v * x1 + 3 * v * v * u * mx + 3 * v * u * u * mx + u * u * u * x2, v * v * v * y1 + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y2); } g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
    font(20, 900); const rw = cl(g.measureText(s.root).width + 52, 170, 300), rx = 180 - rw / 2 + 6; s.kids.forEach((k, i) => { const y = y0 + hh * (i + .5), q = out(t * 1.4 - .3 - i * .6); if (q <= 0) return; g.beginPath(); for (let j = 0; j <= 18; j++) { const u = j / 18 * q, v = 1 - u; g.lineTo(v * v * v * rx + 3 * v * v * u * (4 - rx * .12) + 3 * v * u * u * 2 + u * u * u * 38, v * v * v * 34 + 3 * v * v * u * 36 + 3 * v * u * u * y + u * u * u * y); } g.strokeStyle = P.a; g.lineWidth = 4; g.stroke(); });
    rise(180, 34, t * 2.2, () => { const w = rw; card(-w / 2, -23, w, 46, { r: 23, k: 'm' }); tx(s.root, 0, 1, 20, { w: 900, c: '#fff', max: w - 30 }); });
    s.kids.forEach((k, i) => { const y = y0 + hh * (i + .5), ks = k.kids || [], p = t * 1.4 - .6 - i * .6, pitch = Math.min(36, (hh - 4) / Math.max(1, ks.length)), lh = Math.min(30, pitch - 4);
      ks.forEach((c, j) => { const b = t * 1.4 - 1.1 - i * .6 - j * .3, yy = y + (j - (ks.length - 1) / 2) * pitch; if (b <= 0) return; B(162, y, 188, yy, out(b), P.mid[1], 3); rise(268, yy, b, () => { rr(-82, -lh / 2, 164, lh, lh / 2); g.fillStyle = P.soft; g.fill(); g.beginPath(); g.arc(-70, 0, 3.6, 0, TAU); g.fillStyle = P.a; g.fill(); tl(c, -60, .8, 16, { al: 'left', max: 136, mh: lh, w: 700 }); }); });
      const w = ks.length ? 128 : 310, h = Math.min(52, hh - 12); rise(ks.length ? 100 : 191, y, p, () => { card(-w / 2, -h / 2, w, h, { r: 14 }); rr(-w / 2 + 7, -h / 2 + 10, 4.5, h - 20, 2.2); g.fillStyle = P.a; g.fill(); tl(k.t, 5, 1, ks.length ? 17 : 19, { w: 800, max: w - 28, mh: h - 6 }); }); });
  },
};
// 列の幅。均等で収まるなら均等、字が小さくなるなら中身に合わせて配る
const CC = new WeakMap();
function cols(R, full) {
  let r = CC.get(R); if (r) return r; const N = R[0].length, eq = full / N, M = R[0].map((_, j) => Math.max(...R.map((a, i) => { font(i ? 16 : 15, 800); return g.measureText(String(a[j])).width; })) + 16);
  if (Math.max(...M) * .88 <= eq) r = M.map(() => eq); else { const X = M.map(m => cl(m, 46, 130)), S = X.reduce((a, b) => a + b, 0); r = X.map(m => m * full / S); } CC.set(R, r); return r;
}
// 数直線の札の段と位置。重なるときだけ上の段、数字は下の段へずらす
const PC = new WeakMap();
function pins(s, X) {
  let r = PC.get(s); if (r) return r; const B = [], Q = [-99, -99]; r = [...s.points].sort((a, b) => a.x - b.x).map(p => { font(15, 800); const w = Math.max(40, g.measureText(p.t).width + 20), x = cl(X(p.x), 16 + w / 2, 344 - w / 2); let lv = 0; while (lv < 3 && B[lv] > x - w / 2 - 3) lv++; if (lv === 3) lv = B.indexOf(Math.min(...B)); B[lv] = x + w / 2; font(18, 900); const vw = g.measureText(p.x).width / 2 + 3, vx = X(p.x); const vl = Q[0] > vx - vw ? 1 : 0; Q[vl] = vx + vw; return { w, x, lv, vx, vl }; }); PC.set(s, r); return r;
}
const qa = s => { const L = wrap(s.q, 286, 20, 800), top = L.length > 2 || s.o.length > 3 ? 56 : 80, h = L.length * 28 + 24; return { L, top, h }; };
const opt = (s, i) => { const q = qa(s), y = q.top + q.h + 11, n = s.o.length, h = Math.min(n < 3 ? 78 : 62, (348 - y) / n - 8); return [20, y + i * (h + 8), 320, h]; };
function robot(c, t, talk, col = '#ffc145') {
  c.lineWidth = 3; c.strokeStyle = '#0b2442'; c.lineJoin = 'round';
  c.fillStyle = '#e6f0ff'; c.beginPath(); c.roundRect(-20, -6, 40, 30, 9); c.fill(); c.stroke();
  c.fillStyle = col; c.beginPath(); c.roundRect(-26, -48, 52, 42, 15); c.fill(); c.stroke();
  const bl = (t % 3.4) < .13 ? .12 : 1; c.fillStyle = '#0b2442'; c.beginPath(); c.arc(4, -28, 14, 0, TAU); c.fill(); c.fillStyle = '#7fe6c0'; c.beginPath(); c.ellipse(6, -28, 8, 8 * bl, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(9, -32, 2.4 * bl, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-8, -48); c.lineTo(-12, -60); c.stroke(); c.fillStyle = '#ff8a75'; c.beginPath(); c.arc(-12, -62, 4.5, 0, TAU); c.fill(); c.stroke();
  if (talk) { c.fillStyle = '#0b2442'; const h = 2 + Math.abs(Math.sin(t * 13)) * 5; c.fillRect(-12, -11 - h / 2, 14, h); }
}
// 地。淡い濃淡と細かい点は一度だけ描いておき、ぼけた光の丸を重ねて動かす
const BGC = {}, ORB = {}, BGL = {}; // 光の丸はゆっくりなので、重ね合わせは1秒に10回まで。同じ配色の図では使い回す
function back(t) {
  const c = BGC[P.id] ||= (() => { const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; const q = c.getContext('2d'); q.scale(2, 2); const e = q.createLinearGradient(0, 0, W * .55, H); P.bg.forEach((k, i) => e.addColorStop([0, .46, 1][i], k)); q.fillStyle = e; q.fillRect(0, 0, W, H); q.fillStyle = `rgba(${P.rgb},.13)`; for (let y = 9, j = 0; y < H; y += 18, j++) for (let x = j % 2 ? 18 : 9; x < W; x += 18) { q.beginPath(); q.arc(x, y, .9, 0, TAU); q.fill(); } return c; })(), B = BGL[P.id] ||= { c: Object.assign(document.createElement('canvas'), { width: W * 1.5, height: H * 1.5 }), at: -9 };
  if (Math.abs(t - B.at) < .1) { g.drawImage(B.c, 0, 0, W, H); return; } B.at = t; const q = B.c.getContext('2d'); q.setTransform(1.5, 0, 0, 1.5, 0, 0); q.drawImage(c, 0, 0, W, H);
  const O = ORB[P.id] ||= P.orb.map(k => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), e = q.createRadialGradient(64, 64, 0, 64, 64, 64); e.addColorStop(0, `rgba(${k},.4)`); e.addColorStop(.5, `rgba(${k},.19)`); e.addColorStop(1, `rgba(${k},0)`); q.fillStyle = e; q.fillRect(0, 0, 128, 128); return c; });
  [[40, 60, 300, .21, 0], [330, 150, 260, .17, 2], [120, 350, 320, .14, 4]].forEach(([x, y, r, v, a], i) => q.drawImage(O[i], x - r / 2 + Math.sin(t * v * 2 + a) * 34, y - r / 2 + Math.cos(t * v * 1.6 + a) * 26, r, r)); g.drawImage(B.c, 0, 0, W, H);
}
const Movie = {
  bg: '#12396b', V, robot, W, H,
  dur: s => s.v === 'open' ? 2.6 : Math.max(3.6, [...s.say].length / 6.4 + .7, s.v === 'state' ? 2.2 + s.path.length * 1.05 : 0, s.v === 'calc' ? s.lines.length * 1.3 : 0),
  hit(s, x, y) { return s.o.findIndex((_, i) => { const [a, b, w, h] = opt(s, i); return x >= a && x <= a + w && y >= b - 4 && y <= b + h + 4; }); },
  // 部品の線画を1つだけ描く
  icon(c, n, x, y, k, t) { const p = g; g = c; g.save(); g.translate(x, y); g.scale(k, k); ico(ICON[n] ? n : 'doc', t); g.restore(); g = p; },
  lines(c, s, max, size, w) { const p = g; g = c; const L = wrap(s, max, size, w); g = p; return L; }, FONT,
  // 画面に何個目の要素が出たか（効果音の合図）
  beats(s, t, d) { const n = (s.items || s.lines || s.bars || s.kids || s.points || s.path || []).length, f = (a, st) => cl(Math.floor((t - a) / st) + 1, 0, n); switch (s.v) { case 'list': return f(.3, Math.min(.85, d * .6 / n)); case 'flow': return f(0, Math.min(.8, d * .55 / n)); case 'calc': return f(.2, Math.min(1.5, d * .8 / n)); case 'bars': return f(.22, .31); case 'tree': return f(.43, .43); case 'cycle': return f(0, .5); case 'line': return f(1.4, .55); case 'state': return f(1.4, 1.05); case 'quad': return cl(Math.floor((t * 1.7 - .6) / .8) + 1, 0, 4); default: return 0; } },
  // 濃い地の方眼。題の画面と防衛戦の地に使う（動画の地は back）
  grid(c, w, h, bg, step = 20) { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.lineWidth = 1; for (let i = 0; i * step <= Math.max(w, h); i++) { c.strokeStyle = i % 5 ? 'rgba(190,220,255,.06)' : 'rgba(190,220,255,.14)'; c.beginPath(); if (i * step <= w) { c.moveTo(i * step + .5, 0); c.lineTo(i * step + .5, h); } if (i * step <= h) { c.moveTo(0, i * step + .5); c.lineTo(w, i * step + .5); } c.stroke(); } },
  draw(ctx, scene, t, d, talk, bg, fade, qz) {
    g = ctx; Movie.bg = bg; P = pal(bg); now = performance.now() / 1000; g.save(); g.lineCap = g.lineJoin = 'round'; back(now);
    // 場面の変わり目：色の帯が斜めに走り、その後ろに中身が現れる
    const sw = cl(t / .36), wipe = sw < 1 && !(qz && qz.ph), x = -70 + (W + 190) * io(sw), band = (a, b) => { g.beginPath(); g.moveTo(a + 46, 0); g.lineTo(b + 46, 0); g.lineTo(b - 46, H); g.lineTo(a - 46, H); g.closePath(); };
    g.save(); if (wipe) { band(-400, x); g.clip(); } g.globalAlpha = fade ? cl((d - t) / .22) : 1; (V[scene.v] || V.talk)(scene, t, d, qz, talk); g.restore();
    if (wipe && sw > 0) { band(x - 8, x + 46); g.fillStyle = P.a; g.globalAlpha = .9; g.fill(); band(x + 50, x + 64); g.fillStyle = C.amber; g.fill(); } g.restore();
  },
};
// 渡される地の色から配色を選ぶ。緑みが青みより強ければ緑の組
function pal(bg) { const m = /^#(..)(..)(..)/.exec(bg || ''); return m && parseInt(m[2], 16) + 8 > parseInt(m[3], 16) ? PAL.g : PAL.b; }
window.Movie = Movie;
})();
