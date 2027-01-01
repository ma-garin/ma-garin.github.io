// 解説動画。場面データを受け取り、設計図の上に線画で動かす。
(() => {
const TAU = Math.PI * 2, W = 360, H = 380;
const C = { ink: '#e6f0ff', dim: '#8fb0da', amber: '#ffc145', coral: '#ff8a75', mint: '#7fe6c0', fill: 'rgba(255,255,255,.07)', box: '#1c4a80' };
const FONT = '"Hiragino Sans","Noto Sans JP","Yu Gothic UI",system-ui,sans-serif';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const out = x => 1 - Math.pow(1 - cl(x), 3);
const pop = x => { x = cl(x); return x <= 0 ? 0 : 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2); };
let g;
const font = (s, w = 600) => { g.font = `${w} ${s}px ${FONT}`; };
function tx(s, x, y, size, o = {}) {
  s = String(s); let z = size; font(z, o.w || 600);
  const m = g.measureText(s).width; if (o.max && m > o.max) { z = Math.max(8, size * o.max / m); font(z, o.w || 600); }
  g.fillStyle = o.c || C.ink; g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y);
}
function wrap(s, max, size, w) {
  font(size, w); const L = []; let l = '';
  for (const ch of s) { if (ch === '\n') { L.push(l); l = ''; continue; } if (g.measureText(l + ch).width > max && !'、。）」！？ー'.includes(ch)) { L.push(l); l = ch; } else l += ch; }
  if (l) L.push(l);
  if (L.length !== 2 || s.includes('\n')) return L;
  const cut = []; let p = 0; if (window.Intl?.Segmenter) for (const q of new Intl.Segmenter('ja', { granularity: 'word' }).segment(s)) { p = q.index; if (p) cut.push(p); } else for (p = 1; p < s.length; p++) cut.push(p);
  const best = cut.filter(i => !'、。）」！？ー・≠'.includes(s[i]) && (!'はがをにでともへのばてる'.includes(s[i]) || '、。・！？'.includes(s[i - 1]))).map(i => { const a = g.measureText(s.slice(0, i)).width, b = g.measureText(s.slice(i)).width; return [i, Math.max(a, b) > max ? 1e9 : Math.abs(a - b) - ('、。・！？'.includes(s[i - 1]) ? max : 0) - (/[はがをにでとのも]/.test(s[i - 1]) ? max * .16 : 0)]; }).sort((a, b) => a[1] - b[1])[0];
  return best && best[1] < 1e8 ? [s.slice(0, best[0]), s.slice(best[0])] : L;
}
function rr(x, y, w, h, r = 8) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function box(x, y, w, h, o = {}) { rr(x, y, w, h, o.r ?? 8); g.fillStyle = o.f || C.fill; g.fill(); g.lineWidth = o.lw || 1.8; g.strokeStyle = o.s || C.ink; g.stroke(); }
function line(a, b, c, d, k = 1, col = C.dim, lw = 2) { g.beginPath(); g.moveTo(a, b); g.lineTo(a + (c - a) * k, b + (d - b) * k); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }
function head(x, y, ang, col = C.dim, s = 8) { g.save(); g.translate(x, y); g.rotate(ang); g.beginPath(); g.moveTo(0, 0); g.lineTo(-s, -s * .6); g.lineTo(-s, s * .6); g.closePath(); g.fillStyle = col; g.fill(); g.restore(); }
function at(x, y, k, f) { if (k <= 0) return; g.save(); g.globalAlpha *= cl(k); g.translate(x, y); g.scale(k, k); f(); g.restore(); }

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
    const k = out(t * 1.6), L = wrap(s.title, 300, 34, 800); g.save(); g.translate(180, 134 + Math.sin(t * 2.4) * 2); g.scale(1.7 * pop(t * 2.4), 1.7 * pop(t * 2.4)); robot(g, t, false); g.restore();
    L.forEach((l, i) => { const q = out(t * 2 - .3 - i * .2); g.save(); g.globalAlpha *= q; tx(l, 180, 226 + i * 44 + (1 - q) * 16, 34, { w: 800, max: 330 }); g.restore(); });
    const y = 226 + L.length * 44; line(180 - 120 * k, y - 8, 180 + 120 * k, y - 8, 1, C.amber, 4); g.save(); g.globalAlpha *= out(t * 2 - .8); tx(s.sub + (s.los > 1 ? `　学習目的 ${s.los}つ` : ''), 180, y + 20, 17, { c: C.dim, w: 700 }); g.restore();
  },
  quiz(s, t, d, z) {
    z ||= { ph: 1, sel: -1, left: 0 }; at(180, 26, pop(t * 3), () => { box(-62, -15, 124, 30, { f: C.amber, s: C.amber, r: 15 }); tx(z.ph ? '答え合わせ' : '確認クイズ', 0, 1, 15, { c: '#2a1c04', w: 800 }); });
    const L = wrap(s.q, 316, 21, 800), y0 = 70; L.forEach((l, i) => { g.save(); g.globalAlpha *= z.ph ? 1 : out(t * 2.4 - .2 - i * .15); tx(l, 180, y0 + i * 29, 21, { w: 800, max: 330 }); g.restore(); });
    s.o.forEach((o, i) => { const [x, y, w, h] = opt(s, i), ok = i === s.a, me = i === z.sel, k = z.ph ? 1 : pop(t * 2.2 - .7 - i * .3); at(x + w / 2, y + h / 2, k * (z.ph && ok ? 1 + Math.sin(cl(t * 2.4) * Math.PI) * .06 : 1), () => { if (z.ph && !ok) g.globalAlpha *= me ? .95 : .45; box(-w / 2, -h / 2, w, h, z.ph ? ok ? { f: C.mint, s: C.mint, r: 14 } : me ? { f: 'rgba(255,138,117,.28)', s: C.coral, r: 14 } : { r: 14 } : { f: C.box, r: 14 }); tx(o, 12, 1, 19, { max: w - 74, w: 800, c: z.ph && ok ? '#06301f' : C.ink }); g.beginPath(); g.arc(-w / 2 + 26, 0, 13, 0, TAU); g.fillStyle = z.ph && ok ? '#06301f' : C.amber; g.fill(); tx(z.ph && ok ? '○' : z.ph && me ? '×' : i + 1, -w / 2 + 26, 1, 15, { c: z.ph && ok ? C.mint : '#2a1c04', w: 800 }); }); });
    if (!z.ph) { g.save(); g.globalAlpha *= .85; tx('タップして答える', 180, 362, 14, { c: C.dim, w: 700 }); g.restore(); if (z.left < 1) { g.beginPath(); g.arc(332, 26, 12, -Math.PI / 2, -Math.PI / 2 + TAU * z.left); g.strokeStyle = C.amber; g.lineWidth = 5; g.stroke(); } }
  },
  talk(s, t) {
    at(180, 138, pop(t * 2.2), () => { g.scale(1.45, 1.45); g.fillStyle = C.box; g.strokeStyle = C.ink; g.lineWidth = 2.4; g.lineCap = 'round'; (ICON[s.icon] || ICON.search)(t); });
    const L = wrap(s.text, 310, 27, 800); L.forEach((l, i) => { const k = out(t * 2 - .5 - i * .25); g.save(); g.globalAlpha = k; tx(l, 180, 268 + i * 38 + (1 - k) * 14, 27, { w: 800, max: 330 }); g.restore(); });
  },
  flow(s, t, d) {
    const n = s.items.length, bh = Math.min(50, 300 / n - 14), gap = (330 - bh * n) / Math.max(1, n - 1), st = Math.min(.8, d * .55 / n);
    s.items.forEach((it, i) => {
      const y = 26 + i * (bh + gap), k = pop((t - i * st) / .4), hi = s.hi === i && t > n * st;
      if (i) { const q = out((t - i * st + .25) / .3); line(180, y - gap + 3, 180, y - 5, q, C.dim, 2.5); if (q > .95) head(180, y - 3, Math.PI / 2); }
      at(180, y + bh / 2, k, () => { box(-128, -bh / 2, 256, bh, hi ? { f: C.amber, s: C.amber } : {}); tx(it, 12, 1, 18, { max: 206, c: hi ? '#2a1c04' : C.ink, w: 700 }); g.beginPath(); g.arc(-108, 0, 11, 0, TAU); g.fillStyle = hi ? '#2a1c04' : C.amber; g.fill(); tx(i + 1, -108, 1, 13, { c: hi ? C.amber : '#2a1c04', w: 800 }); });
    });
    const T = t - n * st - .3; if (T > 0) { const p = (T / (n * .55)) % 1.25; const y = p * 330, o = y % (bh + gap); if (p < 1 && o > bh + 4 && o < bh + gap - 4) dot(180, 26 + y, 5, C.mint); }
  },
  list(s, t, d) {
    const n = s.items.length, st = Math.min(.85, d * .6 / n), hh = Math.min(60, 278 / n);
    tx(s.head, 24, 36, 21, { al: 'left', w: 800, c: C.amber, max: 312 }); line(24, 58, 336, 58, out(t * 1.6), C.amber, 2);
    s.items.forEach((it, i) => { const k = out((t - .3 - i * st) / .4), y = 88 + i * hh + (n < 5 ? 8 : 0); if (k <= 0) return; g.save(); g.globalAlpha = k; g.translate((1 - k) * 40, 0); rr(24, y - 10, 20, 20, 5); g.strokeStyle = C.ink; g.lineWidth = 2; g.stroke(); const q = out((t - .6 - i * st) / .35); g.beginPath(); g.moveTo(28, y); g.lineTo(28 + 5 * cl(q * 2), y + 5 * cl(q * 2)); if (q > .5) g.lineTo(33 + 14 * (q * 2 - 1), y + 5 - 17 * (q * 2 - 1)); g.strokeStyle = C.mint; g.lineWidth = 4; g.stroke(); tx(it, 58, y + 1, 18, { al: 'left', max: 284 }); g.restore(); });
  },
  table(s, t) {
    const R = s.rows.length, N = s.rows[0].length, w = 332 / N, h = Math.min(R < 5 ? 62 : 50, 320 / R), big = N < 4 && R < 6 ? 3 : 0, y0 = 190 - h * R / 2, st = .28;
    s.rows.forEach((r, i) => { const k = out((t - i * st) / .35); if (k <= 0) return; g.save(); g.globalAlpha = k; r.forEach((c, j) => { const x = 14 + j * w, y = y0 + i * h, hot = (s.hi || []).some(p => p[0] === i && p[1] === j) && t > R * st + .3; g.fillStyle = hot ? `rgba(255,193,69,${.9 + Math.sin(t * 5) * .1})` : i ? C.fill : 'rgba(255,255,255,.18)'; g.fillRect(x + 1, y + 1, w - 2, h - 2); tx(c, x + w / 2, y + h / 2 + 1, (i ? 16 : 14) + big, { max: w - 8, w: i && j ? 600 : 800, c: hot ? '#2a1c04' : C.ink }); }); g.restore(); });
  },
  line(s, t) {
    const x0 = 28, x1 = 332, y = 236, X = v => x0 + (v - s.min) / (s.max - s.min) * (x1 - x0), n = s.max - s.min;
    tx(s.label, 180, 56, 26, { w: 800, max: 320, c: C.amber });
    line(x0 - 12, y, x1 + 14, y, out(t * 1.6), C.ink, 3); if (t > .6) head(x1 + 18, y, 0, C.ink);
    if (s.range) { const k = out(t * 1.4 - .6), a = X(s.range[0]), b = X(s.range[1]); g.fillStyle = 'rgba(127,230,192,.28)'; g.fillRect(a - 3, y - 13, (b - a + 6) * k, 26); }
    const step = n <= 12 ? 1 : n <= 24 ? 2 : 5; for (let v = Math.ceil(s.min); v <= s.max; v++) { const big = (v - s.min) % step === 0; line(X(v), y - (big ? 7 : 4), X(v), y + (big ? 7 : 4), out(t * 2 - .5), C.ink, 1.5); if (big && t > .7) tx(v, X(v), y + 26, 12, { c: C.dim }); }
    const P = [...s.points].sort((a, b) => a.x - b.x); let last = -99, lv = 0;
    P.forEach((p, i) => { const x = X(p.x); lv = x - last < 46 ? (lv + 1) % 3 : 0; last = x; const k = pop((t - 1.4 - i * .55) / .4); if (k <= 0) return; const inn = !s.range || (p.x >= s.range[0] && p.x <= s.range[1]), c = inn ? C.mint : C.coral, ty = y - 58 - lv * 38; line(x, ty + 14, x, y - 9, k, c, 2); dot(x, y, 7 * k, c); at(x, ty, k, () => { font(14, 800); const w = Math.max(38, g.measureText(p.t).width + 16); rr(-w / 2, -14, w, 28, 7); g.fillStyle = c; g.fill(); tx(p.t, 0, 1, 14, { c: '#0b2442', w: 800 }); }); tx(p.x, x, y + 46, 15, { c, w: 800 }); });
    if (s.range && t > 1 && /[≦≧≤≥＜＞<>以未超]/.test(s.label)) { tx('有効', X((s.range[0] + s.range[1]) / 2), y + 74, 14, { c: C.mint }); }
  },
  state(s, t) {
    const fit = k => { const v = s.nodes.map(n => n[k]), a = Math.min(...v), b = Math.max(...v); return n => b - a > .2 ? (n[k] - a) / (b - a) : n[k]; }, fx = fit('x'), fy = fit('y'), P = s.nodes.map(n => [50 + fx(n) * 260, 66 + fy(n) * 244]), E = s.edges, r = 30, step = 1.05, T = t - 1.4, cur = Math.floor(T / step);
    const geo = ([a, b]) => { const [ax, ay] = P[a], [bx, by] = P[b]; if (a === b) { const up = ay < 180 ? -1 : 1; return { loop: 1, x: ax, y: ay + up * 40, up, cx: ax, cy: ay + up * 66 }; } const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, two = E.filter(e => e[0] === b && e[1] === a).length || E.filter(e => e[0] === a && e[1] === b).length > 1, o = two ? 32 : 10; return { ax, ay, bx, by, cx: (ax + bx) / 2 - dy / L * o, cy: (ay + by) / 2 + dx / L * o }; };
    const pt = (q, u) => { if (q.loop) { const a = -Math.PI / 2 * -q.up + u * TAU; return [q.x + Math.cos(a) * 19, q.y + Math.sin(a) * 19]; } const v = 1 - u; return [v * v * q.ax + 2 * v * u * q.cx + u * u * q.bx, v * v * q.ay + 2 * v * u * q.cy + u * u * q.by]; };
    E.forEach((e, i) => { const k = out(t * 1.6 - .5 - i * .08); if (k <= 0) return; const q = geo(e), done = s.path.slice(0, Math.max(0, cur + 1)).includes(i) && T > 0, c = done ? C.amber : C.dim; g.save(); g.globalAlpha = k; g.strokeStyle = c; g.lineWidth = done ? 3.4 : 2; if (q.loop) { g.beginPath(); g.arc(q.x, q.y, 19, 0, TAU); g.stroke(); tx(e[2], q.x, q.y + q.up * 30, 13, { c: done ? C.amber : C.ink, w: 700 }); } else { const L = Math.hypot(q.bx - q.ax, q.by - q.ay), u0 = r / L, u1 = 1 - (r + 3) / L; g.beginPath(); for (let j = 0; j <= 20; j++) { const p = pt(q, u0 + (u1 - u0) * j / 20); g.lineTo(p[0], p[1]); } g.stroke(); const p = pt(q, u1), p0 = pt(q, u1 - .06); head(p[0], p[1], Math.atan2(p[1] - p0[1], p[0] - p0[0]), c, 10); const m = pt(q, .5); font(13, 700); const w = g.measureText(e[2]).width + 8; g.fillStyle = Movie.bg; g.fillRect(m[0] - w / 2, m[1] - 9, w, 18); tx(e[2], m[0], m[1] + 1, 13, { c: done ? C.amber : C.ink, w: 700 }); } g.restore(); });
    const now = T > 0 && s.path.length ? E[s.path[Math.min(cur, s.path.length - 1)]] : null, fr = T > 0 ? cl((T - cur * step) / (step * .8)) : 0, here = now ? (cur >= s.path.length || fr >= 1 ? now[1] : -1) : (s.path.length ? E[s.path[0]][0] : 0);
    s.nodes.forEach((n, i) => at(P[i][0], P[i][1], pop(t * 2.4 - i * .3), () => { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = here === i ? C.amber : C.box; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 2.4; g.stroke(); tx(n.n, 0, 1, 14, { max: 52, w: 800, c: here === i ? '#2a1c04' : C.ink }); }));
    if (now && cur < s.path.length && fr < 1) { const p = pt(geo(now), out(fr)); dot(p[0], p[1], 9, C.mint); }
    if (T > 0 && s.path.length > 1) tx(`遷移 ${Math.min(cur + 1, s.path.length)} / ${s.path.length}`, 346, 366, 14, { al: 'right', c: C.amber, w: 800 });
  },
  quad(s, t) {
    line(44, 346, 44, 26, out(t * 1.6), C.ink, 3); line(44, 346, 346, 346, out(t * 1.6), C.ink, 3); if (t > .6) { head(44, 20, -Math.PI / 2, C.ink); head(352, 346, 0, C.ink); }
    tx(s.x + ' →', 198, 366, 14, { c: C.amber, w: 800 }); g.save(); g.translate(20, 186); g.rotate(-Math.PI / 2); tx(s.y + ' →', 0, 0, 14, { c: C.amber, w: 800 }); g.restore();
    s.cells.forEach((c, i) => { const x = 52 + (i % 2) * 148, y = 30 + (i >> 1) * 156, hi = s.hi === i && t > 3; at(x + 70, y + 74, pop(t * 1.7 - .6 - i * .8), () => { box(-68, -70, 136, 140, hi ? { f: C.amber, s: C.amber } : {}); tx(c, 0, 0, 18, { max: 124, w: 800, c: hi ? '#2a1c04' : C.ink }); }); });
  },
  bars(s, t) {
    const n = s.bars.length, m = Math.max(...s.bars.map(b => b.n), /[%％]/.test(s.unit || '') ? 100 : 1), hh = Math.min(62, 330 / n);
    s.bars.forEach((b, i) => { const y = 28 + i * hh + (330 - hh * n) / 2, k = out(t * .9 - .2 - i * .28), hi = s.hi === i; if (t * .9 - .2 - i * .28 <= 0) return; tx(b.t, 20, y + 6, 14, { al: 'left', c: hi ? C.amber : C.ink }); g.fillStyle = C.fill; g.fillRect(20, y + 17, 250, hh * .42); g.fillStyle = hi ? C.amber : C.dim; g.fillRect(20, y + 17, 250 * b.n / m * k, hh * .42); tx((Number.isInteger(b.n) ? Math.round(b.n * k) : (b.n * k).toFixed(1)) + (s.unit || ''), 344, y + 17 + hh * .21, 17, { al: 'right', w: 800, c: hi ? C.amber : C.ink, max: 68 }); });
  },
  vs(s, t, d) {
    const mx = Math.max(s.a.items.length, s.b.items.length), hh = mx > 3 ? 64 : 74, ch = 58 + mx * hh, y0 = 190 - ch / 2; [['a', 10, C.mint], ['b', 185, C.amber]].forEach(([k, x, c], q) => { const o = s[k], p = pop(t * 2 - q * .5); at(x + 82, 190, p, () => { box(-82, -ch / 2, 164, ch, { s: c, r: 12 }); rr(-82, -ch / 2, 164, 46, 12); g.fillStyle = c; g.fill(); tx(o.t, 0, -ch / 2 + 24, 18, { c: '#0b2442', w: 800, max: 150 }); }); o.items.forEach((it, i) => { const st = Math.min(.8, d * .6 / 8), a = out((t - 1 - (i * 2 + q) * st) / .4); if (a <= 0) return; g.save(); g.globalAlpha = a; const L = wrap(it, 140, 16, 600); L.forEach((l, j) => tx(l, x + 14, y0 + 54 + hh / 2 + i * hh + j * 21 - (L.length - 1) * 10 + (1 - a) * 10, 16, { al: 'left', max: 144 })); g.restore(); if (i) { g.save(); g.globalAlpha = a * .35; line(x + 12, y0 + 54 + i * hh, x + 152, y0 + 54 + i * hh, 1, c, 1); g.restore(); } }); });
  },
  calc(s, t, d) {
    const n = s.lines.length, st = Math.min(1.5, d * .8 / n), hh = Math.min(70, 320 / n);
    s.lines.forEach((l, i) => { const T = t - .2 - i * st; if (T <= 0) return; const lastL = i === n - 1, y = 190 - hh * (n - 1) / 2 + i * hh, cut = [...l].slice(0, Math.ceil(T * 26)).join(''); let z = lastL ? 25 : 20; font(z, 800); const m = g.measureText(l).width; if (m > 326) z *= 326 / m; font(z, 800); const w = g.measureText(l).width; tx(cut, 180 - w / 2, y, z, { al: 'left', w: 800, c: lastL ? C.amber : C.ink }); if (lastL && T > l.length / 26) line(180 - w / 2, y + 21, 180 + w / 2, y + 21, out(T - l.length / 26), C.amber, 3); });
  },
  cycle(s, t) {
    const n = s.items.length, R = 118, st = .5, now = t > n * st + .3 ? Math.floor((t - n * st) / .9) % n : -1;
    s.items.forEach((it, i) => { const a = -Math.PI / 2 + i / n * TAU, b = a + TAU / n, k = pop((t - i * st) / .4), q = out((t - i * st - .2) / .4), pd = v => .25 + .3 * Math.abs(Math.sin(v)), pa = pd(a), pad = pd(b); if (q > 0) { g.beginPath(); g.arc(180, 190, R, a + pa, a + pa + (b - a - pa - pad) * q); g.strokeStyle = now === i ? C.amber : C.dim; g.lineWidth = 3; g.stroke(); if (q > .97) head(180 + Math.cos(b - pad) * R, 190 + Math.sin(b - pad) * R, b - pad + Math.PI / 2, now === i ? C.amber : C.dim, 11); } at(180 + Math.cos(a) * R, 190 + Math.sin(a) * R, k, () => { box(-52, -21, 104, 42, now === i ? { f: C.amber, s: C.amber, r: 21 } : { f: C.box, r: 21 }); tx(it, 0, 1, 16, { max: 92, w: 800, c: now === i ? '#2a1c04' : C.ink }); }); });
  },
  tree(s, t) {
    const n = s.kids.length, hh = 292 / n; at(180, 32, pop(t * 2.2), () => { box(-100, -20, 200, 40, { f: C.amber, s: C.amber }); tx(s.root, 0, 1, 18, { w: 800, c: '#2a1c04', max: 186 }); });
    line(80, 32, 24, 32, out(t * 2.4 - .5), C.dim, 2.5); line(24, 32, 24, 72 + hh * (n - .5), out(t * .9 - .3), C.dim, 2.5);
    s.kids.forEach((k, i) => { const y = 72 + hh * (i + .5), a = pop(t * 1.4 - .6 - i * .6); line(24, y, 42, y, out(t * 1.4 - .4 - i * .6), C.dim, 2.5); const ks = k.kids || []; at(ks.length ? 98 : 180, y, a, () => { const w = ks.length ? 112 : 270; box(-w / 2, -20, w, 40, { f: C.box }); tx(k.t, 0, 1, 16, { w: 800, max: w - 12 }); }); ks.forEach((c, j) => { const b = out(t * 1.4 - 1.1 - i * .6 - j * .3), yy = y + (j - (ks.length - 1) / 2) * Math.min(28, hh / Math.max(1, ks.length)); if (b <= 0) return; line(154, y, 178, yy, b, C.dim, 1.6); g.save(); g.globalAlpha = b; tx(c, 184, yy + 1, 15, { al: 'left', max: 164 }); g.restore(); }); });
  },
};
const opt = (s, i) => { font(21, 800); const y = 70 + wrap(s.q, 316, 21, 800).length * 29 + 14, h = Math.min(66, (338 - y) / s.o.length - 10); return [28, y + i * (h + 10), 304, h]; };
function mascot(t, talk) { // 案内役の検査ロボ
  g.save(); g.translate(28, 366 + Math.sin(t * 2.4) * 1.5); g.scale(.5, .5); robot(g, t, talk); g.restore();
}
function robot(c, t, talk, col = '#ffc145') {
  c.lineWidth = 3; c.strokeStyle = '#0b2442'; c.lineJoin = 'round';
  c.fillStyle = '#e6f0ff'; c.beginPath(); c.roundRect(-20, -6, 40, 30, 9); c.fill(); c.stroke();
  c.fillStyle = col; c.beginPath(); c.roundRect(-26, -48, 52, 42, 15); c.fill(); c.stroke();
  const bl = (t % 3.4) < .13 ? .12 : 1; c.fillStyle = '#0b2442'; c.beginPath(); c.arc(4, -28, 14, 0, TAU); c.fill(); c.fillStyle = '#7fe6c0'; c.beginPath(); c.ellipse(6, -28, 8, 8 * bl, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(9, -32, 2.4 * bl, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-8, -48); c.lineTo(-12, -60); c.stroke(); c.fillStyle = '#ff8a75'; c.beginPath(); c.arc(-12, -62, 4.5, 0, TAU); c.fill(); c.stroke();
  if (talk) { c.fillStyle = '#0b2442'; const h = 2 + Math.abs(Math.sin(t * 13)) * 5; c.fillRect(-12, -11 - h / 2, 14, h); }
}
const Movie = {
  bg: '#12396b', V, robot, W, H,
  dur: s => s.v === 'open' ? 2.6 : Math.max(3.6, [...s.say].length / 6.4 + .7, s.v === 'state' ? 2.2 + s.path.length * 1.05 : 0, s.v === 'calc' ? s.lines.length * 1.3 : 0),
  hit(s, x, y) { return s.o.findIndex((_, i) => { const [a, b, w, h] = opt(s, i); return x >= a && x <= a + w && y >= b - 4 && y <= b + h + 4; }); },
  // 明るい紙の上にも描けるように、色を差し替えて部品だけを描く
  icon(c, n, x, y, k, t) { const o = { ...C }, p = g; g = c; Object.assign(C, { ink: '#10233f', dim: '#8aa0bd', box: '#ffffff', amber: '#f4ac24', mint: '#23a377', coral: '#e0634a', fill: 'rgba(16,35,63,.06)' }); g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = C.box; g.strokeStyle = C.ink; g.lineWidth = 2.6; g.lineCap = g.lineJoin = 'round'; (ICON[n] || ICON.doc)(t); g.restore(); Object.assign(C, o); g = p; },
  lines(c, s, max, size, w) { const p = g; g = c; const L = wrap(s, max, size, w); g = p; return L; }, FONT,
  // 画面に何個目の要素が出たか（効果音の合図）
  beats(s, t, d) { const n = (s.items || s.lines || s.bars || s.kids || s.points || s.path || []).length, f = (a, st) => cl(Math.floor((t - a) / st) + 1, 0, n); switch (s.v) { case 'list': return f(.3, Math.min(.85, d * .6 / n)); case 'flow': return f(0, Math.min(.8, d * .55 / n)); case 'calc': return f(.2, Math.min(1.5, d * .8 / n)); case 'bars': return f(.22, .31); case 'tree': return f(.43, .43); case 'cycle': return f(0, .5); case 'line': return f(1.4, .55); case 'state': return f(1.4, 1.05); case 'quad': return cl(Math.floor((t * 1.7 - .6) / .8) + 1, 0, 4); default: return 0; } },
  grid(c, w, h, bg, step = 20) { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.lineWidth = 1; for (let i = 0; i * step <= Math.max(w, h); i++) { c.strokeStyle = i % 5 ? 'rgba(190,220,255,.06)' : 'rgba(190,220,255,.14)'; c.beginPath(); if (i * step <= w) { c.moveTo(i * step + .5, 0); c.lineTo(i * step + .5, h); } if (i * step <= h) { c.moveTo(0, i * step + .5); c.lineTo(w, i * step + .5); } c.stroke(); } },
  draw(ctx, scene, t, d, talk, bg, fade, qz) {
    g = ctx; Movie.bg = bg; C.box = bg === '#12396b' ? '#1c4a80' : '#1a676b'; const dr = (performance.now() / 1000 * 5) % 20; g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.translate(dr - 20, dr - 20); Movie.grid(g, W + 40, H + 40, bg); g.restore(); g.lineCap = 'round'; const sw = cl(t / .32), wipe = sw < 1 && !(qz && qz.ph); g.save(); if (wipe) { g.beginPath(); g.rect(0, 0, W * out(sw), H); g.clip(); }
    g.globalAlpha = fade ? cl((d - t) / .22) : 1; (V[scene.v] || V.talk)(scene, t, d, qz); g.restore(); if (wipe) { const x = W * out(sw); g.fillStyle = 'rgba(127,230,192,.28)'; g.fillRect(x - 26, 0, 26, H); g.fillStyle = '#7fe6c0'; g.fillRect(x - 2, 0, 3, H); }
    if (scene.v === 'talk' || scene.v === 'quiz') mascot(performance.now() / 1000, talk);
  },
};
window.Movie = Movie;
})();
