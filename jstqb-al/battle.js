// 絵の部品：バグ（4種の体）、防衛戦の場、バグ狩りの装置
(() => {
const TAU = Math.PI * 2, INK = '#0b2442', FONT = '"Hiragino Sans","Noto Sans JP",sans-serif';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), out = x => 1 - Math.pow(1 - cl(x), 3);
// 敵のバグ。絵（art/bugs.webp）が届くまでは何も出さない
function bug(c, seed, t, o = {}) { window.Art?.bug(c, seed, t, o); }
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
    this.text('本番', gx * .45, h < 170 ? 24 : 34, h < 170 ? 13 : 16, this.gate > 0 ? '#ffd0c5' : '#c9f7e6'); const rz = Math.min(1, h / 270) * (h < 170 ? 1.45 : 1); const fz = Math.min(rz, gx / 60); c.save(); c.translate(gx * .5 + 5.5 * fz, h * .62 + 36 * rz); c.scale(fz, fz); window.Art?.who(c, 'robot', this.gate > 0 ? 'surprise' : this.beam ? 'smile' : 'normal', 0, 0, 44, t); c.restore(); // しっぽまで枠に収める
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
    const t = this.t, n = this.S.length, x0 = Math.max(74, w * .2), bw = (w - x0 - 12) / n, cy = h * .56, z = Math.min(1, bw / 82, h / 170); c.strokeStyle = 'rgba(230,240,255,.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, h * .86); c.lineTo(w, h * .86); c.stroke(); window.Art?.who(c, 'robot', this.S.every(s => s.found) ? 'smile' : 'normal', x0 * .5 + 4, h * .86 + 4, Math.min(44, x0 * .58), t);
    this.S.forEach((s, i) => { const x = x0 + bw * (i + .5), W = Math.min(96, bw - 10), T = h * .2, H = h * .66; s.k = s.found ? Math.min(1, s.k + dt * 1.8) : 0; s.lamp = Math.max(0, s.lamp - dt); const col = s.found ? '#7fe6c0' : s.lost ? '#ff8a75' : s.lamp > 0 ? '#8ec9ff' : 'rgba(230,240,255,.55)'; c.fillStyle = s.found ? 'rgba(127,230,192,.16)' : 'rgba(6,22,42,.62)'; c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.roundRect(x - W / 2, T, W, H, 12); c.fill(); c.stroke(); c.save(); c.beginPath(); c.rect(x - W / 2 - 14, 0, W + 28, T + H); c.clip(); c.translate(x, cy + 6 - Math.sin(out(s.k) * Math.PI) * 26); c.scale(z * .86, z * .86); if (s.found || s.lost) bug(c, s.seed, t, { dead: s.found && s.k > .5 }); else { const bl = (t + i * 1.3) % 3.1 < .14; c.fillStyle = '#ffc145'; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(q * 11 + Math.sin(t * .9 + i) * 3, -2, 6, bl ? 1 : 7, 0, 0, TAU); c.fill(); } } c.restore(); if (s.name) { c.font = `800 13px ${FONT}`; this.text(s.name, x, T - 13, 13, '#eaf2ff'); } });
    const b = this.ball; if (b) { b.t += dt; const k = out(b.t / .34), x = x0 * .5 + (w * .56 - x0 * .5) * k, y = h * .5 - Math.sin(k * Math.PI) * h * .3; if (b.t < .36) { c.font = `800 17px ${FONT}`; const m = Math.max(40, c.measureText(b.label).width + 18); c.fillStyle = '#ffc145'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(x - m / 2, y - 16, m, 32, 16); c.fill(); c.stroke(); this.text(b.label, x, y + 1, 17, '#2a1c04'); } else { this.S.forEach((s, i) => { const xx = x0 + bw * (i + .5); if (b.found.includes(i)) { if (!s.found) { s.found = true; this.burst(xx, cy, 24, ['#ffc145', '#7fe6c0', '#fff']); this.stamp('検出', xx, h * .3, '#ffc145', 19); this.sh = .4; } } else if (!s.found) s.lamp = .5; }); Snd.se(b.found.length ? 'crit' : 'step'); const cb = b.cb; this.ball = null; cb && cb(); } }
  }
  lose() { this.S.forEach((s, i) => { if (!s.found) { s.lost = true; this.stamp('流出', Math.max(74, this.w * .2) + (this.w - Math.max(74, this.w * .2) - 12) / this.S.length * (i + .5), this.h * .3, '#ff8a75', 18); } }); if (this.S.some(s => s.lost)) this.sh = .6; }
}
Object.assign(window, { drawBug: bug, Field, Rig });
})();
