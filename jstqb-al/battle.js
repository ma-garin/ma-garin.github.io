// 絵の部品：バグ（4種の体）、防衛戦の場、バグ狩りの装置
(() => {
const TAU = Math.PI * 2, INK = '#0b2442', FONT = '"Hiragino Sans","Noto Sans JP",sans-serif';
const PAL = [['#ff8a75', '#c4462f'], ['#ffc145', '#b97a0c'], ['#c79bff', '#7a48c2'], ['#7fe6c0', '#2f9c78'], ['#8ec9ff', '#2f7cc4'], ['#ff9ecb', '#c4437f'], ['#c9e265', '#7d9420']];
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), out = x => 1 - Math.pow(1 - cl(x), 3);
function rnd(seed) { let a = seed * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const limb = (c, col, f) => { for (const [w, s] of [[7.4, INK], [3.2, col]]) { c.lineWidth = w; c.strokeStyle = s; f(); } c.lineWidth = 3.4; c.strokeStyle = INK; };
const oval = (c, x, y, a, b, f) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fillStyle = f; c.fill(); c.stroke(); };
function face(c, dx, y, r, o, t) {
  const bl = !o.dead && (t % 3.7) > 3.58;
  for (const s of [-1, 1]) { c.lineWidth = 2.6; oval(c, s * dx, y, r, bl ? 1.4 : r, '#fff'); if (bl) continue; c.beginPath(); if (o.dead) { const k = r * .5; c.moveTo(s * dx - k, y - k); c.lineTo(s * dx + k, y + k); c.moveTo(s * dx + k, y - k); c.lineTo(s * dx - k, y + k); c.stroke(); } else { c.arc(s * dx - r * .3, y + 1, r * .46, 0, TAU); c.fillStyle = INK; c.fill(); c.lineWidth = 3; c.beginPath(); c.moveTo(s * (dx - r), y - r - 1); c.lineTo(s * (dx + r * .9), y - r - (o.boss ? 6 : 3.4)); c.stroke(); } }
  c.lineWidth = 2.8; c.beginPath(); const m = y + r + 5; if (o.dead) c.arc(0, m + 4, 4.5, Math.PI, 0); else { c.moveTo(-7, m); c.lineTo(-3.5, m + 3); c.lineTo(0, m); c.lineTo(3.5, m + 3); c.lineTo(7, m); } c.stroke();
}
const BODY = {
  beetle(c, t, a, b, r, o) { const w = 30 + r() * 12, h = 26 + r() * 9, legs = 3 + (r() * 2 | 0), horn = r() * 4 | 0, sp = r() * 4 | 0;
    limb(c, a, () => { for (let i = 0; i < legs; i++) for (const s of [-1, 1]) { const x = s * w * .55, y = 6 + i * 8, q = o.dead ? -8 : Math.sin(t * 8 + i * 1.7 + s) * 3.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * 18, y - 8 + q); c.lineTo(x + s * 26, y + 12 + q); c.stroke(); } for (const s of [-1, 1]) { c.beginPath(); if (horn === 0) { c.moveTo(s * 9, -h + 1); c.quadraticCurveTo(s * 14, -h - 20, s * 26, -h - 17); } else if (horn === 1) { c.moveTo(s * 8, -h + 1); c.lineTo(s * 15, -h - 17); c.lineTo(s * 8, -h - 26); } else if (horn === 2) { c.moveTo(s * 12, -h + 2); c.lineTo(s * 20, -h - 13); c.moveTo(s * 16, -h - 5); c.lineTo(s * 26, -h - 5); } else { c.moveTo(0, -h); c.quadraticCurveTo(s * 5, -h - 14, s * 14, -h - 24); } c.stroke(); } });
    c.fillStyle = b; c.beginPath(); c.ellipse(0, 0, w + 4, h + 4, 0, Math.PI, 0); c.lineTo(w, 20); c.quadraticCurveTo(0, 34, -w, 20); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = a; c.beginPath(); c.ellipse(0, -4, w - 3, h - 3, 0, Math.PI, 0); c.lineTo(w - 6, 6); c.quadraticCurveTo(0, 14, -w + 6, 6); c.closePath(); c.fill(); c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -h - 1); c.lineTo(0, 8); c.stroke();
    c.fillStyle = b; for (let i = 0; i < sp; i++) for (const s of [-1, 1]) { c.beginPath(); c.arc(s * (9 + i * 6), -h * .55 + i * 8, 4.4 - i * .7, 0, TAU); c.fill(); } face(c, 12, 9, 6 + r() * 4, o, t); return h; },
  spider(c, t, a, b, r, o) { const n = 4, R = 25 + r() * 6; limb(c, a, () => { for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const q = o.dead ? 10 : Math.sin(t * 7 + i * 1.3 + s) * 4, x = 30 + i * 5; c.beginPath(); c.moveTo(s * 16, -4 + i * 5); c.lineTo(s * x, -30 + i * 13 + q); c.lineTo(s * (x + 12), -6 + i * 12 + q * .5); c.stroke(); } });
    oval(c, 0, -16, R, R - 3, b); c.fillStyle = a; c.beginPath(); c.moveTo(0, -34); c.lineTo(9, -22); c.lineTo(0, -10); c.lineTo(-9, -22); c.closePath(); c.fill(); oval(c, 0, 10, 25, 19, a); for (const s of [-1, 1]) for (const k of [0, 1]) { c.beginPath(); c.arc(s * (4 + k * 7), -4 + k * 1.5, 2.6, 0, TAU); c.fillStyle = INK; c.fill(); } face(c, 11, 9, 7.4, o, t); return R + 13; },
  moth(c, t, a, b, r, o) { const f = o.dead ? .45 : .74 + Math.sin(t * 9) * .26, w = 34 + r() * 10; for (const s of [-1, 1]) { c.save(); c.scale(s * f, 1); c.lineWidth = 3.4; c.beginPath(); c.moveTo(6, -8); c.bezierCurveTo(w * .7, -50, w + 20, -34, w + 10, -8); c.quadraticCurveTo(w, 4, 8, 6); c.closePath(); c.fillStyle = a; c.fill(); c.stroke(); c.beginPath(); c.moveTo(6, 6); c.bezierCurveTo(w * .7, 2, w + 6, 16, w - 6, 32); c.quadraticCurveTo(16, 34, 6, 14); c.closePath(); c.fillStyle = b; c.fill(); c.stroke(); oval(c, w * .74, -18, 7, 8, '#fff'); c.beginPath(); c.arc(w * .74, -18, 3.4, 0, TAU); c.fillStyle = b; c.fill(); c.restore(); }
    limb(c, a, () => { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 7, -20); c.quadraticCurveTo(s * 10, -40, s * 24, -44); c.moveTo(s * 13, -34); c.lineTo(s * 20, -30); c.stroke(); } }); oval(c, 0, 18, 11, 18, b); oval(c, 0, -4, 20, 20, a); face(c, 9, -6, 6.6, o, t); return 24; },
  worm(c, t, a, b, r, o) { const n = 4; for (let i = n; i > 0; i--) { const q = o.dead ? 0 : Math.sin(t * 5 - i * .9) * 5; limb(c, a, () => { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(12 + i * 15 + s * 4, 20 + q); c.lineTo(12 + i * 15 + s * 7, 31 + q); c.stroke(); } }); oval(c, 8 + i * 15, 8 + q, 15 - i * 1.2, 16 - i * 1.4, i % 2 ? b : a); }
    limb(c, a, () => { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 9, -18); c.quadraticCurveTo(s * 12, -34, s * 18 + Math.sin(t * 4) * 2, -40); c.stroke(); } }); for (const s of [-1, 1]) oval(c, s * 18 + Math.sin(t * 4) * 2, -41, 4, 4, b); oval(c, 0, 2, 25, 24, a); face(c, 11, -1, 8, o, t); return 24; },
};
const KIND = ['beetle', 'spider', 'moth', 'worm'];
function bug(c, seed, t, o = {}) {
  if (!o.dark && window.Art?.bug(c, seed, t, o)) return; // 3DCGの絵があればそれを使う
  const r = rnd(seed + 7), [a, b] = PAL[seed % PAL.length], k = KIND[o.boss ? (seed % 3) : (seed * 7 >> 1) % 4], br = 1 + Math.sin(t * 3.2 + seed) * .03;
  c.save(); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 3.4; c.scale(1 / br, br); if (o.dark) { c.filter = 'brightness(0)'; }
  const h = BODY[k](c, t, a, b, r, o);
  if (o.boss) { c.fillStyle = '#ffc145'; c.lineWidth = 3; const y = -h - 2; c.beginPath(); c.moveTo(-16, y); c.lineTo(-20, y - 21); c.lineTo(-8, y - 11); c.lineTo(0, y - 26); c.lineTo(8, y - 11); c.lineTo(20, y - 21); c.lineTo(16, y); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
}
// 画面の大きさ合わせ・粒・判子をまとめた土台
class Stage {
  constructor(cv, bg) { this.cv = cv; this.c = cv.getContext('2d'); this.bg = bg; this.t = 0; this.prev = 0; this.ps = []; this.st = []; this.sh = 0; this.on = true; this.low = matchMedia('(prefers-reduced-motion:reduce)').matches; const f = n => { if (!this.on) return; const dt = Math.min(.05, (n - (this.prev || n)) / 1000); this.prev = n; this.t += dt; this.frame(dt); requestAnimationFrame(f); }; requestAnimationFrame(f); }
  frame(dt) { const cv = this.cv, c = this.c, d = Math.min(3, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; if (cv.width !== (w * d | 0) || cv.height !== (h * d | 0)) { cv.width = w * d | 0; cv.height = h * d | 0; } this.w = w; this.h = h; c.setTransform(d, 0, 0, d, 0, 0); this.sh = Math.max(0, this.sh - dt * 2.4); if (this.sh > 0 && !this.low) c.translate(Math.sin(this.t * 80) * 7 * this.sh, Math.cos(this.t * 67) * 4 * this.sh); if (window.Art) Art.stage(c, w, h, this.bg, this.t); else Movie.grid(c, w, h, this.bg, 18); this.draw(c, w, h, dt); this.parts(c, dt); this.stamps(c, dt); }
  burst(x, y, n, col) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 60 + Math.random() * 200; this.ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, l: .5 + Math.random() * .5, c: col[i % col.length], s: 3 + Math.random() * 5, r: Math.random() * 6 }); } }
  parts(c, dt) { for (const p of this.ps) { p.l -= dt; p.vy += 430 * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.save(); c.globalAlpha = cl(p.l * 2.4); c.translate(p.x, p.y); c.rotate(p.r + p.l * 5); c.fillStyle = p.c; c.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); c.restore(); } this.ps = this.ps.filter(p => p.l > 0); }
  stamp(text, x, y, col = '#ffc145', z = 20) { this.st.push({ text, x, y, col, z, t: 0 }); }
  stamps(c, dt) { for (const s of this.st) { s.t += dt; const k = cl(s.t / .14), al = cl((1.25 - s.t) / .3); if (al <= 0) continue; c.save(); c.globalAlpha = al; c.font = `800 ${s.z}px ${FONT}`; const m = c.measureText(s.text).width + s.z; c.translate(cl(s.x, m / 2 + 4, this.w - m / 2 - 4), Math.max(s.z, s.y - out(s.t) * 8)); c.rotate(-.09); const q = 1 + (1 - k) * 1.3; c.scale(q, q); c.fillStyle = 'rgba(8,28,54,.92)'; c.strokeStyle = s.col; c.lineWidth = 3; c.beginPath(); c.roundRect(-m / 2, -s.z * .82, m, s.z * 1.64, 6); c.fill(); c.stroke(); c.fillStyle = s.col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s.text, 0, 1); c.restore(); } this.st = this.st.filter(s => s.t < 1.3); }
  text(s, x, y, z, col = '#eaf2ff', al = 'center') { const c = this.c; c.font = `800 ${z}px ${FONT}`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); }
  stop() { this.on = false; }
}
// 防衛戦：右から本番へ迫るバグを、近づく前に閉じる
class Field extends Stage {
  get gx() { return Math.max(72, Math.min(110, this.w * .17)); }
  constructor(cv, bg, D) { super(cv, bg); this.D = D; this.E = []; this.beam = null; this.gate = 0; this.pick = null; }
  X(d) { const a = this.gx + 26, b = this.w - (this.h < 170 ? 36 : 74); return a + (b - a) * cl(d / this.D, -.35, 1.12); }
  Y(l) { return this.h * [.3, .58, .86][l]; }
  add(e) { e.x = e.dist + 1.5; e.dead = 0; e.hit = 0; e.gone = 0; this.E.push(e); }
  shoot(e, kill, strong) { this.beam = { e, t: 0, kill, strong }; }
  escape(e) { e.gone = .001; }
  draw(c, w, h, dt) {
    const t = this.t, z = h / 330 * (h < 170 ? 1.25 : 1), gx = this.gx, big = this.E.some(e => e.boss);
    for (let l = 0; l < 3; l++) { const y = this.Y(l) + 26 * z; c.strokeStyle = 'rgba(230,240,255,.28)'; c.lineWidth = 2; c.beginPath(); c.moveTo(gx, y); c.lineTo(w, y); c.stroke(); for (let d = 1; d <= this.D; d++) { const x = this.X(d); c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x, y + 4); c.stroke(); } }
    c.fillStyle = 'rgba(255,138,117,.09)'; c.fillRect(gx, 0, this.X(1.5) - gx, h);
    this.gate = Math.max(0, this.gate - dt * 1.6); c.fillStyle = this.gate > 0 ? 'rgba(255,138,117,.55)' : 'rgba(127,230,192,.16)'; c.strokeStyle = this.gate > 0 ? '#ff8a75' : '#7fe6c0'; c.lineWidth = 3; c.beginPath(); c.roundRect(-12, 10, gx + 2, h - 20, 14); c.fill(); c.stroke();
    this.text('本番', gx * .45, h < 170 ? 24 : 34, h < 170 ? 13 : 16, this.gate > 0 ? '#ffd0c5' : '#c9f7e6'); const rz = Math.min(1, h / 270) * (h < 170 ? 1.45 : 1); c.save(); c.translate(gx * .45, h * .62 + Math.sin(t * 2.6) * 2); c.scale(rz, rz); if (!window.Art?.who(c, 'robot', this.gate > 0 ? 'surprise' : this.beam ? 'smile' : 'normal', 2, 36, 50, t)) Movie.robot(c, t, false); c.restore();
    const L = [...this.E].sort((a, b) => a.lane - b.lane);
    for (const e of L) { const tx = e.gone ? -1.2 : e.dist; e.x += (tx - e.x) * Math.min(1, dt * (e.gone ? 3 : 5)); if (e.gone) e.gone += dt; if (e.dead) e.dead += dt; e.hit = Math.max(0, e.hit - dt * 2.6); const x = this.X(e.x), y = this.Y(e.lane), mv = Math.abs(tx - e.x) > .05, k = out(e.dead / .7), s = z * (e.boss ? 1.32 : big ? .9 : 1.05); if (e.dead > 1.1 || e.gone > 1.1) continue;
      c.save(); c.globalAlpha = e.dead ? cl((1.1 - e.dead) / .3) : this.pick && this.pick !== e ? .45 : 1; c.fillStyle = 'rgba(4,16,32,.35)'; c.beginPath(); c.ellipse(x, y + 27 * z, 30 * s, 6 * s, 0, 0, TAU); c.fill(); if (this.pick === e) { c.strokeStyle = '#ffc145'; c.lineWidth = 3; c.setLineDash([7, 6]); c.lineDashOffset = -t * 30; c.beginPath(); c.arc(x, y, 50 * s, 0, TAU); c.stroke(); c.setLineDash([]); }
      c.translate(x + (e.hit > 0 && !this.low ? Math.sin(t * 75) * 8 * e.hit : 0), y - (mv ? Math.abs(Math.sin(t * 11)) * 7 * z : 0) - Math.sin(k * Math.PI) * 46 * z); c.rotate(k * Math.PI); c.scale(s, s); bug(c, e.seed, t * (e.dist <= 1 ? 1.8 : 1), { boss: e.boss, dead: !!e.dead }); c.restore();
      if (!e.dead && !e.gone && h > 170) { const a = e.dist <= 1; c.font = `800 13px ${FONT}`; const s2 = a ? 'つぎで流出' : `あと${e.dist}歩`, m = c.measureText(s2).width + 14, ty = Math.max(13, y - (window.Art ? (e.boss ? 104 : big ? 64 : 72) : e.boss ? 84 : big ? 48 : 54) * z); const xx = cl(x, m / 2 + 4, w - m / 2 - 4); c.fillStyle = a ? '#ff8a75' : 'rgba(8,28,54,.85)'; c.beginPath(); c.roundRect(xx - m / 2, ty - 11, m, 22, 7); c.fill(); this.text(s2, xx, ty + 1, 13, a ? '#3a0d05' : '#eaf2ff'); }
      if (e.boss && !e.dead) { const n = e.max, W = 74 * z, bx = x - W / 2, by = y + 36 * z; for (let i = 0; i < n; i++) { c.fillStyle = i < e.hp ? '#ff8a75' : 'rgba(255,255,255,.22)'; c.fillRect(bx + i * W / n, by, W / n - 2, 7 * z); } } }
    const b = this.beam; if (b) { b.t += dt; const e = b.e, sx = gx * .5 + 8, sy = h * .62 - 28 * rz, ex = this.X(e.x), ey = this.Y(e.lane), k = cl(b.t / .16); if (b.t < .26) { for (const [lw, col] of [[b.strong ? 16 : 9, 'rgba(127,230,192,.35)'], [b.strong ? 7 : 4, '#eafff7']]) { c.strokeStyle = col; c.lineWidth = lw * z; c.lineCap = 'round'; const q = Math.max(0, k - .55); c.beginPath(); c.moveTo(sx + (ex - sx) * q, sy + (ey - sy) * q); c.lineTo(sx + (ex - sx) * k, sy + (ey - sy) * k); c.stroke(); } } if (!b.f && b.t > .16) { b.f = 1; e.hit = 1; if (b.kill) e.dead = .001; this.burst(ex, ey, b.strong ? 34 : 16, ['#ffc145', '#fff', '#7fe6c0']); if (b.strong) this.sh = .6; this.stamp(b.kill ? 'クローズ' : '命中', ex, ey - 26 * z, b.kill ? '#7fe6c0' : '#ffc145', h < 170 ? 19 : 22); } if (b.t > .5) this.beam = null; }
    this.E = this.E.filter(e => !(e.dead > 1.1) && !(e.gone > 1.1));
  }
}
// バグ狩り：装置にテストを流し、巣にいるバグをあぶり出す
class Rig extends Stage {
  constructor(cv, bg, slots) { super(cv, bg); this.S = slots.map(s => ({ ...s, k: 0, ok: 0, lamp: 0 })); this.ball = null; }
  fire(label, found, cb) { this.ball = { label: String(label), found, t: 0, cb }; }
  draw(c, w, h, dt) {
    const t = this.t, n = this.S.length, x0 = Math.max(74, w * .2), bw = (w - x0 - 12) / n, cy = h * .56, z = Math.min(1, bw / 82, h / 170); c.strokeStyle = 'rgba(230,240,255,.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, h * .86); c.lineTo(w, h * .86); c.stroke(); c.save(); c.translate(x0 * .46, h * .72 + Math.sin(t * 2.6) * 1.5); c.scale(1.02, 1.02); if (!window.Art?.who(c, 'robot', this.S.every(s => s.found) ? 'smile' : 'normal', 0, 30, 50, t)) Movie.robot(c, t, false); c.restore();
    this.S.forEach((s, i) => { const x = x0 + bw * (i + .5), W = Math.min(96, bw - 10), T = h * .2, H = h * .66; s.k = s.found ? Math.min(1, s.k + dt * 1.8) : 0; s.lamp = Math.max(0, s.lamp - dt); const col = s.found ? '#7fe6c0' : s.lost ? '#ff8a75' : s.lamp > 0 ? '#8ec9ff' : 'rgba(230,240,255,.55)'; c.fillStyle = s.found ? 'rgba(127,230,192,.16)' : 'rgba(6,22,42,.62)'; c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.roundRect(x - W / 2, T, W, H, 12); c.fill(); c.stroke(); c.save(); c.beginPath(); c.rect(x - W / 2 - 14, 0, W + 28, T + H); c.clip(); c.translate(x, cy + 6 - Math.sin(out(s.k) * Math.PI) * 26); c.scale(z * .86, z * .86); if (s.found || s.lost) bug(c, s.seed, t, { dead: s.found && s.k > .5 }); else { const bl = (t + i * 1.3) % 3.1 < .14; c.fillStyle = '#ffc145'; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(q * 11 + Math.sin(t * .9 + i) * 3, -2, 6, bl ? 1 : 7, 0, 0, TAU); c.fill(); } } c.restore(); if (s.name) { c.font = `800 13px ${FONT}`; this.text(s.name, x, T - 13, 13, '#eaf2ff'); } });
    const b = this.ball; if (b) { b.t += dt; const k = out(b.t / .34), x = x0 * .5 + (w * .56 - x0 * .5) * k, y = h * .5 - Math.sin(k * Math.PI) * h * .3; if (b.t < .36) { c.font = `800 17px ${FONT}`; const m = Math.max(40, c.measureText(b.label).width + 18); c.fillStyle = '#ffc145'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(x - m / 2, y - 16, m, 32, 16); c.fill(); c.stroke(); this.text(b.label, x, y + 1, 17, '#2a1c04'); } else { this.S.forEach((s, i) => { const xx = x0 + bw * (i + .5); if (b.found.includes(i)) { if (!s.found) { s.found = true; this.burst(xx, cy, 24, ['#ffc145', '#7fe6c0', '#fff']); this.stamp('検出', xx, h * .3, '#ffc145', 19); this.sh = .4; } } else if (!s.found) s.lamp = .5; }); Snd.se(b.found.length ? 'crit' : 'step'); const cb = b.cb; this.ball = null; cb && cb(); } }
  }
  lose() { this.S.forEach((s, i) => { if (!s.found) { s.lost = true; this.stamp('流出', Math.max(74, this.w * .2) + (this.w - Math.max(74, this.w * .2) - 12) / this.S.length * (i + .5), this.h * .3, '#ff8a75', 18); } }); if (this.S.some(s => s.lost)) this.sh = .6; }
}
Object.assign(window, { drawBug: bug, Field, Rig });
})();
