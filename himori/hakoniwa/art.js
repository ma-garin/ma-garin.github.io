/* ハコニワギア : 外部で作った素材(skin/)を戦場に置く。機体の絵・演出のコマ絵・和風庭園。絵はすべて素材で、ここでは置き方と動きだけを決める */
(function (g) {
  'use strict';
  const HG = g.HG, T = g.THREE, PI = Math.PI, has = n => !!HG.skin(n), R = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const TX = {}, tex = (n, o) => TX[n] || (TX[n] = (() => { const t = new T.Texture(), i = new Image(); t.encoding = T.sRGBEncoding; t.anisotropy = 4; Object.assign(t, o); t.ok = false; i.decoding = 'async'; t.wait = new Promise(r => { i.onload = () => { t.image = i; t.needsUpdate = true; t.ok = true; r(); }; i.onerror = () => r(); }); i.src = HG.skin(n); return t; })());

  /* 戦場の絵を先に読んでおく。読み終わる前に対戦が始まると、床が黒く見えるため */
  let warm = null; HG.artWarm = () => warm || (warm = Promise.all((HG.SKIN || []).filter(n => /^(fx|stage|robot)_/.test(n)).map(n => tex(n).wait)));

  /* ---------- コマ絵を並べて描く ---------- */
  const VS = `attribute vec4 p0,p1,p2,p3;varying vec2 vU;varying vec4 vC;varying float vM;uniform vec2 grid;void main(){vec2 q=position.xy;vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),f=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);vec3 c=p0.xyz;float k=p2.w;
 if(k<.5){float s=sin(p0.w),o=cos(p0.w);vec2 m=vec2(q.x*p1.x,q.y*p1.y);c+=r*(m.x*o-m.y*s)+u*(m.x*s+m.y*o)+f*.7;}
 else if(k<1.5){vec3 d=normalize(p2.xyz),w=normalize(cross(d,normalize(cameraPosition-c))+1e-5);c+=d*q.x*p1.x-w*q.y*p1.y+f*.25;}
 else{float s=sin(p0.w),o=cos(p0.w);c+=vec3(q.x*o-q.y*s,0.,q.x*s+q.y*o)*p1.x;}
 float n=floor(p1.z+.01);vU=vec2((mod(n,grid.x)+q.x+.5)/grid.x,1.-(floor(n/grid.x)+.5-q.y)/grid.y);vC=vec4(p3.rgb,p1.w);vM=p3.w;gl_Position=projectionMatrix*viewMatrix*vec4(c,1.);}`;
  const FS = `uniform sampler2D map;uniform float occ;varying vec2 vU;varying vec4 vC;varying float vM;void main(){vec4 t=texture2D(map,vU);vec3 c=t.rgb;if(vM>1.5)c=vec3(max(c.r,max(c.g,c.b)));else if(vM>.5)c=c.bgr;float a=t.a*vC.a;gl_FragColor=vec4(c*vC.rgb*a,a*occ);}`;
  class Sheet {
    constructor(scene, name, cols, rows, max, occ, order) {
      const G = new T.InstancedBufferGeometry(), B = new T.PlaneGeometry(1, 1); G.index = B.index; G.setAttribute('position', B.attributes.position); this.A = ['p0', 'p1', 'p2', 'p3'].map(n => { const a = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(T.DynamicDrawUsage); G.setAttribute(n, a); return a; });
      this.max = max; this.n = 0; this.cols = cols; this.rows = rows; this.N = cols * rows; this.live = []; this.G = G; this.t = tex(name);
      this.mesh = new T.Mesh(G, new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { map: { value: this.t }, grid: { value: new T.Vector2(cols, rows) }, occ: { value: occ } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation, premultipliedAlpha: true }));
      this.mesh.frustumCulled = false; this.mesh.renderOrder = order || 22; G.instanceCount = 0; scene.add(this.mesh);
    }
    /* 1枚置く。k: 0=こちらを向く 1=dの向きに沿う 2=床に寝かせる / m: 0=そのまま 1=青と赤を入れかえ 2=明るさだけ使って色を付ける */
    put(x, y, z, sx, sy, fr, a, c, k, d, rot, m) { if (this.n >= this.max || !this.t.ok) return; const i = this.n++ * 4, A = this.A; A[0].array.set([x, y, z, rot || 0], i); A[1].array.set([sx, sy, clamp(Math.floor(fr), 0, this.N - 1), a], i); A[2].array.set([d ? d[0] : 0, d ? d[1] : 0, d ? d[2] : 0, k || 0], i); A[3].array.set([c[0], c[1], c[2], m || 0], i); }
    add(o) { if (this.live.length < this.max) this.live.push(Object.assign({ t: -(o.delay || 0), vx: 0, vy: 0, vz: 0, a: 1, c: [1, 1, 1], rot: 0, s0: 1, s1: 1, as: 1 }, o)); }
    tick(dt) {
      this.live = this.live.filter(o => { o.t += dt; if (o.t < 0) return true; const k = o.t / o.life; if (k >= 1) return false; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; const s = o.s0 + (o.s1 - o.s0) * (1 - (1 - k) * (1 - k)); this.put(o.x, o.y, o.z, s, s * o.as, k * this.N, o.a * (o.fade ? 1 - k * k : Math.min(1, (1 - k) * 6)), o.c, o.k, o.d, o.rot, o.m); return true; });
    }
    end() { this.A.forEach(a => { a.needsUpdate = true; }); this.G.instanceCount = this.n; this.n = 0; }
    clear() { this.live = []; this.G.instanceCount = 0; }
  }

  /* ---------- 機体の絵(1枚の全身絵をポーズごとに切り替える) ---------- */
  const META = HG.ROBOT2D = {"robot_valk_back":{"w":1195,"h":1078,"top":9,"foot":1070,"cx":598,"tall":3.2,"lit":1.2},"robot_tsubame_front":{"w":1174,"h":1204,"top":8,"foot":1195,"cx":550,"tall":3.3,"lit":1.55}}, POSE = ['idle', 'dash', 'shoot', 'jump', 'hit', 'down'];
  class Bot {
    constructor(scene, set) {
      const M = this.M = META[set]; this.set = set; this.T = {}; POSE.forEach(p => { this.T[p] = tex(set + '_' + p); });
      const u = M.tall / (M.foot - M.top), G = new T.PlaneGeometry(M.w * u, M.h * u); G.translate((M.w / 2 - M.cx) * u, (M.foot - M.h / 2) * u, 0);
      this.U = { value: 0 }; const mat = this.mat = new T.MeshBasicMaterial({ map: this.T.idle, transparent: true, alphaTest: 0.35, side: T.DoubleSide, toneMapped: false }); mat.color.setScalar(M.lit || 1.25);
      mat.onBeforeCompile = s => { s.uniforms.fl = this.U; s.fragmentShader = 'uniform float fl;\n' + s.fragmentShader.replace('#include <output_fragment>', 'outgoingLight=mix(outgoingLight,vec3(2.2,1.9,1.5),clamp(fl,0.,1.)*.75);\n#include <output_fragment>'); };
      const m = this.m = new T.Mesh(G, mat); m.castShadow = true; m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: this.T.idle, alphaTest: 0.5, side: T.DoubleSide }); m.renderOrder = 2; m.frustumCulled = false; this.root = new T.Group(); this.root.rotation.order = 'YXZ'; this.root.add(m); scene.add(this.root); this.dir = 1; this.fx = 1; this.pose = 'idle'; this.hold = 0; this.ph = 0; this.sh = 0;
    }
    get ok() { return this.T.idle.ok; }
    want(r, over) { if (r.state === 'down' || r.out || (over && r.hp <= 0)) return 'down'; if (r.hitstun > 0 || r.stunT > 0) return 'hit'; if (r.dashT > 0 || r.atk || r.jetT > 0) return 'dash'; if (this.sh > 0 || r.windup > 0 || r.burst > 0) return 'shoot'; if (!r.onGround) return 'jump'; return 'idle'; }
    up(view, r, e, G, dt, over, vis) {
      const c = view.cam, sh = vis && this.ok; this.root.visible = sh; if (!sh) return; this.sh -= dt; this.hold -= dt; const p = this.want(r, over); if (p !== this.pose && (this.hold <= 0 || p === 'down' || p === 'hit')) { this.pose = p; this.hold = p === 'hit' ? 0.14 : 0.07; } const t = this.T[this.pose].ok ? this.T[this.pose] : this.T.idle; this.mat.map = t; this.m.customDepthMaterial.map = t;
      const rx = c.matrixWorld.elements[0], rz = c.matrixWorld.elements[2], side = (e.x - r.x) * rx + (e.z - r.z) * rz, lat = r.vx * rx + r.vz * rz, v = Math.hypot(r.vx, r.vz); if (Math.abs(side) > 1.2) this.dir = side > 0 ? -1 : 1; this.fx += (this.dir - this.fx) * Math.min(1, dt * 18); this.ph += dt * (v > 1 && r.onGround ? 11 : 2.6);
      const run = v > 1 && r.onGround && this.pose !== 'down', jt = G.blk > 0 ? Math.sin(view.t * 130) * 0.1 : 0, y = run ? Math.abs(Math.sin(this.ph)) * 0.2 : 0; this.root.position.set(r.x + rx * jt, r.y + y, r.z + rz * jt); const dx = c.position.x - r.x, dz = c.position.z - r.z, pit = Math.atan2(c.position.y - r.y - 1.5, Math.hypot(dx, dz)); this.root.rotation.set(-pit * 0.62, Math.atan2(dx, dz), clamp(-lat * 0.011, -0.24, 0.24) + (run ? Math.sin(this.ph) * 0.035 : 0));
      const br = this.pose === 'idle' ? 1 + Math.sin(this.ph) * 0.012 : 1, k = (G.size || 1); this.m.scale.set((Math.abs(this.fx) < 0.12 ? 0.12 * Math.sign(this.fx || 1) : this.fx) * k, br * k, 1); this.U.value = G.U.uFlash.value;
    }
    drop() { if (this.root.parent) this.root.parent.remove(this.root); this.m.geometry.dispose(); this.mat.dispose(); this.m.customDepthMaterial.dispose(); }
  }

  /* ---------- まとめ役 ---------- */
  const rgb = h => { const c = new T.Color(h); return [c.r * 1.9 + 0.12, c.g * 1.9 + 0.12, c.b * 1.9 + 0.12]; };
  class Art {
    constructor(view) {
      this.v = view; this.bots = []; const S = view.scene, mk = (n, c, r, m, o, q) => has(n) ? new Sheet(S, n, c, r, m, o, q) : null;
      this.boom = mk('fx_explosion', 4, 4, 40, 0.75, 23); this.smoke = mk('fx_smoke', 4, 4, 60, 0.9, 19); this.spark = mk('fx_spark', 8, 1, 60, 0.15, 25); this.dust = mk('fx_dust', 8, 1, 60, 0.8, 19); this.muz = mk('fx_muzzle', 4, 1, 40, 0.1, 24); this.ring = mk('fx_shockwave', 1, 1, 40, 0.1, 21); this.boost = mk('fx_boost', 8, 1, 24, 0.1, 18); this.bul = mk('fx_bullet', 1, 1, 160, 0.2, 24); this.beam = mk('fx_beam', 1, 1, 120, 0.15, 24); this.ball = mk('fx_bomb', 1, 1, 40, 0.5, 23);
      this.all = [this.boom, this.smoke, this.spark, this.dust, this.muz, this.ring, this.boost, this.bul, this.beam, this.ball].filter(Boolean);
    }
    /* 両方の機体に絵があるときだけ、絵で戦う(片方だけ絵だと見た目がそろわない) */
    begin(bt) { this.end(); const S = bt.robots.map(r => { const n = 'robot_' + r.loadout.body + (r.idx % 2 ? '_front' : '_back'); return has(n + '_idle') && META[n] ? n : ''; }); if (S.length && S.every(Boolean)) this.bots = S.map(n => new Bot(this.v.scene, n)); }
    end() { this.bots.forEach(b => b.drop()); this.bots = []; this.all.forEach(s => s.clear()); }
    wait(bt) { const L = []; this.bots.forEach(b => POSE.forEach(p => L.push(b.T[p].wait))); return Promise.all(L); }
    robot(i, r, e, G, dt, over) { const b = this.bots[i]; if (!b) return; if (r.loadout.body !== b.set.split('_')[1]) { b.root.visible = false; return; } const vis = G.root.visible && (!r.cube || (r.cube.p > 0 && r.cube.d < r.cube.t0 * 0.45)); b.up(this.v, r, e, G, dt, over, vis); if (b.ok) G.root.visible = false;
      if (this.boost && vis && (r.dashT > 0 || (!r.onGround && r.vy > -1) || r.jetT > 0) && r.state === 'normal') this.boost.put(r.x, r.y + 0.35, r.z, 2.3, 1.05, (this.v.t * 20) % 8, 0.95, [1.5, 1.5, 1.5], 1, [0, -1, 0]); }
    fired(i, x, y, z) { const b = this.bots[i]; if (b) b.sh = 0.3; if (this.muz) this.muz.add({ x, y, z, life: 0.13, s0: 1.9, s1: 2.5, rot: R(-0.4, 0.4) + (Math.random() < 0.5 ? PI : 0), c: [1.7, 1.6, 1.5], a: 1 }); }
    explode(x, y, z, r, h) { if (!this.boom) return false; const c = rgb(h); this.boom.add({ x, y: y + r * 0.55, z, life: 0.72, s0: r * 2.9, s1: r * 3.5, rot: R(-0.3, 0.3), c: [1.75, 1.6, 1.5] }); this.boom.add({ x: x + R(-0.4, 0.4) * r, y: y + r * 0.3, z: z + R(-0.4, 0.4) * r, life: 0.6, delay: 0.07, s0: r * 1.5, s1: r * 2, rot: R(0, 6.28), c: [1.5, 1.35, 1.25] });
      if (this.ring) this.ring.add({ x, y: Math.max(0.12, y - 0.4), z, life: 0.42, s0: r * 0.8, s1: r * 4.3, k: 2, m: 2, c, fade: 1, rot: R(0, 6) }); if (this.smoke) for (let i = 0; i < 3; i++) this.smoke.add({ x: x + R(-0.5, 0.5) * r, y: y + r * 0.5, z: z + R(-0.5, 0.5) * r, vy: 1.5, delay: 0.12 + i * 0.07, life: R(0.9, 1.3), s0: r * 1.2, s1: r * 2.2, rot: R(0, 6.28), a: 0.5, c: [0.55, 0.53, 0.52] }); return true; }
    impact(x, y, z, h, big) { if (!this.spark) return false; const k = big ? 1.75 : 1; this.spark.add({ x, y, z, life: big ? 0.34 : 0.24, s0: 2.3 * k, s1: 3.3 * k, rot: R(0, 6.28), c: [2, 1.8, 1.6] }); if (this.ring && big) this.ring.add({ x, y, z, life: 0.28, s0: 0.5, s1: 4.4, k: 0, m: 2, c: rgb(h), fade: 1 }); return true; }
    puff(x, y, z, s, n) { if (!this.dust) return false; if (n < 5) { if (Math.random() < 0.35) this.dust.add({ x, y: y + 0.4, z, life: 0.5, s0: 1, s1: 2, a: 0.6, c: [1, 0.96, 0.88] }); return true; } for (let i = 0; i < 5; i++) { const a = i * 1.257 + R(0, 0.6); this.dust.add({ x: x + Math.cos(a) * 0.5, y: y + 0.45, z: z + Math.sin(a) * 0.5, vx: Math.cos(a) * 3.2, vz: Math.sin(a) * 3.2, life: R(0.5, 0.75), s0: s * 1.3, s1: s * 2.9, a: 0.85, c: [1, 0.96, 0.88] }); } return true; }
    shot(s, x, y, z, ux, uy, uz, foe) { const v = s.v || (s.w && s.w.g && s.w.g.v), k = foe ? 1 : 0, c = [1.9, 1.9, 1.9]; if (s.kind === 'bomb' && this.ball) { const z0 = 1.9 + Math.sin(this.v.t * 22) * 0.12; this.ball.put(x, y, z, z0, z0, 0, 1, [1.5, 1.4, 1.3], 0, null, this.v.t * 3, k ? 0 : 1); return true; } if (s.kind !== 'arm') return false;
      if (v === 'laser' && this.beam) { const l = clamp((s.trav || 2) + 0.8, 1.5, 7); this.beam.put(x - ux * l * 0.42, y - uy * l * 0.42, z - uz * l * 0.42, l, 0.8 + s.r * 2.2, 0, 1, c, 1, [ux, uy, uz], 0, k); return true; }
      if (v === 'shot' && this.bul) { const l = 2.6 + s.r * 3; this.bul.put(x - ux * l * 0.22, y - uy * l * 0.22, z - uz * l * 0.22, l, l, 0, 1, c, 1, [ux, uy, uz], 0, k); return true; } return false; }
    /* 画面いっぱいの線。強い命中で集中線、自分のダッシュでスピードライン */
    lines(n, sec, a) { if (!has(n)) return; const d = document.createElement('div'); d.className = 'fxl'; d.style.backgroundImage = 'url(' + HG.skin(n) + ')'; d.style.setProperty('--a', a); d.style.animationDuration = sec + 's'; this.v.overlay.appendChild(d); setTimeout(() => d.remove(), sec * 1000); }
    tick(dt) { this.all.forEach(s => { s.tick(dt); s.end(); }); }
  }
  HG.Art = Art;

  /* ---------- 和風庭園(汐見公園) ---------- */
  /* どのステージも、stage_名前_floor・bg・wall・prop(灯籠などの立ち物)がそろえば、この作りに置きかわる。庭園は汐見公園に使う */
  const LOOKS = { garden: { arena: 'park', prop: 'lantern', out: 0x3f6b2a, motes: [70, 0xffb7d0, 0.16, [34, 16, 34], [0.7, -0.35, 0.3], 1.1], sky: 'c=mix(vec3(.55,.78,1.),vec3(.12,.36,.86),pow(max(r.y,0.),.5))*1.1;' } };
  Object.keys(HG.ARENAS).forEach(k => { if (!LOOKS[k] && k !== 'park') LOOKS[k] = { arena: k, prop: 'prop', dark: !/dojo|toyrail|athletic|snow|rink/.test(k) }; });
  if (HG.arenaKit) Object.keys(LOOKS).forEach(name => {
    const Lk = LOOKS[name], N = s => 'stage_' + name + '_' + s; if (!has(N('floor')) || !has(N('wall')) || !has(N('bg'))) return;
    const K = HG.arenaKit, rep = { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping };
    const own = (n, o) => { const t = tex(n).clone(); Object.assign(t, rep, o); tex(n).wait.then(() => { t.image = tex(n).image; t.needsUpdate = true; }); return t; };
    K.BUILD[Lk.arena] = C => {
      const H = C.H, std = (map, o) => C.keep(new T.MeshStandardMaterial(Object.assign({ map, roughness: 0.92, metalness: 0 }, o))), add = (G, M, sh) => { const m = new T.Mesh(C.keep(G), M); m.receiveShadow = true; m.castShadow = !!sh; C.group.add(m); const q = M && !Array.isArray(M) && M.map; if (q && !q.image) { m.visible = false; HG.artWarm().then(() => { m.visible = true; }); } return m; };
      const ft = C.keep(own(N('floor'))); ft.repeat.set(H * 2 / 7, H * 2 / 7); const fl = add(new T.PlaneGeometry(H * 2, H * 2), std(ft, { color: 0x9a9f96 })); fl.rotation.x = -PI / 2;
      const gm = has(N('ground')) ? C.keep(own(N('ground'))) : null; if (gm) gm.repeat.set(46, 46);
      const gr = add(new T.PlaneGeometry(420, 420), gm ? std(gm, { color: 0xb8bdb4 }) : std(null, { color: Lk.out || (Lk.dark ? 0x0b0f1c : 0x6d7480) })); gr.rotation.x = -PI / 2; gr.position.y = -0.12;
      /* 遠景は筒の内側に貼り、向きを変えても切れ目が出ないよう左右を折り返してつなぐ */
      const bt = C.keep(own(N('bg'), { wrapS: T.MirroredRepeatWrapping, wrapT: T.ClampToEdgeWrapping })); bt.repeat.set(4, 1); const RD = 47, hh = 2 * PI * RD / 4 * 9 / 16, bg = C.mesh(new T.CylinderGeometry(RD, RD, hh, 64, 1, true), new T.MeshBasicMaterial({ map: bt, side: T.BackSide, fog: false, color: 0xffffff }), 0, 7.5 + hh * 0.4 - hh / 2, 0, 2); bg.material.color.setScalar(1.25); bg.renderOrder = -9; bg.frustumCulled = false;
      C.sky(Lk.sky || (Lk.dark ? 'c=mix(vec3(.02,.04,.09),vec3(.005,.01,.04),max(r.y,0.));' : 'c=mix(vec3(.6,.8,1.),vec3(.2,.45,.9),max(r.y,0.));'));
      /* 囲い: 内側だけに貼るので、手前の囲いが視界をふさがない */
      const wh = 3.1, wt = C.keep(own(N('wall'))); wt.repeat.set(H * 2 / wh, 1); const wm = std(wt); [[0, -H, 0], [0, H, PI], [-H, 0, PI / 2], [H, 0, -PI / 2]].forEach(([x, z, r]) => { const m = add(new T.PlaneGeometry(H * 2, wh), wm); m.position.set(x, wh / 2, z); m.rotation.y = r; });
      /* 障害物: 石垣。壊せる箱の場所には灯籠を立てる */
      C.late = []; const st = (w, h) => { const t = C.keep(own(N('wall'))); t.repeat.set(Math.max(0.5, w / 4.4), 0.49 * Math.min(1, h / 2.2)); return std(t, { color: 0xc4cad0 }); }, top = (w, d) => { const t = C.keep(own(N('wall'))); t.repeat.set(Math.max(0.5, w / 4.4), 0.49 * Math.min(1, d / 2.2)); return std(t, { color: 0x8f969c }); };
      const lan = has(N(Lk.prop)) ? tex(N(Lk.prop)) : null, LG = [];
      C.A.obstacles.forEach((o, i) => {
        if (o.crate && lan) { const w = Math.max(2.1, o.w * 1.35), h = w * 1.29, G = new T.PlaneGeometry(w, h); G.translate(0, h / 2, 0); const M = C.keep(new T.MeshBasicMaterial({ map: lan, transparent: true, alphaTest: 0.4, side: T.DoubleSide })); M.color.setScalar(1.05); const p = new T.Group(), q = new T.Mesh(C.keep(G), M); q.castShadow = true; q.customDepthMaterial = C.keep(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: lan, alphaTest: 0.5, side: T.DoubleSide })); q.position.set(o.x, 0, o.z); p.add(q); C.group.add(p); LG.push(q); C.late.push([i, p]); return; }
        const G = new T.BoxGeometry(o.w, o.h, o.d); G.translate(o.x, o.h / 2, o.z); const a = st(o.d, o.h), b = st(o.w, o.h), c = top(o.w, o.d); C.late.push([i, add(G, [a, a, c, c, b, b], 1)]);
      });
      /* 囲いの外に立つ木など。視界をふさがないよう、囲いから離して置く */
      if (has(N('tree'))) { const tr = tex(N('tree')), M = C.keep(new T.MeshBasicMaterial({ map: tr, transparent: true, alphaTest: 0.4, side: T.DoubleSide })); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI + C.rr(-0.1, 0.1), s = C.rr(9, 13), G = new T.PlaneGeometry(s, s); G.translate(0, s * 0.48, 0); const q = new T.Mesh(C.keep(G), M), rd = (H + C.rr(7, 13)) / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) * 0.92; q.position.set(Math.cos(a) * Math.min(rd, 43), 0, Math.sin(a) * Math.min(rd, 43)); q.layers.set(2); C.group.add(q); LG.push(q); q.far = 1; } }
      C.ticks.push((dt, t, RR, view) => { const c = view ? view.cam : g.HG.debug && g.HG.debug.view && g.HG.debug.view.cam; if (c) LG.forEach(q => { if (q.far) { const nx = c.position.x - q.position.x, nz = c.position.z - q.position.z; q.visible = Math.hypot(nx, nz) > 24; } const dx = c.position.x - q.position.x, dz = c.position.z - q.position.z; q.rotation.order = 'YXZ'; q.rotation.y = Math.atan2(dx, dz); q.rotation.x = -Math.atan2(c.position.y, Math.hypot(dx, dz)) * 0.45; }); });
      if (Lk.motes) C.motes(...Lk.motes); if (K.fields && C.A.fields) K.fields(C, { lamp: 0x5cc8ff });
      if (Lk.dark) return Object.assign(K.DARK({}), { fog: [0x05070f, 0.002], post: { expo: 0.95, bloom: 0.24, sat: 1.12, con: 1.08, vig: 0.26, lo: new T.Color(0x02040a), hi: new T.Color(1, 1, 1.03), dof: 0.15, far0: 40, far1: 160, near0: 5 } });
      return { rubble: 0x8d949c, env: { top: 0x5f9cf0, hor: 0xe6f0f6, gnd: 0x7d9a66, k: 1.05, lights: [[0xfff0cf, 60, -24, 33, 26, 7, 7, 7]] }, sun: [0xfff3d8, 3, -14, 26, 15], rim: [0xbfe0ff, 0.7, 12, 10, -18], fog: [0xbcd9ea, 0.0016], post: { expo: 0.8, bloom: 0.15, sat: 1.18, con: 1.12, vig: 0.16, lo: new T.Color(0x05070c), hi: new T.Color(1.03, 1.01, 0.97), dof: 0.15, far0: 40, far1: 160, near0: 5 }, amb: 0x9fb2bf, smoke: 0xffffff };
    };
    if (name === 'garden') HG.ARENAS.park.note = '桜の咲く和風の庭園。灯籠は壊せる。石垣は低いほうだけ壊せる';
  });
})(window);
