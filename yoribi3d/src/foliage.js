// ---- 3D版：草木（葉の絵を貼った板と、管でつないだ幹） ----
var FOL = (() => {
  const rnd = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const CELL = 256;
  // 葉の絵。明るさだけを持ち、色は形の側で決める。3x2 のます：0 広葉の枝 1 針葉の枝 2 しげみ 3 草の束 4 花 5 葦
  function atlas() {
    const c = document.createElement("canvas"); c.width = CELL * 4; c.height = CELL * 2;
    const g = c.getContext("2d"), R = rnd(77);
    const cell = (i, f) => { g.save(); g.beginPath(); g.rect(i % 4 * CELL, (i >> 2) * CELL, CELL, CELL); g.clip(); g.translate(i % 4 * CELL + CELL / 2, (i >> 2) * CELL + CELL / 2); f(); g.restore(); };
    const leaf = (x, y, a, l, w, v) => {
      g.save(); g.translate(x, y); g.rotate(a);
      const gr = g.createLinearGradient(0, -w, 0, w); gr.addColorStop(0, `rgb(${v * 1.12},${v * 1.12},${v * 1.02})`); gr.addColorStop(0.5, `rgb(${v * .9},${v * .92},${v * .8})`); gr.addColorStop(1, `rgb(${v * .74},${v * .78},${v * .68})`);
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .35, -w, l, 0); g.quadraticCurveTo(l * .35, w, 0, 0); g.fill();
      g.strokeStyle = `rgba(${v * 1.2 | 0},${v * 1.2 | 0},${v * 1.05 | 0},.55)`; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .92, 0); g.stroke(); g.restore();
    };
    const spray = (n, r, l, w, tw) => {
      g.strokeStyle = "rgb(92,78,60)"; g.lineWidth = 2.4;
      for (let i = 0; i < tw; i++) { const a = i / tw * 6.283 + R(); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + .4) * r * .5, Math.sin(a + .4) * r * .5, Math.cos(a) * r * .86, Math.sin(a) * r * .86); g.stroke(); }
      for (let i = 0; i < n; i++) { const k = i / n, a = R() * 6.283, q = Math.sqrt(R()) * r * (1 - .1 * k), v = 105 + k * 110 + R() * 34; leaf(Math.cos(a) * q, Math.sin(a) * q, a + (R() - .5) * 2, l * (.7 + R() * .5), w * (.7 + R() * .5), v); }
    };
    cell(0, () => spray(150, 98, 31, 10, 7));
    cell(1, () => { // 針葉：中の枝から左右に細い葉
      for (let b = -4; b <= 4; b++) { const y0 = b * 24, sx = 1 - Math.abs(b) * .1; for (const s of [-1, 1]) {
        const L = 112 * sx * (b < 0 ? .72 + (b + 4) * .07 : 1); g.strokeStyle = "rgb(88,70,52)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y0); g.lineTo(s * L, y0 + 24); g.stroke();
        for (let i = 0; i < 74; i++) { const t = i / 74, x = s * L * t, y = y0 + 24 * t, v = 92 + R() * 120 | 0, a = (R() - .5) * 2.5 + (s > 0 ? .3 : 2.84), l = 14 + R() * 11; g.strokeStyle = `rgb(${v},${v},${v * .92 | 0})`; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } } }
    });
    cell(2, () => spray(230, 104, 22, 9, 9));
    cell(3, () => { for (let i = 0; i < 64; i++) { const x = (R() - .5) * 170, h = 110 + R() * 130, b = (R() - .5) * 90, w = 3.4 + R() * 3.4, v = 105 + R() * 110; g.fillStyle = `rgb(${v},${v},${v * .86})`; g.beginPath(); g.moveTo(x - w, 126); g.quadraticCurveTo(x - w * .6 + b * .2, 126 - h * .6, x + b, 126 - h); g.quadraticCurveTo(x + w + b * .2, 126 - h * .6, x + w, 126); g.fill(); } });
    cell(4, () => { for (let k = 0; k < 7; k++) { const x = (R() - .5) * 150, y = -18 - R() * 88; g.strokeStyle = "rgb(94,120,62)"; g.lineWidth = 4; g.beginPath(); g.moveTo(x * .4, 126); g.quadraticCurveTo(x * .7, 40, x, y); g.stroke();
      for (let p = 0; p < 6; p++) { const a = p / 6 * 6.283 + k; g.fillStyle = `rgb(${225 + R() * 30 | 0},${222 + R() * 28 | 0},${220 + R() * 30 | 0})`; g.beginPath(); g.ellipse(x + Math.cos(a) * 14, y + Math.sin(a) * 11, 13, 7.5, a, 0, 7); g.fill(); } g.fillStyle = "rgb(232,176,54)"; g.beginPath(); g.arc(x, y, 7.5, 0, 7); g.fill(); }
      for (let i = 0; i < 26; i++) leaf((R() - .5) * 70, 120, -1.57 + (R() - .5) * 1.7, 60 + R() * 34, 6, 92 + R() * 40); });
    cell(5, () => { for (let i = 0; i < 22; i++) { const x = (R() - .5) * 120, b = (R() - .5) * 60, v = 110 + R() * 90; g.strokeStyle = `rgb(${v},${v},${v * .8})`; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 126); g.quadraticCurveTo(x, 0, x + b, -110 + R() * 60); g.stroke(); } });
    return c;
  }
  class B {
    constructor() { this.v = []; this.n = []; this.c = []; this.u = []; this.i = []; }
    vert(p, n, ao, c, flex, u, w) { this.v.push(...p); const l = Math.hypot(...n) || 1; this.n.push(n[0] / l * 127, n[1] / l * 127, n[2] / l * 127, ao * 127); this.c.push(c[0] * 255, c[1] * 255, c[2] * 255, flex * 255); this.u.push(u, w); return this.v.length / 3 - 1; }
    // 中心 p、向き a1/a2 の板
    card(p, ax, ay, n, ao, c, flex, cell) {
      const e = 3 / CELL, u0 = (cell % 4 + e) / 4, v0 = ((cell >> 2) + e) / 2, u1 = (cell % 4 + 1 - e) / 4, v1 = ((cell >> 2) + 1 - e) / 2, q = [[-1, -1, u0, v1], [1, -1, u1, v1], [1, 1, u1, v0], [-1, 1, u0, v0]].map(([a, b, u, w]) => this.vert([0, 1, 2].map((k) => p[k] + ax[k] * a + ay[k] * b), [0, 1, 2].map((k) => n[k] + (ax[k] * a + ay[k] * b) * .9), ao, c, flex, u, w));
      this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    }
    tube(P, r0, r1, c, seg) {
      const base = this.v.length / 3;
      P.forEach((p, k) => { const t = k / (P.length - 1), r = lerp(r0, r1, t) * (k ? 1 : 1.45); for (let s = 0; s <= seg; s++) { const a = s / seg * 6.283; this.vert([p[0] + Math.cos(a) * r, p[1], p[2] + Math.sin(a) * r], [Math.cos(a), .1, Math.sin(a)], .55 + .35 * t, c, 0, -1 - s / seg, p[1]); } });
      for (let k = 0; k < P.length - 1; k++) for (let s = 0; s < seg; s++) { const a = base + k * (seg + 1) + s, b = a + seg + 1; this.i.push(a, b, a + 1, a + 1, b, b + 1); }
    }
    out(top, rad) { return { v: new Float32Array(this.v), n: new Int8Array(this.n), c: new Uint8Array(this.c), u: new Float32Array(this.u), idx: this.v.length / 3 > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), top, rad }; }
  }
  const dir = (R) => { const y = R() * 2 - 1, a = R() * 6.283, s = Math.sqrt(1 - y * y); return [Math.cos(a) * s, y, Math.sin(a) * s]; };
  const basis = (R, up) => { let a = dir(R), b = dir(R); const l = Math.hypot(...a); a = a.map((x) => x / l); let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; b = b.map((x, i) => x - a[i] * d); const m = Math.hypot(...b) || 1; b = b.map((x) => x / m); if (up && b[1] < 0) b = b.map((x) => -x); return [a, b]; };
  const mixc = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  function broad(lod, o) {
    const m = new B(), R = rnd(o.seed), H = o.h, bark = o.bark, n = [560, 190, 60][lod], sz = [.155, .25, .42][lod] * o.k, seg = [8, 5, 3][lod];
    const lean = (R() - .5) * .2, top = [lean, H * .62, (R() - .5) * .16];
    m.tube([[0, -.15, 0], [lean * .1, H * .16, 0], [lean * .5, H * .36, 0], top], .085 * o.k, .04 * o.k, bark, seg);
    const blobs = []; for (let i = 0; i < 9; i++) { const a = i / 8 * 6.283 + R() * .6, r = i === 8 ? 0 : .42 * o.k * (.75 + R() * .4), y = H * (i === 8 ? .86 : .52 + R() * .25); blobs.push([Math.cos(a) * r + top[0], y, Math.sin(a) * r + top[2], (.33 + R() * .1) * o.k]); if (lod < 2 && i < 6) m.tube([[lean * .4, H * (.3 + i * .035), 0], [Math.cos(a) * r * .5, H * .5, Math.sin(a) * r * .5], [Math.cos(a) * r, y, Math.sin(a) * r]], .032 * o.k, .009, bark, lod ? 3 : 5); }
    for (let i = 0; i < n; i++) {
      const b = blobs[i % 9], d = dir(R); if (d[1] < -.45) d[1] *= -.6; const q = .72 + R() * .34, p = [b[0] + d[0] * b[3] * q, b[1] + d[1] * b[3] * q * .85, b[2] + d[2] * b[3] * q], [ax, ay] = basis(R), s = sz * (.8 + R() * .45);
      const cx = p[0] - top[0], cy = p[1] - H * .62, cz = p[2] - top[2], l = Math.hypot(cx, cy, cz) || 1, out = clamp(l / (.78 * o.k), 0, 1), hi = clamp((p[1] / H - .42) / .55, 0, 1);
      m.card(p, ax.map((x) => x * s), ay.map((x) => x * s), [d[0] * .6 + cx / l, d[1] * .6 + cy / l + .35, d[2] * .6 + cz / l], .38 + .62 * out * (.35 + .65 * hi), mixc(o.lo, o.hi, clamp(hi * .7 + R() * .45, 0, 1)), .3 + .5 * hi, o.cell);
    }
    return m.out(H * 1.1, .9 * o.k);
  }
  function conifer(lod, o) {
    const m = new B(), R = rnd(o.seed), H = o.h, L = [12, 8, 5][lod], per = [11, 7, 5][lod], seg = [7, 5, 3][lod];
    m.tube([[0, -.15, 0], [0, H * .4, 0], [0, H * .96, 0]], .075, .012, o.bark, seg);
    for (let k = 0; k < L; k++) { const t = k / (L - 1), y = H * (.17 + .8 * t), r = (.62 * (1 - t) + .07) * o.k, dr = -.42 + t * .55; for (let i = 0; i < per; i++) {
      const a = i / per * 6.283 + k * 2.4 + R() * .3, ca = Math.cos(a), sa = Math.sin(a), w = r * [.36, .5, .75][lod] + .05, c = Math.cos(dr), s = Math.sin(dr), p = [ca * r * .52, y + s * r * .5, sa * r * .52], sn = o.snow ? clamp(R() * .5 + .55, 0, 1) : 0;
      m.card(p, [-sa * w, 0, ca * w], [ca * c * r * .6, s * r * .6, sa * c * r * .6], [ca * .7, .85, sa * .7], .32 + .5 * t + R() * .18, mixc(mixc(o.lo, o.hi, clamp(t * .55 + R() * .5, 0, 1)), [.93, .96, 1], sn), .25 + .3 * t, 1);
    } }
    m.card([0, H * .95, 0], [.1, 0, .04], [0, H * .09, 0], [0, 1, .3], 1, o.snow ? [.95, .97, 1] : o.hi, .5, 1);
    return m.out(H * 1.05, .65 * o.k);
  }
  function shrub(lod, o) {
    const m = new B(), R = rnd(o.seed), n = [190, 80, 26][lod], sz = [.095, .14, .24][lod];
    for (let i = 0; i < n; i++) { const d = dir(R); d[1] = Math.abs(d[1]); const q = .7 + R() * .3, p = [d[0] * .33 * q, .07 + d[1] * .36 * q, d[2] * .33 * q], [ax, ay] = basis(R), s = sz * (.8 + R() * .4); m.card(p, ax.map((x) => x * s), ay.map((x) => x * s), [d[0], d[1] + .4, d[2]], .25 + .75 * d[1] * q, mixc(o.lo, o.hi, clamp(d[1] * .7 + R() * .4, 0, 1)), .25 * d[1], 2); }
    return m.out(.55, .45);
  }
  // 一本ずつの草の葉。先へ細くなり、しなる
  function tuft(lod, o) {
    const m = new B(), R = rnd(o.seed), n = [o.n, o.n * .55 | 0, o.n * .3 | 0][lod], S = [4, 3, 2][lod], fat = [1, 1.5, 2.4][lod];
    for (let b = 0; b < n; b++) {
      const a = R() * 6.283, r = Math.sqrt(R()) * o.r, h = o.h * (.55 + R() * .6), ln = h * (.18 + R() * .55), w = o.w * fat * (.7 + R() * .6), bx = Math.cos(a) * r, bz = Math.sin(a) * r, f = a + (R() - .5) * 2.4, lx = Math.cos(f), lz = Math.sin(f), tone = R(), base = m.v.length / 3;
      for (let q = 0; q <= S; q++) { const t = q / S, ww = w * (1 - t * t * .96), y = h * (t - .18 * t * t * (ln / h)); for (const sd of [-1, 1]) m.vert([bx + lx * ln * t * t - lz * ww * sd, y, bz + lz * ln * t * t + lx * ww * sd], [lx * .35 * t - lz * sd * .3, 1, lz * .35 * t + lx * sd * .3], .3 + .7 * t, mixc(o.lo, tone > .9 ? o.dry : o.hi, t * .75 + tone * .25), t * t, o.u || -3, t); }
      for (let q = 0; q < S; q++) { const k = base + q * 2; m.i.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    return m.out(o.h, o.r + .15);
  }
  // 花：茎と、一枚ずつ反った花びら
  function bloom(lod, o) {
    const m = new B(), R = rnd(o.seed), n = [11, 8, 5][lod], big = [1, 1.25, 1.8][lod];
    const tri = (a, b, c, nn, ao, col, fx, u) => { const i = m.vert(a, nn, ao, col, fx, u, 1); m.vert(b, nn, ao, col, fx, u, 1); m.vert(c, nn, ao, col, fx, u, 1); m.i.push(i, i + 1, i + 2); };
    for (let k = 0; k < n; k++) {
      const a = R() * 6.283, r = Math.sqrt(R()) * .42, x = Math.cos(a) * r, z = Math.sin(a) * r, h = .22 + R() * .2, lx = (R() - .5) * .1, lz = (R() - .5) * .1, X = x + lx, Z = z + lz, s = (.034 + R() * .018) * big, tx = (R() - .5) * .7, tz = (R() - .5) * .7 + .25;
      tri([x - .005, 0, z], [x + .005, 0, z], [X, h, Z], [0, 1, .3], .7, [.2, .34, .1], .7, -5); if (!lod) for (const q of [-1, 1]) tri([x, h * .2, z], [x + q * .05, h * .45, z + .02], [x + q * .012, h * .42, z], [q * .3, 1, 0], .7, [.19, .33, .1], .4, -5);
      const P = lod ? 5 : 7; for (let p = 0; p < P; p++) { const b = p / P * 6.283 + k, c = Math.cos(b), d = Math.sin(b), y = (u, v) => h + u * tx + v * tz, w = .5, pt = (rr, e, up) => { const px = Math.cos(b + e) * rr * s, pz = Math.sin(b + e) * rr * s; return [X + px, y(px, pz) + up * s, Z + pz]; }, sh = .86 + R() * .14; tri([X, h, Z], pt(.85, -w * .8, .16), pt(1.2, 0, .3), [c * .3 - tx, 1, d * .3 - tz], 1, [sh, sh, sh], .75, -4); tri([X, h, Z], pt(1.2, 0, .3), pt(.85, w * .8, .16), [c * .3 - tx, 1, d * .3 - tz], 1, [sh * .94, sh * .94, sh * .94], .75, -4); }
      for (let p = 0; p < 4; p++) { const b = p * 1.571, e = b + 1.571; tri([X, h + .3 * s, Z], [X + Math.cos(b) * s * .32, h + .1 * s, Z + Math.sin(b) * s * .32], [X + Math.cos(e) * s * .32, h + .1 * s, Z + Math.sin(e) * s * .32], [0, 1, 0], 1, [.93, .68, .16], .75, -5); }
    }
    return m.out(.5, .5);
  }
  function cross(lod, o) { const m = new B(), R = rnd(o.seed), n = lod ? 2 : 3; for (let i = 0; i < n; i++) { const a = i / n * 3.1416 + R() * .3; m.card([(R() - .5) * .1, o.h * .5, (R() - .5) * .1], [Math.cos(a) * o.r, 0, Math.sin(a) * o.r], [0, o.h * .5, 0], [0, 1, .2], .9, o.hi, .45, o.cell); } return m.out(o.h, o.r); }
  const G0 = [.085, .15, .035], G1 = [.36, .5, .13], DRY = [.62, .55, .27];
  const DEF = {
    tree: (l) => broad(l, { seed: 11, h: 3.3, k: 1.5, bark: [.3, .23, .17], lo: [.1, .19, .07], hi: [.31, .43, .19], cell: 0 }),
    tree2: (l) => broad(l, { seed: 29, h: 3.9, k: 1.42, bark: [.36, .3, .25], lo: [.1, .19, .09], hi: [.27, .39, .2], cell: 0 }),
    aki: (l) => broad(l, { seed: 11, h: 3.3, k: 1.5, bark: [.3, .22, .16], lo: [.3, .09, .03], hi: [.88, .42, .08], cell: 0 }),
    aki2: (l) => broad(l, { seed: 29, h: 3.8, k: 1.42, bark: [.3, .22, .16], lo: [.42, .22, .04], hi: [.92, .64, .13], cell: 0 }),
    pine: (l) => conifer(l, { seed: 5, h: 3.5, k: 1.75, bark: [.27, .19, .14], lo: [.05, .13, .06], hi: [.17, .36, .13] }),
    snowpine: (l) => conifer(l, { seed: 5, h: 3.5, k: 1.7, bark: [.27, .21, .17], lo: [.07, .13, .1], hi: [.2, .32, .22], snow: 1 }),
    bush: (l) => shrub(l, { seed: 3, lo: [.13, .19, .09], hi: [.34, .43, .2] }),
    grass: (l) => tuft(l, { seed: 9, n: 64, r: .5, h: .34, w: .012, lo: G0, hi: G1, dry: DRY }),
    lawn: (l) => tuft(l, { seed: 19, n: 42, r: .46, h: .31, w: .0125, lo: G0, hi: G1, dry: DRY }),
    lawnN: (l) => tuft(l, { seed: 23, n: 46, r: .48, h: .29, w: .0105, lo: G0, hi: G1, dry: DRY }),
    kusa: (l) => tuft(l, { u: -6, seed: 13, n: 26, r: .2, h: .86, w: .034, lo: [.05, .11, .025], hi: [.31, .47, .11], dry: [.31, .47, .11] }),
    ledge: (l) => tuft(l, { seed: 37, n: 18, r: .22, h: .3, w: .02, lo: G0, hi: G1, dry: DRY }),
    flower: (l) => bloom(l, { seed: 7 }),
    reed: (l) => cross(l, { seed: 8, h: .85, r: .28, hi: [.55, .6, .28], cell: 5 })
  };
  return { DEF, atlas, has: (id) => !!DEF[id] };
})();
