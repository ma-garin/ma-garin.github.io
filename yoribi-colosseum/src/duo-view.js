// ヨリビコロシアム：闘技場と、4体＋両トレーナーの立ち回り、カメラ
// ---- 形を作る道具 ----
var Geo = class {
  constructor() { this.v = []; this.n = []; this.c = []; this.ix = []; }
  // 4点の面。n は向き（点ごと）。裏返っていたら、回り順を直す
  quad(P, N, C, g = 0) {
    const o = this.v.length / 3, [a, b, , d] = P, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], x = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    P.forEach((p, i) => {
      const q = N[i] || N[0], l = Math.hypot(...q) || 1, c = Array.isArray(C[0]) ? C[i] : C;
      this.v.push(...p);
      this.n.push(...q.map((k) => Math.round(k / l * 127)), 127);
      this.c.push(...c.map((k) => Math.max(0, Math.min(255, Math.round(k * 255)))), g);
    });
    x[0] * N[0][0] + x[1] * N[0][1] + x[2] * N[0][2] > 0 ? this.ix.push(o, o + 1, o + 2, o, o + 2, o + 3) : this.ix.push(o, o + 2, o + 1, o, o + 3, o + 2);
    return this;
  }
  // 断面 P=[[r,y],…] を軸のまわりに回す。inn＝内がわ・上を向く面、でなければ外がわ
  lathe(P, K, col, { inn = false, glow = 0, x = 0, z = 0, smooth: sm = false } = {}) {
    for (let j = 0; j + 1 < P.length; j++) {
      const [r0, y0] = P[j], [r1, y1] = P[j + 1], f = (i) => {
        let dr = P[Math.min(P.length - 1, i + 1)][0] - P[Math.max(0, i - 1)][0], dy = P[Math.min(P.length - 1, i + 1)][1] - P[Math.max(0, i - 1)][1];
        if (!sm) dr = r1 - r0, dy = y1 - y0;
        const q = [dy, -dr];
        return inn ? q[0] > 1e-6 || Math.abs(q[0]) < 1e-6 && q[1] < 0 ? [-q[0], -q[1]] : q : q;
      }, n0 = f(j), n1 = f(j + 1);
      for (let i = 0; i < K; i++) {
        const a = i / K * 6.28318, b = (i + 1) / K * 6.28318, p = (r, y, t) => [x + Math.sin(t) * r, y, z + Math.cos(t) * r], n = (q, t) => [q[0] * Math.sin(t), q[1], q[0] * Math.cos(t)], c = typeof col === "function" ? col(j, (a + b) / 2, i) : col;
        this.quad([p(r0, y0, a), p(r0, y0, b), p(r1, y1, b), p(r1, y1, a)], [n(n0, a), n(n0, b), n(n1, b), n(n1, a)], c, typeof glow === "function" ? glow(j, i) : glow);
      }
    }
    return this;
  }
  // 床に敷く輪
  ring(r0, r1, y, K, col, glow = 0) { return this.lathe([[r0, y], [r1, y]], K, col, { inn: true, glow }); }
  done() {
    const V = this.v, mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (let i = 0; i < V.length; i++) mn[i % 3] = Math.min(mn[i % 3], V[i]), mx[i % 3] = Math.max(mx[i % 3], V[i]);
    return { v: new Float32Array(V), n: new Int8Array(this.n), c: new Uint8Array(this.c), b: new Uint8Array(V.length / 3 * 4), idx: new (V.length / 3 > 65535 ? Uint32Array : Uint16Array)(this.ix), count: this.ix.length, min: mn, max: mx, bones: [], verts: V.length / 3 };
  }
};
// 石灯籠の向き。技のカメラの通り道をふさがない、左右の4か所
var LAMP4 = [1.12, 2.02, 4.26, 5.16];
var tone = (c, k) => c.map((x) => x * k);
// 遠くから見るとき用に、面をまとめた形。近い点どうし（同じ骨・似た向き）を1つに寄せる
var thinned = new Map();
function thin(R, m, key, n) {
  if (thinned.has(key)) return thinned.get(key);
  const V = m.v, N = m.n, B = m.b, C = m.c, h3 = m.max[1] - m.min[1], q = n / h3, map = new Map(), to = new Uint32Array(V.length / 3), ix = [];
  for (let i = 0; i < to.length; i++) {
    const a = i * 3, b = i * 4, k = `${Math.round(V[a] * q)},${Math.round(V[a + 1] * q)},${Math.round(V[a + 2] * q)},${B[b]},${N[b] > 0 ? 1 : 0}${N[b + 1] > 0 ? 1 : 0}${N[b + 2] > 0 ? 1 : 0},${C[b] >> 5}${C[b + 1] >> 5}${C[b + 2] >> 5}`, o = map.get(k);
    if (o === undefined) map.set(k, i), to[i] = i;
    else to[i] = o;
  }
  for (let i = 0; i < m.idx.length; i += 3) {
    const a = to[m.idx[i]], b = to[m.idx[i + 1]], c = to[m.idx[i + 2]];
    if (a !== b && b !== c && a !== c) ix.push(a, b, c);
  }
  const g = R.mesh({ ...m, idx: new m.idx.constructor(ix), count: ix.length }, key);
  thinned.set(key, g);
  return g;
}
function arena() {
  const G = new Geo(), ST = [0.56, 0.47, 0.38], DK = [0.33, 0.27, 0.25], RED = [0.62, 0.16, 0.1], IND = [0.14, 0.24, 0.5], GOLD = [0.86, 0.62, 0.24], team = (a) => Math.cos(a) > 0 ? IND : RED, h3 = (i, j) => 0.9 + hash2(i, j) * 0.2;
  // 囲い：ふちの段、幕を張った壁、手すり
  G.lathe([[7.2, 0], [7.2, 0.16], [7.55, 0.16]], 96, (j, a, i) => tone(ST, j ? 1.1 : 0.8 * h3(i, 1)), { inn: true });
  G.lathe([[7.55, 0.16], [7.55, 0.3]], 96, tone(DK, 1.1), { inn: true });
  G.lathe([[7.55, 0.3], [7.62, 1.28]], 96, (j, a, i) => i % 8 === 0 ? tone(GOLD, 0.8) : tone(team(a), i % 2 ? 1 : 0.86), { inn: true });
  G.lathe([[7.55, 1.28], [7.55, 1.42], [7.95, 1.42], [7.95, 1.15]], 96, tone(ST, 1.2), { inn: true });
  // 客席
  const P = [[7.95, 1.15]];
  for (let i = 0; i < 8; i++) P.push([8.5 + i * 0.95, 1.15 + i * 0.62], [8.5 + i * 0.95, 1.77 + i * 0.62]);
  P.push([16.6, 6.11]);
  G.lathe(P, 72, (j, a, i) => i % 9 === 0 ? tone(ST, j % 2 ? 0.62 : 0.95) : tone(j % 2 ? DK : ST, (j % 2 ? 0.9 : 0.62) * h3(i, j)), { inn: true });
  // 外壁と、上をめぐる梁
  G.lathe([[16.6, 6.11], [16.6, 7.4]], 72, (j, a, i) => tone(DK, 0.75 * h3(i, 5)), { inn: true });
  G.lathe([[16.3, 10.1], [16.3, 10.7]], 72, tone(ST, 0.75), { inn: true });
  // 床の紋：三重の輪と、まん中の灯
  const PALE = [0.86, 0.78, 0.62];
  G.ring(6.35, 6.55, 0.012, 96, PALE).ring(6.68, 6.74, 0.012, 96, GOLD).ring(3.5, 3.56, 0.012, 72, PALE).ring(1.34, 1.46, 0.012, 48, GOLD);
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * 6.28318, w = i % 6 === 0 ? 0.05 : 0.02, p = (r, s) => [Math.sin(a) * r + Math.cos(a) * s, 0.011, Math.cos(a) * r - Math.sin(a) * s];
    G.quad([p(3.56, -w), p(3.56, w), p(6.35, w), p(6.35, -w)], [[0, 1, 0]], tone(PALE, 0.9));
  }
  const F = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20, w = 0.62 * Math.sin(Math.PI * Math.pow(t, 0.62)) * (1 - t * 0.25), s = Math.sin(t * 5) * 0.12 * t;
    F.push([-w + s, w + s, 0.78 - t * 1.9]);
  }
  for (let i = 0; i < 20; i++) {
    const [a, b, z] = F[i], [c, d, y] = F[i + 1];
    G.quad([[a, 0.013, z], [b, 0.013, z], [d, 0.013, y], [c, 0.013, y]], [[0, 1, 0]], [0.8, 0.34, 0.14]);
    G.quad([[a * 0.45, 0.016, z * 0.7 + 0.12], [b * 0.45, 0.016, z * 0.7 + 0.12], [d * 0.45, 0.016, y * 0.7 + 0.12], [c * 0.45, 0.016, y * 0.7 + 0.12]], [[0, 1, 0]], [0.96, 0.74, 0.34]);
  }
  return G.done();
}
// 観客：ひとつながりの丸い体。色ちがいで数種
function fan(k) {
  const C = [[0.5, 0.18, 0.14], [0.16, 0.26, 0.46], [0.56, 0.42, 0.18], [0.2, 0.36, 0.28], [0.42, 0.36, 0.44], [0.6, 0.56, 0.5]][k], S = [0.76, 0.58, 0.46], H = [[0.12, 0.09, 0.08], [0.2, 0.13, 0.08], [0.1, 0.1, 0.13]][k % 3];
  const P = [[0.26, 0], [0.3, 0.12], [0.27, 0.34], [0.2, 0.52], [0.1, 0.61], [0.13, 0.68], [0.17, 0.78], [0.16, 0.9], [0.1, 0.99], [0.01, 1.02]];
  return new Geo().lathe(P, 9, (j, a) => j < 4 ? C : j > 6 || Math.cos(a) < 0.1 ? H : S, { smooth: true }).done();
}
var lantern = () => new Geo().lathe([[0.08, 0], [0.2, 0.05], [0.3, 0.2], [0.33, 0.38], [0.3, 0.56], [0.2, 0.71], [0.08, 0.76]], 14, (j) => j === 0 || j === 5 ? [0.2, 0.1, 0.06] : [1, 0.62, 0.26], { smooth: true, glow: (j) => j === 0 || j === 5 ? 0 : 235 }).done();
var pillar = () => new Geo().lathe([[0.42, 0], [0.42, 0.3], [0.28, 0.42], [0.25, 3.3], [0.4, 3.5], [0.4, 3.75]], 12, (j) => tone([0.5, 0.41, 0.34], j % 2 ? 1 : 0.8), {}).done();
function bannerG(c) {
  const G = new Geo(), K = 10;
  for (let i = 0; i < K; i++) for (const s of [1, -1]) {
    const y0 = 2.5 - i / K * 2.3, y1 = 2.5 - (i + 1) / K * 2.3, z = (y) => Math.sin(y * 2.4) * 0.05 * s + 0.02 * s, t = i >= 3 && i <= 6;
    G.quad([[-0.42, y0, z(y0)], [0.42, y0, z(y0)], [0.42, y1, z(y1)], [-0.42, y1, z(y1)]], [[0, 0, s]], i === 0 || i === K - 1 ? [0.86, 0.62, 0.24] : c);
    if (t) G.quad([[-0.16, y0, z(y0) + 0.01 * s], [0.16, y0, z(y0) + 0.01 * s], [0.16, y1, z(y1) + 0.01 * s], [-0.16, y1, z(y1) + 0.01 * s]], [[0, 0, s]], [0.95, 0.82, 0.5]);
  }
  return G.lathe([[0.03, 0], [0.03, 2.75], [0.07, 2.8], [0.01, 2.95]], 6, [0.3, 0.2, 0.14], { x: -0.46 }).done();
}
var Coli = class extends BattleScene {
  constructor(v) {
    super(v);
    this.sd = [null, null, null, null];
    this.lamps = new Set();
    this.cam2 = { e: [0, 8, 16], a: [0, 1, 0], f: 0.7, sy: 0 };
    this.shotF = () => this.turnShot();
    this.mark = null;
  }
  get K() { return (this.anL ?? 1 ? 1 : 2.4) * (1 + (this.spd || 0)); }
  spot(s) {
    const t = this.v.tall, X = t ? 1.12 : 1.55, Z = t ? 2.35 : 2.2;
    return { x: [-X, X, X, -X][s], z: s > 1 ? -Z : Z };
  }
  // 両トレーナーの立ち位置
  seat(a) { return { x: a ? -0.15 : 0.15, z: a ? -5 : 5 }; }
  look2() { return "hero_a"; }
  async base() {
    if (this.free) return;
    const th = dayTheme("tou", "cave", 0), pal = new Float32Array(th.pal);
    for (const [i, c] of [[11, [0.5, 0.41, 0.33]], [12, [0.6, 0.5, 0.4]], [13, [0.55, 0.45, 0.36]], [14, [0.68, 0.57, 0.45]], [15, [0.5, 0.41, 0.33]], [16, [0.7, 0.59, 0.46]]]) pal.set(c, i * 3);
    this.th = { ...th, pal };
    this.bg = { g: 16, inn: 1, d: [] };
    await prebake([{ id: "ishidourou_on" }], null, 2);
    this.free = this.stand();
  }
  stand() {
    const R = this.R, K = 64, v = [0, 0, 0], n = [0, 127, 0, 127], m = [0, 0, 0, 255], ix = [], RR = [1, 2, 3, 4, 5, 6, 7.25];
    for (const r of RR) for (let i = 0; i < K; i++) {
      const a = i / K * 6.28318;
      v.push(Math.sin(a) * r, 0, Math.cos(a) * r);
      n.push(0, 127, 0, 127);
      m.push(0, 0, 0, 255);
    }
    for (let j = 0; j < RR.length; j++) for (let i = 0; i < K; i++) {
      const a = 1 + j * K + i, b = 1 + j * K + (i + 1) % K;
      if (!j) ix.push(0, a, b);
      else ix.push(a - K, a, b, a - K, b, b - K);
    }
    const terr = R.terrain([{ v: new Float32Array(v), n: new Int8Array(n), m: new Uint8Array(m), idx: new Uint16Array(ix), min: [-8, -0.1, -8], max: [8, 0.1, 8] }]), ins = [], put = (g, key, L, o = {}) => {
      const q = R.instances(R.mesh(g, key), L);
      Object.assign(q, o);
      ins.push(q);
    };
    put(arena(), "co:bowl", [[0, 0, 0, 0, 1, 1, 0, 0.5]]);
    // 観客。席ごとに、少しずつ向きと背たけを変える
    for (let k = 0; k < 6; k++) {
      const L = [];
      for (let i = 0; i < 8; i++) {
        const r = 8.95 + i * 0.95, N = Math.floor(r * 6.28 / 0.82);
        for (let j = 0; j < N; j++) {
          const h1 = hash2(j + i * 131, 7);
          if (Math.floor(h1 * 7.4) !== k || j % Math.round(N / 8) === 0) continue;
          const a = (j + hash2(j, i) * 0.3) / N * 6.28318;
          L.push([Math.sin(a) * r, 1.77 + i * 0.62, Math.cos(a) * r, a + Math.PI, 0.9 + hash2(j, 3) * 0.25, 0.85 + hash2(j, i + 9) * 0.3, 0.35, hash2(j, 11)]);
        }
      }
      put(fan(k), "co:fan" + k, L, { noShadow: true, tint: [0.5, 0.46, 0.55] });
    }
    const post = [], lan = [], flag = [[], []], stone = [];
    for (let i = 0; i < 20; i++) {
      const a = (i + 0.5) / 20 * 6.28318;
      post.push([Math.sin(a) * 16.3, 6.4, Math.cos(a) * 16.3, 0, 1, 1, 0, 0.5]);
      lan.push([Math.sin(a) * 15.9, 8.9, Math.cos(a) * 15.9, 0, 1.5, 1.5, 0, 0.5]);
    }
    for (let i = 0; i < 16; i++) {
      const a = (i + 0.5) / 16 * 6.28318;
      lan.push([Math.sin(a) * 7.78, 1.5, Math.cos(a) * 7.78, 0, 0.62, 0.62, 0, 0.5]);
      if (i % 2) flag[Math.cos(a) > 0 ? 0 : 1].push([Math.sin(a) * 8.05, 1.35, Math.cos(a) * 8.05, a + Math.PI, 0.8, 0.8, 0.15, 0.5]);
    }
    for (const a of LAMP4) stone.push([Math.sin(a) * 6.75, 0, Math.cos(a) * 6.75, a + Math.PI, 1.5, 1.5, 0, 0.5]);
    put(pillar(), "co:post", post, { noShadow: true });
    put(lantern(), "co:lan", lan, { noShadow: true });
    put(bannerG([0.14, 0.24, 0.5]), "co:f0", flag[0]);
    put(bannerG([0.62, 0.16, 0.1]), "co:f1", flag[1]);
    ins.push(R.instances(R.mesh(bake("ishidourou_on")), stone));
    return { terr, insts: ins };
  }
  async setup(b, o) {
    this.b = b;
    this.o = o;
    this.fx = [];
    this.jobs = [];
    this.lt = [];
    this.sd = [null, null, null, null];
    this.sub = [0, 0, 0, 0];
    this.ball = null;
    this.lamps.clear();
    this.dimK = 0;
    this.wx = null;
    this.mvP = null;
    this.mark = null;
    const P = [b.S.party, b.foe.party], L = P.flatMap((p) => p.slice(0, 2)).map((m) => ({ id: sp(m).model, res: bake_near(sp(m).model, RES) })), H = [this.look2(), o.look].map((id) => ({ id, res: bake_near(id, 1.1) }));
    try {
      await prebake([...L, ...H, { id: "otoshi", res: 1.2 }], (k) => this.v.ui.loading(Math.max(0.02, Math.min(0.98, k))), 2);
    } finally {
      this.v.ui.loading(1);
    }
    // 控えは、勝負の間に裏で作っておく
    prebake(P.flatMap((p) => p.slice(2)).map((m) => ({ id: sp(m).model, res: bake_near(sp(m).model, RES) })), null, 1).catch(quiet);
    await this.base();
    const mk = (id, a) => {
      const q = new Actor(this.R, id, { res: bake_near(id, 1.1), scale: 1.35 }), p = this.seat(a);
      Object.assign(q, { x: p.x, z: p.z, yaw: a ? 0 : Math.PI, hx: p.x, hz: p.z, g0: q.g, g1: thin(this.R, q.mesh, "co:thin:" + id, 84) });
      return q;
    };
    this.men = [mk(this.look2(), 0), mk(o.look, 1)];
    this.hero = this.men[0];
    this.tr = this.men[1];
    this.v.parts.clear();
  }
  body(s) {
    const m = this.b.mon(s), id = this.look3(m), a = new Actor(this.R, id, { res: bake_near(id, RES) }), M = a.mesh, H4 = M.max[1] - Math.min(0, M.min[1]), W2 = Math.max(M.max[0] - M.min[0], (M.max[2] - M.min[2]) * 0.7), big = Math.pow(Math.max(H4, W2 * 0.8), 0.42) * 1.34;
    let k = clamp(big / Math.max(H4, W2 * 0.8), 0.3, 2.6);
    k *= Math.min(1, (this.v.tall ? 1.95 : 2.5) / (W2 * k));
    const p = this.spot(s), f2 = this.spot(s ^ 3), fly = (M.opt.fly || 0) * k;
    a.scale = k;
    a.hx = a.x = p.x;
    a.hz = a.z = p.z;
    a.hy = a.y = fly * 0.8;
    a.yaw0 = a.yaw = Math.atan2(f2.x * 0.4 - p.x, f2.z - p.z);
    a.H = H4 * k;
    a.W = W2 * k;
    a.fly = fly;
    if (m.shiny) a.tint = [1.2, 0.82, 1.3];
    a.s = s;
    if (M.count > 18e4) a.g = thin(this.R, M, "co:thin:" + id, 230);
    return a;
  }
  async sendOut(s) {
    const a = this.body(s), p = this.spot(s), v = this.v, C = [1, 0.86, 0.5], i = s > 1 ? 1 : 0, M = this.men[i], q = this.seat(i), B2 = new Actor(this.R, "otoshi", { res: 1.2, scale: 1.1 });
    v.audio.se("miss", { vol: 0.5 });
    this.tw(460, (k) => { M.st.atk = Math.sin(k * Math.PI) * 0.9; });
    this.lamps.add(B2);
    await this.tw(430, (k) => {
      B2.x = lerp(q.x, p.x, k);
      B2.y = lerp(1.2, 0.5, k) + Math.sin(k * 3.14) * 1.3;
      B2.z = lerp(q.z, p.z, k);
      B2.yaw = k * 9;
    }, (t) => t);
    this.lamps.delete(B2);
    v.audio.se("light", { vol: 0.6 });
    this.light(p.x, 0.9, p.z, C, 6, 600);
    this.burst(p.x, 0.6, p.z, C, 34);
    const t0 = v.T;
    this.fx.push((Bm) => {
      const k = (v.T - t0) * this.K / 0.7;
      if (k > 1) return false;
      this.hoop(Bm, p.x, p.z, 0.3 + k * 1.5, 0.16 * (1 - k), C, (1 - k) * 0.9);
      return true;
    });
    this.sd[s] = a;
    const k0 = a.scale;
    await this.tw(320, (k) => {
      a.scale = k0 * (0.15 + 0.85 * k);
      a.flash = [1, 0.95, 0.8, 1 - k * 0.4];
    });
    this.tw(260, (k) => { a.flash = [1, 0.95, 0.8, 0.6 * (1 - k)]; });
    v.audio.cry?.(sp(this.b.mon(s)));
    this.hop(a);
    await this.wait(300);
  }
  hoop(Bm, x, z, r, w, c, al, y = 0.03) {
    for (let i = 0; i < 36; i++) {
      const a = i / 36 * 6.28318, b = (i + 1) / 36 * 6.28318, p = (q, t) => [x + Math.sin(t) * q, y, z + Math.cos(t) * q];
      Bm.quad(p(r, a), p(r, b), p(r + w, b), p(r + w, a), c, al, al * 0.15);
    }
  }
  tgOf(e) { return e.tg ?? (e.s > 1 ? 0 : 2); }
  knock(a, s, k = 1) { return super.knock(a, s > 1 ? 1 : 0, k); }
  // ---- カメラ ----
  cut(f, hard = true) {
    this.shotF = f;
    if (hard) this.hard = true;
  }
  ctr(s) {
    const a = this.sd[s], p = this.spot(s);
    return { x: p.x, z: p.z, h: a ? a.H : 1.3, w: a ? a.W : 1.2, y: a ? a.hy : 0 };
  }
  // 題の画面・はじまり：闘技場をゆっくりめぐる
  turnShot() {
    const t = this.v.T * 0.09, r = this.v.tall ? 9.8 : 9.3;
    return { e: [Math.sin(t) * r, 5.7 + Math.sin(t * 1.7) * 0.5, Math.cos(t) * r], a: [0, 1.5, 0], f: this.v.tall ? 0.95 : 0.8, sy: 0 };
  }
  // 引き：自分の側のうしろ上から、ゆっくり左右へ流れる
  wide() {
    const t = this.v.tall, c = this.cv ||= [0, 0, 1], q = this.v.ui.S?.opt?.cam || [0, 0, 1];
    for (let i = 0; i < 3; i++) c[i] += (q[i] - c[i]) * 0.2;
    const y = 0.34 + Math.sin(this.v.T * 0.16) * 0.3 + c[0], p = clamp((t ? 0.52 : 0.4) + c[1], 0.1, 1.3), r = (t ? 11.4 : 10.2) * c[2];
    return { e: [Math.sin(y) * Math.cos(p) * r, 0.6 + Math.sin(p) * r, Math.cos(y) * Math.cos(p) * r], a: [0, 0.5, 0], f: t ? 0.74 : 0.62, sy: t ? -0.16 : -0.14, d: 17 };
  }
  // 指示をえらぶ：その1体の肩ごしに、相手の2体を見る
  over(p) {
    const t = this.v.tall, c = this.ctr(p), g = Math.sign(c.x), q = this.v.ui.S?.opt?.cam || [0, 0, 1], sw = Math.sin(this.v.T * 0.4) * 0.05, y = g * (t ? 0.3 : 0.36) + sw + q[0], r = (t ? 9.8 : 7) * q[2], pt = clamp((t ? 0.36 : 0.27) + q[1], 0.06, 1.3), a = [c.x * (t ? 0.3 : 0.2), 0.62, t ? 0.15 : -0.1];
    return { e: [a[0] + Math.sin(y) * Math.cos(pt) * r, a[1] + Math.sin(pt) * r, a[2] + Math.cos(y) * Math.cos(pt) * r], a, f: t ? 0.74 : 0.62, sy: t ? -0.26 : -0.3, d: r * 1.25 };
  }
  // 攻めるほうのうしろから、当てる先を見る
  chase(s, t) {
    const a = this.ctr(s), b = this.ctr(t), T = this.v.tall, dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, g = s % 2 ? 1 : -1, near = l < 3, bk = 2.5 + a.w * 0.75 + (T ? 0.7 : 0), sd = (near ? 3.4 : 1.25 + a.w * 0.3) * g;
    return { e: [a.x - ux * bk - uz * sd, 1.25 + a.h * 0.62 + a.y * 0.5, a.z - uz * bk + ux * sd], a: [lerp(a.x, b.x, 0.62), 0.55 + (a.h + b.h) * 0.16, lerp(a.z, b.z, 0.62)], f: T ? 0.82 : 0.66, sy: -0.08, d: (bk + l) * 1.1 };
  }
  // 1体を正面ななめから
  face(s, k = 1) {
    const a = this.ctr(s), d = s > 1 ? 1 : -1, g = Math.sign(a.x) * d, T = this.v.tall, r = (1.9 + Math.max(a.h * 1.1, a.w * (T ? 1.75 : 0.95))) * k, y = g * 0.42 + Math.sin(this.v.T * 0.5) * 0.06;
    return { e: [a.x + Math.sin(y) * r, 0.55 + a.h * 0.62 + a.y, a.z + Math.cos(y) * r * d], a: [a.x, a.y + a.h * 0.46, a.z], f: T ? 0.72 : 0.6, sy: -0.08, d: r, side: s > 1 ? 1 : 0 };
  }
  // トレーナーと、その前の2つの場所
  stage2(i, k = 0) {
    const q = this.seat(i), d = i ? 1 : -1, T = this.v.tall;
    return { e: [q.x + d * (1.5 - k * 0.7), 1.5 + k * 0.4, q.z + d * (T ? 9.6 + k * 0.9 : 7 + k)], a: [q.x * 0.5, 0.95, q.z + d * 1.1], f: T ? 0.82 : 0.66, sy: -0.06, d: T ? 9 : 7, side: i };
  }
  man(i) {
    const q = this.seat(i), d = i ? 1 : -1;
    return { e: [q.x + 0.75 * d, 1.45, q.z + 2.7 * d], a: [q.x, 1.08, q.z], f: this.v.tall ? 0.72 : 0.6, sy: -0.06, d: 2.8, side: i, near: 1 };
  }
  async run(ui) {
    const b = this.b, v = this.v;
    this.ui = ui;
    this.anL = 1;
    ui.open(b, this);
    await this.play(b.start());
    while (!b.over) {
      if (b.need === "act") {
        this.cut(() => this.wide(), false);
        await ui.hpJob;
        const A = await ui.orders();
        this.mark = null;
        await this.play(b.act(A));
      } else if (b.need === "faint") {
        this.cut(() => this.wide(), false);
        await this.play(b.replace(await ui.next2(b.fp)));
      } else break;
    }
    void v;
    return b.over;
  }
  async one(e) {
    const v = this.v, ui = this.ui, A = v.audio;
    switch (e.t) {
      case "trainer":
        this.cut(() => this.man(1));
        await this.wait(500);
        return;
      case "send2": {
        const i = e.L[0].s > 1 ? 1 : 0, t0 = v.T;
        await this.mvP;
        this.cut(() => this.stage2(i, smooth(Math.min(1, (v.T - t0) * this.K / 1.6))));
        await prebake(e.L.map((q) => ({ id: this.look3(this.b.mon(q.s)), res: bake_near(this.look3(this.b.mon(q.s)), RES) })), null, 2);
        await Promise.all(e.L.map((q, n) => this.wait(n * 260).then(() => this.sendOut(q.s)).then(() => ui.box(q.s, q))));
        await this.wait(360);
        return;
      }
      case "recall":
        this.cut(() => this.face(e.s, 1.25));
        await this.wait(260);
        break;
      case "move": {
        await this.mvP;
        const t = this.tgOf(e), M5 = MOVES[e.k];
        if (e.again) {
          this.cut(() => this.face(t, 1.15));
          await this.wait(160);
          return;
        }
        if (M5.cat === "-" && reach(e.k) === "self" || e.charge) this.cut(() => this.face(e.s, 1.2));
        else this.cut(() => this.chase(e.s, t));
        await this.wait(240);
        break;
      }
      case "hp":
        await this.mvP;
        if (e.why === "hit" || e.d < 0) {
          this.cut(() => this.face(e.s, 1.12));
          await this.wait(110);
        } else if (e.why !== "drain") this.cut(() => this.face(e.s, 1.2));
        break;
      case "stat": case "status": case "conf": case "sleep": case "par": case "ab": case "seed": case "eat":
        await this.mvP;
        if (!(e.t === "status" && !e.st)) this.cut(() => this.face(e.s, 1.2));
        if (e.t === "ab") return ui.ability({ ...e, s: e.s > 1 ? 1 : 0 });
        break;
      case "faint":
        {
          const f2 = this.face(e.s, 1.25);
          this.cut(() => f2);
        }
        await super.one(e);
        await this.wait(200);
        return;
      case "wx":
        this.cut(() => this.wide());
        break;
      case "scr":
        this.cut(() => this.wide());
        e = { ...e, s: e.s > 1 ? 2 : 0 };
        break;
      case "defeat":
        await this.mvP;
        this.cut(() => this.man(1));
        A.bgm("win_tr");
        await this.wait(300);
        return;
      case "talk":
        this.cut(() => this.man(1));
        break;
      case "over":
        await this.mvP;
        if (e.r === "win") {
          this.cut(() => this.stage2(0, 0.4));
          this.cheer();
        } else this.cut(() => this.turnShot());
        return;
      default:
    }
    await super.one(e);
  }
  cheer() {
    for (let i = 0; i < 90; i++) this.later(i * 24, () => this.v.parts.emit({ x: (R3() - 0.5) * 9, y: 5 + R3() * 1.5, z: (R3() - 0.5) * 11, vx: R3() - 0.5, vy: -0.9 - R3() * 0.6, sway: 1.2, life: 4, size: 0.09, c: [[1, 0.8, 0.3], [1, 0.45, 0.3], [0.5, 0.75, 1], [0.95, 0.95, 0.85]][i % 4] }));
  }
  update(dt) {
    super.update(dt);
    if (R3() < dt * 5) {
      const a = R3() * 6.28, r = 3 + R3() * 7;
      this.v.parts.emit({ x: Math.sin(a) * r, y: 0.4 + R3() * 3.5, z: Math.cos(a) * r, vy: 0.25, sway: 0.5, life: 3.4, size: 0.045, c: [1, 0.72, 0.36], a: 0.7 });
    }
  }
  draw() {
    const v = this.v, R = this.R, T = v.T;
    if (!this.free) return;
    const q = this.shotF(), c = this.cam2, hard = this.hard, dt = Math.min(0.2, T - (this.dT ?? T)), k = hard ? 1 : 1 - Math.exp(-dt * 5);
    this.dT = T;
    this.hard = false;
    for (let i = 0; i < 3; i++) c.e[i] += (q.e[i] - c.e[i]) * k, c.a[i] += (q.a[i] - c.a[i]) * k;
    c.f += (q.f - c.f) * k;
    c.sy += (q.sy - c.sy) * k;
    if (hard) R.cut3 = true;
    R.camPersp([c.e[0] + (v.shx || 0) * 0.012, Math.max(0.3, c.e[1] + (v.shy || 0) * 0.012), c.e[2]], c.a, c.f, 0, c.sy);
    const A = [];
    const show = (a, i) => {
      if (!a || a.hide || q.side !== undefined && i !== q.side) return;
      // カメラのすぐ前をふさぐものは、出さない
      if (Math.hypot(a.x - c.e[0], a.z - c.e[2]) < (a.W || 0.6) * 0.5 + 0.7) return;
      a.pose(T);
      A.push(a);
    };
    this.sd.forEach((a, i) => show(a, i > 1 ? 1 : 0));
    (this.men || []).forEach((a, i) => {
      a.g = q.near ? a.g0 : a.g1;
      show(a, i);
    });
    for (const a of this.lamps) a.pose(T), A.push(a);
    const Bm = v.beams;
    this.fx = this.fx.filter((f2) => f2(Bm));
    for (const m of this.mark || []) {
      const a = this.ctr(m.p), w = Math.max(0.62, a.w * 0.52), pu = Math.sin(T * 5) * 0.04;
      if (!this.sd[m.p]) continue;
      this.hoop(Bm, a.x, a.z, w + pu, 0.1, m.c, 0.95);
      this.hoop(Bm, a.x, a.z, w + 0.16 + pu, 0.3, m.c, 0.35);
    }
    const w = this.wx, dk = 1 - this.dimK, g = (w === "rain" ? 0.74 : w === "sand" ? 0.86 : w === "sun" ? 1.22 : 1) * dk, m = (C) => C.map((x) => x * g), lights = this.lt.map((l) => {
      const e = Math.sin(Math.min(1, l.t / l.d) * 3.14);
      return { x: l.x, y: l.y, z: l.z, r: l.r, c: l.c0.map((x) => x * e * 1.4), pri: 9 };
    });
    for (const a of LAMP4) lights.push({ x: Math.sin(a) * 6.3, y: 1.7, z: Math.cos(a) * 6.3, r: 5.5, c: m([1.15, 0.66, 0.3]), pri: 4 });
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) / 8 * 6.28318;
      lights.push({ x: Math.sin(a) * 12.5, y: 7.2, z: Math.cos(a) * 12.5, r: 9, c: m([0.85, 0.5, 0.26]) });
    }
    R.render({ t: T, terr: this.free.terr, stage: 16, insts: this.free.insts, skins: A, pal: this.th.pal, sun: { d: [-0.42, 0.8, 0.43], c: m([1.02, 0.86, 0.66]) }, ambU: m([0.5, 0.52, 0.68]), ambD: m([0.42, 0.34, 0.32]), rim: [0.34, 0.3, 0.26], wind: w === "sand" ? 2.4 : 1.1, lights, water: null, fog: { a: 0.05, h: 40, s: 0.02, v: 0, c: m([0.2, 0.15, 0.22]) }, sky: { a: m([0.05, 0.07, 0.2]), b: m([0.36, 0.2, 0.26]) }, star: [1, T * 0.1, 0, 3], void: [0.08, 0.07, 0.12], mist: [0, 0, 0, 0], shR: 7.5, shC: [0, 0], spec: 0.35, parts: v.parts, beams: Bm }, { ...v.post, bloom: 0.55, bloomTh: 0.92, vig: 0.24, sat: 1.1, dof: v.low ? 0 : q.d || 0 });
  }
};
