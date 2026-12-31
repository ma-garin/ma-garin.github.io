// 戦いの場面。バグは番号から形と色が決まる。
(() => {
const TAU = Math.PI * 2;
const PAL = [['#ff8a75', '#c4462f'], ['#ffc145', '#b97a0c'], ['#c79bff', '#7a48c2'], ['#7fe6c0', '#2f9c78'], ['#8ec9ff', '#2f7cc4'], ['#ff9ecb', '#c4437f']];
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
function rnd(seed) { let a = seed * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function bug(c, seed, t, o = {}) {
  const r = rnd(seed + 7), [a, b] = PAL[seed % PAL.length], w = 30 + r() * 12, h = 26 + r() * 9, legs = 3 + (r() * 2 | 0), horn = r() * 4 | 0, spots = r() * 4 | 0, ink = '#0b2442', eye = 6 + r() * 4;
  c.save(); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = 3.4;
  const br = 1 + Math.sin(t * 3.2) * .03; c.scale(1 / br, br);
  for (const [lw, col] of [[7.4, ink], [3.2, a]]) { c.lineWidth = lw; c.strokeStyle = col; for (let i = 0; i < legs; i++) for (const s of [-1, 1]) { const x = s * (w * .55), y = 6 + i * 8, q = o.dead ? -8 : Math.sin(t * 8 + i * 1.7 + s) * 3.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * 18, y - 8 + q); c.lineTo(x + s * 26, y + 12 + q); c.stroke(); } } c.strokeStyle = ink; c.lineWidth = 3.4;
  c.fillStyle = b; c.beginPath(); c.ellipse(0, 0, w + 4, h + 4, 0, Math.PI, 0); c.lineTo(w, 20); c.quadraticCurveTo(0, 34, -w, 20); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = a; c.beginPath(); c.ellipse(0, -4, w - 3, h - 3, 0, Math.PI, 0); c.lineTo(w - 6, 6); c.quadraticCurveTo(0, 14, -w + 6, 6); c.closePath(); c.fill();
  c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -h - 1); c.lineTo(0, 8); c.stroke();
  c.fillStyle = b; for (let i = 0; i < spots; i++) for (const s of [-1, 1]) { c.beginPath(); c.arc(s * (9 + i * 6), -h * .55 + i * 8, 4.4 - i * .7, 0, TAU); c.fill(); }
  for (const [lw, col] of [[6.6, ink], [2.8, a]]) for (const s of [-1, 1]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); if (horn === 0) { c.moveTo(s * 9, -h + 1); c.quadraticCurveTo(s * 14, -h - 20, s * 26, -h - 17); } else if (horn === 1) { c.moveTo(s * 8, -h + 1); c.lineTo(s * 15, -h - 17); c.lineTo(s * 8, -h - 26); } else if (horn === 2) { c.moveTo(s * 12, -h + 2); c.lineTo(s * 20, -h - 13); c.moveTo(s * 16, -h - 5); c.lineTo(s * 26, -h - 5); } else { c.moveTo(0, -h); c.quadraticCurveTo(s * 5, -h - 14, s * 14, -h - 24); } c.stroke(); } c.strokeStyle = ink; c.lineWidth = 3.4;
  for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 12, 9, eye, 0, TAU); c.fill(); c.lineWidth = 2.6; c.stroke(); if (o.dead) { c.beginPath(); c.moveTo(s * 12 - 3, 6); c.lineTo(s * 12 + 3, 12); c.moveTo(s * 12 + 3, 6); c.lineTo(s * 12 - 3, 12); c.stroke(); } else { c.fillStyle = ink; c.beginPath(); c.arc(s * 12 - 2.4, 10, eye * .46, 0, TAU); c.fill(); c.lineWidth = 3; c.beginPath(); c.moveTo(s * 5, 9 - eye - 1); c.lineTo(s * 19, 9 - eye - (o.boss ? 6 : 3)); c.stroke(); } }
  c.lineWidth = 2.8; c.beginPath(); if (o.dead) c.arc(0, 26, 5, Math.PI, 0); else { c.moveTo(-7, 20); c.lineTo(-3, 23); c.lineTo(0, 20); c.lineTo(3, 23); c.lineTo(7, 20); } c.stroke();
  if (o.boss) { c.fillStyle = '#ffc145'; c.lineWidth = 3; c.beginPath(); c.moveTo(-16, -h - 3); c.lineTo(-20, -h - 24); c.lineTo(-8, -h - 14); c.lineTo(0, -h - 29); c.lineTo(8, -h - 14); c.lineTo(20, -h - 24); c.lineTo(16, -h - 3); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
}
class Arena {
  constructor(cv, seed, boss, bg) { this.cv = cv; this.c = cv.getContext('2d'); this.seed = seed; this.boss = boss; this.bg = bg; this.fx = null; this.ps = []; this.t = 0; this.prev = 0; this.dead = 0; this.on = true; this.low = matchMedia('(prefers-reduced-motion:reduce)').matches; const f = n => { if (!this.on || !cv.isConnected && this.prev) return; const dt = Math.min(.05, (n - (this.prev || n)) / 1000); this.prev = n; this.t += dt; this.draw(dt); requestAnimationFrame(f); }; requestAnimationFrame(f); }
  play(kind) { this.fx = { k: kind, t: 0 }; if (kind === 'down') this.dead = .001; }
  burst(x, y, n, col) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 60 + Math.random() * 190; this.ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, l: .5 + Math.random() * .4, c: col[i % col.length], s: 3 + Math.random() * 5 }); } }
  draw(dt) {
    const cv = this.cv, c = this.c, d = Math.min(3, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
    if (cv.width !== (w * d | 0) || cv.height !== (h * d | 0)) { cv.width = w * d | 0; cv.height = h * d | 0; }
    c.setTransform(d, 0, 0, d, 0, 0); const t = this.t, z = h / 170, bx = w * .68, by = h * .56, rx = w * .2, ry = h * .72; let ox = 0, rox = 0, flash = 0;
    const f = this.fx; if (f) { f.t += dt; if (f.k === 'hit' || f.k === 'crit' || f.k === 'down') { if (!f.b && f.t > .16) { f.b = 1; this.burst(bx, by, f.k === 'hit' ? 14 : 34, ['#ffc145', '#fff', '#7fe6c0']); } if (f.t > .16 && f.t < .55 && !this.low) ox = Math.sin(f.t * 70) * 9 * (1 - (f.t - .16) / .4); flash = f.t > .16 && f.t < .3 ? 1 : 0; } else if (f.k === 'miss') { ox = -Math.sin(cl(f.t / .5) * Math.PI) * w * .36; if (!f.b && f.t > .25) { f.b = 1; this.burst(rx, ry - 20, 10, ['#ff8a75', '#fff']); } if (f.t > .25 && !this.low) rox = Math.sin(f.t * 60) * 7 * cl(1 - (f.t - .25) / .4); } }
    Movie.grid(c, w, h, this.bg, 18);
    c.strokeStyle = 'rgba(230,240,255,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, h * .84); c.lineTo(w, h * .84); c.stroke();
    c.strokeStyle = 'rgba(230,240,255,.22)'; c.setLineDash([5, 6]); c.beginPath(); c.arc(bx, by, 62 * z, 0, TAU); c.moveTo(bx - 84 * z, by); c.lineTo(bx + 84 * z, by); c.moveTo(bx, by - 78 * z); c.lineTo(bx, by + 50 * z); c.stroke(); c.setLineDash([]);
    if (this.dead) this.dead += dt; const dk = cl(this.dead / .7), sz = z * (this.boss ? 1.42 : 1.12);
    c.save(); c.translate(bx + ox, by + (this.dead ? dk * 22 * z - Math.sin(dk * Math.PI) * 50 * z : Math.sin(t * 2.2) * 2)); c.rotate(dk * Math.PI); c.scale(sz, sz); if (flash) c.filter = 'brightness(2.2)'; bug(c, this.seed, t, { dead: !!this.dead, boss: this.boss }); c.restore();
    c.save(); c.translate(rx + rox, ry + Math.sin(t * 2.6) * 1.5); c.scale(z * .95, z * .95); if (rox) c.globalAlpha = .7; Movie.robot(c, t, false); c.restore();
    if (f && f.k !== 'miss' && f.t < .24) { const k = cl(f.t / .16); c.strokeStyle = '#7fe6c0'; c.lineWidth = 6 * z; c.lineCap = 'round'; c.beginPath(); const sx = rx + 14 * z, sy = ry - 27 * z; c.moveTo(sx + (bx - sx) * Math.max(0, k - .5), sy + (by - sy) * Math.max(0, k - .5)); c.lineTo(sx + (bx - sx) * k, sy + (by - sy) * k); c.stroke(); }
    for (const p of this.ps) { p.l -= dt; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = cl(p.l * 2.4); c.fillStyle = p.c; c.fillRect(p.x, p.y, p.s, p.s); } c.globalAlpha = 1; this.ps = this.ps.filter(p => p.l > 0);
    if (f && f.t > .2) { const T = { hit: '検出', crit: '重大欠陥を検出', miss: '流出', down: 'クローズ' }[f.k], k = cl((f.t - .2) / .16), al = f.k === 'down' ? 1 : cl((1.35 - f.t) / .3); if (al > 0) { c.save(); c.globalAlpha = al; const sx = f.k === 'miss' ? rx + 24 * z : bx; c.translate(sx, f.k === 'miss' ? h * .24 : by - 6); c.rotate(-.12); const s = 1 + (1 - k) * 1.3; c.scale(s, s); c.font = `800 ${(f.k === 'crit' ? 21 : 25) * z}px "Hiragino Sans","Noto Sans JP",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const m = c.measureText(T).width + 24 * z, q = f.k === 'miss' ? '#ff8a75' : f.k === 'down' ? '#7fe6c0' : '#ffc145'; c.fillStyle = 'rgba(8,28,54,.9)'; c.strokeStyle = q; c.lineWidth = 3; c.beginPath(); c.roundRect(-m / 2, -20 * z, m, 40 * z, 6); c.fill(); c.stroke(); c.fillStyle = q; c.fillText(T, 0, 1); c.restore(); } }
  }
  stop() { this.on = false; }
}
Object.assign(window, { Arena, drawBug: bug });
})();
