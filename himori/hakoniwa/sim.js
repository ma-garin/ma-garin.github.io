/* ハコニワギア : 対戦ロジック（描画と分離。Nodeで単体検証できる） */
(function (g) {
  'use strict';
  const HG = g.HG;
  const G = 34, RAD = 0.75, HEIGHT = 2.2;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const approach = (v, t, d) => (v < t ? Math.min(v + d, t) : Math.max(v - d, t));
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const IDEAL = { disc: 11, blade: 5 };
  const REACH = {}; HG.PARTS.main.forEach(p => { REACH[p.id] = p.reach; if (p.ideal) IDEAL[p.id] = p.ideal; });
  Object.assign(REACH, { disc: 40, blade: 8.5 });

  /* CPUの強さ Lv.1〜10。反応・命中・手数・移動・威力・HPをまとめて決める */
  HG.cpu = function (lv) {
    const k = (clamp(lv, 1, 10) - 1) / 9, L = (a, b, p) => lerp(a, b, Math.pow(k, p || 1));
    return { lv, k, react: L(1.1, 0.12, 0.7), dodge: L(0, 0.65, 1.3), aggr: L(0.14, 0.98, 0.9), sub: L(0.12, 0.6), back: L(0.08, 1), err: L(0.26, 0, 0.8), miss: L(4.5, 0, 0.8), homing: L(0.1, 1), move: L(0.42, 1, 0.8), wait: L(3.5, 0), tackle: L(0.02, 0.4, 1.2), mash: k > 0.4, hp: L(0.75, 1.1), dmg: L(0.35, 1.05) };
  };

  class Battle {
    constructor(opt) {
      this.arena = Object.assign({}, opt.arena, { obstacles: opt.arena.obstacles.map((o, i) => { const hp = o.wall ? Infinity : o.crate ? 150 : Math.round(clamp(120 + o.w * o.d * o.h * 7, 200, 420)); return Object.assign({ i, hp, max: hp }, o); }) });
      this.rand = rng(opt.seed || 1);
      this.time = opt.time || 90;
      this.elapsed = 0;
      this.ready = opt.ready === undefined ? 1.8 : opt.ready;
      this.over = false;
      this.winner = -1;
      this.events = [];
      this.shots = [];
      this.mines = [];
      this.zones = [];
      this.nid = 1;
      this.train = !!opt.train;
      const sp = this.arena.half - 6;
      this.duo = !!opt.a2; this.robots = [this.makeRobot(0, opt.a, sp), this.makeRobot(1, opt.b, -sp)];
      /* 2on2: 偶数番が味方、奇数番が敵 */
      if (this.duo) { this.robots.push(this.makeRobot(2, opt.a2, sp), this.makeRobot(3, opt.b2, -sp)); this.robots.forEach(r => { r.x = (r.idx < 2 ? -1 : 1) * 5.5 * (r.idx % 2 ? -1 : 1); }); }
      this.initField();
      /* 射出: 中央の発射台から撃ち出され、落下中は着地点を動かせる */
      if (opt.launch) { this.launched = true; } if (opt.launch) this.robots.forEach(r => { r.cube = { p: -1, t: 0, tx: r.x, tz: r.z, sx: r.x, sz: r.z, n: 1 + Math.floor(this.rand() * 6) }; r.x = (r.idx % 2 ? -0.9 : 0.9) * (r.idx > 1 ? 2.3 : 1); r.y = 6.4; r.z = 0; });
    }

    makeRobot(idx, cfg, z) {
      const r = {
        idx, tgt: 1 - (idx % 2), out: false, x: 0, y: 0, z, vx: 0, vy: 0, vz: 0, face: idx % 2 === 0 ? Math.PI : 0, onGround: true,
        state: 'normal', stateT: 0, stagger: 0, staggerDelay: 0, hitstun: 0, stunT: 0, slowT: 0, moveSlowT: 0,
        dashT: 0, dashCd: 0, dashX: 0, dashZ: 0, cdMain: 0, cdSub: 0.8, cdBack: 2, burst: 0, burstT: 0,
        windup: 0, atk: null, atkCd: 0, landT: 0, topY: 0, aim: null, blade: 0, bladeHit: false, reload: 0, jetT: 0, repairT: 0, shieldT: 0, shieldHp: 0,
        droneT: 0, droneCd: 0, decoy: null, ver: 0, mirrored: false
      };
      this.equip(r, cfg.loadout);
      r.c = cfg.cpu ? HG.cpu(cfg.cpu) : null;
      r.assist = !!cfg.assist;
      r.maxHp = Math.round(r.p.body.hp * HG.HP_SCALE * (cfg.hpMul || 1) * (r.c ? r.c.hp : 1));
      r.hp = r.maxHp;
      r.dmgMul = (cfg.dmgMul || 1) * (r.c ? r.c.dmg : 1);
      r.mirror = !!cfg.mirror;
      r.level = r.c ? r.c.k : cfg.level === undefined ? 0.5 : cfg.level;
      r.airJumps = r.p.body.airJump; r.airDashes = r.p.body.airDash;
      r.ai = { t: 0, mx: 0, mz: 0, strafe: this.rand() < 0.5 ? -1 : 1, strafeT: 1, fire: false, hold: false, seen: new Set(), stuck: 0 };
      return r;
    }

    equip(r, loadout) {
      r.loadout = Object.assign({}, loadout);
      r.p = {};
      HG.SLOTS.forEach(s => { r.p[s] = HG.part(s, loadout[s]); });
      r.ammo = r.p.main.clip || 0;
      r.ver++;
    }

    maxPoise(r) { return r.p.body.poise + (r.p.legs.poise || 0); }
    invincible(r) { return r.out || (r.cube && r.cube.p < 1) || r.state === 'reboot' || (r.atk && r.atk.p === 1); }
    aimable(r) { return r.p.sub.type === 'arm' ? r.p.sub.aim : ['lob', 'cluster', 'gravity', 'pillar'].includes(r.p.sub.type); }
    foe(i) { return this.robots[this.robots[i].tgt]; }
    foes(i) { return this.duo ? this.robots.filter(r => r.idx % 2 !== i % 2 && !r.out) : [this.robots[1 - i]]; }
    targetOf(r) { const e = this.foe(r.idx); return e.decoy || e; }
    /* 2on2: 狙う相手を近いほうへ切り替える。自分の機体は、倒したときとボタンでだけ替わる */
    retarget(dt) {
      this.robots.forEach(r => { const now = this.robots[r.tgt], L = this.foes(r.idx); r.tgT = (r.tgT || 0) - dt; if (!L.length || (!now.out && (!r.c || r.tgT > 0))) return; r.tgT = 2 + this.rand() * 2; const D = e => Math.hypot(e.x - r.x, e.z - r.z) - (e === now ? 4 : 0); r.tgt = L.reduce((a, b) => (D(b) < D(a) ? b : a)).idx; });
    }
    swapTarget(i) { const L = this.foes(i).filter(e => e.idx !== this.robots[i].tgt); if (L.length) { this.robots[i].tgt = L[0].idx; this.emit({ t: 'target', idx: i }); } }
    emit(e) { this.events.push(e); }

    step(dt, in0, in1) {
      if (this.ready > 0) { this.ready -= dt; if (this.ready <= 0) this.emit({ t: 'go' }); return; }
      if (this.over) {
        this.robots.forEach(r => this.move(r, null, dt, false));
        return;
      }
      this.elapsed += dt;
      if (!this.train) this.time -= dt;
      this.stepField(dt);
      if (this.duo) this.retarget(dt);
      const inputs = this.robots.map((r, i) => (r.out ? null : (i === 0 && in0) || (i === 1 && in1) || this.think(r, dt)));
      this.robots.forEach(r => (r.out ? (r.outT += dt, this.move(r, null, dt, false)) : this.updateRobot(r, inputs[r.idx], dt)));
      this.separate();
      this.updateShots(dt);
      this.updateMines(dt);
      this.updateZones(dt);
      this.updateUnits(dt);
      if (!this.over && this.time <= 0) {
        this.time = 0;
        const sum = t => this.robots.filter(r => r.idx % 2 === t).reduce((n, r) => n + r.hp / r.maxHp, 0), ra = sum(0), rb = sum(1);
        this.end(ra > rb ? 0 : rb > ra ? 1 : -1, true);
      }
    }

    updateRobot(r, inp, dt) {
      ['dashCd', 'landT', 'atkCd', 'cdMain', 'cdSub', 'cdBack', 'hitstun', 'stunT', 'slowT', 'moveSlowT', 'jetT', 'shieldT', 'hsImm'].forEach(k => {
        if (r[k] > 0) r[k] -= dt;
      });
      if (r.reload > 0) { r.reload -= dt; if (r.reload <= 0) r.ammo = r.p.main.clip || 0; }
      if (r.cube) {
        const q = r.cube, lim = this.arena.half - 2, sx = (r.idx % 2 ? -0.9 : 0.9) * (r.idx > 1 ? 2.3 : 1); q.t += dt;
        if (q.p < 0) {
          /* 3カウントのあいだに射出方向を決める */
          if (inp && !r.c) { q.tx = clamp(q.tx + inp.x * 17 * dt, -lim, lim); q.tz = clamp(q.tz + inp.z * 17 * dt, -lim, lim); }
          const n = 3 - Math.floor(q.t / 0.7); if (r.idx === 0 && n !== q.c && n > 0) { q.c = n; this.emit({ t: 'count', n }); }
          if (q.t >= 2.1) { q.p = 0; q.t = 0; if (r.idx === 0) this.emit({ t: 'launch' }); }
        } else if (q.p === 0) {
          const k = Math.min(1, q.t / 1.25), f = this.floorAt(q.tx, q.tz, 99); r.x = lerp(sx, q.tx, k); r.z = lerp(0, q.tz, k); r.y = lerp(6.4, f, k) + 20 * k * (1 - k);
          if (k >= 1) { q.p = 1; q.d = q.t0 = 0.45 + (q.n - 1) * 0.24; this.emit({ t: 'land', idx: r.idx, n: q.n }); }
        } else { q.d -= dt + (inp && inp.mash ? 0.07 : 0); if (q.d <= 0) { r.cube = null; r.onGround = true; this.emit({ t: 'formed', idx: r.idx }); } }
        const o = this.foe(r.idx); r.face = Math.atan2(o.x - r.x, o.z - r.z); r.vx = r.vy = r.vz = 0;
        return;
      }
      r.staggerDelay -= dt;
      const guard = r.p.body.trait === 'guard';
      if (r.staggerDelay <= 0) r.stagger = Math.max(0, r.stagger - (guard ? 75 : 40) * dt);
      if (r.state === 'down') {
        r.stateT -= dt + (inp && inp.mash ? 0.09 : 0);
        if (r.stateT <= 0) { r.state = 'reboot'; r.stateT = guard ? 3.6 : 3; this.emit({ t: 'reboot', idx: r.idx }); }
      } else if (r.state === 'reboot') {
        r.stateT -= dt;
        if (r.stateT <= 0) r.state = 'normal';
      }

      const canAct = r.state !== 'down' && r.hitstun <= 0 && r.stunT <= 0 && r.windup <= 0 && !r.atk && r.landT <= 0;
      const t = this.targetOf(r);
      if (r.state !== 'down' && r.stunT <= 0 && !(r.atk && r.atk.p === 2)) r.face = Math.atan2(t.x - r.x, t.z - r.z);

      if (canAct && inp) {
        /* ボム: 長押しで照準を動かし、離すと投げる */
        if (inp.subHold && r.cdSub <= 0) {
          if (!this.aimable(r)) this.fireSub(r);
          else {
            if (!r.aim) r.aim = { x: t.x, y: t.y, z: t.z, t: 0, moved: false };
            const q = r.aim, lim = this.arena.half - 0.5; q.t += dt;
            if (q.t > 0.18) { if (Math.hypot(inp.x, inp.z) > 0.25) q.moved = true; q.x = clamp(q.x + inp.x * 17 * dt, -lim, lim); q.z = clamp(q.z + inp.z * 17 * dt, -lim, lim); if (!q.moved) { q.x = t.x; q.z = t.z; } q.y = this.floorAt(q.x, q.z, 99); inp = Object.assign({}, inp, { x: 0, z: 0 }); }
          }
        } else if (r.aim) { this.fireSub(r); r.aim = null; }
        if (inp.jump) this.jump(r, inp);
        if (inp.dash) this.dash(r, inp);
        if (inp.atk) this.tackle(r);
        if (inp.main && !r.atk) this.fireMain(r);
        if (inp.sub) this.fireSub(r);
        if (inp.back) this.fireBack(r, inp);
      }

      if (!canAct && r.aim) r.aim = null;
      if (r.windup > 0) {
        r.windup -= dt;
        if (r.windup <= 0) { this.shoot(r, r.p.main, 0, { kind: 'rail', r: 0.45 }); this.emit({ t: 'rail', idx: r.idx }); }
      }
      if (r.burst > 0) {
        r.burstT -= dt;
        if (r.burstT <= 0) { if (r.p.main.type === 'arm') { this.volley(r); r.burst--; r.burstT = r.pat.gap; } else { this.shoot(r, r.p.main, 0, {}); r.burst--; r.burstT = r.p.main.gap; } }
      }
      if (r.repairT > 0) {
        const b = r.p.back;
        r.repairT -= dt;
        r.hp = Math.min(r.maxHp, r.hp + ((b.heal || 160) / (b.dur || 4)) * dt);
      }
      this.move(r, canAct ? inp : null, dt, true);
      if (r.blade > 0) this.updateBlade(r, dt);
      if (r.atk) this.updateTackle(r, dt);
    }

    tackle(r) {
      if (r.atkCd > 0 || r.blade > 0) return;
      const w = HG.TACKLE[r.p.body.atk];
      r.atk = { w, p: w.start ? 0 : 1, t: w.start || w.act, side: this.rand() < 0.5 ? -1 : 1, hit: false, x: Math.sin(r.face), z: Math.cos(r.face) };
      r.dashT = 0; r.burst = 0; r.aim = null;
      this.emit({ t: 'atk', idx: r.idx });
    }

    updateTackle(r, dt) {
      const a = r.atk, w = a.w, t = this.targetOf(r), e = this.foe(r.idx);
      a.t -= dt;
      const dx = t.x - r.x, dz = t.z - r.z, d = Math.hypot(dx, dz) || 1;
      if (a.p === 0) { r.vx *= 0.8; r.vz *= 0.8; r.vy = Math.max(r.vy, -2); if (a.t <= 0) { a.p = 1; a.t = w.act; a.x = dx / d; a.z = dz / d; this.emit({ t: 'dash', idx: r.idx }); } return; }
      if (a.p === 1) {
        const back = w === HG.TACKLE.evade && a.t > w.act - 0.2;
        if (back) { r.vx = (-dx / d) * 9 + (-dz / d) * a.side * 20; r.vz = (-dz / d) * 9 + (dx / d) * a.side * 20; r.vy = 0; a.x = dx / d; a.z = dz / d; }
        else {
          const k = Math.min(1, dt * 5); a.x += (dx / d - a.x) * k; a.z += (dz / d - a.z) * k; const l = Math.hypot(a.x, a.z) || 1;
          r.vx = (a.x / l) * w.sp; r.vz = (a.z / l) * w.sp; r.vy = w.dive ? (a.t > w.act * 0.58 ? 17 : clamp((t.y - r.y) * 9, -30, 4)) : w.hop ? w.hop * (2 * a.t / w.act - 1) : w.vy ? w.vy * Math.min(1, a.t / w.act + 0.2) : clamp((t.y - r.y) * 5, -14, 7);
          if (!a.hit && d < 2.3 && Math.abs(t.y - r.y) < 2.7) {
            a.hit = true;
            if (t !== e) t.hp = 0;
            else if (this.invincible(e)) { a.t = 0; r.vx *= -0.5; r.vz *= -0.5; this.emit({ t: 'block', x: (r.x + e.x) / 2, y: r.y + 1.4, z: (r.z + e.z) / 2 }); }
            else if (this.damage(e, w.dmg * r.p.body.tk, 999, r.idx)) { e.vy = Math.max(e.vy, 13); e.vx = (a.x / l) * 13; e.vz = (a.z / l) * 13; this.emit({ t: 'tackle', idx: e.idx, x: e.x, y: e.y + 1.3, z: e.z }); a.t = Math.min(a.t, 0.05); }
          }
        }
        if (a.t <= 0) { a.p = 2; a.t = a.hit ? w.rec * 0.45 : w.rec; }
        return;
      }
      r.vx *= 0.86; r.vz *= 0.86;
      if (a.t <= 0) { r.atk = null; r.atkCd = 0.25; }
    }

    jump(r, inp) {
      const legs = r.p.legs, B = r.p.body;
      if (r.onGround) { r.vy = legs.jump * 1.2 * B.jmp; r.onGround = false; r.cut = true; this.emit({ t: 'jump', idx: r.idx }); }
      else if (r.airDashes > 0 && inp && Math.hypot(inp.x, inp.z) > 0.25) this.dash(r, inp);
      else if (r.airJumps > 0) { r.vy = legs.jump * 0.95 * B.mj; if (inp && Math.hypot(inp.x, inp.z) > 0.25) { const q = 13 * (B.drift || 1) * (legs.tm || 1) * (legs.air || 1); r.vx = inp.x * q; r.vz = inp.z * q; } r.airJumps--; r.dashT = 0; r.cut = false; this.emit({ t: 'jump', idx: r.idx }); }
      else if (r.airDashes > 0) this.dash(r, inp || {});
    }

    dash(r, inp) {
      if (r.dashCd > 0 || r.blade > 0) return;
      const B = r.p.body, lg = r.p.legs;
      if (r.airDashes <= 0) { if (r.onGround || r.airJumps > 0) this.jump(r, inp); return; }
      let x = inp.x || 0, z = inp.z || 0;
      const m = Math.hypot(x, z);
      if (m < 0.2) { x = Math.sin(r.face); z = Math.cos(r.face); } else { x /= m; z /= m; }
      r.dashX = x; r.dashZ = z;
      r.dashT = B.dt * lg.tm;
      r.dashCd = r.dashT + 0.05; r.dashK = B.dsp * lg.dm; r.dashVy = -Math.sin(B.ang * Math.PI / 180) * r.dashK * (r.onGround && B.ang > 0 ? 0 : 1);
      r.airDashes--;
      if (r.onGround) { r.y += 0.5; r.onGround = false; }
      r.cut = false;
      this.emit({ t: 'dash', idx: r.idx });
    }

    move(r, inp, dt, live) {
      const legs = r.p.legs, B = r.p.body;
      let mx = 0, mz = 0;
      if (inp) {
        mx = inp.x || 0; mz = inp.z || 0;
        const m = Math.hypot(mx, mz);
        if (m > 1) { mx /= m; mz /= m; }
      }
      const going = r.onGround && r.moveSlowT <= 0 && Math.hypot(mx, mz) > 0.6;
      r.run = going ? Math.min(1, (r.run || 0) + dt / 1.3) : r.onGround ? 0 : r.run || 0;
      const slip = r.moveSlowT > 0 && r.onGround && !legs.stable;
      const ice = r.onGround && r.y < 0.05 && this.fields.length && this.fieldAt(r.x, r.z, 'ice') ? 0.14 : 1;
      const spd = legs.speed * (r.onGround ? B.spd : lerp(B.spd, 1, 0.6) * legs.air * (B.drift || 1)) * (0.88 + 0.32 * r.run) * (r.slowT > 0 ? 0.55 : 1) * (r.jetT > 0 ? 1.25 : 1) * (r.moveSlowT > 0 && !legs.stable ? 0.12 : 1);
      if (r.dashT > 0 && live) {
        r.dashT -= dt;
        const k = r.dashK * (r.slowT > 0 ? 0.6 : 1);
        if (r.p.body.dt > 0.5 && inp && Math.hypot(mx, mz) > 0.3) { r.dashX = lerp(r.dashX, mx, Math.min(1, dt * 4)); r.dashZ = lerp(r.dashZ, mz, Math.min(1, dt * 4)); }
        r.vx = r.dashX * k; r.vz = r.dashZ * k; r.vy = r.dashVy || 0;
      } else {
        const acc = (r.onGround ? legs.accel * (B.acc || 1) : 43) * ice * dt;
        const slide = r.state === 'down' || !live || slip;
        r.vx = approach(r.vx, slide ? 0 : mx * spd, slide ? (slip ? 24 : 18) * (ice < 1 ? 0.3 : 1) * dt : acc);
        r.vz = approach(r.vz, slide ? 0 : mz * spd, slide ? (slip ? 24 : 18) * (ice < 1 ? 0.3 : 1) * dt : acc);
        if (r.windup > 0) { r.vx = approach(r.vx, 0, 140 * dt); r.vz = approach(r.vz, 0, 140 * dt); }
        if (r.vy > 0 && r.cut && inp && !inp.jumpHeld) r.vy -= G * 1.3 * dt;
        r.vy -= G * (r.vy < 0 ? legs.fall * B.fall : legs.snap || 1) * dt;
        /* 空中で撃つと、その場でゆっくり降りる */
        if (!r.onGround && r.moveSlowT > 0 && r.vy < 1) r.vy = Math.max(r.vy * 0.8, -3.2);
        if (r.windup > 0 && r.vy < 0) r.vy *= 0.85;
        if (r.jetT > 0 && inp && inp.jumpHeld) r.vy = approach(r.vy, r.y < 9 ? 10 : 0, 90 * dt);
      }
      const prevY = r.y;
      const lim = this.arena.half - RAD;
      r.x = clamp(r.x + r.vx * dt, -lim, lim);
      r.z = clamp(r.z + r.vz * dt, -lim, lim);
      this.pushOut(r);
      r.y = Math.min(14, r.y + r.vy * dt);
      const floor = this.floorAt(r.x, r.z, prevY);
      if (r.onGround) r.topY = r.y; else r.topY = Math.max(r.topY, r.y);
      if (r.y <= floor) {
        /* 着地の隙: 高く跳ぶほど長い */
        if (!r.onGround && live && r.state !== 'down' && !r.atk && r.blade <= 0) r.landT = Math.min(0.34, 0.05 + Math.max(0, r.topY - floor) * 0.055) * (legs.land || 1) * B.land;
        r.y = floor;
        if (r.vy < 0) r.vy = 0;
        r.onGround = true;
        this.refill(r);
      } else r.onGround = false;
      if (live && !r.cube) this.touchField(r, dt, floor);
    }

    floorAt(x, z, prevY) {
      let f = 0;
      for (const o of this.arena.obstacles) {
        if (!o.ghost && Math.abs(x - o.x) < o.w / 2 + RAD * 0.6 && Math.abs(z - o.z) < o.d / 2 + RAD * 0.6 && o.h <= prevY + 0.45 && o.h > f) f = o.h;
      }
      return f;
    }

    pushOut(r) {
      for (const o of this.arena.obstacles) {
        if (o.h <= r.y + 0.45) continue;
        const hw = o.w / 2 + RAD, hd = o.d / 2 + RAD;
        const dx = r.x - o.x, dz = r.z - o.z;
        if (Math.abs(dx) < hw && Math.abs(dz) < hd) {
          if (r.atk && r.atk.p === 1 && !r.atk.box) { r.atk.box = true; this.hitBox(o, 260); }
          if (hw - Math.abs(dx) < hd - Math.abs(dz)) r.x = o.x + (dx < 0 ? -hw : hw);
          else r.z = o.z + (dz < 0 ? -hd : hd);
        }
      }
    }

    separate() {
      const L = this.robots.filter(r => !r.cube && !r.out); if (L.length < 2 || (!this.duo && L.length < this.robots.length)) return;
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const a = L[i], b = L[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
        if (d < RAD * 2 && Math.abs(a.y - b.y) < HEIGHT) {
          const push = (RAD * 2 - d) / 2, nx = d > 0.01 ? dx / d : 1, nz = d > 0.01 ? dz / d : 0;
          a.x -= nx * push; a.z -= nz * push; b.x += nx * push; b.z += nz * push;
        }
      }
    }

    updateBlade(r, dt) {
      r.blade -= dt;
      const t = this.targetOf(r), e = this.foe(r.idx);
      const dx = t.x - r.x, dz = t.z - r.z, d = Math.hypot(dx, dz) || 1;
      if (d > 1.4) { r.vx = (dx / d) * 30; r.vz = (dz / d) * 30; } else { r.vx = 0; r.vz = 0; }
      r.vy = clamp((t.y - r.y) * 9, -18, 18);
      if (!r.bladeHit && d < 2.8 && Math.abs(t.y - r.y) < 2.4) {
        r.bladeHit = true;
        if (t === e) {
          if (this.damage(e, r.p.main.dmg, r.p.main.poise, r.idx, true)) { e.vx += (dx / d) * 12; e.vz += (dz / d) * 12; }
        } else t.hp -= r.p.main.dmg;
        r.blade = Math.min(r.blade, 0.04);
      }
      if (r.blade <= 0) { r.vx *= 0.25; r.vz *= 0.25; }
    }

    fireMain(r) {
      const w = r.p.main;
      if (r.cdMain > 0 || r.reload > 0 || r.burst > 0 || r.blade > 0) return;
      if (r.state === 'reboot') r.stateT = Math.min(r.stateT, 1.2);
      if (w.type === 'arm') return this.fireArm(r);
      r.cdMain = w.cd;
      if (w.type === 'burst') { r.burst = w.shots; r.burstT = 0; }
      else if (w.type === 'auto') {
        this.shoot(r, w, (this.rand() - 0.5) * w.spread * 2, {});
        if (--r.ammo <= 0) r.reload = w.reload;
      } else if (w.type === 'spread') {
        for (let i = 0; i < w.pellets; i++) this.shoot(r, w, (i / (w.pellets - 1) - 0.5) * w.spread + (this.rand() - 0.5) * 0.04, { quiet: i > 0 });
      } else if (w.type === 'rail') { r.windup = w.windup; this.emit({ t: 'charge', idx: r.idx }); }
      else if (w.type === 'seek') { this.shoot(r, w, -0.6, { kind: 'seek' }); this.shoot(r, w, 0.6, { kind: 'seek', quiet: true }); }
      else if (w.type === 'disc') this.shoot(r, w, 0, { kind: 'disc', r: 0.5 });
      else if (w.type === 'flame') this.shoot(r, w, (this.rand() - 0.5) * w.spread * 2, { kind: 'flame', r: 0.55, quiet: this.rand() > 0.18 });
      else if (w.type === 'blade') { r.blade = 0.34; r.bladeHit = false; r.dashT = 0; this.emit({ t: 'swing', idx: r.idx }); }
      if (w.type !== 'blade') r.moveSlowT = w.cd > 0.3 ? 0.34 : 0.16;
      if (r.state === 'reboot') r.stateT = Math.min(r.stateT, 1.2);
    }

    shoot(r, w, yawOff, o) {
      const t = this.targetOf(r);
      if (r.c && r.c.err) yawOff += (this.rand() - 0.5) * 2 * r.c.err;
      const f = r.face, fx = Math.sin(f), fz = Math.cos(f);
      const sx = o.from ? o.from.x : r.x + fx * 0.9 - fz * 0.55;
      const sy = o.from ? o.from.y : r.y + 1.35;
      const sz = o.from ? o.from.z : r.z + fz * 0.9 + fx * 0.55;
      let dx = t.x - sx, dy = t.y + 1.1 - sy, dz = t.z - sz;
      const c = Math.cos(yawOff), s = Math.sin(yawOff);
      [dx, dz] = [dx * c + dz * s, dz * c - dx * s];
      const len = Math.hypot(dx, dy, dz) || 1;
      const speed = o.speed || w.speed;
      const eye = r.p.body.trait === 'eye' ? 1.25 : 1;
      this.shots.push({
        id: this.nid++, owner: r.idx, kind: o.kind || 'bullet', x: sx, y: sy, z: sz,
        vx: (dx / len) * speed, vy: (dy / len) * speed, vz: (dz / len) * speed,
        homing: (w.homing || 0) * eye * (r.c ? r.c.homing : 1), dmg: w.dmg, poise: w.poise || 5, life: w.life || 1.8, age: 0,
        r: o.r || 0.25, bounces: w.bounces || 0, color: w.color
      });
      if (!o.quiet) this.emit({ t: 'shot', idx: r.idx, kind: o.kind || 'bullet', x: sx, y: sy, z: sz });
    }

    throwBomb(owner, x, y, z, tx, ty, tz, flight, extra) {
      const gr = 30;
      this.shots.push(Object.assign({
        id: this.nid++, owner, kind: 'bomb', x, y, z, grav: gr,
        vx: (tx - x) / flight, vz: (tz - z) / flight, vy: (ty - y + 0.5 * gr * flight * flight) / flight,
        life: flight + 1.2, age: 0, r: 0.4, homing: 0, dmg: 0, poise: 0
      }, extra));
    }

    fireSub(r) {
      const w = r.p.sub;
      if (r.cdSub > 0) return;
      r.cdSub = (!r.onGround && w.cdA) || w.cd;
      let t = r.aim || this.targetOf(r);
      if (r.c && r.c.miss) { const a = this.rand() * 6.283, q = r.c.miss * (0.4 + this.rand() * 0.6), lim = this.arena.half - 1; t = { x: clamp(t.x + Math.cos(a) * q, -lim, lim), y: t.y, z: clamp(t.z + Math.sin(a) * q, -lim, lim), vx: t.vx, vz: t.vz }; }
      const sx = r.x + Math.cos(r.face) * 0.6, sy = r.y + 1.5, sz = r.z - Math.sin(r.face) * 0.6;
      const extra = { bomb: w, btype: w.type, color: w.color, k: r.onGround ? 1 : 0.75 };
      if (w.type === 'arm') this.throwArm(r, w, t);
      else if (w.type === 'line') {
        const dx = t.x - sx, dy = t.y + 0.9 - sy, dz = t.z - sz, len = Math.hypot(dx, dy, dz) || 1;
        this.shots.push(Object.assign({
          id: this.nid++, owner: r.idx, kind: 'bomb', x: sx, y: sy, z: sz,
          vx: (dx / len) * w.speed, vy: (dy / len) * w.speed, vz: (dz / len) * w.speed,
          life: 1.5, age: 0, r: 0.45, homing: 0.5, dmg: 0, poise: 0
        }, extra));
      } else if (w.type === 'mine') {
        const mine = this.mines.filter(m => m.owner === r.idx);
        if (mine.length >= w.max) this.mines.splice(this.mines.indexOf(mine[0]), 1);
        this.mines.push({ id: this.nid++, owner: r.idx, x: r.x, y: this.floorAt(r.x, r.z, r.y), z: r.z, arm: 0.6, life: 16, w });
      } else if (w.type === 'pillar') {
        this.zones.push({ id: this.nid++, kind: 'pillar', owner: r.idx, x: t.x, y: this.floorAt(t.x, t.z, t.y), z: t.z, delay: w.delay, t: w.dur, tick: 0, w, radius: w.radius });
      } else {
        const lead = r.level * 0.35;
        const tx = t.x + (t.vx || 0) * w.flight * lead, tz = t.z + (t.vz || 0) * w.flight * lead;
        this.throwBomb(r.idx, sx, sy, sz, tx, t.y + 0.4, tz, w.flight, extra);
      }
      this.emit({ t: 'bomb', idx: r.idx });
      if (r.state === 'reboot') r.stateT = Math.min(r.stateT, 1.2);
    }

    fireBack(r, inp) {
      const b = r.p.back;
      if (r.cdBack > 0) return;
      if (b.type === 'pod' && !this.firePod(r, b, inp)) return;
      r.cdBack = b.cd;
      this.emit({ t: 'back', idx: r.idx, kind: b.type, x: r.x, y: r.y, z: r.z, radius: b.radius });
      const e = this.foe(r.idx);
      if (b.type === 'drone') { r.droneT = b.dur; r.droneCd = 0.3; }
      else if (b.type === 'shield') { r.shieldT = b.dur; r.shieldHp = b.hits; }
      else if (b.type === 'missile') {
        for (let i = 0; i < b.count; i++) {
          const side = i - (b.count - 1) / 2;
          this.shots.push({
            id: this.nid++, owner: r.idx, kind: 'missile', x: r.x, y: r.y + 2.2, z: r.z,
            vx: Math.cos(r.face) * side * 6, vy: 13 + this.rand() * 3, vz: -Math.sin(r.face) * side * 6,
            homing: 4.2 + this.rand(), homeDelay: 0.3, dmg: b.dmg, poise: 13, life: 3, age: 0, r: 0.4, boom: 1.7, color: b.color
          });
        }
      } else if (b.type === 'repair') r.repairT = b.dur;
      else if (b.type === 'decoy') {
        const a = this.rand() * Math.PI * 2;
        r.decoy = { x: r.x, y: r.y, z: r.z, vx: Math.cos(a) * 7, vz: Math.sin(a) * 7, t: b.dur, hp: 120 };
        r.dashX = -Math.cos(a); r.dashZ = -Math.sin(a); r.dashT = 0.2; r.dashK = 26; r.dashVy = 0;
      } else if (b.type === 'jet') { r.jetT = b.dur; this.refill(r); r.vy = Math.max(r.vy, 9); r.onGround = false; }
      else if (b.type === 'emp') {
        const near = o => Math.hypot(o.x - r.x, o.z - r.z) < b.radius;
        this.shots = this.shots.filter(s => s.owner === r.idx || !near(s));
        this.mines = this.mines.filter(m => m.owner === r.idx || !near(m));
        for (const e of this.foes(r.idx)) if (near(e) && !this.invincible(e)) {
          e.stunT = b.stun; e.dashT = 0; e.shieldT = 0; e.droneT = 0; e.jetT = 0; e.windup = 0; e.burst = 0;
          this.damage(e, b.dmg, 15, r.idx);
        }
      }
    }

    updateUnits(dt) {
      for (const r of this.robots) {
        if (r.droneT > 0) {
          r.droneT -= dt;
          r.droneCd -= dt;
          if (r.droneCd <= 0 && r.state !== 'down') {
            const p = this.dronePos(r);
            this.shoot(r, { dmg: r.p.back.dmg || 15, speed: 28, homing: 1.2, poise: 5, color: 0x38bdf8 }, 0, { from: p });
            r.droneCd = r.p.back.gap || 0.5;
          }
        }
        const d = r.decoy;
        if (d) {
          const lim = this.arena.half - 1;
          d.t -= dt;
          d.x += d.vx * dt; d.z += d.vz * dt;
          if (Math.abs(d.x) > lim) { d.vx *= -1; d.x = clamp(d.x, -lim, lim); }
          if (Math.abs(d.z) > lim) { d.vz *= -1; d.z = clamp(d.z, -lim, lim); }
          d.y = this.floorAt(d.x, d.z, 99);
          if (d.t <= 0 || d.hp <= 0) { r.decoy = null; this.emit({ t: 'pop', x: d.x, y: d.y, z: d.z }); }
        }
      }
    }

    dronePos(r) {
      const a = this.elapsed * 2.4 + r.idx * Math.PI;
      return { x: r.x + Math.cos(a) * 1.9, y: r.y + 3.1, z: r.z + Math.sin(a) * 1.9 };
    }

    boxAt(x, y, z, pad) {
      for (const o of this.arena.obstacles) {
        if (!o.ghost && y < o.h && Math.abs(x - o.x) < o.w / 2 + pad && Math.abs(z - o.z) < o.d / 2 + pad) return o;
      }
      return null;
    }

    turn(s, tx, ty, tz, max) {
      const sp = Math.hypot(s.vx, s.vy, s.vz) || 1, dl = Math.hypot(tx, ty, tz) || 1;
      const ax = s.vx / sp, ay = s.vy / sp, az = s.vz / sp, bx = tx / dl, by = ty / dl, bz = tz / dl;
      const ang = Math.acos(clamp(ax * bx + ay * by + az * bz, -1, 1));
      if (ang < 1e-3) return;
      const k = Math.min(1, max / ang);
      let nx = ax + (bx - ax) * k, ny = ay + (by - ay) * k, nz = az + (bz - az) * k;
      const n = Math.hypot(nx, ny, nz) || 1;
      s.vx = (nx / n) * sp; s.vy = (ny / n) * sp; s.vz = (nz / n) * sp;
    }

    updateShots(dt) {
      const list = this.list = this.shots;
      this.shots = [];
      for (const s of list) {
        if (this.over) break;
        if (s.dead) continue;
        s.age += dt;
        s.life -= dt;
        if (s.kind === 'pod') this.steerArm(s, dt);
        else if (s.kind === 'arm') { this.phase(s, dt); if (s.dead) continue; }
        else if (s.path) { const q = s.path, k = Math.min(1, s.age / q.T), f = i => (1 - k) * (1 - k) * q.a[i] + 2 * k * (1 - k) * q.b[i] + k * k * q.c[i]; s.vx = (f(0) - s.x) / dt; s.vy = (f(1) - s.y) / dt; s.vz = (f(2) - s.z) / dt; }
        else if (s.bomb && s.bomb.before) { const t = this.targetOf(this.robots[s.owner]); if (Math.hypot(t.x - s.x, t.z - s.z) < s.bomb.before) s.life = 0; }
        if (s.grav) s.vy -= s.grav * dt;
        if (s.homing > 0 && s.age > (s.homeDelay || 0.05)) {
          const t = this.targetOf(this.robots[s.owner]);
          const dx = t.x - s.x, dy = t.y + 1.1 - s.y, dz = t.z - s.z;
          if (s.kind === 'missile') { if (s.age < 1.8) this.turn(s, dx, dy, dz, s.homing * dt); }
          else if (dx * s.vx + dy * s.vy + dz * s.vz > 0) this.turn(s, dx, dy, dz, s.homing * dt);
          else if (s.kind !== 'seek' && s.kind !== 'disc' && !s.keep) s.homing = 0;
          else this.turn(s, dx, dy, dz, s.homing * dt * 0.6);
        }
        const n = Math.max(1, Math.ceil((Math.hypot(s.vx, s.vy, s.vz) * dt) / 0.45));
        let dead = false;
        for (let i = 0; i < n && !dead; i++) {
          s.x += (s.vx * dt) / n; s.y += (s.vy * dt) / n; s.z += (s.vz * dt) / n;
          dead = this.collide(s);
        }
        if (!dead && s.life <= 0) {
          dead = true;
          if (s.kind === 'bomb' || s.boom) this.detonate(s);
        }
        if (!dead) this.shots.push(s);
      }
    }

    collide(s) {
      const half = this.arena.half, isBomb = s.kind === 'bomb' || !!s.boom;
      const end = () => { if (isBomb) this.detonate(s); return true; };
      if (Math.abs(s.x) > half || Math.abs(s.z) > half) {
        if ((s.kind === 'disc' || s.mode === 'bounce') && s.bounces > 0) {
          if (s.kind === 'pod') { if (Math.abs(s.x) > half) s.dx *= -1; if (Math.abs(s.z) > half) s.dz *= -1; }
          if (Math.abs(s.x) > half) { s.vx *= -1; s.x = clamp(s.x, -half, half); }
          if (Math.abs(s.z) > half) { s.vz *= -1; s.z = clamp(s.z, -half, half); }
          s.bounces--; if (s.kind === 'disc') s.homing = 1.6;
        } else {
          s.x = clamp(s.x, -half, half); s.z = clamp(s.z, -half, half);
          return end();
        }
      }
      if (s.y < 0.15) {
        if (s.kind === 'disc') { s.y = 0.15; s.vy = Math.abs(s.vy); }
        else { s.y = 0.15; return end(); }
      }
      const o = this.boxAt(s.x, s.y, s.z, s.r * 0.5);
      if (o) {
        if ((s.kind === 'disc' || s.kind === 'pod') && s.bounces > 0) {
          const px = o.w / 2 - Math.abs(s.x - o.x), pz = o.d / 2 - Math.abs(s.z - o.z);
          if (px < pz) { s.vx *= -1; s.x = o.x + Math.sign(s.x - o.x || 1) * (o.w / 2 + 0.5); }
          else { s.vz *= -1; s.z = o.z + Math.sign(s.z - o.z || 1) * (o.d / 2 + 0.5); }
          s.bounces--; if (s.kind === 'disc') s.homing = 1.6; if (px < pz) s.dx *= -1; else s.dz *= -1;
          this.hitBox(o, s.dmg);
        } else { if (!isBomb) this.hitBox(o, s.dmg); return end(); }
      }
      for (const e of this.foes(s.owner)) {
      if (e.shieldT > 0 && Math.hypot(s.x - e.x, s.y - e.y - 1.1, s.z - e.z) < 1.9) {
        e.shieldHp -= s.kind === 'rail' ? 4 : s.kind === 'flame' ? 0.25 : 1;
        if (e.shieldHp <= 0) e.shieldT = 0;
        this.emit({ t: 'block', x: s.x, y: s.y, z: s.z });
        return end();
      }
      const touches = a => { const k = (a.p && a.p.body.size) || 1; return Math.hypot(s.x - a.x, s.z - a.z) < RAD * k + s.r && s.y > a.y - s.r && s.y < a.y + HEIGHT * k + s.r; };
      if (!this.invincible(e) && !(e.p.body.trait === 'phase' && e.dashT > 0 && !isBomb) && touches(e)) {
        if (isBomb) this.detonate(s);
        else if (s.kind === 'arm') this.armHit(s, e); else this.damage(e, s.dmg, s.poise, s.owner, true);
        return true;
      }
      if (e.decoy && touches(e.decoy)) {
        e.decoy.hp -= s.dmg || 100;
        return end();
      }
      }
      return false;
    }

    detonate(s) {
      const y = Math.max(0.2, s.y);
      if (s.kind === 'pod' || s.btype === 'arm') return this.burstArm(s);
      if (s.boom) { this.explode(s.x, y, s.z, s.boom, s.dmg, s.poise, s.owner, { color: s.color }); return; }
      const w = s.bomb;
      if (s.btype === 'gravity') {
        this.zones.push({ id: this.nid++, kind: 'well', owner: s.owner, x: s.x, y: this.floorAt(s.x, s.z, y), z: s.z, delay: 0, t: w.pull, w, radius: w.radius });
      } else if (s.btype === 'mini') {
        this.explode(s.x, y, s.z, 2.0, w.dmg * 0.65, w.poise, s.owner, { color: w.color });
      } else {
        this.explode(s.x, y, s.z, w.radius * (s.k < 1 ? 0.92 : 1), w.dmg * (s.k || 1), w.poise * (s.k || 1), s.owner, { color: w.color, slow: w.slow, self: true });
        if (s.btype === 'cluster') {
          for (let i = 0; i < w.count; i++) {
            const a = (i / w.count) * Math.PI * 2 + this.rand();
            this.throwBomb(s.owner, s.x, y + 0.5, s.z, s.x + Math.cos(a) * 3.6, 0.2, s.z + Math.sin(a) * 3.6, 0.5, { bomb: w, btype: 'mini', color: w.color });
          }
        }
      }
    }

    explode(x, y, z, radius, dmg, poise, owner, o) {
      this.emit({ t: 'boom', x, y, z, radius, color: o.color });
      for (const b of this.arena.obstacles) if (y < b.h + radius && Math.hypot(Math.max(0, Math.abs(x - b.x) - b.w / 2), Math.max(0, Math.abs(z - b.z) - b.d / 2)) < radius * 0.8) this.hitBox(b, dmg * 1.2);
      for (const e of this.foes(owner)) {
        if (!this.invincible(e) && Math.hypot(e.x - x, e.y + 1 - y, e.z - z) <= radius + 0.5) {
          if (this.damage(e, dmg, poise, owner) && o.slow) e.slowT = o.slow;
        }
        if (e.decoy && Math.hypot(e.decoy.x - x, e.decoy.z - z) <= radius) e.decoy.hp -= dmg;
      }
      const me = this.robots[owner];
      if (o.self && !this.over && !this.invincible(me) && Math.hypot(me.x - x, me.y + 1 - y, me.z - z) <= radius) this.damage(me, dmg * 0.5, poise * 0.5, owner);
    }

    /* 障害物へのダメージ。耐久が尽きると崩れて消える */
    hitBox(o, dmg) {
      if (!o || o.wall || o.hp <= 0 || !(dmg > 0) || this.over) return;
      o.hp -= dmg;
      if (o.hp > 0) { this.emit({ t: 'crack', i: o.i, k: o.hp / o.max }); return; }
      this.arena.obstacles = this.arena.obstacles.filter(q => q !== o);
      this.emit({ t: 'break', i: o.i, x: o.x, z: o.z, w: o.w, d: o.d, h: o.h });
    }

    updateMines(dt) {
      this.mines = this.mines.filter(m => {
        if (this.over) return true;
        m.arm -= dt; m.life -= dt;
        if (m.arm <= 0 && this.foes(m.owner).some(e => !this.invincible(e) && Math.hypot(e.x - m.x, e.z - m.z) < 2.5 && Math.abs(e.y - m.y) < 2.6)) {
          this.explode(m.x, m.y + 0.5, m.z, m.w.radius, m.w.dmg, m.w.poise, m.owner, { color: m.w.color });
          return false;
        }
        return m.life > 0;
      });
    }

    updateZones(dt) {
      this.zones = this.zones.filter(z => {
        if (this.over) return true;
        if (z.kind === 'blast') return this.stepBlast(z, dt);
        if (z.delay > 0) {
          z.delay -= dt;
          if (z.delay <= 0) this.emit({ t: 'pillar', x: z.x, y: z.y, z: z.z });
          return true;
        }
        z.t -= dt;
        if (z.kind === 'pillar') {
          z.tick -= dt;
          if (z.tick <= 0) {
            z.tick = 0.25;
            for (const e of this.foes(z.owner)) if (Math.hypot(e.x - z.x, e.z - z.z) < z.radius + 0.5 && e.y < z.y + 6) this.damage(e, z.w.dmg, z.w.poise, z.owner);
          }
        } else {
          for (const e of this.foes(z.owner)) {
            const d = Math.hypot(e.x - z.x, e.z - z.z);
            if (d < z.radius && d > 0.3 && !this.invincible(e)) {
              e.x += ((z.x - e.x) / d) * 11 * dt;
              e.z += ((z.z - e.z) / d) * 11 * dt;
              this.pushOut(e);
            }
          }
          if (z.t <= 0) this.explode(z.x, z.y + 0.8, z.z, z.radius * 0.65, z.w.dmg, z.w.poise, z.owner, { color: z.w.color });
        }
        return z.t > 0;
      });
    }

    damage(e, base, poise, owner, gun) {
      if (this.over || this.invincible(e)) return false;
      const a = this.robots[owner];
      let m = a.dmgMul * a.p.body.ap * e.p.body.def * (e.p.legs.def || 1);
      const was = e.state === 'down';
      if (was) m *= gun ? 1 / 3 : 0.5;
      const dmg = Math.max(1, Math.round(base * m));
      e.hp -= dmg;
      if (this.train && e.hp <= 0) { e.hp = Math.max(1, e.maxHp + e.hp); this.emit({ t: 'refill', idx: e.idx }); }
      this.emit({ t: 'hit', idx: e.idx, dmg, x: e.x, y: e.y + 2, z: e.z });
      e.stagger += poise * (e.p.body.trait === 'guard' ? 0.85 : 1);
      e.staggerDelay = 1.0;
      if (poise >= 24) { e.hitstun = Math.max(e.hitstun, 0.12); e.windup = 0; }
      if (e.hp <= 0) { this.fall(e, a); return true; }
      if (e.state !== 'down' && e.stagger >= this.maxPoise(e)) this.knockdown(e, a);
      if (e.state === 'down') e.stagger = 0;
      if (gun && !was && e.state === 'down') { const g = q => q.owner === e.idx && !['bomb', 'missile', 'pod'].includes(q.kind); let n = 0; (this.list || []).concat(this.shots).forEach(q => { if (g(q)) { q.dead = true; n++; } }); this.shots = this.shots.filter(q => !q.dead); if (n) this.emit({ t: 'over', idx: e.idx }); }
      if (e.mirror && !e.mirrored && e.hp <= e.maxHp * 0.5) this.copyBuild(e);
      return true;
    }

    /* HPがなくなった。2on2では、味方が残っていれば続く */
    fall(e, a) {
      e.hp = 0; this.knockdown(e, a); const t = e.idx % 2;
      if (this.duo) { e.out = true; e.outT = 0; e.decoy = null; e.shieldT = e.droneT = 0; this.emit({ t: 'out', idx: e.idx, x: e.x, y: e.y, z: e.z }); if (this.robots.some(r => r.idx % 2 === t && !r.out)) return; }
      this.last = e.idx; this.end(1 - t, false);
    }

    copyBuild(e) {
      const src = this.foe(e.idx).loadout;
      e.mirrored = true;
      this.equip(e, { body: e.loadout.body, main: src.main, sub: src.sub, back: src.back, legs: src.legs });
      e.state = 'reboot'; e.stateT = 1.6; e.stagger = 0;
      e.cdMain = 0.8; e.cdSub = 1.2; e.cdBack = 1.5; e.burst = 0; e.windup = 0; e.reload = 0;
      this.emit({ t: 'mirror', idx: e.idx });
    }

    knockdown(e, a) {
      const dx = e.x - a.x, dz = e.z - a.z, d = Math.hypot(dx, dz) || 1;
      e.state = 'down'; e.stateT = 1.5; e.cube = null; e.run = 0; e.atk = null; e.aim = null; e.landT = 0; e.stagger = 0;
      e.vx = (dx / d) * 9; e.vz = (dz / d) * 9; e.vy = 8; e.onGround = false;
      e.dashT = 0; e.burst = 0; e.windup = 0; e.blade = 0; e.jetT = 0; e.repairT = 0; e.hitstun = 0;
      this.emit({ t: 'down', idx: e.idx, x: e.x, y: e.y, z: e.z });
    }

    end(winner, timeup) {
      this.over = true;
      this.winner = winner;
      this.robots.forEach(r => { r.burst = 0; r.windup = 0; r.blade = 0; r.dashT = 0; r.atk = null; r.aim = null; });
      this.emit({ t: 'end', winner, timeup, last: this.last });
    }

    los(a, b) {
      const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.8);
      for (let i = 1; i < n; i++) {
        const k = i / n;
        if (this.boxAt(lerp(a.x, b.x, k), lerp(a.y + 1.35, b.y + 1.1, k), lerp(a.z, b.z, k), 0)) return false;
      }
      return true;
    }

    think(r, dt) {
      const a = r.ai, e = this.foe(r.idx), t = this.targetOf(r), lv = r.level, rand = this.rand, c = r.c;
      const inp = { x: a.mx, z: a.mz, main: a.fire, jump: false, jumpHeld: a.hold, dash: false, sub: false, back: false };
      const dodgeP = c ? c.dodge : lerp(0.04, 0.6, lv);
      let incoming = 0;
      for (const s of this.shots) {
        if (s.owner === r.idx || (this.duo && s.owner % 2 === r.idx % 2)) continue;
        const dx = r.x - s.x, dz = r.z - s.z, d = Math.hypot(dx, dz) || 1;
        if (d < 8 && s.vx * dx + s.vz * dz > 0) {
          incoming++;
          if (!a.seen.has(s.id)) {
            a.seen.add(s.id);
            if (rand() < dodgeP * (s.kind === 'flame' ? 0.15 : 0.55)) {
              if (rand() < 0.4) inp.jump = true;
              else {
                inp.dash = true;
                a.mx = inp.x = (-dz / d) * a.strafe;
                a.mz = inp.z = (dx / d) * a.strafe;
              }
            }
          }
        }
      }
      for (const z of this.zones) {
        if (z.owner !== r.idx && Math.hypot(r.x - z.x, r.z - z.z) < z.radius + 0.5 && rand() < dodgeP * dt * 8) inp.dash = true;
      }
      inp.mash = r.state === 'down' && c && c.mash && rand() < dt * 5 * lv;
      a.t -= dt;
      a.strafeT -= dt;
      if (a.strafeT <= 0) { if (rand() < 0.6) a.strafe *= -1; a.strafeT = 0.6 + rand() * 1.6; }
      if (a.t > 0) return inp;

      a.t = (c ? c.react : lerp(0.42, 0.13, lv)) * (0.7 + rand() * 0.6);
      const aggr = c ? (this.elapsed < c.wait ? 0 : c.aggr) : lerp(0.3, 0.97, lv);
      const dx = t.x - r.x, dz = t.z - r.z, d = Math.hypot(dx, dz) || 1;
      const w = r.p.main, ideal = IDEAL[w.id];
      const radial = d > ideal + 1.5 ? 1 : d < ideal - 2 ? -0.8 : 0;
      let mx = (dx / d) * radial + (-dz / d) * a.strafe * 0.85;
      let mz = (dz / d) * radial + (dx / d) * a.strafe * 0.85;
      const lim = this.arena.half - 3.5;
      if (r.x > lim) mx -= 1.2; if (r.x < -lim) mx += 1.2;
      if (r.z > lim) mz -= 1.2; if (r.z < -lim) mz += 1.2;
      const los = this.los(r, t);
      if (!los) {
        mx += (-dz / d) * a.strafe; mz += (dx / d) * a.strafe;
        if (rand() < 0.3) inp.jump = true;
      }
      const open = !this.invincible(e) && !(e.state === 'down' && rand() > (c ? c.k * 0.8 : 0.6));
      a.fire = open && d < REACH[w.id] && (los || w.type === 'disc' || w.over) && rand() < aggr;
      if (r.cdSub <= 0 && open && rand() < (c ? (aggr ? c.sub : 0) : aggr * 0.55)) inp.sub = r.p.sub.type === 'mine' ? d < 14 : r.p.sub.ai ? d > r.p.sub.ai[0] && d < r.p.sub.ai[1] : d < 24 && d > 4;
      if (r.cdBack <= 0) {
        const type = r.p.back.type;
        let p = aggr * 0.45;
        if (type === 'repair') p = r.hp < r.maxHp * 0.8 ? 0.8 : 0;
        else if (type === 'emp') p = d < r.p.back.radius - 1 || incoming > 2 ? aggr : 0;
        else if (type === 'shield') p = incoming > 0 ? aggr : 0.05;
        inp.back = rand() < p * (c ? c.back : 1);
      }
      if (rand() < 0.04 + lv * 0.07) inp.jump = true;
      if (radial > 0 && d > ideal + 6 && rand() < 0.3 * aggr) inp.dash = true;
      if (open && r.atkCd <= 0 && d < 7.5 && Math.abs(t.y - r.y) < 3) { const gap = e.landT > 0 || (e.atk && e.atk.p === 2) || e.moveSlowT > 0; inp.atk = rand() < (c ? c.tackle : aggr * 0.25) * (gap ? 2.2 : 0.7); }
      if (e.atk && e.atk.p < 2 && d < 9 && rand() < dodgeP) inp.dash = true;
      a.hold = rand() < 0.55;
      if (Math.hypot(r.vx, r.vz) < (c ? 2 * c.move : 2) && Math.hypot(mx, mz) > 0.5) {
        if (++a.stuck > 2) { inp.jump = true; a.strafe *= -1; a.stuck = 0; }
      } else a.stuck = 0;
      if (this.fields.length) { const q = Math.hypot(mx, mz) || 1; for (const s of [1.6, 3.2]) { const X = r.x + mx / q * s, Z = r.z + mz / q * s, f = this.fieldAt(X, Z, 'magma', 0.7) || this.fieldAt(X, Z, 'pit', 0.7); if (f && (f.live || f.warn)) { if (f.out) { mx = -r.x; mz = -r.z; } else { mx = (r.x - f.x) * 0.5 + -dz / d * a.strafe * 3; mz = (r.z - f.z) * 0.5 + dx / d * a.strafe * 3; } if (rand() < 0.4) inp.jump = true; break; } } }
      const m = Math.hypot(mx, mz);
      if (m > 1) { mx /= m; mz /= m; }
      if (c) { mx *= c.move; mz *= c.move; }
      a.mx = inp.x = mx;
      a.mz = inp.z = mz;
      inp.main = a.fire;
      inp.jumpHeld = a.hold;
      if (a.seen.size > 400) a.seen.clear();
      return inp;
    }
  }

  HG.arms(Battle, G);
  HG.Battle = Battle;
  HG.RAD = RAD;
  HG.REACH = REACH;
})(typeof window !== 'undefined' ? window : globalThis);
