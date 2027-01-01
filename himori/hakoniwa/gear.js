/* ハコニワギア : 機体モデル武器・背中・脚の部品と関節アニメーション */
(function (g) {
  'use strict';
  const HG = g.HG, T = g.THREE, V3 = T.Vector3, PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

  const LOOK = {};
  Object.keys(HG.BODYC).forEach(k => { const q = HG.BODYC[k]; LOOK[k] = { A: q[0], B: q[1], C: q[2], G: q[3], E: q[4] }; }); ['aegis', 'colossa'].forEach(k => { LOOK[k].gold = 1; });
  /* 塗りの色。少し暗く、にごらせて、汚れと傷がなじむようにする */
  const tone = (h, k) => { const c = new T.Color(h), l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11; c.r = (l + (c.r - l) * 0.94) * k; c.g = (l + (c.g - l) * 0.94) * k; c.b = (l + (c.b - l) * 0.94) * k; return c; };
  function palette(body, col) {
    const q = LOOK[body]; return { A: tone(q.A, 0.84), B: tone(q.B, 0.6), C: tone(q.C, 0.92), F: 0x3a414d, S: 0x9aa2ae, D: 0x171a21, G: q.G, E: q.E, W: tone(col, 0.72), X: col, Y: 0xf0a418 };
  }
  HG.LOOK = LOOK;

  const CONE = new T.ConeGeometry(1, 1, 16, 4, true); CONE.translate(0, 0.5, 0);
  const _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _x = new V3(), _y = new V3(), _z = new V3(), _m = new T.Matrix4();

  /* 武器の腕・背中などは向きが決まっているので、置き場所だけを合わせる */
  class Gear {
    constructor(lo, opt) {
      opt = opt || {};
      this.lo = Object.assign({}, lo);
      const R = HG.RIG, body = lo.body, bp = HG.part('body', body), v = bp.v || 0, kind = R.kind(body), K = R.K[kind], s1 = K.s;
      const Lg = this.L = Object.assign({ float: lo.legs === 'hover' ? 1 : 0 }, K); this.ua = K.ua; this.size = bp.size || 1; this.own = !opt.mat; this.dead = false;
      this.U = { uFlash: { value: 0 }, uGlow: { value: 1 }, uBuild: { value: 1e4 }, uRim: { value: new T.Color(0, 0, 0) } }; this.mats = [];
      const G = () => new T.Group(), root = this.root = G(), tilt = this.tilt = G(), hips = this.hips = G(), torso = this.torso = G(), head = this.head = G(); root.add(tilt); tilt.add(hips); hips.add(torso); torso.position.y = K.ty; head.position.set(0, K.hy, K.hz); torso.add(head);
      this.arm = [-1, 1].map(s => { const up = G(), fo = G(); up.position.set(s * K.sx, K.sy, 0); fo.position.set(0, -this.ua, 0); torso.add(up); up.add(fo); return { up, fo, s }; });
      const back = this.back = G(); back.position.set(0, K.by, K.bz); torso.add(back);
      this.legs = [0, 1].map(i => { const leg = { i, thigh: G(), shin: G(), foot: G(), sx: i ? 1 : -1, sz: 0 }; tilt.add(leg.thigh, leg.shin, leg.foot); return leg; });
      const gk = K.gk; this.muzzle = new V3(0, 0.1 * s1 / 0.345, (R.MZ[lo.main] || 3) * s1 * gk);
      /* 噴射炎 */
      this.jets = [];
      if (!opt.mat) {
        const col = LOOK[body].G, bk = K.bk * s1, jet = (p, x, y, z, r, l, rx, kind2) => { const m = new T.Mesh(CONE, HG.fx.plume(col)); m.position.set(x, y, z); m.rotation.x = rx; m.userData = { r, l, kind: kind2, k: 0 }; m.visible = false; p.add(m); this.jets.push(m); };
        [-1, 1].forEach(s => jet(back, s * 0.46 * bk, -0.95 * bk, -0.62 * bk, 0.07, 0.8, PI + 0.45, 'dash')); if (lo.back === 'jet') [-1, 1].forEach(s => jet(back, s * 0.78 * bk, -1.2 * bk, -0.72 * bk, 0.14, 1.5, PI, 'jet'));
      }
      this.hipY = Lg.hipY; this.phase = 0; this.t = Math.random() * 9; this.vx = this.vz = 0; this.crouch = 0; this.cv = 0; this.rec = 0; this.thr = 0; this.yaw = 0; this.air = 0; this.fall = 0; this.spinV = 0; this.wasAir = false; this.ax = this.az = 0; this.pose = 0; this.sw = 0; this.landed = false;
      const fill = () => {
        if (this.dead) return; this.full = true; const N = R.best(lo), mk = (n, col) => { if (!n) return null; const m = opt.mat || R.mat(n, palette(body, col), this.U); if (!opt.mat) this.mats.push(m); return m; }, C = k => HG.part(k, lo[k]).color;
        const add = (p, n, j, m, flip, sc, y) => { const geo = n && R.geo(n, j, flip); if (!geo) return null; const o = new T.Mesh(geo, m); o.castShadow = o.receiveShadow = !opt.mat; if (sc) o.scale.setScalar(sc); if (y) o.position.y = y; p.add(o); return o; };
        const [bn, mn, sn, kn, ln] = N, bm = mk(bn, 0xffffff), fy = 0.754 * s1 - 0.26;
        add(hips, bn, 'pelvis', bm); add(torso, bn, 'chest', bm); if (!add(head, bn, 'head' + v, bm)) add(head, bn, 'head0', bm);
        this.arm.forEach(a => { add(a.up, bn, 'up', bm, a.s < 0); if (!add(a.up, bn, 'pad' + v, bm, a.s < 0) && !add(a.up, bn, 'pad', bm, a.s < 0)) add(a.up, bn, 'pad0', bm, a.s < 0); }); add(this.arm[1].fo, bn, 'fore', bm); add(this.arm[0].fo, bn, 'cuff', bm);
        const mm = mk(mn, C('main')), sm = mk(sn, C('sub')), km = mk(kn, C('back')), w = s1 * gk; add(this.arm[0].fo, mn, 'main', mm, false, w); add(this.arm[1].fo, sn, 'sub', sm, false, w); add(back, kn, 'back', km, false, s1 * K.bk);
        const sp = R.SP[lo.main]; if (sp) { const o = this.spin = add(this.arm[0].fo, mn, 'spin', mm, false, w); this.spinAxis = sp[0]; if (o) o.position.set(sp[1][0] * w, sp[1][1] * w, sp[1][2] * w); }
        const lm = ln && mk(ln, C('legs') || 0xaab2c0); this.legs.forEach(l => { const f = l.sx < 0; add(l.thigh, bn, 'thigh', bm, f); add(l.shin, bn, 'shin', bm, f); add(l.foot, bn, 'foot', bm, f, 0, fy); if (lm) { add(l.shin, ln, 'shin', lm, f, s1 * K.lk); add(l.foot, ln, 'foot', lm, f, s1 * K.lk, fy); } });
      };
      if (R.ready(lo)) fill(); else R.need(lo).then(fill, fill);
    }

    kick(k) { this.rec = Math.min(1.4, this.rec + k); this.spinV = 40; }
    toss() { this.thr = 1; }
    world(v, bone) { return bone.localToWorld(v); }
    muzzleAt(out) { return this.arm[0].fo.localToWorld(out.copy(this.muzzle)); }

    ik(leg, hip, foot, pole, L1, L2, target2) {
      const d = _a.copy(foot).sub(hip), D = clamp(d.length(), Math.abs(L1 - L2) + 0.02, L1 + L2 - 0.002);
      d.normalize();
      const po = _b.copy(pole).addScaledVector(d, -pole.dot(d)).normalize();
      const a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
      const knee = _c.copy(hip).addScaledVector(d, a).addScaledVector(po, h), end = _d.copy(hip).addScaledVector(d, D);
      _x.crossVectors(po, d).normalize();
      const set = (o, p, q) => { _y.copy(p).sub(q).normalize(); _z.crossVectors(_x, _y).normalize(); _m.makeBasis(_x, _y, _z); o.quaternion.setFromRotationMatrix(_m); o.position.copy(p); };
      set(leg.thigh, hip, knee); set(leg.shin, knee, end);
      if (target2) target2.copy(end);
    }

    /* s: {vx,vz,vy,face,ground,dash,windup,blade,down,reboot,jet,stun,aim,idle} 速度はワールド座標 */
    update(dt, s) {
      const cf = Math.cos(s.face), sf = Math.sin(s.face), lx = s.vx * cf - s.vz * sf, lz = s.vx * sf + s.vz * cf;
      this.t += dt;
      const pvx = this.vx, pvz = this.vz;
      this.vx = damp(this.vx, lx, 14, dt); this.vz = damp(this.vz, lz, 14, dt);
      if (dt > 0) { this.ax = damp(this.ax, (this.vx - pvx) / dt, 9, dt); this.az = damp(this.az, (this.vz - pvz) / dt, 9, dt); }
      const sp = Math.hypot(this.vx, this.vz), L = this.L, t = this.t, dash = s.dash > 0 ? 1 : 0;
      this.air = damp(this.air, s.ground ? 0 : 1, 14, dt);
      this.landed = false;
      if (s.ground && this.wasAir && this.lastVy < -5) { this.cv = -Math.min(3.4, -this.lastVy * 0.2); this.landed = true; }
      this.wasAir = !s.ground; this.lastVy = s.ground ? 0 : s.vy;
      this.cv += (-this.crouch * 190 - this.cv * 17) * dt; this.crouch += this.cv * dt; this.crouch = clamp(this.crouch, -0.42, 0.12);
      this.rec = Math.max(0, this.rec - dt * 6 * (0.4 + this.rec)); this.thr = Math.max(0, this.thr - dt * 2.8);
      this.pose = damp(this.pose, s.idle ? 1 : 0, 5, dt);
      this.phase += sp * dt * 1.5;
      this.fall = damp(this.fall, s.down ? 1 : 0, s.down ? 11 : 6, dt);
      const kneel = s.reboot ? 0.18 : 0, am = Math.min(1, sp / 7) * (1 - this.air) * (dash ? 0.15 : 1), bob = Math.abs(Math.sin(this.phase)) * 0.1 * am;
      const hy = this.hipY + bob + this.crouch - kneel - dash * 0.16 - this.pose * -0.055 + Math.sin(t * 1.9) * 0.012 + (L.float ? 0.1 + Math.sin(t * 2.6) * 0.05 : 0);
      const pit = clamp(this.vz * 0.02 + this.az * 0.0022, -0.42, 0.5) * (1 + dash * 0.6), rol = clamp(-this.vx * 0.018 - this.ax * 0.002, -0.42, 0.42) * (1 + dash * 0.6);
      this.hips.position.set(0, hy, 0); this.hips.rotation.set(pit * 0.6, 0, rol * 0.7);
      this.tk = damp(this.tk || 0, s.tackle || 0, 22, dt); this.hips.rotation.x += this.tk > 0 ? this.tk * 0.62 : this.tk * 0.3; if (s.land > 0) this.crouch = Math.min(this.crouch, -0.26);
      this.tilt.rotation.x = -1.42 * this.fall; this.tilt.position.set(0, 0.28 * this.fall, 0.35 * this.fall);
      /* 上半身 */
      const bl = s.blade > 0 ? 1 - s.blade / 0.34 : -1;
      this.sw = damp(this.sw, bl >= 0 ? (bl < 0.3 ? -0.9 : 1.15) : 0, bl >= 0 ? 26 : 9, dt);
      const st = s.stun > 0 ? Math.sin(t * 60) * 0.05 : 0;
      this.torso.rotation.set(pit * 0.35 + Math.sin(t * 1.9 + 0.6) * 0.012 - this.rec * 0.05 + this.fall * 0.3 + (s.windup > 0 ? 0.08 : 0), this.sw * 0.75 + Math.max(0, this.tk) * 0.75 + Math.sin(this.phase) * 0.12 * am + this.rec * 0.1 - this.thr * 0.35 + this.pose * 0.14 + st, st);
      this.head.rotation.set(-pit * 0.5 - (s.aim || 0) * 0.3 + this.pose * -0.04, -this.sw * 0.6 - this.torso.rotation.y * 0.8 + Math.sin(t * 0.7) * 0.06 * this.pose, 0);
      const aim = clamp(s.aim || 0, -0.7, 0.7), R = this.arm[0], Lf = this.arm[1], rel = this.pose, f = this.fall;
      const ru = 0.42 - this.sw * 0.5 + this.rec * 0.12 - rel * 0.30 - f * 0.6, rt = -aim - 0.02 + rel * 0.86 + f * 0.7;
      R.up.rotation.set(ru, 0, -0.13 - rel * 0.14 - Math.abs(this.sw) * 0.5 - f * 0.5); R.fo.rotation.set(rt - ru - this.torso.rotation.x - this.hips.rotation.x, this.sw * 0.5 - 0.03, 0); R.fo.position.set(0, -this.ua, -this.rec * 0.16);
      const th = Math.sin(Math.min(1, this.thr * 1.25) * PI), lu = 0.3 - th * 1.35 - rel * 0.16 - f * 0.5, lt = 0.42 - th * 1.0 + rel * 0.72 + f * 0.5;
      Lf.up.rotation.set(lu, 0, 0.15 + rel * 0.16 + f * 0.5 + dash * 0.1); Lf.fo.rotation.set(lt - lu - this.torso.rotation.x - this.hips.rotation.x, -0.12 + th * 0.1, 0);
      if (this.spin) { if (this.spinAxis === 'blade') { const w = L.s * L.gk, k = (s.blade > 0 ? 1.25 : 0.62 + Math.sin(t * 30) * 0.012) * w; this.spin.scale.z = damp(this.spin.scale.z, k, 24, dt); this.spin.scale.y = damp(this.spin.scale.y, (s.blade > 0 ? 1.7 : 0.8) * w, 20, dt); } else { this.spinV = Math.max(this.spinAxis === 'y' ? 3 : 0, this.spinV - dt * 30); this.spin.rotation[this.spinAxis] += this.spinV * dt; } }
      if (this.sway) this.sway(t, dt, this);
      /* 脚 */
      const dir = sp > 0.3 ? [this.vx / sp, this.vz / sp] : [0, 1], cr = Math.cos(this.hips.rotation.z), sr = Math.sin(this.hips.rotation.z);
      for (const leg of this.legs) {
        const hip = new V3(), foot = new V3(), pole = new V3();
        if (L.quad) {
          const ph = this.phase * 1.15 + (leg.sx * leg.sz > 0 ? 0 : PI), c = Math.cos(ph), l = Math.max(0, -Math.sin(ph));
          hip.set(leg.sx * 0.3, hy - 0.04, leg.sz * 0.3); foot.set(leg.sx * (0.92 - this.air * 0.25) + dir[0] * c * 0.34 * am, l * 0.32 * am + this.air * (0.22 + clamp(-s.vy * 0.01, -0.1, 0.12)), leg.sz * (0.86 - this.air * 0.2) + dir[1] * c * 0.34 * am);
          pole.set(leg.sx * 0.5, 1.3, leg.sz * 0.5); this.ik(leg, hip, foot, pole, L.L1, L.L2); leg.foot.position.copy(foot); leg.foot.rotation.y = Math.atan2(leg.sx, leg.sz); continue;
        }
        const ph = this.phase + (leg.i ? PI : 0), c = Math.cos(ph), l = Math.max(0, -Math.sin(ph)), av = this.air, sg = leg.i ? 1 : -1;
        hip.set(leg.sx * L.hipX * cr, hy - 0.06 + leg.sx * L.hipX * sr, 0);
        const wide = L.stance + dash * 0.14 + rel * 0.10, fx = leg.sx * wide + dir[0] * c * 0.55 * am, fz = dir[1] * c * 0.62 * am + (1 - av) * (dash ? sg * 0.34 : sg * (0.1 + rel * 0.12)) - pit * 0.2;
        const ay = 0.26 + l * 0.42 * am, up = clamp(s.vy * 0.03, -0.3, 0.3);
        foot.set(fx * (1 - av) + leg.sx * (L.stance - 0.04) * av - this.vx * 0.012 * av, ay * (1 - av) + (0.34 + (leg.i ? 0.26 : 0.02) - up * 0.4) * av, fz * (1 - av) + ((leg.i ? 0.3 : -0.34) - this.vz * 0.014) * av);
        pole.set(leg.sx * 0.16, 0.05, 1);
        if (L.digi) {
          const hock = _z.clone().set(foot.x, foot.y + 0.3, foot.z - 0.26 - l * 0.12 * am);
          this.ik(leg, hip, hock, pole, L.L1, L.L2, hock);
          _y.copy(hock).sub(foot).normalize(); _x.set(1, 0, 0); _z.crossVectors(_x, _y).normalize(); _x.crossVectors(_y, _z); _m.makeBasis(_x, _y, _z); leg.meta.quaternion.setFromRotationMatrix(_m); leg.meta.position.copy(hock);
          leg.foot.position.copy(foot); leg.foot.rotation.set(l * 0.7 * am + av * 0.5, leg.sx * 0.1, 0);
        } else { this.ik(leg, hip, foot, pole, L.L1, L.L2, foot); leg.foot.position.copy(foot); leg.foot.rotation.set((l * 0.6 - Math.max(0, c) * 0.25 * dir[1]) * am + av * 0.45, leg.sx * 0.14, 0); }
      }
      /* 噴射 */
      for (const j of this.jets) {
        const d = j.userData, k = d.kind === 'hover' ? 0.5 + dash * 0.6 + this.air * 0.3 : d.kind === 'jet' ? (s.jet > 0 ? 1 : dash * 0.6) : Math.max(dash, s.vy > 4 && !s.ground ? 0.7 : 0, s.jet > 0 ? 0.6 : 0, s.blade > 0 ? 1 : 0);
        d.k = damp(d.k, k * (1 - f), k > d.k ? 30 : 9, dt); j.visible = d.k > 0.03; j.scale.set(d.r * (0.7 + d.k * 0.6), d.l * d.k * (0.85 + Math.random() * 0.3), d.r * (0.7 + d.k * 0.6)); j.material.uniforms.a.value = d.k;
      }
    }

    dispose() { if (this.root.parent) this.root.parent.remove(this.root); this.dead = true; this.jets.forEach(j => j.material.dispose()); this.mats.forEach(m => m.dispose()); }
  }
  HG.Gear = Gear;
})(window);
