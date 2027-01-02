/* ハコニワギア : 対戦の見せ方(カメラ・弾・爆発・登場/決着の演出) */
(function (g) {
  'use strict';
  const HG = g.HG, T = g.THREE, PI = Math.PI, V3 = T.Vector3;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), R = (a, b) => a + Math.random() * (b - a);
  const cols = new Map(), col = h => { if (!cols.has(h)) cols.set(h, new T.Color(h)); return cols.get(h); };
  const FIRE = new T.Color(1, 0.3, 0.045), TEAM = [0xff7a2a, 0x2fa4ff, 0xffc83a, 0x7a7cff];
  const hot = (h, k) => { const c = col(h).clone(); return c.lerp(FIRE, k === undefined ? 0.4 : k); };

  /* 弾や設置物の小さなモデル */
  const PAL = { F: { c: 0x343a46, f: 'frame' }, M: { c: 0xc0c6d0, f: 'metal' }, W: { c: 0xe8ecf2, f: 'paint' }, R: { c: 0xd22a30, f: 'paint' }, D: { c: 0x1a1d24, f: 'satin' } };
  const props = {};
  function prop(kind, color) {
    const key = kind + color;
    if (!props[key]) {
      const P = new HG.Part(Object.assign({ X: { c: color, f: 'glow' }, C: { c: color, f: 'paint' } }, PAL));
      if (kind === 'bomb') { P.sph('D', 0.36, 0.36, 0.36, 0, 0, 0); P.lathe('F', [[0.3, -0.1], [0.42, -0.1], [0.42, 0.1], [0.3, 0.1]], 0, 0, 0, { s: 20 }); P.tor('X', 0.425, 0.035, 0, 0, 0, { ax: 'y', g: 6 }); P.cyl('X', 0.12, 0.12, 0.1, 0, 0.36, 0, { g: 6 }); P.cyl('X', 0.12, 0.12, 0.1, 0, -0.36, 0, { g: 6 }); }
      if (kind === 'missile') { P.lathe('W', [[0, -0.5], [0.13, -0.5], [0.13, 0.25], [0, 0.6]], 0, 0, 0, { ax: 'z', s: 14 }); P.lathe('R', [[0.05, 0.42], [0.1, 0.32], [0.135, 0.24], [0.135, 0.12]].reverse(), 0, 0, 0, { ax: 'z', s: 14, b: 0 }); [0, 1, 2, 3].forEach(i => P.box('R', 0.03, 0.34, 0.22, Math.sin(i * PI / 2) * 0.16, Math.cos(i * PI / 2) * 0.16, -0.4, { r: [0, 0, -i * PI / 2], b: 0.008 })); }
      if (kind === 'disc') { P.lathe('M', [[0, -0.06], [0.36, -0.05], [0.56, 0], [0.36, 0.05], [0, 0.06]], 0, 0, 0, { s: 30, b: 0.012 }); P.tor('X', 0.45, 0.035, 0, 0, 0, { ax: 'y', g: 7 }); for (let i = 0; i < 10; i++) P.box('M', 0.16, 0.03, 0.16, Math.cos(i * PI / 5) * 0.57, 0, Math.sin(i * PI / 5) * 0.57, { r: [0, -i * PI / 5 + 0.6, 0], b: 0.008 }); }
      if (kind === 'mine') { P.lathe('D', [[0, 0], [0.62, 0], [0.7, 0.08], [0.5, 0.24], [0.2, 0.3], [0, 0.3]], 0, 0, 0, { s: 24 }); P.lathe('C', [[0.5, 0.1], [0.66, 0.1], [0.62, 0.17], [0.5, 0.2]], 0, 0, 0, { s: 24, b: 0.01 }); for (let i = 0; i < 4; i++) P.box('F', 0.5, 0.09, 0.16, Math.cos(i * PI / 2) * 0.66, 0.05, Math.sin(i * PI / 2) * 0.66, { r: [0, -i * PI / 2, 0], b: 0.02 }); P.sph('X', 0.15, 0.13, 0.15, 0, 0.31, 0, { g: 10 }); }
      if (kind === 'pod') { P.sph('F', 0.34, 0.3, 0.34, 0, 0, 0); P.tor('C', 0.36, 0.06, 0, 0, 0, { ax: 'y' }); P.sph('X', 0.16, 0.12, 0.16, 0, 0.24, 0, { g: 8 }); for (let i = 0; i < 3; i++) P.box('M', 0.2, 0.08, 0.1, Math.cos(i * 2.094) * 0.44, 0, Math.sin(i * 2.094) * 0.44, { r: [0, -i * 2.094, 0], b: 0.02 }); }
      if (kind === 'orb') { P.sph('X', 1, 1, 1, 0, 0, 0, { g: 2.6 }); }
      if (kind === 'dark') { P.sph('D', 0.86, 0.86, 0.86, 0, 0, 0, { ro: 0.1 }); P.tor('X', 1, 0.07, 0, 0, 0, { g: 7 }); P.tor('X', 1, 0.05, 0, 0, 0, { ax: 'y', g: 5 }); }
      if (kind === 'bub') { P.tor('X', 1, 0.05, 0, 0, 0, { g: 5 }); P.tor('X', 1, 0.05, 0, 0, 0, { ax: 'y', g: 4 }); P.tor('X', 1, 0.05, 0, 0, 0, { ax: 'x', g: 4 }); P.sph('X', 0.3, 0.3, 0.3, 0, 0, 0, { g: 5 }); }
      if (kind === 'hoop') { P.tor('X', 1, 0.16, 0, 0, 0, { g: 5 }); }
      if (kind === 'sword') { P.prism('X', [[-0.14, -1], [0.14, -1], [0.2, 0.3], [0, 1.5], [-0.2, 0.3]], 0.09, 0, 0, 0, { r: [Math.PI / 2, 0, 0], g: 3.4, b: 0.02 }); P.box('W', 0.8, 0.12, 0.16, 0, 0, -0.95, { b: 0.03 }); }
      if (kind === 'cube') { P.box('C', 1.5, 1.5, 1.5, 0, 0, 0, { b: 0.16 }); [-1, 1].forEach(s => { P.box('F', 0.95, 0.95, 0.08, 0, 0, s * 0.75, { b: 0.05 }); P.box('F', 0.08, 0.95, 0.95, s * 0.75, 0, 0, { b: 0.05 }); P.box('F', 0.95, 0.08, 0.95, 0, s * 0.75, 0, { b: 0.05 }); P.box('X', 0.5, 0.5, 0.1, 0, 0, s * 0.76, { b: 0.04, g: 4 }); P.box('X', 0.1, 0.5, 0.5, s * 0.76, 0, 0, { b: 0.04, g: 4 }); P.box('X', 0.5, 0.1, 0.5, 0, s * 0.76, 0, { b: 0.04, g: 4 }); }); }
      if (kind === 'gate') { P.lathe('F', [[1.5, -0.3], [2.1, -0.3], [2.3, 0], [2.1, 0.3], [1.5, 0.3]], 0, 0, 0, { s: 32 }); P.tor('X', 2.2, 0.06, 0, 0.1, 0, { ax: 'y', g: 6 }); [-1, 1].forEach(s => { P.cyl('M', 0.85, 0.95, 1.8, s * 0.9, 0.4, 0, { r: [0, 0, -s * 0.35] }); P.ring('C', 1.02, 0.8, 0.3, s * 1.2, 1.25, 0, { r: [0, 0, -s * 0.35] }); }); }
      if (kind === 'drone') { P.lathe('C', [[0, -0.1], [0.3, -0.07], [0.4, 0], [0.26, 0.1], [0, 0.16]], 0, 0, 0, { s: 22 }); P.sph('X', 0.1, 0.1, 0.1, 0, 0, 0.36, { g: 8 }); P.ring('M', 0.07, 0.045, 0.34, 0, -0.1, 0.36, { ax: 'z', s: 10 }); [-1, 1].forEach(s => { P.box('F', 0.36, 0.05, 0.12, s * 0.46, 0.04, 0, { b: 0.012 }); P.tor('M', 0.2, 0.025, s * 0.72, 0.06, 0, { ax: 'y' }); P.cyl('X', 0.17, 0.17, 0.01, s * 0.72, 0.06, 0, { g: 1.2, b: 0 }); }); }
      props[key] = P.build();
    }
    return props[key];
  }

  class FX {
    constructor(view) {
      this.v = view; this.marks = []; this.lights = [];
      this.p = new HG.Particles(2400, view.gfx.smokeTex); this.b = new HG.Beams(900); this.f = new HG.Flats(160);
      view.scene.add(this.p.mesh, this.b.mesh, this.f.mesh);
      for (let i = 0; i < 3; i++) { const l = new T.PointLight(0xffffff, 0, 22, 1.8); l.userData = { t: 0, life: 1, k: 0 }; view.scene.add(l); this.lights.push(l); }
    }
    clear() { this.marks = []; this.p.clear(); this.lights.forEach(l => { l.intensity = 0; l.userData.t = 9; }); }
    light(x, y, z, c, k, life) { const l = this.lights.reduce((a, b) => (a.intensity <= b.intensity ? a : b)); l.position.set(x, y, z); l.color.copy(c); Object.assign(l.userData, { t: 0, life, k }); l.intensity = k; }
    glow(x, y, z, c, s0, s1, life, a) { this.p.emit(0, x, y, z, 0, 0, 0, life, s0, s1, c, a === undefined ? 1 : a); }
    spark(x, y, z, h, sp, life) { const c = typeof h === 'number' ? col(h) : h, a = R(0, 6.28), u = R(-0.2, 1); this.p.emit(1, x, y, z, Math.cos(a) * sp * R(0.4, 1), u * sp, Math.sin(a) * sp * R(0.4, 1), life * R(0.6, 1), 0.055, 0.02, SPK.copy(c).multiplyScalar(4), 1, { grav: 18, drag: 1.2, st: 0.045 }); }
    smoke(x, y, z, s, a, c, o) { a *= 0.55; this.p.emit(2, x, y, z, R(-0.6, 0.6), R(0.6, 1.8), R(-0.6, 0.6), R(1, 1.9), s * 0.45, s, c || GREY, a, Object.assign({ drag: 0.8, rv: R(-0.6, 0.6) }, o)); }
    fire(x, y, z, vx, vy, vz, s0, s1, life, c, a, o) { this.p.emit(3, x, y, z, vx, vy, vz, life, s0, s1, c || FIRE, a || 1, Object.assign({ drag: 3.4, rv: R(-1.5, 1.5) }, o)); }
    mark(ty, x, y, z, s, life, c, a, grow) { this.marks.push({ ty, x, y, z, s, life, t: 0, c, a, grow: grow || 0, rot: R(0, 6.28) }); if (this.marks.length > 60) this.marks.shift(); }
    dust(x, y, z, n, s, v) { if (this.v.art && this.v.art.puff(x, y, z, s, n)) return; for (let i = 0; i < n; i++) { const a = R(0, 6.28); this.p.emit(2, x + Math.cos(a) * 0.4, y + 0.25, z + Math.sin(a) * 0.4, Math.cos(a) * v, R(0.2, 0.9), Math.sin(a) * v, R(0.5, 0.95), s * 0.4, s, DUST, 0.34, { drag: 3.5, rv: R(-1, 1) }); } }
    explode(x, y, z, r, h) {
      const c = hot(h, 0.14), gnd = y < 1.4, pic = this.v.art && this.v.art.explode(x, y, z, r, h);
      if (!pic) {
      this.p.emit(4, x, y + 0.5, z, 0, 0, 0, 0.2, r * 0.9, r * 2.6, SPK2.copy(c).multiplyScalar(2), 1.3); this.p.emit(6, x, y + 0.5, z, 0, 0, 0, 0.34, r * 0.4, r * 1.9, SPK2, 1.3); this.p.emit(6, x, y + 0.5, z, 0, 0, 0, 0.5, r * 0.2, r * 2.5, SPK2, 0.6, { delay: 0.07 });
      this.light(x, y + 0.8, z, c.clone().lerp(WHITE, 0.1), 1.7 + r * 0.5, 0.5);
      this.glow(x, y + 0.3, z, WHITE.clone().multiplyScalar(0.5).add(c), r * 0.5, r * 0.95, 0.08);
      this.glow(x, y + 0.3, z, c.clone().multiplyScalar(0.34), r * 1.2, r * 2.3, 0.45, 0.7);
      for (let i = 0; i < 13; i++) { const a = R(0, 6.28), u = R(-0.1, 1), q = Math.sqrt(1 - Math.min(1, u * u)), v = r * R(1.2, 3.6); this.fire(x + Math.cos(a) * r * 0.16, y + 0.2 + u * r * 0.16, z + Math.sin(a) * r * 0.16, Math.cos(a) * q * v, u * v * 0.9 + 0.8, Math.sin(a) * q * v, r * R(0.2, 0.32), r * R(0.5, 0.82), R(0.6, 1.2), c, 1, { delay: R(0, 0.07) }); }
      for (let i = 0; i < 4; i++) { const a = R(0, 6.28); this.p.emit(2, x + Math.cos(a) * r * 0.3, y + R(0.2, 0.8), z + Math.sin(a) * r * 0.3, Math.cos(a) * r * 0.9, R(1, 2.6), Math.sin(a) * r * 0.9, R(1, 1.9), r * 0.3, r * R(0.6, 0.85), SOOT, 0.26, { drag: 1.8, delay: R(0.05, 0.2), rv: R(-0.5, 0.5) }); }
      }
      if (pic) this.light(x, y + 0.8, z, c.clone().lerp(WHITE, 0.1), 1.5 + r * 0.45, 0.45);
      for (let i = 0; i < 24; i++) this.spark(x, y + 0.2, z, c, r * R(3, 7.5), R(0.4, 0.95));
      for (let i = 0; i < 7; i++) { const a = R(0, 6.28); this.p.emit(5, x, y + 0.3, z, Math.cos(a) * r * R(1, 3.4), R(4, 11), Math.sin(a) * r * R(1, 3.4), R(0.7, 1.2), R(0.06, 0.15), 0.05, SOOT, 1, { grav: 24, rv: R(-9, 9) }); }
      if (gnd) { const fy = Math.max(0, y - 0.5); this.mark(3, x, 0.05 + (fy > 0.7 ? fy : 0), z, r * 1.9, 0.42, c.clone().multiplyScalar(1.4), 1, 1); this.mark(0, x, 0.03, z, r * 0.95, 11, new T.Color(Math.random(), 0, 0), 0.9); }
      const s = this.v.project(x, y, z); if (s) this.v.gfx.wave(s.u, s.v, clamp((r * 1.5) / s.d, 0.05, 0.4), Math.min(1.4, r * 0.34));
      this.v.shake = Math.max(this.v.shake, 0.16 + r * 0.075);
    }
    impact(x, y, z, h, big) {
      /* 星形の閃光・広がる輪・放射状の火花 */
      const c = col(h), k = big ? 1.7 : 1, pic = this.v.art && this.v.art.impact(x, y, z, h, big); if (!pic) this.glow(x, y, z, SPK2.copy(c).multiplyScalar(2.4), 0.5 * k, 1.2 * k, 0.14); if (!pic) this.p.emit(4, x, y, z, 0, 0, 0, 0.17, 1.0 * k, 2.3 * k, SPK2, 1.2, { rot: R(-0.5, 0.5) }); this.p.emit(6, x, y, z, 0, 0, 0, big ? 0.3 : 0.2, 0.3, 1.7 * k, SPK2, 1.1);
      for (let i = 0; i < (big ? 18 : 7); i++) { const a = R(0, 6.28), b = R(-0.5, 1.2), v = R(8, 16) * k; this.p.emit(1, x, y, z, Math.cos(a) * Math.cos(b) * v, Math.sin(b) * v, Math.sin(a) * Math.cos(b) * v, R(0.16, 0.32), 0.09 * k, 0.02, SPK.copy(i % 3 ? c : WHITE).multiplyScalar(4), 1, { drag: 4, st: 0.07 }); }
      if (big) for (let i = 0; i < 5; i++) this.fire(x + R(-0.3, 0.3), y + R(-0.3, 0.3), z + R(-0.3, 0.3), R(-3, 3), R(0, 3), R(-3, 3), 0.4, 1.1, 0.35, c, 0.9);
    }
    update(dt) {
      this.p.update(dt);
      this.lights.forEach(l => { const u = l.userData; u.t += dt; l.intensity = u.t < u.life ? u.k * Math.pow(1 - u.t / u.life, 1.6) : 0; });
      this.marks = this.marks.filter(m => { m.t += dt; if (m.t >= m.life) return false; const k = m.t / m.life; this.f.add(m.ty, m.x, m.y, m.z, m.grow ? m.s * (0.2 + 0.8 * (1 - (1 - k) * (1 - k))) : m.s, m.rot, m.c, m.a * (m.grow ? 1 - k : Math.min(1, (1 - k) * 4))); return true; });
    }
  }
  /* 弾の形が使う光の道具。c=銃の色 */
  const WH = new T.Color(1, 1, 1), FOE = new T.Color(1, 0.12, 0.08), E0 = {
    trail(p, u, l, w, a) { this.B.add(p.x - u.x * l, p.y - u.y * l, p.z - u.z * l, p.x, p.y, p.z, w, this.c, a * 0.75); },
    beam(p, u, l, w, a, white) { this.B.add(p.x - u.x * l, p.y - u.y * l, p.z - u.z * l, p.x, p.y, p.z, w, white ? WH : this.c, a); },
    line(a, b, w, k) { this.B.add(a[0], a[1], a[2], b[0], b[1], b[2], w, this.c, k); },
    flash(p, s) { this.B.add(p.x, p.y - 0.01, p.z, p.x, p.y + 0.01, p.z, s, this.c, 1.2); },
    ember(x, y, z, s) { if (Math.random() < 0.5 * this.p) this.F.glow(x, y, z, this.c, s, 0.05, 0.4); },
    flame(x, y, z, vx, vy, vz, k) { if (Math.random() < 0.55 * this.p) this.F.fire(x, y, z, vx, vy, vz, 0.3 * k + 0.1, 0.9 * k + 0.25, 0.34, this.c, 0.85); }
  };
  const SPK = new T.Color(), SPK2 = new T.Color(), WHITE = new T.Color(1, 1, 1), GREY = new T.Color(0.42, 0.42, 0.44), DUST = new T.Color(0.5, 0.47, 0.42), SOOT = new T.Color(0.075, 0.07, 0.068);

  class View {
    constructor(canvas, overlay) {
      this.canvas = canvas; this.overlay = overlay;
      /* 射出中のカメラは、発射台ではなく着地側を写す（入力の向きが回らないように） */
  HG.camPos = r => !r.cube || r.cube.p > 0 ? r : r.cube.p < 0 ? { x: r.cube.sx, y: 0, z: r.cube.sz } : { x: r.cube.tx, y: 0, z: r.cube.tz };
  HG.shared.uPx = { value: 600 };
      HG.shared.uCutP = { value: [new T.Vector4(0, -99, 0, 0), new T.Vector4(0, -99, 0, 0)] };
      this.gfx = new HG.Gfx(canvas); this.gl = this.gfx.gl;
      this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(36, 1, 0.5, 420); this.cam.layers.enable(2); this.cam.layers.enable(3);
      const sun = this.sun = new T.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.normalBias = 0.035; sun.shadow.bias = -0.0003;
      this.rimL = new T.DirectionalLight(0xffffff, 1);
      this.scene.add(sun, sun.target, this.rimL);
      this.fx = new FX(this); this.art = HG.Art ? new HG.Art(this) : null;
      this.pm = HG.uber(false);
      this.t = 0; this.yaw = PI; this.shake = 0; this.gears = []; this.objs = new Map(); this.decoys = [null, null]; this.units = []; this.domes = [];
      this.auto = true; this.setQuality('auto'); this.spin = 0.5; this.spinV = 0.25; this.G = {};
    }
    setQuality(q) {
      const touch = g.matchMedia && g.matchMedia('(pointer:coarse)').matches;
      this.auto = q === 'auto'; this.gfx.scale = 1; this.gfx.quality(this.auto ? (touch ? 'mid' : 'high') : q); if (this.auto) try { const k = JSON.parse(localStorage.getItem('hakoniwa-gq') || 'null'); if (k && HG.QUALITY[k[0]] && k[1] > 0.5 && k[1] <= 1) { this.gfx.quality(k[0]); this.gfx.scale = k[1]; } } catch (e) { /* 読めない端末 */ } this.adapt0();
      const s = this.gfx.q.shadow, S = this.sun.shadow; S.mapSize.set(s, s); if (S.map) { S.map.dispose(); S.map = null; }
    }
    adapt0() { this.aT = -1.2; this.aN = 0; }
    /* 自動画質: 48fpsを切ったら解像度→機能の順に下げる */
    adapt(dt) {
      if (!this.auto) return;
      this.aT += dt; if (this.aT > 0) this.aN++;
      if (this.aT < 1.5) return;
      const fps = this.aN / this.aT, G = this.gfx; this.fps = fps; this.aT = 0; this.aN = 0;
      /* 対戦の途中で画質が切り替わると画面がちらつくので、変えるのは始まる前か、ひどく重いときだけ。結果は端末に覚えておく */
      if (fps >= 48 || (this.mode === 'battle' && !this.demo && this.calm && fps >= 24)) return;
      if (G.scale > 0.66) G.scale = Math.max(0.62, G.scale * (fps < 30 ? 0.74 : 0.86));
      else if (G.level === 'high') { G.scale = 0.85; G.quality('mid'); } else if (G.level === 'mid') { G.scale = 0.9; G.quality('low'); }
      this.adapt0(); this.aT = -0.5; try { localStorage.setItem('hakoniwa-gq', JSON.stringify([G.level, G.scale])); } catch (e) { /* 保存できない端末 */ }
    }

    useArena(key, A) {
      if (this.arena && this.arena.key === key) return;
      if (this.arena) { if (this.arena.key === 'garage') { this.keep = this.arena; this.scene.remove(this.arena.group); } else this.arena.dispose(); }
      if (key === 'garage' && this.keep) { this.arena = this.keep; this.keep = null; } else this.arena = HG.buildArena(this.gfx, key, A);
      this.scene.add(this.arena.group); this.scene.environment = this.arena.env;
      const n = this.arena.info, S = this.sun, h = A ? A.half : 8;
      S.color.set(n.sun[0]); S.intensity = n.sun[1]; S.position.set(n.sun[2], n.sun[3], n.sun[4]).normalize().multiplyScalar(60); this.rimL.color.set(n.rim[0]); this.rimL.intensity = n.rim[1]; this.rimL.position.set(n.rim[2], n.rim[3], n.rim[4]);
      const c = S.shadow.camera, e = h * 1.5 + 2; c.left = c.bottom = -e; c.right = c.top = e; c.near = 10; c.far = 110; c.updateProjectionMatrix();
      this.scene.fog = new T.FogExp2(n.fog[0], n.fog[1]); this.gfx.useRefl = !!n.refl;
      this.fx.p.U.uSun.value.set(n.smoke).multiplyScalar(0.55); this.fx.p.U.uAmb.value.set(n.amb).multiplyScalar(0.8);
    }
    resize() { this.gfx.size(); this.cam.aspect = this.gfx.w / this.gfx.h; const tall = this.cam.aspect < 1; const b = this.show >= 0 || this.demo ? 0 : this.pad || 0; this.shift = this.demo ? (tall ? 0 : 0.05) : this.show >= 0 ? 0 : tall ? 0.09 * (1 - b) - b : 0.17; this.reg = 1 - b; if (this.mode === 'battle') this.cam.fov = tall ? (360 / PI) * Math.atan(Math.tan(25.5 * PI / 180) / (1 - b)) : 45; this.cam.updateProjectionMatrix(); const E = this.cam.projectionMatrix.elements; if (this.mode === 'garage') { if (tall) E[9] -= 0.46; else E[8] -= 0.42; } else if (this.mode === 'battle') E[9] += this.shift; else if (this.mode === 'stage' && this.up) E[9] -= 0.5; this.cam.projectionMatrixInverse.copy(this.cam.projectionMatrix).invert(); HG.shared.uPx.value = 0.5 * this.gfx.H * this.cam.projectionMatrix.elements[5]; }
    project(x, y, z) { const v = _v.set(x, y, z).project(this.cam); if (v.z > 1 || v.z < -1) return null; return { u: (v.x + 1) / 2, v: (v.y + 1) / 2, d: _v.set(x, y, z).distanceTo(this.cam.position) }; }

    drop() {
      if (this.art) this.art.end();
      this.gears.forEach(x => x && x.dispose()); this.gears = [];
      this.decoys.forEach(x => x && x.dispose()); this.decoys = [null, null];
      this.units.forEach(u => u.all.forEach(m => { this.scene.remove(m); if (m.material) m.material.dispose(); })); this.units = [];
      this.objs.forEach(o => this.scene.remove(o)); this.objs.clear(); Object.values(this.cubes || {}).forEach(o => this.scene.remove(o)); this.cubes = {};
      this.domes.forEach(d => { this.scene.remove(d.m); d.m.material.dispose(); }); this.domes = [];
      this.fx.clear(); this.overlay.textContent = '';
    }

    /* ---------- 格納庫 ---------- */
    preview(lo, dt, slot) {
      if (this.mode !== 'garage') { this.drop(); this.useArena('garage'); this.mode = 'garage'; this.pKey = ''; this.adapt0(); }
      const key = HG.SLOTS.map(s => lo[s]).join();
      if (key !== this.pKey && this.gears[0] && !HG.RIG.ready(lo)) { if (this.pWait !== key) { this.pWait = key; HG.RIG.need(lo).catch(() => { if (this.pWait === key) { this.pKey = ''; this.gears[0].dispose(); this.gears[0] = null; } }); } } /* 読み込みが済むまで、いまの機体を見せておく */
      else if (key !== this.pKey) { const f = this.gears[0]; if (f) f.dispose(); const x = this.gears[0] = new HG.Gear(lo); this.scene.add(x.root); this.build = this.pKey ? 0 : 0; this.pKey = key; }
      this.t += dt; HG.shared.uTime.value = this.t;
      const x = this.gears[0], hov = 0.02;
      this.spin += this.spinV * dt; this.spinV = lerp(this.spinV, 0.28, Math.min(1, dt * 1.2));
      x.root.position.y = hov; x.root.rotation.y = this.spin;
      x.update(dt, { vx: 0, vz: 0, vy: 0, face: 0, ground: true, idle: true, aim: 0 });
      this.build = Math.min(4.6, this.build + dt * 7.5); x.U.uBuild.value = this.build >= 4.5 ? 1e4 : this.build; x.U.uRim.value.setRGB(0.1, 0.45, 1).multiplyScalar(this.build < 4.5 ? 1 : 0.35);
      this.resize();
      const a = this.cam.aspect, W = { body: [1.95, 0.86], main: [1.75, 0.78], sub: [1.75, 0.78], back: [2.0, 0.82], legs: [1.1, 0.8] }[slot] || [1.6, 1], tall = a < 1, base = tall ? Math.max(18.5, 8.6 / a) : Math.max(9.2, 8 / (a * 0.56) * 0.9);
      if (tall) { W[0] = 1.55 + (W[0] - 1.55) * 0.3; W[1] = 1 - (1 - W[1]) * 0.35; } this.pz = lerp(this.pz || base, base * W[1], Math.min(1, dt * 4)); this.py = lerp(this.py || 1.6, W[0], Math.min(1, dt * 4));
      const c = this.cam; if (c.fov !== 26) { c.fov = 26; c.updateProjectionMatrix(); }
      c.position.set(Math.sin(this.t * 0.17) * 0.5, this.py + 0.9 + Math.sin(this.t * 0.23) * 0.1, this.pz); c.lookAt(0, this.py - 0.02, 0); c.updateMatrixWorld();
      this.arena.update(dt, this.t, null, null);
      this.fx.f.begin(); this.fx.b.begin(); this.fx.f.add(4, 0, 0.04, 0, 1.5, 0, WHITE, 0.5); this.fx.update(dt); this.fx.f.end(); this.fx.b.end();
      this.finish(dt, this.pz);
    }
    /* 会話の背景: ステージをゆっくり眺める */
    stage(key, A, dt, up) { /* up=縦画面の上半分に、ステージ全体を見おろして映す */
      if (this.mode !== 'stage' || !this.arena || this.arena.key !== key) { this.drop(); this.useArena(key, A); this.mode = 'stage'; this.adapt0(); }
      this.t += dt; HG.shared.uTime.value = this.t; if (this.cam.fov !== 44) this.cam.fov = 44; this.up = !!up && this.gfx.w < this.gfx.h; this.resize();
      const y = this.t * 0.05 + 0.6, r = A.half * 0.9, c = this.cam; if (this.up) { const q = A.half * 2.3; c.position.set(Math.sin(y) * q, A.half * 1.5, Math.cos(y) * q); c.lookAt(0, 0.5, 0); } else { const hi = key === 'park' ? 9.5 : 6.2; c.position.set(Math.sin(y) * r, hi, Math.cos(y) * r); c.lookAt(-Math.sin(y) * (hi > 7 ? 14 : 8), 3.2, -Math.cos(y) * (hi > 7 ? 14 : 8)); } c.updateMatrixWorld();
      this.arena.update(dt, this.t, null, this); this.fx.b.begin(); this.fx.f.begin(); this.fx.update(dt); this.fx.b.end(); this.fx.f.end(); HG.shared.uCutP.value.forEach(q => { q.w = 0; });
      this.finish(dt, this.up ? A.half * 2.7 : 7);
    }
    drag(dx) { this.spinV = clamp(dx * 22, -9, 9); this.spin += dx * 2.4; }

    /* ---------- 対戦 ---------- */
    /* 対戦で使う描画プログラムを、始まる前に全部作っておく(光の数がステージで違うので、ステージごとに行う) */
    warm(key) {
      if (this.warmed === key) return; this.warmed = key;
      const f = HG.fx; if (!this.kept) { const G = this.kept = new T.Group(); [f.burst(0xffffff), f.shell(0xffffff, 16), f.shell(0xffffff, 22), f.plate(0xffffff), f.plume(0xffffff), f.pillar(0xffffff), f.well(0xffffff), f.holo(0xffffff)].forEach(m => { const q = new T.Mesh(GEO.plane, m); q.scale.setScalar(0.001); q.frustumCulled = false; G.add(q); }); const p = new T.Mesh(prop('bomb', 0xffffff), this.pm); p.scale.setScalar(0.001); G.add(p); const u = HG.bubbleArt(this.pm, 0xffffff).G; u.scale.setScalar(0.001); u.traverse(o => { o.frustumCulled = false; }); G.add(u); }
      this.scene.add(this.kept); this.gl.compile(this.scene, this.cam); this.scene.remove(this.kept);
    }
    setBattle(bt, key) {
      this.drop(); this.mode = 'battle'; this.useArena(key, bt.arena); this.arena.obs.forEach(q => q.forEach(o => { o.visible = true; o.position.set(0, 0, 0); })); this.jolt = {};
      this.readyMax = Math.max(0.01, bt.ready); this.ko = null; this.shake = 0; this.adapt0();
      bt.robots.forEach((r, i) => { this.gears[i] = this.makeGear(r, i); this.units[i] = this.makeUnits(i); });
      if (this.art) this.art.begin(bt);
      const a = HG.camPos(bt.robots[0]), b = HG.camPos(bt.foe(0)); this.yaw = Math.atan2(b.x - a.x, b.z - a.z);
      this.resize(); this.frame(bt, 0, true); this.warm(key);
    }
    makeGear(r, i) { const x = new HG.Gear(r.loadout); x.ver = r.ver; x.face = r.face; x.U.uRim.value.set(TEAM[i]).multiplyScalar(i % 2 ? 1.5 : 0.9); this.scene.add(x.root); return x; }
    makeUnits(i) {
      const add = (geo, mat, o) => { const m = new T.Mesh(geo, mat); m.visible = false; m.renderOrder = 18; Object.assign(m, o); this.scene.add(m); return m; };
      const bubble = add(GEO.sph, HG.fx.shell(TEAM[i], 16)), plates = new T.Group(); plates.visible = false; this.scene.add(plates);
      const pm = HG.fx.plate(0x6fe6ff); for (let k = 0; k < 3; k++) { const m = new T.Mesh(GEO.plate, pm); m.rotation.y = k * PI * 2 / 3; m.renderOrder = 18; plates.add(m); }
      const drone = add(prop('drone', 0x38bdf8), this.pm, { renderOrder: 0, castShadow: true });
      const arc = add(GEO.arc, HG.fxMat('float x=vUv.x,y=vUv.y;float k=smoothstep(a*1.5-.75,a*1.5-.05,x)*smoothstep(a*1.5+.06,a*1.5,x);float r=smoothstep(0.,.25,y)*smoothstep(1.,.86,y);gl_FragColor=vec4((c*2.4+vec3(3.)*smoothstep(.75,.92,y))*k*r*(.55+.6*vn(vec2(x*30.,y*3.),64.)),1.);', 0xe879f9));
      return { bubble, plates, drone, arc, arcT: 1, all: [bubble, plates, drone, arc] };
    }
    dome(x, y, z, r, c, life) { const m = new T.Mesh(GEO.sph, HG.fx.shell(c, 22)); m.position.set(x, y, z); m.renderOrder = 17; this.scene.add(m); this.domes.push({ m, r, t: 0, life }); }
    popup(text, x, y, z, cls) {
      const s = this.project(x, y, z);
      if (!s || this.overlay.childElementCount > 26) return;
      const d = document.createElement('div'); d.className = 'pop ' + cls; d.textContent = text;
      d.style.left = s.u * 100 + '%'; d.style.top = (1 - s.v) * 100 + '%'; d.style.setProperty('--dx', (Math.random() * 60 - 30).toFixed(0) + 'px');
      this.overlay.appendChild(d); setTimeout(() => d.remove(), cls.startsWith('call') ? 1300 : 900);
    }

    event(e, bt) {
      const F = this.fx, r = e.idx !== undefined ? bt.robots[e.idx] : null, G = e.idx !== undefined ? this.gears[e.idx] : null;
      if (e.t === 'boom') F.explode(e.x, e.y, e.z, e.radius * (e.col === undefined ? 1.15 : 0.72), e.color || 0xfacc15);
      else if (e.t === 'hit') {
        const big = e.dmg > 60; const by = bt.foe ? bt.foe(e.idx) : null, ic = by && by.p ? by.p.main.color : 0xffb35c; F.impact(e.x + R(-0.3, 0.3), e.y - 0.3 + R(-0.4, 0.4), e.z + R(-0.3, 0.3), ic, big);
        G.U.uFlash.value = Math.max(G.U.uFlash.value, big ? 0.55 : 0.2); G.blk = big ? 0.3 : 0.16; this.shake = Math.max(this.shake, e.idx === 0 ? Math.min(0.5, 0.1 + e.dmg / 260) : Math.min(0.36, e.dmg / 320)); if (this.dmg) this.popup(HG.D(e.dmg), e.x, e.y + 1.3, e.z, (e.idx === 0 ? 'mine' : 'foe') + (big ? ' heavy' : ''));
        if (big) { this.shake = Math.max(this.shake, e.idx === 0 ? 0.42 : 0.24); this.hitCa = 1; if (this.art) this.art.lines('fx_focusline', 0.3, 0.55); }
      } else if (e.t === 'shot') {
        G.kick(e.kind === 'flame' ? 0.12 : 0.55); const w = r.p.main, c = col(HG.deep(w.color)), m = G.muzzleAt(_a); if (this.art) this.art.fired(e.idx, m.x, m.y, m.z);
        if (e.quiet) { /* 連射中は控えめに */ } else if (e.kind !== 'flame') { const big = w.cd > 0.9 ? 1.5 : 1, fx = Math.sin(r.face), fz = Math.cos(r.face); F.glow(m.x, m.y, m.z, SPK2.copy(c).multiplyScalar(2.2), 0.6 * big, 1.5 * big, 0.1); F.p.emit(4, m.x + fx * 0.3, m.y, m.z + fz * 0.3, 0, 0, 0, 0.11, 0.9 * big, 2.0 * big, SPK2, 1.1); F.p.emit(6, m.x + fx * 0.5, m.y, m.z + fz * 0.5, fx * 3, 0, fz * 3, 0.16, 0.2, 0.7 * big, SPK2, 0.9); for (let i = 0; i < 5; i++) F.p.emit(1, m.x, m.y, m.z, fx * R(6, 13) + R(-3, 3), R(-1, 3), fz * R(6, 13) + R(-3, 3), 0.25, 0.07, 0.02, SPK.copy(c).multiplyScalar(4), 1, { st: 0.06, drag: 2 }); for (let i = 0; i < 2; i++) F.smoke(m.x, m.y, m.z, 0.7, 0.3, undefined, { drag: 2 }); F.light(m.x, m.y, m.z, c, 2.4, 0.12); }
      } else if (e.t === 'rail') { G.kick(1.3); const m = G.muzzleAt(_a), c = col(0x22d3ee); F.glow(m.x, m.y, m.z, c.clone().multiplyScalar(4), 1.2, 2.6, 0.16); F.light(m.x, m.y, m.z, c, 5, 0.3); for (let i = 0; i < 14; i++) F.spark(m.x, m.y, m.z, c, 11, 0.5); this.shake = Math.max(this.shake, 0.3); }
      else if (e.t === 'bomb') G.toss();
      else if (e.t === 'block') { F.glow(e.x, e.y, e.z, col(0x67e8f9).clone().multiplyScalar(2), 0.4, 1.1, 0.16); for (let i = 0; i < 5; i++) F.spark(e.x, e.y, e.z, 0x67e8f9, 7, 0.3); }
      else if (e.t === 'down') { if (this.art) this.art.lines('fx_focusline', 0.42, 0.8); if (!bt.over && r.hp > 0) this.popup('DOWN', e.x, e.y + 3.6, e.z, 'call dn'); for (let i = 0; i < 26; i++) F.spark(e.x, e.y + 1.4, e.z, 0xffc070, 12, 0.8); F.light(e.x, e.y + 2, e.z, FIRE, 2.2, 0.45); for (let i = 0; i < 5; i++) F.fire(e.x + R(-0.5, 0.5), e.y + R(0.8, 1.9), e.z + R(-0.5, 0.5), R(-2, 2), R(0.5, 3), R(-2, 2), 0.35, R(0.8, 1.3), R(0.4, 0.8)); this.shake = Math.max(this.shake, 0.55); this.hitCa = 1.4; }
      
      else if (e.t === 'jump') { F.dust(r.x, r.y, r.z, 7, 0.9, 3.4); F.mark(3, r.x, r.y + 0.05, r.z, 1.7, 0.3, col(0x9fc4ff), 0.6, 1); }
      else if (e.t === 'dash') { F.dust(r.x, r.y, r.z, 5, 0.8, 2.4); const c = col(HG.LOOK[r.loadout.body].G); F.glow(r.x, r.y + 1.7, r.z, c.clone().multiplyScalar(1.4), 0.9, 2.2, 0.18); }
      else if (e.t === 'swing') { const u = this.units[e.idx]; u.arcT = 0; }
      else if (e.t === 'over') { this.popup('OVERLOAD', r.x, r.y + 5.4, r.z, 'call ov'); this.dome(r.x, r.y + 1.4, r.z, 4, 0xffd23f, 0.5); }
      else if (e.t === 'reboot') { this.popup('REBIRTH', r.x, r.y + 3.6, r.z, 'call rb'); this.dome(r.x, r.y + 1.4, r.z, 3.2, 0x6fe6ff, 0.5); }
      else if (e.t === 'launch') { this.shake = 0.5; F.glow(0, 6.4, 0, FIRE, 1.5, 4, 0.25); for (let i = 0; i < 24; i++) F.spark(0, 6.4, 0, 0xffc060, 12, 0.7); }
      else if (e.t === 'burn') { const c = e.k === 'pit' ? 0xbfe6ff : 0xff6a1c; for (let i = 0; i < 22; i++) { F.spark(e.x, 0.4, e.z, c, 13, 0.7); if (e.k !== 'pit' && i < 10) F.fire(e.x + R(-0.7, 0.7), 0.3, e.z + R(-0.7, 0.7), 0, R(6, 12), 0, 0.4, R(0.9, 1.5), 0.5, FIRE, 0.9); } F.light(e.x, 1.5, e.z, FIRE, 5, 0.35); this.shake = Math.max(this.shake, 0.4); }
      else if (e.t === 'crack') this.jolt[e.i] = { t: 0.2, k: e.k };
      else if (e.t === 'break') {
        this.arena.obs[e.i].forEach(o => { o.visible = false; }); delete this.jolt[e.i]; const c = col(e.w < 2 ? 0xa87a45 : this.arena.info.rubble || 0x8a8580);
        for (let i = 0; i < 46; i++) { const x = e.x + R(-0.5, 0.5) * e.w, y = R(0.2, e.h), z = e.z + R(-0.5, 0.5) * e.d; F.p.emit(5, x, y, z, (x - e.x) * R(1, 3.4), R(3, 11), (z - e.z) * R(1, 3.4), R(0.9, 1.7), R(0.12, 0.42), 0.08, c, 1, { grav: 24, rv: R(-9, 9) }); }
        for (let i = 0; i < 12; i++) F.p.emit(2, e.x + R(-0.5, 0.5) * e.w, R(0.3, e.h), e.z + R(-0.5, 0.5) * e.d, R(-3, 3), R(0.5, 2.5), R(-3, 3), R(0.8, 1.4), 0.8, 2, DUST, 0.45, { drag: 2, rv: R(-1, 1) });
        for (let i = 0; i < 18; i++) F.spark(e.x, e.h * 0.6, e.z, 0xffc070, 11, 0.7); F.mark(0, e.x, 0.03, e.z, Math.max(e.w, e.d) * 0.8, 40, new T.Color(Math.random(), 0, 0), 0.9); this.shake = Math.max(this.shake, 0.55);
      }
      else if (e.t === 'land') { F.dust(r.x, r.y, r.z, 14, 1.3, 5); F.mark(3, r.x, r.y + 0.06, r.z, 3, 0.35, col(TEAM[e.idx]), 1, 1); if (e.idx === 0 || this.gears.length < 3) this.popup('上面：' + ['頭', 'ボディ', 'ポッド', 'ガン', 'ボム', 'レッグ'][e.n - 1], r.x, r.y + 3, r.z, 'info'); this.shake = Math.max(this.shake, 0.25); }
      else if (e.t === 'formed') F.glow(r.x, r.y + 1.6, r.z, col(TEAM[e.idx]).clone().multiplyScalar(1.6), 1, 3, 0.25);
      else if (e.t === 'atk') F.glow(r.x, r.y + 1.7, r.z, col(0xff5a2a), 0.8, 2, 0.18);
      else if (e.t === 'tackle') { F.impact(e.x, e.y, e.z, 0xffc060, true); F.p.emit(6, e.x, e.y, e.z, 0, 0, 0, 0.3, 0.8, 4.2, col(0xffb050), 1.6); F.light(e.x, e.y, e.z, FIRE, 6, 0.3); this.shake = Math.max(this.shake, 0.6); this.hitCa = 1.5; const q = this.project(e.x, e.y, e.z); if (q) this.gfx.wave(q.u, q.v, clamp(4 / q.d, 0.08, 0.35), 1.2); }
      else if (e.t === 'pop') { for (let i = 0; i < 16; i++) F.spark(e.x, e.y + 1.4, e.z, 0xc4b5fd, 8, 0.6); F.glow(e.x, e.y + 1.4, e.z, col(0xc4b5fd).clone().multiplyScalar(2), 1, 2.6, 0.25); }
      else if (e.t === 'back') {
        if (e.kind === 'emp') { this.dome(e.x, e.y + 1, e.z, e.radius, 0x7fb8ff, 0.55); F.mark(3, e.x, 0.06, e.z, e.radius * 1.1, 0.5, col(0x7fb8ff).clone().multiplyScalar(2), 1, 1); F.light(e.x, e.y + 2, e.z, col(0x7fb8ff), 6, 0.5); const s = this.project(e.x, e.y + 1, e.z); if (s) this.gfx.wave(s.u, s.v, clamp(9 / s.d, 0.1, 0.6), 1.5); this.shake = Math.max(this.shake, 0.4); for (let i = 0; i < 26; i++) F.spark(e.x, e.y + 1.6, e.z, 0x9fd0ff, 14, 0.7); }
        else if (e.kind === 'missile') for (let i = 0; i < 9; i++) F.smoke(e.x + R(-0.6, 0.6), e.y + 2.4, e.z + R(-0.6, 0.6), 1.5, 0.5);
        else { const c = col(r.p.back.color); F.glow(e.x, e.y + 1.8, e.z, c.clone().multiplyScalar(0.8), 0.9, 2.2, 0.25); F.mark(3, e.x, e.y + 0.06, e.z, 2.6, 0.35, c.clone().multiplyScalar(1.4), 1, 1); }
      } else if (e.t === 'pillar') { F.light(e.x, e.y + 1.5, e.z, FIRE, 5, 1.5); F.mark(0, e.x, 0.03, e.z, 2.6, 10, new T.Color(Math.random(), 0, 0), 0.8); this.shake = Math.max(this.shake, 0.3); for (let i = 0; i < 16; i++) F.spark(e.x, e.y + 0.4, e.z, 0xffa040, 12, 0.8); }
      else if (e.t === 'mirror') { this.dome(r.x, r.y + 1.4, r.z, 7, 0xff2d55, 0.9); F.light(r.x, r.y + 2, r.z, col(0xff2d55), 7, 0.9); this.popup('COPY', r.x, r.y + 3.8, r.z, 'big'); this.hitCa = 2; }
      else if (e.t === 'end' && !e.timeup && e.winner >= 0) { const lw = e.last === undefined ? 1 - e.winner : e.last; this.ko = { t: 0, who: lw, yaw: this.yaw }; const l = bt.robots[lw]; F.explode(l.x, l.y + 1.2, l.z, 3.4, 0xff9a3c); F.explode(l.x, l.y + 0.6, l.z, 2.2, 0xffd060); }
    }

    sync(bt, dt) {
      const F = this.fx, t = this.t, B = F.b, S = F.f, cut = HG.shared.uCutP.value;
      const track0 = (id, kind, c) => { if (!this.cubes[id]) { const q = this.cubes[id] = new T.Mesh(prop(kind, c), this.pm); q.castShadow = true; this.scene.add(q); } return this.cubes[id]; };
      if (bt.launched !== undefined) { const q = track0('gate', 'gate', 0xffb52e), w = bt.elapsed; q.visible = w < 4 && !bt.over; q.position.set(0, 5.6 + Math.max(0, w - 2.6) * 9, 0); q.rotation.y = 0; }
      bt.arena.obstacles.forEach(o => { if (o.mv && !o.ghost) this.arena.obs[o.i].forEach(q => q.position.set(o.x - o.x0, o.mv.k === 'rise' ? o.h - (o.mv.a + 0.1) : 0, o.z - o.z0)); });
      if (this.arena.field) this.arena.field(bt, t, dt);
      Object.keys(this.jolt).forEach(k => { const j = this.jolt[k]; j.t -= dt; const x = j.t > 0 ? Math.sin(t * 90) * 0.07 * j.t * 5 : 0; const mv = bt.arena.obstacles.find(q => q.i === +k && q.mv); if (!mv) this.arena.obs[k].forEach(o => o.position.set(x, 0, x * 0.6)); if (j.k < 0.5 && Math.random() < dt * 7) { const o = bt.arena.obstacles.find(q => q.i === +k); if (o) F.smoke(o.x + R(-0.4, 0.4) * o.w, o.h + 0.2, o.z + R(-0.4, 0.4) * o.d, 1.3, 0.7, SOOT); } });
      const intro = bt.ready > 0 ? 1 - bt.ready / this.readyMax : 1;
      bt.robots.forEach((r, i) => {
        let G = this.gears[i];
        if (G.ver !== r.ver) { G.dispose(); G = this.gears[i] = this.makeGear(r, i); this.rebuild = 0; this.rebuildI = i; }
        G.face += wrap(r.face - G.face) * Math.min(1, dt * 15);
        G.root.position.set(r.x, r.y, r.z); G.root.rotation.y = G.face; G.root.scale.setScalar(G.size || 1);
        const e = bt.foe(i), tg = r.decoy ? e : e.decoy || e, ds = Math.hypot(tg.x - r.x, tg.z - r.z), win = bt.over && bt.winner === i % 2;
        G.update(dt, { vx: r.vx, vz: r.vz, vy: r.vy, face: G.face, ground: r.onGround, dash: r.dashT > 0 || (r.atk && r.atk.p === 1) ? 1 : 0, tackle: r.atk ? (r.atk.p === 0 ? -1 : r.atk.p === 1 ? 1 : 0) : 0, land: r.landT, windup: r.windup, blade: r.blade, down: r.state === 'down' || r.out || (bt.over && r.hp <= 0), reboot: r.state === 'reboot' && r.stateT > 0.9, jet: r.jetT, stun: r.stunT, aim: Math.atan2(tg.y - r.y, Math.max(2, ds)), idle: win || bt.ready > 0.35 });
        if (i === 0 && r.dashT > 0 && !(G.wasD > 0) && this.art) this.art.lines('fx_speedline', 0.26, 0.4); G.wasD = r.dashT;
        if (G.landed) { F.dust(r.x, r.y, r.z, 9, 1.05, 4); this.shake = Math.max(this.shake, 0.1); }
        G.U.uFlash.value = Math.max(0, G.U.uFlash.value - dt * 7); if (G.blk > 0) { G.blk -= dt; if (Math.floor(G.blk * 24) % 2) G.U.uFlash.value = Math.max(G.U.uFlash.value, 0.6); }
        const hid = r.dashT > 0 && r.p.body.trait === 'phase'; G.root.visible = !hid; if (hid) { const c = col(HG.LOOK[r.loadout.body].G); for (let k = 0; k < 3; k++) F.p.emit(1, r.x + R(-0.5, 0.5), r.y + R(0.3, 2.6), r.z + R(-0.5, 0.5), 0, 0.4, 0, 0.35, 0.05, 0.01, SPK.copy(c).multiplyScalar(2.4), 1, { st: 0.2, drag: 0 }); }
        let bd = intro < 1 ? r.y + clamp((intro - 0.12) * 1.9, 0, 1) * 4.2 : 1e4; if (this.rebuildI === i && this.rebuild < 1) { this.rebuild += dt * 1.4; bd = r.y + this.rebuild * 4.2; }
        G.U.uBuild.value = bd; if (bd < 9e3 && bd > r.y + 0.1 && Math.random() < dt * 60) F.spark(r.x + R(-0.8, 0.8), bd, r.z + R(-0.8, 0.8), TEAM[i], 3, 0.5);
        if (r.cube) {
          const q = track0('cube' + i, 'cube', TEAM[i]); q.visible = true; const k = r.cube.p > 0 ? 1 - Math.max(0, r.cube.d) / r.cube.t0 : 0; q.position.set(r.x, r.y + 0.8, r.z); if (r.cube.p > 0) q.rotation.set(0, G.face, 0); else if (r.cube.p < 0) q.rotation.set(0, t * 1.5, 0.3); else q.rotation.set(t * 9, t * 7, 0); q.scale.setScalar(1 - k * 0.75);
          G.U.uBuild.value = bd = r.cube.p > 0 ? r.y + 0.05 + k * 4 : -99; if (r.cube.p < 1 && (i === 0 || r.cube.p === 0)) { S.add(2, r.cube.tx, bt.floorAt(r.cube.tx, r.cube.tz, 99) + 0.06, r.cube.tz, 2.4, 0, col(TEAM[i]), 2.2); if (i === 0) S.add(1, r.cube.tx, bt.floorAt(r.cube.tx, r.cube.tz, 99) + 0.08, r.cube.tz, 1.2, 0, WHITE, 1.6); if (r.cube.p === 0) F.smoke(r.x, r.y + 0.8, r.z, 0.7, 0.5); else for (let k = 1; k < 15; k++) { const q = k / 15, X = lerp(r.x, r.cube.tx, q), Z = lerp(r.z, r.cube.tz, q), Y = lerp(6.4, 0, q) + 20 * q * (1 - q); B.add(X, Y, Z, X, Y + 0.05, Z, 0.42, col(0x46c8ff), 2); } }
        } else if (this.cubes['cube' + i]) this.cubes['cube' + i].visible = false;
        const rb = r.state === 'reboot'; G.root.visible = !(rb && Math.floor(t * 16) % 3 === 0 && r.stateT < 1.1);
        if (r.out && !G.gone && r.outT > 1.1 && !bt.over) { G.gone = 1; F.explode(r.x, r.y + 1, r.z, 2.6, 0xff9a3c); }
        const gone = G.gone || (this.show >= 0 && this.show !== i); if (gone || (this.ko && this.show < 0 && i !== this.ko.who && Math.hypot(r.x - this.cam.position.x, r.y + 1.5 - this.cam.position.y, r.z - this.cam.position.z) < 6)) G.root.visible = false; if (i < 2) { const q = i ? bt.foe(0) : r; cut[i].set(q.x, q.y + 1.5, q.z, gone ? 0 : 1); }
        if (this.art) { this.art.robot(i, r, tg, G, dt, bt.over); if (gone && this.art.bots[i]) this.art.bots[i].root.visible = false; }
        const fy = bt.floorAt(r.x, r.z, r.y); if (!G.gone) S.add(4, r.x, fy + 0.03, r.z, 1.35, 0, WHITE, 0.55 * clamp(1 - (r.y - fy) * 0.12, 0.25, 1)); if (intro >= 1 && !bt.over && !r.out) S.add(1, r.x, fy + 0.05, r.z, 1.75, G.face, col(TEAM[i]), 0.9);
        const low = r.hp / r.maxHp; if (!gone && low < 0.35 && Math.random() < dt * (low < 0.15 ? 11 : 5)) { F.smoke(r.x + R(-0.4, 0.4), r.y + 2, r.z + R(-0.4, 0.4), 1.1, 0.4, SOOT); if (Math.random() < 0.4) for (let k = 0; k < 4; k++) F.spark(r.x, r.y + 1.8, r.z, 0xffd070, 5, 0.4); }
        if (r.repairT > 0 && Math.random() < dt * 26) F.p.emit(4, r.x + R(-0.9, 0.9), r.y + R(0.3, 1.6), r.z + R(-0.9, 0.9), 0, 2.4, 0, 0.7, 0.3, 0.1, col(0x5cff9a), 1.4, { rot: 0 });
        if (r.slowT > 0 && Math.random() < dt * 16) F.p.emit(4, r.x + R(-0.7, 0.7), r.y + R(0.2, 2.4), r.z + R(-0.7, 0.7), 0, -0.6, 0, 0.6, 0.24, 0.05, col(0x9fe0ff), 1);
        if (r.stunT > 0 && Math.random() < dt * 40) F.spark(r.x + R(-0.6, 0.6), r.y + R(0.6, 2.6), r.z + R(-0.6, 0.6), 0xfff08a, 6, 0.22);
        if (r.p.body.trait === 'berserk' && low < 0.35 && !bt.over && Math.random() < dt * 30) F.fire(r.x + R(-0.4, 0.4), r.y + R(1, 2.2), r.z + R(-0.4, 0.4), 0, 2.4, 0, 0.16, 0.42, 0.4, FIRE, 0.7);
        if (r.atk && r.atk.p === 1) { G.U.uFlash.value = 0.5; F.fire(r.x + R(-0.5, 0.5), r.y + R(0.6, 2.4), r.z + R(-0.5, 0.5), -r.vx * 0.15, 0.5, -r.vz * 0.15, 0.25, 0.75, 0.3, FIRE, 0.8); B.add(r.x - r.vx * 0.09, r.y + 1.6, r.z - r.vz * 0.09, r.x, r.y + 1.6, r.z, 0.95, col(0xff3a1c), 0.55); }
        if (r.atk && r.atk.p === 0) F.p.emit(4, r.x, r.y + 1.8, r.z, 0, 0, 0, 0.12, 0.9, 1.5, col(0xff5a2a), 1);
        if (r.aim) S.add(2, r.aim.x, bt.floorAt(r.aim.x, r.aim.z, 99) + 0.06, r.aim.z, r.p.sub.radius, 0, col(0x46c8ff), 1.2);
        if (r.dashT > 0 || r.blade > 0) { const c = col(HG.LOOK[r.loadout.body].G); for (let k = 0; k < 2; k++) F.p.emit(1, r.x + R(-0.5, 0.5), r.y + R(0.6, 2.4), r.z + R(-0.5, 0.5), -r.vx * 0.1, 0, -r.vz * 0.1, 0.24, 0.035, 0.01, SPK.copy(c).multiplyScalar(3), 1, { st: 0.5, drag: 0 }); if (r.y - fy < 0.4 && Math.random() < 0.6) F.dust(r.x, r.y, r.z, 1, 0.9, 1.2); }
        if (r.windup > 0) { const m = G.muzzleAt(_a), a = R(0, 6.28), q = R(0.6, 1.3); F.p.emit(0, m.x + Math.cos(a) * q, m.y + R(-0.8, 0.8), m.z + Math.sin(a) * q, -Math.cos(a) * q * 5, 0, -Math.sin(a) * q * 5, 0.18, 0.16, 0.04, SPK2.copy(col(0x22d3ee)).multiplyScalar(2), 1); F.glow(m.x, m.y, m.z, SPK2, 0.4, 0.9, 0.06); }

        const U = this.units[i];
        if (gone) { U.all.forEach(m => { m.visible = false; }); if (this.decoys[i]) { this.decoys[i].dispose(); this.decoys[i] = null; } return; }
        U.bubble.visible = rb; if (rb) { U.bubble.position.set(r.x, r.y + 1.6, r.z); U.bubble.scale.setScalar(2.1); U.bubble.material.uniforms.a.value = Math.min(1, r.stateT * 2); }
        U.plates.visible = r.shieldT > 0; if (r.shieldT > 0) { U.plates.position.set(r.x, r.y + 1.6, r.z); U.plates.rotation.y = t * 3.6; U.plates.children[0].material.uniforms.a.value = Math.min(1, r.shieldT * 1.5) * (0.45 + 0.08 * r.shieldHp); }
        U.drone.visible = r.droneT > 0; if (r.droneT > 0) { const p = bt.dronePos(r); U.drone.position.set(p.x, p.y + 0.5, p.z); U.drone.rotation.set(0.16, Math.atan2(tg.x - p.x, tg.z - p.z), Math.sin(t * 5) * 0.12); }
        U.arcT += dt * 3.4; U.arc.visible = U.arcT < 1; if (U.arc.visible) { U.arc.position.set(r.x, r.y + 1.7, r.z); U.arc.rotation.set(0, G.face, 0.22); U.arc.material.uniforms.a.value = U.arcT; }
        const d = r.decoy;
        if (d) { let D = this.decoys[i]; if (!D) { D = this.decoys[i] = new HG.Gear(r.loadout, { mat: HG.fx.holo(TEAM[i]) }); D.own = true; this.scene.add(D.root); } D.root.position.set(d.x, d.y, d.z); const f = Math.atan2(d.vx, d.vz); D.root.rotation.y = f; D.update(dt, { vx: d.vx, vz: d.vz, vy: 0, face: f, ground: true, aim: 0 }); S.add(1, d.x, d.y + 0.05, d.z, 1.6, f, col(TEAM[i]), 0.5); }
        else if (this.decoys[i]) { this.decoys[i].dispose(); this.decoys[i] = null; }
      });

      const seen = new Set(), track = (id, make) => { seen.add(id); let o = this.objs.get(id); if (!o) { o = make(); this.objs.set(id, o); this.scene.add(o); } return o; };
      const mk = (kind, c) => { const m = new T.Mesh(prop(kind, c), this.pm); m.castShadow = true; return m; };
      bt.shots.forEach(s => {
        const hc = s.owner ? 0xff2f1c : 0x46c8ff, c = col(hc), sp = Math.hypot(s.vx, s.vy, s.vz) || 1, ux = s.vx / sp, uy = s.vy / sp, uz = s.vz / sp;
        if (!s.off) { const near = Math.hypot(s.x - bt.robots[s.owner].x, s.z - bt.robots[s.owner].z) < 3.4; if (near && s.kind !== 'bomb' && s.kind !== 'missile') { const m = this.gears[s.owner].muzzleAt(_a); s.off = [m.x - s.x, m.y - s.y, m.z - s.z]; if (Math.hypot(...s.off) > 3.2) s.off = [0, 0, 0]; } else s.off = [0, 0, 0]; }
        const k = Math.exp(-s.age * 11), x = s.x + s.off[0] * k, y = s.y + s.off[1] * k, z = s.z + s.off[2] * k;
        if (s.owner === 1 && s.grav && !this.demo) { const q = (s.vy + Math.sqrt(Math.max(0, s.vy * s.vy + 2 * s.grav * s.y))) / s.grav, l = bt.arena.half; S.add(2, clamp(s.x + s.vx * q, -l, l), 0.06, clamp(s.z + s.vz * q, -l, l), s.btype === 'mini' ? 2 : s.bomb ? Math.min(3.6, s.bomb.radius) : s.boom || 0.8, 0, col(0xff3a20), 1); }
        if (this.art && this.art.shot(s, x, y, z, ux, uy, uz, s.owner % 2)) { if (s.r > 0.25 || s.kind === 'bomb') S.add(4, x, bt.floorAt(x, z, y) + 0.03, z, 0.8 + (s.r || 0.3), 0, WHITE, 0.35); return; }
        if (s.kind === 'bomb') { const w = s.bomb || bt.robots[s.owner].p.sub, gc = col(HG.deep(w.color || hc)), m = track(s.id, () => HG.bombArt(this.pm, w)); m.position.set(x, y, z); if (m.userData.face) { m.lookAt(x + ux, y + uy, z + uz); m.rotateZ(t * 6); } else m.rotation.set(t * 8, t * 5, 0); m.scale.setScalar(1.25); if (Math.random() < dt * 50) F.p.emit(0, x, y, z, 0, 0, 0, 0.35, 0.42, 0.05, SPK2.copy(gc).multiplyScalar(1.4), 0.9); B.add(x - ux * 2, y - uy * 2, z - uz * 2, x, y, z, 0.4, gc, 0.7); if (s.owner % 2 && !this.demo) B.add(x - ux, y - uy, z - uz, x, y, z, 1.1, FOE, 0.25); }
        else if (s.kind === 'missile') { const m = track(s.id, () => mk('missile', 0xfca5a5)); m.position.set(x, y, z); m.lookAt(x + ux, y + uy, z + uz); B.add(x - ux * 1.5, y - uy * 1.5, z - uz * 1.5, x - ux * 0.5, y - uy * 0.5, z - uz * 0.5, 0.2, FIRE, 1.4); if (Math.random() < dt * 55) F.smoke(x - ux * 0.7, y - uy * 0.7, z - uz * 0.7, 0.75, 0.42); }
        else if (s.kind === 'arm') {
          /* 銃ごとの形を、銃の色で光らせる。相手の弾には赤い縁を添える */
          const gc = col(HG.deep(s.color || s.w.color)), G = track(s.id, () => { const q = HG.shotArt(this.pm, s); q.G.userData.art = q; return q.G; }), U = _u.set(ux, uy, uz), busy = bt.shots.length > 26;
          E0.c = gc; E0.B = B; E0.F = F; E0.p = Math.min(1, dt * 60) * (busy ? 0.35 : 1); E0.from = s.v === 'claw' ? this.gears[s.owner].muzzleAt(_f) : null;
          G.userData.art.up(s, x, y, z, U, t, Math.max(0.3, s.r), E0); if (s.owner % 2 && !this.demo) B.add(x - ux * 1.6, y - uy * 1.6, z - uz * 1.6, x, y, z, 0.5 + s.r * 1.5, FOE, 0.28);
          if (s.r > 0.25) S.add(4, x, bt.floorAt(x, z, y) + 0.03, z, 0.5 + s.r, 0, WHITE, 0.3);
        }
        else if (s.kind === 'pod') { const pc = col((s.w && s.w.color) || hc), m = track(s.id, () => HG.podArt(this.pm, s)); m.position.set(x, y, z); if (m.userData.spin) m.rotation.y = t * 5; else if (Math.hypot(s.vx, s.vz) > 0.4) m.rotation.y = Math.atan2(s.vx, s.vz); m.scale.setScalar(1.6); S.add(1, x, bt.floorAt(x, z, y) + 0.05, z, 0.75, t, c, 0.8); if (s.w && s.w.see && !s.st) S.add(1, x, bt.floorAt(x, z, 99) + 0.05, z, s.w.see * 0.5, t, c, 0.3); if (['dive', 'hang', 'float'].includes(s.mode)) S.add(2, x, bt.floorAt(x, z, 99) + 0.05, z, 1.4, 0, c, 0.6); if (Math.random() < dt * 24) F.glow(x, y + 0.3, z, pc, 0.45, 0.08, 0.3); }
        else if (s.kind === 'disc') { const m = track(s.id, () => mk('disc', hc)); m.position.set(x, y, z); m.rotation.set(0.14, t * 24, 0.1); B.add(x - ux * 1.8, y - uy * 1.8, z - uz * 1.8, x, y, z, 0.42, c, 0.5); }
        else if (s.kind === 'flame') { if (!s.em) { s.em = 1; F.fire(x, y, z, s.vx * 1.25, s.vy + 0.6, s.vz * 1.25, 0.12, R(0.75, 1.15), R(0.36, 0.52), FIRE, 0.95, { drag: 1.6 }); if (Math.random() < 0.3) F.glow(x + s.vx * 0.1, y + s.vy * 0.1, z + s.vz * 0.1, FIRE, 0.7, 1.5, 0.12, 0.6); if (Math.random() < 0.12) F.light(x + s.vx * 0.12, y, z + s.vz * 0.12, FIRE, 2.4, 0.14); } }
        else if (s.kind === 'rail') { const l = Math.min(9, s.age * sp + 1); B.add(x - ux * l, y - uy * l, z - uz * l, x, y, z, 0.62, c, 1.9); if (Math.random() < dt * 90) F.glow(x - ux * R(0, l), y - uy * 2, z - uz * R(0, l), SPK2.copy(c).multiplyScalar(1.6), 0.35, 0.1, 0.3); }
        else if (s.kind === 'seek') { const w = Math.sin(t * 46 + s.id) * 0.16; B.add(x - ux * 0.55, y - uy * 0.55 + w, z - uz * 0.55, x, y + w, z, 0.26, c, 1.3); if (Math.random() < dt * 30) F.glow(x, y + w, z, c, 0.24, 0.05, 0.35); }
        else { const l = clamp(sp * 0.06, 0.9, 2.3), w = s.dmg > 25 ? 0.36 : 0.28; B.add(x - ux * l, y - uy * l, z - uz * l, x, y, z, w, c, 1.25); }
      });
      bt.mines.forEach(n => { const c = n.owner ? 0xff3348 : 0x38bdf8, m = track(n.id, () => mk('mine', c)); m.position.set(n.x, n.y, n.z); if (n.arm <= 0) { S.add(1, n.x, n.y + 0.04, n.z, 2.5, t, col(c), 0.28 + 0.2 * Math.sin(t * 7)); if (Math.floor(t * 3) !== Math.floor((t - dt) * 3)) F.glow(n.x, n.y + 0.4, n.z, col(c), 0.3, 0.9, 0.25); } });
      bt.zones.forEach(z => {
        if (z.kind === 'blast') {
          const hc = z.owner ? 0xff3a20 : 0x46c8ff, y0 = z.wave ? 0 : bt.floorAt(z.x, z.z, z.y + 1);
          if (z.delay > 0) { S.add(2, z.x, y0 + 0.05, z.z, z.radius * 1.05, 0, col(hc), 1.2); const m = track('f' + z.id, () => mk('bomb', hc)); m.position.set(z.x, z.y + 0.4, z.z); m.scale.setScalar(1 + 0.25 * Math.sin(t * 30)); return; }
          /* 爆風: 武器の色の球がふくらみ、当たる範囲そのものを見せる。高い爆風は柱になる */
          const el = z.T - z.t, gr = 1 - Math.pow(1 - Math.min(1, el * 7), 3), fa = Math.min(1, z.t * 6), tall = z.h > 5, zc = HG.deep(z.color || hc), rr = z.radius * (0.25 + 0.75 * gr) * (1 + 0.03 * Math.sin(t * 40));
          const m = track(z.id, () => { const q = new T.Group(), A = (G, C) => { const o = new T.Mesh(G, HG.fx.burst(C)); o.renderOrder = 15; q.add(o); return o; }; const zl = HG.lite(zc, 0.4); A(GEO.sph, zc); A(GEO.sph, zl); if (tall) { A(GEO.tube, zc); A(GEO.tube, zl); } return q; });
          m.position.set(z.x, y0, z.z); const M = m.children; M[0].scale.set(rr, tall ? rr * 0.55 : Math.min(z.h, rr), rr); M[0].rotation.y = t * 1.6; M[1].scale.setScalar(rr * 0.62 * (1 - Math.min(0.55, el))); M[1].position.y = 0.3; M[1].rotation.set(t * 2, -t * 3, 0);
          if (tall) { M[2].scale.set(rr * 0.9, z.h * gr, rr * 0.9); M[3].scale.set(rr * 0.5, z.h * gr * 1.06, rr * 0.5); M[2].rotation.y = t * 4; M[3].rotation.y = -t * 6; }
          M.forEach((o, n) => { o.material.uniforms.a.value = (this.art && this.art.boom ? 0.4 : 1) * fa * (n === 1 ? 0.8 * Math.max(0, 1 - el * 2.6) : n === 3 ? 0.6 : 0.95 - 0.3 * Math.min(1, el)); o.visible = n !== 1 || el < 0.38; });
          S.add(2, z.x, y0 + 0.05, z.z, z.radius, t * 0.5, col(hc), fa); S.add(1, z.x, y0 + 0.06, z.z, z.radius * 1.04, -t, col(zc), fa * 0.9);
          if (Math.random() < dt * 30) { const a = R(0, 6.28); F.spark(z.x + Math.cos(a) * rr * 0.8, y0 + 0.4, z.z + Math.sin(a) * rr * 0.8, col(zc), 9, 0.5); }
          if (tall && Math.random() < dt * 40) { const a = R(0, 6.28); F.glow(z.x + Math.cos(a) * rr, y0 + R(0, z.h), z.z + Math.sin(a) * rr, col(zc), 0.6, 0.1, 0.4); }
          return;
        }
        if (z.kind === 'pillar') {
          if (z.delay > 0) { S.add(2, z.x, z.y + 0.05, z.z, z.radius * 1.05, 0, col(0xff6a1c), 1); return; }
          const m = track(z.id, () => { const q = new T.Group(), a = new T.Mesh(GEO.tube, HG.fx.pillar(0xff5a14)), b = new T.Mesh(GEO.tube, HG.fx.pillar(0xff9a3c)); a.renderOrder = b.renderOrder = 16; q.add(a, b); return q; });
          m.position.set(z.x, z.y, z.z); m.children[0].scale.set(z.radius, 8, z.radius); m.children[1].scale.set(z.radius * 0.6, 9.5, z.radius * 0.6); m.children.forEach((q, j) => { q.rotation.y = t * (j ? -4 : 3); q.material.uniforms.a.value = Math.min(1, z.t * 4); });
          for (let j = 0; j < 2; j++) if (Math.random() < dt * 50) { const a = R(0, 6.28), q = z.radius * R(0.2, 0.9); F.fire(z.x + Math.cos(a) * q, z.y + 0.3, z.z + Math.sin(a) * q, 0, R(6, 12), 0, 0.5, R(0.9, 1.5), R(0.4, 0.75), FIRE, 0.9, { drag: 1.2 }); } if (Math.random() < dt * 30) F.spark(z.x, z.y + 1, z.z, 0xffa040, 9, 0.8);
        } else {
          const m = track(z.id, () => { const q = new T.Mesh(GEO.plane, HG.fx.well(0x9a5cff)); q.renderOrder = 16; return q; }); m.position.set(z.x, z.y + 1.3, z.z); m.quaternion.copy(this.cam.quaternion); m.scale.setScalar(z.radius * 1.5); S.add(2, z.x, z.y + 0.05, z.z, z.radius, -t, col(0x9a5cff), 0.7);
          for (let j = 0; j < 2; j++) { const a = R(0, 6.28), q = z.radius; F.p.emit(1, z.x + Math.cos(a) * q, z.y + R(0.2, 2.6), z.z + Math.sin(a) * q, -Math.cos(a) * q * 3, 0, -Math.sin(a) * q * 3, 0.3, 0.05, 0.02, SPK.copy(col(0xb78cff)).multiplyScalar(3), 1, { st: 0.05 }); }
        }
      });
      this.objs.forEach((o, id) => { if (seen.has(id)) return; this.scene.remove(o); o.traverse(m => { if (m.material && m.material !== this.pm) m.material.dispose(); }); this.objs.delete(id); });
      this.domes = this.domes.filter(d => { d.t += dt; const k = d.t / d.life; if (k >= 1) { this.scene.remove(d.m); d.m.material.dispose(); return false; } d.m.scale.setScalar(d.r * (1 - Math.pow(1 - k, 3))); d.m.material.uniforms.a.value = (1 - k) * 1.5; return true; });
    }

    frame(bt, dt, snap) {
      const lead = bt.robots[0].out && bt.robots[2] && !bt.robots[2].out ? bt.robots[2] : bt.robots[0], a = HG.camPos(lead), b = HG.camPos(bt.foe(lead.idx)), c = this.cam, dx = b.x - a.x, dz = b.z - a.z, asp = c.aspect, tall = asp < 1;
      if (!snap && !bt.over && Math.hypot(dx, dz) > 6) { const df = wrap(Math.atan2(dx, dz) - this.yaw); this.yaw += clamp(df * Math.min(1, dt * 2), -1.1 * dt, 1.1 * dt); }
      const sep = Math.hypot(dx, dz), off = this.demo ? 0 : 0.2; this.off = snap ? off : lerp(this.off, off, Math.min(1, dt * 2));
      let yaw = this.demo ? this.t * 0.13 : this.yaw + this.off, pit = this.demo ? 0.2 : (tall ? 0.68 : 0.52) + 0.1 * clamp(1 - sep / 11, 0, 1); this.inputYaw = yaw;
      const tv = Math.tan((c.fov * PI) / 360), th = tv * asp, cy = Math.cos(pit), sy = Math.sin(pit), fx = Math.sin(yaw), fz = Math.cos(yaw);
      const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, my = (a.y + b.y) * 0.25 + 1.1;
      let d = this.demo ? 11 : tall ? 17 : 26; /* 高めの俯瞰。機体は画面の高さの約1/10 */
      /* 2機が画面に入る距離。mg=端の余白(1で端ぴったり) */
      const need = (x0, y0, z0, mg, top) => { let q = 0; for (const r of [a, b]) for (const h of [0, top]) { const px = r.x - x0, py = r.y + h - y0, pz = r.z - z0, X = -px * fz + pz * fx, F = px * fx * cy - py * sy + pz * fz * cy, Y = px * fx * sy + py * cy + pz * fz * sy; q = Math.max(q, (Math.abs(X) + 1.2) / (th * mg) - F, (Y > 0 ? Y / (tv * ((tall ? 0.8 : 0.72) + (mg > 0.9 ? 0.14 : 0) + this.shift)) : -Y / (tv * Math.max(0.2, (tall ? 1 - 2 * (this.pad || 0) - 0.06 : 0.86) + (mg > 0.9 ? 0.05 : 0) - this.shift))) - F); } return q; };
      d = Math.max(d, need(mx, my, mz, 0.86, 3.3));
      d = Math.min(d * (this.demo ? 1 : this.camK || 1), 66);
      if (this.demo) { const w = bt.robots[Math.floor(this.t / 6) % 2], o = 0.8; this.dx = w.x * o + mx * (1 - o); this.dy = w.y * 0.7 + 1.6; this.dz = w.z * o + mz * (1 - o); d = tall ? 15 : 11.5; }
      if (snap) { this.dist = d; this.cx = mx; this.cy = my; this.cz = mz; }
      const k = Math.min(1, dt * 6.5); this.dist += (d - this.dist) * Math.min(1, d > this.dist ? k * 2.2 : k * 0.8); const gx = this.demo ? this.dx : mx, gy = this.demo ? this.dy : my, gz = this.demo ? this.dz : mz; this.cx += (gx - this.cx) * k; this.cy += (gy - this.cy) * k; this.cz += (gz - this.cz) * k;
      if (!this.demo && !bt.over) { const q = Math.min(66, need(this.cx, this.cy, this.cz, 0.92, 2.9)); if (q > this.dist) this.dist += (q - this.dist) * Math.min(1, dt * 15); }
      let D = this.dist, X = this.cx, Y = this.cy, Z = this.cz;
      if (bt.ready > 0 && !this.demo && !bt.launched) { const q = bt.ready / this.readyMax, e = q * q * (3 - 2 * q); yaw += e * 2.5; pit = lerp(pit, 0.14, e); D = lerp(D, 8.4, e); X = lerp(X, a.x, e); Y = lerp(Y, 1.75, e); Z = lerp(Z, a.z, e); }
      if (this.ko) { this.ko.t += dt; const l = bt.robots[this.ko.who], e = Math.min(1, this.ko.t * 2.2), q = e * e * (3 - 2 * e); yaw = this.ko.yaw + q * 0.7 + this.ko.t * 0.25; pit = lerp(pit, 0.26, q); D = lerp(D, 11, q); X = lerp(X, l.x, q); Y = lerp(Y, l.y + 1.3, q); Z = lerp(Z, l.z, q); }
      if (this.show >= 0) { const w = bt.robots[this.show]; this.sy = (this.sy === undefined || snap ? yaw : this.sy) + dt * 0.35; yaw = this.sy; pit = 0.13; D = tall ? 13 : 9.5; X = w.x + (tall ? 0 : Math.cos(yaw) * -2.4); Y = w.y + (tall ? 0.4 : 1.7); Z = w.z + (tall ? 0 : Math.sin(yaw) * 2.4); } else this.sy = undefined;
      this.shake = Math.max(0, this.shake - dt * 1.7); const s2 = this.shake * this.shake * 1.1, sh = f => Math.sin(this.t * f) * s2;
      c.position.set(X - Math.sin(yaw) * Math.cos(pit) * D + sh(71), Math.max(0.6, Y + Math.sin(pit) * D + sh(83)), Z - Math.cos(yaw) * Math.cos(pit) * D + sh(67)); c.lookAt(X + sh(59) * 0.4, Y, Z); c.updateMatrixWorld();
      this.focus = D;
    }

    finish(dt, focus) {
      const P = this.arena.info.post, G = this.G; Object.assign(G, P); G.focus = focus; if (this.mode === 'battle' && !this.demo && !(this.show >= 0)) { G.dof *= 0.35; G.bloom *= 0.7; G.vig *= 0.6; } this.hitCa = Math.max(0, (this.hitCa || 0) - dt * 4); G.ca = 0; G.fade = this.fade === undefined ? 1 : this.fade;
      this.gfx.render(this.scene, this.cam, G, dt); this.adapt(dt);
    }
    draw(bt, dt, real) {
      this.t += dt; HG.shared.uTime.value = this.t;
      this.resize();
      this.fx.b.begin(); this.fx.f.begin();
      this.calm = bt.ready <= 0 && !bt.robots[0].cube; this.sync(bt, dt); this.frame(bt, dt, false);
      this.arena.update(dt, this.t, [bt.robots[0], bt.foe(0)], this);
      this.fx.update(dt); this.fx.b.end(); this.fx.f.end(); if (this.art) this.art.tick(dt);
      this.finish(real || dt, this.focus);
    }
  }
  const _v = new V3(), _a = new V3(), _u = new V3(), _f = new V3();
  const GEO = { sph: new T.SphereGeometry(1, 36, 22), plate: new T.CylinderGeometry(2.05, 2.05, 2.3, 14, 1, true, -0.62, 1.24), arc: (() => { const G = new T.RingGeometry(0.7, 3.1, 40, 4, -0.5, PI + 1); G.rotateX(PI / 2); const u = G.attributes.uv, n = 41; for (let i = 0; i < u.count; i++) u.setXY(i, (i % n) / 40, Math.floor(i / n) / 4); return G; })(), tube: (() => { const G = new T.CylinderGeometry(0.82, 1, 1, 26, 1, true); G.translate(0, 0.5, 0); return G; })(), plane: new T.PlaneGeometry(1, 1) };
  HG.View = View;
})(window);
