// ---- 3D版：描画の順番と、草木の置き場 ----
Renderer.prototype._folInit = function() {
  const gl = this.gl, t = this.leafT = gl.createTexture(), c = FOL.atlas();
  gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 4);
  this.folG = {};
};
Renderer.prototype._folMesh = function(id, lod) {
  const gl = this.gl, k = id + lod;
  if (this.folG[k]) return this.folG[k];
  const m = FOL.DEF[id](lod), b = (d, t = gl.ARRAY_BUFFER) => { gl.bindVertexArray(null); const x = gl.createBuffer(); gl.bindBuffer(t, x); gl.bufferData(t, d, gl.STATIC_DRAW); return x; };
  return this.folG[k] = { v: b(m.v), n: b(m.n), c: b(m.c), u: b(m.u), i: b(m.idx, gl.ELEMENT_ARRAY_BUFFER), count: m.idx.length, type: m.idx instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, top: m.top, rad: m.rad };
};
var GRASSY = new Set(["grass", "lawn", "kusa", "flower"]);
Renderer.prototype.fol = function(id, list) {
  const gl = this.gl; if (!this.folG) this._folInit();
  const grass = GRASSY.has(id), C = grass ? 8 : 16, by = new Map(), M = [0, 1, 2].map((l) => this._folMesh(id, l));
  for (const it of list) { const k = Math.floor(it[0] / C) + "," + Math.floor(it[2] / C); if (!by.has(k)) by.set(k, []); by.get(k).push(it); }
  const data = new Float32Array(list.length * 8), ch = []; let n = 0;
  for (const a of by.values()) {
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], st = n;
    for (const it of a) { data.set(it, n * 8); n++; const r = M[0].rad * it[4] + 0.2; for (const i of [0, 2]) { mn[i] = Math.min(mn[i], it[i] - r); mx[i] = Math.max(mx[i], it[i] + r); } mn[1] = Math.min(mn[1], it[1] - 0.2); mx[1] = Math.max(mx[1], it[1] + M[0].top * it[5]); }
    ch.push({ off: st * 32, n: a.length, min: mn, max: mx });
  }
  const buf = gl.createBuffer(), vaos = M.map((g) => {
    const v = gl.createVertexArray(); gl.bindVertexArray(v);
    [[0, g.v, 3, gl.FLOAT, false], [1, g.n, 4, gl.BYTE, true], [2, g.c, 4, gl.UNSIGNED_BYTE, true], [3, g.u, 2, gl.FLOAT, false]].forEach(([i, b, s, t, z]) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, t, z, 0, 0); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.i); for (const i of [4, 5]) { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); } return v;
  });
  gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return { fol: id, grass, M, vaos, buf, ch, tint: [1, 1, 1] };
};
{
  const ins0 = Renderer.prototype.instances, free0 = Renderer.prototype.free;
  Renderer.prototype.instances = function(g, list, tint) { return FOL.has(g.mesh.id) ? this.fol(g.mesh.id, list) : ins0.call(this, g, list, tint); };
  Renderer.prototype.free = function(s) { const gl = this.gl, a = s.insts || []; for (const i of a) if (i.fol) { gl.deleteBuffer(i.buf); i.vaos.forEach((v) => gl.deleteVertexArray(v)); } free0.call(this, { ...s, insts: a.filter((i) => !i.fol) }); };
}
var KIND3 = /^(house|mise_b|yu_b)$/, NO4 = [0, 0, 0, 0], NO3 = [0, 0, 0];
Renderer.prototype._geom = function(sc, sk, ins, ter, vp, shadow) {
  const gl = this.gl, st = this.stats, c = this.cam, fx = sc.focus || [c.tx, c.tz], range = sc.range || 17, eye = c.eye;
  const layer = (L) => {
    const off = L.off || NO3, m = L.off ? mul(this.tmpM ||= mat4(), vp, trs(this.tmpO ||= mat4(), off[0], off[1], off[2], 0, 0, 0, 1, 1, 1)) : vp, hole = L.hole || NO4, clip = L.clip || NO4;
    if (L.terr?.length) {
      ter.use().set("uVP", vp).set("uOff", off).set("uHole", hole).set("uClip", clip);
      if (!shadow) ter.set("uTile", L.tileTex || this.white).set("uTS", L.tw || 1, L.th || 1).set("uPal", L.pal).set("uT", sc.t).set("uStage", L.stage ?? -1);
      for (const q of L.terr) { if (!this.visible(q.min, q.max, m)) continue; gl.bindVertexArray(q.vao); gl.drawElements(gl.TRIANGLES, q.count, q.type, 0); st.draws++; st.tris += q.count / 3; }
    }
    const I = L.insts || [];
    ins.use().set("uVP", vp).set("uT", sc.t).set("uWind", sc.wind ?? 1).set("uOff", off).set("uHole", hole);
    if (!shadow) ins.set("uFade", 1).set("uFlash", 0, 0, 0, 0).set("uGlow", 1).set("uCut", sc.cut || NO4).set("uClip", clip);
    for (const i of I) {
      if (i.fol || shadow && i.noShadow) continue;
      let bound = false;
      for (const q of i.ch) {
        if (!this.visible(q.min, q.max, m)) continue;
        if (!bound) { gl.bindVertexArray(i.vao); gl.bindBuffer(gl.ARRAY_BUFFER, i.buf); if (i.lift !== void 0) ins.set("uHole", NO4); if (!shadow) ins.set("uTint", i.tint).set("uMat", i.mat ?? 0.1).set("uGlow", i.glow ?? 1).set("uKind", KIND3.test(i.g.mesh.id) ? 1 : 0).set("uLift", i.lift ?? 1e3); bound = true; }
        gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 32, q.off); gl.vertexAttribPointer(5, 4, gl.FLOAT, false, 32, q.off + 16);
        gl.drawElementsInstanced(gl.TRIANGLES, i.g.count, i.g.type, 0, q.n); st.draws++; st.tris += i.g.count / 3 * q.n;
      }
      if (bound && i.lift !== void 0) ins.set("uHole", hole);
    }
    const F = I.filter((i) => i.fol); if (!F.length) return;
    const P = shadow ? this.P.dfol : this.P.fol;
    P.use().set("uVP", vp).set("uT", sc.t).set("uWind", sc.wind ?? 1).set("uOff", off).set("uHole", hole).set("uLeaf", this.leafT).set("uRange", range).set("uEyeP", fx[0], 0, fx[1]).set("uHero", sc.hero || [0, -99, 0]).set("uPal", L.pal || sc.pal);
    if (!shadow) P.set("uCut", sc.cut || NO4);
    gl.disable(gl.CULL_FACE);
    for (const i of F) {
      if (shadow && i.grass && i.fol !== "kusa" || i.noShadow && shadow) continue;
      if (!shadow) P.set("uCut", i.grass ? NO4 : sc.cut || NO4); P.set("uGrass", i.grass ? 1 : 0).set("uTint", i.tint);
      for (const q of i.ch) {
        if (!this.visible(q.min, q.max, m)) continue;
        const X = (q.min[0] + q.max[0]) / 2 + off[0], Z = (q.min[2] + q.max[2]) / 2 + off[2], d = Math.hypot(X - fx[0], Z - fx[1]);
        if (i.grass && d > range + 6) continue;
        let l = d < (i.grass ? 7.5 : 11) ? 0 : d < (i.grass ? 14 : 24) ? 1 : 2; if (shadow) l = Math.min(2, l + 1); if (sc.low) l = Math.min(2, l + 1);
        const M = i.M[l]; gl.bindVertexArray(i.vaos[l]); gl.bindBuffer(gl.ARRAY_BUFFER, i.buf);
        gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 32, q.off); gl.vertexAttribPointer(5, 4, gl.FLOAT, false, 32, q.off + 16);
        gl.drawElementsInstanced(gl.TRIANGLES, M.count, M.type, 0, q.n); st.draws++; st.tris += M.count / 3 * q.n;
      }
    }
    gl.enable(gl.CULL_FACE);
  };
  layer(sc); if (sc.outer) layer(sc.outer);
  sk.use().set("uVP", vp);
  if (!shadow) sk.set("uLift", 1e3).set("uKind", 0).set("uClip", NO4);
  for (const s of sc.skins || []) {
    if (s.hide || shadow && s.noShadow) continue;
    sk.set("uM", s.m).set("uB", s.bones);
    if (!shadow) sk.set("uTint", s.tint || [1, 1, 1]).set("uFlash", s.flash || NO4).set("uFade", s.fade ?? 1).set("uMat", s.mat ?? 0.5).set("uGlow", s.glow ?? 1);
    gl.bindVertexArray(s.g.vao); gl.drawElements(gl.TRIANGLES, s.g.count, s.g.type, 0); st.draws++; st.tris += s.g.count / 3;
  }
};

// ---- 3D版：歩く場面 ----
var FP = FieldScene.prototype, LANDOBJ = null;
FP.smooth = FP.fine = true;
var landObjs = () => LANDOBJ ||= MAPS.land.objects.map((o, i) => { const s = SIZE[o.p] || [1, 1]; return { o, land: 1, key: o.id || o.t + i, t: o.t, x: o.x, y: o.y, w: o.w || (o.t === "prop" ? s[0] : 1), h: o.h || (o.t === "prop" ? s[1] : 1), on: true }; });
var roomRect = (m) => { let x0 = 99, x1 = 0, y0 = 99, y1 = 0; m.tiles.forEach((r, y) => { const f = [...r].map((c, x) => c !== "#" && c !== " " ? x : -1).filter((x) => x >= 0); if (f.length < 3) return; x0 = Math.min(x0, f[0]); x1 = Math.max(x1, f[f.length - 1] + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }); return [x0, y0, x1, y1]; };
// この部屋は、島のどの家の中か
FP.outerOf = function(id) {
  const m = MAPS[id]; if (!m || m.kind !== "interior" || m.tiles.length > 15 || m.tiles[0].length > 18) return null;
  const S = this.v.game.state, out = S.out || [0, 0], houses = (k) => landObjs().filter((r) => r.t === "house" && r.o.to?.[0] === k), near = (r) => Math.hypot(r.x + (r.o.door ?? 1) - out[0], r.y + r.h - out[1]);
  let L = houses(id), up = false;
  if (!L.length) { up = true; for (const o of m.objects) if ((o.t === "stairs" || o.t === "exit") && o.to && o.to[0] !== "land") L.push(...houses(o.to[0])); }
  if (!L.length) return null;
  const r = L.sort((a, b) => near(a) - near(b))[0], q = roomRect(m), ex = m.objects.find((o) => o.t === "exit" && o.to?.[0] === "land");
  const off = !up && ex ? [ex.x - (r.x + (r.o.door ?? 1)), -0.03, q[3] - (r.y + r.h) + 0.0] : [(q[0] + q[2]) / 2 - (r.x + r.w / 2), -0.03, q[3] - (r.y + r.h)];
  return { r, off, rect: q, up };
};
FP.canSeam = function(from, to) { if (this.v.reduced || !this.sc) return false; if (from === "land") { const o = this.outerOf(to); return !!o && !o.up; } return to === "land" && !!this.outer && !this.outer.up; };
FP.houseInst = function(r, off) { const s = this.stat(r); return !s || !isBaked(bakeKey(s.id, 1, s.v)) ? null : this.R.instances(this.R.mesh(bake(s.id, 1, s.v)), [[s.x + off[0], 0, s.z + off[2], 0, 1, 1.3, 0, 0.5]]); };
FP.load = async function() {
  const F = this.F, m = F.map, R = this.R, ver = F.version, land = m.kind === "land", seam = this.seam; this.seam = null;
  const T = land && this.landT ? this.landT : buildTerrain(m, F.tiles, F.f, land); if (land) this.landT = T;
  const outer = land ? null : this.outerOf(F.id);
  if (outer && !this.landT) this.landT = buildTerrain(MAPS.land, MAPS.land.tiles, F.f, true);
  this.hold = true;
  const h = F.hero, need = new Map(), add = (id, res = 1, v = null) => { if (getModel(id)) need.set(bakeKey(id, res, v), { id, res, variant: v }); };
  add(this.look(), HRES);
  if (land || outer) for (const p of ["tree", "pine", "bush", "grass", "kusa", "flower", "rock"]) add(p);
  for (const p in T.plants) add(p);
  const ox = land ? h.x : outer ? outer.r.x : 0, oy = land ? h.y : outer ? outer.r.y : 0, wide = (r, a, b, d) => Math.max(Math.abs(r.x + r.w / 2 - a), Math.abs(r.y + r.h / 2 - b)) < d;
  if (outer) for (const r of landObjs()) if (wide(r, ox, oy, 14)) { const s = this.stat(r); if (s) add(s.id, 1, s.v); }
  for (const r of F.objs) { if (land && !wide(r, h.x, h.y, 20)) continue; const s = this.stat(r); if (s) add(s.id, 1, s.v); for (const q of [this.dyn(r)].flatMap((q2) => q2?.many || (q2 ? [q2] : []))) add(q.id, 1, q.v); if (r.t === "npc" && r.on) add(...this.lookOf(r)); }
  await prebake([...need.values()], (k) => this.v.ui.loading?.(k)); this.v.ui.loading?.(1);
  if (F.version !== ver) return;
  // ここで入れかえる（待つ間は前の場面を映したまま）
  const cam0 = { ...this.cam }, prev = this.outer, wasLand = this.land;
  for (const c of this.ch.values()) this.drop(c); this.ch.clear();
  if (this.dynI?.length) R.free({ insts: this.dynI }); if (this.sc?.tileTex) R.gl.deleteTexture(this.sc.tileTex); if (this.liftI) { R.free({ insts: [this.liftI] }); this.liftI = null; }
  this.lc ||= new Map(); if (!land && !outer) { for (const c of this.lc.values()) this.drop(c); this.lc.clear(); }
  this.land = land; this.outer = outer; this.T = T; this.mount = null; this.hole = null; this.open = 1; this.dk = null; this.dynI = []; this.dynL = [];
  this.sc = { terr: [], tileTex: tex(R.gl, T.W, T.D, "rgba8", R.gl.NEAREST, T.tex), tw: T.W, th: T.D, stage: -1, insts: [], skins: [], lights: [], parts: this.v.parts, beams: this.v.beams };
  if ((land || outer) && !this.landTex) this.landTex = tex(R.gl, this.landT.W, this.landT.D, "rgba8", R.gl.NEAREST, this.landT.tex);
  this.actors.clear(); this.makeHero(); const H = this.hero; H.x = h.x + 0.5; H.z = h.y + 0.5; H.yaw = YAW[h.dir]; H.y = T.ground(H.x, H.z);
  this.move = this.auto = null; this.carry = 0; this.camTo = null; this.cam.x = H.x; this.cam.z = H.z;
  if (seam && outer && wasLand) { this.cam.x = cam0.x + outer.off[0]; this.cam.z = cam0.z + outer.off[2]; } else if (seam && land && prev) { this.cam.x = cam0.x - prev.off[0]; this.cam.z = cam0.z - prev.off[2]; }
  this.trail = [[H.x, H.z]]; if (this.pal) { this.pal.x = H.x; this.pal.z = H.z; this.pal.fade = 0; } this.v.parts.clear(); this.hold = false;
  if (!land) this.ch.set("all", this.build(T.chunks, T.plants, F.objs));
  if (land || outer) this.stream(true); else this.flat();
  if (seam && outer) { this.liftI = this.houseInst(outer.r, outer.off); this.open = 0; } else if (seam && land && prev) { this.liftI = this.houseInst(prev.r, NO3); this.open = 0; const r = prev.r; this.hole = [r.x + r.w / 2, r.y + r.h / 2 - 0.1, r.w / 2 - 0.2, r.h / 2 - 0.1]; }
  this.theme(true); this.sync(); idleBake(this.nearby());
};
// 屋根が上から消えて部屋がひらく。出るときは逆に閉じる
FP.seamOpen = async function() {
  if (this.liftI) { this.v.audio.se("door", { vol: 0.4 }); await this.v.tween(820, (k) => { this.open = k; }); }
  if (this.liftI) { this.R.free({ insts: [this.liftI] }); this.liftI = null; } this.open = 1; this.hole = null;
};
FP.free = function() { for (const m of [this.ch, this.lc || new Map()]) { for (const c of m.values()) this.drop(c); m.clear(); } this.sc = null; };
{
  const stat0 = FP.stat; FP.stat = function(r) { return r.land && r.o.t === "exit" ? null : stat0.call(this, r); };
}
FP.build = function(chunks, plants, objs) {
  const R = this.R, c = { terr: R.terrain(chunks), insts: [], lamps: [] };
  for (const [id, l] of Object.entries(plants)) if (FOL.has(id)) c.insts.push(R.fol(id, l)); else if (getModel(id)) c.insts.push(R.instances(R.mesh(bake(id)), l));
  const L = objs.map((r) => this.stat(r)).filter((s) => s && getModel(s.id)); for (const s of L) if (s.lamp) c.lamps.push(s.lamp);
  const late = L.filter((s) => !isBaked(bakeKey(s.id, 1, s.v))), now = L.filter((s) => !late.includes(s)), T = objs[0]?.land ? this.landT : this.T;
  c.insts.push(...this.group(now, T));
  if (late.length) prebake(late.map((s) => ({ id: s.id, res: 1, variant: s.v }))).then(() => { if (c.dead) return; c.insts.push(...this.group(late, T)); this.flat(); }).catch(quiet);
  return c;
};
FP.group = function(list, T = this.T) {
  const R = this.R, by = new Map();
  for (const s of list) { if (!getModel(s.id)) continue; const k = s.id + JSON.stringify(s.v); if (!by.has(k)) by.set(k, { s, l: [] }); const H = KIND3.test(s.id); by.get(k).l.push([s.x, H ? 0 : Math.max(0, T.ground(s.x, s.z)), s.z, s.rot || 0, s.s || 1, H ? 1.3 : s.s || 1, 0, 0.5]); }
  return [...by.values()].map(({ s, l }) => R.instances(R.mesh(bake(s.id, 1, s.v)), l));
};
FP.flat = function() {
  const s = this.sc; if (!s) return;
  s.terr = []; this.plants = []; this.lights = []; this.oT = []; this.oI = []; const o = this.outer?.off;
  const put = (m, terr, ins, x) => { for (const c of m.values()) { terr.push(...c.terr); ins.push(...c.insts); for (const l of c.lamps) this.lights.push({ ...l, x: l.x + (x ? x[0] : 0), z: l.z + (x ? x[2] : 0), ph: hash2(l.x * 3, l.z * 5) * 20, c: [0, 0, 0] }); } };
  if (this.land) put(this.lc, s.terr, this.plants); else { put(this.ch, s.terr, this.plants); if (o) put(this.lc, this.oT, this.oI, o); }
  for (const q of this.dynL) if (q.lamp) this.lights.push({ ...q.lamp, ph: 0, c: [0, 0, 0] });
};
// 見下ろす角度と近さ。つまんで寄ると、目の高さが下がって地平まで見える
FP.lens = function() {
  const R = this.R, a = R.w / R.h, need = this.lift3 || 0, k = clamp((this.v.zoom - 0.45) / 1.05, 0, 1), inn = this.F.map?.kind === "interior", D0 = Math.max(4.4, 28.5 * Math.exp(-2.45 * k)) * (inn ? 0.86 : 1), D = lerp(D0, Math.max(D0, 11.5), clamp(need / 0.8, 0, 1)), pitch = Math.max(Math.max(13, (inn ? 66 : 63) - 62 * k) * Math.PI / 180, need), fov = clamp(0.62 * Math.pow(1.78 / a, 0.34), 0.5, 1.02);
  return { D, pitch, fov, a, H: D * Math.sin(pitch), back: D * Math.cos(pitch) };
};
FP.stream = function(now) {
  if (!this.land && !this.outer || !this.sc || this.hold) return;
  const o = this.outer?.off || NO3, x = this.cam.x - o[0], z = this.cam.z - o[2], q = this.lens(), top = q.pitch - q.fov / 2, bot = Math.min(1.5, q.pitch + q.fov / 2), far = top < 0.1 ? 46 : Math.min(46, q.H / Math.tan(top) - q.back), near = q.back - q.H / Math.tan(bot), th = Math.tan(q.fov / 2) * q.a, zn = z + near + 5, zf = z - far - 2, eye = z + q.back;
  const inV = (i, j, m) => { const X = (i + 0.5) * CH2, Z0 = j * CH2, Z1 = Z0 + CH2; if (Z0 > zn + m || Z1 < zf - m) return false; const w = Math.hypot(Math.max(eye - Z0, 0), q.H) * th; return Math.abs(X - x) < w + CH2 / 2 + 1.5 + m; };
  const W = Math.hypot(eye - zf, q.H) * th + 3, want = [];
  for (let j = Math.floor(zf / CH2) - 1; j <= Math.floor(zn / CH2) + 1; j++) for (let i = Math.floor((x - W) / CH2) - 1; i <= Math.floor((x + W) / CH2) + 1; i++) { const k = i + "," + j; if (this.lc.has(k)) continue; const v = inV(i, j, 0); if (v || inV(i, j, 7)) want.push([v ? 0 : 1, Math.hypot((i + 0.5) * CH2 - x, (j + 0.5) * CH2 - z), i, j, k]); }
  want.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (!this.byC) { this.byC = new Map(); for (const r of landObjs()) { const k = Math.floor(r.x / CH2) + "," + Math.floor(r.y / CH2); if (!this.byC.has(k)) this.byC.set(k, []); this.byC.get(k).push(r); } }
  let made = 0, cut = false;
  for (const [f, , i, j, k] of want) { if (now ? f : made >= 1) break; const g = this.landT.make(i, j); this.lc.set(k, this.build(g.chunks, g.plants, this.byC.get(k) || [])); made++; }
  for (const [k, c] of this.lc) { const [i, j] = k.split(",").map(Number); if (!inV(i, j, 22)) { this.drop(c); this.lc.delete(k); cut = true; } }
  if (made || cut || now) this.flat();
};
FP.tap = function(cx, cy) {
  const g = this.v.game, F = this.F, R = this.R, c = R.cam; if (g.busy || !c || this.move) { this.auto = null; return; }
  const u = cx * 2 - 1, v = 1 - cy * 2, m = R.ivp, P = [0, 1, 2].map((i) => m[i] * u + m[4 + i] * v + m[8 + i] + m[12 + i]), w = m[3] * u + m[7] * v + m[11] + m[15], d = P.map((p, i) => p / w - c.eye[i]);
  if (d[1] > -1e-4) return; const at = (h) => { const k = (h - c.eye[1]) / d[1]; return [Math.floor(c.eye[0] + d[0] * k), Math.floor(c.eye[2] + d[2] * k)]; };
  const hit = (a, b) => { const r = F.at(a, b); return r && !/prop|gate|block/.test(r.t) ? r : F.objs.find((q) => q.on && q.t === "look" && q.x === a && q.y === b) || r || null; };
  // 立っているものは、足もと・胴・頭の高さで当たりを見る
  let [x, y] = at(0), r = hit(x, y);
  if (r?.t !== "npc") for (const h of [0.5, 1]) { const q = at(h), s = hit(...q); if (s?.t === "npc") { [x, y] = q; r = s; break; } }
  if (x === F.hero.x && y === F.hero.y) { this.act(); return; }
  const dr = [0, 0.6, 1.2].map(at).flatMap(([a, b]) => [0, 1].map((k) => [a, b + k])).find(([a, b]) => F.doors.get(a + "," + b)); let p;
  if (dr && r?.t !== "npc") p = { p: F.path(dr[0], dr[1]) };
  else if (r) { p = { p: F.path(x, y, true) }; if (p.p) { let a = F.hero.x, b = F.hero.y; for (const q of p.p) { a += DIRS[q][0]; b += DIRS[q][1]; } p.face = x > a ? "e" : x < a ? "w" : y > b ? "s" : "n"; } else if (F.tile(x, y + 1) === "c") p = { p: F.path(x, y + 2), face: "n" }; }
  else p = { p: F.path(x, y) };
  if (p.p && p.p.length < 90) { this.auto = p; this.mark = { x, y, t: 0 }; this.v.audio.se("cursor", { vol: 0.5 }); } else this.mark = { x, y, t: 0, no: true };
};
var SUN3 = (() => { const a = [-0.62, 0.66, 0.36], l = Math.hypot(...a); return a.map((x) => x / l); })();
FP.draw = function() {
  const v = this.v, R = this.R, sc = this.sc, th = this.th, t = v.T, h = this.hero, g = v.game;
  if (g?.state && h && this.F?.map) (this.mini ||= new Mini()).draw(g, g.state.opt.mini !== 0, h.x, h.z, this.F.hero.dir);
  if (!sc || !h || !g.state) return;
  { // 手前に家があるときは、屋根ごしに見えるよう目の高さを上げる
    let n = 0; if (this.land) for (const r of this.F.objs) if (r.t === "house" && r.y > h.z - 0.5 && r.y < h.z + 9 && h.x > r.x - 1.6 && h.x < r.x + r.w + 1.6) n = Math.max(n, Math.atan2(2.5, Math.max(0.6, r.y + r.h * 0.5 - h.z)) + 0.06);
    this.lift3 = damp(this.lift3 || 0, n, 5, 1 / 60);
  }
  const q = this.lens(), o = this.outer, off = o?.off || NO3, kind = this.F.map.kind, sx = (v.shx || 0) * 0.02, sy = (v.shy || 0) * 0.02, tx = this.cam.x + sx, tz = this.cam.z + sy + 0.25, ty = 0.75;
  R.camPersp([tx, ty + q.H, tz + q.back], [tx, ty, tz], q.fov, 0, v.offY || 0, 0.4, 420);
  const open = this.land || !!o; let L = th;
  if (o) { const a = MAPS.land.areaAt?.(o.r.x, o.r.y + o.r.h), id = a?.theme || (a?.forest ? "mori" : "asa"); L = dayTheme(id, "land", 0); }
  const sunC = L.sun.c, dim = open ? 1 : 0.9;
  Object.assign(sc, { t, wind: L.wind ?? 1, pal: th.pal, sun: open ? { d: SUN3, c: [sunC[0] * 1.02, sunC[1] * 1.09, sunC[2] * 1.32] } : { d: SUN3, c: th.sun.c.map((x) => x * 1.5) }, ambU: L.ambU.map((x) => x * dim), ambD: L.ambD.map((x) => x * dim), rim: L.rim, fog: L.fog, water: open ? L.water : this.T.water ? th.water : null, void: th.void, sky: open ? { a: [0.27, 0.5, 0.86], b: [0.78, 0.87, 0.95] } : th.sky, star: open ? [0, 0, 2.7, 3] : NO4, mist: open ? [0.7, 0.8, 0.88, 24] : [0.02, 0.02, 0.03, 300] });
  const y0 = h.y, mo = this.F.surf ? this.mount : null;
  if (this.F.surf && !mo && !this.mw) { this.mw = true; const m = g.can("surf"); this.mountUp(m ? sp(m).model : "t_kujira").finally(() => { this.mw = false; }); }
  h.y += (h.hop || 0) + (mo ? 0.3 + Math.sin(t * 2.4) * 0.03 : 0); h.pose(t); h.y = y0; const A = [h];
  if (mo) { mo.x = h.x; mo.z = h.z - 0.04; mo.y = -0.24 + Math.sin(t * 2.4) * 0.03; mo.yaw = h.yaw; mo.st.move = h.st.move; mo.st.phase = h.st.phase; mo.pose(t); A.push(mo); }
  if (this.pal && !h.hide && !mo && this.pal.fade > 0.02) { this.pal.pose(t); A.push(this.pal); }
  for (const a of this.actors.values()) { a.pose(t); A.push(a); }
  sc.skins = A; sc.insts = [...this.plants, ...this.dynI]; sc.hero = [h.x, h.y, h.z]; sc.focus = [tx, tz - 1.5]; sc.range = g.state.opt.gfx === 0 ? 11 : 18; sc.low = g.state.opt.gfx === 0;
  sc.outer = null; sc.clip = null; sc.hole = this.hole || null; const k = this.open;
  if (this.liftI) { this.liftI.noShadow = true; this.liftI.lift = 0.02 + 4.6 * (o ? 1 - k : k); sc.insts.push(this.liftI); }
  if (o) {
    const [x0, z0, x1, z1] = o.rect, r = o.r, a = [r.x + off[0] + 0.25, r.y + off[2] + 0.3, r.x + r.w + off[0] - 0.25, r.y + r.h + off[2] - 0.1], b = [x0 - 0.24, z0 - 0.24, x1 + 0.24, z1 + 0.24], e = a.map((x, i) => lerp(x, b[i], k)), rc = [(e[0] + e[2]) / 2, (e[1] + e[3]) / 2, (e[2] - e[0]) / 2, (e[3] - e[1]) / 2];
    if (k < 1) sc.clip = rc; sc.outer = { terr: this.oT, insts: this.oI, off, hole: rc, pal: L.pal, tileTex: this.landTex, tw: this.landT.W, th: this.landT.D, stage: -1 };
  }
  if (this.land) { sc.tileTex = sc.tileTex || this.landTex; }
  const s = R.project(h.x, 0.6, h.z), M = R.vp, wz = h.z + 0.55, cw = M[3] * h.x + M[7] * 0.4 + M[11] * wz + M[15];
  sc.cut = [s[0] * R.ow / R.scale + 1, (1 - s[1]) * R.oh / R.scale + 1, R.cam.ppu / q.D * (1.55 + (this.lift3 || 0) * 1.1), ((M[2] * h.x + M[6] * 0.4 + M[10] * wz + M[14]) / cw) * 0.5 + 0.5];
  sc.lights = this.lights.map((l) => { const n = l.k * (open ? 0.75 : 1) * (0.95 + 0.05 * Math.sin(t * 8 + l.ph)); l.c = [1.25 * n, 0.8 * n, 0.42 * n]; return l; });
  sc.shR = clamp(q.D * 0.95, 9, 21); sc.shC = [tx, tz - q.D * 0.16]; sc.spec = 0.4; sc.ao = 0.55;
  if (this.mark) { const m = this.mark, n = m.t / 0.5, r = 0.2 + n * 0.35, c = m.no ? [1, 0.4, 0.3] : [1, 1, 0.8]; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, b = (i + 1) / 20 * 6.283; v.beams.line(m.x + 0.5 + Math.cos(a) * r, 0.07, m.y + 0.5 + Math.sin(a) * r, m.x + 0.5 + Math.cos(b) * r, 0.07, m.y + 0.5 + Math.sin(b) * r, 0.05, c, (1 - n) * 0.9); } }
  R.render(sc, { ...v.post, bloom: 0.32, bloomTh: 1.15, vig: 0.2, sat: 1.06, dof: q.D * 1.5 + 12, expo: open ? 0.86 : 1.05 });
};
