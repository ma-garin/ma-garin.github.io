/* ハコニワギア : 仕掛けのある対戦場（溶岩・氷・動く床・動く壁・せり上がる床・落とし穴・断層） */
(function (g) {
  'use strict';
  const HG = g.HG, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const box = (x, z, w, d, h, o) => Object.assign({ x, z, w, d, h }, o), wall = (x, z, w, d, h, o) => Object.assign({ x, z, w, d, h, wall: 1 }, o), crate = (x, z, k) => ({ x, z, w: k || 1.9, d: k || 1.9, h: k || 1.9, crate: 1 });
  const cubes = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if ((i + j) % 2 === 0) cubes.push(wall(i * 5.4, j * 5.4, 4.6, 4.6, 0.1, { mv: { k: 'rise', a: 2.6, p: 9, ph: ((i * 3 + j * 5 + 40) % 4) / 4 } }));
  Object.assign(HG.ARENAS, {
    dojo: { name: 'トレーニングルーム', note: '仕掛けなし。壊せる木箱と、壊せない壁の基本形', half: 17, th: 'dojo', obstacles: [wall(-6, 0, 2.6, 4, 2.6), wall(6, 0, 2.6, 4, 2.6), crate(0, 0), crate(-10, 8), crate(10, -8), crate(-10, -8), crate(10, 8)] },
    toyrail: { name: 'おもちゃの線路', note: '列車が左右に走り、動く壁になる。うしろの荷台は壊せる', half: 18, th: 'toy', obstacles: [wall(-5, 0, 3.2, 2.2, 2.4, { mv: { k: 'x', a: 9, p: 13 }, car: 1 }), wall(-1.4, 0, 3, 2.2, 1.9, { mv: { k: 'x', a: 9, p: 13 }, car: 2 }), box(2, 0, 3, 2.2, 1.7, { mv: { k: 'x', a: 9, p: 13 }, car: 3, hp: 180 }), box(-9, 8, 3, 3, 1.6), box(9, -8, 3, 3, 1.6), wall(9, 8, 2.2, 2.2, 3.4), wall(-9, -8, 2.2, 2.2, 3.4), crate(0, 10), crate(0, -10)], fields: [{ k: 'rail', x: 0, z: 0, w: 34, d: 2.4 }] },
    athletic: { name: 'アスレチック', note: '中央に高い橋。上を取るか、下をくぐるか。きのこは壊せる', half: 19, th: 'grass', obstacles: [wall(0, 0, 11, 3.2, 2.9), box(-7.4, 0, 3.4, 3.2, 1.4, { hp: Infinity, wall: 1 }), box(7.4, 0, 3.4, 3.2, 1.4, { hp: Infinity, wall: 1 }), box(-6, 9, 2, 2, 2.2, { shroom: 1, hp: 140 }), box(6, -9, 2, 2, 2.2, { shroom: 1, hp: 140 }), box(11, 7, 2, 2, 1.7, { shroom: 1, hp: 140 }), box(-11, -7, 2, 2, 1.7, { shroom: 1, hp: 140 })] },
    conveyor: { name: '仕分け場', note: '両わきの床が逆向きに流れる。中央の壁は左右に動く', half: 18, th: 'plant', obstacles: [wall(0, 0, 6, 1.8, 3, { mv: { k: 'x', a: 5, p: 10 } }), wall(0, 9, 4, 2, 2), wall(0, -9, 4, 2, 2), crate(-7, 4), crate(7, -4), crate(-7, -6), crate(7, 6)], fields: [{ k: 'belt', x: -13, z: 0, w: 6, d: 32, vz: 6 }, { k: 'belt', x: 13, z: 0, w: 6, d: 32, vz: -6 }] },
    rink: { name: '氷結リンク', note: '床がすべて氷。すべって、すぐには曲がれない', half: 19, th: 'ice', obstacles: [wall(-6, -4, 3, 3, 2.4), wall(6, 4, 3, 3, 2.4), wall(-6, 7, 2, 2, 3.4), wall(6, -7, 2, 2, 3.4), crate(0, 0, 2.3), crate(12, -2), crate(-12, 2)], fields: [{ k: 'ice', x: 0, z: 0, w: 38, d: 38 }] },
    cubes: { name: 'せり上がる盤', note: '床の升目が上下し、地形が変わり続ける', half: 18, th: 'cube', obstacles: cubes },
    orbit: { name: '衛星デッキ', note: '4つの立方体が中央を回る。壊せない', half: 19, th: 'space', obstacles: [wall(0, 0, 3.4, 3.4, 4.4)].concat([0, 1, 2, 3].map(i => wall(0, 0, 2.6, 2.6, 2.6, { mv: { k: 'orb', a: 9.4, p: 22, ph: i / 4 }, cube: 1 }))).concat([crate(14, 14), crate(-14, -14), crate(14, -14), crate(-14, 14)]) },
    snow: { name: '雪原', note: '落とし穴が散らばる。落ちるとダメージ', half: 20, th: 'snow', obstacles: [box(0, 0, 4, 4, 1.6), wall(-10, 0, 2, 5, 2.6), wall(10, 0, 2, 5, 2.6), crate(4, 12), crate(-4, -12)], fields: [[-5, 7], [5, -7], [13, 9], [-13, -9], [-12, 11], [12, -11]].map(q => ({ k: 'pit', x: q[0], z: q[1], r: 1.9 })) },
    rift: { name: '断層盤', note: 'ときどき地面が割れて行き来できなくなる。弾は通る', half: 19, th: 'rift', obstacles: [wall(-8, 7, 4, 2, 2.4), wall(8, -7, 4, 2, 2.4), wall(-8, -7, 2, 4, 2.4), wall(8, 7, 2, 4, 2.4), crate(3.5, 12), crate(-3.5, -12), box(0, 0, 38, 1.5, 0, { ghost: 1, wall: 1, mv: { k: 'gate', p: 20, ph: 0 } }), box(0, 0, 1.5, 38, 0, { ghost: 1, wall: 1, mv: { k: 'gate', p: 20, ph: 0.5 } })], fields: [{ k: 'crack', x: 0, z: 0, w: 38, d: 1.5, g: 0 }, { k: 'crack', x: 0, z: 0, w: 1.5, d: 38, g: 0.5 }] },
    caldera: { name: '溶岩火口', note: '四方の床が中央の溶岩へ流れる。触れるとダメージ', half: 19, th: 'lava', obstacles: [wall(-9, -9, 3, 3, 2.6), wall(9, 9, 3, 3, 2.6), wall(9, -9, 3, 3, 1.5), wall(-9, 9, 3, 3, 1.5), crate(14, 0), crate(-14, 0)], fields: [{ k: 'belt', x: 0, z: 9.6, w: 6, d: 9, vz: -4.6 }, { k: 'belt', x: 0, z: -9.6, w: 6, d: 9, vz: 4.6 }, { k: 'belt', x: 9.6, z: 0, w: 9, d: 6, vx: -4.6 }, { k: 'belt', x: -9.6, z: 0, w: 9, d: 6, vx: 4.6 }, { k: 'magma', x: 0, z: 0, r: 4.6 }] },
    tide: { name: '溶岩の満ち潮', note: '外周の溶岩が満ち引きする。満ちる前に床が赤く光る', half: 20, th: 'lava', obstacles: [wall(0, 0, 5, 5, 1.8), wall(-8, 6, 2.4, 2.4, 3), wall(8, -6, 2.4, 2.4, 3), box(8, 6, 3, 3, 1.4), box(-8, -6, 3, 3, 1.4), crate(0, 9), crate(0, -9)], fields: [{ k: 'magma', x: 0, z: 0, out: 13, p: 16, on: 6.5 }] }
  });

  HG.fields = function (B) {
    const P = B.prototype;
    P.initField = function () { this.fields = (this.arena.fields || []).map(f => Object.assign({ live: f.p ? 0 : 1, warn: 0 }, f)); this.arena.obstacles.forEach(o => { o.x0 = o.x; o.z0 = o.z; o.h0 = o.h; }); this.stepField(0); };
    P.stepField = function (dt) {
      const t = this.elapsed;
      for (const f of this.fields) if (f.p) { const q = t % f.p, s = f.p - f.on; f.live = q >= s ? 1 : 0; f.warn = !f.live && q > s - 1.8 ? 1 : 0; }
      for (const o of this.arena.obstacles) {
        const m = o.mv; if (!m) continue; const a = (t / m.p + (m.ph || 0)) * Math.PI * 2; let x = o.x, z = o.z, h = o.h;
        if (m.k === 'x') x = o.x0 + Math.sin(a) * m.a; else if (m.k === 'z') z = o.z0 + Math.sin(a) * m.a; else if (m.k === 'orb') { x = Math.cos(a) * m.a; z = Math.sin(a) * m.a; }
        else if (m.k === 'rise') h = Math.max(0.04, clamp(Math.sin(a) * 1.6, -0.2, 1) * m.a); else if (m.k === 'gate') { const q = ((t / m.p + m.ph) % 1); o.warn = q > 0.42 && q <= 0.5 ? 1 : 0; h = q > 0.5 && q < 0.92 ? 30 : 0; }
        const dx = x - o.x, dz = z - o.z, up = o.h; o.x = x; o.z = z; o.h = h;
        for (const r of this.robots) if (!o.ghost && !r.cube && Math.abs(r.x - x) < o.w / 2 + 0.4 && Math.abs(r.z - z) < o.d / 2 + 0.4 && Math.abs(r.y - up) < 0.25 && r.vy <= 0.1) { r.x += dx; r.z += dz; r.y = Math.max(h, up < h ? h : r.y); }
      }
    };
    P.fieldAt = function (x, z, kind, pad) {
      for (const f of this.fields) { if (kind && f.k !== kind) continue; const p = pad || 0, dx = Math.abs(x - f.x), dz = Math.abs(z - f.z); if (f.r ? Math.hypot(dx, dz) < f.r + p : f.out ? Math.max(dx, dz) > f.out - p : dx < f.w / 2 + p && dz < f.d / 2 + p) return f; }
      return null;
    };
    /* 床の仕掛けにふれたとき */
    P.touchField = function (r, dt, floor) {
      if (r.burnT > 0) r.burnT -= dt;
      if (!r.onGround || floor > 0.05 || !this.fields.length) return;
      const b = this.fieldAt(r.x, r.z, 'belt'); if (b) { r.x += (b.vx || 0) * dt; r.z += (b.vz || 0) * dt; }
      const f = this.fieldAt(r.x, r.z, 'magma', -0.3) || this.fieldAt(r.x, r.z, 'pit', -0.5);
      if (!f || !f.live || r.burnT > 0 || this.over) return;
      r.burnT = 0.5; const d = Math.round(f.k === 'pit' ? 60 : 48); r.hp = Math.max(this.train ? 1 : 0, r.hp - d);
      this.emit({ t: 'hit', idx: r.idx, dmg: d, x: r.x, y: r.y + 2, z: r.z }); this.emit({ t: 'burn', idx: r.idx, k: f.k, x: r.x, z: r.z });
      const l = Math.hypot(r.x, r.z) || 1, s = f.r ? 1 : -1, ox = f.r ? r.x - f.x : r.x, oz = f.r ? r.z - f.z : r.z, ol = Math.hypot(ox, oz) || 1;
      r.vy = f.k === 'pit' ? 19 : 16; r.onGround = false; r.y += 0.1; r.vx = ox / ol * s * 8; r.vz = oz / ol * s * 8; r.atk = null; r.landT = 0; this.refill(r);
      if (r.hp <= 0) this.fall(r, this.foe(r.idx));
    };
    P.refill = function (r) { const b = r.p.body, k = r.p.legs.plus || 0; r.airJumps = b.airJump + (b.airJump ? k : 0); r.airDashes = b.airDash + (b.airDash ? k : 0); };
  };
  HG.fields(HG.Battle);
})(typeof window !== 'undefined' ? window : globalThis);
