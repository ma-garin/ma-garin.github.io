(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __glob = (map) => (path) => {
    var fn = map[path];
    if (fn) return fn();
    throw new Error("Module not found in bundle: " + path);
  };
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // js/engine/sdf.js
  function model(id, opt, build, anim) {
    REG[id] = { id, opt: { res: 48, ...opt }, build, anim, bones: null, baked: {} };
    return REG[id];
  }
  function dist(q, x, y, z) {
    let px = x - q.cx, py = y - q.cy, pz = z - q.cz;
    if (q.m) {
      const m = q.m, a = m[0] * px + m[1] * py + m[2] * pz, b = m[3] * px + m[4] * py + m[5] * pz, c = m[6] * px + m[7] * py + m[8] * pz;
      px = a;
      py = b;
      pz = c;
    }
    if (q.sc) {
      px /= q.sc[0];
      py /= q.sc[1];
      pz /= q.sc[2];
    }
    let d;
    switch (q.t) {
      case 0:
        d = Math.sqrt(px * px + py * py + pz * pz) - q.a;
        break;
      case 1: {
        const ax = px / q.a, ay = py / q.bb, az = pz / q.cc, k0 = Math.sqrt(ax * ax + ay * ay + az * az);
        const bx = ax / q.a, by2 = ay / q.bb, bz = az / q.cc, k1 = Math.sqrt(bx * bx + by2 * by2 + bz * bz);
        d = k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(q.a, q.bb, q.cc);
        break;
      }
      case 2: {
        const bax = q.bx - q.ax, bay = q.by - q.ay, baz = q.bz - q.az, l2 = bax * bax + bay * bay + baz * baz, rr = q.r1 - q.r2, a2 = l2 - rr * rr, il2 = 1 / l2;
        const pax = px - q.ax, pay = py - q.ay, paz = pz - q.az, y1 = pax * bax + pay * bay + paz * baz, z1 = y1 - l2;
        const vx = pax * l2 - bax * y1, vy = pay * l2 - bay * y1, vz = paz * l2 - baz * y1, x2 = vx * vx + vy * vy + vz * vz, y2 = y1 * y1 * l2, z2 = z1 * z1 * l2;
        const kk = Math.sign(rr) * rr * rr * x2;
        if (Math.sign(z1) * a2 * z2 > kk) d = Math.sqrt(x2 + z2) * il2 - q.r2;
        else if (Math.sign(y1) * a2 * y2 < kk) d = Math.sqrt(x2 + y2) * il2 - q.r1;
        else d = (Math.sqrt(x2 * a2 * il2) + y1 * rr) * il2 - q.r1;
        break;
      }
      case 3: {
        const rd = q.rd, ax = Math.abs(px) - q.a + rd, ay = Math.abs(py) - q.bb + rd, az = Math.abs(pz) - q.cc + rd;
        const mx4 = ax > 0 ? ax : 0, my = ay > 0 ? ay : 0, mz = az > 0 ? az : 0;
        d = Math.sqrt(mx4 * mx4 + my * my + mz * mz) + Math.min(Math.max(ax, ay, az), 0) - rd;
        break;
      }
      case 4: {
        const rd = q.rd, ax = Math.sqrt(px * px + pz * pz) - q.a + rd, ay = Math.abs(py) - q.bb + rd, mx4 = ax > 0 ? ax : 0, my = ay > 0 ? ay : 0;
        d = Math.sqrt(mx4 * mx4 + my * my) + Math.min(Math.max(ax, ay), 0) - rd;
        break;
      }
      case 5: {
        const rd = q.rd, h = q.bb - rd, r1 = Math.max(q.a - rd, 0), r2 = Math.max(q.cc - rd, 0), qx = Math.sqrt(px * px + pz * pz), qy = py;
        const cax = qx - Math.min(qx, qy < 0 ? r1 : r2), cay = Math.abs(qy) - h, k2x = r2 - r1, k2y = 2 * h;
        let t = ((r2 - qx) * k2x + (h - qy) * k2y) / (k2x * k2x + k2y * k2y);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const cbx = qx - r2 + k2x * t, cby = qy - h + k2y * t, s = cbx < 0 && cay < 0 ? -1 : 1;
        d = s * Math.sqrt(Math.min(cax * cax + cay * cay, cbx * cbx + cby * cby)) - rd;
        break;
      }
      default: {
        const a = Math.sqrt(px * px + pz * pz) - q.a;
        d = Math.sqrt(a * a + py * py) - q.bb;
      }
    }
    if (q.sc) d *= q.sm;
    if (q.shell) d = Math.abs(d) - q.shell;
    return d;
  }
  function evalD(list, x, y, z) {
    let d = 1e3;
    for (let i = 0; i < list.length; i++) {
      const q = list[i];
      if (q.op === 2) continue;
      const e = dist(q, x, y, z), k = q.k;
      if (q.op === 0) {
        if (k > 0) {
          const h = k - Math.abs(d - e);
          d = Math.min(d, e) - (h > 0 ? h * h / (4 * k) : 0);
        } else if (e < d) d = e;
      } else if (k > 0) {
        const h = k - Math.abs(d + e);
        d = Math.max(d, -e) + (h > 0 ? h * h / (4 * k) : 0);
      } else if (-e > d) d = -e;
    }
    return d;
  }
  function bake(id, resMul = 1, variant = null) {
    const key = bakeKey(id, resMul, variant);
    if (CACHE.has(key)) return CACHE.get(key);
    const def3 = REG[id];
    if (!def3) throw new Error("モデルがない: " + id);
    const pen = new Pen();
    def3.build(pen, variant || {});
    const mesh = meshify(pen, Math.max(10, Math.round(def3.opt.res * resMul * 1.3)));
    mesh.id = id;
    mesh.opt = def3.opt;
    mesh.anim = def3.anim;
    def3.bones = pen.bones;
    CACHE.set(key, mesh);
    return mesh;
  }
  function meshify(pen, res) {
    const P5 = pen.prims, solid = P5.filter((q) => q.op === 0);
    let mn = [1e9, 1e9, 1e9], mx4 = [-1e9, -1e9, -1e9];
    for (const q of solid) {
      let ex = q.ext, ey = q.ext, ez = q.ext;
      if (q.t === 1 && !q.m) {
        ex = q.a;
        ey = q.bb;
        ez = q.cc;
      } else if (q.t === 3 && !q.m) {
        ex = q.a;
        ey = q.bb;
        ez = q.cc;
      } else if ((q.t === 4 || q.t === 5) && !q.m) {
        ex = ez = Math.max(q.a, q.t === 5 ? q.cc : 0);
        ey = q.bb;
      } else if (q.t === 6 && !q.m) ey = q.bb;
      else if (q.t === 2) {
        const r = Math.max(q.r1, q.r2);
        ex = Math.max(Math.abs(q.ax), Math.abs(q.bx)) + r;
        ey = Math.max(Math.abs(q.ay), Math.abs(q.by)) + r;
        ez = Math.max(Math.abs(q.az), Math.abs(q.bz)) + r;
        if (q.m) ex = ey = ez = Math.max(ex, ey, ez);
      }
      if (q.sc) {
        if (q.m) {
          const s2 = Math.max(...q.sc);
          ex *= s2;
          ey *= s2;
          ez *= s2;
        } else {
          ex *= q.sc[0];
          ey *= q.sc[1];
          ez *= q.sc[2];
        }
      }
      const s = q.shell + q.k * 0.25;
      mn = [Math.min(mn[0], q.cx - ex - s), Math.min(mn[1], q.cy - ey - s), Math.min(mn[2], q.cz - ez - s)];
      mx4 = [Math.max(mx4[0], q.cx + ex + s), Math.max(mx4[1], q.cy + ey + s), Math.max(mx4[2], q.cz + ez + s)];
    }
    const h = Math.max(mx4[0] - mn[0], mx4[1] - mn[1], mx4[2] - mn[2]) / res, pad = h * 1.5;
    const ox = mn[0] - pad, oy = mn[1] - pad, oz = mn[2] - pad;
    const nx = Math.ceil((mx4[0] - mn[0] + 2 * pad) / h) + 1, ny = Math.ceil((mx4[1] - mn[1] + 2 * pad) / h) + 1, nz = Math.ceil((mx4[2] - mn[2] + 2 * pad) / h) + 1;
    const V = new Float32Array(nx * ny * nz).fill(1), B2 = 4, bx = Math.ceil(nx / B2), by2 = Math.ceil(ny / B2), bz = Math.ceil(nz / B2), act2 = new Array(bx * by2 * bz), R2 = B2 * h * 0.87 + h;
    let kmax = 0;
    for (const q of P5) kmax = Math.max(kmax, q.k);
    const ds = new Float64Array(P5.length);
    for (let k = 0; k < bz; k++) for (let j = 0; j < by2; j++) for (let i = 0; i < bx; i++) {
      const x = ox + (i * B2 + B2 / 2 - 0.5) * h, y = oy + (j * B2 + B2 / 2 - 0.5) * h, z = oz + (k * B2 + B2 / 2 - 0.5) * h;
      let dm = 1e9;
      for (let q = 0; q < P5.length; q++) {
        ds[q] = dist(P5[q], x, y, z);
        if (P5[q].op === 0 && ds[q] < dm) dm = ds[q];
      }
      if (dm > R2 * 1.5 + kmax * 0.3) continue;
      const wide = P5.filter((q, n) => q.op === 0 ? ds[n] < dm + R2 * 2.4 + q.k : ds[n] < R2 * 1.6 + q.k), list = P5.filter((q, n) => q.op === 0 ? ds[n] < dm + R2 * 1.72 + q.k : ds[n] < R2 * 1.6 + q.k);
      list.wide = wide;
      act2[i + bx * (j + by2 * k)] = list;
      const x1 = Math.min(nx, (i + 1) * B2), y1 = Math.min(ny, (j + 1) * B2), z1 = Math.min(nz, (k + 1) * B2);
      const c = evalD(list, x, y, z);
      if (c < -R2 * 1.7) {
        for (let c3 = k * B2; c3 < z1; c3++) for (let c2 = j * B2; c2 < y1; c2++) V.fill(-1, i * B2 + nx * (c2 + ny * c3), x1 + nx * (c2 + ny * c3));
        continue;
      }
      for (let c3 = k * B2; c3 < z1; c3++) for (let c2 = j * B2; c2 < y1; c2++) for (let c1 = i * B2; c1 < x1; c1++) V[c1 + nx * (c2 + ny * c3)] = evalD(list, ox + c1 * h, oy + c2 * h, oz + c3 * h);
    }
    const cell = new Int32Array(nx * ny * nz).fill(-1), pos = [], own = [], sy = nx, sz = nx * ny;
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const o = i + sy * j + sz * k;
      let m = 0;
      const v2 = [V[o], V[o + 1], V[o + sy], V[o + sy + 1], V[o + sz], V[o + sz + 1], V[o + sz + sy], V[o + sz + sy + 1]];
      for (let e2 = 0; e2 < 8; e2++) if (v2[e2] < 0) m |= 1 << e2;
      if (m === 0 || m === 255) continue;
      let X = 0, Y = 0, Z = 0, n = 0;
      for (let e2 = 0; e2 < 8; e2++) for (const ax of [1, 2, 4]) {
        const f = e2 | ax;
        if (f === e2) continue;
        const a = v2[e2], b = v2[f];
        if (a < 0 === b < 0) continue;
        const t = a / (a - b);
        X += (e2 & 1) + (ax === 1 ? t : 0);
        Y += (e2 >> 1 & 1) + (ax === 2 ? t : 0);
        Z += (e2 >> 2 & 1) + (ax === 4 ? t : 0);
        n++;
      }
      cell[o] = pos.length / 3;
      pos.push(ox + (i + X / n) * h, oy + (j + Y / n) * h, oz + (k + Z / n) * h);
      own.push((i / B2 | 0) + bx * ((j / B2 | 0) + by2 * (k / B2 | 0)));
    }
    const idx = [];
    const quad = (a, b, c, d, f) => {
      if (a < 0 || b < 0 || c < 0 || d < 0) return;
      if (f) idx.push(a, b, c, d, a, c);
      else idx.push(b, a, c, a, d, c);
    };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const o = i + sy * j + sz * k, s = V[o] < 0;
      if (s !== V[o + 1] < 0) quad(cell[o - sy - sz], cell[o - sz], cell[o], cell[o - sy], s);
      if (s !== V[o + sy] < 0) quad(cell[o - 1 - sz], cell[o - 1], cell[o], cell[o - sz], s);
      if (s !== V[o + sz] < 0) quad(cell[o - 1 - sy], cell[o - sy], cell[o], cell[o - 1], s);
    }
    const N = pos.length / 3, v = new Float32Array(pos), nn = new Int8Array(N * 4), cc = new Uint8Array(N * 4), bb = new Uint8Array(N * 4);
    const size = Math.max(mx4[0] - mn[0], mx4[1] - mn[1], mx4[2] - mn[2]), e = h * 0.6, any = act2.find(Boolean) || P5, w = new Float64Array(pen.bones.length);
    for (let n = 0; n < N; n++) {
      const L = act2[own[n]] || any;
      let x = v[n * 3], y = v[n * 3 + 1], z = v[n * 3 + 2], gx, gy, gz, l;
      for (let it = 0; it < 2; it++) {
        gx = evalD(L, x + e, y, z) - evalD(L, x - e, y, z);
        gy = evalD(L, x, y + e, z) - evalD(L, x, y - e, z);
        gz = evalD(L, x, y, z + e) - evalD(L, x, y, z - e);
        l = Math.hypot(gx, gy, gz) || 1;
        gx /= l;
        gy /= l;
        gz /= l;
        if (it) break;
        const d = Math.max(-h * 0.5, Math.min(h * 0.5, evalD(L, x, y, z)));
        x -= gx * d;
        y -= gy * d;
        z -= gz * d;
      }
      v[n * 3] = x;
      v[n * 3 + 1] = y;
      v[n * 3 + 2] = z;
      let ao = 0;
      for (const s2 of [0.03, 0.07, 0.13]) {
        const r = s2 * size;
        ao += Math.max(0, 1 - evalD(L.wide || L, x + gx * r, y + gy * r, z + gz * r) / r);
      }
      nn[n * 4] = gx * 127;
      nn[n * 4 + 1] = gy * 127;
      nn[n * 4 + 2] = gz * 127;
      nn[n * 4 + 3] = 127 * Math.max(0, 1 - ao / 3 * 1.15);
      let best = 1e9, q0 = null;
      w.fill(0);
      let dmin = 1e9;
      const dl = [];
      for (const q of L) {
        if (q.op === 2) continue;
        const d = dist(q, x, y, z);
        dl.push(d);
        if (q.op === 0) {
          if (d < best) {
            best = d;
            q0 = q;
          }
        } else if (Math.abs(d) < h * 0.9) {
          best = -1;
          q0 = q;
        }
        if (q.op === 0 && d < dmin) dmin = d;
      }
      let c = q0 || P5[0];
      for (const q of L) if (q.op === 2 && dist(q, x, y, z) < 0) c = q;
      cc[n * 4] = c.r * 255;
      cc[n * 4 + 1] = c.g * 255;
      cc[n * 4 + 2] = c.b * 255;
      cc[n * 4 + 3] = Math.min(255, c.glow * 255);
      let di = 0;
      for (const q of L) {
        if (q.op === 2) continue;
        const d = dl[di++];
        if (q.op) continue;
        const a = Math.exp(-(d - dmin) / (q.k * 0.35 + h * 0.35));
        if (a > w[q.bone]) w[q.bone] = a;
      }
      let b1 = 0, b2 = 0, w1 = -1, w2 = 0;
      for (let b = 0; b < w.length; b++) {
        if (w[b] > w1) {
          b2 = b1;
          w2 = Math.max(w1, 0);
          b1 = b;
          w1 = w[b];
        } else if (w[b] > w2) {
          b2 = b;
          w2 = w[b];
        }
      }
      const s = w1 + w2 || 1;
      bb[n * 4] = b1;
      bb[n * 4 + 1] = b2;
      bb[n * 4 + 2] = 255 * w1 / s;
      bb[n * 4 + 3] = 255 - bb[n * 4 + 2];
    }
    return { v, n: nn, c: cc, b: bb, idx: N > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), bones: pen.bones, min: mn, max: mx4, count: idx.length, verts: N };
  }
  var REG, getModel, rotM, Pen, CACHE, bakeKey;
  var init_sdf = __esm({
    "js/engine/sdf.js"() {
      REG = {};
      getModel = (id) => REG[id];
      rotM = (r) => {
        const d = Math.PI / 180, [x, y, z] = [r[0] * d, r[1] * d, r[2] * d];
        const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
        return [cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz, -cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz, sy * cx, -sx, cy * cx];
      };
      Pen = class {
        constructor() {
          this.prims = [];
          this.bones = [{ name: "root", p: [0, 0, 0], parent: -1 }];
          this.bi = { root: 0 };
          this._c = [1, 1, 1];
          this._g = 0;
          this._b = 0;
          this._k = 0;
        }
        bone(name, p, parent = "root") {
          this.bi[name] = this.bones.length;
          this.bones.push({ name, p, parent: this.bi[parent] ?? 0 });
          return this;
        }
        boneLR(name, p, parent = "root") {
          const pl = this.bi[parent + "L"] !== void 0;
          this.bone(name + "L", p, pl ? parent + "L" : parent);
          this.bone(name + "R", [-p[0], p[1], p[2]], pl ? parent + "R" : parent);
          return this;
        }
        col(hex2, glow = 0) {
          this._c = [(hex2 >> 16 & 255) / 255, (hex2 >> 8 & 255) / 255, (hex2 & 255) / 255];
          this._g = glow;
          return this;
        }
        on(bone) {
          if (this.bi[bone] === void 0) throw new Error("骨がない: " + bone);
          this._b = this.bi[bone];
          this._bn = bone;
          return this;
        }
        k(v) {
          this._k = v;
          return this;
        }
        _add(t, c, f, ext, o = {}) {
          const mk = (mir) => {
            let cx = c[0], bn = o.b ?? this._bn ?? "root", rot = o.rot, f2 = { ...f };
            if (mir) {
              cx = -cx;
              if (/L$/.test(bn)) bn = bn.slice(0, -1) + "R";
              if (rot) rot = [rot[0], -rot[1], -rot[2]];
              if (t === 2) {
                f2.ax = -f2.ax;
                f2.bx = -f2.bx;
              }
            }
            const col = o.c !== void 0 ? [(o.c >> 16 & 255) / 255, (o.c >> 8 & 255) / 255, (o.c & 255) / 255] : this._c;
            this.prims.push({
              t,
              cx,
              cy: c[1],
              cz: c[2],
              m: rot ? rotM(rot) : null,
              ...f2,
              ext,
              sc: o.sc || null,
              sm: o.sc ? Math.min(...o.sc) : 1,
              shell: o.shell || 0,
              k: o.k ?? this._k,
              op: o.paint ? 2 : o.sub ? 1 : 0,
              r: col[0],
              g: col[1],
              b: col[2],
              glow: o.g ?? this._g,
              bone: this.bi[bn] ?? 0
            });
          };
          mk(false);
          if (o.mir) mk(true);
          return this;
        }
        ball(x, y, z, r, o) {
          return this._add(0, [x, y, z], { a: r }, r, o);
        }
        ell(x, y, z, rx, ry, rz, o) {
          return this._add(1, [x, y, z], { a: rx, bb: ry, cc: rz }, Math.max(rx, ry, rz), o);
        }
        cap(ax, ay, az, bx, by2, bz, r1, r2 = r1, o) {
          if (typeof r2 === "object") {
            o = r2;
            r2 = r1;
          }
          const cx = (ax + bx) / 2, cy = (ay + by2) / 2, cz = (az + bz) / 2;
          return this._add(2, [cx, cy, cz], { ax: ax - cx, ay: ay - cy, az: az - cz, bx: bx - cx, by: by2 - cy, bz: bz - cz, r1, r2 }, Math.hypot(bx - ax, by2 - ay, bz - az) / 2 + Math.max(r1, r2), o);
        }
        box(x, y, z, hx, hy, hz, rd = 0.02, o) {
          if (typeof rd === "object") {
            o = rd;
            rd = 0.02;
          }
          return this._add(3, [x, y, z], { a: hx, bb: hy, cc: hz, rd }, Math.hypot(hx, hy, hz), o);
        }
        cyl(x, y, z, r, h, rd = 0.02, o) {
          if (typeof rd === "object") {
            o = rd;
            rd = 0.02;
          }
          return this._add(4, [x, y, z], { a: r, bb: h, rd }, Math.hypot(r, h), o);
        }
        // h は半分の高さ、軸は Y
        cone(x, y, z, r1, r2, h, rd = 0.01, o) {
          if (typeof rd === "object") {
            o = rd;
            rd = 0.01;
          }
          return this._add(5, [x, y, z], { a: r1, cc: r2, bb: h, rd }, Math.hypot(Math.max(r1, r2), h), o);
        }
        // r1=下 r2=上 h=半分の高さ
        torus(x, y, z, R2, r, o) {
          return this._add(6, [x, y, z], { a: R2, bb: r }, R2 + r, o);
        }
        // 輪は水平面
      };
      CACHE = /* @__PURE__ */ new Map();
      bakeKey = (id, resMul = 1, variant = null) => id + ":" + resMul + ":" + (variant ? JSON.stringify(variant) : "");
    }
  });

  // js/models/tomo.js
  var tomo_exports = {};
  __export(tomo_exports, {
    C: () => C,
    D: () => D,
    M: () => M,
    P: () => P,
    PM: () => PM,
    S: () => S,
    base: () => base,
    cheek: () => cheek,
    cl: () => cl,
    eyes: () => eyes,
    flat: () => flat,
    keep: () => keep,
    mouth: () => mouth,
    sm: () => sm,
    spike: () => spike,
    top: () => top
  });
  function flat(m, A7, B2, w, th, up, o = {}) {
    const d = [B2[0] - A7[0], B2[1] - A7[1], B2[2] - A7[2]], L = Math.hypot(...d), X = d.map((q) => q / L), e = up[0] * X[0] + up[1] * X[1] + up[2] * X[2];
    let Y = up.map((q, i) => q - X[i] * e);
    const l = Math.hypot(...Y);
    Y = Y.map((q) => q / l);
    const Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]];
    return m.ell((A7[0] + B2[0]) / 2, (A7[1] + B2[1]) / 2, (A7[2] + B2[2]) / 2, L / 2, th, w, { ...o, rot: [Math.asin(-Z[1]) * D, Math.atan2(Z[0], Z[2]) * D, Math.atan2(X[1], Y[1]) * D] });
  }
  function spike(m, A7, B2, r, o = {}, tip = 6e-3) {
    const d = [B2[0] - A7[0], B2[1] - A7[1], B2[2] - A7[2]], L = Math.hypot(...d);
    return m.cone((A7[0] + B2[0]) / 2, (A7[1] + B2[1]) / 2, (A7[2] + B2[2]) / 2, r, tip, L / 2, 5e-3, { ...o, rot: [Math.acos(cl(d[1] / L, -1, 1)) * D, Math.atan2(d[0], d[2]) * D, 0] });
  }
  function eyes(m, x, y, z, r, o = {}) {
    const a = m.prims.length, R2 = { mir: true, rot: [0, o.turn ?? 14, 0] };
    m.k(0);
    if (o.w) m.col(o.w).ell(x, y, z - r * 0.1, r * 1.08, r * 1.2, r * 0.6, R2).col(o.c ?? 2366774).ell(x * 0.96, y - r * 0.04, z, r * 0.74, r * 0.88, r * 0.66, R2);
    else m.col(o.c ?? 2366774).ell(x, y, z, r * 0.86, r, r * 0.62, R2);
    (m._eyes ||= []).push([a, m.prims.length, x, y, z, r]);
    return m;
  }
  function top(m) {
    for (const [a, b, x, y, z, r] of m._eyes || []) {
      keep(m, a, b, 8e-3);
      for (const q of [1, -1]) m.col(16777215, 0.3).ball(q * x - r * 0.2, y + r * 0.4, z + r * 0.52, r * 0.38, P);
    }
  }
  function base(t, s, o = {}) {
    const a = s.atk || 0, w = sm(a / 0.3) * (1 - sm((a - 0.35) / 0.1)), hit = sm((a - 0.35) / 0.11) * (1 - sm((a - 0.6) / 0.4)), cs = s.cast || 0, cg = sm(cs / 0.45) * (1 - sm((cs - 0.5) / 0.2)), cb = sm((cs - 0.5) / 0.25);
    const c = Math.max(s.charge || 0, cg, w), p = Math.max(cb, hit), u = s.hurt || 0, g = s.guard || 0, z = s.stagger || 0, d = sm(s.die || 0), mv = s.move || 0, ph = (s.phase || 0) * 6.2832, br = S(t * 2.1);
    const bob = o.fly ? S(t * (o.bf || 1.7)) * (o.ba || 0.03) : Math.abs(S(ph)) * mv * 0.06, sq = c * 0.15 - p * 0.13 + g * 0.1 + (o.fly ? 0 : br * 0.012);
    return { c, p, u, g, z, d, mv, ph, br, root: {
      p: [u * S(t * 61) * 0.012 + z * S(t * 2.4) * 0.04, bob + p * (o.jump ?? 0.1) - (o.fly ? d * 0.3 : 0), p * 0.05 - u * 0.07],
      r: [-u * 0.3 + d * 0.1 + (o.fly ? mv * 0.1 : 0), z * S(t * 1.7) * 0.15, z * S(t * 2.4) * 0.2 + d * (o.fall ?? 0.25)],
      s: [(1 + sq * 0.7) * (1 + d * 0.3), (1 - sq) * (1 - d * 0.75) * (1 - (s.sleep || 0) * 0.06), (1 + sq * 0.7) * (1 + d * 0.3)]
    } };
  }
  var S, C, D, P, M, PM, cl, sm, keep, cheek, mouth;
  var init_tomo = __esm({
    "js/models/tomo.js"() {
      init_sdf();
      S = Math.sin;
      C = Math.cos;
      D = 180 / Math.PI;
      P = { paint: true };
      M = { mir: true };
      PM = { paint: true, mir: true };
      cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
      sm = (v) => {
        v = cl(v);
        return v * v * (3 - 2 * v);
      };
      keep = (m, a, b, w) => m.prims.slice(a, b).forEach((q) => {
        if (q.op === 0) m.prims.push({ ...q, op: 2, shell: w, k: 0 });
      });
      cheek = (m, x, y, z, r, c = 16754074) => m.col(c).ell(x, y, z, r, r * 0.7, r * 1.5, PM);
      mouth = (m, y, z, w = 0.018, c = 11030618) => m.col(c).ell(0, y, z, w, w * 0.6, 0.03, P);
      model("t_hotaru", { res: 40, h: 0.54, fly: 0.45, star: 1 }, (m) => {
        const NV = 4017290, NV2 = 2831718, CR2 = 16773852, LT2 = 14483322, WG = 14086394;
        m.bone("body", [0, 0.24, 0]).bone("head", [0, 0.29, 0.02], "body").bone("glow", [0, 0.2, -0.04], "body").boneLR("wing", [0.06, 0.28, -0.13], "body").boneLR("ant", [0.055, 0.47, 0.04], "head");
        m.on("glow").k(0.02).col(LT2, 0.9).ell(0, 0.12, -0.09, 0.11, 0.135, 0.11, { rot: [34, 0, 0] }).k(0).col(NV2).torus(0, 0.2, -0.035, 0.085, 0.03, { rot: [34, 0, 0] }).ball(0, 0.02, -0.155, 0.035);
        m.on("body").k(0.03).col(NV).ball(0, 0.25, 0, 0.095).k(0.02).col(NV2).cap(0.08, 0.25, 0.05, 0.12, 0.2, 0.1, 0.03, 0.026, M).cap(0.045, 0.17, 0.05, 0.05, 0.11, 0.09, 0.028, 0.024, M);
        m.on("head").k(0.02).col(NV).ball(0, 0.35, 0.03, 0.145).col(CR2).ell(0, 0.34, 0.07, 0.122, 0.112, 0.115);
        eyes(m, 0.052, 0.35, 0.164, 0.036);
        cheek(m, 0.092, 0.31, 0.14, 0.022);
        mouth(m, 0.303, 0.178);
        m.on("antL").k(0.012).col(NV2).cap(0.055, 0.48, 0.04, 0.1, 0.52, 0.05, 0.02, 0.017, M).cap(0.1, 0.52, 0.05, 0.14, 0.505, 0.08, 0.017, 0.015, M).col(CR2).ball(0.15, 0.5, 0.09, 0.028, M);
        m.on("wingL").k(0.02).col(WG, 0.12);
        flat(m, [0.06, 0.28, -0.13], [0.26, 0.42, -0.24], 0.085, 0.022, [0.2, 0.1, 1], M);
        flat(m, [0.06, 0.26, -0.13], [0.21, 0.2, -0.23], 0.058, 0.022, [0.2, 0.1, 1], M);
        m.on("glow").col(NV2).torus(0, 0.12, -0.09, 0.116, 0.018, { paint: true, rot: [34, 0, 0] });
        top(m);
      }, (t, s) => {
        const A7 = base(t, s, { fly: 1 }), { c, p } = A7, f = S(t * 34);
        return {
          root: A7.root,
          body: { r: [0.08 + c * 0.35 - p * 0.2 + S(t * 1.3) * 0.04, S(t * 0.9) * 0.12, S(t * 1.1) * 0.05] },
          head: { r: [-c * 0.3 + p * 0.15 + S(t * 1.7) * 0.04, S(t * 0.7) * 0.2 * (1 - c), 0] },
          glow: { s: 1 + S(t * 2.6) * 0.05 - c * 0.2 + p * 0.5, r: [S(t * 1.3 + 1) * 0.06, 0, 0] },
          wingL: { r: [0, f * 0.25, 0.15 + f * 0.5 + p * 0.3] },
          wingR: { r: [0, -f * 0.25, -0.15 - f * 0.5 - p * 0.3] },
          antL: { r: [S(t * 2.3) * 0.1 - c * 0.3, 0, S(t * 1.9) * 0.1] },
          antR: { r: [S(t * 2.3 + 1) * 0.1 - c * 0.3, 0, -S(t * 1.9 + 1) * 0.1] }
        };
      });
      model("t_kai", { res: 38, h: 0.54, star: 1 }, (m) => {
        const SK4 = 16768188, SH = 16509658, ST = 15308154, IN = 5907512, LT2 = 16762970, CL = 5214159, HR = 8016440;
        m.bone("body", [0, 0.1, 0]).bone("head", [0, 0.2, 0.06], "body").bone("shell", [0, 0.16, -0.08], "body").bone("glow", [0.14, 0.215, -0.04], "shell").boneLR("arm", [0.085, 0.17, 0.07], "body").boneLR("leg", [0.05, 0.07, 0.04]);
        m.on("legL").k(0.02).col(SK4).ell(0.055, 0.03, 0.06, 0.042, 0.03, 0.06, M);
        m.on("body").k(0.02).col(CL).ell(0, 0.12, 0.04, 0.085, 0.08, 0.075);
        m.on("shell").k(0.022).col(SH).ball(0, 0.23, -0.14, 0.17).ball(0.015, 0.37, -0.16, 0.108).ball(0.025, 0.445, -0.18, 0.062);
        spike(m, [0.03, 0.465, -0.185], [0.04, 0.53, -0.195], 0.042);
        m.k(0).col(16767428).torus(0.139, 0.213, -0.045, 0.075, 0.026, { rot: [96, 56, 0] }).col(IN).ell(0.143, 0.2125, -0.042, 0.07, 0.02, 0.07, { rot: [96, 56, 0] });
        m.on("glow").col(LT2, 1).ball(0.152, 0.212, -0.036, 0.042);
        m.on("head").k(0.02).col(SK4).ball(0, 0.285, 0.09, 0.12).k(0.012).col(HR).cap(0, 0.395, 0.1, 0.035, 0.44, 0.12, 0.03, 0.016).ball(0, 0.395, 0.09, 0.04);
        eyes(m, 0.045, 0.295, 0.192, 0.032);
        cheek(m, 0.083, 0.258, 0.17, 0.02);
        mouth(m, 0.252, 0.2, 0.016);
        m.on("armL").k(0.02).col(CL).cap(0.085, 0.17, 0.07, 0.13, 0.12, 0.11, 0.032, 0.028, M).col(SK4).ball(0.135, 0.105, 0.115, 0.028, M);
        m.on("shell").col(ST).torus(4e-3, 0.325, -0.145, 0.138, 0.024, { paint: true, rot: [6, 0, -5] }).torus(0.018, 0.42, -0.165, 0.09, 0.022, { paint: true, rot: [6, 0, -5] }).torus(0.028, 0.478, -0.185, 0.045, 0.02, P).torus(0, 0.2, -0.14, 0.172, 0.02, { paint: true, rot: [16, 0, 12] });
        top(m);
      }, (t, s) => {
        const A7 = base(t, s), { c, p } = A7, k = S(A7.ph) * A7.mv;
        return {
          root: A7.root,
          body: { r: [0.03 + c * 0.2, S(t * 0.8) * 0.08, S(t * 1.2) * 0.04] },
          head: { p: [0, -c * 0.04 + p * 0.02, -c * 0.02], r: [c * 0.25 - p * 0.2 + S(t * 1.5) * 0.04, S(t * 0.6) * 0.2 * (1 - c), S(t * 1.2 + 1) * 0.06] },
          shell: { r: [S(t * 1.2 - 0.6) * 0.03 - p * 0.08, 0, S(t * 0.8 - 0.5) * 0.03] },
          glow: { s: 1 + S(t * 3) * 0.07 - c * 0.25 + p * 0.9 },
          armL: { r: [-p * 2.4 + k * 0.6, 0, p * 0.5 + S(t * 1.2) * 0.05] },
          armR: { r: [-p * 2.4 - k * 0.6, 0, -p * 0.5 - S(t * 1.2) * 0.05] },
          legL: { r: [-k * 0.7, 0, 0] },
          legR: { r: [k * 0.7, 0, 0] }
        };
      });
      model("t_shizuku", { res: 44, h: 0.52, fly: 0.35, star: 1 }, (m) => {
        const WA = 8377330, WB = 13169147, LF3 = 6732140, LF22 = 11066490, LT2 = 16774072;
        m.bone("body", [0, 0.16, 0]).bone("leaf", [0, 0.38, 0], "body").bone("glow", [0.29, 0.36, 0.025], "leaf").boneLR("arm", [0.14, 0.17, 0.04], "body");
        m.on("body").k(0.09).col(WA).ball(0, 0.165, 0, 0.165).cone(0, 0.34, 0, 0.1, 0.03, 0.07, 0.02).k(0.03).ball(0.06, 0.03, 0.03, 0.036, M);
        m.on("armL").k(0.02).cap(0.15, 0.17, 0.04, 0.2, 0.13, 0.07, 0.03, 0.025, M);
        eyes(m, 0.056, 0.215, 0.14, 0.035);
        mouth(m, 0.172, 0.163, 0.017, 4163256);
        m.on("leaf").k(0.03).col(LF3).ell(0, 0.4, -5e-3, 0.16, 0.036, 0.125, { rot: [-10, 0, 8] });
        flat(m, [0.04, 0.405, 0], [0.27, 0.372, 0.02], 0.07, 0.028, [0, 1, 0]);
        m.k(0.01).col(LF22).cap(-0.02, 0.42, -0.01, -0.05, 0.5, -0.03, 0.024, 0.017);
        m.on("glow").k(0).col(LT2, 1).ball(0.29, 0.355, 0.025, 0.032);
        m.on("body").col(WB).ell(0, 0.12, 0.12, 0.1, 0.08, 0.09, P).col(16774863, 0.45).ell(0, 0.12, 0.13, 0.07, 0.058, 0.08, P).col(LT2, 1).ell(0, 0.12, 0.14, 0.04, 0.034, 0.07, P);
        cheek(m, 0.11, 0.175, 0.1, 0.022, 10938111);
        m.on("leaf").col(LF22).cap(-0.13, 0.43, 0, 0.26, 0.388, 0.02, 0.016, P);
        top(m);
      }, (t, s) => {
        const A7 = base(t, s, { fly: 1 }), { c, p } = A7, j = S(t * 3.1) * 0.035;
        return {
          root: A7.root,
          body: { s: [1 + j + c * 0.1, 1 - j, 1 + j + c * 0.1], r: [S(t * 1.1) * 0.05 - p * 0.1, S(t * 0.7) * 0.15, S(t * 1.4) * 0.06] },
          leaf: { r: [S(t * 1.6) * 0.08 - p * 0.3 + c * 0.15, 0, S(t * 2.1) * 0.07 + c * 0.1] },
          glow: { s: 1 + S(t * 4) * 0.12 - c * 0.3 + p * 1.6 },
          armL: { r: [0, 0, S(t * 2.2) * 0.2 + p * 1.2 - c * 0.3] },
          armR: { r: [0, 0, -S(t * 2.2 + 0.5) * 0.2 - p * 1.2 + c * 0.3] }
        };
      });
      model("t_mayu", { res: 44, h: 0.53, fly: 0.42, star: 1 }, (m) => {
        const CO = 16512748, TH = 13884398, FC = 15980204, FL = 16775922, AN = 13209438, WG = 16770764, SP = 16749632;
        m.bone("body", [0, 0.2, 0]).bone("head", [0, 0.3, 0.05], "body").boneLR("wing", [0.13, 0.27, -0.09], "body").boneLR("ant", [0.05, 0.44, 0.07], "head");
        m.on("body").k(0.05).col(CO).ell(0, 0.2, -0.01, 0.16, 0.2, 0.155);
        const w0 = m.prims.length;
        m.on("wingL").k(0.02).col(WG);
        flat(m, [0.12, 0.27, -0.09], [0.31, 0.36, -0.14], 0.095, 0.022, [0, 0.2, 1], M);
        flat(m, [0.12, 0.24, -0.09], [0.27, 0.16, -0.14], 0.062, 0.022, [0, 0.2, 1], M);
        const w1 = m.prims.length;
        m.on("body").k(0.04).col(FL);
        for (let i = 0; i < 8; i++) {
          const a = i * 0.7854 + 0.39;
          m.ball(C(a) * 0.115, 0.3 + S(a) * 0.092, 0.04 - S(a) * 0.069, 0.05);
        }
        m.on("head").k(0.02).col(FC).ball(0, 0.335, 0.075, 0.11).k(0.03).col(FL).ball(0, 0.44, 0.05, 0.045).ball(0.05, 0.43, 0.04, 0.038, M);
        eyes(m, 0.045, 0.345, 0.165, 0.033);
        mouth(m, 0.303, 0.178, 0.016, 10115658);
        m.on("antL").k(0.01).col(AN);
        flat(m, [0.05, 0.44, 0.07], [0.15, 0.515, 0.03], 0.036, 0.02, [0, 0, 1], M);
        m.on("body").col(TH).box(0, 0.1, -0.01, 0.17, 0.013, 0.17, 0, { paint: true, rot: [0, 0, 18] }).box(0, 0.15, -0.01, 0.17, 0.013, 0.17, 0, { paint: true, rot: [8, 0, -15] }).box(0, 0.2, -0.01, 0.17, 0.013, 0.17, 0, { paint: true, rot: [0, 0, 16] });
        keep(m, w0, w1, 0.012);
        m.col(SP, 0.9).ball(0.235, 0.33, -0.125, 0.045, PM);
        cheek(m, 0.078, 0.308, 0.15, 0.02);
        top(m);
      }, (t, s) => {
        const A7 = base(t, s, { fly: 1, ba: 0.04 }), { c, p } = A7, f = S(t * 9) * 0.5 + S(t * 13) * 0.2, sp = 0.25 + f * 0.35 + p * 0.6 - c * 0.5;
        return {
          root: A7.root,
          body: { r: [S(t * 1.2) * 0.06 + c * 0.15 - p * 0.15, S(t * 0.8) * 0.14, S(t * 1.5) * 0.05] },
          head: { p: [0, -c * 0.05 + p * 0.02, -c * 0.04], r: [S(t * 1.7) * 0.05 + c * 0.2, S(t * 0.6) * 0.2 * (1 - c), S(t * 1.1) * 0.08] },
          wingL: { r: [0, -sp * 0.6, sp], s: 1 + p * 0.25 },
          wingR: { r: [0, sp * 0.6, -sp], s: 1 + p * 0.25 },
          antL: { r: [S(t * 2.7) * 0.12 - c * 0.4, 0, S(t * 2.1) * 0.12] },
          antR: { r: [S(t * 2.7 + 1) * 0.12 - c * 0.4, 0, -S(t * 2.1 + 0.8) * 0.12] }
        };
      });
      model("t_kaze", { res: 44, h: 0.54, fly: 0.28, star: 1 }, (m) => {
        const RD3 = 15292222, CR2 = 16773588, WD5 = 12157520, LT2 = 16767082, Y = 0.285;
        m.bone("stick", [0, Y, -0.1]).bone("hub", [0, Y, 0.06], "stick").bone("wheel", [0, Y, 0], "stick");
        m.on("stick").k(0.02).col(WD5).cap(0, Y, -0.1, 0, 0.05, -0.1, 0.024, 0.022).cap(0, 0.05, -0.1, 0.04, 0.014, -0.1, 0.022, 0.019).k(0).cap(0, Y, -0.1, 0, Y, 0, 0.022);
        m.on("hub").k(0.02).col(CR2).ball(0, Y, 0.07, 0.085);
        eyes(m, 0.036, Y + 0.01, 0.136, 0.031);
        cheek(m, 0.06, Y - 0.026, 0.118, 0.017);
        mouth(m, Y - 0.034, 0.145, 0.014);
        m.on("wheel").k(0.02).col(WD5).torus(0, Y, 0, 0.125, 0.02, { rot: [90, 0, 0] });
        for (let i = 0; i < 4; i++) {
          const a = i * 1.5708 + 0.6, at = (q, r, z = 0) => [C(q) * r, Y + S(q) * r, z], B0 = at(a + 0.36, 0.232);
          m.k(0.02).col(i % 2 ? CR2 : RD3);
          flat(m, at(a, 0.115), at(a + 0.32, 0.25), 0.082, 0.022, [0, 0, 1]);
          m.col(i % 2 ? 15906930 : 11021862);
          flat(m, at(a - 0.34, 0.13, 0.016), at(a + 0.02, 0.235, 0.016), 0.034, 0.022, [0, 0, 1]);
          m.k(0).col(LT2, 1).ball(B0[0], B0[1], 0.012, 0.028);
        }
        top(m);
      }, (t, s) => {
        const A7 = base(t, s, { fly: 1 }), { c, p } = A7, ang = t * 2.6 + t % 12.566 * c * 4 + p * 12.566;
        return { root: A7.root, stick: { r: [S(t * 1.1) * 0.05 - c * 0.2 + p * 0.15, S(t * 0.7) * 0.12, S(t * 1.3) * 0.08] }, hub: { r: [S(t * 1.7) * 0.04, S(t * 0.9) * 0.1, 0], s: 1 + p * 0.1 - c * 0.05 }, wheel: { r: [0, 0, ang], s: 1 + p * 0.14 - c * 0.06 } };
      });
      model("t_andon", { res: 38, h: 0.68, star: 2 }, (m) => {
        const OR2 = 15901788, CR2 = 16774108, BR3 = 5913142, RD3 = 14239791, LT2 = 16769696, FR2 = 4861740;
        m.bone("body", [0, 0.12, -0.02]).bone("head", [0, 0.29, 0.03], "body").boneLR("ear", [0.09, 0.5, 0.02], "head").bone("tail1", [0, 0.1, -0.14], "body").bone("tail2", [-0.3, 0.26, -0.2], "tail1").bone("lamp", [-0.3, 0.6, 0.03], "tail2").bone("glow", [-0.3, 0.44, 0.06], "lamp");
        m.on("body").k(0.04).col(OR2).ell(0, 0.17, -0.02, 0.12, 0.145, 0.13).ball(0.1, 0.08, -0.04, 0.075, M).k(0.02).col(CR2).ell(0, 0.16, 0.065, 0.075, 0.1, 0.07);
        m.col(OR2).cap(0.055, 0.2, 0.09, 0.06, 0.05, 0.12, 0.04, 0.036, M).col(BR3).ball(0.06, 0.032, 0.125, 0.04, M).ell(0.115, 0.028, 0.05, 0.04, 0.028, 0.06, M);
        m.k(0).col(RD3).torus(0, 0.285, 0.03, 0.1, 0.03, { rot: [12, 0, 0] }).cap(0.07, 0.27, 0.1, 0.1, 0.2, 0.12, 0.028, 0.02);
        m.on("head").k(0.03).col(OR2).ball(0, 0.41, 0.05, 0.15).k(0.02).col(CR2).ell(0, 0.365, 0.15, 0.08, 0.058, 0.075);
        spike(m, [0.11, 0.37, 0.06], [0.2, 0.345, 0.04], 0.06, M);
        m.k(0).col(BR3).ball(0, 0.385, 0.223, 0.023);
        eyes(m, 0.066, 0.43, 0.172, 0.036);
        cheek(m, 0.108, 0.385, 0.14, 0.02);
        m.on("earL").k(0.02).col(OR2);
        spike(m, [0.085, 0.5, 0.02], [0.12, 0.66, 0], 0.066, M);
        m.col(CR2);
        spike(m, [0.088, 0.51, 0.048], [0.114, 0.62, 0.022], 0.04, M);
        m.on("tail1").k(0.04).col(OR2).cap(0, 0.1, -0.14, -0.16, 0.12, -0.22, 0.05, 0.068).cap(-0.16, 0.12, -0.22, -0.3, 0.26, -0.2, 0.068, 0.074);
        m.on("tail2").cap(-0.3, 0.26, -0.2, -0.35, 0.46, -0.12, 0.074, 0.064).col(CR2).cap(-0.35, 0.46, -0.12, -0.3, 0.6, 0.02, 0.064, 0.036);
        m.on("lamp").k(0).col(FR2).cap(-0.3, 0.6, 0.03, -0.3, 0.52, 0.06, 0.019).box(-0.3, 0.512, 0.06, 0.062, 0.012, 0.062, 6e-3).box(-0.3, 0.37, 0.06, 0.062, 0.012, 0.062, 6e-3);
        for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.cap(-0.3 + x * 0.048, 0.5, 0.06 + z * 0.048, -0.3 + x * 0.048, 0.38, 0.06 + z * 0.048, 0.02);
        m.on("glow").col(LT2, 0.9).box(-0.3, 0.44, 0.06, 0.046, 0.06, 0.046, 0.012);
        m.on("earL").col(BR3).ball(0.12, 0.655, 0, 0.042, PM);
        top(m);
      }, (t, s) => {
        const A7 = base(t, s), { c, p } = A7, sw = S(t * 1.4), tw = Math.max(0, S(t * 0.37) - 0.9) * 3;
        return {
          root: A7.root,
          body: { r: [c * 0.12 - p * 0.1, S(t * 0.6) * 0.05, 0], s: [1, 1 + A7.br * 0.015, 1] },
          head: { r: [S(t * 0.9) * 0.05 + c * 0.2 - p * 0.25, S(t * 0.5) * 0.2 * (1 - c), S(t * 0.7) * 0.1 + p * 0.1] },
          earL: { r: [0, 0, S(t * 2.3) * 0.05 - c * 0.4 + tw] },
          earR: { r: [0, 0, -S(t * 2.3 + 1) * 0.05 + c * 0.4] },
          tail1: { r: [0, sw * 0.1 + p * 0.2, sw * 0.06] },
          tail2: { r: [S(t * 1.4 - 0.7) * 0.06 - p * 0.25 + c * 0.15, 0, S(t * 1.4 - 0.7) * 0.12] },
          lamp: { r: [S(t * 1.9) * 0.14 + p * S(t * 16) * 0.3, 0, S(t * 1.6 + 1) * 0.2 - S(t * 1.4 - 0.7) * 0.12] },
          glow: { s: 1 + S(t * 7) * 0.02 - c * 0.1 + p * 0.55 }
        };
      });
      model("t_usagi", { res: 48, h: 0.69, star: 2 }, (m) => {
        const WH5 = 16774884, PK = 16758704, LT2 = 16771216, WD5 = 13672554, WD22 = 9068348, EY = 9055292;
        m.bone("body", [0, 0.1, 0]).bone("head", [0, 0.28, 0.02], "body").boneLR("ear", [0.055, 0.5, 0], "head").bone("armR", [-0.11, 0.24, 0.04], "body").bone("armL", [0.11, 0.24, 0.04], "body").boneLR("foot", [0.07, 0.04, 0.03]);
        m.on("footL").k(0.02).col(WH5).ell(0.07, 0.032, 0.06, 0.055, 0.034, 0.09, M);
        m.on("body").k(0.04).col(WH5).ell(0, 0.17, 0, 0.13, 0.15, 0.12).ball(0, 0.11, -0.125, 0.05);
        m.on("head").k(0.03).ball(0, 0.385, 0.03, 0.15).ell(0, 0.345, 0.13, 0.07, 0.05, 0.06);
        eyes(m, 0.07, 0.405, 0.15, 0.036, { c: EY });
        m.on("earL").k(0.03).col(WH5).cap(0.055, 0.5, 0, 0.085, 0.62, -0.02, 0.045, 0.042, M).k(0.02).col(LT2, 0.75).cap(0.085, 0.62, -0.02, 0.092, 0.655, -0.025, 0.04, 0.03, M);
        m.on("armL").k(0.02).col(WH5).cap(0.11, 0.24, 0.04, 0.16, 0.16, 0.09, 0.04, 0.034);
        m.on("armR").cap(-0.11, 0.24, 0.04, -0.17, 0.19, 0.11, 0.04, 0.034).k(0).col(WD22).cap(-0.18, 0.1, 0.13, -0.235, 0.44, 0.15, 0.02, 0.02).col(WD5).cyl(-0.235, 0.46, 0.15, 0.05, 0.078, 0.014, { rot: [0, 0, 90] });
        m.col(WD22).cyl(-0.235, 0.46, 0.15, 0.054, 0.012, 4e-3, { paint: true, rot: [0, 0, 90] });
        m.on("earL").col(PK).ell(0.07, 0.56, 0.035, 0.02, 0.05, 0.03, PM);
        m.on("head").col(PK).ell(0, 0.365, 0.188, 0.02, 0.014, 0.03, P);
        cheek(m, 0.108, 0.36, 0.12, 0.022);
        top(m);
      }, (t, s) => {
        const A7 = base(t, s), { c, p } = A7, k = S(A7.ph) * A7.mv, tw = Math.max(0, S(t * 0.41) - 0.93) * 8;
        return {
          root: A7.root,
          body: { r: [0.02 - c * 0.12 + p * 0.22, S(t * 0.7) * 0.06, 0], s: [1, 1 + A7.br * 0.015, 1] },
          head: { r: [S(t * 1.1) * 0.04 - c * 0.15 + p * 0.15, S(t * 0.5) * 0.18 * (1 - c), S(t * 0.8) * 0.08] },
          earL: { r: [S(t * 1.6) * 0.05 - p * 0.3 + c * 0.15, 0, 0.06 + S(t * 1.3) * 0.05 + tw * 0.3] },
          earR: { r: [S(t * 1.6 + 1) * 0.05 - p * 0.3 + c * 0.15, 0, -0.06 - S(t * 1.3 + 0.7) * 0.05] },
          armR: { r: [S(t * 1.2) * 0.04 - c * 0.9 + p * 1, 0, -c * 0.1] },
          armL: { r: [k * 0.5 - c * 0.5 + p * 0.5, 0, 0.05] },
          footL: { r: [-k * 0.6, 0, 0] },
          footR: { r: [k * 0.6, 0, 0] }
        };
      });
      model("t_kame", { res: 46, h: 0.67, star: 2 }, (m) => {
        const SH = 4168338, SH2 = 8377538, RM = 15914634, SK4 = 15134900, WH5 = 16512746, RD3 = 14239791, DK3 = 4542570, LT2 = 16765802;
        m.bone("body", [0, 0.14, 0]).bone("head", [0, 0.15, 0.17], "body").boneLR("fl", [0.14, 0.1, 0.12], "body").boneLR("bl", [0.14, 0.1, -0.15], "body").bone("tail", [0, 0.1, -0.24], "body").bone("glow", [0, 0.578, -0.02], "body");
        m.on("flL").k(0.02).col(SK4).cap(0.15, 0.1, 0.13, 0.2, 0.04, 0.17, 0.052, 0.05, M);
        m.on("blL").cap(0.15, 0.1, -0.15, 0.2, 0.04, -0.19, 0.052, 0.05, M);
        m.on("tail");
        spike(m, [0, 0.1, -0.22], [0, 0.06, -0.33], 0.042);
        m.on("body").k(0.02).col(RM).ell(0, 0.115, -0.02, 0.225, 0.06, 0.245).col(SH).ell(0, 0.165, -0.02, 0.2, 0.135, 0.22);
        m.on("head").k(0.03).col(SK4).cap(0, 0.14, 0.15, 0, 0.2, 0.27, 0.065, 0.07).ball(0, 0.215, 0.29, 0.1);
        eyes(m, 0.05, 0.24, 0.36, 0.032);
        cheek(m, 0.075, 0.2, 0.34, 0.018, 16760970);
        mouth(m, 0.19, 0.38, 0.016, 9075274);
        m.on("body").k(0).col(RM).cyl(0, 0.305, -0.02, 0.075, 0.018, 0.01).col(WH5).cone(0, 0.415, -0.02, 0.058, 0.042, 0.115, 0.012).col(RD3).cyl(0, 0.4, -0.02, 0.056, 0.028, 6e-3).col(DK3).cyl(0, 0.535, -0.02, 0.062, 0.012, 6e-3).col(RD3).cone(0, 0.636, -0.02, 0.064, 6e-3, 0.03, 6e-3);
        m.on("glow").col(LT2, 1).cyl(0, 0.578, -0.02, 0.04, 0.032, 0.012);
        m.on("body").col(SH2);
        for (let i = 0; i < 6; i++) {
          const a = i * 1.0472 + 0.52;
          m.ball(S(a) * 0.132, 0.266, -0.02 + C(a) * 0.145, 0.052, P);
        }
        top(m);
      }, (t, s) => {
        const A7 = base(t, s, { jump: 0.06 }), { c, p } = A7, k = S(A7.ph) * A7.mv;
        return {
          root: A7.root,
          body: { r: [S(t * 0.8) * 0.015 - p * 0.1, 0, S(t * 0.6) * 0.02 + k * 0.05], s: [1, 1 + A7.br * 0.012, 1] },
          head: { p: [0, -c * 0.03 + p * 0.05, -c * 0.1 + p * 0.04], r: [S(t * 0.7) * 0.06 - p * 0.3 + c * 0.1, S(t * 0.45) * 0.3 * (1 - c), S(t * 0.6) * 0.06] },
          flL: { r: [k * 0.6, 0, 0], p: [-c * 0.03, 0, -c * 0.03] },
          flR: { r: [-k * 0.6, 0, 0], p: [c * 0.03, 0, -c * 0.03] },
          blL: { r: [-k * 0.6, 0, 0], p: [-c * 0.03, 0, c * 0.03] },
          blR: { r: [k * 0.6, 0, 0], p: [c * 0.03, 0, c * 0.03] },
          tail: { r: [0, S(t * 2.2) * 0.3, 0] },
          glow: { s: 1 + S(t * 2.4) * 0.05 - c * 0.15 + p * 0.8 }
        };
      });
      model("t_suzu", { res: 50, h: 0.69, fly: 0.4, star: 2 }, (m) => {
        const GL = 13037812, GL2 = 7320796, RD3 = 14700604, LT2 = 16771488, PA = 16774364, NV = 4017290;
        m.bone("bell", [0, 0.5, 0]).bone("clap", [0, 0.42, 0], "bell").bone("glow", [0, 0.29, 0], "clap").bone("tan", [0, 0.24, 0], "clap");
        m.on("bell").k(0).col(GL, 0.1).ell(0, 0.5, 0, 0.17, 0.155, 0.17).col(GL2).box(0, 0.2, 0, 0.3, 0.21, 0.3, 0, { sub: true });
        m.k(0.01).col(RD3).ball(0, 0.66, 0, 0.028).k(0).col(15400191, 0.15).torus(0, 0.412, 0, 0.138, 0.022);
        eyes(m, 0.058, 0.52, 0.147, 0.034);
        mouth(m, 0.47, 0.163, 0.016);
        m.on("clap").col(NV).cap(0, 0.42, 0, 0, 0.33, 0, 0.014);
        m.on("glow").col(LT2, 1).ball(0, 0.29, 0, 0.045);
        m.on("tan").col(NV).cap(0, 0.25, 0, 0, 0.175, 0, 0.014).col(PA).box(0, 0.09, 0, 0.052, 0.088, 0.016, 8e-3);
        m.col(RD3).box(0, 0.158, 0, 0.06, 0.014, 0.03, 0, P).col(GL2).ball(0, 0.08, 0, 0.024, P).ball(0.02, 0.045, 0, 0.018, P);
        m.on("bell").col(GL2).box(0, 0.448, 0, 0.3, 0.012, 0.3, 0, P).col(RD3);
        for (const a of [1.75, -1.75, 2.6, -2.6, 3.14]) m.ball(S(a) * 0.158, 0.53, C(a) * 0.158, 0.028, P);
        cheek(m, 0.1, 0.478, 0.12, 0.022);
        top(m);
      }, (t, s) => {
        const A7 = base(t, s, { fly: 1 }), { c, p } = A7, sw = S(t * 1.5), ring5 = p * S(t * 38);
        return {
          root: A7.root,
          bell: { r: [sw * 0.05 + c * 0.2, S(t * 0.6) * 0.15, S(t * 1.1) * 0.08 + ring5 * 0.14] },
          clap: { r: [-sw * 0.12 - c * 0.3 + ring5 * 0.1, 0, -S(t * 1.1) * 0.16 - ring5 * 0.5] },
          glow: { s: 1 + S(t * 3.3) * 0.06 - c * 0.2 + p * 0.9 },
          tan: { r: [S(t * 1.5 - 0.9) * 0.22 + c * 0.3, S(t * 0.8) * 0.5, S(t * 1.1 - 0.8) * 0.25 - ring5 * 0.3] }
        };
      });
      model("t_ryu", { res: 54, h: 0.95, fly: 0.2, star: 3 }, (m) => {
        const BL = 4347048, BL2 = 3095684, BE = 16510155, YE = 16770442, LT2 = 16773288;
        m.bone("chest", [0.03, 0.5, -0.02]).bone("head", [0, 0.62, 0.05], "chest").bone("star", [0, 0.88, 0], "head").bone("b1", [0.14, 0.39, -0.06], "chest").bone("b2", [-0.08, 0.18, -0.06], "b1").bone("b3", [-0.03, 0.035, -0.22], "b2").boneLR("arm", [0.08, 0.5, 0.03], "chest");
        const pt = [[0, 0.6, 0.04], [0.03, 0.5, -0.02], [0.14, 0.39, -0.06], [0.1, 0.26, -0.1], [-0.08, 0.18, -0.06], [-0.15, 0.08, -0.12], [-0.03, 0.035, -0.22], [0.12, 0.07, -0.3]], rr = [0.075, 0.085, 0.085, 0.08, 0.07, 0.055, 0.042, 0.028], bn = ["chest", "chest", "b1", "b1", "b2", "b2", "b3"];
        m.k(0.03).col(BL);
        for (let i = 0; i < 7; i++) m.on(bn[i]).cap(...pt[i], ...pt[i + 1], rr[i], rr[i + 1]);
        m.k(0.015).col(YE);
        for (const i of [1, 2, 3, 4]) {
          const q = pt[i], r = rr[i];
          m.on(bn[Math.min(i, 6)]);
          spike(m, [q[0], q[1], q[2] - r * 0.7], [q[0], q[1] + 0.04, q[2] - r - 0.075], 0.042);
        }
        m.on("b3").ball(0.14, 0.075, -0.32, 0.046);
        spike(m, [0.14, 0.075, -0.32], [0.25, 0.11, -0.39], 0.04);
        spike(m, [0.14, 0.075, -0.32], [0.22, 0.03, -0.4], 0.032);
        m.on("armL").k(0.02).col(BL).cap(0.08, 0.5, 0.03, 0.15, 0.44, 0.1, 0.034, 0.03, M).col(BE).ball(0.16, 0.43, 0.115, 0.033, M);
        m.on("b2").col(BL).cap(-0.02, 0.17, -0.02, 0.02, 0.1, 0.04, 0.032, 0.028).cap(-0.14, 0.2, -0.03, -0.2, 0.14, 0.03, 0.032, 0.028).col(BE).ball(0.025, 0.09, 0.05, 0.03).ball(-0.205, 0.13, 0.04, 0.03);
        m.on("head").k(0.03).col(BL).ball(0, 0.72, 0.1, 0.14).ell(0, 0.685, 0.2, 0.09, 0.068, 0.085).k(0.02).col(BE).ell(0, 0.652, 0.19, 0.078, 0.045, 0.08);
        eyes(m, 0.075, 0.755, 0.2, 0.044, { w: 16775920 });
        cheek(m, 0.115, 0.695, 0.17, 0.024, 16752544);
        m.k(0.02).col(YE);
        spike(m, [0, 0.8, 0], [0, 0.84, -0.13], 0.06);
        spike(m, [0.07, 0.76, -0.01], [0.1, 0.76, -0.13], 0.05, M);
        m.k(0.012).col(BE).cap(0.06, 0.83, 0.05, 0.1, 0.872, 0, 0.032, 0.026, M);
        m.on("star").k(0).col(LT2, 1);
        for (const q of [1, -1]) m.ell(q * 0.105, 0.892, -5e-3, 0.02, 0.055, 0.02).ell(q * 0.105, 0.892, -5e-3, 0.055, 0.02, 0.02).ball(q * 0.105, 0.892, -5e-3, 0.026);
        for (let i = 0; i < 7; i++) m.col(BE).cap(pt[i][0], pt[i][1], pt[i][2] + rr[i] * 0.55, pt[i + 1][0], pt[i + 1][1], pt[i + 1][2] + rr[i + 1] * 0.55, rr[i] * 0.72, rr[i + 1] * 0.72, P);
        m.col(LT2, 0.9);
        for (let i = 1; i < 7; i++) {
          const q = pt[i], r = rr[i], e = i % 2 ? 1 : -1;
          m.ball(q[0] + e * r * 0.8, q[1] + r * 0.3, q[2] - r * 0.5, 0.024, P);
        }
        m.on("head").col(BL2).ball(0.03, 0.7, 0.282, 0.014, PM).col(LT2, 0.9).ball(0.1, 0.8, 0.01, 0.022, PM);
        top(m);
      }, (t, s) => {
        const A7 = base(t, s, { fly: 1, ba: 0.04, bf: 1.3 }), { c, p } = A7, w = (o) => S(t * 1.8 - o), cu = c * 0.5 - p * 0.35;
        return {
          root: A7.root,
          chest: { r: [0.05 + w(0) * 0.05 - p * 0.15, w(0.3) * 0.1, w(0) * 0.06 - cu * 0.2] },
          head: { r: [S(t * 1.1) * 0.05 + c * 0.25 - p * 0.3, S(t * 0.6) * 0.2 * (1 - c), -w(-0.5) * 0.08] },
          b1: { r: [w(0.8) * 0.06, w(1) * 0.12, w(0.8) * 0.1 + cu * 0.5] },
          b2: { r: [w(1.6) * 0.08, w(1.8) * 0.15, w(1.6) * 0.14 - cu * 0.7] },
          b3: { r: [w(2.4) * 0.1, w(2.6) * 0.3, w(2.4) * 0.2 + cu * 0.6] },
          armL: { r: [w(0.5) * 0.15 - p * 1.6 + c * 0.4, 0, p * 0.6] },
          armR: { r: [w(1.1) * 0.15 - p * 1.6 + c * 0.4, 0, -p * 0.6] },
          star: { s: 1 + S(t * 4.1) * 0.08 - c * 0.2 + p * 1 }
        };
      });
      model("t_kujira", { res: 47, h: 0.78, fly: 0.45, star: 3 }, (m) => {
        const BK = 5995472, BK2 = 4151464, BE = 16511970, GR2 = 7125610, GR22 = 10935416, DK3 = 4869994, LT2 = 16766570;
        m.bone("body", [0, 0.24, 0]).bone("tail", [0, 0.26, -0.14], "body").bone("fluke", [0, 0.31, -0.33], "tail").boneLR("fin", [0.2, 0.16, 0.08], "body").bone("glow", [0.02, 0.705, -0.03], "body");
        m.on("body").k(0.03).col(BE).ell(0, 0.16, 0.1, 0.215, 0.14, 0.255).col(BK).ell(0, 0.24, 0.08, 0.24, 0.21, 0.27);
        m.on("tail").k(0.08).cap(0, 0.25, -0.1, 0, 0.31, -0.33, 0.16, 0.065);
        m.on("fluke").k(0.04);
        flat(m, [0, 0.31, -0.32], [0.15, 0.37, -0.43], 0.07, 0.026, [0, 1, 0.3], M);
        m.on("finL").k(0.04);
        flat(m, [0.19, 0.17, 0.1], [0.36, 0.07, 0], 0.075, 0.028, [0.4, 1, 0.2], M);
        eyes(m, 0.15, 0.265, 0.275, 0.048, { turn: 32, w: 16775920 });
        m.on("body").k(0.03).col(GR2).ell(0, 0.435, 0.02, 0.13, 0.04, 0.14).k(0.012).col(GR22);
        spike(m, [-0.07, 0.46, 0.07], [-0.095, 0.55, 0.08], 0.03);
        spike(m, [-0.04, 0.465, 0.1], [-0.02, 0.54, 0.12], 0.026);
        spike(m, [0.08, 0.46, 0.08], [0.1, 0.53, 0.1], 0.026);
        m.k(0).col(16770798).ball(-0.07, 0.49, -0.06, 0.026);
        m.col(DK3).cap(0.02, 0.46, -0.03, 0.02, 0.66, -0.03, 0.021, 0.019).cone(0.02, 0.762, -0.03, 0.058, 8e-3, 0.022, 6e-3);
        m.on("glow").col(LT2, 1).ball(0.02, 0.705, -0.03, 0.045);
        m.on("body").col(BK2);
        for (let i = -3; i < 3; i++) {
          const f = (a) => [S(a) * 0.233, 0.193 + a * a * 0.03, 0.08 + C(a) * 0.262];
          m.cap(...f(i * 0.34), ...f((i + 1) * 0.34), 0.015, P);
        }
        cheek(m, 0.2, 0.2, 0.22, 0.03);
        m.col(14674175, 0.7);
        for (const [x, y, z] of [[0.144, 0.37, 0.215], [-0.132, 0.398, -0.02], [0.18, 0.345, -0.036], [-0.173, 0.335, 0.223]]) m.ball(x, y, z, 0.022, P);
        top(m);
      }, (t, s) => {
        const A7 = base(t, s, { fly: 1, ba: 0.045, bf: 1.2 }), { c, p } = A7, w = t * 1.9;
        return {
          root: A7.root,
          body: { r: [S(w * 0.5) * 0.06 + c * 0.3 - p * 0.45, S(t * 0.5) * 0.15, S(t * 0.8) * 0.05] },
          tail: { r: [S(w) * 0.18 - c * 0.4 + p * 0.7, 0, 0] },
          fluke: { r: [S(w - 0.9) * 0.35 + p * 0.5, 0, 0] },
          finL: { r: [0, 0, S(w + 0.5) * 0.25 + p * 0.6 - c * 0.3] },
          finR: { r: [0, 0, -S(w + 0.5) * 0.25 - p * 0.6 + c * 0.3] },
          glow: { s: 1 + S(t * 3.1) * 0.06 - c * 0.2 + p * 0.9 }
        };
      });
      model("t_akatsuki", { res: 50, h: 0.9, star: 3 }, (m) => {
        const YL = 16771750, YL2 = 16774870, OR2 = 16091708, VI = 6967992, MG = 15096454, OG = 16751178, GD2 = 16769146, B2 = [0, 0.22, -0.13];
        m.bone("body", [0, 0.16, 0]).bone("head", [0, 0.32, 0.03], "body").bone("crest", [0, 0.54, 0.02], "head").boneLR("wing", [0.13, 0.26, 0], "body").bone("tc", B2, "body").bone("tc2", [0, 0.58, -0.27], "tc").bone("tl", B2, "body").bone("tl2", [0.155, 0.58, -0.27], "tl").bone("tr", B2, "body").bone("tr2", [-0.155, 0.58, -0.27], "tr");
        m.on("root").k(0.02).col(OR2).cap(0.05, 0.08, 0.02, 0.05, 0.02, 0.03, 0.024, 0.022, M).ell(0.05, 0.014, 0.055, 0.04, 0.016, 0.05, M);
        m.on("body").k(0.04).col(YL).ell(0, 0.2, 0, 0.15, 0.155, 0.15).k(0.02).col(YL2).ell(0, 0.19, 0.07, 0.1, 0.11, 0.09).k(0.03).col(VI).ball(0, 0.22, -0.13, 0.06);
        m.on("head").k(0.03).col(YL).ball(0, 0.42, 0.04, 0.135).k(0.01).col(OR2);
        spike(m, [0, 0.4, 0.15], [0, 0.385, 0.24], 0.042);
        eyes(m, 0.065, 0.445, 0.146, 0.036);
        cheek(m, 0.1, 0.395, 0.12, 0.022, 16752528);
        m.on("crest").k(0.02).col(MG);
        spike(m, [0, 0.54, 0.03], [0, 0.65, -0.04], 0.036);
        m.col(OG);
        spike(m, [0.03, 0.535, 0.02], [0.075, 0.61, -0.03], 0.03, M);
        m.on("wingL").k(0.03).col(16767128);
        flat(m, [0.12, 0.27, 0], [0.2, 0.13, -0.04], 0.075, 0.03, [1, 0.2, 0], M);
        for (let i = -2; i <= 2; i++) {
          const a = i * 0.42, q = (x, y, z) => [B2[0] + S(a) * x, B2[1] + y, B2[2] + z], Q = [q(0, 0, 0), q(0.12, 0.15, -0.08), q(0.27, 0.36, -0.14), q(0.4, 0.6 - Math.abs(i) * 0.045, -0.13)], b = i ? i > 0 ? "tl" : "tr" : "tc", up = [0, -0.25, 1];
          const H = Q[2].map((v, j) => (v + Q[3][j]) / 2);
          m.on(b).k(0.03).col(VI);
          flat(m, Q[0], Q[1], 0.04, 0.024, up);
          m.col(9068502, 0.08);
          flat(m, Q[1], Q[2], 0.05, 0.024, up);
          m.on(b + "2").col(MG, 0.2);
          flat(m, [Q[2][0], Q[2][1] - 0.03, Q[2][2]], H, 0.056, 0.024, up);
          m.col(OG, 0.4);
          flat(m, [H[0], H[1] - 0.03, H[2]], Q[3], 0.06, 0.024, up);
          m.col(GD2, 0.7);
          flat(m, [Q[3][0], Q[3][1] - 0.045, Q[3][2]], [Q[3][0] * 1.05, Q[3][1] + 0.07, Q[3][2]], 0.056, 0.026, up);
        }
        m.on("wingL").col(OG).ball(0.2, 0.13, -0.04, 0.05, PM);
        top(m);
      }, (t, s) => {
        const A7 = base(t, s), { c, p } = A7, sw = (o) => S(t * 1.5 - o), pk = Math.max(0, S(t * 0.53) - 0.9) * 9, wg = S(t * 2.2) * 0.04 + p * 1.1 + A7.mv * Math.abs(S(A7.ph)) * 0.5, fx = -c * 0.45 + p * 0.18, fs = 1 + p * 0.22 - c * 0.1;
        return {
          root: A7.root,
          body: { r: [0.02 + c * 0.22 - p * 0.18, S(t * 0.6) * 0.06, 0], s: [1, 1 + A7.br * 0.02, 1] },
          head: { r: [S(t * 1.2) * 0.04 + c * 0.15 - p * 0.3 + pk * 0.1, S(t * 0.5) * 0.25 * (1 - c), S(t * 0.9) * 0.12] },
          crest: { r: [S(t * 2.1) * 0.08 - p * 0.4 + c * 0.3, 0, S(t * 1.7) * 0.06] },
          wingL: { r: [0, 0, wg] },
          wingR: { r: [0, 0, -wg] },
          tc: { r: [sw(0) * 0.04 + fx, 0, sw(0.2) * 0.03], s: fs },
          tc2: { r: [sw(0.8) * 0.08 - p * 0.1, 0, sw(1) * 0.06] },
          tl: { r: [sw(0.3) * 0.04 + fx, 0, sw(0.4) * 0.04 + c * 0.32 - p * 0.28], s: fs },
          tl2: { r: [sw(1.1) * 0.08 - p * 0.1, 0, sw(1.3) * 0.07] },
          tr: { r: [sw(0.5) * 0.04 + fx, 0, sw(0.6) * 0.04 - c * 0.32 + p * 0.28], s: fs },
          tr2: { r: [sw(1.3) * 0.08 - p * 0.1, 0, sw(1.5) * 0.07] }
        };
      });
    }
  });

  // js/models/props1.js
  var props1_exports = {};
  __export(props1_exports, {
    fit: () => fit,
    houseSpots: () => houseSpots,
    prop: () => prop,
    signIcon: () => signIcon,
    star: () => star
  });
  function fit(m, y0 = 0) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const q of m.prims) {
      if (q.op) continue;
      let e;
      if (y0 !== null && q.t >= 3 && q.t <= 5 && (!q.m || q.m[4] > 0.93)) {
        const u = q.m ? [q.m[3], q.m[4], q.m[5]] : [0, 1, 0], sy = q.sc ? q.sc[1] : 1, b = q.cy - q.bb * sy * u[1];
        if (b < y0 + 0.035 && b > y0 - 0.3) {
          const d = 0.36;
          if (q.t === 5) q.a += (q.a - q.cc) / (2 * q.bb) * d / sy;
          q.bb += d / 2 / sy;
          q.cx -= u[0] * d / 2;
          q.cy -= u[1] * d / 2;
          q.cz -= u[2] * d / 2;
        }
      }
      if (q.t === 2) {
        const r = Math.max(q.r1, q.r2);
        e = [Math.max(Math.abs(q.ax), Math.abs(q.bx)) + r, Math.max(Math.abs(q.ay), Math.abs(q.by)) + r, Math.max(Math.abs(q.az), Math.abs(q.bz)) + r];
      } else {
        const b = q.t === 0 ? [q.a, q.a, q.a] : q.t === 1 || q.t === 3 ? [q.a, q.bb, q.cc] : q.t === 4 ? [q.a, q.bb, q.a] : q.t === 5 ? [Math.max(q.a, q.cc), q.bb, Math.max(q.a, q.cc)] : [q.a + q.bb, q.bb, q.a + q.bb], c = q.sc || [1, 1, 1], M4 = q.m || [1, 0, 0, 0, 1, 0, 0, 0, 1];
        e = [0, 1, 2].map((i) => Math.abs(M4[i]) * b[0] * c[0] + Math.abs(M4[3 + i]) * b[1] * c[1] + Math.abs(M4[6 + i]) * b[2] * c[2]);
        q.m = M4;
        q.ext = -99;
      }
      const s = q.shell + q.k * 0.25, C8 = [q.cx, q.cy, q.cz];
      for (let i = 0; i < 3; i++) {
        lo[i] = Math.min(lo[i], C8[i] - e[i] - s);
        hi[i] = Math.max(hi[i], C8[i] + e[i] + s);
      }
    }
    if (y0 !== null) lo[1] = Math.max(lo[1], y0);
    m.k(0).on("root").ball((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2, -1e3, { sc: [0, 1, 2].map((i) => (hi[i] - lo[i]) / 2) });
    m.prims[m.prims.length - 1].ext = 1;
  }
  function signIcon(m, k, x, y, z, s = 1) {
    m.k(0);
    if (k === "inn") {
      m.col(16766822, 0.5);
      let p = null;
      for (let i = 0; i <= 7; i++) {
        const q = (158 + i * 34) / 57.3, P5 = [x + 0.05 * s + Math.sin(q) * 0.17 * s, y + 0.12 * s + Math.cos(q) * 0.17 * s, z], f = Math.sin((i + 0.35) / 7.7 * Math.PI);
        if (p) m.cap(...p[0], ...P5, p[1], (0.026 + f * 0.062) * s);
        p = [P5, (0.026 + f * 0.062) * s];
      }
      m.col(5930960).box(x + 0.05 * s, y - 0.21 * s, z, 0.2 * s, 0.055 * s, 0.07 * s, 0.02).col(16183524).ell(x - 0.15 * s, y - 0.16 * s, z, 0.075 * s, 0.055 * s, 0.075 * s).col(9067066).box(x - 0.24 * s, y - 0.18 * s, z, 0.032 * s, 0.12 * s, 0.07 * s, 0.01).box(x + 0.25 * s, y - 0.21 * s, z, 0.03 * s, 0.085 * s, 0.07 * s, 0.01);
    } else if (k === "item") m.col(5226670, 0.25).k(0.03 * s).ball(x, y - 0.08 * s, z, 0.17 * s).cap(x, y - 0.05 * s, z, x, y + 0.14 * s, z, 0.07 * s).k(0).col(15269878, 0.4).ball(x - 0.07 * s, y - 0.02 * s, z + 0.13 * s, 0.04 * s).col(14256720).cyl(x, y + 0.2 * s, z, 0.075 * s, 0.05 * s, 0.02 * s);
    else m.col(13128252).cap(x - 0.2 * s, y - 0.2 * s, z, x + 0.2 * s, y + 0.2 * s, z, 0.045 * s).col(12159570).cap(x + 0.2 * s, y - 0.2 * s, z + 0.04, x - 0.2 * s, y + 0.2 * s, z + 0.04, 0.045 * s).col(16762458, 0.5).ball(x + 0.21 * s, y + 0.21 * s, z, 0.065 * s).col(14213866).cone(x - 0.23 * s, y + 0.23 * s, z + 0.04, 0.075 * s, 0.01 * s, 0.09 * s, 0.01, { rot: [0, 0, 45] });
  }
  function star(m, x, y, z, r, t = 0.04, o) {
    for (let i = 0; i < 5; i++) {
      const q = i * 1.2566;
      m.cap(x, y, z, x + Math.sin(q) * r, y + Math.cos(q) * r, z, t * 1.35, t * 0.4, o);
    }
    return m;
  }
  var still, prop, rng, flick, FIRE, FIRE2, WARM, ROOF, WALL, DOORC, PANE, houseDims, houseSpots, HOUSE, hut;
  var init_props1 = __esm({
    "js/models/props1.js"() {
      init_sdf();
      still = () => ({});
      prop = (id, res, build, anim, opt = {}) => model(id, { res, ...opt }, (m, v) => {
        build(m, v);
        fit(m, opt.y0);
      }, anim || still);
      rng = (s) => () => {
        s = (s * 16807 + 11) % 2147483647;
        return s / 2147483647;
      };
      flick = (t, k = 1) => 1 + (Math.sin(t * 11.3) * 0.06 + Math.sin(t * 17.9 + 1.3) * 0.05 + Math.sin(t * 5.1) * 0.05) * k;
      FIRE = 16757575;
      FIRE2 = 16769162;
      WARM = 16764787;
      prop("tree", 25, (m) => {
        m.col(11036735).k(0.04).cap(-0.06, 0.03, 0, 0.03, 0.42, 0, 0.105, 0.075).cap(0.03, 0.42, 0, 0.15, 0.8, 0, 0.075, 0.05).cap(-0.04, 0.05, 0.02, -0.2, 0.02, 0.08, 0.055, 0.03).cap(0, 0.05, 0, 0.14, 0.02, 0.1, 0.055, 0.03);
        m.k(0.055).col(3112802).ball(-0.06, 0.83, 0.05, 0.32).ball(0.36, 0.87, -0.02, 0.26).ball(0.13, 0.82, -0.18, 0.27).col(4694642).ball(-0.2, 1.03, 0.05, 0.24).ball(0.18, 1.1, 0.03, 0.34).ball(0.45, 1.06, 0.04, 0.18).col(7652992).ball(0.02, 1.31, 0.02, 0.21).ball(0.27, 1.33, 0.02, 0.19);
        m.k(0);
        for (const [x, y, z, r, c] of [[-0.31, 1.13, 0.19, 0.09, 7126908], [0.32, 1.12, 0.3, 0.1, 7126908], [0, 0.92, 0.36, 0.09, 4694642], [-0.02, 1.44, 0.14, 0.085, 11133077], [0.2, 1.5, 0.06, 0.08, 11133077], [0.36, 1.4, 0.12, 0.07, 11133077], [0.47, 1.2, 0, 0.08, 9426056], [-0.2, 1.24, -0.08, 0.09, 9426056], [0.12, 1.33, -0.24, 0.09, 9426056], [0.5, 0.94, 0.12, 0.08, 4694642]]) m.ball(x, y, z, r, { c, paint: true });
      }, (t) => ({ root: { r: [0, 0, Math.sin(t * 0.9) * 0.012] } }));
      prop("pine", 26, (m) => {
        m.col(11561023).k(0.03).cap(-0.12, 0.03, 0, 0.02, 0.42, 0, 0.105, 0.078).cap(0.02, 0.42, 0, -0.06, 0.8, 0, 0.078, 0.062).cap(-0.06, 0.8, 0, 0.12, 1.2, 0, 0.062, 0.045).cap(0, 0.5, 0, 0.34, 0.72, 0.06, 0.055, 0.04).cap(-0.06, 0.8, 0, -0.3, 0.95, 0.02, 0.05, 0.035).cap(-0.1, 0.05, 0, -0.26, 0.02, 0.07, 0.055, 0.03);
        m.k(0.03).col(2782053).ell(0.36, 0.77, 0.06, 0.3, 0.12, 0.24).ell(-0.3, 1, 0.02, 0.32, 0.125, 0.26).col(4167034).ell(0.14, 1.27, 0, 0.37, 0.135, 0.3).col(7653016).ell(0.1, 1.38, -0.01, 0.23, 0.09, 0.2).ell(-0.33, 1.09, 0.02, 0.19, 0.06, 0.16).ell(0.38, 0.86, 0.06, 0.18, 0.055, 0.15);
      });
      prop("deadtree", 27, (m) => {
        m.col(12099732).k(0.035).cap(-0.04, 0.03, 0, 0.05, 0.5, 0, 0.12, 0.085).cap(0.05, 0.5, 0, -0.03, 0.9, 0, 0.085, 0.064).cap(-0.03, 0.9, 0, 0.16, 1.3, 0.02, 0.062, 0.034).cap(0.03, 0.62, 0, 0.36, 0.95, 0.05, 0.06, 0.043).cap(0.36, 0.95, 0.05, 0.42, 1.18, 0.02, 0.043, 0.03).cap(-0.02, 0.85, 0, -0.32, 1.06, -0.03, 0.055, 0.038).cap(-0.32, 1.06, -0.03, -0.32, 1.28, 0.02, 0.038, 0.028).cap(-0.04, 0.06, 0, -0.26, 0.02, 0.08, 0.06, 0.035).cap(0, 0.06, 0, 0.22, 0.02, 0.1, 0.06, 0.035);
        m.k(0).col(5720144).ell(0.05, 0.4, 0.085, 0.05, 0.07, 0.035).col(14206650).ball(0.38, 0.98, 0.09, 0.045, { paint: true }).ball(-0.3, 1.1, 0.02, 0.045, { paint: true });
      });
      prop("snowpine", 23, (m) => {
        m.col(9068362).k(0).cyl(0, 0.14, 0, 0.085, 0.15, 0.02);
        for (const [y, r, h, dx] of [[0.42, 0.47, 0.23, 0], [0.77, 0.38, 0.22, 0.02], [1.1, 0.27, 0.2, 0.045]]) {
          m.col(4161656).cone(dx, y, 0, r, r * 0.35, h, 0.04).col(15791869).cone(dx + 0.01, y + 0.085, 0, r * 0.8, r * 0.22, h * 0.84, 0.05);
        }
        m.col(15791869).cone(0.065, 1.38, 0, 0.16, 0.02, 0.17, 0.03);
      });
      prop("bush", 21, (m) => {
        m.k(0.04).col(3507818).ell(-0.2, 0.17, 0, 0.23, 0.2, 0.22).ell(0.21, 0.16, 0.03, 0.24, 0.19, 0.22).col(5616250).ell(0, 0.27, -0.02, 0.25, 0.22, 0.23).k(0).col(8836234).ell(-0.02, 0.46, -0.02, 0.14, 0.06, 0.13, { paint: true }).ell(-0.24, 0.34, 0.04, 0.1, 0.05, 0.1, { paint: true });
        for (const [x, y, z, c] of [[-0.11, 0.4, 0.17, 16754356], [0.18, 0.33, 0.23, 16754356], [-0.3, 0.28, 0.18, 16773344], [0.09, 0.5, -0.03, 16773344], [0.36, 0.28, 0.08, 16754356]]) m.col(c).ball(x, y, z, 0.062);
      });
      prop("rock", 20, (m) => {
        m.k(0.02).col(10261386).box(-0.1, 0.19, -0.02, 0.27, 0.24, 0.25, 0.08, { rot: [8, 26, -10] }).col(11576987).box(0.21, 0.12, 0.1, 0.19, 0.16, 0.18, 0.06, { rot: [-8, -20, 14] }).col(12234916).box(-0.08, 0.38, -0.06, 0.17, 0.1, 0.16, 0.06, { rot: [6, 50, -6] }).k(0).col(8814716).box(-0.31, 0.06, 0.2, 0.1, 0.08, 0.09, 0.035, { rot: [0, 30, 0] }).box(0.08, 0.05, 0.3, 0.08, 0.06, 0.07, 0.03, { rot: [0, 12, 8] }).col(14077376).ell(-0.08, 0.48, -0.05, 0.16, 0.06, 0.15, { paint: true }).ell(0.22, 0.28, 0.1, 0.13, 0.05, 0.12, { paint: true }).col(7647372).ell(-0.33, 0.28, 0.14, 0.1, 0.12, 0.1, { paint: true });
      });
      prop("stump", 23, (m) => {
        m.k(0.03).col(9397064).cone(0, 0.15, 0, 0.27, 0.21, 0.15, 0.03).cap(0.12, 0.06, 0.1, 0.34, 0.02, 0.18, 0.07, 0.035).cap(-0.14, 0.06, 0.08, -0.34, 0.02, 0.1, 0.07, 0.035).cap(0, 0.06, -0.1, 0.05, 0.02, -0.32, 0.07, 0.035);
        m.k(0).col(15123345).cyl(0, 0.292, 0, 0.175, 0.022, 0.01).col(12620906).torus(0, 0.31, 0, 0.1, 0.014).ball(0, 0.305, 0, 0.03).col(7127167).cap(0.2, 0.26, -0.04, 0.25, 0.42, -0.04, 0.025, 0.02).ell(0.3, 0.45, -0.04, 0.08, 0.035, 0.05).ell(0.2, 0.47, -0.02, 0.07, 0.03, 0.045).col(15985114).cap(-0.22, 0.1, 0.16, -0.22, 0.17, 0.17, 0.025).col(14707280).ell(-0.22, 0.2, 0.17, 0.065, 0.04, 0.065);
      });
      prop("flower", 20, (m, v) => {
        const c = v.c ?? 16765034, c2 = v.c2 ?? 16774880;
        m.k(0.01).col(6798205);
        for (const [x, z, a, h, b] of [[-0.04, 0.02, -0.2, 0.1, 0.08], [0.05, 0.03, 0.2, 0.11, 0.1], [0, -0.04, 0.06, 0.14, -0.18], [-0.05, -0.03, -0.16, 0.12, -0.12]]) m.cap(x, 0.015, z, a, h, b, 0.045, 0.02);
        for (const [x, y, z] of [[-0.11, 0.17, 0.07], [0.13, 0.2, 0.05], [0.01, 0.25, -0.09]]) m.col(6798205).cap(x * 0.4, 0.02, z * 0.4, x, y, z, 0.022, 0.018);
        m.k(0);
        [[-0.11, 0.2, 0.07, 0.062], [0.13, 0.23, 0.05, 0.066], [0.01, 0.28, -0.09, 0.07]].forEach(([x, y, z, r], n) => {
          for (let i = 0; i < 5; i++) {
            const q = i * 1.2566 + n;
            m.col(n === 1 ? c2 : c).ball(x + Math.sin(q) * r * 0.85, y, z + Math.cos(q) * r * 0.85, r * 0.62);
          }
          m.col(n === 1 ? c : 15764042).ball(x, y + r * 0.45, z, r * 0.5);
        });
      }, null, { sway: 1 });
      prop("grass", 19, (m) => {
        m.k(8e-3);
        const L = [[-0.09, 0.03, -0.17, 0.17, 0.07], [-0.03, -0.05, -0.06, 0.25, -0.1], [0.04, 0.02, 0.07, 0.23, 0.07], [0.1, -0.03, 0.18, 0.18, -0.03], [0.01, 0.08, -0.03, 0.15, 0.16]];
        L.forEach(([x, z, a, h, b], i) => {
          const p = (f) => [x + (a - x) * f, 0.01 + (h - 0.01) * f, z + (b - z) * f];
          m.col(i % 2 ? 9359496 : 7127426).cap(...p(0), ...p(0.55), 0.046, 0.036).col(i % 2 ? 14876596 : 12776870).cap(...p(0.55), ...p(1), 0.036, 0.02);
        });
      }, null, { sway: 1 });
      prop("reed", 25, (m) => {
        m.k(0.01);
        for (const [x, z, a, h, b] of [[-0.1, 0, -0.18, 0.62, 0.02], [0.03, 0.04, 0.06, 0.8, 0.05], [0.1, -0.05, 0.2, 0.68, -0.06]]) m.col(11852950).cap(x, 0, z, a, h, b, 0.032, 0.028).col(14256724).cap(a, h - 0.02, b, a * 1.06, h + 0.13, b, 0.054, 0.048);
        m.col(10277516);
        for (const [x, z, a, h, b] of [[-0.05, 0.08, -0.24, 0.42, 0.14], [0.08, 0.06, 0.27, 0.45, 0.1], [0, -0.06, 0.04, 0.5, -0.16], [-0.12, -0.04, -0.3, 0.3, -0.05]]) m.cap(x, 0, z, a, h, b, 0.044, 0.02);
      }, null, { sway: 1 });
      prop("lamp_road", 45, (m, v) => {
        const fe = 14730394, br = 16758860, x = 0.02;
        m.col(13945016).k(0.02).cyl(0, 0.05, 0, 0.16, 0.06, 0.03).col(fe).cone(0, 0.17, 0, 0.095, 0.055, 0.09, 0.015).cap(0, 0.2, 0, x, 0.98, 0, 0.05, 0.044).k(0).col(br).torus(8e-3, 0.5, 0, 0.052, 0.022).torus(0.016, 0.92, 0, 0.056, 0.024);
        m.col(fe).cap(-0.15, 0.84, 0, 0.19, 0.85, 0, 0.03).ball(-0.16, 0.84, 0, 0.04).ball(0.2, 0.85, 0, 0.04);
        m.col(12096106).box(x, 1.02, 0, 0.13, 0.028, 0.13, 0.012);
        for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.cap(x + a * 0.1, 1.03, b * 0.1, x + a * 0.12, 1.36, b * 0.12, 0.022);
        if (v.lit) m.col(WARM, 0.95).box(x, 1.19, 0, 0.102, 0.155, 0.102, 0.03).col(16754240, 1).ell(x, 1.16, 0.085, 0.045, 0.085, 0.035);
        else m.col(5525604).box(x, 1.19, 0, 0.102, 0.155, 0.102, 0.03).col(1972774).cap(x, 1.06, 0.1, x, 1.15, 0.1, 0.024, 0.014).col(15788760).cap(x + 0.05, 1.22, 0.1, x + 0.02, 1.3, 0.1, 0.018);
        m.col(13149308).box(x, 1.375, 0, 0.145, 0.022, 0.145, 0.012).cone(x, 1.43, 0, 0.13, 0.05, 0.045, 0.012).col(br).cap(x, 1.46, 0, x, 1.52, 0, 0.032).k(0.01).cap(x, 1.52, 0, x - 0.085, 1.585, 0, 0.032, 0.018).cap(x, 1.52, 0, x + 0.085, 1.585, 0, 0.032, 0.018);
      });
      prop("lamp_brazier", 28, (m, v) => {
        m.bone("fire", [0, 0.6, 0]);
        m.on("root").col(7697018).k(0);
        for (const a of [30, 150, 270]) {
          const q = a / 57.3;
          m.cap(Math.sin(q) * 0.27, 0.02, Math.cos(q) * 0.27, Math.sin(q) * 0.1, 0.5, Math.cos(q) * 0.1, 0.034, 0.028);
        }
        m.col(13212242).torus(0, 0.27, 0, 0.175, 0.018).col(9144462).k(0.01).cone(0, 0.52, 0, 0.12, 0.29, 0.09, 0.03).col(11052200).torus(0, 0.61, 0, 0.27, 0.03);
        if (v.lit) {
          m.k(0.03).on("fire").col(16742965, 0.9).ell(0, 0.68, 0, 0.19, 0.1, 0.19).col(FIRE, 1).cone(0, 0.84, 0, 0.15, 0.01, 0.2, 0.02).cone(-0.09, 0.76, 0.05, 0.09, 0.01, 0.13, 0.015, { rot: [0, 0, 12] }).cone(0.1, 0.77, 0.02, 0.08, 0.01, 0.14, 0.015, { rot: [0, 0, -12] }).k(0).col(FIRE2, 1).cone(0, 0.76, 0.09, 0.075, 8e-3, 0.12, 0.01);
        } else m.on("root").col(4012612).k(0.02).ball(-0.07, 0.62, 0.04, 0.09).ball(0.09, 0.61, 0.02, 0.085).ball(0, 0.62, -0.1, 0.09).col(9075314).cap(-0.15, 0.64, 0.06, 0.13, 0.69, -0.05, 0.03, 0.025);
      }, (t) => ({ fire: { s: [flick(t + 2), flick(t, 1.8), flick(t + 5)], r: [0, 0, Math.sin(t * 3.1) * 0.05] } }));
      prop("lamp_cave", 30, (m, v) => {
        m.k(0.03).col(8946815).box(-0.03, 0.13, 0, 0.25, 0.17, 0.22, 0.08, { rot: [0, 20, -5] }).box(0.17, 0.08, 0.12, 0.13, 0.11, 0.12, 0.05, { rot: [0, -14, 8] }).col(10459796).box(-0.19, 0.07, 0.13, 0.12, 0.1, 0.1, 0.05, { rot: [0, 30, 0] });
        m.k(0).col(12159564).cyl(0, 0.32, 0, 0.125, 0.035, 0.012).torus(0, 0.52, 0, 0.172, 0.02, { rot: [0, 0, 90] }).torus(0, 0.52, 0, 0.172, 0.02, { rot: [90, 0, 0] }).cyl(0, 0.7, 0, 0.075, 0.025, 0.01).torus(0, 0.76, 0, 0.045, 0.015, { rot: [90, 0, 0] });
        if (v.lit) m.col(WARM, 0.8).ball(0, 0.52, 0, 0.162).col(16754240, 1).ball(0, 0.5, 0.06, 0.11);
        else m.col(4148326).ball(0, 0.52, 0, 0.162).col(9413572).ell(-0.07, 0.6, 0.11, 0.035, 0.045, 0.03);
      });
      prop("lamp_great", 50, (m, v) => {
        const br = 13672528, g = v.lit ? [16769952, 0.55] : [8368316, 0], g2 = v.lit ? [16762976, 0.9] : [5998487, 0];
        m.k(0.01).col(9802128).cyl(0, 0.09, 0, 0.72, 0.09, 0.03).col(11709864).cyl(0, 0.24, 0, 0.58, 0.08, 0.03).col(8683914).cone(0, 0.45, 0, 0.38, 0.3, 0.16, 0.02).k(0).col(br).torus(0, 0.6, 0, 0.34, 0.035).cyl(0, 0.66, 0, 0.42, 0.035, 0.015);
        for (let i = 0; i < 7; i++) {
          const y = 0.8 + i * 0.165, r = 0.3 + 0.17 * Math.sin((i + 0.6) / 7.2 * Math.PI);
          m.col(...i % 2 ? g : g2).cyl(0, y, 0, r, 0.082, 0.045);
        }
        m.col(...v.lit ? [16773832, 1] : [11129818, 0.05]).ell(0, 1.3, 0.36, 0.19, 0.22, 0.16).ell(0, 1.3, -0.36, 0.19, 0.22, 0.16).ell(0.36, 1.3, 0, 0.16, 0.22, 0.19).ell(-0.36, 1.3, 0, 0.16, 0.22, 0.19);
        m.col(br);
        for (let i = 0; i < 6; i++) {
          const q = (i + 0.5) / 6 * 6.283, s = Math.sin(q), c = Math.cos(q);
          m.cap(s * 0.41, 0.68, c * 0.41, s * 0.53, 1.3, c * 0.53, 0.026).cap(s * 0.53, 1.3, c * 0.53, s * 0.33, 1.93, c * 0.33, 0.026);
        }
        m.torus(0, 1.3, 0, 0.53, 0.026).cyl(0, 1.95, 0, 0.36, 0.035, 0.015).cone(0, 2.05, 0, 0.3, 0.1, 0.075, 0.02).ball(0, 2.16, 0, 0.06);
      });
      ROOF = { red: [14441020, 12600364, 15763544], blue: [8034476, 6718104, 11059404], green: [5217660, 4030566, 8175516], slate: [9210516, 7565952, 11446960], straw: [14986312, 13406264, 16303192], glass: [4158596, 3497842, 9425615], white: [15393514, 13813206, 16777215], copper: [6468253, 4953476, 9753788] };
      WALL = { plaster: [15786180, 14468770, 8739134], wood: [12093276, 10251594, 7227698], stone: [10660275, 8752537, 7298124], salt: [15326694, 13877970, 13206678], log: [11566421, 9265216, 6570798] };
      DOORC = [4164240, 11884095, 5993640, 9855550, 6263908];
      PANE = [7321792, 8833476, 6267832, 8369364, 7321792, 9686964, 14722396, 13598604, 15126406];
      houseDims = (v) => {
        const w = v.w || 4, h = v.h || 3, hw = w / 2, dr = v.door ?? 1, zf = -0.1, zb = -h + 0.08, over = 0.1, eave = 1.14, rise = Math.min(1.2, 0.45 + h * 0.2), run = (zf - zb) / 2 + over, zr = (zf + zb) / 2, dw = v.dc === void 0 ? 0 : 1, dx = dw ? -hw + v.dc : -hw + dr + 0.5;
        let sd = 7 + w * 31 + h * 17 + dr * 101;
        for (const c of (v.roof || "") + (v.wall || "") + (v.sign || "") + (v.n || "")) sd = (sd * 33 + c.charCodeAt(0)) % 99991;
        const side = dr + 1 < w ? 1 : -1, W2 = 0.97, sx = v.sign ? dx + side * (dw ? 1.05 : 0.7) : 99, can = (q) => Math.abs(q - dx) > W2 + (dw ? 0.72 : 0.34) && Math.abs(q - sx) > W2 + 0.3, L2 = [-side, side].map((q) => q * (hw - W2 - 0.02)).filter(can);
        let type = w >= 7 ? 1 : w >= 5 ? [1, 1, 2, 1, 3, 2, 1, 2, 3, 2][sd % 10] : w === 4 ? [1, 0, 0, 1, 0][sd % 5] : 0;
        if (type === 2 && !L2.length) type = 1;
        const wing = type === 1 || type === 2, ww = type === 2 ? W2 : dw ? 0.98 : 0.68, wx = type === 2 ? L2[0] : Math.max(-hw + ww + 0.04, Math.min(hw - ww - 0.04, dx));
        return { w, h, hw, dr, zf, zb, over, eave, rise, ridge: eave + rise, run, zr, dx, dw, sd, type, wing, ww, wx, zw: 0.07, zd: type === 1 ? 0.07 : zf, side, cx: (type === 2 ? wx > 0 : dx > 0) ? -hw + 0.7 : hw - 0.7 };
      };
      houseSpots = (v) => {
        const d = houseDims(v || {});
        return { chimney: v?.chimney ? [d.cx, d.ridge + 0.55, d.zr - 0.1] : null, lamp: [d.dx - d.side * (d.dw ? 0.84 : 0.4), 0.82, d.zd + 0.16], door: [d.dx, 0, d.zd] };
      };
      HOUSE = prop("house", 54, (m, v) => {
        const { w, h, hw, dr, zf, zb, over, eave, rise, ridge, run, zr, dx, dw, sd, type, wing, ww, wx, zw, zd, side, cx } = houseDims(v), kind = ROOF[v.roof] ? v.roof : "red", R2 = ROOF[kind], wk = WALL[v.wall] ? v.wall : "plaster", W = WALL[wk], lit2 = v.lit, thatch = kind === "straw", cap2 = kind === "glass" ? 13212242 : kind === "white" ? 14258332 : R2[2];
        HOUSE.opt.res = Math.round(1.12 * Math.max(w + 0.4, h + 0.3) / Math.sqrt((w * 6.2 + h * 3.4 + w * h * 1.35 + (type === 2 ? 8 : wing ? 5 : 0)) / (w > 6 ? 7150 : 7800)));
        const r = rng(sd), pick = (a) => a[Math.floor(r() * a.length)];
        const L = Math.hypot(run, rise), th = Math.atan2(rise, run), deg = th * 57.3, zc = zr, hd = (zf - zb) / 2, st = wk === "salt" ? 12890050 : 9082018;
        m.k(0).col(W[0]).box(0, eave / 2, zc, hw - 0.12, eave / 2, hd, 0.02);
        for (let i = 0; i < 8; i++) {
          const f = (i + 1) / 8;
          m.box(0, eave - 0.05 + rise * (f - 1 / 16), zc, hw - 0.12, rise / 16 + 0.02, Math.max(0.05, run * (1 - f) + 0.03), 0.01);
        }
        m.col(st).box(0, 0.07, zc, hw - 0.07, 0.09, hd + 0.05, 0.03);
        if (wk === "log") for (let y = 0.27, i = 0; y < 1.1; y += 0.175, i++) m.col(i % 2 ? W[1] : W[0]).cap(-hw + 0.02, y, zf - 0.02, hw - 0.02, y, zf - 0.02, 0.09);
        else if (wk === "wood") for (let y = 0.26, i = 0; y < 1.1; y += 0.2, i++) m.col(i % 2 ? W[1] : W[0]).box(0, y, zf, hw - 0.1, 0.095, 0.045, 0.01, { rot: [-7, 0, 0] });
        else if (wk === "plaster") {
          m.col(W[2]);
          for (const x of [-hw + 0.14, hw - 0.14]) m.box(x, 0.58, zf + 0.01, 0.06, 0.52, 0.05, 0.01);
          m.box(0, 0.96, zf + 0.01, hw - 0.12, 0.05, 0.05, 0.01);
        } else for (let i = 0; i < w * 4; i++) m.col(pick([W[1], W[1], wk === "salt" ? 16446712 : 12370634])).box(-hw + 0.3 + r() * (w - 0.6), 0.2 + r() * 0.7, zf + 0.015, 0.09 + r() * 0.07, 0.06 + r() * 0.03, 0.03, 0.02);
        if (wing) {
          const wc = wk === "wood" || wk === "log" ? W[1] : W[0];
          m.col(wc).box(wx, 0.57, (zw + zr) / 2, ww - 0.07, 0.58, (zw - zr) / 2, 0.02).box(wx, eave, (zw + zr + 0.5) / 2, ww * 0.7, ww * 0.7, (zw - zr - 0.5) / 2, 0.01, { rot: [0, 0, 45] }).col(st).box(wx, 0.07, zw - 0.05, ww - 0.02, 0.09, 0.1, 0.02);
          m.col(W[2]);
          for (const q of [1, -1]) m.box(wx + q * (ww - 0.12), 0.56, zw, 0.055, 0.5, 0.045, 0.01);
          m.box(wx, 1, zw, ww - 0.07, 0.05, 0.05, 0.01);
          const gy = type === 2 ? 1.4 : 1.3, gs = type === 2 ? 1.25 : 1;
          m.box(wx, gy, zw + 0.01, 0.17 * gs, 0.17 * gs, 0.04, 0.03).col(lit2 ? WARM : 4150648, lit2 ? 0.85 : 0.04).box(wx, gy, zw + 0.04, 0.11 * gs, 0.11 * gs, 0.035, 0.02);
          if (type === 2) {
            m.col(W[2]).box(wx, 0.58, zw + 0.02, 0.46, 0.26, 0.055, 0.02);
            for (const q of [-0.28, 0, 0.28]) m.col(lit2 ? WARM : 4150648, lit2 ? 0.85 : 0.04).box(wx + q, 0.59, zw + 0.055, 0.1, 0.18, 0.04, 0.01);
            m.col(5219954).k(0.03).ell(wx - 0.3, 0.1, zw + 0.16, 0.2, 0.12, 0.1).ell(wx + 0.26, 0.09, zw + 0.16, 0.22, 0.11, 0.1).k(0);
          }
        }
        if (dw) {
          const dc = pick(DOORC);
          m.col(W[2]).box(dx, 0.44, zd + 0.02, 0.7, 0.47, 0.06, 0.02).col(st).box(dx, 0.035, zd + 0.15, 0.94, 0.05, 0.16, 0.02);
          for (const q of [-1, 1]) m.col(dc).box(dx + q * 0.305, 0.42, zd + 0.05, 0.285, 0.4, 0.05, 0.03).col(16043890, 0.4).ball(dx + q * 0.085, 0.42, zd + 0.11, 0.045);
          for (const q of v.sign ? [-side] : [-1, 1]) m.col(5915704).cap(dx + q * 0.84, 0.92, zd - 0.04, dx + q * 0.84, 0.92, zd + 0.16, 0.04).col(lit2 ? WARM : 4872824, lit2 ? 1 : 0.05).ell(dx + q * 0.84, 0.78, zd + 0.16, 0.065, 0.085, 0.065);
        } else {
          m.col(W[2]).box(dx, 0.42, zd + 0.02, 0.3, 0.44, 0.06, 0.02).col(pick(DOORC)).box(dx, 0.39, zd + 0.05, 0.215, 0.38, 0.05, 0.03).col(16043890, 0.4).ball(dx - side * 0.12, 0.4, zd + 0.11, 0.045).col(st).box(dx, 0.035, zd + 0.13, 0.31, 0.05, 0.12, 0.02);
          m.col(5915704).cap(dx - side * 0.4, 0.92, zd - 0.04, dx - side * 0.4, 0.92, zd + 0.16, 0.04).col(lit2 ? WARM : 4872824, lit2 ? 1 : 0.05).ell(dx - side * 0.4, 0.78, zd + 0.16, 0.065, 0.085, 0.065);
        }
        const fl = pick([16748422, 16765806, 16047352]);
        for (let i = 0; i < w; i++) {
          if (dw ? Math.abs(-hw + i + 0.5 - dx) < 0.95 || v.sign && Math.abs(-hw + i + 0.5 - dx - side * 1.05) < 0.5 : i === dr || v.sign && i === dr + side) continue;
          let X = -hw + i + 0.5 + (i === 0 ? 0.08 : i === w - 1 ? -0.08 : 0) + (i === dr - side ? -side * 0.12 : 0);
          const y = 0.62;
          if (type === 2 && Math.abs(X - wx) < ww + 0.14) continue;
          if (wing && Math.abs(X - wx) < ww + 0.27) X = wx + Math.sign(X - wx) * (ww + 0.27);
          if (Math.abs(X - dx) < (dw ? 0.94 : 0.5)) continue;
          if (Math.abs(X) > hw - 0.3) continue;
          m.col(W[2]).box(X, y, zf + 0.02, 0.26, 0.24, 0.055, 0.02).col(lit2 ? WARM : 4150648, lit2 ? 0.85 : 0.04).box(X - 0.1, y, zf + 0.055, 0.08, 0.17, 0.04, 0.01).box(X + 0.1, y, zf + 0.055, 0.08, 0.17, 0.04, 0.01);
          if (r() > 0.4) m.col(5219954).k(0.03).ell(X - 0.1, 0.1, zf + 0.19, 0.16, 0.12, 0.1).ell(X + 0.13, 0.09, zf + 0.19, 0.14, 0.1, 0.1).k(0).col(fl).ball(X - 0.17, 0.19, zf + 0.24, 0.055).ball(X + 0.02, 0.21, zf + 0.23, 0.055).ball(X + 0.2, 0.17, zf + 0.25, 0.055);
        }
        const n = thatch ? 3 : kind === "copper" ? 2 : kind === "glass" ? 4 : Math.max(5, Math.round(L / 0.3)), rl = L / n / 2, on = (f, s) => [eave + f * rise, zr + s * run * (1 - f)];
        {
          const [y, z] = on(0.5, -1);
          m.col(R2[1]).box(0, y, z, hw + (thatch ? 0.12 : 0.08), thatch ? 0.13 : 0.09, L / 2 + 0.05, thatch ? 0.08 : 0.02, { rot: [-deg, 0, 0] });
        }
        for (let s = 1, i = 0; i < n; i++) {
          const [y, z] = on((i + 0.5) / n, s), a = s * (deg - (thatch ? 5 : kind === "copper" ? 1 : 6)), ed = hw + (thatch ? 0.12 : 0.08);
          m.col(R2[i % 2]).box((r() - 0.5) * 0.04, y, z, ed, thatch ? 0.13 : 0.09, rl + 0.05, thatch ? 0.08 : 0.02, { rot: [a, 0, 0] });
          if (kind === "glass") {
            const c = Math.round(w / 0.52);
            for (let j = 0; j < c; j++) m.col(pick(PANE), lit2 ? 0.14 : 0.03).box(-hw + (j + 0.5) * w / c, y + 0.045, z + s * 0.01, w / c / 2 - 0.05, 0.07, rl - 0.02, 0.02, { rot: [a, 0, 0] });
          } else if (thatch) for (let j = 0; j < w * 2.2; j++) m.col(r() > 0.45 ? 16302170 : 12091184).box((r() - 0.5) * (w - 0.1), y + 0.1, z + 0.02, 0.062, 0.12, rl * (0.55 + r() * 0.5), 0.02, { rot: [a, 0, 0], paint: true });
          else if (kind === "copper") {
            for (let j = 0; j < w * 0.8; j++) m.col(pick([R2[2], 13666904, 8176812, R2[1]])).box((r() - 0.5) * (w - 0.4), y + 0.05, z + (r() - 0.5) * rl, 0.12 + r() * 0.22, 0.12, 0.1 + r() * 0.22, 0.03, { rot: [a, 0, 0], paint: true });
          } else for (let j = 0; j < w * 1.1; j++) m.col(r() > 0.5 ? R2[2] : R2[1 - i % 2]).box((r() - 0.5) * (w - 0.3), y + 0.02, z + 0.01, 0.1 + r() * 0.16, 0.085, rl + 0.02, 0.02, { rot: [a, 0, 0] });
        }
        if (kind === "copper") for (let x = -hw + 0.12; x < hw; x += 0.47) m.col(R2[2]).cap(x, eave + 0.1, zr + run, x, ridge + 0.08, zr, 0.045);
        m.col(W[2]).box(0, eave - 0.13, zf + over + 0.02, hw + 0.06, 0.045, 0.04, 0.01);
        if (thatch) {
          m.col(R2[1]).cap(-hw - 0.1, ridge + 0.06, zr, hw + 0.1, ridge + 0.1, zr, 0.14);
          for (let x = -hw + 0.25; x < hw; x += 0.58) m.col(9069112).cap(x, ridge - 0.04, zr + 0.26, x + 0.03, ridge + 0.25, zr - 0.03, 0.042);
        } else m.col(cap2).cap(-hw - 0.1, ridge + 0.09, zr, hw + 0.1, ridge + 0.05 + r() * 0.08, zr, 0.085).col(kind === "glass" ? 13212242 : kind === "white" ? 12875914 : R2[1]).ball(-hw - 0.1, ridge + 0.12, zr, 0.12).ball(hw + 0.1, ridge + 0.12, zr, 0.12);
        if (wing) {
          const z0 = zw + 0.13, z1 = zr + (type === 2 ? 0.12 : 0.28), zm = (z0 + z1) / 2, hz = (z0 - z1) / 2, k = ww / 2 + 0.05, t = thatch ? 0.085 : 0.06, ly = eave + ww - k + 0.03;
          for (const q of [1, -1]) {
            m.col(R2[q > 0 ? 1 : 0]).box(wx + q * k, ly, zm, k * 1.414 + 0.05, t, hz, thatch ? 0.06 : 0.02, { rot: [0, 0, -q * 45] });
            if (!thatch) for (const e of [-0.34, 0.3]) m.col(R2[2]).box(wx + q * (k + 0.12 * Math.sign(e)), ly - 0.12 * Math.sign(e) + 0.012, zm + hz * e, 0.13, t, 0.15, 0.02, { rot: [0, 0, -q * 45] });
            m.col(W[2]).box(wx + q * k, ly - 0.01, z0 - 0.02, k * 1.414 + 0.03, t * 0.8, 0.035, 0.01, { rot: [0, 0, -q * 45] });
            if (v.snow) m.col(15923197).box(wx + q * k * 0.85, ly + 0.13, zm - 0.05, k * 1.1, 0.07, hz, 0.06, { rot: [0, 0, -q * 45] });
          }
          m.col(v.snow ? 15923197 : cap2).cap(wx, eave + ww + 0.07, z0, wx, eave + ww + 0.07, z1, thatch ? 0.1 : 0.07);
        }
        let dn = v.snow || w < 4 ? 0 : type === 3 || w >= 7 ? 3 : type === 0 || r() > 0.5 ? 1 : 0;
        const dl = [];
        for (const X of type === 3 ? [-1.4, 0, 1.4] : w >= 7 ? [wx - 1.75, wx + 1.75] : [dx + side * (w > 4 ? 1.7 : 0.95), dx - side * (w > 4 ? 1.7 : 0.95), 0]) {
          const x = Math.max(-hw + 0.62, Math.min(hw - 0.62, X)), [y, z] = on(0.36, 1);
          if (!dn || v.chimney && Math.abs(x - cx) < 0.52 || wing && Math.abs(x - wx) < ww + 0.42 || dl.some((q) => Math.abs(q - x) < 0.9)) continue;
          dn--;
          dl.push(x);
          m.col(W[0]).box(x, y + 0.16, z - 0.3, 0.25, 0.3, 0.42, 0.02).col(W[2]).box(x, y + 0.22, z + 0.1, 0.19, 0.17, 0.04, 0.02).col(lit2 ? WARM : 4150648, lit2 ? 0.85 : 0.04).box(x, y + 0.22, z + 0.13, 0.125, 0.11, 0.04, 0.01);
          for (const q of [1, -1]) m.col(R2[q > 0 ? 1 : 0]).box(x + q * 0.17, y + 0.5, z - 0.3, 0.27, 0.055, 0.5, 0.02, { rot: [0, 0, -q * 40] });
          m.col(cap2).cap(x, y + 0.69, z + 0.2, x, y + 0.69, z - 0.6, 0.06);
        }
        if (v.snow) {
          m.col(15923197).k(0.03);
          for (const s of [1, -1]) m.box(0, eave + rise * 0.62 + 0.1, zr + s * run * 0.38, hw + 0.06, 0.08, L * 0.33, 0.06, { rot: [s * deg, 0, 0] });
          m.cap(-hw, ridge + 0.16, zr, hw, ridge + 0.14, zr, 0.13);
          for (let i = 0; i < w * 1.5; i++) {
            const x = (r() - 0.5) * (w - 0.5), [y, z] = on(0.24 + r() * 0.1, 1);
            m.ell(x, y + 0.1, z, 0.2, 0.09, 0.17);
          }
          m.k(0);
        }
        if (v.chimney) m.col(11564383).box(cx, ridge - 0.02, zr - 0.1, 0.17, 0.42, 0.17, 0.03, { rot: [0, 0, 3] }).col(13867644).box(cx - 0.02, ridge + 0.4, zr - 0.1, 0.22, 0.055, 0.22, 0.02, { rot: [0, 0, 3] }).col(2762288).cyl(cx - 0.02, ridge + 0.455, zr - 0.1, 0.12, 0.02, 5e-3);
        if (v.sign) {
          const sx = dx + side * ((type === 1 ? 0.74 : 0.66) + (dw ? 0.36 : 0)), z = zd + (type === 1 ? 0.22 : 0.3);
          m.col(5915704).cap(sx, 1, zf, sx, 1.04, z + 0.06, 0.045).cap(sx, 1, z, sx, 0.92, z, 0.03);
          signIcon(m, v.sign, sx, 0.68, z, 1);
        }
      });
      hut = (m, x, y, z, s, roof2, a = 0, wall = 15786180, lit2 = 1) => {
        const S7 = Math.sin(a / 57.3), C8 = Math.cos(a / 57.3), P5 = (p, q) => [x + p * s * C8 + q * s * S7, z - p * s * S7 + q * s * C8], f = P5(-0.1, 0.22), g = P5(0.11, 0.22), e = P5(0, 0.125), d = P5(0, -0.125), l = P5(-0.34, 0), r = P5(0.34, 0);
        m.k(0).col(wall).box(x, y + 0.14 * s, z, 0.26 * s, 0.2 * s, 0.21 * s, 0.02, { rot: [0, a, 0] }).box(x, y + 0.34 * s, z, 0.26 * s, 0.148 * s, 0.148 * s, 0.01, { rot: [45, a, 0] });
        m.col(8016440).box(f[0], y + 0.12 * s, f[1], 0.06 * s, 0.13 * s, 0.03, 0.01, { rot: [0, a, 0] }).col(WARM, lit2 ? 0.9 : 0).box(g[0], y + 0.19 * s, g[1], 0.07 * s, 0.07 * s, 0.03, 0.01, { rot: [0, a, 0] });
        m.col(roof2).box(e[0], y + 0.45 * s, e[1], 0.33 * s, 0.045 * s, 0.2 * s, 0.02, { rot: [43, a, 0] }).box(d[0], y + 0.45 * s, d[1], 0.33 * s, 0.045 * s, 0.2 * s, 0.02, { rot: [-43, a, 0] }).cap(l[0], y + 0.585 * s, l[1], r[0], y + 0.585 * s, r[1], 0.045 * s);
      };
      prop("w_village", 47, (m) => {
        const a = 10262674, b = 8552318;
        m.k(0.03).col(b).box(-0.52, 0.2, 0.04, 0.25, 0.26, 0.32, 0.09, { rot: [5, 16, -7] }).box(-0.1, 0.15, 0.2, 0.33, 0.21, 0.29, 0.09, { rot: [-4, -12, 3] }).box(0.44, 0.13, 0.12, 0.3, 0.2, 0.31, 0.09, { rot: [3, 20, 6] }).col(a).box(-0.3, 0.4, -0.26, 0.42, 0.26, 0.26, 0.1, { rot: [0, -7, 2] }).box(0.24, 0.22, -0.24, 0.4, 0.22, 0.27, 0.09, { rot: [0, 12, -3] }).box(-0.74, 0.08, 0.3, 0.12, 0.1, 0.11, 0.04, { rot: [0, 30, 8] });
        m.k(0.03).col(6074490).ell(-0.3, 0.665, -0.26, 0.42, 0.055, 0.27).ell(-0.06, 0.37, 0.16, 0.34, 0.05, 0.27).ell(0.44, 0.33, 0.08, 0.31, 0.05, 0.31).ell(0.3, 0.45, -0.24, 0.32, 0.04, 0.24).k(0).col(13218958);
        for (let i = 0; i < 4; i++) m.box(-0.36 + i * 0.045, 0.43 + (3 - i) * 0.06, 0.02 + i * 0.055, 0.08, 0.035, 0.045, 0.01, { rot: [0, -34, 0] });
        hut(m, -0.46, 0.68, -0.27, 0.8, 13918538, 12);
        hut(m, 0, 0.67, -0.35, 0.68, 5210298, -8);
        hut(m, 0.46, 0.35, -0.04, 0.85, 14660700, -14);
        hut(m, 0, 0.37, 0.2, 0.72, 13918538, 10);
        m.col(10116920).cap(-0.76, 0.24, 0.2, -0.73, 1.14, 0.14, 0.045, 0.034).col(7236724).box(-0.73, 1.14, 0.14, 0.1, 0.022, 0.1, 0.01).col(FIRE, 1).ell(-0.73, 1.27, 0.14, 0.085, 0.12, 0.085).col(13918538).cone(-0.73, 1.44, 0.14, 0.14, 0.01, 0.085, 0.01).col(11036735).cap(0.76, 0.3, 0.24, 0.74, 0.56, 0.22, 0.03).col(4167034).ell(0.74, 0.6, 0.22, 0.14, 0.07, 0.12).ell(0.72, 0.7, 0.21, 0.09, 0.05, 0.08);
      });
      prop("w_town_glass", 45, (m) => {
        m.k(0.09).col(8035456).ell(-0.05, 0.02, 0.22, 0.78, 0.085, 0.46).ell(-0.36, 0.03, -0.26, 0.46, 0.09, 0.36).ell(0.42, 0.02, -0.16, 0.44, 0.08, 0.4).k(0).col(12826268).ell(0.1, 0.075, 0.62, 0.13, 0.03, 0.22, { rot: [0, 14, 0] }).ell(-0.16, 0.09, 0.1, 0.3, 0.025, 0.11);
        hut(m, -0.5, 0.09, 0.26, 0.85, 7324870, 10);
        hut(m, 0.02, 0.09, 0.42, 0.8, 15044508, -6);
        hut(m, 0.55, 0.09, 0.2, 0.88, 15906918, -14);
        hut(m, -0.44, 0.1, -0.25, 0.95, 8828138, 4);
        m.col(12614236).k(0.02).ell(0.16, 0.1, -0.18, 0.42, 0.48, 0.38).k(0).col(16751178, 0.9).ell(0.16, 0.26, 0.17, 0.14, 0.15, 0.07).col(11563098).cone(0.2, 0.85, -0.25, 0.15, 0.1, 0.52, 0.02).col(15712416).cyl(0.2, 1.36, -0.25, 0.13, 0.04, 0.01).col(11563098).cone(-0.18, 0.7, -0.42, 0.11, 0.08, 0.5, 0.02).col(15712416).cyl(-0.18, 1.19, -0.42, 0.1, 0.035, 0.01).col(11563098).cone(0.62, 0.62, -0.3, 0.1, 0.07, 0.42, 0.02).col(15712416).cyl(0.62, 1.03, -0.3, 0.085, 0.03, 0.01);
        m.col(14213872).k(0.04).ball(0.27, 1.5, -0.25, 0.1).ball(0.4, 1.62, -0.27, 0.13).ball(0.57, 1.7, -0.28, 0.1).ball(-0.12, 1.32, -0.42, 0.08).ball(-0.02, 1.42, -0.42, 0.1);
      });
      prop("w_town_salt", 47, (m) => {
        m.k(0.09).col(14866150).ell(-0.1, 0.02, 0.2, 0.78, 0.075, 0.48).ell(0.38, 0.02, -0.1, 0.48, 0.075, 0.44).k(0.05).col(16315128).cone(-0.42, 0.36, -0.22, 0.46, 0.05, 0.36, 0.05).cone(0.02, 0.26, -0.42, 0.36, 0.05, 0.26, 0.05).col(16777215).cone(-0.68, 0.18, 0.1, 0.25, 0.04, 0.18, 0.04).k(0).col(13218520).box(-0.4, 0.06, 0.62, 0.08, 0.07, 0.07, 0.02, { rot: [10, 30, 10] }).box(-0.27, 0.05, 0.68, 0.055, 0.05, 0.05, 0.015, { rot: [0, 50, 20] });
        hut(m, -0.22, 0.07, 0.42, 0.8, 14257310, 8, 16183540);
        hut(m, 0.3, 0.07, 0.5, 0.74, 7316692, -10, 16183540);
        m.col(11036735);
        for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.cap(0.48 + a * 0.22, 0.05, -0.12 + b * 0.2, 0.48 + a * 0.1, 1.15, -0.12 + b * 0.1, 0.04);
        m.cap(0.3, 0.4, 0.06, 0.64, 0.75, 0.04, 0.032).cap(0.66, 0.4, 0.06, 0.32, 0.75, 0.04, 0.032).box(0.48, 1.16, -0.12, 0.2, 0.034, 0.2, 0.01).col(14243390).cone(0.48, 1.46, -0.12, 0.27, 0.02, 0.13, 0.015).col(WARM, 0.9).box(0.48, 1.26, -0.12, 0.1, 0.08, 0.1, 0.02).col(11036735).cap(0.48, 1.12, -0.12, -0.1, 1.3, -0.1, 0.036).cap(-0.08, 1.29, -0.1, -0.08, 0.92, -0.1, 0.024).col(9082797).box(-0.08, 0.85, -0.1, 0.1, 0.08, 0.09, 0.02).col(16777215).ell(-0.08, 0.93, -0.1, 0.08, 0.04, 0.07);
      });
      prop("w_town_star", 44, (m) => {
        const sn = 16054526;
        m.k(0.09).col(15134458).ell(0, 0.03, 0.16, 0.8, 0.1, 0.52).ell(-0.4, 0.03, -0.24, 0.4, 0.1, 0.36).ell(0.42, 0.03, -0.26, 0.4, 0.1, 0.34).k(0);
        hut(m, -0.55, 0.11, 0.25, 0.85, sn, 12, 11566421);
        hut(m, 0.55, 0.11, 0.3, 0.85, sn, -12, 11566421);
        hut(m, 0, 0.12, 0.54, 0.72, sn, 0, 11566421);
        m.col(8885432).cyl(0, 0.42, -0.16, 0.4, 0.32, 0.03).col(5926320).ball(0, 0.78, -0.16, 0.41).col(sn).ell(-0.12, 1.02, -0.2, 0.28, 0.17, 0.26).col(2041936).box(0.1, 0.95, 0.12, 0.07, 0.26, 0.16, 0.02, { rot: [-38, 0, 0] }).col(14727260).cap(0.1, 0.95, 0.02, 0.14, 1.25, 0.4, 0.065, 0.08).col(12574975, 0.7).ball(0.144, 1.27, 0.425, 0.065).col(WARM, 0.9).box(-0.18, 0.45, 0.235, 0.06, 0.1, 0.03, 0.01).box(0.18, 0.45, 0.235, 0.06, 0.1, 0.03, 0.01);
        m.col(8885432).cap(-0.05, 1.15, -0.2, -0.05, 1.42, -0.2, 0.03).col(16769674, 0.9);
        star(m, -0.05, 1.5, -0.2, 0.14, 0.045);
        for (const [x, z, k] of [[-0.72, -0.24, 1], [0.74, -0.2, 0.85]]) m.k(0).col(4161656).cone(x, 0.3 * k + 0.08, z, 0.15 * k, 0.03, 0.2 * k, 0.02).col(sn).cone(x, 0.44 * k + 0.08, z, 0.1 * k, 0.01, 0.14 * k, 0.015);
      });
      prop("w_capital", 52, (m) => {
        const a = 8827052, b = 6590354, c = 11851466;
        m.k(0.02).col(5995142).box(0, 0.04, 0, 0.74, 0.07, 0.66, 0.03, { rot: [0, 8, 0] }).box(0.02, 0.035, 0.02, 0.72, 0.06, 0.66, 0.03, { rot: [0, 38, 0] }).box(-0.02, 0.04, 0, 0.7, 0.06, 0.7, 0.03, { rot: [0, 66, 0] }).k(0).col(8100514).cyl(-0.02, 0.1, -0.02, 0.6, 0.045, 0.015).col(4876404).cap(-0.5, 0.15, 0.2, -0.1, 0.15, 0.5, 0.016).cap(-0.1, 0.15, 0.5, 0.1, 0.15, 0.3, 0.016).cap(0.2, 0.15, 0.1, 0.54, 0.15, 0.22, 0.016);
        m.col(a).cyl(-0.1, 0.74, -0.25, 0.25, 0.64, 0.03, { rot: [0, 0, 9] }).col(b).cyl(-0.215, 1.44, -0.25, 0.29, 0.065, 0.02, { rot: [0, 0, 9] }).cyl(-0.05, 0.4, -0.25, 0.265, 0.03, 0.01, { rot: [0, 0, 9] }).cyl(-0.14, 0.98, -0.25, 0.265, 0.03, 0.01, { rot: [0, 0, 9] }).col(14727260).torus(-0.26, 1.76, -0.25, 0.25, 0.05, { rot: [90, 0, 9] }).col(16767370, 0.55).ball(-0.26, 1.76, -0.25, 0.1);
        m.col(13625087, 0.45).box(-0.06, 0.6, 0, 0.055, 0.11, 0.03, 0.01, { rot: [0, 0, 9] }).box(-0.12, 1.18, -0.01, 0.05, 0.1, 0.03, 0.01, { rot: [0, 0, 9] });
        m.col(c);
        for (const [x, z, h, r] of [[0.42, 0.1, 0.8, -4], [0.68, -0.1, 0.55, 6], [0.16, 0.35, 0.34, 0], [-0.56, 0.24, 0.7, -7], [-0.74, -0.06, 0.42, 5]]) m.cyl(x, h / 2 + 0.06, z, 0.09, h / 2, 0.02, { rot: [0, 0, r] }).box(x - h / 2 * Math.sin(r / 57.3), h + 0.1, z, 0.13, 0.045, 0.13, 0.02, { rot: [0, 0, r] });
        m.col(a).box(0.54, 0.92, 0, 0.28, 0.055, 0.1, 0.02, { rot: [0, 24, -15] }).col(b).box(0.32, 0.17, 0.52, 0.24, 0.08, 0.1, 0.03, { rot: [0, 20, 6] }).col(15760516).cap(0.78, 0.06, 0.34, 0.84, 0.38, 0.34, 0.055, 0.04).cap(0.81, 0.2, 0.34, 0.94, 0.36, 0.36, 0.045, 0.032).cap(-0.46, 0.1, 0.56, -0.53, 0.34, 0.56, 0.055, 0.036).cap(-0.48, 0.18, 0.56, -0.38, 0.32, 0.6, 0.04, 0.03);
      });
      prop("w_lighthouse", 70, (m, v) => {
        const n = v.n || 1, lit2 = v.lit, L = lit2 ? [16773304, 1] : [3490396, 0];
        const room = (x, y, r, frame3, cap) => {
          m.k(0).col(frame3).cyl(x, y - 0.2, 0, r * 1.45, 0.045, 0.015).torus(x, y - 0.06, 0, r * 1.4, 0.02).col(...L).cyl(x, y, 0, r, 0.19, 0.03).col(frame3);
          for (let i = 0; i < 6; i++) {
            const q = i * 1.047;
            m.cap(x + Math.sin(q) * r * 1.03, y - 0.18, Math.cos(q) * r * 1.03, x + Math.sin(q) * r * 1.03, y + 0.18, Math.cos(q) * r * 1.03, 0.021);
          }
          m.col(cap).cone(x, y + 0.3, 0, r * 1.5, 0.04, 0.13, 0.02);
        };
        if (n === 1) {
          m.k(0.03).col(8946818).box(-0.24, 0.17, -0.06, 0.36, 0.24, 0.4, 0.09, { rot: [4, 20, -5] }).box(0.27, 0.15, -0.02, 0.34, 0.22, 0.38, 0.09, { rot: [-3, -24, 6] }).col(10591382).box(0.02, 0.13, 0.3, 0.34, 0.2, 0.24, 0.08, { rot: [6, 8, 0] }).box(-0.5, 0.07, 0.28, 0.15, 0.1, 0.13, 0.04, { rot: [0, 34, 8] }).box(0.52, 0.06, 0.3, 0.13, 0.09, 0.12, 0.04, { rot: [0, -20, -8] }).col(7320199).ell(-0.1, 0.4, -0.02, 0.44, 0.055, 0.36).ell(0.3, 0.36, 0.02, 0.24, 0.045, 0.28).k(0).col(12831442).box(0, 0.37, 0.46, 0.1, 0.04, 0.06, 0.012).box(0.02, 0.3, 0.54, 0.11, 0.04, 0.06, 0.012);
          m.col(6266004).cone(0, 1.36, 0, 0.33, 0.215, 1.05, 0.03).col(12618316).torus(0, 0.5, 0, 0.33, 0.035).torus(0, 1.15, 0, 0.275, 0.03).torus(0, 1.75, 0, 0.24, 0.03).col(8014388).box(0, 0.56, 0.32, 0.09, 0.16, 0.05, 0.03).col(WARM, lit2 ? 0.9 : 0.25).box(0, 1, 0.28, 0.05, 0.075, 0.04, 0.01).box(0.05, 1.5, 0.255, 0.045, 0.07, 0.04, 0.01);
          room(0, 2.6, 0.2, 12618316, 5016194);
          m.col(12618316).ball(0, 3.06, 0, 0.06);
        } else if (n === 2) {
          m.k(0.08).col(8035456).ell(-0.06, 0.05, 0.06, 0.56, 0.14, 0.48).ell(0.26, 0.04, -0.14, 0.4, 0.13, 0.36).k(0).col(10920346).box(-0.44, 0.1, 0.28, 0.1, 0.08, 0.09, 0.03, { rot: [0, 30, 6] }).box(0.46, 0.09, 0.2, 0.09, 0.08, 0.08, 0.03, { rot: [0, -24, -6] }).box(0.34, 0.06, 0.36, 0.06, 0.05, 0.06, 0.02);
          const C8 = [6273216, 15773792, 14648214, 8828138, 7653552, 16177796, 10129628];
          for (let i = 0; i < 7; i++) m.col(C8[i], lit2 ? 0.32 : 0.1).cone(0, 0.34 + i * 0.305, 0, 0.36 - i * 0.022, 0.34 - i * 0.022, 0.145, 0.02, { rot: [0, 0, i % 2 ? 1.5 : -1.5] });
          m.col(5531004);
          for (let i = 0; i < 6; i++) {
            const q = i * 1.047 + 0.5;
            m.cap(Math.sin(q) * 0.37, 0.15, Math.cos(q) * 0.37, Math.sin(q) * 0.23, 2.4, Math.cos(q) * 0.23, 0.024);
          }
          m.col(8014388).box(0, 0.34, 0.36, 0.09, 0.17, 0.05, 0.03);
          room(0, 2.6, 0.2, 5531004, 6273216);
          m.col(15773792, 0.3).ball(0, 3.08, 0, 0.075);
        } else if (n === 3) {
          m.k(0.06).col(16051956).cone(-0.18, 0.3, 0.05, 0.66, 0.12, 0.3, 0.08).cone(0.34, 0.2, 0.12, 0.44, 0.1, 0.2, 0.06).cone(0.1, 0.14, 0.42, 0.4, 0.08, 0.14, 0.05).k(0);
          m.col(14998502).cone(0.035, 1.36, 0, 0.33, 0.225, 1.05, 0.03, { rot: [0, 0, -4] }).col(13605030).cone(0.02, 1, 0, 0.315, 0.305, 0.1, 0.01, { rot: [0, 0, -4] }).cone(0.05, 1.62, 0, 0.27, 0.262, 0.1, 0.01, { rot: [0, 0, -4] }).col(WARM, lit2 ? 0.9 : 0.25).box(0.03, 1.32, 0.29, 0.05, 0.08, 0.04, 0.01).col(16051956).k(0.05).ell(-0.18, 0.82, 0.12, 0.2, 0.3, 0.22).k(0);
          room(0.09, 2.6, 0.2, 9406112, 13605030);
          m.col(16777215).cone(0.09, 3.04, 0, 0.1, 0.01, 0.07, 0.01);
        } else {
          m.k(0.08).col(15660284).ell(-0.06, 0.05, 0.04, 0.58, 0.16, 0.5).ell(0.3, 0.1, 0.16, 0.36, 0.17, 0.3).ell(0.1, 0.04, -0.3, 0.42, 0.13, 0.3).k(0).col(7636664).cone(0, 1.25, 0, 0.32, 0.2, 1.12, 0.03).col(15660284).cone(0, 0.66, 0, 0.34, 0.3, 0.1, 0.04).cone(0, 1.5, 0, 0.27, 0.22, 0.07, 0.03);
          for (const [q, h] of [[0, 0.5], [1.571, 0.42], [3.14, 0.5], [4.71, 0.46]]) m.col(5926320).box(Math.sin(q) * 0.33, 0.45, Math.cos(q) * 0.33, 0.07, h, 0.07, 0.02).col(15660284).cone(Math.sin(q) * 0.33, 0.5 + h, Math.cos(q) * 0.33, 0.09, 0.01, 0.12, 0.01);
          m.col(WARM, lit2 ? 0.9 : 0.25).box(0, 1.2, 0.27, 0.045, 0.09, 0.04, 0.01);
          room(0, 2.56, 0.19, 5926320, 5926320);
          m.col(15660284).cone(0, 2.97, 0, 0.17, 0.01, 0.2, 0.01).col(16769674, lit2 ? 1 : 0.35);
          star(m, 0, 3.22, 0, 0.17, 0.05);
        }
      });
      prop("w_cave", 35, (m) => {
        m.k(0.03).col(9275782).box(-0.36, 0.26, -0.02, 0.25, 0.32, 0.3, 0.09, { rot: [6, 18, 12] }).box(0.37, 0.23, -0.02, 0.26, 0.29, 0.3, 0.09, { rot: [4, -22, -13] }).box(0, 0.42, -0.3, 0.44, 0.42, 0.26, 0.12, { rot: [0, 6, 0] }).col(10920346).box(-0.1, 0.62, -0.04, 0.36, 0.17, 0.27, 0.08, { rot: [10, 14, 6] }).box(0.22, 0.56, -0.02, 0.24, 0.16, 0.25, 0.07, { rot: [8, -16, -14] }).box(-0.02, 0.8, -0.26, 0.22, 0.14, 0.18, 0.07, { rot: [0, 30, 4] });
        m.k(0).col(1053471).ell(0, 0.18, 0.19, 0.23, 0.33, 0.16).col(8486268).box(-0.5, 0.08, 0.32, 0.12, 0.1, 0.1, 0.04, { rot: [0, 24, 6] }).box(0.5, 0.07, 0.32, 0.11, 0.09, 0.1, 0.035, { rot: [0, -30, -6] }).col(10920346).box(0.3, 0.04, 0.46, 0.07, 0.05, 0.06, 0.02, { rot: [0, 40, 0] }).col(7649420).ell(-0.12, 0.79, 0, 0.2, 0.04, 0.16, { rot: [10, 0, 6] }).ell(0.3, 0.71, -0, 0.14, 0.035, 0.13, { rot: [8, 0, -14] }).ell(-0.46, 0.52, 0.1, 0.1, 0.05, 0.12).col(10920346).cone(-0.09, 0.45, 0.3, 0.012, 0.045, 0.07, 8e-3).cone(0.1, 0.43, 0.3, 0.012, 0.04, 0.055, 8e-3);
      });
      prop("w_mine", 40, (m) => {
        m.k(0.06).col(14274522).cone(0, 0.4, -0.18, 0.66, 0.16, 0.42, 0.1).cone(-0.36, 0.22, -0.02, 0.36, 0.1, 0.24, 0.08).k(0).col(1053471).box(0, 0.25, 0.24, 0.2, 0.26, 0.14, 0.04).col(9856586).box(-0.24, 0.28, 0.34, 0.05, 0.3, 0.06, 0.015, { rot: [0, 0, -3] }).box(0.24, 0.28, 0.34, 0.05, 0.3, 0.06, 0.015, { rot: [0, 0, 3] }).box(0, 0.59, 0.34, 0.34, 0.055, 0.07, 0.015, { rot: [0, 0, 2] }).col(FIRE2, 1).ball(0.36, 0.46, 0.4, 0.06).col(7236724).cap(0.3, 0.56, 0.38, 0.37, 0.53, 0.4, 0.02);
        m.col(8029852).box(-0.08, 0.02, 0.56, 0.02, 0.02, 0.26, 5e-3).box(0.08, 0.02, 0.56, 0.02, 0.02, 0.26, 5e-3).col(6976648).box(0, 0.13, 0.6, 0.13, 0.08, 0.1, 0.02).col(16315128).ell(0, 0.22, 0.6, 0.11, 0.06, 0.085);
      });
      prop("w_forest", 42, (m) => {
        m.k(0.04).col(10117698).cap(-0.52, 0.03, 0.14, -0.4, 0.52, 0.08, 0.11, 0.075).cap(-0.4, 0.52, 0.08, -0.1, 0.94, 0.04, 0.075, 0.05).cap(-0.5, 0.05, 0.14, -0.68, 0.03, 0.24, 0.06, 0.035).cap(0.54, 0.03, 0.12, 0.42, 0.5, 0.06, 0.11, 0.075).cap(0.42, 0.5, 0.06, 0.1, 0.92, 0.02, 0.075, 0.05).cap(0.52, 0.05, 0.12, 0.7, 0.03, 0.24, 0.06, 0.035);
        m.k(0.05).col(278e4).ball(-0.36, 0.84, -0.28, 0.33).ball(0.08, 0.98, -0.32, 0.35).ball(0.5, 0.8, -0.26, 0.31).col(3638640).ball(-0.7, 0.66, -0.02, 0.25).ball(0.74, 0.62, -0.04, 0.24).ball(0, 0.9, -0.1, 0.2).col(5219196).ball(-0.46, 0.97, 0.05, 0.24).ball(-0.14, 1.1, 0.02, 0.23).ball(0.2, 1.09, 0.02, 0.23).ball(0.5, 0.93, 0.04, 0.22).col(8177557).ball(-0.2, 1.27, 0, 0.13).ball(0.26, 1.25, 0, 0.12).ball(-0.58, 1.12, 0.06, 0.11).ball(0.62, 1.06, 0.04, 0.1);
        m.k(0).col(924198).ell(0, 0.3, -0.06, 0.33, 0.42, 0.1).col(13218958).ell(-0.02, 0.02, 0.24, 0.13, 0.045, 0.08).ell(0.07, 0.02, 0.44, 0.12, 0.045, 0.075).ell(-0.03, 0.02, 0.64, 0.1, 0.045, 0.07).col(14221232, 0.9).ball(-0.14, 0.5, 0.08, 0.028).ball(0.1, 0.3, 0.1, 0.028).ball(0.02, 0.64, 0.08, 0.024).col(14263654).cap(0.62, 0, 0.42, 0.62, 0.26, 0.42, 0.024).box(0.62, 0.27, 0.44, 0.1, 0.06, 0.02, 0.01, { rot: [0, -10, 6] });
      });
      prop("w_observatory", 39, (m) => {
        m.k(0.08).col(15134458).ell(-0.04, 0.03, 0.06, 0.6, 0.11, 0.48).ell(0.26, 0.02, -0.12, 0.4, 0.1, 0.36).k(0).col(9938120).cyl(0, 0.36, 0, 0.38, 0.28, 0.03).col(14727260).torus(0, 0.64, 0, 0.385, 0.034).col(5926320).ball(0, 0.68, 0, 0.385).col(16054526).ell(-0.13, 0.92, -0.06, 0.25, 0.13, 0.24).col(1317428).box(0.08, 0.84, 0.2, 0.075, 0.24, 0.14, 0.02, { rot: [-40, 0, 0] }).col(14727260).cap(0.08, 0.8, 0.1, 0.1, 1.14, 0.5, 0.075, 0.095).col(12574975, 0.8).ball(0.102, 1.16, 0.525, 0.075).col(9066040).box(-0.02, 0.27, 0.38, 0.09, 0.17, 0.04, 0.02).col(WARM, 0.9).box(0.22, 0.4, 0.33, 0.055, 0.08, 0.03, 0.01).box(-0.25, 0.4, 0.31, 0.055, 0.08, 0.03, 0.01);
        m.col(12832224).box(-0.02, 0.1, 0.5, 0.1, 0.03, 0.08, 0.01).box(-0.02, 0.06, 0.62, 0.12, 0.03, 0.07, 0.01).col(4161656).cone(0.6, 0.28, 0.02, 0.14, 0.02, 0.18, 0.02).col(16054526).cone(0.6, 0.4, 0.02, 0.095, 0.01, 0.12, 0.015);
      });
      prop("chest", 25, (m, v) => {
        m.bone("lid", [0, 0.3, -0.19]);
        const wd = 11036991, br = 15251282;
        m.on("root").k(0).col(wd).box(0, 0.16, 0, 0.32, 0.16, 0.21, 0.03).col(br).box(-0.22, 0.16, 0, 0.04, 0.175, 0.225, 0.02).box(0.22, 0.16, 0, 0.04, 0.175, 0.225, 0.02).box(0, 0.03, 0, 0.33, 0.03, 0.222, 0.015);
        const o = v.open ? { rot: [-105, 0, 0] } : void 0, L = (x, r, hw, c) => v.open ? m.col(c).cyl(x, 0.42, -0.3, r, hw, 0.02, { rot: [0, 0, 90] }) : m.col(c).cyl(x, 0.31, 0, r, hw, 0.02, { rot: [0, 0, 90] });
        if (v.open) {
          m.col(1840674).box(0, 0.32, 0, 0.27, 0.012, 0.16, 5e-3).col(16767370, 0.75).ell(0, 0.315, 0, 0.2, 0.03, 0.11).on("lid").col(wd).box(0, 0.5, -0.27, 0.32, 0.2, 0.06, 0.05, { rot: [-14, 0, 0] }).col(br).box(-0.22, 0.5, -0.27, 0.04, 0.215, 0.075, 0.03, { rot: [-14, 0, 0] }).box(0.22, 0.5, -0.27, 0.04, 0.215, 0.075, 0.03, { rot: [-14, 0, 0] });
        } else {
          m.on("lid").col(wd).cyl(0, 0.31, 0, 0.215, 0.32, 0.03, { rot: [0, 0, 90] }).col(br).cyl(-0.22, 0.31, 0, 0.23, 0.04, 0.015, { rot: [0, 0, 90] }).cyl(0.22, 0.31, 0, 0.23, 0.04, 0.015, { rot: [0, 0, 90] }).box(0, 0.31, 0.21, 0.32, 0.022, 0.02, 0.01).box(0, 0.29, 0.225, 0.07, 0.08, 0.03, 0.02).col(3811886).ball(0, 0.28, 0.255, 0.025);
        }
      });
      prop("signpost", 34, (m) => {
        m.k(0).col(9068357).cap(0.01, 0, -0.03, -0.02, 0.84, -0.03, 0.045, 0.038).col(13146726).box(-0.01, 0.56, 0.02, 0.33, 0.19, 0.035, 0.03, { rot: [-6, 0, 3] }).col(10646602).box(-0.01, 0.79, 0.01, 0.38, 0.035, 0.09, 0.02, { rot: [8, 0, 3] });
        m.col(6964786).cap(-0.22, 0.64, 0.062, 0.18, 0.66, 0.062, 0.018).cap(-0.22, 0.56, 0.058, 0.1, 0.575, 0.058, 0.018).cap(-0.22, 0.48, 0.052, 0.2, 0.5, 0.052, 0.018).col(6074487).ell(0.12, 0.04, 0.06, 0.1, 0.05, 0.06).ell(-0.1, 0.03, 0.04, 0.08, 0.04, 0.06);
      });
      prop("stairs_up", 28, (m) => {
        m.k(0);
        for (let i = 0; i < 5; i++) m.col([8946815, 9867660, 10788760, 11841190, 12893876][i]).box(0, 0.16 * (i + 1) / 2, 0.4 - i * 0.2, 0.39, 0.08 * (i + 1), 0.11, 0.02);
        m.col(8091506).box(-0.45, 0.3, 0, 0.055, 0.32, 0.5, 0.03, { rot: [18, 0, 0] }).box(0.45, 0.3, 0, 0.055, 0.32, 0.5, 0.03, { rot: [18, 0, 0] }).col(11051932).box(-0.45, 0.12, 0.47, 0.075, 0.17, 0.075, 0.03).box(0.45, 0.12, 0.47, 0.075, 0.17, 0.075, 0.03).col(16767370, 0.3).box(0, 0.806, -0.43, 0.33, 0.012, 0.06, 5e-3);
      });
      prop("stairs_down", 31, (m) => {
        m.k(0).col(10130831).box(-0.455, 0.08, -0.02, 0.055, 0.1, 0.49, 0.025).box(0.455, 0.08, -0.02, 0.055, 0.1, 0.49, 0.025).box(0, 0.08, -0.45, 0.5, 0.1, 0.055, 0.025).col(12630704).box(0, 0.035, 0.455, 0.5, 0.05, 0.045, 0.02);
        [11512484, 9012874, 6447210, 4341840, 2107194, 724504].forEach((c, i) => m.col(c).box(0, 0.045 - i * 7e-3, 0.335 - i * 0.147, 0.405, 0.045 - i * 3e-3, 0.064, 0.01));
        m.col(724504).box(0, 5e-3, -0.02, 0.405, 0.015, 0.4, 5e-3);
      });
      prop("gate", 37, (m) => {
        m.k(0).col(9078928);
        for (let i = 0; i < 5; i++) m.cap(-0.36 + i * 0.18, 0.02, 0, -0.36 + i * 0.18, 1.2, 0, 0.034).cone(-0.36 + i * 0.18, 1.27, 0, 0.055, 6e-3, 0.075, 6e-3);
        m.col(7631484).box(0, 0.22, 0, 0.49, 0.04, 0.05, 0.015).box(0, 0.68, 0, 0.49, 0.045, 0.055, 0.015).box(0, 1.08, 0, 0.49, 0.04, 0.05, 0.015).col(13672528).torus(0, 0.68, 0.07, 0.1, 0.025, { rot: [90, 0, 0] }).col(6052452).box(-0.47, 0.62, 0, 0.035, 0.62, 0.055, 0.015).box(0.47, 0.62, 0, 0.035, 0.62, 0.055, 0.015);
      });
      prop("lever", 32, (m, v) => {
        m.bone("arm", [0, 0.16, 0]);
        const s = v.on ? 1 : -1;
        m.k(0).col(9867660).box(0, 0.06, 0, 0.26, 0.07, 0.18, 0.03).col(8026240).box(0, 0.15, 0, 0.16, 0.06, 0.1, 0.03).col(2764864).box(0, 0.205, 0, 0.12, 0.01, 0.03, 5e-3).on("arm").col(11973296).cap(0, 0.16, 0, s * 0.2, 0.52, 0, 0.035, 0.03).col(v.on ? 16762458 : 13128252, v.on ? 0.8 : 0).ball(s * 0.22, 0.56, 0, 0.075);
      });
      prop("mirror", 34, (m, v) => {
        const a = v.d ? -45 : 45, S7 = Math.sin(a / 57.3), C8 = Math.cos(a / 57.3);
        m.k(0).col(8683914).cyl(0, 0.04, 0, 0.24, 0.05, 0.02).col(13212242).cap(0, 0.06, 0, 0, 0.22, 0, 0.04).col(14265180).torus(0, 0.58, 0, 0.33, 0.05, { rot: [90, a, 0] }).cap(-C8 * 0.35, 0.5, S7 * 0.35, 0, 0.16, 0, 0.03).cap(C8 * 0.35, 0.5, -S7 * 0.35, 0, 0.16, 0, 0.03);
        m.col(13495028, 0.22).cyl(0, 0.58, 0, 0.31, 0.025, 0.01, { rot: [90, a, 0] }).col(16777215, 0.5).cap(-C8 * 0.16 + S7 * 0.03, 0.5, S7 * 0.16 + C8 * 0.03, -C8 * 0.02 + S7 * 0.03, 0.74, S7 * 0.02 + C8 * 0.03, 0.025).cap(-C8 * 0.16 - S7 * 0.03, 0.74, S7 * 0.16 - C8 * 0.03, -C8 * 0.02 - S7 * 0.03, 0.5, S7 * 0.02 - C8 * 0.03, 0.025).col(14265180).ball(0, 0.96, 0, 0.05);
      });
      prop("beam_src", 26, (m) => {
        m.k(0).col(8683914).cyl(0, 0.05, 0, 0.25, 0.06, 0.02).col(7631484).cap(0, 0.08, 0, 0, 0.34, 0, 0.06, 0.05).col(13212242).cyl(0, 0.5, -0.02, 0.2, 0.26, 0.03, { rot: [90, 0, 0] }).col(9071164).torus(0, 0.5, -0.12, 0.2, 0.03, { rot: [90, 0, 0] }).torus(0, 0.5, 0.1, 0.2, 0.03, { rot: [90, 0, 0] }).col(7631484).cone(0, 0.5, 0.29, 0.22, 0.25, 0.05, 0.02, { rot: [90, 0, 0] }).col(16773304, 1).cyl(0, 0.5, 0.32, 0.19, 0.03, 0.015, { rot: [90, 0, 0] }).col(13212242).cone(0, 0.73, -0.1, 0.05, 0.03, 0.06, 0.01);
      });
      prop("crystal_sw", 33, (m, v) => {
        m.k(0).col(9867660).cyl(0, 0.06, 0, 0.28, 0.07, 0.025).col(8026240).cyl(0, 0.16, 0, 0.2, 0.05, 0.02);
        const c = v.on ? [10482943, 0.8] : [6258592, 0.02], d = v.on ? [15269375, 1] : [8824516, 0.04];
        m.col(...c).cone(0, 0.38, 0, 0.11, 0.13, 0.16, 0.01).cone(0, 0.65, 0, 0.13, 8e-3, 0.13, 5e-3).col(...d).cone(0.13, 0.3, 0.05, 0.06, 8e-3, 0.15, 5e-3, { rot: [10, 0, -24] }).cone(-0.13, 0.29, 0.04, 0.055, 8e-3, 0.13, 5e-3, { rot: [10, 0, 26] }).cone(0.02, 0.28, 0.13, 0.05, 8e-3, 0.12, 5e-3, { rot: [28, 0, 0] });
      });
      prop("block", 23, (m) => {
        m.k(0).col(15722224).box(0, 0.43, 0, 0.445, 0.43, 0.445, 0.07).col(13877718).box(0, 0.42, 0.43, 0.31, 0.28, 0.03, 0.03).col(16777215).cap(-0.2, 0.37, 0.47, -0.07, 0.48, 0.47, 0.038).cap(-0.07, 0.48, 0.47, 0.07, 0.37, 0.47, 0.038).cap(0.07, 0.37, 0.47, 0.2, 0.48, 0.47, 0.038);
        m.col(16777215).box(-0.02, 0.855, -0.02, 0.3, 0.02, 0.3, 0.02).col(14470624).box(0, 0.865, 0, 0.19, 0.02, 0.19, 0.02).col(15317448).box(0.41, 0.8, 0.38, 0.065, 0.085, 0.065, 0.02, { rot: [20, 30, 10] }).box(-0.42, 0.12, 0.41, 0.055, 0.07, 0.05, 0.02, { rot: [10, 20, 30] });
      });
      prop("plate", 28, (m, v) => {
        const y = v.on ? -0.03 : 0, g = v.on ? [16765562, 0.7] : [7315408, 0.1];
        m.k(0).col(8881292).box(0, 0.015, 0, 0.46, 0.02, 0.46, 0.01).col(12104880).box(0, 0.055 + y, 0, 0.37, 0.035, 0.37, 0.015).col(...g).torus(0, 0.092 + y, 0, 0.22, 0.03).ball(0, 0.08 + y, 0, 0.07);
      });
      prop("star_tile", 32, (m, v) => {
        m.k(0).col(4609164).cyl(0, 0.015, 0, 0.44, 0.022, 0.01).col(9082820).torus(0, 0.03, 0, 0.41, 0.022).col(v.on ? 16769674 : 11122396, v.on ? 0.9 : 0.06);
        for (let i = 0; i < 5; i++) {
          const q = i * 1.2566;
          m.cap(0, 0.035, 0, Math.sin(q) * 0.29, 0.035, -Math.cos(q) * 0.29, 0.075, 0.012);
        }
      });
      prop("whirl", 33, (m) => {
        m.bone("a", [0, 0, 0]).bone("b", [0, 0, 0]);
        const arm = (r0, n, q0, c, g) => {
          m.col(c, g);
          let p = null;
          for (let i = 0; i <= n; i++) {
            const f = i / n, r = r0 * (1 - f * 0.86), q = q0 + f * 4.6, P5 = [Math.sin(q) * r, 0.1 - f * 0.06, Math.cos(q) * r];
            if (p) m.cap(...p, ...P5, 0.045 * (1 - f * 0.4), 0.04 * (1 - f * 0.4));
            p = P5;
          }
        };
        m.on("a").k(0.02).col(1851238, 0.1).cyl(0, 0.012, 0, 0.46, 0.012, 5e-3);
        for (const q of [0, 2.09, 4.19]) arm(0.44, 9, q, 7327976, 0.45);
        m.on("b").col(15269375, 0.9).ball(0, 0.06, 0, 0.07);
        for (const q of [1, 3.1, 5.2]) m.ball(Math.sin(q) * 0.3, 0.1, Math.cos(q) * 0.3, 0.03);
      }, (t) => ({ a: { r: [0, t * 1.6, 0] }, b: { r: [0, t * 2.7, 0], p: [0, Math.sin(t * 2) * 0.02, 0] } }));
      prop("door_house", 38, (m) => {
        m.k(0).col(11037248).box(-0.46, 0.33, -0.05, 0.06, 0.34, 0.07, 0.02).box(0.46, 0.33, -0.05, 0.06, 0.34, 0.07, 0.02).col(15776888).box(-0.46, 0.68, -0.05, 0.08, 0.035, 0.09, 0.015).box(0.46, 0.68, -0.05, 0.08, 0.035, 0.09, 0.015).col(13601874).box(0, 0.02, -0.04, 0.42, 0.03, 0.07, 0.01);
        m.col(8368372, 0.22).box(0, 4e-3, -0.26, 0.37, 0.012, 0.18, 4e-3).col(6986464, 0.12).box(0, 3e-3, -0.52, 0.34, 0.01, 0.1, 4e-3).col(6064848, 0.05).box(0, 2e-3, -0.68, 0.3, 9e-3, 0.07, 4e-3).col(13914938).box(0, 0.012, -0.38, 0.26, 0.018, 0.15, 6e-3).col(16769192).box(0, 0.014, -0.46, 0.262, 0.02, 0.024, 4e-3).box(0, 0.014, -0.3, 0.262, 0.02, 0.024, 4e-3);
      });
    }
  });

  // js/models/den.js
  var den_exports = {};
  var TAU, A, mx, WH, dg, mixP, tube, ring, slab, plume, glare, grow, mantle, shine, lids, DR, kago, toro;
  var init_den = __esm({
    "js/models/den.js"() {
      init_sdf();
      init_tomo();
      init_props1();
      TAU = Math.PI * 2;
      A = Math.abs;
      mx = Math.max;
      WH = 16777215;
      dg = Math.PI / 180;
      mixP = (a, b, k) => a.map((q, i) => q + (b[i] - q) * k);
      tube = (m, p, o) => {
        for (let i = 1; i < p.length; i++) {
          const a = p[i - 1], b = p[i];
          m.cap(a[0], a[1], a[2], b[0], b[1], b[2], a[3], b[3], o);
        }
        return m;
      };
      ring = (n, f, o = 0) => {
        for (let i = 0; i < n; i++) {
          const a = (i + o) * TAU / n;
          f(S(a), C(a), i, a * D);
        }
      };
      slab = (m, a, b, w, th, up = [0, 0, 1], o = {}) => {
        const d = b.map((q, i) => q - a[i]), L = Math.hypot(...d), X = d.map((q) => q / L), e = up[0] * X[0] + up[1] * X[1] + up[2] * X[2];
        let Y = up.map((q, i) => q - X[i] * e);
        const l = Math.hypot(...Y);
        Y = Y.map((q) => q / l);
        const Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]];
        return m.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, L / 2, th, w, 8e-3, { ...o, rot: [Math.asin(-Z[1]) * D, Math.atan2(Z[0], Z[2]) * D, Math.atan2(X[1], Y[1]) * D] });
      };
      plume = (m, a, b, w, core, edge, g = 0.5, up = [0, 0, 1], o = M, e = 0.7) => {
        m.col(edge, g);
        flat(m, a, b, w, 0.017, up, o);
        m.col(core);
        flat(m, mixP(a, b, -0.03), mixP(a, b, 0.93), w * e, 0.03, up, o);
      };
      glare = (m, x, y, z, r, iris, o = {}) => {
        const a = m.prims.length, t = o.turn ?? 24, R2 = { mir: true, rot: [0, t, 0] }, Q = { ...R2, paint: true };
        m.on("eyeL").k(0).col(o.dk ?? 1183264).ell(x, y, z, r * 1.05, r, r * 0.6, R2);
        const b = m.prims.length;
        (m._gl ||= []).push(() => {
          keep(m, a, b, 7e-3);
          m.col(iris, o.g ?? 1).ell(x, y - r * 0.05, z + r * 0.1, r * 0.76, r * 0.72, r * 1.1, Q).col(o.dk ?? 1183264).ell(x - r * 0.1, y, z + r * 0.1, r * (o.pw ?? 0.26), r * 0.46, r * 1.4, Q);
          const T4 = t * dg;
          for (const q of [1, -1]) m.col(WH, 0.8).ball(q * x + S(q * T4) * r * 0.55 - r * 0.3 * C(T4), y + r * 0.36, z + C(T4) * r * 0.55, r * 0.24, P);
        });
      };
      grow = (m, names, o, k) => {
        const set = new Set(names.map((n) => m.bi[n]));
        for (const q of m.prims) if (set.has(q.bone)) {
          q.cx = o[0] + (q.cx - o[0]) * k;
          q.cy = o[1] + (q.cy - o[1]) * k;
          q.cz = o[2] + (q.cz - o[2]) * k;
          for (const f of ["a", "bb", "cc", "ax", "ay", "az", "bx", "by", "bz", "r1", "r2", "rd", "ext", "shell", "k"]) if (q[f]) q[f] *= k;
        }
        for (const i of set) m.bones[i].p = m.bones[i].p.map((v, j) => o[j] + (v - o[j]) * k);
      };
      mantle = (m, rows, edge, g = 0.35, bend = 2, dx = 0.098) => {
        m.k(4e-3);
        for (const [y, n, z, r, c] of rows) for (let i = 0; i < n; i++) {
          const x = (i - (n - 1) / 2) * dx, Z = z + x * x * bend;
          m.col(edge, g).ell(x, y - 0.024, Z + 0.01, r * 0.88, r * 1.12, 0.032).col(c).ell(x, y + 4e-3, Z - 4e-3, r * 0.78, r * 1.05, 0.037);
        }
      };
      shine = (m) => {
        for (const f of m._gl || []) f();
      };
      lids = (t, s, b, p = 4.6) => {
        const v = mx(0.08, (t % p < 0.13 ? 0.1 : 1) - b.z * 0.5 - b.d - (s.sleep || 0) * 0.92);
        return { eyeL: { s: [1, v, 1] }, eyeR: { s: [1, v, 1] } };
      };
      DR = [[0, 0], [1, 35], [-1, 35], [1, 70], [-1, 70]].map(([q, a]) => [S(q * a * dg) * 0.95, 1.05 + C(a * dg) * 0.95, -0.4, q * a]);
      model("den_rai", { res: 158, h: 2, fly: 0.3, hit: 0.95, size: 1.3 }, (m) => {
        const IN = 3093640, DK3 = 1776716, LT2 = 6121686, GD2 = 16763194, GP = 16771494, CR2 = 16180932, RD3 = 11546684, IK = 1381166;
        m.bone("body", [0, 0.8, 0]).bone("head", [0, 1.2, 0.08], "body").boneLR("eye", [0.082, 1.375, 0.27], "head").bone("jaw", [0, 1.29, 0.26], "head").bone("crest", [0, 1.48, 0.06], "head").boneLR("wa", [0.2, 1.04, -0.04], "body").boneLR("wb", [0.8, 1.2, -0.08], "wa").bone("arc", [0, 1.02, -0.34], "body").bone("d0", DR[0], "arc").boneLR("d1", DR[1], "arc").boneLR("d2", DR[3], "arc").bone("tail", [0, 0.62, -0.2], "body").boneLR("tl", [0.05, 0.62, -0.2], "tail").boneLR("leg", [0.12, 0.6, 0.04], "body");
        m.on("body").k(0.06).col(IN).ell(0, 0.8, -0.02, 0.23, 0.29, 0.22).ell(0, 0.99, 0.06, 0.22, 0.2, 0.19).cap(0, 1.08, 0.05, 0, 1.26, 0.1, 0.165, 0.13).cap(0, 0.7, -0.08, 0, 0.6, -0.24, 0.16, 0.1);
        m.k(4e-3);
        for (const [y, n, z, r] of [[0.64, 3, 0.185, 0.062], [0.73, 4, 0.215, 0.064], [0.83, 5, 0.235, 0.064], [0.93, 4, 0.258, 0.064], [1.02, 5, 0.252, 0.06], [1.1, 4, 0.235, 0.055]]) for (let i = 0; i < n; i++) {
          const x = (i - (n - 1) / 2) * 0.092, Z = z - x * x * 2.1;
          m.col(GD2, 0.35).ell(x, y - 0.022, Z - 0.012, r * 0.86, r * 1.1, 0.03).col(i % 2 ? IN : 3883684).ell(x, y + 4e-3, Z + 2e-3, r * 0.78, r * 1.04, 0.034);
        }
        m.on("head").k(0.035).col(IN).ell(0, 1.375, 0.12, 0.165, 0.15, 0.175).k(0.02).col(CR2).ell(0, 1.31, 0.19, 0.118, 0.085, 0.1).k(0.012).col(DK3).cap(0.1, 1.375, 0.235, 0.125, 1.23, 0.16, 0.046, 0.022, M).ell(0.085, 1.372, 0.232, 0.064, 0.058, 0.05, M);
        m.k(0.012).col(GD2, 0.1).cap(0, 1.335, 0.27, 0, 1.325, 0.355, 0.052, 0.042).cap(0, 1.325, 0.355, 0, 1.24, 0.4, 0.042, 8e-3).k(0).col(IK).ball(0.03, 1.35, 0.325, 0.011, PM).k(0.012).on("jaw").col(14260772).cap(0, 1.285, 0.26, 0, 1.262, 0.345, 0.034, 0.016);
        m.on("head").k(8e-3).col(GD2, 0.7).cap(0.028, 1.408, 0.29, 0.155, 1.45, 0.2, 0.02, 0.02, M);
        spike(m, [0.145, 1.448, 0.205], [0.27, 1.53, 0.02], 0.027, M);
        m.on("crest").k(0.012).col(DK3);
        flat(m, [0, 1.46, 0.08], [0, 1.64, -0.12], 0.05, 0.034, [1, 0, 0]);
        flat(m, [0.05, 1.46, 0.05], [0.12, 1.62, -0.17], 0.045, 0.03, [1, 0, 0.2], M);
        m.k(0).col(GD2, 0.8);
        slab(m, [0, 1.5, 0.09], [0, 1.62, -0.03], 0.034, 0.036, [1, 0, 0]);
        m.k(0.03).on("waL").col(IN).cap(0.17, 1.04, -0.03, 0.8, 1.2, -0.08, 0.115, 0.078, M).on("wbL").cap(0.8, 1.2, -0.08, 1.2, 1.15, -0.05, 0.078, 0.04, M);
        const wing = (b, x, y, an, L, w, bolt2) => {
          const d = [C(an * dg), S(an * dg), 0], n = [-d[1], d[0], 0], z = -0.075, at = (l, s = 0) => [x + d[0] * l + n[0] * s, y + d[1] * l + n[1] * s, z + l * 0.1];
          m.on(b).k(4e-3);
          plume(m, at(-0.03), at(L), w, IN, GD2, 0.5);
          m.col(DK3);
          flat(m, at(0), at(L * 0.55), w * 0.5, 0.036, [0, 0, 1], M);
          if (bolt2) {
            m.k(0).col(GD2, 0.85);
            slab(m, at(L * 0.8, 0.045), at(L * 1, -0.03), 0.04, 0.022, void 0, M);
            slab(m, at(L * 0.97, 0.045), at(L * 1.17, -0.03), 0.033, 0.021, void 0, M);
            spike(m, at(L * 1.12, 0.025), at(L * 1.4, 0), 0.036, M);
          }
        };
        for (const [x, y, an, L] of [[1.13, 1.16, 24, 0.4], [1.1, 1.14, 5, 0.47], [1.04, 1.13, -14, 0.5], [0.98, 1.14, -32, 0.5], [0.91, 1.15, -50, 0.47], [0.84, 1.16, -66, 0.43]]) wing("wbL", x, y, an, L, 0.078, 1);
        for (const [x, y, an, L] of [[0.74, 1.15, -78, 0.47], [0.62, 1.12, -83, 0.45], [0.5, 1.09, -86, 0.42], [0.38, 1.05, -88, 0.37]]) wing("waL", x, y, an, L, 0.076, 0);
        m.k(6e-3);
        for (const [b, x, y, an] of [["waL", 0.3, 1.05, -86], ["waL", 0.43, 1.09, -84], ["waL", 0.56, 1.13, -82], ["waL", 0.69, 1.17, -78], ["wbL", 0.82, 1.19, -66], ["wbL", 0.93, 1.18, -46], ["wbL", 1.03, 1.17, -26], ["wbL", 1.11, 1.17, -4]]) {
          const d = [C(an * dg), S(an * dg), 0.06], q = (l) => [x + d[0] * l, y + d[1] * l, -0.075 + d[2] * l];
          m.on(b).col(GD2, 0.3);
          flat(m, q(0), q(0.235), 0.066, 0.046, [0, 0, 1], M);
          m.col(LT2);
          flat(m, q(-0.02), q(0.212), 0.056, 0.054, [0, 0, 1], M);
        }
        m.k(4e-3);
        for (const [x, y] of [[0.27, 1.11], [0.39, 1.14], [0.51, 1.17], [0.63, 1.2], [0.74, 1.225]]) for (const z of [5e-3, -0.1]) m.on("waL").col(GD2, 0.35).ell(x + 0.012, y - 0.02, z * 0.8, 0.062, 0.072, 0.05, M).col(4870840).ell(x, y, z, 0.056, 0.066, 0.056, M);
        m.on("wbL").k(0.01).col(GD2, 0.5).ball(0.8, 1.22, -0.07, 0.078, M).k(0).col(GP, 1).ball(0.8, 1.225, 0, 0.036, M);
        m.on("arc").k(0).col(GD2, 0.35);
        {
          const L = [];
          for (let a = -88; a <= 88.1; a += 11) L.push([S(a * dg) * 0.95, 1.05 + C(a * dg) * 0.95, -0.42, 0.026]);
          tube(m, L);
          for (const q of [1, -1]) {
            m.ball(q * 0.95, 1.07, -0.38, 0.055);
            spike(m, [q * 0.95, 1.06, -0.38], [q * 0.87, 0.89, -0.38], 0.045);
          }
        }
        mantle(m.on("body"), [[0.66, 3, -0.265, 0.06, IN], [0.76, 4, -0.245, 0.066, 3883684], [0.87, 5, -0.24, 0.068, IN], [0.98, 4, -0.185, 0.066, 3883684], [1.08, 5, -0.155, 0.062, IN], [1.17, 3, -0.115, 0.056, 3883684]], GD2);
        DR.forEach(([x, y, z, a], i) => {
          const r = i ? 0.152 : 0.185, R9 = { rot: [90, 0, 0] }, b = ["d0", "d1L", "d1R", "d2L", "d2R"][i];
          m.on(b).k(0).col(RD3).cyl(x, y, z, r * 0.97, 0.07, 0.02, R9).col(CR2, 0.28).cyl(x, y, z, r * 0.82, 0.088, 0.012, R9).col(GD2, 0.4).torus(x, y, z + 0.066, r * 0.92, r * 0.13, R9).torus(x, y, z - 0.066, r * 0.92, r * 0.13, R9);
          ring(8, (s, c) => m.ball(x + s * r * 0.93, y + c * r * 0.93, z + 0.09, r * 0.085));
          m.col(IN);
          for (const zz of [z + 0.088, z - 0.088]) {
            const q = (u, v, w) => [x + u * r, y + v * r, zz, r * w];
            tube(m, [q(0.3, 0.56, 0.13), q(-0.24, -0.02, 0.17), q(0.24, 0.06, 0.17), q(-0.3, -0.56, 0.06)], P);
          }
          void a;
        });
        const shide = (b, an, n, l0) => {
          const d = [S(an * dg) * 0.86, -C(an * dg) * 0.86, -0.5], h = 0.15, q = [C(an * dg), S(an * dg), 0];
          m.on(b).k(0);
          for (let i = 0; i < n; i++) {
            const o = i % 2 ? 0.034 : -0.034, at = (l) => [d[0] * l + q[0] * o, 0.64 + d[1] * l + q[1] * o, -0.24 + d[2] * l];
            m.col(i % 2 ? 16768908 : GP, 0.22 + i * 0.05);
            slab(m, at(l0 + i * h), at(l0 + i * h + h * 1.1), 0.066, 0.017, [0, 0.45, 1]);
          }
        };
        shide("tail", 0, 6, 0);
        shide("tlL", 29, 5, 0.06);
        shide("tlR", -29, 5, 0.06);
        shide("tlL", 58, 4, 0.08);
        shide("tlR", -58, 4, 0.08);
        m.on("tail").col(RD3).cap(-0.12, 0.64, -0.235, 0.12, 0.64, -0.235, 0.04).col(GD2, 0.4).ball(0, 0.64, -0.27, 0.05);
        m.on("legL").k(0.03).col(IN).ell(0.125, 0.6, 0.05, 0.1, 0.16, 0.12, M).k(4e-3).col(GD2, 0.3).ell(0.127, 0.515, 0.085, 0.08, 0.06, 0.08, M).k(0.012).col(15773744).cap(0.13, 0.48, 0.1, 0.14, 0.35, 0.17, 0.04, 0.035, M);
        for (const [x, z, y] of [[-0.075, 0.1, -0.03], [0, 0.135, -0.02], [0.075, 0.1, -0.03], [0, -0.1, -0.05]]) {
          m.col(15773744).k(0.01).cap(0.14, 0.34, 0.17, 0.14 + x, 0.34 + y, 0.17 + z, 0.034, 0.026, M).k(0).col(IK);
          spike(m, [0.14 + x * 0.95, 0.34 + y, 0.17 + z * 0.95], [0.14 + x * 1.35, 0.245 + y, 0.17 + z * 1.35], 0.03, M, 0.014);
        }
        m.on("head").col(GD2, 0.7).cap(0, 1.45, 0.285, 0, 1.52, 0.16, 0.018, 0.024, P);
        glare(m, 0.087, 1.37, 0.254, 0.05, 16769626, { turn: 28, pw: 0.32 });
        shine(m);
        grow(m, ["head", "eyeL", "eyeR", "jaw", "crest"], [0, 1.2, 0.1], 1.34);
      }, (t, s) => {
        const b = base(t, s, { fly: 1, ba: 0.045, bf: 1.5 }), w = S(t * 2.2), f = w * 0.16 + b.c * 0.5 - b.p * 0.75 - b.g * 0.5 + b.d * -0.5, beat = (i) => {
          const k = (t * 0.8 + i * 0.2) % 1;
          return 1 + mx(0, 1 - k * 7) * 0.1 + b.c * 0.1 * A(S(t * 14 + i * 1.3)) + b.p * 0.16;
        }, D22 = (i) => ({ s: beat(i), r: [0, 0, S(t * 1.1 + i) * 0.03] });
        return {
          root: b.root,
          body: { r: [-b.c * 0.22 + b.p * 0.45 + w * 0.015, 0, b.z * 0.15] },
          head: { r: [b.c * 0.12 - b.p * 0.35 + b.z * 0.3 + S(t * 1.1) * 0.03 + (s.sleep || 0) * 0.3, S(t * 0.55) * 0.2 * (1 - b.c), S(t * 0.8) * 0.04] },
          ...lids(t, s, b),
          jaw: { r: [b.p * 0.5 + b.u * 0.3 + b.c * 0.12, 0, 0] },
          crest: { r: [S(t * 2.4) * 0.06 - b.p * 0.35 + b.c * 0.25, 0, 0] },
          waL: { r: [0, -b.p * 0.45, f] },
          waR: { r: [0, b.p * 0.45, -f] },
          wbL: { r: [0, -b.p * 0.4, S(t * 2.2 - 0.7) * 0.13 + b.c * 0.28 - b.p * 0.35 - b.g * 0.7] },
          wbR: { r: [0, b.p * 0.4, -S(t * 2.2 - 0.7) * 0.13 - b.c * 0.28 + b.p * 0.35 + b.g * 0.7] },
          arc: { r: [S(t * 1.3) * 0.02 - b.p * 0.2, 0, S(t * 0.7) * 0.04], s: 1 + b.c * 0.08 - b.d * 0.3 },
          d0: D22(0),
          d1L: D22(1),
          d1R: D22(2),
          d2L: D22(3),
          d2R: D22(4),
          tail: { r: [S(t * 1.7) * 0.07 + b.p * 0.4, 0, S(t * 1.2) * 0.04] },
          tlL: { r: [S(t * 1.9 - 0.6) * 0.08, 0, S(t * 1.6) * 0.06 + b.c * 0.15] },
          tlR: { r: [S(t * 1.9 - 1.2) * 0.08, 0, -S(t * 1.6 + 0.5) * 0.06 - b.c * 0.15] },
          legL: { r: [S(t * 1.5) * 0.06 - b.p * 0.9, 0, 0] },
          legR: { r: [S(t * 1.5 + 0.8) * 0.06 - b.p * 0.9, 0, 0] }
        };
      });
      model("den_kori", { res: 158, h: 2.35, hit: 1.1, size: 1.35 }, (m) => {
        const W = 16186367, W2 = 14216442, IC = 10804470, BL = 6272234, DP = 3832008, IK = 2502734, LG = 3357788, CY = 10482943;
        m.bone("body", [0, 1, 0]).bone("n1", [0, 1.12, 0.18], "body").bone("n2", [0, 1.5, 0.24], "n1").bone("head", [0, 1.88, 0.2], "n2").boneLR("eye", [0.062, 1.955, 0.285], "head").bone("gem", [0, 2.05, 0.2], "head").boneLR("wa", [0.13, 1.14, -0.05], "body").boneLR("wb", [0.62, 1.66, -0.1], "wa").boneLR("wc", [1.14, 1.8, -0.07], "wb").bone("tail", [0, 1.02, -0.26], "body").boneLR("tl", [0.1, 1, -0.4], "tail").bone("legL", [0.085, 0.88, 0]).bone("legR", [-0.085, 0.88, 0], "body").bone("mote", [0, 1.1, 0], "body");
        m.on("body").k(0.06).col(W).ell(0, 1, -0.04, 0.19, 0.185, 0.27, { rot: [-14, 0, 0] }).ball(0, 1.06, 0.1, 0.155).k(8e-3);
        for (const [y, n, z, r] of [[0.93, 3, 0.165, 0.055], [1.01, 4, 0.215, 0.055], [1.09, 3, 0.235, 0.052]]) for (let i = 0; i < n; i++) {
          const x = (i - (n - 1) / 2) * 0.082;
          m.col(IC, 0.2).ell(x, y - 0.018, z - 0.01 - x * x * 2.4, r * 0.85, r * 1.1, 0.03).col(W).ell(x, y + 6e-3, z - x * x * 2.4, r * 0.8, r, 0.034);
        }
        const NK = [[0, 1.08, 0.15, 0.13], [0, 1.2, 0.25, 0.104], [0, 1.34, 0.3, 0.088], [0, 1.5, 0.27, 0.08], [0, 1.66, 0.2, 0.076], [0, 1.8, 0.165, 0.08], [0, 1.9, 0.18, 0.1]];
        m.k(0.03).on("n1").col(W);
        tube(m, NK.slice(0, 4));
        m.on("n2").col(W);
        tube(m, NK.slice(3));
        m.on("n1").k(0).col(CY, 0.8).torus(0, 1.265, 0.275, 0.102, 0.018, { rot: [30, 0, 0] }).k(4e-3);
        for (let i = -2; i <= 2; i++) spike(m, [i * 0.042, 1.235, 0.36 - A(i) * 0.018], [i * 0.05, 1.12 - (2 - A(i)) * 0.025, 0.385 - A(i) * 0.02], 0.02, {});
        m.on("head").k(0.03).col(W).ell(0, 1.94, 0.205, 0.105, 0.1, 0.125).k(0.012).col(IK).cap(0, 1.925, 0.3, 0, 1.9, 0.56, 0.042, 0.012).col(4872838).cap(0, 1.905, 0.3, 0, 1.888, 0.5, 0.028, 9e-3);
        m.k(8e-3).col(IC, 0.35);
        for (const [x, y, z, r] of [[0, 1.92, -0.3, 0.034], [0.07, 1.83, -0.26, 0.03]]) spike(m, [x * 0.5, 1.97, 0.11], [x, y + 0.06, z + 0.1], r, x ? M : {});
        m.on("gem").k(0).col(CY, 0.85);
        const cry = (x, y, z, r, h, rx, rz) => {
          for (const a of [0, 60]) m.box(x, y, z, r * 0.87, h * 0.5, r * 0.5, 3e-3, { rot: [rx, a, rz] });
          m.box(x, y, z, r * 0.87, h * 0.5, r * 0.5, 3e-3, { rot: [rx, 120, rz] });
          const u = [-S(rz * dg), C(rz * dg) * C(rx * dg), S(rx * dg)];
          m.cone(x + u[0] * h * 0.74, y + u[1] * h * 0.74, z + u[2] * h * 0.74, r * 0.95, 4e-3, h * 0.26, 2e-3, { rot: [rx, 0, rz] });
        };
        cry(0, 2.1, 0.195, 0.05, 0.17, -6, 0);
        m.col(13170943, 0.7);
        cry(0.065, 2.05, 0.185, 0.034, 0.1, -6, -32);
        cry(-0.065, 2.05, 0.185, 0.034, 0.1, -6, 32);
        m.col(WH, 1).ball(0, 2.02, 0.2, 0.05).k(4e-3).col(12574964).torus(0, 2, 0.2, 0.062, 0.016);
        const ARM = [[0.12, 1.14, -0.05, 0.1], [0.36, 1.46, -0.1, 0.085], [0.62, 1.67, -0.11, 0.072], [0.88, 1.78, -0.1, 0.06], [1.14, 1.8, -0.07, 0.052], [1.38, 1.73, -0.03, 0.04], [1.56, 1.6, 0.02, 0.02]], bn = (x) => x < 0.6 ? "waL" : x < 1.12 ? "wbL" : "wcL", arm = (x) => {
          for (let i = 1; i < ARM.length; i++) if (x <= ARM[i][0]) return mixP(ARM[i - 1], ARM[i], (x - ARM[i - 1][0]) / (ARM[i][0] - ARM[i - 1][0]));
          return ARM[6];
        };
        m.k(0.03).col(W);
        m.on("waL");
        tube(m, ARM.slice(0, 3), M);
        m.on("wbL");
        tube(m, ARM.slice(2, 5), M);
        m.on("wcL");
        tube(m, ARM.slice(4), M);
        const ici = (x, L, r, dz, c0, c1, g, th = 0) => {
          const [ax, ay, az] = arm(x), lean = (x - 0.5) * 0.16, a = [ax, ay - 0.01, az + dz], b = [ax + lean * L * 1.6, ay - L, az + dz + 0.04];
          m.on(bn(x)).k(0.01).col(c1, g);
          spike(m, a, b, r, M, 4e-3);
          m.col(c0, th).k(0.02);
          spike(m, [a[0], a[1] + 0.03, a[2]], mixP(a, b, 0.52), r * 1.12, M, r * 0.4);
        };
        for (let i = 0; i < 13; i++) {
          const x = 0.26 + i * 0.1, L = 0.42 + 0.5 * S(Math.min(1, i / 9) * 1.75) - mx(0, i - 9) * 0.085;
          ici(x, L, 0.056, -0.012, W2, i % 2 ? BL : 8177906, 0.38);
        }
        for (let i = 0; i < 12; i++) {
          const x = 0.3 + i * 0.1, L = 0.26 + 0.1 * S(i * 0.3);
          ici(x, L, 0.05, 0.042, W, IC, 0.3);
          ici(x, L * 0.95, 0.046, -0.066, W, IC, 0.3);
        }
        m.k(0.012).col(W);
        for (const x of [0.3, 0.46, 0.62, 0.78, 0.94, 1.1, 1.26]) {
          const [ax, ay, az] = arm(x), n = [-0.45 + x * 0.5, 1];
          m.on(bn(x));
          flat(m, [ax, ay, az], [ax + 0.13 + n[0] * 0.05, ay + 0.14 - x * 0.05, az - 0.02], 0.045, 0.026, [0.2, 0, 1], M);
        }
        for (const x of [0.62, 1.14]) {
          const q = arm(x);
          m.on(bn(x)).k(0).col(CY, 0.8).ball(q[0], q[1] + 0.015, q[2] + 0.035, 0.05, M);
        }
        m.k(0.022);
        for (const [x, c, g, e, r] of [[0, W, 0.1, 0.06, 0.066], [0.11, BL, 0.4, 0.16, 0.054], [0.21, W2, 0.15, 0.04, 0.062], [0.32, IC, 0.35, 0.2, 0.054], [0.43, W, 0.1, 0.13, 0.054], [0.54, BL, 0.4, 0.34, 0.044]]) {
          m.on(x > 0.06 ? "tlL" : "tail").col(c, g);
          tube(m, [[x * 0.35, 1.05, -0.24, 0.06], [x * 0.7, 1.06, -0.42, r], [x, 0.9, -0.6, r * 1.1], [x * 1.12, 0.62, -0.7, r], [x * 1.2, 0.34, -0.74, r * 0.78], [x * 1.25, e, -0.75, 0.012]], x ? M : {});
        }
        m.k(0.012).col(W, 0.15);
        for (const [x, y, z, r] of [[0.05, 0.9, -0.67, 0.05], [0.2, 0.78, -0.72, 0.045], [0.36, 0.7, -0.72, 0.04], [0.12, 0.5, -0.78, 0.038], [0.3, 0.42, -0.78, 0.034]]) m.on("tlL").ball(x, y, z, r, M);
        const toe = (b, x, y, z, dn) => {
          m.on(b).k(6e-3).col(LG);
          for (const [dx, dz] of [[-0.075, 0.13], [0, 0.17], [0.075, 0.13], [0, -0.1]]) m.cap(x, y, z, x + dx, y - (dn ? A(dz) * 0.9 : 0.014), z + (dn ? dz * 0.45 : dz), 0.026, 0.017);
        };
        m.on("legL").k(0.02).col(W).ell(0.085, 0.87, 0, 0.075, 0.12, 0.085).k(6e-3).col(LG).cap(0.085, 0.79, 0, 0.085, 0.44, -0.035, 0.031, 0.026).ball(0.085, 0.44, -0.035, 0.036).cap(0.085, 0.44, -0.035, 0.085, 0.04, 0.01, 0.025, 0.024);
        toe("legL", 0.085, 0.035, 0.01);
        m.on("legR").k(0.02).col(W).ell(-0.085, 0.87, 0.02, 0.075, 0.12, 0.085).k(6e-3).col(LG).cap(-0.085, 0.8, 0.04, -0.1, 0.62, 0.25, 0.031, 0.026).ball(-0.1, 0.62, 0.25, 0.036).cap(-0.1, 0.62, 0.25, -0.09, 0.4, 0.07, 0.025, 0.022);
        toe("legR", -0.09, 0.4, 0.07, 1);
        m.on("mote").k(0).col(CY, 0.8);
        for (const [x, y, z, r] of [[0.55, 0.72, 0.3, 0.036], [-0.62, 0.9, 0.22, 0.03], [-0.42, 0.4, 0.3, 0.026], [0.78, 0.42, -0.1, 0.028]]) {
          m.box(x, y, z, r, r * 0.32, r * 0.32, 2e-3, { rot: [20, 30, 45] }).box(x, y, z, r * 0.32, r, r * 0.32, 2e-3, { rot: [20, 30, 45] }).box(x, y, z, r * 0.32, r * 0.32, r, 2e-3, { rot: [20, 30, 45] });
        }
        m.on("head").col(IK).cap(0.03, 1.945, 0.305, 0.1, 1.965, 0.2, 0.03, 0.016, PM).col(CY, 0.6).cap(0.05, 1.995, 0.275, 0.105, 2, 0.17, 0.012, 8e-3, PM);
        m.on("n2").col(W2).ball(0, 1.84, 0.24, 0.05, P);
        m.on("n1").col(DP, 0.1);
        m.on("body").col(W2).ell(0, 0.86, -0.05, 0.17, 0.08, 0.24, P);
        glare(m, 0.064, 1.948, 0.278, 0.035, 9105663, { turn: 34, dk: 1712704, pw: 0.34 });
        shine(m);
        grow(m, ["head", "eyeL", "eyeR", "gem"], [0, 1.85, 0.19], 1.42);
        mantle(m.on("body"), [[0.98, 4, -0.28, 0.056, W2], [1.06, 5, -0.21, 0.058, W], [1.14, 4, -0.12, 0.055, W]], IC, 0.3, 1.4, 0.08);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.16 }), w = S(t * 1.35), wk = S(b.ph) * b.mv, f = w * 0.07 + b.c * 0.22 - b.p * 0.75 - b.g * 0.5 - b.d * 0.6, k = (o) => S(t * 1.35 - o), pk = b.p;
        return {
          root: { ...b.root, r: [b.root.r[0], b.root.r[1], b.root.r[2]] },
          body: { p: [0, w * 0.012, 0], r: [-b.c * 0.14 + pk * 0.38, 0, wk * 0.05 + b.z * 0.12] },
          n1: { r: [k(0.4) * 0.05 - b.c * 0.28 + pk * 0.4 + b.z * 0.25 + (s.sleep || 0) * 0.4, S(t * 0.5) * 0.06, k(1) * 0.03] },
          n2: { r: [-k(0.9) * 0.06 + b.c * 0.2 + pk * 0.1 + b.z * 0.2 + (s.sleep || 0) * 0.5, S(t * 0.5 - 0.4) * 0.12, 0] },
          head: { r: [k(1.2) * 0.05 + b.c * 0.1 - pk * 0.35 + (s.sleep || 0) * 0.4, S(t * 0.5 - 0.8) * 0.2 * (1 - b.c), k(0.6) * 0.05] },
          ...lids(t, s, b, 5.1),
          gem: { s: 1 + S(t * 2.7) * 0.04 + b.c * 0.4 + pk * 0.25 },
          waL: { r: [0, -pk * 0.5, f] },
          waR: { r: [0, pk * 0.5, -f] },
          wbL: { r: [0, -pk * 0.3, k(0.6) * 0.07 + b.c * 0.16 - pk * 0.25 - b.g * 0.5] },
          wbR: { r: [0, pk * 0.3, -k(0.6) * 0.07 - b.c * 0.16 + pk * 0.25 + b.g * 0.5] },
          wcL: { r: [0, 0, k(1.2) * 0.1 + b.c * 0.2 - pk * 0.2] },
          wcR: { r: [0, 0, -k(1.2) * 0.1 - b.c * 0.2 + pk * 0.2] },
          tail: { r: [k(0.8) * 0.03 + pk * 0.15 - b.c * 0.06, 0, 0] },
          tlL: { r: [k(1.1) * 0.03, 0, k(1.4) * 0.03 + b.c * 0.1] },
          tlR: { r: [k(1.5) * 0.03, 0, -k(1.4) * 0.03 - b.c * 0.1] },
          legL: { r: [-wk * 0.5, 0, 0] },
          legR: { r: [wk * 0.5 + k(0.3) * 0.06 - pk * 0.3, 0, 0] },
          mote: { r: [0, t * 0.45 + b.c * t, 0], p: [0, k(0.5) * 0.05, 0], s: 1 + b.c * 0.2 - b.d * 0.4 }
        };
      });
      kago = (m, b, fb, x, y, z, k = 1) => {
        const IR3 = 2826276, r = 0.125 * k;
        m.on(b).k(4e-3).col(IR3).ell(x, y, z, r * 0.45, r * 0.3, r * 0.45);
        ring(7, (s, c) => tube(m, [[x + s * r * 0.35, y, z + c * r * 0.35, 0.016], [x + s * r * 0.9, y + r * 0.8, z + c * r * 0.9, 0.016], [x + s * r * 1.12, y + r * 1.75, z + c * r * 1.12, 0.015]]));
        m.k(0).torus(x, y + r * 0.8, z, r * 0.9, 0.017).col(14197818, 0.3).torus(x, y + r * 1.62, z, r * 1.08, 0.021);
        m.col(IR3);
        ring(7, (s, c) => spike(m, [x + s * r * 1.12, y + r * 1.7, z + c * r * 1.12], [x + s * r * 1.36, y + r * 2.15, z + c * r * 1.36], 0.02));
        m.on(fb).k(0.035).col(16730636, 0.75).ball(x, y + r * 1.1, z, r * 0.72).cap(x, y + r * 1.4, z, x, y + r * 2.9, z, r * 0.74, r * 0.34);
        spike(m, [x, y + r * 2.7, z], [x + r * 0.16, y + r * 4.6, z], r * 0.4);
        spike(m, [x + r * 0.4, y + r * 1.8, z], [x + r * 0.85, y + r * 3.5, z], r * 0.3);
        spike(m, [x - r * 0.4, y + r * 1.8, z], [x - r * 0.8, y + r * 3.2, z], r * 0.28);
        for (const q of [1, -1]) m.col(16751134, 0.85).ell(x, y + r * 2.3, z + q * r * 0.3, r * 0.5, r * 1.3, r * 0.7, P).col(16767050, 1).ell(x, y + r * 1.95, z + q * r * 0.3, r * 0.34, r * 0.95, r * 0.7, P).col(16774860, 1).ell(x, y + r * 1.7, z + q * r * 0.3, r * 0.19, r * 0.6, r * 0.7, P);
      };
      model("den_hi", { res: 134, h: 2.5, hit: 0.9, size: 1.3 }, (m) => {
        const CR2 = 10688554, DR2 = 6557727, BK = 2167322, GD2 = 15908168, EM = 16738850, YE = 16758844, PA = 16180416;
        m.bone("body", [0, 0.72, 0]).bone("head", [0, 1.16, 0.12], "body").boneLR("eye", [0.062, 1.3, 0.25], "head").bone("fan", [0, 1.38, 0.06], "head").boneLR("wa", [0.16, 0.97, 0], "body").boneLR("wb", [0.58, 1.08, 0], "wa").bone("t0", [0, 0.62, -0.18], "body").bone("t1", [0, 1.05, -0.72], "t0").boneLR("u0", [0.06, 0.62, -0.18], "body").boneLR("u1", [0.86, 0.8, -0.62], "u0").bone("k0", [0, 2.26, -0.66], "t1").boneLR("k1", [1.2, 1.56, -0.44], "u1").bone("f0", [0, 2.38, -0.66], "k0").boneLR("f1", [1.2, 1.66, -0.44], "k1").boneLR("leg", [0.09, 0.56, 0.02]);
        m.on("body").k(0.05).col(BK).ell(0, 0.64, -0.03, 0.175, 0.17, 0.2).col(DR2).ell(0, 0.77, 0, 0.19, 0.17, 0.19).col(CR2).ell(0, 0.92, 0.05, 0.172, 0.16, 0.155).cap(0, 1, 0.06, 0, 1.2, 0.12, 0.118, 0.095);
        m.k(4e-3);
        for (const [y, n, z, r, c] of [[0.6, 3, 0.145, 0.054, BK], [0.68, 4, 0.175, 0.056, BK], [0.765, 5, 0.198, 0.056, DR2], [0.85, 4, 0.212, 0.056, DR2], [0.93, 5, 0.21, 0.053, CR2], [1, 4, 0.192, 0.048, CR2]]) for (let i = 0; i < n; i++) {
          const x = (i - (n - 1) / 2) * 0.078, Z = z - x * x * 2.5;
          m.col(GD2, 0.35).ell(x, y - 0.019, Z - 0.01, r * 0.86, r * 1.08, 0.028).col(c).ell(x, y + 4e-3, Z + 3e-3, r * 0.75, r * 1, 0.031);
        }
        m.k(0).col(GD2, 0.4).torus(0, 1.09, 0.09, 0.122, 0.02, { rot: [18, 0, 0] }).col(EM, 1).ball(0, 1.055, 0.21, 0.034);
        m.on("head").k(0.03).col(CR2).ell(0, 1.285, 0.14, 0.124, 0.12, 0.13).k(0.01).col(GD2, 0.15).cap(0, 1.275, 0.25, 0, 1.262, 0.345, 0.044, 0.032).cap(0, 1.262, 0.345, 0, 1.195, 0.385, 0.032, 6e-3).col(12157990).cap(0, 1.24, 0.25, 0, 1.222, 0.325, 0.026, 0.012);
        m.k(6e-3).col(GD2, 0.5).cap(0.024, 1.338, 0.262, 0.12, 1.375, 0.18, 0.017, 0.013, M);
        spike(m, [0.115, 1.372, 0.185], [0.2, 1.44, 0.07], 0.018, M);
        {
          const O = [0, 1.36, 0.04], R2 = (a, r, z = 0) => [S(a * dg) * r, O[1] + C(a * dg) * r, O[2] - r * 0.16 + z], N = 11;
          m.on("fan").k(0);
          for (let i = 0; i < N; i++) {
            const a = (i - (N - 1) / 2) * 14.5, z = i % 2 ? 8e-3 : -8e-3;
            m.col(i % 2 ? CR2 : 12724788);
            slab(m, R2(a, 0.13, z), R2(a, 0.415, z), 0.058, 0.015, [S(a * dg) * 0.1, 0.16, 1]);
            m.col(GD2, 0.55);
            slab(m, R2(a, 0.385, z), R2(a, 0.455, z), 0.061, 0.018, [0, 0.16, 1]);
            m.col(BK);
            m.cap(...R2(a + 7.2, 0.05), ...R2(a + 7.2, 0.4), 0.013);
          }
          m.cap(...R2(-79.8, 0.05), ...R2(-79.8, 0.43), 0.017).cap(...R2(79.8, 0.05), ...R2(79.8, 0.43), 0.017);
          m.col(GD2, 0.5).ball(0, 1.38, 0.06, 0.042);
          for (const z of [-0.05, 0.09]) m.col(YE, 0.9).ell(0, O[1] + 0.28, O[2] - 0.045 + z * 0.2, 0.088, 0.088, 0.05, P);
          m.col(PA, 0.2);
          for (const a of [-50, -31, 31, 50]) m.ell(...R2(a, 0.29), 0.024, 0.024, 0.05, P);
        }
        m.k(0.028).on("waL").col(CR2).cap(0.13, 0.97, 0, 0.58, 1.08, -0.01, 0.088, 0.068, M).on("wbL").cap(0.58, 1.08, -0.01, 1, 1.24, 0.05, 0.068, 0.035, M);
        const ft = (b, x, y, an, L, w) => {
          const d = [C(an * dg), S(an * dg), 0.1], q = (l) => [x + d[0] * l, y + d[1] * l, -0.01 + d[2] * l];
          m.on(b).k(4e-3);
          plume(m, q(-0.02), q(L), w, BK, EM, 0.95);
          m.col(DR2);
          flat(m, q(-0.02), q(L * 0.62), w * 0.56, 0.036, [0, 0, 1], M);
          m.k(0).col(GD2, 0.5);
          tube(m, [[...q(0.05), 0.0135], [...q(L * 0.78), 9e-3]].map(([x2, y2, z, r]) => [x2, y2, z + 0.034, r]), M);
        };
        for (const [x, y, an, L] of [[1, 1.23, 34, 0.4], [0.97, 1.22, 14, 0.5], [0.91, 1.2, -6, 0.56], [0.84, 1.17, -25, 0.6], [0.76, 1.14, -43, 0.61], [0.67, 1.11, -59, 0.59]]) ft("wbL", x, y, an, L, 0.068);
        for (const [x, y, an, L] of [[0.57, 1.07, -72, 0.54], [0.46, 1.04, -80, 0.47], [0.35, 1.01, -85, 0.4], [0.25, 0.98, -88, 0.33]]) ft("waL", x, y, an, L, 0.068);
        m.k(5e-3);
        for (const [b, x, y, an] of [["waL", 0.24, 0.99, -88], ["waL", 0.35, 1.02, -84], ["waL", 0.46, 1.05, -78], ["wbL", 0.59, 1.09, -66], ["wbL", 0.7, 1.13, -50], ["wbL", 0.81, 1.17, -30], ["wbL", 0.91, 1.21, -8]]) {
          const d = [C(an * dg), S(an * dg)], q = (l) => [x + d[0] * l, y + d[1] * l, 0 + l * 0.06];
          m.on(b).col(GD2, 0.4);
          flat(m, q(0), q(0.2), 0.056, 0.044, [0, 0, 1], M);
          m.col(CR2);
          flat(m, q(-0.02), q(0.178), 0.048, 0.052, [0, 0, 1], M);
        }
        m.on("wbL").k(0).col(GD2, 0.4).ball(0.58, 1.1, 0.01, 0.066, M).col(EM, 1).ball(0.58, 1.105, 0.06, 0.034, M);
        const long = (pts, bs, o) => {
          for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1], b = pts[i];
            m.on(bs[i - 1]).k(0.03).col(i < 3 ? BK : DR2).cap(a[0], a[1], a[2], b[0], b[1], b[2], a[3], b[3], o);
          }
          const seg2 = pts.length - 1;
          for (let i = 0; i < seg2 * 3; i++) {
            const u = (i + 0.6) / 3, j = Math.min(seg2 - 1, Math.floor(u)), k = u - j, c = mixP(pts[j], pts[j + 1], k), d = [0, 1, 2].map((q) => pts[j + 1][q] - pts[j][q]), l = Math.hypot(...d), T4 = d.map((q) => q / l), n0 = [T4[1], -T4[0], 0], nl = Math.hypot(...n0) || 1, n = A(T4[2]) > 0.85 ? [1, 0, 0] : n0.map((q) => q / nl), L = 0.13 + 0.075 * S(Math.min(1, u / seg2) * 3.1);
            m.on(bs[j]).k(4e-3);
            for (const q of [1, -1]) {
              const e = [0, 1, 2].map((v) => c[v] + T4[v] * L * 0.95 + n[v] * q * L * 0.62), up = Math.abs(T4[1]) > 0.5 ? [0, 0, 1] : [0, 1, 0.3];
              m.col(EM, 0.9);
              flat(m, c.slice(0, 3), e, 0.042, 0.017, up, o);
              m.col(i % 2 ? CR2 : BK);
              flat(m, c.slice(0, 3), mixP(c, e, 0.86).slice(0, 3), 0.03, 0.026, up, o);
            }
          }
        };
        long([[0, 0.64, -0.14, 0.06], [0, 0.62, -0.45, 0.05], [0, 0.86, -0.72, 0.045], [0, 1.3, -0.86, 0.04], [0, 1.8, -0.84, 0.035], [0, 2.24, -0.68, 0.03]], ["t0", "t0", "t1", "t1", "t1"], {});
        long([[0.05, 0.63, -0.14, 0.058], [0.3, 0.52, -0.42, 0.05], [0.68, 0.56, -0.6, 0.045], [1.02, 0.82, -0.64, 0.04], [1.2, 1.18, -0.56, 0.035], [1.2, 1.54, -0.45, 0.03]], ["u0L", "u0L", "u1L", "u1L", "u1L"], M);
        kago(m, "k0", "f0", 0, 2.27, -0.66, 1.16);
        kago(m, "k1L", "f1L", 1.2, 1.57, -0.44, 1);
        kago(m, "k1R", "f1R", -1.2, 1.57, -0.44, 1);
        m.on("legL").k(0.03).col(BK).ell(0.095, 0.5, 0.02, 0.092, 0.15, 0.11, M).k(4e-3);
        for (const [x, y, z] of [[0.06, 0.43, 0.105], [0.13, 0.43, 0.1], [0.095, 0.36, 0.09]]) m.col(GD2, 0.35).ell(x, y - 0.016, z - 8e-3, 0.044, 0.058, 0.03, M).col(DR2).ell(x, y, z, 0.037, 0.053, 0.032, M);
        m.col(GD2, 0.35).torus(0.095, 0.33, 0.02, 0.054, 0.017, M).k(0.01).col(13933108).cap(0.09, 0.44, 0.02, 0.095, 0.07, 0.02, 0.031, 0.027, M);
        for (const [x, z] of [[-0.055, 0.11], [0, 0.14], [0.055, 0.11], [0, -0.08]]) m.k(8e-3).col(13933108).cap(0.095, 0.05, 0.02, 0.095 + x, 0.032, 0.02 + z, 0.029, 0.02, M).k(0).col(BK).cap(0.095 + x * 0.98, 0.034, 0.02 + z * 0.98, 0.095 + x * 1.4, 0.014, 0.02 + z * 1.4, 0.018, 6e-3, M);
        m.on("head").col(PA, 0.1).ell(0.075, 1.262, 0.23, 0.04, 0.034, 0.05, PM).col(BK).cap(0.03, 1.3, 0.27, 0.125, 1.32, 0.16, 0.02, 0.01, PM).col(GD2, 0.6).cap(0.08, 1.235, 0.23, 0.13, 1.27, 0.14, 9e-3, 7e-3, PM).cap(0, 1.35, 0.262, 0, 1.4, 0.18, 0.014, 0.012, P);
        glare(m, 0.064, 1.302, 0.236, 0.037, 16761402, { turn: 32, dk: 1707026 });
        shine(m);
        grow(m, ["head", "eyeL", "eyeR", "fan"], [0, 1.16, 0.11], 1.3);
        mantle(m.on("body"), [[0.6, 3, -0.205, 0.055, BK], [0.69, 4, -0.215, 0.06, BK], [0.79, 5, -0.2, 0.06, DR2], [0.89, 4, -0.135, 0.058, CR2], [0.98, 3, -0.095, 0.052, CR2]], GD2, 0.35, 2.2, 0.086);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.2 }), w = S(t * 1.5), wk = S(b.ph) * b.mv, f = w * 0.08 + b.c * 0.4 - b.p * 0.6 - b.g * 0.5 - b.d * 0.4, k = (o) => S(t * 1.5 - o), fl = (o) => {
          const q = S(t * 9.3 + o) * 0.05 + S(t * 14.7 + o * 2) * 0.035;
          return { s: [1 - q * 0.6 + b.c * 0.25 + b.p * 0.3, 1 + q * 1.7 + b.c * 0.55 + b.p * 0.5 - b.d * 0.7, 1 - q * 0.6 + b.c * 0.25], r: [k(o) * 0.06 - b.p * 0.3, 0, S(t * 4.1 + o) * 0.07] };
        };
        return {
          root: b.root,
          body: { r: [-b.c * 0.16 + b.p * 0.36, S(t * 0.75) * 0.05, wk * 0.05 + b.z * 0.15] },
          head: { r: [k(0.5) * 0.04 + b.c * 0.08 - b.p * 0.3 + b.z * 0.3 + (s.sleep || 0) * 0.35, S(t * 0.6) * 0.2 * (1 - b.c), S(t * 0.75) * 0.07] },
          ...lids(t, s, b, 4.2),
          fan: { r: [S(t * 1.8) * 0.05 - b.p * 0.4 + b.c * 0.12, 0, 0], s: [1 + b.c * 0.16, 1 + b.c * 0.14, 1] },
          waL: { r: [0, -b.p * 0.5, f] },
          waR: { r: [0, b.p * 0.5, -f] },
          wbL: { r: [0, -b.p * 0.4, k(0.8) * 0.11 + b.c * 0.25 - b.p * 0.3 - b.g * 0.5] },
          wbR: { r: [0, b.p * 0.4, -k(0.8) * 0.11 - b.c * 0.25 + b.p * 0.3 + b.g * 0.5] },
          t0: { r: [k(0.7) * 0.035 + b.p * 0.1, k(1.1) * 0.03, k(0.9) * 0.03] },
          t1: { r: [k(1.2) * 0.05 + b.p * 0.35 - b.c * 0.1, 0, k(1.5) * 0.05] },
          u0L: { r: [k(0.9) * 0.03, k(0.6) * 0.05, k(1) * 0.04 + b.c * 0.08] },
          u0R: { r: [k(1.3) * 0.03, -k(0.9) * 0.05, -k(1.3) * 0.04 - b.c * 0.08] },
          u1L: { r: [b.p * 0.4, 0, k(1.7) * 0.06 + b.c * 0.1] },
          u1R: { r: [b.p * 0.4, 0, -k(2) * 0.06 - b.c * 0.1] },
          k0: { r: [-k(1.2) * 0.06 - b.p * 0.3, 0, -k(1.5) * 0.06] },
          k1L: { r: [0, 0, -k(1.7) * 0.09] },
          k1R: { r: [0, 0, k(2) * 0.09] },
          f0: fl(0),
          f1L: fl(1.7),
          f1R: fl(3.1),
          legL: { r: [wk * 0.6, 0, 0] },
          legR: { r: [-wk * 0.6, 0, 0] }
        };
      });
      model("den_umi", { res: 150, h: 2, fly: 0.4, hit: 0.8, size: 1.5, big: 1.12 }, (m) => {
        const SK4 = 3107476, SK22 = 2050160, BE = 14281942, SH = 2050650, SH2 = 3107442, TD = 7009520, GN = 5216850, GN2 = 3504714, RK = 9077880, SD = 15128228, RP = 14862732, PW = 16447726, TR = 8014900, LM = 16769658;
        m.bone("body", [0, 0.7, 0]).bone("neck", [0, 0.72, 0.55], "body").bone("head", [0, 0.84, 0.88], "neck").boneLR("eye", [0.15, 0.96, 1.1], "head").bone("jaw", [0, 0.8, 0.98], "head").boneLR("fa", [0.48, 0.64, 0.34], "body").boneLR("fb", [1.02, 0.72, 0.2], "fa").boneLR("hb", [0.4, 0.58, -0.55], "body").bone("isle", [0, 0.98, -0.08], "body").bone("lamp", [0.02, 1.86, -0.16], "isle").bone("beard", [0, 0.76, 1.05], "jaw").bone("tail", [0, 0.58, -0.72], "body").bone("shide", [0, 0.74, 0.5], "body").bone("sp", [0, 0.9, 0], "body").boneLR("fall", [0.45, 0.9, 0.1], "body");
        m.on("body").k(0.03).col(BE).ell(0, 0.6, -0.04, 0.55, 0.16, 0.68).k(0.02).col(1456712).ell(0, 0.7, -0.08, 0.625, 0.285, 0.725);
        ring(18, (s, c, i) => {
          m.k(6e-3).col(i % 2 ? SH2 : 2579046).ell(s * 0.65, 0.64, -0.08 + c * 0.75, 0.115, 0.05, 0.115);
        });
        for (const [x, z, r, c] of [[0, 0.4, 0.185, SH], [0.33, 0.24, 0.175, 2447466], [0.42, -0.1, 0.175, SH], [0.33, -0.44, 0.175, 2447466], [0, -0.62, 0.185, SH], [0.17, -0.1, 0.2, SH]]) {
          const y = 0.7 + 0.285 * Math.sqrt(mx(0, 1 - (x / 0.625) ** 2 - ((z + 0.08) / 0.725) ** 2)), nx = x / 0.39, nz = (z + 0.08) / 0.53, ny = (y - 0.7) / 0.081, l = Math.hypot(nx, ny, nz), U = [nx / l, ny / l, nz / l];
          m.on("body").k(0).col(TD, 0.5);
          flat(m, [x - 8e-3, y, z - r * 1.1], [x + 8e-3, y, z + r * 1.1], r * 1.07, 0.034, U, x ? M : {});
          m.k(4e-3).col(c);
          flat(m, [x - 8e-3, y + 4e-3, z - r], [x + 8e-3, y + 4e-3, z + r], r * 0.97, 0.046, U, x ? M : {});
          m.col(SH2, 0.1);
          flat(m, [x - 8e-3, y + 0.014, z - r * 0.62], [x + 8e-3, y + 0.014, z + r * 0.62], r * 0.6, 0.045, U, x ? M : {});
        }
        m.on("neck").k(0.05).col(SK4).cap(0, 0.68, 0.5, 0, 0.84, 0.86, 0.2, 0.165).col(BE).cap(0, 0.6, 0.52, 0, 0.74, 0.86, 0.16, 0.12);
        m.on("head").k(0.04).col(SK4).ell(0, 0.94, 0.99, 0.2, 0.175, 0.22).ell(0, 0.905, 1.13, 0.135, 0.11, 0.1).k(0.02).col(1852002).cap(0, 0.93, 1.185, 0, 0.845, 1.245, 0.062, 0.02).col(BE).ell(0, 0.845, 1.04, 0.155, 0.055, 0.165);
        m.on("jaw").k(0.02).col(BE).ell(0, 0.79, 1.04, 0.13, 0.05, 0.16);
        m.on("head").k(0.01).col(SK22);
        for (const [x, y, z, r] of [[0, 1.1, 0.98, 0.062], [0.09, 1.08, 1, 0.05], [0.05, 1.095, 0.89, 0.05], [0.13, 1.03, 0.88, 0.046], [0, 1.07, 1.12, 0.045], [0.17, 0.94, 0.9, 0.044]]) m.ell(x, y, z, r, r * 0.5, r, x ? M : {});
        m.k(0.012).col(PW).cap(0.085, 1.075, 1.165, 0.2, 1.075, 1.06, 0.024, 0.034, M).cap(0.2, 1.075, 1.06, 0.32, 0.97, 0.97, 0.032, 0.01, M);
        m.on("beard").k(0.012).col(PW);
        tube(m, [[0.075, 0.79, 1.13, 0.03], [0.13, 0.74, 1.17, 0.028], [0.2, 0.72, 1.18, 0.024], [0.27, 0.75, 1.17, 8e-3]], M);
        tube(m, [[0.09, 0.775, 1.06, 0.028], [0.13, 0.67, 1.05, 0.024], [0.2, 0.6, 1.02, 8e-3]], M);
        m.on("shide").k(6e-3);
        {
          const N = 22;
          for (let i = 0; i < N; i++) {
            const a = i / N * TAU, x = S(a) * 0.3, y = 0.735 + C(a) * 0.27, z = 0.56 - C(a) * 0.12;
            m.col(i % 2 ? RP : 13480050).ell(x, y, z, 0.066, 0.066, 0.066);
          }
        }
        for (const [x, y, z] of [[0.15, 0.5, 0.7], [0.33, 0.66, 0.63]]) for (let i = 0; i < 3; i++) m.k(0).col(PW, 0.15).box(x + (i % 2 ? 0.03 : -0.03), y - 0.04 - i * 0.095, z + 0.03, 0.058, 0.056, 0.016, 4e-3, x ? M : {});
        const U1 = [-0.12, 0.74, 0.66], U2 = [-0.42, 0.66, 0.62], U3 = [-0.7, 0.5, 0.5];
        m.on("faL").k(0.05).col(SK4);
        flat(m, [0.34, 0.62, 0.34], [1.16, 0.82, 0.22], 0.27, 0.062, U1, M);
        m.on("fbL");
        flat(m, [0.86, 0.74, 0.26], [1.6, 1.12, 0.06], 0.23, 0.045, U2, M);
        flat(m, [1.3, 0.94, 0.14], [1.98, 1.58, -0.1], 0.15, 0.034, U3, M);
        m.k(0.03).col(SK22).on("faL").cap(0.4, 0.56, 0.48, 1.05, 0.66, 0.42, 0.066, 0.052, M).on("fbL").cap(1.05, 0.66, 0.42, 1.58, 0.97, 0.24, 0.052, 0.04, M).cap(1.58, 0.97, 0.24, 1.98, 1.57, -0.08, 0.04, 0.016, M);
        m.k(0.01);
        for (const [b, x, y, z, X, Y, Z, U] of [["faL", 0.56, 0.78, 0.2, 0.55, 0.92, -0.02, U1], ["faL", 0.74, 0.84, 0.17, 0.76, 1, -0.05, U1], ["faL", 0.92, 0.9, 0.15, 0.97, 1.08, -0.06, U1], ["fbL", 1.1, 0.97, 0.12, 1.17, 1.18, -0.08, U2], ["fbL", 1.28, 1.07, 0.08, 1.38, 1.3, -0.1, U2], ["fbL", 1.46, 1.2, 0.04, 1.58, 1.45, -0.13, U2]]) {
          m.on(b).col(TD, 0.6);
          flat(m, [x, y, z], [X, Y, Z], 0.098, 0.022, U, M);
          m.col(SK4);
          flat(m, [x, y, z], [x + (X - x) * 0.8, y + (Y - y) * 0.8, z + (Z - z) * 0.8], 0.074, 0.034, U, M);
        }
        m.on("hbL").k(0.03).col(SK4);
        flat(m, [0.32, 0.58, -0.5], [0.76, 0.5, -0.98], 0.14, 0.042, [0, 1, 0], M);
        m.col(TD, 0.5);
        flat(m, [0.6, 0.53, -0.8], [0.84, 0.49, -1.06], 0.1, 0.02, [0, 1, 0], M);
        m.on("tail").col(SK4);
        spike(m, [0, 0.6, -0.68], [0, 0.52, -1.1], 0.1);
        m.on("isle").k(0.03).col(SD).ell(0, 0.985, -0.1, 0.34, 0.07, 0.38).k(0.025).col(RK).ell(0.03, 1.03, -0.16, 0.22, 0.13, 0.22).ell(-0.16, 1.02, -0.02, 0.11, 0.09, 0.12).ell(0.2, 1, 0.04, 0.08, 0.07, 0.09).k(0.02).col(GN).ell(0.03, 1.15, -0.16, 0.2, 0.05, 0.2).ell(-0.16, 1.1, -0.02, 0.1, 0.035, 0.11);
        const lx = 0.03, lz = -0.17;
        m.k(0).col(RK).cyl(lx, 1.2, lz, 0.115, 0.03, 0.01).col(PW).cone(lx, 1.45, lz, 0.096, 0.066, 0.26, 0.01).col(3100570).cone(lx, 1.33, lz, 0.0945, 0.087, 0.035, 4e-3).cone(lx, 1.52, lz, 0.081, 0.074, 0.035, 4e-3).col(3817302).cyl(lx, 1.715, lz, 0.105, 0.016, 5e-3);
        ring(8, (s, c) => m.cap(lx + s * 0.095, 1.72, lz + c * 0.095, lx + s * 0.095, 1.77, lz + c * 0.095, 9e-3));
        m.torus(lx, 1.77, lz, 0.095, 9e-3);
        m.col(3817302).box(lx, 1.27, lz + 0.09, 0.028, 0.045, 0.02, 8e-3);
        m.on("lamp").k(0).col(LM, 1.2).cyl(lx, 1.8, lz, 0.062, 0.07, 0.02).col(13122106).cone(lx, 1.905, lz, 0.1, 0.015, 0.05, 8e-3).col(15908938, 0.4).ball(lx, 1.965, lz, 0.022).col(LM, 0.55);
        ring(4, (s, c) => spike(m, [lx + s * 0.06, 1.8, lz + c * 0.06], [lx + s * 0.27, 1.8, lz + c * 0.27], 0.022), 0.5);
        const pine = (x, y, z, k, l) => {
          m.on("isle").k(8e-3).col(TR);
          tube(m, [[x, y, z, 0.026 * k], [x + l * 0.05, y + 0.11 * k, z, 0.021 * k], [x + l * 0.02, y + 0.22 * k, z, 0.015 * k]]);
          m.k(0.01);
          for (const [dx, dy, r] of [[l * 0.1, 0.13, 0.085], [-l * 0.05, 0.185, 0.08], [l * 0.03, 0.255, 0.075]]) m.col(GN2).ell(x + dx * k, y + dy * k, z, r * k, r * 0.42 * k, r * 0.85 * k).col(GN).ell(x + dx * k, y + (dy + 0.016) * k, z, r * 0.8 * k, r * 0.36 * k, r * 0.68 * k);
        };
        pine(-0.18, 1.1, 0, 1.25, -1);
        pine(0.21, 1.13, -0.2, 1.15, 1);
        pine(-0.1, 1.14, -0.3, 1, -1);
        pine(0.2, 1.03, 0.07, 0.8, 1);
        m.k(0).col(13778746);
        m.box(-0.03, 1.09, 0.13, 0.012, 0.06, 0.012, 3e-3).box(0.09, 1.09, 0.13, 0.012, 0.06, 0.012, 3e-3).box(0.03, 1.15, 0.13, 0.088, 0.011, 0.015, 3e-3).box(0.03, 1.115, 0.13, 0.064, 8e-3, 0.011, 2e-3);
        m.on("fallL").k(0.012).col(12908799, 0.45);
        for (const [z, w] of [[0.12, 0.05], [-0.24, 0.045]]) {
          flat(m, [0.28, 0.985, z], [0.52, 0.9, z], w, 0.022, [0.3, 1, 0], M);
          flat(m, [0.5, 0.915, z], [0.69, 0.66, z], w * 1.05, 0.022, [1, 0.7, 0], M);
          flat(m, [0.685, 0.7, z], [0.71, 0.34, z], w * 0.9, 0.02, [1, 0, 0], M);
          m.ball(0.715, 0.36, z, 0.032, M);
        }
        for (const [b, x, y, z, r, mi] of [["body", 0.44, 0.875, 0.2, 0.045, 1], ["body", 0.52, 0.82, 0.08, 0.036, 1], ["body", 0.2, 0.93, 0.4, 0.038, 1], ["body", 0.5, 0.82, -0.36, 0.045, 1], ["faL", 0.62, 0.735, 0.34, 0.04, 1], ["faL", 0.72, 0.745, 0.28, 0.03, 1], ["fbL", 1.16, 0.845, 0.18, 0.034, 1], ["head", 0.1, 1.11, 0.92, 0.034], ["head", 0.15, 1.085, 0.97, 0.025]]) {
          const o = mi ? M : {};
          m.on(b).k(4e-3).col(15260875).cone(x, y, z, r, r * 0.55, r * 0.55, 6e-3, o).k(0).col(5917274).ball(x, y + r * 0.52, z, r * 0.36, o);
        }
        for (const q of [0, 1]) {
          const o = (x, y, z) => [x, y + q * 0.1, z - q * 0.1, 0.034 - q * 6e-3];
          m.on("faL").col(TD, 0.85);
          tube(m, [o(0.5, 0.68, 0.46), o(0.78, 0.74, 0.42), o(1.06, 0.8, 0.37)], PM);
          m.on("fbL");
          tube(m, [o(1.06, 0.8, 0.37), o(1.34, 0.93, 0.29), o(1.6, 1.13, 0.19), o(1.8, 1.38, 0.08)], PM);
        }
        m.on("head").col(TD, 0.9).ell(0, 1.075, 1.08, 0.022, 0.05, 0.05, P).ell(0.05, 1.075, 1.075, 0.013, 0.04, 0.035, PM);
        m.col(9226456);
        for (const [x, y, z, r] of [[0.17, 0.885, 1.07, 0.026], [0.2, 0.91, 0.99, 0.024], [0.19, 0.97, 0.93, 0.026], [0.18, 0.885, 0.92, 0.024], [0.13, 1.04, 0.98, 0.024], [0.1, 0.87, 1.17, 0.016]]) m.ball(x, y, z, r, PM);
        m.col(1190464).cap(0.03, 0.84, 1.24, 0.13, 0.842, 1.13, 0.011, 0.011, PM).cap(0.13, 0.842, 1.13, 0.19, 0.87, 1.02, 0.011, 7e-3, PM);
        glare(m, 0.156, 0.96, 1.112, 0.06, 10354674, { turn: 44, dk: 925750, pw: 0.28 });
        shine(m);
        m.on("head").k(0).col(SK22).ell(0.17, 1.026, 1.095, 0.066, 0.02, 0.055, { mir: true, rot: [0, 48, 8] });
        grow(m, ["head", "eyeL", "eyeR", "jaw", "beard"], [0, 0.8, 0.84], 1.32);
      }, (t, s) => {
        const b = base(t, s, { fly: 1, ba: 0.05, bf: 1 }), w = S(t * 1.15), k = (o) => S(t * 1.15 - o), f = w * 0.2 + b.c * 0.4 - b.p * 0.6 - b.d * 0.5 - b.g * 0.3;
        return {
          root: b.root,
          body: { r: [k(0.6) * 0.035 - b.c * 0.16 + b.p * 0.22, S(t * 0.4) * 0.05, k(1.4) * 0.025 + b.z * 0.12] },
          neck: { r: [k(0.9) * 0.05 - b.c * 0.2 + b.p * 0.15 + (s.sleep || 0) * 0.3 + b.g * 0.3, S(t * 0.45) * 0.08, 0], p: [0, 0, b.p * 0.12 - b.g * 0.18] },
          head: { r: [-k(1.1) * 0.05 - b.c * 0.12 + b.p * 0.05 + b.z * 0.3, S(t * 0.45 - 0.5) * 0.14 * (1 - b.c), 0] },
          ...lids(t, s, b, 6.2),
          jaw: { r: [b.p * 0.4 + b.c * 0.1 + b.u * 0.25 + (s.talk ? 0.12 * A(S(t * 6)) : 0), 0, 0] },
          beard: { r: [k(1.6) * 0.1 - b.p * 0.4, 0, k(2) * 0.05] },
          faL: { r: [k(0.4) * 0.1, b.p * 0.35 - b.c * 0.2, f] },
          faR: { r: [k(0.4) * 0.1, -b.p * 0.35 + b.c * 0.2, -f] },
          fbL: { r: [k(1) * 0.08, b.p * 0.3, k(0.9) * 0.24 + b.c * 0.3 - b.p * 0.4] },
          fbR: { r: [k(1) * 0.08, -b.p * 0.3, -k(0.9) * 0.24 - b.c * 0.3 + b.p * 0.4] },
          hbL: { r: [k(1.5) * 0.15, k(1.8) * 0.1, k(1.2) * 0.1] },
          hbR: { r: [k(1.5) * 0.15, -k(1.8) * 0.1, -k(1.2) * 0.1] },
          lamp: { r: [0, t * 0.9, 0], s: 1 + S(t * 2.3) * 0.03 + b.c * 0.4 + b.p * 0.3 },
          isle: { r: [0, 0, -k(1.4) * 0.02] },
          tail: { r: [k(1.8) * 0.1, k(1.2) * 0.15, 0] },
          shide: { r: [k(1.9) * 0.03 - b.p * 0.1, 0, 0] },
          fallL: { s: [1, 1 + S(t * 6) * 0.025, 1] },
          fallR: { s: [1, 1 + S(t * 6 + 1) * 0.025, 1] }
        };
      });
      model("den_sora", { res: 160, h: 1.9, fly: 0.45, hit: 0.95, size: 1.45, big: 1.12 }, (m) => {
        const RD3 = 13904428, RD22 = 10099234, GD2 = 16039486, GN = 2067028, GN2 = 1337922, CW2 = 16777215, CW22 = 14215414, PT = 15267544, BK = 1971232, GL = 11069176, IV = 16774364;
        m.bone("body", [0, 0.82, -0.1]).bone("head", [0, 1.08, 0.3], "body").bone("jaw", [0, 0.98, 0.46], "head").boneLR("eye", [0.165, 1.3, 0.68], "head").boneLR("ear", [0.32, 1.46, 0.4], "head").bone("mane", [0, 1.15, 0.22], "head").boneLR("wa", [0.24, 1.12, -0.08], "body").boneLR("wb", [0.88, 1.46, -0.16], "wa").boneLR("fl", [0.22, 0.74, 0.22], "body").boneLR("bl", [0.2, 0.7, -0.5], "body").bone("t1", [0, 0.95, -0.55], "body").bone("t2", [0, 1.05, -0.95], "t1").bone("b0", [0, 0.78, 0.5], "body").boneLR("b1", [0.27, 0.84, 0.44], "body");
        m.on("body").k(0.06).col(GN).ell(0, 0.86, -0.12, 0.27, 0.24, 0.4).ell(0, 0.92, 0.14, 0.25, 0.24, 0.22);
        m.on("head").k(0.045).col(RD3).ell(0, 1.24, 0.46, 0.33, 0.27, 0.25).box(0, 1.13, 0.68, 0.235, 0.085, 0.15, 0.07).k(0.03).ell(0.19, 1.17, 0.62, 0.1, 0.085, 0.11, M).ell(0, 1.36, 0.56, 0.14, 0.12, 0.14);
        m.k(0.012).col(GD2, 0.15).ell(0, 1.205, 0.825, 0.105, 0.062, 0.055).ell(0.085, 1.185, 0.815, 0.062, 0.052, 0.05, M).k(0).col(BK).ell(0.062, 1.172, 0.862, 0.03, 0.024, 0.024, M);
        m.k(6e-3).col(GD2, 0.25).box(0, 1.055, 0.705, 0.25, 0.022, 0.148, 0.02);
        for (let i = -3; i <= 3; i++) m.k(0).col(i % 2 ? GD2 : 16767092, 0.3).box(i * 0.064, 1.02, 0.835 - A(i) * 6e-3, 0.029, 0.036, 0.02, 8e-3);
        for (const z of [0.77, 0.7, 0.63]) m.box(0.236, 1.022, z, 0.018, 0.034, 0.03, 8e-3, M);
        spike(m, [0.2, 1.03, 0.81], [0.2, 0.925, 0.82], 0.032, M);
        m.k(0).col(BK).ell(0, 1, 0.56, 0.2, 0.06, 0.2);
        m.on("jaw").k(0.02).col(RD3).box(0, 0.9, 0.62, 0.215, 0.048, 0.19, 0.045).k(6e-3).col(GD2, 0.25).box(0, 0.942, 0.63, 0.222, 0.016, 0.182, 0.014).k(0);
        for (let i = -2; i <= 2; i++) m.col(i % 2 ? 16767092 : GD2, 0.3).box(i * 0.068, 0.968, 0.795, 0.029, 0.03, 0.018, 8e-3);
        m.k(0.01).col(15229034).ell(0, 0.966, 0.67, 0.1, 0.026, 0.12);
        m.k(0.012).col(CW2);
        tube(m, [[0, 0.87, 0.77, 0.05], [0, 0.8, 0.8, 0.034], [0, 0.765, 0.83, 0.01]]);
        tube(m, [[0.08, 0.875, 0.75, 0.042], [0.1, 0.82, 0.78, 0.03], [0.13, 0.79, 0.81, 0.01]], M);
        m.on("head").k(0.012).col(GD2, 0.3);
        tube(m, [[0.045, 1.385, 0.73, 0.03], [0.13, 1.435, 0.7, 0.042], [0.24, 1.43, 0.62, 0.036], [0.32, 1.36, 0.53, 0.012]], M);
        m.ball(0.052, 1.378, 0.74, 0.036, M).k(0.01).col(GD2, 0.25).cap(0, 1.5, 0.5, 0, 1.62, 0.46, 0.06, 0.05).ball(0, 1.645, 0.455, 0.056).k(0).col(8384712, 0.9).ball(0, 1.445, 0.69, 0.042).col(GD2, 0.4).torus(0, 1.445, 0.68, 0.046, 0.013, { rot: [72, 0, 0] });
        m.k(0.01).col(IV);
        tube(m, [[0.12, 1.15, 0.82, 0.024], [0.27, 1.13, 0.83, 0.02], [0.4, 1.2, 0.78, 6e-3]], M);
        m.on("earL").k(0.02).col(RD3);
        flat(m, [0.29, 1.42, 0.4], [0.5, 1.6, 0.33], 0.095, 0.035, [-0.2, 0.1, 1], M);
        m.k(0).col(GD2, 0.25);
        flat(m, [0.32, 1.445, 0.425], [0.46, 1.565, 0.37], 0.055, 0.028, [-0.2, 0.1, 1], M);
        m.on("mane").k(0.035);
        ring(13, (s, c, i) => {
          if (c < -0.8) return;
          m.col(i % 3 === 1 ? CW22 : CW2, 0.06).ball(s * 0.4, 1.2 + c * 0.37, 0.25 - i % 2 * 0.05, 0.135 + i % 3 * 0.014);
        });
        ring(11, (s, c, i) => {
          if (c < -0.75) return;
          m.col(i % 3 ? CW2 : CW22, 0.06).ball(s * 0.33, 1.24 + c * 0.31, 0.1 - i % 2 * 0.06, 0.15);
        }, 0.5);
        m.col(CW2, 0.06).ball(0, 1.28, 0, 0.22).ball(0, 1.1, -0.06, 0.2).ball(0.18, 1.05, 0.16, 0.14, M);
        for (const [x, y, z, r, q] of [[0.42, 1.46, 0.3, 0.075, 1], [0.52, 1.18, 0.28, 0.07, 1], [0.24, 1.64, 0.22, 0.07, 1]]) m.k(8e-3).col(CW2, 0.1).torus(x, y, z + 0.05, r, 0.03, { rot: [78, 0, 0], mir: !!q }).col(CW22).ball(x, y, z + 0.07, 0.03, M);
        const LE = [[0.1, 1.16, -0.05], [0.42, 1.34, -0.12], [0.88, 1.5, -0.18], [1.3, 1.5, -0.16], [1.68, 1.3, -0.08]], le = (u) => {
          const v = u * 4, i = Math.min(3, Math.floor(v));
          return mixP(LE[i], LE[i + 1], v - i);
        };
        const N = 13, folds = [];
        for (let i = 0; i < N; i++) {
          const u = i / (N - 1), p = le(u), L = 0.62 + 0.24 * S(u * 2.7) - u * 0.1, dx = -0.02 + u * 0.22, zz = i % 2 ? 0.035 : -0.035, e = [p[0] + dx, p[1] - L, p[2] - 0.16 + zz + u * 0.12];
          folds.push([p, e]);
          m.on(u < 0.5 ? "waL" : "wbL").k(0.05).col(i % 2 ? GN : 1801804);
          flat(m, mixP(p, e, -0.06), e, 0.098, 0.03, [0, 0, 1], M);
        }
        m.k(0.02);
        for (let i = 1; i < LE.length; i++) m.on(i < 3 ? "waL" : "wbL").col(GN2).cap(...LE[i - 1], ...LE[i], 0.055, i === 4 ? 0.035 : 0.055, M);
        m.on("wbL").k(4e-3).col(GD2, 0.35).ball(1.7, 1.29, -0.08, 0.058, M).ball(0.88, 1.52, -0.17, 0.05, M);
        folds.forEach(([p, e], i) => {
          m.on(i / (N - 1) < 0.5 ? "waL" : "wbL").k(0.012).col(PT, 0.1).ball(...mixP(p, e, 0.985), 0.046, { mir: true, sc: [1, 0.6, 0.8] });
        });
        m.k(0.05);
        for (const [x, y] of [[0, 0], [0.13, -0.03], [0.25, -0.1]]) {
          m.on("t1").col(x ? GN : 1801804);
          flat(m, [x * 0.8, 1.05 + y, -0.3], [x * 1.2, 1 + y, -0.95], 0.11, 0.035, [x, 1, 0], x ? M : {});
          m.on("t2");
          flat(m, [x * 1.1, 1 + y, -0.8], [x * 1.5, 1.16 + y, -1.3], 0.1, 0.03, [x, 1, 0.3], x ? M : {});
        }
        m.on("t2").k(0.03).col(CW2, 0.08).ball(0, 1.24, -1.28, 0.12).ball(0.1, 1.32, -1.32, 0.1, M).ball(0, 1.42, -1.34, 0.11).ball(0.06, 1.52, -1.3, 0.07).ball(0, 1.6, -1.28, 0.04);
        const paw = (b, x, y, z, X, Y, Z) => {
          m.on(b).k(0.04).col(RD3).cap(x, y, z, X, Y, Z, 0.115, 0.085, M).k(6e-3).col(GD2, 0.3).torus(X, Y + 0.015, Z, 0.088, 0.022, { mir: true, rot: [b === "flL" ? -40 : 30, 0, 0] });
          const q = b === "flL" ? 1 : -0.4;
          m.k(0.025).col(CW2, 0.1).ball(X, Y - 0.07, Z + 0.03 * q, 0.115, M).ball(X + 0.085, Y - 0.1, Z - 0.02, 0.08, M).ball(X - 0.085, Y - 0.1, Z - 0.02, 0.08, M).ball(X, Y - 0.11, Z + 0.1, 0.085, M).col(CW22, 0.1).ball(X + 0.03, Y - 0.14, Z - 0.1, 0.075, M).ball(X - 0.04, Y - 0.13, Z - 0.16, 0.055, M).ball(X - 0.02, Y - 0.12, Z - 0.23, 0.035, M).k(4e-3).col(GD2, 0.25);
          for (const d of [-0.05, 0, 0.05]) spike(m, [X + d, Y - 0.1, Z + 0.16], [X + d * 1.2, Y - 0.16, Z + 0.225], 0.024, M);
        };
        paw("flL", 0.22, 0.76, 0.2, 0.36, 0.5, 0.5);
        paw("blL", 0.2, 0.74, -0.46, 0.32, 0.42, -0.62);
        const bell = (b, x, y, z, c, k) => {
          m.on(b).k(0).col(13777476).cap(x, y + 0.16 * k, z, x, y + 0.08 * k, z, 0.014).col(GL, 0.4).ell(x, y, z, 0.115 * k, 0.105 * k, 0.115 * k).col(15137791, 0.5).torus(x, y - 0.055 * k, z, 0.1 * k, 0.018 * k).col(c, 0.5).torus(x, y + 0.015 * k, z, 0.114 * k, 0.016 * k);
          ring(5, (s, q) => m.ball(x + s * 0.098 * k, y + 0.055 * k, z + q * 0.098 * k, 0.02 * k));
          m.col(GD2, 0.5).ball(x, y - 0.1 * k, z, 0.034 * k).col(13148240).cap(x, y - 0.1 * k, z, x, y - 0.2 * k, z, 9e-3).col(IV, 0.15).box(x, y - 0.27 * k, z, 0.046 * k, 0.085 * k, 0.011, 4e-3).col(c).box(x, y - 0.325 * k, z, 0.047 * k, 0.014 * k, 0.013, 3e-3);
        };
        m.on("body").k(0.01).col(13777476);
        {
          const L = [];
          for (let i = -5; i <= 5; i++) L.push([i * 0.066, 0.9 - (25 - i * i) * 35e-4, 0.54 - i * i * 7e-3, 0.032]);
          tube(m, L);
        }
        bell("b0", 0, 0.6, 0.62, 15225450, 1.3);
        bell("b1L", 0.3, 0.68, 0.5, 4885216, 1.15);
        bell("b1R", -0.3, 0.68, 0.5, 15902778, 1.15);
        const pen = (x, y, z, r = 0.021) => m.ell(x, y, z, r, r, 0.11, PM), swirl = (b, x, y, z, R2, a0, dir) => {
          m.on(b).col(PT, 0.12);
          for (let i = 0; i < 24; i++) {
            const u = i / 23, a = a0 + dir * u * 7.4, q = R2 * (1 - u * 0.9);
            pen(x + S(a) * q, y + C(a) * q, z);
          }
        };
        for (const [b, x, y, z, R2, a, d] of [["waL", 0.5, 1.12, -0.2, 0.13, 2, -1], ["waL", 0.62, 0.84, -0.28, 0.115, 1, 1], ["waL", 0.85, 1.16, -0.24, 0.14, 3, 1], ["wbL", 1, 0.85, -0.28, 0.13, 1, -1], ["wbL", 1.2, 1.2, -0.2, 0.145, 2, 1], ["wbL", 1.37, 0.86, -0.22, 0.115, 5, 1], ["wbL", 1.55, 1.08, -0.15, 0.125, 0, -1]]) swirl(b, x, y, z, R2, a, d);
        m.on("t1").col(PT, 0.1);
        for (const z of [-0.5, -0.75]) for (let i = 0; i < 20; i++) {
          const u = i / 19, a = u * 8, q = 0.08 * (1 - u * 0.85);
          m.ell(0.12 + S(a) * q, 1, z + C(a) * q, 0.016, 0.12, 0.016, PM);
        }
        m.on("head").col(GD2, 0.4).cap(0.2, 1.13, 0.75, 0.29, 1.21, 0.6, 0.014, 0.012, PM).cap(0.2, 1.09, 0.77, 0.3, 1.13, 0.6, 0.012, 0.01, PM).col(BK).cap(0.07, 1.345, 0.76, 0.27, 1.38, 0.6, 0.02, 0.016, PM);
        {
          const a = m.prims.length, T4 = 20, R2 = { mir: true, rot: [-6, T4, 0] };
          m.on("eyeL").k(0).col(GD2, 0.3).ell(0.17, 1.29, 0.672, 0.108, 0.098, 0.05, R2).col(IV, 0.25).ell(0.172, 1.29, 0.694, 0.09, 0.08, 0.048, R2);
          const b = m.prims.length;
          keep(m, a, b, 6e-3);
          const Q = { ...R2, paint: true };
          m.col(16762930, 1).ell(0.168, 1.285, 0.72, 0.062, 0.062, 0.06, Q).col(BK).ell(0.164, 1.285, 0.73, 0.037, 0.042, 0.06, Q).col(WH, 0.9).ball(0.15, 1.315, 0.745, 0.02, PM);
        }
      }, (t, s) => {
        const b = base(t, s, { fly: 1, ba: 0.06, bf: 1.6 }), w = S(t * 1.6), k = (o) => S(t * 1.6 - o), f = w * 0.14 + b.c * 0.35 - b.p * 0.5 - b.d * 0.4 - b.g * 0.4, clack = mx(0, S(t * 7)) * (t % 4.2 < 1.2 ? 1 : 0) * (1 - b.c), tilt = S(t * 0.9) * 0.1;
        return {
          root: b.root,
          body: { r: [k(0.4) * 0.04 - b.c * 0.22 + b.p * 0.3, 0, k(1) * 0.03 + b.z * 0.12] },
          head: { r: [k(0.8) * 0.05 - b.c * 0.2 + b.p * 0.12 + b.z * 0.25 + (s.sleep || 0) * 0.3, S(t * 0.55) * 0.22 * (1 - b.c), tilt * (1 - b.c)], p: [0, 0, b.p * 0.08] },
          jaw: { r: [clack * 0.2 + b.c * 0.55 + b.u * 0.3 - b.p * 0.06 + 0.06, 0, 0] },
          ...(() => {
            const v = mx(0.1, (t % 5 < 0.12 ? 0.12 : 1) - b.z * 0.5 - b.d - (s.sleep || 0) * 0.9);
            return { eyeL: { s: [1, v, 1] }, eyeR: { s: [1, v, 1] } };
          })(),
          earL: { r: [0, 0, S(t * 2.4) * 0.06 + (t % 3.7 < 0.3 ? S(t * 26) * 0.15 : 0) - b.g * 0.4] },
          earR: { r: [0, 0, -S(t * 2.4 + 0.6) * 0.06 + b.g * 0.4] },
          mane: { s: 1 + S(t * 1.9) * 0.018 + b.c * 0.07 },
          waL: { r: [k(0.3) * 0.06, -b.p * 0.3, f] },
          waR: { r: [k(0.3) * 0.06, b.p * 0.3, -f] },
          wbL: { r: [k(0.9) * 0.1, -b.p * 0.3, k(0.8) * 0.18 + b.c * 0.25 - b.p * 0.25] },
          wbR: { r: [k(0.9) * 0.1, b.p * 0.3, -k(0.8) * 0.18 - b.c * 0.25 + b.p * 0.25] },
          flL: { r: [k(0.6) * 0.2 - b.p * 0.9 + b.c * 0.3, 0, 0] },
          flR: { r: [k(2.2) * 0.2 - b.p * 0.9 + b.c * 0.3, 0, 0] },
          blL: { r: [k(1.4) * 0.2 + b.p * 0.4, 0, 0] },
          blR: { r: [k(3) * 0.2 + b.p * 0.4, 0, 0] },
          t1: { r: [k(1.2) * 0.1 - b.p * 0.15, k(1) * 0.1, 0] },
          t2: { r: [k(1.9) * 0.16, k(1.7) * 0.2, 0] },
          b0: { r: [k(1.3) * 0.12 - b.p * 0.5, 0, S(t * 2.6) * 0.13] },
          b1L: { r: [k(1.6) * 0.12 - b.p * 0.5, 0, S(t * 2.6 - 0.8) * 0.14] },
          b1R: { r: [k(1.8) * 0.12 - b.p * 0.5, 0, S(t * 2.6 - 1.5) * 0.14] }
        };
      });
      toro = (id, lit2) => prop(id, 52, (m) => {
        const ST = 10132118, ST2 = 12105390, MS = 7314012;
        m.bone("fire", [0, 0.98, 0]).on("root").k(0.012).col(ST).cyl(0, 0.07, 0, 0.42, 0.08, 0.03).col(ST2).cyl(0, 0.2, 0, 0.32, 0.06, 0.03).col(ST).cone(0, 0.5, 0, 0.17, 0.12, 0.28, 0.02).torus(0, 0.5, 0, 0.145, 0.03).col(ST2).cone(0, 0.8, 0, 0.15, 0.32, 0.06, 0.02);
        ring(6, (s, c) => m.k(4e-3).col(ST).box(s * 0.22, 1, c * 0.22, 0.035, 0.15, 0.035, 0.01));
        m.k(0.012).col(ST2).cyl(0, 1.16, 0, 0.29, 0.03, 0.012).col(ST).cone(0, 1.27, 0, 0.5, 0.13, 0.1, 0.03);
        ring(6, (s, c) => m.cap(s * 0.4, 1.21, c * 0.4, s * 0.53, 1.3, c * 0.53, 0.05, 0.032));
        m.col(ST2).ell(0, 1.42, 0, 0.1, 0.08, 0.1);
        spike(m, [0, 1.44, 0], [0, 1.6, 0], 0.06);
        m.k(0.02).col(MS).ell(-0.2, 1.34, 0.1, 0.14, 0.03, 0.12).ell(0.16, 0.28, 0.16, 0.14, 0.03, 0.12).ell(-0.3, 0.14, 0.16, 0.1, 0.025, 0.1);
        if (lit2) {
          m.on("fire").k(0.03).col(16774348, 1).ball(0, 0.97, 0, 0.12).cone(0, 1.06, 0, 0.1, 0.01, 0.1, 0.01).k(0).col(16734778, 1).ball(0.13, 0.93, 0.1, 0.045).col(4892927, 1).ball(-0.13, 0.93, 0.1, 0.045).col(16765502, 1).ball(0, 0.9, 0.17, 0.045).on("root").col(16773312, 1).ell(0, 1.42, 0, 0.115, 0.095, 0.115);
          spike(m, [0, 1.45, 0], [0, 1.68, 0], 0.07);
        } else m.k(0.01).col(3816e3).ell(0, 0.88, 0, 0.15, 0.04, 0.15);
      }, (t) => ({ fire: { s: [1, 1 + S(t * 9) * 0.06, 1] } }));
      toro("ishidourou", 0);
      toro("ishidourou_on", 1);
      prop("torii", 56, (m) => {
        const RD3 = 14172975, BK = 2763316;
        m.k(4e-3);
        for (const q of [1, -1]) m.col(RD3).cap(q * 0.66, 0.05, 0, q * 0.56, 1.75, 0, 0.085, 0.07).col(BK).cyl(q * 0.66, 0.09, 0, 0.11, 0.09, 0.02);
        m.col(RD3).box(0, 1.38, 0, 0.78, 0.055, 0.05, 0.01).box(0, 1.55, 0, 0.06, 0.13, 0.04, 0.01);
        for (const q of [1, -1]) m.col(RD3).cap(0, 1.76, 0, q * 0.92, 1.84, 0, 0.065).col(BK).cap(0, 1.86, 0, q * 1, 1.96, 0, 0.06);
        m.col(14862732).k(6e-3);
        for (let i = -6; i <= 6; i++) m.ell(i * 0.085, 1.27 - (36 - i * i) * 22e-4, 0.06, 0.055, 0.045 + (6 - A(i)) * 4e-3, 0.05);
        m.k(0).col(16775920, 0.1);
        for (const x of [-0.3, 0, 0.3]) for (let i = 0; i < 3; i++) m.box(x + (i % 2 ? 0.02 : -0.02), 1.1 - i * 0.075, 0.07, 0.035, 0.042, 0.01, 3e-3);
      });
    }
  });

  // js/models/dragon.js
  var dragon_exports = {};
  function flat2(m, A7, B2, w, th, up, o = {}) {
    const d = [B2[0] - A7[0], B2[1] - A7[1], B2[2] - A7[2]], L = Math.hypot(...d), X = d.map((q) => q / L), e = dot(up, X);
    const Y = nrm(up.map((q, i) => q - X[i] * e)), Z = cross(X, Y);
    return m.ell((A7[0] + B2[0]) / 2, (A7[1] + B2[1]) / 2, (A7[2] + B2[2]) / 2, L / 2, th, w, { ...o, rot: [Math.asin(-Z[1]) * D2, Math.atan2(Z[0], Z[2]) * D2, Math.atan2(X[1], Y[1]) * D2] });
  }
  function spike2(m, A7, B2, r, o = {}, tip = 0.012) {
    const d = [B2[0] - A7[0], B2[1] - A7[1], B2[2] - A7[2]], L = Math.hypot(...d);
    return m.cone((A7[0] + B2[0]) / 2, (A7[1] + B2[1]) / 2, (A7[2] + B2[2]) / 2, r, tip, L / 2, 8e-3, { ...o, rot: [Math.acos(cl2(d[1] / L, -1, 1)) * D2, Math.atan2(d[0], d[2]) * D2, 0] });
  }
  function spine() {
    const L = [];
    TAIL.forEach(([x, y, z, r], i) => L.push({ p: [x, y, z], r, b: i < 2 ? "t3" : i < 4 ? "t2" : "t1" }));
    const n = 30;
    for (let i = 0; i <= n; i++) {
      const f = i / n, a = PI / 2 + f * 4 * PI, R2 = 1.15 - f * 0.35;
      L.push({ p: [S2(a) * R2, 0.3 + f * 1.12, C2(a) * R2], r: 0.268 + 0.03 * S2(f * PI), b: i === 0 ? "t1" : f <= 0.5 ? "c0" : "c1", coil: 1 });
    }
    NECK.forEach(([x, y, z, r], i) => L.push({ p: [x, y, z], r, b: "n" + Math.min(5, i + 1), neck: i + 1 }));
    const W = [0, -0.75, 0.66];
    L.forEach((q, i) => {
      const t = nrm(add(L[Math.min(i + 1, L.length - 1)].p, L[Math.max(i - 1, 0)].p, -1)), e = dot(W, t);
      q.t = t;
      q.v = nrm([W[0] - t[0] * e, W[1] - t[1] * e, W[2] - t[2] * e]);
      q.n = cross(t, q.v);
    });
    return L;
  }
  var S2, C2, D2, PI, P2, M2, cl2, sm2, mix, add, dot, nrm, cross, lerp3, seg, keep2, COIL0, COIL1, NECK, TAIL, H0, TILT;
  var init_dragon = __esm({
    "js/models/dragon.js"() {
      init_sdf();
      S2 = Math.sin;
      C2 = Math.cos;
      D2 = 180 / Math.PI;
      PI = Math.PI;
      P2 = { paint: true };
      M2 = { mir: true };
      cl2 = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
      sm2 = (v) => {
        v = cl2(v);
        return v * v * (3 - 2 * v);
      };
      mix = (a, b, t) => a + (b - a) * t;
      add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
      dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      nrm = (a) => {
        const l = Math.hypot(...a) || 1;
        return [a[0] / l, a[1] / l, a[2] / l];
      };
      cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
      seg = (m, a, b, r1, r2, o) => m.cap(a[0], a[1], a[2], b[0], b[1], b[2], r1, r2, o);
      keep2 = (m, a, b, w) => m.prims.slice(a, b).forEach((q) => {
        if (q.op === 0) m.prims.push({ ...q, op: 2, shell: w, k: 0 });
      });
      COIL0 = [1.15, 0.3, 0];
      COIL1 = [0.8, 1.42, 0];
      NECK = [[0.74, 1.62, -0.42, 0.27], [0.5, 1.92, -0.72, 0.262], [0.2, 2.27, -0.72, 0.255], [0.02, 2.6, -0.48, 0.245], [0, 2.78, -0.12, 0.24], [0.02, 2.77, 0.2, 0.245]];
      TAIL = [[1.5, 0.14, 1.66, 0.06], [1.6, 0.16, 1.3, 0.095], [1.6, 0.2, 0.95, 0.14], [1.5, 0.25, 0.6, 0.19], [1.36, 0.28, 0.28, 0.235]];
      H0 = [0.03, 2.7, 0.52];
      TILT = 0.24;
      model("nagiryu", { res: 96, h: 3, hit: 1.5 }, (m) => {
        const BD = 1998984, DK3 = 1333868, SC = 5424308, PL2 = 15660780, BE = 16051410, SL = 4175554, SL2 = 9076704, CO = 16743014, CO2 = 16763312, IV = 16774882, AM = 16753706, LT2 = 16765562, IN = 8003386;
        const hp = (x, y, z) => [H0[0] + x, H0[1] + y * C2(TILT) - z * S2(TILT), H0[2] + y * S2(TILT) + z * C2(TILT)], hm = (x, y, z) => hp(-x, y, z), HR = [TILT * D2, 0, 0];
        m.bone("c0", [0, 0.3, 0]).bone("c1", [0, 0.9, 0], "c0").bone("n1", COIL1, "c1").bone("n2", NECK[0].slice(0, 3), "n1").bone("n3", NECK[1].slice(0, 3), "n2").bone("n4", NECK[2].slice(0, 3), "n3").bone("n5", NECK[3].slice(0, 3), "n4").bone("head", [0.01, 2.78, 0.08], "n5").bone("jaw", hp(0, -0.14, -0.05), "head").bone("wL1", hp(0.19, -0.06, 0.6), "head").bone("wL2", hp(0.72, -0.05, 1.12), "wL1").bone("lampL", hp(0.78, -0.42, 1.22), "wL2").bone("wR1", hm(0.19, -0.06, 0.6), "head").bone("wR2", hm(0.72, -0.05, 1.12), "wR1").bone("lampR", hm(0.78, -0.42, 1.22), "wR2").bone("t1", COIL0, "c0").bone("t2", TAIL[4].slice(0, 3), "t1").bone("t3", TAIL[2].slice(0, 3), "t2");
        const L = spine(), N = L.length;
        m.k(0.02).col(BD);
        for (let i = 0; i < N - 1; i++) seg(m.on(L[i + 1].b === "t1" && i < 4 ? "t1" : L[i].coil || L[i].neck ? L[i + 1].b : L[i].b), L[i].p, L[i + 1].p, L[i].r, L[i + 1].r);
        m.k(0.012);
        let row = 0;
        for (let i = 5; i < N - 1; i++) for (const f of [0.25, 0.75]) {
          const a = L[i], b = L[i + 1], p = lerp3(a.p, b.p, f), r = mix(a.r, b.r, f), v = nrm(lerp3(a.v, b.v, f)), n = nrm(lerp3(a.n, b.n, f)), sail = a.neck || b.neck || i > 30 ? 1 : 0;
          row++;
          m.on(f < 0.5 ? a.coil || a.neck ? b.b : a.b : b.b);
          for (let j = 0; j < 4; j++) {
            const al = (-66 + j * 44 + (row % 2 ? 11 : -11)) / D2;
            if (sail && Math.abs(al) < 0.3) continue;
            const d = add([-v[0] * C2(al), -v[1] * C2(al), -v[2] * C2(al)], n, S2(al)), c = add(p, d, r * 0.9), pearl = (row + j * 2) % 3 === 0;
            m.col(pearl ? PL2 : SC, pearl ? 0.1 : 0).ball(c[0], c[1], c[2], r * (pearl ? 0.3 : 0.285));
          }
        }
        const sailH = (i) => {
          const q = L[i];
          return q.neck ? [0.34, 0.5, 0.56, 0.5, 0.36, 0.2][q.neck - 1] : i > 30 ? 0.1 + (i - 30) * 0.045 : 0;
        };
        for (let i = 31; i < N - 1; i++) {
          const a = L[i], b = L[i + 1], ha = sailH(i), hb = sailH(i + 1), A7 = add(a.p, a.v, -(a.r * 0.6 + ha * 0.5)), B2 = add(b.p, b.v, -(b.r * 0.6 + hb * 0.5));
          m.on(b.b).k(0.02).col(i % 2 ? SL : SL2, 0.12);
          flat2(m, add(A7, a.t, -0.06), add(B2, b.t, 0.06), (ha + hb) * 0.25 + 0.1, 0.034, nrm(lerp3(a.n, b.n, 0.5)));
          m.k(0.012).col(CO);
          seg(m, add(b.p, b.v, -b.r * 0.7), add(add(b.p, b.v, -(b.r + hb * 1.02)), b.t, -0.08), 0.042, 0.026);
        }
        const E = [1.58, 0.16, 1.42];
        m.on("t3");
        const tips = [[-0.06, 0.66, -0.34], [-0.02, 0.7, 0.02], [0.02, 0.56, 0.36], [0.04, 0.32, 0.6], [0.05, 0.06, 0.72]].map((q) => add(E, q));
        tips.forEach((q, i) => {
          m.k(0.012).col(CO);
          seg(m, E, q, 0.045, 0.026);
          if (i) {
            m.k(0.02).col(i % 2 ? SL : SL2, 0.12);
            flat2(m, add(E, [0, 0.05, 0]), lerp3(tips[i - 1], q, 0.5), 0.19, 0.034, [1, 0, 0]);
          }
        });
        m.on("head").k(0.05).col(BD).ell(...hp(0, 0, 0), 0.3, 0.26, 0.36, { rot: HR });
        seg(m, hp(0, -0.05, 0.2), hp(0, -0.1, 0.72), 0.24, 0.17);
        m.k(0.03).col(DK3).ball(...hp(0.085, -0.02, 0.8), 0.085, M2);
        seg(m, hp(0.13, -0.165, 0.22), hp(0.115, -0.17, 0.72), 0.07, 0.062, M2);
        seg(m, hp(0.07, 0.19, 0.34), hp(0.3, 0.225, 0.02), 0.085, 0.075, M2);
        m.k(0.02);
        spike2(m, hp(0.3, 0.225, 0.02), hp(0.44, 0.33, -0.3), 0.07, M2);
        const e0 = m.prims.length;
        m.k(0).col(AM, 0.85).ell(...hp(0.222, 0.075, 0.2), 0.06, 0.085, 0.1, { rot: [TILT * D2, 24, 0], mir: true });
        const e1 = m.prims.length;
        for (const q of [1, -1]) {
          const g = (x, y, z) => hp(q * x, y, z), b0 = g(0.27, -0.04, -0.12), tp = [g(0.6, 0.24, -0.52), g(0.7, -0.04, -0.6), g(0.6, -0.32, -0.48)];
          tp.forEach((p, i) => {
            m.k(0.012).col(CO);
            seg(m, b0, p, 0.045, 0.026);
            if (i) {
              m.k(0.02).col(SL, 0.12);
              flat2(m, b0, lerp3(tp[i - 1], p, 0.5), 0.15, 0.034, nrm(cross(add(tp[i - 1], b0, -1), add(p, b0, -1))));
            }
          });
        }
        m.k(0.015).col(CO);
        const horn = (pts, r0, r1) => {
          for (let i = 0; i < pts.length - 1; i++) {
            seg(m, hp(...pts[i]), hp(...pts[i + 1]), mix(r0, r1, i / (pts.length - 1)), mix(r0, r1, (i + 1) / (pts.length - 1)));
            const a = pts[i], b = pts[i + 1];
            seg(m, hm(...a), hm(...b), mix(r0, r1, i / (pts.length - 1)), mix(r0, r1, (i + 1) / (pts.length - 1)));
          }
        };
        horn([[0.14, 0.2, -0.1], [0.25, 0.44, -0.3], [0.31, 0.66, -0.37], [0.27, 0.86, -0.3]], 0.075, 0.04);
        horn([[0.25, 0.44, -0.3], [0.46, 0.58, -0.44], [0.53, 0.74, -0.4]], 0.052, 0.038);
        horn([[0.31, 0.66, -0.37], [0.14, 0.78, -0.52]], 0.046, 0.038);
        m.k(0).col(CO2, 0.9);
        for (const q of [[0.27, 0.88, -0.3], [0.535, 0.76, -0.4], [0.13, 0.8, -0.53]]) m.ball(...hp(...q), 0.052).ball(...hm(...q), 0.052);
        m.k(0.01).col(IV);
        for (const [x, z, l, r] of [[0.125, 0.63, 0.2, 0.045], [0.15, 0.46, 0.11, 0.036], [0.16, 0.32, 0.1, 0.034]]) for (const q of [1, -1]) spike2(m, hp(q * x, -0.2, z), hp(q * x, -0.2 - l, z + 0.02), r);
        m.k(0).col(IN).ell(...hp(0, -0.17, 0.3), 0.13, 0.05, 0.3, { rot: HR });
        m.on("jaw").k(0.03).col(BD);
        seg(m, hp(0, -0.2, 0), hp(0, -0.245, 0.66), 0.17, 0.115);
        m.k(0.01).col(IV);
        for (const q of [1, -1]) spike2(m, hp(q * 0.095, -0.2, 0.6), hp(q * 0.095, -0.08, 0.61), 0.034);
        m.k(0.02).col(CO);
        seg(m, hp(0, -0.34, 0.5), hp(0, -0.5, 0.4), 0.04, 0.03);
        for (const q of [1, -1]) {
          const g = (x, y, z) => hp(q * x, y, z), s = q > 0 ? "L" : "R";
          m.k(0.015).col(BE);
          m.on("w" + s + "1");
          seg(m, g(0.19, -0.06, 0.6), g(0.5, 0.1, 0.84), 0.05, 0.042);
          seg(m, g(0.5, 0.1, 0.84), g(0.72, -0.05, 1.12), 0.042, 0.036);
          m.on("w" + s + "2");
          seg(m, g(0.72, -0.05, 1.12), g(0.78, -0.42, 1.22), 0.036, 0.032);
          m.on("lamp" + s).k(0).col(CO).ball(...g(0.78, -0.47, 1.22), 0.05).col(LT2, 1).ell(...g(0.78, -0.62, 1.22), 0.11, 0.135, 0.11);
          spike2(m, g(0.78, -0.72, 1.22), g(0.78, -0.86, 1.22), 0.06);
        }
        m.col(BE);
        for (let i = 0; i < N - 1; i++) seg(m, add(L[i].p, L[i].v, L[i].r * 0.5), add(L[i + 1].p, L[i + 1].v, L[i + 1].r * 0.5), L[i].r * 0.74, L[i + 1].r * 0.74, P2);
        seg(m, hp(0, -0.3, 0.02), hp(0, -0.33, 0.66), 0.12, 0.085, P2);
        m.col(797754).ell(...hp(0.222, 0.075, 0.19), 0.085, 0.115, 0.12, { paint: true, rot: [TILT * D2, 24, 0], mir: true });
        keep2(m, e0, e1, 0.01);
        m.col(2757128).ell(...hp(0.262, 0.075, 0.245), 0.022, 0.075, 0.05, { paint: true, rot: [TILT * D2, 24, 0], mir: true }).col(16773312, 1).ball(...hp(0.25, 0.115, 0.262), 0.02, P2).ball(...hm(0.25, 0.115, 0.262), 0.02, P2);
      }, (t, s) => {
        const a = s.atk, w = sm2(a / 0.3) * (1 - sm2((a - 0.35) / 0.1)), h = sm2((a - 0.35) / 0.11) * (1 - sm2((a - 0.6) / 0.4)), c = s.charge, u = s.hurt, g = s.guard, z = s.stagger, d = sm2(s.die), ct = s.cast, br = S2(t * 1.05), roar = ct * (0.85 + 0.15 * S2(t * 31));
        const o = {
          root: { p: [c * S2(t * 47) * 0.012 + u * S2(t * 61) * 0.02 + z * S2(t * 2.4) * 0.05, -d * 0.15, h * 0.5 - w * 0.18 - u * 0.15], r: [-u * 0.06, z * S2(t * 1.7) * 0.08 + d * 1.1, z * S2(t * 2.4) * 0.05], s: 1 - d * 0.3 },
          c0: { s: [1 + br * 8e-3 - c * 0.07 - g * 0.04 + d * 0.28, 1 + br * 0.016 + c * 0.05 - g * 0.05 - d * 0.55, 1 + br * 8e-3 - c * 0.07 - g * 0.04 + d * 0.28], r: [0, S2(t * 0.23) * 0.03 + c * 0.25, 0] },
          c1: { r: [0, S2(t * 0.31) * 0.02 + c * 0.12 - w * 0.1 + h * 0.1, 0], s: [1 - c * 0.03, 1, 1 - c * 0.03] },
          head: { r: [S2(t * 0.8) * 0.03 - h * 0.5 + w * 0.12 + c * 0.22 - ct * 0.42 - u * 0.2 + g * 0.25 + z * 0.2 + d * 0.3, S2(t * 0.43) * 0.1 * (1 - h) + u * 0.25, S2(t * 0.6) * 0.04 + z * 0.22 + u * 0.15] },
          jaw: { r: [0.02 + Math.max(0, S2(t * 0.5)) * 0.03 + h * 0.5 + w * 0.15 + roar * 0.62 + u * 0.3 + c * 0.08 + d * 0.3, 0, 0] },
          t1: { r: [0, S2(t * 0.8) * 0.06 + c * 0.2, 0] },
          t2: { r: [S2(t * 0.8 - 0.7) * 0.03, S2(t * 0.8 - 0.7) * 0.12 + c * 0.25 - h * 0.2, 0] },
          t3: { r: [-0.05 - Math.max(0, S2(t * 0.8 - 1.4)) * 0.25 - c * 0.3 - ct * 0.2, S2(t * 0.8 - 1.4) * 0.22 + h * 0.3, 0], s: 1 - d * 0.7 }
        };
        for (let i = 1; i <= 5; i++) {
          const k = i - 1;
          o["n" + i] = { r: [S2(t * 0.9 - k * 0.55) * 0.03 - w * 0.1 + h * 0.2 - ct * 0.07 - u * 0.08 + g * 0.08 + c * (k < 2 ? -0.06 : 0.1) + d * 0.22, S2(t * 0.5 - k * 0.4) * 0.03 + w * 0.05 * (k < 2 ? 1 : -1), S2(t * 0.7 - k * 0.5) * 0.035 + z * S2(t * 2.4 - k * 0.6) * 0.07], s: 1 - d * 0.1 };
        }
        for (const [q, sd] of [["L", 1], ["R", -1]]) {
          const f = S2(t * 1.3 + sd), f2 = S2(t * 1.3 + sd - 0.8), f3 = S2(t * 1.7 + sd - 1.5);
          o["w" + q + "1"] = { r: [f * 0.06 - c * 0.45 - ct * 0.3 + h * 0.3 + u * 0.2, sd * (f * 0.06 + ct * 0.35 + c * 0.15 - h * 0.25), sd * (f * 0.05)] };
          o["w" + q + "2"] = { r: [f2 * 0.1 - c * 0.3 + h * 0.4, sd * f2 * 0.08, sd * f2 * 0.1] };
          o["lamp" + q] = { r: [f3 * 0.22 - h * 0.5 + c * 0.3, 0, sd * f3 * 0.18 + u * 0.4], s: 1 + S2(t * 3.1 + sd) * 0.05 + c * 0.85 + ct * 0.3 + S2(t * 19) * c * 0.06 + d * 0.9 };
        }
        return o;
      });
    }
  });

  // js/engine/math.js
  function mat4() {
    const m = new Float32Array(16);
    m[0] = m[5] = m[10] = m[15] = 1;
    return m;
  }
  var clamp, lerp, smooth, TAU2;
  var init_math = __esm({
    "js/engine/math.js"() {
      clamp = (v, a, b) => v < a ? a : v > b ? b : v;
      lerp = (a, b, t) => a + (b - a) * t;
      smooth = (t) => {
        t = clamp(t, 0, 1);
        return t * t * (3 - 2 * t);
      };
      TAU2 = Math.PI * 2;
    }
  });

  // js/engine/rig.js
  function humanAnim(t, s, o = {}) {
    const w = s.move, ph = s.phase * TAU2, sw = Math.sin(ph), br = Math.sin(t * 1.9) * 0.012, bob = Math.abs(Math.cos(ph)) * 0.035 * w;
    const atk = s.atk, wind = clamp(atk / 0.35, 0, 1), hit = clamp((atk - 0.35) / 0.2, 0, 1), rec = clamp((atk - 0.6) / 0.4, 0, 1), sl = atk > 0 ? lerp(lerp(0, -1, wind), lerp(1.2, 0, rec), hit) : 0;
    const g = s.guard, h = s.hurt, c = s.cast, z = s.stagger;
    return {
      hips: { p: [0, bob - g * 0.05 - z * 0.06, sl * 0.05], r: [0, sl * 0.35, 0] },
      torso: { r: [0.05 * w + sl * 0.22 - h * 0.3 + g * 0.12 + z * 0.3 - c * 0.1, sl * 0.5 - g * 0.35, sw * 0.03 * w], s: [1, 1 + br, 1] },
      head: { r: [-0.04 * w + h * 0.2 + z * 0.35 + c * -0.18 + Math.sin(t * 0.7) * 0.02 + (s.talk ? Math.sin(t * 11) * 0.035 : 0), Math.sin(t * 0.43) * 0.06 * (1 - w) - sl * 0.3, z * 0.2] },
      armL: { r: [sw * 0.75 * w - g * 1.1 - c * 1.7 + z * 0.2, 0, 0.08 + br * 2 + g * 0.3 + c * 0.3] },
      armR: { r: [(o.hold ? -0.25 : -sw * 0.75 * w) + (o.hold ? -0.12 * sw * w : 0) - (atk > 0 ? lerp(-1.9, 0.9, hit) * (1 - rec) * wind * -1.2 : 0) - g * 1.2 - c * 0.4, 0, -0.08 - br * 2 - g * 0.4] },
      legL: { r: [-sw * 0.8 * w - sl * 0.3 - z * 0.1, 0, 0] },
      legR: { r: [sw * 0.8 * w + sl * 0.3 + z * 0.1, 0, 0] },
      cape: { r: [0.12 * w + Math.abs(sw) * 0.1 * w + Math.sin(t * 1.6) * 0.03 - sl * 0.2, 0, Math.sin(t * 1.3) * 0.02] },
      hair: { r: [0.1 * w * Math.abs(sw) + Math.sin(t * 2.3) * 0.02, 0, Math.sin(ph) * 0.06 * w] }
    };
  }
  var T1, T2, T3, YAW;
  var init_rig = __esm({
    "js/engine/rig.js"() {
      init_math();
      init_sdf();
      T1 = mat4();
      T2 = mat4();
      T3 = mat4();
      YAW = { s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2 };
    }
  });

  // js/models/human.js
  var human_exports = {};
  __export(human_exports, {
    COAT: () => COAT,
    HERO_LAMP: () => HERO_LAMP,
    HERO_LOOK: () => HERO_LOOK,
    human: () => human
  });
  function human(m, o = {}) {
    const w = o.w || 1, sk = o.skin || SKIN, hy = o.hunch ? -0.03 : 0, hz = o.hunch ? 0.06 : 0;
    m.bone("hips", [0, 0.34, 0]).bone("torso", [0, 0.4, 0], "hips").bone("head", [0, 0.68 + hy, hz], "torso").boneLR("arm", [0.155 * w, 0.62, 0], "torso").boneLR("leg", [0.075, 0.34, 0], "hips").bone("cape", [0, 0.66, -0.08], "torso").bone("hair", [0, 0.92 + hy, -0.1 + hz], "head").bone("hand", [-0.21 * w, 0.37, 0.03], "armR");
    m.k(0).on("legL").col(o.bottom || 3490910).cap(0.075, 0.33, 0, 0.078, 0.1, 0, 0.062, 0.052, { mir: true });
    m.col(o.shoes || 4862502).k(0.02).ell(0.08, 0.05, 0.025, 0.06, 0.052, 0.085, { mir: true });
    m.on("torso").k(0.03).col(o.top || 5995673);
    m.cone(0, 0.5, 0, 0.165 * w, 0.115 * w, 0.15, 0.05, { sc: [1, 1, 0.82] });
    if (o.robe) {
      m.on("hips").col(o.robe).k(0.03).cone(0, 0.27, 0, 0.22 * w, 0.15 * w, 0.2, 0.03, { sc: [1, 1, 0.88] });
    }
    if (o.belly) m.on("torso").col(o.top || 5995673).k(0.05).ball(0, 0.46, 0.06, 0.15 * w);
    if (o.apron) {
      m.on("torso").col(o.apron).k(0.01).box(0, 0.42, 0.115 * (o.belly ? 1.5 : 1), 0.1 * w, 0.17, 0.03, 0.02);
    }
    if (o.belt) m.on("hips").col(o.belt).k(0).cyl(0, 0.4, 0, 0.16 * w, 0.028, 0.01, { sc: [1, 1, 0.84] });
    m.on("armL").col(o.sleeve || o.top || 5995673).k(0.03).cap(0.15 * w, 0.6, 0, 0.2 * w, 0.45, 0.015, 0.055, 0.05, { mir: true });
    m.col(sk).k(0.01).ball(0.21 * w, 0.385, 0.03, 0.047, { mir: true });
    m.on("head").col(sk).k(0.03).ball(0, 0.86 + hy, hz, 0.185).ell(0, 0.79 + hy, 0.03 + hz, 0.14, 0.1, 0.13);
    if (o.nose !== 0) m.col(o.nose || sk).k(0.01).ball(0, 0.825 + hy, 0.186 + hz, 0.022);
    m.k(0).col(o.eye || 1840674);
    if (o.closed) m.box(0.068, 0.848 + hy, 0.176 + hz, 0.032, 8e-3, 0.014, 6e-3, { mir: true });
    else m.ell(0.068, 0.85 + hy, 0.17 + hz, 0.024, 0.041, 0.02, { mir: true });
    if (o.cheek) m.col(o.cheek).ell(0.112, 0.806 + hy, 0.148 + hz, 0.026, 0.017, 0.02, { mir: true });
    if (o.glasses) m.col(15260064, 0.15).torus(0.07, 0.848 + hy, 0.19 + hz, 0.044, 9e-3, { mir: true, rot: [90, 0, 0] });
    const hc = o.hair ?? 3811874;
    m.col(hc).k(0.02);
    switch (o.hairStyle || "short") {
      case "bald":
        m.ell(0.15, 0.84 + hy, -0.04 + hz, 0.05, 0.08, 0.1, { mir: true });
        break;
      case "messy":
        m.ell(0, 0.92 + hy, -0.035 + hz, 0.205, 0.165, 0.19).k(0.01);
        for (const [x, y, z, a, b] of [[-0.13, 1.02, 0.08, -0.2, 1.1], [0.02, 1.06, 0.06, 0.04, 1.18], [0.14, 1, 0.07, 0.24, 1.07], [-0.2, 0.92, -0.02, -0.29, 0.92], [0.2, 0.9, -0.02, 0.29, 0.88], [-0.1, 0.98, -0.17, -0.17, 1.03], [0.1, 0.97, -0.18, 0.17, 1]]) m.cap(x, y + hy, z + hz, a, b + hy, z * 1.15 + hz, 0.062, 0.012);
        m.cap(-0.07, 0.97 + hy, 0.14 + hz, -0.13, 0.9 + hy, 0.2 + hz, 0.05, 0.018).cap(0.08, 0.98 + hy, 0.14 + hz, 0.12, 0.91 + hy, 0.2 + hz, 0.05, 0.018);
        break;
      case "long":
        m.ell(0, 0.91 + hy, -0.03 + hz, 0.202, 0.165, 0.19).on("hair").cap(0, 0.86 + hy, -0.12 + hz, 0, 0.52, -0.15 + hz, 0.15, 0.1).on("head").cap(-0.1, 0.97 + hy, 0.12 + hz, -0.16, 0.84 + hy, 0.13 + hz, 0.05, 0.03).cap(0.1, 0.97 + hy, 0.12 + hz, 0.16, 0.84 + hy, 0.13 + hz, 0.05, 0.03);
        break;
      case "bun":
        m.ell(0, 0.91 + hy, -0.03 + hz, 0.2, 0.155, 0.185).ball(0, 1.07 + hy, -0.1 + hz, 0.085).cap(-0.12, 0.95 + hy, 0.12 + hz, 0.12, 0.95 + hy, 0.12 + hz, 0.04, 0.04);
        break;
      case "pony":
        m.ell(0, 0.91 + hy, -0.03 + hz, 0.202, 0.162, 0.19).on("hair").cap(0, 0.97 + hy, -0.18 + hz, 0.02, 0.66, -0.29 + hz, 0.075, 0.03).on("head").cap(-0.08, 0.98 + hy, 0.13 + hz, -0.15, 0.87 + hy, 0.15 + hz, 0.05, 0.02).cap(0.08, 0.98 + hy, 0.13 + hz, 0.15, 0.87 + hy, 0.15 + hz, 0.05, 0.02);
        break;
      case "bob":
        m.ell(0, 0.9 + hy, -0.03 + hz, 0.212, 0.175, 0.195).ell(0.17, 0.8 + hy, 0 + hz, 0.055, 0.1, 0.1, { mir: true }).cap(-0.12, 0.96 + hy, 0.13 + hz, 0.12, 0.96 + hy, 0.13 + hz, 0.045, 0.045);
        break;
      case "braid":
        m.ell(0, 0.91 + hy, -0.03 + hz, 0.2, 0.16, 0.185);
        for (let i = 0; i < 4; i++) m.on("hair").ball(0.17, 0.78 - i * 0.07, 0.03 + hz, 0.045 - i * 5e-3, { mir: true });
        m.on("head").cap(-0.1, 0.97 + hy, 0.12 + hz, 0.1, 0.97 + hy, 0.12 + hz, 0.042, 0.042);
        break;
      default:
        m.ell(0, 0.915 + hy, -0.03 + hz, 0.2, 0.155, 0.185).cap(-0.13, 0.95 + hy, 0.11 + hz, 0.13, 0.95 + hy, 0.11 + hz, 0.045, 0.045);
    }
    m.on("head").k(0.02);
    if (o.brow) m.col(o.brow).cap(0.035, 0.905 + hy, 0.178 + hz, 0.105, 0.912 + hy, 0.16 + hz, 0.017, 0.013, { mir: true });
    if (o.beard) {
      m.col(o.beard);
      if (o.beardStyle === "long") m.cap(0, 0.77 + hy, 0.13 + hz, 0, 0.56 + hy, 0.16 + hz, 0.1, 0.03);
      else if (o.beardStyle === "mus") m.cap(0, 0.8 + hy, 0.18 + hz, 0.08, 0.785 + hy, 0.165 + hz, 0.025, 0.012, { mir: true });
      else m.ell(0, 0.765 + hy, 0.07 + hz, 0.15, 0.09, 0.13);
    }
    const H = o.hatCol || 9067060;
    if (o.hat === "straw") m.k(0.01).col(H).cone(0, 1.02 + hy, -0.01 + hz, 0.34, 0.1, 0.07, 0.015).cyl(0, 1.08 + hy, -0.01 + hz, 0.13, 0.06, 0.03);
    if (o.hat === "cap") m.k(0.01).col(H).ell(0, 0.985 + hy, -0.02 + hz, 0.205, 0.13, 0.19).ell(0, 0.955 + hy, 0.17 + hz, 0.13, 0.022, 0.09);
    if (o.hat === "sailor") m.k(0.01).col(H).cyl(0, 1.03 + hy, -0.02 + hz, 0.19, 0.045, 0.03).col(o.hatBand || 3099243).cyl(0, 0.985 + hy, -0.02 + hz, 0.197, 0.025, 0.01);
    if (o.hat === "helmet") m.k(0).col(H).ell(0, 0.95 + hy, -0.02 + hz, 0.222, 0.19, 0.21).cyl(0, 0.93 + hy, 0 + hz, 0.25, 0.016, 0.01).col(16769696, 1).ball(0, 0.99 + hy, 0.2 + hz, 0.045);
    if (o.hat === "hood") m.k(0.03).col(H).ell(0, 0.9 + hy, -0.055 + hz, 0.235, 0.225, 0.205).cone(0, 1.12 + hy, -0.12 + hz, 0.09, 0.01, 0.07, 0.01, { rot: [-30, 0, 0] });
    if (o.hat === "pointed") m.k(0.01).col(H).cone(0, 1 + hy, -0.02 + hz, 0.3, 0.24, 0.02, 0.01).cone(0, 1.2 + hy, -0.03 + hz, 0.19, 0.02, 0.2, 0.01);
    if (o.hat === "band") m.k(0).col(H).cyl(0, 0.945 + hy, -0.02 + hz, 0.207, 0.026, 0.01);
    if (o.hat === "crown") {
      m.k(0).col(H, 0.15).cyl(0, 1.02 + hy, -0.01 + hz, 0.17, 0.035, 0.01);
      for (let i = 0; i < 6; i++) m.cone(Math.sin(i * 1.047) * 0.15, 1.09 + hy, Math.cos(i * 1.047) * 0.15 - 0.01 + hz, 0.035, 5e-3, 0.05, 4e-3);
    }
    if (o.poncho) {
      m.on("torso").k(0.02).col(o.poncho).cone(0, 0.565, -5e-3, 0.275 * w, 0.1, 0.115, 0.03, { sc: [1, 1, 0.86] });
      m.k(0).col(o.trim || 14239791).cone(0, 0.468, -5e-3, 0.29 * w, 0.272 * w, 0.022, 0.01, { sc: [1, 1, 0.87] });
    }
    if (o.cape) {
      m.on("cape").k(0.02).col(o.cape).box(0, 0.43, -0.15, 0.17 * w, 0.23, 0.022, 0.02, { rot: [-7, 0, 0] });
    }
    if (o.scarf) {
      m.on("torso").k(0.02).col(o.scarf).torus(0, 0.675, 0.01, 0.105, 0.045).on("cape").cap(-0.05, 0.65, -0.13, -0.1, 0.42, -0.2, 0.045, 0.035);
    }
    if (o.item) o.item(m, w);
  }
  function heroBody(m, v) {
    const K2 = HERO_LOOK, L = v.look || {}, one = (list, id) => list.includes(id) ? id : list[0], [c0, t] = COAT[v.a] || COAT.a1, c = K2.coatCol[L.coatCol] ?? c0, hc = K2.hairCol[L.hairCol] ?? K2.hairCol.hc_sumi;
    const hair = one(K2.hair, L.hair), coat = one(K2.coat, L.coat), hat = one(K2.hat, L.hat), neck = one(K2.scarf, L.scarf), bare = hat === "ht_nashi", hood = hat === "ht_zukin", jk = coat === "ct_uwagi", work = coat === "ct_sagyo", manto = coat === "ct_manto";
    const SK4 = 15910812, TOP = 3494010, SHIRT = apart(15327439, c, 3494010), up = work ? SHIRT : jk ? c : TOP;
    m.bone("hips", [0, 0.34, 0]).bone("torso", [0, 0.4, 0], "hips").bone("head", [0, 0.68, 0], "torso").boneLR("arm", [0.155, 0.62, 0], "torso").boneLR("leg", [0.075, 0.34, 0], "hips").bone("cape", [0, 0.66, -0.08], "torso").bone("hair", [0, 0.92, -0.1], "head").bone("hand", [-0.21, 0.37, 0.03], "armR");
    m.k(0).on("legL").col(work ? c : 2832988).cap(0.075, 0.33, 0, 0.078, 0.1, 0, work ? 0.067 : 0.062, work ? 0.058 : 0.052, { mir: true });
    if (work) m.col(t).cyl(0.078, 0.122, 0, 0.064, 0.026, 0.01, { mir: true });
    m.col(5913128).k(0.02).ell(0.08, 0.05, 0.025, 0.06, 0.052, 0.085, { mir: true });
    m.on("torso").k(0.03).col(up);
    m.cone(0, 0.5, 0, 0.165, 0.115, 0.15, 0.05, { sc: [1, 1, 0.82] });
    if (work) m.on("hips").col(c).cone(0, 0.395, 0, 0.172, 0.158, 0.062, 0.03, { sc: [1, 1, 0.84] });
    else m.on("hips").col(5913128).k(0).cyl(0, 0.4, 0, 0.16, 0.028, 0.01, { sc: [1, 1, 0.84] });
    m.on("armL").col(up).k(0.03).cap(0.15, 0.6, 0, 0.2, 0.45, 0.015, 0.055, 0.05, { mir: true });
    if (jk) m.k(0).col(t).cap(0.193, 0.47, 0.012, 0.2, 0.45, 0.015, 0.057, 0.054, { mir: true });
    if (work) m.cap(0.184, 0.498, 0.01, 0.2, 0.45, 0.015, 0.066, { mir: true, paint: true, c: SK4 });
    m.col(SK4).k(0.01).ball(0.21, 0.385, 0.03, 0.047, { mir: true });
    m.on("head").col(SK4).k(0.03).ball(0, 0.86, 0, 0.185).ell(0, 0.79, 0.03, 0.14, 0.1, 0.13);
    m.col(SK4).k(0.01).ball(0, 0.825, 0.186, 0.022);
    m.k(0).col(1840674);
    m.ell(0.068, 0.85, 0.17, 0.024, 0.041, 0.02, { mir: true });
    m.col(15047292).ell(0.112, 0.806, 0.148, 0.026, 0.017, 0.02, { mir: true });
    const B2 = [0, 0.9, -0.035, 0.203, 0.15, 0.19];
    m.col(hc).k(0.02);
    if (hair === "hr_hane") {
      m.ell(...bare ? [0, 0.92, -0.035, 0.205, 0.165, 0.19] : B2).k(0.01);
      for (const [x, y, z, a, b] of SPIKE) if (bare || y < 0.95 && !hood) m.cap(x, y, z, a, b, z * 1.15, 0.062, 0.012);
      if (bare) m.cap(-0.07, 0.97, 0.14, -0.13, 0.9, 0.2, 0.05, 0.018).cap(0.08, 0.98, 0.14, 0.12, 0.91, 0.2, 0.05, 0.018);
      else m.cap(-0.07, 0.94, 0.15, -0.13, 0.885, 0.2, 0.042, 0.018).cap(0.08, 0.945, 0.15, 0.12, 0.89, 0.2, 0.042, 0.018);
    } else if (hair === "hr_mijika") {
      m.ell(...bare ? [0, 0.915, -0.03, 0.2, 0.158, 0.187] : B2);
      if (bare) m.cap(-0.13, 0.955, 0.1, 0.11, 0.98, 0.125, 0.048, 0.04).k(0.01).cap(0.03, 1.05, -0.03, 0.08, 1.115, -0.08, 0.042, 0.014);
      else m.cap(-0.12, 0.93, 0.13, 0.1, 0.945, 0.145, 0.04, 0.034);
    } else if (hair === "hr_shippo") {
      m.ell(...bare ? [0, 0.91, -0.03, 0.202, 0.162, 0.19] : B2);
      if (bare) m.cap(-0.08, 0.98, 0.13, -0.15, 0.87, 0.15, 0.05, 0.02).cap(0.08, 0.98, 0.13, 0.15, 0.87, 0.15, 0.05, 0.02);
      else m.cap(-0.08, 0.945, 0.145, -0.15, 0.865, 0.155, 0.042, 0.02).cap(0.08, 0.945, 0.145, 0.15, 0.865, 0.155, 0.042, 0.02);
      if (!hood) {
        const y = bare ? 1 : 0.88, z = bare ? -0.19 : -0.205;
        m.on("hair").cap(0, y, z, 0.01, y - 0.2, z - 0.085, 0.074, 0.05).col(FIRE3, 0.25).k(0.03).cap(0.01, y - 0.2, z - 0.085, 0.018, y - 0.31, z - 0.12, 0.05, 0.024).k(0.02).col(hc);
      }
    } else if (hair === "hr_okappa") {
      m.ell(...bare ? [0, 0.9, -0.03, 0.212, 0.175, 0.195] : [0, 0.89, -0.035, 0.207, 0.158, 0.192]);
      if (!hood) m.ell(0.172, 0.8, 0, 0.055, 0.1, 0.1, { mir: true });
      if (bare) m.cap(-0.12, 0.96, 0.13, 0.12, 0.96, 0.13, 0.045, 0.045);
      else m.cap(-0.12, 0.935, 0.14, 0.12, 0.935, 0.14, 0.04, 0.04);
    } else {
      m.ell(...bare ? [0, 0.91, -0.03, 0.2, 0.16, 0.185] : B2);
      if (bare) m.cap(-0.1, 0.97, 0.12, 0.1, 0.97, 0.12, 0.042, 0.042);
      else m.cap(-0.1, 0.94, 0.135, 0.1, 0.94, 0.135, 0.038, 0.038);
      m.on("hair");
      for (let i = 0; i < 4; i++) m.ball(0.174 - i * 4e-3, 0.78 - i * 0.062, 0.05 + i * 0.03, 0.047 - i * 4e-3, { mir: true });
      m.k(0).col(FIRE3, 0.25).ball(0.158, 0.535, 0.148, 0.033, { mir: true });
    }
    m.on("head").k(0.02);
    const tz = (y) => 0.82 * (0.115 + (0.65 - y) / 6);
    let zf = tz, slope = -8;
    if (coat === "ct_gaitou") {
      m.on("torso").k(0.02).col(c).cone(0, 0.565, -5e-3, 0.275, 0.1, 0.115, 0.03, { sc: [1, 1, 0.86] });
      m.k(0).col(t).cone(0, 0.468, -5e-3, 0.29, 0.272, 0.022, 0.01, { sc: [1, 1, 0.87] });
      zf = (y) => 0.86 * (0.1 + (0.68 - y) * 0.76) - 5e-3;
      slope = -30;
    } else if (jk) {
      m.on("torso").box(0, 0.5, 0.13, 0.032, 0.16, 0.06, { paint: true, c: TOP });
      m.k(0).col(t).cone(0, 0.442, 0, 0.163, 0.156, 0.02, 8e-3, { sc: [1, 1, 0.84] }).k(0.015).torus(0, 0.668, 0, 0.098, 0.026);
    } else if (manto) {
      m.on("cape").k(0.03).col(c).cone(0, 0.405, -0.155, 0.2, 0.11, 0.24, 0.03, { sc: [1, 1, 0.24] }).cone(0.14, 0.405, -0.115, 0.13, 0.06, 0.24, 0.03, { sc: [1, 1, 0.32], rot: [0, 38, 0], mir: true });
      m.box(0, 0.195, -0.24, 0.4, 0.032, 0.16, { paint: true, c: t });
      m.on("torso").k(0.02).col(c).cone(0, 0.59, -5e-3, 0.225, 0.1, 0.09, 0.03, { sc: [1, 1, 0.86] }).k(0).col(t, 0.15).ball(0, 0.63, 0.117, 0.034);
      zf = (y) => y > 0.51 ? 0.86 * (0.1 + (0.68 - y) * 0.694) - 5e-3 : tz(y);
      slope = -28;
    } else {
      m.on("torso").k(0.01).col(c).box(0, 0.52, 0.1, 0.082, 0.075, 0.04, 0.02).cap(0.066, 0.585, 0.112, 0.088, 0.668, 0, 0.027, { mir: true }).cap(0.088, 0.668, 0, 0.05, 0.48, -0.115, 0.027, { mir: true });
      m.k(0).col(t).box(0, 0.5, 0.138, 0.042, 0.028, 0.012, 8e-3).col(15914104, 0.2).ball(0.063, 0.58, 0.141, 0.02, { mir: true });
      zf = (y) => y < 0.6 ? 0.142 : tz(y);
    }
    if (neck === "nk_erimaki") {
      const zb = manto ? -0.24 : -0.2;
      m.on("torso").k(0.02).col(apart(14239791, c, 15914104)).torus(0, 0.675, 0.01, 0.105, 0.047).on("cape").cap(-0.06, 0.66, -0.11, -0.11, 0.43, zb, 0.046, 0.036);
    } else if (neck === "nk_scarf") {
      m.on("torso").k(0.015).col(apart(9425080, c, 15914104)).torus(0, 0.682, 8e-3, 0.1, 0.03).cone(0, 0.612, zf(0.612) - 0.012, 0.024, 0.088, 0.052, 0.01, { sc: [1, 1, 0.5], rot: [slope, 0, 0] });
      m.ball(0, 0.685, -0.105, 0.037).on("cape").cap(0.03, 0.67, -0.12, 0.075, 0.59, -0.18, 0.028, 0.02, { mir: true });
    } else if (neck === "nk_suzu") {
      m.on("torso").k(0.01).col(apart(10104872, c, 3813936)).torus(0, 0.68, 8e-3, 0.1, 0.024).cap(0.055, 0.668, zf(0.668) + 4e-3, 0, 0.585, zf(0.585) + 8e-3, 0.02, { mir: true });
      m.k(0).col(15910986, 0.35).ball(0, 0.562, zf(0.562) + 0.022, 0.043);
    }
    if (hair === "hr_hane") {
      m.on("hair").k(0.01).col(FIRE3, 0.25);
      if (bare) m.cap(0.05, 1.04, 0.1, 0.13, 0.98, 0.2, 0.034, 0.012);
      else m.cap(0.05, 0.955, 0.155, 0.125, 0.89, 0.207, 0.032, 0.014);
    }
    if (hair === "hr_mijika") {
      m.on("hair").k(0.01).col(FIRE3, 0.25);
      if (bare) m.cap(0.06, 0.99, 0.135, 0.135, 0.935, 0.175, 0.036, 0.015);
      else m.cap(0.05, 0.95, 0.15, 0.125, 0.9, 0.19, 0.032, 0.014);
    }
    if (hair === "hr_okappa") {
      m.on("hair").k(0.01).col(FIRE3, 0.25);
      if (bare) m.cap(0.075, 0.985, 0.145, 0.1, 0.9, 0.18, 0.034, 0.02);
      else m.cap(0.075, 0.95, 0.152, 0.1, 0.895, 0.185, 0.03, 0.018);
    }
    m.on("head");
    if (hat === "ht_tsuba") {
      m.k(0.012).col(14394426).cone(0, 0.99, -0.03, 0.3, 0.19, 0.035, 0.012, { rot: [-9, 0, 0] }).ell(0, 1.04, -0.03, 0.178, 0.105, 0.172);
      m.k(0).col(2832988).cyl(0, 1.024, -0.03, 0.181, 0.018, 6e-3);
    } else if (hat === "ht_keito") {
      m.k(0.02).col(14239791).ell(0, 0.985, -0.03, 0.207, 0.15, 0.196).k(0.01).col(15984845).cyl(0, 0.952, -0.03, 0.213, 0.03, 0.022, { sc: [1, 1, 0.95] }).ball(0, 1.15, -0.05, 0.058);
    } else if (hat === "ht_suifu") {
      m.k(0.012).col(16184040).cyl(0, 1.04, -0.025, 0.208, 0.038, 0.03).k(0).col(3099243).cyl(0, 0.982, -0.025, 0.197, 0.027, 0.01);
      m.on("hair").k(0.01).cap(0.035, 0.975, -0.2, 0.075, 0.83, -0.275, 0.027, 0.018, { mir: true });
    } else if (hood) {
      m.k(0.03).col(c).ell(0, 0.9, -0.055, 0.235, 0.225, 0.205).on("hair").k(0.02).cap(0, 1.1, -0.13, 0, 0.95, -0.31, 0.075, 0.03);
      m.on("head").k(0).col(t).torus(0, 0.878, 0.095, 0.166, 0.025, { rot: [90, 0, 0] });
    } else if (hat === "ht_hane") {
      m.k(0.015).col(4016774).ell(0.015, 1, -0.03, 0.215, 0.075, 0.2, { rot: [0, 0, -7] }).cyl(0, 0.962, -0.03, 0.2, 0.022, 0.012, { sc: [1, 1, 0.96] });
      m.on("hair").k(8e-3).col(15986424, 0.12).ell(0.165, 1.1, -0.1, 0.03, 0.13, 0.05, { rot: [-25, 0, -18] }).k(0).col(15910986, 0.2).ball(0.17, 0.99, -0.02, 0.028);
    }
  }
  function heroGear(m, v) {
    const T4 = () => m.on("torso").k(8e-3), M4 = { mir: true };
    switch (v.a) {
      case "a2":
        T4().col(8014380).ell(0.155, 0.64, -5e-3, 0.082, 0.05, 0.085, M4).k(0).col(4860956).cap(-0.13, 0.64, 0.1, 0.13, 0.47, 0.19, 0.022).col(14200934, 0.1).box(0.035, 0.53, 0.185, 0.028, 0.028, 0.012, 6e-3);
        break;
      // 肩あてと、たすきの革帯
      case "a3":
        T4().col(14676458, 0.22).torus(0, 0.645, 0, 0.165, 0.045).k(0.03).cap(0.1, 0.6, 0.13, 0.15, 0.4, 0.2, 0.04, 0.012).on("cape").cap(-0.08, 0.62, -0.14, -0.16, 0.3, -0.26, 0.05, 0.014).cap(0.08, 0.62, -0.14, 0.14, 0.24, -0.3, 0.045, 0.01);
        break;
      // 霧のうすぎぬ
      case "a4":
        T4().col(9147809).cone(0, 0.54, 0, 0.19, 0.135, 0.12, 0.02, { sc: [1, 1, 0.9] }).k(0).col(12897492);
        for (let j = 0; j < 4; j++) m.torus(0, 0.46 + j * 0.05, 0, 0.186 - j * 0.013, 0.011);
        m.ell(0.16, 0.645, 0, 0.07, 0.04, 0.075, M4).col(4081232).box(0, 0.55, 0.165, 0.02, 0.08, 0.012, 4e-3);
        break;
      // 鎖の胴着
      case "a5":
        T4().col(16250107, 0.15);
        for (const [x, y, z, h, r] of [[0.17, 0.72, 0, 0.09, 14], [0.215, 0.685, 0.03, 0.06, 38], [0.14, 0.7, -0.06, 0.07, 4]]) m.cone(x, y, z, 0.034, 4e-3, h, 4e-3, { mir: true, rot: [0, 0, -r] });
        m.col(14711434, 0.1).cone(0, 0.56, 0.19, 0.03, 4e-3, 0.045, 4e-3);
        break;
      // 塩の結晶の肩
      case "a6":
        T4().col(2897772).cone(0, 0.715, -0.02, 0.115, 0.155, 0.05, 0.012).k(0).col(16769162, 0.8);
        for (const [x, y, z] of [[0.1, 0.56, 0.17], [-0.06, 0.5, 0.2], [0.03, 0.6, 0.15], [-0.13, 0.58, 0.13], [0.17, 0.49, 0.13]]) m.ball(x, y, z, 0.016);
        m.on("cape").ball(0, 0.5, -0.215, 0.02).ball(-0.1, 0.44, -0.22, 0.014).ball(0.1, 0.42, -0.22, 0.014);
        break;
      // 立ち襟と、縫いこんだ星
      case "a7":
        T4().col(4160116).cone(0, 0.54, 0, 0.2, 0.15, 0.12, 0.03, { sc: [1, 1, 0.92] }).ell(0.185, 0.665, 0, 0.1, 0.07, 0.1, M4).k(0).col(14265682, 0.1).torus(0, 0.69, 0, 0.13, 0.028).torus(0.185, 0.63, 0, 0.088, 0.012, M4).torus(0, 0.545, 0.178, 0.056, 0.015, { rot: [82, 0, 0] }).col(10481892, 0.7).ell(0, 0.545, 0.18, 0.044, 0.044, 0.016);
        break;
      // 潜り王の鎧
      case "a9":
        T4().col(5992348).cone(0, 0.54, 0, 0.205, 0.15, 0.125, 0.02, { sc: [1, 1, 0.92] }).ell(0.19, 0.67, 0, 0.11, 0.075, 0.105, { mir: true }).cone(0.225, 0.735, 0, 0.035, 4e-3, 0.06, 4e-3, { mir: true, rot: [0, 0, -30] }).k(0).col(12178687, 0.35).cap(0, 0.64, 0.15, 0, 0.45, 0.19, 0.016).cap(-0.1, 0.6, 0.13, 0.1, 0.6, 0.13, 0.013).torus(0, 0.69, 0, 0.13, 0.024).on("hips").col(5992348).cone(0.1, 0.36, 0, 0.12, 0.08, 0.06, 0.01, { mir: true, sc: [1, 1, 1.2] });
        break;
      // アダマンタイトの鎧
      case "a8":
        T4().col(16765562, 0.45).torus(0, 0.455, -5e-3, 0.285, 0.016).k(6e-3);
        for (let i = 0; i < 4; i++) m.col(i % 2 ? 16757610 : 16773321, 0.35).ell(0.17 + i * 0.034, 0.68 - i * 0.024, -0.02 - i * 0.02, 0.02, 0.075 - i * 8e-3, 0.032, { mir: true, rot: [0, 0, -40 - i * 14] });
        m.on("cape").k(0).col(16769946, 0.9).torus(0, 0.62, -0.2, 0.13, 0.013, { rot: [90, 0, 0] });
        break;
    }
    if (CHARM[v.c]) {
      m.on("hips").k(0).col(4861730).cap(0.15, 0.39, 0.07, 0.175, 0.33, 0.1, 8e-3);
      m.col(CHARM[v.c], v.c === "c10" || v.c === "c4" ? 0.6 : 0.12);
      if (v.c === "c10") m.torus(0.178, 0.3, 0.105, 0.03, 0.01, { rot: [80, 0, 0] }).ball(0.178, 0.3, 0.105, 0.018);
      else if (v.c === "c6") m.cone(0.178, 0.29, 0.105, 0.024, 4e-3, 0.042, 4e-3, { rot: [180, 0, 0] });
      else if (v.c === "c4") m.torus(0.178, 0.3, 0.105, 0.026, 9e-3, { rot: [80, 0, 0] });
      else if (v.c === "c8") m.cap(0.178, 0.315, 0.105, 0.14, 0.27, 0.12, 0.014, 6e-3).cap(0.178, 0.315, 0.105, 0.215, 0.26, 0.11, 0.014, 6e-3);
      else m.ball(0.178, 0.3, 0.105, 0.03);
    }
  }
  function heroPole(m, w, p, x) {
    const X = x - 0.02, top2 = [X, 1.16, 0.24], hook = (c = 14278626) => m.col(c).cap(X, 1.16, 0.24, X, 1.22, 0.3, 0.014, 0.01).cap(X, 1.22, 0.3, X, 1.16, 0.34, 0.012, 0.01);
    m.k(0).col(p).cap(x, 0.1, -0.16, X, 1.16, 0.24, w === "w2" || w === "w5" ? 0.026 : 0.021, w === "w2" ? 0.024 : 0.017);
    switch (w) {
      case "w12":
        m.col(16054271, 0.5).box(X, 1.36, 0.315, 0.05, 0.24, 0.013, 8e-3, { rot: [20, 0, 0] }).cone(X, 1.63, 0.413, 0.048, 3e-3, 0.05, 3e-3, { rot: [20, 0, 0] }).col(15909978, 0.3).box(X, 1.12, 0.225, 0.12, 0.02, 0.026, 8e-3, { rot: [20, 0, 0] }).col(4884200, 0.7).ball(X, 1.13, 0.25, 0.026);
        break;
      case "w2":
        hook(9147809).col(4861730).cap(x - 8e-3, 0.5, -0.01, x - 0.01, 0.62, 0.036, 0.031).ball(X, 1.17, 0.245, 0.034);
        break;
      case "w3":
        m.col(14719582, 0.1).cap(X, 1.12, 0.23, X - 0.05, 1.3, 0.27, 0.014, 8e-3).cap(X, 1.12, 0.23, X + 0.05, 1.3, 0.27, 0.014, 8e-3).cap(X - 0.05, 1.3, 0.27, X - 0.015, 1.38, 0.3, 0.01, 6e-3).cap(X + 0.05, 1.3, 0.27, X + 0.015, 1.38, 0.3, 0.01, 6e-3);
        hook(14719582);
        break;
      case "w4":
        m.col(12579562, 0.35).box(X, 1.27, 0.28, 0.042, 0.16, 0.012, 8e-3, { rot: [20, 0, 0] }).cone(X, 1.455, 0.347, 0.04, 4e-3, 0.045, 4e-3, { rot: [20, 0, 0] }).col(13214282).box(X, 1.12, 0.225, 0.075, 0.016, 0.022, 6e-3, { rot: [20, 0, 0] });
        break;
      case "w5":
        hook(5068899).col(5068899).torus(X, 1.1, 0.218, 0.032, 0.012, { rot: [70, 0, 0] }).torus(X, 1.02, 0.188, 0.032, 0.012, { rot: [70, 0, 0] }).cone(X, 1.24, 0.27, 0.03, 4e-3, 0.07, 4e-3, { rot: [20, 0, 0] }).ball(x, 0.1, -0.16, 0.036);
        break;
      case "w6":
        m.col(11187389).cap(X, 1.2, 0.06, X, 1.16, 0.26, 0.012, 0.034).cap(X, 1.16, 0.26, X, 1.02, 0.48, 0.034, 8e-3).col(4870232).box(X, 1.155, 0.24, 0.036, 0.04, 0.04, 8e-3);
        break;
      case "w7":
        m.col(16777215, 0.3).cone(X, 1.34, 0.31, 0.06, 4e-3, 0.18, 4e-3, { rot: [20, 0, 0] }).cone(X - 0.05, 1.22, 0.26, 0.028, 3e-3, 0.08, 3e-3, { rot: [20, 0, 32] }).cone(X + 0.05, 1.22, 0.26, 0.028, 3e-3, 0.08, 3e-3, { rot: [20, 0, -32] });
        break;
      case "w8":
        m.col(12374271, 0.55).cone(X, 1.35, 0.312, 0.05, 3e-3, 0.2, 3e-3, { rot: [20, 0, 0] }).col(16769162, 0.8).ball(X, 1.17, 0.245, 0.036).cap(X, 1.17, 0.245, X - 0.03, 1.02, 0.06, 0.022, 3e-3).cap(X, 1.17, 0.245, X + 0.05, 1, 0.1, 0.018, 3e-3);
        break;
      case "w9":
        hook(14265682).col(14700602, 0.1).cap(X, 1.1, 0.22, X - 0.07, 0.94, 0.12, 0.02, 8e-3).cap(X, 1.1, 0.22, X + 0.05, 0.9, 0.13, 0.018, 7e-3).col(14265682, 0.1).torus(X, 1.1, 0.218, 0.03, 0.012, { rot: [70, 0, 0] });
        break;
      case "w10":
        m.col(16765562, 0.7).torus(X, 1.27, 0.28, 0.1, 0.018, { rot: [70, 0, 0] }).ball(X, 1.27, 0.28, 0.04);
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * 6.283;
          m.cap(X + Math.cos(a) * 0.115, 1.27 + Math.sin(a) * 0.11, 0.28 + Math.sin(a) * 0.04, X + Math.cos(a) * 0.165, 1.27 + Math.sin(a) * 0.155, 0.28 + Math.sin(a) * 0.055, 0.013, 3e-3);
        }
        break;
      default:
        hook();
    }
    return top2;
  }
  function heroLamp(m, l, L, x, lx, ly, lz) {
    m.k(0).col(3813936).cap(x - 0.02, 1.14, 0.3, lx, ly + 0.13, lz, 8e-3).col(L);
    const post2 = (r, w = 8e-3) => {
      for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.cap(lx + a * r, ly + 0.08, lz + b * r, lx + a * r, ly - 0.08, lz + b * r, w);
    };
    if (l === "l2") m.cone(lx, ly + 0.105, lz, 0.085, 0.03, 0.035, 0.01).ball(lx, ly + 0.145, lz, 0.022).cyl(lx, ly - 0.09, lz, 0.078, 0.022, 0.01).torus(lx, ly, lz, 0.066, 9e-3);
    else if (l === "l3") {
      m.cone(lx, ly + 0.11, lz, 0.06, 0.02, 0.03, 0.01).cyl(lx, ly - 0.095, lz, 0.05, 0.016, 8e-3).col(12579562, 0.4).torus(lx, ly + 0.045, lz, 0.064, 0.012).torus(lx, ly - 0.045, lz, 0.064, 0.012);
    } else if (l === "l4") {
      m.cone(lx, ly + 0.11, lz, 0.1, 0.03, 0.04, 0.01).cyl(lx, ly - 0.09, lz, 0.085, 0.02, 8e-3);
      post2(0.058, 0.014);
      m.col(5068899).torus(lx, ly, lz, 0.078, 0.012);
    } else if (l === "l5") {
      m.cone(lx, ly + 0.12, lz, 0.075, 4e-3, 0.055, 4e-3).cone(lx, ly - 0.12, lz, 0.075, 4e-3, 0.055, 4e-3, { rot: [180, 0, 0] }).col(16769162, 0.8);
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * 6.283;
        m.cap(lx + Math.cos(a) * 0.06, ly, lz + Math.sin(a) * 0.06, lx + Math.cos(a) * 0.125, ly, lz + Math.sin(a) * 0.125, 0.022, 3e-3);
      }
    } else if (l === "l6") {
      m.cone(lx, ly + 0.11, lz, 0.07, 0.025, 0.035, 0.01).cyl(lx, ly - 0.09, lz, 0.066, 0.02, 8e-3).col(16765562, 0.8).torus(lx, ly, lz, 0.115, 0.012, { rot: [90, 0, 0] }).torus(lx, ly, lz, 0.115, 0.012, { rot: [90, 90, 0] });
    } else {
      m.cone(lx, ly + 0.1, lz, 0.075, 0.02, 0.03, 0.01).cyl(lx, ly - 0.085, lz, 0.068, 0.018, 8e-3);
      post2(0.048);
    }
    m.col(l === "l5" ? 16773296 : 16762458, 1).ell(lx, ly - 0.012, lz, l === "l6" ? 0.046 : 0.034, 0.055, l === "l6" ? 0.046 : 0.034);
  }
  function heroGod(m) {
    const GOLD2 = 15909978, WHITE = 16775920, SK4 = 16241580, SUN = 16769946;
    m.bone("hips", [0, 0.34, 0]).bone("torso", [0, 0.4, 0], "hips").bone("head", [0, 0.68, 0], "torso").boneLR("arm", [0.155, 0.62, 0], "torso").boneLR("leg", [0.075, 0.34, 0], "hips").bone("cape", [0, 0.66, -0.08], "torso").bone("hair", [0, 0.92, -0.1], "head").bone("hand", [-0.21, 0.37, 0.03], "armR");
    m.k(0).on("legL").col(WHITE).cap(0.075, 0.33, 0, 0.078, 0.1, 0, 0.062, 0.052, { mir: true }).col(GOLD2, 0.15).k(0.02).ell(0.08, 0.05, 0.025, 0.062, 0.054, 0.088, { mir: true });
    m.on("hips").k(0.02).col(WHITE).cone(0, 0.27, -0.01, 0.25, 0.13, 0.15, 0.02, { sc: [1, 1, 0.86] }).k(0).col(GOLD2, 0.25).cone(0, 0.135, -0.01, 0.262, 0.25, 0.018, 8e-3, { sc: [1, 1, 0.87] }).box(0, 0.27, 0.175, 0.045, 0.14, 0.02, 8e-3, { rot: [-26, 0, 0] });
    m.on("torso").k(0.03).col(WHITE).cone(0, 0.5, 0, 0.165, 0.12, 0.15, 0.05, { sc: [1, 1, 0.84] }).k(0).col(GOLD2, 0.2).cyl(0, 0.405, 0, 0.166, 0.03, 0.01, { sc: [1, 1, 0.86] }).torus(0, 0.675, 0.01, 0.11, 0.03).k(0.01).ell(0.165, 0.655, 0, 0.095, 0.05, 0.09, { mir: true }).col(SUN, 1).k(0).ball(0, 0.56, 0.15, 0.036);
    m.on("armL").col(WHITE).k(0.02).cap(0.15, 0.6, 0, 0.2, 0.45, 0.015, 0.055, 0.078, { mir: true }).k(0).col(GOLD2, 0.2).torus(0.202, 0.44, 0.016, 0.074, 0.013, { mir: true }).col(SK4).ball(0.21, 0.385, 0.03, 0.047, { mir: true });
    m.on("head").col(SK4).k(0.03).ball(0, 0.86, 0, 0.185).ell(0, 0.79, 0.03, 0.14, 0.1, 0.13).k(0.01).ball(0, 0.825, 0.186, 0.022).k(0).col(13072924, 0.35).ell(0.068, 0.85, 0.17, 0.024, 0.041, 0.02, { mir: true }).col(15771780).ell(0.112, 0.806, 0.148, 0.026, 0.017, 0.02, { mir: true });
    m.col(16774102, 0.2).k(0.02).ell(0, 0.92, -0.035, 0.205, 0.165, 0.19).k(0.01);
    for (const [x2, y, z, a, b] of SPIKE) m.cap(x2, y, z, a, b, z * 1.15, 0.062, 0.012);
    m.cap(-0.07, 0.97, 0.14, -0.13, 0.9, 0.2, 0.05, 0.018).cap(0.08, 0.98, 0.14, 0.12, 0.91, 0.2, 0.05, 0.018).on("hair").cap(-0.09, 0.86, -0.17, -0.12, 0.52, -0.24, 0.07, 0.02).cap(0.09, 0.86, -0.17, 0.12, 0.52, -0.24, 0.07, 0.02);
    m.on("head").k(0).col(GOLD2, 0.3).torus(0, 1.03, -0.02, 0.15, 0.014);
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * 6.283 + 0.45, x2 = Math.sin(a) * 0.15, z = Math.cos(a) * 0.15 - 0.02;
      m.col(16757575, 1).ell(x2, 1.085 + (i === 0 ? 0.03 : 0), z, 0.02, 0.05, 0.02);
    }
    m.on("cape").col(GOLD2, 0.5).torus(0, 0.84, -0.3, 0.34, 0.016, { rot: [90, 0, 0] }).torus(0, 0.84, -0.3, 0.27, 8e-3, { rot: [90, 0, 0] });
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * 6.283, c = Math.cos(a), s = Math.sin(a);
      m.col(SUN, 0.9).cap(c * 0.36, 0.84 + s * 0.36, -0.3, c * (i % 2 ? 0.42 : 0.48), 0.84 + s * (i % 2 ? 0.42 : 0.48), -0.3, 0.016, 3e-3);
      if (i % 2) m.col(16762458, 1).ball(c * 0.27, 0.84 + s * 0.27, -0.29, 0.026);
    }
    m.k(0.02).col(WHITE).cone(0, 0.4, -0.16, 0.24, 0.1, 0.25, 0.03, { sc: [1, 1, 0.22] }).k(0).col(GOLD2, 0.25).box(0, 0.16, -0.17, 0.23, 0.014, 0.05, 6e-3);
    const x = -0.215, X = x - 0.02;
    m.on("hand").col(GOLD2, 0.15).cap(x, 0.06, -0.16, X, 1.2, 0.25, 0.022, 0.019).col(WHITE).torus(X, 1.1, 0.218, 0.036, 0.014, { rot: [70, 0, 0] }).col(GOLD2, 0.4).torus(X, 1.36, 0.3, 0.13, 0.017, { rot: [70, 0, 0] }).col(SUN, 1).ball(X, 1.36, 0.3, 0.06);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * 6.283;
      m.cap(X + Math.cos(a) * 0.145, 1.36 + Math.sin(a) * 0.138, 0.3 + Math.sin(a) * 0.05, X + Math.cos(a) * 0.2, 1.36 + Math.sin(a) * 0.19, 0.3 + Math.sin(a) * 0.068, 0.014, 3e-3);
    }
  }
  var SKIN, SKIN2, SKIN3, def, COAT, POLE, LAMP, HERO_LAMP, HERO_LOOK, FIRE3, SPIKE, apart, CHARM, shade;
  var init_human = __esm({
    "js/models/human.js"() {
      init_sdf();
      init_rig();
      SKIN = 15778970;
      SKIN2 = 14262385;
      SKIN3 = 12089936;
      def = (id, o, extra = {}) => model(id, { res: 46, h: 1.1, ...extra }, (m) => human(m, o), (t, s) => humanAnim(t, s, { hold: !!o.item }));
      COAT = { a9: [3095388, 12178687], a1: [15392706, 14239791], a2: [12159578, 7028522], a3: [13098195, 5214086], a4: [10134445, 5923954], a5: [15921396, 14711434], a6: [4016774, 15914104], a7: [5213060, 13214282], a8: [16234890, 16773321] };
      POLE = { w12: 3360110, w13: 15909978, w1: 10122312, w2: 8081968, w3: 13073221, w4: 9426639, w5: 7306118, w6: 8018490, w7: 15986424, w8: 5924536, w9: 8208181, w10: 15909210 };
      LAMP = { l1: 7166533, l2: 13212229, l3: 8374464, l4: 8226706, l5: 5924536, l6: 15775295 };
      HERO_LAMP = [-0.36, 0.93, 0.34];
      HERO_LOOK = {
        hair: ["hr_hane", "hr_mijika", "hr_shippo", "hr_okappa", "hr_osage"],
        hairCol: { hc_sumi: 2761776, hc_kuri: 7226408, hc_mugi: 14200928, hc_akagane: 12079148, hc_gin: 13620188, hc_umi: 3108746 },
        coat: ["ct_gaitou", "ct_uwagi", "ct_manto", "ct_sagyo"],
        coatCol: { cc_soubi: null, cc_kinari: 15392706, cc_ai: 3428492, cc_shu: 14239791, cc_karashi: 14723386, cc_hakka: 9425080, cc_sumire: 9071288, cc_sakura: 15771824, cc_sumi: 3817290 },
        // cc_soubi は装備の外套の色のまま
        hat: ["ht_nashi", "ht_tsuba", "ht_keito", "ht_suifu", "ht_zukin", "ht_hane"],
        scarf: ["nk_nashi", "nk_erimaki", "nk_scarf", "nk_suzu"]
      };
      FIRE3 = 16742958;
      SPIKE = [[-0.13, 1.02, 0.08, -0.2, 1.1], [0.02, 1.06, 0.06, 0.04, 1.18], [0.14, 1, 0.07, 0.24, 1.07], [-0.2, 0.92, -0.02, -0.29, 0.92], [0.2, 0.9, -0.02, 0.29, 0.88], [-0.1, 0.98, -0.17, -0.17, 1.03], [0.1, 0.97, -0.18, 0.17, 1]];
      apart = (col, bg, alt) => Math.abs((col >> 16 & 255) - (bg >> 16 & 255)) + Math.abs((col >> 8 & 255) - (bg >> 8 & 255)) + Math.abs((col & 255) - (bg & 255)) < 90 ? alt : col;
      CHARM = { c1: 15915460, c2: 14239791, c3: 15910986, c4: 9429206, c5: 16777215, c6: 16052192, c7: 16250879, c8: 14700602, c9: 8018490, c10: 16762458, c11: 8368360, c12: 10146426 };
      model("hero", { res: 58, h: 1.15 }, (m, v) => {
        if (v.god) return heroGod(m);
        heroBody(m, v);
        heroGear(m, v);
        if (v.w === null) return;
        const x = -0.215;
        m.on("hand");
        heroPole(m, v.w || "w1", POLE[v.w] || POLE.w1, x);
        heroLamp(m, v.l || "l1", LAMP[v.l] || LAMP.l1, x, HERO_LAMP[0] + 0.13, HERO_LAMP[1], HERO_LAMP[2] + 0.02);
      }, (t, s) => {
        const a = humanAnim(t, s, { hold: true });
        return a;
      });
      def("ume", { skin: 15120783, hair: 15328994, hairStyle: "bun", top: 7031406, robe: 4995676, sleeve: 7031406, hunch: true, brow: 15328994, closed: true, scarf: 14239791, w: 1.02, item: (m) => m.on("hand").k(0).col(8081968).cap(-0.23, 0.02, 0.1, -0.23, 0.62, 0.06, 0.02, 0.026).ball(-0.23, 0.64, 0.06, 0.035) });
      def("kagari", { hair: 11879212, hairStyle: "pony", top: 3103322, bottom: 3354687, shoes: 4008482, poncho: 13227716, trim: 3112820, belt: 5913128, brow: 10106146, h: 1.15, item: (m) => m.on("hand").k(0).col(8208181).cap(-0.22, 0.04, -0.02, -0.23, 1.25, 0.12, 0.02, 0.017).col(14278626).cap(-0.23, 1.25, 0.12, -0.23, 1.31, 0.18, 0.013, 0.01) }, { res: 54 });
      def("ruri", { hair: 4153246, hairStyle: "bob", top: 15787734, robe: 5211816, apron: 8018504, shoes: 5913128, cheek: 15241084, hat: "band", hatCol: 15184447, w: 0.92 });
      def("giyaman", { skin: SKIN2, hair: 4867136, hairStyle: "bald", beard: 4867136, top: 15327439, bottom: 4869461, apron: 7030322, belly: true, brow: 3814448, w: 1.18, hat: "band", hatCol: 13124911 });
      def("ganzo", { skin: SKIN3, hair: 2761504, hairStyle: "short", beard: 2761504, top: 13219738, bottom: 5595243, belt: 9058858, brow: 2038296, w: 1.24, hat: "helmet", hatCol: 14197304, belly: true });
      def("yomi", { skin: 15322548, hair: 13226982, hairStyle: "long", top: 3882867, robe: 3093088, sleeve: 4870028, glasses: true, trim: 15258234, poncho: 4870028, w: 0.98 });
      def("reimei_h", { skin: 14863288, hair: 14274478, hairStyle: "long", beard: 14274478, beardStyle: "long", top: 8007487, robe: 5907254, sleeve: 8007487, cape: 13214282, hat: "crown", hatCol: 15779936, w: 1.1 });
      def("man1", { skin: SKIN2, hair: 4862754, top: 8163162, bottom: 5917242, belt: 4140836 });
      def("man2", { hair: 3090995, hairStyle: "short", top: 10705474, bottom: 4147804, beard: 3090995, beardStyle: "mus", w: 1.1, hat: "cap", hatCol: 5925754 });
      def("woman1", { hair: 8014380, hairStyle: "braid", top: 13209434, robe: 9064266, apron: 15787734, cheek: 15047292, w: 0.95 });
      def("woman2", { skin: SKIN2, hair: 2892848, hairStyle: "long", top: 5212806, robe: 4025204, scarf: 15184447, w: 0.95 });
      def("boy", { hair: 9067052, hairStyle: "messy", top: 6262720, bottom: 7033398, cheek: 15241084, w: 0.88 }, { small: 0.82 });
      def("girl", { hair: 13205564, hairStyle: "pony", top: 14711402, robe: 13656154, cheek: 15241084, w: 0.85 }, { small: 0.8 });
      def("oldman", { skin: 14726542, hair: 14210252, hairStyle: "bald", beard: 15262940, beardStyle: "long", top: 6253400, robe: 5200458, hunch: true, brow: 15262940, closed: true });
      def("oldwoman", { skin: 15120783, hair: 13617864, hairStyle: "bun", top: 9071242, robe: 7033456, apron: 14735044, hunch: true, closed: true });
      def("sailor", { skin: SKIN3, hair: 2761504, top: 15789798, bottom: 3099243, hat: "sailor", hatCol: 16184040, scarf: 3099243, w: 1.12, beard: 3813162 });
      def("merchant", { skin: SKIN2, hair: 3811874, top: 9063034, robe: 7027298, hat: "straw", hatCol: 14267754, beard: 3811874, beardStyle: "mus", belly: true, w: 1.14 });
      def("innkeeper", { hair: 10115636, hairStyle: "bun", top: 15326404, robe: 8032090, apron: 16183524, cheek: 15047292, belly: true, w: 1.12 });
      def("guard", { hair: 3813162, top: 7307151, bottom: 4146772, belt: 5913128, hat: "helmet", hatCol: 9083046, w: 1.12, item: (m) => m.on("hand").k(0).col(8081968).cap(-0.23, 0.02, 0.05, -0.23, 1.35, 0.05, 0.02).col(13621470).cone(-0.23, 1.45, 0.05, 0.05, 4e-3, 0.1, 4e-3) });
      def("miner", { skin: SKIN3, hair: 2761504, top: 12101768, bottom: 5919560, hat: "helmet", hatCol: 13208116, beard: 3813162, w: 1.14, item: (m) => m.on("hand").k(0).col(8081968).cap(-0.23, 0.1, -0.05, -0.24, 0.92, 0.12, 0.022).col(10134958).cap(-0.24, 0.98, -0.06, -0.24, 0.88, 0.32, 0.03, 0.01) });
      def("glassworker", { skin: SKIN2, hair: 3090995, hairStyle: "short", top: 15722198, bottom: 4871524, apron: 8015928, hat: "band", hatCol: 4165530, w: 1.08, item: (m) => m.on("hand").k(0).col(9080726).cap(-0.23, 0.2, 0, -0.24, 1, 0.22, 0.014).col(16751178, 0.8).ball(-0.24, 1.05, 0.25, 0.06) });
      def("astronomer", { skin: 15322548, hair: 7305882, hairStyle: "short", top: 4147836, robe: 3488872, hat: "pointed", hatCol: 4147836, glasses: true, beard: 13620966 });
      shade = { skin: 2766160, hair: 2107970, top: 3095644, bottom: 2503248, shoes: 1844280, robe: 2766420, eye: 12576511, nose: 0 };
      def("shade", { ...shade, hairStyle: "long" });
      def("shadechild", { ...shade, hairStyle: "bob", w: 0.85 }, { small: 0.8 });
      model("cat", { res: 40, h: 0.5 }, (m) => {
        m.bone("body", [0, 0.2, 0]).bone("head", [0, 0.3, 0.16], "body").bone("tail", [0, 0.24, -0.2], "body").boneLR("fore", [0.06, 0.2, 0.12], "body").boneLR("hind", [0.06, 0.2, -0.12], "body");
        m.on("body").col(2499118).k(0.05).cap(0, 0.22, 0.1, 0, 0.22, -0.14, 0.1, 0.11);
        m.on("head").ball(0, 0.33, 0.2, 0.115).k(0.01).cone(0.07, 0.44, 0.19, 0.045, 4e-3, 0.05, 4e-3, { mir: true, rot: [0, 0, -12] }).k(0).col(16766042, 0.8).ell(0.045, 0.345, 0.305, 0.02, 0.028, 0.014, { mir: true }).col(14711434).ball(0, 0.315, 0.318, 0.013);
        m.col(2499118).k(0.03).on("tail").cap(0, 0.24, -0.22, 0.02, 0.46, -0.34, 0.035, 0.028).cap(0.02, 0.46, -0.34, 0.06, 0.55, -0.28, 0.028, 0.02);
        m.on("foreL").cap(0.06, 0.2, 0.12, 0.06, 0.04, 0.13, 0.04, 0.034, { mir: true }).on("hindL").cap(0.065, 0.2, -0.13, 0.065, 0.04, -0.12, 0.048, 0.036, { mir: true });
        m.on("body").k(0).col(14239791).torus(0, 0.265, 0.14, 0.082, 0.018, { rot: [62, 0, 0] }).col(15910986, 0.2).ball(0, 0.2, 0.215, 0.025);
      }, (t, s) => {
        const p = s.phase * 6.283, w = s.move, k = Math.sin(p) * 0.7 * w;
        return { body: { p: [0, Math.abs(Math.cos(p)) * 0.02 * w, 0] }, head: { r: [Math.sin(t * 0.9) * 0.06, Math.sin(t * 0.5) * 0.25 * (1 - w), 0] }, tail: { r: [Math.sin(t * 1.3) * 0.12, 0, Math.sin(t * 1.9) * 0.35] }, foreL: { r: [k, 0, 0] }, foreR: { r: [-k, 0, 0] }, hindL: { r: [-k, 0, 0] }, hindR: { r: [k, 0, 0] } };
      });
      model("gull", { res: 34, h: 0.45 }, (m) => {
        m.bone("body", [0, 0.16, 0]).bone("head", [0, 0.28, 0.1], "body").boneLR("wing", [0.1, 0.22, 0], "body");
        m.on("body").col(16052972).k(0.04).ell(0, 0.18, 0, 0.11, 0.1, 0.17).on("head").ball(0, 0.31, 0.13, 0.08).k(0).col(15771196).cone(0, 0.3, 0.24, 0.025, 4e-3, 0.045, 3e-3, { rot: [90, 0, 0] }).col(1840674).ball(0.04, 0.335, 0.195, 0.014, { mir: true });
        m.on("wingL").col(10465469).k(0.02).ell(0.11, 0.2, -0.03, 0.03, 0.07, 0.16, { mir: true }).col(2896960).cone(0, 0.17, -0.2, 0.05, 0.01, 0.05, 0.01, { rot: [-90, 0, 0], b: "body" });
        m.on("root").k(0).col(15771196).cap(0.04, 0.1, 0, 0.04, 0.01, 0.01, 0.012, { mir: true });
      }, (t, s) => ({ body: { r: [Math.sin(t * 1.1) * 0.04, 0, 0] }, head: { r: [Math.max(0, Math.sin(t * 0.8) - 0.6) * 1.4, Math.sin(t * 0.6) * 0.5, 0] }, wingL: { r: [0, 0, s.move * Math.sin(t * 18) * 1.1] }, wingR: { r: [0, 0, -s.move * Math.sin(t * 18) * 1.1] } }));
      model("gullfly", { res: 44, h: 0.3 }, (m) => {
        m.bone("body", [0, 0.2, 0]).boneLR("w1", [0.05, 0.22, 0], "body").boneLR("w2", [0.36, 0.26, 0], "w1");
        m.on("body").col(16184558).k(0.03).ell(0, 0.2, 0, 0.075, 0.07, 0.2).ball(0, 0.235, 0.19, 0.062).k(0).col(15771196).cone(0, 0.225, 0.285, 0.02, 4e-3, 0.04, 3e-3, { rot: [90, 0, 0] }).col(16184558).k(0.02).ell(0, 0.2, -0.23, 0.06, 0.014, 0.09);
        m.on("w1L").col(13030106).k(0.03).ell(0.2, 0.24, 0.01, 0.18, 0.016, 0.085, { mir: true, rot: [0, 0, 8] });
        m.on("w2L").col(11451848).k(0.03).ell(0.5, 0.255, -0.03, 0.19, 0.013, 0.06, { mir: true, rot: [0, 14, -4] }).k(0).col(3817292).ell(0.66, 0.245, -0.075, 0.055, 0.011, 0.03, { mir: true, rot: [0, 24, -4] });
      }, (t, s) => {
        const w = Math.sin(t * 5.2 + (s.phase || 0)), g = Math.max(0, Math.sin(t * 0.55 + (s.phase || 0) * 2)), a = w * 0.52 * g + 0.16;
        return { body: { p: [0, -w * 0.03 * g, 0] }, w1L: { r: [0, 0, a] }, w1R: { r: [0, 0, -a] }, w2L: { r: [0, 0, a * 0.55 - 0.2] }, w2R: { r: [0, 0, -a * 0.55 + 0.2] } };
      });
    }
  });

  // js/models/monsters1.js
  var monsters1_exports = {};
  function kagebo(m, o) {
    m.bone("body", [0, 0.06, 0]).bone("face", [0, 0.285, 0]).bone("eyeL", [0.088, 0.285, 0.24], "face").bone("eyeR", [-0.088, 0.285, 0.24], "face").bone("mouth", [0, 0.185, 0.25], "face").bone("hat", [0, 0.4, 0]).bone("t1", [0.02, 0.8, -0.02], "hat").bone("t2", [0.18, 0.97, 0], "t1").bone("t3", [0.34, 0.88, 0.03], "t2").boneLR("foot", [0.09, 0.1, 0.02]);
    m.on("body").k(0.05).col(o.body2).ell(0, 0.185, 0, 0.235, 0.1, 0.21).col(o.body).ell(0, 0.27, 0, 0.23, 0.17, 0.21);
    for (let i = 0; i < 9; i++) {
      const a = i * TAU2 / 9 + 0.35;
      m.k(0.035).col(o.body2).cap(S3(a) * 0.17, 0.15, C3(a) * 0.15, S3(a) * 0.235, 0.075 + i % 2 * 0.025, C3(a) * 0.215, 0.05, 0.012);
    }
    m.on("footL").k(0.02).col(o.foot).cap(0.085, 0.12, 0.01, 0.095, 0.05, 0.03, 0.045, 0.042, { mir: true }).ell(0.1, 0.042, 0.075, 0.068, 0.042, 0.095, { mir: true });
    m.k(0).on("eyeL").col(o.eye, o.eg).ell(0.088, 0.285, 0.245, 0.046, 0.062, 0.02).on("eyeR").ell(-0.088, 0.288, 0.245, 0.041, 0.055, 0.02);
    m.on("mouth").k(6e-3).cap(0, 0.162, 0.268, 0.055, 0.177, 0.26, 0.0165, 0.0155, { mir: true }).cap(0.055, 0.177, 0.26, 0.108, 0.214, 0.236, 0.0155, 85e-4, { mir: true });
    const y = (q) => 0.382 + C3(q * 2) * 0.017 + S3(q * 3 + 0.6) * 0.011 + C3(q) * 0.014;
    m.on("hat").k(0.03).col(o.hat[0]).cone(0, 0.437, 0, 0.45, 0.2, 0.064, 0.022, { rot: [-2, 0, 0] });
    for (let i = 0; i < 16; i++) {
      const a = i * TAU2 / 16, b = a + TAU2 / 16;
      m.k(0.022).col(o.hem).cap(S3(a) * 0.447, y(a), C3(a) * 0.444, S3(b) * 0.447, y(b), C3(b) * 0.444, 0.0235);
    }
    m.k(0.05).col(o.hat[1]).cone(0, 0.59, -5e-3, 0.255, 0.145, 0.14, 0.03).k(0.03).col(o.hat[2]).cap(0, 0.68, -0.01, 0.025, 0.82, -0.02, 0.148, 0.112);
    m.on("t1").col(o.hat[3]).cap(0.025, 0.82, -0.02, 0.18, 0.97, 0, 0.112, 0.078).on("t2").col(o.hat[4]).cap(0.18, 0.97, 0, 0.34, 0.89, 0.03, 0.078, 0.052).on("t3").cap(0.34, 0.89, 0.03, 0.395, 0.74, 0.05, 0.052, 0.02);
    m.k(0).col(o.tip, 0.9).ball(0.405, 0.68, 0.055, 0.062);
    m.on("hat").col(o.town).cyl(0, 0.5, 0, 0.32, 0.035, { paint: true });
    for (const [a, w, h, k] of [[22, 0.062, 0.034, 1], [-24, 0.027, 0.08, 2], [-66, 0.06, 0.026, 1], [78, 0.05, 0.05, 1], [128, 0.064, 0.03, 1], [184, 0.027, 0.076, 2], [236, 0.06, 0.036, 1]]) {
      const sx = S3(a * D3), sz = C3(a * D3), x = sx * 0.2, z = sz * 0.2, r = { rot: [0, a, 0], paint: true }, l = { ...r, c: o.win, g: 0.9 }, top2 = 0.52 + h * 2;
      if (k === 1) m.box(x, 0.51 + h, z, w, h + 0.01, 0.08, 3e-3, r).box(x, top2, z, w * 0.92, w * 0.92, 0.08, 3e-3, { ...r, rot: [0, a, 45] }).box(x, 0.524 + h, z, 0.0165, 0.02, 0.09, 2e-3, l);
      else m.cone(x, 0.51 + h, z, w * 1.35, w * 0.8, h + 0.012, 3e-3, { ...r, sc: [1, 1, 3] }).box(sx * 0.17, top2 + 0.034, sz * 0.17, w * 1.5, 9e-3, 0.06, 2e-3, r).box(sx * 0.165, top2 + 0.014, sz * 0.165, 0.024, 0.017, 0.06, 2e-3, l);
    }
    for (const [a, y2, r] of [[4, 0.745, 0.021], [52, 0.775, 0.017], [-44, 0.785, 0.018], [100, 0.745, 0.019], [-100, 0.75, 0.021], [150, 0.77, 0.017], [212, 0.74, 0.02]]) {
      const u = (y2 - 0.68) / 0.14, R2 = 0.148 - u * 0.036;
      m.ball(u * 0.025 + S3(a * D3) * R2, y2, -0.01 - u * 0.01 + C3(a * D3) * R2, r, { paint: true, c: 16771496, g: 1 });
    }
  }
  function okami(m, o) {
    m.bone("body", [0, 0.5, 0]).bone("neck", [0, 0.6, 0.16], "body").bone("head", [0, 0.8, 0.32], "neck").bone("jaw", [0, 0.752, 0.43], "head").bone("eye", [0, 0.884, 0.5], "head").boneLR("ear", [0.085, 0.93, 0.3], "head").boneLR("leg", [0.13, 0.46, 0.14], "body").boneLR("paw", [0.145, 0.24, 0.1], "leg").bone("m1", [0, 0.5, -0.12], "body").bone("m2", [-0.06, 0.52, -0.4], "m1").bone("m3", [-0.26, 0.66, -0.66], "m2").bone("m4", [-0.5, 0.92, -0.72], "m3");
    const [c1, c2, c3, c4, c5] = o.fur;
    m.on("body").k(0.07).col(c1).ell(0, 0.52, 0.06, 0.2, 0.21, 0.22).col(c2).ell(0, 0.44, 0.16, 0.14, 0.16, 0.13);
    m.on("legL").k(0.03).col(c1).cap(0.125, 0.46, 0.12, 0.15, 0.25, 0.1, 0.085, 0.055, { mir: true }).on("pawL").cap(0.15, 0.25, 0.1, 0.15, 0.07, 0.14, 0.05, 0.042, { mir: true }).col(c2).ell(0.152, 0.045, 0.19, 0.062, 0.045, 0.085, { mir: true });
    m.k(0).col(o.claw);
    for (const x of [-0.032, 0, 0.032]) m.cap(0.152 + x, 0.035, 0.255, 0.152 + x * 1.15, 0.015, 0.29, 0.015, 6e-3, { mir: true });
    m.on("neck").k(0.05).col(c1).cap(0, 0.58, 0.1, 0, 0.79, 0.28, 0.17, 0.13).k(0.02);
    ring2(11, (s, c, i) => {
      const r = 0.15, y = 0.7 + c * 0.11, z = 0.22 - c * 0.07;
      m.col(i % 2 ? c2 : c1).cap(s * r * 0.8, y, z, s * (r + 0.1), y + c * 0.07 - 0.02, z - 0.15, 0.06, 0.012);
    });
    m.col(c2).cap(0, 0.62, 0.26, 0, 0.5, 0.34, 0.07, 0.015).cap(0.06, 0.64, 0.26, 0.075, 0.54, 0.32, 0.055, 0.012, { mir: true });
    const F = frame(m, [0, 0.8, 0.3], [0, 0, 0], 1.16), H = (x, y, z) => [x, y - 0.8, z - 0.3], hc = (...a) => F.cap(...H(a[0], a[1], a[2]), ...H(a[3], a[4], a[5]), ...a.slice(6)), he = (x, y, z, ...g) => F.ell(...H(x, y, z), ...g);
    m.on("head").k(0.03).col(c1);
    he(0, 0.85, 0.35, 0.128, 0.108, 0.135);
    m.col(c2);
    hc(0, 0.815, 0.44, 0, 0.79, 0.65, 0.068, 0.04);
    m.k(0.015);
    hc(0.09, 0.815, 0.36, 0.19, 0.75, 0.25, 0.055, 0.01, { mir: true });
    hc(0.08, 0.77, 0.36, 0.15, 0.68, 0.28, 0.045, 0.01, { mir: true });
    m.col(c1).k(0.01);
    hc(0, 0.875, 0.46, 0, 0.845, 0.6, 0.035, 0.022);
    m.k(0).col(1512479);
    he(0, 0.818, 0.685, 0.03, 0.024, 0.022);
    m.on("head").k(0).col(8004662);
    he(0, 0.752, 0.53, 0.045, 0.026, 0.13, { paint: true });
    const J = frame(m, [0, 0.752, 0.43], [27, 0, 0], 1.16);
    J.on("jaw").k(0.012).col(c2).cap(0.024, -6e-3, -0.01, 0.012, -0.012, 0.19, 0.036, 0.024, { mir: true }).k(0).col(8004662).ell(0, 0.018, 0.1, 0.034, 0.02, 0.1, { paint: true });
    m.k(4e-3).col(15656660).on("head");
    F.cone(...H(0.029, 0.741, 0.63), 3e-3, 0.0135, 0.028, 2e-3, { mir: true }).cone(...H(0.038, 0.752, 0.56), 3e-3, 0.011, 0.019, 2e-3, { mir: true });
    J.on("jaw").cone(0.022, 0.03, 0.185, 0.0125, 3e-3, 0.024, 2e-3, { mir: true });
    F.on("earL").k(0.02).col(c1).cone(...H(0.088, 1, 0.29), 0.055, 6e-3, 0.085, 5e-3, { mir: true, rot: [-6, 0, -14], sc: [1, 1, 0.62] }).k(0).col(o.inner).cone(...H(0.09, 0.99, 0.318), 0.03, 5e-3, 0.06, 3e-3, { mir: true, rot: [-6, 0, -14], paint: true });
    F.on("head").k(0).col(1512479).ell(...H(0.07, 0.87, 0.455), 0.052, 0.034, 0.04, { mir: true, paint: true, rot: [0, 0, 22] }).on("eye").col(o.eye, 1).ell(...H(0.07, 0.872, 0.488), 0.035, 0.017, 0.014, { mir: true, rot: [0, 25, 24] });
    m.on("head").k(0).col(o.scar);
    hc(0.1, 0.915, 0.41, 0.074, 0.85, 0.46, 0.017, 0.015, { paint: true });
    hc(0.074, 0.85, 0.46, 0.066, 0.785, 0.47, 0.015, 0.012, { paint: true });
    const wisp = (b, c, g, ...pts) => {
      m.on(b).col(c, g);
      line(m, pts);
    };
    m.on("m1").k(0.09).col(c1).ell(0, 0.52, -0.14, 0.2, 0.19, 0.18).col(c2).ell(-0.02, 0.5, -0.32, 0.19, 0.18, 0.16).on("m2").col(c3, 0.02).ball(-0.08, 0.54, -0.47, 0.165).ell(0.06, 0.44, -0.42, 0.11, 0.1, 0.1).k(0.05);
    wisp("m3", c4, 0.05, [-0.12, 0.58, -0.52, 0.15], [-0.3, 0.7, -0.66, 0.12], [-0.44, 0.86, -0.7, 0.088]);
    wisp("m4", c5, 0.08, [-0.44, 0.86, -0.7, 0.088], [-0.53, 1.03, -0.65, 0.058], [-0.5, 1.18, -0.57, 0.03], [-0.41, 1.24, -0.52, 8e-3]);
    m.k(0.03);
    wisp("m1", c2, 0, [0, 0.64, -0.18, 0.08], [0.02, 0.79, -0.3, 0.045], [0, 0.84, -0.44, 0.01]);
    wisp("m2", c3, 0.03, [0.04, 0.6, -0.4, 0.08], [0.13, 0.8, -0.5, 0.045], [0.13, 0.9, -0.64, 0.01]);
    wisp("m3", c4, 0.06, [-0.18, 0.7, -0.58, 0.08], [-0.12, 0.93, -0.64, 0.04], [-0.17, 1.04, -0.74, 9e-3]);
    wisp("m3", c5, 0.08, [-0.32, 0.66, -0.68, 0.07], [-0.52, 0.62, -0.78, 0.035], [-0.64, 0.7, -0.82, 8e-3]);
    m.k(0.045);
    wisp("m1", c3, 0.02, [0.1, 0.42, -0.2, 0.078], [0.17, 0.22, -0.28, 0.045], [0.25, 0.1, -0.42, 9e-3]);
    wisp("m1", c3, 0.02, [-0.12, 0.42, -0.22, 0.08], [-0.17, 0.2, -0.26, 0.045], [-0.28, 0.07, -0.36, 9e-3]);
    wisp("m2", c4, 0.05, [0, 0.42, -0.38, 0.08], [0.04, 0.2, -0.46, 0.045], [0.13, 0.08, -0.6, 9e-3]);
    wisp("m2", c4, 0.05, [-0.16, 0.5, -0.46, 0.075], [-0.26, 0.32, -0.54, 0.045], [-0.4, 0.2, -0.62, 9e-3]);
    wisp("m3", c5, 0.08, [-0.24, 0.62, -0.66, 0.065], [-0.23, 0.43, -0.78, 0.036], [-0.34, 0.3, -0.9, 8e-3]);
    m.k(0);
    wisp("m4", c5, 0.1, [-0.63, 0.92, -0.74, 8e-3], [-0.68, 1, -0.72, 0.026], [-0.67, 1.1, -0.68, 8e-3]);
    wisp("m4", c5, 0.1, [-0.31, 1.12, -0.55, 8e-3], [-0.33, 1.18, -0.54, 0.02], [-0.3, 1.26, -0.5, 7e-3]);
    if (o.ice) {
      m.k(0).col(14677759, 0.2);
      for (const [b, x, y, z, l, rx, rz] of [["neck", 0, 0.93, 0.1, 0.13, -34, 0], ["neck", 0.11, 0.84, 0.04, 0.1, -38, -24], ["neck", -0.11, 0.85, 0.04, 0.11, -38, 24], ["body", 0.04, 0.8, -0.06, 0.12, -30, -8], ["m1", -0.06, 0.77, -0.22, 0.1, -34, 10], ["m1", 0.09, 0.7, -0.26, 0.08, -36, -22], ["m2", -0.08, 0.76, -0.44, 0.09, -40, 12]]) m.on(b).cone(x, y, z, 0.034, 3e-3, l, 2e-3, { rot: [rx, 0, rz] });
      m.on("head").cone(0, 0.98, 0.4, 0.02, 2e-3, 0.05, 2e-3, { rot: [20, 0, 0] });
    }
  }
  function kurage(m, o) {
    m.bone("bell", [0, 0.62, 0]).bone("tong", [0, 0.6, 0], "bell").boneLR("eye", [0.105, 0.655, 0.3], "bell").bone("top", [0, 0.92, 0], "bell");
    const at = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
    at.forEach(([x, z], i) => m.bone("t" + i, [x * 0.15, 0.53, z * 0.15], "bell").bone("u" + i, [x * 0.17, 0.3, z * 0.17], "t" + i));
    m.on("bell").k(0.05).col(o.lead, 0.08).cone(0, 0.625, 0, 0.325, 0.305, 0.075, 0.03).cone(0, 0.745, 0, 0.305, 0.215, 0.065, 0.03).cone(0, 0.83, 0, 0.215, 0.09, 0.045, 0.02);
    const n = o.pan.length * 2;
    ring2(n, (s, c, i, a) => {
      m.k(0).col(o.pan[i % o.pan.length], o.pg).ell(s * 0.29, 0.665, c * 0.29, PI2 * 0.31 / n * 0.84, 0.125, 0.11, { paint: true, rot: [0, a / D3, 0] }).ell(s * 0.2, 0.8, c * 0.2, PI2 * 0.2 / n * 0.84, 0.085, 0.13, { paint: true, rot: [0, a / D3, 0] });
    });
    m.k(0).col(16777215, 0.35).cap(-0.2, 0.74, 0.19, -0.12, 0.815, 0.15, 0.02, 0.013, { paint: true }).ball(-0.235, 0.69, 0.19, 0.015, { paint: true });
    m.k(0.012).col(o.rim, 0.12).torus(0, 0.548, 0, 0.318, 0.026);
    ring2(n, (s, c) => m.ell(s * 0.315, 0.52, c * 0.315, 0.056, 0.042, 0.03, { rot: [0, Math.atan2(s, c) / D3, 0] }), 0.5);
    m.k(0).on("eyeL").col(o.eye, o.eg || 0).ell(0.105, 0.66, 0.335, 0.042, 0.056, 0.02, { mir: true }).col(16777215, 0.9).ball(0.118, 0.682, 0.354, 0.0155, { mir: true });
    m.on("top").k(0.012).col(o.gold, 0.1).cyl(0, 0.885, 0, 0.055, 0.02, 8e-3).ball(0, 0.925, 0, 0.036);
    if (o.star) for (let i = 0; i < 5; i++) {
      const a = i * TAU2 / 5;
      m.cap(0, 1.02, 0, S3(a) * 0.1, 1.02 + C3(a) * 0.1, 0, 0.032, 7e-3);
    }
    else m.torus(0, 0.985, 0, 0.052, 0.016, { rot: [90, 0, 0] });
    m.on("tong").k(0.01).col(o.gold).cap(0, 0.57, 0, 0, 0.43, 0, 0.016).k(0).col(o.core, 1).ball(0, 0.39, 0, 0.06);
    if (!o.curtain) at.forEach(([x, z], i) => {
      for (const [dx, dz, k] of [[0.2, 0.075, 0], [0.075, 0.2, 1]]) {
        const X = x * dx, Z = z * dz, cc = o.bead;
        m.on("t" + i).k(4e-3).col(o.gold).cap(X, 0.55, Z, X * 1.06, 0.3, Z * 1.06, 0.0125).on("u" + i).cap(X * 1.06, 0.3, Z * 1.06, X * 1.1, 0.06, Z * 1.1, 0.0125);
        m.k(0);
        [[0.47, 0.032], [0.395, 0.038], [0.325, 0.03]].forEach(([y, r], j) => m.on("t" + i).col(cc[(i + j + k) % cc.length], 0.2).ball(X * 1.03, y, Z * 1.03, r));
        [[0.245, 0.034], [0.175, 0.026], [0.115, 0.03], [0.055, 0.018]].forEach(([y, r], j) => m.on("u" + i).col(cc[(i + j + k + 1) % cc.length], 0.2).ball(X * 1.08, y, Z * 1.08, r));
      }
    });
    else at.forEach(([x, z], i) => {
      const a0 = Math.atan2(x, z);
      m.k(0.014);
      for (let j = 0; j < 5; j++) {
        const a = a0 + (j / 4 - 0.5) * 1.02, r = 0.245 + j % 2 * 0.05, l = 0.02 + (j * 3 + i * 2) % 4 * 0.05, P5 = (y) => [S3(a) * r * (1 + (0.56 - y) * 0.25), y, C3(a) * r * (1 + (0.56 - y) * 0.25)];
        [[0.56, 0.36, 0.046, 0.04], [0.36, 0.2, 0.04, 0.034], [0.2, l, 0.034, 0.01]].forEach(([y0, y1, r0, r1], k) => m.on((k < 1 ? "t" : "u") + i).col(o.cur[k], 0.14 + k * 0.05).cap(...P5(y0), ...P5(y1), r0, r1));
      }
    });
  }
  var S3, C3, A2, PI2, D3, max, min, f01, read, cyc, now, hold, quake, rmat, frame, ring2, line, KAGE, kageAnim, okamiAnim, kurageAnim, GOLD;
  var init_monsters1 = __esm({
    "js/models/monsters1.js"() {
      init_sdf();
      init_math();
      S3 = Math.sin;
      C3 = Math.cos;
      A2 = Math.abs;
      PI2 = Math.PI;
      D3 = PI2 / 180;
      max = Math.max;
      min = Math.min;
      f01 = (x, p, q) => clamp((x - p) / (q - p), 0, 1);
      read = (s) => {
        const a = s.atk || 0, k = smooth(s.cast || 0), q = {
          w: a <= 0 ? 0 : a < 0.35 ? smooth(a / 0.3) : 1 - smooth(f01(a, 0.35, 0.46)),
          h: a <= 0.35 ? 0 : a < 0.5 ? 1 - (1 - f01(a, 0.35, 0.5)) ** 2 : 1 - smooth(f01(a, 0.58, 1)),
          j: S3(PI2 * f01(a, 0.35, 0.58)),
          c: max(smooth(s.charge || 0), k * 0.62),
          g: smooth(s.guard || 0),
          u: s.hurt || 0,
          z: s.stagger || 0,
          d: smooth(s.die || 0),
          k,
          m: s.move || 0,
          p: (s.phase || 0) * TAU2,
          sl: s.sleep || 0
        };
        q.i = 1 - max(q.c, q.g, q.d, q.z, q.w, q.h, q.u, q.k);
        return q;
      };
      cyc = (t, e, o) => ((t + o) % e + e) % e;
      now = (t, every, len, off = 0) => {
        const x = cyc(t, every, off);
        return x < len ? S3(PI2 * x / len) : 0;
      };
      hold = (t, every, len, off = 0) => {
        const x = cyc(t, every, off);
        return smooth(x / 0.3) * smooth((len - x) / 0.3);
      };
      quake = (t, a = 0.012) => S3(t * 46) * a;
      rmat = ([x, y, z]) => {
        const cx = C3(x * D3), sx = S3(x * D3), cy = C3(y * D3), sy = S3(y * D3), cz = C3(z * D3), sz = S3(z * D3);
        return [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, cx * sz, cx * cz, -sx, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx];
      };
      frame = (m, o, r, z = 1) => {
        const R2 = rmat(r), P5 = (a, b, c) => [0, 1, 2].map((i) => o[i] + (R2[i * 3] * a + R2[i * 3 + 1] * b + R2[i * 3 + 2] * c) * z), L = (g) => g.map((v) => typeof v === "number" ? v * z : v);
        const flat4 = !(r[0] || r[1] || r[2]), O = (q) => {
          if (flat4 || !q.rot) return flat4 ? q : { ...q, rot: r };
          const B2 = rmat(q.rot), M4 = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
            const a = (i / 3 | 0) * 3, b = i % 3;
            return R2[a] * B2[b] + R2[a + 1] * B2[b + 3] + R2[a + 2] * B2[b + 6];
          });
          return { ...q, rot: [Math.asin(clamp(-M4[5], -1, 1)) / D3, Math.atan2(M4[2], M4[8]) / D3, Math.atan2(M4[3], M4[4]) / D3] };
        };
        const F = { P: P5, col: (...a) => (m.col(...a), F), on: (b) => (m.on(b), F), k: (v) => (m.k(v), F), ball: (x, y, c, ...g) => (m.ball(...P5(x, y, c), ...L(g)), F), cap: (a, b, c, d, e, f, ...g) => (m.cap(...P5(a, b, c), ...P5(d, e, f), ...L(g)), F) };
        for (const n of ["ell", "box", "cyl", "cone", "torus"]) F[n] = (x, y, c, ...g) => {
          const q = typeof g[g.length - 1] === "number" ? {} : g.pop();
          m[n](...P5(x, y, c), ...L(g), O(q));
          return F;
        };
        return F;
      };
      ring2 = (n, fn, off = 0) => {
        for (let i = 0; i < n; i++) {
          const a = (i + off) * TAU2 / n;
          fn(S3(a), C3(a), i, a);
        }
      };
      line = (m, pts, o) => {
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], b = pts[i];
          m.cap(a[0], a[1], a[2], b[0], b[1], b[2], a[3], b[3], o);
        }
        return m;
      };
      KAGE = { body: 2038328, body2: 3419234, foot: 5918100, eye: 9107410, eg: 0.8, hem: 5984166, town: 2432581, win: 16767370, hat: [4537222, 8016538, 12083084, 15039086, 16162908], tip: 16751178 };
      kageAnim = (T4, s, sp = 1) => {
        const t = T4 * sp, q = read(s), br = S3(t * 2.3), still2 = 1 - Math.max(q.c, q.g, q.d, q.z, q.w, q.h), look = (S3(t * 0.6) + S3(t * 0.37 + 1) * 0.6) * 0.62;
        const slip = hold(t, 9.5, 2, 3) * still2, pop = now(t, 9.5, 0.45, 1.1) * still2, step = (n) => now(t, 3.1, 0.36, n) * still2, wk = S3(q.p) * q.m;
        const st = clamp(1 + q.c * 0.82 - q.w * 0.3 + q.j * 0.3 - q.g * 0.52 - q.d * 0.92 - q.z * 0.1 - slip * 0.1 + pop * 0.12 + br * 0.028, 0.05, 3), up = (st - 1) * 0.34;
        const wd = 1 + q.w * 0.16 - q.j * 0.12 - q.c * 0.2 + q.d * 0.35 - br * 0.014 + slip * 0.05, grin = Math.max(q.c, q.h);
        const shut = (o) => clamp(1 - now(t, 4.3, 0.2, o) * 1.1 - q.sl * 0.93 - q.z * 0.45 - q.u * 0.75 - q.d * 1.2 - q.g * 1.1, 0.015, 1) * (1 + q.c * 0.35), eye = (o) => ({ s: [1 + q.c * 0.3 + q.u * 0.35 - q.d * 0.8 - q.g * 0.9, shut(o), 1] });
        return {
          root: { p: [q.c * S3(T4 * 46) * 0.012 + S3(t * 3.4) * 0.04 * q.z, q.j * 0.22 + pop * 0.05 + A2(C3(q.p)) * 0.03 * q.m, -0.13 * q.w + 0.6 * q.h - 0.13 * q.u], r: [-0.2 * q.w + 0.2 * q.h - 0.28 * q.u + 0.06 * q.m - 0.08 * q.c, look * 0.12 * still2 * (1 - q.m), S3(t * 3.4) * 0.13 * q.z + S3(t * 1.15) * 0.055 * still2] },
          body: { s: [wd, st, wd] },
          face: { p: [0, up * (0.92 + q.c * 0.1), 0], r: [slip * 0.12 - q.w * 0.1, look * 0.42 * (1 - q.m) * (1 - q.c), 0], s: [wd, 1, wd] },
          eyeL: eye(0),
          eyeR: eye(0.07),
          mouth: { p: [0, -0.02 * q.c, -0.14 * (1 - min(1, grin * 5))], s: grin * (1 + q.c * 0.25) + 0.01 },
          hat: { p: [q.z * 0.04, up - slip * 0.03 + pop * 0.05 + q.u * 0.1 - q.g * 0.1 + q.d * 0.02, q.h * 0.04], r: [slip * 0.16 - q.w * 0.2 + q.h * 0.28 - q.u * 0.3 + q.d * 0.16 - pop * 0.12, look * 0.1 * still2 + q.c * S3(t * 1.3) * 0.1, br * 0.02 + q.z * 0.22 - q.d * 0.22 + wk * 0.05 - S3(t * 1.15 - 0.5) * 0.04 * still2] },
          t1: { r: [q.w * -0.3 + q.h * 0.5, 0, S3(t * 1.15 - 1) * 0.07 + q.c * 0.4 - q.d * 0.2 + q.g * 0.1 - pop * 0.15] },
          t2: { r: [q.h * 0.5 - q.w * 0.3, 0, S3(t * 1.15 - 1.6) * 0.16 + q.c * 0.6 - q.u * 0.3 + wk * 0.1 - pop * 0.3] },
          t3: { r: [q.h * 0.5 + S3(t * 1.1) * 0.15, 0, S3(t * 1.15 - 2.2) * 0.3 + q.c * (0.5 + S3(T4 * 9) * 0.12) + q.u * 0.5 + wk * 0.2 - S3(T4 * 6) * 0.2 * q.z + pop * 0.5], s: 1 + q.k * 0.5 + q.c * 0.25 },
          footL: { p: [q.d * 0.05, step(0) * 0.035 - q.d * 0.05, 0], r: [step(0) * -0.5 - S3(q.p) * 0.8 * q.m + q.j * 0.8, 0, 0] },
          footR: { p: [-q.d * 0.05, step(-0.4) * 0.035 - q.d * 0.05, 0], r: [step(-0.4) * -0.5 + S3(q.p) * 0.8 * q.m + q.j * 0.8, 0, 0] }
        };
      };
      model("kagebo", { res: 61, h: 1.05, hit: 0.35 }, (m, v) => kagebo(m, { ...KAGE, ...v }), (t, s) => kageAnim(t, s));
      model("yadokari", { res: 61, h: 0.88, hit: 0.3 }, (m) => {
        const red = 13586229, lt = 15766110, tip = 16770756, brass = 13145663, dk = 7229228, ao = 6270616;
        m.bone("body", [0, 0.16, 0.06]).bone("shell", [0, 0.1, -0.1]).bone("fire", [0.06, 0.5, -0.02], "shell").boneLR("eye", [0.05, 0.27, 0.27], "body").bone("big", [0.15, 0.22, 0.2], "body").bone("pin", [0.36, 0.36, 0.4], "big").bone("sml", [-0.14, 0.2, 0.22], "body").boneLR("la", [0.13, 0.2, 0.12]).boneLR("lb", [0.14, 0.2, -0.02]).bone("feel", [0, 0.25, 0.34], "body");
        m.on("body").k(0.04).col(red).ell(0, 0.21, 0.12, 0.17, 0.12, 0.19).ell(0, 0.22, 0.27, 0.115, 0.085, 0.09).k(0.02).col(lt).ell(0, 0.15, 0.25, 0.1, 0.05, 0.1);
        m.k(0).col(tip).ball(0.07, 0.3, 0.17, 0.022, { paint: true, mir: true }).ball(0, 0.32, 0.1, 0.03, { paint: true });
        m.on("eyeL").k(0.015).col(lt).cap(0.045, 0.26, 0.3, 0.075, 0.42, 0.35, 0.022, 0.018, { mir: true }).k(0).col(1512223).ball(0.078, 0.45, 0.36, 0.043, { mir: true }).col(16777215, 0.9).ball(0.09, 0.472, 0.392, 0.015, { mir: true });
        m.on("feel").k(0.01).col(lt).cap(0.04, 0.22, 0.34, 0.09, 0.16, 0.46, 0.02, 0.016, { mir: true }).cap(0.09, 0.16, 0.46, 0.06, 0.09, 0.48, 0.016, 0.012, { mir: true });
        m.on("big").k(0.02).col(lt).cap(0.15, 0.2, 0.2, 0.31, 0.24, 0.29, 0.045, 0.055).k(0.03).col(red).ell(0.38, 0.34, 0.37, 0.135, 0.165, 0.125).cap(0.45, 0.44, 0.4, 0.43, 0.7, 0.48, 0.08, 0.014);
        m.on("pin").k(0.015).cap(0.31, 0.44, 0.43, 0.255, 0.65, 0.52, 0.064, 0.012);
        m.on("big").k(0).col(tip).cap(0.44, 0.57, 0.44, 0.43, 0.71, 0.485, 0.055, 0.016, { paint: true }).on("pin").cap(0.285, 0.55, 0.48, 0.255, 0.66, 0.525, 0.045, 0.016, { paint: true });
        m.on("big").ball(0.43, 0.33, 0.475, 0.036, { paint: true }).ball(0.33, 0.27, 0.48, 0.026, { paint: true }).k(0).ball(0.385, 0.52, 0.455, 0.026).ball(0.372, 0.58, 0.47, 0.02);
        m.on("sml").k(0.02).col(lt).cap(-0.14, 0.19, 0.22, -0.24, 0.2, 0.33, 0.035, 0.035).col(red).ell(-0.23, 0.21, 0.41, 0.055, 0.055, 0.08).cap(-0.25, 0.22, 0.46, -0.2, 0.23, 0.56, 0.035, 0.01).col(tip).cap(-0.2, 0.2, 0.45, -0.165, 0.21, 0.54, 0.025, 9e-3);
        for (const [b, z, zz, w] of [["laL", 0.13, 0.22, 0.36], ["lbL", 0, -0.04, 0.4]]) m.on(b).k(0.012).col(red).cap(0.13, 0.2, z, w * 0.74, 0.25, (z + zz) / 2 + 0.02, 0.036, 0.03, { mir: true }).col(lt).cap(w * 0.74, 0.25, (z + zz) / 2 + 0.02, w, 0.02, zz, 0.03, 0.012, { mir: true });
        const F = frame(m, [0, 0.2, -0.05], [-34, 0, 16], 1.16).on("shell").k(0.012).col(brass).cone(0, 0.02, 0, 0.2, 0.215, 0.045, 0.015).cyl(0, 0.08, 0, 0.185, 0.03, 0.01);
        F.k(0).col(5814436, 0.1).cyl(0, 0.25, 0, 0.144, 0.17, 0.02, { shell: 0.017 }).col(995382).cyl(-0.03, 0.25, -0.045, 0.07, 0.16, 0.02).ell(0.045, 0.27, 0.15, 0.105, 0.13, 0.1, { sub: true }).col(1192506).cap(-0.03, 0.2, 0.162, -0.1, 0.33, 0.13, 8e-3, { paint: true }).cap(-0.1, 0.33, 0.13, -0.07, 0.4, 0.15, 8e-3, { paint: true }).cap(-0.03, 0.2, 0.162, -0.06, 0.12, 0.15, 8e-3, { paint: true });
        F.on("fire").col(8254930, 0.9).ell(0.045, 0.215, 0.095, 0.046, 0.055, 0.032).cap(0.045, 0.23, 0.095, 0.035, 0.335, 0.095, 0.034, 8e-3).col(16056312, 1).ell(0.045, 0.205, 0.118, 0.024, 0.034, 0.018).on("shell");
        F.k(5e-3).col(dk);
        ring2(6, (s, c) => F.cap(s * 0.175, 0.08, c * 0.175, s * 0.175, 0.42, c * 0.175, 0.0155), 0.5);
        F.torus(0, 0.25, 0, 0.176, 0.014);
        F.k(0.012).col(brass).cone(0, 0.46, 0, 0.225, 0.1, 0.055, 0.015).cyl(0, 0.53, 0, 0.08, 0.04, 0.01).cone(0, 0.585, 0, 0.12, 0.04, 0.028, 0.01).k(0).col(dk).torus(0, 0.665, 0, 0.055, 0.015, { rot: [90, 30, 0] });
        F.col(ao).ball(0.12, 0.5, 0.12, 0.07, { paint: true }).ball(-0.17, 0.43, 0.06, 0.06, { paint: true }).ball(-0.05, 0.6, 0.1, 0.05, { paint: true }).ball(0.18, 0.06, 0.1, 0.06, { paint: true }).ball(-0.1, 0.03, 0.18, 0.05, { paint: true });
      }, (t, s) => {
        const q = read(s), side = S3(t * 1.25), hide = max(hold(t, 8.5, 1.9, 3.2) * q.i, q.g, q.d * 0.9), o = 1 - hide, st = C3(t * 1.25) > 0 ? 1 : -1, tap = A2(S3(t * 5)) * 0.25 * q.i * o, snip = max(now(t, 3.4, 0.3), now(t, 3.4, 0.3, -0.35)), wk = S3(q.p) * 0.5 * q.m, up = q.c;
        const leg = (k, n) => ({ r: [0, k * (hide * 0.5 - tap * 0.3), k * (hide * 1.1 + (n * st > 0 ? tap : 0) + wk * n - q.u * 0.3)], s: 1 - hide * 0.35 });
        return {
          root: { p: [side * 0.05 * q.i * o + quake(t) * q.c, q.j * 0.14, -0.14 * q.w + 0.5 * q.h - 0.14 * q.u], r: [-0.1 * q.w + 0.16 * q.h - 0.16 * q.u - 0.1 * q.c, side * 0.12 * q.i * o, S3(t * 3.6) * 0.13 * q.z + q.d * 0.16] },
          body: { p: [0, 0.045 * o + S3(t * 2.5) * 8e-3 - q.d * 0.05 + up * 0.05, -hide * 0.16], r: [-0.32 * up + q.z * 0.15, 0, side * 0.05], s: 1 - hide * 0.28 },
          shell: { p: [0, 0.05 * o - hide * 0.02 + S3(t * 2.5 - 0.4) * 0.01, -0.02 * up], r: [hide * 0.2 - q.h * 0.3 + q.w * 0.15 + up * 0.12, 0, -side * 0.07 * o + S3(t * 19) * 0.05 * hide * (1 - q.d) * (1 - q.g * 0.6) - q.d * 0.3] },
          fire: { p: [0, up * 0.06, up * 0.04], s: [1 + S3(t * 13) * 0.1 + up * 0.7 - q.d * 0.9, 1 + S3(t * 9) * 0.16 + up * 1.1 - q.d * 0.9, 1 + S3(t * 13) * 0.1 + up * 0.5] },
          eyeL: { r: [S3(t * 1.7) * 0.1 + q.u * 0.5 + q.z * 0.5, 0, -0.08 + S3(t * 1.3) * 0.12 - q.c * 0.15], s: [1, 1 - hide * 0.6, 1] },
          eyeR: { r: [S3(t * 1.7 + 0.8) * 0.1 + q.u * 0.5 + q.z * 0.7, 0, 0.08 + S3(t * 1.1 + 1) * 0.12 + q.c * 0.15], s: [1, 1 - hide * 0.6, 1] },
          big: { p: [-hide * 0.1, up * 0.06, -hide * 0.02], r: [-0.5 * q.w + 0.95 * q.h - 0.75 * up + S3(t * 1.25 + 0.6) * 0.07, -0.25 * hide - 0.5 * q.h, -0.1 + 0.22 * q.w - hide * 0.25 + up * (0.25 + S3(t * 9) * 0.05)] },
          pin: { r: [0, 0, 0.12 + snip * 0.4 * q.i + q.w * 0.5 + up * (0.35 + A2(S3(t * 8)) * 0.25) - q.h * 0.3] },
          sml: { r: [S3(t * 2.1) * 0.1 - up * 0.5, hide * 0.3, S3(t * 1.6) * 0.08 + hide * 0.3] },
          laL: leg(1, 1),
          laR: leg(-1, -1),
          lbL: leg(1, -1),
          lbR: leg(-1, 1),
          feel: { r: [S3(t * 2.7) * 0.12, S3(t * 1.9) * 0.15, 0], s: 1 - hide * 0.4 }
        };
      });
      model("kamome", { res: 63, h: 0.93, hit: 0.45 }, (m) => {
        const wh = 13816018, gr = 8689322, bk = 2830656, og = 15764012, yl = 16235836;
        m.bone("body", [0, 0.16, 0]).bone("head", [0, 0.52, 0.02], "body").bone("jaw", [0, 0.5, 0.2], "head").boneLR("lid", [0.112, 0.7, 0.21], "head").boneLR("wing", [0.24, 0.52, -0.02], "body").boneLR("leg", [0.1, 0.2, 0]).bone("tail", [0, 0.32, -0.24], "body").bone("tuft", [0, 0.82, 0.02], "head");
        m.on("body").k(0.08).col(wh).ell(0, 0.4, 0, 0.315, 0.27, 0.295).on("head").ell(0, 0.62, 0.02, 0.235, 0.2, 0.215);
        m.on("body").k(0.02);
        ring2(9, (s, c, i) => m.cap(s * 0.2, 0.56, c * 0.19 + 0.01, s * 0.27, 0.49 - i % 2 * 0.025, c * 0.255 + 0.01, 0.05, 0.012));
        m.k(0).col(gr).ell(0, 0.46, -0.24, 0.27, 0.25, 0.16, { paint: true });
        m.on("head").k(0.02).col(yl).cap(0, 0.59, 0.2, 0, 0.57, 0.37, 0.05, 0.034).cap(0, 0.57, 0.37, 0, 0.515, 0.43, 0.034, 0.012).col(8014364).cap(0.02, 0.612, 0.3, 0.026, 0.6, 0.34, 9e-3, { paint: true, mir: true });
        m.on("jaw").k(0.01).col(yl).cap(0, 0.525, 0.19, 0, 0.505, 0.355, 0.04, 0.02).k(0).col(14170414).ball(0, 0.5, 0.345, 0.036, { paint: true });
        m.on("head").col(11047096).ell(0.12, 0.6, 0.19, 0.1, 0.065, 0.06, { paint: true, mir: true });
        m.col(16767050, 0.5).ell(0.112, 0.65, 0.206, 0.074, 0.078, 0.038, { mir: true }).col(1709602).ell(0.1, 0.632, 0.246, 0.033, 0.036, 0.02, { mir: true });
        m.on("lidL").col(8689322).ell(0.114, 0.718, 0.208, 0.084, 0.05, 0.052, { mir: true, rot: [0, 0, 13] });
        m.on("head").k(0.01).col(bk).cap(0.035, 0.725, 0.25, 0.2, 0.8, 0.15, 0.027, 0.014, { mir: true });
        m.on("tuft").k(0.01).col(wh).cap(0, 0.8, 0.02, 0.05, 0.92, -0.02, 0.035, 0.012).cap(0, 0.8, 0, -0.045, 0.9, 0.03, 0.032, 0.01).cap(0.02, 0.8, -0.04, 0.1, 0.86, -0.06, 0.03, 0.01);
        m.on("wingL").k(0.03).col(gr).cap(0.25, 0.53, -0.02, 0.43, 0.41, 0, 0.075, 0.068, { mir: true }).k(0.012).cap(0.43, 0.41, 0, 0.4, 0.3, 0.13, 0.068, 0.048, { mir: true }).col(bk);
        for (const [x, y, z] of [[0.325, 0.3, 0.235], [0.335, 0.25, 0.215], [0.36, 0.2, 0.18]]) m.k(0.01).cap(0.395, 0.295, 0.13, x, y, z, 0.042, 0.013, { mir: true });
        m.on("tail").k(0.02).col(wh).cap(0, 0.3, -0.24, 0, 0.28, -0.38, 0.09, 0.06).col(bk).cap(0.05, 0.28, -0.34, 0.08, 0.27, -0.47, 0.04, 0.016, { mir: true }).cap(0, 0.28, -0.36, 0, 0.28, -0.49, 0.04, 0.016);
        m.on("legL").k(0.01).col(og).cap(0.1, 0.2, 0, 0.11, 0.03, 0.01, 0.03, 0.024, { mir: true });
        for (const a of [-28, 0, 28]) m.cap(0.11, 0.028, 0.01, 0.11 + S3((a + 10) * D3) * 0.14, 0.018, 0.01 + C3((a + 10) * D3) * 0.14, 0.022, 0.016, { mir: true });
        m.ell(0.12, 0.014, 0.075, 0.06, 0.013, 0.06, { mir: true });
      }, (t, s) => {
        const q = read(s), br = S3(t * 1.8), tap = max(0, S3(t * 9)) * hold(t, 6, 2.4) * q.i, glare2 = (S3(t * 0.5) + S3(t * 0.31 + 2)) * 0.5, wk = S3(q.p) * q.m, puff = q.c, sp = q.h + q.w * 0.5 + q.u * 0.6;
        const wing = (k) => ({ r: [-0.7 * q.h - q.g * 0.55, k * (-0.75 * q.g - 0.3 * q.h), k * (sp * 1.1 + puff * (0.95 + S3(t * 24) * 0.14) + br * 0.04 - q.d * 0.5 + wk * 0.15 * k)], p: [k * puff * 0.05, 0, q.g * 0.05] });
        return {
          root: { p: [quake(t, 8e-3) * q.c + wk * 0.03, q.j * 0.2 + A2(S3(q.p)) * 0.03 * q.m + q.d * 0.1, -0.13 * q.w + 0.55 * q.h - 0.13 * q.u - q.d * 0.1], r: [-0.18 * q.w + 0.1 * q.h - 0.25 * q.u - q.d * 1.35, 0, S3(t * 3.3) * 0.15 * q.z + wk * 0.14] },
          body: { s: [1 + br * 0.012 + puff * 0.2 - q.g * 0.06, 1 - br * 0.012 + puff * 0.16 - q.g * 0.1 - q.w * 0.08, 1 + br * 0.012 + puff * 0.2], r: [0.4 * q.h - 0.14 * puff, 0, S3(t * 0.9) * 0.03 * q.i] },
          head: { r: [0.45 * q.h - 0.4 * q.w - 0.5 * puff + q.g * 0.3 + q.z * 0.3 + tap * 0.06 - q.u * 0.2, glare2 * 0.42 * q.i, S3(t * 0.7 + 1) * 0.08 * q.i + q.z * S3(t * 3.3 + 1) * 0.25] },
          jaw: { r: [0.05 + puff * 0.75 + q.j * 0.6 + q.u * 0.5 + now(t, 7.3, 0.5, 2) * 0.45 * q.i + q.z * 0.3, 0, 0] },
          lidL: { p: [0, puff * 0.03 + q.h * 0.02 - q.sl * 0.035 - q.d * 0.03 - now(t, 4.7, 0.22) * 0.035 * q.i, 0], r: [0, 0, -(q.u + q.z) * 0.25] },
          lidR: { p: [0, puff * 0.03 + q.h * 0.02 - q.sl * 0.035 - q.d * 0.03 - now(t, 4.7, 0.22) * 0.035 * q.i, 0], r: [0, 0, (q.u + q.z) * 0.25] },
          wingL: wing(1),
          wingR: wing(-1),
          tuft: { r: [S3(t * 2.2) * 0.1 - q.h * 0.5, 0, S3(t * 1.7) * 0.15] },
          tail: { r: [S3(t * 2.6) * 0.06 + puff * 0.3 + q.h * 0.2, S3(t * 1.4) * 0.12, 0] },
          legL: { r: [wk * 0.7 - q.d * 0.5 + q.j * 0.7, 0, q.d * 0.3], p: [0, max(0, -wk) * 0.05, 0] },
          legR: { r: [-tap * 0.45 - wk * 0.7 - q.d * 0.9 + q.j * 0.7, 0, -q.d * 0.3], p: [0, tap * 0.02 + max(0, wk) * 0.05, 0] }
        };
      });
      model("mokuzu", { res: 52, h: 1.1, hit: 0.5 }, (m) => {
        const G = [3109712, 7051836, 9063488, 4165490], rope = 14199916, rope2 = 10253376;
        m.bone("body", [0, 0.05, 0]).bone("eye", [0, 0.5, 0.17], "body").bone("lid", [0, 0.7, 0.16], "body").bone("top", [0, 0.7, -0.02], "body").bone("wa", [0.24, 0.62, 0.08], "body").bone("wb", [-0.24, 0.62, 0.08], "body").bone("wc", [0.18, 0.66, -0.16], "body").bone("wd", [-0.18, 0.66, -0.16], "body").bone("fl", [-0.18, 0.78, 0.05], "top").bone("fr", [0.12, 0.27, 0.34], "body").bone("pl", [0.1, 0.6, -0.15], "body");
        m.on("body").k(0.08).col(2048824).ell(0, 0.27, 0, 0.32, 0.25, 0.29).ell(0, 0.54, -0.1, 0.275, 0.27, 0.215).on("top").k(0.05).col(G[0]).ell(0.02, 0.77, -0.04, 0.2, 0.13, 0.19);
        m.on("body").k(0.02).col(330508).ell(0, 0.5, 0.24, 0.185, 0.165, 0.2, { sub: true });
        m.on("eye").k(0).col(15132328, 0.3).ball(0, 0.5, 0.17, 0.135).col(15229983, 0.6).ball(0, 0.5, 0.3, 0.1, { paint: true }).col(919826).ball(0, 0.5, 0.312, 0.06, { paint: true }).col(16777215, 0.9).ball(-0.045, 0.56, 0.285, 0.024, { paint: true });
        const kelp = (b, c, pts) => {
          m.on(b).k(0.02).col(c);
          line(m, pts);
        };
        kelp("lid", G[1], [[-0.2, 0.76, 0.14, 0.065], [-0.13, 0.72, 0.29, 0.06], [-0.18, 0.6, 0.36, 0.045], [-0.14, 0.5, 0.37, 0.014]]);
        kelp("lid", G[0], [[0.14, 0.78, 0.12, 0.065], [0.1, 0.71, 0.28, 0.058], [0.16, 0.61, 0.33, 0.04], [0.12, 0.54, 0.35, 0.012]]);
        kelp("wa", G[3], [[0.18, 0.74, 0.02, 0.06], [0.36, 0.6, 0.04, 0.066], [0.475, 0.36, 0.07, 0.056], [0.44, 0.14, 0.14, 0.045], [0.52, 0.03, 0.18, 0.018]]);
        kelp("wa", G[2], [[0.19, 0.66, 0.14, 0.045], [0.33, 0.48, 0.29, 0.054], [0.29, 0.23, 0.41, 0.046], [0.35, 0.04, 0.43, 0.018]]);
        kelp("wb", G[1], [[-0.18, 0.72, 0.02, 0.06], [-0.37, 0.59, 0.05, 0.066], [-0.48, 0.34, 0.1, 0.055], [-0.46, 0.14, 0.17, 0.042], [-0.54, 0.03, 0.2, 0.018]]);
        kelp("wb", G[2], [[-0.18, 0.66, 0.15, 0.045], [-0.33, 0.46, 0.29, 0.054], [-0.29, 0.21, 0.41, 0.046], [-0.36, 0.03, 0.43, 0.018]]);
        kelp("wc", G[0], [[0.1, 0.74, -0.12, 0.08], [0.24, 0.48, -0.25, 0.08], [0.3, 0.2, -0.26, 0.06], [0.36, 0.04, -0.26, 0.024]]);
        kelp("wd", G[3], [[-0.1, 0.74, -0.12, 0.08], [-0.24, 0.46, -0.25, 0.08], [-0.28, 0.18, -0.26, 0.06], [-0.36, 0.03, -0.27, 0.024]]);
        kelp("top", G[1], [[0.06, 0.84, -0.02, 0.055], [0.16, 0.97, 0, 0.048], [0.27, 1.01, 0.05, 0.034], [0.34, 0.93, 0.08, 0.013]]);
        kelp("top", G[3], [[-0.03, 0.84, -0.06, 0.055], [-0.05, 1, -0.1, 0.042], [0.02, 1.1, -0.12, 0.014]]);
        const R2 = frame(m, [0, 0.265, 0], [9, 0, -12]);
        m.on("body").k(8e-3);
        ring2(18, (s, c, i, a) => {
          const b = a + TAU2 / 18 * 1.25;
          m.col(i % 2 ? rope : rope2).cap(...R2.P(s * 0.335, -0.024, c * 0.31), ...R2.P(S3(b) * 0.335, 0.026, C3(b) * 0.31), 0.036, 0.036);
        });
        m.on("fr").k(0.01).col(rope).ball(0.12, 0.27, 0.34, 0.058).cap(0.12, 0.26, 0.36, 0.07, 0.13, 0.4, 0.032, 0.027).col(rope2).cap(0.07, 0.13, 0.4, 0.1, 0.04, 0.42, 0.03, 0.042);
        const buoy = (b, x, y, z, r, c, g) => {
          m.on(b).k(0).col(c, g).ball(x, y, z, r).col(16777215, 0.5).ball(x - r * 0.42, y + r * 0.45, z + r * 0.72, r * 0.24, { paint: true }).k(4e-3).col(rope2).torus(x, y, z, r * 1.03, 0.015, { rot: [90, 20, 0] }).torus(x, y, z, r * 1.03, 0.015, { rot: [90, 110, 0] }).torus(x, y, z, r * 1.03, 0.015);
        };
        buoy("fl", -0.23, 0.85, 0.08, 0.155, 3582104, 0.12);
        buoy("wa", 0.42, 0.33, 0.31, 0.098, 15237180, 0.08);
        m.on("pl").k(0).col(11043928).cap(0.12, 0.5, -0.16, 0.3, 0.94, -0.24, 0.03).col(13215864).box(0.335, 1.01, -0.25, 0.06, 0.115, 0.022, 0.015, { rot: [-8, 0, -21] });
        m.on("top").col(15766908).k(0.012);
        for (let i = 0; i < 5; i++) {
          const a = i * TAU2 / 5 + 0.3;
          m.cap(0.05, 0.825, 0.165, 0.05 + S3(a) * 0.082, 0.825 + C3(a) * 0.078, 0.165 - C3(a) * 0.045, 0.032, 0.017);
        }
        m.k(0).col(16767152).ball(0.05, 0.83, 0.19, 0.016, { paint: true });
      }, (t, s) => {
        const q = read(s), a = S3(t * 1.5), b = S3(t * 1.5 - 0.8), lookx = S3(t * 0.7) * 0.6 + S3(t * 1.9) * 0.25, up = q.c, blink4 = now(t, 5.1, 0.3), wk = S3(q.p) * q.m;
        const w = (k, o, l) => ({ r: [l * (up * 0.9 + q.w * 0.5 - q.h * 1.1) + S3(t * 1.5 + o) * 0.07, 0, k * (S3(t * 1.5 + o) * 0.09 + 0.04 + up * (1.15 + S3(t * 11 + o) * 0.1) + q.u * 0.4 + q.w * 0.35 - q.g * 0.1)] });
        return {
          root: { p: [quake(t) * q.c, q.j * 0.1, -0.12 * q.w + 0.5 * q.h - 0.1 * q.u], r: [-0.28 * q.w + 0.42 * q.h - 0.2 * q.u, 0, S3(t * 3) * 0.12 * q.z + wk * 0.1] },
          body: { s: [1 + a * 0.025 + q.g * 0.1 - up * 0.06 + q.d * 0.35, 1 - a * 0.035 - q.g * 0.2 + up * 0.12 - q.w * 0.1 + q.h * 0.08 - q.d * 0.72 + A2(wk) * 0.06, 1 + a * 0.025 + q.g * 0.06 + q.d * 0.3] },
          eye: { r: [S3(t * 1.1) * 0.16 - q.z * 0.5, lookx * (1 - q.c) * 0.5, q.z * S3(t * 4) * 0.8], p: [lookx * 0.025, 0, up * 0.07 + q.u * 0.03 - q.g * 0.07], s: 1 + up * 0.32 + q.h * 0.12 - q.d * 0.5 },
          lid: { p: [0, up * 0.07 - max(blink4 * q.i, q.g, q.sl, q.d, q.z * 0.5) * 0.1, 0], r: [-up * 0.7, 0, a * 0.05], s: [1 + max(blink4 * q.i, q.g, q.sl) * 0.5, 1, 1] },
          top: { r: [b * 0.05 + q.h * 0.3 - q.w * 0.2, 0, a * 0.06 + q.z * 0.2], s: 1 + up * 0.08 },
          wa: w(1, 0, -1),
          wb: w(-1, 1.4, -1),
          wc: w(1, 2.2, 0.6),
          wd: w(-1, 3, 0.6),
          fl: { r: [0, 0, b * 0.1 + up * 0.2], p: [-up * 0.04, b * 0.012 + up * 0.06, 0] },
          fr: { r: [a * 0.1 - q.h * 0.8 - up * 0.4, 0, b * 0.14] },
          pl: { r: [q.h * 0.5, 0, a * 0.04 - up * 0.18] }
        };
      });
      model("fugu", { res: 64, h: 0.94, fly: 0.32, hit: 0.45 }, (m) => {
        const top2 = 5062492, mid = 14254138, bel = 16764806, sp = 3089976, fin = 14174772, bk = 2366502, cy = 0.45;
        m.bone("body", [0, cy, 0]).bone("spk", [0, cy, 0], "body").boneLR("eye", [0.19, 0.54, 0.22], "body").bone("fire", [0, 0.4, 0.3], "body").boneLR("fin", [0.29, 0.43, -0.02], "body").bone("tail", [0, 0.47, -0.28], "body").bone("ring", [0, 0.74, 0], "body").bone("tas", [0, 0.14, 0], "body");
        const rx = 0.33, ry = 0.285, rz = 0.32, R2 = (y) => Math.sqrt(max(0, 1 - ((y - cy) / ry) ** 2));
        m.on("body").k(0).col(bel, 0.3).ell(0, cy, 0, rx, ry, rz);
        for (const [y, c, g] of [[0.24, 15243852, 0.22], [0.33, 15243852, 0.26], [0.42, 14715460, 0.22], [0.51, 12084298, 0.12], [0.6, 8014940, 0.05]]) {
          const r = R2(y);
          m.k(0.012).col(c, g).torus(0, y, 0, rx * r - 2e-3, 0.016, { sc: [1, 1, rz / rx] });
        }
        m.k(0).col(top2).ell(0, 0.69, -0.05, 0.3, 0.17, 0.32, { paint: true }).col(7165048).ball(0.14, 0.67, 0.1, 0.05, { paint: true, mir: true }).ball(0, 0.7, -0.02, 0.055, { paint: true }).col(top2).ball(0.2, 0.56, -0.12, 0.07, { paint: true, mir: true }).ball(0.29, 0.5, 0.06, 0.042, { paint: true, mir: true }).ball(0.24, 0.4, -0.16, 0.05, { paint: true, mir: true });
        for (let i = 0; i < 40; i++) {
          const y = 1 - (i + 0.5) / 20, r = Math.sqrt(1 - y * y), a = i * 2.39996, x = C3(a) * r, z = S3(a) * r;
          if (y > 0.72 || y < -0.84 || z > 0.52 && A2(x) < 0.78 && y > -0.55 && y < 0.62) continue;
          m.on("spk").k(0.012).col(y > 0.25 ? sp : 16180157, y > 0.25 ? 0 : 0.1).cap(x * rx * 0.95, cy + y * ry * 0.95, z * rz * 0.95, x * (rx + 0.085), cy + y * (ry + 0.085), z * (rz + 0.085), 0.026, 7e-3);
        }
        m.on("eyeL").k(0).col(16183516).ball(0.19, 0.55, 0.215, 0.078, { mir: true }).col(1511964).ell(0.212, 0.55, 0.278, 0.038, 0.048, 0.028, { mir: true }).col(16777215, 0.9).ball(0.198, 0.58, 0.302, 0.015, { mir: true });
        m.on("body").k(0.015).col(15239002).torus(0, 0.405, 0.315, 0.062, 0.032, { rot: [90, 0, 0] }).k(0).col(8004630, 0.5).ell(0, 0.405, 0.33, 0.045, 0.042, 0.09, { sub: true });
        m.on("fire").col(16766810, 1).ell(0, 0.398, 0.34, 0.024, 0.03, 0.016);
        m.on("finL").k(0.01).col(fin);
        for (const a of [-34, 0, 34]) m.cap(0.3, 0.43, -0.02, 0.3 + C3(a * D3) * 0.17, 0.43 + S3(a * D3) * 0.17, -0.07, 0.03, 0.034, { mir: true });
        m.on("tail").cap(0, 0.47, -0.28, 0, 0.5, -0.4, 0.05, 0.04);
        for (const a of [-38, 0, 38]) m.cap(0, 0.5, -0.4, 0, 0.5 + S3(a * D3) * 0.17, -0.4 - C3(a * D3) * 0.15, 0.036, 0.03);
        m.on("ring").k(0).col(bk).cyl(0, 0.735, 0, 0.125, 0.03, 0.01).col(14263361).torus(0, 0.77, 0, 0.115, 0.014).col(bk).torus(0, 0.84, 0, 0.085, 0.014, { rot: [90, 20, 0] });
        m.on("tas").col(bk).cyl(0, 0.165, 0, 0.1, 0.026, 0.01).col(14263361).ball(0, 0.115, 0, 0.032).col(fin).k(0.01).cone(0, 0.035, 0, 0.05, 0.02, 0.055, 8e-3);
      }, (t, s) => {
        const q = read(s), puff = S3(t * 1.5) * 0.035 + max(now(t, 6.5, 1.1, 2) * 0.13) * q.i, big = 1 + puff + q.c * 0.3 - q.w * 0.16 + q.j * 0.14 - q.g * 0.2 + q.u * 0.06 - q.d * 0.3, sp = 1 + (big - 1) * 0.35 + q.c * 0.07 + q.h * 0.06 - q.g * 0.09 - q.d * 0.1, fl = S3(t * 5.5) * 0.25, bl = 1 - now(t, 4.1, 0.2) * 0.9;
        return {
          root: { p: [quake(t, 0.016) * q.c + S3(t * 0.8) * 0.03, S3(t * 1.5 - 0.6) * 0.035 - q.d * 0.28 + q.c * 0.08 - q.z * 0.06 + A2(quake(t, 6e-3)) * q.c, -0.16 * q.w + 0.6 * q.h - 0.16 * q.u], r: [-0.22 * q.w + 0.16 * q.h - 0.3 * q.u + S3(t * 1.1) * 0.03, S3(t * 0.55) * 0.22 * q.i + q.j * 6.283 * 0, S3(t * 0.9) * 0.05 + S3(t * 3.4) * 0.3 * q.z + q.d * 0.9] },
          body: { s: [big, big * (1 - puff * 0.4), big] },
          spk: { s: sp },
          eyeL: { p: [q.c * 0.02, 0, q.c * 0.01], s: [1 + q.u * 0.15, max(0.08, bl - q.sl * 0.9 - q.d * 0.8 - q.z * 0.4 - q.g * 0.6) + q.c * 0.15, 1] },
          eyeR: { p: [-q.c * 0.02, 0, q.c * 0.01], s: [1 + q.u * 0.15, max(0.08, bl - q.sl * 0.9 - q.d * 0.8 - q.z * 0.2 - q.g * 0.6) + q.c * 0.15, 1] },
          fire: { s: [1 + S3(t * 14) * 0.15 + q.c * 1 + q.h * 0.8 - q.d * 0.95, 1 + S3(t * 11) * 0.2 + q.c * 1.1 + q.h * 0.9 - q.d * 0.95, 1 + q.h * 2.2 + q.c * 0.6], p: [0, 0, q.c * 0.01] },
          finL: { r: [0, fl + q.w * 0.5, fl * 0.5 - q.g * 0.5 + q.c * S3(t * 26) * 0.2] },
          finR: { r: [0, -fl - q.w * 0.5, -fl * 0.5 + q.g * 0.5 - q.c * S3(t * 26) * 0.2] },
          tail: { r: [0, S3(t * 3.1) * 0.35, 0] },
          ring: { r: [S3(t * 1.5) * 0.08 - q.h * 0.3, 0, S3(t * 1.2) * 0.1] },
          tas: { r: [S3(t * 1.5 - 1) * 0.16 - q.h * 0.8 + q.w * 0.5, 0, S3(t * 1.2 - 1) * 0.2] }
        };
      });
      model("rokomori", { res: 110, h: 0.97, fly: 0.5, hit: 0.4 }, (m) => {
        const wax = 15785140, wax2 = 14268040, red = 11680308, red2 = 14180426, bk = 1971740;
        m.bone("body", [0, 0.32, 0]).bone("head", [0, 0.5, 0.02], "body").boneLR("ear", [0.085, 0.62, 0], "head").boneLR("fire", [0.17, 0.87, -0.01], "ear").boneLR("eye", [0.066, 0.535, 0.17], "head").boneLR("w1", [0.11, 0.42, -0.02], "body").boneLR("w2", [0.4, 0.6, -0.05], "w1").boneLR("foot", [0.05, 0.16, 0.02], "body");
        m.on("body").k(0.04).col(wax).cap(0, 0.24, 0, 0, 0.42, 0, 0.125, 0.15);
        m.k(0.02);
        for (const [x, y, z, l] of [[-0.09, 0.36, 0.1, 0.13], [0, 0.34, 0.13, 0.19], [0.08, 0.38, 0.11, 0.12], [0.13, 0.34, 0.02, 0.16], [-0.13, 0.33, 0, 0.18], [0.05, 0.33, -0.12, 0.16], [-0.06, 0.34, -0.12, 0.13]]) m.col(wax2).cap(x, y, z, x * 1.06, y - l, z * 1.06, 0.026, 0.034);
        m.on("head").k(0.03).col(wax).ell(0, 0.54, 0.02, 0.175, 0.15, 0.155);
        m.on("earL").k(0.03).cap(0.085, 0.62, 0, 0.165, 0.8, -0.01, 0.07, 0.022, { mir: true }).k(0).col(red2).cap(0.095, 0.64, 0.055, 0.155, 0.765, 0.02, 0.034, 0.012, { paint: true, mir: true }).col(bk).cap(0.165, 0.8, -0.01, 0.172, 0.855, -0.01, 0.013, { mir: true });
        m.on("fireL").k(0.01).col(16747050, 0.9).ell(0.174, 0.885, -0.01, 0.032, 0.038, 0.032, { mir: true }).cap(0.174, 0.9, -0.01, 0.174, 0.975, -0.01, 0.026, 6e-3, { mir: true }).k(0).col(16773296, 1).ell(0.174, 0.878, 0.012, 0.018, 0.026, 0.016, { mir: true });
        m.on("head").k(0.015).col(wax2).cap(-0.05, 0.66, 0.1, -0.06, 0.6, 0.155, 0.03, 0.024).cap(0.04, 0.67, 0.1, 0.05, 0.585, 0.16, 0.03, 0.026).cap(0, 0.67, 0.11, 0, 0.625, 0.16, 0.026, 0.018).cap(0.13, 0.6, 0.09, 0.15, 0.5, 0.09, 0.024, 0.03).cap(-0.13, 0.61, 0.09, -0.152, 0.53, 0.08, 0.024, 0.028);
        m.k(0).col(4528160).ell(0.07, 0.537, 0.13, 0.062, 0.062, 0.06, { paint: true, mir: true }).on("eyeL").col(16742940, 0.9).ell(0.067, 0.534, 0.206, 0.025, 0.034, 0.017, { mir: true });
        m.on("head").k(0.01).col(red2).ell(0, 0.488, 0.178, 0.028, 0.02, 0.022).k(0).col(4856866).ell(0, 0.452, 0.15, 0.062, 0.018, 0.05, { paint: true }).col(16775400).cone(0.034, 0.435, 0.152, 3e-3, 0.016, 0.022, 2e-3, { mir: true });
        m.on("w1L").k(0.012).col(wax).cap(0.11, 0.42, -0.02, 0.4, 0.6, -0.05, 0.038, 0.026, { mir: true }).on("w2L").cap(0.4, 0.6, -0.05, 0.76, 0.54, -0.09, 0.026, 0.012, { mir: true }).cap(0.4, 0.6, -0.05, 0.6, 0.3, -0.08, 0.02, 0.012, { mir: true }).on("w1L").cap(0.4, 0.6, -0.05, 0.36, 0.24, -0.05, 0.02, 0.012, { mir: true });
        m.k(0.012).col(red, 0.06).ell(0.25, 0.4, -0.045, 0.16, 0.15, 0.017, { mir: true, rot: [0, 0, 20] }).on("w2L").ell(0.46, 0.43, -0.068, 0.115, 0.17, 0.016, { mir: true, rot: [0, 5, 6] }).ell(0.6, 0.455, -0.085, 0.13, 0.12, 0.015, { mir: true, rot: [0, 6, 28] });
        m.k(0.015).col(wax2).on("w1L").cap(0.2, 0.27, -0.045, 0.2, 0.2, -0.045, 0.018, 0.025, { mir: true }).cap(0.29, 0.26, -0.048, 0.29, 0.15, -0.048, 0.018, 0.026, { mir: true }).on("w2L").cap(0.45, 0.27, -0.066, 0.45, 0.185, -0.066, 0.017, 0.025, { mir: true }).cap(0.53, 0.28, -0.075, 0.53, 0.23, -0.075, 0.015, 0.022, { mir: true }).cap(0.69, 0.37, -0.09, 0.69, 0.29, -0.09, 0.015, 0.022, { mir: true });
        m.on("footL").k(8e-3).col(bk).cap(0.05, 0.15, 0.03, 0.055, 0.08, 0.05, 0.018, 0.014, { mir: true }).cap(0.055, 0.08, 0.05, 0.035, 0.055, 0.085, 0.013, 8e-3, { mir: true }).cap(0.055, 0.08, 0.05, 0.08, 0.055, 0.08, 0.013, 8e-3, { mir: true });
      }, (t, s) => {
        const q = read(s), sp = 5.2 + q.c * 0, f = S3(t * sp), f2 = S3(t * sp - 1), wrap = max(q.g, q.sl), up = q.c;
        const fl = (o) => ({ s: [1 + S3(t * 17 + o) * 0.12 + up * 0.9 + q.h * 0.3 - q.d * 0.98, 1 + S3(t * 13 + o) * 0.2 + up * 1.5 + q.h * 0.5 - q.d * 0.98 - q.u * 0.4, 1 + S3(t * 17 + o) * 0.12 + up * 0.9 - q.d * 0.98], r: [S3(t * 7 + o) * 0.1 - q.h * 0.7 + q.w * 0.3, 0, S3(t * 5 + o) * 0.1] });
        const w1 = (k) => ({ r: [-0.1 * wrap, k * (-0.95 * wrap - 0.5 * q.h + 0.35 * q.w), k * (f * 0.42 * (1 - max(up, wrap, q.d)) + 0.75 * q.w - 0.35 * q.h + up * (0.8 + S3(t * 30) * 0.06) - 0.35 * wrap - q.d * 0.8 + q.u * 0.4)] });
        const w2 = (k) => ({ r: [0, k * (-1.35 * wrap - 0.3 * q.h), k * (f2 * 0.4 * (1 - max(up, wrap, q.d)) + 0.3 * q.w + up * 0.5 - 0.5 * wrap - q.d * 0.5)] }), bl = clamp(1 - now(t, 3.9, 0.18) * 1.1 - q.sl - q.d - q.z * 0.5, 0.03, 1);
        return {
          root: { p: [S3(t * 1.3) * 0.05 * q.i + quake(t) * up, -f * 0.035 * (1 - wrap) + S3(t * 1.9) * 0.02 + up * 0.06 - q.w * -0.1 - q.h * 0.14 - q.d * 0.42 - q.z * 0.1, -0.18 * q.w + 0.7 * q.h - 0.16 * q.u], r: [-0.3 * q.w + 0.5 * q.h - 0.35 * q.u - 0.1 * up + q.d * 0.5, S3(t * 0.7) * 0.15 * q.i, S3(t * 1.3 + 0.5) * 0.08 * q.i + S3(t * 5) * 0.22 * q.z] },
          body: { s: [1, 1 + f * 0.02, 1] },
          head: { r: [-0.1 + S3(t * 1.4) * 0.05 + 0.2 * q.w - 0.3 * q.h + q.z * 0.4, S3(t * 0.9) * 0.25 * q.i, S3(t * 1.1) * 0.08] },
          earL: { r: [now(t, 2.9, 0.25) * 0.3, 0, -now(t, 2.9, 0.25) * 0.2 - up * 0.15 + q.g * 0.3 - q.d * 0.7] },
          earR: { r: [now(t, 3.7, 0.25) * 0.3, 0, now(t, 3.7, 0.25) * 0.2 + up * 0.15 - q.g * 0.3 + q.d * 0.7] },
          fireL: fl(0),
          fireR: fl(2),
          eyeL: { s: [1, bl * (1 + up * 0.3), 1] },
          eyeR: { s: [1, bl * (1 + up * 0.3), 1] },
          w1L: w1(1),
          w1R: w1(-1),
          w2L: w2(1),
          w2R: w2(-1),
          footL: { r: [f * 0.2 - q.h * 0.8, 0, 0] },
          footR: { r: [f * 0.2 - q.h * 0.8, 0, 0] }
        };
      });
      model("utsuro", { res: 66, h: 1.4, hit: 0.75 }, (m) => {
        const cu = 11031086, cu2 = 14260818, ve = 4889224, cv = 9276020, cv2 = 6775887, ld = 4673630, void_ = 329487, rope = 14204040;
        m.bone("hip", [0, 0.42, 0]).bone("chest", [0, 0.5, 0], "hip").bone("head", [0, 0.93, 0.01], "chest").bone("spark", [0, 1.09, 0.155], "head").boneLR("arm", [0.24, 0.82, 0], "chest").boneLR("fore", [0.36, 0.6, 0.05], "arm").boneLR("leg", [0.12, 0.4, 0], "hip").bone("h1", [-0.12, 1.24, -0.18], "head").bone("h2", [-0.38, 1.22, -0.28], "h1").bone("wt", [0, 0.72, 0.2], "chest");
        m.on("head").k(0).col(cu).ball(0, 1.09, 0, 0.218, { shell: 0.017 }).k(0.02).cyl(0, 0.9, 0, 0.19, 0.05, 0.02).k(0).col(void_).ball(0, 1.09, -0.07, 0.18).cyl(0, 1.09, 0.2, 0.115, 0.12, 0.01, { sub: true, rot: [90, 0, 0] });
        m.col(cu2).torus(0, 1.09, 0.185, 0.125, 0.03, { rot: [90, 0, 0] }).torus(0.205, 1.1, 0.02, 0.075, 0.022, { rot: [0, 0, 90], mir: true }).col(void_).ell(0.222, 1.1, 0.02, 0.02, 0.065, 0.065, { mir: true });
        ring2(6, (s, c) => m.col(cv2).ball(s * 0.125, 1.09 + c * 0.125, 0.212, 0.0165));
        m.col(cu2).cap(-0.115, 1.13, 0.2, 0.115, 1.05, 0.2, 0.012, { c: ld }).k(0.01).col(cu2).cyl(0, 1.33, 0, 0.05, 0.03, 0.01).cap(0.06, 1.36, 0, -0.06, 1.36, 0, 0.02);
        m.k(0).col(ve).ball(0.13, 1.27, 0.08, 0.085, { paint: true }).ball(-0.2, 1.02, 0.1, 0.07, { paint: true }).ball(-0.08, 1.3, -0.1, 0.1, { paint: true }).ball(0.18, 0.95, -0.1, 0.08, { paint: true });
        m.on("spark").col(10155263, 1).ball(0, 1.09, 0.16, 0.032);
        m.on("h1").k(0.01).col(ld);
        line(m, [[-0.1, 1.22, -0.16, 0.034], [-0.22, 1.36, -0.24, 0.034], [-0.38, 1.28, -0.28, 0.034]]);
        m.on("h2");
        line(m, [[-0.38, 1.28, -0.28, 0.034], [-0.47, 1.08, -0.27, 0.034], [-0.44, 0.88, -0.22, 0.036]]);
        m.k(0).col(cu2).cap(-0.445, 0.9, -0.222, -0.44, 0.85, -0.215, 0.046).col(void_).ball(-0.437, 0.825, -0.212, 0.034);
        m.on("chest").k(0.02).col(cu).ell(0, 0.83, 0, 0.275, 0.085, 0.205).k(0).col(cu2);
        ring2(8, (s, c) => m.ball(s * 0.235, 0.862, c * 0.172, 0.019), 0.5);
        m.k(0.05).col(cv).cone(0, 0.63, 0, 0.235, 0.22, 0.19, 0.06, { sc: [1, 1, 0.82] }).on("hip").ell(0, 0.44, 0, 0.25, 0.12, 0.2);
        m.on("chest").k(0.015).col(cv2).torus(0, 0.56, 0, 0.222, 0.02, { sc: [1, 1, 0.84], rot: [4, 0, 5] }).k(0.01).col(void_).ell(0.1, 0.6, 0.19, 0.055, 0.085, 0.07, { sub: true, rot: [0, 0, 24] }).k(0).col(cv2).cap(0.05, 0.67, 0.185, 0.1, 0.69, 0.175, 0.014).cap(0.145, 0.53, 0.18, 0.17, 0.58, 0.165, 0.014);
        m.on("wt").col(rope).cap(-0.1, 0.82, 0.19, -0.03, 0.74, 0.215, 0.013).cap(0.07, 0.83, 0.195, 0.02, 0.74, 0.215, 0.013).col(ld).k(0.02).ell(-0.03, 0.685, 0.215, 0.068, 0.06, 0.035).ell(0.035, 0.69, 0.215, 0.055, 0.055, 0.033);
        m.on("hip").k(8e-3).col(rope).torus(0, 0.47, 0, 0.245, 0.024, { sc: [1, 1, 0.82] }).cap(-0.12, 0.46, 0.18, -0.15, 0.32, 0.2, 0.018, 0.022);
        m.on("armL").k(0.03).col(cv).cap(0.25, 0.8, 0, 0.36, 0.6, 0.05, 0.088, 0.082, { mir: true }).on("foreL").cap(0.36, 0.6, 0.05, 0.41, 0.4, 0.1, 0.082, 0.078, { mir: true }).k(0.01).col(cv2).torus(0.36, 0.6, 0.05, 0.075, 0.022, { mir: true, rot: [14, 0, -24] });
        m.k(0).col(cu2).cap(0.408, 0.4, 0.1, 0.414, 0.365, 0.108, 0.082, 0.08, { mir: true }).k(0.02).col(ld).ell(0.42, 0.27, 0.12, 0.068, 0.085, 0.052, { mir: true }).cap(0.4, 0.22, 0.13, 0.385, 0.14, 0.14, 0.032, 0.024, { mir: true }).cap(0.44, 0.22, 0.13, 0.45, 0.135, 0.14, 0.032, 0.024, { mir: true }).cap(0.37, 0.3, 0.15, 0.33, 0.23, 0.18, 0.028, 0.022, { mir: true });
        m.on("legL").k(0.03).col(cv).cap(0.125, 0.4, 0, 0.15, 0.2, 0.02, 0.12, 0.11, { mir: true }).col(cv2).k(0.015).torus(0.148, 0.235, 0.015, 0.1, 0.02, { mir: true }).k(0).col(rope).torus(0.155, 0.15, 0.025, 0.088, 0.02, { mir: true }).col(ld).k(0.02).box(0.16, 0.075, 0.06, 0.085, 0.075, 0.13, 0.04, { mir: true }).col(cu2).ell(0.16, 0.07, 0.15, 0.083, 0.062, 0.058, { mir: true });
        m.on("legR").k(0).col(6123384).box(-0.15, 0.3, 0.1, 0.05, 0.052, 0.05, 6e-3, { paint: true, rot: [0, 0, 12] }).on("chest").col(8018506).box(-0.12, 0.56, 0.17, 0.05, 0.045, 0.06, 6e-3, { paint: true, rot: [0, -20, -10] });
        m.on("head").k(4e-3).col(13616302);
        for (const [x, y, z, r] of [[-0.14, 1.24, 0.1, 0.034], [-0.185, 1.185, 0.085, 0.026], [-0.12, 1.275, 0.03, 0.024]]) {
          const n = Math.hypot(x, y - 1.09, z), F = 1.04;
          m.cone(x * F, 1.09 + (y - 1.09) * F, z * F, r, r * 0.55, 0.024, 4e-3, { rot: [Math.acos((y - 1.09) / n) / D3, Math.atan2(x, z) / D3, 0] });
        }
        m.on("chest").k(0.01).col(4164194);
        line(m, [[0.2, 0.92, 0.06, 0.035], [0.26, 0.8, 0.15, 0.035], [0.22, 0.66, 0.21, 0.028], [0.25, 0.54, 0.2, 0.01]]);
        line(m, [[0.18, 0.92, -0.02, 0.03], [0.32, 0.84, -0.04, 0.035], [0.36, 0.66, -0.1, 0.012]]);
      }, (t, s) => {
        const q = read(s), a = S3(t * 1.1), b = S3(t * 1.1 - 1), fl = q.c, tr = quake(t, 0.012) * q.c, wk = S3(q.p) * q.m;
        return {
          root: { p: [tr, q.c * 0.04 + q.j * 0.06 - q.d * 0.02, -0.14 * q.w + 0.5 * q.h - 0.14 * q.u], r: [0, -0.35 * q.w + 0.3 * q.h, 0] },
          hip: { p: [0, -0.03 * q.w - q.g * 0.1 - q.d * 0.24 + A2(C3(q.p)) * 0.03 * q.m, 0], r: [-0.1 * q.w + 0.3 * q.h - 0.22 * q.u - q.d * 0.5, 0, a * 0.05 * q.i + S3(t * 2.8) * 0.1 * q.z + wk * 0.06], s: [1 + fl * 0.16, 1 + fl * 0.03 - q.d * 0.3, 1 + fl * 0.2] },
          chest: { r: [0.1 + b * 0.03 + q.g * 0.35 - fl * 0.25 + q.z * 0.25 - q.d * 0.3, a * 0.06, a * 0.03], s: [1 + fl * 0.1, 1 + b * 0.012, 1 + fl * 0.12] },
          head: { r: [0.12 + S3(t * 0.8) * 0.06 + q.g * 0.3 - fl * 0.3 + q.h * 0.2 - q.u * 0.3 + q.z * 0.35 - q.d * 0.6, S3(t * 0.47) * 0.3 * q.i, 0.1 + b * 0.07 + q.z * S3(t * 2.8 + 1) * 0.3 + S3(t * 31) * 0.05 * fl + q.d * 0.5], p: [0, S3(t * 1.6) * 8e-3 + fl * 0.03 - q.d * 0.03, 0] },
          spark: { p: [S3(t * 0.9) * 0.055 * (1 - fl), S3(t * 1.37 + 1) * 0.05 * (1 - fl) - q.d * 0.06, fl * 0.03], s: (1 + S3(t * 6) * 0.12 + fl * 1.3 + q.h * 0.8) * (1 - q.d) * (1 - now(t, 5.3, 0.3) * 0.8) + 0.02 },
          armL: { r: [-0.12 + b * 0.08 + q.w * 0.4 - q.h * 0.3 - q.g * 0.5 - fl * 0.4, 0, 0.1 + a * 0.07 + fl * (1.35 + S3(t * 2.3) * 0.1) + q.u * 0.6 + q.d * 0.4 - wk * 0.2] },
          armR: { r: [-0.12 + a * 0.08 + 1.1 * q.w - 1.75 * q.h - q.g * 0.5 - fl * 0.4, 0, -0.1 - b * 0.07 - fl * (1.35 + S3(t * 2.3 + 1) * 0.1) - q.u * 0.6 - 0.9 * q.w - q.d * 0.4 - wk * 0.2] },
          foreL: { r: [-0.25 + b * 0.12 - q.g * 1.1, 0, 0.1 + S3(t * 1.1 - 1.8) * 0.12 + fl * (0.3 + S3(t * 9) * 0.15) - q.g * 0.8] },
          foreR: { r: [-0.25 + a * 0.12 - q.h * 0.7 + q.w * 0.8 - q.g * 1.1, 0, -0.1 - S3(t * 1.1 - 2.4) * 0.12 - fl * (0.3 + S3(t * 9 + 1) * 0.15) + q.g * 0.8] },
          legL: { r: [-wk * 0.5 + q.w * 0.1, 0, 0.02 + q.d * 0.5], s: [1, 1 - q.g * 0.15 - q.d * 0.5, 1] },
          legR: { r: [wk * 0.5 - q.w * 0.1, 0, -0.02 - q.d * 0.5], s: [1, 1 - q.g * 0.15 - q.d * 0.5, 1] },
          h1: { r: [S3(t * 1.3) * 0.08 - q.h * 0.3, 0, a * 0.1 - fl * 0.25] },
          h2: { r: [S3(t * 1.3 - 1) * 0.15 - q.h * 0.7, 0, S3(t * 1.1 - 1) * 0.22 - fl * 0.7 + q.u * 0.5] },
          wt: { r: [S3(t * 1.6) * 0.06 + q.h * 0.5 - q.w * 0.2, 0, b * 0.1] }
        };
      });
      model("kirigasa", { res: 62, h: 1.16, hit: 0.6 }, (m) => {
        const red = 12073007, cr = 15786694, bk = 2760486, bam = 14200938, st = 14469802, st2 = 11111532, moss = 7313996;
        m.bone("stem", [0, 0.06, 0]).bone("cap", [0, 0.62, 0], "stem").bone("rim", [0, 1.18, 0], "cap").bone("eyeL", [0.085, 0.805, 0.34], "rim").bone("eyeR", [-0.07, 0.795, 0.34], "rim").bone("frill", [0, 0.46, 0], "stem").bone("kid", [0.27, 0.02, 0.06]);
        m.on("stem").k(0.04).col(st).cap(0, 0.12, 0, 0, 0.5, 0, 0.115, 0.095).ell(0, 0.08, 0.03, 0.16, 0.08, 0.17).k(0.025).col(st2);
        for (const a of [-52, -18, 18, 52]) m.cap(S3(a * D3) * 0.1, 0.07, 0.05 + C3(a * D3) * 0.07, S3(a * D3) * 0.19, 0.03, 0.05 + C3(a * D3) * 0.17, 0.045, 0.026);
        m.k(0).col(3811876).ball(0, 0.63, 0, 0.13, { paint: true }).col(st2).ball(0.09, 0.3, 0.07, 0.03, { paint: true }).ball(-0.05, 0.22, 0.1, 0.026, { paint: true }).ball(-0.08, 0.38, 0.07, 0.024, { paint: true });
        m.on("frill").k(0.012).col(13218958).cone(0, 0.45, 0, 0.2, 0.1, 0.045, 0.014);
        ring2(9, (s, c, i) => m.cap(s * 0.17, 0.42, c * 0.17, s * 0.205, 0.37 - i % 3 * 0.018, c * 0.205, 0.03, 0.01));
        const F = frame(m, [0, 0.1, 0], [0, 0, 0]).on("rim").k(0.02).col(red).cone(0, 0.815, 0, 0.47, 0.05, 0.235, 0.02).k(0).col(bk).cone(0, 0.77, 0, 0.43, 0.02, 0.235, 0.01, { sub: true });
        F.col(cr).cone(0, 0.8, 0, 0.36, 0.262, 0.045, 4e-3, { paint: true }).col(bk).cone(0, 1, 0, 0.13, 0.06, 0.05, 4e-3, { paint: true });
        ring2(10, (s, c) => F.k(8e-3).col(bam).cap(s * 0.05, 1.055, c * 0.05, s * 0.5, 0.575, c * 0.5, 0.0165, 0.015), 0.5);
        F.k(0).col(854034).ell(0.01, 0.71, 0.36, 0.19, 0.118, 0.17, { sub: true }).ell(0.36, 0.72, 0.06, 0.1, 0.085, 0.08, { sub: true, rot: [0, 0, -35] }).ell(-0.26, 0.74, -0.24, 0.1, 0.09, 0.1, { sub: true });
        F.k(0).col(854034).ball(0, 0.72, 0, 0.2).ball(0, 0.72, 0, 0.235, { paint: true });
        F.k(4e-3).col(red).cap(-0.14, 0.82, 0.18, -0.12, 0.745, 0.3, 0.026, 7e-3).cap(0.14, 0.84, 0.16, 0.12, 0.77, 0.28, 0.026, 7e-3).cap(-0.07, 0.59, 0.43, -0.045, 0.65, 0.41, 0.026, 7e-3).cap(0.11, 0.59, 0.42, 0.1, 0.645, 0.4, 0.022, 7e-3);
        F.k(0).on("eyeL").col(11859322, 0.95).ell(0.088, 0.726, 0.372, 0.034, 0.05, 0.02, { rot: [-42, 0, 0] }).on("eyeR").ell(-0.072, 0.718, 0.38, 0.04, 0.058, 0.02, { rot: [-42, 0, 0] });
        m.on("stem").k(0).col(bam).cap(0, 0.5, 0, 0, 1.15, 0, 0.036).cap(0, 0.6, 0, 0, 0.72, 0, 0.05, { paint: true }).col(4862502).cap(0, 0.82, 0, 0, 1.12, 0, 0.05, { paint: true });
        F.on("rim").k(0.01).col(bk).cyl(0, 1.075, 0, 0.062, 0.035, 0.012).cyl(0, 1.125, 0, 0.03, 0.035, 0.01).col(cr).k(0).torus(0, 1.05, 0, 0.07, 0.016);
        F.k(0.01).col(moss).ell(-0.2, 0.93, 0.06, 0.085, 0.045, 0.08, { rot: [0, 0, 42] }).ell(0.28, 0.84, -0.1, 0.075, 0.04, 0.08, { rot: [0, 0, -42] });
        m.on("kid").k(0.01).col(st).cap(0.25, 0, 0.1, 0.26, 0.13, 0.1, 0.024, 0.02).cap(0.32, 0, 0.02, 0.33, 0.08, 0.02, 0.018, 0.015).k(0).col(red).cone(0.262, 0.155, 0.1, 0.085, 0.012, 0.042, 0.01).cone(0.332, 0.1, 0.02, 0.06, 0.01, 0.03, 8e-3).col(cr).ball(0.29, 0.165, 0.14, 0.02, { paint: true }).ball(0.24, 0.17, 0.14, 0.016, { paint: true });
      }, (t, s) => {
        const q = read(s), hp = t * 3.4, hop = max(0, S3(hp)) * (q.i * 0.8 + q.m), land = max(0, -S3(hp)) ** 3 * (q.i + q.m), open = q.c, shut = max(q.w, q.h, q.g), bl = clamp(1 - now(t, 4.4, 0.2) * 1.1 - q.sl - q.d - q.z * 0.4 - q.g * 0.9, 0.03, 1);
        const spin = open * S3(t * 6.5) * 0.5;
        return {
          root: { p: [quake(t, 8e-3) * open + S3(hp * 0.5) * 0.02 * q.i, hop * 0.07 + q.j * 0.2, -0.16 * q.w + 0.55 * q.h - 0.13 * q.u], r: [-0.3 * q.w + 0.95 * q.h - 0.25 * q.u + q.d * 0.3, S3(t * 0.6) * 0.15 * q.i, S3(hp * 0.5) * 0.05 * q.i + S3(t * 3) * 0.17 * q.z + q.d * 1.2] },
          stem: { s: [1 + land * 0.08 + q.g * 0.1, 1 - land * 0.1 + hop * 0.06 - q.w * 0.15 - q.g * 0.28 + open * 0.1 - q.d * 0.1, 1 + land * 0.08 + q.g * 0.1], r: [0, 0, S3(hp * 0.5 - 0.6) * 0.03] },
          cap: { p: [0, -0.1 - land * 0.025 + open * 0.17 + max(q.w, q.h) * 0.09 - q.g * 0.1 - q.z * 0.03, 0], r: [-0.09 + S3(t * 1.6) * 0.03 + open * -0.1 + q.g * 0.12 + q.z * 0.2, 0, S3(hp * 0.5 - 0.9) * 0.07 + S3(t * 3 - 1) * 0.15 * q.z] },
          rim: { r: [0, spin, 0], s: [1 + land * 0.06 - hop * 0.05 + open * 0.27 - shut * 0.42 - q.d * 0.3, 1 - land * 0.06 + hop * 0.05 - open * 0.2 + shut * 0.22 + q.d * 0.1, 1 + land * 0.06 - hop * 0.05 + open * 0.27 - shut * 0.42 - q.d * 0.3] },
          eyeL: { p: [S3(t * 0.8) * 0.015, 0, open * 0.02 - shut * 0.07], s: [1 - shut * 0.3, bl * (1 + open * 0.3), 1] },
          eyeR: { p: [S3(t * 0.8) * 0.015, 0, open * 0.02 - shut * 0.07], s: [1 - shut * 0.3, bl * (1 + open * 0.3), 1] },
          frill: { s: [1 + land * 0.12, 1 + hop * 0.25, 1 + land * 0.12] },
          kid: { s: 1 - q.d * 0.5 - (q.h + q.w) * 0, r: [0, 0, S3(t * 2) * 0.06] }
        };
      });
      okamiAnim = (t, s) => {
        const q = read(s), br = S3(t * 1.9), low = q.w * 0.8 + q.g, wk = S3(q.p) * q.m, ck = C3(q.p) * q.m, howl = q.c, lg = [1, 1 - low * 0.26 - q.z * 0.13 - q.d * 0.5, 1];
        const mist = (o, a, k = 1) => ({ r: [S3(t * 1.3 - o) * 0.1 * a - howl * 0.1 + q.h * 0.22, S3(t * 0.9 - o) * 0.16 * a + wk * 0.1, S3(t * 1.1 - o * 1.3) * 0.14 * a], p: [0, S3(t * 1.7 - o) * 0.02, 0], s: 1 + S3(t * 1.5 - o) * 0.04 + howl * k * 0.14 + q.u * 0.15 - q.g * 0.1 + q.d * 0.2 });
        return {
          root: { p: [quake(t, 7e-3) * howl, q.j * 0.24, -0.2 * q.w + 0.68 * q.h - 0.16 * q.u], r: [q.j * 0.1 - 0.2 * q.u, -0.98 + 0.5 * (q.h + q.w) + S3(t * 0.6) * 0.06 * q.i, S3(t * 2.9) * 0.1 * q.z + q.d * 0.5] },
          body: { p: [0, br * 0.012 - low * 0.11 - q.z * 0.06 - q.d * 0.3 + A2(ck) * 0.03, 0], r: [0.16 * low - 0.2 * q.h - howl * 0.22 + q.z * 0.15, 0, S3(t * 0.95) * 0.03 * q.i], s: [1 + br * 0.012, 1 - q.d * 0.3, 1] },
          neck: { r: [-0.02 * br + 0.25 * low - howl * 0.42 + 0.12 * q.h + q.z * 0.3 - 0.3 * q.u, 0.3 * (1 - q.h) + S3(t * 0.5) * 0.16 * q.i, 0] },
          head: { r: [S3(t * 1.9 - 0.6) * 0.03 + 0.06 * low - howl * 0.72 + 0.1 * q.w - q.h * 0.1 + q.z * 0.35 + now(t, 7, 1.2) * 0.16 * q.i, (0.3 + S3(t * 0.5 - 0.4) * 0.2) * (1 - howl) * (1 - q.h), q.z * S3(t * 2.9) * 0.3] },
          jaw: { r: [-0.43 + max(0, S3(t * 3.8)) * 0.07 * q.i + q.w * 0.3 + q.j * 0.62 + howl * (0.44 + S3(t * 13) * 0.05) + q.u * 0.4 + q.z * 0.25, 0, 0] },
          eye: { s: [1, max(0.08, 1 - howl * 0.85 - now(t, 4.7, 0.2) - q.sl - q.d - q.u * 0.5), 1], p: [0, howl * -0.012, howl * -0.02] },
          earL: { r: [-0.5 * low - 0.3 * howl - q.u * 0.5, now(t, 4.3, 0.22) * 0.6, 0] },
          earR: { r: [-0.5 * low - 0.3 * howl - q.u * 0.5, -now(t, 5.1, 0.22) * 0.6, 0] },
          legL: { r: [0.05 + wk * 0.65 - low * 0.35 - q.j * 1.15 + howl * 0.2, 0, 0.02 + q.d * 0.4], s: lg },
          legR: { r: [-0.03 - wk * 0.65 - low * 0.35 - q.j * 0.95 + howl * 0.2, 0, -0.02 - q.d * 0.4], s: lg },
          pawL: { r: [low * 0.6 + max(0, -ck) * 0.7 + q.j * 0.5, 0, 0] },
          pawR: { r: [low * 0.6 + max(0, ck) * 0.7 + q.j * 0.5, 0, 0] },
          m1: mist(0.4, 0.4, 0.5),
          m2: mist(1.2, 0.9),
          m3: mist(2, 1.2),
          m4: mist(2.8, 1.6)
        };
      };
      model("okami", { res: 82, h: 1.22, hit: 0.6 }, (m) => okami(m, { fur: [4412015, 8294826, 7506594, 8822960, 10336964], claw: 2762808, inner: 11569814, eye: 16766570, scar: 13150376 }), okamiAnim);
      model("fubuki", { res: 82, h: 1.22, hit: 0.6 }, (m) => okami(m, { ice: 1, fur: [5211840, 11455458, 8565466, 10012902, 11853554], claw: 3099258, inner: 4880564, eye: 16726596, scar: 15267071 }), okamiAnim);
      model("fukuro", { res: 60, h: 1.06, hit: 0.5 }, (m) => {
        const br = 8804671, dk = 5585460, cr = 15127212, gold = 15251020, bk = 10103868;
        m.bone("body", [0, 0.08, 0]).bone("head", [0, 0.66, 0.02], "body").boneLR("eye", [0.09, 0.775, 0.22], "head").boneLR("lid", [0.09, 0.84, 0.22], "head").boneLR("wing", [0.22, 0.56, 0.02], "body").bone("book", [0, 0.36, 0.36], "body").bone("covL", [0, 0.36, 0.385], "book").bone("covR", [0, 0.36, 0.385], "book").bone("leaf", [0, 0.36, 0.36], "book").boneLR("foot", [0.1, 0.1, 0.03]).bone("tail", [0, 0.2, -0.2], "body");
        m.on("body").k(0.07).col(br).ell(0, 0.39, 0, 0.265, 0.33, 0.235).k(0).col(cr).ell(0, 0.4, 0.2, 0.2, 0.29, 0.13, { paint: true });
        m.col(br);
        for (const [x, y] of [[-0.1, 0.5], [0, 0.53], [0.1, 0.5], [-0.06, 0.43], [0.06, 0.43], [-0.12, 0.36], [0, 0.36], [0.12, 0.36], [-0.06, 0.28], [0.06, 0.28], [0, 0.2], [-0.12, 0.22], [0.12, 0.22]]) m.cone(x, y, 0.22, 3e-3, 0.026, 0.024, 2e-3, { paint: true, sc: [1, 1, 3] });
        m.on("head").k(0.05).col(br).ell(0, 0.76, 0.01, 0.245, 0.205, 0.21).k(0.02).col(dk).cap(0.13, 0.9, -0.04, 0.2, 0.97, -0.08, 0.06, 0.02, { mir: true });
        m.k(0).col(cr).ell(0.09, 0.77, 0.17, 0.108, 0.115, 0.085, { paint: true, mir: true }).k(0.015).ell(0.09, 0.77, 0.165, 0.095, 0.1, 0.045, { mir: true });
        m.on("eyeL").k(0).col(16758318, 0.55).ell(0.09, 0.775, 0.222, 0.056, 0.06, 0.02, { mir: true }).col(1708056).ell(0.084, 0.77, 0.244, 0.025, 0.032, 0.012, { mir: true });
        m.on("lidL").col(dk).ell(0.09, 0.84, 0.222, 0.068, 0.042, 0.042, { mir: true, rot: [0, 0, -8] });
        m.on("head").col(gold, 0.2).torus(0.092, 0.775, 0.272, 0.078, 0.0145, { mir: true, rot: [90, 0, 0] }).cap(-0.02, 0.785, 0.275, 0.02, 0.785, 0.275, 0.013).cap(0.168, 0.785, 0.265, 0.225, 0.79, 0.06, 0.012, { mir: true });
        m.k(8e-3).col(14257978).cap(0, 0.735, 0.235, 0, 0.672, 0.275, 0.03, 8e-3);
        m.k(0.012).col(16050380);
        line(m, [[0.03, 0.865, 0.215, 0.034], [0.17, 0.945, 0.15, 0.036], [0.33, 1.06, 0.05, 0.01]], { mir: true });
        m.cap(0.1, 0.9, 0.19, 0.25, 0.93, 0.1, 0.032, 8e-3, { mir: true });
        m.k(0.02).col(16050380).cap(0, 0.68, 0.2, 0, 0.55, 0.25, 0.05, 0.012).cap(0.05, 0.69, 0.19, 0.07, 0.58, 0.235, 0.045, 0.01, { mir: true });
        m.on("wingL").k(0.025).col(br).cap(0.2, 0.58, 0, 0.31, 0.5, 0.01, 0.07, 0.06, { mir: true }).k(8e-3).col(dk).ell(0.335, 0.43, -5e-3, 0.05, 0.19, 0.125, { mir: true }).k(0.02).col(br).cap(0.33, 0.4, 0.07, 0.275, 0.33, 0.24, 0.066, 0.05, { mir: true }).col(dk);
        for (const [y, Y] of [[0.35, 0.385], [0.32, 0.325], [0.285, 0.26]]) m.k(8e-3).cap(0.27, y, 0.25, 0.238, (y + Y) / 2, 0.4, 0.03, 0.024, { mir: true }).cap(0.238, (y + Y) / 2, 0.4, 0.15, Y, 0.44, 0.024, 0.013, { mir: true });
        for (const [b, k] of [["covL", 1], ["covR", -1]]) {
          m.on(b).k(0).col(bk).box(k * 0.1, 0.36, 0.388, 0.098, 0.135, 0.013, 8e-3).col(gold, 0.1).box(k * 0.185, 0.478, 0.39, 0.02, 0.02, 0.03, 3e-3, { paint: true }).box(k * 0.185, 0.242, 0.39, 0.02, 0.02, 0.03, 3e-3, { paint: true });
          m.col(15918790, 0.12).box(k * 0.093, 0.36, 0.364, 0.083, 0.12, 0.012, 4e-3).col(11046143, 0.9);
          for (const y of [0.44, 0.4, 0.36, 0.32, 0.28]) m.box(k * 0.095, y, 0.35, 0.055 - y * 100 % 3 * 8e-3, 95e-4, 0.01, 2e-3, { paint: true });
        }
        m.on("covL").col(gold, 0.15).ball(0.1, 0.37, 0.402, 0.05, { paint: true }).col(bk).ball(0.122, 0.383, 0.402, 0.042, { paint: true }).on("covR").col(gold, 0.15).ball(-0.1, 0.37, 0.402, 0.02, { paint: true });
        m.on("book").col(dk).cap(0, 0.235, 0.392, 0, 0.485, 0.392, 0.018).col(14699066).cap(0.02, 0.235, 0.385, 0.04, 0.13, 0.4, 0.014, 0.012);
        m.on("leaf").col(16774360, 0.15).box(0.085, 0.36, 0.335, 0.076, 0.11, 8e-3, 3e-3);
        m.on("footL").k(0.01).col(14257978).cap(0.1, 0.12, 0.02, 0.1, 0.05, 0.04, 0.04, 0.034, { mir: true });
        for (const a of [-26, 4, 34]) m.cap(0.1, 0.035, 0.05, 0.1 + S3(a * D3) * 0.1, 0.022, 0.05 + C3(a * D3) * 0.11, 0.026, 0.014, { mir: true });
        m.on("tail").k(0.02).col(dk).cap(0, 0.24, -0.18, 0, 0.08, -0.34, 0.07, 0.04).cap(0.05, 0.24, -0.17, 0.09, 0.09, -0.31, 0.05, 0.03, { mir: true });
      }, (t, s) => {
        const q = read(s), read_ = t * 0.55 % 1, scan = (read_ < 0.85 ? read_ / 0.85 * 2 - 1 : 1 - (read_ - 0.85) / 0.15 * 2) * q.i, glance = hold(t, 8, 2, 1.5) * q.i, turn = hold(t, 13, 1.6, 6) * q.i, up = max(q.c, q.k), bl = max(now(t, 4.6, 0.22), q.sl, q.z * 0.5, q.u * 0.7), fx = cyc(t, 5.5, 0.8), flip = fx < 0.7 ? smooth(fx / 0.7) : 1, wk = S3(q.p) * q.m;
        const open = 0.62 - glance * 0.2 + q.w * 0.1 + q.h * 0.1 - up * 0.62 + q.g * 0.3, b = S3(t * 1.7);
        const lid = (k) => ({ p: [0, 0.012 * glance + up * 0.02 - bl * 0.055 - q.d * 0.06, 4e-3], r: [bl * 0.3, 0, k * (q.w + q.h) * 0.3] }), wing = (k) => ({ r: [-2.15 * up - 1.5 * q.w + 0.25 * q.h + b * 0.02 - q.g * 0.06 - q.u * 0.1, k * (up * 0.1 + q.g * 0.02), k * (-0.02 + up * 0.2 + q.u * 0.14 + q.z * 0.03 + S3(t * 24) * 0.05 * up)] });
        return {
          root: { p: [quake(t, 6e-3) * up + wk * 0.02, q.j * 0.16 + up * 0.03, -0.14 * q.w + 0.52 * q.h - 0.13 * q.u], r: [-0.12 * q.w + 0.22 * q.h - 0.2 * q.u - q.d * 1.1, 0, S3(t * 2.9) * 0.13 * q.z + wk * 0.14] },
          body: { s: [1 - b * 8e-3 + q.g * 0.06, 1 + b * 0.014 - q.g * 0.13 - q.w * 0.06, 1 - b * 8e-3], r: [0.05, 0, S3(t * 0.8) * 0.025 * q.i] },
          head: { p: [0, -q.g * 0.04, 0], r: [0.17 - glance * 0.3 - up * 0.25 + q.g * 0.3 + q.z * 0.35 - q.h * 0.1, scan * 0.16 + turn * 2.4 + S3(t * 1.1) * 0.05 * up, S3(t * 0.45) * 0.1 * q.i + glance * 0.16 + q.z * S3(t * 2.9) * 0.3] },
          eyeL: { p: [scan * 8e-3, 0, 0], s: [1 + up * 0.15, 1 + up * 0.15 - q.sl * 0.8 - q.d * 0.9, 1] },
          eyeR: { p: [scan * 8e-3, 0, 0], s: [1 + up * 0.15, 1 + up * 0.15 - q.sl * 0.8 - q.d * 0.9, 1] },
          lidL: lid(1),
          lidR: lid(-1),
          book: { s: 1 + up * 0.3, p: [0, b * 8e-3 + up * 0.76 + q.w * 0.56 - q.h * 0.02 - q.g * -0.12 - q.d * 0.1, up * 0.02 - q.w * 0.16 + q.h * 0.2], r: [-0.32 + glance * 0.12 + up * 0.5 - q.w * 1.1 + q.h * 1 - q.u * 0.1, PI2 * up, q.z * 0.04] },
          covL: { r: [0, open, 0] },
          covR: { r: [0, -open, 0] },
          leaf: { r: [0, open + (flip < 1 ? flip * (PI2 - 2 * open) : 0), 0], s: q.i < 0.98 ? 0.02 : 1 },
          wingL: wing(1),
          wingR: wing(-1),
          tail: { r: [S3(t * 1.7) * 0.05, 0, 0] },
          footL: { r: [wk * 0.5 + q.j * 0.5, 0, 0], p: [0, max(0, -wk) * 0.04, 0] },
          footR: { r: [-wk * 0.5 + q.j * 0.5 - now(t, 6.3, 0.3) * 0.3 * q.i, 0, 0], p: [0, max(0, wk) * 0.04, 0] }
        };
      });
      model("kokeishi", { res: 74, h: 1.15, hit: 0.5 }, (m) => {
        const s1 = 8225928, s2 = 10722188, s3 = 9409680, mo = 6263864, mo2 = 8829002, red = 12075055, ink = 2828080, gl = 10354554;
        m.bone("base", [0, 0.02, 0]).bone("c1", [0, 0.43, 0]).bone("mid", [0, 0.56, 0]).bone("c2", [0, 0.77, 0]).bone("head", [0, 0.92, 0]).boneLR("arm", [0.22, 0.58, 0.04], "mid").boneLR("hand", [0.36, 0.5, 0.14], "arm").boneLR("eye", [0.07, 0.945, 0.19], "head").bone("leaf", [0, 1.13, 0], "head");
        m.on("base").k(0.05).col(s1).ell(0, 0.2, 0, 0.34, 0.195, 0.3).ell(0.12, 0.15, 0.1, 0.24, 0.15, 0.22).k(0.012).col(6976118).ell(-0.28, 0.07, 0.2, 0.1, 0.075, 0.09).ell(0.3, 0.055, 0.24, 0.08, 0.06, 0.075);
        m.k(0.03).col(mo).ell(-0.13, 0.345, 0.02, 0.18, 0.05, 0.19).cap(-0.24, 0.3, 0.13, -0.27, 0.19, 0.2, 0.055, 0.03).cap(-0.1, 0.33, 0.2, -0.09, 0.22, 0.27, 0.05, 0.025).ell(0.18, 0.32, -0.12, 0.14, 0.045, 0.13).k(0).col(mo2).ball(-0.18, 0.36, 0.08, 0.05, { paint: true }).ball(-0.05, 0.37, 0.1, 0.035, { paint: true });
        m.k(0).col(11054218).ball(0.2, 0.2, 0.24, 0.05, { paint: true }).ball(0.26, 0.26, 0.16, 0.035, { paint: true }).ball(0.02, 0.12, 0.3, 0.04, { paint: true }).col(10130536).ball(0.12, 0.27, 0.25, 0.034, { paint: true }).col(5067864).cap(0.05, 0.3, 0.28, 0.1, 0.21, 0.3, 0.0125, { paint: true }).cap(0.1, 0.21, 0.3, 0.06, 0.13, 0.3, 0.0115, { paint: true }).cap(0.1, 0.21, 0.3, 0.17, 0.16, 0.28, 0.0105, { paint: true });
        m.k(0.012).col(mo).ell(0.2, 0.055, 0.3, 0.06, 0.04, 0.05).ell(-0.12, 0.04, 0.3, 0.07, 0.035, 0.05).k(0).col(mo2).ball(0.2, 0.09, 0.32, 0.03, { paint: true });
        m.on("c1").k(0).col(gl, 0.95).cyl(0, 0.43, 0, 0.11, 0.055, 0.02);
        m.on("mid").k(0.05).col(s2).ell(0.01, 0.59, 0, 0.255, 0.15, 0.225).ell(-0.05, 0.57, 0.03, 0.2, 0.13, 0.19);
        m.k(0).col(red).cyl(0, 0.685, 0, 0.4, 0.0165, 2e-3, { paint: true }).cyl(0, 0.495, 0, 0.4, 0.0165, 2e-3, { paint: true });
        for (let i = 0; i < 5; i++) {
          const a = i * TAU2 / 5;
          m.ell(S3(a) * 0.042, 0.59 + C3(a) * 0.042, 0.22, 0.028, 0.028, 0.05, { paint: true });
        }
        m.col(15251530).ball(0, 0.59, 0.22, 0.024, { paint: true }).col(mo).ell(0.105, 0.57, 0.21, 0.034, 0.015, 0.05, { paint: true, rot: [0, 0, 24] }).ell(-0.105, 0.57, 0.21, 0.034, 0.015, 0.05, { paint: true, rot: [0, 0, -24] });
        m.k(0.03).col(mo).ell(0.12, 0.715, -0.03, 0.13, 0.04, 0.14).cap(0.22, 0.68, 0.06, 0.245, 0.6, 0.1, 0.042, 0.022);
        m.on("c2").k(0).col(gl, 0.95).cyl(0, 0.77, 0, 0.085, 0.05, 0.02);
        m.on("head").k(0.05).col(s3).ell(0, 0.955, 0, 0.2, 0.17, 0.185).ell(0.03, 0.93, 0.02, 0.17, 0.145, 0.17);
        m.k(0.035).col(mo).ell(-0.01, 1.075, -0.02, 0.175, 0.075, 0.165).cap(-0.16, 1.03, 0.03, -0.2, 0.9, 0.03, 0.05, 0.026).cap(0.17, 1.02, 0.02, 0.2, 0.93, 0.03, 0.046, 0.022).k(0.02).cap(-0.1, 1.06, 0.12, -0.115, 0.995, 0.165, 0.04, 0.02).cap(-0.02, 1.075, 0.13, -0.02, 1, 0.182, 0.04, 0.02).cap(0.07, 1.07, 0.12, 0.08, 1.005, 0.172, 0.04, 0.018).k(0).col(mo2).ball(-0.07, 1.13, 0.05, 0.05, { paint: true }).ball(0.08, 1.12, -0.02, 0.045, { paint: true });
        m.on("eyeL").k(4e-3).col(gl, 0.6).cap(0.043, 0.942, 0.202, 0.08, 0.95, 0.193, 0.012, 0.0135, { mir: true }).cap(0.08, 0.95, 0.193, 0.116, 0.938, 0.172, 0.0135, 9e-3, { mir: true });
        m.on("head").k(0).col(ink).ell(0, 0.905, 0.19, 0.012, 0.028, 0.03, { paint: true }).cap(0.045, 0.985, 0.19, 0.115, 0.992, 0.16, 0.013, { paint: true, mir: true }).col(red).ell(0, 0.856, 0.175, 0.034, 0.018, 0.05, { paint: true }).col(14256758).ball(0.115, 0.885, 0.15, 0.034, { paint: true, mir: true });
        m.on("leaf").k(8e-3).col(5929524).cap(0, 1.1, 0, 0.01, 1.23, 0.01, 0.024, 0.02).col(mo2).ell(0.08, 1.255, 0.01, 0.085, 0.022, 0.045, { rot: [0, 0, 24] }).ell(-0.062, 1.25, 0.01, 0.07, 0.02, 0.04, { rot: [0, 0, -28] });
        m.on("base").k(4e-3).col(15129792).cap(-0.2, 0.36, 0.1, -0.205, 0.43, 0.11, 0.014, 0.012).col(15911128, 0.1).ell(-0.206, 0.44, 0.112, 0.036, 0.02, 0.036).col(15129792).cap(-0.13, 0.37, 0.14, -0.125, 0.41, 0.15, 0.013).col(15911128, 0.1).ell(-0.125, 0.418, 0.152, 0.026, 0.016, 0.026);
        m.on("armL").k(8e-3).col(5929524).cap(0.22, 0.58, 0.05, 0.37, 0.5, 0.14, 0.024, 0.02, { mir: true }).on("handL").k(0.012).col(s1).ell(0.385, 0.48, 0.165, 0.064, 0.058, 0.06, { mir: true }).col(s2);
        for (const [x, y, z] of [[0.44, 0.52, 0.19], [0.445, 0.465, 0.21], [0.405, 0.43, 0.215], [0.34, 0.5, 0.215]]) m.ball(x, y, z, 0.028, { mir: true });
      }, (t, s) => {
        const q = read(s), a = S3(t * 1.3), b = S3(t * 1.3 - 0.7), c = S3(t * 1.3 - 1.4), slip = hold(t, 7.5, 1.1, 2) * q.i, up = q.c, fl = S3(t * 2.6), wk = S3(q.p) * q.m;
        const sep = up * 0.1 + q.j * 0.06 + q.u * 0.05, g1 = sep, g2 = sep * 2, arm = (k) => ({ r: [-0.5 * q.w + 1.1 * q.h - up * 0.4 - q.g * 1.1, -k * q.g * 0.7, k * (b * 0.1 + up * (1.05 + S3(t * 9) * 0.06) + q.u * 0.6 + slip * 0.7 - q.d * 0.6 + 0.35 * q.w)] });
        return {
          root: { p: [quake(t, 8e-3) * up, A2(S3(q.p)) * 0.04 * q.m, -0.14 * q.w + 0.42 * q.h - 0.1 * q.u], r: [-0.1 * q.w + 0.1 * q.h, 0, S3(t * 2.8) * 0.08 * q.z + wk * 0.1] },
          base: { r: [0, a * 0.04, a * 0.012], s: [1 + q.d * 0.04, 1 - q.d * 0.15, 1] },
          c1: { p: [0, -0.035 + g1 * 0.5, 0], s: [(1 + S3(t * 12) * 0.06 * up) * (1 - q.d * 0.97), (0.35 + up * 1.2) * (1 - q.d * 0.9), (1 + S3(t * 12) * 0.06 * up) * (1 - q.d * 0.97)] },
          c2: { p: [b * 0.012, -0.105 + g1 * 1.5, 0], s: [(1 + S3(t * 12) * 0.06 * up) * (1 - q.d * 0.97), (0.3 + up * 1.2) * (1 - q.d * 0.9), (1 + S3(t * 12) * 0.06 * up) * (1 - q.d * 0.97)] },
          mid: { p: [a * 0.02 + slip * 0.05 + q.z * S3(t * 2.8 - 0.6) * 0.05 + q.d * 0.22, -0.075 + g1 + fl * 0.012 * up - q.g * 0.02 - q.d * 0.3, q.h * 0.1 - q.w * 0.04 + q.d * 0.12], r: [0.06 * q.h, b * 0.1 - q.h * 0.4 + up * S3(t * 1.6) * 0.3, a * -0.05 - slip * 0.12 - q.d * 0.9 + q.z * S3(t * 2.8 - 0.6) * 0.14] },
          head: { p: [b * 0.035 + slip * 0.1 + q.z * S3(t * 2.8 - 1.2) * 0.1 - q.d * 0.34, -0.15 + g2 + q.w * 0.05 + fl * 0.016 * up - q.g * 0.05 - q.d * 0.56 - slip * 0.012, q.h * 0.36 - q.w * 0.1 - q.u * 0.07 + q.d * 0.16], r: [q.h * 0.6 - q.w * 0.35 - q.u * 0.3 + q.g * 0.16 + q.d * 0.4, S3(t * 0.5) * 0.3 * q.i - up * S3(t * 1.6) * 0.25, c * -0.07 - slip * 0.22 + q.z * S3(t * 2.8 - 1.2) * 0.2 + q.d * 1.3] },
          armL: arm(1),
          armR: arm(-1),
          handL: { r: [S3(t * 2.1) * 0.15, 0, S3(t * 1.7) * 0.2 + up * 0.4] },
          handR: { r: [S3(t * 2.1 + 1) * 0.15, 0, S3(t * 1.7 + 2) * 0.2 - up * 0.4] },
          eyeL: { s: [1, max(0.1, 1 - now(t, 5, 0.22) - q.sl * 0.9 - q.d - q.z * 0.5) * (1 + up * 1.4 + q.h * 0.8), 1] },
          eyeR: { s: [1, max(0.1, 1 - now(t, 5, 0.22) - q.sl * 0.9 - q.d - q.z * 0.5) * (1 + up * 1.4 + q.h * 0.8), 1] },
          leaf: { r: [S3(t * 1.9) * 0.12 - q.h * 0.5 + q.w * 0.3, 0, c * 0.16 + slip * 0.5 + S3(t * 22) * 0.08 * up] }
        };
      });
      kurageAnim = (t, s) => {
        const q = read(s), ph = t * 2.1, a = S3(ph), sq = a * 0.06 * (1 - q.c) + q.w * 0.16 - q.j * 0.14 + q.g * 0.1 - q.c * (0.16 + S3(t * 20) * 0.02), up = q.c, r = {}, bl = clamp(1 - now(t, 4.2, 0.2) - q.sl * 0.9 - q.d - q.z * 0.45, 0.06, 1);
        [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([x, z], i) => {
          const o = i * 0.8, sp = up * 0.95 + q.u * 0.4 - q.g * 0.15 + S3(ph - 1) * 0.07;
          r["t" + i] = { r: [-z * sp + S3(t * 1.6 - o) * 0.12 - q.h * 1 + q.w * 0.4 + q.z * S3(t * 4 + o) * 0.3, up * 0.4 * S3(t * 3), x * sp + S3(t * 1.3 - o) * 0.1 + q.d * 0.3 * x] };
          r["u" + i] = { r: [-z * sp * 0.5 + S3(t * 1.6 - o - 1) * 0.2 - q.h * 0.7 + q.w * 0.5, 0, x * sp * 0.5 + S3(t * 1.3 - o - 1) * 0.18 + q.d * 0.5 * x] };
        });
        return {
          root: { p: [S3(t * 0.9) * 0.04 * q.i + quake(t, 9e-3) * up, max(0, S3(ph - 0.5)) * 0.05 - q.d * 0.34 + up * 0.08 + q.w * 0.06 - q.z * 0.05, -0.18 * q.w + 0.62 * q.h - 0.15 * q.u], r: [-0.1 + S3(t * 1.05) * 0.05 - 0.3 * q.w + 0.75 * q.h - 0.32 * q.u - up * 0.12, S3(t * 0.6) * 0.14 * q.i, S3(t * 0.9 - 0.6) * 0.1 * q.i + S3(t * 3.1) * 0.25 * q.z + q.d * 0.6] },
          bell: { s: [1 - sq, 1 + sq * 0.9 - q.d * 0.3, 1 - sq] },
          tong: { r: [S3(t * 2.1) * 0.2 - q.h * 0.5, 0, S3(t * 1.7) * 0.22 + S3(t * 26) * 0.22 * up], s: (1 + S3(t * 5) * 0.08 + up * 0.75 + q.k * 0.5) * (1 - q.d * 0.95) },
          eyeL: { s: [1 + q.u * 0.2, bl * (1 + up * 0.15), 1] },
          eyeR: { s: [1 + q.u * 0.2, bl * (1 + up * 0.15), 1] },
          top: { r: [0, t * 0.5 * 0, S3(t * 1.3 - 1) * 0.1] },
          ...r
        };
      };
      model("kurage", { res: 64, h: 1.05, fly: 0.3, hit: 0.6 }, (m) => kurage(m, { lead: 14085874, pan: [3105752, 15902266, 3129528, 14700666], pg: 0.16, rim: 8839144, eye: 1316915, gold: 14725200, core: 16773296, bead: [4161520, 15904842, 4643016, 15757455] }), kurageAnim);
      model("aurora", { res: 62, h: 1.13, fly: 0.3, hit: 0.6 }, (m) => kurage(m, { lead: 2043740, pan: [3729568, 3459288, 6260479, 10771696], pg: 0.26, rim: 8257488, eye: 16777215, eg: 0.9, gold: 15269874, core: 13172700, star: 1, curtain: 1, cur: [5238952, 5938431, 11559167] }), kurageAnim);
      model("kamako", { res: 66, h: 1, hit: 0.42 }, (m) => {
        const br = 10505272, br2 = 13665368, br3 = 6565934, st = 14730394, st2 = 12096620, ir = 3815234, soot = 3809832;
        m.bone("body", [0, 0.2, 0]).bone("fire", [0, 0.3, 0.32], "body").boneLR("eye", [0.115, 0.6, 0.22], "body").bone("chim", [0.05, 0.68, -0.06], "body").bone("jet", [0.07, 0.9, -0.08], "chim").bone("smo", [0.07, 0.95, -0.08], "chim").boneLR("lf", [0.2, 0.24, 0.17], "body").boneLR("lb", [0.2, 0.24, -0.17], "body").bone("tail", [0, 0.3, -0.28], "body").bone("lid", [0, 0.5, 0.3], "body");
        m.on("body").k(0.05).col(br).ell(0, 0.43, 0, 0.315, 0.27, 0.3).cyl(0, 0.3, 0, 0.315, 0.1, 0.06);
        m.k(0);
        [[62, 0.5, br2], [84, 0.35, br3], [108, 0.52, br2], [128, 0.38, br2], [150, 0.55, br3], [172, 0.36, br2], [196, 0.5, br2], [220, 0.33, br3], [240, 0.5, br2], [262, 0.4, br2], [286, 0.55, br3], [306, 0.4, br2], [-28, 0.66, br2], [26, 0.7, br3], [176, 0.67, br3]].forEach(([a, y, c]) => {
          const r = 0.3 * Math.sqrt(max(0.05, 1 - ((y - 0.43) / 0.3) ** 2));
          m.box(S3(a * D3) * r, y, C3(a * D3) * r, 0.06, 0.032, 0.07, 4e-3, { paint: true, rot: [0, a, 0], c });
        });
        m.k(6e-3).col(ir).torus(0, 0.235, 0, 0.312, 0.02, { sc: [1, 1, 0.97] });
        m.k(0).col(16738842, 0.55).ell(0, 0.37, 0.3, 0.155, 0.135, 0.17, { sub: true }).col(16761418, 0.95).ell(0, 0.35, 0.15, 0.115, 0.09, 0.07, { paint: true });
        for (let i = 0; i < 9; i++) {
          const a = (-24 + i * 28.5) * D3;
          m.k(8e-3).col(i % 2 ? st : st2).box(C3(a) * 0.185, 0.372 + S3(a) * 0.165, 0.255 + (1 - S3(a)) * 0.02, 0.04, 0.036, 0.05, 0.014, { rot: [-8, 0, a / D3] });
        }
        m.k(4e-3).col(ir);
        for (const x of [-0.09, -0.03, 0.03, 0.09]) m.cone(x, 0.29, 0.362 - A2(x) * 0.2, 0.021, 6e-3, 0.06 - A2(x) * 0.16, 4e-3);
        for (const x of [-0.06, 0.06]) m.cone(x, 0.455, 0.335, 5e-3, 0.019, 0.038, 4e-3);
        m.on("fire").k(0.012).col(16751146, 1).cone(-0.05, 0.32, 0.308, 0.028, 4e-3, 0.05, 4e-3).cone(0.052, 0.325, 0.308, 0.027, 4e-3, 0.055, 4e-3).col(16769658, 1).cone(2e-3, 0.335, 0.314, 0.032, 4e-3, 0.075, 4e-3);
        m.on("body").k(0).col(soot).ell(0, 0.57, 0.25, 0.1, 0.06, 0.1, { paint: true });
        m.on("eyeL").col(16762954, 1).box(0.115, 0.61, 0.222, 0.042, 0.034, 0.016, 6e-3, { mir: true, rot: [-30, 24, 0] });
        m.on("body").k(6e-3).col(st2).box(0.12, 0.665, 0.2, 0.066, 0.02, 0.036, 0.01, { mir: true, rot: [-26, 22, 15] });
        m.on("chim").k(0.02).col(br2).cyl(0.06, 0.755, -0.07, 0.078, 0.1, 0.015, { rot: [6, 0, -8] }).k(6e-3).col(st2).torus(0.073, 0.845, -0.08, 0.078, 0.024, { rot: [6, 0, -8] }).k(0).col(16742948, 0.8).cyl(0.076, 0.87, -0.082, 0.048, 0.02, 4e-3, { rot: [6, 0, -8], paint: true });
        m.on("jet").k(0.012).col(16747046, 1).cap(0.078, 0.95, -0.084, 0.084, 1.07, -0.09, 0.048, 6e-3).col(16769658, 1).ball(0.078, 0.95, -0.06, 0.03);
        m.on("smo").k(0.02).col(9275286).ball(0.1, 0.95, -0.09, 0.038).ball(0.15, 1.01, -0.1, 0.05).ball(0.13, 1.08, -0.11, 0.034);
        for (const [b, z] of [["lfL", 0.17], ["lbL", -0.17]]) m.on(b).k(0.025).col(br3).cap(0.2, 0.25, z, 0.25, 0.09, z * 1.2, 0.085, 0.066, { mir: true }).k(8e-3).col(ir).cyl(0.255, 0.035, z * 1.24, 0.075, 0.036, 0.014, { mir: true });
        m.on("tail").k(8e-3).col(ir);
        line(m, [[0, 0.3, -0.28, 0.022], [-0.05, 0.36, -0.44, 0.02], [-0.14, 0.58, -0.52, 0.02], [-0.17, 0.78, -0.48, 0.02]]);
        line(m, [[-0.17, 0.78, -0.48, 0.022], [-0.13, 0.84, -0.42, 0.02], [-0.08, 0.79, -0.38, 0.016]]);
        m.col(br2).k(0).cap(-0.075, 0.43, -0.465, -0.115, 0.52, -0.5, 0.034);
      }, (t, s) => {
        const q = read(s), a = S3(t * 2), up = q.c, wk = S3(q.p) * q.m, sh = S3(t * 3.2) * q.i, itch = hold(t, 7, 1.2, 2) * q.i, puf = cyc(t, 2.4, 0) / 2.4, puff = q.i;
        const leg = (k, n) => ({ r: [n * (sh * 0.1 + wk * 0.8) - q.j * 0.8 + q.h * 0.1 * n, 0, q.d * k * 0.9 - q.u * 0.2 * k], p: [0, max(0, n * sh) * 0.02 * q.i + max(0, wk * n) * 0.04, 0], s: [1, 1 - q.w * 0.3 - q.g * 0.45 - q.d * 0.3, 1] });
        return {
          root: { p: [quake(t, 0.013) * up, q.j * 0.18, -0.15 * q.w + 0.55 * q.h - 0.14 * q.u], r: [-0.22 * q.w + 0.3 * q.h - 0.22 * q.u - up * 0.16, S3(t * 0.7) * 0.16 * q.i, S3(t * 3.1) * 0.13 * q.z + wk * 0.07] },
          body: { p: [0, -q.w * 0.05 - q.g * 0.1 - q.d * 0.1 + A2(sh) * 0.012 + A2(C3(q.p)) * 0.025 * q.m, 0], r: [0, 0, sh * 0.035 + q.d * 0.3], s: [1 + a * 0.014 + up * 0.16 + q.g * 0.05, 1 - a * 0.016 + up * 0.1 - q.w * 0.08 - q.d * 0.15 + q.j * 0.1, 1 + a * 0.014 + up * 0.13] },
          fire: { s: [1 + S3(t * 15) * 0.1 + q.h * 1.1 - q.d * 0.95 + up * 0.25, (1 + S3(t * 12) * 0.2 + up * 0.55 + q.h * 0.9) * (1 - q.d * 0.97) * (1 - q.g * 0.6), 1 + q.h * 4.5 + up * 0.8], p: [S3(t * 7) * 8e-3, 0, q.h * 0.06 + up * 0.02] },
          eyeL: { s: [1, clamp(1 - now(t, 3.8, 0.2) - q.sl * 0.9 - q.d - q.u * 0.7 - q.g * 0.7 - q.z * 0.4, 0.05, 1), 1] },
          eyeR: { s: [1, clamp(1 - now(t, 3.8, 0.2) - q.sl * 0.9 - q.d - q.u * 0.7 - q.g * 0.7 - q.z * 0.2, 0.05, 1), 1] },
          chim: { r: [q.h * 0.15, 0, -sh * 0.05 + S3(t * 23) * 0.07 * up], s: [1 + up * 0.1, 1 + A2(S3(t * 2)) * 0.04 - q.g * 0.4, 1 + up * 0.1] },
          jet: { s: up > 0.02 || q.j > 0.02 ? [max(up, q.j * 0.6) * (1.35 + S3(t * 19) * 0.15), max(up, q.j * 0.6) * (1.7 + S3(t * 14) * 0.4), max(up, q.j * 0.6) * 1.35] : 0.01, p: [0, up > 0.02 || q.j > 0.02 ? -0.05 : -0.12, 0] },
          smo: { p: [puf * 0.07, -0.06 + puf * 0.16, 0], s: puff > 0.5 ? (0.35 + puf * 0.75) * (1 - smooth((puf - 0.75) / 0.25)) + 0.01 : 0.01 },
          lfL: leg(1, 1),
          lfR: leg(-1, -1),
          lbL: leg(1, -1),
          lbR: leg(-1, 1),
          tail: { r: [S3(t * 2.3) * 0.06 - q.h * 0.5 + up * 0.3, S3(t * 4.6) * (0.25 + itch * 0.3) * (1 - q.d), 0] }
        };
      });
      model("kagami", { res: 88, h: 1.58, hit: 0.85 }, (m) => {
        const fr = 6042688, fr2 = 9064528, gold = 14724170, cl4 = 15918274, cl22 = 4860980, gls = 8368328;
        m.bone("body", [0, 0.12, 0]).bone("face", [0, 0.92, 0.06], "body").bone("eA", [-0.065, 0.97, 0.11], "face").bone("eB", [0.065, 0.96, 0.11], "face").bone("mo", [0, 0.82, 0.11], "face").boneLR("ca", [0.24, 1.28, 0.03], "body").boneLR("cb", [0.33, 0.98, 0.03], "body").boneLR("cc", [0.32, 0.66, 0.03], "body").boneLR("foot", [0.17, 0.2, 0.02], "body").bone("crest", [0, 1.42, 0], "body");
        m.on("body").k(0).col(gls, 0.1).ell(0, 0.86, 0, 0.285, 0.5, 0.035).col(13626098, 0.2).box(-0.1, 1.05, 0.03, 0.022, 0.4, 0.05, 4e-3, { paint: true, rot: [0, 0, -32] }).box(-0.02, 0.98, 0.03, 0.01, 0.4, 0.05, 3e-3, { paint: true, rot: [0, 0, -32] });
        m.col(2375770);
        for (const [a, b, c, d] of [[0.24, 0.62, 0.12, 0.7], [0.12, 0.7, 0.16, 0.82], [0.12, 0.7, 0, 0.66], [0, 0.66, -0.04, 0.56], [0.16, 0.82, 0.27, 0.86]]) m.cap(a, b, 0.03, c, d, 0.03, 0.0105, { paint: true });
        m.k(0.012).col(fr);
        ring2(16, (s, c, i, a) => {
          const b = a + TAU2 / 16;
          m.cap(s * 0.315, 0.86 + c * 0.53, 0, S3(b) * 0.315, 0.86 + C3(b) * 0.53, 0, 0.054);
        });
        m.k(4e-3).col(gold, 0.05);
        ring2(16, (s, c, i, a) => {
          const b = a + TAU2 / 16;
          m.cap(s * 0.285, 0.86 + c * 0.498, 0.045, S3(b) * 0.285, 0.86 + C3(b) * 0.498, 0.045, 0.017);
        });
        m.k(0.02).col(fr2).ell(0, 0.86, -0.05, 0.29, 0.5, 0.03);
        m.on("crest").k(0.015).col(fr2).cap(0, 1.41, 0, 0.12, 1.45, 0, 0.055, 0.03, { mir: true }).cap(0.12, 1.45, 0, 0.17, 1.53, 0, 0.032, 0.014, { mir: true }).cap(0, 1.42, 0, 0, 1.56, 0, 0.055, 0.02).k(0).col(gold, 0.05).ball(0, 1.46, 0.05, 0.034).col(13119562, 0.5).ball(0, 1.46, 0.068, 0.024);
        m.on("body").k(0.02).col(fr).cap(-0.2, 0.25, 0, 0.2, 0.25, 0, 0.05).col(fr2).cap(0, 0.3, 0, 0, 0.2, 0.02, 0.06, 0.04);
        m.on("footL").k(0.02).col(fr).cap(0.17, 0.25, 0, 0.23, 0.1, 0.03, 0.05, 0.045, { mir: true }).k(8e-3).col(cl4);
        for (const a of [-30, 6, 42]) m.cap(0.235, 0.07, 0.05, 0.235 + S3(a * D3) * 0.13, 0.02, 0.05 + C3(a * D3) * 0.14, 0.032, 8e-3, { mir: true });
        const claw = (b, x, y, l) => {
          const n = Math.hypot(x / 0.31, (y - 0.86) / 0.53), X = x / n, Y = 0.86 + (y - 0.86) / n, dx = X / 0.31, dy = (Y - 0.86) / 0.53, k = Math.hypot(dx, dy);
          const ux = dx / k, uy = dy / k;
          m.on(b).k(0.012).col(cl22).cap(X, Y, 0.02, X + ux * 0.09 * l, Y + uy * 0.09 * l, 0.06, 0.036, 0.03, { mir: true }).k(6e-3).col(cl4).cap(X + ux * 0.09 * l, Y + uy * 0.09 * l, 0.06, X + ux * 0.1 * l, Y + uy * 0.1 * l, 0.17 * l, 0.029, 0.02, { mir: true }).cap(X + ux * 0.1 * l, Y + uy * 0.1 * l, 0.17 * l, X + ux * 0.045 * l, Y + uy * 0.045 * l, 0.26 * l, 0.02, 6e-3, { mir: true });
        };
        claw("caL", 0.12, 1.35, 0.85);
        claw("caL", 0.235, 1.22, 1.05);
        claw("cbL", 0.3, 1.05, 1.1);
        claw("cbL", 0.32, 0.87, 1.05);
        claw("ccL", 0.3, 0.68, 1.1);
        claw("ccL", 0.235, 0.5, 0.95);
        m.on("face").k(0.03).col(14478576, 0.1).ell(0, 0.93, 0.075, 0.135, 0.18, 0.036).ell(0, 0.8, 0.07, 0.085, 0.08, 0.034).k(0.012).cap(0, 0.97, 0.1, 0, 0.89, 0.115, 0.016, 0.022);
        m.k(0).col(9417928).ell(-0.07, 0.88, 0.1, 0.034, 0.02, 0.03, { paint: true, mir: true });
        m.on("eA").col(857124).ell(-0.062, 0.962, 0.122, 0.034, 0.042, 0.015).col(11465983, 1).ball(-0.058, 0.955, 0.138, 0.0145).on("eB").col(857124).k(4e-3).cap(0.03, 0.955, 0.122, 0.062, 0.982, 0.124, 0.012, 0.014).cap(0.062, 0.982, 0.124, 0.096, 0.952, 0.115, 0.014, 0.01);
        m.on("mo").col(857124).k(4e-3).cap(-0.062, 0.838, 0.118, -0.02, 0.808, 0.124, 0.01, 0.017).cap(-0.02, 0.808, 0.124, 0.03, 0.808, 0.124, 0.017, 0.017).cap(0.03, 0.808, 0.124, 0.075, 0.85, 0.112, 0.017, 9e-3);
      }, (t, s) => {
        const q = read(s), a = S3(t * 1.2), up = q.c, snap = q.h, wk = S3(q.p) * q.m, dx = S3(t * 0.62) * 0.1 * (1 - max(up, q.w, q.h, q.u)), dy = S3(t * 0.47 + 1) * 0.1 * (1 - max(up, q.w, q.h)), rip = (o) => S3(t * 2.6 - o) * 0.12;
        const cl4 = (k, o, ax) => {
          const c = -(rip(o) + 0.1) - up * 0.75 - q.w * 0.7 + snap * 1.05 + q.g * 0.95 - q.u * 0.5 + q.d * 0.5 + S3(t * 27 + o) * 0.06 * up;
          return { r: ax ? [c, 0, 0] : [0, -k * c, 0] };
        };
        const bl = max(0.05, 1 - now(t, 5.3, 0.25) - q.sl * 0.9 - q.d);
        return {
          root: { p: [quake(t, 7e-3) * up, q.j * 0.14, -0.14 * q.w + 0.5 * q.h - 0.12 * q.u], r: [-0.2 * q.w + 0.3 * q.h - 0.24 * q.u - up * 0.1 - q.d * 0.4 + 0.02 * a, S3(t * 0.8) * 0.16 * q.i, S3(t * 2.8) * 0.12 * q.z + wk * 0.1 + a * 0.03 * q.i + q.d * 0.5] },
          body: { s: [1, 1 - q.w * 0.04 - q.g * 0.05, 1], p: [0, -q.g * 0.03 - q.d * 0.1, 0] },
          face: { p: [dx, dy - q.d * 0.2, -0.012 + up * 0.13 + q.h * 0.1 - q.g * 0.045 - q.u * 0.03 + q.w * -0.02 - q.d * 0.1], r: [0, dx * 2, S3(t * 0.7) * 0.12 * q.i + q.z * S3(t * 2.8) * 0.5], s: 1 + up * 0.42 + q.h * 0.25 - q.g * 0.15 - q.d * 0.5 },
          eA: { s: [1 + up * 0.3, bl * (1 + up * 0.45 - q.u * 0.7), 1] },
          eB: { s: [1, 1 + up * 0.25, 1], r: [0, 0, S3(t * 0.9) * 0.1] },
          mo: { s: [1 + S3(t * 1.1) * 0.08 + up * 0.2, 1 + up * 1.5 + q.h * 1.4 + q.u * 0.8, 1], r: [0, 0, q.u * 0.3] },
          caL: cl4(1, 0, 1),
          caR: cl4(-1, 0.3, 1),
          cbL: cl4(1, 0.9),
          cbR: cl4(-1, 1.2),
          ccL: cl4(1, 1.8),
          ccR: cl4(-1, 2.1),
          crest: { s: [1, 1 + a * 0.02 + up * 0.1, 1] },
          footL: { r: [-wk * 0.5 + max(0, S3(t * 1.2)) * -0.12 * q.i, 0, q.d * 0.4], p: [0, max(0, S3(t * 1.2)) * 0.015 * q.i, 0] },
          footR: { r: [wk * 0.5 + max(0, -S3(t * 1.2)) * -0.12 * q.i, 0, -q.d * 0.4], p: [0, max(0, -S3(t * 1.2)) * 0.015 * q.i, 0] }
        };
      });
      model("sasori", { res: 80, h: 1.03, hit: 0.35 }, (m) => {
        const b1 = 8007498, b2 = 11029084, b3 = 4857656, jt = 14715514, sl = 12103104, sl2 = 13143974;
        m.bone("body", [0, 0.2, 0]).boneLR("arm", [0.13, 0.2, 0.2], "body").boneLR("claw", [0.33, 0.24, 0.34], "arm").boneLR("fing", [0.25, 0.25, 0.5], "claw").boneLR("la", [0.14, 0.2, 0.06], "body").boneLR("lb", [0.15, 0.2, -0.08], "body").bone("cry", [0, 0.28, -0.08], "body").bone("s1", [0, 0.24, -0.32], "body").bone("s2", [0, 0.44, -0.52], "s1").bone("s3", [0, 0.72, -0.54], "s2").bone("s4", [0, 0.92, -0.38], "s3").boneLR("jaw", [0.035, 0.17, 0.3], "body");
        m.on("body").k(0.03).col(b1).ell(0, 0.2, 0.14, 0.165, 0.09, 0.175).ell(0, 0.215, -0.06, 0.185, 0.1, 0.15).ell(0, 0.22, -0.2, 0.15, 0.092, 0.13).k(0).col(b2).ell(0, 0.25, 0.15, 0.1, 0.06, 0.12, { paint: true });
        for (const z of [0.01, -0.1, -0.2]) m.torus(0, 0.2, z, 0.16, 0.02, { paint: true, rot: [90, 0, 0], sc: [1.1, 1, 0.8] });
        m.on("jawL").k(8e-3).col(jt).cap(0.035, 0.17, 0.28, 0.055, 0.13, 0.37, 0.03, 0.014, { mir: true });
        m.on("body").k(0).col(16765502, 1).ell(0.045, 0.245, 0.3, 0.024, 0.022, 0.014, { mir: true, rot: [0, 0, 20] }).ball(0.1, 0.232, 0.272, 0.0145, { mir: true });
        m.on("armL").k(0.02).col(b2).cap(0.13, 0.19, 0.2, 0.27, 0.24, 0.24, 0.042, 0.04, { mir: true }).col(jt).ball(0.28, 0.24, 0.25, 0.046, { mir: true }).col(b2).cap(0.28, 0.24, 0.25, 0.33, 0.24, 0.35, 0.038, 0.042, { mir: true });
        const K2 = frame(m, [0.335 * -0.38, 0.25 * -0.38, 0.36 * -0.38], [0, 0, 0], 1.38);
        K2.on("clawL").k(0.025).col(b1).ell(0.335, 0.25, 0.43, 0.078, 0.068, 0.095, { mir: true }).k(0.015).cap(0.375, 0.25, 0.49, 0.355, 0.26, 0.66, 0.044, 0.011, { mir: true }).on("fingL").cap(0.29, 0.25, 0.48, 0.255, 0.26, 0.62, 0.036, 0.01, { mir: true });
        K2.k(0).col(jt).on("clawL").cap(0.362, 0.255, 0.6, 0.355, 0.26, 0.67, 0.032, 0.014, { paint: true, mir: true }).ball(0.36, 0.305, 0.43, 0.024, { paint: true, mir: true }).on("fingL").cap(0.265, 0.255, 0.57, 0.255, 0.26, 0.63, 0.03, 0.014, { paint: true, mir: true });
        for (const [b, z, zz, w] of [["laL", 0.12, 0.2, 0.4], ["lbL", 0.02, 0.02, 0.45], ["laL", -0.08, -0.16, 0.44], ["lbL", -0.17, -0.33, 0.39]]) m.on(b).k(0.01).col(b2).cap(0.13, 0.2, z, w * 0.7, 0.32, (z + zz) / 2, 0.03, 0.024, { mir: true }).col(b3).cap(w * 0.7, 0.32, (z + zz) / 2, w, 0.01, zz, 0.024, 0.01, { mir: true });
        const seg2 = [[0, 0.24, -0.3, 0.09], [0, 0.34, -0.45, 0.08], [0, 0.49, -0.545, 0.072], [0, 0.66, -0.57, 0.064], [0, 0.81, -0.51, 0.058], [0, 0.92, -0.39, 0.052]];
        seg2.forEach(([x, y, z, r], i) => {
          m.on(["s1", "s1", "s2", "s2", "s3", "s3"][i]).k(0.012).col(i % 2 ? b2 : b1).ball(x, y, z, r);
          if (i) {
            const p = seg2[i - 1];
            m.k(0.01).col(b3).cap(p[0], p[1], p[2], x, y, z, r * 0.62);
          }
        });
        m.on("s4").k(0.012).col(b1).ell(0, 0.95, -0.27, 0.058, 0.062, 0.075).k(0).col(sl2, 0.2).cone(0, 0.87, -0.13, 0.05, 3e-3, 0.12, 3e-3, { rot: [118, 0, 0] }).col(sl, 0.12).box(0.03, 0.99, -0.24, 0.034, 0.034, 0.034, 4e-3, { rot: [30, 20, 40] });
        m.on("cry").k(0);
        for (const [x, y, z, r, a, b, c, k] of [[0, 0.37, -0.09, 0.085, 28, 34, 12, 0], [0.1, 0.33, -0.02, 0.058, 40, 10, -30, 1], [-0.1, 0.335, -0.05, 0.062, 20, -34, 36, 0], [0.07, 0.34, -0.18, 0.056, -20, 40, -24, 0], [-0.07, 0.33, -0.18, 0.05, 50, 8, 30, 1], [0, 0.345, 0.04, 0.046, 12, 50, 34, 1], [0.14, 0.27, -0.11, 0.042, 30, 30, -44, 0], [-0.145, 0.27, -0.12, 0.04, 8, 20, 50, 1], [0, 0.29, -0.27, 0.038, 34, 44, 4, 0], [0.01, 0.48, -0.1, 0.042, 50, 20, 30, 1]]) m.col(k ? sl2 : sl, k ? 0.08 : 0.04).box(x, y, z, r, r, r, 4e-3, { rot: [a, b, c] });
      }, (t, s) => {
        const q = read(s), a = S3(t * 1.6), up = q.c, step = S3(t * 6) * hold(t, 4.6, 1.3) * q.i, wk = S3(q.p) * q.m, snip = max(now(t, 3.1, 0.22), now(t, 3.1, 0.22, -0.27)), tw = S3(t * 1.6 - 0.7);
        const curl = -0.32 * q.w + 1 * q.h - up * 0.22 - q.d * 0.5 + q.g * 0.5, leg = (k, n) => ({ r: [0, n * k * (step * 0.16 + wk * 0.4), k * (max(0, n * step) * 0.25 + max(0, n * wk) * 0.3 - q.w * 0.2 - q.g * 0.3 + q.d * 0.5 + up * 0.16)] });
        const arm = (k) => ({ r: [-0.5 * up - 0.3 * q.w + S3(t * 1.3 + k) * 0.05, k * (0.16 - 0.7 * q.g + 0.3 * q.w - 0.5 * q.h + up * 0.2 + S3(t * 1.1 + k) * 0.08), k * (0.12 * up + q.u * 0.3)] }), cl4 = (k) => ({ r: [-0.62 + 0.5 * q.h - 0.1 * up + S3(t * 1.7 + k * 2) * 0.08, k * (0.42 - 0.8 * q.g - 0.3 * q.h), k * -0.25] }), fi = (k) => ({ r: [0, -k * (0.12 + snip * 0.45 * q.i + up * (0.5 + A2(S3(t * 9)) * 0.3) + q.w * 0.4 - q.h * 0.15 + q.u * 0.4), 0] });
        return {
          root: { p: [step * 0.012 + quake(t, 0.01) * up, q.j * 0.07, -0.14 * q.w + 0.46 * q.h - 0.13 * q.u], r: [-0.07 * q.w + 0.12 * q.h - 0.16 * q.u, S3(t * 0.7) * 0.12 * q.i, S3(t * 3.2) * 0.14 * q.z + q.d * 0.12] },
          body: { p: [0, a * 8e-3 - q.w * 0.04 - q.g * 0.07 - q.d * 0.1 + up * 0.04, 0], r: [-0.14 * up + 0.1 * q.h, wk * 0.08, 0] },
          armL: arm(1),
          armR: arm(-1),
          clawL: cl4(1),
          clawR: cl4(-1),
          fingL: fi(1),
          fingR: fi(-1),
          laL: leg(1, 1),
          laR: leg(-1, -1),
          lbL: leg(1, -1),
          lbR: leg(-1, 1),
          s1: { r: [curl * 0.55 + a * 0.03, tw * 0.1, tw * 0.05 + q.z * S3(t * 3.2) * 0.3] },
          s2: { r: [curl * 0.7 + tw * 0.05, 0, S3(t * 1.6 - 1.2) * 0.1 + q.d * 0.5] },
          s3: { r: [curl * 0.55 + S3(t * 1.6 - 1.4) * 0.06 + up * S3(t * 28) * 0.05 - up * 0.2, 0, S3(t * 1.6 - 1.8) * 0.14 + q.d * 0.5] },
          s4: { r: [-0.3 * curl + S3(t * 1.6 - 2) * 0.1 - up * 0.35 + q.w * -0.3, 0, S3(t * 1.6 - 2.3) * 0.16], s: 1 + up * 0.3 },
          cry: { s: 1 + up * (0.42 + S3(t * 9) * 0.04) + S3(t * 1.6) * 0.012 - q.d * 0.25, p: [0, up * 0.015, 0] },
          jawL: { r: [0, S3(t * 5) * 0.15 * q.i + up * 0.4, 0] },
          jawR: { r: [0, -S3(t * 5) * 0.15 * q.i - up * 0.4, 0] }
        };
      });
      model("shiobito", { res: 66, h: 1.22, hit: 0.65 }, (m) => {
        const s1 = 11050156, s2 = 8681103, s3 = 12880536, hat = 12157487, hat2 = 8214054, red = 11026479, vd = 1840168;
        m.bone("base", [0, 0.04, 0]).bone("torso", [0, 0.32, 0], "base").bone("head", [0, 0.86, 0.03], "torso").bone("jaw", [0, 0.88, 0.13], "head").boneLR("eye", [0.068, 0.985, 0.18], "head").bone("arm", [-0.2, 0.74, 0.02], "torso").bone("fore", [-0.36, 0.52, 0.1], "arm").bone("stub", [0.2, 0.74, 0.02], "torso").bone("ch", [0.36, 0.52, 0.06], "torso").bone("hat", [0, 1.06, 0.02], "head").bone("cube", [0.08, 0.72, -0.12], "torso");
        m.on("base").k(0.06).col(s1).cone(0, 0.13, 0, 0.36, 0.2, 0.13, 0.05, { sc: [1, 1, 0.9] }).k(0.02).col(s2).ell(-0.27, 0.06, 0.17, 0.11, 0.07, 0.1).ell(0.26, 0.05, 0.2, 0.09, 0.06, 0.08).ell(0.1, 0.045, 0.3, 0.08, 0.05, 0.06);
        m.k(0).col(s1).box(0.31, 0.06, 0.02, 0.05, 0.05, 0.05, 4e-3, { rot: [20, 30, 10] }).box(-0.3, 0.05, -0.06, 0.045, 0.045, 0.045, 4e-3, { rot: [10, 50, 30] }).box(-0.12, 0.05, 0.33, 0.035, 0.035, 0.035, 4e-3, { rot: [40, 20, 0] });
        m.on("torso").k(0.06).col(s1).cap(0, 0.3, 0, 0, 0.7, 0, 0.19, 0.185).ell(0, 0.74, 0, 0.235, 0.1, 0.15).k(0.02).col(s3).ell(0.13, 0.46, 0.12, 0.075, 0.065, 0.08, { sub: true }).col(s2).ell(-0.1, 0.36, 0.16, 0.06, 0.05, 0.05, { sub: true });
        m.k(4e-3).col(13215859).cap(-0.1, 0.8, 0.13, -0.075, 0.665, 0.2, 0.0115).cap(-0.02, 0.8, 0.15, -0.055, 0.665, 0.2, 0.0115).k(0).col(10120256).box(-0.065, 0.6, 0.208, 0.046, 0.064, 0.0145, 6e-3, { rot: [-4, 0, 6] }).col(3810848).box(-0.065, 0.615, 0.222, 0.024, 6e-3, 0.014, 2e-3, { paint: true, rot: [0, 0, 6] }).box(-0.066, 0.59, 0.222, 6e-3, 0.034, 0.014, 2e-3, { paint: true, rot: [0, 0, 6] });
        m.k(6e-3).col(s3).cap(0.12, 0.56, 0.2, 0.06, 0.64, 0.22, 0.016, 0.01, { sub: true }).cap(0.17, 0.4, 0.17, 0.13, 0.3, 0.19, 0.014, 9e-3, { sub: true });
        m.k(0.02).col(s2);
        for (const [x, y, z, l] of [[-0.16, 0.34, 0.1, 0.09], [0.18, 0.36, 0.02, 0.1], [0.03, 0.33, 0.18, 0.08]]) m.cap(x, y, z, x * 1.05, y - l, z * 1.05, 0.035, 0.012);
        m.k(0.012).col(red);
        ring2(10, (s, c, i, a) => {
          const b = a + TAU2 / 10;
          m.cap(s * 0.135, 0.825 + c * -0.02, c * 0.125, S3(b) * 0.135, 0.825 + C3(b) * -0.02, C3(b) * 0.125, 0.036);
        });
        m.cap(0.07, 0.8, 0.13, 0.1, 0.67, 0.185, 0.038, 0.02).cap(0.05, 0.8, 0.14, 0.02, 0.7, 0.195, 0.034, 0.016);
        m.on("head").k(0.04).col(s1).ell(0, 0.965, 0.03, 0.165, 0.165, 0.155).k(0.02).cap(0.03, 1.04, 0.172, 0.12, 1.025, 0.13, 0.03, 0.024, { mir: true }).k(0.012).col(s2).cap(0.075, 0.94, 0.178, 0.085, 0.85, 0.165, 0.017, 0.023, { mir: true }).k(0.01).col(s1).ball(0, 0.925, 0.19, 0.024);
        m.k(0).col(vd).ell(0.068, 0.975, 0.163, 0.038, 0.045, 0.03, { mir: true }).ell(0, 0.865, 0.165, 0.026, 0.033, 0.022).k(8e-3).col(s3).ell(-0.165, 0.92, 0.07, 0.045, 0.055, 0.06, { sub: true });
        m.on("eyeL").k(0).col(10475775, 1).ball(0.068, 0.97, 0.208, 0.0175, { mir: true });
        m.on("jaw").k(0.012).col(s1).ell(0, 0.815, 0.14, 0.055, 0.028, 0.036);
        m.on("hat").k(0.012).col(hat).ell(0, 1.085, 0.015, 0.195, 0.125, 0.185).cyl(0, 1.06, 0.03, 0.225, 0.0165, 8e-3).k(0.01).cap(0, 1.12, 0.19, 0, 1.2, -0.02, 0.026).cap(0, 1.2, -0.02, 0, 1.12, -0.17, 0.026).col(hat2).ball(0.12, 1.18, 0.08, 0.062, { sub: true }).k(0).ball(-0.13, 1.1, 0.12, 0.05, { paint: true }).ball(0.16, 1.07, -0.04, 0.05, { paint: true });
        m.k(4e-3).col(4867664).cyl(0, 1.12, 0.205, 0.05, 0.032, 8e-3, { rot: [80, 0, 0] }).k(0).col(15255696, 0.3).ell(0, 1.125, 0.236, 0.034, 0.034, 0.012);
        m.on("arm").k(0.035).col(s1).cap(-0.2, 0.74, 0.02, -0.37, 0.53, 0.09, 0.078, 0.07).on("fore").cap(-0.37, 0.53, 0.09, -0.4, 0.32, 0.17, 0.072, 0.085).ell(-0.4, 0.25, 0.2, 0.1, 0.095, 0.095).k(0.018).col(s2).cap(-0.44, 0.2, 0.26, -0.45, 0.11, 0.3, 0.036, 0.016).cap(-0.38, 0.19, 0.28, -0.375, 0.09, 0.32, 0.036, 0.015).cap(-0.33, 0.22, 0.25, -0.3, 0.13, 0.28, 0.034, 0.014).cap(-0.42, 0.42, 0.14, -0.46, 0.33, 0.13, 0.03, 0.01);
        m.on("stub").k(0.03).col(s1).cap(0.2, 0.74, 0.02, 0.31, 0.63, 0.04, 0.078, 0.058).k(4e-3).col(s3).ball(0.355, 0.585, 0.05, 0.05, { sub: true });
        m.on("ch").k(0).col(s1).box(0.37, 0.52, 0.06, 0.04, 0.034, 0.036, 8e-3, { rot: [20, 40, 30] }).box(0.4, 0.43, 0.09, 0.036, 0.03, 0.034, 8e-3, { rot: [50, 10, 20] }).col(s3).box(0.37, 0.35, 0.12, 0.028, 0.028, 0.028, 6e-3, { rot: [10, 60, 40] }).col(s1).box(0.42, 0.28, 0.14, 0.034, 0.026, 0.03, 6e-3, { rot: [30, 30, 0] }).box(0.38, 0.2, 0.15, 0.022, 0.022, 0.022, 4e-3, { rot: [0, 40, 50] });
        m.on("cube").k(0).col(12168900, 0.04).box(0.16, 0.84, -0.05, 0.06, 0.06, 0.06, 4e-3, { rot: [30, 24, 40] }).box(0.09, 0.8, -0.14, 0.07, 0.07, 0.07, 4e-3, { rot: [20, 50, 16] }).col(s3, 0.05).box(0.22, 0.8, -0.08, 0.038, 0.038, 0.038, 4e-3, { rot: [44, 10, 20] }).box(-0.02, 0.74, -0.18, 0.05, 0.05, 0.05, 4e-3, { rot: [16, 30, 34] });
      }, (t, s) => {
        const q = read(s), a = S3(t * 1.1), b = S3(t * 1.1 - 0.9), up = q.c, wk = S3(q.p) * q.m, fall = cyc(t, 3.2, 0) / 3.2;
        return {
          root: { p: [quake(t, 9e-3) * up + a * 0.012 * q.i, 0, -0.12 * q.w + 0.5 * q.h - 0.13 * q.u], r: [0, 0, 0] },
          base: { r: [q.h * 0.12, a * 0.05, wk * 0.06], s: [1 + q.d * 0.3 + b * 8e-3, 1 - q.d * 0.45, 1 + q.d * 0.3] },
          torso: { r: [0.06 - 0.26 * q.w + 0.42 * q.h - 0.28 * q.u - up * 0.2 + q.g * 0.4 + q.z * 0.2 + q.d * 0.5 + b * 0.025, a * 0.07 - q.w * 0.4 + q.h * 0.5, a * 0.05 + S3(t * 2.7) * 0.14 * q.z - q.d * 0.4], s: [1 + up * 0.07, 1 - q.g * 0.1 - q.d * 0.3 + up * 0.05, 1 + up * 0.07] },
          head: { r: [0.1 + b * 0.04 - up * 0.35 + q.g * 0.3 + q.z * 0.35 - q.h * 0.3 - q.u * 0.15 + q.d * 0.5, S3(t * 0.5) * 0.25 * q.i, b * 0.07 + 0.06 + q.z * S3(t * 2.7 - 1) * 0.25] },
          jaw: { p: [0, -0.01 - max(0, S3(t * 0.9)) * 0.012 - up * 0.045 - q.h * 0.04 - q.u * 0.03, 0] },
          eyeL: { s: max(0.03, (1 + S3(t * 7) * 0.1 + up * 0.8 + q.h * 0.5) * (1 - q.d) * (1 - now(t, 5, 0.3)) - q.sl * 0.9 - q.z * 0.4) },
          eyeR: { s: max(0.03, (0.8 + S3(t * 6 + 1) * 0.1 + up * 0.8 + q.h * 0.5) * (1 - q.d) * (1 - now(t, 5, 0.3)) - q.sl * 0.7 - q.z * 0.4) },
          arm: { r: [-0.18 + a * 0.06 - 2.15 * q.w + 0.1 * q.h - up * 2.35 - q.g * 0.7 + q.z * 0.1, q.g * 0.5, -0.06 - b * 0.05 - q.u * 0.4 - up * 0.12] },
          fore: { r: [-0.25 + b * 0.1 - 0.5 * q.w - 0.35 * q.h - up * 0.4 - q.g * 0.9, 0, -up * 0.05] },
          stub: { r: [-0.1 - b * 0.1 - up * 1.4 - q.w * 0.4, 0, 0.08 + a * 0.06 + up * 0.3 + q.u * 0.4] },
          ch: { p: [b * 0.012, -0.03 * smooth(fall) * q.i + S3(t * 1.7) * 0.012 + up * 0.34 - q.d * 0.3, up * 0.3 + q.h * 0.1], r: [up * -1.1 + S3(t * 0.9) * 0.08, S3(t * 0.7) * 0.25 + up * t * 1.5 % TAU2, a * 0.08], s: 1 + up * 0.25 - q.d * 0.6 },
          hat: { r: [-0.06 + S3(t * 1.1 - 1.6) * 0.04 + q.h * 0.2 - q.u * 0.35 + q.d * 0.4, 0, -0.1 + q.z * 0.2], p: [0, q.u * 0.04 + q.j * 0.03, 0] },
          cube: { s: 1 + up * 0.3 - q.d * 0.2 }
        };
      });
      model("honewatari", { res: 88, h: 1.4, fly: 0.3, hit: 0.6 }, (m) => {
        const bo = 11773318, bo2 = 8615006, bo3 = 13352863, fe = 2898536, fe2 = 5071520, soc = 1380380, K2 = 1.3, by2 = (x, y, z) => [x * K2, 0.58 + (y - 0.58) * K2, z * K2], wy = (x, y, z) => [0.031 + x * 0.86, 0.125 + y * 0.86, 9e-3 + z * 0.86];
        m.bone("body", [0, 0.58, 0]).bone("n1", by2(0, 0.66, 0.1), "body").bone("n2", by2(0, 0.82, 0.19), "n1").bone("head", by2(0, 1, 0.3), "n2").bone("jaw", by2(0, 0.985, 0.38), "head").boneLR("w1", wy(0.07, 0.68, 0.02), "body").boneLR("w2", wy(0.4, 0.9, -0.08), "w1").boneLR("w3", wy(0.76, 1.1, -0.04), "w2").bone("tail", by2(0, 0.56, -0.38), "body").bone("heart", by2(0, 0.5, -0.04), "body").boneLR("leg", by2(0.07, 0.5, -0.28), "body");
        const B2 = frame(m, [0, 0.58 * (1 - K2), 0], [0, 0, 0], K2), W = frame(m, [0.031, 0.125, 9e-3], [0, 0, 0], 0.86);
        B2.on("head").k(0.03).col(bo).ell(0, 1.05, 0.38, 0.098, 0.092, 0.115).ell(0, 1, 0.33, 0.07, 0.06, 0.08).k(0.02).cap(0, 1.03, 0.45, 0, 0.95, 0.72, 0.054, 0.028).cap(0, 0.95, 0.72, 0, 0.87, 0.84, 0.028, 9e-3).k(0).col(bo2).cap(0.022, 1.045, 0.55, 0.018, 0.985, 0.7, 0.012, 7e-3, { paint: true, mir: true });
        B2.k(0).col(soc).ell(0.072, 1.062, 0.434, 0.034, 0.038, 0.034, { mir: true }).k(0.01).col(bo3).cap(0.05, 1.118, 0.445, 0.104, 1.092, 0.385, 0.02, 0.013, { mir: true }).k(0).col(16747050, 1).ball(0.092, 1.062, 0.464, 0.016, { mir: true });
        B2.on("jaw").k(0.012).col(bo).cap(0.035, 0.98, 0.36, 0, 0.935, 0.54, 0.021, 0.021, { mir: true }).cap(0, 0.935, 0.54, 0, 0.862, 0.76, 0.021, 8e-3);
        B2.on("head").k(0.01).col(fe2).cap(0, 1.12, 0.32, 0, 1.22, 0.16, 0.024, 8e-3).cap(0.02, 1.12, 0.3, 0.06, 1.19, 0.12, 0.02, 7e-3, { mir: true });
        [["n1", 0.66, 0.1, 0.05], ["n1", 0.74, 0.155, 0.047], ["n2", 0.82, 0.19, 0.045], ["n2", 0.9, 0.215, 0.043], ["n2", 0.97, 0.26, 0.041]].forEach(([b, y, z, r], i) => {
          B2.on(b).k(0.014).col(i % 2 ? bo2 : bo).ell(0, y, z, r * 1.15, r * 0.84, r).k(6e-3).col(bo).cap(0, y, z - r * 0.6, 0, y + 0.012, z - r * 1.8, 0.016, 8e-3);
        });
        B2.on("body").k(0.015).col(bo2).cap(0, 0.665, 0.06, 0, 0.61, -0.3, 0.04, 0.042);
        for (let i = 0; i < 3; i++) B2.k(6e-3).col(bo).cap(0, 0.665 - i * 0.018, 0 - i * 0.11, 0, 0.74 - i * 0.02, -0.04 - i * 0.11, 0.02, 0.012);
        for (let i = 0; i < 4; i++) {
          const z = 0.07 - i * 0.1, w = 0.15 - A2(i - 1.2) * 0.02, y = 0.655 - i * 0.012;
          B2.k(8e-3).col(i % 2 ? bo : bo3);
          line(B2, [[0.01, y, z, 0.022], [w * 0.84, y - 0.035, z + 8e-3, 0.021], [w, y - 0.15, z + 0.03, 0.02], [0.03, y - 0.285 + i * 0.022, z + 0.07, 0.017]], { mir: true });
        }
        B2.k(0.015).col(bo).cap(0, 0.375, 0.16, 0, 0.42, -0.18, 0.022, 0.015).ell(0, 0.345, 0.06, 0.015, 0.055, 0.11).k(0.012).cap(0.02, 0.66, 0.08, 0.11, 0.66, 0.08, 0.024, 0.028, { mir: true }).k(0.02).ell(0, 0.575, -0.34, 0.09, 0.055, 0.09);
        B2.on("heart").k(0.012).col(4180216, 0.85).ball(0, 0.485, -0.03, 0.055).cap(0, 0.5, -0.03, 0, 0.605, -0.045, 0.044, 6e-3).k(0).col(15794175, 1).ball(0, 0.475, 0, 0.032);
        W.on("w1L").k(0.012).col(bo).cap(0.07, 0.68, 0.02, 0.4, 0.9, -0.08, 0.042, 0.036, { mir: true }).col(bo3).ball(0.4, 0.9, -0.08, 0.05, { mir: true });
        W.on("w2L").k(0.01).col(bo).cap(0.4, 0.915, -0.065, 0.75, 1.13, -0.02, 0.027, 0.025, { mir: true }).cap(0.4, 0.865, -0.12, 0.75, 1.06, -0.08, 0.031, 0.023, { mir: true }).col(bo3).ball(0.76, 1.095, -0.045, 0.042, { mir: true });
        W.on("w3L").k(0.01).col(bo).cap(0.76, 1.1, -0.045, 0.93, 1.13, -0.05, 0.032, 0.021, { mir: true }).cap(0.93, 1.13, -0.05, 1.06, 1.08, -0.08, 0.021, 9e-3, { mir: true }).cap(0.77, 1.11, -0.03, 0.85, 1.21, 0.02, 0.02, 9e-3, { mir: true });
        const Q = [["w1", 0.2, 0.765, -0.04, 0.19, 0.47, -0.18, 1], ["w1", 0.31, 0.835, -0.07, 0.33, 0.48, -0.22, 2], ["w2", 0.43, 0.88, -0.12, 0.47, 0.48, -0.26, 1], ["w2", 0.54, 0.945, -0.11, 0.61, 0.53, -0.27, 0], ["w2", 0.65, 1.01, -0.1, 0.76, 0.6, -0.25, 2], ["w3", 0.77, 1.07, -0.08, 0.91, 0.69, -0.22, 1], ["w3", 0.87, 1.11, -0.055, 1.04, 0.78, -0.18, 2], ["w3", 0.98, 1.11, -0.06, 1.16, 0.88, -0.15, 1]];
        for (const [b, x, y, z, X, Y, Z, v] of Q) {
          W.on(b + "L").k(6e-3).col(bo2).cap(x, y, z, X, Y, Z, 0.022, 0.016, { mir: true });
          if (!v) continue;
          const g = v > 1 ? 0.14 : 0.32, L = (p) => [x + (X - x) * p, y + (Y - y) * p, z + (Z - z) * p], a = L(g), c = L(1.02), an = Math.atan2(X - x, y - Y) / D3;
          W.k(4e-3).col(v > 1 ? fe2 : fe).ell((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2, 0.05, Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) / 2, 0.024, { mir: true, rot: [Math.atan2(z - Z, Math.hypot(X - x, y - Y)) / D3 * 0.9, 0, an] });
        }
        B2.on("tail").k(0.01).col(bo).cap(0, 0.57, -0.4, 0, 0.55, -0.5, 0.036, 0.026);
        for (const [a, l, v] of [[-32, 0.32, 1], [-11, 0.4, 1], [11, 0.4, 0], [32, 0.32, 1]]) {
          const x = S3(a * D3) * l, z = -0.48 - C3(a * D3) * l;
          B2.k(6e-3).col(bo2).cap(0, 0.55, -0.49, x, 0.5, z, 0.017, 9e-3);
          if (v) B2.k(4e-3).col(fe).ell(x * 0.7, 0.517, -0.48 - C3(a * D3) * l * 0.7, 0.045, 0.013, l * 0.32, { rot: [6, -a, 0] });
        }
        B2.on("legL").k(0.01).col(bo).cap(0.055, 0.54, -0.32, 0.085, 0.36, -0.26, 0.026, 0.021, { mir: true }).cap(0.085, 0.36, -0.26, 0.08, 0.2, -0.31, 0.02, 0.016, { mir: true });
        for (const a of [-34, 6, 40]) B2.k(6e-3).cap(0.08, 0.2, -0.31, 0.08 + S3(a * D3) * 0.08, 0.125, -0.26 + C3(a * D3) * 0.02, 0.016, 8e-3, { mir: true });
        B2.k(0).col(15249482, 0.15).cyl(0.082, 0.275, -0.287, 0.034, 0.022, 6e-3, { rot: [16, 0, 0] });
      }, (t, s) => {
        const q = read(s), sp = 2.5, f = S3(t * sp), f2 = S3(t * sp - 0.8), f3 = S3(t * sp - 1.5), up = q.c, o = 1 - max(up, q.w, q.h, q.g, q.d), d = q.d;
        const w = (k) => ({ r: [-0.1 * f * o - 0.25 * up + q.h * 0.3, k * (0.4 * q.h - 0.6 * q.g - 0.15 * up), k * (f * 0.3 * o + 0.5 * up + 0.5 * q.w - 0.75 * q.h - 0.55 * q.g + q.u * 0.3 - 1.2 * d + S3(t * 25) * 0.03 * up)] });
        const w2 = (k) => ({ r: [0, k * (-0.9 * q.g + 0.2 * q.h), k * (f2 * 0.26 * o + 0.3 * up + 0.25 * q.w - 0.2 * q.h - 1 * q.g - 0.4 * d)] }), w3 = (k) => ({ r: [0, k * -0.4 * q.g, k * (f3 * 0.3 * o + 0.32 * up + 0.3 * q.w - 0.15 * q.h - 0.8 * q.g - 0.3 * d)] });
        return {
          root: { p: [S3(t * 0.8) * 0.04 * q.i + quake(t, 8e-3) * up, -f * 0.05 * o + S3(t * 1.1) * 0.02 + up * 0.06 + q.w * 0.08 - q.h * 0.16 - d * 0.3 - q.z * 0.1, -0.2 * q.w + 0.7 * q.h - 0.16 * q.u], r: [-0.22 * q.w + 0.42 * q.h - 0.3 * q.u - up * 0.16, -0.32 * (1 - max(q.h, q.w)) + S3(t * 0.5) * 0.14 * q.i, S3(t * 0.8 - 0.5) * 0.07 * q.i + S3(t * 2.9) * 0.24 * q.z + d * 0.5] },
          body: { r: [f * 0.03 * o, 0, 0], p: [0, -d * 0.12, 0] },
          heart: { p: [0, S3(t * 1.7) * 0.012 - d * 0.1, 0], s: [1 + S3(t * 9) * 0.1 + up * 0.75 + q.h * 0.4 - d, 1 + S3(t * 7) * 0.15 + up * 1 + q.h * 0.5 - d, 1 + S3(t * 9) * 0.1 + up * 0.75 - d].map((v) => max(0.02, v)) },
          n1: { r: [-0.05 + f2 * 0.05 * o - 0.42 * up - 0.35 * q.w + 0.62 * q.h + 0.3 * q.g + q.z * 0.3 + 0.5 * d, S3(t * 0.55) * 0.14 * q.i, 0], p: [0, -d * 0.04, 0] },
          n2: { r: [f3 * 0.05 * o - 0.28 * up - 0.3 * q.w + 0.5 * q.h + 0.3 * q.g + 0.6 * d, S3(t * 0.55 - 0.5) * 0.2 * q.i, q.z * S3(t * 2.9) * 0.2], p: [0, -d * 0.08, d * 0.06] },
          head: { r: [0.06 - f3 * 0.06 * o + 0.62 * up + 0.5 * q.w - 0.72 * q.h + 0.2 * q.g + q.z * 0.3 - 0.3 * d - q.u * 0.3, -0.38 * q.i + S3(t * 0.55 - 1) * 0.24 * q.i, S3(t * 0.9) * 0.08 + q.z * S3(t * 2.9 - 0.5) * 0.3 + d * 0.8], p: [0, -d * 0.2, d * 0.12] },
          jaw: { r: [0.04 + now(t, 3.6, 0.4) * 0.3 * q.i + up * (0.5 + A2(S3(t * 17)) * 0.14) + q.w * 0.4 + q.j * 0.3 + q.u * 0.3 + d * 0.5, 0, 0] },
          w1L: w(1),
          w1R: w(-1),
          w2L: w2(1),
          w2R: w2(-1),
          w3L: w3(1),
          w3R: w3(-1),
          tail: { r: [f2 * 0.08 + up * 0.3 - q.h * 0.3 + d * 0.6, S3(t * 0.9) * 0.14, 0] },
          legL: { r: [S3(t * 1.6) * 0.12 - q.h * 0.9 + up * 0.4, 0, S3(t * 1.2) * 0.06 + d * 0.3] },
          legR: { r: [S3(t * 1.6 + 1) * 0.12 - q.h * 0.7 + up * 0.4, 0, S3(t * 1.2 + 1) * 0.06 - d * 0.3] }
        };
      });
      model("shiozame", { res: 70, h: 0.9, hit: 0.5 }, (m) => {
        const bk = 5005184, bk2 = 3820136, bl = 12167604, gum = 9056066, tooth = 15129808, salt = 10984372, salt2 = 13350084;
        m.bone("ring", [0, 0, 0]).bone("body", [0, 0.1, -0.2]).bone("head", [0, 0.52, 0.06], "body").bone("jaw", [0, 0.56, 0.2], "head").boneLR("eye", [0.17, 0.58, 0.15], "head").boneLR("fin", [0.22, 0.3, 0.04], "body").bone("dor", [0, 0.5, -0.3], "body").bone("tail", [0.42, 0, -0.78]);
        const F = frame(m, [0, 0.02, -0.22], [-52, 0, 0]);
        F.on("body").k(0.09).col(bk).cap(0, 0, -0.12, 0, 0.01, 0.2, 0.235, 0.26).on("head").cap(0, 0.01, 0.34, 0, 0.04, 0.66, 0.235, 0.16).k(0.07).cap(0, 0.06, 0.7, 0, 0.1, 0.93, 0.135, 0.07);
        F.on("body").k(0).col(bl).ell(0, -0.25, 0.12, 0.215, 0.2, 0.52, { paint: true }).on("head").ell(0, -0.12, 0.72, 0.15, 0.13, 0.3, { paint: true });
        F.col(bk2).ball(0.1, 0.24, 0.5, 0.05, { paint: true, mir: true }).ball(0.17, 0.16, 0.28, 0.045, { paint: true, mir: true }).ball(0.05, 0.26, 0.22, 0.055, { paint: true }).ball(-0.12, 0.24, 0.1, 0.06, { paint: true }).ball(-0.03, 0.2, 0.76, 0.035, { paint: true });
        F.on("head").k(0.02).col(gum).ell(0, -0.17, 0.6, 0.165, 0.115, 0.2, { sub: true }).k(0).col(2756380).ell(0, -0.13, 0.5, 0.1, 0.07, 0.1, { paint: true });
        F.on("jaw").k(0.03).col(bk);
        line(F, [[-0.18, -0.17, 0.34, 0.055], [-0.15, -0.245, 0.55, 0.04], [-0.06, -0.29, 0.73, 0.036], [0.06, -0.29, 0.73, 0.036], [0.15, -0.245, 0.55, 0.04], [0.18, -0.17, 0.34, 0.055]]);
        F.col(bl).k(0.03).ell(0, -0.275, 0.5, 0.13, 0.04, 0.22).k(0).col(gum).ell(0, -0.225, 0.53, 0.125, 0.03, 0.17, { paint: true });
        for (let i = 0; i < 7; i++) {
          const a = (i / 6 - 0.5) * 2.5, x = S3(a) * 0.135, z = 0.56 + C3(a) * 0.2;
          F.on("head").k(4e-3).col(tooth).cone(x, -0.125 + A2(x) * 0.1, z, 4e-3, 0.031, 0.05, 2e-3, { rot: [-14 * C3(a), 0, 12 * S3(a)] });
        }
        for (let i = 0; i < 6; i++) {
          const a = (i / 5 - 0.5) * 2.1, x = S3(a) * 0.13, z = 0.5 + C3(a) * 0.225;
          F.on("jaw").cone(x, -0.215 + A2(x) * 0.2, z, 0.028, 4e-3, 0.045, 2e-3, { rot: [10 * C3(a), 0, -10 * S3(a)] });
        }
        F.on("eyeL").k(4e-3).col(1183770).ell(0.158, 0.085, 0.66, 0.034, 0.044, 0.05, { mir: true }).k(0).col(16769626, 1).ball(0.186, 0.098, 0.678, 0.0255, { mir: true });
        F.on("head").k(0.01).col(bk2).cap(0.1, 0.175, 0.73, 0.19, 0.145, 0.6, 0.026, 0.018, { mir: true });
        F.on("body").k(6e-3).col(2240586);
        for (let i = 0; i < 4; i++) F.cap(0.243 - i * 2e-3, 0.06, 0.3 - i * 0.062, 0.215, -0.1, 0.33 - i * 0.062, 0.0125, 8e-3, { mir: true, sub: true });
        F.on("head").k(0).col(salt2);
        for (const [x, y, z, r, a, b] of [[0.03, 0.155, 0.94, 0.036, 20, 30], [-0.035, 0.16, 0.88, 0.03, 40, 10], [0, 0.19, 0.82, 0.026, 10, 50], [-0.14, 0.19, 0.5, 0.032, 30, 20]]) F.box(x, y, z, r, r, r, 4e-3, { rot: [a, b, 20] });
        F.on("dor").k(0.03).col(bk).cone(0, 0.4, -0, 0.19, 0.035, 0.25, 0.02, { sc: [0.2, 1, 1], rot: [-24, 0, 0] }).k(0).col(bk2).cone(0, 0.56, -0.09, 0.1, 0.03, 0.1, 0.01, { sc: [0.3, 1, 1], rot: [-24, 0, 0], paint: true });
        m.on("finL").k(0.05).col(bk).ell(0.4, 0.19, 0.1, 0.25, 0.042, 0.115, { mir: true, rot: [6, 30, -30] }).k(0.02).cap(0.52, 0.1, 0.06, 0.62, 0.035, -0.03, 0.05, 0.014, { mir: true });
        m.on("tail").k(0.02).col(bk).cone(0.42, 0.13, -0.78, 0.15, 0.02, 0.22, 0.014, { sc: [0.22, 1, 1], rot: [-26, 18, 0] });
        ring2(11, (s, c, i, a) => {
          const r = 0.43 + i % 3 * 0.035, w = 0.1 + i % 2 * 0.025;
          m.on("ring").k(6e-3).col(i % 3 ? salt : salt2).box(s * r, 0.035 + i % 2 * 0.02, c * r - 0.06, w, 0.022, 0.085, 8e-3, { rot: [-28 - i % 3 * 9, a / D3, i % 2 ? 9 : -9] });
        });
        ring2(6, (s, c, i) => m.on("tail").col(i % 2 ? salt : salt2).box(0.42 + s * 0.15, 0.02, -0.78 + c * 0.15, 0.055, 0.016, 0.045, 6e-3, { rot: [-24, Math.atan2(s, c) / D3, 6] }));
        m.on("ring").k(0).col(salt2);
        for (const [x, z, r] of [[0.58, 0.3, 0.03], [-0.6, 0.22, 0.036], [-0.5, 0.42, 0.024], [0.3, 0.56, 0.026], [-0.12, 0.55, 0.02]]) m.box(x, r * 0.8, z, r, r, r, 4e-3, { rot: [20, x * 90, 30] });
      }, (t, s) => {
        const q = read(s), a = S3(t * 1.35), dip = hold(t, 9, 2.2, 4) * q.i, dive = q.c, low = max(dive, dip * 0.55), wk = S3(t * 5), bite = q.h;
        return {
          root: { r: [0, -0.42 * (1 - dive * 0.4) + S3(t * 0.5) * 0.1 * q.i, 0], p: [0, 0, -0.1 * q.w + 0.42 * q.h - 0.1 * q.u] },
          ring: { p: [quake(t, 8e-3) * dive, 0, 0], s: [1 + a * 0.012 + dive * 0.06, 1 + dive * A2(S3(t * 21)) * 0.35, 1 + a * 0.012] },
          body: { p: [S3(t * 0.9) * 0.03 * q.i + dive * S3(t * 1.7) * 0.2, a * 0.025 - low * 0.3 - q.w * 0.1 + q.j * 0.16 - q.g * 0.3 - q.d * 0.5 - q.z * 0.06, -0.02 * a + dive * -0.1], r: [low * 1 - 0.12 * q.w + 0.3 * q.h - 0.28 * q.u + a * 0.03 + q.g * 0.3 + q.d * 0.25, dive * S3(t * 1.7 + 1.5) * 0.3, S3(t * 0.9 - 0.6) * 0.07 + S3(t * 3) * 0.18 * q.z + q.d * 0.5] },
          head: { r: [a * 0.04 - q.w * 0.3 + q.h * 0.1 + S3(t * 1.35 - 1) * 0.04, S3(t * 0.7) * 0.16 * q.i + S3(t * 22) * 0.16 * bite, 0] },
          jaw: { r: [0.02 + max(0, S3(t * 2.7)) * 0.07 * q.i + q.w * 0.62 + q.j * 0.5 - q.h * 0.12 + q.u * 0.4 + q.z * 0.35, 0, 0] },
          eyeL: { s: [1, max(0.1, 1 - now(t, 4.4, 0.2) - q.sl - q.d), 1] },
          eyeR: { s: [1, max(0.1, 1 - now(t, 4.4, 0.2) - q.sl - q.d), 1] },
          finL: { r: [0, 0.1 * a, 0.12 * a + q.u * 0.4 - low * 0.5 + q.w * 0.2] },
          finR: { r: [0, -0.1 * a, -0.12 * S3(t * 1.35 - 0.5) - q.u * 0.4 + low * 0.5 - q.w * 0.2] },
          dor: { r: [0, wk * 0.05, S3(t * 1.8) * 0.05 + wk * 0.04 * dive] },
          tail: { r: [0, S3(t * 2.7) * 0.3, S3(t * 2.7 - 0.5) * 0.08], p: [0, dive * 0.02 - q.d * 0.3, 0] }
        };
      });
      model("mogura", { res: 70, h: 1.19, hit: 0.5 }, (m) => {
        const fur = 6046548, fur2 = 4665919, bel = 9399400, pk = 14256776, pk2 = 15771296, claw = 15260868, lea = 8014382, lea2 = 5583394, ir = 3947076, st = 9411238, wd = 9067574, nv = 3495550;
        m.bone("body", [0, 0.1, 0]).bone("head", [0, 0.5, 0.04], "body").bone("nose", [0, 0.555, 0.36], "head").boneLR("eye", [0.092, 0.65, 0.215], "head").bone("hat", [0, 0.76, 0.02], "head").boneLR("arm", [0.22, 0.46, 0.06], "body").boneLR("hand", [0.33, 0.33, 0.22], "arm").bone("pick", [-0.35, 0.33, 0.25], "handR").boneLR("foot", [0.12, 0.08, 0.06]).bone("tail", [0, 0.16, -0.22], "body").bone("knot", [0.09, 0.43, 0.2], "body");
        m.on("body").k(0.07).col(fur).ell(0, 0.29, 0, 0.275, 0.255, 0.25).ell(0, 0.46, 0.02, 0.215, 0.14, 0.2).k(0).col(bel).ell(0, 0.27, 0.2, 0.185, 0.19, 0.12, { paint: true });
        m.on("tail").k(0.02).col(pk).cap(0, 0.16, -0.23, 0.02, 0.2, -0.36, 0.03, 0.012);
        m.on("footL").k(0.02).col(pk).ell(0.125, 0.04, 0.1, 0.075, 0.04, 0.11, { mir: true }).k(6e-3).col(claw);
        for (const x of [-0.045, 0, 0.045]) m.cap(0.125 + x, 0.04, 0.19, 0.125 + x * 1.2, 0.022, 0.245, 0.018, 6e-3, { mir: true });
        m.on("head").k(0.05).col(fur).ell(0, 0.62, 0.04, 0.21, 0.17, 0.2).k(0.035).cap(0, 0.57, 0.16, 0, 0.555, 0.3, 0.1, 0.062).col(bel).ell(0, 0.525, 0.22, 0.075, 0.05, 0.1);
        m.on("nose").k(8e-3).col(pk2, 0.06).ball(0, 0.555, 0.372, 0.036);
        for (let i = 0; i < 11; i++) {
          const a = (i + 0.5) * TAU2 / 11, l = i === 0 || i === 10 ? 0.045 : 0.075;
          m.col(i % 2 ? pk : pk2, 0.05).cap(S3(a) * 0.028, 0.555 + C3(a) * 0.028, 0.372, S3(a) * (0.03 + l), 0.555 + C3(a) * (0.03 + l), 0.4, 0.0155, 0.012);
        }
        m.on("eyeL").k(0).col(1314584).ell(0.098, 0.648, 0.222, 0.026, 0.03, 0.02, { mir: true }).col(16777215, 0.9).ball(0.106, 0.66, 0.24, 95e-4, { mir: true });
        m.on("head").k(0.01).col(fur2).cap(0.06, 0.7, 0.215, 0.14, 0.69, 0.18, 0.017, 0.012, { mir: true }).k(0).col(claw).box(0.0165, 0.478, 0.27, 0.0145, 0.03, 0.012, 4e-3, { mir: true });
        m.on("hat").k(0.012).col(lea).ell(0, 0.755, 0.02, 0.205, 0.08, 0.19).cyl(0, 0.735, 0.035, 0.222, 0.017, 0.01).col(lea2).torus(0, 0.752, 0.02, 0.196, 0.017).k(6e-3).cap(0.19, 0.73, 0.06, 0.17, 0.57, 0.1, 0.014, 0.014, { mir: true });
        const L = frame(m, [0, 0.82, 0.02], [0, 24, 0]);
        L.on("hat").k(0).col(ir).box(0, 0.02, 0, 0.095, 0.017, 0.095, 8e-3).box(0, 0.215, 0, 0.095, 0.014, 0.095, 6e-3).cone(0, 0.255, 0, 0.1, 0.03, 0.036, 8e-3);
        for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) L.cap(a * 0.078, 0.03, b * 0.078, a * 0.078, 0.21, b * 0.078, 0.0125);
        L.col(16758862, 0.5).box(0, 0.118, 0, 0.064, 0.082, 0.064, 0.012).col(16773304, 1).ell(0, 0.108, 0, 0.04, 0.055, 0.068, { paint: true }).ell(0, 0.108, 0, 0.068, 0.055, 0.04, { paint: true }).col(ir).torus(0, 0.325, 0, 0.036, 0.011, { rot: [90, 0, 0] });
        m.on("body").k(0.012).col(nv);
        ring2(9, (s, c, i, a) => {
          const b = a + TAU2 / 9;
          m.cap(s * 0.19, 0.455 - c * 0.02, 0.03 + c * 0.17, S3(b) * 0.19, 0.455 - C3(b) * 0.02, 0.03 + C3(b) * 0.17, 0.042);
        });
        m.on("knot").cap(0.08, 0.435, 0.2, 0.13, 0.33, 0.235, 0.036, 0.02).cap(0.075, 0.435, 0.2, 0.05, 0.34, 0.245, 0.032, 0.018);
        m.k(0).col(14212326);
        for (const [x, y, z] of [[-0.09, 0.445, 0.2], [0, 0.43, 0.22], [-0.16, 0.46, 0.12], [0.165, 0.455, 0.12], [0.115, 0.37, 0.245]]) m.ball(x, y, z, 0.019, { paint: true });
        m.on("armL").k(0.03).col(fur).cap(0.215, 0.45, 0.05, 0.33, 0.34, 0.19, 0.07, 0.06, { mir: true }).on("handL").k(0.02).col(pk).ell(0.35, 0.32, 0.24, 0.1, 0.078, 0.042, { mir: true, rot: [-28, 24, -14] }).k(6e-3);
        for (const [x, y] of [[-0.075, 0.045], [-0.03, 0.075], [0.022, 0.083], [0.072, 0.066]]) m.col(pk).k(0.012).cap(0.35 + x * 0.8, 0.33 + y * 0.6, 0.25, 0.352 + x * 1.1, 0.33 + y, 0.262, 0.026, 0.024, { mir: true }).col(claw).k(6e-3).cap(0.352 + x * 1.1, 0.33 + y, 0.262, 0.354 + x * 1.6, 0.33 + y * 1.75, 0.295, 0.021, 8e-3, { mir: true });
        m.on("pick").k(0).col(wd).cap(-0.335, 0.06, 0.3, -0.42, 1.02, 0.16, 0.026, 0.023).k(0.012).col(st);
        line(m, [[-0.42, 0.985, 0.165, 0.046], [-0.57, 0.975, 0.2, 0.036], [-0.7, 0.9, 0.24, 0.01]]);
        line(m, [[-0.42, 0.985, 0.165, 0.046], [-0.29, 1, 0.12, 0.036], [-0.18, 0.955, 0.07, 0.02]]);
        m.k(0).col(ir).cap(-0.417, 0.95, 0.17, -0.424, 1.035, 0.158, 0.04).col(14206160).box(-0.665, 0.925, 0.235, 0.03, 0.03, 0.03, 4e-3, { rot: [20, 40, 10] }).box(-0.63, 0.955, 0.222, 0.022, 0.022, 0.022, 4e-3, { rot: [50, 10, 30] });
        m.on("body").k(8e-3).col(lea2);
        ring2(12, (s, c, i, a) => {
          const b = a + TAU2 / 12;
          m.cap(s * 0.272, 0.215, c * 0.25, S3(b) * 0.272, 0.215, C3(b) * 0.25, 0.02);
        });
        m.k(0.01).col(lea).box(0.2, 0.19, 0.185, 0.05, 0.05, 0.03, 0.016, { rot: [0, 46, 0] }).k(0).col(14198084, 0.1).box(0, 0.215, 0.258, 0.032, 0.026, 0.012, 5e-3);
      }, (t, s) => {
        const q = read(s), b = S3(t * 2), sn = max(0, S3(t * 13)) * hold(t, 4.2, 1.1) * q.i, up = q.c, wk = S3(q.p) * q.m, look = S3(t * 0.6) * 0.6 + S3(t * 0.27 + 1) * 0.4, tap = max(0, S3(t * 5.2)) * hold(t, 7.4, 2.4, 3) * q.i;
        return {
          root: { p: [quake(t, 9e-3) * up + wk * 0.02, q.j * 0.12, -0.14 * q.w + 0.5 * q.h - 0.13 * q.u], r: [-0.1 * q.w + 0.12 * q.h - 0.18 * q.u - q.d * 0.3, -0.12 * q.w + 0.16 * q.h, S3(t * 3) * 0.14 * q.z + wk * 0.09 + q.d * 1.2] },
          body: { p: [0, -q.g * 0.05 - q.d * 0.02, 0], r: [-0.12 * q.w + 0.3 * q.h - up * 0.16 + q.g * 0.22, 0.1 * q.w - 0.2 * q.h, 0], s: [1 + b * 0.012 + q.g * 0.08, 1 - b * 0.014 - q.g * 0.14 - q.w * 0.06 + up * 0.04, 1 + b * 0.012 + q.g * 0.06] },
          head: { r: [0.02 + b * 0.02 - sn * 0.1 - up * 0.14 + q.h * 0.1 + q.g * 0.3 + q.z * 0.3 - q.u * 0.15, look * 0.3 * q.i, q.z * S3(t * 3 - 0.7) * 0.3], p: [0, -q.g * 0.04, 0] },
          nose: { s: [1 + sn * 0.22 + up * 0.1, 1 + sn * 0.22 + up * 0.1, 1], r: [0, 0, S3(t * 1.4) * 0.12 + sn * 0.2] },
          eyeL: { s: [1, max(0.08, 1 - now(t, 3.9, 0.18) - q.sl - q.d - q.u * 0.7 - q.z * 0.4), 1] },
          eyeR: { s: [1, max(0.08, 1 - now(t, 3.9, 0.18) - q.sl - q.d - q.u * 0.7 - q.z * 0.4), 1] },
          hat: { r: [-b * 0.02 + q.h * 0.12 - q.u * 0.25, 0, S3(t * 2 - 0.8) * 0.035 + look * 0.05 + q.z * 0.2 + S3(t * 27) * 0.03 * up], p: [0, q.u * 0.05 + q.j * 0.03, 0], s: 1 + up * 0.1 },
          armL: { r: [-0.1 + b * 0.04 - 1.55 * up - 1.3 * q.w - 0.1 * q.h - q.g * 0.9 + wk * 0.4, q.g * -0.5 + (up + q.w) * -0.5, 0.06 + q.u * 0.5 - (up + q.w) * 0.1] },
          handL: { r: [-0.1 + S3(t * 2.6) * 0.08, 0, S3(t * 1.9) * 0.1] },
          armR: { r: [-0.12 - b * 0.04 - 1.95 * up - 1.85 * q.w + 0.72 * q.h - q.g * 0.5 - wk * 0.3 + tap * 0.12, 0.3 * q.g + 0.1 * (up + q.w), -0.05 - q.u * 0.4 + (up + q.w) * 0.12] },
          handR: { r: [-0.3 * q.w - 0.2 * up + 0.2 * q.h, 0, 0] },
          pick: { r: [0.1 - tap * 0.3 + 1.25 * up + 1.15 * q.w + 0.62 * q.h + q.g * 0.3, 0.25 * q.g, 0.02 - q.g * 0.8 - q.z * 0.3 - q.d * 0.5 + S3(t * 25) * 0.03 * up] },
          footL: { r: [-wk * 0.7 + q.j * 0.5, 0, 0], p: [0, max(0, -wk) * 0.05, 0] },
          footR: { r: [wk * 0.7 + q.j * 0.5, 0, 0], p: [0, max(0, wk) * 0.05, 0] },
          tail: { r: [S3(t * 2.4) * 0.15, S3(t * 3.4) * 0.4, 0] },
          knot: { r: [S3(t * 2) * 0.08 - q.h * 0.5, 0, S3(t * 1.6) * 0.08] }
        };
      });
      model("torokko", { res: 67, h: 1.5, hit: 0.85 }, (m) => {
        const wd = 8147508, wd2 = 6175784, ir = 4736080, ir2 = 6969940, r1 = 6577770, r2 = 9405840, r3 = 7562334, sal = 13933230, sal2 = 14863832, am = 16758344;
        m.bone("cart", [0, 0.12, 0]).boneLR("wf", [0.32, 0.12, 0.19], "cart").boneLR("wb", [0.32, 0.12, -0.19], "cart").bone("torso", [0, 0.56, 0], "cart").bone("chest", [0, 0.84, 0], "torso").bone("head", [0, 1.14, 0.06], "chest").bone("jaw", [0, 1.16, 0.16], "head").boneLR("eye", [0.075, 1.285, 0.21], "head").boneLR("arm", [0.33, 1, 0], "chest").boneLR("fist", [0.57, 0.78, 0.1], "arm").bone("lan", [0.26, 0.42, 0.34], "cart");
        m.on("cart").k(0).col(wd).box(0, 0.32, 0, 0.36, 0.145, 0.3, 0.03);
        m.col(wd2);
        for (const y of [0.265, 0.37]) m.box(0, y, 0, 0.5, 85e-4, 0.5, 2e-3, { paint: true });
        m.col(wd2).box(0.13, 0.32, 0.3, 7e-3, 0.2, 0.06, 2e-3, { paint: true }).box(-0.16, 0.32, 0.3, 7e-3, 0.2, 0.06, 2e-3, { paint: true });
        m.k(6e-3).col(ir);
        for (const [a, b, c, d] of [[-0.37, 0.31, 0.37, 0.31], [-0.37, -0.31, 0.37, -0.31], [-0.37, -0.31, -0.37, 0.31], [0.37, -0.31, 0.37, 0.31]]) m.cap(a, 0.465, b, c, 0.465, d, 0.032).cap(a, 0.185, b, c, 0.185, d, 0.03);
        for (const x of [-0.355, 0.355]) for (const z of [-0.295, 0.295]) m.cap(x, 0.17, z, x, 0.47, z, 0.034);
        m.k(0).col(ir2);
        for (const x of [-0.25, 0, 0.25]) m.ball(x, 0.465, 0.34, 0.017).ball(x, 0.185, 0.336, 0.016);
        m.k(0.01).col(ir).cap(0, 0.19, 0.3, 0, 0.19, 0.42, 0.026).torus(0, 0.19, 0.45, 0.04, 0.016);
        for (const [b, z] of [["wfL", 0.19], ["wbL", -0.19]]) m.on(b).k(0).col(ir2).cyl(0.325, 0.12, z, 0.12, 0.03, 0.01, { mir: true, rot: [0, 0, 90] }).col(ir).cyl(0.352, 0.12, z, 0.088, 0.018, 6e-3, { mir: true, rot: [0, 0, 90] }).col(ir2).ball(0.37, 0.12, z, 0.032, { mir: true }).col(ir).cap(0.366, 0.05, z, 0.366, 0.19, z, 0.013, { mir: true });
        const rock = (b, c, x, y, z, a, bb, cc, r, k = 0.012) => {
          m.on(b).k(k).col(c).box(x, y, z, a, bb, cc, min(a, bb, cc) * 0.42, { rot: r });
        };
        rock("cart", r3, -0.2, 0.5, 0.13, 0.13, 0.1, 0.12, [20, 30, 10]);
        rock("cart", r2, 0.19, 0.5, 0.15, 0.12, 0.1, 0.11, [-10, 20, 34]);
        rock("cart", r1, 0.02, 0.49, 0.2, 0.11, 0.09, 0.09, [14, 60, 0]);
        rock("cart", r1, 0.2, 0.5, -0.14, 0.13, 0.1, 0.12, [0, 14, 20]);
        rock("cart", r2, -0.18, 0.5, -0.15, 0.13, 0.1, 0.12, [24, 0, 30]);
        rock("torso", r1, 0, 0.69, 0, 0.25, 0.17, 0.2, [6, 12, -7]);
        rock("chest", r2, -0.08, 0.95, -0.01, 0.24, 0.17, 0.19, [-6, -14, 10]);
        rock("chest", r3, 0.17, 0.93, 0.01, 0.17, 0.16, 0.17, [12, 24, -18], 0.02);
        rock("head", r1, 0, 1.28, 0.04, 0.185, 0.15, 0.165, [4, 6, -4]);
        m.on("head").k(0.01).col(r3).box(0, 1.365, 0.155, 0.2, 0.045, 0.1, 0.03, { rot: [12, 4, -5] }).k(0).col(1182998).ell(0.08, 1.275, 0.182, 0.06, 0.045, 0.034, { mir: true });
        m.on("eyeL").k(0).col(am, 1).ell(0.078, 1.272, 0.236, 0.036, 0.028, 0.02, { mir: true });
        rock("jaw", r2, 0, 1.135, 0.13, 0.15, 0.055, 0.1, [4, -4, 3]);
        for (const [k, c1, c2, c3] of [[1, r3, r2, r1], [-1, r1, r3, r2]]) {
          const L = k > 0 ? "L" : "R";
          rock("arm" + L, c1, k * 0.38, 1.04, 0, 0.135, 0.125, 0.135, [10, k * 20, k * 24]);
          rock("arm" + L, c2, k * 0.52, 0.87, 0.05, 0.095, 0.11, 0.095, [-14, k * 8, k * 26]);
          rock("fist" + L, c3, k * 0.625, 0.66, 0.14, 0.155, 0.145, 0.155, [8, k * 24, k * -10]);
          m.on("fist" + L).k(0.01).col(c1);
          for (const x of [-0.09, 0, 0.09]) m.box(k * 0.625 + x, 0.62, 0.28, 0.042, 0.06, 0.045, 0.02, { rot: [10, 0, 0] });
        }
        m.k(0);
        for (const [b, x, y, z, r, a, c, col] of [["chest", -0.27, 1.1, 0.02, 0.055, 20, 40, sal], ["chest", -0.21, 1.13, -0.06, 0.042, 50, 10, sal2], ["chest", -0.31, 1.03, 0.08, 0.036, 10, 60, sal2], ["head", 0.12, 1.43, -0.02, 0.05, 30, 24, sal], ["head", 0.06, 1.45, -0.07, 0.034, 10, 50, sal2], ["torso", 0.16, 0.72, 0.19, 0.042, 24, 36, sal], ["torso", 0.1, 0.67, 0.215, 0.03, 44, 10, sal2], ["fistL", 0.73, 0.79, 0.15, 0.044, 30, 10, sal], ["fistR", -0.72, 0.77, 0.19, 0.036, 10, 40, sal2]]) m.on(b).col(col, 0.04).box(x, y, z, r, r, r, 4e-3, { rot: [a, c, a * 0.7] });
        m.on("chest").k(8e-3);
        for (let i = 0; i < 9; i++) {
          const u = i / 9, v = (i + 1.3) / 9, P5 = (w) => [-0.3 + w * 0.6, 1.05 - w * 0.36, 0.11 + S3(w * PI2) * 0.125], a = P5(u), b = P5(min(v, 1));
          m.col(i % 2 ? 12095578 : 9070136).cap(a[0], a[1] - 0.012, a[2], b[0], b[1] + 0.012, b[2], 0.03, 0.03);
        }
        for (const [b, x, y, z, r, a, c, col] of [["chest", -0.02, 1.08, 0.1, 0.06, 20, 30, r3], ["torso", -0.2, 0.62, 0.13, 0.065, 40, 10, r2], ["torso", 0.22, 0.6, 0.1, 0.055, 10, 50, r2], ["armL", 0.43, 1.13, 0.05, 0.055, 30, 20, r2], ["armR", -0.42, 1.14, 0.04, 0.06, 10, 40, r3], ["head", -0.16, 1.2, 0.1, 0.05, 20, 60, r3], ["fistL", 0.56, 0.77, 0.16, 0.05, 40, 30, r2], ["fistR", -0.57, 0.54, 0.18, 0.05, 30, 10, r1]]) m.on(b).k(6e-3).col(col).box(x, y, z, r, r * 0.8, r, r * 0.25, { rot: [a, c, a] });
        m.on("lan").k(4e-3).col(ir).cap(0.24, 0.46, 0.34, 0.26, 0.43, 0.4, 0.012).box(0.26, 0.39, 0.4, 0.05, 0.012, 0.05, 5e-3).box(0.26, 0.27, 0.4, 0.05, 0.012, 0.05, 5e-3).cone(0.26, 0.415, 0.4, 0.05, 0.016, 0.02, 4e-3);
        for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.cap(0.26 + a * 0.04, 0.28, 0.4 + b * 0.04, 0.26 + a * 0.04, 0.385, 0.4 + b * 0.04, 95e-4);
        m.k(0).col(5925496).box(0.26, 0.33, 0.4, 0.032, 0.045, 0.032, 8e-3);
      }, (t, s) => {
        const q = read(s), a = S3(t * 1.2), b = S3(t * 1.2 - 0.7), c = S3(t * 1.2 - 1.4), up = q.c, roll = S3(t * 0.9) * 0.05 * q.i + q.h * 0.1, wk = q.m * q.p, d = q.d, wh = { r: [(S3(t * 0.9) * 0.05 * q.i + 0.5 * q.h - 0.14 * q.w) / 0.12 + wk, 0, 0] };
        const arm = (k) => ({ r: [-0.06 + b * 0.05 - 2.35 * up - 2.2 * q.w * (k < 0 ? 1 : 0.35) + (k < 0 ? 0.62 : 0.1) * -q.h - q.g * 1 + q.z * 0.1, k * (-q.g * 0.75 + up * -0.1), k * (0.05 + a * 0.03 + q.u * 0.4 - up * 0.16 - q.g * 0.1)], p: [k * d * 0.1, -d * 0.42 + up * S3(t * 23 + k) * 8e-3, d * 0.12] });
        return {
          root: { p: [quake(t, 9e-3) * up, A2(S3(t * 1.8)) * 6e-3, roll - 0.16 * q.w + 0.5 * q.h - 0.16 * q.u], r: [q.h * 0.1 - q.u * 0.1 - q.w * 0.06, S3(t * 0.5) * 0.1 * q.i, S3(t * 2.6) * 0.07 * q.z] },
          cart: { s: [1, 1 - q.w * 0.02, 1] },
          wfL: wh,
          wfR: wh,
          wbL: wh,
          wbR: wh,
          torso: { r: [-0.1 * q.w + 0.2 * q.h - up * 0.16 + q.g * 0.2 + a * 0.015 - q.u * 0.16, a * 0.03 - q.w * 0.2 + q.h * 0.25, b * 0.02 + S3(t * 2.6 - 0.5) * 0.08 * q.z + d * 0.25], p: [0, -d * 0.2 - q.g * 0.03, 0] },
          chest: { r: [0.04 + b * 0.025 - up * 0.12 + q.h * 0.16 + q.g * 0.25, b * 0.04 - q.w * 0.25 + q.h * 0.3, a * -0.025 - d * 0.5 + S3(t * 2.6 - 1) * 0.1 * q.z], p: [d * 0.08, S3(t * 1.2) * 8e-3 - d * 0.2 + up * 0.03, 0] },
          head: { r: [0.05 + c * 0.03 - up * 0.25 + q.g * 0.25 + q.z * 0.3 - q.u * 0.2, S3(t * 0.55) * 0.28 * q.i, c * 0.035 + S3(t * 2.6 - 1.4) * 0.22 * q.z + d * 1], p: [d * -0.3, c * 8e-3 - q.g * 0.05 - d * 0.36 + up * 0.03, d * 0.2] },
          jaw: { r: [0.02 + up * 0.22 + q.h * 0.22 + q.u * 0.2 + max(0, S3(t * 1.2)) * 0.03, 0, 0], p: [0, -up * 0.035 - q.h * 0.03 - max(0, S3(t * 6)) * 0.01 * hold(t, 6, 1.3) * q.i - d * 0.05, 0] },
          eyeL: { s: [1, max(0.06, (1 - now(t, 5.2, 0.3) - q.sl - d - q.z * 0.5) * (1 + up * 0.8 + S3(t * 8) * 0.06)), 1] },
          eyeR: { s: [1, max(0.06, (1 - now(t, 5.2, 0.3) - q.sl - d - q.z * 0.5) * (1 + up * 0.8 + S3(t * 8) * 0.06)), 1] },
          armL: arm(1),
          armR: arm(-1),
          fistL: { r: [-0.1 - q.g * 0.7 - up * 0.3 + b * 0.04, 0, 0], p: [0, -b * 8e-3 - d * 0.08, d * 0.1] },
          fistR: { r: [-0.1 - q.g * 0.7 - up * 0.3 + a * 0.04 - q.w * 0.4 - q.h * 0.2, 0, 0], p: [0, -a * 8e-3 - d * 0.08, d * 0.14] },
          lan: { r: [S3(t * 1.9) * 0.08 - q.h * 0.7 + q.w * 0.3, 0, S3(t * 1.5) * 0.1] }
        };
      });
      model("hako", { res: 50, h: 0.85, hit: 0.35 }, (m) => {
        const wd = 8605743, wd2 = 6240292, br = 14262594, br2 = 9199910, bk = 1380383, gh = 2366528, gh2 = 4010344;
        m.bone("box", [0, 0.06, 0]).bone("lid", [0, 0.47, -0.25], "box").bone("gh", [0, 0.4, 0], "box").bone("e1", [-0.1, 0.555, 0.14], "gh").bone("e2", [0.085, 0.535, 0.15], "gh").bone("e3", [0.02, 0.63, 0.1], "gh").bone("e4", [0.19, 0.625, 0.05], "gh").bone("hL", [0.21, 0.5, 0.2], "box").bone("hR", [-0.2, 0.5, 0.2], "box").boneLR("foot", [0.3, 0.1, 0.18], "box").boneLR("fb", [0.3, 0.1, -0.2], "box");
        m.on("box").k(4e-3).col(wd).box(0, 0.27, 0.235, 0.37, 0.175, 0.026, 0.012).box(0, 0.27, -0.235, 0.37, 0.175, 0.026, 0.012).box(-0.35, 0.27, 0, 0.024, 0.175, 0.24, 0.01).box(0.35, 0.27, 0, 0.024, 0.175, 0.24, 0.01).box(0, 0.115, 0, 0.36, 0.024, 0.24, 0.01);
        m.k(0).col(wd2);
        for (const y of [0.215, 0.32]) m.box(0, y, 0.25, 0.4, 75e-4, 0.06, 2e-3, { paint: true }).box(0, y, 0, 0.5, 75e-4, 0.19, 2e-3, { paint: true });
        m.col(bk).box(0, 0.28, 0, 0.325, 0.2, 0.21, 0.01, { paint: true });
        m.k(4e-3).col(br);
        for (const x of [-0.225, 0.225]) m.box(x, 0.27, 0.245, 0.034, 0.185, 0.028, 8e-3).box(x, 0.27, -0.245, 0.034, 0.185, 0.028, 8e-3);
        m.cap(-0.37, 0.445, 0.25, 0.37, 0.445, 0.25, 0.0225).cap(-0.37, 0.445, -0.25, 0.37, 0.445, -0.25, 0.02).cap(-0.365, 0.445, -0.25, -0.365, 0.445, 0.25, 0.021).cap(0.365, 0.445, -0.25, 0.365, 0.445, 0.25, 0.021).cap(-0.37, 0.11, 0.25, 0.37, 0.11, 0.25, 0.022);
        for (const x of [-0.36, 0.36]) m.cap(x, 0.11, 0.25, x, 0.44, 0.25, 0.026);
        m.col(br2);
        for (const x of [-0.225, 0.225]) for (const y of [0.18, 0.27, 0.36]) m.ball(x, y, 0.276, 0.0135);
        m.k(6e-3).col(br).cyl(0, 0.315, 0.262, 0.064, 0.018, 8e-3, { rot: [90, 0, 0] }).k(0).col(bk).ball(0, 0.328, 0.28, 0.0175, { paint: true }).box(0, 0.3, 0.28, 8e-3, 0.024, 0.02, 2e-3, { paint: true });
        const fang = (b, F, x, y, z, up, l, w) => {
          F.on(b).k(4e-3).col(br).cap(x - w * 0.8, y, z, x + w * 0.8, y, z, 0.0215);
          F.k(6e-3).cone(x, y + up * l * 0.52, z + 4e-3, up > 0 ? w : 6e-3, up > 0 ? 6e-3 : w, l * 0.52, 3e-3, { sc: [1, 1, 0.36] });
        };
        for (const x of [-0.255, -0.085, 0.085, 0.255]) fang("box", m, x, 0.462, 0.238, 1, 0.105, 0.048);
        const L = frame(m, [0, 0.47, -0.25], [-46, 0, 0]);
        L.on("lid").k(4e-3).col(wd);
        for (const a of [-72, -36, 0, 36, 72]) for (const x of [-0.18, 0.18]) L.box(x, 0.012 + C3(a * D3) * 0.175, 0.25 + S3(a * D3) * 0.225, 0.183, 0.02, 0.078, 8e-3, { rot: [a, 0, 0] });
        for (const x of [-0.345, 0.345]) L.box(x, 0.075, 0.25, 0.02, 0.085, 0.215, 0.01).box(x, 0.14, 0.25, 0.02, 0.05, 0.12, 0.01);
        L.col(br);
        for (const x of [-0.225, 0.225]) for (const a of [-60, -20, 20, 60]) L.box(x, 0.02 + C3(a * D3) * 0.183, 0.25 + S3(a * D3) * 0.235, 0.036, 0.02, 0.096, 8e-3, { rot: [a, 0, 0] });
        L.cap(-0.37, 0.012, 0.485, 0.37, 0.012, 0.485, 0.0225).cap(-0.366, 0.012, 0, -0.366, 0.012, 0.485, 0.02).cap(0.366, 0.012, 0, 0.366, 0.012, 0.485, 0.02);
        L.k(0).col(br2);
        for (const x of [-0.225, 0.225]) L.ball(x, 0.02 + C3(40 * D3) * 0.2, 0.25 + S3(40 * D3) * 0.25, 0.0145);
        L.k(4e-3).col(br).box(0, -0.03, 0.5, 0.042, 0.05, 0.012, 6e-3).k(0).col(bk).box(0, -0.045, 0.51, 0.02, 0.012, 0.02, 3e-3, { paint: true });
        for (const x of [-0.29, -0.17, 0.17, 0.29]) fang("lid", L, x, -4e-3, 0.478, -1, 0.125, 0.046);
        m.on("gh").k(0.05).col(gh).ell(0, 0.38, 0, 0.3, 0.13, 0.19).ell(-0.09, 0.5, -0.01, 0.16, 0.13, 0.13).ell(0.11, 0.49, 0, 0.15, 0.11, 0.12).k(0.02).col(gh2).cap(-0.2, 0.52, -0.02, -0.25, 0.62, -0.04, 0.04, 0.01).cap(0, 0.58, -0.02, 0.03, 0.72, -0.05, 0.045, 0.01).cap(0.17, 0.52, -0.01, 0.2, 0.62, 0.02, 0.045, 0.024);
        for (const [b, x, y, z, r, c] of [["e1", -0.1, 0.545, 0.15, 0.05, 15138714], ["e2", 0.085, 0.525, 0.16, 0.041, 15138714], ["e3", 0.012, 0.635, 0.1, 0.024, 13168762], ["e4", 0.19, 0.63, 0.06, 0.023, 13168762]]) m.on(b).k(0).col(c, 0.95).ball(x, y, z, r).col(1380383).ell(x, y, z + r, r * 0.3, r * 0.62, r * 0.5, { paint: true });
        m.on("hL").k(0.014).col(gh2).cap(0.2, 0.5, 0.08, 0.215, 0.55, 0.24, 0.048, 0.04);
        for (const x of [-0.042, 0, 0.042]) m.k(0.01).cap(0.215 + x, 0.55, 0.255, 0.215 + x * 1.2, 0.52, 0.33, 0.025, 0.022).cap(0.215 + x * 1.2, 0.52, 0.33, 0.215 + x * 1.4, 0.415, 0.335, 0.022, 0.015);
        m.on("hR").k(0.012).cap(-0.2, 0.5, 0.06, -0.215, 0.55, 0.24, 0.045, 0.038).cap(-0.215, 0.55, 0.24, -0.23, 0.55, 0.37, 0.036, 0.034).k(0.01);
        for (const x of [-0.045, 0, 0.045]) m.cap(-0.23 + x * 0.7, 0.54, 0.38, -0.23 + x * 1.5, 0.555, 0.46, 0.022, 0.015);
        m.k(0).col(15906354, 0.3).cyl(-0.23, 0.615, 0.43, 0.066, 0.014, 5e-3, { rot: [64, 0, 8] }).col(10119708, 0.05).box(-0.23, 0.615, 0.43, 0.014, 0.1, 0.026, 2e-3, { rot: [64, 0, 8], paint: true });
        for (const [b, z] of [["footL", 0.2], ["fbL", -0.2]]) m.on(b).k(0.012).col(br).cap(0.31, 0.11, z, 0.345, 0.035, z + (z > 0 ? 0.035 : -0.02), 0.042, 0.034, { mir: true }).k(6e-3).col(br2).cap(0.345, 0.025, z + (z > 0 ? 0.05 : -0.03), 0.36, 0.015, z + (z > 0 ? 0.1 : -0.07), 0.022, 0.01, { mir: true });
      }, (t, s) => {
        const q = read(s), a = S3(t * 1.5), up = q.c, wk = S3(q.p) * q.m, sneak = hold(t, 7.5, 1.7, 3) * q.i, shut = max(q.g, sneak * 0.82, q.d * 0.9), chomp = q.h, d = q.d, bounce = A2(S3(t * 3)) * 0.5 * q.i * (1 - sneak), L = [["e1", 0], ["e2", 0.07], ["e3", 0.5], ["e4", 1.1]], r = {};
        const lid = 0.3 + a * 0.06 * (1 - shut) + bounce * 0.05 + shut * 0.5 - up * 0.62 - q.w * 0.5 + chomp * 0.32 - q.u * 0.35 - q.z * 0.1 + up * S3(t * 21) * 0.05;
        L.forEach(([b, o], i) => {
          const bl = max(0.03, 1 - now(t, 3.4 + i * 0.7, 0.2, o) - q.sl - d * 1.1 - shut * 0.75 - q.u * 0.55 - q.z * 0.4);
          r[b] = { p: [S3(t * 0.8 + i * 0.4) * 0.012 + up * [-0.03, 0.02, 0, 0.04][i], up * [0.03, 0.03, 0.09, 0.05][i] - shut * 0.06, 8e-3 + up * 0.03], s: [1 + up * 0.3 + q.u * 0.15, bl * (1 + up * 0.3), 1], r: [0, S3(t * 0.8 + i * 0.4) * 0.25, 0] };
        });
        return {
          root: { p: [quake(t, 0.01) * up + wk * 0.02, q.j * 0.2 + bounce * 0.012, -0.15 * q.w + 0.58 * q.h - 0.14 * q.u], r: [-0.2 * q.w + 0.3 * q.h - 0.22 * q.u - up * 0.06, S3(t * 0.6) * 0.1 * q.i, S3(t * 3.2) * 0.14 * q.z + wk * 0.12 + a * 0.012 + d * 0.16] },
          box: { s: [1 + bounce * 0.012, 1 - bounce * 0.02 - q.w * 0.06, 1], p: [0, -d * 0.05, 0] },
          lid: { r: [lid, 0, q.z * 0.06 + d * 0.1] },
          gh: { p: [0, -0.02 + a * 0.01 + up * 0.2 - shut * 0.16 - q.h * 0.06 - d * 0.2, up * 0.03 + q.h * 0.06], s: [1, 1 + up * 0.35 - shut * 0.3 - d * 0.4, 1], r: [up * 0.1, 0, S3(t * 1.1) * 0.05 + up * S3(t * 5) * 0.05] },
          ...r,
          hL: { p: [0, -shut * 0.3 + up * 0.05 - d * 0.3, shut * -0.05 - q.h * 0.02], r: [-up * 0.5, 0, -S3(t * 1.5) * 0.04 - up * 0.4], s: 1 - shut * 0.5 },
          hR: { p: [up * -0.03, a * 0.012 + up * 0.16 - shut * 0.3 - d * 0.3, 0.02 * a - shut * 0.2 + q.h * 0.1 - q.u * 0.06], r: [-up * 1.1 - q.w * 0.5 + S3(t * 1.5) * 0.06, 0, S3(t * 3) * 0.05 * q.i], s: 1 - shut * 0.55 },
          footL: { r: [-wk * 0.5 + q.j * 0.7, 0, d * 0.5] },
          footR: { r: [wk * 0.5 + q.j * 0.7, 0, -d * 0.5] },
          fbL: { r: [wk * 0.5 - q.j * 0.4, 0, d * 0.5] },
          fbR: { r: [-wk * 0.5 - q.j * 0.4, 0, -d * 0.5] }
        };
      });
      GOLD = { body: 4859400, body2: 9064976, foot: 12614932, eye: 16774856, eg: 0.9, hem: 15247388, town: 6961672, win: 16776160, hat: [12088338, 13141524, 14194972, 14986024, 15515204], tip: 16770186 };
      model("kinkage", { res: 61, h: 1.05, hit: 0.35 }, (m) => {
        kagebo(m, GOLD);
        [["g1", -0.4, 0.74, 0.16], ["g2", 0.3, 0.55, 0.36], ["g3", -0.24, 1, 0.1]].forEach(([b, x, y, z], i) => {
          const r = [0.085, 0.06, 0.07][i];
          m.bone(b, [x, y, z]).on(b).k(0).col(16776162, 1).cone(x, y + r / 2, z, 0.021, 3e-3, r / 2, 2e-3).cone(x, y - r / 2, z, 3e-3, 0.021, r / 2, 2e-3).cone(x + r / 2, y, z, 0.021, 3e-3, r / 2, 2e-3, { rot: [0, 0, -90] }).cone(x - r / 2, y, z, 0.021, 3e-3, r / 2, 2e-3, { rot: [0, 0, 90] });
        });
      }, (t, s) => {
        const o = kageAnim(t, s, 1.7), q = read(s), hop = A2(S3(t * 6.4)) * q.i, dart = S3(t * 1.3) > 0.2 ? 1 : -1, tw = (n) => {
          const k = now(t, 1.9, 0.6, n * 0.63) * (1 - q.d) * (1 - q.g * 0.6) + 0.01;
          return { s: k, r: [0, 0, t * 0.8 + n] };
        };
        o.root.p[1] += hop * 0.045;
        o.root.p[0] += S3(t * 3.2) * 0.03 * q.i;
        o.root.r[1] += dart * 0.16 * q.i;
        o.body.s = [o.body.s[0] * (1 + (1 - hop) * 0.03), o.body.s[1] * (1 + hop * 0.05 - 0.03), o.body.s[2]];
        return { ...o, g1: tw(0), g2: tw(1), g3: tw(2) };
      });
      model("ookage", { res: 60, h: 1.95, hit: 0.9 }, (m) => {
        const b1 = 1840422, b2 = 3482948, b3 = 4863064, red = 16722478, mint = 8251590, H = [4863312, 6635610, 9061456, 11030338, 10115642];
        m.bone("body", [0, 0.1, 0]).bone("face", [0, 0.95, 0.05]).boneLR("eye", [0.17, 1, 0.42], "face").bone("mouth", [0, 0.8, 0.46], "face").bone("hat", [0, 1.14, 0.02]).bone("t1", [0.03, 1.62, -0.04], "hat").bone("t2", [0.26, 1.8, 0], "t1").bone("t3", [0.5, 1.68, 0.06], "t2").boneLR("arm", [0.4, 0.9, 0.04], "body").boneLR("fore", [0.72, 0.62, 0.12], "arm").boneLR("hand", [0.76, 0.28, 0.28], "fore").boneLR("foot", [0.2, 0.12, 0.06]).bone("s0", [-0.24, 0.5, 0.43], "body").bone("s1", [0.27, 0.36, 0.43], "body").bone("s2", [0.05, 0.26, 0.47], "body");
        m.on("body").k(0.12).col(b2).ell(0, 0.3, 0, 0.5, 0.24, 0.42).col(b1).ell(0, 0.58, 0, 0.47, 0.34, 0.39).ell(0, 0.9, 0.02, 0.42, 0.26, 0.34);
        for (let i = 0; i < 13; i++) {
          const a = i * TAU2 / 13 + 0.2;
          m.k(0.05).col(b2).cap(S3(a) * 0.4, 0.26, C3(a) * 0.34, S3(a) * (0.52 + i % 3 * 0.035), 0.035 + i % 2 * 0.03, C3(a) * (0.45 + i % 3 * 0.03), 0.1, 0.02);
        }
        m.on("footL").k(0.03).col(b3).ell(0.21, 0.06, 0.34, 0.13, 0.07, 0.16, { mir: true });
        m.on("armL").k(0.07).col(b1).cap(0.4, 0.9, 0.04, 0.72, 0.62, 0.12, 0.145, 0.11, { mir: true }).on("foreL").col(b2).cap(0.72, 0.62, 0.12, 0.77, 0.3, 0.28, 0.11, 0.095, { mir: true }).on("handL").k(0.04).ell(0.78, 0.22, 0.33, 0.12, 0.11, 0.12, { mir: true }).k(0.02).col(b3);
        for (const [x, z] of [[-0.075, 0.1], [0.02, 0.15], [0.11, 0.08]]) m.cap(0.78 + x, 0.2, 0.36 + z * 0.4, 0.79 + x * 1.7, 0.045, 0.37 + z * 1.35, 0.055, 0.016, { mir: true });
        m.k(0).on("eyeL").col(red, 0.85).ell(0.17, 1, 0.425, 0.1, 0.062, 0.032, { mir: true, rot: [0, 22, 24] }).col(16765104, 1).ell(0.15, 0.992, 0.452, 0.03, 0.034, 0.016, { mir: true });
        m.on("mouth").k(8e-3).col(red, 0.75);
        line(m, [[0, 0.755, 0.49, 0.03], [0.1, 0.765, 0.478, 0.03], [0.2, 0.81, 0.44, 0.024], [0.285, 0.885, 0.385, 0.01]], { mir: true });
        m.k(0).col(b1);
        for (const x of [-0.17, -0.1, -0.03, 0.045, 0.115, 0.185]) m.cone(x, 0.8 + A2(x) * 0.16, 0.5 - A2(x) * 0.25, 4e-3, 0.026, 0.036, 3e-3, { rot: [6, x * 60, -x * 40] });
        m.on("hat").k(0.05).col(H[0]).cone(0, 1.19, 0.02, 0.74, 0.34, 0.1, 0.035, { rot: [-3, 0, 4] });
        for (let i = 0; i < 18; i++) {
          const a = i * TAU2 / 18, b = a + TAU2 / 18, y = (q) => 1.105 + C3(q * 2 + 0.5) * 0.03 + S3(q * 5) * 0.014 + S3(q) * 0.035;
          m.k(0.03).col(5915232).cap(S3(a) * 0.735, y(a), C3(a) * 0.73 + 0.02, S3(b) * 0.735, y(b), C3(b) * 0.73 + 0.02, 0.036);
        }
        m.k(0.08).col(H[1]).cone(0, 1.42, 0, 0.42, 0.24, 0.22, 0.05).k(0.05).col(H[2]).cap(0, 1.52, -0.01, 0.03, 1.7, -0.04, 0.235, 0.175).on("t1").col(H[3]).cap(0.03, 1.7, -0.04, 0.26, 1.84, 0, 0.175, 0.12).on("t2").col(H[4]).cap(0.26, 1.84, 0, 0.5, 1.7, 0.06, 0.12, 0.078).on("t3").cap(0.5, 1.7, 0.06, 0.57, 1.47, 0.09, 0.078, 0.03);
        m.k(0).col(2892326).ball(0.585, 1.37, 0.1, 0.105);
        for (const [a, b, c, d] of [[-0.06, 0.05, 0, 0], [0, 0, 0.06, 0.03], [0, 0, -0.01, -0.07]]) m.col(16734750, 0.9).cap(0.585 + a, 1.37 + b, 0.2, 0.585 + c, 1.37 + d, 0.2, 0.0145, 0.011, { paint: true });
        m.on("hat").k(0.012).col(1708056);
        for (const [a, r, s] of [[-32, 0.78, 0.15], [68, 0.8, 0.19], [150, 0.77, 0.17], [232, 0.8, 0.16]]) m.ball(S3(a * D3) * r, 1.12, C3(a * D3) * r + 0.02, s, { sub: true });
        m.ell(-0.17, 1.55, 0.19, 0.085, 0.07, 0.1, { sub: true, rot: [0, 0, 30] }).ell(0.21, 1.42, 0.28, 0.06, 0.085, 0.1, { sub: true, rot: [0, 0, -20] });
        m.k(0.012).col(H[0]);
        for (const [a, l] of [[-14, 0.15], [-52, 0.2], [48, 0.14], [90, 0.22], [128, 0.16], [200, 0.2], [262, 0.17]]) m.cap(S3(a * D3) * 0.69, 1.12, C3(a * D3) * 0.69 + 0.02, S3(a * D3) * 0.73, 1.12 - l, C3(a * D3) * 0.73 + 0.02, 0.034, 9e-3);
        m.k(0).col(2102826).cyl(0, 1.3, 0, 0.6, 0.055, { paint: true });
        for (const [a, w, h, k] of [[18, 0.1, 0.055, 1], [-30, 0.045, 0.13, 2], [-74, 0.1, 0.05, 1], [70, 0.08, 0.08, 1], [124, 0.11, 0.05, 1], [180, 0.045, 0.12, 2], [236, 0.1, 0.06, 1]]) {
          const x = S3(a * D3) * 0.36, z = C3(a * D3) * 0.36, r = { rot: [0, a, 0], paint: true }, top2 = 1.33 + h * 2;
          m.box(x, 1.32 + h, z, w, h + 0.012, 0.13, 4e-3, r);
          if (k === 1) m.box(x, top2, z, w * 0.9, w * 0.9, 0.13, 4e-3, { ...r, rot: [0, a, 45] });
          else m.cone(x, top2 + 0.02, z, w * 1.5, w * 0.6, 0.05, 4e-3, { ...r, sc: [1, 1, 3] });
        }
        m.col(16730666, 0.9).box(S3(18 * D3) * 0.36, 1.375, C3(18 * D3) * 0.36, 0.028, 0.034, 0.13, 3e-3, { rot: [0, 18, 0], paint: true });
        for (const [b, x, y, z, r] of [["s0", -0.24, 0.5, 0.445, 0.036], ["s1", 0.27, 0.37, 0.46, 0.032], ["s2", 0.05, 0.26, 0.505, 0.029]]) m.on(b).k(0).col(mint, 0.75).ell(x - r * 1.45, y, z - (x < 0 ? 0.02 : -4e-3), r, r * 1.4, 0.018).ell(x + r * 1.45, y + r * 0.15, z - (x > 0 ? 0.02 : -4e-3), r * 0.9, r * 1.25, 0.018);
      }, (t, s) => {
        const q = read(s), a = S3(t * 1.15), b = S3(t * 1.15 - 0.8), up = q.c, d = q.d, wk = S3(q.p) * q.m, look = S3(t * 0.42) * 0.6 + S3(t * 0.23 + 1) * 0.4;
        const st = clamp(1 + a * 0.02 + up * 0.22 - q.w * 0.1 + q.j * 0.06 - q.g * 0.24 - d * 0.88 - q.z * 0.06, 0.08, 2), lift = (st - 1) * 0.92, wd = 1 - a * 8e-3 - up * 0.07 + q.w * 0.05 + q.g * 0.08 + d * 0.35, gr = 1 + up * 0.55 + q.h * 0.35;
        const arm = (k) => ({ r: [-0.05 + b * 0.04 - 2.45 * up - (k < 0 ? 2.5 : 1.1) * q.w + (k < 0 ? 0.1 : 0.1) * q.h - q.g * 0.9 - q.u * 0.3, k * (-0.55 * q.g - 0.2 * q.h), k * (a * 0.03 + up * 0.1 - q.g * 0.3 + q.u * 0.3 + q.z * 0.1 - d * 0.3)] }), fo = (k) => ({ r: [-0.1 + b * 0.05 + up * (0.55 + S3(t * 2.6 + k) * 0.12) - (k < 0 ? 0.3 : 0.1) * q.w - q.g * 0.9 - 0.2 * q.h, 0, k * (-q.g * 0.6 + up * 0.1)] });
        const peep = (n, e) => ({ s: [1, max(0.03, 1 - now(t, e, 0.22, n) - q.sl - d - q.u), 1], p: [S3(t * 0.7 + n * 2) * 0.02, S3(t * 0.5 + n) * 0.014, 0] });
        return {
          root: { p: [quake(t, 0.012) * up, q.j * 0.08 + A2(wk) * 0.03, -0.2 * q.w + 0.6 * q.h - 0.15 * q.u], r: [-0.1 * q.w + 0.2 * q.h - 0.16 * q.u + up * 0.04, look * 0.08 * q.i, S3(t * 2.4) * 0.08 * q.z + wk * 0.05 + S3(t * 0.6) * 0.02 * q.i] },
          body: { s: [wd, st, wd] },
          face: { p: [0, lift + q.h * 0.02 - d * 0.1, (wd - 1) * 0.3], r: [0.02 + q.h * 0.1 - q.w * 0.08, look * 0.22 * (1 - up), 0] },
          eyeL: { s: [gr, max(0.04, 1 - now(t, 5.6, 0.22) - q.sl - q.z * 0.5 - q.g * 0.6 - d * 1.2 - q.u * 0.7) * gr, 1], r: [0, 0, -up * 0.14 + q.z * 0.4] },
          eyeR: { s: [gr, max(0.04, 1 - now(t, 5.6, 0.22) - q.sl - q.z * 0.3 - q.g * 0.6 - d * 1.2 - q.u * 0.7) * gr, 1], r: [0, 0, up * 0.14 - q.z * 0.4] },
          mouth: { p: [0, -up * 0.04, 0], s: [(1 + up * 0.12) * (1 - d), (1 + b * 0.05 + up * 0.9 + q.h * 0.7 - q.g * 0.4) * max(0.02, 1 - d), 1] },
          hat: { p: [q.z * 0.06, lift * 0.98 + q.u * 0.08 - q.g * 0.1 - d * 0.16, q.h * 0.06], r: [0.03 + b * 0.015 - up * 0.1 + q.h * 0.2 - q.w * 0.12 - q.u * 0.16 + q.g * 0.1 + d * 0.12, look * 0.1 * q.i, S3(t * 0.6 - 0.5) * 0.025 + q.z * 0.16 - d * 0.2] },
          t1: { r: [q.h * 0.3 - q.w * 0.2, 0, S3(t * 0.9 - 1) * 0.05 + up * 0.2 - d * 0.2] },
          t2: { r: [q.h * 0.3, 0, S3(t * 0.9 - 1.6) * 0.1 + up * 0.25 - q.u * 0.25] },
          t3: { r: [q.h * 0.4 + S3(t * 0.8) * 0.08, 0, S3(t * 0.9 - 2.2) * 0.2 + up * (0.3 + S3(t * 9) * 0.06) + q.u * 0.4] },
          armL: arm(1),
          armR: arm(-1),
          foreL: fo(1),
          foreR: fo(-1),
          handL: { r: [0.05 + S3(t * 1.4) * 0.08 - up * 0.3, 0, 0], s: 1 + up * 0.14 },
          handR: { r: [0.05 + S3(t * 1.4 + 1) * 0.08 - up * 0.3 - q.w * 0.4 + q.h * 0.2, 0, 0], s: 1 + up * 0.14 + q.h * 0.12 },
          footL: { p: [d * 0.06, max(0, wk) * 0.06 - d * 0.05, 0], r: [-wk * 0.4, 0, 0] },
          footR: { p: [-d * 0.06, max(0, -wk) * 0.06 - d * 0.05, 0], r: [wk * 0.4, 0, 0] },
          s0: peep(0, 3.7),
          s1: peep(1.3, 4.6),
          s2: peep(2.1, 5.3)
        };
      });
    }
  });

  // js/models/monsters2.js
  var monsters2_exports = {};
  function tube2(m, pts, r0, r1, o = {}, bones) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1];
      if (bones) m.on(bones[Math.min(i, bones.length - 1)]);
      m.cap(a[0], a[1], a[2], b[0], b[1], b[2], mix2(r0, r1, i / n), mix2(r0, r1, (i + 1) / n), o);
    }
    return m;
  }
  function flat3(m, A7, B2, w, th, up, o = {}) {
    const d = [B2[0] - A7[0], B2[1] - A7[1], B2[2] - A7[2]], L = Math.hypot(...d), X = d.map((q) => q / L), e = up[0] * X[0] + up[1] * X[1] + up[2] * X[2];
    let Y = up.map((q, i) => q - X[i] * e);
    const l = Math.hypot(...Y);
    Y = Y.map((q) => q / l);
    const Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]];
    return m.ell((A7[0] + B2[0]) / 2, (A7[1] + B2[1]) / 2, (A7[2] + B2[2]) / 2, L / 2, th, w, { ...o, rot: [Math.asin(-Z[1]) * D4, Math.atan2(Z[0], Z[2]) * D4, Math.atan2(X[1], Y[1]) * D4] });
  }
  function spike3(m, A7, B2, r, o = {}, tip = 4e-3) {
    const d = [B2[0] - A7[0], B2[1] - A7[1], B2[2] - A7[2]], L = Math.hypot(...d), y = d[1] / L, rx = Math.acos(cl3(y, -1, 1)), ry = Math.atan2(d[0], d[2]);
    return m.cone((A7[0] + B2[0]) / 2, (A7[1] + B2[1]) / 2, (A7[2] + B2[2]) / 2, r, tip, L / 2, 4e-3, { ...o, rot: [rx * D4, ry * D4, 0] });
  }
  function star2(m, x, y, z, r, o = {}) {
    for (let i = 0; i < 5; i++) {
      const a = i * 1.2566;
      m.cone(x + S4(a) * r * 0.5, y + C4(a) * r * 0.5, z, r * 0.42, 4e-3, r * 0.5, 4e-3, { ...o, rot: [0, 0, -a * D4] });
    }
    return m.ball(x, y, z, r * 0.4, o);
  }
  function act(t, s, o = {}) {
    const a = s.atk, w = sm3(a / 0.3) * (1 - sm3((a - 0.35) / 0.1)), h = sm3((a - 0.35) / 0.11) * (1 - sm3((a - 0.6) / 0.4)), c = s.charge, u = s.hurt, g = s.guard, z = s.stagger, d = sm3(s.die);
    const go = o.go ?? 0.6, ln = o.lean ?? 0.14, tr = c * S4(t * 47) * 0.01 + u * S4(t * 61) * 0.018, gs = o.gs ?? 0.13;
    return {
      w,
      h,
      c,
      u,
      g,
      z,
      d,
      root: {
        p: [tr + z * S4(t * 2.4) * 0.06, -(o.fly || 0) * d - z * 0.02, h * go - w * go * 0.28 - u * 0.16 - g * 0.08],
        r: [-u * 0.24 + (h - w * 0.8) * ln + d * 0.1, z * S4(t * 1.7) * 0.12, z * S4(t * 2.4) * 0.17 + d * (o.fall ?? 0.2)],
        s: [1 + g * gs * 0.5 + d * 0.45, (1 - g * gs) * (1 - d * 0.84) * (1 - s.sleep * 0.06), 1 + g * gs * 0.5 + d * 0.45]
      }
    };
  }
  var S4, C4, D4, P3, M3, PM2, cl3, sm3, mix2, keep3, implode, add2;
  var init_monsters2 = __esm({
    "js/models/monsters2.js"() {
      init_sdf();
      S4 = Math.sin;
      C4 = Math.cos;
      D4 = 180 / Math.PI;
      P3 = { paint: true };
      M3 = { mir: true };
      PM2 = { paint: true, mir: true };
      cl3 = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
      sm3 = (v) => {
        v = cl3(v);
        return v * v * (3 - 2 * v);
      };
      mix2 = (a, b, t) => a + (b - a) * t;
      keep3 = (m, a, b, w) => m.prims.slice(a, b).forEach((q) => {
        if (q.op === 0) m.prims.push({ ...q, op: 2, shell: w, k: 0 });
      });
      implode = (A7, s, y) => {
        const k = 1 - A7.d * 0.94;
        return { p: [A7.root.p[0], A7.root.p[1] + y * (1 - k), A7.root.p[2]], r: [A7.root.r[0], A7.root.r[1], A7.root.r[2] + A7.d * 2.6], s: [(1 + A7.g * 0.06) * k, (1 - A7.g * 0.12) * k, (1 + A7.g * 0.06) * k] };
      };
      add2 = (q, p, r) => ({ p: q.p.map((v, i) => v + (p?.[i] || 0)), r: q.r.map((v, i) => v + (r?.[i] || 0)), s: q.s });
      model("tsurara", { res: 58, h: 1.05, hit: 0.5 }, (m) => {
        const SK4 = 7052256, SK22 = 3958448, SNOW = 16054783, ICE = 10938106, STR = 14464108, STR2 = 10646586;
        m.bone("body", [0, 0.2, 0]).bone("head", [0, 0.52, 0.02], "body").boneLR("leg", [0.12, 0.2, 0]).bone("armL", [0.21, 0.45, 0.02], "body").bone("armR", [-0.21, 0.45, 0.02], "body").bone("club", [-0.4, 0.33, 0.18], "armR").bone("tip", [-0.51, 0.68, 0.06], "club");
        m.on("legL").k(0.03).col(STR).cap(0.12, 0.08, 0, 0.12, 0.19, 0, 0.082, 0.07, M3).ell(0.125, 0.06, 0.07, 0.08, 0.06, 0.11, M3).k(0).col(STR2).cyl(0.12, 0.165, 0, 0.088, 0.018, 0.01, M3);
        m.on("body").k(0.04).col(SK4).ell(0, 0.33, 0, 0.2, 0.18, 0.17).k(0).col(STR2).torus(0, 0.24, 0, 0.175, 0.03);
        m.k(0.02).col(STR).cone(0, 0.43, -0.01, 0.285, 0.11, 0.115, 0.03);
        m.k(0).col(ICE, 0.3);
        for (let i = 0; i < 11; i++) {
          const a = i * 0.571 + 0.28, l = 0.075 + i * 7 % 5 * 0.016;
          m.cone(S4(a) * 0.255, 0.325 - l * 0.55, C4(a) * 0.25 - 0.01, 6e-3, 0.034, l, 4e-3);
        }
        m.k(0.05).col(SNOW).ell(0.17, 0.5, 0, 0.11, 0.06, 0.12, M3).ell(0, 0.5, -0.12, 0.16, 0.06, 0.09);
        m.on("head").k(0.03).col(SK4).ell(0, 0.67, 0.02, 0.245, 0.185, 0.2).ell(0, 0.57, 0.08, 0.2, 0.095, 0.15).cone(0.27, 0.69, 0, 0.055, 5e-3, 0.1, 0.01, { mir: true, rot: [0, 0, -68] });
        m.k(0.015).col(SK22).cap(0.035, 0.705, 0.205, 0.17, 0.765, 0.15, 0.034, 0.028, M3);
        m.k(0).col(1450047).ell(0.095, 0.665, 0.195, 0.058, 0.045, 0.03, M3).col(16769354, 1).ell(0.092, 0.665, 0.215, 0.038, 0.034, 0.022, M3).col(16748410).ball(0, 0.628, 0.235, 0.036);
        m.col(2241635).cap(-0.12, 0.553, 0.195, 0.12, 0.553, 0.195, 0.022).col(15924479, 0.15).cone(0.085, 0.6, 0.215, 0.026, 4e-3, 0.052, 4e-3, M3);
        m.k(0.05).col(SNOW).ell(0, 0.82, -0.02, 0.2, 0.075, 0.17).ball(0.06, 0.86, 0.08, 0.07).ball(-0.09, 0.85, 0.06, 0.06);
        m.k(0).col(ICE, 0.35);
        tube2(m, [[0.12, 0.82, 0.02], [0.21, 0.96, 0], [0.235, 1.17, 0.03]], 0.066, 6e-3);
        tube2(m, [[-0.12, 0.82, 0.02], [-0.22, 0.94, 0], [-0.265, 1.03, 0.02]], 0.066, 0.034);
        m.on("armL").k(0.02).col(SK4).cap(0.22, 0.44, 0.02, 0.32, 0.32, 0.1, 0.058, 0.056).ball(0.335, 0.29, 0.12, 0.068);
        m.on("armR").cap(-0.22, 0.44, 0.02, -0.37, 0.36, 0.14, 0.058, 0.056).ball(-0.4, 0.335, 0.18, 0.068);
        m.on("club").k(0).col(ICE, 0.28).cap(-0.375, 0.2, 0.25, -0.49, 0.62, 0.1, 0.032, 0.07);
        m.on("tip").k(0.02).cap(-0.49, 0.62, 0.1, -0.61, 1.02, -0.06, 0.085, 0.13);
        spike3(m, [-0.61, 1, -0.05], [-0.68, 1.26, -0.13], 0.1);
        spike3(m, [-0.51, 0.72, 0.1], [-0.49, 0.76, 0.28], 0.05);
        spike3(m, [-0.6, 0.82, 0.04], [-0.8, 0.88, 0.1], 0.05);
        spike3(m, [-0.55, 0.95, 0.04], [-0.5, 1.02, 0.2], 0.045);
        m.col(SNOW, 0.05).k(0.03).ell(-0.59, 0.97, -0.03, 0.115, 0.06, 0.115);
        m.on("body").col(STR2);
        for (let i = 0; i < 14; i++) {
          const a = i * 0.449 + 0.1;
          m.cap(S4(a) * 0.14, 0.5, C4(a) * 0.13, S4(a) * 0.3, 0.33, C4(a) * 0.29, 0.012, 0.02, P3);
        }
        m.col(15782028);
        for (let i = 0; i < 14; i++) {
          const a = i * 0.449 + 0.32;
          m.cap(S4(a) * 0.14, 0.5, C4(a) * 0.13, S4(a) * 0.3, 0.34, C4(a) * 0.29, 0.01, 0.016, P3);
        }
        m.col(ICE, 0.3);
        for (let i = 0; i < 11; i++) {
          const a = i * 0.571 + 0.28;
          m.ball(S4(a) * 0.257, 0.285, C4(a) * 0.252 - 0.01, 0.034, P3);
        }
      }, (t, s) => {
        const A7 = act(t, s, { go: 0.6 }), { w, h, c } = A7, br = S4(t * 2.4), up = Math.max(w, c), k = S4(s.phase * 6.283) * s.move, sh = S4(t * 33) * 5e-3 * (1 - up), st = Math.max(0, S4(t * 2.4)) ** 4 * 0.05 * (1 - s.move);
        return {
          root: A7.root,
          body: { p: [sh, -A7.g * 0.05 - c * 0.03, 0], r: [0.04 - up * 0.2 + h * 0.55 + A7.g * 0.25, h * -0.25, S4(t * 1.2) * 0.05], s: [1, 1 + br * 0.02, 1] },
          head: { r: [-up * 0.12 + h * -0.2 + A7.g * 0.3 + A7.z * 0.3, S4(t * 0.9) * 0.16, S4(t * 1.2 + 0.5) * 0.06 + A7.z * 0.25] },
          legL: { r: [-k * 0.8, 0, 0], p: [0, st, 0] },
          legR: { r: [k * 0.8, 0, 0], p: [0, Math.max(0, -S4(t * 2.4)) ** 4 * 0.05 * (1 - s.move), 0] },
          armL: { r: [-up * 2.1 - h * 0.5 - A7.g * 1.4 - s.cast * 2, 0, 0.15 + br * 0.05 - up * 0.35] },
          armR: { r: [br * 0.05 - up * 2.2 - h * 0.55 - A7.g * 0.9 - s.cast * 0.6, h * 0.2, -0.05 - up * 0.25] },
          club: { r: [up * 1.75 + h * 1.9 + A7.g * 0.4, 0, up * 0.2] },
          tip: { s: 1 + c * 0.5 }
        };
      });
      model("nadare", { res: 60, h: 1.2, hit: 0.55 }, (m) => {
        const SN = 15988990, SH = 11782888, RED = 14173230, SKN2 = 16179138, INK2 = 1776686, WD5 = 8410682, ICE = 10478584, PINE = 4164194;
        m.bone("rock", [0, 0.04, 0]).bone("ball", [0, 0.57, 0], "rock").bone("twL", [0.46, 0.66, 0.05], "ball").bone("twR", [-0.46, 0.6, 0.08], "ball").bone("ice1", [0.2, 1, 0], "ball").bone("ice2", [-0.2, 1, 0], "ball").bone("pup", [-0.13, 0.665, 0.5], "ball").bone("lump", [0, 0, 0]);
        m.on("ball").k(0.06).col(SN).ball(0, 0.57, -0.04, 0.49).ball(0.3, 0.84, -0.1, 0.19).ball(-0.28, 0.86, -0.12, 0.2).ball(0.41, 0.5, -0.02, 0.17).ball(-0.42, 0.46, -0.02, 0.18).ball(0.27, 0.19, 0.04, 0.2).ball(-0.24, 0.17, 0.06, 0.2).ball(0, 0.72, -0.36, 0.22);
        m.k(0.015).col(RED).ell(0, 0.56, 0.16, 0.39, 0.4, 0.335);
        m.k(0.01).col(SKN2).ell(0, 0.62, 0.36, 0.29, 0.215, 0.155);
        m.k(0.03).col(SN).ell(0.02, 0.97, 0.2, 0.27, 0.1, 0.2).ball(-0.19, 0.9, 0.3, 0.09).ball(0.2, 0.92, 0.28, 0.08).ell(0, 0.17, 0.34, 0.24, 0.1, 0.12);
        m.k(0).col(16777215).ell(0.13, 0.665, 0.478, 0.1, 0.105, 0.05, { rot: [-6, 16, 0], mir: true });
        const p0 = m.prims.length;
        m.on("pup").col(INK2).ell(-0.128, 0.66, 0.524, 0.064, 0.07, 0.032, { rot: [-6, -14, 0] }).col(16742958, 1).ball(-0.12, 0.668, 0.556, 0.018);
        const p1 = m.prims.length;
        m.on("ball").col(INK2).ell(0.13, 0.665, 0.5, 0.122, 0.127, 0.09, PM2).col(16777215).ell(0.13, 0.665, 0.5, 0.092, 0.097, 0.1, PM2);
        keep3(m, p0, p1, 0.02);
        m.col(15247754).ball(0, 0.57, 0.52, 0.036);
        m.col(PINE);
        for (const q of [1, -1]) {
          m.cap(q * 0.035, 0.8, 0.5, q * 0.29, 0.9, 0.36, 0.042, 0.03);
          for (let i = 0; i < 3; i++) m.cap(q * (0.09 + i * 0.07), 0.83 + i * 0.025, 0.48 - i * 0.035, q * (0.13 + i * 0.09), 0.94 + i * 0.02, 0.48 - i * 0.05, 0.028, 0.012);
          m.cap(q * 0.05, 0.535, 0.53, q * 0.2, 0.485, 0.47, 0.03, 0.012).cap(q * 0.1, 0.52, 0.52, q * 0.235, 0.55, 0.46, 0.024, 0.01);
        }
        m.col(8004656).cap(-0.1, 0.455, 0.515, 0, 0.478, 0.53, 0.02).cap(0.1, 0.455, 0.515, 0, 0.478, 0.53, 0.02);
        m.col(WD5).on("twL");
        tube2(m, [[0.42, 0.64, 0.05], [0.66, 0.8, 0.08], [0.78, 1.06, 0.05]], 0.046, 0.018);
        m.cap(0.66, 0.8, 0.08, 0.88, 0.84, 0.12, 0.028, 0.014).cap(0.72, 0.93, 0.06, 0.64, 1.04, 0.1, 0.022, 0.012);
        m.on("twR");
        tube2(m, [[-0.42, 0.59, 0.08], [-0.68, 0.66, 0.14], [-0.86, 0.54, 0.22]], 0.046, 0.03);
        m.cap(-0.64, 0.65, 0.13, -0.72, 0.84, 0.12, 0.026, 0.013);
        m.col(4880584).ell(-0.9, 0.51, 0.24, 0.085, 0.07, 0.06, { rot: [0, 0, 30] }).cap(-0.84, 0.54, 0.28, -0.8, 0.47, 0.32, 0.03, 0.024).col(16774374).cap(-0.84, 0.58, 0.22, -0.79, 0.51, 0.22, 0.034, 0.034);
        m.on("ball").col(11107408).box(-0.02, 1.2, -0.14, 0.18, 0.07, 0.024, 0.012, { rot: [-14, 10, 16] }).cap(0, 0.95, -0.12, -0.02, 1.2, -0.16, 0.028).col(6121080).ball(-0.4, 0.7, 0.2, 0.05).ball(0.42, 0.34, 0.16, 0.055);
        m.col(ICE, 0.4).on("ice1");
        spike3(m, [0.18, 0.97, 0], [0.42, 1.34, 0.02], 0.085);
        spike3(m, [0.24, 0.95, 0.02], [0.6, 1.14, 0.08], 0.065);
        m.on("ice2");
        spike3(m, [-0.18, 0.97, 0], [-0.38, 1.36, 0.02], 0.085);
        spike3(m, [-0.24, 0.95, 0.02], [-0.62, 1.12, 0.08], 0.065);
        m.on("ball").col(16766586).cap(0.31, 0.5, 0.3, 0.33, 0.36, 0.26, 0.02, PM2).cap(0.24, 0.37, 0.42, 0.27, 0.27, 0.34, 0.02, PM2);
        m.col(SH).ell(0, 0.02, -0.06, 0.6, 0.16, 0.5, P3).ell(0.46, 0.62, -0.05, 0.1, 0.05, 0.2, P3).ell(-0.42, 0.84, -0.02, 0.1, 0.05, 0.14, P3);
        m.on("lump").k(0.04).col(SN).ball(0.46, 0.07, 0.34, 0.11).ball(0.58, 0.04, 0.26, 0.07).ball(-0.5, 0.06, 0.32, 0.09).ball(-0.44, 0.05, -0.42, 0.12);
      }, (t, s) => {
        const A7 = act(t, s, { go: 0.95, lean: 0, gs: 0.1 }), { w, h, c } = A7, roll = sm3((s.atk - 0.33) / 0.3) * 6.2832, rk = S4(t * 1.7), g = 0.02 + c;
        return {
          root: A7.root,
          rock: { r: [S4(t * 1.1) * 0.03, S4(t * 0.8) * 0.08, rk * 0.13 * (1 - c * 0.7) + s.move * S4(s.phase * 6.283) * 0.2], p: [-rk * 0.03, c * 0.02, 0] },
          ball: { r: [-w * 0.7 + roll - A7.u * 0.3 + A7.g * 0.3 + s.cast * -0.2, 0, 0], s: [1 + c * 0.13, 1 + c * 0.13 + S4(t * 3.4) * 0.01, 1 + c * 0.13], p: [0, h * 0.05 + c * 0.06, 0] },
          twL: { r: [0, 0, S4(t * 2.3) * 0.08 + c * 0.5 + s.cast * 0.5 - A7.g * 0.5] },
          twR: { r: [0, 0, S4(t * 2.1 + 1) * 0.08 - c * 0.7 - s.cast * 0.6 + A7.g * 0.4] },
          ice1: { s: g },
          ice2: { s: g },
          pup: { p: [S4(t * 0.7) * 0.018, S4(t * 1.1) * 0.012, 0], s: [1 + c * 0.2, (S4(t * 0.9) > 0.985 ? 0.15 : 1) * (1 + c * 0.2), 1] }
        };
      });
      model("hoshikui", { res: 50, h: 1.2, hit: 0.5 }, (m) => {
        const NV = 3093880, NV2 = 4672158, FL = 15525885, FL2 = 12432622, YL = 16769658;
        m.bone("body", [0, 0.06, 0]).bone("head", [0, 0.74, 0.02], "body").bone("jaw", [0, 0.82, 0.12], "head").boneLR("ear", [0.18, 1.02, 0], "head").boneLR("arm", [0.26, 0.6, 0.1], "body").bone("star", [0, 0.63, 0.51], "body").bone("tail1", [0.1, 0.22, -0.24], "body").bone("tail2", [0.46, 0.3, -0.34], "tail1").bone("tail3", [0.7, 0.6, -0.3], "tail2");
        m.on("body").k(0.06).col(NV).ell(0, 0.42, 0, 0.33, 0.36, 0.29).ell(0, 0.25, 0.03, 0.37, 0.24, 0.32);
        m.k(0.04).col(FL).ell(0.21, 0.07, 0.2, 0.12, 0.08, 0.17, M3);
        m.k(0.05);
        for (let i = 0; i < 9; i++) {
          const a = i * 0.698 + 0.35;
          m.col(i % 2 ? FL : 16315903).ball(S4(a) * 0.25, 0.67 + i % 2 * 0.025 - C4(a) * 0.035, C4(a) * 0.22 - 0.01, 0.108);
        }
        m.col(FL2).ball(0, 0.5, -0.24, 0.17).ball(0.2, 0.42, -0.2, 0.15).ball(-0.2, 0.42, -0.2, 0.15).ball(0, 0.28, -0.28, 0.16);
        m.on("head").k(0.04).col(NV2).ell(0, 0.92, 0.04, 0.26, 0.2, 0.22).col(FL).ball(0, 1.12, 0, 0.1).ball(0.1, 1.09, -0.02, 0.085).ball(-0.1, 1.09, -0.02, 0.085).ball(0.03, 1.18, 0.04, 0.06);
        m.k(0.03).col(14077432).ell(0, 0.875, 0.2, 0.15, 0.085, 0.1).on("jaw").ell(0, 0.8, 0.18, 0.12, 0.055, 0.09);
        m.on("head").k(0).col(3809098).ell(0, 0.825, 0.275, 0.085, 0.035, 0.05).col(9068480).ell(0, 0.925, 0.29, 0.035, 0.024, 0.02);
        m.col(1841728).ell(0.118, 0.965, 0.212, 0.062, 0.07, 0.03, { mir: true, rot: [0, 26, 0] }).col(YL, 0.4).ell(0.12, 0.965, 0.226, 0.05, 0.058, 0.028, { mir: true, rot: [0, 26, 0] }).col(2759226).ell(0.112, 0.958, 0.252, 0.015, 0.028, 0.016, M3);
        m.on("earL").k(0.03).col(NV2);
        tube2(m, [[0.17, 1.03, 0], [0.32, 1.08, -0.02], [0.42, 0.92, 0]], 0.055, 0.085, M3);
        m.col(FL).ball(0.425, 0.885, 0, 0.09, M3);
        m.on("armL").k(0.03).col(NV2).cap(0.26, 0.6, 0.1, 0.15, 0.55, 0.31, 0.072, 0.062, M3).col(FL).ball(0.13, 0.55, 0.335, 0.064, M3);
        m.on("star").k(0.01).col(YL, 1);
        star2(m, 0, 0.63, 0.51, 0.14);
        m.k(0.05).col(NV2).on("tail1").cap(0.05, 0.22, -0.24, 0.44, 0.29, -0.34, 0.1, 0.13).on("tail2").col(9406174).cap(0.46, 0.3, -0.34, 0.69, 0.56, -0.3, 0.135, 0.13).on("tail3").col(FL).cap(0.7, 0.6, -0.3, 0.72, 0.84, -0.26, 0.12, 0.07).ball(0.79, 0.68, -0.28, 0.08).ball(0.62, 0.7, -0.27, 0.075).k(0).col(YL, 1);
        star2(m, 0.7, 1, -0.24, 0.105);
        const i0 = m.prims.length;
        m.on("body");
        for (const [r, c, g] of [[0.31, 5917342, 0.12], [0.265, 10513054, 0.3], [0.22, 15768158, 0.6], [0.17, 16764778, 0.9], [0.1, 16774080, 1]]) m.col(c, g).ell(0, 0.32, 0.34, r, r * 0.95, 0.2, P3);
        m.col(13623551, 1);
        for (const [x, y, z, r] of [[0.3, 0.5, 0.12, 0.022], [-0.31, 0.47, 0.1, 0.02], [0.33, 0.26, 0.14, 0.018], [-0.34, 0.3, 0.16, 0.024], [0.24, 0.62, 0.16, 0.016], [-0.2, 0.15, 0.3, 0.018], [0.19, 0.14, 0.31, 0.02], [-0.27, 0.6, 0.06, 0.016]]) m.ball(x, y, z, r + 0.012, P3);
        m.on("head").ball(0.2, 1.02, 0.16, 0.026, P3).ball(-0.19, 1.05, 0.12, 0.024, P3).ball(-0.24, 0.93, 0.13, 0.024, P3).ball(0.05, 1.06, 0.2, 0.02, P3);
      }, (t, s) => {
        const A7 = act(t, s, { go: 0.7, lean: 0.1 }), { w, h, c } = A7, br = S4(t * 1.9), ch = Math.max(0, S4(t * 1.1)) * Math.abs(S4(t * 7.5)) * (1 - c);
        return {
          root: add2(A7.root, [0, h * 0.28 + Math.abs(S4(s.phase * 6.283)) * s.move * 0.1, 0]),
          body: { s: [1 + br * 0.018 + c * 0.14 - w * 0.05, 1 - br * 0.018 + c * 0.05 - w * 0.1 - A7.g * 0.05, 1 + br * 0.018 + c * 0.14], r: [h * 0.35 - c * 0.12, S4(t * 0.6) * 0.06, S4(t * 0.9) * 0.03] },
          head: { r: [-w * 0.25 - h * 0.15 - c * 0.35 + A7.g * 0.4 + ch * 0.06 + A7.z * 0.3, S4(t * 0.6 + 1) * 0.14, S4(t * 0.9 + 0.6) * 0.07 + A7.z * 0.25], p: [0, br * 0.012 - A7.g * 0.06, h * 0.06] },
          jaw: { r: [ch * 0.3 + (h + c * 0.9) * 0.5 + s.cast * 0.4, 0, 0] },
          earL: { r: [0, 0, S4(t * 1.9 + 0.7) * 0.1 + h * 0.6 + c * 0.5 + A7.u * 0.4] },
          earR: { r: [0, 0, -S4(t * 1.9 + 0.7) * 0.1 - h * 0.6 - c * 0.5 - A7.u * 0.4] },
          armL: { r: [-c * 0.3 - s.cast * 0.25 - h * 0.35 - A7.g * 0.1, 0, 0] },
          armR: { r: [-c * 0.3 - s.cast * 0.25 - h * 0.35 - A7.g * 0.1, 0, 0] },
          star: { p: [0, ch * 0.03 + c * 0.62 + s.cast * 0.5 + h * 0.05, -c * 0.22 - s.cast * 0.15 + h * 0.12], r: [0, 0, S4(t * 0.8) * 0.2 + c * t * 2], s: 1 + c * 0.9 + S4(t * 5) * 0.04 },
          tail1: { r: [0, S4(t * 1.2) * 0.12, S4(t * 1.5) * 0.1] },
          tail2: { r: [S4(t * 1.5 - 0.6) * 0.08, 0, S4(t * 1.5 - 0.7) * 0.16 + c * 0.2] },
          tail3: { r: [0, S4(t * 1.5) * 0.15, S4(t * 1.5 - 1.4) * 0.22] }
        };
      });
      model("kagemori", { res: 66, h: 1.4, hit: 0.75 }, (m) => {
        const BD = 3818100, CT = 5793450, EDG = 10334463, INK2 = 855840;
        m.bone("body", [0, 0.5, 0]).bone("hood", [0, 0.98, 0.02], "body").bone("armR", [-0.19, 0.86, 0.04], "body").bone("armL", [0.19, 0.86, 0.04], "body").bone("pole", [-0.4, 0.74, 0.24], "armR").bone("lamp", [-0.42, 1.4, 0.46], "pole").bone("smoke", [-0.42, 1.28, 0.46], "lamp").bone("orb", [-0.42, 1.11, 0.66], "lamp").bone("tail1", [0, 0.4, 0], "body").bone("tail2", [0, 0.24, 0], "tail1").bone("hem", [0, 0.86, 0], "body");
        m.on("body").k(0.05).col(BD).cone(0, 0.68, 0, 0.17, 0.12, 0.22, 0.04);
        m.on("tail1").cone(0, 0.42, 0, 0.15, 0.165, 0.14, 0.04);
        m.on("tail2");
        for (let i = 0; i < 7; i++) {
          const a = i * 0.898, l = 0 + i * 3 % 4 * 0.035;
          m.cap(S4(a) * 0.1, 0.34, C4(a) * 0.1, S4(a + 0.35) * 0.27, l + 0.02, C4(a + 0.35) * 0.25, 0.075, 0.014);
        }
        m.on("hem").k(0.02).col(CT).cone(0, 0.78, -0.01, 0.33, 0.1, 0.17, 0.04, { sc: [1, 1, 0.86] });
        m.k(0).col(EDG, 0.5);
        for (let i = 0; i < 12; i++) {
          const a = i * 0.5236;
          m.cone(S4(a) * 0.31, 0.615 - i % 3 * 0.02, C4(a) * 0.265 - 0.01, 6e-3, 0.06, 0.055 + i % 3 * 0.02, 4e-3);
        }
        m.col(EDG, 0.5).torus(0, 0.647, -0.01, 0.32, 0.016, { sc: [1, 1, 0.87] });
        m.on("hood").k(0.04).col(CT).ell(0, 1.12, 0.02, 0.22, 0.235, 0.215).cap(0, 1.26, -0.06, 0.06, 1.44, -0.2, 0.12, 0.036).cap(0.06, 1.44, -0.2, 0.13, 1.38, -0.34, 0.04, 0.016);
        m.k(0.012).col(INK2).ell(0, 1.09, 0.2, 0.15, 0.172, 0.19, { sub: true });
        m.k(0).col(EDG, 0.5).torus(0, 1.095, 0.178, 0.162, 0.022, { rot: [86, 0, 0], sc: [1, 1, 1.13] });
        m.col(15134207, 1).ell(0.064, 1.1, 0.11, 0.032, 0.05, 0.03, { mir: true, rot: [0, 0, 14] }).ell(0.064, 1.1, 0.11, 0.036, 0.054, 0.045, { paint: true, mir: true, rot: [0, 0, 14] });
        m.on("hem").col(3950208);
        for (let i = 0; i < 7; i++) {
          const a = i * 0.8976 + 0.4;
          m.cap(S4(a) * 0.15, 0.9, C4(a) * 0.13, S4(a) * 0.34, 0.68, C4(a) * 0.29, 0.016, 0.032, P3);
        }
        m.on("armR").k(0.03).col(CT).cap(-0.18, 0.87, 0.03, -0.36, 0.77, 0.2, 0.075, 0.085).k(0.01).col(BD).ball(-0.4, 0.745, 0.24, 0.055);
        m.k(0).col(EDG, 0.4).torus(-0.355, 0.77, 0.195, 0.078, 0.017, { rot: [40, 50, 0] }).on("armL").torus(0.415, 0.7, 0.15, 0.08, 0.017, { rot: [24, -20, 34] }).k(0.03).col(CT).cap(0.18, 0.87, 0.03, 0.4, 0.72, 0.14, 0.075, 0.08).k(0.01).col(BD);
        for (let i = 0; i < 3; i++) m.cap(0.43, 0.68, 0.16, 0.46 + (i - 1) * 0.035, 0.56, 0.2, 0.024, 0.014);
        m.on("pole").k(0).col(10984372).cap(-0.33, 0.05, 0.16, -0.52, 1.5, 0.28, 0.028, 0.025).cap(-0.52, 1.5, 0.28, -0.51, 1.59, 0.38, 0.025, 0.022).cap(-0.51, 1.59, 0.38, -0.42, 1.5, 0.46, 0.022, 0.02);
        m.on("lamp").col(10134988).cap(-0.42, 1.48, 0.46, -0.42, 1.33, 0.46, 0.012).cone(-0.42, 1.285, 0.46, 0.1, 0.025, 0.038, 0.01).cyl(-0.42, 1.02, 0.46, 0.09, 0.022, 0.01);
        for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.cap(-0.42 + x * 0.066, 1.26, 0.46 + z * 0.066, -0.42 + x * 0.066, 1.03, 0.46 + z * 0.066, 0.013);
        m.col(2501712).cyl(-0.42, 1.14, 0.46, 0.062, 0.1, 0.02).col(16734778, 0.8).ball(-0.42, 1.07, 0.52, 0.018);
        m.on("smoke").k(0.02).col(11845872, 0.35);
        tube2(m, [[-0.42, 1.31, 0.46], [-0.36, 1.4, 0.44], [-0.45, 1.5, 0.43], [-0.36, 1.62, 0.42], [-0.42, 1.72, 0.4]], 0.026, 0.013);
        m.on("orb").k(0.02).col(5205247, 0.7).ball(-0.42, 1.1, 0.66, 0.05);
        spike3(m, [-0.42, 1.12, 0.66], [-0.41, 1.22, 0.66], 0.04);
        spike3(m, [-0.45, 1.1, 0.66], [-0.485, 1.18, 0.66], 0.025);
        spike3(m, [-0.39, 1.1, 0.66], [-0.355, 1.18, 0.66], 0.025);
      }, (t, s) => {
        const A7 = act(t, s, { go: 0.7, lean: 0.16 }), { w, h, c } = A7, f = S4(t * 1.3), up = Math.max(c, s.cast * 0.8);
        return {
          root: add2(A7.root, [0, f * 0.03 + 0.02, 0]),
          body: { r: [0.07 + h * 0.3 - w * 0.1 + A7.g * 0.2, h * -0.5 + w * 0.7, f * 0.03] },
          hem: { s: [1 + f * 0.02 + c * 0.1, 1, 1 + f * 0.02 + c * 0.1], r: [S4(t * 1.3 - 0.4) * 0.03, 0, 0] },
          hood: { r: [0.12 + S4(t * 0.7) * 0.05 - up * 0.3 + A7.g * 0.3 + A7.z * 0.3, S4(t * 0.5) * 0.16 - w * 0.3, S4(t * 0.9) * 0.05 + A7.z * 0.25] },
          tail1: { r: [S4(t * 1.6) * 0.08 - h * 0.3, S4(t * 0.8) * 0.2, S4(t * 1.3 - 0.6) * 0.1] },
          tail2: { r: [S4(t * 1.6 - 0.8) * 0.12 - h * 0.3, S4(t * 0.8 - 0.5) * 0.3, S4(t * 1.3 - 1.3) * 0.14] },
          armR: { r: [-0.05 + f * 0.03 - up * 0.55 - w * 0.9 + h * 0.1 - A7.g * 0.5, -h * 0.3 + w * 0.3, -up * 0.1 - w * 0.5] },
          pole: { r: [up * 0.4 + w * -0.3 + h * 1 + A7.g * 0.3, 0, up * -0.1 + A7.g * -0.7] },
          armL: { r: [-up * 1.5 - A7.g * 1.2 - h * 0.4 + f * 0.05, 0, 0.06 + up * 0.5] },
          lamp: { r: [S4(t * 1.7) * 0.14 - h * 0.9 + w * 0.5, 0, S4(t * 1.3 + 1) * 0.16 + A7.u * 0.5] },
          smoke: { r: [S4(t * 2.1) * 0.12, t * 1.2, S4(t * 1.7) * 0.1], s: [1, (1 + S4(t * 2.6) * 0.12) * (1 - up * 0.9), 1] },
          orb: { p: [0, 0.02 + up * 0.04, -0.2 + up * 0.02], s: 0.02 + up * (3.4 + S4(t * 19) * 0.25) }
        };
      });
      model("ankou", { res: 52, h: 1.5, hit: 0.7 }, (m) => {
        const SK4 = 6968720, SK22 = 9271476, LIP = 14256806, IN = 3936816, ROBE = 3093862, KESA = 14258490, KE2 = 15910506, IV = 16511192;
        m.bone("body", [0, 0.1, 0]).bone("jaw", [0, 0.62, -0.05], "body").boneLR("finA", [0.56, 0.82, 0.05], "body").bone("rod1", [0, 1.3, 0.1], "body").bone("rod2", [0, 1.62, 0.36], "rod1").bone("lamp", [0.02, 1.55, 0.72], "rod2").bone("beads", [0, 0.5, 0.3], "body").bone("glow", [0, 0.72, 0.2], "body").boneLR("eye", [0.3, 1.12, 0.32], "body");
        m.on("body").k(0.05).col(ROBE).cone(0, 0.2, -0.04, 0.6, 0.46, 0.21, 0.05, { sc: [1, 1, 0.84] });
        m.k(0.03);
        for (let i = 0; i < 9; i++) {
          const a = -1.9 + i * 0.475;
          m.cap(S4(a) * 0.5, 0.3, C4(a) * 0.4 - 0.04, S4(a) * 0.62, 0.045, C4(a) * 0.53 - 0.04, 0.05, 0.07);
        }
        m.k(0.05).col(SK4).ell(0, 0.82, -0.06, 0.58, 0.54, 0.47);
        m.k(0.03).col(IN).ell(0, 0.73, 0.34, 0.46, 0.17, 0.36, { sub: true });
        m.k(0).col(LIP);
        for (let i = 0; i < 8; i++) {
          const a = -1.15 + i * 0.3286, b = a + 0.3286, f = (q) => [S4(q) * 0.54, 0.83 + C4(q) * 0.055, C4(q) * 0.43 - 0.03];
          const A7 = f(a), B2 = f(b);
          m.cap(A7[0], A7[1], A7[2], B2[0], B2[1], B2[2], 0.042);
        }
        m.on("jaw").k(0).col(SK22).ell(0, 0.53, 0.1, 0.57, 0.2, 0.46).col(LIP);
        for (let i = 0; i < 8; i++) {
          const a = -1.25 + i * 0.357, b = a + 0.357, f = (q) => [S4(q) * 0.57, 0.655 - C4(q) * 0.03, C4(q) * 0.47 + 0.06];
          const A7 = f(a), B2 = f(b);
          m.cap(A7[0], A7[1], A7[2], B2[0], B2[1], B2[2], 0.046);
        }
        m.col(IN).ell(0, 0.66, 0.12, 0.5, 0.05, 0.38);
        m.col(IV);
        for (const [a, l, r] of [[-1.05, 0.13, 0.036], [-0.72, 0.2, 0.044], [-0.36, 0.12, 0.034], [-0.04, 0.17, 0.04], [0.34, 0.23, 0.046], [0.7, 0.13, 0.036], [1.04, 0.17, 0.04]]) m.cone(S4(a) * 0.52, 0.66 + l * 0.5, C4(a) * 0.46 + 0.05, r, 4e-3, l * 0.5, 4e-3, { rot: [C4(a) * 8, 0, -S4(a) * 8] });
        m.on("body");
        for (const [a, l, r] of [[-0.9, 0.15, 0.036], [-0.54, 0.1, 0.032], [-0.18, 0.14, 0.036], [0.16, 0.1, 0.03], [0.52, 0.16, 0.038], [0.88, 0.11, 0.034]]) m.cone(S4(a) * 0.5, 0.83 - l * 0.5, C4(a) * 0.42 - 0.03, 4e-3, r, l * 0.5, 4e-3);
        m.on("glow").col(16752698, 1).ball(0, 0.74, 0.12, 0.05);
        m.on("eyeL").k(0.02).col(SK22).ball(0.3, 1.13, 0.3, 0.115, M3).k(0).col(14221178, 1).ell(0.315, 1.115, 0.385, 0.06, 0.04, 0.035, { mir: true, rot: [0, 30, 0] }).col(SK22).cap(0.24, 1.17, 0.4, 0.4, 1.15, 0.34, 0.036, 0.03, M3);
        m.on("body").col(15789280).k(0.01).cap(0.16, 1.26, 0.36, 0.34, 1.27, 0.3, 0.036, 0.03, M3).cap(0.34, 1.27, 0.3, 0.48, 1.12, 0.27, 0.03, 0.012, M3);
        m.on("finAL").k(0.04).col(ROBE);
        flat3(m, [0.42, 0.95, 0.05], [0.92, 0.2, 0.2], 0.24, 0.07, [0.8, 0.5, 0.3], M3);
        m.k(0.01).col(KE2);
        flat3(m, [0.74, 0.34, 0.12], [0.98, 0.1, 0.22], 0.22, 0.045, [0.8, 0.5, 0.3], M3);
        const i0 = m.prims.length;
        m.on("beads").k(0).col(11027514);
        for (let i = 0; i < 9; i++) {
          const a = -1.12 + i * 0.28;
          m.ball(S4(a) * 0.5, 0.385 - C4(a) * 0.07, C4(a) * 0.43 + 0.04, i === 4 ? 0.078 : 0.055, i === 4 ? { c: 8380596, g: 0.7 } : {});
        }
        const i1 = m.prims.length;
        m.on("rod1").k(0.01).col(SK22);
        tube2(m, [[0, 1.28, 0.06], [0, 1.5, 0.16], [0, 1.64, 0.36]], 0.06, 0.032);
        m.on("rod2");
        tube2(m, [[0, 1.64, 0.36], [0.01, 1.66, 0.56], [0.02, 1.56, 0.72]], 0.032, 0.02);
        m.on("lamp").k(0).col(2760752).cyl(0.02, 1.5, 0.74, 0.07, 0.025, 0.01).cyl(0.02, 1.17, 0.74, 0.07, 0.025, 0.01).col(16757575, 1).ell(0.02, 1.335, 0.74, 0.145, 0.16, 0.145).col(14177834).cap(0.02, 1.15, 0.74, 0.02, 1.02, 0.74, 0.022, 0.03);
        m.on("body").col(SK22).ell(0, 1.3, 0.05, 0.3, 0.14, 0.3, P3);
        m.col(4930416);
        for (const [x, y, z, r] of [[0.4, 1, 0.05, 0.05], [-0.45, 0.95, 0.08, 0.06], [-0.2, 1.3, 0.1, 0.04], [0.12, 1.34, -0.06, 0.05], [-0.5, 0.74, -0.1, 0.06], [0.52, 0.72, -0.12, 0.05], [0.24, 0.95, 0.4, 0.03]]) m.ball(x, y, z, r, P3);
        m.col(KESA).box(-0.02, 0.12, 0.3, 0.17, 0.26, 0.4, 0.02, { paint: true, rot: [0, 0, 34] }).col(KE2).box(-0.17, 0.06, 0.3, 0.026, 0.3, 0.4, 0, { paint: true, rot: [0, 0, 34] }).box(0.13, 0.16, 0.3, 0.026, 0.3, 0.4, 0, { paint: true, rot: [0, 0, 34] }).box(-0.02, 0.13, 0.3, 0.15, 0.02, 0.4, 0, { paint: true, rot: [0, 0, 34] });
        keep3(m, i0, i1, 0.02);
        m.on("lamp").col(14708780, 0.8);
        for (const y of [1.25, 1.335, 1.42]) m.box(0.02, y, 0.74, 0.2, 0.012, 0.2, 0, P3);
        m.col(4856860).box(0.02, 1.32, 0.88, 0.022, 0.075, 0.03, 0, P3).box(0.02, 1.33, 0.88, 0.06, 0.018, 0.03, 0, P3);
      }, (t, s) => {
        const A7 = act(t, s, { go: 0.75, lean: 0.2 }), { w, h, c } = A7, br = S4(t * 1.5), op = Math.max(w * 1.1, c * 0.85, s.cast * 0.3), mum = Math.max(0, S4(t * 0.6)) * (0.5 + 0.5 * S4(t * 6.5)) * (1 - op);
        return {
          root: A7.root,
          body: { s: [1 + br * 0.012 + c * 0.05, 1 + br * 0.018, 1 + br * 0.012 + c * 0.05], r: [-op * 0.16 + h * 0.16 + A7.g * 0.16, S4(t * 0.5) * 0.06, S4(t * 0.75) * 0.03 + A7.z * 0.1] },
          jaw: { r: [op * 0.5 + mum * 0.09 - h * 0.06, 0, 0], p: [0, -op * 0.03, 0] },
          finAL: { r: [-A7.g * 0.9 - op * 0.5, 0, br * 0.06 + op * 0.55 + s.cast * 0.5] },
          finAR: { r: [-A7.g * 0.9 - op * 0.5 - s.cast * 0.9, 0, -br * 0.06 - op * 0.55] },
          rod1: { r: [S4(t * 1.1) * 0.06 + h * 0.5 - c * 0.3 - w * 0.4, 0, S4(t * 0.8) * 0.08] },
          rod2: { r: [S4(t * 1.1 - 0.7) * 0.1 + h * 0.6 - c * 0.2, 0, S4(t * 0.8 - 0.6) * 0.1] },
          lamp: { r: [-S4(t * 1.1 - 1.2) * 0.16 - h * 0.9 + c * 0.5, 0, S4(t * 0.8 - 1.3) * 0.2 + A7.u * 0.5], s: 1 + c * 0.45 + S4(t * 6) * 0.012 },
          beads: { p: [0, br * 8e-3 - h * 0.02, h * 0.04] },
          glow: { s: 0.05 + c * 3.8 },
          eyeL: { s: [1, S4(t * 0.85) > 0.975 ? 0.35 : 1 + c * 0.25, 1] },
          eyeR: { s: [1, S4(t * 0.85) > 0.975 ? 0.35 : 1 + c * 0.25, 1] }
        };
      });
      model("ikari", { res: 56, h: 1.55, hit: 0.85 }, (m) => {
        const SK4 = 10475718, SK22 = 6266774, WH5 = 15331820, NV = 3230076, IR3 = 8094358, RU4 = 12083774, SEA = 3842222, SEA2 = 9430752, WEED = 4161370;
        m.bone("water", [0, 0.05, 0]).bone("hips", [0, 0.5, 0], "water").bone("torso", [0, 0.66, 0], "hips").bone("head", [0, 1.13, 0.08], "torso").boneLR("arm", [0.3, 1.04, 0.02], "torso").bone("fore", [-0.44, 0.84, 0.18], "armR").bone("anchor", [-0.36, 0.92, 0.34], "fore").bone("weed", [0, 1.02, 0.2], "head").bone("ring", [0, 0.04, 0]);
        m.on("ring").k(0.02).col(SEA, 0.1).cyl(0, 0.03, 0, 0.4, 0.03, 0.02).col(SEA2, 0.35).torus(0, 0.05, 0, 0.41, 0.026).torus(0, 0.065, 0, 0.27, 0.02);
        m.on("water").k(0.05).col(SEA, 0.12).cone(0, 0.22, 0, 0.25, 0.13, 0.18, 0.03);
        for (let i = 0; i < 6; i++) {
          const a = i * 1.047;
          m.cap(S4(a) * 0.22, 0.06, C4(a) * 0.22, S4(a + 0.9) * 0.13, 0.42, C4(a + 0.9) * 0.12, 0.05, 0.035);
        }
        m.on("hips").k(0.04).col(NV).cone(0, 0.5, 0, 0.14, 0.21, 0.1, 0.03).k(0).col(8016438).torus(0, 0.6, 0, 0.2, 0.026).col(15912810, 0.2).box(0, 0.6, 0.2, 0.04, 0.035, 0.02, 6e-3);
        m.on("torso").k(0.04).col(WH5).ell(0, 0.84, 0, 0.28, 0.27, 0.2).ell(0, 1, -0.01, 0.33, 0.16, 0.19);
        m.k(0).col(NV).box(0, 1.04, -0.18, 0.22, 0.12, 0.03, 0.02, { rot: [-8, 0, 0] }).cap(0.18, 1.13, 0.1, 0.03, 0.95, 0.22, 0.036, 0.03, M3).col(14238511).cap(0, 0.95, 0.23, 0.05, 0.8, 0.23, 0.03, 0.036).cap(0, 0.95, 0.23, -0.06, 0.82, 0.23, 0.03, 0.034);
        m.on("head").k(0.03).col(SK4).ell(0, 1.27, 0.07, 0.2, 0.185, 0.185).ell(0, 1.16, 0.11, 0.15, 0.1, 0.13);
        m.k(0).col(1323068).ell(0.082, 1.275, 0.215, 0.058, 0.064, 0.045, M3).ell(0, 1.13, 0.222, 0.058, 0.05, 0.035).col(14221298, 1).ball(0.086, 1.265, 0.253, 0.026, M3).col(SK22).k(0.01).ell(0, 1.21, 0.262, 0.038, 0.036, 0.036);
        m.k(0.02).col(WEED).cap(-0.18, 1.36, 0.02, -0.215, 1.08, 0.02, 0.045, 0.02).cap(0.18, 1.36, 0.02, 0.225, 1.05, 0.02, 0.045, 0.02).cap(0, 1.32, -0.13, 0.03, 1, -0.17, 0.11, 0.05);
        m.k(0).col(NV).cyl(0, 1.41, 0.04, 0.215, 0.036, 0.012, { rot: [-9, 0, 5] }).col(WH5).ell(0, 1.475, 0.02, 0.25, 0.064, 0.24, { rot: [-9, 0, 5] }).col(15912810, 0.4).ball(0, 1.415, 0.255, 0.034);
        m.on("weed").k(0.015).col(SEA2, 0.45).cap(0, 1.115, 0.245, 0, 1.02, 0.285, 0.04, 0.032).cap(0, 1.02, 0.285, 0.01, 0.86, 0.275, 0.032, 0.022).ball(-0.02, 0.79, 0.27, 0.026);
        m.on("armL").k(0.03).col(WH5).cap(0.3, 1.02, 0, 0.42, 0.8, 0.04, 0.105, 0.085).col(SK4).cap(0.42, 0.8, 0.04, 0.44, 0.56, 0.16, 0.075, 0.1).ball(0.44, 0.5, 0.18, 0.1).k(0.01);
        for (let i = 0; i < 4; i++) m.cap(0.38 + i * 0.042, 0.47, 0.22, 0.38 + i * 0.042, 0.37, 0.22, 0.03, 0.02);
        m.on("armR").k(0.03).col(WH5).cap(-0.3, 1.02, 0, -0.45, 0.84, 0.1, 0.105, 0.085);
        m.on("fore").col(SK4).cap(-0.45, 0.84, 0.12, -0.4, 0.9, 0.32, 0.075, 0.095).ball(-0.38, 0.92, 0.36, 0.1);
        m.on("anchor").k(0).col(IR3);
        m.cap(-0.36, 0.8, 0.48, -0.84, 1.64, -0.2, 0.05, 0.055).torus(-0.335, 0.73, 0.54, 0.085, 0.028, { rot: [48, 0, 90] });
        const X = [0.88, 0.46, 0.1], up = [-0.4, 0.72, -0.57], O = [-0.84, 1.64, -0.2], q = (a) => [0, 1, 2].map((i) => O[i] + X[i] * S4(a) * 0.39 + up[i] * (C4(a) - 1) * 0.38);
        m.k(0.02);
        for (let i = -4; i < 4; i++) m.cap(...q(i * 0.31), ...q((i + 1) * 0.31), 0.058 - Math.abs(i) * 3e-3, 0.058 - Math.abs(i + 1) * 3e-3);
        for (const g of [1, -1]) {
          const e = q(g * 1.22);
          spike3(m, [e[0], e[1] + 0.05, e[2] - 0.02], [e[0] + (g > 0 ? 0.02 : -0.08), e[1] - 0.24, e[2] + 0.16], 0.12);
        }
        m.cap(-0.6, 0.93, 0.46, -0.18, 0.97, 0.5, 0.036, 0.036);
        m.on("torso").k(0).col(7173520);
        for (let i = 0; i < 6; i++) {
          const f = i / 5;
          m.ell(0.25 - f * 0.42, 0.66 + f * 0.33, 0.185 + S4(f * 3.14) * 0.045, 0.052, 0.034, 0.03, { rot: [0, 0, i % 2 ? -10 : -62] });
        }
        m.col(NV);
        for (const y of [0.68, 0.79, 0.9]) m.box(0, y, 0, 0.235, 0.024, 0.3, 0, P3);
        m.on("armL").box(0.37, 0.92, 0, 0.14, 0.022, 0.14, 0, { paint: true, rot: [0, 0, -28] }).on("armR").box(-0.37, 0.94, 0.05, 0.14, 0.022, 0.14, 0, { paint: true, rot: [0, 0, 28] });
        m.col(NV);
        star2(m, 0.47, 0.68, 0.2, 0.05, P3);
        m.on("anchor").col(RU4).ball(-0.77, 1.5, -0.1, 0.1, P3).ball(-1.14, 1.4, -0.2, 0.12, P3).ball(-0.5, 1.74, -0.12, 0.09, P3).ball(-0.56, 1.14, 0.18, 0.08, P3).col(14673628).k(0.01).cone(-0.98, 1.63, -0.24, 0.045, 0.025, 0.03, 6e-3).cone(-0.7, 1.75, -0.2, 0.04, 0.022, 0.028, 6e-3);
      }, (t, s) => {
        const A7 = act(t, s, { go: 0.6, lean: 0.18 }), { w, h, c } = A7, f = S4(t * 1.25), up = Math.max(w, c), sw = S4(t * 0.8);
        return {
          root: add2(A7.root, [0, 0, 0]),
          water: { r: [0, t * 0, sw * 0.03], s: [1 + S4(t * 2.1) * 0.04 + c * 0.2, 1 + S4(t * 2.1 + 1.5) * 0.05, 1 + S4(t * 2.1) * 0.04 + c * 0.2] },
          ring: { s: [1 + S4(t * 1.6) * 0.07 + c * 0.45, 1 + c * 2.2 * (1 + S4(t * 13) * 0.12), 1 + S4(t * 1.6) * 0.07 + c * 0.45], r: [0, S4(t * 0.6) * 0.2, 0] },
          hips: { p: [sw * 0.02, f * 0.02, 0], r: [0, sw * 0.06, -sw * 0.04] },
          torso: { r: [0.1 + f * 0.02 - up * 0.25 + h * 0.5 + A7.g * 0.25, sw * 0.08 - w * 0.3 + h * 0.3, sw * 0.05], s: [1, 1 + f * 0.012, 1] },
          head: { r: [0.12 + S4(t * 0.7) * 0.06 - up * 0.1 + A7.z * 0.3 + A7.g * 0.2, S4(t * 0.45) * 0.22 - h * 0.2, S4(t * 0.8 + 0.7) * 0.08 + A7.z * 0.25] },
          weed: { r: [S4(t * 1.25 - 0.6) * 0.08 - h * 0.4, 0, S4(t * 0.8 - 0.4) * 0.1] },
          armL: { r: [f * 0.05 - up * 2.3 - h * 0.7 - A7.g * 1.3 - s.cast * 1.5, 0, 0.05 + sw * 0.04 - up * 0.4] },
          armR: { r: [f * 0.03 - up * 1.3 - h * 0.5 - A7.g * 0.3, h * 0.3, -up * 0.1] },
          fore: { r: [-up * 0.2 + h * 0.3, 0, 0] },
          anchor: { r: [up * 0.9 + h * 2.2 + f * 0.02, 0, up * 0.25] }
        };
      });
      model("konoe", { res: 62, h: 1.6, hit: 0.8 }, (m) => {
        const SK4 = 5748142, SK22 = 2977660, GD2 = 15778398, BL = 5008056, BL2 = 10337522, NV = 2899832, CO = 16741468, SH = 16445660;
        m.bone("hips", [0, 0.46, 0]).bone("torso", [0, 0.6, 0], "hips").bone("head", [0, 1.02, 0.02], "torso").bone("crest", [0, 1.36, 0], "head").boneLR("leg", [0.13, 0.44, 0]).boneLR("arm", [0.28, 0.96, 0], "torso").bone("spear", [-0.46, 0.7, 0.22], "armR").bone("tip", [-0.46, 1.36, 0.25], "spear").bone("shield", [0.46, 0.7, 0.28], "armL").bone("cape", [0, 0.98, -0.16], "torso").bone("gill", [0, 1.13, 0], "head");
        m.on("legL").k(0.02).col(BL).cap(0.13, 0.42, 0, 0.15, 0.16, 0, 0.1, 0.075, M3).k(0.01).col(GD2).cyl(0.15, 0.15, 0, 0.088, 0.026, 0.01, M3).k(0.02).col(CO).ell(0.16, 0.045, 0.09, 0.085, 0.042, 0.13, M3);
        m.on("torso").k(0.03).col(BL).ell(0, 0.86, 0, 0.26, 0.22, 0.19).ell(0, 0.67, 0, 0.2, 0.14, 0.16);
        m.on("hips").k(0).col(NV).cone(0, 0.46, 0, 0.285, 0.2, 0.12, 0.03, { sc: [1, 1, 0.86] });
        for (let i = 0; i < 10; i++) {
          const a = i * 0.628;
          m.col(i % 2 ? BL2 : GD2).ell(S4(a) * 0.262, 0.4, C4(a) * 0.262 * 0.87, 0.09, 0.1, 0.032, { rot: [-12, a * D4, 0] });
        }
        m.on("torso").k(0).col(GD2).torus(0, 0.6, 0, 0.2, 0.032, { sc: [1, 1, 0.84] }).torus(0, 1.03, 0, 0.15, 0.03).col(CO, 0.35).ball(0, 0.6, 0.185, 0.045);
        m.on("armL").col(SH);
        for (let i = -1; i <= 1; i++) m.cap(0.26, 1.03, 0, 0.42 - Math.abs(i) * 0.02, 1.03, i * 0.12, 0.06, 0.062, M3);
        m.on("head").k(0.04).col(SK4).ell(0, 1.21, 0.05, 0.22, 0.2, 0.225).ell(0, 1.13, 0.22, 0.125, 0.085, 0.1);
        m.k(0).col(1191998).cap(-0.095, 1.075, 0.29, 0, 1.11, 0.33, 0.022).cap(0.095, 1.075, 0.29, 0, 1.11, 0.33, 0.022);
        m.col(SH).ell(0.16, 1.235, 0.165, 0.06, 0.085, 0.075, { mir: true, rot: [0, -20, 0] }).col(16758062, 1).ell(0.178, 1.235, 0.195, 0.045, 0.06, 0.052, { mir: true, rot: [0, -20, 0] }).col(1318956).ell(0.192, 1.232, 0.228, 0.02, 0.03, 0.024, M3);
        m.on("gill").k(0.01).col(CO);
        for (let i = 0; i < 3; i++) m.cap(0.19, 1.16 - i * 0.035, -0.02, 0.33 - i * 0.02, 1.2 - i * 0.08, -0.09, 0.032, 0.013, M3);
        m.on("head").k(0.01).col(GD2).ell(0, 1.31, -0.01, 0.225, 0.145, 0.23).k(0).cap(0, 1.33, 0.215, 0, 1.2, 0.275, 0.032, 0.014);
        m.on("crest").k(0.012).col(CO);
        for (let i = 0; i < 5; i++) {
          const a = -0.7 + i * 0.42, L = 0.3 - Math.abs(i - 1.4) * 0.035;
          m.cap(0, 1.38 - Math.max(0, i - 2) * 0.035, -0.02 - S4(a) * 0.12, 0, 1.4 + C4(a) * L, -0.02 - S4(a) * (L + 0.12), 0.042, 0.026);
        }
        m.on("armL").k(0.03).col(SK4).cap(0.29, 0.95, 0, 0.41, 0.75, 0.1, 0.068, 0.06).ball(0.43, 0.71, 0.15, 0.062);
        m.on("armR").cap(-0.29, 0.95, 0, -0.43, 0.76, 0.13, 0.068, 0.06).ball(-0.46, 0.72, 0.21, 0.07);
        m.on("spear").k(0).col(CO).cap(-0.46, 0.03, 0.18, -0.45, 0.75, 0.23, 0.028, 0.034).cap(-0.45, 0.75, 0.23, -0.46, 1.38, 0.25, 0.034, 0.036).k(0.015).cap(-0.46, 0.3, 0.2, -0.54, 0.39, 0.21, 0.026, 0.014).cap(-0.45, 0.96, 0.24, -0.38, 1.05, 0.25, 0.026, 0.014);
        m.on("tip").k(0.02).col(CO);
        tube2(m, [[-0.46, 1.36, 0.25], [-0.48, 1.54, 0.25], [-0.44, 1.68, 0.26], [-0.46, 1.88, 0.27]], 0.058, 0.026);
        tube2(m, [[-0.47, 1.44, 0.25], [-0.34, 1.54, 0.26], [-0.3, 1.69, 0.27]], 0.044, 0.025);
        tube2(m, [[-0.48, 1.52, 0.25], [-0.62, 1.6, 0.26], [-0.62, 1.73, 0.27]], 0.04, 0.024);
        m.cap(-0.33, 1.56, 0.26, -0.23, 1.59, 0.27, 0.03, 0.022).cap(-0.44, 1.68, 0.26, -0.36, 1.79, 0.27, 0.03, 0.022);
        m.on("shield").k(0).col(SH).cyl(0.46, 0.68, 0.29, 0.25, 0.034, 0.025, { rot: [90, 0, 0] }).col(GD2).torus(0.46, 0.68, 0.295, 0.245, 0.03, { rot: [90, 0, 0] }).col(16762958, 0.5).ell(0.46, 0.68, 0.32, 0.09, 0.09, 0.045);
        m.on("cape").k(0.02).col(SK22);
        for (let i = -2; i <= 2; i++) m.cap(i * 0.06, 0.98, -0.19, i * 0.15, 0.28 + Math.abs(i) * 0.08, -0.47, 0.055, 0.038);
        m.on("torso").col(BL2);
        for (let r = 0; r < 3; r++) for (let i = -2; i <= 2; i++) m.ell((i + r % 2 * 0.5) * 0.135, 0.94 - r * 0.118, 0.18, 0.05, 0.042, 0.1, P3);
        m.on("shield").col(CO);
        for (let i = 0; i < 6; i++) {
          const a = i * 1.0472;
          m.cap(0.46 + S4(a) * 0.115, 0.68 + C4(a) * 0.115, 0.32, 0.46 + S4(a) * 0.185, 0.68 + C4(a) * 0.185, 0.32, 0.04, 0.02, P3);
        }
        m.on("tip").col(16773340, 0.6).ball(-0.46, 1.9, 0.27, 0.06, P3).ball(-0.3, 1.7, 0.27, 0.045, P3).ball(-0.62, 1.74, 0.27, 0.045, P3).ball(-0.23, 1.58, 0.27, 0.035, P3).ball(-0.36, 1.8, 0.27, 0.035, P3);
      }, (t, s) => {
        const A7 = act(t, s, { go: 0.75, lean: 0.1 }), { w, h, c } = A7, f = S4(t * 1.6), up = Math.max(w, c), k = S4(s.phase * 6.283) * s.move;
        return {
          root: A7.root,
          hips: { p: [0, f * 8e-3 - up * 0.05 - A7.g * 0.06, 0], r: [0, w * -0.35 + h * 0.4 - c * 0.3, 0] },
          legL: { r: [-k * 0.8 - h * 0.45 - up * 0.2, 0, up * 0.08] },
          legR: { r: [k * 0.8 + h * 0.5 + up * 0.3, 0, -up * 0.08] },
          torso: { r: [0.02 + h * 0.22 + up * 0.1 + A7.g * 0.15, w * -0.35 + h * 0.45 - c * 0.25, 0], s: [1, 1 + f * 0.012, 1] },
          head: { r: [A7.g * 0.1 + A7.z * 0.35 - h * 0.1, S4(t * 0.5) * 0.3 * (1 - up) + w * 0.5 - h * 0.6 + c * 0.4, S4(t * 0.8) * 0.03 + A7.z * 0.25] },
          crest: { r: [S4(t * 1.6 - 0.5) * 0.05 - c * 0.2, 0, S4(t * 1.1) * 0.05], s: 1 + c * 0.22 },
          gill: { s: [1 + Math.max(0, S4(t * 2.2)) * 0.12 + c * 0.3, 1, 1] },
          armR: { r: [-up * 0.55 - h * 1.35 - A7.g * 0.3 - s.cast * 1.2, 0, -0.04 - up * 0.35] },
          spear: { r: [up * 1.35 + h * 2.75, 0, up * 0.25] },
          tip: { s: 1 + c * 0.45 },
          armL: { r: [f * 0.03 - A7.g * 0.55 - up * 0.5 + h * 0.6, -A7.g * 0.5, 0.02 - A7.g * 0.1] },
          shield: { r: [A7.g * 0.5, 0, 0], s: 1 + A7.g * 0.12 },
          cape: { r: [0.06 + S4(t * 1.4) * 0.05 + h * 0.5 + s.move * 0.2, 0, S4(t * 0.9) * 0.05] }
        };
      });
      model("tako", { res: 58, h: 1.05, hit: 0.5 }, (m) => {
        const TC = 5076128, TC2 = 3099256, GL = 16050896, RD3 = 15226172, PK = 16764344, RP = 14203002;
        m.bone("pot", [0, 0.08, -0.05]).bone("eyes", [0, 0.6, 0.1], "pot");
        const arms = [
          [[0.12, 0.6, 0.28], [0.3, 0.42, 0.46], [0.46, 0.14, 0.52], [0.66, 0.06, 0.56], [0.74, 0.16, 0.6], [0.66, 0.2, 0.62]],
          [[-0.12, 0.58, 0.3], [-0.24, 0.36, 0.5], [-0.3, 0.09, 0.62], [-0.16, 0.055, 0.74], [-0.06, 0.15, 0.72], [-0.13, 0.2, 0.68]],
          [[0.2, 0.68, 0.2], [0.44, 0.84, 0.26], [0.6, 1.08, 0.24], [0.52, 1.28, 0.24], [0.38, 1.24, 0.28], [0.42, 1.14, 0.3]],
          [[-0.2, 0.68, 0.2], [-0.46, 0.78, 0.26], [-0.66, 0.98, 0.28], [-0.72, 1.2, 0.3]],
          [[0.18, 0.6, 0.2], [0.48, 0.5, 0.1], [0.66, 0.22, 0.02], [0.78, 0.07, -0.1], [0.94, 0.09, -0.14]],
          [[-0.18, 0.58, 0.2], [-0.5, 0.46, 0.1], [-0.64, 0.2, 0.06], [-0.8, 0.07, 0.02], [-0.94, 0.14, 0], [-0.88, 0.22, 0]]
        ];
        arms.forEach((a, i) => {
          m.bone("a" + i, a[0], "pot").bone("b" + i, a[2], "a" + i).bone("c" + i, a[3], "b" + i);
        });
        m.on("pot").k(0.04).col(TC).ell(0, 0.4, -0.1, 0.4, 0.4, 0.4).k(0.05).cyl(0, 0.64, 0.08, 0.27, 0.08, 0.04, { rot: [40, 0, 0] }).k(0.01).col(GL).torus(0, 0.71, 0.145, 0.265, 0.058, { rot: [40, 0, 0] });
        m.k(0.02).col(1838876).ell(0, 0.7, 0.16, 0.215, 0.22, 0.2, { sub: true, rot: [40, 0, 0] });
        m.on("eyes").k(0).col(RD3).ball(0.1, 0.66, 0.15, 0.1, M3).col(16769898, 1).ell(0.105, 0.7, 0.23, 0.066, 0.07, 0.04, M3).col(1838876).ell(0.105, 0.7, 0.268, 0.048, 0.018, 0.014, M3);
        arms.forEach((a, i) => {
          const n = a.length - 1, bn = ["a" + i, "a" + i, "b" + i, "c" + i, "c" + i, "c" + i];
          m.k(0.012);
          for (let j = 0; j < n; j++) {
            const A7 = a[j], B2 = a[j + 1];
            m.on(bn[j]).col(RD3).cap(A7[0], A7[1], A7[2], B2[0], B2[1], B2[2], mix2(0.095, 0.028, j / n), mix2(0.095, 0.028, (j + 1) / n));
          }
          const top2 = i === 2 || i === 3;
          m.col(PK);
          for (let j = 1; j < n; j++) for (const f of [0.25, 0.75]) {
            const A7 = a[j], B2 = a[j + 1], r = mix2(0.095, 0.028, (j + f) / n);
            m.on(bn[j]).ball(mix2(A7[0], B2[0], f) - (top2 ? Math.sign(A7[0]) * r * 0.6 : 0), mix2(A7[1], B2[1], f) + (top2 ? -r * 0.2 : -r * 0.1), mix2(A7[2], B2[2], f) + r * (top2 ? 0.75 : 0.85), r * 0.5, P3);
          }
        });
        m.on("c3").k(0).col(16180976);
        for (let i = -2; i <= 2; i++) m.cap(-0.72, 1.17, 0.33, -0.72 + S4(i * 0.42) * 0.19, 1.17 + C4(i * 0.42) * 0.19, 0.34, 0.035, 0.042);
        m.on("pot").col(RP).torus(0, 0.36, -0.1, 0.4, 0.03).col(RP).cap(0.3, 0.36, 0.18, 0.34, 0.1, 0.2, 0.026, 0.032);
        m.col(GL).k(0.01).cone(-0.3, 0.56, -0.3, 0.05, 0.025, 0.03, 6e-3, { rot: [-40, 40, 0] }).cone(0.33, 0.2, 0.08, 0.045, 0.022, 0.03, 6e-3, { rot: [70, 60, 0] });
        m.col(GL);
        for (const [x, l] of [[-0.2, 0.16], [-0.07, 0.1], [0.08, 0.2], [0.2, 0.12]]) m.cap(x, 0.62, 0.3, x * 1.25, 0.56 - l, 0.36, 0.055, 0.03, P3);
        m.col(TC2).box(0, 0.2, -0.1, 0.5, 0.025, 0.5, 0, P3).box(0, 0.12, -0.1, 0.5, 0.02, 0.5, 0, P3);
      }, (t, s) => {
        const A7 = act(t, s, { go: 0.5, lean: 0.22 }), { w, h, c } = A7, hide = A7.g, o = { root: A7.root, pot: { r: [S4(t * 1.1) * 0.03 - w * 0.25 + h * 0.2 - c * 0.22 + hide * 0.1, S4(t * 0.7) * 0.06 + c * S4(t * 5) * 0.04, S4(t * 0.9) * 0.05 + A7.z * 0.12], p: [0, c * 0.1 + Math.abs(S4(t * 1.1)) * 8e-3, 0] }, eyes: { p: [S4(t * 0.6) * 0.02, hide * -0.12, hide * -0.12 + c * 0.03], s: [1 + c * 0.3, (S4(t * 0.8) > 0.98 ? 0.2 : 1) * (1 + c * 0.3), 1] } };
        for (let i = 0; i < 6; i++) {
          const L = i % 2 ? -1 : 1, top2 = i === 2 || i === 3, f = S4(t * 1.5 + i * 1.3), f2 = S4(t * 1.5 + i * 1.3 - 0.9), f3 = S4(t * 1.5 + i * 1.3 - 1.8), up = Math.max(c, s.cast * 0.55) * (top2 ? 0.15 : 0.75);
          o["a" + i] = { r: [f * 0.06 - w * (top2 ? 0.5 : 0.1) + h * (top2 ? 0.9 : 0) - hide * 0.1, L * f * 0.05, L * (f * 0.08 + up - hide * (top2 ? 0.5 : 0))], s: 1 - hide * 0.25 };
          o["b" + i] = { r: [f2 * 0.08 + h * (top2 ? 0.7 : 0) - w * (top2 ? 0.3 : 0), 0, L * (f2 * (top2 ? 0.22 : 0.08) + up * 0.5)] };
          o["c" + i] = { r: [f3 * 0.1 + h * (top2 ? 0.5 : 0), 0, L * (f3 * (top2 ? 0.3 : 0.15) + up * 0.6)] };
        }
        return o;
      });
      model("uronoko", { res: 54, h: 0.9, fly: 0.3, hit: 0.5 }, (m) => {
        const BK = 2761536, BK2 = 1380383, ED = 11898111, IV = 16774111, HOT = 16751194;
        m.bone("ring", [0, 0.5, 0]).bone("up", [0, 0.5, -0.05], "ring").bone("lo", [0, 0.5, -0.05], "ring").boneLR("hand", [0.36, 0.42, 0.05], "ring").bone("orb", [0, 0.5, 0], "ring").bone("wisp", [0, 0.86, 0], "up");
        const R2 = 0.285, at = (a, r, z = 0) => [S4(a) * r, 0.5 + C4(a) * r, z];
        m.k(0.03).col(BK);
        for (let i = 0; i < 12; i++) {
          const a = i * 0.5236 + 0.2618, A7 = at(a - 0.27, R2), B2 = at(a + 0.27, R2), w = 0.105 + i % 3 * 8e-3;
          m.on(C4(a) > 0 ? "up" : "lo").cap(A7[0], A7[1], 0, B2[0], B2[1], 0, w, w);
        }
        m.k(0.02);
        for (let i = 0; i < 11; i++) {
          const a = i * 0.5712 + 0.15, l = 0.13 + i * 5 % 4 * 0.035, A7 = at(a, R2 + 0.05), B2 = at(a + 0.22, R2 + 0.1 + l);
          m.on(C4(a) > 0 ? "up" : "lo").col(BK2).cone((A7[0] + B2[0]) / 2, (A7[1] + B2[1]) / 2, -0.02, 0.062, 6e-3, Math.hypot(B2[0] - A7[0], B2[1] - A7[1]) / 2, 4e-3, { rot: [0, 0, -Math.atan2(B2[0] - A7[0], B2[1] - A7[1]) * D4] });
        }
        m.k(0).col(IV, 0.12);
        for (let i = 0; i < 12; i++) {
          const a = i * 0.5236, l = 0.1 + i % 2 * 0.05, A7 = at(a, R2 - 0.07, 0.045), B2 = at(a + 0.05, R2 - 0.09 - l, 0.06);
          m.on(C4(a) > -0.01 ? "up" : "lo");
          spike3(m, A7, B2, 0.036);
        }
        m.k(0.012);
        m.on("handL").col(BK).cap(0.36, 0.42, 0.04, 0.5, 0.3, 0.14, 0.045, 0.036, M3).ball(0.51, 0.29, 0.15, 0.055, M3).col(ED, 0.5);
        for (let i = -1; i <= 1; i++) m.cap(0.52, 0.28, 0.16, 0.56 + i * 0.045, 0.2 - Math.abs(i) * -0.02, 0.23, 0.022, 0.012, M3);
        m.on("orb").k(0).col(ED, 1).ball(0, 0.5, 0, 0.035);
        m.on("ring").col(ED, 0.75).torus(0, 0.5, 0.06, 0.405, 0.026, { paint: true, rot: [90, 0, 0] }).col(HOT, 0.8).torus(0, 0.5, 0.07, 0.2, 0.02, { paint: true, rot: [90, 0, 0] }).col(ED, 0.6);
        for (let i = 0; i < 11; i++) {
          const a = i * 0.5712 + 0.37, l = 0.13 + i * 5 % 4 * 0.035, B2 = at(a, R2 + 0.1 + l);
          m.ball(B2[0], B2[1], -0.02, 0.055, P3);
        }
      }, (t, s) => {
        const A7 = act(t, s, { go: 0.75, lean: 0.1, fall: 0 }), { w, h, c } = A7, f = S4(t * 1.8), b = Math.abs(S4(t * 3.1)) * 0.06, open = b + w * 0.32 + c * 0.3 + s.cast * 0.15, snap = h * -0.1;
        return {
          root: add2(implode(A7, s, 0.5), [S4(t * 1.1) * 0.03, f * 0.04, 0]),
          ring: { r: [S4(t * 1.3) * 0.08 - w * 0.2 + h * 0.25 + A7.g * 0.3, S4(t * 0.7) * 0.28 * (1 - c) + h * 0.2, S4(t * 0.9) * 0.18 + c * t * 4 + s.atk * 0], s: [1 + c * 0.12 + h * 0.22 - A7.g * 0.1, 1 + c * 0.12 + h * 0.22 - A7.g * 0.1, 1 + h * 0.3] },
          up: { p: [0, open * 0.22 + snap * 0.3, 0], r: [-open * 1.1 - snap * 0.8, 0, 0] },
          lo: { p: [0, -open * 0.22 - snap * 0.3, 0], r: [open * 1.1 + snap * 0.8, 0, 0] },
          handL: { r: [-h * 1 - A7.g * 0.6, 0, f * 0.18 + c * 0.8 + s.cast * 0.8] },
          handR: { r: [-h * 1 - A7.g * 0.6, 0, -f * 0.18 - c * 0.8 - s.cast * 0.8] },
          orb: { s: 0.03 + c * (4.3 + S4(t * 17) * 0.4) },
          wisp: {}
        };
      });
      model("shirami", { res: 64, h: 0.7, hit: 0.35 }, (m) => {
        const SH = 16174514, SH2 = 14251886, DK3 = 8008520, LEG = 15771022, CL = 16773336, EY = 11075434;
        m.bone("body", [0, 0.2, 0]).bone("front", [0, 0.26, 0.12], "body").bone("head", [0, 0.4, 0.36], "front").bone("back", [0, 0.22, -0.2], "body").boneLR("claw", [0.24, 0.32, 0.36], "front").boneLR("ant", [0.07, 0.52, 0.44], "head").boneLR("la", [0.32, 0.24, 0.14], "body").boneLR("lb", [0.36, 0.22, -0.06], "body").boneLR("lc", [0.32, 0.22, -0.26], "back").boneLR("ld", [0.24, 0.2, -0.42], "back");
        const seg2 = [["back", -0.52, 0.19, 0.16, 0.1, 0.12], ["back", -0.38, 0.22, 0.25, 0.125, 0.13], ["back", -0.22, 0.25, 0.33, 0.15, 0.14], ["body", -0.04, 0.28, 0.385, 0.17, 0.15], ["body", 0.13, 0.32, 0.37, 0.17, 0.14], ["front", 0.28, 0.37, 0.3, 0.155, 0.13]];
        seg2.forEach(([b, z, y, rx, ry, rz], i) => {
          m.on(b).k(0.012).col(i % 2 ? SH2 : SH).ell(0, y - 0.04, z, rx, ry, rz, { rot: [-14, 0, 0] });
          m.col(i % 2 ? SH : SH2).cone(rx * 0.98, y - 0.07, z - 0.01, 0.055, 8e-3, 0.07, 6e-3, { mir: true, rot: [-10, 0, -104] });
        });
        m.on("head").k(0.02).col(SH).ell(0, 0.44, 0.4, 0.17, 0.13, 0.13).k(0).col(DK3).ell(0.095, 0.475, 0.48, 0.062, 0.058, 0.045, M3).col(EY, 1).ball(0.1, 0.478, 0.505, 0.042, M3);
        m.k(0.01).col(DK3).cap(0.05, 0.36, 0.5, 0.035, 0.3, 0.53, 0.034, 0.018, M3).col(CL).cone(0.075, 0.37, 0.51, 5e-3, 0.024, 0.04, 4e-3, { mir: true, rot: [-24, 0, 8] });
        m.on("antL").k(0.01).col(SH2);
        tube2(m, [[0.07, 0.54, 0.45], [0.18, 0.74, 0.5], [0.36, 0.82, 0.56]], 0.034, 0.013, M3);
        m.on("clawL").k(0.02).col(LEG);
        tube2(m, [[0.22, 0.3, 0.34], [0.42, 0.34, 0.42], [0.46, 0.26, 0.58]], 0.055, 0.07, M3);
        m.k(0.01).col(CL);
        tube2(m, [[0.45, 0.27, 0.6], [0.4, 0.3, 0.76], [0.28, 0.24, 0.82]], 0.055, 0.01, M3);
        m.cap(0.46, 0.21, 0.6, 0.38, 0.16, 0.72, 0.034, 0.01, M3);
        for (const [b, x, z, y] of [["laL", 0.33, 0.13, 0.24], ["lbL", 0.36, -0.06, 0.22], ["lcL", 0.32, -0.24, 0.21], ["ldL", 0.24, -0.4, 0.2]]) {
          m.on(b).k(0.01).col(LEG);
          tube2(m, [[x - 0.06, y, z], [x + 0.2, y + 0.13, z * 1.35], [x + 0.34, 0.03, z * 1.75]], 0.044, 0.02, M3);
          m.k(0).col(CL).cap(x + 0.34, 0.03, z * 1.75, x + 0.28, 0.02, z * 1.75 + 0.07, 0.022, 0.01, M3);
        }
        m.on("back").k(0.01).col(DK3).cap(0.05, 0.16, -0.6, 0.09, 0.15, -0.74, 0.034, 0.012, M3);
        m.on("body").col(DK3);
        for (const [, z, y, rx] of seg2) m.box(0, y + 0.02, z + 0.085, rx * 1.1, 0.3, 0.014, 0, { paint: true, rot: [-14, 0, 0] });
        m.col(16773596).ell(0, 0.5, 0.02, 0.035, 0.1, 0.5, { paint: true, rot: [-16, 0, 0] });
        m.col(10481880, 0.7).ball(0.17, 0.42, 0.02, 0.034, P3).ball(-0.2, 0.4, -0.1, 0.03, P3).ball(0.12, 0.36, -0.27, 0.028, P3).ball(-0.13, 0.47, 0.17, 0.026, P3);
      }, (t, s) => {
        const A7 = act(t, s, { go: 0.8, lean: 0.12, gs: 0.22 }), { w, h, c } = A7, f = S4(t * 2), up = Math.max(w * 0.8, c, s.cast * 0.6), o = {
          root: A7.root,
          body: { p: [0, f * 0.01 - A7.g * 0.06 + up * 0.03, 0], r: [-up * 0.32 + h * 0.12, S4(t * 0.7) * 0.07, S4(t * 1.1) * 0.03] },
          front: { r: [-up * 0.4 + h * 0.25 + A7.g * 0.3 + S4(t * 1.3) * 0.03, 0, 0] },
          head: { r: [S4(t * 1.7) * 0.06 + up * 0.35 - A7.g * 0.1, S4(t * 0.9) * 0.2, A7.z * 0.3] },
          back: { r: [S4(t * 1.3 + 1) * 0.05 + c * 0.25 - A7.g * 0.3, 0, 0] },
          clawL: { r: [-up * 0.7 + A7.g * 0.2, -h * 0.5 + up * 0.55 - A7.g * 0.5 + S4(t * 2.3) * 0.06, up * 0.5] },
          clawR: { r: [-up * 0.7 + A7.g * 0.2, h * 0.5 - up * 0.55 + A7.g * 0.5 - S4(t * 2.3) * 0.06, -up * 0.5] },
          antL: { r: [S4(t * 3.1) * 0.12, S4(t * 2.3) * 0.15, S4(t * 2.7) * 0.1 + up * 0.3] },
          antR: { r: [S4(t * 3.1 + 1) * 0.12, S4(t * 2.3 + 2) * 0.15, -S4(t * 2.7 + 1) * 0.1 - up * 0.3] }
        };
        ["la", "lb", "lc", "ld"].forEach((k, i) => {
          const q = S4(t * (2.4 + s.move * 8 + c * 14) + i * 1.5) * (0.07 + s.move * 0.3 + c * 0.08), l = Math.max(0, S4(t * 2.4 + i * 1.5 + 1)) * 0.06;
          o[k + "L"] = { r: [0, q, l - A7.g * 0.15 + (i < 2 ? up * 0.25 : 0)] };
          o[k + "R"] = { r: [0, q, -l + A7.g * 0.15 - (i < 2 ? up * 0.25 : 0)] };
        });
        return o;
      });
      model("omoide", { res: 53, h: 1.45, fly: 0.18, hit: 0.9 }, (m) => {
        const FC = 16775402, C1 = 15119302, C22 = 13215452, C32 = 9418466, INK2 = 3351615, RED = 14701146, GO2 = 16768916;
        m.bone("cloth", [0, 1.36, -0.08]).bone("mask", [0, 1.06, 0.2]).bone("ms1", [0.5, 0.8, 0.2]).bone("ms2", [-0.52, 0.62, 0.2]).bone("eyes", [0, 1.08, 0.39], "mask").bone("low", [0, 0.78, -0.08], "cloth").bone("hem", [0, 0.3, -0.08], "low").boneLR("rib", [0.24, 1.16, 0.12], "mask").bone("rib2L", [0.52, 1.03, 0.02], "ribL").bone("rib2R", [-0.52, 1.03, 0.02], "ribR");
        m.on("cloth").k(0.05).col(C1).ell(0, 1.14, -0.12, 0.3, 0.32, 0.23).cone(0, 0.86, -0.12, 0.33, 0.24, 0.2, 0.06, { sc: [1, 1, 0.8] });
        m.k(0.02).col(INK2).ell(0, 1.08, 0.1, 0.215, 0.29, 0.14, { sub: true });
        m.on("low").k(0.04).col(C1).cone(0, 0.52, -0.12, 0.4, 0.32, 0.26, 0.05, { sc: [1, 1, 0.8] });
        for (let i = 0; i < 7; i++) {
          const a = -1.75 + i * 0.583;
          m.col(i % 2 ? C22 : 15779540).cap(S4(a) * 0.3, 0.86, C4(a) * 0.24 - 0.12, S4(a) * 0.41, 0.3, C4(a) * 0.33 - 0.12, 0.035, 0.06);
        }
        m.on("hem").k(0.03);
        for (let i = 0; i < 11; i++) {
          const a = i * 0.571, l = i * 5 % 4 * 0.05;
          m.col(i % 2 ? C32 : C22).cap(S4(a) * 0.37, 0.29, C4(a) * 0.3 - 0.12, S4(a + 0.1) * 0.41, 0.05 + l, C4(a + 0.1) * 0.33 - 0.12, 0.08, 0.02);
        }
        const p0 = m.prims.length;
        m.on("mask").k(0.01).col(FC, 0.14).ell(0, 1.07, 0.2, 0.23, 0.29, 0.1).ell(0, 0.95, 0.225, 0.165, 0.16, 0.085).k(0.02).cap(0, 1.13, 0.275, 0, 1.03, 0.305, 0.02, 0.032).k(0).col(RED, 0.15).ell(0, 0.905, 0.305, 0.052, 0.027, 0.024).col(5521514).cap(0.055, 1.085, 0.3, 0.15, 1.068, 0.28, 0.024, 0.02, M3);
        m.on("ms1").k(0).col(16770770, 0.14).ell(0.5, 0.8, 0.2, 0.13, 0.13, 0.075).col(INK2).ell(0.5, 0.9, 0.185, 0.108, 0.06, 0.066).cap(0.455, 0.815, 0.268, 0.47, 0.815, 0.268, 0.017).cap(0.53, 0.815, 0.268, 0.545, 0.815, 0.268, 0.017).col(RED).ball(0.5, 0.755, 0.272, 0.022);
        m.on("ms2").k(0.01).col(15520424, 0.14).ell(-0.52, 0.62, 0.2, 0.12, 0.145, 0.07).col(16775920).cap(-0.52, 0.53, 0.255, -0.53, 0.36, 0.245, 0.064, 0.018).cap(-0.6, 0.71, 0.245, -0.55, 0.7, 0.268, 0.028, 0.022).cap(-0.44, 0.71, 0.245, -0.49, 0.7, 0.268, 0.028, 0.022).k(0).col(INK2).cap(-0.575, 0.645, 0.258, -0.555, 0.643, 0.264, 0.017).cap(-0.485, 0.643, 0.264, -0.465, 0.645, 0.258, 0.017);
        const p1 = m.prims.length;
        m.on("eyes").k(0).col(16763194, 0.9).ell(0.1, 1.08, 0.39, 0.07, 0.062, 0.028, M3);
        m.k(0.01).col(RED).on("ribL").cap(0.23, 1.17, 0.14, 0.52, 1.03, 0.02, 0.032, 0.042, M3).on("rib2L").cap(0.52, 1.03, 0.02, 0.72, 0.62, -0.08, 0.042, 0.016, M3);
        m.on("cloth").col(C32).ell(0, 0.04, -0.1, 0.7, 0.2, 0.7, P3);
        for (const [a, y, g] of [[-1.35, 1.2, 1], [-1.15, 0.8], [1.3, 1.12], [1.05, 0.74, 1], [-0.62, 0.58, 1], [0.5, 0.52], [-0.06, 0.36, 1], [-1.5, 0.46], [1.55, 0.44, 1], [2.5, 0.9], [-2.5, 0.8, 1], [3.1, 0.5]]) for (const [r, c] of [[0.062, g ? GO2 : FC], [0.03, g ? RED : 15764122]]) m.col(c, 0.3).cap(S4(a) * 0.1, y, C4(a) * 0.08 - 0.12, S4(a) * 0.6, y, C4(a) * 0.5 - 0.12, r, P3);
        keep3(m, p0, p1, 0.012);
        m.on("mask").col(14271436).cap(-0.05, 1.36, 0.22, -0.09, 1.26, 0.27, 0.014, P3).cap(-0.09, 1.26, 0.27, -0.05, 1.17, 0.29, 0.014, P3);
      }, (t, s) => {
        const A7 = act(t, s, { go: 0.7, lean: 0.1, fly: 0.18, fall: 0.1 }), { w, h, c } = A7, f = S4(t * 1.15), up = Math.max(c, s.cast * 0.7), q = t * 5;
        return {
          root: add2(A7.root, [S4(t * 0.6) * 0.03, f * 0.045, 0]),
          cloth: { r: [f * 0.02 - w * 0.1 - h * 0.22 + A7.u * 0.1, S4(t * 0.5) * 0.06, S4(t * 0.75) * 0.035], s: [1 + up * 0.1, 1, 1 + up * 0.1] },
          low: { r: [S4(t * 1.15 - 0.6) * 0.06 - h * 0.3 + w * 0.15, S4(t * 0.5 - 0.5) * 0.08, S4(t * 0.75 - 0.5) * 0.06] },
          hem: { r: [S4(t * 1.15 - 1.3) * 0.1 - h * 0.35 + w * 0.2, 0, S4(t * 0.75 - 1.1) * 0.09], s: [1 + S4(t * 1.5) * 0.04 + up * 0.15, 1, 1 + S4(t * 1.5) * 0.04 + up * 0.15] },
          mask: { p: [0, S4(t * 1.15 - 0.3) * 0.012, h * 0.38 - w * 0.06 - A7.g * 0.08], r: [S4(t * 0.8) * 0.05 + h * 0.25 - w * 0.3 + A7.g * 0.3 - up * 0.1, S4(t * 0.45) * 0.16, S4(t * 0.65) * 0.09 + A7.z * 0.3 + w * 0.35 - h * 0.2], s: 1 + h * 0.3 + c * 0.12 },
          eyes: { p: [0, 0, -0.17 + up * 0.085], s: [0.5 + up * 0.5, 0.1 + up * 0.9, 1] },
          ms1: { p: [S4(t * 1.05) * 0.05 + c * (C4(q) * 0.5 - 0.5), S4(t * 1.4 + 1) * 0.05 + c * (S4(q) * 0.46 + 0.28), h * 0.3 + c * 0.06], r: [S4(t * 0.9) * 0.12, S4(t * 0.7) * 0.3 * (1 - c), S4(t * 1.1) * 0.15], s: 1 + c * 0.25 },
          ms2: { p: [S4(t * 1.05 + 2) * 0.05 + c * (0.52 - C4(q) * 0.5), S4(t * 1.3 + 3) * 0.05 + c * (0.46 - S4(q) * 0.46), h * 0.3 + c * 0.06], r: [S4(t * 0.8 + 1) * 0.12, S4(t * 0.6 + 2) * 0.3 * (1 - c), S4(t + 1) * 0.15], s: 1 + c * 0.25 },
          ribL: { r: [0, 0, S4(t * 1.6) * 0.1 + h * 0.4 + up * 0.4] },
          ribR: { r: [0, 0, -S4(t * 1.6 + 0.6) * 0.1 - h * 0.4 - up * 0.4] },
          rib2L: { r: [S4(t * 1.6 - 0.8) * 0.12, 0, S4(t * 1.6 - 0.8) * 0.2 + up * 0.6] },
          rib2R: { r: [S4(t * 1.6 - 0.2) * 0.12, 0, -S4(t * 1.6 - 0.2) * 0.2 - up * 0.6] }
        };
      });
      model("hitoriga", { res: 94, h: 2.6, fly: 0.35, hit: 1.45 }, (m) => {
        const BK = 3351087, WH5 = 16774368, RD3 = 15220778, OR2 = 16742942, YE = 16766826;
        m.bone("body", [0, 1.45, 0]).bone("head", [0, 1.72, 0.12], "body").bone("abd1", [0, 1.26, 0.04], "body").bone("abd2", [0, 0.92, 0.1], "abd1").boneLR("wing", [0.14, 1.6, -0.1], "body").boneLR("hind", [0.12, 1.3, -0.16], "body").boneLR("ant", [0.07, 1.88, 0.16], "head").boneLR("fl", [0.98, 1.72, -0.05], "wing").boneLR("fm", [0.7, 0.92, -0.11], "hind").boneLR("leg", [0.12, 1.34, 0.16], "body");
        const Z = -0.1, Y = -0.16, rz = (d) => ({ rot: [0, 0, d], mir: true }), pz = (d) => ({ rot: [0, 0, d], mir: true, paint: true });
        m.on("wingL").k(0.08).col(BK).ell(0.76, 1.86, Z, 0.74, 0.37, 0.052, rz(24)).ell(1.02, 1.62, Z, 0.5, 0.43, 0.052, rz(-12)).k(0.02).cap(0.12, 1.66, Z, 1.36, 2.24, Z, 0.055, 0.035, M3);
        m.on("hindL").k(0.08).ell(0.58, 1.06, Y, 0.56, 0.42, 0.05, rz(-32)).ell(0.76, 0.8, Y, 0.37, 0.35, 0.05, rz(-42));
        m.k(0.02);
        spike3(m, [0.86, 0.56, Y], [1.02, 0.2, Y], 0.09, M3);
        m.on("body").k(0.04).col(WH5).ball(0, 1.5, 0.04, 0.24);
        for (let i = 0; i < 9; i++) {
          const a = i * 0.698;
          m.col(i % 3 === 0 ? 16173488 : WH5).ball(S4(a) * 0.19, 1.56 + C4(a * 2) * 0.02, 0.06 + C4(a) * 0.15, 0.11);
        }
        m.col(WH5).cap(0, 1.42, 0.24, 0, 1.28, 0.25, 0.1, 0.04).cap(0.1, 1.42, 0.2, 0.13, 1.27, 0.2, 0.08, 0.03, M3);
        m.on("abd1").k(0.03).col(OR2, 0.45).cap(0, 1.28, 0.03, 0, 0.95, 0.09, 0.2, 0.185);
        m.on("abd2").cap(0, 0.92, 0.1, 0, 0.5, 0.26, 0.18, 0.05);
        spike3(m, [0, 0.52, 0.25], [0, 0.36, 0.36], 0.05);
        m.on("head").k(0.03).col(BK).ball(0, 1.78, 0.16, 0.16).col(WH5).ball(0, 1.9, 0.1, 0.1).ball(0.09, 1.88, 0.06, 0.08, M3).k(0).col(1707544).ell(0.115, 1.79, 0.255, 0.095, 0.11, 0.08, M3).col(16734762, 1).ell(0.13, 1.8, 0.305, 0.055, 0.066, 0.045, M3);
        m.col(8012856).k(0.01).cap(0, 1.68, 0.3, 0, 1.58, 0.36, 0.032, 0.026).cap(0, 1.58, 0.36, 0, 1.53, 0.28, 0.026, 0.022).cap(0, 1.53, 0.28, 0, 1.6, 0.25, 0.022, 0.02);
        m.on("antL").k(0.02).col(BK);
        tube2(m, [[0.07, 1.9, 0.17], [0.24, 2.18, 0.2], [0.52, 2.42, 0.16]], 0.036, 0.022, M3);
        m.col(12079162);
        flat3(m, [0.12, 1.98, 0.18], [0.56, 2.44, 0.15], 0.1, 0.034, [0, 0, 1], M3);
        m.on("legL").k(0.01).col(BK);
        tube2(m, [[0.1, 1.36, 0.18], [0.28, 1.24, 0.32], [0.2, 1.06, 0.44]], 0.036, 0.024, M3);
        tube2(m, [[0.1, 1.28, 0.16], [0.24, 1.06, 0.28], [0.14, 0.9, 0.34]], 0.034, 0.022, M3);
        const fa = m.prims.length;
        m.k(0.01);
        for (const [b, x, y, z, e] of [["flL", 0.98, 1.72, 0, 1], ["fmL", 0.7, 0.92, -0.06, 0.75]]) {
          m.on(b).col(OR2, 1);
          spike3(m, [x, y - 0.03, z], [x + 0.02, y + 0.42 * e, z + 0.06], 0.1 * e, M3);
          spike3(m, [x + 0.07 * e, y - 0.04, z], [x + 0.16 * e, y + 0.24 * e, z + 0.05], 0.065 * e, M3);
          spike3(m, [x - 0.07 * e, y - 0.04, z], [x - 0.15 * e, y + 0.27 * e, z + 0.05], 0.065 * e, M3);
          m.col(YE, 1);
          spike3(m, [x, y - 0.03, z + 0.05], [x + 0.01, y + 0.22 * e, z + 0.1], 0.06 * e, M3);
        }
        const f0 = m.prims.length;
        m.on("wingL").col(OR2, 0.5).ell(0.76, 1.86, Z, 0.7, 0.33, 0.2, pz(24)).ell(1.02, 1.62, Z, 0.46, 0.39, 0.2, pz(-12)).col(WH5).ell(0.76, 1.86, Z, 0.655, 0.285, 0.2, pz(24)).ell(1.02, 1.62, Z, 0.415, 0.345, 0.2, pz(-12));
        m.col(BK).cap(0.12, 1.66, Z, 1.36, 2.24, Z, 0.07, 0.05, PM2);
        for (const [a, b, c, d, r] of [[0.36, 1.9, 0.5, 1.6, 0.055], [0.66, 2.06, 0.62, 1.78, 0.05], [0.98, 2.2, 1.16, 1.98, 0.045], [1.22, 2.06, 1.32, 1.84, 0.04], [0.42, 1.6, 0.62, 1.42, 0.045], [0.78, 1.36, 0.92, 1.3, 0.04], [1.3, 1.56, 1.42, 1.62, 0.04]]) m.cap(a, b, Z, c, d, Z, r, r * 0.7, PM2);
        m.on("hindL").col(OR2, 0.5).ell(0.58, 1.06, Y, 0.52, 0.38, 0.2, pz(-32)).ell(0.76, 0.8, Y, 0.33, 0.31, 0.2, pz(-42)).col(RD3).ell(0.58, 1.06, Y, 0.475, 0.335, 0.2, pz(-32)).ell(0.76, 0.8, Y, 0.285, 0.265, 0.2, pz(-42));
        m.col(BK).ball(0.36, 1.12, Y, 0.075, PM2).ball(0.98, 1.1, Y, 0.06, PM2).ball(0.94, 0.64, Y, 0.055, PM2).ball(0.46, 0.74, Y, 0.06, PM2).ball(0.62, 1.26, Y, 0.05, PM2);
        for (const [x, y, z, r] of [[0.98, 1.72, Z, 0.285], [0.7, 0.92, Y, 0.215]]) for (const [f, c, g] of [[1, BK, 0], [0.82, RD3, 0.5], [0.62, 5903392, 0.2], [0.5, OR2, 0.9], [0.3, YE, 1]]) m.col(c, g).ball(x, y, z, r * f, PM2);
        keep3(m, fa, f0, 0.03);
        m.on("abd1").col(BK);
        for (let i = 0; i < 6; i++) m.box(0, 1.2 - i * 0.12, 0.08 + i * 0.022, 0.3, 0.026, 0.3, 0, { paint: true, rot: [16, 0, 0] });
      }, (t, s) => {
        const A7 = act(t, s, { go: 0.85, lean: 0.22, fly: 0.3, fall: 0.12 }), { w, h, c, d } = A7, f = S4(t * 3.4), up = Math.max(c, s.cast * 0.6), fl = 0.32 + S4(t * 11) * 0.05 + S4(t * 17.3) * 0.04 + up * 1.15 + w * 0.4, y = 0.18 + f * 0.34 * (1 - c * 0.75) + w * 0.75 - h * 1.15 - c * 0.45 + A7.g * 0.85 + d * 0.9;
        return {
          root: A7.root,
          body: { p: [S4(t * 0.9) * 0.04, -f * 0.05 + S4(t * 1.1) * 0.04 + w * 0.12 + c * 0.1, 0], r: [-0.04 - w * 0.2 + h * 0.28 - c * 0.14, S4(t * 0.6) * 0.07, S4(t * 0.8) * 0.04 + A7.z * 0.1] },
          wingL: { r: [0, y, f * 0.05 + up * 0.12 - A7.g * 0.3 - d * 0.5] },
          wingR: { r: [0, -y, -f * 0.05 - up * 0.12 + A7.g * 0.3 + d * 0.5] },
          hindL: { r: [0, y * 0.8 + 0.06, S4(t * 3.4 - 0.5) * 0.05 - up * 0.1] },
          hindR: { r: [0, -y * 0.8 - 0.06, -S4(t * 3.4 - 0.5) * 0.05 + up * 0.1] },
          head: { r: [S4(t * 1.3) * 0.06 - up * 0.2 + h * 0.1, S4(t * 0.7) * 0.14, A7.z * 0.25] },
          abd1: { r: [S4(t * 1.7) * 0.07 - h * 0.5 + c * 0.25, 0, S4(t * 1.2) * 0.05], s: 1 + up * 0.1 + S4(t * 5) * 0.012 },
          abd2: { r: [S4(t * 1.7 - 0.7) * 0.12 - h * 0.7 + c * 0.35, 0, S4(t * 1.2 - 0.6) * 0.1], s: 1 + up * 0.14 },
          antL: { r: [S4(t * 2.1) * 0.08 + h * 0.4, 0, S4(t * 1.7) * 0.08 - up * 0.15] },
          antR: { r: [S4(t * 2.1 + 0.5) * 0.08 + h * 0.4, 0, -S4(t * 1.7 + 0.4) * 0.08 + up * 0.15] },
          legL: { r: [S4(t * 1.9) * 0.08 - h * 0.5, 0, up * 0.3] },
          legR: { r: [S4(t * 1.9 + 1) * 0.08 - h * 0.5, 0, -up * 0.3] },
          flL: { s: [fl, fl * (1 + S4(t * 13) * 0.12), fl] },
          flR: { s: [fl, fl * (1 + S4(t * 13 + 2) * 0.12), fl] },
          fmL: { s: [fl, fl * (1 + S4(t * 14 + 1) * 0.12), fl] },
          fmR: { s: [fl, fl * (1 + S4(t * 14 + 3) * 0.12), fl] }
        };
      });
      model("hari", { res: 85, h: 2.95, fly: 0.36, hit: 1.4 }, (m) => {
        const LEAD = 3092326, CY = 5235692, MG = 16736174, AM = 16763210, VI = 9268223, GL = 15400191, ICE = 11070710, DB = 3104704, J = [CY, MG, AM, VI];
        m.bone("torso", [0, 0.96, 0]).bone("head", [0, 1.24, 0.02], "torso").bone("tilt", [0, 1.75, -0.05], "torso").bone("bell", [0, 2.15, 0], "tilt").bone("crown", [0, 2.56, 0], "bell").boneLR("arm", [0.17, 1.1, 0.02], "torso").boneLR("hand", [0.66, 0.96, 0.3], "arm").bone("skirt", [0, 0.9, 0], "torso");
        for (let i = 0; i < 5; i++) {
          const a = i * 1.2566 + 0.3;
          m.bone("r" + i, [S4(a) * 0.16, 0.66, C4(a) * 0.16], "skirt").bone("q" + i, [S4(a + 0.15) * 0.23, 0.36, C4(a + 0.15) * 0.23], "r" + i);
        }
        m.on("bell").k(0.14).col(LEAD).cyl(0, 2.08, 0, 0.94, 0.17, 0.16).ell(0, 2.2, 0, 0.8, 0.4, 0.8);
        m.k(0.02);
        for (let i = 0; i < 8; i++) {
          const a = i * 0.7854 + 0.3927;
          m.col(9427186, 0.4).ell(S4(a) * 0.95, 2.03, C4(a) * 0.95, 0.08, 0.105, 0.08);
        }
        m.k(0);
        for (let i = 0; i < 4; i++) {
          const a = i * 1.5708 + 0.3927, l = 0.16 + i % 2 * 0.17;
          m.col(ICE, 0.4).cap(S4(a) * 0.84, 1.97, C4(a) * 0.84, S4(a) * 0.83, 1.95 - l, C4(a) * 0.83, 0.032).col(J[i % 4], 0.8).ball(S4(a) * 0.83, 1.9 - l, C4(a) * 0.83, 0.07);
        }
        m.on("crown").col(16176772, 0.3).torus(0, 2.58, 0, 0.2, 0.045);
        for (let i = 0; i < 6; i++) {
          const a = i * 1.0472, l = 0.34 + i % 2 * 0.14;
          m.col(J[i % 4], 0.65);
          spike3(m, [S4(a) * 0.17, 2.56, C4(a) * 0.17], [S4(a) * (0.24 + l * 0.4), 2.58 + l, C4(a) * (0.24 + l * 0.4)], 0.09, {}, 0.014);
        }
        m.col(GL, 0.7);
        spike3(m, [0, 2.55, 0], [0, 3.12, 0], 0.1, {}, 0.014);
        m.on("head").k(0.03).col(11857144, 0.3).ell(0, 1.47, 0.12, 0.2, 0.28, 0.18).cap(0, 1.24, 0.04, 0, 1.06, 0, 0.062, 0.075).k(0.02).cap(0, 1.54, 0.285, 0, 1.43, 0.312, 0.018, 0.028);
        m.k(0.02).col(DB, 0.12).ell(0, 1.62, -0.03, 0.235, 0.16, 0.2).cap(0.19, 1.6, 0.06, 0.25, 1.2, 0.08, 0.06, 0.035, M3).cap(0.25, 1.2, 0.08, 0.34, 0.98, 0.14, 0.035, 0.012, M3).cap(0, 1.5, -0.16, 0, 1, -0.24, 0.17, 0.08);
        m.k(0).col(13639558, 0.75).ell(0.102, 1.505, 0.264, 0.058, 0.03, 0.03, { mir: true, rot: [0, 18, 18] }).col(5218256, 0.2).ell(0, 1.33, 0.272, 0.042, 0.019, 0.02).col(AM, 0.8).ell(0, 1.645, 0.268, 0.034, 0.052, 0.03);
        m.on("torso");
        for (let i = 0; i < 6; i++) {
          const a = -1.75 + i * 0.7;
          m.col(i % 2 ? CY : VI, 0.45);
          spike3(m, [S4(a) * 0.1, 1.08, C4(a) * 0.05 - 0.04], [S4(a) * 0.44, 1.29 + Math.abs(i - 2.5) * 0.045, C4(a) * 0.2 - 0.1], 0.074, {}, 0.014);
        }
        m.k(0.03).col(DB, 0.14).cone(0, 0.98, 0, 0.1, 0.2, 0.15, 0.04, { sc: [1, 1, 0.8] }).k(0).col(AM, 0.8).ell(0, 1, 0.155, 0.04, 0.06, 0.03);
        m.on("armL").k(0.02).col(ICE, 0.22);
        tube2(m, [[0.16, 1.08, 0.02], [0.46, 0.93, 0.1], [0.66, 0.96, 0.3]], 0.06, 0.046, M3);
        m.on("handL").cap(0.66, 0.96, 0.3, 0.73, 1.02, 0.4, 0.05, 0.046, M3).k(0).col(CY, 0.6);
        for (let i = -1; i <= 1; i++) spike3(m, [0.73 + i * 0.03, 1.02 + i * 0.02, 0.41], [0.79 + i * 0.14, 1.2 + (i === 0 ? 0.05 : 0), 0.58], 0.044, M3, 0.012);
        m.on("skirt").k(0.025).col(DB, 0.14).cone(0, 0.84, 0, 0.17, 0.09, 0.08, 0.03);
        for (let i = 0; i < 8; i++) {
          const a = i * 0.7854 + 0.2, s1 = S4(a), c1 = C4(a);
          m.col(i % 2 ? 6280942 : 4158680, i % 2 ? 0.3 : 0.16);
          flat3(m, [s1 * 0.06, 0.94, c1 * 0.06], [s1 * (0.62 - i % 2 * 0.05), 0.4 - i % 2 * 0.08, c1 * (0.62 - i % 2 * 0.05)], 0.175, 0.05, [s1 * 0.7, 0.7, c1 * 0.7]);
          m.col(J[i % 4], 0.8).ball(s1 * (0.61 - i % 2 * 0.05), 0.39 - i % 2 * 0.08, c1 * (0.61 - i % 2 * 0.05), 0.085, P3);
        }
        for (let i = 0; i < 5; i++) {
          const a = i * 1.2566 + 0.3, p = (r, y, b = 0) => [S4(a + b) * r, y, C4(a + b) * r];
          m.k(0.02).on("r" + i).col(5211872, 0.2).cap(...p(0.12, 0.7), ...p(0.23, 0.36, 0.15), 0.075, 0.06);
          m.on("q" + i).col(ICE, 0.4);
          tube2(m, [p(0.23, 0.36, 0.15), p(0.19, 0.16, -0.25), p(0.3, -0.06, 0.15)], 0.06, 0.022);
        }
        m.on("bell");
        for (let i = 0; i < 8; i++) {
          const a = i * 0.7854, r = [90, a * D4, 0], at = (q) => [S4(a) * q, 2.2, C4(a) * q];
          m.col(J[i % 4], 0.5).cone(S4(a) * 0.5, 2.3, C4(a) * 0.5, 0.015, 0.315, 0.5, 0, { paint: true, rot: r, sc: [1, 1, 3] });
          m.col(LEAD).ell(...at(0.76), 0.15, 0.5, 0.17, { paint: true, rot: [0, a * D4, 0] }).col(J[(i + 2) % 4], 0.65).ell(...at(0.76), 0.105, 0.5, 0.125, { paint: true, rot: [0, a * D4, 0] }).col(GL, 0.8).ell(...at(0.42), 0.05, 0.5, 0.1, { paint: true, rot: [0, a * D4, 0] });
        }
      }, (t, s) => {
        const A7 = act(t, s, { go: 0.7, lean: 0.12, fly: 0.25, fall: 0.1 }), { w, h, c, d } = A7, f = S4(t * 1.5), up = Math.max(c, s.cast * 0.75), pu = S4(t * 1.5 + 0.6), o = {
          root: add2(A7.root, [S4(t * 0.7) * 0.04, f * 0.06, 0]),
          torso: { r: [f * 0.02 - up * 0.08 + h * 0.2 + A7.g * 0.15, S4(t * 0.5) * 0.08 + w * 0.4 - h * 0.4, S4(t * 0.8) * 0.03 + A7.z * 0.1] },
          head: { r: [0.02 + S4(t * 0.8) * 0.04 - up * 0.15 + A7.g * 0.25, S4(t * 0.45) * 0.18, S4(t * 0.6) * 0.05 + A7.z * 0.25] },
          tilt: { r: [-0.22 + S4(t * 0.6) * 0.05 - w * 0.15 + h * 0.45 + A7.g * 0.35 + up * 0.08, 0, S4(t * 0.5) * 0.06] },
          bell: { r: [0, t * 0.45 + c * t * 3.2, 0], p: [0, pu * 0.035 + up * 0.1 - A7.g * 0.25 - d * 0.2, 0], s: [1 + pu * 0.035 + c * 0.1 - w * 0.1 + h * 0.08 - A7.g * 0.1, 1 - pu * 0.05 + w * 0.16 - h * 0.1, 1 + pu * 0.035 + c * 0.1 - w * 0.1 + h * 0.08 - A7.g * 0.1] },
          crown: { s: 1 + c * 0.35 + S4(t * 6) * c * 0.04 },
          armL: { r: [-up * 0.9 + w * 0.3 - h * 0.5 - A7.g * 0.5, -A7.g * 0.7 - h * 0.4 + w * 0.3, f * 0.05 + up * 0.55] },
          armR: { r: [-up * 0.9 + w * 0.3 - h * 0.5 - A7.g * 0.5, A7.g * 0.7 + h * 0.4 - w * 0.3, -f * 0.05 - up * 0.55] },
          handL: { r: [S4(t * 1.9) * 0.1, 0, S4(t * 1.3) * 0.12 + up * 0.3], s: 1 + c * 0.4 + h * 0.5 },
          handR: { r: [S4(t * 1.9 + 1) * 0.1, 0, -S4(t * 1.3 + 0.8) * 0.12 - up * 0.3], s: 1 + c * 0.4 + h * 0.5 },
          skirt: { r: [-f * 0.03 + h * 0.25, S4(t * 0.5 - 0.6) * 0.1, S4(t * 0.8 - 0.6) * 0.05], s: [1 - pu * 0.06 + up * 0.22, 1 + pu * 0.05 - up * 0.06, 1 - pu * 0.06 + up * 0.22] }
        };
        for (let i = 0; i < 5; i++) {
          const a = i * 1.2566 + 0.3, q = S4(t * 1.5 - i * 0.6) * 0.12 + up * 0.2 - w * 0.1 + h * 0.3, q2 = S4(t * 1.5 - i * 0.6 - 1) * 0.24 + up * 0.45 + h * 0.4;
          o["r" + i] = { r: [-C4(a) * q, 0, S4(a) * q] };
          o["q" + i] = { r: [-C4(a) * q2, S4(t * 0.9 + i) * 0.3, S4(a) * q2] };
        }
        return o;
      });
      model("shionaki", { res: 71, h: 2.75, hit: 1.5 }, (m) => {
        const SA = 16184054, SH = 12173276, PK = 16103874, CR2 = 8029108, TE = 8380660, INK2 = 2040647, RD3 = 13914686, CX = 14873599;
        m.bone("hips", [0, 0.62, 0]).bone("torso", [0, 1, 0], "hips").bone("head", [0, 1.86, 0.38], "torso").bone("armL", [0.82, 1.84, -0.02], "torso").bone("foreL", [1.2, 1.18, 0.12], "armL").bone("armR", [-0.76, 1.6, 0.02], "torso").bone("foreR", [-1.12, 1.06, 0.18], "armR").boneLR("leg", [0.38, 0.6, 0], "hips").bone("tower", [-0.62, 1.86, -0.12], "torso").bone("cry", [0.1, 1.98, -0.5], "torso").boneLR("drop", [0.24, 1.34, 0.92], "head").bone("jaw", [0, 1.8, 0.6], "head");
        m.on("root").k(0.05).col(SA, 0.1).ell(0, 0, -0.02, 0.68, 0.1, 0.52);
        m.on("legL").k(0.08).cap(0.36, 0.62, 0, 0.4, 0.24, 0.04, 0.28, 0.27, M3).k(0.03).box(0.4, 0.16, 0.12, 0.25, 0.15, 0.31, 0.07, M3);
        m.on("hips").k(0.12).col(SA, 0.1).ell(0, 0.92, 0, 0.58, 0.42, 0.46);
        m.on("torso").k(0.14).ell(0.06, 1.52, -0.06, 0.86, 0.56, 0.58).ell(0.12, 1.92, -0.26, 0.58, 0.34, 0.42);
        m.on("armL").k(0.08).cap(0.84, 1.82, -0.04, 1.24, 1.26, 0.1, 0.34, 0.25);
        m.on("foreL").k(0.05).cap(1.24, 1.2, 0.12, 1.23, 0.64, 0.42, 0.25, 0.32).k(0.03).ball(1.22, 0.48, 0.48, 0.32);
        for (let i = 0; i < 3; i++) m.ball(1.03 + i * 0.2, 0.38, 0.78, 0.13);
        m.on("armR").k(0.08).cap(-0.74, 1.56, 0.02, -1.18, 1.14, 0.16, 0.28, 0.23);
        m.on("foreR").k(0.05).cap(-1.18, 1.1, 0.18, -1.2, 0.62, 0.46, 0.23, 0.31).k(0.03).ball(-1.2, 0.47, 0.52, 0.31);
        for (let i = 0; i < 3; i++) m.ball(-1.01 - i * 0.19, 0.37, 0.8, 0.125);
        m.k(0).col(CX, 0.12).on("armL").box(0.86, 2.16, -0.1, 0.17, 0.17, 0.17, 0.015, { rot: [20, 30, 24] }).box(1.1, 1.98, 0.06, 0.13, 0.13, 0.13, 0.012, { rot: [40, 10, 36] }).on("torso").box(0.42, 2.24, -0.36, 0.13, 0.15, 0.13, 0.012, { rot: [10, 50, 12] }).on("foreL").box(1.45, 0.92, 0.2, 0.12, 0.12, 0.12, 0.012, { rot: [30, 20, 40] }).box(1.46, 0.68, 0.3, 0.085, 0.085, 0.085, 0.01, { rot: [10, 40, 20] }).on("foreR").box(-1.42, 0.84, 0.3, 0.11, 0.11, 0.11, 0.012, { rot: [34, 30, 10] });
        const t0 = m.prims.length, R2 = { rot: [-6, 0, 24] };
        m.on("tower").k(0).col(16512746).cone(-0.72, 2.02, -0.1, 0.28, 0.23, 0.36, 0.02, R2).col(RD3).cone(-0.73, 2.05, -0.1, 0.275, 0.262, 0.075, 0.01, R2).col(4935782).cyl(-0.885, 2.4, -0.135, 0.27, 0.03, 0.01, R2).col(16758344, 1).cyl(-0.93, 2.51, -0.145, 0.15, 0.085, 0.02, R2).col(RD3);
        m.cone(-0.98, 2.65, -0.155, 0.23, 0.03, 0.075, 0.01, R2).col(4935782).cap(-1, 2.7, -0.16, -1.05, 2.82, -0.17, 0.026, 0.02);
        const t1 = m.prims.length;
        m.on("head").k(0.06).col(SA, 0.1).ell(0, 1.99, 0.46, 0.34, 0.36, 0.3).k(0.05).cap(0.05, 2.17, 0.72, 0.27, 2.06, 0.64, 0.07, 0.065, M3).cap(0.3, 1.9, 0.56, 0.16, 1.74, 0.68, 0.11, 0.09, M3);
        m.on("jaw").k(0.03).ell(0, 1.66, 0.62, 0.2, 0.085, 0.15);
        m.on("head").k(0).col(13171711, 1).ell(0.145, 2, 0.775, 0.05, 0.042, 0.035, { mir: true, rot: [0, 0, -16] });
        m.col(TE, 0.32).k(0.015);
        for (const q of [1, -1]) {
          tube2(m, [[q * 0.16, 1.95, 0.79], [q * 0.2, 1.8, 0.8], [q * 0.19, 1.66, 0.8]], 0.05, 0.044);
          m.on("torso");
          tube2(m, [[q * 0.22, 1.62, 0.62], [q * 0.28, 1.4, 0.56], [q * 0.24, 1.16, 0.52], [q * 0.3, 0.94, 0.48]], 0.055, 0.036);
          m.on("hips");
          tube2(m, [[q * 0.3, 0.92, 0.47], [q * 0.34, 0.7, 0.42]], 0.036, 0.02);
          m.on("head");
        }
        m.on("torso");
        tube2(m, [[0.05, 1.6, 0.56], [0.02, 1.42, 0.55], [0.06, 1.26, 0.53]], 0.036, 0.016);
        m.on("jaw").k(0.02);
        spike3(m, [0, 1.62, 0.7], [0, 1.36, 0.73], 0.05);
        spike3(m, [0.1, 1.63, 0.67], [0.11, 1.45, 0.69], 0.04);
        spike3(m, [-0.1, 1.63, 0.67], [-0.12, 1.42, 0.69], 0.04);
        m.on("dropL").k(0).col(TE, 0.7).ell(0.24, 1.34, 0.92, 0.046, 0.066, 0.046, M3);
        m.on("cry").col(12579071, 0.55);
        for (const [x, y, z, r] of [[0.1, 2.75, -0.72, 0.15], [-0.3, 2.62, -0.62, 0.11], [0.52, 2.6, -0.66, 0.12], [0.86, 2.34, -0.62, 0.09]]) spike3(m, [0.1 + (x - 0.1) * 0.12, 2, -0.5], [x, y, z], r, {}, 0.02);
        m.on("torso");
        for (const [y, r, c, h] of [[0.5, 6, PK, 0.035], [0.78, -5, SH, 0.04], [1.12, 7, PK, 0.045], [1.38, -6, SH, 0.035], [1.72, 5, PK, 0.045], [2.02, -4, SH, 0.035]]) m.col(c).box(0, y, 0, 1.9, h, 1.4, 0, { paint: true, rot: [r * 0.5, 0, r] });
        m.col(CR2);
        for (const [a, b, c, d, e, f] of [[0.5, 1.8, 0.5, 0.62, 1.55, 0.5], [0.62, 1.55, 0.5, 0.46, 1.36, 0.56], [-0.5, 1.56, 0.5, -0.4, 1.32, 0.52], [-0.4, 1.32, 0.52, -0.54, 1.14, 0.46], [1.2, 1.5, 0.3, 1.36, 1.2, 0.3], [-1, 1.4, 0.3, -1.2, 1.1, 0.36], [0.1, 0.98, 0.5, -0.06, 0.76, 0.48]]) m.cap(a, b, c, d, e, f, 0.026, 0.012, P3);
        m.col(INK2).ell(0.145, 2, 0.78, 0.1, 0.08, 0.16, { paint: true, mir: true, rot: [0, 0, -16] }).ell(0, 1.77, 0.78, 0.14, 0.05, 0.16, P3);
        keep3(m, t0, t1, 0.02);
        m.col(13171711, 1).ell(0.145, 1.995, 0.79, 0.052, 0.04, 0.08, { paint: true, mir: true, rot: [0, 0, -16] }).on("head").col(TE, 0.35).cap(0.17, 1.9, 0.82, 0.2, 1.72, 0.84, 0.045, 0.04, PM2);
      }, (t, s) => {
        const A7 = act(t, s, { go: 0.5, lean: 0.1, gs: 0.08, fall: 0.1 }), { w, h, c } = A7, b = S4(t * 1.1), up = Math.max(w, c, s.cast * 0.5), k = S4(s.phase * 6.283) * s.move, sob = Math.max(0, S4(t * 0.55)) * S4(t * 5.5) * 0.02 * (1 - up), d1 = t * 0.55 % 1, d2 = (t * 0.55 + 0.5) % 1, dr = (q) => ({ p: [0, 0.3 - q * q * 1.3, 0], s: S4(q * 3.14) * 0.9 + 0.1 });
        return {
          root: A7.root,
          hips: { p: [0, b * 0.012 - A7.g * 0.08 - up * 0.04, 0], r: [0, k * 0.1, k * 0.05] },
          legL: { r: [-k * 0.5 - h * 0.2, 0, 0] },
          legR: { r: [k * 0.5 - h * 0.2, 0, 0] },
          torso: { r: [0.03 + b * 0.015 + sob - up * 0.2 + h * 0.4 + A7.g * 0.18, S4(t * 0.4) * 0.04, S4(t * 0.55) * 0.025 + A7.z * 0.08], s: [1 + b * 0.01, 1 + b * 0.014, 1 + b * 0.01] },
          head: { r: [0.1 + b * 0.03 + sob * 3 - up * 0.3 + h * 0.1 + A7.g * 0.25 + A7.z * 0.25, S4(t * 0.35) * 0.16, S4(t * 0.5 + 1) * 0.05 + A7.z * 0.2] },
          jaw: { r: [Math.max(0, sob * 6) + up * 0.3, 0, 0] },
          armL: { r: [b * 0.03 - up * 2.1 - h * 0.5 - A7.g * 0.7, -A7.g * 0.3, up * 0.35 - 0.07], p: [0, -0.09 * (1 - up), 0] },
          foreL: { r: [0.02 - up * 0.5 - A7.g * 0.9 + h * 0.3, 0, -0.04] },
          armR: { r: [b * 0.03 - up * 2.2 - h * 0.5 - A7.g * 0.7, A7.g * 0.3, -up * 0.4 + 0.07], p: [0, -0.09 * (1 - up), 0] },
          foreR: { r: [0.02 - up * 0.5 - A7.g * 0.9 + h * 0.3, 0, 0.04] },
          tower: { r: [0, 0, S4(t * 0.55 + 0.4) * 0.02] },
          cry: { s: 0.02 + c * (1.08 + S4(t * 9) * 0.03) },
          dropL: dr(d1),
          dropR: dr(d2)
        };
      });
      model("kagari_s", { res: 108, h: 2.45, hit: 1.4 }, (m) => {
        const BD = 2830165, SK4 = 4870272, PO = 3105904, TR = 4649170, HR = 1709094, FL = 16730936, FL2 = 16752970, BT = 3812420, WD5 = 11560026, CO = 8378623;
        m.bone("hips", [0, 0.92, 0]).bone("torso", [0, 1.02, 0], "hips").bone("head", [0, 1.58, 0.03], "torso").bone("h1", [0, 2, -0.2], "head").bone("h2", [0.2, 2.36, -0.34], "h1").bone("h3", [0.52, 2.62, -0.36], "h2").bone("h4", [-0.12, 2.2, -0.3], "h1").boneLR("arm", [0.27, 1.44, 0], "torso").boneLR("fore", [0.56, 1.2, 0.1], "arm").bone("pole", [-0.76, 1.08, 0.3], "foreR").bone("fire", [-0.62, 2.32, 0.6], "pole").boneLR("leg", [0.14, 0.92, 0], "hips").boneLR("shin", [0.24, 0.5, 0.03], "leg").bone("po", [0, 1.5, 0], "torso").bone("sc1", [0.1, 1.5, -0.16], "torso").bone("sc2", [0.4, 1.42, -0.42], "sc1");
        m.on("legL").k(0.03).col(BD).cap(0.13, 0.92, 0, 0.24, 0.5, 0.03, 0.125, 0.095, M3);
        m.on("shinL").cap(0.24, 0.5, 0.03, 0.29, 0.16, -0.02, 0.095, 0.075, M3).k(0.02).col(BT).cap(0.27, 0.34, 0, 0.29, 0.1, -0.01, 0.1, 0.095, M3).ell(0.31, 0.065, 0.08, 0.1, 0.066, 0.17, { mir: true, rot: [0, 14, 0] }).k(0).col(TR, 0.45).torus(0.268, 0.36, 0, 0.1, 0.017, { mir: true, rot: [0, 0, -8] });
        m.on("hips").k(0.03).col(BD).ell(0, 0.95, 0, 0.2, 0.15, 0.15);
        m.on("torso").cone(0, 1.22, 0, 0.165, 0.24, 0.24, 0.06, { sc: [1, 1, 0.72] }).k(0).col(BT).torus(0, 1.03, 0, 0.175, 0.034, { sc: [1, 1, 0.8] }).col(TR, 0.7).box(0, 1.03, 0.15, 0.045, 0.04, 0.02, 8e-3);
        m.on("po").k(0.03).col(PO).cone(0, 1.39, 0, 0.4, 0.13, 0.18, 0.05, { sc: [1, 1, 0.8] });
        m.k(0.01);
        for (let i = 0; i < 11; i++) {
          const a = i * 0.5712 + 0.2, l = 0.07 + i * 4 % 5 * 0.02;
          m.col(PO).cone(S4(a) * 0.365, 1.215 - l * 0.7, C4(a) * 0.295, 8e-3, 0.095, l, 6e-3);
        }
        m.k(0).col(TR, 0.7).torus(0, 1.25, 0, 0.39, 0.02, { sc: [1, 1, 0.8] }).torus(0, 1.545, 0.02, 0.135, 0.03, { sc: [1, 1, 0.9] });
        m.on("head").k(0.03).col(SK4).ell(0, 1.84, 0.05, 0.245, 0.25, 0.235).ell(0, 1.73, 0.09, 0.18, 0.13, 0.17).k(0).col(TR, 1).ell(0.095, 1.83, 0.272, 0.055, 0.028, 0.024, { mir: true, rot: [0, 16, 16] });
        m.k(0.02).col(HR).ell(0, 1.95, -0.03, 0.275, 0.2, 0.25);
        for (const [x, y, z, a, b, c, r] of [[-0.12, 2.08, 0.16, -0.24, 1.86, 0.24, 0.085], [0.02, 2.1, 0.18, -0.04, 1.93, 0.29, 0.075], [0.14, 2.08, 0.16, 0.22, 1.88, 0.25, 0.085], [-0.24, 1.98, 0.04, -0.31, 1.66, 0.08, 0.08], [0.24, 1.98, 0.04, 0.31, 1.68, 0.08, 0.08]]) m.cap(x, y, z, a, b, c, r, 0.014);
        const hair = (dx, dy, dz, e, col, g) => {
          m.k(0.05).col(col, g).on("h1").cap(0 + dx, 2.02 + dy, -0.16 + dz, 0.2 + dx, 2.36 + dy, -0.34 + dz, 0.19 + e, 0.2 + e).on("h2").cap(0.2 + dx, 2.36 + dy, -0.34 + dz, 0.52 + dx, 2.62 + dy, -0.36 + dz, 0.2 + e, 0.15 + e).on("h3");
          tube2(m, [[0.52 + dx, 2.62 + dy, -0.36 + dz], [0.8 + dx, 2.7 + dy, -0.34 + dz], [1.06 + dx, 2.92 + dy, -0.3 + dz]], 0.145 + e, 0.016);
          m.k(0.03);
          m.cap(0.62 + dx, 2.7 + dy, -0.36 + dz, 0.7 + dx, 3.02 + dy, -0.33 + dz, 0.1 + e, 0.014).on("h2").cap(0.3 + dx, 2.5 + dy, -0.36 + dz, 0.28 + dx, 2.98 + dy, -0.34 + dz, 0.13 + e, 0.014).on("h4").cap(-0.02 + dx, 2.2 + dy, -0.26 + dz, -0.16 + dx, 2.5 + dy, -0.32 + dz, 0.15 + e, 0.1 + e).cap(-0.16 + dx, 2.5 + dy, -0.32 + dz, -0.12 + dx, 2.86 + dy, -0.3 + dz, 0.1 + e, 0.012).cap(-0.14 + dx, 2.3 + dy, -0.3 + dz, -0.42 + dx, 2.56 + dy, -0.32 + dz, 0.1 + e, 0.012);
        };
        hair(0, 0, 0, 0, HR, 0);
        hair(0, 0.03, -0.15, 0.06, FL, 0.85);
        m.on("armL").k(0.03).col(BD).cap(0.27, 1.42, 0, 0.56, 1.2, 0.1, 0.085, 0.072, M3).on("foreL").cap(0.56, 1.2, 0.1, 0.7, 1.12, 0.32, 0.072, 0.058).k(0.01).col(SK4).ball(0.725, 1.11, 0.36, 0.07);
        m.k(8e-3);
        for (let i = -1; i <= 1; i++) m.cap(0.74, 1.12, 0.39, 0.78 + i * 0.05, 1.22, 0.48 + Math.abs(i) * -0.02, 0.028, 0.02);
        m.on("foreR").k(0.03).col(BD).cap(-0.56, 1.2, 0.1, -0.72, 1.1, 0.26, 0.072, 0.058).k(0.01).col(SK4).ball(-0.755, 1.08, 0.3, 0.076);
        m.k(0).col(TR, 0.5).torus(-0.685, 1.12, 0.225, 0.072, 0.018, { rot: [58, -40, 0] }).on("foreL").torus(0.665, 1.14, 0.265, 0.072, 0.018, { rot: [58, 40, 0] });
        m.on("pole").col(WD5).cap(-0.88, 0.08, 0.08, -0.68, 2.12, 0.48, 0.034, 0.03).col(12174552).cap(-0.7, 2.02, 0.46, -0.67, 2.2, 0.5, 0.042, 0.04).cap(-0.67, 2.2, 0.5, -0.6, 2.42, 0.54, 0.028, 0.024).cap(-0.6, 2.42, 0.54, -0.5, 2.4, 0.62, 0.024, 0.02);
        m.on("fire").k(0.03).col(HR);
        spike3(m, [-0.7, 2.2, 0.52], [-0.9, 2.5, 0.52], 0.08);
        m.col(CO, 0.85).ball(-0.72, 2.3, 0.58, 0.1);
        spike3(m, [-0.72, 2.32, 0.58], [-0.76, 2.62, 0.58], 0.085);
        spike3(m, [-0.77, 2.3, 0.58], [-0.9, 2.48, 0.58], 0.055);
        spike3(m, [-0.67, 2.3, 0.58], [-0.6, 2.47, 0.62], 0.05);
        m.on("sc1").k(0.02).col(FL, 0.3);
        flat3(m, [0.04, 1.54, -0.12], [0.44, 1.42, -0.42], 0.085, 0.035, [0, 0.3, 1]);
        m.on("sc2");
        flat3(m, [0.36, 1.45, -0.38], [0.92, 1.5, -0.58], 0.08, 0.034, [0, 0.3, 1]);
        flat3(m, [0.36, 1.42, -0.4], [0.8, 1.24, -0.56], 0.065, 0.032, [0, 0.3, 1]);
        m.on("h3").col(FL2, 1).ball(1.07, 2.95, -0.34, 0.13, P3).ball(0.7, 3.06, -0.36, 0.1, P3).on("h2").ball(0.28, 3.02, -0.38, 0.11, P3).on("h4").ball(-0.12, 2.9, -0.35, 0.1, P3).ball(-0.43, 2.6, -0.36, 0.09, P3);
        m.on("po").col(2247254);
        for (let i = 0; i < 7; i++) {
          const a = i * 0.8976 + 0.45;
          m.cap(S4(a) * 0.16, 1.5, C4(a) * 0.13, S4(a) * 0.44, 1.18, C4(a) * 0.35, 0.016, 0.03, P3);
        }
      }, (t, s) => {
        const A7 = act(t, s, { go: 0.9, lean: 0.14, fall: 0.1 }), { w, h, c } = A7, f = S4(t * 1.9), up = Math.max(c, s.cast * 0.8), k = S4(s.phase * 6.283) * s.move, fl = (p, a) => S4(t * 4.2 - p) * a + S4(t * 6.7 - p * 1.3) * a * 0.5, hs = 1 + c * 0.22;
        return {
          root: A7.root,
          hips: { p: [0, f * 0.012 - 0.02 - w * 0.1 - c * 0.06 - A7.g * 0.1 + h * 0.04, 0], r: [0, 0.12 - w * 0.5 + h * 0.5, 0] },
          legL: { r: [-0.22 - h * 0.5 - k * 0.6 - c * 0.1 - A7.g * 0.15, 0, 0.02 + c * 0.06] },
          legR: { r: [0.2 + h * 0.42 + k * 0.6 + w * 0.15, 0, -0.02 - c * 0.06] },
          shinL: { r: [0.2 + A7.g * 0.25 + w * 0.2 + Math.max(0, k) * 0.5, 0, 0] },
          shinR: { r: [0.12 + h * 0.15 + A7.g * 0.25 + Math.max(0, -k) * 0.5, 0, 0] },
          torso: { r: [0.06 + f * 0.015 - w * 0.1 + h * 0.3 - c * 0.1 + A7.g * 0.2, -0.06 - w * 0.5 + h * 0.55, 0], s: [1, 1 + f * 0.012, 1] },
          head: { r: [0.06 - h * 0.15 - up * 0.12 + A7.z * 0.35 + A7.g * 0.15, -0.06 + w * 0.7 - h * 0.7 + S4(t * 0.6) * 0.1, S4(t * 0.9) * 0.03 + A7.z * 0.25] },
          h1: { r: [fl(0, 0.05) - h * 0.4, 0, fl(0.4, 0.07) - w * 0.2 + up * 0.12], s: hs },
          h2: { r: [fl(0.7, 0.08) - h * 0.3, 0, fl(1.1, 0.12) + up * 0.2] },
          h3: { r: [fl(1.5, 0.1) - h * 0.3, 0, fl(1.9, 0.18) + up * 0.25] },
          h4: { r: [fl(0.5, 0.07) - h * 0.3, 0, fl(1.4, 0.14) - up * 0.1] },
          po: { r: [S4(t * 1.9 - 0.5) * 0.03 + h * -0.1, 0, 0], s: [1 + f * 0.012 + c * 0.06, 1, 1 + f * 0.012 + c * 0.06] },
          armL: { r: [-0.35 + f * 0.03 - w * 0.3 + h * 0.8 - up * 0.5 - A7.g * 0.7, 0, 0.1 + up * 0.75] },
          foreL: { r: [-0.2 - A7.g * 0.7 - up * 0.2, -A7.g * 0.5, 0] },
          armR: { r: [-0.1 + f * 0.025 - w * 1 - h * 1.15 - up * 1.35 - A7.g * 0.7, h * 0.3, -0.08 - w * 0.7 - up * 0.2] },
          foreR: { r: [-0.1 - A7.g * 0.6 - w * 0.2, A7.g * 0.5, 0] },
          pole: { r: [w * 0.5 + h * 2.2 + up * 1.1 + A7.g * 0.5, 0, A7.g * -0.9 + up * 0.15] },
          fire: { s: 1 + S4(t * 13) * 0.08 + up * 1.2 + h * 0.4, r: [0, S4(t * 5) * 0.3, S4(t * 7) * 0.1] },
          sc1: { r: [fl(0.3, 0.06) - h * 0.2, 0, fl(0.8, 0.1)] },
          sc2: { r: [fl(1.2, 0.1) - h * 0.2, 0, fl(1.7, 0.18)] }
        };
      });
      model("reimei", { res: 83, h: 3.05, hit: 1.6 }, (m) => {
        const RB = 8202824, RB2 = 5119032, GD2 = 16041304, GD22 = 11566126, SK4 = 11126482, BE = 15135468, CO = 16739678, SH = 16510685, INK2 = 1841712, SUN = 16766056, SEA = 5224624;
        m.bone("robe", [0, 0.7, 0]).bone("torso", [0, 1.2, 0], "robe").bone("head", [0, 2, 0.1], "torso").bone("crown", [0, 2.36, 0.06], "head").bone("beard", [0, 1.94, 0.28], "head").bone("halo", [0, 2.02, -0.58], "torso").bone("sh1", [0.86, 2.6, -0.58], "halo").bone("sh2", [1.16, 2.16, -0.58], "halo").boneLR("arm", [0.44, 1.68, 0], "torso").boneLR("fore", [0.74, 1.3, 0.16], "arm").bone("staff", [-0.86, 1.22, 0.42], "foreR").bone("blade", [-0.8, 2.56, 0.5], "staff").bone("ember", [0.94, 1.46, 0.56], "foreL").bone("hem", [0, 0.3, 0], "robe").bone("reef", [0, 0, 0]);
        m.on("hem").k(0.06).col(RB).cone(0, 0.3, -0.02, 0.86, 0.62, 0.3, 0.06, { sc: [1, 1, 0.84] });
        m.on("robe").cone(0, 0.9, 0, 0.64, 0.4, 0.4, 0.08, { sc: [1, 1, 0.8] });
        m.k(0.04);
        for (let i = 0; i < 7; i++) {
          const a = -1.7 + i * 0.567;
          m.on("hem").col(i % 2 ? RB : RB2).cap(S4(a) * 0.44, 0.95, C4(a) * 0.36, S4(a) * 0.84, 0.1, C4(a) * 0.7, 0.07, 0.11);
        }
        m.on("reef").k(0.03).col(SEA).ell(0, 0, 0, 0.98, 0.09, 0.82).col(CO);
        for (const [x, z, h, r] of [[0.86, 0.3, 0.36, 0.06], [-0.9, -0.2, 0.32, 0.055], [0.72, 0.54, 0.22, 0.05], [-0.5, 0.72, 0.2, 0.05]]) {
          m.cap(x, 0.02, z, x * 1.04, h, z * 1.05, r, r * 0.7).cap(x * 1.02, h * 0.5, z, x * 1.16, h * 0.85, z * 1.2, r * 0.75, r * 0.5);
        }
        m.on("torso").k(0.06).col(RB).cone(0, 1.46, 0, 0.4, 0.46, 0.3, 0.1, { sc: [1, 1, 0.72] });
        m.k(0).col(GD2, 0.15).torus(0, 1.24, 0, 0.41, 0.045, { sc: [1, 1, 0.76] }).torus(0, 1.76, 0.02, 0.25, 0.05, { sc: [1, 1, 0.85] });
        m.col(SUN, 0.75).cyl(0, 1.5, 0.33, 0.105, 0.025, 0.02, { rot: [84, 0, 0] });
        m.k(0.012).col(SH);
        for (let i = -2; i <= 2; i++) m.cap(0.34, 1.74, -0.02, 0.66 - Math.abs(i) * 0.03, 1.76 + C4(i * 0.5) * 0.06, i * 0.13, 0.08, 0.085, M3);
        m.on("armL").k(0.04).col(RB).cap(0.44, 1.68, 0, 0.74, 1.32, 0.14, 0.15, 0.15, M3).on("foreL").cap(0.74, 1.3, 0.16, 0.88, 1.3, 0.38, 0.15, 0.2, M3).k(0).col(GD2, 0.2).torus(0.905, 1.3, 0.42, 0.18, 0.035, { mir: true, rot: [78, 30, 0] });
        m.k(0.012).col(SK4).cap(0.86, 1.3, 0.38, 0.94, 1.3, 0.56, 0.07, 0.075, M3);
        for (const [x, y, z] of [[0.86, 1.4, 0.68], [0.94, 1.38, 0.72], [1.03, 1.38, 0.68]]) m.cap(0.94, 1.32, 0.58, x, y, z, 0.034, 0.022, { b: "foreL" });
        m.on("foreR");
        for (const y of [1.24, 1.31, 1.38]) m.cap(-0.93, y, 0.6, -0.8, y, 0.64, 0.034, 0.03);
        m.on("head").k(0.03).col(SK4).ell(0, 2.12, 0.1, 0.23, 0.27, 0.22).k(0.015).ell(0, 2.08, 0.33, 0.036, 0.075, 0.04).cap(0.05, 2.2, 0.3, 0.17, 2.21, 0.24, 0.04, 0.03, M3);
        m.k(0).col(INK2).ell(0.095, 2.14, 0.285, 0.058, 0.046, 0.035, M3).col(SUN, 1).ball(0.097, 2.137, 0.312, 0.03, M3);
        m.k(0.03).col(BE).cap(0.03, 2, 0.32, 0.17, 1.96, 0.26, 0.05, 0.035, M3).cap(0.2, 2.24, 0.02, 0.27, 1.8, 0.04, 0.08, 0.05, M3).on("beard");
        for (const [x, l, r] of [[-0.13, 0.34, 0.07], [0, 0.52, 0.09], [0.13, 0.36, 0.07]]) m.cap(x, 1.94, 0.27, x * 1.15, 1.72, 0.32, r, r).cap(x * 1.15, 1.72, 0.32, x * 0.9 + 0.03, 1.94 - l, 0.36, r, 0.022);
        m.on("crown").k(0).col(GD2, 0.25).torus(0, 2.33, 0.06, 0.225, 0.05);
        m.k(0.02).col(CO, 0.12);
        for (let i = 0; i < 6; i++) {
          const a = i * 1.0472, x = S4(a) * 0.21, z = C4(a) * 0.21 + 0.06, l = 0.34 + i % 2 * 0.1;
          m.cap(x, 2.34, z, x * 1.45, 2.34 + l, z * 1.3, 0.046, 0.026).cap(x * 1.2, 2.34 + l * 0.5, z * 1.15, x * 2.1, 2.34 + l * 0.78, z * 1.5, 0.034, 0.02);
        }
        m.k(0).col(SH, 0.3).ball(0, 2.36, 0.285, 0.062);
        const Q = [0, 2.02, -0.58], RR = 0.98, at = (a, r) => [Q[0] + S4(a) * r, Q[1] + C4(a) * r, Q[2]];
        m.on("halo").k(0.012).col(GD2, 0.42);
        const arc2 = (a0, a1, n, r, w) => {
          for (let i = 0; i < n; i++) {
            const A7 = at(mix2(a0, a1, i / n), r), B2 = at(mix2(a0, a1, (i + 1) / n), r);
            m.cap(A7[0], A7[1], A7[2], B2[0], B2[1], B2[2], w);
          }
        };
        arc2(1.95, 6.45, 11, RR, 0.075);
        const ray = (a, l, w) => {
          spike3(m, at(a, RR + 0.03), at(a, RR + l), w);
        };
        for (const [a, l] of [[2.2, 0.3], [2.75, 0.4], [3.3, 0.3], [3.85, 0.4], [4.4, 0.3], [4.95, 0.42], [5.5, 0.32], [6.05, 0.42]]) ray(a, l, 0.1);
        m.on("sh1");
        arc2(0.55, 0.98, 2, RR + 0.08, 0.07);
        ray(0.78, 0.44, 0.1);
        m.on("sh2");
        arc2(1.28, 1.62, 2, RR + 0.14, 0.07);
        ray(1.45, 0.4, 0.095);
        m.on("staff").k(0).col(GD22).cap(-1.13, 0.1, 0.5, -0.8, 2.58, 0.5, 0.042, 0.038).col(GD2, 0.3).ball(-0.8, 2.6, 0.5, 0.085);
        m.on("blade").k(0.02).col(SUN, 0.6);
        let pv = null;
        for (let i = 0; i <= 5; i++) {
          const a = -0.5 + i * 0.46, q = [-0.8 + S4(a) * 0.52 + 0.12, 2.44 + C4(a) * 0.42, 0.5 + i * 0.016];
          if (pv) m.cap(...pv, ...q, 0.088 - i * 0.0125, 0.0755 - i * 0.0125);
          pv = q;
        }
        m.k(0).col(CO);
        spike3(m, [-0.86, 2.6, 0.5], [-1.08, 2.82, 0.48], 0.06);
        m.on("ember").k(0).col(SUN, 1).ball(0.94, 1.62, 0.66, 0.075);
        m.on("hem").col(GD2, 0.15).box(0, 0.07, 0, 1.2, 0.045, 1.2, 0, P3);
        m.on("robe").col(GD2, 0.2).cap(0, 1.2, 0.4, 0, 0.1, 0.82, 0.06, 0.085, P3);
        m.col(RB2).cap(0, 1.16, 0.4, 0, 0.12, 0.84, 0.022, 0.04, P3);
        m.col(GD22);
        for (let r = 0; r < 3; r++) for (const q of [1, -1]) for (let i = 0; i < 3; i++) {
          const a = q * (0.42 + i * 0.5 + r % 2 * 0.2), y = 0.95 - r * 0.26, R2 = 0.42 + r * 0.16;
          m.cap(S4(a) * R2 * 0.8, y, C4(a) * R2 * 0.65, S4(a) * R2 * 1.4, y, C4(a) * R2 * 1.15, 0.04, P3);
        }
        m.col(SH);
        for (const [x, y, z, r] of [[-0.6, 0.36, 0.5, 0.06], [-0.7, 0.28, 0.4, 0.045], [0.66, 0.5, 0.42, 0.055], [0.28, 0.3, 0.66, 0.045], [-0.3, 1.36, 0.32, 0.04]]) m.ball(x, y, z, r, P3);
        m.on("halo").col(6961696);
        for (const a of [2.5, 3.6, 4.7, 5.8]) {
          const A7 = at(a, RR - 0.1), B2 = at(a + 0.07, RR + 0.1);
          m.cap(A7[0], A7[1], A7[2] + 0.06, B2[0], B2[1], B2[2] + 0.06, 0.022, P3);
        }
      }, (t, s) => {
        const A7 = act(t, s, { go: 0.6, lean: 0.1, gs: 0.07, fall: 0.08 }), { w, h, c } = A7, b = S4(t * 1.05), up = Math.max(c, s.cast * 0.8), fl = c * (0.5 + 0.5 * S4(t * 15));
        return {
          root: A7.root,
          robe: { r: [b * 0.012, S4(t * 0.4) * 0.03, S4(t * 0.6) * 0.015] },
          hem: { s: [1 + b * 0.012 + c * 0.05, 1, 1 + b * 0.012 + c * 0.05] },
          torso: { r: [0.03 + b * 0.015 - up * 0.1 + h * 0.3 - w * 0.1 + A7.g * 0.16, S4(t * 0.45) * 0.05 - w * 0.4 + h * 0.45, S4(t * 0.6) * 0.015 + A7.z * 0.08], s: [1, 1 + b * 0.012, 1] },
          head: { r: [0.08 + b * 0.02 - up * 0.18 + A7.z * 0.3 + A7.g * 0.2, S4(t * 0.38) * 0.14 + w * 0.3 - h * 0.3, S4(t * 0.55) * 0.04 + A7.z * 0.2] },
          crown: { s: 1 + c * 0.1 },
          beard: { r: [S4(t * 1.05 - 0.6) * 0.06 - h * 0.3, 0, S4(t * 0.8) * 0.05] },
          halo: { r: [0, 0, S4(t * 0.25) * 0.06 + c * t * 0.9 - h * 0.3], s: 1 + c * 0.16 + fl * 0.03, p: [0, b * 0.015, 0] },
          sh1: { p: [0.03 * S4(t * 1.3) + c * -0.03, 0.04 * S4(t * 1.1) - c * 0.02, 0], r: [0, 0, S4(t * 0.9) * 0.12 * (1 - c)] },
          sh2: { p: [0.04 * S4(t * 1.1 + 1) - c * 0.08, 0.05 * S4(t * 0.9 + 2), 0], r: [0, 0, S4(t * 0.8 + 1) * 0.15 * (1 - c)] },
          armL: { r: [b * 0.03 - up * 1 - w * 0.2 + h * 0.5 - A7.g * 0.8, -A7.g * 0.5, 0.04 + up * 0.35] },
          foreL: { r: [-0.1 - up * 0.4 - A7.g * 0.4, 0, 0] },
          armR: { r: [b * 0.025 - w * 1.6 - h * 0.7 - up * 0.7 - A7.g * 0.5, h * 0.3, -0.04 - w * 0.4 - up * 0.2] },
          foreR: { r: [-w * 0.3 + h * 0.2, 0, 0] },
          staff: { r: [w * 1.3 + h * 1.9 + up * 0.75 + A7.g * 0.3, 0, up * 0.1 - A7.g * 0.5] },
          blade: { s: 1 + c * 0.22 + h * 0.15 },
          ember: { p: [0, S4(t * 1.7) * 0.03 + up * 0.12, 0], s: 1 + S4(t * 9) * 0.08 + up * 2.6 },
          reef: {}
        };
      });
      model("uro", { res: 68, h: 3.1, fly: 0.15, hit: 1.6 }, (m) => {
        const BK = 1906480, BK2 = 2892358, ED = 10120191, ED2 = 14727423, SUN = 16762446, HOT = 16773296, EMB = 14241834;
        m.bone("ring", [0, 1.55, 0]).bone("sun", [0, 1.55, -0.05]).bone("cor", [0, 1.55, -0.64], "ring");
        const Y = 1.55, R2 = 1.1, at = (a, r, z = 0) => [S4(a) * r, Y + C4(a) * r, z];
        m.on("ring").k(0.09).col(BK).torus(0, Y, 0, R2, 0.235, { rot: [90, 0, 0] });
        for (let i = 0; i < 7; i++) {
          const a = i * 0.8976 + 0.2, A7 = at(a, R2 + 0.04 * (i % 3 - 1), 0.02);
          m.col(i % 2 ? BK2 : BK).ball(...A7, 0.29 + i * 5 % 4 * 0.018);
        }
        m.on("cor").k(0.02).col(ED, 0.9).torus(0, Y, -0.64, R2 + 0.2, 0.135, { rot: [90, 0, 0] });
        for (let i = 0; i < 11; i++) {
          const a = i * 0.5712, l = 0.2 + i * 5 % 4 * 0.09;
          spike3(m, at(a, R2 + 0.22, -0.64), at(a + 0.16, R2 + 0.3 + l, -0.67), 0.11);
        }
        m.on("sun").k(0).col(SUN, 0.8).ball(0, Y, -0.04, 0.54);
        m.k(0.03).col(EMB, 0.7).cap(0.2, Y + 0.5, 0.3, 0.52, Y + 0.16, 0.3, 0.13, 0.1, { sub: true });
        const HD = 5522074, hand = (A7, d, u, r, b, big) => {
          const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], q = (f, i, g, e) => A7.map((v, j) => v + d[j] * r * f + w[j] * i * r * g + u[j] * r * e);
          m.on(b).col(HD, 0.06).ball(...A7, r * 1.25);
          for (let i = -1; i <= 1; i++) if (big) m.cap(...q(0, i, 0.5, 0), ...q(1.8, i, 1.4, 0.5), r * 0.58, r * 0.5).cap(...q(1.8, i, 1.4, 0.5), ...q(3.7, i, 2, -0.3), r * 0.5, r * 0.17);
          else m.cap(...q(0, i, 0.5, 0), ...q(3.4, i, 1.8, 0.1), r * 0.6, r * 0.22);
        };
        const n0 = m.prims.length;
        m.k(0.015);
        for (let i = 0; i < 8; i++) {
          const a = i * 0.7854 + 0.25, b = "i" + i, P0 = at(a, 0.92, 0.1), P1 = at(a + 0.12, 0.7, 0.48), P22 = at(a + 0.2, 0.48, 0.54);
          m.bone(b, P0, "ring").on(b).col(BK2).cap(...P0, ...P1, 0.105, 0.08).col(HD, 0.03).cap(...P1, ...P22, 0.08, 0.066);
          hand(P22, [-S4(a + 0.3) * 0.96, -C4(a + 0.3) * 0.96, 0.1], [0, 0, 1], 0.078, b);
        }
        const n1 = m.prims.length;
        for (const [i, a, l, dy] of [[0, 1.95, 0.75, 0.25], [1, -1.95, 0.75, 0.25], [2, 2.75, 0.8, 0.55], [3, -2.75, 0.8, 0.55]]) {
          const b = "o" + i, c = "p" + i, P0 = at(a, R2 + 0.05, 0.12), P1 = [P0[0] * 1.18, P0[1] - 0.02, 0.12 + l * 0.55], P22 = [P0[0] * 1.02, P0[1] + dy, 0.12 + l];
          m.bone(b, P0, "ring").bone(c, P1, b).on(b).col(BK2).cap(...P0, ...P1, 0.14, 0.1).on(c).col(HD, 0.03).cap(...P1, ...P22, 0.1, 0.076);
          hand(P22, [0, 0.55, 0.83], [0, -0.83, 0.55], 0.088, c, true);
          m.col(ED2, 0.9);
          for (let k = -1; k <= 1; k++) m.ball(P22[0] + k * 0.176 * (a > 0 ? 1 : 1), P22[1] + 0.55 * 0.325 + 0.02, P22[2] + 0.83 * 0.325 - 0.01, 0.062, P3);
        }
        m.on("ring").col(ED, 0.6);
        for (let i = 0; i < 9; i++) {
          const a = i * 0.698 + 0.55;
          m.cap(...at(a, R2 - 0.14, 0.24), ...at(a + 0.34, R2 + 0.1, 0.27), 0.034, 0.014, P3);
        }
        m.on("sun").col(HOT, 0.85).ball(-0.1, Y - 0.02, 0.28, 0.3, P3).col(EMB, 0.8).cap(-0.42, Y + 0.28, 0.2, -0.1, Y + 0.12, 0.46, 0.035, 0.02, P3).cap(0.34, Y - 0.3, 0.24, 0.08, Y - 0.12, 0.48, 0.035, 0.02, P3).cap(-0.2, Y - 0.42, 0.22, -0.02, Y - 0.24, 0.42, 0.03, 0.018, P3);
        keep3(m, n0, n1, 0.015);
      }, (t, s) => {
        const A7 = act(t, s, { go: 0.7, lean: 0.1, fall: 0, gs: 0.1 }), { w, h, c, d } = A7, b = S4(t * 1.3), up = Math.max(c, s.cast * 0.7), o = {
          root: add2(implode(A7, s, 1.55), [S4(t * 0.5) * 0.04, b * 0.04, 0]),
          ring: { r: [S4(t * 0.6) * 0.06 - w * 0.18 + h * 0.22, S4(t * 0.43) * 0.16, S4(t * 0.3) * 0.12 + c * t * 1.4], s: 1 + b * 0.015 + c * 0.09 - w * 0.06 + h * 0.1 - A7.g * 0.1 },
          cor: { p: [0, 0, 0.46], r: [0, 0, -t * 0.22 - c * t * 2], s: 1 + S4(t * 3.1) * 0.025 + c * 0.12 },
          sun: { p: [0, b * -0.02, -c * 0.05], s: 1 + S4(t * 2.2) * 0.02 - c * 0.3 - A7.u * 0.1 + d * 0.5, r: [S4(t * 0.5) * 0.1, t * 0.15, 0] }
        };
        for (let i = 0; i < 8; i++) {
          const a = i * 0.7854 + 0.25, q = S4(t * 1.7 + i * 2.1) * 0.07 + c * 0.22 - w * 0.1 - s.cast * 0.15;
          o["i" + i] = { r: [C4(a) * -q, S4(a) * q, S4(t * 2.3 + i * 1.7) * 0.05], s: 1 + c * 0.12 };
        }
        for (let i = 0; i < 4; i++) {
          const L = i % 2 ? -1 : 1, lo = i > 1 ? 1 : 0, q = S4(t * 1.4 + i * 1.5);
          o["o" + i] = { r: [q * 0.08 - up * 0.7 - w * 0.8 + h * (0.3 - lo * 0.1) - A7.g * 0.5, L * (q * 0.08 - h * 0.35 + A7.g * 0.5), L * (q * 0.06 + up * 0.5 + w * 0.3)], s: [1, 1, 1 + h * 0.55] };
          o["p" + i] = { r: [S4(t * 1.4 + i * 1.5 - 0.8) * 0.14 - up * 0.3 - w * 0.5 + h * 0.3, 0, S4(t * 1.9 + i) * 0.1], s: 1 + c * 0.25 + h * 0.3 };
        }
        return o;
      });
      model("uro2", { res: 78, h: 3.3, fly: 0.1, hit: 1.4 }, (m) => {
        const BK = 1579836, BK2 = 2369880, ED = 8029951, IN = 3804202, RED = 10232864, HOT = 16747054, LT2 = 16773308, FG = 6113956, Y = 1.32;
        m.bone("body", [0, 1.4, -0.6]).bone("top", [0, 1.5, -0.5], "body").bone("jaw", [0, 1.15, -0.5], "body").bone("t1", [0.4, 2, -1], "body").bone("t2", [0.86, 2.62, -1.15], "t1").bone("flk", [1.02, 3, -1.1], "t2").bone("finR", [-1, 1.5, -0.5], "body").bone("fin2R", [-1.46, 2.02, -0.44], "finR").bone("finL", [1, 1.1, -0.45], "body").bone("fin2L", [1.46, 0.78, -0.22], "finL").bone("core", [0, Y, -0.6], "body");
        const at = (a, k, z = 0) => [S4(a) * (0.94 + k), Y + C4(a) * (0.86 + k), z], lip = (c, n, w, w2, z0) => {
          for (let i = 0; i < n; i++) {
            const f = (j) => {
              const p = -1 + 2 * j / n;
              return [at(c + p * 1.6, 0, z0 - p * p * 0.16), mix2(w, w2, Math.abs(p))];
            }, [A7, r] = f(i), [B2, q] = f(i + 1);
            m.cap(...A7, ...B2, r, q);
          }
        };
        m.on("body").k(0.02).col(ED, 0.9).torus(0, Y, -0.58, 1.3, 0.075, { rot: [90, 0, 0] }).k(0.06).col(BK).torus(0, Y, -0.46, 1, 0.33, { rot: [90, 0, 0] });
        m.on("top").k(0.16).ell(0, 2.2, -0.44, 0.84, 0.48, 0.64);
        m.on("jaw").ell(0, 0.45, -0.34, 0.82, 0.37, 0.62);
        const a0 = m.prims.length;
        m.on("t1").k(0.14).cap(0.2, 1.9, -1, 0.86, 2.6, -1.16, 0.5, 0.24).on("t2").k(0.08).cap(0.86, 2.6, -1.16, 1.02, 3, -1.1, 0.23, 0.12);
        m.on("flk").k(0.07).col(BK2);
        flat3(m, [1.08, 2.92, -1.1], [0.14, 3.34, -1.05], 0.21, 0.075, [0, 0, 1]);
        flat3(m, [0.5, 3.18, -1.07], [-0.2, 3.18, -1.03], 0.12, 0.06, [0, 0, 1]);
        flat3(m, [0.96, 2.92, -1.1], [1.9, 3.14, -1.05], 0.21, 0.075, [0, 0, 1]);
        flat3(m, [1.56, 3.06, -1.07], [2.16, 2.86, -1.03], 0.12, 0.06, [0, 0, 1]);
        m.on("finR");
        flat3(m, [-0.8, 1.56, -0.55], [-1.62, 2.12, -0.46], 0.3, 0.09, [0, 0, 1]);
        m.on("fin2R");
        flat3(m, [-1.36, 1.98, -0.48], [-1.98, 2.62, -0.4], 0.2, 0.07, [0, 0, 1]);
        m.k(0.05);
        spike3(m, [-1.24, 1.7, -0.5], [-1.5, 1.24, -0.46], 0.13);
        spike3(m, [-1.54, 1.98, -0.48], [-1.9, 1.62, -0.44], 0.12);
        spike3(m, [-1.76, 2.3, -0.45], [-2.08, 2.1, -0.42], 0.1);
        m.on("finL").k(0.07);
        flat3(m, [0.86, 1.1, -0.5], [1.66, 0.72, -0.2], 0.29, 0.09, [0, 0.2, 1]);
        m.on("fin2L");
        flat3(m, [1.36, 0.84, -0.29], [2.08, 0.46, 0.04], 0.19, 0.07, [0, 0.2, 1]);
        m.k(0.05);
        spike3(m, [1.3, 0.8, -0.32], [1.36, 0.36, -0.22], 0.12);
        spike3(m, [1.6, 0.64, -0.18], [1.72, 0.2, -0.06], 0.11);
        const a1 = m.prims.length;
        for (const q of m.prims.slice(a0, a1)) {
          const c = { ...q, k: Math.min(q.k, 0.06), cz: q.cz - 0.14, r: 0.478, g: 0.525, b: 1, glow: 0.85 }, e = 0.045;
          if (q.t === 1) {
            c.a += e;
            c.bb += e;
            c.cc += e;
            c.ext += e;
          } else if (q.t === 2) {
            c.r1 += e;
            c.r2 += e;
            c.ext += e;
          } else if (q.t === 5) {
            c.a += e;
            c.cc += e * 0.5;
            c.bb += e * 0.8;
            c.ext += e;
          } else if (q.t === 6) {
            c.a += e;
            c.ext += e;
          }
          m.prims.push(c);
        }
        m.on("top").k(0.05).col(BK2);
        lip(0, 7, 0.2, 0.13, 0.1);
        m.on("jaw");
        lip(3.1416, 7, 0.19, 0.13, 0.2);
        m.k(0.03);
        for (const q of [1, -1]) {
          spike3(m, [q * 0.98, Y + 0.06, -0.04], [q * 1.32, Y + 0.26, 0.12], 0.1);
          spike3(m, [q * 0.98, Y - 0.08, -0.02], [q * 1.36, Y - 0.1, 0.16], 0.09);
        }
        m.on("body").k(0).col(IN).ell(0, Y, -1.02, 0.95, 0.94, 0.34);
        m.on("core").col(LT2, 1).ball(0, Y + 0.02, -0.68, 0.13);
        const f0 = m.prims.length;
        m.k(0.012).col(FG, 0.05).on("top");
        for (const [x, l] of [[-0.62, 0.4], [-0.4, 0.62], [-0.19, 0.46], [0.02, 0.76], [0.23, 0.5], [0.43, 0.66], [0.63, 0.42]]) {
          const y = Y + 0.86 * Math.sqrt(1 - (x / 0.98) ** 2) - 0.1, z = 0.1 - x * x * 0.2;
          m.cap(x, y, z, x * 0.97, y - l * 0.55, z + 0.08, 0.064, 0.054).cap(x * 0.97, y - l * 0.55, z + 0.08, x * 0.88, y - l, z - 0.02, 0.054, 0.02);
        }
        m.on("jaw");
        for (const c of [2.3, 3.38, 4.12]) for (let i = 0; i < 3; i++) {
          const a = c + (i - 1) * 0.185, z = 0.2 - ((a - 3.1416) / 1.6) ** 2 * 0.16, o = i === 1 ? 0.07 : 0;
          m.cap(...at(a, -0.2, z + 0.02), ...at(a, -0.02, z + 0.25), 0.062, 0.06).cap(...at(a, -0.02, z + 0.25), ...at(a, 0.22 + o, z + 0.13), 0.06, 0.03);
        }
        const f1 = m.prims.length;
        m.on("body");
        for (const [r, c, g, z] of [[0.97, IN, 0.06, 0.74], [0.66, 6952482, 0.2, 0.5], [0.5, RED, 0.5, 0.5], [0.36, HOT, 0.85, 0.5], [0.21, LT2, 1, 0.5]]) m.col(c, g).ell(0, Y + 0.02, -0.78, r, r * 0.97, z, P3);
        m.on("jaw").col(3818632, 0.08);
        for (let i = -3; i <= 3; i++) m.box(i * 0.19, 0.26, 0.2, 0.028, 0.24, 0.6, 0, P3);
        m.on("top").col(2897e3).ell(0, 2.62, -0.2, 0.55, 0.16, 0.6, P3);
        keep3(m, f0, f1, 0.012);
      }, (t, s) => {
        const A7 = act(t, s, { go: 0.8, lean: 0.1, fall: 0, gs: 0.1 }), { w, h, c } = A7, b = S4(t * 0.95), up = Math.max(c, s.cast * 0.7), op = 0.03 + b * 0.03 + up * 0.2 + w * 0.24 - h * 0.3 - A7.g * 0.15;
        return {
          root: add2(implode(A7, s, 1.35), [S4(t * 0.5) * 0.05, b * 0.06, 0]),
          body: { r: [b * 0.03 - w * 0.14 + h * 0.16, S4(t * 0.4) * 0.08, S4(t * 0.6) * 0.04 + A7.z * 0.1], s: 1 + b * 0.01 },
          top: { r: [-op * 0.7, 0, 0], p: [0, op * 0.2, 0] },
          jaw: { r: [op * 0.8, 0, 0], p: [0, -op * 0.22, 0] },
          t1: { r: [S4(t * 0.95 - 0.7) * 0.07 + h * 0.25 - c * 0.1, 0, S4(t * 0.7) * 0.09] },
          t2: { r: [S4(t * 0.95 - 1.4) * 0.1, 0, S4(t * 0.7 - 0.8) * 0.14] },
          flk: { r: [S4(t * 0.95 - 2) * 0.2, 0, S4(t * 0.7 - 1.5) * 0.12] },
          finR: { r: [0, h * 0.5, -S4(t * 0.95 + 0.4) * 0.16 - up * 0.25 + A7.g * 0.7] },
          fin2R: { r: [0, h * 0.3, -S4(t * 0.95 - 0.4) * 0.2 - up * 0.2] },
          finL: { r: [0, -h * 0.5, S4(t * 0.95 + 0.4) * 0.16 + up * 0.55 - A7.g * 0.1] },
          fin2L: { r: [0, -h * 0.3, S4(t * 0.95 - 0.4) * 0.2 + up * 0.3] },
          core: { s: 1 + S4(t * 2.3) * 0.08 + c * 1.5 + S4(t * 17) * c * 0.08, p: [0, 0, c * 0.3] }
        };
      });
    }
  });

  // js/models/monsters3.js
  var monsters3_exports = {};
  var S5, C5, A3, PI3, D5, max2, f012, read2, cyc2, now2, hold2, quake2, rmat2, frame2, ring3, line2, GUMO, TSU, ABU, MUK;
  var init_monsters3 = __esm({
    "js/models/monsters3.js"() {
      init_sdf();
      init_math();
      S5 = Math.sin;
      C5 = Math.cos;
      A3 = Math.abs;
      PI3 = Math.PI;
      D5 = PI3 / 180;
      max2 = Math.max;
      f012 = (x, p, q) => clamp((x - p) / (q - p), 0, 1);
      read2 = (s) => {
        const a = s.atk || 0, k = smooth(s.cast || 0), q = {
          w: a <= 0 ? 0 : a < 0.35 ? smooth(a / 0.3) : 1 - smooth(f012(a, 0.35, 0.46)),
          h: a <= 0.35 ? 0 : a < 0.5 ? 1 - (1 - f012(a, 0.35, 0.5)) ** 2 : 1 - smooth(f012(a, 0.58, 1)),
          j: S5(PI3 * f012(a, 0.35, 0.58)),
          c: max2(smooth(s.charge || 0), k * 0.62),
          g: smooth(s.guard || 0),
          u: s.hurt || 0,
          z: s.stagger || 0,
          d: smooth(s.die || 0),
          k,
          m: s.move || 0,
          p: (s.phase || 0) * TAU2,
          sl: s.sleep || 0
        };
        q.i = 1 - max2(q.c, q.g, q.d, q.z, q.w, q.h, q.u, q.k);
        return q;
      };
      cyc2 = (t, e, o) => ((t + o) % e + e) % e;
      now2 = (t, every, len, off = 0) => {
        const x = cyc2(t, every, off);
        return x < len ? S5(PI3 * x / len) : 0;
      };
      hold2 = (t, every, len, off = 0) => {
        const x = cyc2(t, every, off);
        return smooth(x / 0.3) * smooth((len - x) / 0.3);
      };
      quake2 = (t, a = 0.012) => S5(t * 46) * a;
      rmat2 = ([x, y, z]) => {
        const cx = C5(x * D5), sx = S5(x * D5), cy = C5(y * D5), sy = S5(y * D5), cz = C5(z * D5), sz = S5(z * D5);
        return [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, cx * sz, cx * cz, -sx, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx];
      };
      frame2 = (m, o, r, z = 1) => {
        const R2 = rmat2(r), P5 = (a, b, c) => [0, 1, 2].map((i) => o[i] + (R2[i * 3] * a + R2[i * 3 + 1] * b + R2[i * 3 + 2] * c) * z), L = (g) => g.map((v) => typeof v === "number" ? v * z : v);
        const flat4 = !(r[0] || r[1] || r[2]), O = (q) => {
          if (flat4 || !q.rot) return flat4 ? q : { ...q, rot: r };
          const B2 = rmat2(q.rot), M4 = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
            const a = (i / 3 | 0) * 3, b = i % 3;
            return R2[a] * B2[b] + R2[a + 1] * B2[b + 3] + R2[a + 2] * B2[b + 6];
          });
          return { ...q, rot: [Math.asin(clamp(-M4[5], -1, 1)) / D5, Math.atan2(M4[2], M4[8]) / D5, Math.atan2(M4[3], M4[4]) / D5] };
        };
        const F = { P: P5, col: (...a) => (m.col(...a), F), on: (b) => (m.on(b), F), k: (v) => (m.k(v), F), ball: (x, y, c, ...g) => (m.ball(...P5(x, y, c), ...L(g)), F), cap: (a, b, c, d, e, f, ...g) => (m.cap(...P5(a, b, c), ...P5(d, e, f), ...L(g)), F) };
        for (const n of ["ell", "box", "cyl", "cone", "torus"]) F[n] = (x, y, c, ...g) => {
          const q = typeof g[g.length - 1] === "number" ? {} : g.pop();
          m[n](...P5(x, y, c), ...L(g), O(q));
          return F;
        };
        return F;
      };
      ring3 = (n, fn, off = 0) => {
        for (let i = 0; i < n; i++) {
          const a = (i + off) * TAU2 / n;
          fn(S5(a), C5(a), i, a);
        }
      };
      line2 = (m, pts, o) => {
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], b = pts[i];
          m.cap(a[0], a[1], a[2], b[0], b[1], b[2], a[3], b[3], o);
        }
        return m;
      };
      model("kogane", { res: 66, h: 0.66, hit: 0.32 }, (m) => {
        const sh = 1924974, sh2 = 2919046, br = 13081157, br2 = 9071148, dk = 2761776, am = 16760405;
        const PV = [0, 0.27, 0.02], RT = [30, 0, 0], R2 = rmat2(RT), O = PV.map((v, i) => v - (R2[i * 3] * PV[0] + R2[i * 3 + 1] * PV[1] + R2[i * 3 + 2] * PV[2]) + (i === 1 ? 0.04 : 0)), F = frame2(m, O, RT), P5 = F.P;
        m.bone("body", [0, 0.31, 0.02]).bone("head", P5(0, 0.22, 0.24), "body").boneLR("ant", P5(0.04, 0.25, 0.36), "head").boneLR("wing", P5(0.04, 0.46, 0.12), "body").boneLR("la", P5(0.12, 0.2, 0.18), "body").boneLR("lb", P5(0.17, 0.2, 0.02), "body").boneLR("lc", P5(0.16, 0.22, -0.18), "body");
        F.on("body").k(0).col(am, 0.8).ell(0, 0.3, -0.1, 0.21, 0.2, 0.25).k(6e-3).col(br2);
        for (const z of [-0.26, -0.1, 0.04]) {
          const r = Math.sqrt(max2(0.05, 1 - ((z + 0.1) / 0.25) ** 2));
          ring3(10, (s, c, i, a) => {
            const b = a + TAU2 / 10;
            F.cap(s * 0.215 * r, 0.3 + c * 0.205 * r, z, S5(b) * 0.215 * r, 0.3 + C5(b) * 0.205 * r, z, 0.015);
          });
        }
        for (const k of [1, -1]) line2(F, [[k * 0.215, 0.3, 0.1, 0.015], [k * 0.215, 0.3, -0.1, 0.015], [k * 0.15, 0.3, -0.3, 0.015], [0, 0.3, -0.355, 0.015]]);
        F.k(0.01).col(br).cyl(0, 0.3, -0.36, 0.05, 0.02, 8e-3, { rot: [90, 0, 0] }).k(0).col(dk).torus(0, 0.3, -0.425, 0.05, 0.015, { rot: [0, 0, 90] });
        F.k(0.03).col(br).ell(0, 0.3, 0.17, 0.16, 0.125, 0.1).k(0).col(br2).ball(0.08, 0.37, 0.23, 0.02, { mir: true }).ball(0.125, 0.31, 0.245, 0.017, { mir: true }).ball(0, 0.395, 0.215, 0.018);
        F.on("head").k(0.025).col(dk).ell(0, 0.21, 0.3, 0.1, 0.075, 0.08).k(0.012).col(br).ell(0, 0.175, 0.375, 0.085, 0.022, 0.05).k(0).col(am, 1).ball(0.066, 0.235, 0.352, 0.028, { mir: true });
        F.on("antL").k(6e-3).col(dk).cap(0.04, 0.26, 0.36, 0.1, 0.33, 0.42, 0.014, 0.013, { mir: true }).col(br);
        for (const d of [-0.03, 0, 0.03]) F.cap(0.1, 0.33, 0.42, 0.15 + d * 0.3, 0.35 + d, 0.45, 0.017, 0.012, { mir: true });
        F.on("wingL").k(0.02).col(sh).ell(0.078, 0.43, -0.1, 0.088, 0.085, 0.235, { mir: true }).k(0.02).col(sh2).ell(0.085, 0.455, -0.1, 0.05, 0.06, 0.16, { mir: true });
        F.k(8e-3).col(br).cap(0.014, 0.515, 0.11, 0.014, 0.5, -0.31, 0.015, { mir: true });
        for (const [b, H, K2, T4] of [["laL", P5(0.12, 0.2, 0.18), [0.27, 0.2, 0.27], [0.31, 0.012, 0.37]], ["lbL", P5(0.17, 0.2, 0.02), [0.32, 0.27, 0.04], [0.39, 0.012, 0.02]], ["lcL", P5(0.16, 0.22, -0.18), [0.3, 0.4, -0.3], [0.37, 0.012, -0.42]]]) m.on(b).k(0.01).col(dk).cap(...H, ...K2, 0.03, 0.024, { mir: true }).col(br2).cap(...K2, ...T4, 0.022, 0.013, { mir: true }).k(0).col(br).ball(...K2, 0.029, { mir: true });
      }, (t, s) => {
        const q = read2(s), b = S5(t * 2.4), sig = hold2(t, 4.8, 1.5, 1) * q.i * (0.5 + 0.5 * S5(t * 9)), open = max2(q.c, sig * 0.55), wk = S5(q.p) * q.m, scur = S5(t * 9) * hold2(t, 6.1, 1.2, 4) * q.i, low = q.g * 0.08 + q.d * 0.12 + q.w * 0.04;
        const leg = (k, n) => ({ r: [n * (scur * 0.2 + wk * 0.5), 0, k * (max2(0, n * scur) * 0.2 + max2(0, n * wk) * 0.3 + low * 2.4 + q.u * 0.3 - q.c * 0.1)] });
        const wing = (k) => ({ r: [-open * 0.3 - q.u * 0.2, k * open * 0.75, k * (open * (0.6 + S5(t * 31) * 0.07 * q.c) + q.h * 0.4)] });
        return {
          root: { p: [scur * 0.015 + quake2(t, 8e-3) * q.c, q.j * 0.12 + q.c * 0.03, -0.12 * q.w + 0.5 * q.h - 0.12 * q.u], r: [0, S5(t * 0.7) * 0.2 * q.i, S5(t * 3.3) * 0.16 * q.z] },
          body: { p: [0, b * 6e-3 - low, 0], r: [0.16 * q.c - 0.16 * q.w + 0.2 * q.h - 0.35 * q.u - 0.34 * q.g - 0.4 * q.d, 0, S5(t * 1.6) * 0.07 * q.i + q.d * 0.2], s: [1, 1 - q.d * 0.2, 1] },
          head: { r: [S5(t * 3.1) * 0.06 + q.w * 0.3 - q.h * 0.5 + q.g * 0.3, S5(t * 1.3) * 0.2 * q.i, 0] },
          antL: { r: [S5(t * 5) * 0.2, 0, S5(t * 3.7) * 0.25 + q.c * 0.4] },
          antR: { r: [S5(t * 5 + 1) * 0.2, 0, -S5(t * 3.7 + 1) * 0.25 - q.c * 0.4] },
          wingL: wing(1),
          wingR: wing(-1),
          laL: leg(1, 1),
          laR: leg(-1, -1),
          lbL: leg(1, -1),
          lbR: leg(-1, 1),
          lcL: leg(1, 1),
          lcR: leg(-1, -1)
        };
      });
      model("namigashira", { res: 62, h: 1, hit: 0.5 }, (m) => {
        const deep = 1530482, mid = 2789276, lite = 7327940, foam = 15661300, W = [1, 1, 1.5];
        m.bone("base", [0, 0.05, 0]).bone("w1", [0.3, 0.12, 0], "base").bone("w2", [0.3, 0.45, 0], "w1").bone("w3", [0.18, 0.75, 0], "w2").bone("w4", [-0.08, 0.92, 0], "w3").bone("w5", [-0.32, 0.86, 0], "w4").bone("eyeA", [0.14, 0.42, 0.28], "w1").bone("eyeB", [0.35, 0.43, 0.33], "w1").bone("mo", [0.28, 0.29, 0.37], "w1").bone("lan", [-0.3, 0.06, 0.32]).bone("sp", [-0.56, 0.5, 0], "w5");
        m.on("base").k(0.09).col(deep).ell(0, 0.05, 0, 0.68, 0.08, 0.46).ell(0.3, 0.1, 0, 0.46, 0.15, 0.36).k(0.05).col(mid).cap(-0.5, 0.07, -0.14, -0.58, 0.2, -0.14, 0.1, 0.04).cap(-0.36, 0.07, 0.2, -0.42, 0.17, 0.2, 0.08, 0.03).k(0.02).col(foam, 0.1).ball(-0.6, 0.22, -0.14, 0.04).ball(-0.43, 0.19, 0.2, 0.032);
        m.on("w1").k(0.1).col(deep).cap(0.28, 0.14, 0, 0.3, 0.45, 0, 0.27, 0.23, { sc: W }).cap(0.56, 0.1, 0, 0.46, 0.4, 0, 0.2, 0.1, { sc: W }).on("w2").col(mid).cap(0.3, 0.45, 0, 0.18, 0.75, 0, 0.23, 0.17, { sc: W });
        m.on("w3").k(0.07).cap(0.18, 0.75, 0, -0.08, 0.92, 0, 0.17, 0.13, { sc: W }).on("w4").col(lite).cap(-0.08, 0.92, 0, -0.32, 0.86, 0, 0.13, 0.1, { sc: W }).on("w5").cap(-0.32, 0.86, 0, -0.46, 0.7, 0, 0.1, 0.065, { sc: W }).cap(-0.46, 0.7, 0, -0.48, 0.57, 0, 0.065, 0.035, { sc: W });
        m.k(0.03).col(lite);
        for (const z of [-0.2, 0.02, 0.22]) m.on("w1").cap(0.56, 0.2, z, 0.5, 0.46, z, 0.022, 0.02).on("w2").cap(0.5, 0.46, z, 0.33, 0.78, z, 0.02, 0.014);
        m.k(0.03).col(foam, 0.12);
        for (const [z, r] of [[-0.3, 0.045], [-0.19, 0.06], [-0.07, 0.05], [0.05, 0.065], [0.17, 0.05], [0.28, 0.055]]) m.on("w5").ball(-0.49, 0.55 + A3(z) * 0.12, z, r);
        for (const [z, x, r] of [[-0.22, -0.1, 0.055], [0, -0.16, 0.07], [0.2, -0.06, 0.05], [0.08, 0.08, 0.045]]) m.on("w4").k(0.04).ball(x, 0.995 - A3(z) * 0.05, z, r);
        m.on("sp").k(0).ball(-0.58, 0.46, 0.06, 0.032).ball(-0.63, 0.34, -0.08, 0.024).ball(-0.55, 0.27, 0.14, 0.02).on("base").k(0.03).ball(-0.54, 0.1, 0, 0.05).ball(-0.47, 0.1, -0.13, 0.04).ball(-0.5, 0.09, 0.13, 0.036);
        m.k(0).col(16773816, 1).on("eyeA").ell(0.14, 0.42, 0.265, 0.046, 0.064, 0.032, { rot: [0, -24, 0] }).on("eyeB").ell(0.35, 0.43, 0.325, 0.042, 0.058, 0.03);
        m.on("mo").col(797764).ell(0.285, 0.3, 0.36, 0.06, 0.034, 0.03);
        m.on("lan").k(0).col(9069112).box(-0.3, 0.045, 0.32, 0.075, 0.014, 0.075, 6e-3).col(16758874, 0.85).box(-0.3, 0.125, 0.32, 0.05, 0.065, 0.05, 0.012).col(5913892).box(-0.3, 0.195, 0.32, 0.058, 9e-3, 0.058, 4e-3);
        for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.cap(-0.3 + a * 0.05, 0.06, 0.32 + b * 0.05, -0.3 + a * 0.05, 0.19, 0.32 + b * 0.05, 9e-3);
      }, (t, s) => {
        const q = read2(s), w = (o) => S5(t * 1.7 - o), up = q.c, hop = A3(S5(t * 2.6));
        const bl = (o) => clamp(1 - now2(t, 4.4, 0.2, o) - q.sl - q.d - q.u * 0.6 - q.g * 0.7, 0.05, 1) * (1 + up * 0.35);
        return {
          root: { p: [quake2(t, 8e-3) * up - 0.3 * q.h + 0.1 * q.w, 0, w(0) * 0.02 * q.i - 0.14 * q.w + 0.5 * q.h - 0.13 * q.u], r: [0, 0.7 + S5(t * 0.6) * 0.08 * q.i, 0] },
          base: { s: [1 + w(0) * 0.03 + q.d * 0.35 + q.g * 0.12, 1 - q.d * 0.4, 1 + w(0.8) * 0.03 + q.d * 0.35] },
          w1: { r: [0, 0, w(0) * 0.03 - 0.25 * q.w + 0.25 * q.h - 0.1 * up - 0.18 * q.u + S5(t * 2.8) * 0.08 * q.z], s: [1 + q.d * 0.2 + q.g * 0.1, max2(0.1, 1 + w(0.8) * 0.02 + up * 0.2 - q.g * 0.42 - q.d * 0.88), 1] },
          w2: { r: [0, 0, w(0.8) * 0.05 - 0.22 * q.w + 0.4 * q.h - 0.16 * up - 0.12 * q.u] },
          w3: { r: [0, 0, w(1.6) * 0.08 - 0.35 * q.w + 0.5 * q.h - 0.3 * up] },
          w4: { r: [0, 0, w(2.4) * 0.1 - 0.4 * q.w + 0.45 * q.h - 0.4 * up] },
          w5: { r: [0, 0, w(3.2) * 0.16 - 0.4 * q.w + 0.4 * q.h - 0.45 * up + S5(t * 21) * 0.05 * up], s: 1 + up * 0.15 },
          eyeA: { s: [1 + q.u * 0.2, bl(0), 1] },
          eyeB: { s: [1 + q.u * 0.2, bl(0.05), 1] },
          mo: { s: [1 + up * 0.3 + q.h * 0.2, 1 + up * 1.2 + q.h * 1.4 + q.u * 0.7 + max2(0, w(0)) * 0.2, 1] },
          lan: { p: [0, w(0) * 0.014 + 0.01, 0], r: [w(0.8) * 0.09, 0, w(0) * 0.1] },
          sp: { p: [0, -hop * 0.08, 0], s: max2(0.02, 0.7 + hop * 0.4 + up * 0.6 - q.d) }
        };
      });
      model("watage", { res: 72, h: 1.3, hit: 0.9 }, (m) => {
        const st = 7315286, lf = 4160074, lf2 = 6266962, hd = 14206608, wt = 15922670, dew = 11071743, HC = [0, 0.93, 0.03];
        m.bone("base", [0, 0.04, 0]).bone("s1", [0, 0.08, 0], "base").bone("s2", [0.03, 0.52, -0.03], "s1").bone("head", [0, 0.9, 0.03], "s2").boneLR("eye", [0.058, 0.955, 0.17], "head").boneLR("leaf", [0.07, 0.1, 0.04], "base").bone("bud", [-0.08, 0.08, -0.06], "base");
        for (let i = 0; i < 4; i++) m.bone("f" + i, HC, "head");
        m.on("base").k(0.02);
        ring3(6, (s, c, i) => {
          const l = 0.3 + i % 2 * 0.06;
          m.col(i % 2 ? lf : lf2).cap(0, 0.04, 0, s * l, 0.03, c * l, 0.06, 0.016, { sc: [1, 0.35, 1] });
          for (const u of [0.55]) for (const k of [1, -1]) m.cap(s * l * u, 0.03, c * l * u, s * l * (u + 0.06) + c * k * 0.07, 0.03, c * l * (u + 0.06) - s * k * 0.07, 0.028, 8e-3, { sc: [1, 0.4, 1] });
        }, 0.5);
        m.on("s1").k(0.02).col(st);
        line2(m, [[0, 0.05, 0, 0.045], [0.045, 0.3, -0.02, 0.037], [0.03, 0.52, -0.03, 0.033]]);
        m.on("s2");
        line2(m, [[0.03, 0.52, -0.03, 0.033], [-0.012, 0.74, 0, 0.03], [0, 0.82, 0.03, 0.034]]);
        m.on("leafL").k(0.02).col(lf2);
        line2(m, [[0.06, 0.08, 0.04, 0.035], [0.24, 0.28, 0.1, 0.055], [0.35, 0.5, 0.14, 0.045], [0.38, 0.68, 0.16, 0.012]], { mir: true, sc: [1, 1, 0.45] });
        m.col(lf).k(0.012).cap(0.2, 0.22, 0.12, 0.37, 0.62, 0.18, 0.016, 8e-3, { mir: true });
        for (const [x, y] of [[0.2, 0.3], [0.32, 0.46]]) m.cap(x, y, 0.11, x + 0.1, y + 0.02, 0.12, 0.03, 8e-3, { mir: true, sc: [1, 1, 0.45] });
        m.on("bud").k(0.015).col(st);
        line2(m, [[-0.06, 0.06, -0.05, 0.028], [-0.2, 0.2, -0.1, 0.022], [-0.23, 0.33, -0.1, 0.022]]);
        m.col(lf).ell(-0.235, 0.38, -0.1, 0.05, 0.075, 0.05).k(0.01).col(wt).ball(-0.235, 0.455, -0.1, 0.024);
        m.on("head").k(0.02).col(lf).cone(0, 0.815, 0.03, 0.035, 0.12, 0.04, 0.012).k(0.015).col(hd).ball(HC[0], HC[1], HC[2], 0.15);
        m.on("eyeL").k(0).col(2763322).ell(0.058, 0.955, 0.165, 0.032, 0.042, 0.016, { mir: true }).col(dew, 1).ball(0.066, 0.968, 0.178, 0.015, { mir: true });
        m.on("head").k(0).col(8019002).ell(0, 0.89, 0.172, 0.022, 0.016, 0.012).col(15245452).ball(0.105, 0.905, 0.14, 0.026, { paint: true, mir: true });
        for (let i = 0, n = 0; i < 36; i++) {
          const y = 1 - (i + 0.5) / 18, r = Math.sqrt(1 - y * y), a = i * 2.39996, x = C5(a) * r, z = S5(a) * r;
          if (y < -0.8 || z > 0.5 && A3(x) < 0.62 && y > -0.6 && y < 0.6) continue;
          const P5 = (d) => [HC[0] + x * d, HC[1] + y * d, HC[2] + z * d], p0 = P5(0.13), p1 = P5(0.32), p2 = P5(0.355);
          m.on("f" + ((x < 0 ? 1 : 0) + (y < 0 ? 2 : 0))).k(8e-3).col(14473412).cap(...p0, ...p1, 0.018, 0.014).k(0.01).col(wt, 0.06).ball(...p2, 0.052);
          if (n++ % 4 === 0) m.k(0).col(dew, 0.9).ball(...P5(0.412), 0.021);
        }
      }, (t, s) => {
        const q = read2(s), a = S5(t * 1.3), b = S5(t * 1.3 - 0.8), puff = q.c, sn = now2(t, 7.3, 0.5, 3) * q.i, wk = S5(q.p) * q.m, r = {};
        for (let i = 0; i < 4; i++) {
          const kx = i % 2 ? -1 : 1, ky = i < 2 ? 1 : -1, out = puff * 0.07 + sn * 0.05 + q.d * 0.45 + q.u * 0.04;
          r["f" + i] = { p: [kx * out, ky * out + q.d * (ky > 0 ? 0.1 : -0.25), q.d * (i % 2 ? 0.2 : -0.25) + q.h * 0.05], s: max2(0.05, 1 + puff * 0.2 + sn * 0.1 - q.d * 0.6 - q.g * 0.14 - q.w * 0.1), r: [0, 0, S5(t * 1.9 + i) * 0.04 + S5(t * 31 + i) * 0.03 * puff] };
        }
        const bl = max2(0.06, 1 - now2(t, 4.9, 0.2) - q.sl - q.d - q.u * 0.7 - sn * 0.8), leaf2 = (k) => ({ r: [-q.w * 0.3 + q.h * 0.4, -k * q.g * 1, k * (a * 0.06 + puff * 0.5 + q.u * 0.4 - q.g * 0.15 - q.d * 1 + wk * 0.1)] });
        return {
          root: { p: [quake2(t, 6e-3) * puff, q.j * 0.05, -0.1 * q.w + 0.35 * q.h - 0.1 * q.u], r: [0, S5(t * 0.5) * 0.12 * q.i, 0] },
          base: { s: [1, 1 - q.d * 0.2, 1] },
          s1: { r: [a * 0.04 - 0.3 * q.w + 0.45 * q.h - 0.16 * q.u + q.g * 0.2 - puff * 0.06 + q.d * 0.5, 0, b * 0.05 + S5(t * 2.7) * 0.1 * q.z + wk * 0.06 + q.d * 0.4], s: [1, 1 + puff * 0.06 - q.g * 0.12 - q.d * 0.3, 1] },
          s2: { r: [b * 0.06 - 0.45 * q.w + 0.8 * q.h - 0.25 * q.u + q.g * 0.35 - puff * 0.1 + q.d * 0.7, 0, S5(t * 1.3 - 1.6) * 0.07 + S5(t * 2.7 - 0.7) * 0.16 * q.z + q.d * 0.5] },
          head: { r: [S5(t * 1.3 - 2.2) * 0.08 - 0.2 * q.w + 0.5 * q.h - sn * 0.3 + q.z * 0.3 - puff * 0.2 + q.g * 0.3, S5(t * 0.7) * 0.25 * q.i, S5(t * 0.9) * 0.08 + q.z * S5(t * 2.7) * 0.3], s: 1 + puff * 0.08 },
          eyeL: { s: [1, bl, 1] },
          eyeR: { s: [1, bl, 1] },
          leafL: leaf2(1),
          leafR: leaf2(-1),
          bud: { r: [S5(t * 1.6) * 0.08, 0, S5(t * 1.2) * 0.1] },
          ...r
        };
      });
      GUMO = [[30, 0.56, 0.36, 0.6], [66, 0.62, 0.42, 0.58], [108, 0.6, 0.42, 0.56], [146, 0.54, 0.36, 0.6]];
      model("tsuyugumo", { res: 80, h: 0.72, hit: 0.36 }, (m) => {
        const dk = 3814226, dk2 = 5917820, jt = 9732804, drop = 10477806, dew = 14220287;
        m.bone("body", [0, 0.34, 0]).bone("abd", [0, 0.38, -0.06], "body").boneLR("eye", [0.045, 0.375, 0.18], "body");
        GUMO.forEach(([a], i) => m.boneLR("l" + i, [S5(a * D5) * 0.09, 0.33, 0.06 + C5(a * D5) * 0.09], "body"));
        m.on("body").k(0.03).col(dk).ell(0, 0.34, 0.07, 0.115, 0.09, 0.125).k(0.015).col(dk2).cap(-0.05, 0.425, 0.06, 0, 0.435, 0, 0.022, 0.026).cap(0, 0.435, 0, 0.05, 0.425, 0.06, 0.026, 0.022);
        m.k(8e-3).col(jt).cap(0.03, 0.3, 0.17, 0.036, 0.225, 0.215, 0.024, 0.01, { mir: true });
        m.on("eyeL").k(0).col(dew, 1).ball(0.045, 0.375, 0.178, 0.028, { mir: true }).ball(0.09, 0.4, 0.145, 0.016, { mir: true });
        m.on("abd").k(0.06).col(drop, 0.22).ball(0, 0.41, -0.17, 0.195).cap(0, 0.5, -0.19, 0, 0.74, -0.23, 0.13, 0.016);
        m.k(0).col(16777215, 0.9).ell(-0.075, 0.5, -0.02, 0.03, 0.05, 0.03, { paint: true, rot: [0, 0, 24] }).ball(-0.105, 0.43, -0.035, 0.014, { paint: true }).col(16757834, 1).ell(0.045, 0.535, -0.02, 0.034, 0.05, 0.05, { paint: true }).col(16774352, 1).ball(0.045, 0.525, 0, 0.016, { paint: true });
        GUMO.forEach(([a, kh, kd, fd], i) => {
          const s = S5(a * D5), c = C5(a * D5), H = [s * 0.09, 0.33, 0.06 + c * 0.09], K2 = [s * kd, kh, 0.06 + c * kd], M4 = [s * (fd - 0.04), kh * 0.42, 0.06 + c * (fd - 0.04)], F = [s * fd, 0.012, 0.06 + c * fd];
          m.on("l" + i + "L").k(8e-3).col(dk).cap(...H, ...K2, 0.028, 0.022, { mir: true }).col(dk2).cap(...K2, ...M4, 0.021, 0.017, { mir: true }).cap(...M4, ...F, 0.017, 0.011, { mir: true }).k(0).col(jt).ball(...K2, 0.029, { mir: true });
          if (i % 2 === 0) m.col(dew, 0.85).ball(K2[0], K2[1] - 0.05, K2[2], 0.019, { mir: true });
        });
      }, (t, s) => {
        const q = read2(s), b = S5(t * 2.2), up = q.c, wk = S5(q.p) * q.m, r = {}, low = q.g * 0.1 + q.d * 0.27 + q.w * 0.08;
        GUMO.forEach(([a], i) => {
          for (const k of [1, -1]) {
            const tap = now2(t, 2.6, 0.28, i * 0.65 + (k > 0 ? 0 : 1.3)) * q.i, th = tap * 0.3 + b * 0.035 + (i === 0 ? up * 1.15 + q.w * 0.2 + q.h * 0.9 : i === 1 ? up * 0.5 + q.h * 0.3 : -up * 0.12) + max2(0, (i % 2 ? 1 : -1) * k * wk) * 0.4 + low * 2.1 + q.u * 0.25 + q.z * S5(t * 5 + i) * 0.1;
            r["l" + i + (k > 0 ? "L" : "R")] = { r: [-th * C5(a * D5), (i % 2 ? 1 : -1) * k * wk * 0.2, k * th * S5(a * D5)] };
          }
        });
        const bl = max2(0.06, 1 - now2(t, 3.7, 0.18) - q.sl - q.d - q.u * 0.6);
        return {
          root: { p: [quake2(t, 8e-3) * up, q.j * 0.22, -0.14 * q.w + 0.55 * q.h - 0.13 * q.u], r: [-0.3 * up - 0.1 * q.w + 0.2 * q.h - 0.3 * q.u, S5(t * 0.6) * 0.15 * q.i, S5(t * 3.1) * 0.12 * q.z] },
          body: { p: [0, b * 0.014 - low + up * 0.05, 0], r: [0, 0, q.d * 0.25] },
          abd: { r: [S5(t * 2.2 - 0.8) * 0.05 + up * 0.2 - q.h * 0.3, 0, S5(t * 1.6) * 0.04], s: max2(0.3, 1 + S5(t * 3.1) * 0.02 + up * 0.2 - q.d * 0.35) },
          eyeL: { s: [1, bl, 1] },
          eyeR: { s: [1, bl, 1] },
          ...r
        };
      });
      TSU = [[0.14, 0.07, 0.06], [0.3, 0.13, 0.075], [0.48, 0.2, 0.09], [0.68, 0.28, 0.1], [0.9, 0.35, 0.115], [1.12, 0.43, 0.12], [1.33, 0.52, 0.11]];
      model("tsumuji", { res: 62, h: 1.55, hit: 0.85 }, (m) => {
        const du = 13223640, du2 = 9934002, core = 3615820, cr = 15918832, pk = 14853820;
        m.bone("base", [0, 0, 0]).bone("core", [0, 0.1, 0]);
        TSU.forEach(([y], i) => m.bone("r" + i, [0, y, 0]));
        m.boneLR("eye", [0.12, 0.92, 0.45], "r4").bone("orb", [0, 0.8, 0]);
        m.on("base").k(0.03).col(du2).ell(0, 0.025, 0, 0.24, 0.04, 0.22).k(0).col(cr);
        for (const [x, z, r] of [[0.2, 0.1, 0.035], [-0.17, 0.15, 0.028], [0.05, -0.2, 0.03], [-0.24, -0.06, 0.024]]) m.box(x, r * 0.8, z, r, r, r, 4e-3, { rot: [20, x * 200, 30] });
        m.on("core").k(0).col(core).cone(0, 0.72, 0, 0.03, 0.36, 0.62, 0.02);
        TSU.forEach(([y, R2, r], i) => {
          const o = i * 2.1;
          m.on("r" + i).k(0.05).col(i % 2 ? du : du2).torus(0, y, 0, R2, r);
          if (i === 4) return;
          for (let j = 0; j < 3; j++) {
            const a2 = o + j * 2.2, e2 = R2 + r * 0.3;
            m.ball(S5(a2) * e2, y + (j - 1) * r * 0.3, C5(a2) * e2, r * (1.15 + j * 0.15));
          }
          const a = o + 1.1, e = R2 + r * 1.3;
          m.k(0.03).cap(S5(a) * R2, y, C5(a) * R2, S5(a + 0.9) * e, y + r * 1.3, C5(a + 0.9) * e, r * 0.8, 0.012);
          m.k(0).col(i % 2 ? cr : pk, 0.05).box(S5(a + 3) * (R2 + r * 0.95), y, C5(a + 3) * (R2 + r * 0.95), r * 0.42, r * 0.42, r * 0.42, 4e-3, { rot: [30, a * 57, 20] });
        });
        m.on("eyeL").k(0).col(11072255, 1).ell(0.12, 0.92, 0.452, 0.05, 0.062, 0.03, { mir: true, rot: [0, 15, 0] });
        m.on("r4").k(0.012).col(du2).cap(0.04, 1, 0.455, 0.2, 1.035, 0.41, 0.032, 0.022, { mir: true }).k(0).col(core).ell(0, 0.835, 0.44, 0.034, 0.03, 0.03);
        m.on("r6").k(0.03).col(du);
        for (const a of [0.5, 2.6, 4.6]) m.cap(S5(a) * 0.5, 1.38, C5(a) * 0.5, S5(a + 0.7) * 0.6, 1.56, C5(a + 0.7) * 0.6, 0.07, 0.012);
        m.on("orb").k(0);
        for (const [a, y, R2, r, c] of [[0.6, 0.5, 0.5, 0.05, cr], [2.9, 0.78, 0.68, 0.04, pk], [4.6, 1.02, 0.78, 0.055, cr], [1.9, 1.2, 0.8, 0.032, pk]]) m.col(c, 0.08).box(S5(a) * R2, y, C5(a) * R2, r, r, r, 5e-3, { rot: [30, a * 50, 40] });
      }, (t, s) => {
        const q = read2(s), up = q.c, r = {}, T4 = t * 2.4 + up * t * 5, sq = 1 - q.g * 0.35 - q.d * 0.85 - q.w * 0.15 + up * 0.1 + q.j * 0.08;
        TSU.forEach(([y], i) => {
          const k = i / 6, sway = S5(t * 1.9 - i * 0.7) * 0.05 * k + S5(t * 3.1) * 0.12 * q.z * k, wide = max2(0.1, 1 + up * 0.14 * k + q.u * 0.22 + q.d * 0.3 - q.d * q.d * 0.9 - q.g * 0.08 + S5(t * 2.3 - i) * 0.03);
          r["r" + i] = { p: [sway, y * (sq - 1), (-0.22 * q.w + 0.5 * q.h - 0.15 * q.u) * k], r: [0, i === 4 ? S5(t * 0.7) * 0.25 * q.i : T4 * (1 + (6 - i) * 0.14), 0], s: [wide, 1, wide] };
        });
        const bl = max2(0.06, 1 - now2(t, 4.1, 0.2) - q.sl - q.d - q.u * 0.5) * (1 + up * 0.3);
        return {
          root: { p: [quake2(t, 9e-3) * up, 0, -0.1 * q.w + 0.4 * q.h - 0.1 * q.u], r: [0, 0, 0] },
          base: { s: 1 - q.d * 0.3 },
          core: { s: [1 + up * 0.1 - q.d * 0.6, max2(0.05, sq), 1 + up * 0.1 - q.d * 0.6], p: [S5(t * 1.9 - 2) * 0.02, 0, (-0.1 * q.w + 0.25 * q.h) * 0.5] },
          eyeL: { s: [1, bl, 1] },
          eyeR: { s: [1, bl, 1] },
          orb: { r: [0, -t * 1.3 - up * t * 3, 0], p: [0, 0.8 * (sq - 1), 0], s: max2(0.05, 1 + up * 0.25 - q.d) },
          ...r
        };
      });
      model("tenbin", { res: 86, h: 1.3, hit: 0.75 }, (m) => {
        const br = 13213770, br2 = 9071150, ir = 4604494, sa = 15260906, pk = 14460602, fl = 16758858;
        m.bone("base", [0, 0.1, 0]).bone("post", [0, 0.2, 0], "base").bone("head", [0, 1.08, 0], "post").boneLR("eye", [0.048, 1.115, 0.1], "head").bone("beam", [0, 0.96, 0.02], "post").bone("panL", [0.5, 0.94, 0.02], "beam").bone("panR", [-0.5, 0.94, 0.02], "beam").bone("fire", [-0.5, 0.56, 0.02], "panR").bone("nd", [0, 0.96, 0.075], "beam");
        m.on("base").k(0.01).col(ir).cyl(0, 0.045, 0, 0.27, 0.045, 0.02).col(br).cyl(0, 0.12, 0, 0.2, 0.035, 0.015).k(0.03).col(br2).cone(0, 0.2, 0, 0.13, 0.055, 0.055, 0.015);
        m.k(8e-3).col(br).cyl(0.15, 0.195, 0.13, 0.05, 0.04, 0.012).ball(0.15, 0.255, 0.13, 0.022).cyl(-0.14, 0.185, 0.14, 0.04, 0.03, 0.01).ball(-0.14, 0.232, 0.14, 0.018).k(0).col(ir);
        ring3(3, (s, c) => m.ball(s * 0.22, 0.03, c * 0.22, 0.045), 0.5);
        m.on("post").k(0.01).col(br).cyl(0, 0.6, 0, 0.04, 0.37, 0.01).col(br2);
        for (const y of [0.36, 0.6, 0.86]) m.torus(0, y, 0, 0.045, 0.02);
        m.k(6e-3).col(15260864).ell(0, 0.79, 0.05, 0.115, 0.07, 0.016).k(0).col(ir);
        for (const a of [-50, -25, 0, 25, 50]) m.cap(S5(a * D5) * 0.075, 0.76 + C5(a * D5) * 0.075 - 0.02, 0.066, S5(a * D5) * 0.095, 0.76 + C5(a * D5) * 0.095 - 0.02, 0.066, 85e-4, { paint: true });
        m.on("head").k(0.02).col(br).ball(0, 1.1, 0, 0.118).cone(0, 1.25, 0, 0.035, 6e-3, 0.05, 5e-3).k(0.01).col(br2).torus(0, 1.01, 0, 0.06, 0.022);
        m.on("eyeL").k(0).col(12908287, 1).ell(0.048, 1.115, 0.104, 0.024, 0.034, 0.016, { mir: true });
        m.on("head").k(8e-3).col(br2).cap(0.02, 1.165, 0.1, 0.09, 1.155, 0.075, 0.014, 0.01, { mir: true }).k(0).col(ir).cap(-0.03, 1.055, 0.108, 0.03, 1.055, 0.108, 95e-4, { paint: true });
        m.on("beam").k(8e-3).col(br2).cap(-0.52, 0.955, 0.02, 0.52, 0.955, 0.02, 0.026).col(br).ball(0.52, 0.955, 0.02, 0.042).ball(-0.52, 0.955, 0.02, 0.042).cyl(0, 0.96, 0.055, 0.055, 0.022, 8e-3, { rot: [90, 0, 0] });
        m.on("nd").k(0).col(ir).cap(0, 0.95, 0.08, 0, 0.775, 0.08, 0.013, 6e-3);
        for (const [b, k] of [["panL", 1], ["panR", -1]]) {
          m.on(b).k(6e-3).col(ir);
          for (const a of [90, 210, 330]) m.cap(k * 0.5, 0.93, 0.02, k * 0.5 + S5(a * D5) * 0.15, 0.53, 0.02 + C5(a * D5) * 0.15, 0.0145);
          m.k(0.012).col(br).cyl(k * 0.5, 0.5, 0.02, 0.17, 0.014, 8e-3).ell(k * 0.5, 0.485, 0.02, 0.12, 0.03, 0.12).k(6e-3).col(br2).torus(k * 0.5, 0.516, 0.02, 0.17, 0.019);
        }
        m.on("panL").k(0.012).col(sa).cone(0.5, 0.565, 0.02, 0.125, 0.015, 0.055, 0.012).k(0);
        for (const [x, y, z, r, c] of [[0.58, 0.545, 0.08, 0.03, pk], [0.43, 0.55, 0.1, 0.026, sa], [0.5, 0.635, 0.02, 0.028, pk], [0.44, 0.54, -0.06, 0.024, sa]]) m.col(c, 0.05).box(x, y, z, r, r, r, 4e-3, { rot: [30, x * 300, 20] });
        m.on("panR").k(0).col(ir).cyl(-0.5, 0.53, 0.02, 0.055, 0.016, 6e-3);
        m.on("fire").k(0.02).col(fl, 1).ball(-0.5, 0.6, 0.02, 0.058).cap(-0.5, 0.62, 0.02, -0.49, 0.76, 0.02, 0.046, 6e-3).k(0).col(16774352, 1).ball(-0.5, 0.595, 0.055, 0.03);
      }, (t, s) => {
        const q = read2(s), up = q.c, th = S5(t * 1.1) * 0.13 * q.i + up * (S5(t * 13) * 0.2 + 0.12) + q.w * 0.5 - q.h * 0.75 + q.u * S5(t * 20) * 0.45 + q.z * S5(t * 3.4) * 0.4 - q.d * 0.6, lag = S5(t * 1.1 - 0.7) * 0.06 * q.i + q.h * 0.3 - q.w * 0.2, hop = now2(t, 5.5, 0.4) * q.i, wk = S5(q.p) * q.m;
        const bl = max2(0.06, 1 - now2(t, 4.6, 0.2) - q.sl - q.d - q.u * 0.6) * (1 + up * 0.3);
        return {
          root: { p: [quake2(t, 7e-3) * up + wk * 0.02, hop * 0.05 + q.j * 0.1 + A3(wk) * 0.03, -0.12 * q.w + 0.45 * q.h - 0.13 * q.u], r: [-0.08 * q.w + 0.14 * q.h - 0.16 * q.u, S5(t * 0.5) * 0.1 * q.i, S5(t * 2.9) * 0.08 * q.z + q.d * 1.25 + wk * 0.05] },
          base: { p: [q.d * 0.2, 0, 0] },
          post: { s: [1, 1 - q.g * 0.16 - q.w * 0.06 + up * 0.05 - hop * 0.03, 1] },
          head: { r: [0.05 - up * 0.2 + q.g * 0.25, S5(t * 0.7) * 0.45 * q.i, S5(t * 0.9) * 0.06 - th * 0.3], p: [0, hop * 0.02, 0] },
          eyeL: { s: [1, bl, 1] },
          eyeR: { s: [1, bl, 1] },
          beam: { r: [0, 0, th] },
          nd: { r: [0, 0, -th * 0.5] },
          panL: { r: [lag * 0.5, 0, -th + lag], p: [-q.g * 0.14, 0, 0] },
          panR: { r: [-lag * 0.5, 0, -th - lag], p: [q.g * 0.14, 0, 0] },
          fire: { s: [max2(0.05, 1 + S5(t * 13) * 0.1 + up * 0.6 - q.d * 0.95), max2(0.05, 1 + S5(t * 9) * 0.18 + up * 1 + q.h * 0.3 - q.d * 0.95), max2(0.05, 1 + S5(t * 13) * 0.1 + up * 0.6 - q.d * 0.95)], r: [0, 0, th * 0.6 + S5(t * 6) * 0.08] }
        };
      });
      model("rokka", { res: 86, h: 0.85, fly: 0.42, hit: 0.42 }, (m) => {
        const ice = 12576511, ice2 = 15333631, deep = 4159688, dk = 1780838, CY = 0.42;
        m.bone("face", [0, CY, 0]).boneLR("eye", [0.047, CY + 0.016, 0.05], "face").bone("spin", [0, CY, 0]).bone("a", [0, CY, 0], "spin").bone("b", [0, CY, 0], "spin").bone("back", [0, CY, -0.07]);
        for (let i = 0; i < 6; i++) {
          const an = i * 60 * D5, dx = S5(an), dy = C5(an), P5 = (d) => [dx * d, CY + dy * d, 0];
          m.on(i % 2 ? "b" : "a").k(6e-3).col(ice, 0.12).cap(...P5(0.13), ...P5(0.37), 0.034, 0.024);
          for (const [d, l] of [[0.2, 0.115], [0.29, 0.085]]) for (const k of [1, -1]) {
            const e = an + k * 60 * D5;
            m.col(ice2, 0.18).cap(...P5(d), dx * d + S5(e) * l, CY + dy * d + C5(e) * l, 0, 0.024, 0.013);
          }
          m.k(0).col(ice2, 0.3).box(...P5(0.4), 0.034, 0.034, 0.02, 4e-3, { rot: [0, 0, 45 - i * 60] });
        }
        m.on("face").k(0.01).col(deep).cyl(0, CY, 0, 0.15, 0.04, 0.016, { rot: [90, 0, 0] }).k(6e-3).col(ice2, 0.2);
        ring3(6, (s, c, i, a) => {
          const b = a + TAU2 / 6;
          m.cap(s * 0.155, CY + c * 0.155, 0.02, S5(b) * 0.155, CY + C5(b) * 0.155, 0.02, 0.021);
        }, 0.5);
        m.on("eyeL").k(0).col(16774872, 1).ell(0.055, CY + 0.02, 0.046, 0.026, 0.038, 0.015, { mir: true });
        m.on("face").col(dk).ell(0, CY - 0.055, 0.042, 0.022, 0.015, 0.01).col(15771840).ball(0.1, CY - 0.035, 0.036, 0.02, { paint: true, mir: true });
        m.on("back").k(6e-3).col(9422062, 0.08);
        for (let i = 0; i < 6; i++) {
          const an = (i * 60 + 30) * D5;
          m.cap(S5(an) * 0.08, CY + C5(an) * 0.08, -0.07, S5(an) * 0.27, CY + C5(an) * 0.27, -0.07, 0.024, 0.012);
        }
        m.k(0).col(ice2, 0.35);
        for (const [a, r] of [[20, 0.44], [150, 0.48], [265, 0.42]]) m.box(S5(a * D5) * r, CY + C5(a * D5) * r, -0.06, 0.02, 0.02, 0.014, 3e-3, { rot: [0, 0, 45 - a] });
      }, (t, s) => {
        const q = read2(s), up = q.c, sp = t * 0.7 + up * t * 6 + q.h * 9 + q.u * 2, ext = max2(0.2, 1 + S5(t * 2.1) * 0.04 + up * 0.28 - q.g * 0.42 - q.d * 0.6 + q.h * 0.15), alt = S5(t * 1.4) * 0.06 * q.i;
        const bl = max2(0.06, 1 - now2(t, 3.8, 0.2) - q.sl - q.d - q.u * 0.7) * (1 + up * 0.3);
        return {
          root: { p: [S5(t * 0.9) * 0.05 * q.i + quake2(t, 8e-3) * up, S5(t * 1.6) * 0.04 - q.d * 0.36 + up * 0.06 - q.z * 0.06, -0.16 * q.w + 0.6 * q.h - 0.14 * q.u], r: [-0.2 * q.w + 0.25 * q.h - 0.35 * q.u + q.d * 1.2, S5(t * 0.6) * 0.25 * q.i + q.z * S5(t * 3) * 0.5, S5(t * 1.1) * 0.06 + q.z * S5(t * 3.3) * 0.25] },
          face: { s: 1 + up * 0.12 - q.d * 0.3, r: [0, 0, S5(t * 0.8) * 0.08] },
          eyeL: { s: [1, bl, 1] },
          eyeR: { s: [1, bl, 1] },
          spin: { r: [0, 0, sp] },
          a: { s: ext + alt },
          b: { s: ext - alt },
          back: { r: [0, 0, -sp * 0.6], s: max2(0.1, 1 + up * 0.2 - q.g * 0.3 - q.d * 0.5) }
        };
      });
      model("nozoki", { res: 100, h: 1.45, hit: 1 }, (m) => {
        const br = 13081157, br2 = 9071148, le = 5913134, wd = 9067060, wd2 = 7029286, gl = 10479871, nv = 1318986, X = { rot: [90, 0, 0] };
        m.bone("hub", [0, 1, 0]).bone("legL", [0.05, 0.97, 0.035], "hub").bone("legR", [-0.05, 0.97, 0.035], "hub").bone("legB", [0, 0.97, -0.06], "hub").bone("tube", [0, 1.12, 0], "hub").bone("ext", [0, 1.13, 0.12], "tube").bone("eye", [0, 1.16, 0.47], "ext").bone("lid", [0, 1.3, 0.44], "ext").bone("fin", [0, 1.27, -0.05], "tube");
        for (const [a, n] of [[55, "legL"], [-55, "legR"], [180, "legB"]]) {
          const s = S5(a * D5), c = C5(a * D5);
          m.on(n).k(0.01).col(wd).cap(s * 0.06, 0.97, c * 0.06, s * 0.27, 0.52, c * 0.27, 0.036, 0.032).col(wd2).cap(s * 0.27, 0.52, c * 0.27, s * 0.5, 0.04, c * 0.5, 0.028, 0.02).k(0).col(br).ball(s * 0.27, 0.52, c * 0.27, 0.043).cone(s * 0.5, 0.03, c * 0.5, 0.012, 0.03, 0.03, 4e-3);
        }
        m.on("hub").k(0.012).col(br2).ball(0, 1, 0, 0.085).cap(0.115, 1, 0, 0.125, 1.13, 0, 0.03, { mir: true }).k(0).col(br).ball(0.16, 1.125, 0, 0.035, { mir: true });
        const F = frame2(m, [0, 1.12, 0], [-5, 0, 0]);
        F.on("tube").k(8e-3).col(nv).cyl(0, 0, -0.45, 0.042, 0.035, 0.01, X).col(br).cyl(0, 0, -0.33, 0.062, 0.09, 0.012, X).col(le).cyl(0, 0, -0.15, 0.082, 0.1, 0.012, X).col(br).cyl(0, 0, 0.04, 0.1, 0.1, 0.012, X).k(4e-3).col(br2);
        for (const z of [-0.25, -0.05, 0.13]) F.torus(0, 0, z, z < -0.2 ? 0.066 : z < 0 ? 0.086 : 0.104, 0.016, X);
        F.on("ext").k(8e-3).col(br).cyl(0, 0, 0.29, 0.125, 0.16, 0.014, X).k(4e-3).col(br2).torus(0, 0, 0.45, 0.125, 0.022, X).torus(0, 0, 0.16, 0.128, 0.016, X);
        F.k(0).col(gl, 0.75).ell(0, 0, 0.44, 0.108, 0.108, 0.03).on("eye").col(nv).ell(0, 0, 0.462, 0.048, 0.062, 0.014).col(16777215, 1).ball(0.022, 0.03, 0.472, 0.014);
        F.on("lid").k(6e-3).col(br2).cyl(0, 0.27, 0.455, 0.135, 0.014, 6e-3, X).col(br).ball(0, 0.27, 0.475, 0.024).cap(0, 0.14, 0.45, 0, 0.16, 0.45, 0.02);
        F.on("fin").k(6e-3).col(nv).cyl(0, 0.155, -0.03, 0.032, 0.13, 8e-3, X).col(br2).cap(0, 0.09, -0.1, 0, 0.13, -0.1, 0.016).cap(0, 0.09, 0.05, 0, 0.13, 0.05, 0.016).k(0).col(gl, 0.8).ell(0, 0.155, 0.1, 0.024, 0.024, 8e-3);
      }, (t, s) => {
        const q = read2(s), up = q.c, scan = S5(t * 0.55) * 0.45 * q.i, nod = S5(t * 0.37 + 1) * 0.1 * q.i, blink4 = max2(now2(t, 4.2, 0.32), q.sl, q.g, q.d, q.u * 0.8), low = q.g * 0.12 + q.d * 0.4 + q.w * 0.06 + up * 0.08, r = {}, wk = S5(q.p) * q.m;
        [[55, "legL", 0], [-55, "legR", 1.2], [180, "legB", 2.4]].forEach(([a, n, o]) => {
          const th = low * 1.6 + now2(t, 3.6, 0.3, o) * 0.16 * q.i + max2(0, S5(q.p + o * 1.7)) * q.m * 0.3 + q.u * 0.1;
          r[n] = { r: [-th * C5(a * D5), 0, th * S5(a * D5)] };
        });
        return {
          root: { p: [quake2(t, 7e-3) * up + wk * 0.02, q.j * 0.1, -0.12 * q.w + 0.42 * q.h - 0.13 * q.u], r: [0, 0, S5(t * 2.9) * 0.07 * q.z + q.d * 0.14] },
          hub: { p: [0, S5(t * 1.5) * 8e-3 - low, 0], r: [0, scan * 0.3, 0] },
          tube: { r: [nod - up * 0.95 - q.w * 0.35 + q.h * 0.28 + q.g * 0.5 - q.u * 0.5 + q.d * 0.7 + q.z * 0.2, scan * 0.7 + q.z * S5(t * 2.9) * 0.5, 0] },
          ext: { p: [0, 0, S5(t * 1.3) * 0.02 + up * 0.16 - q.w * 0.14 + q.h * 0.3 - q.g * 0.12] },
          eye: { s: [1 + up * 0.5 + q.u * 0.3, 1 + up * 0.5, 1] },
          lid: { r: [blink4 * 3.05, 0, 0] },
          fin: { r: [0, S5(t * 1.7) * 0.2, 0] },
          ...r
        };
      });
      model("ginchaku", { res: 76, h: 1.75, hit: 1.15 }, (m) => {
        const ir = 4017238, ve = 5216906, pk = 14704762, pk2 = 15899296, tipc = 9437168, gl = 5224616;
        m.bone("base", [0, 0.05, 0]).bone("p1", [0, 0.12, 0], "base").bone("p2", [0.03, 0.58, 0], "p1").bone("head", [0, 1, 0.02], "p2").boneLR("eye", [0.055, 1.14, 0.15], "head").boneLR("arm", [0.12, 1.32, 0.02], "head").boneLR("fore", [0.34, 1.2, 0.08], "arm");
        for (let i = 0; i < 6; i++) m.bone("t" + i, [0, 1.38, 0.02], "head");
        m.on("base").k(0.03).col(ir).cone(0, 0.08, 0, 0.21, 0.1, 0.08, 0.02).k(8e-3).col(11052704);
        for (const [x, y, z, r] of [[0.15, 0.1, 0.1, 0.034], [-0.13, 0.08, 0.13, 0.028], [0.06, 0.14, 0.13, 0.022], [-0.17, 0.07, -0.04, 0.026]]) m.cone(x, y, z, r, r * 0.5, 0.022, 4e-3);
        m.k(0.01).col(15761514).cap(-0.18, 0.02, 0.12, -0.26, 0.16, 0.16, 0.026, 0.018).cap(-0.26, 0.16, 0.16, -0.32, 0.26, 0.14, 0.018, 0.01).cap(-0.25, 0.14, 0.16, -0.22, 0.26, 0.21, 0.016, 9e-3);
        m.on("p1").k(0.015).col(ir);
        line2(m, [[0, 0.12, 0, 0.06], [0.04, 0.36, 0, 0.05], [0.03, 0.58, 0, 0.048]]);
        m.k(8e-3).col(ve).torus(0.035, 0.3, 0, 0.056, 0.02).on("p2").k(0.015).col(ir);
        line2(m, [[0.03, 0.58, 0, 0.048], [-0.01, 0.8, 0.01, 0.046], [0, 0.98, 0.02, 0.05]]);
        m.k(8e-3).col(ve).torus(-8e-3, 0.8, 0.01, 0.05, 0.02);
        m.on("head").k(0.012).col(ir).cone(0, 1, 0.02, 0.06, 0.15, 0.04, 0.012).k(0).col(gl, 0.28).cyl(0, 1.14, 0.02, 0.135, 0.1, 0.02).k(6e-3).col(ir);
        ring3(6, (s, c) => m.cap(s * 0.142, 1.04, 0.02 + c * 0.142, s * 0.142, 1.24, 0.02 + c * 0.142, 0.018));
        m.cyl(0, 1.045, 0.02, 0.155, 0.016, 8e-3).k(0.012).cone(0, 1.285, 0.02, 0.2, 0.1, 0.045, 0.012);
        m.on("eyeL").k(0).col(16773296, 1).ell(0.056, 1.14, 0.15, 0.028, 0.042, 0.018, { mir: true });
        m.on("head").k(0).col(ve).ball(0.16, 1.3, 0.1, 0.05, { paint: true }).ball(-0.1, 1.02, 0.12, 0.05, { paint: true }).ball(-0.19, 1.27, -0.02, 0.045, { paint: true });
        m.k(0.04).col(pk).ell(0, 1.345, 0.02, 0.15, 0.06, 0.15).cyl(0, 1.38, 0.02, 0.12, 0.035, 0.02).k(0.02).col(pk2);
        for (const a of [20, 110, 200, 290]) m.cap(S5(a * D5) * 0.14, 1.33, 0.02 + C5(a * D5) * 0.14, S5(a * D5) * 0.2, 1.24, 0.02 + C5(a * D5) * 0.2, 0.04, 0.018);
        m.k(0.01).col(11024986).ell(0, 1.415, 0.02, 0.08, 0.015, 0.08);
        for (let i = 0; i < 12; i++) {
          const a = (i * 30 + 15) * D5, s = S5(a), c = C5(a), h = i % 3 * 0.05, P5 = (r, y) => [s * r, y, 0.02 + c * r];
          m.on("t" + (i >> 1)).k(0.02).col(i % 2 ? pk : pk2);
          line2(m, [[...P5(0.1, 1.39), 0.046], [...P5(0.22, 1.5 + h), 0.037], [...P5(0.33, 1.6 + h * 1.4), 0.025]]);
          m.k(0).col(tipc, 0.9).ball(...P5(0.35, 1.63 + h * 1.4), 0.035);
        }
        m.on("armL").k(0.02).col(pk);
        line2(m, [[0.12, 1.33, 0.02, 0.05], [0.26, 1.29, 0.06, 0.045], [0.34, 1.2, 0.08, 0.04]], { mir: true });
        m.on("foreL").col(pk2);
        line2(m, [[0.34, 1.2, 0.08, 0.04], [0.4, 1.05, 0.12, 0.034], [0.44, 0.95, 0.16, 0.026]], { mir: true });
        m.k(0).col(tipc, 0.9).ball(0.45, 0.92, 0.17, 0.042, { mir: true });
      }, (t, s) => {
        const q = read2(s), a = S5(t * 1.2), b = S5(t * 1.2 - 0.9), up = q.c, close = max2(q.g, q.sl, q.d * 0.8), r = {}, wk = S5(q.p) * q.m;
        for (let i = 0; i < 6; i++) {
          const an = (i * 60 + 30) * D5, th = close * 0.75 - up * 0.55 + S5(t * 1.8 - i * 1.05) * 0.14 + q.h * 0.5 - q.w * 0.3 - q.u * 0.3;
          r["t" + i] = { r: [-th * C5(an), 0, th * S5(an)], s: max2(0.25, 1 - close * 0.5 + up * 0.2) };
        }
        const arm = (k) => ({ r: [-up * 1.2 - q.w * 0.9 + q.h * 0.8 - q.g * 0.6, -k * q.g * 0.5, k * (a * 0.08 + up * 0.5 + q.u * 0.5 - q.d * 0.5)] }), fo = (k) => ({ r: [b * 0.12 - up * 0.5 - q.g * 0.8 + q.h * 0.5, 0, k * (S5(t * 1.2 - 1.6) * 0.15 + up * 0.3 - q.g * 0.3)] });
        const bl = max2(0.06, 1 - now2(t, 4.3, 0.22) - q.sl - q.d - q.u * 0.6) * (1 + up * 0.35);
        return {
          root: { p: [quake2(t, 7e-3) * up + wk * 0.02, q.j * 0.1 + A3(wk) * 0.04, -0.1 * q.w + 0.4 * q.h - 0.1 * q.u], r: [0, S5(t * 0.5) * 0.1 * q.i, 0] },
          base: { s: [1, 1 - q.w * 0.1 + q.j * 0.1, 1] },
          p1: { r: [a * 0.03 - 0.25 * q.w + 0.35 * q.h - 0.14 * q.u + q.d * 0.5, 0, b * 0.04 + S5(t * 2.7) * 0.08 * q.z + q.d * 0.5], s: [1, 1 + up * 0.06 - q.g * 0.1, 1] },
          p2: { r: [b * 0.04 - 0.35 * q.w + 0.6 * q.h - 0.2 * q.u + q.g * 0.15 + q.d * 0.5, 0, S5(t * 1.2 - 1.8) * 0.05 + S5(t * 2.7 - 0.7) * 0.12 * q.z + q.d * 0.4] },
          head: { r: [S5(t * 1.2 - 2.6) * 0.05 - 0.2 * q.w + 0.4 * q.h + q.g * 0.1 + q.z * 0.2, S5(t * 0.7) * 0.3 * q.i, S5(t * 0.9) * 0.05], s: 1 + up * 0.06 },
          eyeL: { s: [1, bl, 1] },
          eyeR: { s: [1, bl, 1] },
          armL: arm(1),
          armR: arm(-1),
          foreL: fo(1),
          foreR: fo(-1),
          ...r
        };
      });
      ABU = [[0.2, 0.62, 0.06, 0.13, 16761466], [-0.22, 0.56, 0.02, 0.11, 16751288], [0.08, 0.78, -0.06, 0.12, 10479871], [-0.12, 0.74, 0.1, 0.085, 14221224], [0.24, 0.4, -0.04, 0.09, 13152511], [-0.2, 0.34, 0.1, 0.075, 16769162]];
      model("abuku", { res: 76, h: 0.9, fly: 0.3, hit: 0.48 }, (m) => {
        const bub = 7128264, CY = 0.48;
        m.bone("big", [0, CY, 0]).boneLR("eye", [0.075, CY + 0.04, 0.2], "big").bone("mo", [0, CY - 0.07, 0.205], "big");
        ABU.forEach((b, i) => m.bone("b" + i, [b[0], b[1], b[2]]));
        m.bone("tail", [0, 0.2, 0]);
        const bubble = (x, y, z, r, c) => m.k(0).col(bub, 0.1).ball(x, y, z, r).col(16777215, 0.85).ell(x - r * 0.45, y + r * 0.5, z + r * 0.7, r * 0.2, r * 0.3, r * 0.2, { paint: true, rot: [0, 0, 35] }).ball(x - r * 0.62, y + r * 0.22, z + r * 0.74, r * 0.09, { paint: true }).col(c, 1).ball(x + r * 0.3, y - r * 0.38, z + r * 0.85, r * 0.22, { paint: true });
        m.on("big");
        bubble(0, CY, 0, 0.22, 16773312);
        m.on("eyeL").k(0).col(16775392, 1).ell(0.075, CY + 0.04, 0.2, 0.03, 0.042, 0.02, { mir: true });
        m.on("mo").col(2050654).ell(0, CY - 0.07, 0.205, 0.028, 0.024, 0.02);
        ABU.forEach(([x, y, z, r, c], i) => {
          m.on("b" + i);
          bubble(x, y, z, r, c);
        });
        m.on("tail");
        bubble(0.02, 0.2, 0, 0.055, 16777215);
        bubble(-0.03, 0.1, 0.02, 0.038, 16777215);
        bubble(0.02, 0.03, -0.01, 0.025, 16777215);
      }, (t, s) => {
        const q = read2(s), up = q.c, r = {}, pop = (i) => clamp(i + 1 - q.d * 7.5, 0.02, 1), br = S5(t * 1.9), bs = pop(6.2);
        ABU.forEach(([x, y, z], i) => {
          const w = S5(t * 2.3 + i * 1.7), out = q.u * 0.5 + up * 0.12 + S5(t * 31 + i) * 0.012 * up - q.g * 0.25, away = now2(t, 6.5, 1.6, i * 1.1) * q.i * (i === 2 ? 0.12 : 0.02), k = pop(i), e = 1 + up * 0.3;
          r["b" + i] = { p: [x * out, (y - 0.48) * out + w * 0.012 + away, z * out + q.h * 0.08 * (i % 2 ? 1 : -1)], s: [k * (e + w * 0.05), k * (e - w * 0.05), k * (e + w * 0.05)] };
        });
        const bl = max2(0.06, 1 - now2(t, 3.9, 0.2) - q.sl - q.u * 0.6);
        return {
          root: { p: [S5(t * 0.8) * 0.05 * q.i + quake2(t, 9e-3) * up, S5(t * 1.5) * 0.04 + up * 0.05 - q.w * 0.06 + q.j * 0.12, -0.16 * q.w + 0.6 * q.h - 0.14 * q.u], r: [S5(t * 1.1) * 0.05 - 0.15 * q.w + 0.2 * q.h - 0.25 * q.u, S5(t * 0.6) * 0.25 * q.i, S5(t * 0.9) * 0.08 + S5(t * 3.2) * 0.2 * q.z] },
          big: { s: [bs * (1 + br * 0.03 + up * 0.22 + q.w * 0.1 - q.j * 0.08), bs * (1 - br * 0.03 + up * 0.22 - q.w * 0.12 + q.j * 0.1), bs * (1 + br * 0.03 + up * 0.22)] },
          eyeL: { s: [1, bl, 1] },
          eyeR: { s: [1, bl, 1] },
          mo: { s: [1 + up * 1.2 + q.u * 0.6, 1 + up * 1.6 + q.h * 1.2 + q.u * 0.6 + max2(0, S5(t * 2.2)) * 0.3, 1] },
          tail: { p: [S5(t * 1.3) * 0.03, 0, 0], s: max2(0.02, 1 - q.d * 3) },
          ...r
        };
      });
      MUK = [[0, 0.92, 0.3], [0, 0.72, 0.12], [0.02, 0.5, -0.02], [0.08, 0.28, -0.14], [0.2, 0.13, -0.3], [0.36, 0.13, -0.46], [0.5, 0.13, -0.66], [0.56, 0.13, -0.88], [0.52, 0.12, -1.08]];
      model("mukade", { res: 88, h: 1.2, hit: 0.85 }, (m) => {
        const ir = 3551806, ir2 = 5920098, am = 16754762;
        m.bone("s4", MUK[4]).bone("s3", MUK[3], "s4").bone("s2", MUK[2], "s3").bone("s1", MUK[1], "s2").bone("s0", MUK[0], "s1").bone("s5", MUK[5], "s4").bone("s6", MUK[6], "s5").bone("s7", MUK[7], "s6").bone("s8", MUK[8], "s7").boneLR("ant", [0.06, 1.05, 0.34], "s0").boneLR("jaw", [0.07, 0.82, 0.4], "s0").boneLR("eye", [0.06, 0.94, 0.43], "s0");
        const G = [0, 0.5, 0.42, 0.34, 0.26, 0.17, 0.09, 0.04, 0], mix4 = (g) => {
          const k = g * 2, f = (a, b) => Math.round(a + (b - a) * k);
          return f(90, 255) << 16 | f(60, 168) << 8 | f(56, 74);
        };
        for (let i = 1; i < 9; i++) {
          const [x, y, z] = MUK[i], p = MUK[i - 1], n = MUK[Math.min(8, i + 1)], r = i === 8 ? 0.07 : 0.108 - i * 4e-3, dx = p[0] - n[0], dy = p[1] - n[1], dz = p[2] - n[2], L = Math.hypot(dx, dy, dz), hl = Math.hypot(dx, dz) || 1, sx = dz / hl, sz = -dx / hl;
          m.on("s" + i).k(0.012).col(ir).cap(p[0], p[1], p[2], x, y, z, 0.05).k(0).col(mix4(G[i]), G[i]).ball(x, y, z, r).k(6e-3).col(ir2).torus(x, y, z, r + 4e-3, 0.021, { rot: [Math.acos(dy / L) / D5, Math.atan2(dx, dz) / D5, 0] });
          if (i >= 4) m.k(0.01).col(ir).cone(x, y + r + 0.012, z, 0.07, 0.012, 0.034, 8e-3);
          for (const k of [1, -1]) {
            const X = sx * k, Z = sz * k;
            m.k(8e-3).col(ir2);
            if (i >= 4) m.cap(x + X * r, y, z + Z * r, x + X * (r + 0.14), y + 0.1, z + Z * (r + 0.14), 0.024, 0.02).cap(x + X * (r + 0.14), y + 0.1, z + Z * (r + 0.14), x + X * (r + 0.22), 0.012, z + Z * (r + 0.22), 0.02, 0.011);
            else m.cap(x + X * r, y, z + Z * r, x + X * (r + 0.1), y - 0.02, z + 0.09, 0.022, 0.018).cap(x + X * (r + 0.1), y - 0.02, z + 0.09, x + X * (r + 0.05), y - 0.11, z + 0.2, 0.018, 0.01);
          }
        }
        m.on("s8").k(0.01).col(ir);
        line2(m, [[0.52, 0.12, -1.1, 0.04], [0.47, 0.2, -1.22, 0.028], [0.41, 0.33, -1.24, 0.012]]);
        m.on("s0").k(0).col(13136940, 0.3).ball(0, 0.92, 0.3, 0.15).k(6e-3).col(ir).torus(0, 0.855, 0.3, 0.136, 0.02).torus(0, 0.92, 0.3, 0.152, 0.019, { rot: [0, 0, 90] }).k(0.012).cone(0, 1.085, 0.29, 0.135, 0.02, 0.05, 0.01).ball(0, 1.15, 0.29, 0.026);
        m.on("eyeL").k(0).col(16773296, 1).ell(0.062, 0.945, 0.432, 0.03, 0.046, 0.02, { mir: true });
        m.on("jawL").k(8e-3).col(ir2);
        line2(m, [[0.07, 0.8, 0.39, 0.03], [0.11, 0.71, 0.47, 0.024], [0.045, 0.65, 0.51, 0.01]], { mir: true });
        m.on("antL").k(6e-3).col(ir2);
        line2(m, [[0.06, 1.05, 0.34, 0.016], [0.16, 1.25, 0.42, 0.014], [0.24, 1.31, 0.56, 0.012]], { mir: true });
        m.k(0).col(am, 1).ball(0.25, 1.31, 0.58, 0.024, { mir: true });
      }, (t, s) => {
        const q = read2(s), up = q.c, w = (o) => S5(t * 1.5 - o), r = {}, snip = max2(now2(t, 3.3, 0.25), now2(t, 3.3, 0.25, -0.3)) * q.i;
        ["s3", "s2", "s1", "s0"].forEach((n, j) => {
          r[n] = { r: [w(j * 0.5) * 0.04 + (-0.22 * q.w + 0.34 * q.h - 0.09 * up - 0.12 * q.u + 0.28 * q.g + 0.42 * q.d) * (j < 3 ? 1 : 0.6), w(j * 0.5 + 1) * 0.06 * q.i, w(j * 0.6) * 0.07 + S5(t * 3 - j) * 0.1 * q.z] };
        });
        ["s5", "s6", "s7", "s8"].forEach((n, j) => {
          r[n] = { r: [0, S5(t * 2 - j * 0.8) * 0.12 + q.g * 0.35 + S5(q.p - j) * q.m * 0.25 - q.u * 0.1 + up * S5(t * 11 - j) * 0.06, 0] };
        });
        const bl = max2(0.06, 1 - now2(t, 4.4, 0.2) - q.sl - q.d - q.u * 0.6) * (1 + up * 0.35);
        r.s0.s = 1 + up * 0.16 + q.h * 0.08;
        return {
          root: { p: [quake2(t, 8e-3) * up, 0, -0.14 * q.w + 0.45 * q.h - 0.12 * q.u], r: [0, S5(t * 0.6) * 0.08 * q.i, 0] },
          s4: { r: [0, w(2) * 0.06, 0], p: [0, -q.d * 0.03, 0] },
          antL: { r: [S5(t * 4.1) * 0.15 - up * 0.4, 0, S5(t * 2.9) * 0.2] },
          antR: { r: [S5(t * 4.1 + 1) * 0.15 - up * 0.4, 0, -S5(t * 2.9 + 1) * 0.2] },
          jawL: { r: [0, 0, 0.05 + snip * 0.35 + up * 0.5 + q.w * 0.45 - q.h * 0.2] },
          jawR: { r: [0, 0, -0.05 - snip * 0.35 - up * 0.5 - q.w * 0.45 + q.h * 0.2] },
          eyeL: { s: [1, bl, 1] },
          eyeR: { s: [1, bl, 1] },
          ...r
        };
      });
      model("yomawari", { res: 88, h: 1.85, hit: 1.35 }, (m) => {
        const st = 3104584, st2 = 4160085, lf = 2910794, pe = 15779402, pe2 = 13208106, dk = 2759716, sd = 16752704, HC = [0, 1.42, 0.1];
        m.bone("base", [0, 0.05, 0]).bone("s1", [0, 0.1, 0], "base").bone("s2", [0.03, 0.66, -0.02], "s1").bone("neck", [0, 1.2, 0], "s2").bone("head", HC, "neck").bone("pet", HC, "head").boneLR("eye", [0.085, 1.47, 0.16], "head").bone("mo", [0, 1.325, 0.16], "head").boneLR("leaf", [0.04, 0.78, 0], "s2").boneLR("low", [0.04, 0.4, 0], "s1");
        m.on("base").k(0.03).col(4864564).ell(0, 0.05, 0, 0.2, 0.07, 0.18);
        ring3(5, (s, c, i) => m.cap(s * 0.1, 0.07, c * 0.1, s * (0.3 + i % 2 * 0.05), 0.025, c * (0.3 + i % 2 * 0.05), 0.05, 0.016), 0.3);
        m.on("s1").k(0.02).col(st);
        line2(m, [[0, 0.08, 0, 0.062], [0.05, 0.38, -0.02, 0.055], [0.03, 0.66, -0.02, 0.052]]);
        m.on("s2");
        line2(m, [[0.03, 0.66, -0.02, 0.052], [-0.02, 0.95, -0.01, 0.048], [0, 1.2, 0, 0.046]]);
        m.on("neck");
        line2(m, [[0, 1.2, 0, 0.046], [0, 1.32, 0.02, 0.05], [0, 1.4, 0.04, 0.06]]);
        m.on("leafL").k(0.015).col(st2).cap(0.04, 0.78, 0, 0.26, 0.92, 0.06, 0.03, 0.024, { mir: true }).k(0.02).col(lf).ell(0.42, 0.93, 0.1, 0.2, 0.035, 0.13, { mir: true, rot: [0, -15, -8] }).k(0.01).col(st2).cap(0.26, 0.925, 0.07, 0.58, 0.94, 0.12, 0.017, 8e-3, { mir: true });
        m.on("lowL").k(0.015).col(st2).cap(0.04, 0.4, 0, 0.2, 0.44, 0.04, 0.026, 0.02, { mir: true }).k(0.02).col(lf).ell(0.32, 0.38, 0.07, 0.15, 0.03, 0.1, { mir: true, rot: [0, -10, 28] });
        m.on("head").k(0.02).col(st2).ell(HC[0], HC[1], HC[2] - 0.07, 0.2, 0.2, 0.05).k(0.012).col(dk).cyl(HC[0], HC[1], HC[2], 0.25, 0.045, 0.03, { rot: [90, 0, 0] });
        for (let i = 0; i < 16; i++) {
          const a = i * 22.5, b = a + 11.25;
          m.on("pet").k(8e-3).col(pe, 0.1).ell(HC[0] + S5(a * D5) * 0.36, HC[1] + C5(a * D5) * 0.36, HC[2], 0.058, 0.14, 0.022, { rot: [0, 0, -a] }).col(pe2, 0.04).ell(HC[0] + S5(b * D5) * 0.33, HC[1] + C5(b * D5) * 0.33, HC[2] - 0.03, 0.055, 0.12, 0.02, { rot: [0, 0, -b] });
        }
        m.on("head").k(0);
        for (let i = 3; i < 54; i++) {
          const r = 0.031 * Math.sqrt(i), a = i * 2.39996, x = S5(a) * r, y = C5(a) * r;
          if (r > 0.225 || (A3(x) - 0.085) ** 2 + (y - 0.05) ** 2 < 36e-4 || x * x + (y + 0.095) ** 2 < 4e-3) continue;
          m.col(i % 5 === 0 ? sd : 5913130, i % 5 === 0 ? 0.85 : 0).ball(HC[0] + x, HC[1] + y, HC[2] + 0.046, 0.017);
        }
        m.on("eyeL").k(0).col(16773824, 1).ell(0.085, HC[1] + 0.05, HC[2] + 0.052, 0.034, 0.046, 0.02, { mir: true });
        m.on("mo").k(4e-3).col(sd, 0.9).cap(-0.05, HC[1] - 0.085, HC[2] + 0.052, 0, HC[1] - 0.105, HC[2] + 0.052, 0.0125).cap(0, HC[1] - 0.105, HC[2] + 0.052, 0.05, HC[1] - 0.085, HC[2] + 0.052, 0.0125);
      }, (t, s) => {
        const q = read2(s), a = S5(t * 0.9), b = S5(t * 0.9 - 0.8), up = q.c, look = hold2(t, 11, 3.2, 4) * q.i, droop = (1 - look) * q.i, wk = S5(q.p) * q.m, close = max2(q.g, q.sl * 0.8, q.d * 0.6);
        const bl = max2(0.06, 1 - now2(t, 5.2, 0.25) - q.sl - q.d - q.u * 0.6 - droop * 0.25) * (1 + up * 0.4), ps = max2(0.3, 1 + up * 0.22 - close * 0.55 + S5(t * 1.8) * 0.015);
        const leaf2 = (k) => ({ r: [-up * 0.9 - q.w * 0.5 + q.h * 0.7 - q.g * 0.8 - look * 0.2, -k * (q.g * 0.9 + q.h * 0.3), k * (a * 0.06 + up * 0.5 - droop * 0.25 + q.u * 0.4 - q.d * 0.8 + wk * 0.1)] });
        return {
          root: { p: [quake2(t, 7e-3) * up + wk * 0.02, q.j * 0.08 + A3(wk) * 0.03, -0.1 * q.w + 0.4 * q.h - 0.1 * q.u], r: [0, S5(t * 0.4) * 0.1 * q.i, 0] },
          s1: { r: [a * 0.025 - 0.2 * q.w + 0.3 * q.h - 0.12 * q.u + q.d * 0.4, 0, b * 0.03 + S5(t * 2.6) * 0.07 * q.z + q.d * 0.3 + wk * 0.05] },
          s2: { r: [b * 0.03 - 0.3 * q.w + 0.5 * q.h - 0.16 * q.u + q.g * 0.2 + q.d * 0.6 + droop * 0.06, 0, S5(t * 0.9 - 1.6) * 0.04 + S5(t * 2.6 - 0.7) * 0.1 * q.z + q.d * 0.3] },
          neck: { r: [droop * 0.2 - look * 0.3 - up * 0.45 - q.w * 0.35 + q.h * 0.7 + q.g * 0.5 + q.z * 0.3 + q.d * 0.5, S5(t * 0.5) * 0.2 * q.i, S5(t * 0.7) * 0.06] },
          head: { r: [droop * 0.1 - up * 0.1, 0, S5(t * 0.6) * 0.05], s: 1 + up * 0.1 },
          pet: { r: [0, 0, up * t * 2.5 + S5(t * 0.8) * 0.04], s: [ps, ps, 1] },
          eyeL: { s: [1, bl, 1] },
          eyeR: { s: [1, bl, 1] },
          mo: { s: [1 + up * 0.3, 1 + up * 1.5 + q.h * 1.5 + q.u, 1] },
          leafL: leaf2(1),
          leafR: leaf2(-1),
          lowL: { r: [0, 0, S5(t * 0.9 + 1) * 0.06 - droop * 0.1] },
          lowR: { r: [0, 0, -S5(t * 0.9 + 1) * 0.06 + droop * 0.1] }
        };
      });
    }
  });

  // js/models/people.js
  var people_exports = {};
  __export(people_exports, {
    def: () => def2
  });
  var SK, SK2, SK3, def2, bag, stick;
  var init_people = __esm({
    "js/models/people.js"() {
      init_sdf();
      init_rig();
      init_human();
      SK = 15910812;
      SK2 = 14262385;
      SK3 = 12089936;
      def2 = (id, o, res = 46) => model(id, { res, h: 1.1 }, (m) => human(m, o), (t, s) => humanAnim(t, s, { hold: !!o.item }));
      bag = (c) => (m) => m.on("torso").k(0.02).col(c).box(0, 0.5, -0.16, 0.1, 0.12, 0.05, 0.03).k(0).col(16767370, 0.8).ball(0.12, 0.4, -0.13, 0.035).on("hand");
      stick = (c, h = 0.9) => (m) => m.on("hand").k(0).col(c).cap(-0.23, 0.04, 0.1, -0.23, h, 0.06, 0.02, 0.024);
      def2("hero_a", { skin: SK, hair: 3811882, hairStyle: "messy", top: 14239791, sleeve: 16774108, bottom: 2832988, shoes: 15905857, cheek: 15047292, scarf: 15905857, hat: "band", hatCol: 2832988, belt: 5913128, item: bag(4161414) });
      def2("hero_b", { skin: SK, hair: 8014378, hairStyle: "pony", top: 3112326, sleeve: 16774108, robe: 2379870, bottom: 2379870, shoes: 14239791, cheek: 15769740, scarf: 14239791, hat: "band", hatCol: 15905857, item: bag(14239791) });
      def2("ritsu", { skin: 16176048, hair: 6057882, hairStyle: "short", top: 3817322, sleeve: 15330548, bottom: 4869978, shoes: 2763834, cheek: 15247504, scarf: 9425080 });
      def2("sensei", { skin: 15516828, hair: 15328994, hairStyle: "bun", top: 5933658, robe: 16052710, sleeve: 16052710, apron: 8040570, closed: true, cheek: 15047292, item: stick(8081968) });
      def2("gen", { skin: SK2, hair: 14276304, top: 3362938, bottom: 2767440, beard: 15131612, beardStyle: "long", hat: "cap", hatCol: 2373199, w: 1.1, brow: 14276304 });
      def2("ane", { skin: SK, hair: 6057882, hairStyle: "long", top: 15315128, robe: 13138058, cheek: 15769740, apron: 16774114 });
      def2("h_okami", { skin: SK, hair: 2761264, hairStyle: "bun", top: 14239791, robe: 12073510, sleeve: 16774108, apron: 16774888, cheek: 15769740, scarf: 16774888 });
      def2("oldman2", { skin: SK2, hair: 14276304, hairStyle: "bald", top: 9075290, robe: 7234120, beard: 15131612, beardStyle: "long", closed: true, hunch: true });
      def2("boy2", { skin: SK2, hair: 2761504, hairStyle: "short", top: 5216902, bottom: 8018490, hat: "cap", hatCol: 14723386, w: 0.85 });
      def2("mushi", { skin: SK, hair: 3811874, hairStyle: "short", top: 15920344, bottom: 5933626, hat: "straw", hatCol: 15123050, cheek: 15047292, w: 0.88, item: (m) => m.on("hand").k(0).col(11569754).cap(-0.23, 0.1, 0.1, -0.24, 1, 0.1, 0.016).col(15660272).torus(-0.24, 1.12, 0.1, 0.1, 0.014, { rot: [90, 0, 0] }).k(0.01).ell(-0.24, 1.1, 0.05, 0.085, 0.085, 0.06, { shell: 6e-3 }) });
      def2("tanpan", { skin: SK2, hair: 2761504, hairStyle: "messy", top: 15911242, bottom: 4156612, shoes: 14239791, w: 0.86, cheek: 15047292 });
      def2("ojou", { skin: 16309440, hair: 14200928, hairStyle: "braid", top: 16180976, robe: 10141818, cheek: 16036008, hat: "straw", hatCol: 16181968, w: 0.88 });
      def2("yama", { skin: SK3, hair: 4862498, hairStyle: "messy", top: 10115642, bottom: 4868666, beard: 4862498, w: 1.22, belly: true, hat: "cap", hatCol: 5925434, item: stick(8081968, 1) });
      def2("shoutou", { skin: 15126456, hair: 2301998, top: 2828344, robe: 2301998, sleeve: 2828344, hat: "hood", hatCol: 2828344, belt: 9080768, scarf: 6975400 });
      def2("itoha", { skin: 16309440, hair: 4864618, hairStyle: "long", top: 16051960, robe: 12099800, sleeve: 14207212, cheek: 16036024, belt: 14723386, scarf: 15909978, item: (m) => m.on("hand").k(0).col(14723386).cap(-0.23, 0.28, 0.12, -0.23, 0.78, 0.1, 0.014).col(16774892).ell(-0.23, 0.54, 0.11, 0.05, 0.1, 0.05) });
      def2("nagi", { skin: SK3, hair: 2771578, hairStyle: "pony", top: 16054524, robe: 3111108, sleeve: 3111108, bottom: 2379886, shoes: 15255672, cheek: 14256760, belt: 15911242, hat: "band", hatCol: 16777215, item: (m) => m.on("hand").k(0).col(9067064).cap(-0.23, 0.1, 0.1, -0.24, 1.12, 0.08, 0.018).col(8376544, 0.4).ell(-0.24, 1.18, 0.08, 0.07, 0.1, 0.05).col(16777215).torus(-0.24, 1.06, 0.08, 0.05, 0.014) });
      def2("gou", { skin: SK3, hair: 15909930, hairStyle: "messy", top: 3817290, sleeve: 15909930, bottom: 2763828, shoes: 14239791, belt: 15909930, w: 1.24, beard: 14262810, brow: 12092938, hat: "band", hatCol: 14239791, item: (m) => m.on("hand").k(0).col(6975354).cap(-0.23, 0.3, 0.1, -0.23, 0.8, 0.1, 0.022).k(0.01).col(10134704).box(-0.23, 0.88, 0.1, 0.12, 0.07, 0.07, 0.02).col(16769658, 0.7).ball(-0.23, 0.97, 0.1, 0.035) });
      def2("yomogi", { skin: SK, hair: 4880954, hairStyle: "braid", top: 16052444, robe: 6987850, sleeve: 14215352, apron: 16052444, cheek: 15769740, hat: "straw", hatCol: 14729328, scarf: 14184586, item: (m) => m.on("hand").k(0.01).col(11569754).cyl(-0.24, 0.34, 0.12, 0.1, 0.07, 0.02).torus(-0.24, 0.46, 0.12, 0.09, 0.012, { rot: [90, 0, 0] }).k(0).col(9067184).ball(-0.28, 0.43, 0.13, 0.035).col(15233162).ball(-0.2, 0.43, 0.15, 0.035) });
      def2("yoi", { skin: 15324878, hair: 14210276, hairStyle: "long", top: 4865898, robe: 3090504, sleeve: 6049679, closed: true, cheek: 13146800, belt: 13152488, hat: "hood", hatCol: 3813976, item: (m) => m.on("hand").k(0).col(9075376).cap(-0.23, 0.1, 0.1, -0.24, 1.1, 0.08, 0.016).col(12099839, 0.8).ball(-0.24, 1.18, 0.08, 0.06) });
      def2("kurogane", { skin: SK2, hair: 5923952, hairStyle: "short", top: 8030356, sleeve: 4871262, bottom: 3818058, apron: 5917244, beard: 5923952, w: 1.26, brow: 3818058, belt: 12109004, item: (m) => m.on("hand").k(0).col(8018490).cap(-0.23, 0.2, 0.1, -0.23, 0.86, 0.1, 0.022).k(0.01).col(9082528).box(-0.23, 0.94, 0.1, 0.08, 0.07, 0.15, 0.02) });
      def2("miyuki", { skin: 16443098, hair: 15266040, hairStyle: "long", top: 16055036, robe: 10143968, sleeve: 14741752, closed: true, cheek: 15773880, scarf: 5935296, item: (m) => m.on("hand").k(0).col(14216436).cap(-0.23, 0.2, 0.1, -0.23, 0.9, 0.1, 0.014).col(15268095, 0.5).ell(-0.23, 0.96, 0.1, 0.07, 0.07, 0.02) });
      def2("homura", { skin: SK3, hair: 12070938, hairStyle: "messy", top: 2761776, robe: 8003370, sleeve: 2761776, bottom: 2761776, belt: 15245370, scarf: 4870336, w: 1.14, brow: 8003354, item: stick(4870336, 1.1) });
      def2("yanagi", { skin: 15785160, hair: 2762808, hairStyle: "bob", top: 3814744, robe: 2301998, sleeve: 3814744, belt: 13159664, scarf: 10133728, cheek: 14196904, glasses: true });
      def2("tokiwa", { skin: 15126456, hair: 12106956, hairStyle: "short", top: 2828344, robe: 1841704, sleeve: 1841704, closed: true, w: 1.12, beard: 12106956, beardStyle: "mus", brow: 9080736, belt: 14205040, scarf: 3817336, item: (m) => m.on("hand").k(0).col(1841704).cap(-0.23, 0.04, 0.1, -0.23, 1.02, 0.08, 0.02).col(10134783, 0.5).ball(-0.23, 1.09, 0.08, 0.05) });
      def2("nadeshiko", { skin: SK, hair: 14187162, hairStyle: "bun", top: 16311532, robe: 13126250, sleeve: 16311532, closed: true, cheek: 16033960, belt: 15911242 });
      def2("iwao", { skin: SK3, hair: 5917242, hairStyle: "bald", beard: 14736592, beardStyle: "long", top: 9075290, robe: 6969924, w: 1.3, brow: 14736592, belt: 3813162, item: stick(5916210, 1.1) });
      def2("tsukuyo", { skin: 15917288, hair: 4864634, hairStyle: "long", top: 5917338, robe: 3484776, sleeve: 9075408, closed: true, cheek: 14196928, hat: "crown", hatCol: 15259808 });
      def2("ryuuji", { skin: SK2, hair: 2046554, hairStyle: "pony", top: 2379914, robe: 1848672, sleeve: 4163272, belt: 15255658, scarf: 4896936, w: 1.08, brow: 2042426, item: stick(3112842, 1.14) });
      def2("tsuri", { skin: SK2, hair: 3813162, top: 12099680, bottom: 4872778, hat: "straw", hatCol: 14200928, beard: 3813162, w: 1.08, item: (m) => m.on("hand").k(0).col(10123850).cap(-0.23, 0.2, 0.1, -0.3, 1.4, 0.3, 0.014, 6e-3) });
      def2("oyogi", { skin: SK3, hair: 2761504, hairStyle: "short", top: SK3, sleeve: SK3, bottom: 3111108, shoes: SK3, hat: "band", hatCol: 15911242 });
      def2("oyogi2", { skin: SK2, hair: 6961706, hairStyle: "pony", top: 15229050, sleeve: SK2, bottom: 15229050, shoes: SK2, cheek: 15769740 });
      def2("kagaku", { skin: 15783096, hair: 4864570, hairStyle: "messy", top: 16054008, robe: 16054008, sleeve: 16054008, bottom: 4870240, glasses: true });
      def2("shinshi", { skin: SK, hair: 14276304, hairStyle: "short", top: 4867160, robe: 3485770, beard: 14276304, beardStyle: "mus", belt: 14200912, hat: "sailor", hatCol: 3485770, hatBand: 14200912, item: stick(3811874, 0.8) });
      def2("fujin", { skin: 16309440, hair: 9062970, hairStyle: "bun", top: 15253712, robe: 9067162, sleeve: 15253712, closed: true, cheek: 15769760, scarf: 16050416 });
      def2("kenkyaku", { skin: SK2, hair: 2301998, hairStyle: "pony", top: 15262936, bottom: 2832988, belt: 2832988, item: (m) => m.on("hand").k(0).col(13150312).cap(-0.23, 0.2, 0.1, -0.24, 1.16, 0.24, 0.02, 0.014) });
      def2("gakusei", { skin: SK, hair: 3090995, hairStyle: "bob", top: 3096426, bottom: 3096426, sleeve: 15790314, glasses: true, w: 0.92, cheek: 15769740, scarf: 14239791 });
      def2("miko", { skin: 16309440, hair: 2301998, hairStyle: "long", top: 16447732, robe: 13121578, sleeve: 16447732, closed: true, cheek: 15771808 });
      def2("jitensya", { skin: SK2, hair: 4862498, hairStyle: "short", top: 5224554, sleeve: 16052448, bottom: 2301998, hat: "helmet", hatCol: 15911242, shoes: 16052448 });
      def2("yukinko", { skin: 16441552, hair: 9067066, hairStyle: "bob", top: 14239791, robe: 12073546, hat: "hood", hatCol: 16052458, cheek: 15764106, scarf: 16052458, w: 0.9 });
      def2("ryuutsukai", { skin: SK2, hair: 3103370, hairStyle: "messy", top: 2767466, robe: 2371674, belt: 4896936, scarf: 4896936, item: stick(3112842, 1) });
    }
  });

  // js/models/props2.js
  var props2_exports = {};
  var FIRE4, FIRE22, WARM2, WD, WD2, WD3, IW, IW2, IW3, IR, IR2, BR, STN, STN2, STN3, LEAF, SALT, D6, flame, line3, arc, inside, post, RU, RU2, RU3, legs;
  var init_props2 = __esm({
    "js/models/props2.js"() {
      init_sdf();
      init_props1();
      FIRE4 = 16757575;
      FIRE22 = 16769162;
      WARM2 = 16764787;
      WD = 13601874;
      WD2 = 11037248;
      WD3 = 15513724;
      IW = 11895386;
      IW2 = 9396803;
      IW3 = 14067320;
      IR = 7434102;
      IR2 = 9868186;
      BR = 13672528;
      STN = 10263196;
      STN2 = 12236466;
      STN3 = 8355204;
      LEAF = 6074487;
      SALT = 16183542;
      D6 = 57.29578;
      flame = (m, x, y, z, s) => m.k(0.03 * s).col(16742965, 0.9).ell(x, y + 0.05 * s, z, 0.15 * s, 0.1 * s, 0.15 * s).col(FIRE4, 1).cone(x, y + 0.2 * s, z, 0.12 * s, 0.01, 0.18 * s, 0.015).cone(x - 0.08 * s, y + 0.13 * s, z + 0.04 * s, 0.07 * s, 0.01, 0.12 * s, 0.012, { rot: [0, 0, 14] }).cone(x + 0.08 * s, y + 0.14 * s, z + 0.02 * s, 0.065 * s, 0.01, 0.12 * s, 0.012, { rot: [0, 0, -14] }).k(0).col(FIRE22, 1).cone(x, y + 0.13 * s, z + 0.08 * s, 0.06 * s, 8e-3, 0.11 * s, 0.01);
      line3 = (m, pts, r0, r1 = r0, o) => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const n = pts.length - 1;
          m.cap(...pts[i], ...pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, o);
        }
        return m;
      };
      arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
      inside = (m, f, e = 0.014) => {
        const n = m.prims.length;
        f();
        for (const q of m.prims.slice(n)) {
          const c = { ...q, op: 2 };
          if (q.t === 2) {
            c.r1 += e;
            c.r2 += e;
          } else if (q.t === 6) c.bb += e;
          else {
            c.a += e;
            if (c.bb !== void 0) c.bb += e;
            if (c.cc !== void 0) c.cc += e;
          }
          m.prims.push(c);
        }
        return m;
      };
      post = (m, x, z, h, a = 0) => m.col(WD).cap(x, 0, z, x + a, h, z, 0.068, 0.06).col(16175002).ell(x + a, h + 0.03, z, 0.062, 0.045, 0.062);
      prop("fence", 22, (m) => {
        post(m, -0.25, 0, 0.5, 0.015);
        post(m, 0.25, 0, 0.46, -0.02);
        m.col(WD3).box(0, 0.37, 0.055, 0.51, 0.055, 0.034, 0.02, { rot: [0, 0, 2] }).col(14525032).box(0, 0.18, 0.055, 0.51, 0.052, 0.034, 0.02, { rot: [0, 0, -1.5] });
      });
      prop("fence_v", 22, (m) => {
        post(m, 0, -0.25, 0.5, 0.015);
        post(m, 0, 0.25, 0.46, -0.015);
        m.col(WD3).box(0.055, 0.37, 0, 0.034, 0.055, 0.51, 0.02).col(14525032).box(0.055, 0.18, 0, 0.034, 0.052, 0.51, 0.02);
      });
      prop("well", 26, (m) => {
        m.k(0).col(STN).cyl(0, 0.19, 0, 0.4, 0.2, 0.03);
        for (let i = 0; i < 11; i++) {
          const q = i * 0.571;
          m.col([13683394, STN3, 11446952][i % 3]).ell(Math.sin(q) * 0.38, 0.13 + i % 2 * 0.13, Math.cos(q) * 0.38, 0.1, 0.068, 0.1);
        }
        m.col(13683394).torus(0, 0.385, 0, 0.345, 0.064).col(1721448, 0.05).cyl(0, 0.4, 0, 0.3, 0.02, 5e-3).col(10478847, 0.5).ell(-0.08, 0.425, 0.1, 0.12, 0.012, 0.036);
        m.col(WD).cap(-0.38, 0.3, 0, -0.37, 1.04, 0, 0.052).cap(0.38, 0.3, 0, 0.37, 1.04, 0, 0.052).col(WD3).cap(-0.36, 0.84, 0, 0.36, 0.84, 0, 0.044).col(16773324).cap(0.06, 0.84, 0, 0.06, 0.62, 0, 0.024).col(WD3).cone(0.06, 0.54, 0, 0.07, 0.1, 0.08, 0.01);
        m.col(14702650).box(0, 1.11, 0.15, 0.48, 0.042, 0.22, 0.02, { rot: [36, 0, 0] }).col(12863022).box(0, 1.11, -0.15, 0.48, 0.042, 0.22, 0.02, { rot: [-36, 0, 0] }).col(16094058).cap(-0.49, 1.25, 0, 0.49, 1.23, 0, 0.052);
        m.col(12863022).box(0, 1.1, 0.172, 0.485, 0.02, 0.03, 8e-3, { rot: [36, 0, 0] });
      });
      prop("barrel", 23, (m) => {
        m.k(0).col(WD).cone(0, 0.16, 0, 0.23, 0.29, 0.17, 0.02).cone(0, 0.48, 0, 0.29, 0.24, 0.16, 0.02).col(11315630).torus(0, 0.12, 0, 0.25, 0.028).torus(0, 0.5, 0, 0.268, 0.028).col(16175002).cyl(0, 0.64, 0, 0.2, 0.014, 5e-3).col(WD2).cap(-0.17, 0.655, 0.02, 0.17, 0.655, 0.02, 0.018).col(4889268).cyl(0.09, 0.665, 0.1, 0.042, 0.022, 0.01);
      });
      prop("crate", 22, (m) => {
        const r = { rot: [0, 9, 0] }, c = Math.cos(9 / D6), s = Math.sin(9 / D6);
        m.k(0).col(WD3).box(0, 0.28, 0, 0.28, 0.28, 0.28, 0.015, r);
        m.col(WD);
        for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const x = a * 0.265, z = b * 0.265;
          m.box(x * c + z * s, 0.29, -x * s + z * c, 0.05, 0.3, 0.05, 0.012, r);
        }
        for (const y of [0.05, 0.53]) for (const q of [1, -1]) m.box(q * 0.275 * s, y, q * 0.275 * c, 0.29, 0.05, 0.034, 0.01, r).box(q * 0.275 * c, y, -q * 0.275 * s, 0.034, 0.05, 0.29, 0.01, r);
        m.box(0.285 * s, 0.29, 0.285 * c, 0.036, 0.32, 0.028, 0.01, { rot: [0, 9, 42] }).col(16175002).box(0, 0.57, 0, 0.22, 0.016, 0.22, 5e-3, r).col(15757402).box(0.1, 0.585, 0.14, 0.08, 0.016, 0.09, 8e-3, { rot: [0, 24, 0] });
      });
      prop("sack", 25, (m) => {
        m.k(0.03).col(14264422).ell(-0.12, 0.2, -0.03, 0.24, 0.22, 0.21).cone(-0.12, 0.36, -0.03, 0.19, 0.155, 0.08, 0.02).col(15913626).torus(-0.12, 0.43, -0.03, 0.15, 0.038).k(0).col(16765024).ell(-0.12, 0.435, -0.03, 0.125, 0.06, 0.115).col(12616778).box(-0.13, 0.2, 0.17, 0.085, 0.06, 0.025, 0.01, { rot: [0, 0, 6] });
        m.k(0.03).col(15121792).ell(0.2, 0.13, 0.15, 0.21, 0.14, 0.15, { rot: [0, 20, -8] }).ell(0.39, 0.14, 0.08, 0.06, 0.06, 0.06).k(0).col(11037248).torus(0.35, 0.135, 0.095, 0.045, 0.02, { rot: [0, 20, 80] });
      });
      prop("cart", 30, (m) => {
        m.k(0).col(WD).box(0, 0.36, 0, 0.42, 0.04, 0.3, 0.015).col(WD3).box(0, 0.47, 0.29, 0.43, 0.075, 0.034, 0.015).box(0, 0.47, -0.29, 0.43, 0.075, 0.034, 0.015).box(-0.42, 0.47, 0, 0.034, 0.075, 0.3, 0.015).col(WD).cap(0.38, 0.37, 0.22, 0.84, 0.3, 0.22, 0.042, 0.036).cap(0.38, 0.37, -0.22, 0.84, 0.3, -0.22, 0.042, 0.036).cap(0.82, 0.3, -0.24, 0.82, 0.3, 0.24, 0.034);
        for (const z of [0.38, -0.38]) {
          m.col(WD).torus(-0.06, 0.27, z, 0.225, 0.045, { rot: [90, 0, 0] }).col(WD3);
          for (const a of [20, 80, 140]) m.cap(-0.06 + Math.cos(a / D6) * 0.2, 0.27 + Math.sin(a / D6) * 0.2, z, -0.06 - Math.cos(a / D6) * 0.2, 0.27 - Math.sin(a / D6) * 0.2, z, 0.028);
          m.col(IR2).ball(-0.06, 0.27, z, 0.06);
        }
        m.k(0.03).col(15253636).ell(-0.18, 0.54, 0.04, 0.2, 0.15, 0.21).ell(0.14, 0.52, -0.06, 0.19, 0.13, 0.19).k(0).col(15762490).ball(0.22, 0.63, 0.12, 0.065).ball(0.09, 0.62, 0.18, 0.06).col(16765024).ball(0.3, 0.6, 0.02, 0.06);
      });
      prop("boat", 33, (m) => {
        m.k(0).col(4889268).ell(0, 0.32, 0, 0.42, 0.34, 0.84).col(WD).ell(0, 0.44, 0, 0.34, 0.33, 0.76, { sub: true }).box(0, 0.86, 0, 1, 0.42, 1.2, 0.01, { sub: true });
        inside(m, () => {
          for (const z of [0.34, -0.24]) m.col(16175002).box(0, 0.335, z, 0.36, 0.034, 0.095, 0.01);
          m.col(16048046).torus(0.06, 0.19, 0.04, 0.12, 0.045).col(16175002).cap(-0.26, 0.46, -0.46, 0.3, 0.5, 0.42, 0.036);
        });
        m.col(16510155).torus(0, 0.44, 0, 0.385, 0.042, { sc: [1, 1, 2.08] }).col(16175002).ell(0.35, 0.52, 0.52, 0.09, 0.034, 0.16, { rot: [0, 30, 0] }).col(15762490).ball(-0.12, 0.47, 0.68, 0.075);
      });
      prop("wreck", 51, (m) => {
        m.k(0).col(WD).ell(0.18, 0.34, -0.06, 1.3, 0.66, 0.62, { rot: [14, 0, 5] }).col(9920570).ell(0.14, 0.5, -0.02, 1.16, 0.62, 0.5, { rot: [14, 0, 5], sub: true }).box(0.1, 1.18, 0.1, 2, 0.5, 1.6, 0.01, { rot: [14, 0, 5], sub: true }).box(-1.05, 0.7, 0.62, 0.62, 0.52, 0.6, 0.01, { rot: [0, 12, 12], sub: true });
        inside(m, () => {
          m.col(16175002);
          for (let i = 0; i < 5; i++) {
            const x = -0.98 + i * 0.27;
            line3(m, arc(5, (f) => {
              const q = -1.25 + f * 2.35;
              return [x + 0.02 * i, 0.72 - Math.cos(q) * 0.56, -0.05 - Math.sin(q) * 0.56];
            }), 0.07, 0.06);
          }
          m.col(13208148).box(0.62, 0.4, -0.02, 0.42, 0.04, 0.34, 0.015, { rot: [12, 0, 5] }).col(9066040);
          for (const z of [-0.18, -0.02, 0.14]) m.box(0.62, 0.435 - z * 0.2, z, 0.42, 0.012, 0.016, 4e-3, { rot: [12, 0, 5] });
          m.col(5933256).box(0.72, 0.5, 0.06, 0.11, 0.08, 0.1, 0.02, { rot: [12, 20, 5] });
        });
        m.col(16175002).cap(1.36, 0.72, -0.02, 1.52, 1.02, -0.06, 0.07, 0.045).col(16765024, 0.25).ball(1.53, 1.08, -0.06, 0.07).col(WD3).cap(0.12, 0.3, -0.1, -0.24, 1.78, -0.3, 0.07, 0.05).cap(-0.66, 1.3, -0.28, 0.4, 1.6, -0.24, 0.044).col(16774362).k(0.02).box(-0.36, 1.04, -0.16, 0.24, 0.3, 0.04, 0.035, { rot: [18, 4, 14] }).box(0.1, 1.24, -0.14, 0.19, 0.22, 0.04, 0.035, { rot: [18, 4, 16] }).k(0).col(14702650).box(-0.18, 1.86, -0.31, 0.14, 0.055, 0.035, 0.015, { rot: [0, 0, 14] });
        m.k(0.04).col(14864288).ell(-0.75, 0.02, 0.35, 0.55, 0.09, 0.3).ell(0.55, 0.02, 0.52, 0.6, 0.08, 0.22).k(0).col(7651456).cap(0.95, 0.04, 0.6, 1, 0.34, 0.58, 0.04, 0.02).cap(1.04, 0.04, 0.62, 1.18, 0.28, 0.62, 0.04, 0.02).cap(-1.2, 0.04, 0.4, -1.28, 0.3, 0.42, 0.04, 0.02).col(WD3).box(-0.55, 0.06, 0.66, 0.3, 0.035, 0.07, 0.012, { rot: [0, 18, 4] });
      });
      prop("anchor", 32, (m) => {
        m.k(0).col(11315630).cap(0.1, 0.1, 0.02, -0.08, 0.88, -0.06, 0.07, 0.058).torus(-0.1, 0.99, -0.07, 0.085, 0.034, { rot: [80, 0, 0] }).col(WD).cap(-0.34, 0.66, 0.1, 0.26, 0.78, -0.2, 0.055);
        m.col(11315630).k(0.02);
        line3(m, arc(6, (f) => {
          const a = -1.15 + f * 2.3;
          return [0.02 + Math.sin(a) * 0.42, 0.52 - Math.cos(a) * 0.42, 0.02];
        }), 0.062, 0.062).cone(-0.41, 0.44, 0.02, 0.1, 0.012, 0.11, 0.01, { rot: [0, 0, 20] }).cone(0.44, 0.44, 0.02, 0.1, 0.012, 0.11, 0.01, { rot: [0, 0, -20] }).k(0).col(13137484).ell(0.2, 0.16, 0.06, 0.1, 0.05, 0.05).ell(-0.02, 0.5, 0.03, 0.05, 0.09, 0.05);
        line3(m.col(16048046), arc(7, (f) => [-0.1 + Math.sin(f * 7) * 0.2 - f * 0.15, 0.94 * (1 - f) * (1 - f) + 0.04, 0.04 + f * 0.32]), 0.036);
      });
      prop("net", 29, (m) => {
        m.k(0.05).col(11567950).ell(0.02, 0.1, 0.02, 0.46, 0.2, 0.36).ell(-0.13, 0.26, -0.05, 0.27, 0.2, 0.23).ell(0.18, 0.2, 0.04, 0.22, 0.17, 0.22).k(0);
        const top2 = (x, z) => {
          const e = (cx, cy, cz, a, b, c) => {
            const q = 1 - ((x - cx) / a) ** 2 - ((z - cz) / c) ** 2;
            return q > 0 ? cy + b * Math.sqrt(q) : 0;
          };
          return Math.max(e(0.02, 0.1, 0.02, 0.46, 0.2, 0.36), e(-0.13, 0.26, -0.05, 0.27, 0.2, 0.23), e(0.18, 0.2, 0.04, 0.22, 0.17, 0.22), 0.02) + 0.012;
        };
        m.col(16179888);
        for (const s of [1, -1]) for (let i = -2; i <= 2; i++) {
          let p = null;
          for (let j = 0; j <= 9; j++) {
            const u = -0.44 + j * 0.098, x = u + i * 0.1, z = s * (u * 0.72 - i * 0.13) + 0.02, q = ((x - 0.02) / 0.46) ** 2 + ((z - 0.02) / 0.36) ** 2, P5 = q < 0.98 ? [x, top2(x, z), z] : null;
            if (P5 && p) m.cap(...p, ...P5, 0.021);
            p = P5;
          }
        }
        for (const [x, y, z, c] of [[-0.38, 0.15, 0.2, 15762490], [0.04, 0.15, 0.37, 6276292], [0.38, 0.15, 0.18, 15762490], [0.22, 0.41, 0, 6276292], [-0.2, 0.48, 0.02, 15762490]]) m.col(c, 0.06).ball(x, y, z, 0.09);
      });
      prop("laundry", 42, (m) => {
        m.k(0).col(WD).cap(-0.66, 0, 0, -0.64, 1.12, 0, 0.05, 0.042).cap(0.66, 0, 0, 0.63, 1.1, 0, 0.05, 0.042).cap(-0.78, 0.99, 0, -0.52, 1.1, 0, 0.032).cap(0.52, 1.09, 0, 0.77, 0.98, 0, 0.032).col(16773324);
        line3(m, arc(6, (f) => [-0.64 + f * 1.28, 1.06 - Math.sin(f * 3.14) * 0.07, 0]), 0.024);
        m.k(0.01);
        for (const [x, y, w, h, c, r] of [[-0.42, 0.77, 0.14, 0.25, 16446696, 3], [-0.12, 0.71, 0.125, 0.27, 6266080, -4], [0.17, 0.75, 0.135, 0.23, 15757402, 3], [0.44, 0.82, 0.1, 0.17, 16766576, -5]]) m.col(c).box(x, y, 0.02, w, h, 0.03, 0.025, { rot: [r * 1.6, r, r * 0.5] });
        m.k(0).col(6266080).box(-0.42, 0.66, 0.055, 0.13, 0.03, 0.02, 0.01).col(WD3).cone(0.46, 0.1, 0.18, 0.14, 0.18, 0.1, 0.02).col(16446696).ell(0.46, 0.2, 0.18, 0.14, 0.065, 0.14);
      }, (t) => ({ root: { r: [Math.sin(t * 1.3) * 0.012, 0, 0] } }));
      prop("windchime", 38, (m) => {
        m.k(0).col(WD).cap(-0.32, 0, 0, -0.27, 1.28, 0, 0.055, 0.044).cap(-0.38, 1.2, 0, 0.44, 1.25, 0, 0.042, 0.032).cap(-0.27, 0.95, 0, -0.04, 1.2, 0, 0.032).col(STN2).ell(-0.32, 0.03, 0, 0.14, 0.08, 0.13);
        for (const [x, y, c, p] of [[-0.09, 0.98, 7330028, 15757402], [0.13, 0.92, 16289960, 16773312], [0.35, 1, 10282138, 8366324]]) m.col(16773324).cap(x, 1.22, 0, x, y, 0, 0.02).col(c, 0.4).ell(x, y, 0, 0.095, 0.09, 0.095).col(c, 0.25).cyl(x, y - 0.06, 0, 0.092, 0.024, 0.01).col(16773324).cap(x, y - 0.07, 0, x, y - 0.2, 0, 0.018).col(p).box(x, y - 0.29, 0, 0.05, 0.1, 0.02, 8e-3, { rot: [0, 14, 4] });
      }, (t) => ({ root: { r: [0, 0, Math.sin(t * 1.7) * 0.012] } }));
      prop("haystack", 27, (m) => {
        m.k(0.06).col(14723144).ell(0, 0.16, 0, 0.5, 0.3, 0.44).col(15514718).ell(-0.02, 0.4, -0.02, 0.37, 0.34, 0.34).col(16307844).ell(-0.03, 0.68, -0.03, 0.17, 0.17, 0.16).k(0);
        for (const [a, y0, r0, y1, r1, c] of [[-60, 0.62, 0.3, 0.2, 0.5, 16307844], [-20, 0.66, 0.27, 0.28, 0.44, 13209144], [15, 0.6, 0.31, 0.12, 0.47, 16307844], [50, 0.64, 0.28, 0.24, 0.48, 13209144], [85, 0.5, 0.36, 0.1, 0.52, 16307844], [-100, 0.5, 0.36, 0.14, 0.52, 13209144], [-40, 0.32, 0.41, 0.06, 0.48, 13209144], [34, 0.34, 0.4, 0.05, 0.49, 16307844]]) {
          const q = a / D6, S7 = Math.sin(q), C8 = Math.cos(q) * 0.9;
          m.col(c).cap(S7 * r0, y0, C8 * r0, S7 * r1, y1, C8 * r1, 0.034, 0.024);
        }
        m.col(WD).cap(0.52, 0.03, 0.3, 0.27, 0.98, 0.12, 0.036).col(11315630).cap(0.2, 0.97, 0.13, 0.32, 1, 0.1, 0.03).cap(0.2, 0.97, 0.13, 0.16, 1.17, 0.08, 0.024).cap(0.26, 0.99, 0.11, 0.22, 1.2, 0.06, 0.024).cap(0.32, 1, 0.1, 0.3, 1.2, 0.05, 0.024);
      });
      prop("signboard", 33, (m, v) => {
        m.k(0).col(WD2).cap(-0.36, 0, 0, -0.35, 0.98, 0, 0.042, 0.036).cap(0.36, 0, 0, 0.35, 0.95, 0, 0.042, 0.036).col(WD).box(0, 0.56, 0, 0.42, 0.27, 0.035, 0.02, { rot: [-5, 0, 1.5] }).col(15918274).box(0, 0.56, 0.03, 0.34, 0.2, 0.02, 0.012, { rot: [-5, 0, 1.5] }).col(5993640).box(0, 0.95, 0.02, 0.5, 0.035, 0.13, 0.02, { rot: [14, 0, -1.5] });
        if (v.k) signIcon(m, v.k, 0, 0.56, 0.06, 0.62);
        else m.col(13128252).box(-0.17, 0.62, 0.06, 0.09, 0.07, 0.012, 5e-3).col(6969964).cap(-0.01, 0.67, 0.055, 0.25, 0.672, 0.055, 0.016).cap(-0.01, 0.6, 0.055, 0.22, 0.602, 0.055, 0.016).cap(-0.25, 0.48, 0.045, 0.2, 0.484, 0.045, 0.016);
        m.col(LEAF).ell(-0.33, 0.03, 0.08, 0.1, 0.06, 0.07).ell(0.38, 0.03, 0.06, 0.08, 0.05, 0.06);
      });
      prop("statue", 36, (m) => {
        const a = 13814980, b = 11183780;
        m.k(0).col(8881290).box(0, 0.08, 0, 0.4, 0.09, 0.36, 0.03).col(11578536).box(0, 0.24, 0, 0.3, 0.1, 0.27, 0.03).col(BR).box(0, 0.24, 0.27, 0.15, 0.055, 0.015, 6e-3);
        m.k(0.03).col(b).cone(0, 0.56, 0, 0.25, 0.13, 0.24, 0.05).col(a).cone(0, 0.8, 0, 0.23, 0.1, 0.1, 0.03).ball(0, 0.98, 0.035, 0.12).col(b).ell(0, 1.02, -0.035, 0.165, 0.15, 0.14).cone(-0.01, 1.17, -0.08, 0.09, 0.01, 0.09, 0.01, { rot: [-32, 0, 0] }).col(a).cap(0.13, 0.82, 0.03, 0.29, 1.06, 0.12, 0.062, 0.05).cap(-0.14, 0.8, 0.03, -0.2, 0.6, 0.12, 0.06, 0.05).k(0).col(b).cap(-0.21, 0.32, 0.14, -0.21, 1.2, 0.12, 0.032).ball(-0.21, 1.22, 0.12, 0.05);
        m.col(5920866).cyl(0.31, 1.12, 0.13, 0.08, 0.02, 6e-3).cone(0.31, 1.36, 0.13, 0.095, 0.02, 0.04, 0.01).col(WARM2, 0.7).ell(0.31, 1.23, 0.13, 0.07, 0.095, 0.07).k(0).col(7323014).ell(-0.22, 0.34, 0.17, 0.13, 0.05, 0.08).ell(0.24, 0.17, 0.29, 0.12, 0.04, 0.07);
      });
      prop("bench", 32, (m) => {
        m.k(0).col(WD).box(0, 0.27, 0.06, 0.47, 0.028, 0.07, 0.015, { rot: [2, 0, 0.5] }).box(0, 0.27, -0.08, 0.47, 0.028, 0.06, 0.015).col(WD3).box(0, 0.46, -0.17, 0.47, 0.05, 0.024, 0.015, { rot: [-12, 0, -1] }).box(0, 0.59, -0.2, 0.47, 0.042, 0.024, 0.015, { rot: [-12, 0, 1] }).col(IR).cap(-0.36, 0, 0.1, -0.36, 0.26, 0.06, 0.032).cap(0.36, 0, 0.1, 0.36, 0.26, 0.06, 0.032).cap(-0.36, 0, -0.12, -0.36, 0.62, -0.21, 0.032).cap(0.36, 0, -0.12, 0.36, 0.62, -0.21, 0.032);
        m.k(0.02).col(15235167).box(-0.24, 0.33, -0.02, 0.1, 0.045, 0.09, 0.035, { rot: [0, 12, 0] }).k(0).col(15787730).box(0.26, 0.31, 0.02, 0.075, 0.012, 0.1, 5e-3, { rot: [0, -20, 0] });
      });
      prop("planter", 28, (m) => {
        m.k(0).col(WD).box(0, 0.14, 0, 0.42, 0.14, 0.19, 0.02).col(WD2).box(-0.4, 0.15, 0, 0.035, 0.16, 0.2, 0.012).box(0.4, 0.15, 0, 0.035, 0.16, 0.2, 0.012).box(0, 0.26, 0.185, 0.42, 0.025, 0.02, 8e-3).col(5915448).box(0, 0.275, 0, 0.37, 0.012, 0.15, 4e-3);
        m.k(0.03).col(LEAF).ell(-0.23, 0.33, 0.02, 0.15, 0.1, 0.14).ell(0.05, 0.36, -0.02, 0.16, 0.13, 0.14).ell(0.27, 0.32, 0.02, 0.12, 0.09, 0.13).k(0);
        for (const [x, y, z, c] of [[-0.27, 0.42, 0.08, 15895168], [-0.14, 0.41, -0.03, 16773334], [0, 0.48, 0.04, 16764770], [0.12, 0.44, 0.1, 15895168], [0.26, 0.41, 0.06, 16773334], [0.33, 0.36, 0.12, 16764770], [-0.2, 0.34, 0.14, 16764770], [0.05, 0.38, 0.14, 12033264]]) m.col(c).ball(x, y, z, 0.055);
      });
      prop("scarecrow", 40, (m) => {
        m.k(0).col(WD2).cap(0, 0, 0, -0.02, 0.8, 0, 0.038).cap(-0.46, 0.7, 0, 0.46, 0.76, 0, 0.03).k(0.03).col(5993640).cone(0, 0.56, 0.01, 0.2, 0.12, 0.2, 0.04).cap(-0.12, 0.7, 0.01, -0.33, 0.7, 0.01, 0.075, 0.085).cap(0.12, 0.72, 0.01, 0.33, 0.74, 0.01, 0.075, 0.085).k(0).col(15235167).box(0.08, 0.5, 0.15, 0.055, 0.055, 0.03, 0.01, { rot: [0, 0, 12] });
        m.col(15782026);
        for (const s of [1, -1]) for (const a of [-0.06, 0, 0.06]) m.cap(s * 0.4, 0.72, a * 0.5, s * 0.52, 0.7 + a, a, 0.02, 0.012);
        for (const x of [-0.12, 0, 0.12]) m.cap(x, 0.38, 0.05, x * 1.3, 0.26, 0.07, 0.025, 0.014);
        m.k(0.02).col(15785140).ball(-0.02, 0.96, 0.02, 0.15).k(0).col(3813178).ball(0.04, 0.98, 0.155, 0.024).ball(-0.08, 0.97, 0.155, 0.024).cap(-0.06, 0.9, 0.155, 0.03, 0.9, 0.16, 0.012).col(13804882).cone(-0.02, 1.09, 0, 0.28, 0.09, 0.05, 0.015, { rot: [0, 0, 7] }).cone(-0.03, 1.2, -0.01, 0.12, 0.05, 0.1, 0.03, { rot: [0, 0, 7] }).col(13128252).torus(-0.025, 1.13, 0, 0.115, 0.024, { rot: [0, 0, 7] });
      });
      prop("dock_post", 24, (m) => {
        m.k(0).col(WD2).cone(0, 0.34, 0, 0.17, 0.145, 0.38, 0.02, { rot: [0, 0, 3] }).col(16048046).cyl(-0.02, 0.74, 0, 0.14, 0.025, 0.012, { rot: [0, 0, 3] }).col(16048046).torus(0, 0.42, 0, 0.17, 0.045, { rot: [5, 0, 3] }).torus(0, 0.51, 0, 0.165, 0.045, { rot: [-4, 0, 3] });
        line3(m, arc(6, (f) => [0.16 + f * 0.1, 0.44 - f * 0.37, 0.06 + Math.sin(f * 3.1) * 0.14]), 0.038).col(6596752).ell(0.02, 0.07, 0.02, 0.2, 0.08, 0.2);
      });
      prop("telescope", 44, (m) => {
        const u = [0.62, 0.64, 0.3], P5 = (f) => [-0.02 + u[0] * f, 1.02 + u[1] * f, u[2] * f - 0.05];
        m.k(0).col(9078928).cyl(0, 0.06, 0, 0.78, 0.08, 0.03).col(STN2).cyl(0, 0.18, 0, 0.6, 0.06, 0.02).col(IR);
        for (const a of [45, 135, 225, 315]) m.cap(Math.sin(a / D6) * 0.46, 0.2, Math.cos(a / D6) * 0.46, 0, 0.82, -0.05, 0.06, 0.05);
        m.col(BR).cyl(0, 0.5, -0.02, 0.22, 0.03, 0.01).ball(0, 0.9, -0.05, 0.16);
        m.col(5203116).cap(...P5(-0.62), ...P5(0.5), 0.15, 0.2).col(BR).cap(...P5(-0.95), ...P5(-0.62), 0.075, 0.09).cap(...P5(-0.06), ...P5(0.06), 0.2).cap(...P5(0.52), ...P5(0.98), 0.215, 0.25).col(2371676).cap(...P5(0.98), ...P5(1.03), 0.21).col(12576511, 0.6).cap(...P5(1.06), ...P5(1.075), 0.165).col(BR).cap(-0.5, 0.98, 0.1, -0.32, 0.72, 0.1, 0.035).torus(0.28, 0.72, 0.16, 0.12, 0.028, { rot: [90, 0, 0] }).col(WD).box(-0.72, 0.24, 0.48, 0.16, 0.12, 0.13, 0.02).col(15918274).box(-0.72, 0.37, 0.48, 0.12, 0.012, 0.1, 4e-3, { rot: [0, 14, 0] });
      });
      prop("salt_pile", 23, (m) => {
        m.k(0.05).col(14865384).cone(0, 0.1, 0.02, 0.5, 0.3, 0.11, 0.05).col(16777215).cone(-0.03, 0.32, -0.02, 0.38, 0.05, 0.3, 0.05).col(16051448).cone(0.25, 0.16, 0.15, 0.25, 0.05, 0.17, 0.05).cone(-0.27, 0.13, 0.17, 0.21, 0.04, 0.14, 0.04).k(0);
        m.col(13218520).box(0.1, 0.1, 0.37, 0.09, 0.09, 0.08, 0.02, { rot: [20, 30, 10] }).col(15116734).box(-0.36, 0.08, 0.33, 0.075, 0.07, 0.07, 0.02, { rot: [10, 50, 30] }).box(0.08, 0.44, 0.12, 0.065, 0.065, 0.065, 0.015, { rot: [30, 20, 40] }).col(13218520).box(-0.16, 0.3, 0.2, 0.06, 0.06, 0.05, 0.015, { rot: [30, 50, 20] });
      });
      prop("minecart", 26, (m) => {
        m.k(0).col(WD).box(0, 0.33, 0, 0.3, 0.17, 0.38, 0.02).col(WD3).box(0, 0.33, 0.385, 0.27, 0.03, 0.02, 6e-3).box(0, 0.43, 0.385, 0.29, 0.03, 0.02, 6e-3).col(11315630);
        for (const x of [-0.24, 0.24]) m.box(x, 0.34, 0.39, 0.04, 0.19, 0.025, 8e-3);
        m.box(0, 0.5, 0, 0.345, 0.045, 0.425, 0.02).col(8815241).box(0, 0.15, 0, 0.25, 0.045, 0.42, 0.015).col(4999766).box(0, 0.52, 0, 0.28, 0.03, 0.355, 0.01);
        for (const z of [0.24, -0.24]) m.col(6973296).cyl(0.24, 0.11, z, 0.12, 0.045, 0.015, { rot: [0, 0, 90] }).cyl(-0.24, 0.11, z, 0.12, 0.045, 0.015, { rot: [0, 0, 90] }).col(BR).ball(0.29, 0.11, z, 0.04).ball(-0.29, 0.11, z, 0.04);
        m.col(BR).cap(0, 0.18, 0.4, 0, 0.18, 0.5, 0.04).ball(0, 0.18, 0.52, 0.055);
        m.col(16777215).box(-0.1, 0.59, 0.16, 0.14, 0.12, 0.13, 0.03, { rot: [16, 24, 12] }).col(15918838).box(0.13, 0.58, -0.02, 0.13, 0.12, 0.14, 0.03, { rot: [-10, 50, 20] }).col(15116734).box(-0.1, 0.6, -0.16, 0.13, 0.12, 0.12, 0.03, { rot: [20, 10, 34] }).col(14272742).box(0.12, 0.57, 0.22, 0.09, 0.08, 0.09, 0.025, { rot: [30, 34, 8] }).col(16777215).box(0.04, 0.67, 0.06, 0.09, 0.08, 0.08, 0.025, { rot: [30, 60, 20] });
      });
      prop("rail", 26, (m) => {
        m.k(0).col(WD2).box(0, 0.02, -0.34, 0.4, 0.036, 0.08, 0.012, { rot: [0, 3, 0] }).col(12418122).box(0, 0.02, 0, 0.4, 0.036, 0.08, 0.012, { rot: [0, -3, 0] }).col(WD2).box(0, 0.02, 0.34, 0.41, 0.036, 0.08, 0.012, { rot: [0, 2, 0] }).col(13815500).box(0.24, 0.08, 0, 0.045, 0.04, 0.505, 0.012).box(-0.24, 0.08, 0, 0.045, 0.04, 0.505, 0.012);
      });
      prop("crystal", 27, (m) => {
        const c = (x, z, h, r, ax, az, col, g) => {
          const S7 = Math.sin(az / D6), C8 = Math.cos(az / D6) * Math.cos(ax / D6), T4 = Math.sin(ax / D6);
          m.col(col, g).cone(x - S7 * h * 0.4, h * 0.42 * C8, z + T4 * h * 0.4, r, r * 1.14, h * 0.46, 0.012, { rot: [ax, 0, az] }).col(col, g + 0.12).cone(x - S7 * h * 0.98, h * 1.02 * C8, z + T4 * h * 0.98, r * 1.13, 0.01, h * 0.16, 6e-3, { rot: [ax, 0, az] });
        };
        m.k(0).col(8354460).ell(0, 0.04, 0, 0.42, 0.11, 0.35);
        c(0, -0.03, 0.86, 0.13, 0, 4, 8833264, 0.2);
        c(0.2, 0.06, 0.58, 0.1, 10, -20, 15637704, 0.16);
        c(-0.19, 0.04, 0.62, 0.105, 8, 20, 11576052, 0.18);
        c(0.05, 0.2, 0.38, 0.09, 24, -6, 12905727, 0.26);
        c(-0.08, -0.22, 0.5, 0.09, -20, 8, 15637704, 0.12);
      });
      prop("icicle", 26, (m) => {
        m.k(0.03).col(15398143).ell(0, 0.04, 0, 0.44, 0.11, 0.37).k(0);
        for (const [x, z, h, r, a, b, c] of [[0, -0.04, 1, 0.16, 0, 2, 8699116], [0.22, 0.06, 0.66, 0.13, 4, -9, 7252194], [-0.21, 0.02, 0.74, 0.135, 0, 9, 10276338], [0.05, 0.21, 0.44, 0.11, 10, -3, 12115704], [-0.13, 0.21, 0.32, 0.09, 10, 10, 8699116], [0.1, -0.21, 0.58, 0.11, -8, -5, 7252194]]) {
          const S7 = Math.sin(b / D6), T4 = Math.sin(a / D6);
          m.col(c, 0.04).cone(x - S7 * h * 0.5, h * 0.5, z + T4 * h * 0.5, r, 0.014, h * 0.5, 8e-3, { rot: [a, 0, b] }).col(16055295, 0.16).cone(x - S7 * h * 0.82, h * 0.84, z + T4 * h * 0.82, r * 0.36, 0.014, h * 0.17, 6e-3, { rot: [a, 0, b] });
        }
      });
      prop("coral", 24, (m) => {
        const A7 = 16739418, B2 = 16751746, C8 = 16770764, V3 = (p, q, f) => p.map((v, i) => v + (q[i] - v) * f);
        m.k(0.03).col(A7, 0.1).cap(0, 0.03, 0, 0, 0.2, 0, 0.17, 0.15);
        for (const [bx, bz, mx22, my, mz, tx, ty, tz, r, s] of [[-0.05, 0.02, -0.24, 0.4, 0.06, -0.3, 0.82, 0.02, 0.1, 1], [0.05, -0.03, 0.1, 0.5, -0.1, 0.02, 1.08, -0.12, 0.105, -1], [0.06, 0.03, 0.3, 0.36, 0.05, 0.42, 0.72, 0.12, 0.096, 1], [-0.01, 0.06, 0.02, 0.3, 0.22, 0.1, 0.56, 0.36, 0.085, -1]]) {
          const a = [bx, 0.14, bz], b = [mx22, my, mz], c = [tx, ty, tz];
          m.col(A7, 0.1).cap(...a, ...b, r, r * 0.84).col(B2, 0.13).cap(...b, ...c, r * 0.84, r * 0.56);
          m.col(C8, 0.2).ball(...c, r * 0.6);
          [[a, b, 0.72], [b, c, 0.22], [b, c, 0.55], [b, c, 0.82]].forEach(([p, q, f], i) => {
            const o = V3(p, q, f), g = (i % 2 ? 1 : -1) * s, L = 0.15 - i * 0.016;
            const e = [o[0] + g * L * 0.8, o[1] + L * 0.55, o[2] + (i % 3 - 1) * L * 0.7];
            m.col(i ? B2 : A7, 0.12).cap(...o, ...e, r * 0.6, r * 0.5).col(C8, 0.2).ball(e[0] + g * 8e-3, e[1] + 0.012, e[2], r * 0.52);
          });
        }
        m.col(10129298).ell(-0.02, 0.02, 0, 0.24, 0.08, 0.21);
      });
      prop("seaweed", 26, (m) => {
        const s = (x, z, h, p, c, c2, k) => {
          const P5 = (f) => [x + Math.sin(f * 4.6 + p) * 0.08 * (0.4 + f), 0.02 + f * h, z + Math.cos(f * 3.7 + p) * 0.06], n = Math.round(h * 6);
          line3(m.col(c), arc(5, P5), 0.05 * k, 0.026);
          for (let i = 1; i <= n; i++) {
            const f = i / (n + 0.15), q = P5(f), g = i % 2 ? 1 : -1, l = (0.17 - f * 0.05) * k, t = (p * 40 + i * 24) % 50 - 25;
            m.col(i % 3 === 0 ? c2 : c, 0.05).ell(q[0] + g * l * 0.8, q[1] + l * 0.42, q[2] + Math.sin(t / D6) * g * 0.05, l, 0.058 * k, 0.038, { rot: [0, t, g * 34] });
          }
          const e = P5(1);
          m.col(c2, 0.1).ell(e[0], e[1] + 0.04, e[2], 0.045, 0.09, 0.035);
        };
        m.k(0.012);
        s(-0.03, -0.02, 1.06, 0, 5815430, 13696920, 1);
        s(0.2, 0.07, 0.74, 2.2, 10017912, 15794092, 0.9);
        s(-0.23, 0.08, 0.82, 4.1, 4632730, 10940604, 0.92);
        m.k(0.02).col(9084078).ell(-0.02, 0.02, 0.03, 0.3, 0.09, 0.22);
      }, (t) => ({ root: { r: [0, 0, Math.sin(t * 0.8) * 0.03] } }));
      RU = 10468790;
      RU2 = 8167327;
      RU3 = 12835019;
      prop("ruin_pillar", 34, (m) => {
        m.k(0).col(RU2).box(0, 0.07, 0, 0.34, 0.08, 0.34, 0.025).col(RU).cyl(0, 0.19, 0, 0.29, 0.05, 0.02).col(RU3).cyl(0, 0.68, 0, 0.22, 0.47, 0.015, { rot: [0, 0, 2] });
        m.col(RU2);
        for (let i = 0; i < 9; i++) {
          const q = i * 0.698;
          m.cap(Math.sin(q) * 0.222, 0.24, Math.cos(q) * 0.222, Math.sin(q) * 0.222 - 0.03, 1.1, Math.cos(q) * 0.222, 0.026);
        }
        m.col(RU3).k(0.02).box(-0.06, 1.16, -0.05, 0.12, 0.08, 0.11, 0.02, { rot: [8, 20, 24] }).k(0).col(RU).box(0.32, 0.09, 0.28, 0.14, 0.09, 0.11, 0.025, { rot: [0, 28, 8] }).col(6266756).ell(-0.12, 0.15, 0.24, 0.2, 0.05, 0.12).cap(-0.2, 0.2, 0.13, -0.17, 0.62, 0.15, 0.035, 0.018).col(15764092).cap(0.24, 0.16, -0.2, 0.3, 0.36, -0.18, 0.035, 0.022);
      });
      prop("ruin_arch", 43, (m) => {
        m.k(0);
        for (const s of [1, -1]) m.col(RU2).box(s * 0.62, 0.08, 0, 0.22, 0.09, 0.2, 0.025).col(RU3).box(s * 0.62, 0.56, 0, 0.15, 0.42, 0.14, 0.02).col(RU).box(s * 0.62, 1, 0, 0.2, 0.05, 0.18, 0.02);
        for (let i = 0; i < 7; i++) {
          if (i === 4) continue;
          const a = (18 + i * 24) / D6;
          m.col(i % 2 ? RU : RU3).box(Math.cos(a) * 0.6, 1.02 + Math.sin(a) * 0.56, 0, 0.13, 0.125, 0.14, 0.025, { rot: [0, 0, a * D6] });
        }
        m.col(RU).box(0.18, 0.1, 0.3, 0.16, 0.1, 0.12, 0.03, { rot: [6, 34, 10] }).col(BR).torus(-0.02, 1.66, 0, 0.13, 0.03, { rot: [90, 0, 0] }).col(6266756).ell(-0.62, 1.08, 0.05, 0.2, 0.05, 0.16).cap(-0.72, 1.05, 0.14, -0.7, 0.6, 0.16, 0.035, 0.018).cap(-0.56, 1.05, 0.15, -0.58, 0.76, 0.16, 0.03, 0.016);
      });
      prop("gravestone", 28, (m) => {
        m.k(0).col(STN3).box(0, 0.06, 0.04, 0.34, 0.07, 0.26, 0.03).col(STN2).box(-0.01, 0.36, -0.04, 0.23, 0.27, 0.075, 0.04, { rot: [-4, 0, 3] }).cyl(-0.03, 0.6, -0.055, 0.23, 0.075, 0.03, { rot: [86, 0, 3] }).col(7174540).cap(-0.13, 0.52, 0.045, 0.09, 0.53, 0.045, 0.017).cap(-0.12, 0.43, 0.04, 0.06, 0.435, 0.04, 0.017).col(15771978).ball(-0.02, 0.65, 0.03, 0.045);
        m.col(LEAF).ell(-0.24, 0.11, 0.16, 0.1, 0.05, 0.07).col(16773334).ball(-0.25, 0.19, 0.19, 0.05).ball(-0.16, 0.17, 0.22, 0.045).col(15895168).ball(-0.2, 0.23, 0.14, 0.045).col(16052198).cyl(0.2, 0.19, 0.16, 0.05, 0.07, 0.015).col(FIRE4, 1).ell(0.2, 0.32, 0.16, 0.032, 0.06, 0.032);
      });
      prop("campfire", 28, (m) => {
        m.k(0);
        for (let i = 0; i < 8; i++) {
          const q = i * 0.785;
          m.col([STN, STN3, STN2][i % 3]).ell(Math.sin(q) * 0.33, 0.05, Math.cos(q) * 0.33, 0.095, 0.075, 0.085);
        }
        m.col(WD2).cap(-0.22, 0.06, 0.1, 0.16, 0.2, -0.06, 0.05).cap(0.22, 0.06, 0.1, -0.14, 0.2, -0.05, 0.05).cap(0, 0.06, -0.22, 0.02, 0.2, 0.08, 0.05).col(4864574).ell(0, 0.04, 0, 0.22, 0.05, 0.22);
        flame(m, 0, 0.14, 0.02, 1.15);
      }, (t) => ({ root: { s: [1, 1 + Math.sin(t * 9) * 0.02, 1] } }));
      prop("tent", 26, (m) => {
        const c = 16048308, d = 14702650;
        m.k(0).col(3814488).box(0, 0.2, -0.02, 0.27, 0.2, 0.5, 0.02).box(0, 0.46, -0.02, 0.12, 0.14, 0.5, 0.02).col(16758881, 0.55).box(0, 0.2, 0.48, 0.19, 0.2, 0.03, 0.02).k(0.01);
        for (const s of [1, -1]) m.col(c).box(s * 0.32, 0.44, 0, 0.046, 0.55, 0.62, 0.03, { rot: [0, 0, s * 35] }).col(d).box(s * 0.345, 0.455, 0.4, 0.046, 0.55, 0.085, 0.02, { rot: [0, 0, s * 35] }).box(s * 0.345, 0.455, -0.36, 0.046, 0.55, 0.085, 0.02, { rot: [0, 0, s * 35] });
        m.k(0).col(WD).cap(0, 0.05, 0.62, 0, 1.06, 0.62, 0.046).cap(0, 0.92, 0.68, 0, 0.92, -0.68, 0.046).col(16765024).cone(0.1, 1.08, 0.62, 0.09, 0.01, 0.12, 6e-3, { rot: [0, 0, -90] }).col(WD3).box(0.6, 0.06, 0.55, 0.11, 0.06, 0.08, 0.02).col(11315630).cone(-0.56, 0.09, 0.58, 0.1, 0.12, 0.09, 0.02);
      });
      prop("buoy", 28, (m) => {
        const r = { rot: [0, 0, -9] };
        m.k(0).col(15229002).ell(0, 0.12, 0, 0.33, 0.22, 0.33, r).col(16183524).torus(0, 0.14, 0, 0.32, 0.05, r).col(15229002).cone(0.06, 0.5, 0, 0.17, 0.07, 0.2, 0.02, r).col(16183524).cone(0.055, 0.46, 0, 0.165, 0.13, 0.05, 0.01, r).col(IR).cyl(0.1, 0.73, 0, 0.09, 0.02, 6e-3, r).col(FIRE4, 0.9).ball(0.115, 0.81, 0, 0.07).col(IR).torus(0.12, 0.82, 0, 0.09, 0.016, { rot: [90, 0, -9] }).cone(0.13, 0.92, 0, 0.08, 0.01, 0.03, 6e-3, r);
      });
      prop("fishrack", 36, (m) => {
        m.k(0).col(WD);
        for (const s of [1, -1]) m.cap(s * 0.54, 0.03, 0.24, s * 0.48, 1.02, 0, 0.046, 0.04).cap(s * 0.54, 0.03, -0.24, s * 0.48, 1.02, 0, 0.046, 0.04);
        m.col(WD3).cap(-0.64, 0.98, 0, 0.64, 1.01, 0, 0.044).cap(-0.58, 0.56, 0.14, 0.58, 0.58, 0.14, 0.036);
        const fish = (x, y, z, c, c2, s) => m.col(c).ell(x, y - 0.17 * s, z, 0.085 * s, 0.17 * s, 0.055).cone(x, y - 0.37 * s, z, 0.1 * s, 0.025, 0.06 * s, 0.01).col(c2).ell(x - 0.03 * s, y - 0.17 * s, z + 0.03, 0.04 * s, 0.12 * s, 0.035).col(16048046).cap(x, y - 0.02, z, x, y + 0.06, z, 0.02);
        fish(-0.32, 0.93, 0.03, 9422052, 15135994, 1);
        fish(0, 0.94, 0.03, 15768184, 16768192, 0.95);
        fish(0.32, 0.95, 0.03, 9422052, 15135994, 1.05);
        fish(-0.17, 0.5, 0.17, 15781756, 16773836, 0.82);
        fish(0.17, 0.51, 0.17, 9422052, 15135994, 0.85);
      });
      prop("globe", 37, (m) => {
        const y = 0.82;
        m.k(0).col(9078928).cyl(0, 0.05, 0, 0.36, 0.06, 0.025).col(WD2).cone(0, 0.2, 0, 0.2, 0.09, 0.12, 0.02).col(BR).cyl(0, 0.32, 0, 0.12, 0.025, 0.01).col(5203116).ball(0, y, 0, 0.3).col(8368360, 0.1).ell(-0.1, y + 0.1, 0.22, 0.12, 0.1, 0.09).ell(0.13, y - 0.08, 0.22, 0.1, 0.07, 0.09);
        m.col(BR).torus(0, y, 0, 0.45, 0.026, { rot: [90, 24, 0] }).torus(0, y, 0, 0.43, 0.024, { rot: [18, 0, 14] }).torus(0, y, 0, 0.41, 0.022, { rot: [62, 60, 0] }).cap(0, y - 0.46, 0, 0, 0.33, 0, 0.04).ball(0, y + 0.47, 0, 0.045);
        m.col(16773296, 0.9);
        for (const [a, b] of [[0.4, 0.5], [-0.5, 0.1], [0.1, -0.3], [-0.25, 0.75], [0.75, -0.1]]) m.ball(Math.sin(a) * Math.cos(b) * 0.305, y + Math.sin(b) * 0.305, Math.cos(a) * Math.cos(b) * 0.305, 0.032);
      });
      legs = (m, x, z, h, r, c = IW2) => {
        m.col(c);
        for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.cap(a * x, 0, b * z, a * x * 0.94, h, b * z * 0.94, r);
        return m;
      };
      prop("table", 30, (m) => {
        legs(m.k(0), 0.36, 0.27, 0.38, 0.038);
        m.col(IW).box(0, 0.4, 0, 0.45, 0.03, 0.35, 0.02).col(15787212).box(0, 0.43, 0, 0.2, 0.012, 0.355, 5e-3).col(13918538).box(-0.14, 0.435, 0, 0.022, 0.012, 0.357, 4e-3).box(0.14, 0.435, 0, 0.022, 0.012, 0.357, 4e-3);
        m.col(5212822).ell(-0.25, 0.5, -0.08, 0.085, 0.075, 0.085).cap(-0.18, 0.5, -0.06, -0.11, 0.56, -0.03, 0.024, 0.016).ball(-0.25, 0.59, -0.08, 0.025).col(16183524).cyl(0.2, 0.45, 0.06, 0.12, 0.014, 6e-3).col(14393948).ell(0.2, 0.49, 0.06, 0.08, 0.045, 0.06, { rot: [0, 30, 0] }).col(16183524).cyl(-0.04, 0.48, 0.2, 0.042, 0.04, 0.01).col(12152892).cyl(-0.04, 0.517, 0.2, 0.032, 8e-3, 3e-3);
      });
      prop("chair", 24, (m) => {
        legs(m.k(0), 0.17, 0.16, 0.27, 0.03);
        m.col(IW).box(0, 0.29, 0, 0.21, 0.028, 0.2, 0.02).col(13918538).k(0.01).box(0, 0.335, 0.01, 0.17, 0.03, 0.16, 0.03).k(0).col(IW2).cap(-0.18, 0.28, -0.18, -0.19, 0.64, -0.22, 0.028).cap(0.18, 0.28, -0.18, 0.19, 0.64, -0.22, 0.028).col(IW3).box(0, 0.6, -0.215, 0.2, 0.06, 0.022, 0.02, { rot: [-7, 0, 0] }).box(0, 0.45, -0.2, 0.18, 0.03, 0.02, 0.012, { rot: [-7, 0, 0] });
      });
      prop("bed", 40, (m) => {
        m.k(0).col(IW2).box(0, 0.19, 0.01, 0.42, 0.1, 0.7, 0.03).col(IW).box(0, 0.4, -0.7, 0.45, 0.34, 0.05, 0.04).col(IW3).cyl(0, 0.68, -0.7, 0.2, 0.044, 0.02, { rot: [90, 0, 0] }).col(IW).box(0, 0.27, 0.71, 0.45, 0.19, 0.045, 0.04);
        star(m.col(16175738), 0, 0.56, -0.64, 0.11, 0.036);
        m.k(0.02).col(16315110).box(0, 0.32, -0.01, 0.39, 0.08, 0.67, 0.05).col(16777215).ell(0, 0.43, -0.45, 0.28, 0.08, 0.15).k(0.01).col(5211844).box(0, 0.36, 0.2, 0.42, 0.095, 0.47, 0.06).k(0).col(16050380).box(0, 0.38, -0.22, 0.424, 0.092, 0.065, 0.04);
        for (const [x, z, c] of [[-0.25, 0.02, 15757402], [0, 0.02, 16765806], [0.25, 0.02, 7652516], [-0.25, 0.26, 16765806], [0, 0.26, 7652516], [0.25, 0.26, 15757402], [-0.25, 0.5, 7652516], [0, 0.5, 15757402], [0.25, 0.5, 16765806]]) m.col(c).box(x, 0.45, z, 0.095, 0.022, 0.092, 0.012);
      });
      prop("shelf", 36, (m) => {
        const z = -0.27, BK = [13915452, 5211848, 16040534, 5810310, 11568336, 16049860, 9085120];
        m.k(0).col(IW2).box(0, 0.6, z - 0.04, 0.48, 0.6, 0.15, 0.015).box(-0.455, 0.6, z + 0.05, 0.035, 0.6, 0.19, 0.012).box(0.455, 0.6, z + 0.05, 0.035, 0.6, 0.19, 0.012).col(IW).box(0, 1.2, z + 0.03, 0.5, 0.045, 0.24, 0.015);
        let s = 5;
        for (const y of [0.08, 0.45, 0.82]) {
          m.col(IW).box(0, y, z + 0.06, 0.44, 0.035, 0.19, 0.01);
          let x = -0.41;
          while (x < 0.36) {
            s = (s * 7 + 3) % 31;
            const w = 0.042 + s % 4 * 8e-3, h = 0.1 + s % 5 * 0.012;
            if (s % 9 === 4) {
              x += 0.08;
              continue;
            }
            m.col(BK[s % 7]).box(x + w, y + 0.035 + h, z + 0.14, w - 4e-3, h, 0.09, 0.012, { rot: [0, 0, s % 6 === 1 ? 8 : 0] });
            x += w * 2;
          }
        }
        m.col(5216936).ell(-0.28, 1.32, z, 0.1, 0.095, 0.1).cyl(-0.28, 1.42, z, 0.045, 0.03, 0.01).col(LEAF).ell(0.24, 1.34, z + 0.02, 0.15, 0.075, 0.11).col(14717034).cone(0.24, 1.27, z, 0.065, 0.085, 0.05, 0.01).col(LEAF).cap(0.34, 1.3, z + 0.12, 0.4, 1.02, z + 0.26, 0.036, 0.022);
      });
      prop("cupboard", 27, (m) => {
        const z = -0.14;
        m.k(0).col(IW).box(0, 0.29, z, 0.49, 0.29, 0.27, 0.015).col(IW3).box(0, 0.6, z + 0.01, 0.5, 0.035, 0.3, 0.012).col(IW2).box(-0.24, 0.3, z + 0.27, 0.2, 0.2, 0.02, 0.02).box(0.24, 0.3, z + 0.27, 0.2, 0.2, 0.02, 0.02).col(13212274).box(-0.24, 0.3, z + 0.28, 0.14, 0.14, 0.02, 0.015).box(0.24, 0.3, z + 0.28, 0.14, 0.14, 0.02, 0.015).col(BR).ball(-0.07, 0.32, z + 0.31, 0.026).ball(0.07, 0.32, z + 0.31, 0.026);
        m.col(16183524).cyl(-0.27, 0.68, z, 0.13, 0.045, 0.02).col(5210298).torus(-0.27, 0.725, z, 0.115, 0.018).col(14256720).cone(0.08, 0.73, z - 0.02, 0.055, 0.085, 0.09, 0.02).col(16183524).cyl(0.3, 0.67, z + 0.06, 0.1, 0.015, 6e-3).col(8372392).cyl(0.3, 0.7, z + 0.06, 0.085, 0.015, 6e-3).col(15235167).ball(0.28, 0.75, z + 0.05, 0.05);
      });
      prop("hearth", 36, (m, v) => {
        const z = -0.2, w = Math.max(1, v.w || 1), hw = w / 2 - 0.02;
        if (w > 1) getModel("hearth").opt.res = Math.round(26 + w * 13);
        else getModel("hearth").opt.res = 36;
        m.k(0).col(STN3).box(0, 0.55, z, hw, 0.56, 0.26, 0.03);
        const st = [STN2, STN, 12108492];
        let i = 0;
        for (let x = -hw + 0.1; x < hw; x += 0.235) for (const y of [0.12, 0.36, 0.6, 0.86, 0.97]) {
          const X = x + i % 2 * 0.05;
          if (Math.abs(X) < 0.36 && y < 0.8) {
            i++;
            continue;
          }
          if (w > 1 && Math.abs(X) > 0.5 && y < 0.5) {
            i++;
            continue;
          }
          if (i % 5 !== 3) m.col(st[i % 3]).box(Math.max(-hw + 0.08, Math.min(hw - 0.08, X)), y, z + 0.24, 0.105, 0.085, 0.05, 0.03);
          i++;
        }
        m.col(1972774).box(0, 0.3, z + 0.22, 0.27, 0.28, 0.08, 0.03).cyl(0, 0.54, z + 0.22, 0.27, 0.08, 0.02, { rot: [90, 0, 0] }).col(IW2).box(0, 1.08, z + 0.06, hw + 0.02, 0.05, 0.3, 0.02).col(STN2).box(0, 0.035, z + 0.42, 0.44, 0.045, 0.16, 0.02).col(IW2).cap(-0.17, 0.12, z + 0.36, 0.15, 0.1, z + 0.4, 0.046).cap(0.16, 0.13, z + 0.3, -0.13, 0.17, z + 0.34, 0.042);
        if (w > 1) {
          for (const s of [1, -1]) m.col(3814464).box(s * (hw * 0.66), 0.26, z + 0.24, hw * 0.27, 0.22, 0.06, 0.02);
          for (const [a, b, r] of [[-0.24, 0.1, 0.075], [-0.08, 0.1, 0.08], [0.09, 0.1, 0.075], [0.24, 0.11, 0.07], [-0.16, 0.23, 0.075], [0.01, 0.24, 0.08], [0.17, 0.23, 0.07], [-0.07, 0.35, 0.065], [0.1, 0.36, 0.065]]) m.col(IW2).cyl(-hw * 0.66 + a, b, z + 0.26, r, 0.07, 0.01, { rot: [90, 0, 0] }).col(15781016).cyl(-hw * 0.66 + a, b, z + 0.33, r * 0.75, 0.015, 4e-3, { rot: [90, 0, 0] });
          m.col(13662794).ell(hw * 0.66 - 0.1, 0.16, z + 0.3, 0.14, 0.12, 0.1).col(6267056).ell(hw * 0.66 + 0.16, 0.14, z + 0.3, 0.1, 0.1, 0.09).col(BR).torus(hw * 0.66 - 0.1, 0.27, z + 0.3, 0.09, 0.02);
        }
        flame(m, 0, 0.16, z + 0.34, 0.98);
        m.k(0).col(IR).cap(-0.24, 0.62, z + 0.32, 0.24, 0.62, z + 0.32, 0.022);
        const it = (x) => {
          m.col(16766576).cyl(x - 0.3, 1.2, z + 0.08, 0.055, 0.08, 0.01).col(FIRE4, 1).ell(x - 0.3, 1.34, z + 0.08, 0.028, 0.055, 0.028).col(15757402).ell(x + 0.12, 1.19, z + 0.08, 0.078, 0.072, 0.078).col(15787696).box(x + 0.33, 1.2, z + 0.02, 0.09, 0.09, 0.03, 0.01, { rot: [-10, 0, 0] });
        };
        it(0);
        if (w > 1) {
          it(-0.98);
          m.col(6266080).cyl(0.8, 1.2, z + 0.08, 0.1, 0.07, 0.02).col(LEAF).ell(1.1, 1.2, z + 0.08, 0.12, 0.08, 0.1);
        }
      }, null, {});
      prop("stove", 35, (m) => {
        const z = -0.1;
        m.k(0).col(6315624).box(0, 0.3, z, 0.4, 0.24, 0.3, 0.04).col(8289156).box(0, 0.56, z, 0.44, 0.035, 0.33, 0.015).col(4670800);
        for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.cap(a * 0.34, 0, z + b * 0.22, a * 0.33, 0.1, z + b * 0.22, 0.04);
        m.box(-0.06, 0.3, z + 0.3, 0.2, 0.15, 0.025, 0.02).col(16751178, 0.9).box(-0.06, 0.29, z + 0.315, 0.14, 0.085, 0.025, 0.02).col(4670800).box(-0.06, 0.29, z + 0.33, 0.02, 0.09, 0.02, 5e-3).box(-0.13, 0.29, z + 0.33, 0.014, 0.09, 0.02, 5e-3).box(0.01, 0.29, z + 0.33, 0.014, 0.09, 0.02, 5e-3).col(BR).ball(0.2, 0.33, z + 0.33, 0.03);
        m.col(IR).cyl(0.24, 0.95, z - 0.16, 0.075, 0.38, 0.015).torus(0.24, 0.75, z - 0.16, 0.08, 0.02).col(13138506).cyl(-0.16, 0.68, z + 0.02, 0.15, 0.1, 0.03).torus(-0.16, 0.78, z + 0.02, 0.145, 0.02).col(15785134).cyl(-0.16, 0.765, z + 0.02, 0.125, 0.014, 5e-3).col(IW3).cap(-0.12, 0.76, z + 0.02, 0.02, 0.92, z + 0.06, 0.018).col(5212822).ell(0.18, 0.65, z + 0.14, 0.085, 0.07, 0.085).cap(0.24, 0.66, z + 0.16, 0.31, 0.71, z + 0.18, 0.022, 0.014);
      });
      prop("demat", 46, (m) => {
      m.k(0).col(12143176).box(0, 0.012, 0.02, 0.44, 0.014, 0.4, 0.01).col(15785134).box(0, 0.018, 0.02, 0.38, 0.014, 0.34, 0.01).col(12143176).box(0, 0.024, 0.02, 0.34, 0.014, 0.3, 0.01);
      m.col(16314576).box(0, 0.034, -0.08, 0.055, 0.012, 0.13, 0.008).cap(-0.17, 0.034, 0.06, 0, 0.034, 0.22, 0.05, 0.05).cap(0.17, 0.034, 0.06, 0, 0.034, 0.22, 0.05, 0.05);
    });
      prop("rug", 46, (m) => {
        m.k(0).col(12143176).cyl(0, 0.01, 0, 1.02, 0.022, 0.01, { sc: [1, 1, 0.74] }).col(15785134).cyl(0, 0.014, 0, 0.86, 0.026, 0.01, { sc: [1, 1, 0.74] }).col(4156056).cyl(0, 0.018, 0, 0.74, 0.03, 0.01, { sc: [1, 1, 0.74] }).col(15777882);
        for (let i = 0; i < 8; i++) {
          const q = i * 0.7854;
          m.cap(Math.sin(q) * 0.2, 0.045, Math.cos(q) * 0.148, Math.sin(q) * 0.52, 0.045, Math.cos(q) * 0.385, 0.05, 0.016);
        }
        m.col(15785134).cyl(0, 0.02, 0, 0.2, 0.034, 0.01, { sc: [1, 1, 0.74] });
      });
      prop("counter_shop", 28, (m) => {
        m.k(0).col(IW).box(0, 0.25, 0, 0.495, 0.26, 0.3, 0.012).col(IW2);
        for (const x of [-0.33, 0, 0.33]) m.box(x, 0.25, 0.3, 0.13, 0.19, 0.02, 0.012);
        m.col(IW3).box(0, 0.53, 0, 0.5, 0.04, 0.35, 0.015).col(6266756).box(0.02, 0.57, 0.02, 0.2, 0.012, 0.355, 4e-3);
        m.col(BR).cyl(-0.3, 0.59, -0.04, 0.08, 0.02, 8e-3).cap(-0.3, 0.6, -0.04, -0.3, 0.86, -0.04, 0.02).cap(-0.44, 0.84, -0.04, -0.16, 0.8, -0.04, 0.016).cone(-0.44, 0.73, -0.04, 0.03, 0.075, 0.02, 6e-3).cone(-0.16, 0.69, -0.04, 0.03, 0.075, 0.02, 6e-3).col(8376524, 0.2).ell(0.12, 0.64, -0.08, 0.06, 0.065, 0.06).cyl(0.12, 0.72, -0.08, 0.025, 0.03, 6e-3).col(15768232, 0.2).ell(0.27, 0.635, -0.1, 0.055, 0.06, 0.055).cyl(0.27, 0.71, -0.1, 0.022, 0.03, 6e-3).col(15777882).cyl(0.3, 0.6, 0.14, 0.05, 0.02, 6e-3).cyl(0.37, 0.59, 0.1, 0.045, 0.014, 5e-3).cyl(0.34, 0.625, 0.13, 0.045, 0.012, 5e-3);
      });
      prop("pot", 26, (m) => {
        m.k(0.02).col(13138010).ell(-0.1, 0.24, -0.03, 0.24, 0.23, 0.24).cone(-0.1, 0.47, -0.03, 0.1, 0.14, 0.05, 0.015).k(0).col(3352106).cyl(-0.1, 0.515, -0.03, 0.1, 0.012, 4e-3).col(15785134).torus(-0.1, 0.3, -0.03, 0.232, 0.022).k(0.02).col(7312552).ell(0.22, 0.15, 0.14, 0.16, 0.15, 0.16).cone(0.22, 0.31, 0.14, 0.08, 0.1, 0.035, 0.012).k(0).col(IW3).cyl(0.22, 0.35, 0.14, 0.11, 0.018, 8e-3).ball(0.22, 0.385, 0.14, 0.028);
      });
      prop("vase", 28, (m) => {
        m.k(0).col(IW2).cyl(0, 0.2, 0, 0.06, 0.2, 0.01).cyl(0, 0.025, 0, 0.2, 0.03, 0.012).col(IW).cyl(0, 0.4, 0, 0.23, 0.03, 0.015).k(0.02).col(5215408, 0.05).ell(0, 0.54, 0, 0.12, 0.12, 0.12).cone(0, 0.67, 0, 0.055, 0.085, 0.05, 0.01).k(0).col(15267578).torus(0, 0.55, 0, 0.116, 0.016);
        m.col(LEAF).cap(0, 0.7, 0, -0.13, 0.92, 0.03, 0.018).cap(0, 0.7, 0, 0.12, 0.95, -0.02, 0.018).cap(0, 0.7, 0, 0.01, 1.02, 0.02, 0.018).ell(-0.05, 0.8, 0.06, 0.07, 0.03, 0.04).ell(0.08, 0.82, 0.04, 0.07, 0.03, 0.04).col(15895168).ball(-0.14, 0.95, 0.03, 0.072).col(16764770).ball(0.13, 0.98, -0.02, 0.072).col(16773334).ball(0.01, 1.06, 0.02, 0.078).col(15771978).ball(0.01, 1.09, 0.07, 0.03).ball(-0.14, 0.97, 0.09, 0.026).col(13128252).ball(0.13, 1, 0.04, 0.026);
      });
      prop("lantern_table", 30, (m) => {
        legs(m.k(0), 0.2, 0.2, 0.4, 0.034);
        m.col(IW).box(0, 0.42, 0, 0.29, 0.03, 0.29, 0.02).col(15787212).box(0, 0.45, 0, 0.17, 0.01, 0.17, 4e-3, { rot: [0, 45, 0] }).col(BR).cyl(0, 0.48, 0, 0.115, 0.03, 0.01);
        for (const a of [45, 135, 225, 315]) m.cap(Math.sin(a / D6) * 0.1, 0.5, Math.cos(a / D6) * 0.1, Math.sin(a / D6) * 0.1, 0.8, Math.cos(a / D6) * 0.1, 0.017);
        m.col(WARM2, 0.85).cyl(0, 0.64, 0, 0.088, 0.13, 0.03).col(16751162, 1).ell(0, 0.62, 0.05, 0.045, 0.08, 0.045).col(BR).cyl(0, 0.81, 0, 0.125, 0.018, 8e-3).cone(0, 0.87, 0, 0.1, 0.03, 0.05, 0.01).torus(0, 0.97, 0, 0.06, 0.016, { rot: [90, 0, 0] }).col(5210298).box(0.2, 0.465, 0.19, 0.075, 0.016, 0.06, 8e-3, { rot: [0, 24, 0] });
      });
      prop("furnace", 44, (m) => {
        m.k(0.03).col(12088412).ell(0, 0.32, -0.1, 0.82, 0.92, 0.72).k(0).col(STN3).cyl(0, 0.09, -0.05, 0.94, 0.1, 0.03).col(9855054);
        for (const y of [0.42, 0.74, 1]) m.torus(0, y, -0.1, 0.815 * Math.sqrt(1 - ((y - 0.32) / 0.92) ** 2), 0.03, { sc: [1, 1, 0.88] });
        m.col(STN2).box(0, 0.5, 0.52, 0.36, 0.34, 0.14, 0.05).cyl(0, 0.82, 0.52, 0.36, 0.14, 0.04, { rot: [90, 0, 0] }).col(16747066, 0.95).box(0, 0.5, 0.62, 0.23, 0.22, 0.07, 0.03).cyl(0, 0.7, 0.62, 0.23, 0.07, 0.03, { rot: [90, 0, 0] }).col(16769696, 1).ell(0, 0.46, 0.66, 0.15, 0.15, 0.05).col(16747066, 0.9).ell(-0.62, 0.55, 0.3, 0.1, 0.12, 0.1).ell(0.62, 0.55, 0.3, 0.1, 0.12, 0.1);
        m.col(9855054).cyl(0.1, 1.45, -0.3, 0.19, 0.42, 0.02).col(15251354).cyl(0.1, 1.86, -0.3, 0.23, 0.05, 0.02).col(2762288).cyl(0.1, 1.91, -0.3, 0.14, 0.015, 4e-3).col(IR2).cap(0.3, 0.52, 0.62, 0.86, 0.62, 0.8, 0.025).col(16761466, 0.9).ball(0.27, 0.52, 0.64, 0.08).col(IW).box(-0.72, 0.15, 0.72, 0.2, 0.15, 0.16, 0.02).col(8376524, 0.25).ell(-0.78, 0.38, 0.72, 0.07, 0.09, 0.07).col(15768232, 0.25).ell(-0.62, 0.36, 0.74, 0.06, 0.075, 0.06);
      });
      prop("workbench", 24, (m) => {
        legs(m.k(0), 0.4, 0.24, 0.44, 0.05);
        m.col(IW).box(0, 0.47, 0, 0.49, 0.045, 0.33, 0.015).col(IW2).box(0, 0.2, -0.02, 0.42, 0.025, 0.24, 0.01).col(IR2).box(0.36, 0.57, 0.2, 0.07, 0.06, 0.07, 0.015).box(0.36, 0.57, 0.34, 0.07, 0.06, 0.035, 0.012).cap(0.36, 0.55, 0.32, 0.36, 0.55, 0.46, 0.022).cap(0.28, 0.55, 0.45, 0.44, 0.55, 0.45, 0.016);
        m.col(IW3).cap(-0.36, 0.54, 0.1, -0.1, 0.54, 0.2, 0.024).col(IR).box(-0.08, 0.56, 0.21, 0.05, 0.045, 0.085, 0.012, { rot: [0, -20, 0] }).col(14725200).box(0.06, 0.535, -0.04, 0.12, 0.015, 0.08, 6e-3, { rot: [0, 16, 0] }).col(13918538).cyl(-0.3, 0.6, -0.16, 0.06, 0.08, 0.012).col(IR2).cap(-0.32, 0.66, -0.16, -0.36, 0.82, -0.14, 0.015).cap(-0.28, 0.66, -0.17, -0.24, 0.84, -0.18, 0.015).col(IW3).cap(-0.3, 0.66, -0.15, -0.29, 0.78, -0.13, 0.018).col(5212822).box(-0.2, 0.3, 0.02, 0.13, 0.08, 0.12, 0.02).col(15326400).cap(0.1, 0.27, 0.06, 0.32, 0.27, 0.02, 0.045);
      });
      prop("glassware", 25, (m) => {
        m.k(0).col(IW).box(0, 0.19, -0.04, 0.46, 0.19, 0.3, 0.02).col(IW3).box(0, 0.4, -0.04, 0.49, 0.03, 0.33, 0.012).col(IW2).box(0, 0.2, 0.27, 0.38, 0.12, 0.015, 0.01).box(0, 0.56, -0.27, 0.46, 0.025, 0.1, 8e-3).cap(-0.42, 0.4, -0.3, -0.42, 0.56, -0.3, 0.025).cap(0.42, 0.4, -0.3, 0.42, 0.56, -0.3, 0.025);
        const g = (x, y, z, s, c) => m.col(c, 0.28).k(0.01).ell(x, y + 0.08 * s, z, 0.08 * s, 0.085 * s, 0.08 * s).cone(x, y + 0.19 * s, z, 0.028 * s, 0.05 * s, 0.05 * s, 8e-3).k(0);
        g(-0.34, 0.43, 0.06, 1.1, 8378596);
        g(-0.1, 0.43, 0.12, 0.85, 15775077);
        g(0.13, 0.43, 0.04, 1.2, 15768232);
        g(0.36, 0.43, 0.1, 0.9, 11067552);
        g(-0.26, 0.58, -0.27, 0.9, 12033264);
        g(0, 0.58, -0.27, 1.05, 8378596);
        g(0.26, 0.58, -0.27, 0.9, 16178840);
        m.col(15268863, 0.5).ball(-0.37, 0.57, 0.13, 0.02).ball(0.1, 0.58, 0.12, 0.022).ball(-0.03, 0.71, -0.2, 0.02);
      });
      prop("scroll", 27, (m) => {
        m.k(0).col(IW2).cap(-0.24, 0, 0.12, -0.22, 0.34, 0.06, 0.034).cap(0.24, 0, 0.12, 0.22, 0.34, 0.06, 0.034).cap(-0.24, 0, -0.16, -0.22, 0.44, -0.14, 0.034).cap(0.24, 0, -0.16, 0.22, 0.44, -0.14, 0.034).col(IW).box(0, 0.42, -0.02, 0.38, 0.025, 0.25, 0.012, { rot: [24, 0, 0] });
        m.col(16181446).box(0, 0.455, 0, 0.28, 0.012, 0.2, 5e-3, { rot: [24, 0, 0] }).cyl(-0.29, 0.47, 0, 0.042, 0.21, 0.01, { rot: [114, 0, 0] }).cyl(0.29, 0.47, 0, 0.042, 0.21, 0.01, { rot: [114, 0, 0] }).col(4153236).ell(-0.03, 0.478, -0.02, 0.13, 0.012, 0.05, { rot: [24, 0, 0] }).cap(0.09, 0.485, -0.03, 0.15, 0.53, -0.07, 0.02, 0.012).col(15243850, 0.25).ball(0.12, 0.535, -0.13, 0.03).col(6969964).cap(-0.18, 0.44, 0.1, 0.14, 0.44, 0.1, 0.012).col(2894394).cyl(0.31, 0.5, -0.2, 0.04, 0.035, 0.01).col(15326400).cap(0.31, 0.52, -0.2, 0.37, 0.68, -0.24, 0.014, 0.02);
      });
      prop("chart", 38, (m) => {
        const z = -0.455;
        m.k(0).col(IW2).cap(-0.46, 1.1, z + 0.02, 0.46, 1.12, z + 0.02, 0.032).cap(-0.46, 0.42, z + 0.02, 0.46, 0.43, z + 0.02, 0.032).col(BR).ball(-0.47, 1.1, z + 0.02, 0.042).ball(0.47, 1.12, z + 0.02, 0.042).col(15916980).box(0, 0.77, z, 0.42, 0.33, 0.022, 0.01).col(8370372).box(0, 0.77, z + 0.012, 0.37, 0.27, 0.02, 8e-3);
        m.col(14730884).ell(-0.2, 0.62, z + 0.03, 0.12, 0.075, 0.016).ell(0.2, 0.64, z + 0.03, 0.1, 0.08, 0.016).ell(0.19, 0.92, z + 0.03, 0.11, 0.07, 0.016).ell(-0.18, 0.92, z + 0.03, 0.12, 0.06, 0.016).col(13128252).ball(0, 0.78, z + 0.035, 0.038).cap(-0.14, 0.66, z + 0.035, -0.03, 0.75, z + 0.035, 0.013).cap(0.03, 0.76, z + 0.035, 0.14, 0.68, z + 0.035, 0.013).col(4153236).ball(0.31, 0.55, z + 0.03, 0.03).ball(-0.31, 0.98, z + 0.03, 0.022);
      });
      prop("stove_salt", 27, (m) => {
        m.k(0.03).col(12882030).cyl(0, 0.19, 0, 0.43, 0.21, 0.06).k(0).col(11040344).torus(0, 0.36, 0, 0.41, 0.035).col(2760744).ell(0, 0.16, 0.38, 0.17, 0.15, 0.09).col(16747066, 0.95).ell(0, 0.13, 0.42, 0.125, 0.1, 0.06).col(FIRE22, 1).ell(0, 0.11, 0.45, 0.07, 0.06, 0.045).col(7697018).cyl(0, 0.43, 0, 0.46, 0.045, 0.015).col(5920866).torus(0, 0.47, 0, 0.43, 0.035).col(14216950, 0.12).cyl(0, 0.465, 0, 0.4, 0.015, 5e-3);
        m.k(0.03).col(SALT).ell(-0.16, 0.48, -0.1, 0.19, 0.07, 0.15).ell(0.18, 0.48, 0.08, 0.15, 0.055, 0.13).k(0).col(IW3).cap(0.12, 0.5, 0.1, 0.44, 0.86, 0.2, 0.024).col(IW).box(0.1, 0.49, 0.09, 0.09, 0.02, 0.05, 0.01, { rot: [0, -20, -40] }).col(IW2).cap(-0.42, 0.05, 0.36, -0.16, 0.06, 0.52, 0.045).cap(-0.46, 0.05, 0.24, -0.24, 0.13, 0.5, 0.04);
      });
      prop("orrery", 42, (m) => {
        m.bone("a", [0, 0.96, 0]).bone("b", [0, 0.9, 0]);
        m.on("root").k(0).col(IW2).cyl(0, 0.04, 0, 0.3, 0.05, 0.02).col(IW).cone(0, 0.15, 0, 0.17, 0.07, 0.08, 0.02).col(BR).cap(0, 0.2, 0, 0, 0.96, 0, 0.034, 0.024).torus(0, 0.5, 0, 0.045, 0.02).torus(0, 0.86, 0, 0.44, 0.016).col(16766826, 1).ball(0, 1, 0, 0.13);
        m.on("a").col(BR).cap(0, 0.94, 0, 0.4, 0.97, 0.14, 0.02).cap(0.4, 0.97, 0.14, 0.4, 1.06, 0.14, 0.016).col(6264024, 0.12).ball(0.4, 1.1, 0.14, 0.082).col(15266042, 0.3).ball(0.49, 1.14, 0.16, 0.03).on("b").col(BR).cap(0, 0.9, 0, -0.32, 0.9, 0.26, 0.02).cap(-0.32, 0.9, 0.26, -0.32, 1, 0.26, 0.016).col(15235167, 0.1).ball(-0.32, 1.05, 0.26, 0.07).on("a").col(BR).cap(0, 0.94, 0, -0.24, 0.96, -0.32, 0.018).cap(-0.24, 0.96, -0.32, -0.24, 1.12, -0.32, 0.015).col(9097396, 0.1).ball(-0.24, 1.18, -0.32, 0.09).col(15785134).torus(-0.24, 1.18, -0.32, 0.125, 0.016, { rot: [18, 0, 14] });
      }, (t) => ({ a: { r: [0, t * 0.3, 0] }, b: { r: [0, -t * 0.45, 0] } }));
      prop("throne", 42, (m) => {
        const a = 8361908, b = 6125202, z = -0.12;
        m.k(0).col(b).box(0, 0.07, 0.06, 0.46, 0.08, 0.42, 0.03).col(a).box(0, 0.28, 0.02, 0.33, 0.15, 0.28, 0.03).box(-0.35, 0.42, 0.02, 0.075, 0.24, 0.28, 0.03).box(0.35, 0.42, 0.02, 0.075, 0.24, 0.28, 0.03).box(0, 0.84, z - 0.14, 0.34, 0.56, 0.07, 0.04).cone(0, 1.5, z - 0.14, 0.3, 0.05, 0.17, 0.03, { sc: [1, 1, 0.3] });
        m.k(0.01).col(11026522).box(0, 0.45, 0.06, 0.25, 0.045, 0.22, 0.035).box(0, 0.86, z - 0.06, 0.23, 0.32, 0.03, 0.025).k(0).col(BR).ball(-0.35, 0.7, 0.28, 0.07).ball(0.35, 0.7, 0.28, 0.07).torus(0, 1.4, z - 0.06, 0.13, 0.03, { rot: [90, 0, 0] }).col(16767370, 0.5).ball(0, 1.4, z - 0.06, 0.06).col(BR);
        for (let i = 0; i < 5; i++) {
          const q = (-60 + i * 30) / D6;
          m.cap(Math.sin(q) * 0.17, 1.4 + Math.cos(q) * 0.17, z - 0.06, Math.sin(q) * 0.25, 1.4 + Math.cos(q) * 0.25, z - 0.06, 0.022, 0.01);
        }
        m.k(0.02).col(15764092).cap(-0.36, 0.15, 0.3, -0.42, 0.5, 0.34, 0.045, 0.03).cap(-0.4, 0.36, 0.33, -0.3, 0.54, 0.38, 0.035, 0.024).cap(0.34, 1, z - 0.1, 0.46, 1.24, z - 0.06, 0.045, 0.028).cap(0.4, 1.12, z - 0.08, 0.36, 1.34, z - 0.04, 0.035, 0.024).k(0).col(16049878).ell(0.34, 0.14, 0.42, 0.09, 0.05, 0.07).ell(-0.2, 0.16, 0.44, 0.06, 0.035, 0.05);
      });
      prop("cradle", 28, (m) => {
        m.bone("bed", [0, 0.1, 0]).on("bed");
        m.k(0).col(IW3).ell(0, 0.34, 0, 0.3, 0.27, 0.44).box(0, 0.68, 0.1, 0.5, 0.26, 0.52, 0.02, { sub: true });
        inside(m, () => m.k(0.02).col(16777215).ell(0, 0.42, -0.2, 0.17, 0.08, 0.11).col(6533868).ell(0, 0.41, 0.12, 0.235, 0.13, 0.28).k(0).col(16766822).cap(-0.2, 0.49, 0.02, 0.2, 0.49, 0.02, 0.03));
        star(m.col(16766822), 0, 0.56, 0.16, 0.09, 0.032, { rot: [0, 0, 0] });
        m.col(IW).torus(0, 0.43, 0.02, 0.285, 0.036, { sc: [1, 1, 1.44] }).cyl(0, 0.5, -0.38, 0.25, 0.035, 0.015, { rot: [90, 0, 0] }).col(IW2);
        for (const z of [0.26, -0.26]) line3(m, arc(4, (f) => {
          const q = -0.8 + f * 1.6;
          return [Math.sin(q) * 0.38, 0.44 - Math.cos(q) * 0.4, z];
        }), 0.04);
        m.on("root").col(BR).cap(-0.34, 0.02, -0.42, -0.32, 1.02, -0.4, 0.028).cap(-0.32, 1.02, -0.4, 0, 1.06, -0.12, 0.024).col(15127208).cap(0, 1.05, -0.12, 0, 0.96, -0.12, 0.014).col(16773296, 0.9);
        star(m, 0, 0.88, -0.12, 0.095, 0.034);
      }, (t) => ({ bed: { r: [0, 0, Math.sin(t * 1.2) * 0.07] } }));
      prop("mirror_stand", 38, (m) => {
        m.k(0).col(IW2).cap(-0.3, 0.02, 0.14, -0.27, 0.4, 0, 0.034).cap(-0.3, 0.02, -0.14, -0.27, 0.4, 0, 0.034).cap(0.3, 0.02, 0.14, 0.27, 0.4, 0, 0.034).cap(0.3, 0.02, -0.14, 0.27, 0.4, 0, 0.034).cap(-0.27, 0.4, 0, -0.27, 0.84, 0, 0.034).cap(0.27, 0.4, 0, 0.27, 0.84, 0, 0.034).col(BR).torus(0, 0.74, 0, 0.23, 0.042, { rot: [84, 0, 0], sc: [1, 1, 1.6] }).ball(0, 1.14, 0.03, 0.05).ball(-0.27, 0.87, 0, 0.042).ball(0.27, 0.87, 0, 0.042).col(12574960, 0.22).ell(0, 0.74, 0, 0.22, 0.36, 0.03, { rot: [-6, 0, 0] }).col(16777215, 0.5).cap(-0.09, 0.66, 0.045, -0.02, 0.9, 0.02, 0.024).cap(-0.02, 0.6, 0.05, 0.02, 0.72, 0.04, 0.016);
        m.k(0.02).col(15235167).cap(0.27, 0.86, 0.02, 0.36, 0.56, 0.06, 0.042, 0.03).cap(0.27, 0.86, 0.02, 0.22, 0.6, 0.07, 0.035, 0.024);
      });
      prop("books", 27, (m) => {
        m.k(0);
        const B2 = (x, y, z, w, d, c, a) => m.col(c).box(x, y, z, w, 0.045, d, 0.014, { rot: [0, a, 0] }).col(16511708).box(x + Math.sin(a / D6) * 0.025, y, z + Math.cos(a / D6) * 0.025, w - 0.025, 0.026, d - 2e-3, 4e-3, { rot: [0, a, 0] });
        B2(-0.17, 0.045, -0.08, 0.21, 0.16, 5211848, 8);
        B2(-0.16, 0.135, -0.08, 0.2, 0.15, 13915452, -10);
        B2(-0.18, 0.225, -0.07, 0.185, 0.14, 5810310, 14);
        B2(-0.16, 0.315, -0.08, 0.175, 0.135, 16040534, -4);
        B2(0.23, 0.045, 0.12, 0.19, 0.145, 11568336, -18);
        B2(0.24, 0.135, 0.12, 0.18, 0.135, 15769688, 6);
        m.col(5810310).box(0.03, 0.16, 0.2, 0.045, 0.16, 0.13, 0.014, { rot: [0, 12, 30] });
        m.col(16511708).box(-0.27, 0.385, -0.06, 0.115, 0.018, 0.12, 6e-3, { rot: [0, 12, 9] }).box(-0.06, 0.385, -0.09, 0.115, 0.018, 0.12, 6e-3, { rot: [0, 12, -9] }).col(16183524).cyl(0.26, 0.235, 0.1, 0.05, 0.055, 0.012).col(FIRE4, 1).ell(0.26, 0.34, 0.1, 0.034, 0.06, 0.034);
      });
      prop("pillar", 32, (m) => {
        m.k(0).col(STN3).box(0, 0.08, 0, 0.36, 0.09, 0.36, 0.03).col(STN2).cyl(0, 0.21, 0, 0.31, 0.055, 0.025).col(STN).cyl(0, 0.72, 0, 0.235, 0.5, 0.02);
        m.col(STN2);
        for (let i = 0; i < 8; i++) {
          const q = i * 0.785 + 0.39;
          m.cap(Math.sin(q) * 0.225, 0.28, Math.cos(q) * 0.225, Math.sin(q) * 0.225, 1.14, Math.cos(q) * 0.225, 0.032);
        }
        m.col(BR).torus(0, 0.72, 0, 0.25, 0.03).col(STN2).cone(0, 1.26, 0, 0.24, 0.3, 0.07, 0.02).col(STN).box(0, 1.38, 0, 0.31, 0.06, 0.31, 0.03).col(7319180).ell(-0.22, 0.17, 0.24, 0.16, 0.05, 0.1).col(STN3).box(0.26, 1.43, 0.24, 0.08, 0.05, 0.08, 0.02, { rot: [20, 40, 10] });
      });
      prop("brazier_off", 28, (m) => {
        m.k(0).col(IR);
        for (const a of [20, 140, 260]) m.cap(Math.sin(a / D6) * 0.25, 0, Math.cos(a / D6) * 0.25, Math.sin(a / D6) * 0.1, 0.44, Math.cos(a / D6) * 0.1, 0.036, 0.03);
        m.k(0.01).col(9144462).cone(0.01, 0.48, 0, 0.13, 0.29, 0.09, 0.03, { rot: [0, 0, 6] }).col(10657700).torus(0, 0.565, 0, 0.27, 0.032, { rot: [0, 0, 6] }).k(0.02).col(4998994).ell(0, 0.55, 0, 0.22, 0.05, 0.22).k(0).col(8025216).ball(-0.08, 0.59, 0.05, 0.075).ball(0.09, 0.6, -0.02, 0.07).col(3814720).cap(-0.14, 0.6, -0.1, 0.12, 0.66, 0.08, 0.032, 0.02);
      });
      prop("rubble", 20, (m) => {
        m.k(0.015).col(STN).box(-0.15, 0.13, -0.05, 0.23, 0.16, 0.2, 0.045, { rot: [12, 24, -16] }).col(STN3).box(0.2, 0.1, 0.06, 0.18, 0.13, 0.16, 0.04, { rot: [-10, -30, 14] }).col(12766422).box(-0.01, 0.31, -0.08, 0.15, 0.1, 0.13, 0.035, { rot: [18, 40, 12] }).k(0).col(STN2).box(-0.27, 0.06, 0.26, 0.1, 0.07, 0.09, 0.025, { rot: [0, 20, 10] }).col(STN).box(0.1, 0.05, 0.33, 0.09, 0.06, 0.07, 0.02, { rot: [0, 50, 0] }).col(STN2).box(0.39, 0.05, 0.28, 0.065, 0.055, 0.065, 0.018, { rot: [0, 10, 10] });
      });
      prop("chain", 31, (m) => {
        m.k(0).col(9078670).ball(-0.2, 0.2, -0.12, 0.215).col(12894404).ell(-0.27, 0.32, -0.02, 0.06, 0.04, 0.05).col(11315630).torus(-0.06, 0.42, -0.1, 0.06, 0.028, { rot: [90, 30, 0] });
        for (let i = 0; i < 15; i++) {
          const f = i / 14, q = 2.2 - f * 5.4, r = 0.3 - f * 0.05, x = 0.1 + Math.sin(q) * r + f * 0.1, z = 0.08 + Math.cos(q) * r * 0.85;
          m.col(i % 2 ? 11315630 : 13157572).torus(x, 0.05 + (i % 2 ? 0.025 : 0) + (i < 2 ? 0.2 - i * 0.1 : 0), z, 0.068, 0.03, { rot: [i % 2 ? 62 : 6, (q + 1.57) * D6, 0] });
        }
      });
      prop("gear", 32, (m) => {
        const y = 0.43, r = [74, 0, 0], n = 10;
        m.k(0).col(12880466).cyl(0, y, 0, 0.33, 0.05, 0.015, { rot: r }).col(BR);
        for (let i = 0; i < n; i++) {
          const q = i * 6.2832 / n;
          m.box(Math.sin(q) * 0.36, y + Math.cos(q) * 0.36 * 0.961, -Math.cos(q) * 0.36 * 0.276, 0.055, 0.055, 0.07, 0.012, { rot: [-16, 0, -q * D6] });
        }
        m.col(9265728).torus(0, y + 0.012, 0.045, 0.24, 0.03, { rot: r }).col(IR2).cyl(0, y + 0.014, 0.05, 0.09, 0.05, 0.012, { rot: r }).col(3091e3).cyl(0, y + 0.02, 0.075, 0.045, 0.045, 6e-3, { rot: r }).col(IR).cyl(0.36, 0.07, 0.26, 0.16, 0.035, 0.012).col(IR2);
        for (let i = 0; i < 8; i++) {
          const q = i * 0.785;
          m.box(0.36 + Math.sin(q) * 0.17, 0.07, 0.26 + Math.cos(q) * 0.17, 0.03, 0.035, 0.03, 8e-3, { rot: [0, q * D6, 0] });
        }
        m.cyl(0.36, 0.1, 0.26, 0.05, 0.03, 8e-3);
      });
      prop("lens_big", 31, (m) => {
        const y = 0.66;
        m.k(0).col(STN3).box(0, 0.07, 0, 0.36, 0.08, 0.26, 0.03).col(BR).cap(-0.33, 0.1, 0, -0.42, 0.66, 0, 0.042).cap(0.33, 0.1, 0, 0.42, 0.66, 0, 0.042).torus(0, y, 0, 0.42, 0.046, { rot: [90, 0, 0] }).ball(-0.44, y, 0, 0.06).ball(0.44, y, 0, 0.06).col(11066600, 0.24).cyl(0, y, 0, 0.39, 0.035, 0.02, { rot: [90, 0, 0] }).col(8372436, 0.2).torus(0, y, 0.035, 0.3, 0.024, { rot: [90, 0, 0] }).torus(0, y, 0.04, 0.2, 0.024, { rot: [90, 0, 0] }).col(15006719, 0.5).ell(0, y, 0.04, 0.115, 0.115, 0.045).col(3103344);
        line3(m, [[-0.06, 1.03, 0.05], [0.03, 0.9, 0.055], [-0.02, 0.8, 0.06], [0.08, 0.7, 0.085]], 0.014);
      });
      prop("machinery", 29, (m) => {
        m.k(0).col(7236724).box(-0.02, 0.34, -0.12, 0.4, 0.34, 0.24, 0.03).col(IR).box(0, 0.04, -0.02, 0.48, 0.05, 0.4, 0.015).col(BR).cap(0.3, 0.6, -0.18, 0.3, 1.12, -0.18, 0.06).cap(0.3, 1.12, -0.18, -0.12, 1.12, -0.18, 0.06).cap(-0.12, 1.12, -0.18, -0.12, 0.7, -0.18, 0.06).ball(0.3, 1.12, -0.18, 0.08).ball(-0.12, 1.12, -0.18, 0.08).col(15787212).cyl(-0.2, 0.5, 0.13, 0.1, 0.025, 0.01, { rot: [90, 0, 0] }).col(BR).torus(-0.2, 0.5, 0.15, 0.1, 0.02, { rot: [90, 0, 0] }).col(13128252).cap(-0.2, 0.5, 0.17, -0.15, 0.55, 0.17, 0.014);
        const y = 0.32, x = 0.2;
        m.col(12880466).cyl(x, y, 0.17, 0.18, 0.035, 0.01, { rot: [90, 0, 0] });
        for (let i = 0; i < 9; i++) {
          const q = i * 0.698;
          m.box(x + Math.sin(q) * 0.2, y + Math.cos(q) * 0.2, 0.17, 0.035, 0.04, 0.035, 8e-3, { rot: [0, 0, -q * D6] });
        }
        m.col(IR2).cyl(x, y, 0.21, 0.06, 0.03, 8e-3, { rot: [90, 0, 0] }).col(12880466).cyl(-0.16, 0.2, 0.18, 0.1, 0.035, 0.01, { rot: [90, 0, 0] });
        for (let i = 0; i < 7; i++) {
          const q = i * 0.898 + 0.3;
          m.box(-0.16 + Math.sin(q) * 0.115, 0.2 + Math.cos(q) * 0.115, 0.18, 0.028, 0.03, 0.035, 6e-3, { rot: [0, 0, -q * D6] });
        }
        m.col(16751178, 0.8).ball(-0.34, 0.62, 0.1, 0.05).col(IR2).cap(-0.36, 0.7, -0.16, -0.46, 0.98, -0.12, 0.026).col(13128252).ball(-0.47, 1, -0.12, 0.055);
      });
      prop("ribs", 58, (m) => {
        const c = [16183520, 15129803];
        m.k(0.03).col(13616566);
        for (let i = 0; i < 7; i++) m.ell(-1.28 + i * 0.42, 0.05, 0.02, 0.17, 0.13, 0.15);
        for (const [z0, k, dx] of [[-0.36, 0.9, 0.1], [0.32, 1, 0]]) for (let i = 0; i < 6; i++) {
          const x = -1.32 + i * 0.47 + dx, h = [0.72, 1.08, 1.3, 1.26, 1, 0.62][i] * k, e = i === 4 && z0 > 0 ? 0.55 : 1;
          m.k(0.02).col(c[(i + (z0 > 0 ? 0 : 1)) % 2]);
          line3(m, arc(6, (f) => {
            f *= e;
            return [x - 0.1 + Math.sin(f * 1.9) * 0.1 + f * f * 0.4, 0.02 + Math.sin(f * 1.62) * h, z0 * (1 - f * f * 0.72)];
          }), 0.088, e < 1 ? 0.07 : 0.04);
        }
        m.k(0).col(8367770).ell(-0.9, 0.15, 0.06, 0.16, 0.05, 0.12).ell(0.55, 0.15, 0.06, 0.14, 0.05, 0.11);
      });
      prop("polyp", 22, (m) => {
        const s = (x, z, h, a, b, r, g) => {
          m.col(11561100);
          line3(m, arc(3, (f) => [x + a * f * f, f * h, z + b * f * f]), r, r * 0.6);
          m.col(7336168, g).ball(x + a, h + 0.03, z + b, r * 1.25);
        };
        m.k(0.03).col(9063020).ell(0, 0.05, 0, 0.34, 0.11, 0.3);
        s(0, -0.02, 0.82, 0.05, -0.03, 0.085, 0.8);
        s(-0.14, 0.04, 0.56, -0.18, 0.06, 0.07, 0.7);
        s(0.15, 0.02, 0.62, 0.2, 0.02, 0.072, 0.7);
        s(0.02, 0.14, 0.36, 0.06, 0.16, 0.06, 0.8);
      }, (t) => ({ root: { r: [Math.sin(t * 0.9) * 0.03, 0, Math.sin(t * 0.7) * 0.04] } }));
      prop("memory_frame", 40, (m) => {
        const y = 0.82;
        m.k(0).col(BR).box(0, y + 0.34, 0, 0.46, 0.05, 0.05, 0.02).box(0, y - 0.34, 0, 0.46, 0.05, 0.05, 0.02).box(-0.42, y, 0, 0.05, 0.38, 0.05, 0.02).box(0.42, y, 0, 0.05, 0.38, 0.05, 0.02).ball(-0.42, y + 0.34, 0.02, 0.08).ball(0.42, y + 0.34, 0.02, 0.08).ball(-0.42, y - 0.34, 0.02, 0.08).ball(0.42, y - 0.34, 0.02, 0.08);
        star(m.col(16179360, 0.2), 0, y + 0.42, 0.02, 0.1, 0.032);
        m.col(5921472, 0.4).box(0, y, 0, 0.38, 0.3, 0.025, 8e-3).col(9081066, 0.5).box(0, y - 0.17, 0.012, 0.37, 0.12, 0.025, 8e-3).col(16770728, 0.9).ball(0.17, y + 0.13, 0.012, 0.075).col(15001343, 0.6).ball(-0.13, y - 0.04, 0.02, 0.055).cone(-0.13, y - 0.16, 0.02, 0.08, 0.035, 0.08, 0.02).ball(0.02, y - 0.09, 0.02, 0.042).cone(0.02, y - 0.18, 0.02, 0.06, 0.028, 0.06, 0.015).col(10133744, 0.35).ell(0, 0.05, 0, 0.3, 0.012, 0.16);
      }, (t) => ({ root: { p: [0, Math.sin(t * 1.1) * 0.03, 0], r: [0, Math.sin(t * 0.6) * 0.06, 0] } }));
      prop("sunken_bell", 24, (m) => {
        const r = { rot: [10, 0, -17] };
        m.k(0.02).col(6467738).cone(0, 0.36, 0, 0.43, 0.31, 0.28, 0.05, r).ell(0.11, 0.63, 0.03, 0.285, 0.21, 0.285, r).k(0).col(13603922).torus(-0.02, 0.2, -0.01, 0.435, 0.052, r).torus(0.055, 0.43, 0, 0.365, 0.034, r).col(5215620).torus(0.19, 0.88, 0.06, 0.09, 0.042, { rot: [90, 30, -17] }).k(0.05).col(13157532).ell(-0.12, 0, 0.16, 0.44, 0.1, 0.34).k(0).col(16510685).cone(0.2, 0.5, 0.34, 0.065, 0.035, 0.04, 0.01, { rot: [70, 20, 0] }).cone(0.31, 0.41, 0.3, 0.055, 0.03, 0.035, 0.01, { rot: [70, 30, 0] }).cone(0.09, 0.39, 0.38, 0.06, 0.032, 0.035, 0.01, { rot: [70, 0, 0] }).col(15760496).cap(-0.36, 0.06, 0.3, -0.44, 0.3, 0.32, 0.05, 0.034).cap(-0.4, 0.18, 0.31, -0.3, 0.33, 0.36, 0.04, 0.03);
      });
    }
  });

  // js/models/props3.js
  var props3_exports = {};
  var init_props3 = __esm({
    "js/models/props3.js"() {
      init_sdf();
      init_props1();
      prop("otoshi", 26, (m) => {
        m.k(0).col(14239791).ell(0, 0.16, 0, 0.15, 0.14, 0.15).col(16774108).torus(0, 0.16, 0, 0.148, 0.02).col(4861740).cyl(0, 0.3, 0, 0.06, 0.016, 4e-3).cyl(0, 0.025, 0, 0.07, 0.016, 4e-3).col(15905857).torus(0, 0.36, 0, 0.04, 0.012, { rot: [90, 0, 0] });
      });
      prop("kinomi", 32, (m, v) => {
        const c = { oren: 15768122, sitrus: 16175178, pecha: 16162992, cheri: 14235695, chesto: 5925568, rawst: 5941386, aspear: 15128682, persim: 15773888, lum: 8044634, leppa: 15231546 }[v.c] || 14239791;
        m.k(0.03).col(5020232).ball(0, 0.3, 0, 0.22).ball(0.14, 0.24, 0.06, 0.15).ball(-0.14, 0.25, -0.03, 0.16).ball(0.02, 0.45, -0.02, 0.15).k(0).col(8017208).cap(0, 0, 0, 0, 0.2, 0, 0.04);
        if (!v.no) {
          m.col(c);
          for (const [x, y, z] of [[0.1, 0.34, 0.2], [-0.12, 0.3, 0.17], [0.02, 0.5, 0.12], [0.22, 0.24, 0.13], [-0.02, 0.22, 0.22]]) m.ball(x, y, z, 0.055);
        }
      });
      prop("edagi", 34, (m) => {
        m.k(0.01).col(8017208).cap(0, 0, 0, 0.02, 0.34, 0, 0.05, 0.035).k(0.04).col(7323754).ball(0, 0.46, 0, 0.22).ball(0.13, 0.36, 0.06, 0.13).ball(-0.12, 0.38, 0.04, 0.14).k(0).col(15914074).ball(0.02, 0.56, 0.17, 0.03).ball(-0.1, 0.46, 0.18, 0.03);
      });
      prop("wareiwa", 34, (m) => {
        m.k(0.05).col(10521720).box(0, 0.22, 0, 0.26, 0.2, 0.24, 0.08, { rot: [0, 18, 4] }).k(0.02).col(9074790).box(0.16, 0.12, 0.14, 0.12, 0.11, 0.1, 0.04, { rot: [0, 40, 0] }).k(0).col(5917760).cap(-0.1, 0.42, 0.05, 0.02, 0.25, 0.23, 0.012, 0.01).cap(0.02, 0.25, 0.23, -0.06, 0.1, 0.25, 0.01, 0.01).cap(0.02, 0.25, 0.23, 0.14, 0.2, 0.22, 0.01, 8e-3);
      });
      prop("ooiwa", 34, (m) => {
        m.k(0.06).col(10130572).ell(0, 0.34, 0, 0.38, 0.34, 0.36).k(0.02).col(8040570).ell(-0.08, 0.64, -0.04, 0.2, 0.06, 0.18);
      });
      for (const [k, c] of [["r", 14698042], ["g", 5025626], ["b", 4881120]]) {
        prop("ito_" + k, 34, (m) => {
          m.k(0).col(9067066).cap(-0.44, 0, 0, -0.44, 0.8, 0, 0.035).cap(0.44, 0, 0, 0.44, 0.8, 0, 0.035).col(c, 0.35);
          for (let i = 0; i < 5; i++) m.cap(-0.44, 0.1 + i * 0.15, 0, 0.44, 0.17 + i * 3 % 5 * 0.14, 0, 0.03);
        });
        prop("wheel_" + k, 36, (m, v) => {
          m.k(0).col(9067066).box(0, 0.06, 0, 0.24, 0.04, 0.12, 0.01).cap(-0.16, 0.06, 0, 0, 0.42, 0.04, 0.03).cap(0.16, 0.06, 0, 0, 0.42, 0.04, 0.03).col(11567184).torus(0, 0.42, 0.1, 0.24, 0.026, { rot: [90, 0, 0] });
          for (let i = 0; i < 4; i++) {
            const a = i * 0.785 + (v.on ? 0.4 : 0);
            m.cap(Math.cos(a) * 0.23, 0.42 + Math.sin(a) * 0.23, 0.1, -Math.cos(a) * 0.23, 0.42 - Math.sin(a) * 0.23, 0.1, 0.014);
          }
          m.col(c, v.on ? 0.6 : 0.2).cyl(0, 0.42, 0.1, 0.06, 0.05, 0.01, { rot: [90, 0, 0] }).torus(0, 0.42, 0.1, 0.2, 0.02, { rot: [90, 0, 0] });
        });
      }
      prop("kusa", 30, (m) => {
        m.k(0.012);
        const B2 = [[-0.3, 0.1, -0.42, 0.5, 1], [-0.12, 0.16, -0.16, 0.62, 0], [0.08, 0.1, 0.02, 0.58, 1], [0.28, 0.14, 0.4, 0.52, 0], [-0.2, -0.14, -0.34, 0.56, 0], [0.02, -0.16, 0.06, 0.66, 1], [0.22, -0.12, 0.3, 0.56, 0], [-0.36, -0.02, -0.5, 0.42, 0], [0.38, 0, 0.5, 0.44, 1], [-0.05, 0.02, -0.05, 0.7, 1]];
        B2.forEach(([x, z, X, h, c]) => {
          m.col(c ? 4630602 : 3707208).cap(x, 0, z, (x + X) / 2 + x * 0.1, h * 0.55, z, 0.06, 0.05).col(c ? 9625702 : 7392344).cap((x + X) / 2 + x * 0.1, h * 0.55, z, X, h, z + 0.04, 0.048, 0.012);
        });
      });
      model("fune", { res: 96, h: 1.5 }, (m) => {
        const hull = 2375786, red = 12862255, wh = 16183263, wd = 12093276, gl = 16769184, br = 14197322;
        m.k(0.03).col(hull).cap(0, 0.16, -0.62, 0, 0.18, 0.55, 0.2, 0.21).k(0.05).cap(0, 0.24, 0.5, 0, 0.42, 0.92, 0.14, 0.03).k(0.02).cap(0, 0.3, -0.6, 0, 0.34, -0.82, 0.19, 0.1);
        m.k(0).col(red).box(0, 0.02, 0.02, 0.24, 0.035, 0.72, 0.02);
        m.col(wh).box(0, 0.335, -0.04, 0.215, 0.012, 0.66, 8e-3).cap(-0.2, 0.37, 0.5, 0, 0.46, 0.9, 0.014).cap(0.2, 0.37, 0.5, 0, 0.46, 0.9, 0.014).cap(-0.2, 0.37, 0.5, -0.2, 0.37, -0.66, 0.014).cap(0.2, 0.37, 0.5, 0.2, 0.37, -0.66, 0.014);
        m.k(0).col(wd).box(0, 0.35, -0.02, 0.19, 0.012, 0.62, 6e-3);
        m.k(0.012).col(wh).box(0, 0.46, -0.1, 0.15, 0.1, 0.42, 0.03).box(0, 0.63, -0.14, 0.115, 0.07, 0.28, 0.03).box(0, 0.75, 0, 0.085, 0.05, 0.11, 0.025);
        for (let i = 0; i < 6; i++) m.k(0).col(gl, 0.8).ball(0.152, 0.47, -0.44 + i * 0.135, 0.026, { mir: true });
        for (let i = 0; i < 4; i++) m.col(gl, 0.8).ball(0.117, 0.64, -0.34 + i * 0.13, 0.02, { mir: true });
        m.col(8372432, 0.2).box(0, 0.765, 0.1, 0.07, 0.02, 0.02, 8e-3);
        for (const z of [-0.2, -0.38]) m.k(8e-3).col(red).cyl(0, 0.82, z, 0.05, 0.13, 0.012).col(wh).cyl(0, 0.86, z, 0.052, 0.022, 6e-3).col(2301998).cyl(0, 0.95, z, 0.042, 0.014, 6e-3);
        m.k(0).col(wd).cap(0, 0.4, 0.5, 0, 1.24, 0.46, 0.018, 0.012).cap(0, 0.4, -0.66, 0, 1.1, -0.66, 0.016, 0.01);
        m.col(5916210).cap(0, 1.22, 0.46, 0, 1, -0.1, 5e-3).cap(0, 1, -0.1, 0, 1.08, -0.66, 5e-3).cap(0, 1.22, 0.46, 0, 0.5, 0.92, 5e-3);
        const L = [[0, 1.14, 0.3, 0], [0, 1.06, 0.12, 1], [0, 1, -0.05, 2], [0, 1, -0.24, 0], [0, 1.02, -0.44, 1], [0, 1, 0.6, 1], [0, 0.78, 0.74, 2]];
        for (const [x, y, z, i] of L) m.k(0).col([16751210, 16767370, 10150088][i], 0.9).ell(x, y - 0.05, z, 0.034, 0.04, 0.034).col(br).ball(x, y, z, 0.012);
        m.col(gl, 1).ball(0, 1.28, 0.46, 0.04);
        m.k(0).col(red).box(0.05, 1.12, -0.67, 0.055, 0.035, 6e-3, 3e-3);
      });
    }
  });

  // js/models/shops.js
  var shops_exports = {};
  function roof(m, { h, hw }, c, c2, line5) {
    const z0 = -h / 2 + 0.04, hd = h / 2 + 0.02;
    m.k(0).col(c).box(0, 1.34, z0, hw + 0.1, 0.09, hd + 0.1, 0.03);
    m.col(c2).box(0, 1.4, z0, hw - 0.1, 0.05, hd - 0.1, 0.02);
    m.col(c).box(0, 1.45, z0 + hd, hw + 0.12, 0.1, 0.07, 0.03).box(0, 1.45, z0 - hd, hw + 0.12, 0.1, 0.07, 0.03).box(hw + 0.05, 1.45, z0, 0.07, 0.1, hd + 0.08, 0.03).box(-hw - 0.05, 1.45, z0, 0.07, 0.1, hd + 0.08, 0.03);
    m.col(line5).box(0, 1.555, z0 + hd, hw + 0.1, 0.02, 0.035, 0.01);
  }
  var P4, WH2, GR, DK, base2, MISE, YU;
  var init_shops = __esm({
    "js/models/shops.js"() {
      init_props1();
      P4 = { paint: true };
      WH2 = 16251126;
      GR = 13225684;
      DK = 3818064;
      base2 = (M4, v, wall, foot) => {
        const w = v.w || 6, h = v.h || 4, hw = w / 2;
        return { w, h, hw, dw: v.dc === void 0 ? 0 : 1, dx: -hw + (v.dc ?? (v.door ?? 2) + 0.5) };
      };
      MISE = prop("mise_b", 60, (m, v) => {
        const o = base2(m, v), { w, h, hw, dx, dw } = o, BL = 2386120, B2 = 4163300, LB = 10473718, YE = 16765514;
        MISE.opt.res = Math.round(Math.max(w + 0.5, h + 0.5) * 11.5);
        m.k(0).col(WH2).box(0, 0.64, -h / 2, hw - 0.08, 0.64, h / 2 - 0.06, 0.02).col(GR).box(0, 0.07, -h / 2 + 0.03, hw - 0.04, 0.08, h / 2 - 0.03, 0.02);
        for (let i = 0; i < w; i++) {
          const x = -hw + i + 0.5;
          if (Math.abs(x - dx) < (dw ? 0.9 : 0.4)) continue;
          m.col(16773320, 0.3).box(x, 0.52, -0.05, 0.42, 0.36, 0.04, 0.01);
          m.col([15231578, 5945482, 15906890, 6982368][i % 4], 0.35).box(x - 0.18, 0.36, -0.02, 0.11, 0.1, 0.035, 0.01).box(x + 0.14, 0.37, -0.02, 0.13, 0.11, 0.035, 0.01);
          m.col([15906890, 6982368, 15231578, 5945482][i % 4], 0.35).box(x, 0.62, -0.02, 0.2, 0.07, 0.035, 0.01);
          m.col(GR).box(x, 0.5, 5e-3, 0.36, 0.012, 0.02, 4e-3);
        }
        m.col(15330800);
        for (let i = 0; i <= w; i++) m.box(-hw + i + (i === 0 ? 0.1 : i === w ? -0.1 : 0), 0.52, -0, 0.035, 0.42, 0.05, 0.01);
        m.box(0, 0.13, 0, hw - 0.08, 0.035, 0.05, 0.01).box(0, 0.93, 0, hw - 0.08, 0.035, 0.05, 0.01);
        if (dw) m.col(12116722, 0.12).box(dx - 0.41, 0.48, 0.01, 0.385, 0.4, 0.035, 0.01).box(dx + 0.41, 0.48, 0.01, 0.385, 0.4, 0.035, 0.01).col(DK).box(dx, 0.48, 0.045, 0.016, 0.4, 0.012, 4e-3).box(dx - 0.82, 0.48, 0.04, 0.02, 0.42, 0.02, 4e-3).box(dx + 0.82, 0.48, 0.04, 0.02, 0.42, 0.02, 4e-3).box(dx, 0.885, 0.03, 0.85, 0.025, 0.03, 0.01).col(B2).box(dx, 0.02, 0.22, 0.94, 0.018, 0.18, 0.01);
      else m.col(12116722, 0.12).box(dx, 0.48, 0.01, 0.33, 0.4, 0.035, 0.01).col(DK).box(dx, 0.48, 0.045, 0.012, 0.4, 0.012, 4e-3).box(dx, 0.885, 0.03, 0.36, 0.025, 0.03, 0.01).col(B2).box(dx, 0.02, 0.2, 0.34, 0.018, 0.15, 0.01);
        m.col(WH2, 0.2).box(0, 1.12, 0.06, hw - 0.02, 0.17, 0.07, 0.02).col(BL, 0.1).box(0, 1.21, 0.085, hw - 0.01, 0.045, 0.062, 0.01).col(LB, 0.1).box(0, 1.02, 0.085, hw - 0.01, 0.028, 0.062, 0.01);
        m.col(BL).box(0, 1.76, -0.04, 1.32, 0.27, 0.06, 0.03).col(WH2, 0.35).box(0, 1.76, 0.025, 1.24, 0.2, 0.02, 0.01).col(LB, 0.2).box(0, 1.6, 0.035, 1.24, 0.035, 0.02, 6e-3);
        for (const q of [-1, 1]) m.col(GR).box(q * 0.9, 1.48, -0.06, 0.05, 0.08, 0.04, 0.01);
        m.col(BL).box(0, 1.92, 0.05, 0.11, 0.024, 0.02, 6e-3).box(0, 1.62, 0.055, 0.11, 0.024, 0.02, 6e-3).col(YE, 0.6).ell(0, 1.77, 0.05, 0.15, 0.13, 0.03).col(16775392, 1).ell(0, 1.77, 0.075, 0.065, 0.07, 0.02);
        for (const q of [-1, 1]) for (let i = 0; i < 3; i++) m.col(i % 2 ? 15902010 : BL, 0.15).box(q * (0.42 + i * 0.28), 1.78, 0.045, 0.085, 0.085, 0.015, 0.015).col(WH2).box(q * (0.42 + i * 0.28), 1.78, 0.062, 0.045, 0.014, 6e-3, 3e-3);
        roof(m, o, BL, B2, LB);
        const z0 = -h / 2 + 0.04;
        m.k(0).col(WH2).box(0, 1.462, z0, hw - 0.2, 0.012, 0.34, 4e-3).col(LB).box(0, 1.462, z0 + 0.48, hw - 0.2, 0.012, 0.07, 4e-3).box(0, 1.462, z0 - 0.48, hw - 0.2, 0.012, 0.07, 4e-3);
        m.col(YE, 0.5).box(0, 1.48, z0, 0.5, 0.03, 0.3, 0.03).col(16775392, 0.8).ell(0, 1.5, z0, 0.2, 0.03, 0.22).col(BL).box(0, 1.5, z0 + 0.24, 0.26, 0.02, 0.03, 6e-3).box(0, 1.5, z0 - 0.24, 0.26, 0.02, 0.03, 6e-3);
        for (const x of [hw - 0.55, hw - 1.15]) m.col(GR).box(x, 1.56, z0 - hw * 0 - h / 2 + 0.5, 0.22, 0.12, 0.16, 0.02).col(DK).cyl(x, 1.69, z0 - h / 2 + 0.5, 0.11, 0.01, 4e-3);
        const s = dx > 0 ? -1 : 1;
        m.col(GR).cap(s * (hw - 0.16), 0.02, 0.3, s * (hw - 0.16), 1, 0.3, 0.014).col(15222842, 0.1).box(s * (hw - 0.16) - 0.1, 0.74, 0.3, 0.1, 0.22, 0.01, 4e-3).col(WH2).ball(s * (hw - 0.16) - 0.1, 0.78, 0.312, 0.05, P4);
        m.col(5945482).box(-s * (hw - 0.24), 0.16, 0.17, 0.1, 0.15, 0.08, 0.02).col(15906890).box(-s * (hw - 0.46), 0.16, 0.17, 0.1, 0.15, 0.08, 0.02).col(DK).box(-s * (hw - 0.35), 0.27, 0.25, 0.16, 0.02, 0.01, 4e-3);
      }, { h: 1.7 });
      YU = prop("yu_b", 60, (m, v) => {
        const o = base2(m, v), { w, h, hw, dx, dw } = o, RE = 14235694, R2 = 15489612, PK = 16766672;
        YU.opt.res = Math.round(Math.max(w + 0.5, h + 0.5) * 11.5);
        m.k(0).col(WH2).box(0, 0.64, -h / 2, hw - 0.08, 0.64, h / 2 - 0.06, 0.03).col(14673128).box(0, 0.08, -h / 2 + 0.03, hw - 0.04, 0.09, h / 2 - 0.03, 0.02).col(RE).box(0, 0.22, -0.02, hw - 0.07, 0.022, 0.05, 6e-3);
        for (let i = 0; i < w; i++) {
          const x = -hw + i + 0.5;
          if (Math.abs(x - dx) < (dw ? 1.2 : 0.95) || Math.abs(x) > hw - 0.35) continue;
          m.col(14673128).box(x, 0.62, 0, 0.3, 0.25, 0.05, 0.02).col(16773580, 0.35).box(x, 0.62, 0.035, 0.25, 0.2, 0.035, 0.01).col(WH2).box(x - 0.17, 0.62, 0.06, 0.06, 0.19, 0.02, 0.01).box(x + 0.17, 0.62, 0.06, 0.06, 0.19, 0.02, 0.01).box(x, 0.62, 0.065, 0.012, 0.2, 0.012, 4e-3);
          m.col(5219954).k(0.03).ell(x - 0.1, 0.1, 0.1, 0.17, 0.1, 0.09).ell(x + 0.14, 0.09, 0.1, 0.15, 0.09, 0.09).k(0).col(16748422).ball(x - 0.12, 0.19, 0.15, 0.04).ball(x + 0.08, 0.18, 0.15, 0.04);
        }
        m.col(12116722, 0.12).box(dx, 0.46, 0.02, dw ? 0.84 : 0.42, 0.4, 0.04, 0.01).col(10134702).box(dx, 0.46, 0.06, 0.014, 0.4, 0.014, 4e-3).box(dx - (dw ? 0.86 : 0.44), 0.46, 0.03, 0.025, 0.42, 0.05, 6e-3).box(dx + (dw ? 0.86 : 0.44), 0.46, 0.03, 0.025, 0.42, 0.05, 6e-3);
        for (const q of [-1, 1]) m.col(RE).box(dx + q * 0.1, 0.46, 0.07, 0.014, 0.11, 0.014, 4e-3);
        m.col(RE).box(dx, 0.98, 0.26, dw ? 1.12 : 0.68, 0.05, 0.3, 0.02).col(R2).box(dx, 1.035, 0.26, dw ? 1.04 : 0.6, 0.012, 0.25, 6e-3);
        for (const q of [-1, 1]) m.col(WH2).cap(dx + q * (dw ? 1.04 : 0.6), 0.04, 0.48, dx + q * (dw ? 1.04 : 0.6), 0.95, 0.48, 0.035);
        m.col(PK).box(dx, 0.02, 0.3, dw ? 0.94 : 0.42, 0.018, 0.24, 0.01);
        const heart = (X, Y, Z, s, flat4) => {
          const p = (x, y, r) => flat4 ? m.ell(X + x * s, Z, Y - y * s, r * s, 0.035, r * s) : m.ell(X + x * s, Y + y * s, Z, r * s, r * s, 0.035);
          m.k(0.02).col(RE, 0.35);
          p(-0.27, 0.16, 0.32);
          p(0.27, 0.16, 0.32);
          p(0, -0.02, 0.3);
          p(-0.13, -0.12, 0.24);
          p(0.13, -0.12, 0.24);
          p(0, -0.3, 0.16);
          m.k(0).col(16771496, 1);
          p(0, 0.02, 0.12);
        };
        m.k(0).col(RE).box(0, 1.76, -0.04, 1.1, 0.27, 0.06, 0.03).col(WH2, 0.35).box(0, 1.76, 0.025, 1.03, 0.21, 0.02, 0.01);
        for (const q of [-1, 1]) m.k(0).col(13225684).box(q * 0.8, 1.48, -0.06, 0.05, 0.08, 0.04, 0.01).col(R2, 0.15).box(q * 0.62, 1.8, 0.045, 0.26, 0.022, 0.012, 5e-3).box(q * 0.62, 1.7, 0.045, 0.2, 0.022, 0.012, 5e-3);
        heart(0, 1.79, 0.06, 0.27);
        roof(m, o, RE, R2, PK);
        const z0 = -h / 2 + 0.04;
        m.k(0).col(WH2).cyl(0, 1.47, z0, Math.min(hw * 0.42, h * 0.34), 0.014, 6e-3);
        heart(0, z0, 1.5, Math.min(hw * 0.42, h * 0.34) * 0.92, true);
        m.k(0).col(WH2).box(-hw + 0.5, 1.52, z0 - 0.3, 0.24, 0.1, 0.2, 0.02).col(10134702).cyl(-hw + 0.5, 1.63, z0 - 0.3, 0.1, 0.012, 4e-3).col(WH2).cyl(hw - 0.5, 1.62, z0 - 0.3, 0.1, 0.18, 0.02).col(RE).cyl(hw - 0.5, 1.74, z0 - 0.3, 0.105, 0.03, 0.01);
      }, { h: 1.7 });
    }
  });

  // js/models/yori.js
  var yori_exports = {};
  __export(yori_exports, {
    andon: () => andon,
    lantern: () => lantern,
    legs4: () => legs4,
    quadAnim: () => quadAnim
  });
  function legs4(m, { x, y, zf, zb }) {
    m.boneLR("fl", [x, y, zf], "root").boneLR("bl", [x, y, zb], "root");
  }
  var quadAnim, LT, FR, lantern, andon, OR, CR, BR2, RD, foxHead, whaleAnim, hut2, FN, FN2, LF, LF2, WD4, leaf, deerHead, antler, birdAnim;
  var init_yori = __esm({
    "js/models/yori.js"() {
      init_sdf();
      init_tomo();
      quadAnim = (o = {}) => (t, s) => {
        const b = base(t, s, { jump: 0.16, ...o }), w = S(b.ph) * b.mv, q = o.leg ?? 0.7, br = S(t * 1.9);
        return {
          root: b.root,
          body: { p: [0, Math.abs(C(b.ph)) * 0.03 * b.mv, 0], s: [1, 1 + br * 0.012, 1] },
          flL: { r: [w * q - b.p * 0.5, 0, 0] },
          flR: { r: [-w * q - b.p * 0.5, 0, 0] },
          blL: { r: [-w * q + b.p * 0.3, 0, 0] },
          blR: { r: [w * q + b.p * 0.3, 0, 0] },
          head: { r: [br * 0.025 + b.c * 0.25 - b.p * 0.3 + b.z * 0.3, S(t * 0.6) * 0.1 * (1 - b.mv), b.z * 0.15] },
          tail: { r: [S(t * 1.6) * 0.07 - b.p * 0.2, S(t * 1.3) * 0.16 + w * 0.1, 0] },
          tail2: { r: [S(t * 1.6 + 1) * 0.08, S(t * 1.3 + 0.8) * 0.14, 0] },
          earL: { r: [0, 0, S(t * 3.1) * 0.03] },
          earR: { r: [0, 0, -S(t * 2.7) * 0.03] },
          wingL: { r: [0, 0, S(t * 2) * 0.05 + b.p * 0.6] },
          wingR: { r: [0, 0, -S(t * 2) * 0.05 - b.p * 0.6] }
        };
      };
      LT = 16767370;
      FR = 4861740;
      lantern = (m, x, y, z, s = 1, c = LT, f = FR) => {
        m.k(0).col(f).cyl(x, y + 0.075 * s, z, 0.042 * s, 0.012 * s, 4e-3).cyl(x, y - 0.075 * s, z, 0.042 * s, 0.012 * s, 4e-3).col(c, 0.95).ell(x, y, z, 0.066 * s, 0.07 * s, 0.066 * s);
      };
      andon = (m, x, y, z, s = 1, c = LT, f = FR) => {
        m.k(0).col(f).box(x, y + 0.072 * s, z, 0.062 * s, 0.012, 0.062 * s, 6e-3).box(x, y - 0.072 * s, z, 0.062 * s, 0.012, 0.062 * s, 6e-3);
        for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.cap(x + i * 0.048 * s, y + 0.065 * s, z + j * 0.048 * s, x + i * 0.048 * s, y - 0.065 * s, z + j * 0.048 * s, 0.014 * s);
        m.col(c, 0.9).box(x, y, z, 0.046 * s, 0.06 * s, 0.046 * s, 0.012);
      };
      OR = 15764037;
      CR = 16774108;
      BR2 = 5913142;
      RD = 14239791;
      foxHead = (m, y, z, r, fur, tip, o = {}) => {
        m.on("head").k(0.03).col(fur).ball(0, y, z, r).k(0.02).col(CR).ell(0, y - r * 0.3, z + r * 0.72, r * 0.5, r * 0.38, r * 0.62);
        spike(m, [r * 0.74, y - r * 0.25, z + r * 0.1], [r * 1.5, y - r * 0.5, z - r * 0.1], r * 0.42, M);
        m.k(0).col(BR2).ball(0, y - r * 0.16, z + r * 1.28, r * 0.15);
        eyes(m, r * 0.43, y + r * 0.16, z + r * 0.84, r * 0.23, { turn: 22 });
        m.k(0.02).col(fur);
        spike(m, [r * 0.56, y + r * 0.6, z - r * 0.1], [r * 0.95, y + r * 1.9, z - r * 0.35], r * 0.46, M);
        m.col(CR);
        spike(m, [r * 0.58, y + r * 0.68, z + r * 0.1], [r * 0.9, y + r * 1.65, z - r * 0.16], r * 0.26, M);
        m.k(0).col(tip);
        spike(m, [r * 0.84, y + r * 1.52, z - r * 0.27], [r * 0.955, y + r * 1.93, z - r * 0.36], r * 0.15, M);
        if (o.mark) m.col(o.mark).ell(r * 0.62, y - r * 0.02, z + r * 0.8, r * 0.1, r * 0.3, r * 0.3, { ...PM, rot: [0, 0, 24] }).ell(0, y + r * 0.62, z + r * 0.74, r * 0.09, r * 0.24, r * 0.3, P);
      };
      model("y_kitsune2", { res: 54, h: 1.05, size: 1 }, (m) => {
        m.bone("body", [0, 0.4, 0]).bone("head", [0, 0.62, 0.2], "body").bone("tail", [0, 0.42, -0.26], "body").bone("tail2", [0, 0.74, -0.44], "tail");
        legs4(m, { x: 0.1, y: 0.36, zf: 0.15, zb: -0.2 });
        m.on("body").k(0.05).col(OR).ell(0, 0.4, -0.04, 0.15, 0.15, 0.25).ell(0, 0.43, 0.14, 0.135, 0.17, 0.13).cap(0, 0.5, 0.16, 0, 0.64, 0.22, 0.1, 0.085).k(0.02).col(CR).ell(0, 0.42, 0.24, 0.085, 0.13, 0.06);
        m.on("flL").k(0.03).col(OR).cap(0.09, 0.36, 0.15, 0.1, 0.14, 0.17, 0.055, 0.036, M).k(0.01).col(BR2).cap(0.1, 0.15, 0.17, 0.1, 0.045, 0.18, 0.038, 0.036, M).ell(0.1, 0.03, 0.205, 0.044, 0.028, 0.062, M);
        m.on("blL").k(0.03).col(OR).cap(0.1, 0.36, -0.2, 0.11, 0.2, -0.26, 0.075, 0.038, M).cap(0.11, 0.2, -0.26, 0.11, 0.08, -0.2, 0.036, 0.03, M).k(0.01).col(BR2).cap(0.11, 0.1, -0.21, 0.11, 0.045, -0.19, 0.034, 0.034, M).ell(0.11, 0.03, -0.165, 0.044, 0.028, 0.062, M);
        m.on("body").k(0).col(RD).torus(0, 0.56, 0.19, 0.105, 0.036, { rot: [24, 0, 0] }).cap(0.08, 0.52, 0.24, 0.17, 0.36, 0.24, 0.034, 0.02).cap(0.06, 0.52, 0.25, 0.09, 0.33, 0.29, 0.03, 0.018);
        foxHead(m, 0.74, 0.26, 0.155, OR, BR2);
        m.on("tail").k(0.05).col(OR).cap(0, 0.42, -0.26, 0, 0.56, -0.46, 0.055, 0.085).cap(0, 0.56, -0.46, 0, 0.82, -0.45, 0.085, 0.07).on("tail2").col(CR).cap(0, 0.82, -0.45, 0, 1, -0.37, 0.07, 0.03);
        m.k(0).col(FR).cap(-0.2, 0.93, -0.41, 0.2, 0.93, -0.41, 0.018).on("tail2");
        for (const q of [1, -1]) {
          m.col(FR).cap(q * 0.18, 0.93, -0.41, q * 0.18, 0.86, -0.41, 0.01);
          lantern(m, q * 0.18, 0.79, -0.41, 0.95);
        }
        top(m);
      }, quadAnim());
      model("y_kitsune3", { res: 72, h: 1.75, size: 1.12 }, (m) => {
        const V = 14242095, IN = 2897248, GD2 = 15905857, WH5 = 16774886;
        m.bone("body", [0, 0.66, 0]).bone("head", [0, 1.02, 0.34], "body").bone("tail", [0, 0.68, -0.36], "body").bone("tail2", [0, 1.12, -0.6], "tail");
        legs4(m, { x: 0.15, y: 0.6, zf: 0.24, zb: -0.3 });
        m.on("body").k(0.06).col(V).ell(0, 0.64, -0.06, 0.21, 0.21, 0.37).ell(0, 0.7, 0.2, 0.2, 0.25, 0.19).cap(0, 0.82, 0.22, 0, 1.04, 0.32, 0.15, 0.12).k(0.03).col(WH5).ell(0, 0.68, 0.35, 0.12, 0.21, 0.08);
        m.on("flL").k(0.03).col(V).cap(0.13, 0.58, 0.22, 0.14, 0.24, 0.26, 0.078, 0.05, M).k(0.01).col(IN).cap(0.14, 0.26, 0.26, 0.14, 0.06, 0.27, 0.054, 0.05, M).ell(0.14, 0.04, 0.31, 0.06, 0.036, 0.085, M);
        m.on("blL").k(0.03).col(V).cap(0.15, 0.58, -0.28, 0.17, 0.32, -0.37, 0.11, 0.055, M).cap(0.17, 0.32, -0.37, 0.16, 0.12, -0.28, 0.052, 0.042, M).k(0.01).col(IN).cap(0.16, 0.16, -0.3, 0.16, 0.06, -0.27, 0.05, 0.046, M).ell(0.16, 0.04, -0.23, 0.06, 0.036, 0.085, M);
        m.on("body").k(0).col(IN).ell(0, 0.73, -0.05, 0.235, 0.18, 0.27, {}).col(GD2).torus(0, 0.74, 0.2, 0.2, 0.022, { rot: [78, 0, 0] }).col(WH5).torus(0, 0.92, 0.27, 0.152, 0.042, { rot: [24, 0, 0] }).col(GD2, 0.3).ball(0, 0.84, 0.45, 0.055);
        m.col(WH5).torus(0, 0.84, -0.12, 0.075, 0.016, { rot: [0, 0, 0], paint: true });
        foxHead(m, 1.17, 0.39, 0.2, V, IN, { mark: WH5 });
        m.on("tail").k(0.06).col(V).cap(0, 0.68, -0.36, 0, 0.84, -0.62, 0.08, 0.13).cap(0, 0.84, -0.62, 0, 1.2, -0.66, 0.13, 0.1).on("tail2").col(WH5).cap(0, 1.2, -0.66, 0, 1.4, -0.62, 0.1, 0.05).k(0).col(11041354).cap(0, 1.3, -0.64, 0, 2.2, -0.58, 0.028, 0.02);
        for (const [i, w] of [[0, 0.46], [1, 0.38], [2, 0.28]]) {
          const y = 1.52 + i * 0.26, z = -0.62 + i * 0.015;
          m.col(11041354).cap(-w, y, z, w, y, z, 0.02);
          const n = 3 - i;
          for (let j = 0; j < n; j++) {
            const x = n === 1 ? 0 : -w * 0.92 + w * 1.84 * j / (n - 1);
            lantern(m, x, y - 0.115, z + 0.03, 1.25 - i * 0.08, i % 2 ? 16756848 : LT);
          }
        }
        m.col(GD2, 0.3);
        spike(m, [0, 2.16, -0.58], [0, 2.36, -0.57], 0.05);
        top(m);
      }, quadAnim({ leg: 0.55 }));
      whaleAnim = (o) => (t, s) => {
        const b = base(t, s, { fly: 1, ba: 0.035, bf: 1.2, ...o }), w = S(t * 1.6 + b.ph);
        return { root: b.root, body: { r: [w * 0.03 + b.c * 0.1 - b.p * 0.2, 0, 0] }, tail: { r: [w * 0.13 - b.p * 0.3, 0, 0] }, fluke: { r: [S(t * 1.6 - 0.8) * 0.22, 0, 0] }, finL: { r: [0, 0, w * 0.16 + b.p * 0.5] }, finR: { r: [0, 0, -w * 0.16 - b.p * 0.5] } };
      };
      hut2 = (m, x, y, z, s, wall, roof2, ry = 0) => {
        const o = { rot: [0, ry, 0] };
        m.k(0).col(wall).box(x, y + 0.05 * s, z, 0.055 * s, 0.055 * s, 0.05 * s, 6e-3, o).col(roof2);
        m.box(x, y + 0.125 * s, z, 0.05 * s, 0.05 * s, 0.062 * s, 4e-3, { rot: [0, ry, 45] }).col(16767370, 0.95).box(x, y + 0.05 * s, z + 0.05 * s, 0.018 * s, 0.022 * s, 6e-3, 2e-3, o);
      };
      model("y_kujira2", { res: 60, h: 1.15, fly: 0.4, size: 1 }, (m) => {
        const BK = 4156612, BK2 = 2902676, BE = 16511970, GR2 = 7125610;
        m.bone("body", [0, 0.34, 0]).bone("tail", [0, 0.36, -0.26], "body").bone("fluke", [0, 0.5, -0.66], "tail").boneLR("fin", [0.27, 0.22, 0.14], "body");
        m.on("body").k(0.04).col(BE).ell(0, 0.24, 0.14, 0.29, 0.2, 0.4).col(BK).ell(0, 0.36, 0.1, 0.33, 0.28, 0.42);
        m.on("tail").k(0.1).cap(0, 0.36, -0.2, 0, 0.5, -0.66, 0.22, 0.07);
        m.on("fluke").k(0.05);
        flat(m, [0, 0.5, -0.64], [0.27, 0.6, -0.84], 0.11, 0.034, [0, 1, 0.3], M);
        m.on("finL").k(0.05);
        flat(m, [0.26, 0.23, 0.16], [0.54, 0.06, -0.02], 0.11, 0.036, [0.4, 1, 0.2], M);
        m.on("body");
        eyes(m, 0.245, 0.36, 0.4, 0.055, { turn: 38, w: 16775920 });
        m.k(0.03).col(GR2).ell(0, 0.61, 0.02, 0.2, 0.05, 0.23);
        m.k(0).col(11569754).cap(0, 0.62, 0.2, 0, 0.6, 0.3, 0.05, 0.03);
        hut2(m, -0.08, 0.64, 0.02, 1.25, 16181968, 14239791, 12);
        hut2(m, 0.1, 0.63, -0.08, 1, 16181968, 4165510, -16);
        m.col(4869994).cap(0.06, 0.64, 0.13, 0.06, 0.92, 0.13, 0.02, 0.017);
        m.col(16766570, 1).ball(0.06, 0.97, 0.13, 0.05);
        m.on("body").col(BK2);
        for (let q = 0; q < 3; q++) for (let i = -4; i < 4; i++) {
          const f = (a) => [S(a) * (0.29 - q * 0.035), 0.19 - q * 0.04 + a * a * 0.02, 0.14 + C(a) * (0.4 - q * 0.02)];
          m.cap(...f(i * 0.26), ...f((i + 1) * 0.26), 0.012, P);
        }
        m.col(14674175, 0.6);
        for (const [x, y, z] of [[0.21, 0.53, 0.3], [-0.24, 0.5, 0.1], [0.27, 0.47, -0.1], [-0.2, 0.55, -0.12]]) m.ball(x, y, z, 0.026, P);
        top(m);
      }, whaleAnim({}));
      model("y_kujira3", { res: 78, h: 2.2, fly: 0.35, size: 1.2 }, (m) => {
        const BK = 3100574, BK2 = 2045040, BE = 16182748, GR2 = 6270562, CO = 15769738;
        m.bone("body", [0, 0.52, 0]).bone("tail", [0, 0.56, -0.44], "body").bone("fluke", [0, 0.84, -1.12], "tail").boneLR("fin", [0.42, 0.34, 0.3], "body");
        m.on("body").k(0.06).col(BE).ell(0, 0.38, 0.24, 0.44, 0.31, 0.68).col(BK).ell(0, 0.56, 0.16, 0.5, 0.42, 0.72);
        m.on("tail").k(0.16).cap(0, 0.56, -0.36, 0, 0.84, -1.12, 0.33, 0.1);
        m.on("fluke").k(0.07);
        flat(m, [0, 0.84, -1.1], [0.46, 1.04, -1.4], 0.18, 0.05, [0, 1, 0.3], M);
        m.on("finL").k(0.07);
        flat(m, [0.4, 0.36, 0.34], [0.98, 0.08, 0], 0.19, 0.055, [0.4, 1, 0.2], M);
        m.col(CO);
        for (const [x, y, z] of [[0.8, 0.2, 0.16], [0.88, 0.16, 0.06], [0.72, 0.24, 0.02]]) m.ball(x, y, z, 0.034, M);
        m.on("body");
        eyes(m, 0.4, 0.56, 0.64, 0.066, { turn: 44, w: 16775920 });
        m.k(0.04).col(GR2).ell(0, 0.94, 0.06, 0.33, 0.09, 0.44).ell(-0.06, 1.02, -0.08, 0.2, 0.07, 0.2);
        m.k(0).col(10122312).box(0, 0.96, 0.5, 0.05, 0.012, 0.14, 4e-3).cap(0.04, 0.96, 0.62, 0.04, 0.84, 0.62, 0.012, M);
        const RF = [14239791, 4165510, 14723386, 5923496, 13195054];
        [[-0.2, 0.98, 0.24, 1.35, 14], [0.04, 0.99, 0.28, 1.2, -8], [0.23, 0.97, 0.14, 1.3, -24], [-0.24, 1, 0.02, 1.25, 20], [0.12, 1.02, 0.06, 1.15, 0], [0.22, 0.98, -0.12, 1.2, -30], [-0.03, 1.07, -0.02, 1.3, 6]].forEach(([x, y, z, s, r], i) => hut2(m, x, y, z, s, 16313556, RF[i % 5], r));
        m.col(16643814).cone(-0.1, 1.32, -0.18, 0.085, 0.055, 0.24, 0.01).col(14239791).cone(-0.1, 1.3, -0.18, 0.078, 0.07, 0.045, 6e-3).col(3817306).cyl(-0.1, 1.57, -0.18, 0.08, 0.012, 4e-3).col(16766570, 1).cyl(-0.1, 1.63, -0.18, 0.05, 0.05, 0.02).k(0).col(14239791).cone(-0.1, 1.72, -0.18, 0.075, 6e-3, 0.045, 4e-3);
        m.col(5214026).cone(-0.3, 1.12, -0.12, 0.06, 5e-3, 0.12, 0.01).cone(0.05, 1.14, -0.24, 0.06, 5e-3, 0.13, 0.01).cone(0.3, 1.08, 0.02, 0.045, 5e-3, 0.09, 0.01);
        m.on("body").col(BK2);
        for (let q = 0; q < 4; q++) for (let i = -4; i < 4; i++) {
          const f = (a) => [S(a) * (0.44 - q * 0.045), 0.32 - q * 0.055 + a * a * 0.03, 0.24 + C(a) * (0.68 - q * 0.03)];
          m.cap(...f(i * 0.27), ...f((i + 1) * 0.27), 0.017, P);
        }
        m.col(14674175, 0.7);
        for (const [x, y, z] of [[0.36, 0.78, 0.5], [-0.4, 0.72, 0.3], [0.45, 0.66, 0], [-0.42, 0.7, -0.12], [0.3, 0.84, 0.28], [-0.33, 0.82, 0.46]]) m.ball(x, y, z, 0.034, P);
        top(m);
      }, whaleAnim({ bf: 0.9 }));
      FN = 12157778;
      FN2 = 9067066;
      LF = 7914074;
      LF2 = 5020232;
      WD4 = 8017208;
      leaf = (m, a, b, w, c = LF, o) => {
        m.k(0.01).col(c);
        flat(m, a, b, w, 0.014, [0.2, 1, 0.2], o);
      };
      deerHead = (m, y, z, r, c, o = {}) => {
        m.on("head").k(0.03).col(c).ell(0, y, z, r * 0.92, r, r).k(0.03).col(CR).ell(0, y - r * 0.34, z + r * 0.74, r * 0.46, r * 0.4, r * 0.6);
        m.k(0).col(BR2).ell(0, y - r * 0.2, z + r * 1.3, r * 0.17, r * 0.12, r * 0.1);
        eyes(m, r * 0.56, y + r * 0.1, z + r * 0.74, r * 0.24, { turn: 34 });
        m.k(0.015).col(c);
        flat(m, [r * 0.72, y + r * 0.5, z - r * 0.2], [r * 1.75, y + r * 0.86, z - r * 0.4], r * 0.34, r * 0.13, [0, 0.3, 1], { ...M });
        m.col(16174512);
        flat(m, [r * 0.86, y + r * 0.55, z - r * 0.1], [r * 1.55, y + r * 0.79, z - r * 0.28], r * 0.2, r * 0.1, [0, 0.3, 1], M);
      };
      model("y_shika1", { res: 52, h: 0.85, size: 0.95 }, (m) => {
        m.bone("body", [0, 0.32, 0]).bone("head", [0, 0.46, 0.16], "body").bone("tail", [0, 0.36, -0.2], "body");
        legs4(m, { x: 0.075, y: 0.28, zf: 0.12, zb: -0.13 });
        m.on("body").k(0.04).col(FN).ell(0, 0.32, -0.01, 0.125, 0.125, 0.2).cap(0, 0.37, 0.12, 0, 0.5, 0.18, 0.08, 0.07).k(0.02).col(CR).ell(0, 0.27, 0.03, 0.085, 0.08, 0.16);
        m.on("flL").k(0.02).col(FN).cap(0.072, 0.27, 0.12, 0.078, 0.09, 0.13, 0.042, 0.028, M).k(5e-3).col(LF2).cap(0.078, 0.07, 0.13, 0.078, 0.03, 0.135, 0.032, 0.036, M);
        m.on("blL").k(0.02).col(FN).cap(0.08, 0.28, -0.13, 0.085, 0.1, -0.14, 0.052, 0.028, M).k(5e-3).col(LF2).cap(0.085, 0.07, -0.14, 0.085, 0.03, -0.135, 0.032, 0.036, M);
        deerHead(m, 0.6, 0.22, 0.135, FN);
        m.on("tail").k(0.02).col(CR).ell(0, 0.39, -0.22, 0.04, 0.06, 0.04);
        m.on("head").k(0.01).col(LF2).cap(0.05, 0.7, 0.18, 0.07, 0.79, 0.16, 0.014, 0.012, M);
        leaf(m, [0.07, 0.78, 0.16], [0.17, 0.86, 0.16], 0.035, LF, M);
        leaf(m, [0.07, 0.78, 0.16], [0.03, 0.89, 0.14], 0.03, 10673268, M);
        m.on("body").col(CR);
        for (const [x, y, z] of [[0.1, 0.39, -0.08], [0.09, 0.41, 0.03], [0.115, 0.34, -0.02], [0.1, 0.36, -0.15], [0.05, 0.44, -0.06]]) m.ball(x, y, z, 0.02, PM);
        top(m);
      }, quadAnim());
      antler = (m, y, z, s, n, flower) => {
        const T4 = [[0.06, 0, 0, 0.16, 0.16, -0.03], [0.16, 0.16, -0.03, 0.2, 0.36, 0], [0.16, 0.16, -0.03, 0.3, 0.22, 0.06], [0.2, 0.36, 0, 0.32, 0.5, 0.03], [0.2, 0.36, 0, 0.14, 0.54, -0.04], [0.3, 0.22, 0.06, 0.4, 0.32, 0.1]].slice(0, n);
        m.on("head").k(0.02).col(WD4);
        T4.forEach(([a, b, c, d, e, f], i) => m.cap(a * s, y + b * s, z + c * s, d * s, y + e * s, z + f * s, 0.034 * s * (1 - i * 0.08), 0.024 * s * (1 - i * 0.08), M));
        T4.slice(2).forEach(([, , , d, e, f], i) => {
          const X = d * s, Y = y + e * s, Z = z + f * s;
          m.k(0.03).col(i % 2 ? LF : LF2).ell(X, Y + 0.03 * s, Z, 0.1 * s, 0.075 * s, 0.09 * s, M);
          if (flower) {
            m.k(0).col(16761558).ball(X + 0.05 * s, Y + 0.08 * s, Z + 0.05 * s, 0.03 * s, M).ball(X - 0.04 * s, Y + 0.09 * s, Z + 0.04 * s, 0.026 * s, M);
          }
        });
      };
      model("y_shika2", { res: 60, h: 1.35, size: 1 }, (m) => {
        m.bone("body", [0, 0.5, 0]).bone("head", [0, 0.74, 0.24], "body").bone("tail", [0, 0.56, -0.3], "body");
        legs4(m, { x: 0.1, y: 0.44, zf: 0.18, zb: -0.2 });
        m.on("body").k(0.05).col(FN).ell(0, 0.5, -0.02, 0.16, 0.165, 0.29).cap(0, 0.56, 0.18, 0, 0.8, 0.28, 0.11, 0.085).k(0.02).col(CR).ell(0, 0.43, 0.02, 0.12, 0.11, 0.24);
        m.k(0.03).col(LF2).ell(0, 0.63, -0.05, 0.13, 0.05, 0.2);
        leaf(m, [0, 0.66, 0.06], [0.09, 0.72, 0.02], 0.035, LF, M);
        leaf(m, [0, 0.66, -0.14], [0.08, 0.72, -0.2], 0.035, 10673268, M);
        m.on("flL").k(0.02).col(FN).cap(0.095, 0.42, 0.18, 0.1, 0.13, 0.19, 0.055, 0.032, M).k(5e-3).col(FN2).cap(0.1, 0.1, 0.19, 0.1, 0.035, 0.2, 0.036, 0.042, M);
        m.on("blL").k(0.02).col(FN).cap(0.11, 0.45, -0.2, 0.115, 0.24, -0.25, 0.075, 0.038, M).cap(0.115, 0.24, -0.25, 0.11, 0.1, -0.2, 0.034, 0.03, M).k(5e-3).col(FN2).cap(0.11, 0.08, -0.2, 0.11, 0.035, -0.19, 0.035, 0.042, M);
        m.on("body").k(0.03).col(LF);
        for (let i = 0; i < 7; i++) {
          const a = (i - 3) * 0.5;
          spike(m, [S(a) * 0.1, 0.68, 0.23 + C(a) * 0.07], [S(a) * 0.19, 0.56, 0.25 + C(a) * 0.13], 0.045);
        }
        deerHead(m, 0.92, 0.33, 0.16, FN);
        m.on("tail").k(0.02).col(CR).ell(0, 0.58, -0.32, 0.05, 0.085, 0.05);
        antler(m, 1.04, 0.29, 0.62, 4);
        top(m);
      }, quadAnim({ leg: 0.6 }));
      model("y_shika3", { res: 82, h: 2.4, size: 1.18 }, (m) => {
        const B2 = 10119746;
        m.bone("body", [0, 0.82, 0]).bone("head", [0, 1.2, 0.42], "body").bone("tail", [0, 0.9, -0.5], "body");
        legs4(m, { x: 0.16, y: 0.72, zf: 0.3, zb: -0.34 });
        m.on("body").k(0.07).col(B2).ell(0, 0.82, -0.04, 0.26, 0.26, 0.48).cap(0, 0.9, 0.3, 0, 1.26, 0.46, 0.2, 0.13).k(0.03).col(CR).ell(0, 0.7, 0.04, 0.2, 0.17, 0.4).k(0.05).col(LF2).ell(0, 1.02, -0.1, 0.22, 0.09, 0.34).col(9416282).ell(0.1, 1.03, -0.26, 0.1, 0.07, 0.12);
        m.on("flL").k(0.03).col(B2).cap(0.15, 0.7, 0.3, 0.16, 0.22, 0.32, 0.09, 0.05, M).k(0.01).col(BR2).cap(0.16, 0.17, 0.32, 0.16, 0.05, 0.33, 0.055, 0.066, M);
        m.on("blL").k(0.03).col(B2).cap(0.17, 0.74, -0.34, 0.18, 0.4, -0.42, 0.125, 0.06, M).cap(0.18, 0.4, -0.42, 0.17, 0.16, -0.34, 0.055, 0.046, M).k(0.01).col(BR2).cap(0.17, 0.13, -0.34, 0.17, 0.05, -0.32, 0.054, 0.066, M);
        m.on("body").k(0.03).col(LF2);
        for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) {
          const a = (i - 4) * 0.42 + j * 0.2;
          m.col(j ? LF : LF2);
          spike(m, [S(a) * 0.17, 1.12 - j * 0.1, 0.38 + C(a) * 0.1], [S(a) * 0.32, 0.86 - j * 0.08, 0.4 + C(a) * 0.22], 0.07);
        }
        deerHead(m, 1.42, 0.54, 0.21, B2);
        m.on("tail").k(0.03).col(CR).ell(0, 0.92, -0.52, 0.07, 0.13, 0.07);
        antler(m, 1.58, 0.47, 1.12, 6, true);
        m.on("head");
        for (const [x, y, z] of [[0.34, 1.72, 0.56], [0.45, 1.83, 0.58]]) for (const q of [1, -1]) {
          m.col(WD4).cap(q * x, y + 0.1, z, q * x, y, z, 8e-3);
          lantern(m, q * x, y - 0.07, z, 0.85);
        }
        top(m);
      }, quadAnim({ leg: 0.45 }));
      birdAnim = (o = {}) => (t, s) => {
        const b = base(t, s, o), f = o.fly ? S(t * 5) * 0.5 : S(t * 2) * 0.05 + S(b.ph * 2) * 0.3 * b.mv;
        return { root: b.root, body: {}, head: { r: [b.c * 0.2 - b.p * 0.3 + S(t * 2.3) * 0.04, S(t * 0.9) * 0.15, 0] }, wingL: { r: [0, 0, f + b.p * 0.9] }, wingR: { r: [0, 0, -f - b.p * 0.9] }, tail: { r: [S(t * 2.1) * 0.12, 0, 0] } };
      };
      model("y_tori1", { res: 46, h: 0.62, size: 0.85 }, (m) => {
        const T4 = 11893320, T22 = 8014896, W = 16774370;
        m.bone("body", [0, 0.24, 0]).bone("head", [0, 0.34, 0.03], "body").boneLR("wing", [0.17, 0.3, 0], "body").bone("tail", [0, 0.22, -0.16], "body");
        m.on("body").k(0.04).col(T4).ball(0, 0.27, 0, 0.2).col(W).ell(0, 0.22, 0.07, 0.16, 0.15, 0.15);
        m.on("head").k(0.03).col(T22).ell(0, 0.42, 0, 0.15, 0.08, 0.14).k(0.01).col(15771706);
        spike(m, [0, 0.32, 0.18], [0, 0.3, 0.28], 0.045);
        eyes(m, 0.085, 0.355, 0.155, 0.034, { turn: 26 });
        cheek(m, 0.13, 0.29, 0.14, 0.032, T22);
        m.on("wingL").k(0.02).col(T22);
        flat(m, [0.17, 0.32, 0.02], [0.27, 0.18, -0.08], 0.085, 0.03, [1, 0.3, 0], M);
        m.on("tail").col(T22);
        flat(m, [0, 0.24, -0.16], [0, 0.3, -0.33], 0.06, 0.022, [0, 1, 0]);
        m.on("root").k(0).col(15239482).cap(0.07, 0.1, 0.02, 0.07, 0.03, 0.04, 0.015, 0.014, M).ell(0.07, 0.018, 0.06, 0.034, 0.014, 0.045, M);
        m.on("head").col(14239791).box(0, 0.5, -0.02, 0.034, 0.034, 0.01, 4e-3, { rot: [-20, 0, 45] });
        top(m);
      }, birdAnim({ jump: 0.2 }));
      model("y_tori2", { res: 58, h: 0.95, fly: 0.3, size: 1 }, (m) => {
        const N = 4153242, R2 = 14239791, W = 16774370;
        m.bone("body", [0, 0.4, 0]).bone("head", [0, 0.56, 0.1], "body").boneLR("wing", [0.12, 0.46, 0], "body").bone("tail", [0, 0.36, -0.2], "body");
        m.on("body").k(0.04).col(N).ell(0, 0.4, 0, 0.14, 0.17, 0.19).col(W).ell(0, 0.36, 0.08, 0.105, 0.13, 0.13);
        m.on("head").k(0.03).col(N).ball(0, 0.62, 0.12, 0.12).col(W).ell(0, 0.58, 0.18, 0.08, 0.06, 0.07).k(0.01).col(15771706);
        spike(m, [0, 0.6, 0.22], [0, 0.57, 0.36], 0.038);
        eyes(m, 0.062, 0.64, 0.205, 0.028, { turn: 26 });
        m.k(0.01).col(R2);
        spike(m, [0, 0.7, 0.1], [0, 0.84, -0.08], 0.045);
        spike(m, [0.04, 0.7, 0.08], [0.08, 0.8, -0.1], 0.032, M);
        m.on("wingL").k(0.02).col(N);
        flat(m, [0.1, 0.48, 0], [0.42, 0.62, -0.06], 0.13, 0.024, [0.1, 1, 0.3], M);
        m.col(R2);
        flat(m, [0.34, 0.58, -0.05], [0.62, 0.6, -0.18], 0.08, 0.02, [0.1, 1, 0.3], M);
        m.col(W);
        flat(m, [0.16, 0.46, -0.08], [0.44, 0.54, -0.16], 0.07, 0.02, [0.1, 1, 0.3], M);
        m.on("tail").k(0.02).col(N);
        flat(m, [0, 0.36, -0.18], [0, 0.4, -0.4], 0.07, 0.02, [0, 1, 0]);
        m.k(0).col(W).cap(0.02, 0.39, -0.38, 0.08, 0.3, -0.72, 0.02, 0.014, M).col(R2).ell(0.05, 0.345, -0.56, 0.035, 0.012, 0.03, M).ell(0.08, 0.3, -0.73, 0.035, 0.012, 0.03, M);
        m.on("body").k(0).col(15239482).cap(0.05, 0.26, -0.02, 0.06, 0.2, -0.08, 0.015, 0.02, M);
        top(m);
      }, birdAnim({ fly: 1 }));
      model("y_tori3", { res: 78, h: 1.7, fly: 0.35, size: 1.15 }, (m) => {
        const N = 2900600, R2 = 14239791, W = 16774370, G = 15774522;
        m.bone("body", [0, 0.6, 0]).bone("head", [0, 0.9, 0.2], "body").boneLR("wing", [0.18, 0.74, 0], "body").bone("tail", [0, 0.52, -0.3], "body");
        m.on("body").k(0.05).col(N).ell(0, 0.62, 0, 0.2, 0.26, 0.27).cap(0, 0.76, 0.1, 0, 0.94, 0.2, 0.14, 0.11).col(W).ell(0, 0.56, 0.12, 0.15, 0.2, 0.18);
        m.on("head").k(0.04).col(N).ball(0, 1, 0.22, 0.155).k(0.02).col(W).ell(0, 0.95, 0.31, 0.1, 0.075, 0.09).k(0.01).col(G);
        spike(m, [0, 0.97, 0.35], [0, 0.9, 0.55], 0.055);
        m.cap(0, 0.93, 0.5, 0, 0.87, 0.53, 0.02, 8e-3);
        eyes(m, 0.08, 1.02, 0.335, 0.034, { turn: 28 });
        m.k(0.01).col(R2);
        for (const [x, y, z] of [[0, 1.42, -0.1], [0.1, 1.34, -0.14], [0.17, 1.2, -0.14]]) spike(m, [x * 0.5, 1.08, 0.16], [x, y, z], 0.055, M);
        m.on("wingL").k(0.02).col(N);
        flat(m, [0.14, 0.76, 0.02], [0.7, 1, -0.04], 0.22, 0.032, [0.1, 1, 0.3], M);
        m.col(W);
        flat(m, [0.5, 0.92, -0.04], [1.02, 1.02, -0.14], 0.19, 0.03, [0.1, 1, 0.3], M);
        m.col(R2);
        flat(m, [0.86, 0.99, -0.1], [1.34, 0.98, -0.3], 0.13, 0.026, [0.1, 1, 0.3], M);
        for (const [i, a] of [[0.3, 0.72], [0.55, 0.82], [0.82, 0.9]].entries()) {
          m.col(i % 2 ? R2 : N);
          spike(m, [a[0], a[1], -0.14], [a[0] + 0.1, a[1] - 0.08, -0.46], 0.07, M);
        }
        m.k(0).col(11041354).cap(0.14, 0.8, 0.1, 1.12, 1.07, 0.02, 0.018, 0.012, M);
        m.col(R2).ell(0.74, 1, -0.08, 0.07, 0.05, 0.07, PM);
        m.on("tail").k(0.02).col(N);
        flat(m, [0, 0.54, -0.26], [0, 0.6, -0.66], 0.14, 0.03, [0, 1, 0]);
        m.k(0);
        for (const [x, l] of [[0.05, 1.25], [0.14, 1.05]]) {
          m.col(W).cap(x, 0.58, -0.6, x * 2.2, 0.42, -l, 0.022, 0.012, M);
          for (let i = 0; i < 3; i++) {
            const k = 0.35 + i * 0.3;
            m.col(i % 2 ? W : R2).ell(x * (1 + 1.2 * k), 0.58 - 0.16 * k, -0.6 - (l - 0.6) * k, 0.055, 0.014, 0.045, M);
          }
        }
        m.on("body").k(0.01).col(G).cap(0.08, 0.4, 0, 0.1, 0.28, 0.04, 0.032, 0.024, M);
        for (const q of [-0.03, 0.03]) m.cap(0.1 + q, 0.27, 0.06, 0.1 + q * 1.6, 0.2, 0.12, 0.016, 8e-3, M);
        top(m);
      }, birdAnim({ fly: 1 }));
      model("y_nezu1", { res: 48, h: 0.6, size: 0.85 }, (m) => {
        const W = 16775406, G = 14274500, PK = 16037550;
        m.bone("body", [0, 0.2, 0]).bone("head", [0, 0.26, 0.08], "body").boneLR("ear", [0.12, 0.38, 0.04], "head").bone("tail", [0, 0.12, -0.2], "body");
        legs4(m, { x: 0.1, y: 0.08, zf: 0.1, zb: -0.08 });
        m.on("body").k(0.05).col(W).ell(0, 0.2, 0, 0.23, 0.18, 0.24).ell(0, 0.1, 0, 0.245, 0.09, 0.25);
        m.on("head").k(0.03).col(W).ell(0, 0.27, 0.13, 0.14, 0.12, 0.12).k(0).col(PK).ball(0, 0.27, 0.262, 0.02);
        eyes(m, 0.065, 0.31, 0.218, 0.03, { turn: 20 });
        cheek(m, 0.11, 0.25, 0.2, 0.028, PK);
        m.col(16777215).box(0, 0.222, 0.235, 0.022, 0.022, 0.014, 4e-3);
        m.on("earL").k(0.015).col(G).ell(0.13, 0.42, 0.04, 0.085, 0.085, 0.028, { ...M, rot: [0, 16, -14] }).col(PK).ell(0.134, 0.42, 0.062, 0.055, 0.055, 0.02, { ...M, rot: [0, 16, -14] });
        m.on("flL").k(0.01).col(PK).ell(0.09, 0.025, 0.17, 0.034, 0.022, 0.044, M);
        m.on("blL").ell(0.13, 0.025, -0.1, 0.036, 0.022, 0.05, M);
        m.on("tail").k(0.01).col(PK).cap(0, 0.1, -0.22, 0.1, 0.1, -0.38, 0.018, 0.015).cap(0.1, 0.1, -0.38, 0.04, 0.2, -0.48, 0.015, 0.01);
        m.on("body").col(14198880);
        for (const [x, y, z, r] of [[0, 0.37, -0.06, 0.11], [0.12, 0.33, -0.1, 0.06], [-0.1, 0.34, -0.12, 0.07], [0.06, 0.36, 0.03, 0.05]]) m.ball(x, y, z, r, P);
        top(m);
      }, quadAnim({ leg: 0.5 }));
      model("y_nezu2", { res: 60, h: 1.05, size: 1 }, (m) => {
        const W = 16775920, G = 13813432, PK = 15771808, R2 = 14239791;
        m.bone("body", [0, 0.3, 0]).bone("head", [0, 0.56, 0.08], "body").boneLR("ear", [0.17, 0.74, 0.02], "head").bone("tail", [0, 0.16, -0.34], "body").boneLR("arm", [0.26, 0.36, 0.14], "body");
        legs4(m, { x: 0.16, y: 0.1, zf: 0.14, zb: -0.12 });
        m.on("body").k(0.06).col(W).ell(0, 0.22, 0, 0.36, 0.22, 0.34);
        m.on("head").k(0.03).col(W).ell(0, 0.58, 0.04, 0.26, 0.19, 0.24).k(0).col(PK).ball(0, 0.57, 0.29, 0.028);
        eyes(m, 0.11, 0.63, 0.235, 0.042, { turn: 24 });
        cheek(m, 0.185, 0.545, 0.19, 0.036, PK);
        m.col(16777215).box(0, 0.5, 0.265, 0.036, 0.042, 0.018, 5e-3);
        m.k(0.02).col(12102300);
        for (const y of [0.55, 0.52]) m.k(0).cap(0.09, y, 0.26, 0.3, y + (y - 0.53) * 2, 0.26, 7e-3, M);
        m.on("earL").k(0.02).col(G).ell(0.21, 0.78, 0, 0.13, 0.13, 0.035, { ...M, rot: [0, 16, -18] }).col(PK).ell(0.216, 0.78, 0.028, 0.085, 0.085, 0.025, { ...M, rot: [0, 16, -18] });
        m.on("head").k(0.01).col(15964718).ell(0, 0.83, 0.02, 0.1, 0.085, 0.1).col(5933626).cyl(0, 0.915, 0.02, 0.012, 0.016, 4e-3);
        leaf(m, [0, 0.915, 0.02], [0.13, 0.97, 0.04], 0.036, 6270538);
        m.on("body").k(0).col(R2).torus(0, 0.4, 0.02, 0.235, 0.026).col(W).torus(0, 0.372, 0.02, 0.25, 0.018).col(R2).ell(0.07, 0.4, 0.27, 0.065, 0.036, 0.022, { ...M, rot: [0, 0, 20] }).ball(0, 0.4, 0.28, 0.028).cap(0.02, 0.38, 0.28, 0.07, 0.27, 0.33, 0.014, 0.012, M);
        m.on("armL").k(0.02).col(W).cap(0.24, 0.32, 0.18, 0.3, 0.27, 0.27, 0.05, 0.04, M);
        m.on("flL").k(0.01).col(PK).ell(0.15, 0.03, 0.27, 0.06, 0.032, 0.075, M);
        m.on("blL").ell(0.22, 0.03, -0.1, 0.06, 0.032, 0.08, M);
        m.on("tail").k(0.01).col(PK).cap(0, 0.14, -0.32, 0.16, 0.12, -0.54, 0.026, 0.022).cap(0.16, 0.12, -0.54, 0.06, 0.3, -0.66, 0.022, 0.012);
        top(m);
      }, quadAnim({ leg: 0.4 }));
      model("y_imo1", { res: 46, h: 0.55, size: 0.85 }, (m) => {
        const G = 15331016, G2 = 12177286, L = 5941322;
        m.bone("body", [0, 0.12, 0]).bone("head", [0, 0.24, 0.16], "body").bone("s1", [0, 0.12, 0], "body").bone("s2", [0, 0.12, -0.16], "s1").bone("tail", [0, 0.12, -0.28], "s2");
        m.on("body").k(0.02).col(G).ball(0, 0.17, 0.1, 0.115);
        m.on("s1").col(G2).ball(0, 0.13, -0.02, 0.11);
        m.on("s2").col(G).ball(0, 0.12, -0.15, 0.102);
        m.on("tail").col(G2).ball(0, 0.11, -0.27, 0.088).k(0.01).col(14254650);
        spike(m, [0, 0.18, -0.29], [0, 0.3, -0.36], 0.026);
        m.on("head").k(0.02).col(G).ball(0, 0.27, 0.17, 0.145);
        eyes(m, 0.07, 0.28, 0.292, 0.036, { turn: 18 });
        cheek(m, 0.115, 0.23, 0.265, 0.026);
        mouth(m, 0.222, 0.312, 0.016, 11038810);
        m.k(0.015).col(L);
        flat(m, [0, 0.395, 0.3], [0, 0.42, -0.04], 0.17, 0.02, [0, 1, 0]);
        flat(m, [0, 0.4, 0.16], [0.17, 0.38, 0.2], 0.07, 0.018, [0, 1, 0], M);
        m.k(0).col(4161338).cap(0, 0.425, 0.28, 0, 0.44, -0.02, 0.01, 0.012).cap(0, 0.44, -0.02, 0.01, 0.5, -0.08, 0.012, 0.01);
        m.on("body").col(13214282);
        for (const [x, z] of [[0.05, 0.16], [0.055, 0.05]]) m.ell(x, 0.05, z, 0.022, 0.03, 0.022, M);
        m.on("s1").ell(0.055, 0.035, -0.04, 0.022, 0.03, 0.022, M);
        m.on("s2").ell(0.05, 0.035, -0.17, 0.022, 0.03, 0.022, M);
        top(m);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.1 }), w = S(b.ph * 1) * b.mv;
        return { root: b.root, head: { r: [S(t * 1.5) * 0.06 + b.c * 0.3 - b.p * 0.4, S(t * 0.8) * 0.15, 0] }, s1: { p: [0, Math.max(0, w) * 0.06, 0] }, s2: { p: [0, Math.max(0, -w) * 0.05, 0], r: [0, S(t * 1.4) * 0.08, 0] }, tail: { r: [0, S(t * 1.4 - 0.6) * 0.12, 0] } };
      });
      model("y_hotaru2", { res: 66, h: 1.3, fly: 0.35, size: 1 }, (m) => {
        const N = 2502750, N2 = 4149140, R2 = 14701882, L = 14221170, W = 14086394, G = 15909978;
        m.bone("body", [0, 0.5, 0]).bone("head", [0, 0.84, 0.06], "body").bone("glow", [0, 0.42, -0.1], "body").boneLR("wing", [0.1, 0.72, -0.12], "body").boneLR("arm", [0.16, 0.66, 0.06], "body").boneLR("ant", [0.07, 1.06, 0.1], "head");
        m.on("glow").k(0.03).col(L, 0.95).ell(0, 0.24, -0.12, 0.15, 0.22, 0.15, { rot: [22, 0, 0] }).k(0).col(N);
        for (const y of [0.36, 0.24, 0.13]) m.torus(0, y, -0.09 - (0.36 - y) * 0.4, 0.148 - Math.abs(y - 0.26) * 0.28, 0.018, { rot: [22, 0, 0] });
        m.on("body").k(0.04).col(N2).ell(0, 0.56, 0, 0.145, 0.17, 0.13).k(0.01).col(R2).ell(0, 0.7, 0.02, 0.15, 0.07, 0.13).col(G).ball(0, 0.66, 0.15, 0.03);
        m.k(0.02).col(N).cap(0.07, 0.42, 0.04, 0.09, 0.2, 0.1, 0.042, 0.034, M).cap(0.09, 0.2, 0.1, 0.09, 0.16, 0.16, 0.036, 0.03, M);
        m.on("armL").k(0.02).col(N).cap(0.15, 0.66, 0.05, 0.26, 0.54, 0.12, 0.042, 0.036, M).cap(0.26, 0.54, 0.12, 0.22, 0.48, 0.24, 0.036, 0.034, M);
        m.on("armR").k(0).col(9067066).cap(-0.22, 0.2, 0.26, -0.22, 0.92, 0.26, 0.016).col(9067066).cap(-0.22, 0.9, 0.26, -0.22, 0.92, 0.36, 0.014);
        lantern(m, -0.22, 0.8, 0.36, 1, L, N);
        m.on("head").k(0.03).col(N).ball(0, 0.92, 0.06, 0.165).col(16773852).ell(0, 0.9, 0.13, 0.13, 0.115, 0.1);
        eyes(m, 0.058, 0.92, 0.22, 0.036, { turn: 18 });
        m.k(0.01).col(R2).ell(0, 1.04, 0.02, 0.16, 0.05, 0.16);
        m.on("antL").k(0.01).col(N).cap(0.06, 1.06, 0.1, 0.12, 1.24, 0.1, 0.018, 0.014, M).cap(0.12, 1.24, 0.1, 0.2, 1.26, 0.18, 0.014, 0.012, M).col(L, 0.8).ball(0.205, 1.26, 0.19, 0.026, M);
        m.on("wingL").k(0.02).col(N2);
        flat(m, [0.08, 0.74, -0.13], [0.42, 0.92, -0.3], 0.12, 0.03, [0.2, 0.3, 1], M);
        m.col(W, 0.15);
        flat(m, [0.08, 0.7, -0.16], [0.52, 0.72, -0.38], 0.13, 0.02, [0.2, 0.3, 1], M);
        flat(m, [0.08, 0.64, -0.16], [0.4, 0.5, -0.36], 0.09, 0.02, [0.2, 0.3, 1], M);
        top(m);
      }, (t, s) => {
        const b = base(t, s, { fly: 1 }), f = S(t * 26) * 0.22;
        return { root: b.root, head: { r: [b.c * 0.2 - b.p * 0.2, S(t * 0.7) * 0.1, 0] }, wingL: { r: [0, -f, 0] }, wingR: { r: [0, f, 0] }, armL: { r: [-b.c * 0.8 - b.p * 1.2, 0, 0] }, armR: { r: [-b.c * 0.5 - b.p * 1.4, 0, 0] }, glow: { s: 1 + S(t * 2.4) * 0.04 + b.c * 0.1 }, antL: { r: [0, 0, S(t * 2.2) * 0.06] }, antR: { r: [0, 0, -S(t * 2.2) * 0.06] } };
      });
    }
  });

  // js/models/yori2.js
  var yori2_exports = {};
  var TAU3, A4, blink;
  var init_yori2 = __esm({
    "js/models/yori2.js"() {
      init_sdf();
      init_tomo();
      init_yori();
      TAU3 = Math.PI * 2;
      A4 = Math.abs;
      blink = (t, p = 4.3) => t % p < 0.13 ? 0.1 : 1;
      model("y_kokeishi2", { res: 92, h: 1.32, hit: 0.7, size: 1.32 }, (m) => {
        const s1 = 8225928, s2 = 10133660, s3 = 11448742, mo = 6263864, mo2 = 8829002, red = 12862255, wh = 16183263, gl = 16765040, dk = 2761760;
        m.bone("body", [0, 0.3, 0]).bone("head", [0, 0.72, 0], "body").bone("roof", [0, 0.98, 0], "head").bone("fire", [0, 0.8, 0], "head").boneLR("eye", [0.07, 0.82, 0.19], "head").boneLR("arm", [0.27, 0.6, 0.02], "body").boneLR("hand", [0.42, 0.4, 0.1], "arm").boneLR("leg", [0.15, 0.2, 0.02]);
        m.on("legL").k(0.03).col(s1).ell(0.16, 0.1, 0.03, 0.125, 0.1, 0.145, M).k(0.012).col(mo).ell(0.19, 0.045, 0.13, 0.07, 0.03, 0.05, M);
        m.on("body").k(0.04).col(s2).cone(0, 0.4, 0, 0.26, 0.2, 0.17, 0.05).ell(0, 0.27, 0, 0.27, 0.1, 0.24).k(0.02).col(s3).cyl(0, 0.6, 0, 0.3, 0.045, 0.025);
        m.k(8e-3);
        for (let i = 0; i < 14; i++) {
          const a = i * TAU3 / 14, b = a + TAU3 / 14;
          m.col(i % 2 ? 14862730 : 13215842).cap(S(a) * 0.235, 0.44, C(a) * 0.235, S(b) * 0.235, 0.45, C(b) * 0.235, 0.032);
        }
        for (const x of [-0.11, 0, 0.11]) m.k(0).col(wh).box(x, 0.365, 0.245 - A4(x) * 0.18, 0.028, 0.035, 6e-3, 2e-3, { rot: [-8, x * 200, 8] }).box(x + 0.02, 0.31, 0.25 - A4(x) * 0.18, 0.026, 0.03, 6e-3, 2e-3, { rot: [-8, x * 200, -10] });
        m.on("head").k(0.012).col(s2);
        for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.cap(x * 0.185, 0.66, z * 0.17, x * 0.185, 0.94, z * 0.17, 0.036);
        m.k(0.01).col(s3).box(0, 0.66, 0, 0.22, 0.03, 0.2, 0.02).box(0, 0.945, 0, 0.22, 0.028, 0.2, 0.02).k(0).col(dk).box(0, 0.8, -0.03, 0.165, 0.13, 0.145, 0.03);
        m.on("fire").k(0.03).col(gl, 0.95).ell(0, 0.77, 0.04, 0.1, 0.075, 0.08);
        m.col(16751164, 0.9).cap(0, 0.8, 0.03, 0.01, 0.9, 0.02, 0.055, 0.012);
        m.on("eyeL").k(0).col(wh, 0.5).ell(0.078, 0.82, 0.155, 0.043, 0.056, 0.03, M).col(dk).ell(0.074, 0.818, 0.18, 0.022, 0.034, 0.014, M).col(16777215, 0.9).ball(0.082, 0.834, 0.192, 9e-3, M);
        m.on("head").k(0).col(red).ell(0, 0.728, 0.152, 0.03, 0.014, 0.02).col(14256758).ell(0.185, 0.77, 0.2, 0.02, 0.03, 0.02, PM);
        m.on("roof").k(0.03).col(s1).cone(0, 1.04, 0, 0.37, 0.09, 0.13, 0.03).k(0.02);
        for (let i = 0; i < 6; i++) {
          const a = (i + 0.5) * TAU3 / 6;
          m.cap(S(a) * 0.3, 0.985, C(a) * 0.3, S(a) * 0.4, 1.045, C(a) * 0.4, 0.042, 0.026);
        }
        m.k(0.012).col(s3).cyl(0, 1.15, 0, 0.085, 0.025, 0.012).ball(0, 1.215, 0, 0.066);
        spike(m, [0, 1.25, 0], [0, 1.33, 0], 0.035);
        m.k(0.028).col(mo).ell(-0.15, 1.075, 0.08, 0.17, 0.036, 0.13).ell(0.17, 1.07, -0.1, 0.13, 0.034, 0.12).cap(-0.28, 1.03, 0.16, -0.29, 0.92, 0.2, 0.035, 0.014).k(0).col(mo2).ball(-0.12, 1.115, 0.12, 0.045, P).ball(-0.2, 1.08, 0.02, 0.04, P).ball(0.15, 1.1, -0.1, 0.04, P);
        m.k(8e-3).col(5929524).cap(0.1, 1.1, 0.1, 0.12, 1.23, 0.12, 0.016, 0.012).col(mo2).ell(0.17, 1.245, 0.125, 0.06, 0.018, 0.034, { rot: [0, 0, 22] }).ell(0.075, 1.24, 0.12, 0.05, 0.016, 0.03, { rot: [0, 0, -26] });
        m.on("armL").k(0.02).col(s1).ball(0.29, 0.59, 0.02, 0.085, M).col(s3).ball(0.37, 0.49, 0.05, 0.07, M).on("handL").k(0.02).col(s2).ell(0.44, 0.36, 0.1, 0.125, 0.115, 0.12, M).k(0.012).col(mo).ell(0.47, 0.455, 0.06, 0.08, 0.03, 0.07, M);
        m.k(0.01).col(s2);
        for (const x of [-0.06, 0, 0.06]) m.ball(0.44 + x, 0.31, 0.2, 0.04, M);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.1 }), w = S(b.ph) * b.mv, br = S(t * 1.5), bl = Math.max(0.06, blink(t) - b.z * 0.6);
        return {
          root: b.root,
          body: { r: [0, 0, w * 0.06], s: [1, 1 + br * 0.01, 1] },
          head: { p: [0, br * 8e-3 + b.c * 0.04, 0], r: [b.c * 0.1 - b.p * 0.2 + b.z * 0.2, S(t * 0.6) * 0.12 * (1 - b.mv), b.z * 0.1] },
          roof: { p: [0, br * 8e-3 + b.c * 0.06 + b.p * 0.05, 0], r: [0, 0, S(t * 1.5 - 0.5) * 0.015 + b.z * 0.06] },
          fire: { s: [1 + S(t * 11) * 0.06, 1 + S(t * 13) * 0.12 + b.c * 0.5, 1 + S(t * 9) * 0.06] },
          eyeL: { s: [1, bl, 1] },
          eyeR: { s: [1, bl, 1] },
          armL: { r: [-w * 0.5 - b.p * 1.2 - b.c * 0.5, 0, br * 0.04 + b.c * 0.4] },
          armR: { r: [w * 0.5 - b.p * 1.2 - b.c * 0.5, 0, -br * 0.04 - b.c * 0.4] },
          handL: { r: [0, 0, S(t * 1.5 - 0.6) * 0.06] },
          handR: { r: [0, 0, -S(t * 1.5 - 0.6) * 0.06] },
          legL: { r: [w * 0.6, 0, 0], p: [0, Math.max(0, -w) * 0.05, 0] },
          legR: { r: [-w * 0.6, 0, 0], p: [0, Math.max(0, w) * 0.05, 0] }
        };
      });
      model("y_mogura2", { res: 92, h: 1.2, hit: 0.6, size: 1.15 }, (m) => {
        const fur = 6046548, fur2 = 4140346, bel = 11897468, pk = 14256776, pk2 = 15771296, st = 12174543, st2 = 8161428, ir = 3947076, br = 14197322, nv = 3495550, wh = 16183263, lea = 8014382;
        m.bone("body", [0, 0.12, 0]).bone("head", [0, 0.62, 0.04], "body").bone("nose", [0, 0.67, 0.38], "head").boneLR("eye", [0.1, 0.76, 0.24], "head").bone("hat", [0, 0.86, 0.02], "head").boneLR("arm", [0.29, 0.6, 0.04], "body").boneLR("hand", [0.46, 0.36, 0.16], "arm").boneLR("leg", [0.17, 0.14, 0.04]).bone("tail", [0, 0.2, -0.27], "body");
        m.on("body").k(0.07).col(fur).ell(0, 0.35, 0, 0.34, 0.3, 0.29).ell(0, 0.58, 0.01, 0.27, 0.15, 0.22).k(0).col(bel).ell(0, 0.33, 0.24, 0.22, 0.22, 0.14, P);
        m.k(0).col(nv).ell(0, 0.36, 0.25, 0.2, 0.19, 0.16, P).col(wh).ball(0, 0.37, 0.31, 0.07, P).col(nv).ball(0, 0.37, 0.33, 0.052, P).col(wh).box(0, 0.37, 0.33, 0.034, 9e-3, 0.05, 2e-3, P);
        m.k(8e-3).col(nv).cap(0.16, 0.52, 0.2, 0.2, 0.66, 0.08, 0.022, 0.02, M);
        m.on("tail").k(0.02).col(pk).cap(0, 0.2, -0.26, 0.03, 0.26, -0.42, 0.036, 0.014);
        m.on("legL").k(0.02).col(fur2).ell(0.17, 0.1, 0.03, 0.1, 0.08, 0.11, M).col(pk).ell(0.17, 0.045, 0.11, 0.09, 0.045, 0.11, M).k(6e-3).col(st);
        for (const x of [-0.05, 0, 0.05]) m.cap(0.17 + x, 0.045, 0.2, 0.17 + x * 1.2, 0.022, 0.265, 0.02, 7e-3, M);
        m.on("head").k(0.05).col(fur).ell(0, 0.73, 0.04, 0.235, 0.175, 0.21).k(0.03).cap(0, 0.68, 0.18, 0, 0.67, 0.33, 0.11, 0.068);
        m.on("nose").k(8e-3).col(pk2, 0.06).ball(0, 0.672, 0.4, 0.04);
        for (let i = 0; i < 11; i++) {
          const a = (i + 0.5) * TAU3 / 11, l = i === 0 || i === 10 ? 0.05 : 0.082;
          m.col(i % 2 ? pk : pk2, 0.05).cap(S(a) * 0.03, 0.672 + C(a) * 0.03, 0.4, S(a) * l * 1.1, 0.672 + C(a) * l * 1.1, 0.42, 0.016, 0.011);
        }
        m.on("eyeL").k(0).col(1314584).ell(0.108, 0.765, 0.238, 0.028, 0.034, 0.022, M).col(16777215, 0.9).ball(0.117, 0.779, 0.258, 0.0105, M);
        m.on("head").k(0.014).col(wh).cap(0.05, 0.825, 0.235, 0.17, 0.835, 0.18, 0.024, 0.014, M).k(0.02).cap(0.05, 0.6, 0.3, 0.15, 0.55, 0.28, 0.036, 0.012, M).cap(0, 0.57, 0.27, 0, 0.49, 0.29, 0.04, 0.012);
        m.on("hat").k(0.012).col(st2).ell(0, 0.85, 0.01, 0.235, 0.125, 0.215).k(8e-3).col(ir).torus(0, 0.85, 0.01, 0.232, 0.021).k(0).col(br).torus(0, 0.85, 0.01, 0.234, 9e-3);
        for (let i = 0; i < 8; i++) {
          const a = i * TAU3 / 8 + 0.4;
          m.ball(S(a) * 0.195, 0.915, 0.01 + C(a) * 0.18, 0.014);
        }
        m.k(8e-3).col(br).cyl(0, 0.94, 0.17, 0.07, 0.035, 0.01, { rot: [70, 0, 0] }).k(0).col(16773304, 1).cyl(0, 0.952, 0.206, 0.052, 0.012, 6e-3, { rot: [70, 0, 0] });
        m.k(0.01).col(st);
        spike(m, [0.17, 0.92, 0.02], [0.3, 1.09, 0.02], 0.05, M);
        spike(m, [0, 0.97, -0.02], [0, 1.16, -0.06], 0.045);
        m.on("armL").k(0.03).col(fur).cap(0.27, 0.58, 0.04, 0.44, 0.43, 0.13, 0.1, 0.085, M).k(0.01).col(lea).torus(0.41, 0.455, 0.115, 0.09, 0.022, { ...M, rot: [30, 0, -46] });
        m.on("handL").k(0.02).col(pk).ell(0.475, 0.37, 0.17, 0.115, 0.09, 0.07, { ...M, rot: [-20, 20, -14] }).k(8e-3).col(ir).ell(0.48, 0.35, 0.21, 0.105, 0.045, 0.05, M).col(st);
        for (const [x, l] of [[-0.07, 0.2], [0, 0.25], [0.07, 0.2]]) m.cap(0.485 + x, 0.335, 0.23, 0.49 + x * 1.35, 0.335 - l * 0.55, 0.25 + l * 0.75, 0.036, 8e-3, M);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.13 }), w = S(b.ph) * b.mv, br = S(t * 1.8), bl = Math.max(0.08, blink(t, 3.9) - b.z * 0.6), sn = Math.max(0, S(t * 13)) * (t % 4.2 < 1.1 ? 1 : 0);
        return {
          root: b.root,
          body: { s: [1 + br * 0.01, 1 - br * 0.01, 1 + br * 0.01], r: [b.p * 0.2, 0, w * 0.05] },
          head: { r: [br * 0.02 - b.c * 0.2 + b.z * 0.3, S(t * 0.7) * 0.2 * (1 - b.mv), b.z * 0.2] },
          nose: { s: [1 + sn * 0.2 + b.c * 0.1, 1 + sn * 0.2 + b.c * 0.1, 1], r: [0, 0, S(t * 1.4) * 0.12] },
          hat: { r: [0, 0, S(t * 1.8 - 0.8) * 0.02] },
          eyeL: { s: [1, bl, 1] },
          eyeR: { s: [1, bl, 1] },
          armL: { r: [-0.1 + w * 0.5 - b.p * 1.3 - b.c * 1.1, 0, br * 0.04 + b.c * 0.2] },
          armR: { r: [-0.1 - w * 0.5 - b.p * 1.5 - b.c * 1.1, 0, -br * 0.04 - b.c * 0.2] },
          handL: { r: [S(t * 2.2) * 0.08, 0, 0] },
          handR: { r: [S(t * 2.2 + 1) * 0.08, 0, 0] },
          legL: { r: [-w * 0.6, 0, 0], p: [0, Math.max(0, -w) * 0.05, 0] },
          legR: { r: [w * 0.6, 0, 0], p: [0, Math.max(0, w) * 0.05, 0] },
          tail: { r: [S(t * 2.4) * 0.15, S(t * 3.4) * 0.4, 0] }
        };
      });
      model("y_komori2", { res: 104, h: 1.35, fly: 0.42, hit: 0.55, size: 1.25 }, (m) => {
        const wax = 15983293, wax2 = 14268040, red = 11680308, red2 = 14180426, br = 14197322, br2 = 10119724, bk = 1971740, fl = 16747050;
        m.bone("body", [0, 0.4, 0]).bone("head", [0, 0.62, 0.02], "body").bone("crown", [0, 0.82, 0], "head").bone("f0", [0, 1.06, 0], "crown").boneLR("f1", [0.21, 0.99, 0], "crown").boneLR("ear", [0.12, 0.74, 0], "head").boneLR("eye", [0.075, 0.67, 0.18], "head").boneLR("w1", [0.13, 0.56, -0.03], "body").boneLR("w2", [0.48, 0.74, -0.07], "w1").boneLR("foot", [0.06, 0.24, 0.03], "body");
        m.on("body").k(0.04).col(wax).cap(0, 0.32, 0, 0, 0.54, 0, 0.13, 0.165).k(0).col(red).ell(0, 0.42, 0.14, 0.09, 0.15, 0.08, P).k(0.02).col(wax2);
        for (const [x, z, l] of [[-0.12, 0.1, 0.16], [0.13, 0.08, 0.2], [0, -0.14, 0.22], [-0.15, -0.03, 0.22], [0.15, -0.05, 0.17]]) m.cap(x, 0.48, z, x * 1.08, 0.48 - l, z * 1.08, 0.03, 0.024);
        m.k(0.01).col(br).torus(0, 0.55, 0, 0.165, 0.02).k(0).col(red2, 0.3).ball(0, 0.545, 0.17, 0.03);
        m.on("head").k(0.03).col(wax).ell(0, 0.675, 0.02, 0.2, 0.165, 0.175).k(0.015).col(wax2).cap(-0.08, 0.79, 0.1, -0.1, 0.71, 0.16, 0.032, 0.024).cap(0.1, 0.79, 0.09, 0.13, 0.73, 0.14, 0.03, 0.024).cap(0.01, 0.81, 0.11, 0.015, 0.765, 0.17, 0.03, 0.022);
        m.k(0).col(4528160).ell(0.078, 0.67, 0.15, 0.07, 0.068, 0.06, PM).on("eyeL").col(16742940, 0.9).ell(0.076, 0.668, 0.226, 0.029, 0.04, 0.018, M).col(bk).ell(0.074, 0.666, 0.242, 0.011, 0.024, 8e-3, M).col(16777215, 0.9).ball(0.083, 0.684, 0.246, 8e-3, M);
        m.on("head").k(0.01).col(red2).ell(0, 0.613, 0.192, 0.032, 0.023, 0.024).k(0).col(4856866).ell(0, 0.575, 0.165, 0.07, 0.018, 0.05, P).col(16775400).cone(0.04, 0.553, 0.168, 3e-3, 0.022, 0.019, 2e-3, M);
        m.on("earL").k(0.03).col(wax).cap(0.12, 0.76, 0, 0.285, 0.93, -0.04, 0.075, 0.02, M).k(0).col(red2).cap(0.135, 0.78, 0.055, 0.262, 0.905, 5e-3, 0.036, 0.012, PM);
        m.on("crown").k(0.01).col(br).cyl(0, 0.835, 0, 0.12, 0.022, 0.01).cap(0, 0.84, 0, 0, 0.94, 0, 0.026).cap(0, 0.87, 0, 0.13, 0.84, 0, 0.019, 0.018, M).cap(0.13, 0.84, 0, 0.21, 0.9, 0, 0.018, 0.018, M).cyl(0, 0.945, 0, 0.058, 0.014, 6e-3).cyl(0.21, 0.905, 0, 0.05, 0.013, 6e-3, M).k(0).col(br2).ball(0, 0.89, 0, 0.036);
        m.k(0.01).col(wax).cyl(0, 0.995, 0, 0.034, 0.045, 0.012).cyl(0.21, 0.945, 0, 0.029, 0.035, 0.01, M).cap(0.03, 1, 0.02, 0.036, 0.96, 0.025, 0.012, 0.015).cap(0.235, 0.95, 0.015, 0.238, 0.915, 0.018, 0.01, 0.013, M).k(0).col(bk).cap(0, 1.03, 0, 0, 1.06, 0, 7e-3).cap(0.21, 0.975, 0, 0.21, 1, 0, 6e-3, 6e-3, M);
        const F = (b, x, y, r, o) => {
          m.on(b).k(0.01).col(fl, 0.9).ell(x, y, 0, r, r * 1.3, r, o).cap(x, y + r * 0.7, 0, x, y + r * 3.1, 0, r * 0.8, r * 0.15, o).k(0).col(16773296, 1).ell(x, y - r * 0.15, r * 0.3, r * 0.6, r * 0.85, r * 0.8, o);
        };
        F("f0", 0, 1.085, 0.042, {});
        F("f1L", 0.21, 1.02, 0.034, M);
        m.on("w1L").k(0.012).col(wax).cap(0.13, 0.56, -0.03, 0.48, 0.8, -0.07, 0.046, 0.03, M).on("w2L").cap(0.48, 0.8, -0.07, 0.94, 0.74, -0.12, 0.03, 0.012, M).cap(0.48, 0.8, -0.07, 0.8, 0.43, -0.11, 0.024, 0.012, M).cap(0.48, 0.8, -0.07, 0.6, 0.3, -0.1, 0.022, 0.012, M).on("w1L").cap(0.42, 0.74, -0.065, 0.37, 0.3, -0.07, 0.022, 0.012, M).k(0).col(br).ball(0.48, 0.815, -0.06, 0.042, M);
        m.k(0.012).col(red, 0.08).ell(0.29, 0.52, -0.058, 0.19, 0.2, 0.018, { ...M, rot: [0, 0, 22] }).on("w2L").ell(0.54, 0.55, -0.09, 0.12, 0.24, 0.018, { ...M, rot: [0, 5, 4] }).ell(0.68, 0.57, -0.105, 0.13, 0.2, 0.016, { ...M, rot: [0, 6, 28] }).ell(0.8, 0.63, -0.115, 0.13, 0.13, 0.015, { ...M, rot: [0, 6, 46] });
        m.k(0).col(red2, 0.35).cap(0.5, 0.76, -0.07, 0.66, 0.4, -0.09, 0.012, 8e-3, PM).cap(0.5, 0.77, -0.07, 0.84, 0.6, -0.1, 0.012, 8e-3, PM).k(0.015).col(wax2).cap(0.6, 0.31, -0.1, 0.6, 0.22, -0.1, 0.02, 0.03, M).cap(0.8, 0.43, -0.11, 0.8, 0.35, -0.11, 0.018, 0.027, M).cap(0.94, 0.73, -0.12, 0.945, 0.65, -0.12, 0.016, 0.024, M).on("w1L").cap(0.37, 0.31, -0.07, 0.37, 0.21, -0.07, 0.02, 0.03, M);
        m.on("footL").k(8e-3).col(bk).cap(0.06, 0.24, 0.03, 0.065, 0.15, 0.06, 0.022, 0.017, M);
        for (const x of [-0.03, 0, 0.03]) m.cap(0.065, 0.15, 0.06, 0.065 + x, 0.115, 0.1, 0.014, 7e-3, M);
        void lantern;
      }, (t, s) => {
        const b = base(t, s, { jump: 0.16 }), f = S(t * 4.6), f2 = S(t * 4.6 - 1), up = b.c, bl = Math.max(0.06, blink(t, 3.9) - b.z * 0.6), fr = (o) => ({ s: [1 + S(t * 17 + o) * 0.1 + up * 0.6, 1 + S(t * 13 + o) * 0.18 + up * 1.1, 1 + S(t * 15 + o) * 0.1 + up * 0.6], r: [S(t * 7 + o) * 0.08 - b.p * 0.5, 0, S(t * 5 + o) * 0.06] });
        const w1 = (k) => ({ r: [0, -k * 0.4 * b.p, k * (f * 0.36 * (1 - up) + up * 0.6 + b.p * 0.3 - b.z * 0.5)] }), w2 = (k) => ({ r: [0, -k * 0.3 * b.p, k * (f2 * 0.34 * (1 - up) + up * 0.35 - b.z * 0.4)] });
        return {
          root: { ...b.root, p: [b.root.p?.[0] ?? 0, (b.root.p?.[1] ?? 0) - f * 0.035 + S(t * 1.7) * 0.02, b.root.p?.[2] ?? 0] },
          body: { r: [b.p * 0.3, 0, 0], s: [1, 1 + f * 0.015, 1] },
          head: { r: [-0.05 + S(t * 1.4) * 0.05 - b.p * 0.2 + b.z * 0.3, S(t * 0.9) * 0.2 * (1 - b.mv), S(t * 1.1) * 0.06] },
          crown: { r: [0, 0, S(t * 1.1 - 0.4) * 0.04] },
          f0: fr(0),
          f1L: fr(2),
          f1R: fr(4),
          earL: { r: [0, 0, S(t * 3.1) * 0.05] },
          earR: { r: [0, 0, -S(t * 2.7) * 0.05] },
          eyeL: { s: [1, bl, 1] },
          eyeR: { s: [1, bl, 1] },
          w1L: w1(1),
          w1R: w1(-1),
          w2L: w2(1),
          w2R: w2(-1),
          footL: { r: [f * 0.2 - b.p * 0.6, 0, 0] },
          footR: { r: [f * 0.2 - b.p * 0.6, 0, 0] }
        };
      });
    }
  });

  // js/models/yori3.js
  var yori3_exports = {};
  var TAU4, A5, max3, blink2, lids2, ring4, line4, bolt, FU, FU2, CW, CK, CK2, LK, DK2, SKN, GO, ZP, drum, qRaijin, st0, qKama;
  var init_yori3 = __esm({
    "js/models/yori3.js"() {
      init_sdf();
      init_tomo();
      init_yori();
      TAU4 = Math.PI * 2;
      A5 = Math.abs;
      max3 = Math.max;
      blink2 = (t, p = 4.3) => t % p < 0.13 ? 0.1 : 1;
      lids2 = (b, t, p) => {
        const s = [1, max3(0.08, blink2(t, p) - b.z * 0.6), 1];
        return { eyeL: { s }, eyeR: { s } };
      };
      ring4 = (n, f, o = 0) => {
        for (let i = 0; i < n; i++) {
          const a = (i + o) * TAU4 / n;
          f(S(a), C(a), i, a * D);
        }
      };
      line4 = (m, p, o) => {
        for (let i = 0; i < p.length - 1; i++) {
          const a = p[i], b = p[i + 1];
          m.cap(a[0], a[1], a[2], b[0], b[1], b[2], a[3], b[3], o);
        }
        return m;
      };
      bolt = (m, p, z, r, o) => line4(m, p.map(([x, y], i) => [x, y, z, r * (1 - i / p.length * 0.75)]), o);
      model("y_yado2", { res: 100, h: 1.45, hit: 0.55, size: 1.3 }, (m) => {
        const red = 13586229, red2 = 10631724, lt = 15766110, tip = 16770756, br = 13145663, dk = 4864564, ao = 6270616, s1 = 14208956, s2 = 12169378, s3 = 15459280;
        m.bone("body", [0, 0.2, 0.1]).bone("tower", [0, 0.16, -0.12]).bone("lens", [0, 1.13, -0.14], "tower").bone("cap", [0, 1.24, -0.14], "tower").boneLR("eye", [0.08, 0.36, 0.32], "body").bone("big", [0.2, 0.27, 0.24], "body").bone("pin", [0.47, 0.6, 0.47], "big").bone("sml", [-0.2, 0.25, 0.28], "body").boneLR("la", [0.2, 0.2, 0.2], "body").boneLR("lb", [0.22, 0.2, 0.06], "body").boneLR("lc", [0.2, 0.2, -0.08], "body").bone("feel", [0, 0.28, 0.4], "body");
        m.on("body").k(0.04).col(red).ell(0, 0.26, 0.14, 0.27, 0.15, 0.24).ell(0, 0.28, 0.32, 0.16, 0.11, 0.11).k(0.02).col(lt).ell(0, 0.2, 0.33, 0.13, 0.06, 0.1);
        m.k(0).col(tip).ball(0.13, 0.37, 0.24, 0.03, PM).ball(0, 0.4, 0.2, 0.034, P).ball(0.2, 0.33, 0.16, 0.024, PM).col(8006180).cap(-0.04, 0.235, 0.428, 0.04, 0.235, 0.428, 0.012, P);
        m.on("eyeL").k(0.012).col(lt).cap(0.06, 0.34, 0.34, 0.1, 0.5, 0.42, 0.032, 0.024, M).k(0).col(1512223).ball(0.104, 0.545, 0.43, 0.062, M).col(16777215, 0.9).ball(0.122, 0.57, 0.477, 0.021, M).ball(0.094, 0.52, 0.486, 0.01, M);
        m.on("feel").k(0.01).col(lt).cap(0.05, 0.27, 0.42, 0.13, 0.2, 0.55, 0.022, 0.015, M).cap(0.13, 0.2, 0.55, 0.09, 0.11, 0.58, 0.015, 0.01, M);
        m.on("big").k(0.02).col(lt).cap(0.2, 0.26, 0.24, 0.42, 0.3, 0.38, 0.06, 0.075).k(0.03).col(red).ell(0.56, 0.5, 0.42, 0.2, 0.24, 0.155).cap(0.64, 0.62, 0.43, 0.61, 1.02, 0.5, 0.115, 0.02).k(0.012).col(red2).ball(0.74, 0.56, 0.44, 0.035).ball(0.72, 0.68, 0.45, 0.03).ball(0.7, 0.8, 0.46, 0.025);
        m.on("pin").k(0.015).col(red).cap(0.46, 0.62, 0.47, 0.37, 0.93, 0.57, 0.09, 0.016);
        m.on("big").k(0).col(tip).cap(0.62, 0.87, 0.48, 0.61, 1.04, 0.51, 0.075, 0.03, P).cap(0.385, 0.84, 0.545, 0.365, 0.95, 0.58, 0.06, 0.03, P).ball(0.54, 0.47, 0.565, 0.05, P).ball(0.63, 0.41, 0.56, 0.034, P).ball(0.47, 0.4, 0.555, 0.028, P);
        m.k(4e-3).col(tip);
        for (const y of [0.68, 0.76, 0.84]) m.ball(0.55 + (y - 0.68) * 0.12, y, 0.47, 0.026);
        m.on("sml").k(0.02).col(lt).cap(-0.2, 0.25, 0.28, -0.32, 0.24, 0.42, 0.042, 0.04).col(red).ell(-0.31, 0.26, 0.5, 0.07, 0.07, 0.09).cap(-0.33, 0.28, 0.55, -0.27, 0.3, 0.68, 0.044, 0.012).col(tip).cap(-0.27, 0.24, 0.54, -0.22, 0.25, 0.66, 0.032, 0.01);
        for (const [b, z, kx, kz, x, zz] of [["laL", 0.2, 0.4, 0.3, 0.52, 0.4], ["lbL", 0.06, 0.45, 0.08, 0.6, 0.1], ["lcL", -0.08, 0.42, -0.16, 0.54, -0.26]]) m.on(b).k(0.012).col(red).cap(0.2, 0.2, z, kx, 0.27, kz, 0.046, 0.038, M).col(lt).cap(kx, 0.27, kz, x, 0.02, zz, 0.038, 0.014, M);
        m.on("tower").k(0.02).col(s2).cone(0, 0.6, -0.14, 0.29, 0.185, 0.42, 0.02).col(dk).cyl(0, 0.2, -0.14, 0.33, 0.045, 0.03);
        for (let r = 0; r < 6; r++) {
          const y = 0.305 + r * 0.124, R2 = 0.292 - r * 0.021, n = 11;
          ring4(n, (s, c, i, a) => {
            const cc = r === 3 ? i % 2 ? red : 14377542 : [s1, s2, s3, s1, s3][(i * 3 + r) % 5];
            m.k(6e-3).col(cc).box(s * R2, y, -0.14 + c * R2, R2 * 0.258, 0.053, 0.045, 0.02, { rot: [0, a, 0] });
          }, r % 2 * 0.5);
        }
        m.k(0).col(dk).box(0, 0.8, 0.09, 0.055, 0.075, 0.03, 0.02).cyl(0, 0.87, 0.09, 0.055, 0.03, 0.01, { rot: [90, 0, 0] }).col(16767370, 1).box(0, 0.8, 0.105, 0.035, 0.058, 0.026, 0.01).col(dk).cap(0, 0.74, 0.135, 0, 0.88, 0.13, 8e-3);
        m.col(ao).ell(-0.22, 0.4, 0.06, 0.1, 0.07, 0.08, P).ell(0.26, 0.34, -0.02, 0.07, 0.09, 0.1, P).ell(0, 0.36, -0.44, 0.16, 0.1, 0.07, P);
        m.k(6e-3).col(tip);
        for (const [x, y, z] of [[-0.27, 0.3, 0.04], [-0.21, 0.27, 0.11], [0.3, 0.28, 0.05], [-0.2, 0.5, -0.3]]) m.cone(x, y, z, 0.034, 0.018, 0.026, 4e-3, { rot: [30, 0, x > 0 ? -40 : 40] });
        m.k(0.01).col(s3).cone(0, 0.985, -0.14, 0.17, 0.26, 0.035, 0.01).cyl(0, 1.03, -0.14, 0.275, 0.02, 8e-3).k(4e-3).col(dk);
        ring4(9, (s, c) => m.cap(s * 0.25, 1.04, -0.14 + c * 0.25, s * 0.25, 1.13, -0.14 + c * 0.25, 0.0125));
        m.torus(0, 1.135, -0.14, 0.25, 0.0145);
        m.on("lens").k(0).col(5821626, 0.7).cyl(0, 1.145, -0.14, 0.145, 0.1, 0.02).col(14221298, 1).torus(0, 1.105, -0.14, 0.137, 0.02).torus(0, 1.185, -0.14, 0.137, 0.02).ell(0, 1.145, 0, 0.06, 0.034, 0.022);
        m.on("cap").k(6e-3).col(dk);
        ring4(6, (s, c) => m.cap(s * 0.155, 1.05, -0.14 + c * 0.155, s * 0.155, 1.25, -0.14 + c * 0.155, 0.015), 0.5);
        m.k(0.012).col(ao).cone(0, 1.3, -0.14, 0.215, 0.07, 0.055, 0.014).col(br).torus(0, 1.255, -0.14, 0.19, 0.02).cyl(0, 1.37, -0.14, 0.055, 0.025, 0.01).ball(0, 1.42, -0.14, 0.042);
        spike(m, [0, 1.44, -0.14], [0, 1.56, -0.14], 0.024);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.08 }), w = S(b.ph) * b.mv, br = S(t * 1.6), sn = max3(0, S(t * 6)) * (t % 5 < 1 ? 1 : 0), leg = (k, o) => {
          const q = S(b.ph + o) * b.mv;
          return { r: [0, q * 0.35, k * (max3(0, q) * 0.4 + b.c * 0.1)] };
        };
        return {
          root: b.root,
          body: { p: [0, br * 8e-3 + b.c * 0.03, 0], r: [-b.c * 0.2 + b.p * 0.1, 0, w * 0.05] },
          tower: { p: [0, br * 6e-3 + b.c * 0.02, 0], r: [-0.13 - b.c * 0.08 + b.p * 0.22 + b.z * 0.1, 0, -w * 0.05 + S(t * 1.6 - 0.6) * 0.015 + S(t * 3) * 0.1 * b.z] },
          lens: { s: [1 + b.c * 0.16, 1 + S(t * 9) * 0.02 + b.c * 0.1, 1 + b.c * 0.16], r: [0, t * 1.2, 0] },
          cap: { p: [0, b.c * 0.02 + b.p * 0.05, 0] },
          ...lids2(b, t, 4.7),
          big: { r: [-0.05 - b.c * 0.5 + b.p * 1 + S(t * 1.3) * 0.05, -b.p * 0.5, S(t * 1.1) * 0.05 - b.c * 0.1] },
          pin: { r: [0, 0, 0.08 + sn * 0.28 + b.c * 0.4 - b.p * 0.15] },
          sml: { r: [S(t * 2.1) * 0.1 - b.c * 0.3, 0, S(t * 1.7) * 0.08] },
          laL: leg(1, 0),
          laR: leg(-1, 3.1),
          lbL: leg(1, 2.1),
          lbR: leg(-1, 5.2),
          lcL: leg(1, 4.2),
          lcR: leg(-1, 1),
          feel: { r: [S(t * 2.7) * 0.12, S(t * 1.9) * 0.15, 0] }
        };
      });
      model("y_kamome2", { res: 104, h: 1.45, hit: 0.75, size: 1.3 }, (m) => {
        const wh = 14869220, gr = 8689322, gr2 = 11122888, bk = 2830656, nv = 3229806, nv2 = 2241104, og = 15764012, yl = 16235836, gd = 14854978, se = 4165560, se2 = 2843535, fo = 16186367;
        m.bone("body", [0, 0.24, 0]).bone("head", [0, 0.8, 0.03], "body").bone("jaw", [0, 0.82, 0.22], "head").bone("crest", [0, 1.06, 0], "head").boneLR("eye", [0.105, 0.96, 0.2], "head").boneLR("lid", [0.11, 1, 0.2], "head").boneLR("w1", [0.24, 0.74, -0.03], "body").boneLR("w2", [0.52, 0.92, -0.08], "w1").boneLR("leg", [0.12, 0.24, 0]).bone("tail", [0, 0.4, -0.24], "body").bone("hem", [0, 0.36, 0], "body");
        m.on("body").k(0.07).col(wh).ell(0, 0.5, 0.03, 0.275, 0.32, 0.26).cap(0, 0.68, 0.02, 0, 0.84, 0.03, 0.2, 0.18).on("head").ell(0, 0.92, 0.03, 0.225, 0.195, 0.21);
        m.on("body").k(0.02).col(nv).ell(0, 0.52, -0.06, 0.315, 0.33, 0.25);
        m.on("hem").k(0.02);
        ring4(11, (s, c, i) => {
          if (c > 0.72) return;
          m.col(i % 2 ? nv : nv2).cap(s * 0.27, 0.42, c * 0.22 - 0.05, s * 0.35, 0.16 + i % 3 * 0.03, c * 0.3 - 0.06, 0.075, 0.028);
        });
        m.on("body").k(8e-3).col(gd);
        line4(m, [[0.15, 0.74, 0.2, 0.017], [0.2, 0.6, 0.23, 0.017], [0.215, 0.44, 0.215, 0.017], [0.2, 0.28, 0.18, 0.017]], M);
        m.k(0.02).col(nv2);
        line4(m, [[0, 0.74, -0.2, 0.06], [0.16, 0.76, -0.13, 0.06], [0.215, 0.76, 0.03, 0.052], [0.14, 0.71, 0.18, 0.034]], M);
        m.k(0).col(gd).cap(0.2, 0.815, -0.08, 0.235, 0.8, 0.06, 0.016, 0.014, M);
        for (const y of [0.63, 0.52, 0.41]) m.col(gd).ell(0.085, y, 0.29 - A5(y - 0.5) * 0.12, 0.025, 0.025, 0.016, M);
        m.k(8e-3).col(gd).ell(0.265, 0.78, -0.02, 0.085, 0.03, 0.08, M);
        for (const z of [-0.07, -0.02, 0.03]) m.cap(0.32, 0.77, z, 0.35, 0.7, z, 0.017, 0.014, M);
        m.on("head").k(0.02).col(yl).cap(0, 0.9, 0.2, 0, 0.885, 0.39, 0.062, 0.044).cap(0, 0.885, 0.39, 0, 0.8, 0.46, 0.044, 0.012).col(8014364).cap(0.026, 0.93, 0.33, 0.03, 0.915, 0.37, 0.01, PM);
        m.on("jaw").k(0.01).col(yl).cap(0, 0.815, 0.19, 0, 0.775, 0.355, 0.046, 0.022).k(0).col(14170414).ball(0, 0.765, 0.35, 0.034, P).ell(0, 0.84, 0.28, 0.034, 0.022, 0.07);
        m.on("head").col(11047096).ell(0.12, 0.905, 0.2, 0.1, 0.07, 0.06, PM).on("eyeL").col(16767050, 0.5).ell(0.108, 0.955, 0.2, 0.068, 0.074, 0.036, M).col(1709602).ell(0.098, 0.945, 0.235, 0.032, 0.042, 0.02, M).col(16777215, 0.9).ball(0.108, 0.965, 0.25, 0.012, M);
        m.on("lidL").col(gr).ell(0.112, 1.02, 0.2, 0.08, 0.045, 0.05, { ...M, rot: [0, 0, 15] }).on("head").k(0.01).col(bk).cap(0.03, 1.01, 0.245, 0.21, 1.1, 0.13, 0.03, 0.013, M);
        m.on("crest").k(0.02).col(se2);
        line4(m, [[0, 1.04, -0.1, 0.13], [0, 1.22, -0.19, 0.115], [0, 1.4, -0.15, 0.085], [0, 1.51, -0.01, 0.056], [0, 1.47, 0.13, 0.034], [0, 1.39, 0.16, 0.018]]);
        m.col(se);
        line4(m, [[0.1, 1.03, -0.08, 0.085], [0.16, 1.17, -0.15, 0.07], [0.19, 1.29, -0.09, 0.05], [0.195, 1.31, 0.03, 0.03], [0.19, 1.26, 0.08, 0.015]], M);
        m.k(0.012).col(fo);
        for (const [y, z, r] of [[1.53, -0.09, 0.04], [1.565, 0.01, 0.042], [1.52, 0.11, 0.038], [1.44, 0.17, 0.03], [1.38, 0.165, 0.02], [1.46, -0.2, 0.034]]) m.ball(0, y, z, r);
        for (const [x, y, z, r] of [[0.19, 1.325, -0.08, 0.032], [0.2, 1.345, 0, 0.032], [0.195, 1.3, 0.07, 0.025], [0.19, 1.245, 0.08, 0.016]]) m.ball(x, y, z, r, M);
        m.k(0).col(10147048).cap(0.04, 1.1, -0.02, 0.03, 1.38, -0.07, 0.02, 0.014, PM).cap(0.05, 1.12, -0.2, 0.04, 1.38, -0.22, 0.024, 0.014, PM);
        m.on("w1L").k(0.025).col(nv).cap(0.24, 0.74, -0.03, 0.54, 0.93, -0.08, 0.08, 0.058, M).on("w2L").cap(0.54, 0.93, -0.08, 0.8, 1.16, -0.1, 0.055, 0.034, M).k(0).col(gd).cap(0.53, 0.98, -0.05, 0.78, 1.2, -0.08, 0.014, 0.01, M).on("w1L").cap(0.3, 0.845, -0.02, 0.53, 0.985, -0.05, 0.014, 0.014, M);
        m.on("w1L").k(6e-3);
        for (let i = 0; i < 4; i++) {
          const x = 0.28 + i * 0.075, y = 0.74 + i * 0.045;
          m.col(i % 2 ? gr2 : gr);
          flat(m, [x, y, -0.08 - i % 2 * 0.012], [x + 0.07 + i * 0.022, y - 0.36, -0.13 - i % 2 * 0.012], 0.062, 0.026, [0, 0, 1], M);
        }
        m.on("w2L");
        for (let i = 0; i < 6; i++) {
          const u = i / 5, x = 0.55 + u * 0.24, y = 0.92 + u * 0.22, a = (-72 + u * 100) / D, l = 0.4 - A5(u - 0.5) * 0.1;
          m.col(i % 2 ? gr2 : gr);
          const B2 = [x + C(a) * l, y + S(a) * l, -0.12 - i % 2 * 0.014];
          flat(m, [x, y, -0.1 - i % 2 * 0.014], B2, 0.06, 0.026, [0, 0, 1], M);
          m.col(bk).ball(B2[0], B2[1], B2[2], 0.1, PM);
        }
        m.on("tail").k(0.02).col(wh).cap(0, 0.36, -0.22, 0, 0.32, -0.4, 0.1, 0.06).col(bk).cap(0.07, 0.32, -0.36, 0.13, 0.29, -0.54, 0.045, 0.016, M).cap(0, 0.32, -0.38, 0, 0.28, -0.57, 0.045, 0.016);
        m.on("legL").k(0.01).col(og).cap(0.12, 0.26, 0, 0.13, 0.04, 0.01, 0.036, 0.03, M);
        for (const a of [-20, 10, 40]) m.cap(0.13, 0.034, 0.01, 0.13 + S(a / D) * 0.16, 0.022, 0.01 + C(a / D) * 0.16, 0.027, 0.018, M);
        m.ell(0.145, 0.016, 0.085, 0.07, 0.015, 0.07, M);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.16 }), w = S(b.ph) * b.mv, br = S(t * 1.8), f = S(t * 2.1), f2 = S(t * 2.1 - 0.9), g = b.g;
        const w1 = (k) => ({ r: [0, -k * (b.p * 0.6 + g * 0.8), k * (f * 0.07 + b.c * 0.4 - b.p * 0.5 - b.z * 0.5 - g * 0.3 + S(t * 23) * 0.04 * b.c)] }), w2 = (k) => ({ r: [0, -k * (b.p * 0.5 + g * 0.6), k * (f2 * 0.1 + b.c * 0.25 - b.p * 0.3 - b.z * 0.5)] });
        return {
          root: b.root,
          body: { s: [1 + br * 0.01 + b.c * 0.06, 1 + br * 0.01, 1 + br * 0.01 + b.c * 0.06], r: [b.p * 0.3 - b.c * 0.12, 0, w * 0.06] },
          head: { r: [b.p * 0.2 - b.c * 0.3 + b.z * 0.3, S(t * 0.7) * 0.24 * (1 - b.mv), S(t * 0.9) * 0.05] },
          jaw: { r: [0.04 + b.c * 0.6 + b.p * 0.4 + b.z * 0.3 + (t % 6 < 0.5 ? 0.3 : 0), 0, 0] },
          crest: { r: [S(t * 2.2) * 0.07 - b.p * 0.4 + b.c * 0.2, 0, S(t * 1.6) * 0.06], s: [1, 1 + b.c * 0.2, 1] },
          ...lids2(b, t, 4.9),
          lidL: { p: [0, b.c * 0.02 - (blink2(t, 4.9) < 1 ? 0.04 : 0), 0] },
          lidR: { p: [0, b.c * 0.02 - (blink2(t, 4.9) < 1 ? 0.04 : 0), 0] },
          w1L: w1(1),
          w1R: w1(-1),
          w2L: w2(1),
          w2R: w2(-1),
          hem: { r: [S(t * 1.8) * 0.04 + b.p * 0.2, S(t * 1.3) * 0.06, 0], s: [1 + b.c * 0.14, 1, 1 + b.c * 0.14] },
          legL: { r: [w * 0.7, 0, 0], p: [0, max3(0, -w) * 0.05, 0] },
          legR: { r: [-w * 0.7, 0, 0], p: [0, max3(0, w) * 0.05, 0] },
          tail: { r: [S(t * 2.4) * 0.06 + b.c * 0.3, S(t * 1.4) * 0.1, 0] }
        };
      });
      model("y_fugu2", { res: 96, h: 1.05, fly: 0.32, hit: 0.55, size: 1.15 }, (m) => {
        const pu = 5062492, mid = 14254138, bel = 16764806, sp = 3089976, fin = 14174772, bk = 2366502, gd = 14723910, wd = 15321232, cy = 0.56;
        m.bone("body", [0, cy, 0]).bone("spk", [0, cy, 0], "body").bone("skin", [0, cy, 0.27], "body").boneLR("eye", [0.16, cy + 0.08, 0.28], "skin").bone("fire", [0, 0.49, 0.33], "skin").boneLR("fin", [0.36, 0.53, 0.05], "body").bone("tail", [0, cy, -0.28], "body").bone("ring", [0, 0.95, 0], "body").boneLR("tas", [0.2, 0.24, 0.1], "body").bone("tasc", [0, 0.2, 0], "body");
        const R9 = { rot: [90, 0, 0] };
        m.on("body").k(0.03).col(mid).cyl(0, cy, 0, 0.33, 0.25, 0.03, R9).ell(0, cy, 0, 0.39, 0.39, 0.3);
        m.k(0).col(pu).ell(0, 0.86, -0.02, 0.42, 0.24, 0.24, P).ball(0.31, 0.7, 0.02, 0.09, PM).ball(0.33, 0.62, -0.1, 0.06, PM).col(7165048).ball(0.13, 0.92, 0.08, 0.05, PM).ball(0, 0.95, -0.08, 0.05, P).ball(0.24, 0.84, -0.03, 0.036, PM).col(15902812).ell(0.2, 0.27, 0.02, 0.06, 0.05, 0.13, PM);
        m.on("skin").col(bel, 0.28).cyl(0, cy, 0.27, 0.31, 0.024, 0.012, R9).on("body").col(15777912, 0.1).cyl(0, cy, -0.27, 0.31, 0.02, 0.01, R9);
        m.k(8e-3).col(fin).torus(0, cy, 0.25, 0.322, 0.034, R9).torus(0, cy, -0.245, 0.322, 0.034, R9).k(0).col(gd);
        ring4(16, (s, c) => m.ball(s * 0.33, cy + c * 0.33, 0.284, 0.0185));
        ring4(16, (s, c) => m.ball(s * 0.33, cy + c * 0.33, -0.278, 0.017));
        m.on("spk").k(0.012);
        for (const [z, n, o, l] of [[0.12, 12, 0.5, 0.11], [0, 12, 0, 0.15], [-0.12, 12, 0.5, 0.11]]) ring4(n, (s, c) => {
          if (A5(s) > 0.85 && z > 0) return;
          const r = 0.375 - A5(z) * 0.16;
          m.col(c > 0.05 ? sp : 16180157, c > 0.05 ? 0 : 0.08).cap(s * r, cy + c * r, z, s * (r + l), cy + c * (r + l), z * 1.25, 0.034, 8e-3);
        }, o);
        m.on("eyeL").k(0).col(16183516).ell(0.165, 0.645, 0.28, 0.083, 0.086, 0.05, M).col(1511964).ell(0.158, 0.64, 0.318, 0.045, 0.054, 0.024, M).col(16777215, 0.9).ball(0.176, 0.664, 0.336, 0.018, M).ball(0.146, 0.618, 0.339, 9e-3, M);
        m.on("skin").k(0.012).col(pu).cap(0.09, 0.75, 0.285, 0.24, 0.74, 0.28, 0.018, 0.026, M).col(15239002).torus(0, 0.475, 0.3, 0.062, 0.034, R9).k(0).col(8004630, 0.5).cyl(0, 0.475, 0.3, 0.046, 0.03, 4e-3, R9).on("fire").col(16766810, 1).ell(0, 0.468, 0.33, 0.026, 0.032, 0.014);
        m.on("skin").col(15768162, 0.2).ell(0.2, 0.52, 0.3, 0.045, 0.028, 0.03, PM);
        m.on("finL").k(0.014).col(fin);
        for (const [x, y, z] of [[0.56, 0.7, 0.02], [0.6, 0.57, -0.02], [0.55, 0.45, -0.04]]) m.cap(0.36, 0.53, 0.04, x, y, z, 0.05, 0.03, M);
        m.k(0.01).col(wd).cap(0.43, 0.55, 0.07, 0.55, 0.86, 0.33, 0.028, 0.032, M).k(0).col(16773844).ell(0.565, 0.885, 0.355, 0.056, 0.062, 0.056, M).col(fin).torus(0.487, 0.7, 0.197, 0.034, 0.013, { ...M, rot: [38, 0, -20] });
        m.on("tail").k(0.012).col(fin).cap(0, cy, -0.27, 0, cy + 0.02, -0.38, 0.06, 0.05);
        for (const a of [-50, -17, 17, 50]) m.cap(0, cy + 0.02, -0.38, 0, cy + 0.02 + S(a / D) * 0.2, -0.38 - C(a / D) * 0.17, 0.038, 0.032);
        m.on("ring").k(0).col(bk).cyl(0, 0.95, 0, 0.1, 0.03, 0.01).col(gd).torus(0, 0.975, 0, 0.09, 0.016).col(bk).torus(0, 1.05, 0, 0.075, 0.0155, { rot: [90, 20, 0] });
        const T4 = (b, x, y, z, l, o) => {
          m.on(b).k(0).col(gd).cap(x, y + 0.05, z, x, y, z, 0.012, 0.012, o).ball(x, y, z, 0.034, o).k(8e-3).col(fin).cone(x, y - 0.02 - l, z, 0.058, 0.026, l, 0.01, o).col(11023146).torus(x, y - 0.045, z, 0.032, 0.012, o);
        };
        T4("tasL", 0.25, 0.2, 0.12, 0.065, M);
        T4("tasc", 0, 0.15, 0, 0.075);
      }, (t, s) => {
        const b = base(t, s, { fly: 1, ba: 0.035 }), bt = max3(0, S(t * 3.2)) ** 6, hit = max3(bt * 0.5, b.p), big = 1 + S(t * 1.5) * 0.02 + b.c * 0.2 - b.p * 0.08, dn = (k) => ({ r: [-0.15 + S(t * 3.2 - 0.5) * 0.22 - b.c * 0.8 + b.p * 0.65, k * (-0.05 - hit * 0.22), k * (S(t * 1.6) * 0.06 - b.c * 0.3 + b.p * 0.3)] });
        return {
          root: { ...b.root, r: [b.root.r[0], b.root.r[1] + S(t * 0.55) * 0.12, b.root.r[2] + S(t * 0.9) * 0.05] },
          body: { s: big },
          spk: { s: 1 + b.c * 0.1 + b.p * 0.1 - b.g * 0.08 },
          skin: { p: [0, 0, S(t * 40) * 8e-3 * hit - b.c * 0.03 + b.p * 0.05], s: [1 + hit * 0.03, 1 + hit * 0.03, 1] },
          ...lids2(b, t, 4.1),
          fire: { s: [1 + S(t * 14) * 0.15 + b.c * 0.8, 1 + S(t * 11) * 0.2 + b.c * 0.9, 1 + b.p * 2.5] },
          finL: dn(1),
          finR: dn(-1),
          tail: { r: [0, S(t * 3.1) * 0.35, 0] },
          ring: { r: [S(t * 1.5) * 0.1 - b.p * 0.3, 0, S(t * 1.2) * 0.1] },
          tasL: { r: [S(t * 1.5 - 1) * 0.18 - b.p * 0.7, 0, S(t * 1.2 - 1) * 0.18] },
          tasR: { r: [S(t * 1.5 - 1.3) * 0.18 - b.p * 0.7, 0, S(t * 1.2 - 1.2) * 0.18] },
          tasc: { r: [S(t * 1.5 - 1.6) * 0.18 - b.p * 0.7, 0, S(t * 1.2 - 1.5) * 0.2] }
        };
      });
      model("y_kai2", { res: 96, h: 1.4, hit: 0.6, size: 1.3 }, (m) => {
        const SK4 = 16768188, SH = 16509658, SH2 = 15125940, ST = 15308154, ST2 = 13199695, IN = 5907512, LT2 = 16762970, CL = 5214159, CL2 = 3104668, HR = 8016440, PK = 16762032;
        m.bone("body", [0, 0.16, 0]).bone("shell", [0, 0.4, -0.06], "body").bone("spire", [0.02, 0.8, -0.1], "shell").bone("glow", [0, 0.84, 0.1], "spire").bone("head", [0, 0.42, 0.2], "body").boneLR("eye", [0.075, 0.47, 0.4], "head").boneLR("arm", [0.4, 0.42, 0.08], "body").boneLR("hand", [0.56, 0.3, 0.2], "arm").boneLR("leg", [0.19, 0.18, 0.02]);
        m.on("legL").k(0.03).col(CL).ell(0.2, 0.1, 0.07, 0.15, 0.105, 0.18, M).k(0.01).col(CL2).torus(0.2, 0.17, 0.03, 0.105, 0.03, M).k(0).col(SH).ell(0.2, 0.09, 0.22, 0.07, 0.05, 0.05, M);
        m.on("body").k(0.03).col(CL2).ell(0, 0.24, 0.02, 0.3, 0.13, 0.26);
        m.on("shell").k(0.02).col(SH).ell(0, 0.53, -0.08, 0.46, 0.34, 0.4).on("spire").k(0.012).ell(0.02, 0.86, -0.1, 0.335, 0.19, 0.31).ell(0.035, 1.06, -0.115, 0.225, 0.135, 0.21).ell(0.045, 1.215, -0.125, 0.14, 0.095, 0.135);
        spike(m, [0.05, 1.26, -0.13], [0.075, 1.48, -0.14], 0.08);
        m.k(0.02);
        m.on("shell");
        ring4(11, (s, c, i) => {
          if (c > 0.9) return;
          m.col(i % 2 ? ST : SH2);
          spike(m, [s * 0.39, 0.72, -0.08 + c * 0.34], [s * 0.53, 0.85, -0.08 + c * 0.47], 0.062);
        }, 0.5);
        m.on("spire");
        ring4(8, (s, c, i) => {
          m.col(i % 2 ? SH2 : ST);
          spike(m, [0.02 + s * 0.28, 0.95, -0.1 + c * 0.26], [0.02 + s * 0.385, 1.06, -0.1 + c * 0.36], 0.046);
        });
        m.k(0).col(ST).torus(0, 0.67, -0.08, 0.43, 0.034, { paint: true, sc: [1, 1, 0.87] }).torus(0.02, 0.86, -0.1, 0.335, 0.034, { paint: true, sc: [1, 1, 0.93] }).torus(0.035, 1.07, -0.115, 0.225, 0.028, P).torus(0.045, 1.22, -0.125, 0.14, 0.022, P).torus(0, 0.36, -0.08, 0.42, 0.03, { paint: true, sc: [1, 1, 0.87] });
        for (const [x, z, a] of [[-0.13, 0.185, -28], [0.16, 0.185, 28]]) m.on("spire").k(0).col(ST2).box(x, 0.85, z, 0.04, 0.068, 0.03, 0.02, { rot: [0, a, 0] }).on("glow").col(LT2, 1).box(x * 1.06, 0.85, z + 0.014, 0.021, 0.048, 0.028, 0.012, { rot: [0, a, 0] });
        m.on("shell").k(0.02).col(IN).ell(0, 0.46, 0.28, 0.24, 0.21, 0.24, { sub: true }).k(0.012).col(PK).torus(0, 0.46, 0.28, 0.275, 0.056, { rot: [82, 0, 0], sc: [1, 1, 0.9] }).torus(0, 0.46, 0.28, 0.275, 0.062, { rot: [82, 0, 0], sc: [1, 1, 0.9], paint: true }).k(0.02).cap(-0.2, 0.3, 0.28, -0.12, 0.2, 0.34, 0.06, 0.04);
        m.on("head").k(0.03).col(SK4).ell(0, 0.45, 0.27, 0.205, 0.18, 0.19).k(0.012).col(HR).ell(0, 0.6, 0.3, 0.13, 0.05, 0.1).cap(0, 0.61, 0.38, 0.05, 0.65, 0.45, 0.032, 0.014).cap(-0.03, 0.61, 0.38, -0.05, 0.64, 0.45, 0.028, 0.012);
        m.on("eyeL");
        eyes(m, 0.08, 0.47, 0.428, 0.052, { turn: 18 });
        m.on("head").k(6e-3).col(HR).cap(0.045, 0.55, 0.445, 0.13, 0.557, 0.405, 0.014, 0.017, M);
        cheek(m, 0.13, 0.4, 0.39, 0.03);
        mouth(m, 0.385, 0.455, 0.024);
        m.on("armL").k(0.03).col(SK4).cap(0.38, 0.42, 0.08, 0.54, 0.3, 0.2, 0.09, 0.085, M).k(0.012).col(SH).ell(0.46, 0.43, 0.1, 0.13, 0.1, 0.13, { ...M, rot: [0, 0, -34] }).col(ST).torus(0.485, 0.375, 0.13, 0.1, 0.022, { ...M, rot: [24, 0, -50] });
        m.on("handL").k(0.02).col(SK4).ball(0.57, 0.27, 0.23, 0.105, M).on("handR").k(0.012).col(SH);
        for (const x of [-0.07, 0, 0.07]) spike(m, [-0.57 + x, 0.28, 0.3], [-0.58 + x * 1.3, 0.29, 0.42], 0.038);
        m.on("handL").k(0.014);
        const Q = (u, v, w = 0) => [0.63 + u * 0.86 + w * 0.5, 0.3 + v, 0.39 - u * 0.5 + w * 0.86];
        for (let i = -4; i <= 4; i++) {
          const a = i * 0.33, B2 = Q(S(a) * 0.24, -0.1 + C(a) * 0.33), A0 = Q(0, -0.13);
          m.col(i % 2 ? ST : SH).cap(...A0, ...B2, 0.03, 0.056);
        }
        m.k(0.01).col(ST2).cap(...Q(-0.09, -0.15), ...Q(0.09, -0.15), 0.036).k(0).col(LT2, 1).ball(...Q(0, 0.02, 0.05), 0.042).col(ST2).torus(...Q(0, 0.02, 0.042), 0.05, 0.016, { rot: [90, 30, 0] });
        top(m);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.06 }), w = S(b.ph) * b.mv, br = S(t * 1.4), g = max3(b.g, b.c * 0.6);
        return {
          root: b.root,
          body: { r: [b.p * 0.2 - b.c * 0.05, 0, w * 0.07], s: [1 + br * 8e-3, 1 + br * 8e-3, 1] },
          shell: { r: [-b.c * 0.1 + b.p * 0.12 + S(t * 1.4 - 0.5) * 0.012, 0, -w * 0.03] },
          spire: { r: [S(t * 1.4 - 1) * 0.015 + b.p * 0.1, b.c * S(t * 20) * 0.06, b.z * 0.1], s: [1, 1 + b.c * 0.06, 1] },
          glow: { s: [1 + b.c * 0.2, 1 + S(t * 3) * 0.03 + b.c * 0.15, 1 + b.c * 0.1] },
          head: { p: [0, -g * 0.03, -g * 0.1 + b.p * 0.06], r: [br * 0.02 + b.z * 0.3, S(t * 0.6) * 0.16 * (1 - b.mv) * (1 - g), 0] },
          ...lids2(b, t, 4.5),
          armL: { r: [-w * 0.3 - g * 0.5 - b.p * 0.4, -g * 0.5, br * 0.03] },
          armR: { r: [w * 0.5 + b.c * 0.7 - b.p * 1.6, b.p * 0.5, -br * 0.03 - b.c * 0.3] },
          handL: { r: [0, -g * 0.4, 0] },
          handR: { r: [-b.p * 0.3, 0, 0] },
          legL: { r: [w * 0.5, 0, 0], p: [0, max3(0, -w) * 0.05, 0] },
          legR: { r: [-w * 0.5, 0, 0], p: [0, max3(0, w) * 0.05, 0] }
        };
      });
      model("y_shizuku2", { res: 104, h: 1.35, fly: 0.22, hit: 0.75, size: 1.2 }, (m) => {
        const WA = 8377330, WA2 = 4893148, WB = 13169147, LF3 = 6732140, LF22 = 11066490, LF32 = 4165464, LT2 = 16774072, PK = 15765424, PW = 16770798, GD2 = 15910490;
        m.bone("body", [0, 0.6, 0]).bone("head", [0, 0.93, 0.01], "body").bone("leaf", [0, 1.13, 0], "head").bone("glow", [0.27, 1.1, 0.05], "leaf").bone("bloom", [0, 1.18, -0.02], "leaf").boneLR("hair", [0.1, 1.02, -0.08], "head").boneLR("hair2", [0.21, 0.8, -0.16], "hair").boneLR("eye", [0.055, 1.02, 0.14], "head").boneLR("arm", [0.09, 0.85, 0], "body").boneLR("fore", [0.27, 0.79, 0.05], "arm").bone("skirt", [0, 0.62, 0], "body").bone("tail", [0, 0.42, 0], "body").bone("tail2", [0.03, 0.22, -0.03], "tail");
        m.on("body").k(0.04).col(WA, 0.08).cap(0, 0.6, 0, 0, 0.85, 0, 0.095, 0.08).cap(0, 0.84, 0, 0, 0.95, 0.01, 0.045);
        m.on("tail").k(0.04).cap(0, 0.58, 0, 0.02, 0.32, -0.02, 0.1, 0.065).on("tail2").col(WA2).cap(0.02, 0.32, -0.02, -0.02, 0.14, 0, 0.062, 0.034).k(0.02).cap(-0.02, 0.14, 0, 0.03, 0.03, 0.05, 0.034, 0.012);
        m.k(0).col(WB, 0.2).ball(0.1, 0.1, 0.04, 0.025).ball(-0.1, 0.17, -0.02, 0.018);
        m.on("skirt").k(0.012);
        ring4(6, (s, c) => {
          m.col(LF3);
          flat(m, [s * 0.05, 0.62, c * 0.05], [s * 0.25, 0.32, c * 0.25], 0.075, 0.024, [s, 0.9, c]);
        }, 0.5);
        ring4(8, (s, c, i) => {
          const B2 = [s * 0.36, 0.43 + i % 2 * 0.03, c * 0.36];
          m.col(PW);
          flat(m, [s * 0.05, 0.66, c * 0.05], B2, 0.098, 0.026, [s * 0.7, 1, c * 0.7]);
          m.col(PK).ball(B2[0], B2[1], B2[2], 0.1, P);
        });
        m.k(8e-3).col(GD2).torus(0, 0.665, 0, 0.1, 0.024).k(0).col(LT2, 0.8).ball(0, 0.665, 0.118, 0.032);
        m.on("body").k(0.02).col(LF32);
        ring4(7, (s, c) => {
          m.col(LF3);
          flat(m, [s * 0.03, 0.9, c * 0.03], [s * 0.2, 0.79, c * 0.17], 0.06, 0.022, [s * 0.5, 1, c * 0.5]);
        }, 0.5);
        m.on("armL").k(0.02).col(WA).cap(0.08, 0.85, 0, 0.27, 0.79, 0.05, 0.04, 0.034, M).on("foreL").cap(0.27, 0.79, 0.05, 0.42, 0.88, 0.1, 0.034, 0.026, M).k(0.012).ball(0.44, 0.9, 0.11, 0.034, M).k(0.01).col(LF3);
        flat(m, [0.27, 0.8, 0.05], [0.45, 0.46, 0.02], 0.085, 0.024, [0.4, 0.2, 1], M);
        m.col(GD2).torus(0.385, 0.858, 0.088, 0.034, 0.012, { ...M, rot: [0, -20, -58] });
        m.k(0).col(LF22).cap(0.28, 0.78, 0.08, 0.42, 0.52, 0.055, 0.012, 8e-3, PM);
        m.on("head").k(0.03).col(WA, 0.1).ell(0, 1.03, 0.01, 0.165, 0.155, 0.155);
        m.on("hairL").k(0.025).col(WA2).cap(0.08, 1.04, -0.08, 0.2, 0.82, -0.16, 0.07, 0.05, M).on("hair2L").cap(0.2, 0.82, -0.16, 0.17, 0.6, -0.2, 0.05, 0.034, M).cap(0.17, 0.6, -0.2, 0.24, 0.47, -0.18, 0.034, 0.01, M).k(0).col(WB, 0.2).ball(0.27, 0.42, -0.17, 0.022, M);
        m.on("head").k(0.02).col(WA2).cap(0, 1.13, 0.1, 0.1, 1.08, 0.13, 0.045, 0.03, M);
        m.on("eyeL");
        eyes(m, 0.06, 1.015, 0.147, 0.043);
        m.on("head");
        cheek(m, 0.1, 0.965, 0.12, 0.022, 16164548);
        mouth(m, 0.958, 0.148, 0.015, 4163256);
        m.k(0).col(PK).ell(0, 1.075, 0.152, 0.01, 0.018, 0.02, P);
        m.on("leaf").k(0.02).col(LF3).ell(0, 1.155, -0.01, 0.25, 0.036, 0.225, { rot: [-8, 0, 8] });
        m.k(0.035);
        ring4(10, (s, c, i) => m.ell(s * 0.235, 1.155 + s * -0.03 + i % 2 * 0.03 + c * 0.03, -0.01 + c * 0.21, 0.07, 0.026, 0.06));
        m.k(0).col(LF22);
        ring4(9, (s, c) => m.cap(0, 1.19, -0.01, s * 0.23, 1.185 + s * -0.03 + c * 0.03, -0.01 + c * 0.21, 9e-3, P));
        m.on("glow").k(0).col(LT2, 1).ball(0.285, 1.075, 0.05, 0.034).cap(0.275, 1.13, 0.04, 0.285, 1.09, 0.05, 0.01, 0.016);
        m.on("bloom").k(8e-3);
        ring4(7, (s, c) => {
          m.col(PW, 0.16);
          flat(m, [s * 0.03, 1.18, -0.02 + c * 0.03], [s * 0.16, 1.29, -0.02 + c * 0.16], 0.055, 0.022, [-s, 0.9, -c]);
          m.col(PK, 0.16).ball(s * 0.17, 1.31, -0.02 + c * 0.17, 0.05, P);
        });
        ring4(5, (s, c) => {
          m.col(PW, 0.16);
          flat(m, [s * 0.02, 1.18, -0.02 + c * 0.02], [s * 0.075, 1.36, -0.02 + c * 0.075], 0.05, 0.022, [-s, 0.3, -c]);
          m.col(PK, 0.16).ball(s * 0.08, 1.38, -0.02 + c * 0.08, 0.045, P);
        }, 0.5);
        m.k(0).col(LT2, 1).ball(0, 1.27, -0.02, 0.045);
        top(m);
      }, (t, s) => {
        const b = base(t, s, { fly: 1, ba: 0.035 }), f = S(t * 1.5), f2 = S(t * 1.5 - 0.9), f3 = S(t * 1.5 - 1.8), tw = b.p * 1.2;
        return {
          root: { ...b.root, r: [b.root.r[0], b.root.r[1] + S(t * 0.7) * 0.18 + tw, b.root.r[2]] },
          body: { r: [f * 0.03 - b.c * 0.1, 0, S(t * 0.9) * 0.05] },
          head: { r: [f2 * 0.04 + b.c * 0.15 + b.z * 0.3, S(t * 0.7 - 0.6) * 0.12 - tw * 0.4, S(t * 1.1) * 0.07] },
          leaf: { r: [f3 * 0.05 - b.p * 0.2, 0, f2 * 0.05] },
          bloom: { s: 1 + b.c * 0.22 + b.p * 0.12, r: [0, S(t * 0.5) * 0.3, 0] },
          glow: { r: [0, 0, f3 * 0.2], s: 1 + b.p * 0.4 },
          ...lids2(b, t, 4.4),
          armL: { r: [-b.c * 0.5 + f * 0.08, -b.p * 0.7, 0.42 + f * 0.16 + b.c * 0.5 - b.p * 0.4 - b.z * 0.5] },
          armR: { r: [-b.c * 0.5 - f * 0.08, b.p * 0.4, 0.1 + f2 * 0.14 - b.c * 0.8 + b.z * 0.3] },
          foreL: { r: [0, 0, 0.25 + f2 * 0.2 - b.p * 0.3] },
          foreR: { r: [0, 0, -0.05 + f3 * 0.2 + b.p * 0.3] },
          skirt: { r: [f2 * 0.05, t * 0.25 + tw, 0], s: [1 + f * 0.04 + b.p * 0.25 - b.c * 0.1, 1 - f * 0.03, 1 + f * 0.04 + b.p * 0.25 - b.c * 0.1] },
          tail: { r: [f2 * 0.12 + b.mv * 0.4, 0, f3 * 0.1] },
          tail2: { r: [f3 * 0.2 + b.mv * 0.3, 0, f2 * 0.2] },
          hairL: { r: [f2 * 0.1 + b.mv * 0.3 - b.p * 0.3, 0, f * 0.08 + b.p * 0.4] },
          hairR: { r: [f2 * 0.1 + b.mv * 0.3 - b.p * 0.3, 0, -f2 * 0.08 - b.p * 0.4] },
          hair2L: { r: [f3 * 0.14 + b.mv * 0.3, 0, f2 * 0.12 + b.p * 0.3] },
          hair2R: { r: [f3 * 0.14 + b.mv * 0.3, 0, -f3 * 0.12 - b.p * 0.3] }
        };
      });
      model("y_tako1", { res: 78, h: 0.68, hit: 0.35 }, (m) => {
        const TC = 5076128, TC2 = 3099256, GL = 16050896, RD3 = 15226172, RD22 = 12729904, PK = 16764344, RP = 14203002, IN = 1838876;
        m.bone("pot", [0, 0.06, 0]).bone("head", [0, 0.44, 0.02], "pot").boneLR("eye", [0.065, 0.56, 0.13], "head").boneLR("arm", [0.1, 0.46, 0.1], "pot").boneLR("arm2", [0.25, 0.43, 0.16], "arm").boneLR("fl", [0.1, 0.09, 0.1], "pot").boneLR("bl", [0.11, 0.09, -0.08], "pot");
        m.on("pot").k(0.03).col(TC).ell(0, 0.25, 0, 0.215, 0.175, 0.205).cyl(0, 0.4, 0, 0.14, 0.05, 0.02).k(0.01).col(GL).torus(0, 0.445, 0, 0.148, 0.034).k(0.01).col(IN).cyl(0, 0.46, 0, 0.118, 0.1, 0.02, { sub: true });
        m.k(6e-3).col(RP).torus(0, 0.315, 0, 0.196, 0.02).ball(0.05, 0.315, 0.2, 0.032).cap(0.05, 0.31, 0.21, 0.02, 0.22, 0.235, 0.015, 0.012).cap(0.055, 0.31, 0.21, 0.09, 0.235, 0.225, 0.015, 0.012);
        m.k(0).col(GL);
        ring4(9, (s, c, i) => m.cap(s * 0.15, 0.4, c * 0.15, s * 0.17, 0.385 - [0.03, 0.055, 0.015][i % 3], c * 0.165, 0.036, 0.024, P));
        m.col(TC2).box(0, 0.17, 0, 0.3, 0.013, 0.3, 0, P).box(0, 0.132, 0, 0.3, 9e-3, 0.3, 0, P);
        m.k(6e-3).col(GL).cone(-0.17, 0.2, 0.115, 0.034, 0.018, 0.022, 4e-3, { rot: [60, -50, 0] }).cone(-0.19, 0.25, 0.06, 0.024, 0.013, 0.018, 4e-3, { rot: [60, -70, 0] });
        m.on("head").k(0.03).col(RD3).ell(0, 0.6, 0, 0.155, 0.135, 0.143).cap(0, 0.42, 0, 0, 0.52, 0.01, 0.1, 0.12).k(0).col(RD22).ball(0.07, 0.715, -0.03, 0.04, P).ball(-0.05, 0.72, -0.06, 0.034, P).ball(-0.105, 0.69, 0, 0.024, P).ball(0.01, 0.735, 0.04, 0.022, P);
        m.on("eyeL");
        eyes(m, 0.066, 0.61, 0.122, 0.046, { w: 16771466, turn: 18, c: IN });
        m.on("head").k(8e-3).col(15762282).torus(0, 0.54, 0.143, 0.021, 0.013, { rot: [80, 0, 0] }).k(0).col(IN).ball(0, 0.54, 0.152, 0.013);
        cheek(m, 0.118, 0.555, 0.1, 0.026, 16753804);
        m.on("armL").k(0.012).col(RD3).cap(0.1, 0.47, 0.08, 0.21, 0.475, 0.14, 0.044, 0.04, M).on("arm2L").cap(0.21, 0.475, 0.14, 0.28, 0.4, 0.19, 0.04, 0.032, M).cap(0.28, 0.4, 0.19, 0.34, 0.43, 0.225, 0.032, 0.022, M).cap(0.34, 0.43, 0.225, 0.335, 0.48, 0.22, 0.022, 0.014, M);
        m.k(4e-3).col(PK).ball(0.255, 0.405, 0.21, 0.018, M).ball(0.298, 0.388, 0.218, 0.016, M).ball(0.33, 0.41, 0.242, 0.013, M);
        for (const [b, z, k] of [["flL", 0.1, 1], ["blL", -0.08, -1]]) {
          m.on(b).k(0.012).col(RD3);
          line4(m, [[0.09, 0.1, z, 0.05], [0.17, 0.045, z + k * 0.08, 0.043], [0.25, 0.035, z + k * 0.13, 0.034], [0.3, 0.07, z + k * 0.14, 0.022], [0.28, 0.105, z + k * 0.13, 0.014]], M);
          m.k(4e-3).col(PK).ball(0.19, 0.04, z + k * 0.08 + 0.036, 0.014, M).ball(0.24, 0.042, z + k * 0.13 + 0.03, 0.012, M);
        }
        top(m);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.16 }), w = S(b.ph) * b.mv, br = S(t * 2.2), hd = b.g * 0.14 + b.u * 0.06 + b.z * 0.05 + (t % 7 < 0.9 ? S(t % 7 / 0.9 * 3.14) * 0.07 * (1 - b.c) : 0), lg = (k, o) => ({ r: [S(b.ph + o) * b.mv * 0.5, k * S(t * 1.8 + o) * 0.06, k * (max3(0, S(b.ph + o)) * b.mv * 0.4 + b.p * 0.3)] });
        return {
          root: b.root,
          pot: { r: [b.p * 0.3 - b.c * 0.2, 0, w * 0.12 + S(t * 1.1) * 0.03] },
          head: { p: [0, -hd + br * 8e-3 - b.c * 0.05 + b.p * 0.09, 0], r: [b.z * 0.3 - b.c * 0.1, S(t * 0.8) * 0.25 * (1 - b.mv), S(t * 1.2) * 0.06], s: [1 + b.c * 0.1, 1 + b.p * 0.12, 1 + b.c * 0.1] },
          ...lids2(b, t, 3.7),
          armL: { r: [-b.c * 0.3 - b.p * 0.5, 0, S(t * 1.9) * 0.1 + b.c * 0.8 - w * 0.2] },
          armR: { r: [-b.c * 0.3 - b.p * 0.5, 0, -S(t * 1.9 + 1) * 0.1 - b.c * 0.8 - w * 0.2] },
          arm2L: { r: [0, -b.p * 0.5, S(t * 1.9 - 0.8) * 0.18 + b.c * 0.5] },
          arm2R: { r: [0, b.p * 0.5, -S(t * 1.9 + 0.2) * 0.18 - b.c * 0.5] },
          flL: lg(1, 0),
          flR: lg(-1, 3.14),
          blL: lg(1, 3.14),
          blR: lg(-1, 0)
        };
      });
      model("y_same1", { res: 82, h: 0.66, fly: 0.35, hit: 0.35 }, (m) => {
        const bk = 5927062, bk2 = 4149364, bl = 15129055, gum = 9056066, tooth = 16775406, sa = 11115712, sa2 = 14204882, sa3 = 16182260;
        m.bone("body", [0, 0.3, 0]).bone("jaw", [0, 0.24, 0.08], "body").boneLR("eye", [0.13, 0.36, 0.19], "body").bone("cry", [0, 0.46, -0.04], "body").boneLR("fin", [0.17, 0.24, 0.02], "body").bone("tail", [0, 0.32, -0.22], "body").bone("fluke", [0, 0.35, -0.42], "tail");
        m.on("body").k(0.05).col(bk).ell(0, 0.31, -0.02, 0.205, 0.185, 0.25).ell(0, 0.345, 0.15, 0.165, 0.125, 0.16);
        m.on("tail").k(0.05).cap(0, 0.32, -0.18, 0, 0.35, -0.42, 0.125, 0.046);
        m.on("fluke").k(0.02);
        flat(m, [0, 0.34, -0.4], [0, 0.57, -0.58], 0.07, 0.026, [1, 0, 0]);
        flat(m, [0, 0.35, -0.42], [0, 0.2, -0.55], 0.05, 0.024, [1, 0, 0]);
        m.on("body").k(0).col(bl).ell(0, 0.19, 0.05, 0.19, 0.13, 0.3, P).col(bk2).ball(0.13, 0.45, 0.02, 0.034, PM).ball(0.17, 0.4, -0.09, 0.026, PM).ball(0.07, 0.42, 0.22, 0.018, PM);
        m.k(8e-3).col(gum).ell(0, 0.235, 0.25, 0.09, 0.036, 0.09, { sub: true });
        m.on("jaw").k(0.035).col(bl).ell(0, 0.188, 0.17, 0.115, 0.042, 0.098).k(3e-3).col(tooth);
        for (const x of [-0.05, 0, 0.05]) m.cone(x, 0.228, 0.25 - A5(x) * 0.4, 0.014, 3e-3, 0.017, 2e-3);
        m.on("body");
        for (const x of [-0.075, -0.026, 0.026, 0.075]) m.cone(x, 0.258, 0.293 - A5(x) * 0.5, 3e-3, 0.017, 0.021, 2e-3);
        m.on("eyeL").k(0).col(16771466).ell(0.128, 0.36, 0.222, 0.052, 0.058, 0.034, { ...M, rot: [0, 38, 0] }).col(1380892).ell(0.133, 0.356, 0.238, 0.037, 0.045, 0.027, { ...M, rot: [0, 38, 0] }).col(16777215, 0.9).ball(0.135, 0.378, 0.264, 0.0145, M).ball(0.162, 0.343, 0.249, 8e-3, M);
        m.on("body").k(0).col(2898518);
        for (let i = 0; i < 3; i++) m.cap(0.206, 0.345, 0.035 - i * 0.05, 0.206, 0.275, 0.045 - i * 0.05, 9e-3, PM);
        m.col(bk2).ball(0.045, 0.36, 0.312, 95e-4, PM);
        cheek(m, 0.175, 0.29, 0.2, 0.02, 15245492);
        m.on("cry").k(0);
        for (const [x, y, z, w, h, a, b, c, col] of [[0, 0.55, -0.05, 0.05, 0.11, -16, 40, 0, sa3], [0.05, 0.51, 0.015, 0.034, 0.075, 8, 20, -24, sa2], [-0.052, 0.505, -0.02, 0.034, 0.07, -6, 55, 26, sa], [0.03, 0.5, -0.13, 0.036, 0.07, -34, 30, -12, sa], [-0.03, 0.47, -0.17, 0.026, 0.05, -40, 10, 16, sa2], [-0.02, 0.5, 0.07, 0.026, 0.045, 20, 50, 10, sa3]]) m.col(col, 0.08).box(x, y, z, w, h, w, 4e-3, { rot: [a, b, c] });
        m.on("body").col(sa2, 0.05).box(0.12, 0.455, 0.1, 0.022, 0.022, 0.022, 3e-3, { rot: [30, 40, 20] }).col(sa3, 0.05).box(-0.13, 0.44, -0.13, 0.026, 0.026, 0.026, 3e-3, { rot: [20, 10, 40] }).box(-0.02, 0.475, 0.19, 0.018, 0.018, 0.018, 3e-3, { rot: [40, 30, 10] }).on("tail").col(sa, 0.05).box(0.015, 0.42, -0.31, 0.024, 0.03, 0.024, 3e-3, { rot: [-20, 40, 10] });
        m.on("finL").k(0.03).col(bk);
        flat(m, [0.15, 0.25, 0.04], [0.38, 0.13, -0.06], 0.085, 0.028, [0.4, 1, 0.1], M);
        m.k(0).col(bk2).ball(0.38, 0.13, -0.06, 0.06, PM);
        top(m);
      }, (t, s) => {
        const b = base(t, s, { fly: 1, ba: 0.035 }), q = t * (2.2 + b.mv * 2), w = S(q), w2 = S(q - 0.8), w3 = S(q - 1.6), k = 0.7 + b.mv * 0.6;
        return {
          root: b.root,
          body: { r: [S(t * 1.3) * 0.05 - b.c * 0.25 + b.p * 0.2, w * 0.1 * k, S(t * 0.9) * 0.06], s: [1 + b.c * 0.07, 1 + b.c * 0.07, 1 - b.c * 0.06 + b.p * 0.08] },
          jaw: { r: [max3(0, S(t * 1.1)) * 0.1 + b.c * 0.55 - b.p * 0.1 + b.z * 0.3, 0, 0] },
          ...lids2(b, t, 4),
          cry: { s: [1 + b.c * 0.1, 1 + b.c * 0.4 + b.p * 0.15, 1 + b.c * 0.1], r: [0, 0, S(t * 30) * 0.03 * b.c] },
          finL: { r: [0, -b.p * 0.3, S(t * 2.4) * 0.18 - b.p * 0.4 + b.c * 0.3] },
          finR: { r: [0, b.p * 0.3, -S(t * 2.4) * 0.18 + b.p * 0.4 - b.c * 0.3] },
          tail: { r: [0, -w2 * 0.28 * k, 0] },
          fluke: { r: [0, -w3 * 0.4 * k, 0] }
        };
      });
      model("y_ankou1", { res: 82, h: 0.72, fly: 0.3, hit: 0.35 }, (m) => {
        const SK4 = 6968720, SK22 = 9271476, LIP = 14256806, IN = 3936816, RO = 3093862, KE = 14258490, KE2 = 15910506, IV = 16511192, br = 13145663, LT2 = 16770458;
        m.bone("body", [0, 0.28, 0]).bone("jaw", [0, 0.24, 0.02], "body").boneLR("eye", [0.1, 0.42, 0.14], "body").bone("rod1", [0, 0.49, 0.02], "body").bone("rod2", [0, 0.66, 0.06], "rod1").bone("lamp", [0, 0.67, 0.22], "rod2").boneLR("fin", [0.22, 0.27, 0], "body").bone("tail", [0, 0.3, -0.2], "body");
        m.on("body").k(0.03).col(SK4).ell(0, 0.33, -0.01, 0.25, 0.2, 0.215);
        m.on("jaw").col(SK22).ell(0, 0.2, 0.02, 0.235, 0.11, 0.21);
        m.on("body").k(0.012).col(IN).ell(0, 0.262, 0.16, 0.19, 0.062, 0.16, { sub: true });
        const L = (y, k, r, w) => {
          for (let i = 0; i < 8; i++) {
            const f = (j) => {
              const a = -1.2 + j * 0.3;
              return [S(a) * w, y + (1 - C(a)) * k, 5e-3 + C(a) * (w - 0.02)];
            };
            m.cap(...f(i), ...f(i + 1), r).cap(...f(i), ...f(i + 1), r + 6e-3, P);
          }
        };
        m.k(8e-3).col(LIP);
        L(0.312, -0.02, 0.024, 0.235);
        m.on("jaw");
        L(0.212, 0.08, 0.026, 0.235);
        m.k(0.01).col(15231098).ell(0, 0.222, 0.13, 0.08, 0.022, 0.08);
        m.k(3e-3).col(IV);
        for (const [a, l] of [[-0.75, 0.03], [-0.25, 0.024], [0.3, 0.033], [0.8, 0.026]]) m.cone(S(a) * 0.222, 0.238 + (1 - C(a)) * 0.08 + l * 0.5, C(a) * 0.205, 0.019, 3e-3, l, 2e-3);
        m.on("body");
        for (const [a, l] of [[-0.5, 0.028], [0.03, 0.034], [0.55, 0.026]]) m.cone(S(a) * 0.222, 0.292 - l * 0.5, C(a) * 0.205, 3e-3, 0.02, l, 2e-3);
        m.on("eyeL");
        eyes(m, 0.1, 0.425, 0.142, 0.05, { turn: 24, w: 14876566, c: 1840168 });
        m.on("body").k(6e-3).col(15789280).cap(0.05, 0.5, 0.15, 0.14, 0.505, 0.11, 0.017, 0.02, M);
        m.k(0).col(SK22).ball(0.17, 0.45, 0, 0.03, PM).ball(0.08, 0.51, -0.08, 0.034, PM).ball(0.21, 0.38, -0.06, 0.024, PM);
        cheek(m, 0.185, 0.36, 0.12, 0.026, 14256824);
        m.on("jaw").k(0.012);
        ring4(11, (s, c, i) => m.col(i % 2 ? RO : 4344454).cap(s * 0.16, 0.16, c * 0.15, s * 0.2, 0.075, c * 0.185, 0.044, 0.036));
        m.k(4e-3).col(KE2).torus(0, 0.148, 0.01, 0.188, 0.013).k(0).col(KE).ball(0, 0.13, 0.215, 0.032).col(8380596, 0.6).ball(0, 0.13, 0.238, 0.017);
        m.on("rod1").k(0.012).col(SK22);
        line4(m, [[0, 0.48, 0.02, 0.036], [0, 0.59, 0, 0.023], [0, 0.67, 0.06, 0.018]]);
        m.on("rod2");
        line4(m, [[0, 0.67, 0.06, 0.018], [0, 0.705, 0.15, 0.015], [0, 0.68, 0.23, 0.013]]);
        m.on("lamp").k(4e-3).col(br).cyl(0, 0.645, 0.235, 0.032, 0.024, 6e-3).k(0).col(8018474).torus(0, 0.655, 0.235, 0.032, 6e-3).torus(0, 0.637, 0.235, 0.032, 6e-3).k(0.01).col(LT2, 1).ball(0, 0.575, 0.235, 0.052).cap(0, 0.575, 0.235, 0, 0.62, 0.235, 0.035, 0.026).k(0).col(16751164, 1).cap(-0.014, 0.575, 0.28, 0.014, 0.575, 0.28, 0.012, P);
        m.on("finL").k(0.015).col(RO);
        for (const [x, y, z] of [[0.4, 0.37, -0.06], [0.42, 0.27, -0.05], [0.37, 0.18, -0.03]]) m.cap(0.21, 0.27, 0, x, y, z, 0.034, 0.026, M);
        m.k(0).col(KE2).ball(0.42, 0.27, -0.05, 0.032, PM).ball(0.4, 0.37, -0.06, 0.032, PM).ball(0.37, 0.18, -0.03, 0.032, PM);
        m.on("tail").k(0.02).col(SK4).cap(0, 0.3, -0.17, 0, 0.34, -0.3, 0.1, 0.045).col(RO);
        for (const a of [-36, 0, 36]) m.cap(0, 0.34, -0.3, 0, 0.34 + S(a / D) * 0.14, -0.3 - C(a / D) * 0.13, 0.03, 0.025);
        top(m);
      }, (t, s) => {
        const b = base(t, s, { fly: 1, ba: 0.03 }), f = S(t * 1.7), gp = t % 5.5 < 0.7 ? S(t % 5.5 / 0.7 * 3.14) : 0;
        return {
          root: b.root,
          body: { r: [f * 0.05 - b.c * 0.22 + b.p * 0.2, S(t * 0.8) * 0.14, S(t * 1.1) * 0.06], s: [1 + b.c * 0.06, 1 + S(t * 2) * 0.012, 1 + b.c * 0.06] },
          jaw: { r: [0.02 + gp * 0.2 + b.c * 0.4 - b.p * 0.06 + b.z * 0.3, 0, 0] },
          ...lids2(b, t, 4.6),
          rod1: { r: [f * 0.08 - b.c * 0.5 + b.p * 0.7, 0, S(t * 1.3) * 0.1 + b.z * 0.3] },
          rod2: { r: [S(t * 1.7 - 0.8) * 0.12 - b.c * 0.2 + b.p * 0.5, 0, S(t * 1.3 - 0.7) * 0.12] },
          lamp: { r: [S(t * 1.7 - 1.6) * 0.25 - b.p * 0.5, 0, S(t * 1.3 - 1.4) * 0.25], s: 1 + b.c * 0.45 + b.p * 0.2 },
          finL: { r: [0, S(t * 4) * 0.25 - b.p * 0.5, S(t * 4 + 1) * 0.15 + b.c * 0.3] },
          finR: { r: [0, -S(t * 4) * 0.25 + b.p * 0.5, -S(t * 4 + 1) * 0.15 - b.c * 0.3] },
          tail: { r: [0, S(t * 3) * 0.35, 0] }
        };
      });
      model("y_gaitou1", { res: 84, h: 1, hit: 0.7 }, (m) => {
        const ir = 4873062, ir2 = 3424844, ve = 5216906, ve2 = 8176808, pk = 14704762, pk2 = 15899296, tipc = 9437168, gl = 13629414;
        m.bone("base", [0, 0.1, 0]).bone("p1", [0, 0.12, 0], "base").bone("p2", [0.03, 0.32, 0], "p1").bone("head", [0, 0.6, 0.01], "p2").boneLR("eye", [0.055, 0.77, 0.13], "head").boneLR("fl", [0.05, 0.1, 0.05], "base").boneLR("bl", [0.05, 0.1, -0.05], "base").bone("lfA", [0.03, 0.28, 0], "p1").bone("lfB", [-0.015, 0.43, 0], "p2").bone("t0", [0, 0.95, 0], "head").boneLR("t1", [0.03, 0.95, 0], "head");
        m.on("base").k(0.03).col(ir).cone(0, 0.12, 0, 0.075, 0.035, 0.05, 0.02);
        for (const [b, z, x2, z2] of [["flL", 0.04, 0.17, 0.13], ["blL", -0.04, 0.15, -0.13]]) {
          m.on(b).k(0.02).col(ir);
          line4(m, [[0.03, 0.1, z, 0.042], [x2 * 0.6, 0.085, z2 * 0.65, 0.034], [x2, 0.025, z2, 0.03], [x2 * 1.32, 0.018, z2 * 1.25, 0.012]], M);
          m.k(0.01);
          line4(m, [[x2 * 0.85, 0.04, z2 * 0.85, 0.022], [x2 * 1, 0.015, z2 * 1.5, 0.01]], M);
          m.k(0).col(ve).ball(x2 * 0.7, 0.1, z2 * 0.72, 0.026, PM);
        }
        m.on("p1").k(0.015).col(ir);
        line4(m, [[0, 0.13, 0, 0.042], [0.035, 0.24, 0, 0.034], [0.03, 0.33, 0, 0.031]]);
        m.on("p2");
        line4(m, [[0.03, 0.33, 0, 0.031], [-0.015, 0.45, 0, 0.029], [-0.01, 0.56, 5e-3, 0.03], [0, 0.61, 0.01, 0.036]]);
        m.k(6e-3).col(ve).torus(0.036, 0.25, 0, 0.036, 0.014).torus(-0.015, 0.47, 0, 0.031, 0.013);
        m.on("lfA").k(0.012).col(ve2);
        line4(m, [[0.03, 0.28, 0, 0.016], [0.09, 0.3, 0.015, 0.013]]);
        flat(m, [0.08, 0.295, 0.015], [0.24, 0.37, 0.05], 0.058, 0.022, [-0.4, 1, 0.3]);
        m.on("lfB");
        line4(m, [[-0.015, 0.43, 0, 0.015], [-0.07, 0.46, 0.015, 0.012]]);
        flat(m, [-0.06, 0.455, 0.015], [-0.19, 0.54, 0.05], 0.048, 0.021, [0.5, 1, 0.3]);
        m.k(0).col(ve).cap(0.09, 0.312, 0.025, 0.22, 0.372, 0.055, 8e-3, P).cap(-0.07, 0.475, 0.025, -0.175, 0.545, 0.055, 7e-3, P);
        m.on("head").k(0.012).col(ir2).cone(0, 0.625, 0.01, 0.045, 0.085, 0.03, 0.01).k(0).col(gl, 0.42).ell(0, 0.765, 0.01, 0.155, 0.145, 0.15);
        m.k(4e-3).col(ir);
        ring4(5, (s, c) => {
          if (c > 0.5) return;
          line4(m, [[s * 0.1, 0.64, 0.01 + c * 0.1, 0.011], [s * 0.163, 0.765, 0.01 + c * 0.158, 0.011], [s * 0.12, 0.885, 0.01 + c * 0.118, 0.011]]);
        }, 0.5);
        m.on("eyeL");
        eyes(m, 0.058, 0.775, 0.142, 0.04, { turn: 20 });
        m.on("head");
        cheek(m, 0.1, 0.715, 0.13, 0.022, 16163752);
        mouth(m, 0.72, 0.16, 0.016, 3828326);
        m.k(0.012).col(ir).cone(0, 0.905, 5e-3, 0.165, 0.06, 0.042, 0.014).k(6e-3).col(ve).torus(0, 0.87, 5e-3, 0.155, 0.018).k(0).col(ve2).ell(-0.09, 0.92, 0.08, 0.05, 0.03, 0.04, P).ell(0.12, 0.9, -0.05, 0.04, 0.03, 0.05, P);
        m.k(0.015).col(pk).ell(0, 0.955, 0, 0.062, 0.036, 0.06);
        m.on("t0").col(pk2);
        line4(m, [[0, 0.96, 0, 0.032], [0.012, 1.03, 0, 0.026], [0, 1.08, 0.02, 0.018]]);
        m.k(0).col(tipc, 0.9).ball(0, 1.1, 0.025, 0.03);
        m.on("t1L").k(0.012).col(pk);
        line4(m, [[0.03, 0.965, 0, 0.028], [0.075, 1, 0.01, 0.022], [0.105, 1.035, 0.025, 0.016]], M);
        m.k(0).col(tipc, 0.9).ball(0.115, 1.05, 0.03, 0.024, M);
        top(m);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.16 }), w = S(b.ph) * b.mv, f = S(t * 1.6), f2 = S(t * 1.6 - 0.8), f3 = S(t * 1.6 - 1.6), lg = (o) => ({ r: [S(b.ph + o) * b.mv * 0.5, 0, 0], p: [0, max3(0, S(b.ph + o)) * b.mv * 0.03, 0] });
        return {
          root: b.root,
          p1: { r: [-b.c * 0.2 + b.p * 0.3, 0, f * 0.06 + w * 0.08] },
          p2: { r: [-b.c * 0.25 + b.p * 0.4 + b.z * 0.2, 0, f2 * 0.08 - w * 0.1] },
          head: { r: [b.c * 0.3 - b.p * 0.5 + b.z * 0.3, S(t * 0.7) * 0.2 * (1 - b.mv), f3 * 0.08], s: 1 + b.c * 0.08 + b.p * 0.06 },
          ...lids2(b, t, 4.2),
          flL: lg(0),
          flR: lg(3.14),
          blL: lg(3.14),
          blR: lg(0),
          lfA: { r: [0, 0, f2 * 0.14 + b.c * 0.4 - b.p * 0.3] },
          lfB: { r: [0, 0, -f3 * 0.14 - b.c * 0.4 + b.p * 0.3] },
          t0: { r: [f3 * 0.15 - b.p * 0.4, 0, f2 * 0.18], s: 1 + b.c * 0.3 },
          t1L: { r: [0, 0, f3 * 0.15 - b.c * 0.3], s: 1 + b.c * 0.3 },
          t1R: { r: [0, 0, -f2 * 0.15 + b.c * 0.3], s: 1 + b.c * 0.3 }
        };
      });
      FU = 8161468;
      FU2 = 5595290;
      CW = 16249316;
      CK = 4015472;
      CK2 = 6055580;
      LK = 12728880;
      DK2 = 2761776;
      SKN = 16773068;
      GO = 15774780;
      ZP = 16770154;
      drum = (m, x, y, z, r, h, o = {}) => {
        const R9 = { rot: [90, 0, 0] };
        m.k(0.01).col(LK).cyl(x, y, z, r * 0.92, h, 0.01, R9).ell(x, y, z, r * 1.1, r * 1.1, h * 1.1).k(0).col(SKN, o.g ?? 0.1).cyl(x, y, z, r * 0.9, h + r * 0.1, r * 0.06, R9).k(4e-3).col(DK2).torus(x, y, z + h * 0.92, r * 0.93, r * 0.11, R9).torus(x, y, z - h * 0.92, r * 0.93, r * 0.11, R9);
        m.k(0).col(GO);
        ring4(o.n ?? 10, (s, c) => m.ball(x + s * r * 0.97, y + c * r * 0.97, z + h + r * 0.06, r * 0.075));
        m.col(o.c ?? LK);
        const f = z + h + r * 0.1;
        ring4(3, (s, c, i) => {
          const a = i * TAU4 / 3 + 0.3, q = (b, l) => [x + S(b) * r * l, y + C(b) * r * l, f];
          m.ball(...q(a, 0.32), r * 0.2, P);
          line4(m, [[...q(a + 0.35, 0.42), r * 0.13], [...q(a + 0.9, 0.55), r * 0.09], [...q(a + 1.4, 0.6), r * 0.035]], P);
        });
      };
      model("y_taiko1", { res: 92, h: 0.82, hit: 0.4 }, (m) => {
        m.bone("body", [0, 0.12, 0]).bone("drum", [0, 0.28, 0.08], "body").bone("head", [0, 0.42, 0.02], "body").boneLR("eye", [0.065, 0.56, 0.16], "head").boneLR("ear", [0.13, 0.64, 0], "head").boneLR("arm", [0.17, 0.36, 0.03], "body").boneLR("hand", [0.29, 0.33, 0.12], "arm").boneLR("leg", [0.09, 0.1, 0.02]).bone("tail", [0, 0.2, -0.16], "body").bone("tail2", [0, 0.36, -0.32], "tail");
        m.on("body").k(0.04).col(FU).ell(0, 0.26, -0.02, 0.175, 0.175, 0.14).cap(0, 0.36, 0, 0, 0.44, 0.01, 0.12, 0.1);
        m.on("drum");
        drum(m, 0, 0.27, 0.06, 0.165, 0.075, { n: 12 });
        m.on("legL").k(0.02).col(FU).ell(0.1, 0.075, 0.03, 0.07, 0.07, 0.085, M).k(0.01).col(CW);
        for (const x of [-0.035, 0, 0.035]) m.ball(0.105 + x, 0.035, 0.105, 0.024, M);
        m.on("head").k(0.03).col(FU).ell(0, 0.56, 0.02, 0.175, 0.15, 0.155).k(0.02).col(CW).ell(0, 0.51, 0.13, 0.085, 0.06, 0.065).k(0.025);
        for (const [x, y, z, r] of [[0, 0.715, 0.06, 0.062], [0.07, 0.7, 0.03, 0.055], [-0.075, 0.695, 0.02, 0.058], [0, 0.7, -0.05, 0.07], [0.12, 0.62, -0.07, 0.06], [-0.12, 0.62, -0.07, 0.06], [0, 0.6, -0.13, 0.075]]) m.ball(x, y, z, r);
        m.k(0).col(DK2).ell(0, 0.543, 0.193, 0.022, 0.016, 0.014);
        m.col(11030618).cap(-0.028, 0.498, 0.192, 0, 0.488, 0.196, 7e-3, P).cap(0.028, 0.498, 0.192, 0, 0.488, 0.196, 7e-3, P).k(2e-3).col(CW).cone(0.034, 0.482, 0.184, 2e-3, 0.011, 0.014, 2e-3).k(0);
        m.on("eyeL");
        eyes(m, 0.072, 0.58, 0.152, 0.038, { turn: 20 });
        m.on("head");
        cheek(m, 0.12, 0.528, 0.12, 0.024, 15899290);
        m.k(6e-3).col(GO, 0.1);
        spike(m, [0.085, 0.72, 0.07], [0.125, 0.835, 0.06], 0.034, M);
        m.k(0).col(FU2).ell(0, 0.635, 0.155, 0.014, 0.03, 0.03, P).ell(0.035, 0.63, 0.15, 0.01, 0.024, 0.03, { ...PM, rot: [0, 0, -14] });
        m.on("earL").k(0.02).col(FU).ell(0.185, 0.625, -0, 0.068, 0.04, 0.03, { ...M, rot: [0, 0, 24] }).k(0).col(15899290).ell(0.19, 0.625, 0.024, 0.042, 0.02, 0.02, { ...PM, rot: [0, 0, 24] });
        m.on("armL").k(0.02).col(FU).cap(0.15, 0.37, 0.02, 0.28, 0.34, 0.12, 0.05, 0.04, M).on("handL").k(0.012).col(CW).ball(0.295, 0.345, 0.135, 0.05, M).k(4e-3).col(14859652).cap(0.31, 0.28, 0.1, 0.335, 0.53, 0.22, 0.02, 0.022, M).k(0).col(CW).ball(0.338, 0.555, 0.232, 0.034, M).col(LK).torus(0.318, 0.4, 0.16, 0.023, 9e-3, { ...M, rot: [24, 0, -6] });
        m.on("tail").k(0.03).col(FU2).cap(0, 0.2, -0.13, 0, 0.27, -0.27, 0.05, 0.055).k(0.025).col(CK).ball(0, 0.32, -0.31, 0.085).on("tail2").ball(0.06, 0.41, -0.34, 0.09).ball(-0.07, 0.4, -0.35, 0.085).col(CK2).ball(0, 0.48, -0.35, 0.1).ball(0.09, 0.5, -0.37, 0.06).ball(-0.09, 0.49, -0.36, 0.062).k(0).col(ZP, 1);
        bolt(m, [[0.1, 0.47], [0.18, 0.42], [0.145, 0.385], [0.24, 0.3]], -0.35, 0.024);
        bolt(m, [[-0.1, 0.52], [-0.17, 0.56], [-0.15, 0.6], [-0.24, 0.665]], -0.36, 0.024);
        top(m);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.18 }), w = S(b.ph) * b.mv, bt = max3(0, S(t * 4)) ** 5, bt2 = max3(0, S(t * 4 + 3.14)) ** 5, i = (1 - b.mv) * (1 - b.c), hit = max3(bt, bt2) * i, f = S(t * 1.8);
        return {
          root: b.root,
          body: { r: [b.p * 0.15 - b.c * 0.15, 0, w * 0.1] },
          drum: { s: [1 + hit * 0.03 + b.p * 0.12, 1 + hit * 0.03 + b.p * 0.12, 1 + S(t * 44) * 0.04 * hit + b.p * 0.1] },
          head: { r: [hit * 0.06 - b.c * 0.25 + b.p * 0.2 + b.z * 0.3, S(t * 0.7) * 0.16 * (1 - b.mv), S(t * 1.2) * 0.07] },
          ...lids2(b, t, 3.8),
          earL: { r: [0, 0, f * 0.08 - hit * 0.2 + b.c * 0.3] },
          earR: { r: [0, 0, -f * 0.08 + hit * 0.2 - b.c * 0.3] },
          armL: { r: [-0.1 + bt * 0.35 * i - b.c * 1.2 + b.p * 0.7 + w * 0.5, 0, b.c * 0.4] },
          armR: { r: [-0.1 + bt2 * 0.35 * i - b.c * 1.2 + b.p * 0.7 - w * 0.5, 0, -b.c * 0.4] },
          handL: { r: [0.15 + bt * 0.5 * i - b.c * 0.5 + b.p * 0.9, 0, bt * 0.3 * i + b.p * 0.4] },
          handR: { r: [0.15 + bt2 * 0.5 * i - b.c * 0.5 + b.p * 0.9, 0, -bt2 * 0.3 * i - b.p * 0.4] },
          legL: { r: [-w * 0.7, 0, 0], p: [0, max3(0, w) * 0.05, 0] },
          legR: { r: [w * 0.7, 0, 0], p: [0, max3(0, -w) * 0.05, 0] },
          tail: { r: [f * 0.08 - b.c * 0.2, S(t * 2.2) * 0.2, 0] },
          tail2: { r: [0, S(t * 2.2 - 0.8) * 0.15, 0], s: 1 + S(t * 2.6) * 0.04 + b.c * 0.25 + S(t * 31) * 0.03 * b.c }
        };
      });
      qRaijin = quadAnim({ leg: 0.5 });
      model("y_taiko2", { res: 104, h: 1.6, hit: 0.7, size: 1.3 }, (m) => {
        m.bone("body", [0, 0.56, 0]).bone("head", [0, 0.86, 0.3], "body").bone("jaw", [0, 0.84, 0.44], "head").boneLR("eye", [0.09, 0.98, 0.5], "head").boneLR("ear", [0.16, 1.06, 0.3], "head").bone("mane", [0, 0.84, 0.18], "body").bone("ring", [0, 1, -0.12], "body").bone("tail", [0, 0.62, -0.42], "body").bone("tail2", [0, 0.84, -0.64], "tail");
        legs4(m, { x: 0.19, y: 0.5, zf: 0.24, zb: -0.3 });
        m.on("body").k(0.06).col(FU).ell(0, 0.58, -0.08, 0.24, 0.22, 0.38).ell(0, 0.64, 0.18, 0.26, 0.27, 0.2).k(0.03).col(CW).ell(0, 0.47, 0.06, 0.16, 0.13, 0.26);
        m.on("flL").k(0.03).col(FU).cap(0.19, 0.54, 0.24, 0.22, 0.22, 0.28, 0.115, 0.078, M).k(0.02).col(CW).ell(0.225, 0.075, 0.32, 0.1, 0.075, 0.12, M).k(8e-3).col(GO).torus(0.222, 0.19, 0.285, 0.083, 0.024, M).k(4e-3).col(DK2);
        for (const x of [-0.055, 0, 0.055]) m.cap(0.225 + x, 0.05, 0.425, 0.225 + x * 1.15, 0.022, 0.475, 0.02, 7e-3, M);
        m.on("blL").k(0.03).col(FU).cap(0.18, 0.54, -0.3, 0.22, 0.32, -0.38, 0.135, 0.075, M).cap(0.22, 0.32, -0.38, 0.21, 0.13, -0.32, 0.072, 0.06, M).k(0.02).col(CW).ell(0.215, 0.07, -0.27, 0.09, 0.07, 0.115, M).k(8e-3).col(GO).torus(0.213, 0.165, -0.325, 0.07, 0.022, M).k(4e-3).col(DK2);
        for (const x of [-0.05, 0, 0.05]) m.cap(0.215 + x, 0.045, -0.175, 0.215 + x * 1.15, 0.02, -0.13, 0.018, 7e-3, M);
        m.k(0).col(ZP, 0.5).cap(0.235, 0.72, -0.02, 0.27, 0.6, -0.08, 0.016, PM).cap(0.27, 0.6, -0.08, 0.25, 0.6, -0, 0.014, PM).cap(0.25, 0.6, 0, 0.27, 0.47, -0.06, 0.014, 6e-3, PM);
        m.on("mane").k(0.035);
        ring4(11, (s, c, i) => m.col([CK, CK2, CW][i % 3]).ball(s * 0.27, 0.82 + c * 0.24, 0.16 - i % 2 * 0.05, 0.115 + i % 3 * 0.012));
        m.col(CK).ball(0, 0.84, 0.06, 0.2).col(CW).ball(0, 0.55, 0.36, 0.1).ball(0.11, 0.6, 0.34, 0.09, M);
        m.on("head").k(0.04).col(FU).ell(0, 0.95, 0.36, 0.2, 0.175, 0.18).k(0.03).col(CW).ell(0, 0.88, 0.52, 0.115, 0.075, 0.1).on("jaw").k(0.02).col(CW).ell(0, 0.81, 0.48, 0.09, 0.04, 0.1).k(0).col(8004662).ell(0, 0.846, 0.53, 0.075, 0.012, 0.08);
        m.k(3e-3).col(16775920).cone(0.058, 0.87, 0.565, 0.018, 3e-3, 0.034, 3e-3, M).on("head").cone(0.032, 0.826, 0.605, 2e-3, 0.013, 0.02, 2e-3, M);
        m.k(0).col(DK2).ell(0, 0.925, 0.615, 0.036, 0.025, 0.022);
        m.on("eyeL").col(16771488, 0.5).ell(0.095, 0.985, 0.5, 0.048, 0.046, 0.03, { ...M, rot: [0, 24, 8] }).col(DK2).ell(0.09, 0.983, 0.521, 0.024, 0.034, 0.018, M).col(16777215, 0.9).ball(0.1, 0.998, 0.536, 0.0115, M);
        m.on("head").k(0.01).col(FU2).cap(0.04, 1.02, 0.53, 0.155, 1.065, 0.46, 0.026, 0.018, M);
        m.k(0.025).col(CW).ball(0, 1.12, 0.36, 0.075).ball(0.07, 1.1, 0.33, 0.06, M).ball(0, 1.12, 0.27, 0.08);
        m.k(8e-3).col(GO, 0.1);
        line4(m, [[0.09, 1.09, 0.36, 0.05], [0.17, 1.2, 0.36, 0.038], [0.17, 1.32, 0.4, 0.022], [0.145, 1.4, 0.43, 7e-3]], M);
        m.on("earL").k(0.02).col(FU).ell(0.225, 1.03, 0.28, 0.09, 0.05, 0.035, { ...M, rot: [0, 0, 20] }).k(0).col(15899290).ell(0.235, 1.03, 0.31, 0.055, 0.025, 0.02, { ...PM, rot: [0, 0, 20] });
        m.on("ring").k(0).col(GO).torus(0, 1, -0.12, 0.52, 0.024, { rot: [90, 0, 0] });
        for (let i = -3; i <= 3; i++) {
          const a = i * 0.66;
          drum(m, S(a) * 0.52, 1 + C(a) * 0.52, -0.12, 0.135, 0.062, { n: 8 });
          m.k(0).col(ZP, 1);
          if (i < 3) {
            const q = a + 0.33, e = [S(q), C(q)], n = [C(q), -S(q)], T4 = (l, w) => [e[0] * l + n[0] * w, 1 + e[1] * l + n[1] * w];
            bolt(m, [T4(0.5, 0), T4(0.6, 0.035), T4(0.62, -0.03), T4(0.76, 0.01)], -0.12, 0.028);
          }
        }
        m.on("tail").k(0.04).col(FU2).cap(0, 0.62, -0.4, 0, 0.74, -0.58, 0.085, 0.08).col(CK).ball(0, 0.8, -0.64, 0.12).on("tail2").ball(0.09, 0.92, -0.68, 0.125).ball(-0.1, 0.91, -0.68, 0.12).col(CK2).ball(0, 1.02, -0.68, 0.13).k(0).col(ZP, 1);
        bolt(m, [[0.17, 0.92], [0.27, 0.86], [0.22, 0.81], [0.36, 0.7]], -0.69, 0.032);
        bolt(m, [[-0.17, 0.92], [-0.27, 0.86], [-0.22, 0.81], [-0.36, 0.7]], -0.69, 0.032);
      }, (t, s) => {
        const b = base(t, s), q = qRaijin(t, s), th = S(t * 33) * b.c;
        return { ...q, head: { r: [q.head.r[0] - b.c * 0.4 + b.p * 0.35, q.head.r[1], q.head.r[2]] }, jaw: { r: [0.03 + b.c * 0.4 + b.p * 0.35 + b.z * 0.3 + S(t * 1.9) * 0.02, 0, 0] }, ...lids2(b, t, 4.6), mane: { s: 1 + S(t * 1.9) * 0.015 + b.c * 0.1 + b.p * 0.06 }, ring: { p: [0, S(t * 1.3) * 0.015 + b.c * 0.06, -b.c * 0.02], r: [-b.c * 0.1 + b.p * 0.3, 0, S(t * 0.8) * 0.08 + th * 0.03 + b.z * 0.2], s: 1 + b.c * 0.1 + b.p * 0.14 + max3(0, S(t * 2.6)) ** 8 * 0.025 }, tail2: { r: [S(t * 1.6 + 1) * 0.08, S(t * 1.3 + 0.8) * 0.14, 0], s: 1 + S(t * 2.3) * 0.03 + b.c * 0.2 } };
      });
      model("y_kaze2", { res: 104, h: 1.3, fly: 0.3, hit: 0.7, size: 1.2 }, (m) => {
        const RD3 = 15292222, RD22 = 11021862, CR2 = 16773588, CR22 = 15906930, WD5 = 12157520, WD22 = 8278064, LT2 = 16767082, BL = 4161448, Y = 0.74;
        m.bone("stick", [0, Y, -0.12]).bone("hub", [0, Y, 0.1], "stick").boneLR("eye", [0.066, Y + 0.02, 0.3], "hub").bone("w8", [0, Y, 0], "stick").bone("w4", [0, Y, 0.1], "stick").boneLR("rib", [0.02, 0.3, -0.13], "stick").boneLR("rib2", [0.13, 0.16, -0.15], "rib");
        m.on("stick").k(0.015).col(WD5).cap(0, Y, -0.12, 0, 0.1, -0.12, 0.034, 0.03).k(0.01).col(WD22).torus(0, 0.5, -0.12, 0.036, 0.014).torus(0, 0.3, -0.12, 0.036, 0.016).cap(0, Y, -0.12, 0, Y, 0.1, 0.032).k(0).col(LT2, 0.8).ball(0, 0.055, -0.12, 0.05).col(WD22).torus(0, 0.1, -0.12, 0.034, 0.014);
        for (const k of [1, -1]) {
          const L = k > 0 ? "L" : "R", c = k > 0 ? RD3 : BL;
          m.on("rib" + L).k(0.012).col(c);
          flat(m, [k * 0.01, 0.31, -0.14], [k * 0.17, 0.17, -0.15], 0.045, 0.02, [0, 0, 1]);
          m.on("rib2" + L);
          flat(m, [k * 0.13, 0.2, -0.15], [k * 0.22, 0, -0.15], 0.04, 0.02, [0, 0, 1]);
          m.col(CR2).ball(k * 0.225, 0, -0.15, 0.05, P);
        }
        const vane = (b, i, n, R2, r0, z, w, c1, c2, o) => {
          const a = (i + o) * TAU4 / n, at = (q2, l) => [C(q2) * l, Y + S(q2) * l], p = at(a, (R2 + r0) / 2), q = at(a - w * 0.95, (R2 + r0) / 2 + 0.01), rz = a * D - 90;
          m.on(b).k(0).col(c1).cone(p[0], p[1], z, 0.035, w, (R2 - r0) / 2, 0.02, { rot: [0, 0, rz], sc: [1, 1, 0.21] }).col(c2).cone(q[0], q[1], z + 0.02, 0.02, w * 0.52, (R2 - r0) / 2 - 0.012, 0.015, { rot: [0, 0, rz - 5], sc: [1, 1, 0.36] });
          return at(a + w * 1.1, R2 * 0.97);
        };
        m.on("w8").k(0.01).col(WD5).torus(0, Y, 0, 0.3, 0.022, { rot: [90, 0, 0] }).cyl(0, Y, 0, 0.12, 0.03, 0.01, { rot: [90, 0, 0] });
        for (let i = 0; i < 8; i++) {
          const B2 = vane("w8", i, 8, 0.56, 0.12, 0, 0.15, i % 2 ? CR2 : RD3, i % 2 ? CR22 : RD22, 0);
          m.k(0).col(LT2, 1).ball(B2[0], B2[1], 0.01, 0.032);
        }
        for (let i = 0; i < 4; i++) {
          const a = i * TAU4 / 4 + 0.62, T4 = (l, w) => [C(a) * l - S(a) * w, Y + S(a) * l + C(a) * w];
          m.k(0).col(16773258, 1);
          bolt(m, [T4(0.4, 0), T4(0.53, 0.05), T4(0.545, -0.04), T4(0.7, 0.02)], 0.05, 0.028);
        }
        m.on("w4").k(0.01).col(WD22).cyl(0, Y, 0.1, 0.15, 0.028, 0.01, { rot: [90, 0, 0] });
        for (let i = 0; i < 8; i++) vane("w4", i, 8, 0.345, 0.09, 0.1, 0.105, i % 2 ? BL : CR2, i % 2 ? 2906752 : CR22, 0.5);
        m.on("hub").k(0.02).col(CR2).ell(0, Y, 0.19, 0.15, 0.15, 0.13).k(6e-3).col(WD5).torus(0, Y, 0.165, 0.152, 0.026, { rot: [90, 0, 0] }).k(0).col(LT2, 0.6);
        ring4(8, (s, c) => m.ball(s * 0.155, Y + c * 0.155, 0.186, 0.015));
        m.k(8e-3).col(RD3);
        for (const [x, h] of [[0, 0.1], [0.045, 0.07], [-0.045, 0.07]]) m.cap(x, Y + 0.125, 0.22, x * 1.7, Y + 0.15 + h * 0.4, 0.235, 0.024, 0.01);
        m.on("eyeL");
        eyes(m, 0.06, Y + 0.018, 0.294, 0.044, { turn: 16 });
        m.on("hub").k(4e-3).col(WD22).cap(0.03, Y + 0.078, 0.302, 0.1, Y + 0.094, 0.274, 0.013, 9e-3, M);
        cheek(m, 0.1, Y - 0.04, 0.27, 0.023);
        mouth(m, Y - 0.052, 0.318, 0.02);
        m.k(0).col(16773258, 0.9);
        line4(m, [[0, Y + 0.1, 0.29, 0.013], [-0.014, Y + 0.075, 0.3, 0.012], [0.012, Y + 0.07, 0.3, 0.011], [-4e-3, Y + 0.042, 0.31, 4e-3]], P);
        top(m);
      }, (t, s) => {
        const b = base(t, s, { fly: 1, ba: 0.035 }), sp = t * 1.5, q = b.c * S(t * 28) * 0.05 + b.p * 3.1, f = S(t * 2), f2 = S(t * 2 - 0.9);
        return {
          root: b.root,
          stick: { r: [-0.05 + S(t * 1.2) * 0.05 - b.c * 0.2 + b.p * 0.3 + b.mv * 0.2, S(t * 0.7) * 0.14, S(t * 0.9) * 0.06 + b.z * 0.3] },
          hub: { p: [0, 0, b.p * 0.06], r: [b.z * 0.3, 0, S(t * 1.1) * 0.06] },
          ...lids2(b, t, 4.1),
          w8: { r: [0, 0, -sp - q], s: 1 + b.c * 0.06 + b.p * 0.12 },
          w4: { r: [0, 0, sp * 1.6 + q * 1.5], s: 1 + b.c * 0.1 + b.p * 0.1 },
          ribL: { r: [b.mv * 0.5, 0, f * 0.12 + b.p * 0.4] },
          ribR: { r: [b.mv * 0.5, 0, -S(t * 2 + 0.6) * 0.12 - b.p * 0.4] },
          rib2L: { r: [b.mv * 0.4, 0, f2 * 0.25 + b.p * 0.4] },
          rib2R: { r: [b.mv * 0.4, 0, -f2 * 0.25 - b.p * 0.4] }
        };
      });
      st0 = 12099722;
      qKama = quadAnim({ leg: 0.45, jump: 0.1 });
      model("y_kama2", { res: 104, h: 1.5, hit: 0.55, size: 1.3 }, (m) => {
        const br = 10505272, br2 = 13665368, br3 = 6565934, st = 14730394, st2 = 12096620, ir = 3815234, soot = 3809832, F1 = 16738842, F2 = 16761418, F3 = 16769658;
        m.bone("body", [0, 0.42, 0]).bone("head", [0, 0.46, 0.3], "body").bone("jaw", [0, 0.3, 0.4], "head").bone("fire", [0, 0.34, 0.5], "head").boneLR("eye", [0.12, 0.64, 0.52], "head").bone("d2", [0, 0.66, 0.04], "body").bone("d3", [0, 0.8, -0.3], "d2").bone("flm", [0, 0.7, 0], "body").bone("jet", [0, 1, 0], "d2").bone("tail", [0, 0.62, -0.56], "body");
        legs4(m, { x: 0.24, y: 0.34, zf: 0.26, zb: -0.36 });
        const brick = (cx, cy, cz, rx, ry, rz, n, sd) => {
          for (let i = 0; i < n; i++) {
            const u = 0.75 - i / n * 1.05, a = i * 2.4 + sd, q = Math.sqrt(max3(0.05, 1 - u * u));
            m.box(cx + S(a) * rx * q, cy + u * ry, cz + C(a) * rz * q, 0.062, 0.032, 0.062, 4e-3, { paint: true, rot: [0, a * D, 0], c: i % 3 ? br2 : br3, g: 0 });
          }
        };
        m.on("body").k(0.05).col(br3).cap(0, 0.38, 0.3, 0, 0.5, -0.42, 0.235, 0.27).k(0.02).col(br).ell(0, 0.48, 0.34, 0.275, 0.26, 0.24).on("d2").k(0.015).ell(0, 0.68, 0.02, 0.31, 0.29, 0.235).on("d3").ell(0, 0.84, -0.32, 0.29, 0.28, 0.24);
        m.on("body").k(0.01).col(st2).torus(0, 0.47, -0.46, 0.27, 0.028, { rot: [84, 0, 0] });
        m.k(0);
        brick(0, 0.48, -0.42, 0.27, 0.27, 0.27, 12, 0.9);
        brick(0, 0.48, 0.34, 0.275, 0.26, 0.24, 9, 0.6);
        brick(0, 0.68, 0.02, 0.31, 0.29, 0.235, 11, 1.3);
        brick(0, 0.84, -0.32, 0.29, 0.28, 0.24, 11, 0.2);
        m.k(8e-3).col(st2).on("d2").torus(0, 0.6, 0.19, 0.245, 0.03, { rot: [72, 0, 0], sc: [1.05, 1, 1] }).on("d3").torus(0, 0.77, -0.15, 0.255, 0.03, { rot: [72, 0, 0], sc: [1.05, 1, 1] });
        for (const [b, y, z, x] of [["d2", 0.66, 0.03, 0.3], ["d3", 0.84, -0.32, 0.28]]) {
          m.on(b).k(0).col(F1, 0.8).ell(x, y, z, 0.055, 0.085, 0.075, M).col(F3, 1).ell(x + 0.012, y - 0.02, z, 0.052, 0.05, 0.045, M).k(5e-3);
          for (let i = 0; i < 7; i++) {
            const a = i * 30 / D;
            m.col(i % 2 ? st : st2).box(x + 0.01, y - 0.015 + S(a) * 0.1, z + C(a) * 0.088, 0.036, 0.024, 0.022, 8e-3, { ...M, rot: [-(i * 30 - 90), 0, 0] });
          }
          m.col(ir).box(x + 0.02, y - 0.075, z, 0.036, 0.012, 0.1, 5e-3, M);
        }
        m.on("head").k(0).col(F1, 0.55).ell(0, 0.43, 0.55, 0.17, 0.13, 0.16, { sub: true }).col(F2, 0.95).ell(0, 0.4, 0.42, 0.13, 0.1, 0.07, P);
        for (let i = 0; i < 9; i++) {
          const a = (-10 + i * 25) / D;
          m.k(8e-3).col(i % 2 ? st : st2).box(C(a) * 0.2, 0.43 + S(a) * 0.165, 0.5 + (1 - S(a)) * 0.015, 0.044, 0.038, 0.056, 0.014, { rot: [-8, 0, a * D] });
        }
        m.on("jaw").k(0.012).col(ir).box(0, 0.29, 0.5, 0.2, 0.035, 0.1, 0.02).k(4e-3);
        for (const x of [-0.12, -0.045, 0.045, 0.12]) m.cone(x, 0.35, 0.575 - A5(x) * 0.25, 0.025, 5e-3, 0.05, 4e-3);
        m.on("head");
        for (const x of [-0.08, 0, 0.08]) m.cone(x, 0.55 - A5(x) * 0.2, 0.55, 5e-3, 0.023, 0.042, 4e-3);
        m.on("fire").k(0.012).col(16751146, 1).cone(-0.07, 0.37, 0.49, 0.038, 4e-3, 0.07, 4e-3).cone(0.07, 0.375, 0.49, 0.036, 4e-3, 0.075, 4e-3).col(F3, 1).cone(0, 0.39, 0.5, 0.044, 4e-3, 0.095, 4e-3);
        m.on("eyeL").k(0).col(soot).box(0.125, 0.668, 0.5, 0.074, 0.06, 0.03, 0.014, { ...M, rot: [-34, 20, 0] }).col(16762954, 0.9).box(0.125, 0.672, 0.52, 0.056, 0.043, 0.026, 0.01, { ...M, rot: [-34, 20, 0] }).col(2757656).box(0.115, 0.672, 0.541, 0.023, 0.03, 0.016, 7e-3, { ...M, rot: [-34, 20, 0] }).col(16777215, 0.9).ball(0.128, 0.69, 0.551, 0.0125, M).on("head").k(6e-3).col(st2).box(0.13, 0.745, 0.478, 0.09, 0.024, 0.05, 0.012, { ...M, rot: [-30, 20, 15] });
        const chim = (b, x, y, z, w, h, o) => {
          m.on(b).k(0.015).col(br2).cone(x, y + h, z, w * 1.12, w, h, 0.012, o).k(6e-3).col(br).torus(x, y + h * 0.9, z, w * 1.05, w * 0.16, o).col(st2).torus(x, y + h * 2, z, w * 0.98, w * 0.3, o).k(0).col(F1, 0.9).cyl(x, y + h * 2 + w * 0.1, z, w * 0.72, w * 0.2, 4e-3, o);
          m.on("jet").k(8e-3).col(16747046, 1).cap(x, y + h * 2 + w * 0.5, z, x, y + h * 2 + w * 1.7, z, w * 0.5, w * 0.1, o).k(0).col(F3, 1).ball(x, y + h * 2 + w * 0.5, z + w * 0.2, w * 0.33, o);
        };
        chim("head", 0, 0.71, 0.3, 0.055, 0.06);
        chim("d2", 0.13, 0.9, 0.02, 0.06, 0.085, M);
        chim("d3", 0.14, 1.05, -0.34, 0.065, 0.115, M);
        chim("d3", 0, 1.08, -0.4, 0.078, 0.16);
        m.on("d2").k(6e-3).col(ir).torus(0, 0.955, 0.02, 0.068, 0.02).k(0).col(F1, 1).cyl(0, 0.955, 0.02, 0.058, 0.016, 6e-3).on("flm").k(0.01).col(16751146, 1).cone(0, 1.02, 0.02, 0.05, 5e-3, 0.07, 6e-3).col(F3, 1).ball(0, 0.985, 0.045, 0.03);
        for (const [b, x, z, y] of [["flL", 0.24, 0.26, 0.32], ["blL", 0.25, -0.36, 0.42]]) {
          m.on(b).k(0.03).col(br3).cap(x, y, z, x + 0.04, 0.13, z * 1.12, 0.125, 0.09, M).k(8e-3).col(ir).cyl(x + 0.045, 0.055, z * 1.14, 0.108, 0.055, 0.018, M).col(st2).torus(x + 0.044, 0.118, z * 1.14, 0.098, 0.018, M);
          m.k(4e-3).col(5920356);
          for (const q of [-0.05, 0.05]) m.ball(x + 0.045 + q, 0.035, z * 1.14 + 0.095, 0.028, M);
        }
        m.on("tail").k(8e-3).col(ir);
        line4(m, [[0, 0.62, -0.52, 0.032], [-0.06, 0.66, -0.68, 0.028], [-0.12, 0.9, -0.78, 0.027], [-0.12, 1.14, -0.74, 0.026]]);
        line4(m, [[-0.12, 1.14, -0.74, 0.028], [-0.07, 1.23, -0.68, 0.025], [0, 1.17, -0.65, 0.02]]);
        m.k(0).col(br2).cap(-0.082, 0.74, -0.715, -0.112, 0.87, -0.77, 0.044);
        m.on("body").k(0).col(soot).ball(0, 0.93, 0.14, 0.06, P);
      }, (t, s) => {
        const b = base(t, s), q = qKama(t, s), br = S(t * 1.7), fl = (o) => [1 + S(t * 13 + o) * 0.1 + b.c * 0.4, 1 + S(t * 9 + o) * 0.16 + b.c * 0.8 + b.p * 0.5, 1 + S(t * 13 + o) * 0.1 + b.c * 0.4];
        return {
          ...q,
          jaw: { r: [0.02 + b.c * 0.25 + b.p * 0.45 + b.z * 0.2 + max3(0, S(t * 1.1)) * 0.06, 0, 0] },
          fire: { s: [1 + S(t * 14) * 0.08 + b.c * 0.3, fl(0)[1], 1 + b.p * 2.2 + b.c * 0.3], p: [0, 0, b.p * 0.1] },
          ...lids2(b, t, 4.8),
          d2: { p: [0, br * 6e-3 + b.c * 0.02, 0], s: [1 + br * 0.012 + b.c * 0.08, 1 + br * 0.012 + b.c * 0.06, 1] },
          d3: { p: [0, S(t * 1.7 - 0.8) * 8e-3 + b.c * 0.02, 0], s: [1 + S(t * 1.7 - 0.8) * 0.012, 1 + S(t * 1.7 - 0.8) * 0.012 + b.c * 0.04, 1], r: [b.p * 0.1, 0, 0] },
          flm: { p: [0, br * 6e-3 + b.c * 0.09, 0], s: [1, 1 + S(t * 11) * 0.03 + b.c * 0.2, 1] },
          jet: { p: [0, S(t * 10) * 8e-3 + b.c * 0.05 + b.p * 0.05, 0], s: [1, 1 + S(t * 8) * 0.015 + b.c * 0.12 + b.p * 0.1, 1] },
          tail: { r: [S(t * 1.6) * 0.06 - b.p * 0.3, S(t * 1.3) * 0.14, b.c * 0.3] }
        };
      });
      model("y_toro1", { res: 92, h: 0.82, hit: 0.45 }, (m) => {
        const wd = 9396800, wd2 = 6175784, ir = 4736080, ir2 = 6969940, r1 = 8025216, r2 = 10261148, r3 = 8745064, sal = 13933230, sal2 = 15258846, am = 16758344;
        m.bone("cart", [0, 0.1, 0]).boneLR("wf", [0.2, 0.085, 0.13], "cart").boneLR("wb", [0.2, 0.085, -0.13], "cart").bone("kid", [0, 0.34, 0], "cart").bone("head", [0, 0.42, 0.01], "kid").boneLR("eye", [0.066, 0.55, 0.14], "head").boneLR("hand", [0.12, 0.36, 0.19], "cart").bone("bud", [0.03, 0.68, 0], "head").bone("lan", [0.24, 0.35, 0.15], "cart");
        m.on("cart").k(0).col(wd).box(0, 0.235, 0, 0.205, 0.1, 0.185, 0.02).k(0.01).col(2759188).box(0, 0.33, 0, 0.17, 0.06, 0.15, 0.02, { sub: true });
        m.k(0).col(wd2);
        for (const y of [0.2, 0.262]) m.box(0, y, 0, 0.3, 6e-3, 0.3, 2e-3, P);
        for (const x of [-0.1, 0.08]) m.box(x, 0.235, 0.18, 6e-3, 0.09, 0.03, 2e-3, P);
        m.k(5e-3).col(ir);
        for (const [a, b, c, d] of [[-0.21, 0.19, 0.21, 0.19], [-0.21, -0.19, 0.21, -0.19], [-0.21, -0.19, -0.21, 0.19], [0.21, -0.19, 0.21, 0.19]]) m.cap(a, 0.335, b, c, 0.335, d, 0.024).cap(a, 0.142, b, c, 0.142, d, 0.022);
        for (const x of [-0.205, 0.205]) for (const z of [-0.185, 0.185]) m.cap(x, 0.14, z, x, 0.34, z, 0.025);
        m.k(0).col(st0);
        for (const x of [-0.14, 0, 0.14]) m.ball(x, 0.142, 0.212, 0.013);
        m.on("cart").k(6e-3).col(ir).cap(0, 0.15, 0.19, 0, 0.15, 0.27, 0.02).torus(0, 0.15, 0.29, 0.028, 0.012);
        for (const [b, z] of [["wfL", 0.13], ["wbL", -0.13]]) m.on(b).k(0).col(ir2).cyl(0.225, 0.085, z, 0.085, 0.022, 8e-3, { ...M, rot: [0, 0, 90] }).col(ir).cyl(0.243, 0.085, z, 0.06, 0.014, 5e-3, { ...M, rot: [0, 0, 90] }).col(st0).ball(0.256, 0.085, z, 0.022, M).col(ir).cap(0.254, 0.035, z, 0.254, 0.135, z, 0.01, M).cap(0.254, 0.085, z - 0.05, 0.254, 0.085, z + 0.05, 0.01, M);
        m.on("cart").k(8e-3).col(ir).cap(0.16, 0.24, -0.19, 0.16, 0.44, -0.34, 0.02, 0.018, M).k(0).col(wd).cap(-0.21, 0.445, -0.345, 0.21, 0.445, -0.345, 0.026).col(ir).ball(0.215, 0.445, -0.345, 0.031, M);
        const rock = (b, c, x, y, z, a, bb, cc, r, k = 0.012) => m.on(b).k(k).col(c).box(x, y, z, a, bb, cc, Math.min(a, bb, cc) * 0.5, { rot: r });
        rock("kid", r3, 0, 0.35, 0, 0.13, 0.09, 0.11, [0, 10, 0]);
        rock("head", r1, 0, 0.545, 0, 0.17, 0.135, 0.145, [-3, 4, -3]);
        rock("head", r2, -0.1, 0.64, -0.03, 0.085, 0.055, 0.09, [10, 24, 14], 0.01);
        rock("head", r3, 0.13, 0.5, -0.05, 0.07, 0.07, 0.08, [20, 10, 20], 0.01);
        rock("head", r3, -0.15, 0.5, 0.01, 0.05, 0.06, 0.07, [10, 30, 8], 0.01);
        rock("head", r3, 0.13, 0.64, 0.05, 0.05, 0.035, 0.06, [10, 30, -20], 6e-3);
        rock("head", r2, 0.06, 0.6, -0.13, 0.07, 0.05, 0.04, [10, 10, 20], 6e-3);
        rock("head", r3, -0.07, 0.5, -0.13, 0.07, 0.06, 0.04, [0, 10, 8], 6e-3);
        m.k(0).col(5722718);
        line4(m, [[-0.02, 0.69, 0.06, 8e-3], [-0.035, 0.66, 0.13, 8e-3], [-0.02, 0.625, 0.17, 7e-3]], P);
        line4(m, [[0.175, 0.58, 0.02, 7e-3], [0.18, 0.53, 0.05, 7e-3], [0.175, 0.49, 0.04, 6e-3]], P);
        m.k(8e-3).col(r2).box(0, 0.622, 0.125, 0.135, 0.024, 0.042, 0.018, { rot: [10, 3, -3] });
        m.on("eyeL").k(0).col(2103328).ell(0.07, 0.55, 0.134, 0.05, 0.052, 0.03, M).col(am, 0.9).ell(0.069, 0.55, 0.152, 0.036, 0.038, 0.022, M).col(2759188).ell(0.067, 0.548, 0.166, 0.025, 0.03, 0.014, M).col(16777215, 0.9).ball(0.078, 0.562, 0.178, 0.011, M).ball(0.058, 0.537, 0.179, 55e-4, M);
        m.on("head").k(0);
        cheek(m, 0.125, 0.49, 0.13, 0.024, 13933230);
        m.col(4864580).cap(-0.03, 0.472, 0.15, 0, 0.462, 0.15, 9e-3, P).cap(0.03, 0.472, 0.15, 0, 0.462, 0.15, 9e-3, P);
        m.on("handL").k(0.01).col(r2).box(0.125, 0.37, 0.2, 0.05, 0.042, 0.042, 0.02, { ...M, rot: [0, 6, 6] }).k(6e-3).col(r1);
        for (const x of [-0.03, 0, 0.03]) m.box(0.125 + x, 0.345, 0.238, 0.015, 0.024, 0.016, 8e-3, M);
        m.on("bud").k(0);
        for (const [x, y, z, w, h, r, c] of [[0.045, 0.715, 0.01, 0.028, 0.06, [-6, 30, -10], sal], [0, 0.7, -0.03, 0.021, 0.042, [-14, 50, 16], sal2], [0.09, 0.69, -0.01, 0.019, 0.036, [4, 10, -30], sal2]]) m.col(c, 0.1).box(x, y, z, w, h, w, 3e-3, { rot: r });
        m.on("kid").col(sal, 0.08).box(-0.12, 0.345, -0.09, 0.035, 0.035, 0.035, 3e-3, { rot: [30, 20, 40] }).col(sal2, 0.08).box(0.12, 0.35, -0.08, 0.028, 0.028, 0.028, 3e-3, { rot: [10, 50, 30] });
        m.on("lan").k(4e-3).col(ir).cap(0.2, 0.35, 0.19, 0.26, 0.37, 0.22, 0.012);
        lantern(m, 0.262, 0.27, 0.225, 0.62, 16764794, ir);
        m.k(0).col(ir).cap(0.262, 0.37, 0.225, 0.262, 0.31, 0.225, 8e-3);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.14 }), br = S(t * 1.8), roll = b.ph * 1, sh = b.mv * S(t * 19) * 8e-3, pk = t % 6 < 1.1 ? S(t % 6 / 1.1 * 3.14) : 0, wh = { r: [roll, 0, 0] };
        return {
          root: { ...b.root, p: [b.root.p[0], b.root.p[1] * 0.4 + b.p * 0.06 + sh, b.root.p[2] + b.p * 0.1] },
          cart: { r: [-b.c * 0.22 + b.p * 0.2, 0, S(t * 1.2) * 0.012 + sh * 2 + b.z * 0.1] },
          wfL: wh,
          wfR: wh,
          wbL: wh,
          wbR: wh,
          kid: { p: [0, br * 5e-3 - b.c * 0.05 + b.p * 0.035 - b.g * 0.07 - b.z * 0.03 + pk * 0.02, 0] },
          head: { r: [b.c * 0.2 - b.p * 0.3 + b.z * 0.3, S(t * 0.7) * 0.28 * (1 - b.mv), S(t * 1.1) * 0.05] },
          ...lids2(b, t, 4.3),
          handL: { r: [-b.p * 0.5, 0, S(t * 2.4) * 0.04] },
          handR: { r: [-b.p * 0.5, 0, -S(t * 2.4) * 0.04] },
          bud: { s: [1 + b.c * 0.15, 1 + b.c * 0.4 + b.p * 0.2, 1 + b.c * 0.15], r: [0, 0, S(t * 2) * 0.03] },
          lan: { r: [S(t * 2.1) * 0.12 - b.p * 0.5 + b.mv * S(t * 8) * 0.1, 0, S(t * 1.6) * 0.1] }
        };
      });
      model("y_kame2", { res: 104, h: 1.45, hit: 0.6, size: 1.35 }, (m) => {
        const SH = 4168338, SH2 = 8377538, SH3 = 2913392, RM = 15914634, SK4 = 15134900, SK22 = 12768394, WH5 = 16512746, RD3 = 14239791, DK3 = 4542570, LT2 = 16765802, RK = 10127480, RK2 = 7826022, RK3 = 12101262, GR2 = 7319122, GR22 = 9685090, PN = 3107658, PN2 = 4885592, TR = 8015668;
        m.bone("body", [0, 0.28, 0]).bone("head", [0, 0.36, 0.42], "body").boneLR("eye", [0.08, 0.5, 0.72], "head").boneLR("fl", [0.36, 0.24, 0.24], "body").boneLR("bl", [0.32, 0.2, -0.36], "body").bone("tail", [0, 0.22, -0.52], "body").bone("cape", [0, 0.5, -0.06], "body").bone("pine", [-0.2, 0.74, 0.06], "cape").bone("glow", [0.1, 1.36, -0.16], "cape");
        m.on("flL").k(0.03).col(SK4).cap(0.34, 0.24, 0.26, 0.52, 0.14, 0.4, 0.1, 0.085, M);
        flat(m, [0.42, 0.17, 0.32], [0.82, 0.05, 0.5], 0.13, 0.045, [0, 1, 0], M);
        m.on("blL").cap(0.3, 0.2, -0.34, 0.44, 0.1, -0.48, 0.09, 0.07, M);
        flat(m, [0.38, 0.12, -0.42], [0.62, 0.05, -0.62], 0.095, 0.04, [0, 1, 0], M);
        m.k(0).col(SK22);
        for (const [x, z, r] of [[0.52, 0.4, 0.05], [0.62, 0.44, 0.038], [0.7, 0.49, 0.028]]) m.ball(x, 0.16 - (x - 0.52) * 0.35, z, r, PM);
        m.on("tail").k(0.02).col(SK4);
        spike(m, [0, 0.22, -0.48], [0, 0.12, -0.72], 0.075);
        m.on("body").k(0.02).col(SK22).ell(0, 0.2, 0, 0.4, 0.1, 0.46).col(RM).ell(0, 0.27, -0.04, 0.5, 0.1, 0.54).col(SH).ell(0, 0.35, -0.04, 0.455, 0.235, 0.49);
        m.k(0);
        ring4(10, (s, c) => {
          m.col(SH2).ell(s * 0.43, 0.38, -0.04 + c * 0.46, 0.085, 0.075, 0.085, P).col(SH3).ell(s * 0.45, 0.375, -0.04 + c * 0.48, 0.045, 0.042, 0.045, P);
        });
        m.on("head").k(0.035).col(SK4).cap(0, 0.3, 0.36, 0, 0.4, 0.56, 0.13, 0.12).ell(0, 0.47, 0.62, 0.165, 0.145, 0.17).cap(0, 0.43, 0.7, 0, 0.42, 0.78, 0.1, 0.065);
        m.k(0).col(SK22).ball(0, 0.6, 0.56, 0.05, P).ball(0.08, 0.585, 0.52, 0.035, PM).ball(0.13, 0.4, 0.52, 0.03, PM);
        m.on("eyeL");
        eyes(m, 0.098, 0.51, 0.728, 0.043, { turn: 30 });
        m.on("head").k(0.01).col(SK4).ell(0.104, 0.555, 0.718, 0.055, 0.028, 0.04, { ...M, rot: [0, 28, -10] }).k(0.012).col(WH5).cap(0.05, 0.588, 0.73, 0.15, 0.582, 0.66, 0.024, 0.03, M).cap(0.15, 0.582, 0.66, 0.2, 0.52, 0.62, 0.028, 0.01, M);
        cheek(m, 0.125, 0.435, 0.71, 0.026, 16760970);
        m.col(9075274).cap(-0.05, 0.405, 0.83, 0.05, 0.405, 0.83, 0.01, P);
        m.k(0.012).col(WH5).cap(0.03, 0.36, 0.77, 0.045, 0.27, 0.78, 0.03, 0.012, M).cap(0, 0.355, 0.78, 0, 0.23, 0.8, 0.034, 0.012);
        const rock = (c, x, y, z, a, b, cc, r, k = 0.02) => m.k(k).col(c).box(x, y, z, a, b, cc, Math.min(a, b, cc) * 0.35, { rot: r });
        m.on("cape");
        rock(RK2, 0, 0.56, -0.1, 0.33, 0.12, 0.32, [0, 8, 0]);
        rock(RK, 0.05, 0.72, -0.16, 0.25, 0.13, 0.24, [0, -14, 2]);
        rock(RK3, 0.1, 0.87, -0.18, 0.18, 0.1, 0.17, [2, 20, -2]);
        rock(RK, -0.22, 0.6, 0.08, 0.12, 0.12, 0.14, [0, 24, 4]);
        rock(RK2, 0.27, 0.62, 0.02, 0.1, 0.13, 0.13, [0, -18, -6]);
        rock(RK3, 0.02, 0.56, 0.2, 0.13, 0.07, 0.08, [0, 6, 0]);
        m.k(0.02).col(GR2).ell(0.1, 0.965, -0.18, 0.2, 0.035, 0.19).ell(-0.2, 0.725, 0.08, 0.13, 0.032, 0.14).ell(0, 0.645, 0.19, 0.15, 0.03, 0.1).ell(0.29, 0.75, 0.02, 0.09, 0.028, 0.11).k(0).col(GR22).ball(0.02, 0.99, -0.08, 0.05, P).ball(-0.25, 0.75, 0.14, 0.045, P).ball(0.08, 0.665, 0.24, 0.04, P);
        m.col(RM).cap(0.02, 0.672, 0.25, -0.02, 0.672, 0.16, 0.024, 0.02, P).cap(-0.02, 0.7, 0.13, 0.06, 0.98, 0, 0.02, 0.016, P);
        m.k(0.012).col(WH5);
        ring4(13, (s, c, i) => m.ball(s * 0.36, 0.5 + i % 3 * 0.012, -0.08 + c * 0.37, 0.042 + i % 2 * 0.014));
        m.k(0).col(RM).cyl(0.1, 1, -0.18, 0.1, 0.022, 0.01).col(WH5).cone(0.1, 1.15, -0.18, 0.08, 0.056, 0.15, 0.012).col(RD3).cone(0.1, 1.13, -0.18, 0.083, 0.073, 0.04, 6e-3).cyl(0.1, 1.255, -0.18, 0.064, 0.02, 6e-3).col(DK3).cyl(0.1, 1.31, -0.18, 0.087, 0.015, 6e-3).box(0.1, 1.045, -0.098, 0.02, 0.034, 0.014, 8e-3);
        ring4(6, (s, c) => m.cap(0.1 + s * 0.056, 1.32, -0.18 + c * 0.056, 0.1 + s * 0.056, 1.4, -0.18 + c * 0.056, 9e-3));
        m.col(RD3).cone(0.1, 1.44, -0.18, 0.085, 0.012, 0.045, 8e-3).col(RM).ball(0.1, 1.495, -0.18, 0.02);
        m.on("glow").k(0).col(LT2, 1).cyl(0.1, 1.358, -0.18, 0.05, 0.038, 0.012);
        m.on("cape").k(0).col(16181968).box(5e-3, 0.715, 0.175, 0.062, 0.055, 0.05, 6e-3, { rot: [0, 14, 0] }).col(DK3).box(5e-3, 0.785, 0.175, 0.054, 0.054, 0.066, 4e-3, { rot: [0, 14, 45] }).col(LT2, 1).box(0.02, 0.715, 0.228, 0.024, 0.026, 8e-3, 3e-3, { rot: [0, 14, 0] });
        m.on("pine").k(0.012).col(TR);
        line4(m, [[-0.2, 0.73, 0.08, 0.034], [-0.27, 0.83, 0.09, 0.028], [-0.24, 0.94, 0.07, 0.023], [-0.31, 1.04, 0.08, 0.017]]);
        m.cap(-0.26, 0.87, 0.085, -0.37, 0.91, 0.12, 0.016, 0.012).cap(-0.25, 0.93, 0.07, -0.15, 0.97, 0.1, 0.015, 0.01);
        m.k(0.018);
        for (const [x, y, z, r] of [[-0.39, 0.94, 0.12, 0.105], [-0.13, 1, 0.1, 0.085], [-0.31, 1.09, 0.08, 0.125]]) m.col(PN).ell(x, y, z, r, r * 0.42, r * 0.85).col(PN2).ell(x + 0.01, y + r * 0.28, z + 0.01, r * 0.68, r * 0.3, r * 0.6);
        top(m);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.06 }), w = S(b.ph) * b.mv, br = S(t * 1.1), hd = b.g * 0.22 + b.u * 0.06;
        return {
          root: b.root,
          body: { p: [0, br * 8e-3, 0], r: [-b.c * 0.1 + b.p * 0.1, 0, w * 0.05] },
          head: { p: [0, -hd * 0.2, -hd + b.p * 0.08], r: [br * 0.04 - b.c * 0.3 + b.p * 0.2 + b.z * 0.3, S(t * 0.5) * 0.2 * (1 - b.mv), S(t * 0.8) * 0.04] },
          ...lids2(b, t, 5.2),
          flL: { r: [w * 0.4, w * 0.35 - b.p * 0.3, S(t * 1.1) * 0.03 + b.c * 0.25] },
          flR: { r: [-w * 0.4, w * 0.35 + b.p * 0.3, -S(t * 1.1) * 0.03 - b.c * 0.25] },
          blL: { r: [-w * 0.4, -w * 0.3, 0] },
          blR: { r: [w * 0.4, -w * 0.3, 0] },
          tail: { r: [0, S(t * 1.7) * 0.3, 0] },
          cape: { p: [0, S(t * 1.1 - 0.5) * 6e-3 + b.c * 0.02, 0], r: [b.p * 0.06, 0, -w * 0.03 + b.z * 0.06] },
          pine: { r: [S(t * 1.3) * 0.03 + b.p * 0.25, 0, S(t * 1.7) * 0.06 + b.c * S(t * 14) * 0.05] },
          glow: { s: [1 + b.c * 0.45 + b.p * 0.35, 1 + S(t * 3) * 0.04 + b.c * 0.1, 1 + b.c * 0.45 + b.p * 0.35] }
        };
      });
      model("y_kogane1", { res: 82, h: 0.52, hit: 0.28 }, (m) => {
        const sh = 2058868, sh2 = 3841936, pa = 8834990, br = 13673034, br2 = 9071148, dk = 3090486, am = 16760405;
        m.bone("body", [0, 0.16, 0]).bone("glow", [0, 0.19, -0.06], "body").bone("head", [0, 0.2, 0.13], "body").boneLR("eye", [0.07, 0.23, 0.24], "head").boneLR("ant", [0.05, 0.3, 0.19], "head").boneLR("wing", [0.02, 0.36, 0.06], "body").boneLR("la", [0.12, 0.1, 0.1], "body").boneLR("lb", [0.15, 0.1, 0], "body").boneLR("lc", [0.12, 0.1, -0.11], "body");
        m.on("body").k(0.01).col(br2).ell(0, 0.155, -0.02, 0.165, 0.085, 0.175);
        m.on("glow").k(0).col(am, 0.85).ell(0, 0.2, -0.045, 0.165, 0.135, 0.172).on("body").k(4e-3).col(br);
        for (const z of [-0.13, -0.04]) {
          const r = Math.sqrt(1 - ((z + 0.045) / 0.172) ** 2);
          m.torus(0, 0.2, z, 0.167 * r, 0.013, { rot: [90, 0, 0], sc: [1, 1, 0.82] });
        }
        m.k(8e-3).col(br).ell(0, 0.23, 0.11, 0.142, 0.108, 0.052).k(0).col(br2).ball(0.05, 0.33, 0.125, 0.014, M).ball(0.098, 0.298, 0.13, 0.013, M);
        m.on("wingL").k(0.03).col(sh).ell(0.038, 0.27, -0.062, 0.145, 0.14, 0.185, M).k(0.02).col(sh2).ell(0.07, 0.315, -0.05, 0.095, 0.105, 0.13, M);
        m.k(4e-3).col(br);
        line4(m, [[0.01, 0.418, 0.02, 0.013], [0.01, 0.424, -0.07, 0.013], [0.01, 0.388, -0.17, 0.012], [0.01, 0.3, -0.25, 0.01], [0.01, 0.235, -0.262, 9e-3]], M);
        line4(m, [0, 1, 2, 3, 4, 5, 6].map((i) => {
          const a = 0.62 + i * 0.42;
          return [8e-3 + S(a) * 0.166, 0.196, -0.058 + C(a) * 0.176, 0.02];
        }), M);
        m.k(0).col(pa).ball(0.11, 0.4, -0.03, 0.036, PM).ball(0.165, 0.32, -0.09, 0.028, PM).ball(0.07, 0.4, -0.12, 0.024, PM).ball(0.1, 0.33, -0.195, 0.03, PM).ball(0.17, 0.33, 0.02, 0.018, PM);
        m.on("head").k(0.02).col(dk).ell(0, 0.205, 0.175, 0.125, 0.1, 0.09).k(0.01).col(br).cap(-0.045, 0.262, 0.235, 0.045, 0.262, 0.235, 0.021).cap(0, 0.27, 0.24, 0, 0.335, 0.285, 0.024, 0.015).cap(0, 0.335, 0.285, 0.035, 0.37, 0.295, 0.014, 9e-3, M);
        m.on("eyeL").k(0).col(am, 0.75).ell(0.066, 0.212, 0.234, 0.043, 0.046, 0.03, { ...M, rot: [0, 22, 0] }).col(1709088).ell(0.065, 0.21, 0.254, 0.026, 0.032, 0.017, M).col(16777215, 0.9).ball(0.075, 0.224, 0.268, 0.011, M).ball(0.057, 0.198, 0.27, 55e-4, M);
        m.on("head").k(0);
        cheek(m, 0.108, 0.165, 0.21, 0.018, 14715482);
        m.col(15779984).cap(-0.018, 0.155, 0.245, 0, 0.148, 0.245, 7e-3, P).cap(0.018, 0.155, 0.245, 0, 0.148, 0.245, 7e-3, P);
        m.on("antL").k(6e-3).col(dk).cap(0.055, 0.285, 0.2, 0.105, 0.36, 0.235, 0.013, 0.012, M).col(br);
        for (const d of [-0.028, 0, 0.028]) m.cap(0.105, 0.36, 0.235, 0.15 + d * 0.5, 0.385 + d, 0.25, 0.015, 0.013, M);
        for (const [b, x, z, x2, z2] of [["laL", 0.1, 0.1, 0.165, 0.155], ["lbL", 0.13, 0, 0.205, 0.01], ["lcL", 0.1, -0.1, 0.165, -0.15]]) m.on(b).k(0.01).col(dk).cap(x, 0.11, z, x2, 0.06, z2, 0.036, 0.028, M).col(br).ell(x2 + 8e-3, 0.024, z2 + 0.012, 0.034, 0.024, 0.042, M);
        m.on("body").k(6e-3).col(br).cap(0, 0.19, -0.2, 0, 0.19, -0.235, 0.024).k(0).col(dk).torus(0, 0.19, -0.262, 0.03, 0.011, { rot: [0, 0, 90] });
      }, (t, s) => {
        const b = base(t, s, { jump: 0.2 }), buzz = S(t * 60), op = max3(b.p, b.c * 0.35, t % 6.5 < 0.8 ? S(t % 6.5 / 0.8 * 3.14) * 0.3 : 0), wg = (k) => ({ r: [op * 0.35, k * op * 0.5, k * (op * 0.55 + buzz * 0.05 * op)] }), lg = (k, o) => ({ r: [S(b.ph * 1 + o) * b.mv * 0.6, 0, k * (max3(0, S(b.ph + o)) * b.mv * 0.3 + b.g * 0.3)] });
        return {
          root: b.root,
          body: { p: [0, S(t * 2.3) * 4e-3, 0], r: [-b.c * 0.25 + b.p * 0.15, S(b.ph) * b.mv * 0.08, S(t * 1.3) * 0.03 + S(b.ph) * b.mv * 0.06] },
          glow: { s: 1 + S(t * 3) * 0.015 + b.c * 0.06 + b.p * 0.05 },
          head: { r: [S(t * 1.5) * 0.05 + b.c * 0.2 - b.p * 0.2 + b.g * 0.3 + b.z * 0.3, S(t * 0.8) * 0.22 * (1 - b.mv), S(t * 1.2) * 0.08] },
          ...lids2(b, t, 3.6),
          antL: { r: [S(t * 2.7) * 0.15 - b.p * 0.3, 0, S(t * 2.1) * 0.12 + b.c * 0.3] },
          antR: { r: [S(t * 2.7 + 1) * 0.15 - b.p * 0.3, 0, -S(t * 2.1 + 1) * 0.12 - b.c * 0.3] },
          wingL: wg(1),
          wingR: wg(-1),
          laL: lg(1, 0),
          laR: lg(-1, 3.14),
          lbL: lg(1, 3.14),
          lbR: lg(-1, 0),
          lcL: lg(1, 0),
          lcR: lg(-1, 3.14)
        };
      });
    }
  });

  // js/models/yori4.js
  var yori4_exports = {};
  var TAU5, A6, mx2, WH3, blink3, tube3, gaze, lit, lids3, smile, KO, FU3, RY, ryB, ookamiMove, tome, konpei;
  var init_yori4 = __esm({
    "js/models/yori4.js"() {
      init_sdf();
      init_tomo();
      init_yori();
      TAU5 = Math.PI * 2;
      A6 = Math.abs;
      mx2 = Math.max;
      WH3 = 16777215;
      blink3 = (t, p = 4.3) => t % p < 0.13 ? 0.1 : 1;
      tube3 = (m, pts, o) => {
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], b = pts[i];
          m.cap(a[0], a[1], a[2], b[0], b[1], b[2], a[3], b[3], o);
        }
        return m;
      };
      gaze = (m, x, y, z, r, o = {}) => {
        const a = m.prims.length, t = o.turn ?? 16;
        m.on(o.b || "eyeL").k(0).col(o.w ?? o.dk ?? 1906728, o.wg ?? 0).ell(x, y, z, r * 0.84, r, r * 0.55, { mir: true, rot: [0, t, 0] });
        (m._gz ||= []).push([a, m.prims.length, x, y, z, r, o, t]);
        return m;
      };
      lit = (m) => {
        for (const [a, b, x, y, z, r, o, t] of m._gz || []) {
          const T4 = t * Math.PI / 180, R2 = { paint: true, mir: true, rot: [0, t, 0] };
          keep(m, a, b, 8e-3);
          if (o.w) m.col(o.dk ?? 1906728).ell(x - r * 0.14, y - r * 0.02, z, r * (o.pw ?? 0.48), r * 0.7, r * 1.1, R2);
          if (o.iris) m.col(o.iris, o.g ?? 0.5).ell(x, y - r * 0.26, z, r * (o.w ? 0.54 : 0.64), r * 0.56, r * 1.2, R2).col(o.dk ?? 1906728).ell(x, y + r * 0.04, z, r * 0.4, r * 0.56, r * 1.3, R2);
          for (const q of [1, -1]) {
            const L = (dx, dy, rr) => m.ball(q * x + S(q * T4) * r * 0.45 + C(T4) * dx * r, y + dy * r, z + C(T4) * r * 0.45 - S(q * T4) * dx * r, rr * r, P);
            m.col(WH3, 0.5);
            L(-0.24, 0.42, 0.33);
            L(0.34, -0.42, 0.17);
          }
        }
      };
      lids3 = (t, s, b, p) => {
        const v = mx2(0.07, blink3(t, p) - b.z * 0.55 - b.d - (s.sleep || 0) * 0.93);
        return { eyeL: { s: [1, v, 1] }, eyeR: { s: [1, v, 1] } };
      };
      smile = (m, y, z, w, c = 8007490) => {
        m.col(c);
        m.cap(-w, y + w * 0.45, z - w * 0.2, 0, y, z, w * 0.3, P).cap(w, y + w * 0.45, z - w * 0.2, 0, y, z, w * 0.3, P);
      };
      model("y_kagami1", { res: 88, h: 0.84, fly: 0.3, hit: 0.5 }, (m) => {
        const fr = 7027272, fr2 = 9064528, gold = 14724170, cl4 = 15918274, gls = 8368328, pl = 15004406, red = 13778766;
        m.bone("body", [0, 0.1, 0]).bone("face", [0, 0.56, 0.04], "body").boneLR("eye", [0.062, 0.585, 0.085], "face").boneLR("hand", [0.23, 0.46, 0.02], "body").bone("crest", [0, 0.8, 0], "body").bone("tas", [0, 0.29, 0.04], "body").bone("foot", [0, 0.12, 0], "body");
        m.on("body").k(0).col(gls, 0.12).ell(0, 0.56, 0, 0.205, 0.205, 0.034).k(0.012).col(fr2).ell(0, 0.56, -0.03, 0.2, 0.2, 0.034).col(fr).torus(0, 0.56, 0, 0.22, 0.038, { rot: [90, 0, 0] }).k(4e-3).col(gold, 0.08).torus(0, 0.56, 0.03, 0.192, 0.013, { rot: [90, 0, 0] });
        for (const a of [0.72, 1.5, 2.28]) {
          m.k(0.012).col(4860980).cap(S(a) * 0.24, 0.56 + C(a) * 0.24, 0.01, S(a) * 0.272, 0.56 + C(a) * 0.272, 0.025, 0.034, 0.028, M).k(4e-3).col(cl4).cap(S(a) * 0.272, 0.56 + C(a) * 0.272, 0.028, S(a) * 0.284, 0.56 + C(a) * 0.284, 0.05, 0.025, 0.014, M);
        }
        m.on("crest").k(0.014).col(fr2).cap(0, 0.795, 0, 0.085, 0.82, 0, 0.04, 0.024, M).ball(0.098, 0.835, 0, 0.027, M).cap(0, 0.81, 0, 0, 0.86, 0, 0.044, 0.026).k(0).col(gold, 0.05).ball(0, 0.815, 0.034, 0.031).col(red, 0.5).ball(0, 0.815, 0.052, 0.021);
        m.on("body").k(0.02).col(fr).cap(0, 0.345, 0, 0, 0.15, 0, 0.05, 0.032).k(4e-3).col(gold).cyl(0, 0.315, 0, 0.052, 0.012, 6e-3).cyl(0, 0.165, 0, 0.042, 0.011, 5e-3);
        m.on("foot").k(0.02).col(fr).cap(0, 0.15, 0, 0, 0.07, 0.01, 0.032, 0.046).ell(0, 0.05, 0.035, 0.075, 0.046, 0.092).k(6e-3).col(cl4);
        for (const x of [-0.045, 0, 0.045]) m.cap(x, 0.036, 0.105, x * 1.25, 0.022, 0.142 - A6(x) * 0.3, 0.022, 0.01);
        m.on("tas").k(4e-3).col(red).torus(0, 0.285, 0, 0.05, 0.014).cap(0.03, 0.285, 0.042, 0.075, 0.235, 0.062, 0.012).ball(0.077, 0.228, 0.063, 0.021).col(15231070).cone(0.079, 0.175, 0.064, 0.03, 0.016, 0.045, 6e-3).k(0).col(gold).torus(0.078, 0.212, 0.063, 0.018, 8e-3);
        m.on("face").k(0.03).col(pl, 0.14).ell(0, 0.55, 0.03, 0.152, 0.15, 0.055).ell(0, 0.5, 0.045, 0.11, 0.075, 0.04);
        gaze(m, 0.062, 0.578, 0.074, 0.043, { iris: 8382207, g: 0.9, turn: 12, dk: 1318972 });
        cheek(m.on("face"), 0.108, 0.528, 0.07, 0.025, 15971014);
        m.k(0).col(2767452).ell(0, 0.519, 0.085, 0.02, 0.017, 0.03, P).col(15764128).ell(0, 0.511, 0.09, 0.012, 7e-3, 0.03, P);
        m.on("handL").k(0.016).col(pl, 0.14).ball(0.232, 0.43, 0.05, 0.046, M);
        for (const [x, y] of [[0.186, 0.462], [0.182, 0.43], [0.192, 0.4]]) m.cap(0.225, y - 4e-3, 0.068, x, y, 0.074, 0.02, 0.017, M);
        m.col(15924479, 0.4).cap(-0.165, 0.65, 0.02, -0.12, 0.7, 0.02, 0.013, P).cap(0.17, 0.59, 0.02, 0.176, 0.54, 0.02, 0.011, P).col(gold, 0.15).ball(0, 0.57, -0.07, 0.105, P).col(fr2).ball(0.045, 0.6, -0.07, 0.092, P).col(gold, 0.15);
        for (const [x, y] of [[0.06, 0.6], [0.09, 0.54], [0.03, 0.55]]) m.ball(x, y, -0.065, 0.014, P);
        lit(m);
      }, (t, s) => {
        const b = base(t, s, { fly: 1, ba: 0.035 }), w = S(t * 1.6);
        return {
          root: b.root,
          body: { r: [b.c * -0.2 + b.p * 0.35, S(t * 0.7) * 0.22 * (1 - b.c), w * 0.07 + b.z * 0.2] },
          face: { p: [S(t * 0.8) * 0.012, S(t * 1.1) * 8e-3, -b.g * 0.04 + b.c * 0.035 + b.p * 0.06 - b.u * 0.03], s: 1 + b.c * 0.1 + b.p * 0.15 - b.g * 0.12 },
          ...lids3(t, s, b, 4.7),
          handL: { r: [0, 0, S(t * 2.3) * 0.08 - b.p * 0.7], p: [b.p * 0.03, 0, b.p * 0.03] },
          handR: { r: [0, 0, -S(t * 2.3) * 0.08 + b.p * 0.7], p: [-b.p * 0.03, 0, b.p * 0.03] },
          crest: { s: [1, 1 + b.c * 0.25, 1] },
          tas: { r: [w * 0.1 - b.p * 0.5, 0, S(t * 1.6 - 0.8) * 0.22 + b.z * 0.3] },
          foot: { r: [S(t * 1.6 - 0.5) * 0.12 + S(b.ph) * b.mv * 0.5, 0, 0] }
        };
      });
      model("y_sasori1", { res: 92, h: 0.7, hit: 0.28 }, (m) => {
        const b1 = 9057360, b2 = 12538468, b3 = 5185852, jt = 15440518, sl = 14864348, am = 16757575;
        m.bone("body", [0, 0.14, 0]).boneLR("eye", [0.075, 0.235, 0.165], "body").boneLR("arm", [0.15, 0.14, 0.1], "body").boneLR("claw", [0.26, 0.17, 0.2], "arm").boneLR("fing", [0.235, 0.2, 0.27], "claw").boneLR("la", [0.14, 0.12, 0.05], "body").boneLR("lb", [0.15, 0.12, -0.04], "body").bone("s1", [0, 0.24, -0.16], "body").bone("s2", [0, 0.4, -0.27], "s1").bone("s3", [0, 0.54, -0.22], "s2").bone("cry", [0, 0.32, -0.05], "body");
        m.on("body").k(0.03).col(b2).ell(0, 0.19, 0.02, 0.19, 0.15, 0.18).ell(0, 0.19, -0.09, 0.165, 0.13, 0.13).k(0.012).col(b1);
        for (const [z, w, y] of [[-0.03, 0.15, 0.315], [-0.095, 0.13, 0.3], [-0.155, 0.1, 0.265]]) {
          m.cap(-w * 0.72, y - 0.03, z, 0, y, z, 0.03, 0.034, M);
          m.cap(w, y - 0.085, z, w * 0.72, y - 0.03, z, 0.024, 0.03, M);
        }
        for (const [b, z, zz] of [["laL", 0.07, 0.11], ["lbL", -0.02, -0.02], ["laL", -0.11, -0.17]]) m.on(b).k(0.01).col(b1).cap(0.15, 0.13, z, 0.235, 0.13, (z + zz) / 2, 0.032, 0.027, M).col(b3).cap(0.235, 0.13, (z + zz) / 2, 0.265, 0.02, zz, 0.027, 0.016, M);
        m.on("armL").k(0.014).col(b1).cap(0.14, 0.14, 0.1, 0.24, 0.14, 0.17, 0.034, 0.03, M).col(jt).ball(0.245, 0.145, 0.178, 0.035, M);
        m.on("clawL").k(0.02).col(b2).ell(0.262, 0.19, 0.235, 0.066, 0.062, 0.068, M).k(0.012).cap(0.292, 0.205, 0.265, 0.285, 0.25, 0.335, 0.036, 0.012, M).on("fingL").col(b1).cap(0.235, 0.2, 0.275, 0.225, 0.232, 0.335, 0.03, 0.011, M);
        m.k(0).col(jt).on("clawL").ball(0.262, 0.247, 0.222, 0.02, PM);
        [[0, 0.25, -0.18, 0.072, "s1"], [0, 0.35, -0.25, 0.064, "s1"], [0, 0.455, -0.27, 0.057, "s2"], [0, 0.55, -0.225, 0.051, "s3"]].forEach(([x, y, z, r, b], i, L) => {
          m.on(b).k(0.012).col(i % 2 ? b1 : b2).ball(x, y, z, r);
          if (i) m.k(6e-3).col(b3).cap(L[i - 1][0], L[i - 1][1], L[i - 1][2], x, y, z, r * 0.74);
        });
        m.on("s3").k(6e-3).col(b3).ell(0, 0.595, -0.165, 0.05, 0.032, 0.046, { rot: [38, 0, 0] }).k(0.01).col(am, 1).ball(0, 0.622, -0.118, 0.056);
        spike(m, [0, 0.615, -0.09], [0, 0.575, -0.015], 0.034);
        m.k(0).col(16774084, 1).ball(-0.018, 0.645, -0.088, 0.026, P);
        m.on("cry").k(0).col(sl, 0.12).box(0.012, 0.345, -0.055, 0.036, 0.036, 0.036, 4e-3, { rot: [28, 34, 12] }).col(13802160, 0.08).box(-0.055, 0.325, -0.075, 0.022, 0.022, 0.022, 3e-3, { rot: [50, 10, 30] });
        gaze(m, 0.075, 0.232, 0.166, 0.05, { iris: 16765502, g: 0.9, turn: 22, dk: 2757668 });
        m.on("body").k(0).col(16765502, 0.9).ball(0.148, 0.262, 0.1, 0.016, M).k(6e-3).col(jt).cap(0.02, 0.128, 0.188, 0.024, 0.112, 0.2, 0.011, 8e-3, M);
        m.col(16171684).ell(0, 0.1, 0.12, 0.12, 0.07, 0.13, P);
        cheek(m, 0.125, 0.178, 0.15, 0.026, 16751756);
        smile(m, 0.168, 0.197, 0.022, b3);
        lit(m);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.1 }), w = S(b.ph) * b.mv, a = S(t * 1.8), sn = t % 3.3 < 0.35 ? A6(S(t * 18)) : 0, L = (k) => ({ r: [0, k * w * 0.4, mx2(0, k * w) * 0.3] }), cu = b.c * -0.25 + b.p * 0.55;
        return {
          root: b.root,
          body: { p: [0, a * 6e-3, 0], r: [-b.c * 0.15 + b.p * 0.15, 0, w * 0.06], s: [1 + a * 0.012, 1 - a * 0.012, 1 + a * 0.012] },
          ...lids3(t, s, b, 3.8),
          armL: { r: [-b.c * 0.7 - b.p * 0.3 - b.g * 0.4, a * 0.06 - b.g * 0.5, b.c * 0.2] },
          armR: { r: [-b.c * 0.7 - b.p * 0.3 - b.g * 0.4, -a * 0.06 + b.g * 0.5, -b.c * 0.2] },
          clawL: { r: [S(t * 1.8 - 0.5) * 0.1, 0, 0] },
          clawR: { r: [S(t * 1.8 + 0.6) * 0.1, 0, 0] },
          fingL: { r: [0, -(sn * 0.5 + b.c * 0.5), 0] },
          fingR: { r: [0, sn * 0.5 + b.c * 0.5, 0] },
          laL: L(1),
          lbR: L(1),
          laR: L(-1),
          lbL: L(-1),
          s1: { r: [cu * 0.6 + a * 0.05, 0, S(t * 1.8 - 0.4) * 0.06 + b.z * 0.3] },
          s2: { r: [cu * 0.8, 0, S(t * 1.8 - 0.9) * 0.1] },
          s3: { r: [cu * 0.6 - b.c * 0.2, 0, S(t * 1.8 - 1.4) * 0.14], s: 1 + b.c * 0.3 + b.p * 0.2 },
          cry: { s: 1 + b.c * 0.4 }
        };
      });
      model("y_oni1", { res: 92, h: 0.86, hit: 0.42 }, (m) => {
        const SK4 = 7052256, SK22 = 3958448, SN = 16054783, ICE = 10938106, ST = 14464108, ST2 = 10646586, RD3 = 14243914, CR2 = 16773336;
        m.bone("body", [0, 0.14, 0]).bone("head", [0, 0.43, 0.02], "body").boneLR("eye", [0.078, 0.555, 0.165], "head").boneLR("leg", [0.075, 0.15, 0]).bone("armL", [0.13, 0.34, 0.02], "body").bone("armR", [-0.13, 0.34, 0.02], "body").bone("ice", [-0.255, 0.26, 0.14], "armR").bone("muf", [0.08, 0.37, 0.13], "body").bone("drip", [0, 0.515, 0.2], "head");
        m.on("legL").k(0.02).col(ST).cap(0.075, 0.06, 0, 0.075, 0.15, 0, 0.062, 0.052, M).ell(0.08, 0.045, 0.045, 0.06, 0.045, 0.085, M).k(0).col(ST2).torus(0.075, 0.125, 0, 0.056, 0.013, M).cap(0.04, 0.075, 0.115, 0.115, 0.075, 0.108, 0.01, M);
        m.on("body").k(0.03).col(SK4).ell(0, 0.24, 0, 0.13, 0.13, 0.115).k(0.012).col(ST).cone(0, 0.3, -5e-3, 0.195, 0.09, 0.09, 0.02);
        m.k(0.01);
        for (let i = 0; i < 12; i++) {
          const a = i * TAU5 / 12 + 0.2;
          m.col(i % 2 ? ST : 15782028).cap(S(a) * 0.13, 0.32, C(a) * 0.125, S(a) * 0.2, 0.2 - i % 3 * 0.012, C(a) * 0.195, 0.032, 0.013);
        }
        m.on("body").k(0.01).col(RD3).torus(0, 0.4, 0.01, 0.118, 0.048).torus(0, 0.435, 0.02, 0.1, 0.04).on("muf").cap(0.07, 0.38, 0.14, 0.1, 0.28, 0.185, 0.04, 0.045).cap(0.1, 0.28, 0.185, 0.105, 0.22, 0.19, 0.045, 0.042).k(0).col(CR2);
        for (const x of [-0.028, 0, 0.028]) m.cap(0.105 + x, 0.19, 0.195, 0.107 + x * 1.2, 0.16, 0.2, 0.012, 0.01);
        m.on("head").k(0.03).col(SK4).ell(0, 0.56, 0.02, 0.195, 0.155, 0.17).ell(0, 0.5, 0.06, 0.16, 0.08, 0.12);
        spike(m, [0.17, 0.56, 0], [0.275, 0.6, -0.02], 0.046, M);
        m.k(0.035).col(SN).ell(0, 0.678, -0.02, 0.16, 0.062, 0.145).ball(0.045, 0.715, 0.05, 0.052).ball(-0.07, 0.7, 0.055, 0.047).ball(0.105, 0.675, -0.03, 0.05).ball(-0.03, 0.72, -0.06, 0.06).k(0).col(ICE, 0.35);
        tube3(m, [[0.095, 0.7, 0.03, 0.042], [0.13, 0.775, 0.03, 0.028], [0.128, 0.85, 0.045, 8e-3]], M);
        gaze(m, 0.078, 0.553, 0.163, 0.05, { iris: 16769354, g: 0.9, turn: 20, dk: 1450047 });
        m.on("head").k(8e-3).col(SK22).cap(0.035, 0.637, 0.172, 0.125, 0.605, 0.148, 0.015, 0.018, M).k(4e-3).col(16748410).ball(0, 0.53, 0.19, 0.026).on("drip").k(2e-3).col(ICE, 0.4).cap(0.012, 0.515, 0.203, 0.014, 0.472, 0.208, 0.013, 8e-3);
        m.on("head").k(0).col(2241635).cap(-0.045, 0.462, 0.168, 0.045, 0.462, 0.168, 0.015).col(CR2).cone(0.036, 0.478, 0.176, 0.012, 3e-3, 0.018, 2e-3).box(-0.012, 0.462, 0.182, 0.014, 0.01, 6e-3, 2e-3);
        m.on("armL").k(0.02).col(SK4).cap(0.12, 0.33, 0.02, 0.2, 0.27, 0.1, 0.042, 0.038).col(CR2).cap(0.185, 0.28, 0.09, 0.2, 0.268, 0.1, 0.044).col(RD3).ball(0.196, 0.262, 0.135, 0.05).ball(0.165, 0.285, 0.155, 0.022);
        m.on("armR").col(SK4).cap(-0.12, 0.33, 0.02, -0.225, 0.28, 0.1, 0.042, 0.038).col(CR2).cap(-0.21, 0.285, 0.09, -0.225, 0.275, 0.105, 0.044).col(RD3).ball(-0.25, 0.265, 0.135, 0.053);
        m.on("ice").k(0.012).col(ICE, 0.3);
        tube3(m, [[-0.245, 0.16, 0.15, 0.045], [-0.262, 0.3, 0.14, 0.05], [-0.29, 0.5, 0.115, 0.036], [-0.315, 0.74, 0.085, 7e-3]]);
        m.ball(-0.268, 0.36, 0.135, 0.054).ball(-0.284, 0.465, 0.12, 0.044).ball(-0.296, 0.56, 0.11, 0.033).k(0.02).col(SN, 0.05).ball(-0.243, 0.15, 0.15, 0.054).ball(-0.21, 0.145, 0.165, 0.032).k(0).col(WH3, 0.8).cap(-0.255, 0.4, 0.185, -0.275, 0.52, 0.152, 0.012, 8e-3, P);
        m.on("body").col(CR2);
        for (let i = 0; i < 7; i++) {
          const a = i * TAU5 / 7 + 0.25;
          m.cap(S(a) * 0.15, 0.345, 0.01 + C(a) * 0.15, S(a) * 0.13, 0.475, 0.015 + C(a) * 0.13, 0.017, P);
        }
        m.box(0.1, 0.3, 0.19, 0.07, 0.013, 0.07, 2e-3, P).box(0.105, 0.235, 0.19, 0.07, 0.013, 0.07, 2e-3, P);
        cheek(m, 0.135, 0.505, 0.14, 0.03, 16752538);
        lit(m);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.1 }), w = S(b.ph) * b.mv, sh = S(t * 38) * 6e-3 * (1 - b.p) * (t % 3 < 1.7 ? 1 : 0.2);
        return {
          root: b.root,
          body: { p: [sh, 0, 0], r: [-b.c * 0.15 + b.p * 0.3, b.p * -0.3, w * 0.06], s: [1, 1 + b.br * 0.012, 1] },
          head: { p: [sh * 0.6, -0.012 - b.g * 0.04 + S(t * 2.1) * 4e-3, 0], r: [0.03 - b.c * 0.2 + b.z * 0.3, S(t * 0.8) * 0.2 * (1 - b.mv), sh * 3 + b.z * 0.2] },
          ...lids3(t, s, b, 3.5),
          legL: { r: [w * 0.7, 0, 0] },
          legR: { r: [-w * 0.7, 0, 0] },
          armL: { r: [-w * 0.4 - b.c * 0.8 - b.p * 0.4, sh * 8 - 0.1, 0] },
          armR: { r: [w * 0.3 - b.c * 1.5 + b.p * 0.55, 0, -b.c * 0.3] },
          ice: { r: [b.c * -0.3 + b.p * 0.9, 0, S(t * 2.1) * 0.03], s: 1 + b.c * 0.18 },
          muf: { r: [S(t * 2) * 0.07 - b.p * 0.5, 0, S(t * 1.6) * 0.1 + b.z * 0.3] },
          drip: { s: [1, 1 + S(t * 1.4) * 0.25 + b.c * 0.4, 1] }
        };
      });
      model("y_daruma1", { res: 88, h: 0.8, hit: 0.35 }, (m) => {
        const SN = 16186111, SH = 12440300, RD3 = 14173230, SK4 = 16377032, IK = 1776686, WD5 = 8410682, PN = 4164194, GD2 = 16765031;
        m.bone("ball", [0, 0.05, 0]).bone("pup", [-0.072, 0.39, 0.245], "ball").bone("twL", [0.23, 0.32, 0.03], "ball").bone("twR", [-0.23, 0.32, 0.03], "ball").bone("top", [0, 0.57, 0], "ball").bone("lump", [0, 0, 0]);
        m.on("ball").k(0.05).col(SN).ell(0, 0.285, -0.02, 0.262, 0.255, 0.245).ell(0, 0.43, -0.03, 0.2, 0.165, 0.18).ell(0, 0.07, 0, 0.19, 0.07, 0.18);
        m.k(0.012).col(RD3).ell(0, 0.32, 0.07, 0.222, 0.225, 0.2).k(8e-3).col(SK4).ell(0, 0.39, 0.16, 0.152, 0.115, 0.115);
        m.k(0.022).col(SN).ell(0, 0.55, 0.05, 0.135, 0.045, 0.115).ball(0.085, 0.532, 0.115, 0.04).ball(-0.08, 0.535, 0.12, 0.044).ball(5e-3, 0.55, 0.145, 0.034).ball(0.15, 0.07, 0.17, 0.055).ball(-0.13, 0.06, 0.19, 0.06).ball(0.02, 0.045, 0.215, 0.045);
        const e0 = m.prims.length;
        m.k(0).col(WH3, 0.1).ell(0.072, 0.392, 0.248, 0.05, 0.055, 0.026, { mir: true, rot: [-4, 14, 0] });
        const e1 = m.prims.length;
        m.on("pup").col(IK).ell(-0.071, 0.39, 0.268, 0.034, 0.039, 0.018, { rot: [-4, -14, 0] });
        const e2 = m.prims.length;
        m.on("ball").k(6e-3).col(PN);
        for (const q of [1, -1]) {
          m.cap(q * 0.025, 0.468, 0.243, q * 0.135, 0.478, 0.205, 0.022, 0.018);
          for (let i = 0; i < 3; i++) m.cap(q * (0.05 + i * 0.035), 0.475, 0.237 - i * 0.012, q * (0.075 + i * 0.042), 0.52 - i * 4e-3, 0.235 - i * 0.016, 0.014, 7e-3);
          m.cap(q * 0.02, 0.335, 0.266, q * 0.1, 0.315, 0.24, 0.014, 7e-3);
        }
        m.k(4e-3).col(15247754).ball(0, 0.357, 0.268, 0.017);
        m.on("twL").k(6e-3).col(WD5);
        tube3(m, [[0.22, 0.31, 0.03, 0.024], [0.33, 0.38, 0.06, 0.018], [0.4, 0.48, 0.06, 0.01]]);
        m.cap(0.33, 0.38, 0.06, 0.42, 0.385, 0.09, 0.014, 8e-3).cap(0.365, 0.43, 0.06, 0.34, 0.5, 0.08, 0.011, 7e-3);
        m.on("twR");
        tube3(m, [[-0.22, 0.31, 0.03, 0.024], [-0.32, 0.33, 0.09, 0.019], [-0.38, 0.29, 0.13, 0.016]]);
        m.k(0.012).col(4880584).ell(-0.4, 0.27, 0.14, 0.05, 0.044, 0.04, { rot: [0, 0, 30] }).cap(-0.37, 0.29, 0.165, -0.352, 0.255, 0.185, 0.018, 0.015).k(0).col(16774374).torus(-0.366, 0.297, 0.125, 0.03, 0.014, { rot: [20, 0, 58] });
        m.on("top").k(0.012).col(16751156).ell(5e-3, 0.625, 0.01, 0.072, 0.056, 0.07).k(4e-3).col(5929524).cap(5e-3, 0.675, 0.01, 0.012, 0.7, 0.01, 9e-3).col(PN);
        flat(m, [0.01, 0.69, 0.01], [0.085, 0.715, 0.04], 0.026, 0.012, [0, 1, 0]);
        m.on("lump").k(0.02).col(SN).ball(0.27, 0.045, 0.16, 0.055).ball(0.33, 0.03, 0.1, 0.035).ball(-0.26, 0.04, 0.2, 0.045);
        m.on("ball").col(IK).ell(0.072, 0.392, 0.25, 0.062, 0.067, 0.06, PM);
        keep(m, e0, e2, 8e-3);
        m.col(WH3, 0.5).ball(-0.084, 0.407, 0.292, 0.015, P).ball(-0.058, 0.376, 0.288, 8e-3, P).col(GD2, 0.1);
        for (const q of [1, -1]) m.cap(q * 0.05, 0.225, 0.245, q * 0.13, 0.262, 0.22, 0.014, P).cap(q * 0.05, 0.175, 0.235, q * 0.13, 0.195, 0.2, 0.013, P);
        m.cap(0, 0.24, 0.26, 0, 0.15, 0.235, 0.015, P);
        cheek(m, 0.112, 0.345, 0.23, 0.02, 16095878);
        smile(m, 0.31, 0.262, 0.02, 8004656);
        m.col(SH).ell(0, 0.02, -0.03, 0.24, 0.045, 0.22, P).ell(0.21, 0.47, -0.08, 0.06, 0.025, 0.1, P).ell(-0.24, 0.22, -0.06, 0.05, 0.03, 0.1, P);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.14 }), rk = S(t * 1.8), a = s.atk || 0, w = S(b.ph) * b.mv;
        return {
          root: b.root,
          ball: { r: [-b.c * 0.35 + b.p * 0.55 + S(t * 1.1) * 0.03, S(t * 0.7) * 0.12, rk * 0.12 * (1 - b.c) + w * 0.25 + b.z * 0.3], s: [1 + b.c * 0.08, 1 - b.c * 0.06 + b.br * 0.01, 1 + b.c * 0.08] },
          pup: { p: [S(t * 0.8) * 8e-3, S(t * 1.2) * 6e-3, 0], s: [1 + b.c * 0.2, blink3(t, 4.1) * (1 - b.d * 0.9), 1] },
          twL: { r: [0, 0, S(t * 2.4) * 0.12 + b.c * 0.6 + b.p * 0.3 - b.g * 0.5] },
          twR: { r: [0, 0, S(t * 2.1 + 1) * 0.12 - b.c * 0.8 - b.p * 0.3 + b.g * 0.5] },
          top: { r: [S(t * 1.8 - 1) * 0.05, 0, -rk * 0.1 - w * 0.15], p: [0, b.p * 0.06 + A6(w) * 0.015, 0] },
          lump: { s: 1 - a * 0.1 }
        };
      });
      model("y_hito1", { res: 96, h: 0.92, fly: 0.4, hit: 0.4 }, (m) => {
        const CT = 5793450, CT2 = 3950208, EG = 10334463, F1 = 6258943, F2 = 8825087, F3 = 12117247, FC = 14478335, IK = 1185070;
        m.bone("body", [0, 0.4, 0]).bone("hood", [0, 0.5, -0.02], "body").bone("tip", [0, 0.68, -0.08], "hood").boneLR("eye", [0.066, 0.48, 0.17], "body").boneLR("arm", [0.16, 0.37, 0.06], "body").bone("t1", [0, 0.3, -0.06], "body").bone("t2", [-0.09, 0.13, -0.15], "t1").bone("t3", [-0.29, 0.14, -0.21], "t2").bone("spA", [0.32, 0.6, 0.02], "body").bone("spB", [-0.33, 0.3, -0.04], "body");
        m.on("body").k(0.05).col(F2, 0.45).ell(0, 0.42, 0.01, 0.175, 0.165, 0.155).ell(0, 0.31, -0.02, 0.135, 0.11, 0.12).k(0.02).col(FC, 0.5).ell(0, 0.455, 0.055, 0.158, 0.14, 0.125);
        m.k(0.05).col(F1, 0.55).on("t1");
        tube3(m, [[0, 0.3, -0.03, 0.12], [-0.03, 0.19, -0.1, 0.1], [-0.09, 0.13, -0.15, 0.085]]);
        m.on("t2").col(4876543, 0.6);
        tube3(m, [[-0.09, 0.13, -0.15, 0.085], [-0.19, 0.1, -0.19, 0.068], [-0.29, 0.14, -0.21, 0.052]]);
        m.on("t3").col(F2, 0.7);
        tube3(m, [[-0.29, 0.14, -0.21, 0.052], [-0.35, 0.25, -0.22, 0.037], [-0.32, 0.37, -0.21, 8e-3]]);
        m.k(0.03).col(F3, 0.8).on("t1");
        spike(m, [0.04, 0.2, -0.08], [0.13, 0.06, -0.12], 0.05);
        spike(m, [-0.04, 0.14, -0.1], [-0.03, 0.02, -0.08], 0.045);
        m.on("t2");
        spike(m, [-0.14, 0.13, -0.2], [-0.16, 0.23, -0.3], 0.04);
        spike(m, [-0.2, 0.09, -0.19], [-0.28, 0.02, -0.17], 0.036);
        m.on("t3");
        spike(m, [-0.32, 0.17, -0.21], [-0.42, 0.22, -0.2], 0.03);
        m.on("hood").k(0.035).col(CT).ell(0, 0.5, -0.045, 0.205, 0.195, 0.175).ell(0, 0.575, 0, 0.16, 0.12, 0.15).on("tip").cap(0, 0.66, -0.05, 0.02, 0.78, -0.14, 0.09, 0.05).cap(0.02, 0.78, -0.14, 0.09, 0.8, -0.24, 0.05, 0.026).cap(0.09, 0.8, -0.24, 0.13, 0.73, -0.29, 0.026, 0.01);
        m.on("hood").k(0.02).cone(0, 0.335, -0.03, 0.225, 0.15, 0.075, 0.025).k(0).col(EG, 0.5);
        for (let i = 0; i < 11; i++) {
          const a = (i + 0.5) * TAU5 / 11;
          if (C(a) > 0.8) continue;
          m.cone(S(a) * 0.205, 0.255 - i % 3 * 0.012, -0.03 + C(a) * 0.2, 5e-3, 0.036, 0.036, 3e-3);
        }
        m.k(4e-3).col(16767370, 0.7).ball(0, 0.305, 0.17, 0.024).col(CT2).cap(0.02, 0.305, 0.165, 0.075, 0.318, 0.145, 0.016, 0.024, M);
        m.on("armL").k(0.02).col(F2, 0.5).cap(0.15, 0.36, 0.07, 0.215, 0.335, 0.14, 0.036, 0.04, M).col(F3, 0.7);
        spike(m, [0.215, 0.35, 0.14], [0.265, 0.41, 0.13], 0.032, M);
        m.on("spA").k(0.012).col(F1, 0.8).ball(0.32, 0.59, 0.02, 0.032);
        spike(m, [0.32, 0.6, 0.02], [0.335, 0.68, 0], 0.028);
        m.on("spB").ball(-0.33, 0.3, -0.04, 0.026);
        spike(m, [-0.33, 0.31, -0.04], [-0.345, 0.375, -0.05], 0.022);
        gaze(m, 0.066, 0.478, 0.172, 0.046, { iris: 11060479, g: 0.9, turn: 16, dk: IK });
        cheek(m.on("body"), 0.118, 0.425, 0.15, 0.025, 12033269);
        m.k(0).col(EG, 0.5).torus(0, 0.468, 0.085, 0.172, 0.03, { paint: true, rot: [80, 0, 0] }).col(FC, 0.5).ell(0, 0.45, 0.12, 0.143, 0.122, 0.08, P).col(12033269).ell(0.105, 0.42, 0.16, 0.024, 0.017, 0.03, PM).col(IK).ell(0, 0.413, 0.18, 0.019, 0.015, 0.03, P).col(EG, 0.6).ell(0, 0.652, 0.1, 0.012, 0.05, 0.08, P).col(CT2);
        for (const q of [1, -1]) m.cap(q * 0.1, 0.66, 0.06, q * 0.195, 0.5, -0.02, 0.012, P);
        m.cap(0, 0.62, -0.2, 0, 0.38, -0.22, 0.013, P);
        lit(m);
      }, (t, s) => {
        const b = base(t, s, { fly: 1, ba: 0.045 }), w = (o) => S(t * 2.4 - o), fl = 1 + S(t * 11) * 0.03, k = 1 + b.c * 0.25 + b.p * 0.15;
        return {
          root: b.root,
          body: { r: [b.p * 0.3 - b.c * 0.1, S(t * 0.7) * 0.15, w(0) * 0.04 + b.z * 0.15], s: [k * fl, k * (2 - fl), k] },
          hood: { r: [S(t * 1.2) * 0.02 + b.g * 0.18 + b.z * 0.15, 0, 0] },
          tip: { r: [w(0.6) * 0.1 - b.p * 0.5 + b.c * 0.2, 0, w(1) * 0.14] },
          ...lids3(t, s, b, 4.4),
          armL: { r: [-b.c * 1 - b.p * 0.8, 0, w(0.4) * 0.12 + b.c * 0.4] },
          armR: { r: [-b.c * 1 - b.p * 0.8, 0, -w(0.7) * 0.12 - b.c * 0.4] },
          t1: { r: [w(0.5) * 0.1 - b.p * 0.3, w(0.8) * 0.14, 0] },
          t2: { r: [w(1.2) * 0.12, w(1.4) * 0.25, 0] },
          t3: { r: [w(1.9) * 0.15, w(2.1) * 0.35, w(2) * 0.15], s: 1 + b.c * 0.4 + S(t * 13) * 0.06 },
          spA: { p: [S(t * 1.4) * 0.04, S(t * 2.1) * 0.05, C(t * 1.4) * 0.05], s: 1 + S(t * 9) * 0.12 + b.c * 0.8 },
          spB: { p: [S(t * 1.2 + 2) * 0.04, S(t * 1.8 + 1) * 0.05, C(t * 1.2) * 0.05], s: 1 + S(t * 8 + 1) * 0.12 + b.c * 0.8 }
        };
      });
      KO = [[46, 0.225, 0.275], [78, 0.24, 0.295], [110, 0.23, 0.29], [146, 0.2, 0.27]];
      model("y_kumo1", { res: 92, h: 0.62, hit: 0.26 }, (m) => {
        const dk = 4537442, dk2 = 6970002, jt = 11114204, drop = 10477806, dew = 14220287;
        m.bone("body", [0, 0.17, 0]).bone("abd", [0, 0.24, -0.07], "body").boneLR("eye", [0.066, 0.2, 0.165], "body");
        KO.forEach(([a], i) => {
          const r = a * TAU5 / 360;
          m.boneLR("l" + i, [S(r) * 0.1, 0.175, 0.04 + C(r) * 0.1], "body");
        });
        m.on("body").k(0.03).col(dk).ell(0, 0.185, 0.06, 0.15, 0.125, 0.135).ell(0, 0.16, -0.05, 0.1, 0.08, 0.1);
        m.k(0.01).col(jt).cap(-0.055, 0.305, 0.085, 0, 0.312, 0.04, 0.013, 0.024).cap(0, 0.312, 0.04, 0.055, 0.305, 0.085, 0.024, 0.013).k(6e-3).cap(0.024, 0.1, 0.165, 0.028, 0.062, 0.18, 0.02, 9e-3, M);
        m.on("abd").k(0.05).col(drop, 0.24).ball(0, 0.345, -0.12, 0.165).cap(0, 0.44, -0.13, 0.012, 0.6, -0.16, 0.1, 0.014);
        KO.forEach(([a, kd, fd], i) => {
          const r = a * TAU5 / 360, s = S(r), c = C(r);
          m.on("l" + i + "L").k(0.012).col(dk).cap(s * 0.1, 0.175, 0.04 + c * 0.1, s * kd, 0.215, 0.04 + c * kd, 0.034, 0.03, M).col(dk2).cap(s * kd, 0.215, 0.04 + c * kd, s * fd, 0.08, 0.04 + c * fd, 0.029, 0.023, M).k(6e-3).col(jt).ell(s * fd, 0.074, 0.04 + c * fd, 0.032, 0.024, 0.034, M).k(0).col(dew, 0.7).ball(s * kd, 0.248, 0.04 + c * kd, 0.023, M);
        });
        gaze(m, 0.07, 0.205, 0.18, 0.055, { turn: 10, dk: 1511980, w: 14220287, wg: 0.35, pw: 0.4 });
        m.on("body").k(0).col(dew, 1).ball(0.034, 0.292, 0.125, 0.016, M).ball(0.105, 0.28, 0.1, 0.014, M);
        cheek(m, 0.122, 0.143, 0.14, 0.024, 14979008);
        smile(m, 0.135, 0.19, 0.018, 14203120);
        m.on("abd").col(WH3, 0.9).ell(-0.075, 0.425, -0, 0.026, 0.046, 0.05, { paint: true, rot: [0, 0, 26] }).ball(-0.105, 0.35, 0.02, 0.014, P).col(16757834, 1).ell(0.075, 0.43, -0.01, 0.03, 0.042, 0.05, P).col(16774352, 1).ball(0.075, 0.425, 0.015, 0.014, P).col(7652580, 0.3).ell(0, 0.23, -0.14, 0.15, 0.05, 0.16, P);
        lit(m);
        for (const q of m.prims) q.cy -= 0.05;
        m.bones.slice(1).forEach((b) => {
          b.p[1] -= 0.05;
        });
      }, (t, s) => {
        const b = base(t, s, { jump: 0.16 }), a = S(t * 2.2), r = {}, w = S(b.ph) * b.mv;
        KO.forEach(([an], i) => {
          const q = an * TAU5 / 360;
          for (const k of [1, -1]) {
            const tp = (t + i * 0.7 + (k > 0 ? 0 : 1.4)) % 2.8 < 0.25 ? 0.35 : 0, st = (i % 2 ? 1 : -1) * k * w, th = tp + mx2(0, st) * 0.5 + (i === 0 ? b.c * 1 + b.p * 0.6 : 0) - b.d * 0.4 + a * 0.03;
            r["l" + i + (k > 0 ? "L" : "R")] = { r: [-th * C(q), st * 0.3, k * th * S(q)] };
          }
        });
        return { root: b.root, body: { p: [0, a * 0.01 - b.g * 0.05 - b.d * 0.05, 0], r: [-b.c * 0.25 + b.p * 0.15, S(t * 0.7) * 0.12 * (1 - b.mv), b.z * 0.2] }, abd: { r: [S(t * 2.2 - 0.9) * 0.08 - b.p * 0.3 + b.c * 0.2, 0, S(t * 1.7) * 0.08], s: [1 - a * 0.02 + b.c * 0.15, 1 + a * 0.03 + b.c * 0.2 - b.p * 0.1, 1 - a * 0.02 + b.c * 0.15] }, ...lids3(t, s, b, 3.7), ...r };
      });
      model("y_tsumu1", { res: 92, h: 0.86, fly: 0.15, hit: 0.45 }, (m) => {
        const du = 13947108, du2 = 10460093, wd = 14264422, wd2 = 11566150, rd = 13649980, nv = 3492222, gd = 15909198, cr = 16773852, ir = 5920358, pk = 14853820;
        m.bone("top", [0, 0.02, 0]).bone("head", [0, 0.42, 0]).bone("n1", [0, 0.36, 0], "head").boneLR("eye", [0.07, 0.55, 0.15], "head").bone("tuft", [0, 0.66, 0], "head").boneLR("hand", [0.31, 0.4, 0.08]).bone("dust", [0, 0.1, 0]);
        m.on("top").k(6e-3).col(ir).cap(0, 0.012, 0, 0, 0.07, 0, 0.011, 0.024).k(0.012).col(wd).cone(0, 0.135, 0, 0.045, 0.235, 0.07, 0.012).cyl(0, 0.22, 0, 0.255, 0.036, 0.03).cone(0, 0.275, 0, 0.21, 0.07, 0.035, 0.015).k(0).col(gd).torus(0, 0.22, 0, 0.252, 0.013);
        m.col(wd2).cyl(0, 0.315, 0, 0.055, 0.03, 0.01);
        m.on("n1").k(0.03).col(du2).torus(0, 0.355, 0, 0.075, 0.036).k(0.03).col(du).torus(8e-3, 0.41, 0, 0.11, 0.042);
        m.on("head").k(0.035).col(du).ell(0, 0.545, 0, 0.178, 0.145, 0.155).col(du2).torus(0, 0.475, 0, 0.125, 0.045, { rot: [6, 0, -5] }).k(0.02).col(du);
        tube3(m, [[-0.13, 0.6, -0.06, 0.06], [-0.2, 0.57, -0.02, 0.04], [-0.235, 0.6, 0.04, 0.012]]);
        tube3(m, [[0.13, 0.5, -0.08, 0.055], [0.205, 0.52, -0.03, 0.036], [0.235, 0.56, 0.03, 0.01]]);
        m.on("tuft").k(0.02).col(du);
        tube3(m, [[0, 0.64, 0, 0.09], [0.03, 0.74, -0.03, 0.062], [-0.03, 0.81, -0.02, 0.042], [-0.09, 0.795, 0.02, 0.028], [-0.09, 0.755, 0.03, 0.012]]);
        m.on("handL").k(0.018).col(du).ball(0.31, 0.4, 0.09, 0.056, M).col(du2);
        for (let i = 0; i < 9; i++) {
          const f = (k) => {
            const a = k * 0.8 + 0.4, r = 0.068 - k * 3e-3;
            return [0.31 + S(a) * r, 0.4 - 0.01 * k, 0.09 + C(a) * r];
          };
          m.cap(...f(i), ...f(i + 1), 0.021 - i * 18e-4, 0.019 - i * 18e-4, M);
        }
        m.k(0.01).col(du);
        for (const [x, y] of [[-0.03, 0.045], [5e-3, 0.06], [0.04, 0.045]]) m.cap(0.31 + x * 0.6, 0.425, 0.1, 0.31 + x * 1.3, 0.405 + y, 0.12, 0.02, 0.015, M);
        m.on("dust").k(0);
        for (const [a, y, c] of [[1.3, 0.1, 8365648], [3.1, 0.3, 14717244], [5, 0.16, 15774780]]) {
          m.col(c);
          flat(m, [S(a) * 0.33, y, C(a) * 0.33], [S(a + 0.24) * 0.35, y + 0.03, C(a + 0.24) * 0.35], 0.02, 0.01, [S(a), 0.5, C(a)]);
        }
        gaze(m, 0.07, 0.55, 0.146, 0.047, { iris: 10481919, g: 0.95, turn: 20, dk: 2892868 });
        m.on("head").k(6e-3).col(du2).cap(0.045, 0.632, 0.135, 0.11, 0.622, 0.116, 0.011, 0.014, M);
        cheek(m, 0.125, 0.497, 0.125, 0.025, pk);
        m.k(0).col(4864606).ell(0, 0.489, 0.17, 0.017, 0.017, 0.035, P);
        m.on("top").col(rd).box(0, 0.222, 0, 0.4, 0.02, 0.4, 1e-3, P).col(nv).box(0, 0.165, 0, 0.3, 0.014, 0.3, 1e-3, P).col(gd).box(0, 0.135, 0, 0.3, 9e-3, 0.3, 1e-3, P).col(rd).box(0, 0.105, 0, 0.3, 0.012, 0.3, 1e-3, P);
        m.on("head").col(du2);
        for (let i = 0; i < 9; i++) {
          const f = (k) => [S(k * 0.42 + 2.1) * (0.178 - k * 9e-3), 0.5 + k * 0.026, C(k * 0.42 + 2.1) * (0.155 - k * 8e-3)];
          m.cap(...f(i), ...f(i + 1), 0.016, P);
        }
        m.on("top").col(nv).torus(0, 0.27, 0, 0.19, 0.02, P).col(cr);
        for (let i = 0; i < 5; i++) {
          const a = i * TAU5 / 5;
          m.ball(S(a) * 0.25, 0.226, C(a) * 0.25, 0.026, P).ball(S(a + 0.15) * 0.25, 0.216, C(a + 0.15) * 0.25, 0.015, P);
        }
        lit(m);
      }, (t, s) => {
        const b = base(t, s, { fly: 1, ba: 0.015, bf: 2.6 }), sp = t * 7 + b.p * 3, w = (o) => S(t * 2.6 - o), wb = 0.05 + b.z * 0.22 + b.u * 0.15 + b.mv * 0.06;
        return {
          root: b.root,
          top: { r: [S(t * 5) * wb, sp + b.c * t * 6, C(t * 5) * wb] },
          n1: { r: [0, 0, w(0.3) * 0.06], s: [1 + b.c * 0.2, 1, 1 + b.c * 0.2] },
          head: { p: [w(0.5) * 0.015, w(0.2) * 8e-3 + b.c * 0.03, 0], r: [b.p * 0.3 - b.c * 0.15 + b.z * 0.25, S(t * 0.7) * 0.2 * (1 - b.c), w(0.8) * 0.05] },
          tuft: { r: [w(1.2) * 0.12 - b.p * 0.5, S(t * 1.3) * 0.5, w(1.5) * 0.16], s: [1, 1 + b.c * 0.25, 1] },
          ...lids3(t, s, b, 4.2),
          handL: { p: [b.c * 0.06, w(0.9) * 0.03 + b.c * 0.12, C(t * 1.7) * 0.02 + b.p * 0.14], r: [-b.p * 0.8, b.c * 1.5, w(0.6) * 0.2] },
          handR: { p: [-b.c * 0.06, w(1.6) * 0.03 + b.c * 0.12, S(t * 1.7) * 0.02 + b.p * 0.14], r: [-b.p * 0.8, -b.c * 1.5, -w(1) * 0.2] },
          dust: { r: [0, t * 2.2 + b.c * t * 3, 0], s: 1 + b.c * 0.25 - b.d * 0.5 }
        };
      });
      model("y_mukade1", { res: 94, h: 0.72, hit: 0.38 }, (m) => {
        const ir = 4012358, ir2 = 6446444, am = 16754762, rb = 14711340, sg = [[0, 0.2, 0.06, 0.098, 16754762, 0.5], [0, 0.125, -0.12, 0.09, 15239744, 0.34], [0, 0.105, -0.29, 0.076, 11034684, 0.16]];
        m.bone("s1", [0, 0.13, 0]).bone("s0", [0, 0.29, 0.1], "s1").bone("s2", [0, 0.13, -0.04], "s1").bone("s3", [0, 0.11, -0.21], "s2").bone("tl", [0, 0.11, -0.35], "s3").boneLR("eye", [0.066, 0.43, 0.26], "s0").boneLR("ant", [0.05, 0.59, 0.13], "s0").boneLR("jaw", [0.035, 0.31, 0.24], "s0").boneLR("g1", [0.08, 0.17, 0.06], "s1").boneLR("g2", [0.08, 0.1, -0.12], "s2").boneLR("g3", [0.07, 0.09, -0.29], "s3");
        sg.forEach(([x, y, z, r, c, g], i) => {
          const q = "s" + (i + 1);
          m.on(q).k(0).col(c, g).ball(x, y, z, r).k(8e-3).col(ir2).torus(x, y, z, r + 2e-3, 0.02, { rot: [90 - (i ? 0 : 38), 0, 0] }).col(ir).cone(x, y + r + 8e-3, z - (i ? 0 : 0.03), 0.042, 0.01, 0.024, 6e-3);
          const p = sg[i + 1];
          if (p) m.k(0.01).col(ir).cap(x, y, z, p[0], p[1], p[2], 0.055);
          m.on("g" + (i + 1) + "L").k(0.01).col(ir2).cap(r * 0.85, y - 0.03, z, r + 0.065, y - 0.02 - i * 5e-3, z + 0.015, 0.026, 0.025, M).col(ir).cap(r + 0.065, y - 0.02 - i * 5e-3, z + 0.015, r + 0.085, 0.028, z + 0.025, 0.025, 0.02, M).ell(r + 0.088, 0.022, z + 0.037, 0.027, 0.022, 0.036, M);
        });
        m.on("tl").k(8e-3).col(ir).cap(0, 0.11, -0.34, 0, 0.115, -0.38, 0.034, 0.028);
        tube3(m, [[0.012, 0.115, -0.38, 0.024], [0.05, 0.15, -0.44, 0.017], [0.045, 0.21, -0.455, 8e-3]], M);
        m.on("s0").k(0.01).col(ir).cap(0, 0.2, 0.06, 0, 0.3, 0.11, 0.055).k(0).col(am, 0.5).ell(0, 0.43, 0.12, 0.165, 0.142, 0.15).k(6e-3).col(ir).cyl(0, 0.302, 0.12, 0.1, 0.018, 0.01).torus(0, 0.322, 0.12, 0.105, 0.016).cyl(0, 0.553, 0.12, 0.098, 0.014, 8e-3).cone(0, 0.585, 0.12, 0.135, 0.035, 0.028, 8e-3).k(4e-3).ball(0, 0.618, 0.12, 0.024).torus(0, 0.652, 0.12, 0.026, 0.01, { rot: [90, 0, 0] });
        for (const a of [1.1, 2.1, 3.14159]) for (const q of a > 3 ? [1] : [1, -1]) tube3(m.k(4e-3), [0, 1, 2, 3, 4].map((i) => {
          const e = -0.95 + i * 0.475;
          return [q * S(a) * C(e) * 0.168, 0.43 + S(e) * 0.145, 0.12 + C(a) * C(e) * 0.153, 0.0115];
        }));
        m.on("antL").k(4e-3).col(ir2);
        tube3(m, [[0.05, 0.585, 0.15, 0.014], [0.12, 0.67, 0.2, 0.012], [0.175, 0.68, 0.27, 0.01]], M);
        m.k(0).col(16769162, 1).ball(0.18, 0.68, 0.28, 0.022, M);
        m.on("jawL").k(6e-3).col(ir2);
        tube3(m, [[0.05, 0.315, 0.225, 0.02], [0.068, 0.292, 0.275, 0.016], [0.024, 0.282, 0.3, 7e-3]], M);
        gaze(m, 0.066, 0.435, 0.253, 0.05, { iris: 16772762, g: 1, turn: 22, dk: 3416106 });
        m.on("s0").col(rb, 0.4);
        for (const y of [0.36, 0.5]) m.box(0, y, 0.12, 0.3, 65e-4, 0.3, 1e-3, P);
        m.col(16769184, 0.9).ell(0, 0.43, 0.2, 0.115, 0.085, 0.12, P);
        cheek(m, 0.125, 0.388, 0.2, 0.024, 16742986);
        smile(m, 0.374, 0.262, 0.022, 5909032);
        lit(m);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.12 }), w = (o) => S(t * 1.8 - o), wk = S(b.ph) * b.mv, wk2 = C(b.ph) * b.mv, L = (v) => ({ r: [v * 0.5, 0, 0] }), sn = t % 3.4 < 0.4 ? A6(S(t * 16)) : 0;
        return {
          root: b.root,
          s1: { r: [-b.c * 0.25 + b.p * 0.3, 0, wk * 0.06], p: [0, w(0) * 5e-3, 0] },
          s0: { r: [w(0.4) * 0.05 - b.c * 0.2 + b.p * 0.15 + b.z * 0.3 + b.g * 0.3, S(t * 0.7) * 0.22 * (1 - b.mv), w(0.8) * 0.06 + b.z * 0.2], s: 1 + b.c * 0.12 + b.p * 0.08 },
          s2: { r: [b.c * 0.15, w(0.6) * 0.16 + wk * 0.15, 0] },
          s3: { r: [w(1.2) * 0.05 - b.p * 0.4, w(1.3) * 0.24 + wk2 * 0.2, 0] },
          tl: { r: [w(2) * 0.15 - b.c * 0.5, w(2) * 0.3, 0] },
          ...lids3(t, s, b, 4),
          antL: { r: [S(t * 3.7) * 0.14 - b.c * 0.5, 0, S(t * 2.9) * 0.15] },
          antR: { r: [S(t * 3.7 + 1) * 0.14 - b.c * 0.5, 0, -S(t * 2.9 + 1) * 0.15] },
          jawL: { r: [0, sn * -0.35 + b.c * 0.5, 0] },
          jawR: { r: [0, sn * 0.35 - b.c * 0.5, 0] },
          g1L: L(wk),
          g1R: L(-wk),
          g2L: L(-wk),
          g2R: L(wk),
          g3L: L(wk2),
          g3R: L(-wk2)
        };
      });
      model("y_usagi2", { res: 104, h: 1.42, hit: 0.7, size: 1.25 }, (m) => {
        const W = 16774884, W2 = 15326408, PK = 16758704, LT2 = 16771216, EY = 9055292, NV = 3096440, GD2 = 16040016, GD22 = 12156972, RD3 = 14239791, CR2 = 16775920;
        m.bone("body", [0, 0.3, 0]).bone("head", [0, 0.84, 0.03], "body").boneLR("eye", [0.074, 0.95, 0.16], "head").boneLR("ear", [0.07, 1.06, 0], "head").boneLR("ear2", [0.12, 1.27, -0.05], "ear").bone("armL", [0.17, 0.74, 0.02], "body").bone("armR", [-0.17, 0.74, 0.02], "body").bone("kine", [-0.27, 0.62, 0.2], "armR").boneLR("leg", [0.11, 0.34, 0.02]).bone("ring", [0, 0.88, -0.22], "body").bone("tail", [0, 0.4, -0.2], "body").bone("sash", [0.12, 0.47, 0.15], "body");
        m.on("legL").k(0.04).col(W).ell(0.125, 0.27, 0.02, 0.1, 0.14, 0.12, M).cap(0.13, 0.17, 0, 0.13, 0.07, 0, 0.062, 0.055, M).ell(0.135, 0.045, 0.085, 0.066, 0.045, 0.135, M).k(4e-3).col(GD2, 0.08).torus(0.13, 0.13, 0, 0.06, 0.017, M);
        m.on("body").k(0.05).col(W).ell(0, 0.42, 0, 0.165, 0.17, 0.14).ell(0, 0.62, 0.01, 0.14, 0.17, 0.12).on("tail").ball(0, 0.4, -0.19, 0.085);
        m.on("body").k(0.02).col(NV).cone(0, 0.6, -0.012, 0.225, 0.13, 0.175, 0.03, { sc: [1, 1, 0.86] }).k(4e-3).col(GD2, 0.08).torus(0, 0.435, -0.012, 0.218, 0.013, { sc: [1, 1, 0.86] });
        m.k(0.03).col(CR2).ball(0, 0.74, 0.09, 0.085).ball(0.075, 0.755, 0.06, 0.065, M).ball(0, 0.66, 0.125, 0.06).ball(0, 0.78, -0.07, 0.1).ball(0.1, 0.77, -0.01, 0.07, M);
        spike(m, [0, 0.66, 0.13], [0, 0.54, 0.19], 0.045);
        m.k(6e-3);
        for (let i = 0; i < 16; i++) {
          const a = i * TAU5 / 16, b = a + TAU5 / 16;
          m.col(i % 2 ? RD3 : CR2).cap(S(a) * 0.198, 0.5, -0.01 + C(a) * 0.172, S(b) * 0.198, 0.515, -0.01 + C(b) * 0.172, 0.03);
        }
        m.on("sash").k(8e-3).col(RD3).ball(0.1, 0.5, 0.165, 0.04).cap(0.1, 0.5, 0.175, 0.15, 0.34, 0.2, 0.02, 0.034).cap(0.09, 0.5, 0.175, 0.07, 0.35, 0.2, 0.018, 0.03).k(0).col(GD2).cap(0.12, 0.325, 0.198, 0.185, 0.335, 0.195, 0.012).cap(0.04, 0.335, 0.2, 0.1, 0.33, 0.2, 0.012);
        m.on("head").k(0.035).col(W).ell(0, 0.95, 0.03, 0.168, 0.152, 0.155).ell(0, 0.895, 0.14, 0.078, 0.058, 0.066).k(0.02);
        spike(m, [0.12, 0.9, 0.06], [0.225, 0.845, 0.02], 0.055, M);
        spike(m, [0.12, 0.94, 0.03], [0.225, 0.92, -0.03], 0.05, M);
        spike(m, [0, 1.08, 0.06], [0.01, 1.16, 0.1], 0.04);
        spike(m, [0.03, 1.08, 0.04], [0.07, 1.14, 0.08], 0.034);
        m.on("earL").k(0.025).col(W).cap(0.068, 1.05, 0, 0.125, 1.28, -0.05, 0.05, 0.06, M).on("ear2L").cap(0.125, 1.28, -0.05, 0.16, 1.46, -0.03, 0.06, 0.046, M).k(0.018).col(LT2, 0.75).cap(0.162, 1.46, -0.03, 0.175, 1.56, 0.01, 0.044, 0.016, M).k(4e-3).col(GD2, 0.1).torus(0.153, 1.42, -0.034, 0.052, 0.013, { ...M, rot: [6, 0, -11] });
        m.on("armL").k(0.02).col(NV).cap(0.16, 0.72, 0.01, 0.27, 0.6, 0, 0.07, 0.078).col(W).cap(0.28, 0.59, 0.01, 0.3, 0.52, 0.06, 0.055, 0.05).cap(0.3, 0.52, 0.06, 0.215, 0.475, 0.13, 0.05, 0.052).k(4e-3).col(GD2, 0.08).torus(0.275, 0.59, 5e-3, 0.07, 0.015, { rot: [-14, 0, 36] });
        m.on("armR").k(0.02).col(NV).cap(-0.16, 0.72, 0.01, -0.275, 0.62, 0.06, 0.07, 0.078).col(W).cap(-0.28, 0.61, 0.07, -0.27, 0.6, 0.18, 0.055, 0.05).ball(-0.268, 0.62, 0.205, 0.06).k(4e-3).col(GD2, 0.08).torus(-0.278, 0.612, 0.085, 0.068, 0.015, { rot: [80, -14, 0] });
        m.on("kine").k(0).col(GD22).cap(-0.225, 0.4, 0.31, -0.405, 1.13, -0.02, 0.024, 0.026).col(GD2, 0.16).cyl(-0.41, 1.15, -0.03, 0.098, 0.19, 0.03, { rot: [0, 0, 90] }).col(GD22, 0.05);
        for (const x of [-0.13, 0, 0.13]) m.cyl(-0.41 + x, 1.15, -0.03, 0.104, x ? 0.014 : 0.024, 6e-3, { rot: [0, 0, 90] });
        m.col(RD3).cap(-0.232, 0.43, 0.297, -0.243, 0.475, 0.277, 0.034);
        m.col(GD2).ball(-0.22, 0.385, 0.318, 0.034);
        m.on("ring").k(0).col(LT2, 0.85).torus(0, 0.99, -0.22, 0.4, 0.032, { rot: [90, 0, 0] }).col(GD2, 0.3).torus(0, 0.99, -0.22, 0.335, 0.012, { rot: [90, 0, 0] }).cap(0, 0.74, -0.16, 0, 0.74, -0.22, 0.03);
        for (const q of [1, -1]) m.cap(q * 0.33, 0.99, -0.22, q * 0.4, 0.99, -0.22, 0.012).cap(q * 0.15, 0.74, -0.21, 0, 0.74, -0.21, 0.014).cap(q * 0.15, 0.74, -0.21, q * 0.22, 0.7, -0.215, 0.014);
        m.k(0.02).col(CR2, 0.1);
        for (const [x, y, w] of [[0.36, 0.8, 0.1], [-0.38, 0.86, 0.075]]) m.ell(x, y, -0.2, w, 0.032, 0.035).ell(x + 0.03, y + 0.035, -0.2, w * 0.6, 0.034, 0.035).ell(x - w * 0.9, y - 0.025, -0.2, w * 0.7, 0.026, 0.03);
        m.on("earL").col(PK).cap(0.082, 1.1, 0.055, 0.13, 1.3, 0.015, 0.02, 0.028, PM).cap(0.13, 1.3, 0.015, 0.155, 1.4, 0.025, 0.028, 0.016, PM);
        gaze(m, 0.072, 0.955, 0.163, 0.043, { iris: 16741508, g: 0.55, turn: 20, dk: 4854820 });
        m.on("head").k(4e-3).col(13482918).cap(0.035, 1.018, 0.165, 0.115, 1.03, 0.135, 0.012, 9e-3, M);
        m.on("head").col(GD2, 0.5).ball(0, 1.035, 0.18, 0.034, P).col(W).ball(0.012, 1.05, 0.182, 0.028, P).col(PK).ell(0, 0.918, 0.2, 0.02, 0.014, 0.03, P);
        cheek(m, 0.112, 0.895, 0.14, 0.024);
        smile(m, 0.88, 0.2, 0.022, 10246744);
        m.col(CR2).cap(0, 0.43, 0.2, 0, 0.5, 0.2, 0.02, P).col(GD2, 0.15).ball(0, 0.6, -0.17, 0.072, P).col(NV).ball(0.03, 0.62, -0.18, 0.062, P);
        lit(m);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.16 }), w = S(b.ph) * b.mv, br = S(t * 1.7), tw = mx2(0, S(t * 0.43) - 0.93) * 8;
        return {
          root: b.root,
          body: { r: [-b.c * 0.15 + b.p * 0.3, b.c * -0.35 + b.p * 0.3, w * 0.04], s: [1, 1 + br * 0.01, 1] },
          head: { r: [br * 0.02 - b.c * 0.1 + b.p * 0.05 + b.z * 0.3, S(t * 0.6) * 0.16 * (1 - b.mv) + b.c * 0.3 - b.p * 0.2, b.z * 0.2] },
          ...lids3(t, s, b, 4.6),
          earL: { r: [S(t * 1.7) * 0.04 - b.p * 0.4 + b.c * 0.1 + b.g * 0.4, 0, tw * 0.2] },
          earR: { r: [S(t * 1.7 + 0.7) * 0.04 - b.p * 0.4 + b.c * 0.1 + b.g * 0.4, 0, 0] },
          ear2L: { r: [S(t * 1.7 - 0.8) * 0.08 - b.p * 0.5, 0, -b.z * 0.4 - tw * 0.3] },
          ear2R: { r: [S(t * 1.7 - 0.3) * 0.08 - b.p * 0.5, 0, b.z * 0.6] },
          armL: { r: [-w * 0.3 - b.p * 0.3, 0, br * 0.02 + b.c * 0.2] },
          armR: { r: [br * 0.03 - b.c * 1 - b.p * 0.5, 0, -b.c * 0.25] },
          kine: { r: [-b.c * 0.3 + b.p * 2 + b.g * 0.3, 0, b.c * -0.2] },
          legL: { r: [w * 0.6, 0, 0] },
          legR: { r: [-w * 0.6, 0, 0] },
          ring: { r: [0, 0, S(t * 0.5) * 0.06 + b.c * 0.8], s: 1 + S(t * 2) * 0.012 + b.c * 0.16 + b.p * 0.1 },
          tail: { r: [0, S(t * 5) * 0.1, 0] },
          sash: { r: [br * 0.05 - b.p * 0.5 + A6(w) * 0.2, 0, S(t * 1.7 - 0.8) * 0.06] }
        };
      });
      FU3 = [[-0.31, 0.12, 14700604, 0.08], [-0.19, -0.2, 4165510, 0], [0.19, -0.2, 15905857, 0.04], [0.31, 0.12, 6971320, 0.1]];
      model("y_suzu2", { res: 104, h: 1.42, fly: 0.4, hit: 0.85, size: 1.2 }, (m) => {
        const GL = 13037812, GL2 = 3107252, CUT = 15137791, RD3 = 14700604, LT2 = 16771488, PA = 16774364, NV = 4017290, GD2 = 15905857, c = [0, 1.06, 0], R2 = 0.36, H = 0.335;
        m.bone("bell", [0, 1.36, 0]).boneLR("eye", [0.112, 1.06, 0.335], "bell").bone("knob", [0, 1.4, 0], "bell").bone("clap", [0, 0.93, 0], "bell").bone("glow", [0, 0.72, 0], "clap").bone("tan", [0, 0.62, 0], "clap");
        FU3.forEach(([x, z], i) => m.bone("q" + i, [x, 0.9, z], "bell").bone("p" + i, [x, 0.66, z], "q" + i));
        m.on("bell").k(0).col(GL2, 0.12).ell(...c, R2, H, R2).col(GL2).box(0, 0.6, 0, 0.6, 0.29, 0.6, 0, { sub: true }).k(0.012).col(CUT, 0.2).torus(0, 0.895, 0, 0.312, 0.028);
        m.k(0.01);
        for (let i = 0; i < 14; i++) {
          const a = (i + 0.5) * TAU5 / 14;
          m.col(i % 2 ? GD2 : CUT, 0.2).ball(S(a) * 0.325, 0.875, C(a) * 0.325, 0.034);
        }
        m.on("knob").k(0.012).col(GD2, 0.08).cyl(0, 1.392, 0, 0.1, 0.02, 0.01).col(RD3).ball(0, 1.43, 0, 0.05).k(6e-3);
        for (const q of [1, -1]) tube3(m, [[0, 1.46, 0, 0.019], [q * 0.07, 1.53, 0, 0.02], [q * 0.15, 1.51, 0, 0.02], [q * 0.13, 1.45, 0.02, 0.018], [q * 0.03, 1.45, 0.02, 0.016]]);
        m.torus(0, 1.53, 0, 0.045, 0.016, { rot: [90, 0, 0] }).cap(0.03, 1.44, 0.04, 0.1, 1.36, 0.13, 0.015, 0.013, M).k(0).col(GD2).ball(0.105, 1.35, 0.14, 0.024, M);
        m.on("clap").k(0).col(NV).cap(0, 1, 0, 0, 0.75, 0, 0.016);
        m.on("glow").col(LT2, 1).ball(0, 0.72, 0, 0.078).col(GD2, 0.2).torus(0, 0.72, 0, 0.08, 0.013);
        m.on("tan").col(NV).cap(0, 0.66, 0, 0, 0.55, 0, 0.014).col(PA, 0.05).box(0, 0.3, 0, 0.105, 0.25, 0.017, 0.01).col(RD3).box(0, 0.535, 0, 0.115, 0.022, 0.024, 8e-3).box(0, 0.06, 0, 0.115, 0.016, 0.022, 6e-3);
        m.k(4e-3).col(RD3).cap(0, 0.05, 0, -0.03, -0.02, 0.01, 0.014, 8e-3).cap(0, 0.05, 0, 0.03, -0.02, 0.01, 0.014, 8e-3);
        FU3.forEach(([x, z, co, up], i) => {
          m.on("q" + i).k(0).col(NV).cap(x, 0.9, z, x, 0.68 + up, z, 0.012).col(GD2, 0.22).ball(x, 0.66 + up, z, 0.05).col(9067036).box(x, 0.645 + up, z, 0.053, 7e-3, 0.053, 2e-3).on("p" + i).col(NV).cap(x, 0.62 + up, z, x, 0.52 + up, z, 0.011).col(co, 0.06).box(x, 0.4 + up, z, 0.05, 0.125, 0.014, 7e-3).col(PA).box(x, 0.52 + up, z, 0.055, 0.012, 0.018, 4e-3);
        });
        const on = (a, h) => {
          const k = Math.sqrt(1 - h * h);
          return [S(a) * R2 * k, c[1] + H * h, C(a) * R2 * k];
        };
        m.col(CUT, 0.35);
        for (let i = 0; i < 10; i++) for (const q of [1, -1]) for (let j = 0; j < 4; j++) {
          const f = (k) => on(i * TAU5 / 10 + q * k * 0.157, -0.42 + k * 0.27);
          m.cap(...f(j), ...f(j + 1), 0.014, P);
        }
        for (let i = 0; i < 10; i++) {
          const a = (i + 0.5) * TAU5 / 10, b = on(a, -0.16);
          m.ball(b[0], b[1], b[2], 0.026, P);
        }
        for (let i = 0; i < 10; i++) {
          const a = i * TAU5 / 10;
          m.col(CUT, 0.35).cap(...on(a, 0.7), ...on(a, 0.97), 0.016, 0.01, P);
        }
        m.on("glow").col(LT2, 1).ball(0, 0.72, 0, 0.084, P).col(GD2, 0.2).box(0, 0.72, 0, 0.1, 0.013, 0.1, 1e-3, P).col(NV).cap(0, 0.82, 0, 0, 0.86, 0, 0.02, P).on("bell");
        m.col(GL, 0.16).ell(0, 1.05, 0.3, 0.225, 0.135, 0.16, P).col(RD3).box(0, 0.915, 0, 0.5, 9e-3, 0.5, 0, P);
        gaze(m, 0.108, 1.07, 0.325, 0.064, { iris: 9074912, g: 0.5, turn: 18, dk: 2366774 });
        m.on("bell").k(4e-3).col(NV).cap(0.075, 1.158, 0.33, 0.155, 1.165, 0.295, 0.013, 9e-3, M);
        cheek(m, 0.175, 1, 0.27, 0.034);
        smile(m, 0.99, 0.35, 0.032);
        m.on("tan").col(4886480);
        for (let i = 0; i < 3; i++) {
          const y = 0.14 + i * 0.045;
          for (const x of [-0.066, 0, 0.066]) m.cap(x - 0.033, y, 0, x, y + 0.02, 0, 9e-3, P).cap(x, y + 0.02, 0, x + 0.033, y, 0, 9e-3, P);
        }
        m.col(GD2, 0.3).ball(0.03, 0.41, 0, 0.042, P).col(RD3).cap(-0.055, 0.47, 0, -0.055, 0.33, 0, 0.01, P);
        lit(m);
      }, (t, s) => {
        const b = base(t, s, { fly: 1, ba: 0.035, bf: 1.3 }), sw = (o) => S(t * 1.5 - o), rg = b.p * S(t * 36), r = {};
        FU3.forEach(([x], i) => {
          const k = Math.sign(x);
          r["q" + i] = { r: [sw(0.6 + i * 0.5) * 0.14 - b.c * 0.3 + rg * 0.2, b.c * t * 2, S(t * 1.1 - i) * 0.14 + k * (b.c * 0.7 + b.p * 0.5) + rg * 0.3] };
          r["p" + i] = { r: [sw(1.3 + i * 0.5) * 0.22, S(t * 0.9 + i) * 0.6, S(t * 1.1 - i - 0.8) * 0.2 + k * b.c * 0.3] };
        });
        return { root: b.root, bell: { r: [sw(0) * 0.05 + b.c * 0.15 - b.p * 0.25, S(t * 0.6) * 0.16, S(t * 1.1) * 0.06 + rg * 0.1 + b.z * 0.25], s: [1 + b.p * 0.06, 1, 1 + b.p * 0.06] }, ...lids3(t, s, b, 4.8), knob: { r: [0, 0, -S(t * 1.1 - 0.5) * 0.1] }, clap: { r: [-sw(0.3) * 0.1 - b.c * 0.3 + rg * 0.1, 0, -S(t * 1.1) * 0.14 - rg * 0.5] }, glow: { s: 1 + S(t * 3.3) * 0.05 + b.c * 0.4 + b.p * 0.7 }, tan: { r: [sw(0.9) * 0.14 + b.c * 0.3 - b.p * 0.5, S(t * 0.8) * 0.35, S(t * 1.1 - 0.8) * 0.14] }, ...r };
      });
      RY = (() => {
        const K2 = [[0.4, 0.42, -0.24, 0.026], [0.42, 0.22, -0.16, 0.052], [0.24, 0.1, -0.03, 0.083], [-0.02, 0.14, 0.06, 0.106], [-0.2, 0.32, 0.02, 0.12], [-0.12, 0.54, -0.07, 0.125], [0.09, 0.7, -0.1, 0.124], [0.13, 0.9, -0.04, 0.118], [0.02, 1.06, 0.04, 0.108]], L = [], n = 3;
        for (let i = 0; i < K2.length - 1; i++) for (let j = 0; j < n; j++) {
          const f = j / n, a = K2[mx2(0, i - 1)], b = K2[i], c = K2[i + 1], d = K2[Math.min(K2.length - 1, i + 2)];
          L.push(b.map((v, q) => 0.5 * (2 * v + (c[q] - a[q]) * f + (2 * a[q] - 5 * v + 4 * c[q] - d[q]) * f * f + (3 * v - a[q] - 3 * c[q] + d[q]) * f * f * f)));
        }
        L.push(K2[K2.length - 1]);
        return L;
      })();
      ryB = (i) => i < 3 ? "t2" : i < 7 ? "t1" : i < 12 ? "c1" : i < 16 ? "c2" : i < 20 ? "c3" : "c4";
      model("y_ryu2", { res: 104, h: 1.55, hit: 0.8, size: 1.25 }, (m) => {
        const BD = 2908842, DK3 = 2312838, SC = 4831672, PL2 = 15136496, BE = 16510155, F1 = 4175554, F2 = 8026332, CO = 16751224, LT2 = 16773288, WA = 10476786, WA2 = 15268351;
        m.bone("c1", [0.1, 0.1, 0]).bone("c2", RY[12].slice(0, 3), "c1").bone("c3", RY[16].slice(0, 3), "c2").bone("c4", RY[20].slice(0, 3), "c3").bone("head", [0, 1.12, 0.06], "c4").boneLR("eye", [0.082, 1.235, 0.19], "head").boneLR("wh", [0.075, 1.13, 0.3], "head").bone("t1", RY[6].slice(0, 3), "c1").bone("t2", RY[3].slice(0, 3), "t1").boneLR("arm", [0.13, 0.92, 0.05], "c4").bone("orb", [0.03, 0.8, 0.27], "c4").bone("fall", [0, 0.03, -0.24]).bone("foam", [0, 0.02, 0]);
        const v = RY.map((p, i) => {
          const a = RY[mx2(0, i - 1)], b = RY[Math.min(RY.length - 1, i + 1)], t = [0, 1, 2].map((q) => b[q] - a[q]), l = Math.hypot(...t), T4 = t.map((q) => q / l), g = i < 9 ? [0, -0.5, 0.5] : [0, 0, 1], e = g[0] * T4[0] + g[1] * T4[1] + g[2] * T4[2], n = g.map((q, k) => q - T4[k] * e), L = Math.hypot(...n);
          return n.map((q) => q / L);
        });
        m.k(0.02).col(BD);
        for (let i = 0; i < RY.length - 1; i++) {
          const a = RY[i], b = RY[i + 1];
          m.on(ryB(i)).cap(a[0], a[1], a[2], b[0], b[1], b[2], a[3], b[3]);
        }
        m.k(8e-3);
        for (let i = 4; i < RY.length - 1; i++) {
          const a = RY[i], n = v[i], w = RY[i + 1], T4 = [w[0] - a[0], w[1] - a[1], w[2] - a[2]], l = Math.hypot(...T4), Q = [(n[1] * T4[2] - n[2] * T4[1]) / l, (n[2] * T4[0] - n[0] * T4[2]) / l, (n[0] * T4[1] - n[1] * T4[0]) / l];
          m.on(ryB(i));
          for (const g of i % 2 ? [-1.75, 1.75] : [-2.3, 2.3, -1.25, 1.25]) {
            const pe = (i * 2 + Math.round(g * 2)) % 5 === 0, d = [0, 1, 2].map((q) => n[q] * C(g) + Q[q] * S(g));
            m.col(pe ? PL2 : SC, pe ? 0.12 : 0).ball(a[0] + d[0] * a[3] * 0.86, a[1] + d[1] * a[3] * 0.86, a[2] + d[2] * a[3] * 0.86, a[3] * 0.3);
          }
        }
        for (let i = 6; i < RY.length; i++) {
          const a = RY[i], n = v[i], h = 0.05 + mx2(0, i - 8) * 0.0125, B2 = [0, 1, 2].map((q) => a[q] - n[q] * a[3] * 0.7), E = [B2[0] - n[0] * (h + 0.06), B2[1] - n[1] * (h + 0.06) + h * 0.55, B2[2] - n[2] * (h + 0.06)];
          m.on(ryB(i)).k(0.012).col(i % 2 ? F1 : F2, 0.14);
          flat(m, B2, E, 0.046 + h * 0.12, 0.017, [1, 0, 0.15]);
        }
        m.on("t2").k(0.014);
        [[0.52, 0.62, -0.3], [0.42, 0.66, -0.36], [0.33, 0.6, -0.38], [0.56, 0.48, -0.3]].forEach((q, i) => {
          m.col(i % 2 ? F2 : F1, 0.14);
          flat(m, [0.4, 0.4, -0.235], q, 0.05, 0.016, [0.6, 0.1, 1]);
        });
        m.on("head").k(0.035).col(BD).ell(0, 1.2, 0.08, 0.138, 0.125, 0.135).ell(0, 1.14, 0.21, 0.088, 0.062, 0.1).k(0.015).ball(0.04, 1.17, 0.29, 0.03, M).k(0.02).col(BE).ell(0, 1.098, 0.18, 0.078, 0.04, 0.11);
        m.k(0.012).col(DK3).cap(0.045, 1.303, 0.175, 0.14, 1.32, 0.1, 0.015, 0.02, M);
        m.k(0.014);
        for (const [x, y, z, X, Y, Z, w, c] of [[0, 1.3, 0.03, 0, 1.45, -0.13, 0.05, F2], [0.05, 1.28, 0, 0.1, 1.41, -0.17, 0.046, F1], [0.09, 1.23, -0.01, 0.2, 1.32, -0.18, 0.046, F2], [0.1, 1.17, 0, 0.25, 1.19, -0.14, 0.045, F1], [0.09, 1.11, 0.02, 0.22, 1.06, -0.1, 0.04, F2]]) {
          m.col(c, 0.14);
          flat(m, [x, y, z], [X, Y, Z], w, 0.017, x ? [0.6, 0.8, 0.5] : [1, 0, 0], M);
        }
        m.k(0.01).col(CO);
        tube3(m, [[0.06, 1.3, 0.06, 0.03], [0.115, 1.42, 0.02, 0.025], [0.13, 1.51, 0.03, 0.02]], M);
        m.cap(0.115, 1.42, 0.02, 0.19, 1.47, -0.02, 0.021, 0.017, M).k(0).col(LT2, 1).ball(0.132, 1.535, 0.032, 0.033, M).ball(0.205, 1.48, -0.028, 0.026, M);
        for (const [x, y] of [[0, 0.05], [0.05, 0]]) m.ell(0.132, 1.535, 0.032, 0.012 + x, 0.012 + y, 0.013, M);
        m.on("whL").k(4e-3).col(BE);
        tube3(m, [[0.075, 1.135, 0.28, 0.017], [0.17, 1.1, 0.34, 0.014], [0.25, 1.15, 0.33, 0.013], [0.31, 1.11, 0.28, 0.011]], M);
        m.k(0).col(LT2, 0.9).ball(0.315, 1.105, 0.277, 0.022, M);
        m.on("armL").k(0.02).col(BD).cap(0.12, 0.92, 0.05, 0.21, 0.82, 0.13, 0.042, 0.036, M).cap(0.21, 0.82, 0.13, 0.135, 0.775, 0.24, 0.036, 0.034, M).k(6e-3).col(F1, 0.1).ell(0.235, 0.845, 0.09, 0.02, 0.055, 0.035, { ...M, rot: [30, 0, -30] }).col(BE);
        for (const [x, y, z] of [[0.095, 0.84, 0.3], [0.08, 0.79, 0.325], [0.1, 0.74, 0.3]]) m.cap(0.135, 0.775, 0.24, x, y, z, 0.026, 0.015, M);
        m.on("orb").k(0).col(LT2, 0.8).ball(0.015, 0.79, 0.262, 0.088);
        m.on("c1").k(0.02).col(BD).cap(-0.25, 0.33, 0.08, -0.36, 0.25, 0.16, 0.05, 0.036).cap(0, 0.22, 0.15, 0.1, 0.17, 0.26, 0.046, 0.034).k(6e-3).col(BE);
        for (const q of [-0.035, 0, 0.035]) m.cap(-0.36, 0.25, 0.16, -0.4 + q, 0.215, 0.225, 0.024, 0.012).cap(0.1, 0.17, 0.26, 0.13 + q, 0.13, 0.32, 0.023, 0.012);
        m.on("fall").k(0.045);
        for (const [x, h, o] of [[-0.28, 0.46, 0], [-0.19, 0.66, 1], [-0.1, 0.84, 0], [0, 0.97, 1], [0.1, 0.8, 0], [0.19, 0.6, 1], [0.28, 0.42, 0]]) m.col(o ? 12905722 : 8177900, 0.28).cap(x, 0.03, -0.23, x * 0.92, h, -0.28, 0.062, 0.046);
        m.k(0.02).col(WA2, 0.35);
        for (const [x, y, q] of [[-0.26, 0.49, 0.05], [-0.17, 0.7, 0.055], [-0.09, 0.88, 0.055], [0, 1.02, 0.06], [0.1, 0.84, 0.055], [0.17, 0.63, 0.055], [0.26, 0.45, 0.05]]) m.ball(x, y, -0.28, q).ball(x * 1.12 + 0.02, y + 0.045, -0.26, q * 0.6);
        m.on("foam").k(0.03).col(WA2, 0.1).ell(0, 0.03, -0.02, 0.36, 0.04, 0.3);
        for (let i = 0; i < 11; i++) {
          const a = i * TAU5 / 11 + 0.2;
          m.ball(S(a) * (0.34 + i % 3 * 0.025), 0.035, -0.02 + C(a) * (0.29 + i % 2 * 0.03), 0.052 + i % 3 * 0.012);
        }
        m.k(0).col(WA, 0.3);
        for (const [x, y, z, r] of [[-0.38, 0.5, -0.02, 0.022], [0.32, 0.62, 0.1, 0.019], [-0.3, 0.74, 0.08, 0.016], [0.4, 0.24, 0.16, 0.024], [-0.42, 0.2, 0.16, 0.018]]) m.ball(x, y, z, r).cap(x, y, z, x * 0.98, y + r * 2.2, z, r * 0.75, 5e-3);
        m.col(BE);
        for (let i = 1; i < RY.length - 1; i++) {
          const a = RY[i], b = RY[i + 1], k = a[3] * 0.56, o = b[3] * 0.56;
          m.cap(a[0] + v[i][0] * k, a[1] + v[i][1] * k, a[2] + v[i][2] * k, b[0] + v[i + 1][0] * o, b[1] + v[i + 1][1] * o, b[2] + v[i + 1][2] * o, a[3] * 0.62, b[3] * 0.62, P);
        }
        m.col(16777215, 0.9).ball(-0.02, 0.835, 0.335, 0.024, P).col(16762976, 0.7).ell(0.02, 0.735, 0.3, 0.07, 0.03, 0.05, P);
        m.col(DK3).ball(0.035, 1.165, 0.318, 0.013, PM);
        smile(m, 1.1, 0.295, 0.04, 10246744);
        cheek(m, 0.12, 1.165, 0.15, 0.026, 16752544);
        gaze(m, 0.08, 1.226, 0.19, 0.056, { iris: 5887712, g: 0.55, turn: 24, dk: 2366774 });
        lit(m);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.16 }), w = (o) => S(t * 1.5 - o), W = { r: [w(0.5) * 0.1 - b.c * 0.5 + b.p * 0.6, 0, 0] };
        return {
          root: b.root,
          c1: { r: [b.c * -0.08 + b.p * 0.12, w(0) * 0.04, 0], s: [1 + b.c * 0.04, 1 - b.c * 0.06, 1 + b.c * 0.04] },
          c2: { r: [w(0.4) * 0.02 + b.p * 0.1, w(0.5) * 0.05, w(0.4) * 0.04 - b.z * 0.15] },
          c3: { r: [w(0.8) * 0.03 - b.c * 0.12 + b.p * 0.15, w(0.9) * 0.05, -w(0.8) * 0.05] },
          c4: { r: [w(1.2) * 0.03 - b.c * 0.15 + b.p * 0.2, w(1.3) * 0.06, w(1.2) * 0.04 + b.z * 0.2] },
          head: { r: [S(t * 1.1) * 0.04 + b.c * 0.25 - b.p * 0.35 + b.z * 0.3, S(t * 0.6) * 0.18 * (1 - b.c), -w(0.6) * 0.04] },
          ...lids3(t, s, b, 4.9),
          whL: { r: [w(0.3) * 0.14, w(0.8) * 0.16 + b.p * 0.5, w(1) * 0.1] },
          whR: { r: [w(0.6) * 0.14, -w(1.1) * 0.16 - b.p * 0.5, -w(1.3) * 0.1] },
          armL: W,
          armR: W,
          orb: { p: [0, S(t * 2) * 8e-3 + b.c * 0.05, b.p * 0.2 + b.c * 0.02], r: [b.p * 0.4, t * 0.6, 0], s: 1 + S(t * 3) * 0.03 + b.c * 0.4 + b.p * 0.3 },
          t1: { r: [0, w(0.8) * 0.1, w(0.6) * 0.05] },
          t2: { r: [w(1.5) * 0.14, w(1.6) * 0.2, w(1.4) * 0.16 - b.p * 0.5] },
          fall: { s: [1 + w(2) * 0.02, 1 + S(t * 5) * 0.025 + b.c * 0.22 + b.p * 0.15 - b.d * 0.7, 1] },
          foam: { s: [1 + S(t * 4) * 0.02 + b.p * 0.12, 1 + S(t * 5 + 1) * 0.12 + b.c * 0.6, 1 + S(t * 4 + 1) * 0.02 + b.p * 0.12] }
        };
      });
      model("y_aka2", { res: 104, h: 1.45, hit: 0.65, size: 1.3 }, (m) => {
        const YL = 16769946, YL2 = 16774870, OR2 = 16091708, VI = 6967992, MG = 15096454, OG = 16751178, GD2 = 16767072, RD3 = 14172975, O = [0, 0.64, -0.17];
        m.bone("body", [0, 0.34, 0]).bone("head", [0, 0.76, 0.06], "body").boneLR("eye", [0.066, 0.88, 0.165], "head").bone("crest", [0, 0.97, 0.04], "head").boneLR("w1", [0.15, 0.62, 0.02], "body").boneLR("w2", [0.46, 0.77, 0.02], "w1").bone("sun", O, "body").bone("fc", O, "sun").boneLR("fa", O, "sun").boneLR("fb", O, "sun").boneLR("leg", [0.085, 0.28, 0.01]);
        m.on("legL").k(0.03).col(YL, 0.1).ell(0.09, 0.28, 0.01, 0.085, 0.1, 0.095, M).k(0.01).col(OR2).cap(0.09, 0.2, 0.01, 0.095, 0.05, 0.02, 0.03, 0.028, M);
        for (const x of [-0.055, 0, 0.055]) m.cap(0.095, 0.045, 0.03, 0.1 + x * 1.2, 0.03, 0.125 - A6(x) * 0.4, 0.028, 0.02, M).k(0).col(8013366).cap(0.1 + x * 1.2, 0.032, 0.122 - A6(x) * 0.4, 0.1 + x * 1.35, 0.014, 0.165 - A6(x) * 0.4, 0.017, 7e-3, M).k(0.01).col(OR2);
        m.cap(0.095, 0.045, 0, 0.095, 0.025, -0.07, 0.026, 0.014, M);
        m.on("body").k(0.05).col(YL, 0.1).ell(0, 0.47, 0, 0.19, 0.2, 0.17).ell(0, 0.62, 0.02, 0.165, 0.15, 0.15).cap(0, 0.68, 0.03, 0, 0.8, 0.06, 0.12, 0.1).k(0.02).col(YL2, 0.14);
        for (const [y, n, z, r] of [[0.42, 4, 0.155, 0.05], [0.5, 5, 0.165, 0.052], [0.58, 4, 0.162, 0.052], [0.655, 3, 0.155, 0.05]]) for (let i = 0; i < n; i++) {
          const x = (i - (n - 1) / 2) * 0.075;
          m.ell(x, y, z - x * x * 1.8, r * 0.8, r, 0.034);
        }
        m.k(6e-3).col(GD2, 0.25).torus(0, 0.725, 0.045, 0.128, 0.021, { rot: [16, 0, 0] }).k(0).col(RD3, 0.5).ball(0, 0.675, 0.175, 0.036);
        m.on("head").k(0.03).col(YL, 0.1).ell(0, 0.875, 0.065, 0.138, 0.13, 0.13).k(0.01).col(OR2).cap(0, 0.855, 0.18, 0, 0.84, 0.25, 0.044, 0.03).cap(0, 0.84, 0.25, 0, 0.79, 0.275, 0.03, 8e-3).col(14247980).cap(0, 0.815, 0.17, 0, 0.8, 0.225, 0.03, 0.014).k(0.01).col(MG).cap(0.03, 0.945, 0.175, 0.13, 0.985, 0.11, 0.017, 0.013, M);
        spike(m, [0.125, 0.985, 0.11], [0.19, 1.03, 0.03], 0.026, M);
        m.on("crest").k(0.016).col(MG, 0.15);
        flat(m, [0, 0.97, 0.06], [0, 1.2, -0.04], 0.034, 0.02, [1, 0, 0]);
        m.col(OG, 0.3);
        flat(m, [0.03, 0.97, 0.05], [0.09, 1.14, -0.06], 0.032, 0.019, [1, 0, 0.3], M);
        m.col(GD2, 0.4);
        flat(m, [0.05, 0.95, 0.03], [0.155, 1.05, -0.08], 0.03, 0.018, [1, 0, 0.5], M).k(0).ball(0, 1.215, -0.045, 0.026);
        for (let i = -4; i <= 4; i++) {
          const a = i * 0.33, b = i === 0 ? "fc" : A6(i) < 3 ? i > 0 ? "faL" : "faR" : i > 0 ? "fbL" : "fbR", z = O[2] - (i % 2 ? 0.03 : 0), f = (r) => [O[0] + S(a) * r, O[1] + C(a) * r, z - r * 0.06], l = i % 2 ? 0.64 : 0.73, up = [0, 0.06, 1];
          m.on(b).k(0.02).col(VI, 0.05);
          flat(m, f(0.04), f(0.32), 0.055, 0.02, up);
          m.col(10770612, 0.12);
          flat(m, f(0.24), f(0.42), 0.068, 0.02, up);
          m.col(MG, 0.25);
          flat(m, f(0.35), f(0.54), 0.078, 0.02, up);
          m.col(OG, 0.45);
          flat(m, f(0.47), f(l - 0.02), 0.084, 0.02, up);
          m.col(GD2, 0.75);
          flat(m, f(l - 0.13), f(l + 0.045), 0.064, 0.021, up);
          m.k(0).col(RD3, 0.4).ball(...f(l - 0.055).map((q, j) => j === 2 ? q + 0.012 : q), 0.025);
        }
        m.on("sun").k(0).col(GD2, 0.7).torus(O[0], O[1], O[2] - 0.015, 0.43, 0.017, { rot: [93, 0, 0] });
        m.on("w1L").k(0.03).col(YL, 0.1).cap(0.13, 0.62, 0.02, 0.46, 0.77, 0.02, 0.07, 0.055, M).on("w2L").cap(0.46, 0.77, 0.02, 0.72, 0.73, 0.06, 0.055, 0.03, M).k(6e-3).col(GD2, 0.25).ball(0.46, 0.79, 0.05, 0.036, M);
        const fw = (b, x, y, z, X, Y, Z, w) => {
          const L = (k) => [x + (X - x) * k, y + (Y - y) * k, z + (Z - z) * k], u = [0.12, 0, 1];
          m.on(b).k(0.014).col(YL2, 0.14);
          flat(m, L(-0.06), L(0.5), w, 0.02, u, M);
          m.col(OG, 0.22);
          flat(m, L(0.36), L(0.8), w * 0.98, 0.019, u, M);
          m.col(MG, 0.2);
          flat(m, L(0.66), L(1.04), w * 0.8, 0.018, u, M);
        };
        fw("w1L", 0.2, 0.62, 0.03, 0.27, 0.37, 0.05, 0.056);
        fw("w1L", 0.3, 0.67, 0.03, 0.39, 0.37, 0.05, 0.058);
        fw("w1L", 0.4, 0.72, 0.035, 0.52, 0.39, 0.05, 0.058);
        fw("w2L", 0.5, 0.74, 0.04, 0.65, 0.42, 0.06, 0.056);
        fw("w2L", 0.58, 0.74, 0.05, 0.78, 0.48, 0.07, 0.054);
        fw("w2L", 0.65, 0.735, 0.055, 0.88, 0.57, 0.085, 0.05);
        fw("w2L", 0.7, 0.735, 0.06, 0.94, 0.69, 0.1, 0.044);
        m.k(0.012).col(OG, 0.1);
        for (const [x, y] of [[0.2, 0.64], [0.29, 0.69], [0.38, 0.735]]) m.on("w1L").ell(x, y - 0.045, 0.065, 0.044, 0.05, 0.02, M);
        for (const [x, y] of [[0.53, 0.76], [0.62, 0.745]]) m.on("w2L").ell(x, y - 0.04, 0.085, 0.042, 0.045, 0.02, M);
        gaze(m, 0.066, 0.89, 0.16, 0.051, { iris: 16751164, g: 0.6, turn: 22, dk: 2890812 });
        cheek(m.on("head"), 0.115, 0.84, 0.14, 0.024, 16752528);
        lit(m);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.18 }), w = S(t * 1.7), wk = S(b.ph) * b.mv, f = w * 0.07 + b.c * 0.55 - b.p * 0.75 - b.g * 0.5 + S(t * 9) * 0.16 * b.c, op = b.c * 0.12 - b.d * 0.25 - b.z * 0.06, F = (k, o) => ({ r: [S(t * 1.5 - o) * 0.035, 0, -k * (S(t * 1.2 - o) * 0.02 + op)], s: 1 + b.c * 0.1 + S(t * 2.2 - o) * 0.012 });
        return {
          root: b.root,
          body: { r: [-b.c * 0.2 + b.p * 0.4, 0, wk * 0.05], s: [1, 1 + w * 0.01, 1] },
          head: { r: [S(t * 1.2) * 0.04 + b.c * 0.05 - b.p * 0.35 + b.z * 0.3 + mx2(0, S(t * 0.53) - 0.9) * 1.5, S(t * 0.55) * 0.25 * (1 - b.c), S(t * 0.9) * 0.05] },
          ...lids3(t, s, b, 4.4),
          crest: { r: [S(t * 2.1) * 0.07 - b.p * 0.5 + b.c * 0.25, 0, 0] },
          w1L: { r: [0, -b.p * 0.5, f] },
          w1R: { r: [0, b.p * 0.5, -f] },
          w2L: { r: [0, -b.p * 0.4, S(t * 1.7 - 0.7) * 0.08 + b.c * 0.3 - b.p * 0.3 - b.g * 0.5] },
          w2R: { r: [0, b.p * 0.4, -S(t * 1.7 - 0.7) * 0.08 - b.c * 0.3 + b.p * 0.3 + b.g * 0.5] },
          sun: { r: [S(t * 1.1) * 0.02 - b.p * 0.15, 0, 0], s: 1 + b.c * 0.12 + b.p * 0.1 - b.d * 0.3 },
          fc: F(0, 0),
          faL: F(1, 0.3),
          faR: F(-1, 0.3),
          fbL: F(1.6, 0.7),
          fbR: F(-1.6, 0.7),
          legL: { r: [wk * 0.6, 0, 0] },
          legR: { r: [-wk * 0.6, 0, 0] }
        };
      });
      ookamiMove = quadAnim({ leg: 0.8 });
      model("y_okami1", { res: 100, h: 0.86, hit: 0.35 }, (m) => {
        const c1 = 4873084, c2 = 11452112, c3 = 7835818, c4 = 9415098, c5 = 11849946, nk = 1775654, inn = 13015718, cw = 2762808, GD2 = 16766570;
        m.bone("body", [0, 0.26, 0]).bone("head", [0, 0.43, 0.13], "body").boneLR("eye", [0.07, 0.55, 0.275], "head").boneLR("ear", [0.095, 0.64, 0.1], "head").bone("tail", [0, 0.3, -0.18], "body").bone("tail2", [0, 0.42, -0.33], "tail").bone("tail3", [0.02, 0.6, -0.36], "tail2");
        legs4(m, { x: 0.09, y: 0.22, zf: 0.1, zb: -0.13 });
        m.on("body").k(0.05).col(c1).ell(0, 0.27, -0.03, 0.125, 0.118, 0.185).ell(0, 0.29, 0.09, 0.12, 0.13, 0.11).cap(0, 0.33, 0.1, 0, 0.44, 0.15, 0.1, 0.09).k(0.025).col(c2).ell(0, 0.3, 0.175, 0.085, 0.1, 0.05);
        spike(m, [0, 0.27, 0.18], [0, 0.17, 0.24], 0.05);
        spike(m, [0.05, 0.3, 0.17], [0.085, 0.21, 0.22], 0.042, M);
        spike(m, [0.075, 0.37, 0.13], [0.15, 0.3, 0.14], 0.045, M);
        m.col(c3);
        spike(m, [0, 0.42, 0.03], [0, 0.47, -0.09], 0.05);
        spike(m, [0.045, 0.38, -0.02], [0.07, 0.42, -0.13], 0.045, M);
        m.on("flL").k(0.03).col(c1).cap(0.085, 0.24, 0.1, 0.09, 0.1, 0.11, 0.054, 0.045, M).k(0.015).col(c2).cap(0.09, 0.1, 0.11, 0.09, 0.045, 0.12, 0.046, 0.046, M).ell(0.09, 0.035, 0.145, 0.05, 0.036, 0.062, M).k(4e-3).col(cw);
        for (const x of [-0.026, 0, 0.026]) m.cap(0.09 + x, 0.026, 0.19, 0.09 + x * 1.1, 0.016, 0.212, 0.012, 6e-3, M);
        m.on("blL").k(0.03).col(c1).ell(0.095, 0.2, -0.13, 0.062, 0.085, 0.08, M).cap(0.1, 0.16, -0.16, 0.1, 0.07, -0.16, 0.044, 0.036, M).k(0.015).col(c2).cap(0.1, 0.07, -0.16, 0.1, 0.04, -0.15, 0.042, 0.042, M).ell(0.1, 0.035, -0.125, 0.048, 0.034, 0.06, M);
        m.on("head").k(0.03).col(c1).ell(0, 0.55, 0.15, 0.16, 0.14, 0.14).k(0.025).col(c2).ell(0, 0.492, 0.265, 0.07, 0.05, 0.075).k(0.02);
        spike(m, [0.11, 0.5, 0.17], [0.225, 0.455, 0.11], 0.055, M);
        m.col(c3);
        spike(m, [0.125, 0.54, 0.13], [0.225, 0.53, 0.06], 0.045, M);
        spike(m, [0, 0.67, 0.19], [0.02, 0.755, 0.22], 0.036);
        spike(m, [0.035, 0.67, 0.17], [0.085, 0.74, 0.18], 0.03);
        spike(m, [-0.03, 0.67, 0.17], [-0.055, 0.73, 0.19], 0.028);
        m.k(0).col(nk).ell(0, 0.523, 0.335, 0.023, 0.017, 0.016);
        m.on("earL").k(0.02).col(c1).cone(0.138, 0.742, 0.09, 0.092, 0.02, 0.118, 0.014, { sc: [1, 1, 0.55], rot: [-6, 0, -20], mir: true });
        m.on("tail").k(0.045).col(c1);
        tube3(m, [[0, 0.3, -0.17, 0.062], [0, 0.34, -0.27, 0.085], [0, 0.43, -0.34, 0.1]]);
        m.on("tail2").col(c3);
        tube3(m, [[0, 0.43, -0.34, 0.1], [0.01, 0.54, -0.38, 0.098], [0.03, 0.64, -0.37, 0.075]]);
        m.on("tail3").col(c4, 0.06);
        tube3(m, [[0.03, 0.64, -0.37, 0.075], [0.045, 0.74, -0.32, 0.05], [0.02, 0.82, -0.27, 0.028], [-0.03, 0.84, -0.24, 8e-3]]);
        m.k(0.045).on("tail").col(c3);
        spike(m, [0.05, 0.33, -0.28], [0.13, 0.45, -0.42], 0.055);
        spike(m, [-0.05, 0.33, -0.27], [-0.14, 0.44, -0.38], 0.055);
        spike(m, [0, 0.33, -0.33], [0.02, 0.43, -0.5], 0.055);
        m.on("tail2").col(c4, 0.05);
        spike(m, [0.06, 0.5, -0.4], [0.16, 0.66, -0.44], 0.055);
        spike(m, [-0.05, 0.5, -0.39], [-0.16, 0.66, -0.41], 0.055);
        spike(m, [0, 0.5, -0.44], [-0.01, 0.66, -0.52], 0.05);
        m.on("tail3").col(c5, 0.1);
        spike(m, [-0.01, 0.67, -0.38], [-0.09, 0.83, -0.35], 0.045);
        spike(m, [0.07, 0.68, -0.37], [0.14, 0.82, -0.35], 0.04);
        m.k(0).ball(-0.09, 0.86, -0.24, 0.018).ball(0.1, 0.86, -0.3, 0.014).ball(-0.17, 0.66, -0.44, 0.015);
        m.on("earL").col(inn).cone(0.138, 0.728, 0.135, 0.056, 8e-3, 0.092, 4e-3, { paint: true, sc: [1, 1, 0.9], rot: [-6, 0, -20], mir: true });
        m.on("head").col(c2).ell(0.058, 0.642, 0.265, 0.032, 0.017, 0.05, { ...PM, rot: [0, 0, 14] }).ell(0, 0.46, 0.24, 0.1, 0.035, 0.1, P);
        gaze(m, 0.072, 0.555, 0.268, 0.05, { iris: GD2, g: 1, turn: 22, dk: 1512479 });
        cheek(m.on("head"), 0.125, 0.493, 0.22, 0.022, 13208220);
        smile(m, 0.474, 0.33, 0.022, 4860472);
        m.on("body").col(GD2, 0.5).ball(0, 0.338, 0.222, 0.03, P).col(c2).ball(0.011, 0.349, 0.226, 0.025, P);
        lit(m);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.18 }), r = ookamiMove(t, s), w = (o) => S(t * 1.7 - o), tw = t % 5.1 < 0.3 ? S(t % 5.1 * 21) * 0.25 : 0;
        return {
          ...r,
          body: { ...r.body, r: [-b.c * 0.12 + b.p * 0.12, 0, 0] },
          head: { r: [b.br * 0.02 - b.c * 0.55 + b.p * 0.15 + b.z * 0.3 + b.g * 0.2, S(t * 0.6) * 0.2 * (1 - b.mv), S(t * 0.9) * 0.08 * (1 - b.mv) + b.z * 0.15] },
          ...lids3(t, s, b, 4.1),
          earL: { r: [-b.c * 0.3 - b.p * 0.5 - b.u * 0.5, 0, S(t * 3.1) * 0.03 + tw] },
          earR: { r: [-b.c * 0.3 - b.p * 0.5 - b.u * 0.5, 0, -S(t * 2.7) * 0.03 - b.g * 0.4] },
          tail: { r: [w(0) * 0.06 - b.p * 0.3, w(0.2) * 0.22, 0], s: 1 + b.c * 0.1 },
          tail2: { r: [w(0.7) * 0.1, w(0.9) * 0.22, w(0.7) * 0.06], s: 1 + b.c * 0.12 },
          tail3: { r: [w(1.4) * 0.15 - b.p * 0.3, w(1.6) * 0.3, w(1.5) * 0.14], s: 1 + b.c * 0.3 + w(1.2) * 0.04 }
        };
      });
      tome = (m, x, y, z, w, h, d, c, o = {}) => {
        const ry = (o.ry || 0) * Math.PI / 180, g = (X, Z) => [x + C(ry) * X + S(ry) * Z, z - S(ry) * X + C(ry) * Z], R2 = o.ry ? { rot: [0, o.ry, 0] } : {}, bx = (X, Y, Z, a, b, e, rd) => {
          const q = g(X, Z);
          m.box(q[0], y + Y, q[1], a, b, e, rd, R2);
        };
        m.k(0).col(16050380);
        bx(0, 0, -4e-3, w - 0.014, h - 6e-3, d - 0.012, 4e-3);
        m.col(c);
        bx(0, h - 9e-3, 0, w, 0.011, d, 5e-3);
        bx(0, -h + 9e-3, 0, w, 0.011, d, 5e-3);
        bx(0, 0, d - 8e-3, w, h, 0.014, 0.01);
        m.col(15251020, 0.1);
        for (const X of [-0.68, 0.68]) bx(X * w, 0, d - 6e-3, 9e-3, h + 3e-3, 0.016, 4e-3);
        if (o.mk) bx(0, 0, d + 1e-3, 0.03, h * 0.45, 9e-3, 4e-3);
      };
      model("y_fukuro1", { res: 104, h: 0.8, hit: 0.4 }, (m) => {
        const br = 10120014, br2 = 8016192, dk = 5585460, cr = 15917760, cr2 = 16774106, gold = 15251020, RD3 = 10103868, NV = 3494014, GR2 = 4160094, PU = 6965898;
        m.bone("pile", [0, 0.02, 0]).bone("bird", [0, 0.22, 0]).bone("head", [0, 0.38, 0.02], "bird").boneLR("eye", [0.078, 0.47, 0.185], "head").boneLR("wing", [0.15, 0.33, 0.07], "bird").bone("book", [0, 0.62, -0.02], "head").boneLR("leaf", [0, 0.65, -0.02], "book").bone("mark", [0.1, 0.1, 0.21], "pile");
        m.on("pile");
        tome(m, 0, 0.048, 0, 0.3, 0.046, 0.2, RD3, { mk: 1 });
        tome(m, 0.015, 0.134, -5e-3, 0.262, 0.038, 0.18, NV, { ry: 6 });
        tome(m, 0.245, 0.21, -5e-3, 0.105, 0.042, 0.15, GR2, { ry: -10, mk: 1 });
        tome(m, 0.25, 0.287, -0.01, 0.098, 0.035, 0.14, PU, { ry: 8 });
        tome(m, 0.245, 0.356, -0.01, 0.092, 0.033, 0.13, GR2, { ry: -5, mk: 1 });
        tome(m, -0.25, 0.212, -5e-3, 0.1, 0.043, 0.145, PU, { ry: 9, mk: 1 });
        tome(m, -0.245, 0.288, -0.01, 0.096, 0.034, 0.14, NV, { ry: -7 });
        m.on("mark").k(4e-3).col(14699066).cap(0.12, 0.085, 0.2, 0.135, 0.03, 0.232, 0.013, 0.011).cap(0.135, 0.03, 0.232, 0.155, 0.012, 0.24, 0.011, 0.016);
        m.on("bird").k(0.045).col(br).ell(0, 0.29, 0, 0.17, 0.14, 0.15);
        m.k(0.03).col(cr);
        for (let i = 0; i < 7; i++) {
          const a = (i - 3) * 0.42;
          m.ball(S(a) * 0.12, 0.27 + i % 2 * 0.03, C(a) * 0.115 + 0.02, 0.05);
        }
        m.on("head").k(0.04).col(br).ell(0, 0.47, 0.02, 0.19, 0.165, 0.16).k(0.028);
        for (const [a, y, l] of [[1.25, 0.42, 0.06], [1.7, 0.5, 0.06], [2.2, 0.43, 0.055], [2.8, 0.5, 0.05], [1.45, 0.57, 0.05]]) for (const q of [1, -1]) m.cap(q * S(a) * 0.15, y, 0.02 + C(a) * 0.125, q * S(a) * (0.17 + l), y - 0.02, 0.02 + C(a) * (0.14 + l), 0.05, 0.014);
        m.k(0.015).col(cr2).ell(0.08, 0.468, 0.135, 0.092, 0.096, 0.05, M).k(0.012).col(cr);
        spike(m, [0.04, 0.572, 0.16], [0.185, 0.618, 0.13], 0.034, M);
        spike(m, [0.07, 0.556, 0.15], [0.215, 0.57, 0.1], 0.03, M);
        m.k(6e-3).col(14718524).cap(0, 0.452, 0.19, 0, 0.415, 0.222, 0.026, 8e-3);
        m.on("wingL").k(0.02).col(br2).ell(0.165, 0.29, 0.085, 0.048, 0.085, 0.06, { ...M, rot: [-20, 0, 24] }).k(0.01).col(dk);
        for (const x of [-0.03, 0, 0.03]) m.cap(0.165 + x, 0.25, 0.12, 0.16 + x * 1.2, 0.195, 0.155, 0.022, 0.014, M);
        m.on("head").k(0.03).col(br).cap(0, 0.6, -0.02, 0, 0.69, -0.025, 0.07, 0.022);
        for (const q of [1, -1]) {
          const b = q > 0 ? "leafL" : "leafR", R2 = (t) => ({ rot: [0, 0, q * t] });
          m.on(b).k(0).col(RD3).box(q * 0.115, 0.698, -0.025, 0.125, 0.012, 0.105, 5e-3, R2(-21)).col(cr2).box(q * 0.11, 0.681, -0.025, 0.112, 0.011, 0.096, 4e-3, R2(-21)).col(gold, 0.1);
          for (const z of [-0.112, 0.062]) m.box(q * 0.205, 0.667, z, 0.024, 0.0145, 0.022, 4e-3, R2(-21));
        }
        m.on("book").col(RD3).cap(0, 0.742, -0.128, 0, 0.742, 0.078, 0.017).col(14699066).cap(0.012, 0.74, 0.075, 0.03, 0.695, 0.12, 0.01, 9e-3).cap(0.03, 0.695, 0.12, 0.022, 0.658, 0.135, 9e-3, 0.012);
        m.on("leafL").col(gold, 0.25).ball(0.115, 0.715, -0.02, 0.046, P).col(RD3).ball(0.135, 0.715, -5e-3, 0.038, P);
        m.on("bird").col(br);
        for (const [x, y] of [[-0.05, 0.285], [0.05, 0.285], [0, 0.255], [-0.09, 0.245], [0.09, 0.245]]) m.cone(x, y, 0.17, 2e-3, 0.017, 0.018, 1e-3, { paint: true, sc: [1, 1, 3] });
        m.on("head").col(gold, 0.15).torus(0.08, 0.468, 0.185, 0.078, 0.011, { ...PM, rot: [90, 0, 0] });
        cheek(m, 0.145, 0.415, 0.13, 0.022, 15770764);
        gaze(m, 0.078, 0.47, 0.18, 0.054, { iris: 16758318, g: 0.8, turn: 14, dk: 1970712 });
        lit(m);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.08 }), pk = mx2(0, S(t * 0.5)), w = S(b.ph) * b.mv, cl4 = S(t * 1.6), tl = t * 0.6 % 6 < 0.8 ? S(t * 0.6 % 6 / 0.8 * Math.PI) * 0.35 : 0;
        return {
          root: b.root,
          pile: { r: [0, 0, w * 0.05 + b.z * 0.06] },
          bird: { p: [w * 0.01, cl4 * 6e-3 - b.g * 0.07 + b.c * 0.02 + b.p * 0.06, b.p * 0.05], r: [b.p * 0.15, 0, w * 0.08] },
          head: { p: [0, pk * 8e-3, 0], r: [b.p * 0.1 - b.c * 0.1 + b.z * 0.25 + b.g * 0.15, S(t * 0.7) * 0.22 * (1 - b.c), tl + b.z * 0.2] },
          ...lids3(t, s, b, 3.6),
          wingL: { r: [-b.p * 0.7, 0, cl4 * 0.03 + b.c * 0.5 + b.p * 0.5] },
          wingR: { r: [-b.p * 0.7, 0, -cl4 * 0.03 - b.c * 0.5 - b.p * 0.5] },
          book: { p: [0, b.c * 0.05 + b.p * 0.05, 0], r: [-S(t * 0.7) * 0.04, 0, S(t * 1.6 - 0.5) * 0.03] },
          leafL: { r: [0, 0, S(t * 1.6) * 0.03 + b.c * (0.4 + S(t * 14) * 0.12) + b.p * 0.3] },
          leafR: { r: [0, 0, -S(t * 1.6) * 0.03 - b.c * (0.4 + S(t * 14) * 0.12) - b.p * 0.3] },
          mark: { r: [S(t * 1.9) * 0.1, 0, S(t * 1.5) * 0.1] }
        };
      });
      model("y_neko2", { res: 104, h: 1.4, hit: 0.6, size: 1.3 }, (m) => {
        const BK = 3419456, BK2 = 4866136, VI = 8022192, RD3 = 14239791, GD2 = 15910986, GD22 = 12092972, PK = 14711434, CR2 = 16773334;
        m.bone("body", [0, 0.16, 0]).bone("head", [0, 0.72, 0.05], "body").boneLR("eye", [0.105, 0.9, 0.28], "head").boneLR("ear", [0.16, 1.07, 0.02], "head").bone("armR", [-0.2, 0.6, 0.08], "body").bone("paw", [-0.34, 0.78, 0.16], "armR").bone("armL", [0.19, 0.56, 0.08], "body").bone("koban", [0.12, 0.42, 0.29], "armL").bone("bell", [0, 0.66, 0.24], "body").boneLR("ta", [0.08, 0.16, -0.2], "body").boneLR("tb", [0.37, 0.3, -0.34], "ta").boneLR("tc", [0.45, 0.8, -0.32], "tb").boneLR("lamp", [0.575, 1, -0.28], "tc").boneLR("foot", [0.19, 0.06, 0.2]);
        m.on("body").k(0.06).col(BK).ell(0, 0.26, -0.01, 0.3, 0.25, 0.27).ell(0, 0.47, 0.01, 0.22, 0.24, 0.2).ell(0.2, 0.17, 0.08, 0.13, 0.15, 0.17, M);
        m.on("footL").k(0.03).ell(0.19, 0.06, 0.27, 0.09, 0.06, 0.115, M).k(0).col(PK).ball(0.19, 0.075, 0.375, 0.03, M).ball(0.147, 0.115, 0.358, 0.0145, M).ball(0.19, 0.128, 0.358, 0.0145, M).ball(0.233, 0.115, 0.358, 0.0145, M);
        m.on("body").k(0.01).col(RD3).ell(0, 0.47, 0.1, 0.165, 0.18, 0.15).k(4e-3).col(GD2, 0.12);
        for (let i = -4; i < 4; i++) {
          const f = (k) => {
            const a = k * 0.33;
            return [S(a) * 0.165, 0.46 - C(a) * 0.165, 0.19 - S(a) * S(a) * 0.06];
          };
          m.cap(...f(i), ...f(i + 1), 0.015);
        }
        m.k(8e-3).col(RD3).torus(0, 0.665, 0.035, 0.165, 0.035, { rot: [10, 0, 0] }).on("bell").k(0).col(GD2, 0.22).ball(0, 0.635, 0.235, 0.058).col(GD22).torus(0, 0.64, 0.235, 0.057, 9e-3, { rot: [6, 0, 0] }).cap(0, 0.625, 0.288, 0, 0.6, 0.283, 0.011);
        m.on("head").k(0.05).col(BK).ell(0, 0.89, 0.05, 0.265, 0.205, 0.215).ell(0.12, 0.83, 0.12, 0.12, 0.09, 0.11, M).k(0.02).col(BK2).ell(0.042, 0.815, 0.245, 0.058, 0.044, 0.045, M);
        m.k(0.025).col(BK);
        spike(m, [0.21, 0.86, 0.05], [0.36, 0.8, 0.02], 0.07, M);
        spike(m, [0.21, 0.92, 0.02], [0.35, 0.91, -0.03], 0.06, M);
        m.on("earL").k(0.025).col(BK).cone(0.175, 1.13, 0.02, 0.1, 0.014, 0.13, 0.012, { sc: [1, 1, 0.6], rot: [0, 0, -15], mir: true }).k(0.01).col(VI, 0.1);
        spike(m, [0.205, 1.22, 0.02], [0.235, 1.32, 0.01], 0.026, M);
        m.on("head").k(0).col(PK).ell(0, 0.848, 0.288, 0.022, 0.016, 0.016).col(CR2).cone(0.05, 0.765, 0.268, 3e-3, 0.014, 0.024, 2e-3, M);
        for (const [y, Y] of [[0.835, 0.87], [0.808, 0.795]]) m.cap(0.12, y, 0.235, 0.345, Y, 0.2, 0.0105, 7e-3, M);
        m.on("armR").k(0.035).col(BK).cap(-0.18, 0.58, 0.08, -0.33, 0.66, 0.14, 0.085, 0.076).cap(-0.33, 0.66, 0.14, -0.36, 0.8, 0.16, 0.076, 0.07).on("paw").cap(-0.36, 0.8, 0.16, -0.355, 0.98, 0.165, 0.072, 0.076).ell(-0.35, 1.05, 0.185, 0.092, 0.08, 0.085).k(0.014);
        for (const x of [-0.055, 0, 0.055]) m.ball(-0.35 + x, 1.105 - A6(x) * 0.3, 0.225, 0.038);
        m.k(0).col(PK).ell(-0.35, 1.035, 0.262, 0.036, 0.03, 0.02).ball(-0.402, 1.08, 0.254, 0.0165).ball(-0.35, 1.105, 0.262, 0.0165).ball(-0.298, 1.08, 0.254, 0.0165);
        m.k(6e-3).col(RD3).torus(-0.358, 0.89, 0.163, 0.078, 0.02).col(GD2, 0.15).ball(-0.358, 0.885, 0.245, 0.022);
        m.on("koban").k(0).col(GD2, 0.25).ell(0.1, 0.4, 0.3, 0.105, 0.16, 0.026, { rot: [-8, 8, -10] }).k(4e-3).col(GD22);
        for (const y of [-0.075, -0.025, 0.025, 0.075]) m.box(0.1 + y * 0.17, 0.4 + y, 0.325 - y * 0.14, 0.05, 6e-3, 8e-3, 2e-3, { rot: [-8, 8, -10] });
        m.on("armL").k(0.035).col(BK).cap(0.17, 0.56, 0.08, 0.28, 0.43, 0.2, 0.085, 0.072).cap(0.28, 0.43, 0.2, 0.2, 0.37, 0.31, 0.07, 0.064).k(0.012);
        for (const y of [-0.035, 0, 0.035]) m.ball(0.165, 0.37 + y, 0.335, 0.032);
        m.on("taL").k(0.03).col(BK);
        tube3(m, [[0.06, 0.17, -0.2, 0.085], [0.25, 0.15, -0.33, 0.078], [0.37, 0.3, -0.36, 0.07]], M);
        m.on("tbL");
        tube3(m, [[0.37, 0.3, -0.36, 0.07], [0.43, 0.52, -0.36, 0.063], [0.4, 0.72, -0.34, 0.056], [0.45, 0.9, -0.32, 0.05]], M);
        m.on("tcL").col(VI, 0.12);
        tube3(m, [[0.45, 0.9, -0.32, 0.05], [0.51, 1.02, -0.3, 0.042], [0.585, 1.03, -0.28, 0.032], [0.615, 0.97, -0.27, 0.014]], M);
        m.k(0.015);
        spike(m, [0.47, 0.97, -0.31], [0.43, 1.1, -0.32], 0.036, M);
        spike(m, [0.54, 1.03, -0.29], [0.56, 1.14, -0.3], 0.03, M);
        for (const q of [1, -1]) {
          m.on(q > 0 ? "lampL" : "lampR").k(0).col(4861740).cap(q * 0.59, 1, -0.28, q * 0.59, 0.9, -0.28, 0.012);
          lantern(m, q * 0.59, 0.79, -0.28, 1.5, q > 0 ? 16762992 : 16751210);
          m.col(RD3).cap(q * 0.59, 0.67, -0.28, q * 0.59, 0.6, -0.28, 0.016, 0.024);
        }
        m.on("earL").col(RD3).cone(0.178, 1.12, 0.075, 0.058, 6e-3, 0.092, 4e-3, { paint: true, rot: [0, 0, -15], mir: true });
        m.on("head").col(RD3, 0.15).cap(0.165, 0.965, 0.22, 0.225, 1, 0.16, 0.02, 0.011, PM).cap(0.175, 0.845, 0.21, 0.235, 0.85, 0.14, 0.016, 9e-3, PM);
        m.col(GD2, 0.4).ell(0, 1.015, 0.235, 0.017, 0.045, 0.05, P).ball(-0.042, 0.995, 0.235, 0.018, P).ball(0.042, 0.995, 0.235, 0.018, P);
        m.on("body").col(CR2).ball(0, 0.47, 0.25, 0.055, P).col(RD3).ball(0, 0.47, 0.27, 0.038, P).col(CR2).ball(0, 0.47, 0.27, 0.018, P);
        m.on("head").col(8004662).cap(-0.055, 0.778, 0.28, 0, 0.762, 0.285, 0.014, P).cap(0.055, 0.778, 0.28, 0, 0.762, 0.285, 0.014, P);
        gaze(m, 0.108, 0.905, 0.222, 0.068, { w: 16766042, wg: 0.35, turn: 14, dk: 1840160 });
        lit(m);
      }, (t, s) => {
        const b = base(t, s, { jump: 0.1 }), w = S(b.ph) * b.mv, br = S(t * 1.7), mk = mx2(0, S(t * 3.2)) * (t % 5 < 2.9 ? 1 : 0) * (1 - b.c) * (1 - b.p), T4 = (k, o) => ({ ["ta" + (k > 0 ? "L" : "R")]: { r: [S(t * 1.3 - o) * 0.05 - b.p * 0.15, S(t * 1.1 - o) * 0.1 * k, k * (b.c * 0.12)] }, ["tb" + (k > 0 ? "L" : "R")]: { r: [S(t * 1.3 - o - 0.7) * 0.07 + b.p * 0.3, 0, k * (S(t * 1.2 - o) * 0.09 - b.c * 0.2)] }, ["tc" + (k > 0 ? "L" : "R")]: { r: [b.p * 0.3, 0, S(t * 1.2 - o - 0.8) * 0.12] }, ["lamp" + (k > 0 ? "L" : "R")]: { r: [S(t * 1.6 - o) * 0.1 - b.p * 0.4, 0, S(t * 1.2 - o - 1.6) * 0.22 + b.z * 0.3], s: 1 + b.c * 0.25 + b.p * 0.15 } });
        return {
          root: b.root,
          body: { r: [-b.c * 0.08 + b.p * 0.14, 0, w * 0.06], s: [1 + br * 8e-3, 1 + br * 0.012, 1 + br * 8e-3] },
          head: { r: [br * 0.015 + b.c * 0.12 - b.p * 0.1 + b.z * 0.25 + b.g * 0.2, S(t * 0.6) * 0.14 * (1 - b.c), S(t * 1.6) * 0.06 + b.z * 0.2] },
          ...lids3(t, s, b, 4.5),
          earL: { r: [-b.p * 0.3 - b.g * 0.4, 0, t % 6 < 0.3 ? S(t * 24) * 0.12 : 0] },
          earR: { r: [-b.p * 0.3 - b.g * 0.4, 0, 0] },
          armR: { r: [-b.c * 0.4 - b.p * 0.5, 0, -b.c * 0.2 + b.p * 0.2] },
          paw: { r: [mk * 0.75 - b.c * 0.5 + b.p * 1.5, 0, 0] },
          armL: { r: [br * 0.02 - b.c * 0.3, 0, 0] },
          koban: { r: [0, b.c * S(t * 6) * 0.3, 0], s: 1 + b.c * 0.1 },
          bell: { r: [b.p * 0.3, 0, S(t * 1.7) * 0.08 + b.p * S(t * 30) * 0.3 + w * 0.2] },
          footL: { r: [-mx2(0, w) * 0.3, 0, 0], p: [0, mx2(0, w) * 0.03, 0] },
          footR: { r: [-mx2(0, -w) * 0.3, 0, 0], p: [0, mx2(0, -w) * 0.03, 0] },
          ...T4(1, 0),
          ...T4(-1, 0.9)
        };
      });
      konpei = (m, x, y, z, r, c, g = 0.8) => {
        m.k(r * 0.25).col(c, g).ball(x, y, z, r * 0.72);
        for (const [a, b, d] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [0.6, 0.6, 0.6], [-0.6, 0.6, 0.6], [0.6, -0.6, 0.6], [-0.6, -0.6, 0.6]]) m.ball(x + a * r * 0.72, y + b * r * 0.72, z + d * r * 0.72, r * 0.34);
      };
      model("y_hoshi", { res: 104, h: 1.05, fly: 0.4, hit: 0.5, size: 1.1 }, (m) => {
        const G1 = 16764774, G2 = 15902268, G3 = 16772784, W = 16776166, BL = 11066623, VI = 12166384, IK = 3811918;
        m.bone("body", [0, 0.34, 0]).bone("head", [0, 0.46, 0.06], "body").boneLR("eye", [0.08, 0.565, 0.215], "head").bone("mark", [0, 0.72, 0.16], "head").boneLR("ear", [0.12, 0.66, 0.05], "head").boneLR("ear2", [0.3, 0.62, 0], "ear").boneLR("arm", [0.1, 0.36, 0.1], "body").boneLR("fin", [0.06, 0.2, 0.03], "body").bone("c1", [0, 0.3, -0.1], "body").bone("c2", [0, 0.36, -0.34], "c1").bone("c3", [0.02, 0.68, -0.5], "c2").bone("orb", [0, 0.5, 0], "body");
        m.on("body").k(0.05).col(G1, 0.32).ell(0, 0.33, 0.01, 0.125, 0.14, 0.12).cap(0, 0.32, -0.03, 0, 0.27, -0.12, 0.11, 0.085).on("head").k(0.04).ell(0, 0.565, 0.07, 0.178, 0.152, 0.155);
        m.on("earL").k(0.03).col(G1, 0.32);
        tube3(m, [[0.1, 0.665, 0.05, 0.05], [0.2, 0.725, 0.03, 0.047], [0.3, 0.7, 0, 0.045]], M);
        m.on("ear2L").col(G3, 0.45);
        tube3(m, [[0.3, 0.7, 0, 0.045], [0.365, 0.6, -0.02, 0.042], [0.375, 0.49, -0.02, 0.024]], M);
        for (const q of [1, -1]) konpei(m.on(q > 0 ? "ear2L" : "ear2R"), q * 0.375, 0.445, -0.02, 0.04, W, 0.9);
        m.on("armL").k(0.025).col(G1, 0.34).cap(0.095, 0.38, 0.08, 0.07, 0.33, 0.15, 0.04, 0.032, M).on("finL").col(G2, 0.3);
        flat(m, [0.05, 0.22, 0.03], [0.12, 0.1, 0.06], 0.042, 0.022, [0.2, 0.3, 1], M);
        m.k(0.045).on("c1").col(G1, 0.4);
        tube3(m, [[0, 0.28, -0.1, 0.092], [0, 0.28, -0.22, 0.085], [0, 0.36, -0.34, 0.08]]);
        m.on("c2").col(G3, 0.55);
        tube3(m, [[0, 0.36, -0.34, 0.08], [0.01, 0.5, -0.44, 0.07], [0.02, 0.68, -0.5, 0.056]]);
        m.on("c3").col(W, 0.75);
        tube3(m, [[0.02, 0.68, -0.5, 0.056], [0.07, 0.82, -0.5, 0.045], [0.06, 0.96, -0.47, 0.031], [-0.02, 1.05, -0.44, 0.019], [-0.11, 1.06, -0.42, 7e-3]]);
        m.k(0.035).on("c2").col(BL, 0.55);
        tube3(m, [[0.03, 0.4, -0.36, 0.055], [0.15, 0.52, -0.43, 0.044], [0.23, 0.7, -0.46, 0.028], [0.24, 0.86, -0.44, 7e-3]]);
        m.col(VI, 0.55);
        tube3(m, [[-0.03, 0.4, -0.36, 0.055], [-0.16, 0.48, -0.42, 0.044], [-0.27, 0.62, -0.46, 0.028], [-0.31, 0.77, -0.45, 7e-3]]);
        for (const [b, x, y, z, r, c] of [["c3", 0.11, 0.95, -0.46, 0.032, G3], ["c3", -0.17, 0.93, -0.47, 0.026, W], ["c2", 0.34, 0.62, -0.43, 0.028, BL], ["c2", -0.38, 0.52, -0.42, 0.03, VI], ["c1", 0.2, 0.3, -0.32, 0.024, G3], ["c1", -0.19, 0.27, -0.3, 0.022, W]]) konpei(m.on(b), x, y, z, r, c);
        m.on("orb");
        konpei(m, 0.34, 0.3, 0.16, 0.026, G3);
        konpei(m, -0.33, 0.27, 0.12, 0.022, BL);
        konpei(m, -0.29, 0.84, 0.04, 0.024, W);
        m.on("mark").k(4e-3).col(W, 1).ell(0, 0.735, 0.16, 0.014, 0.058, 0.014, { rot: [-24, 0, 0] }).ell(0, 0.735, 0.16, 0.044, 0.014, 0.014).ball(0, 0.735, 0.16, 0.02);
        m.on("body").col(G3, 0.5).ell(0, 0.33, 0.1, 0.088, 0.1, 0.08, P).col(W, 1).ell(0, 0.325, 0.14, 0.017, 0.058, 0.06, P).ell(0, 0.325, 0.14, 0.058, 0.017, 0.06, P).ball(0, 0.325, 0.13, 0.03, P).col(G2, 0.3).ell(0, 0.47, 0, 0.16, 0.022, 0.15, P);
        m.on("head").col(G3, 0.45).ell(0, 0.555, 0.2, 0.14, 0.1, 0.1, P).col(W, 0.8).ell(-0.11, 0.67, 0.12, 0.024, 0.014, 0.04, { paint: true, rot: [0, 0, 30] });
        m.on("c1").col(W, 0.8);
        for (const [x, y, z] of [[0.05, 0.33, -0.2], [-0.05, 0.3, -0.16], [0.04, 0.52, -0.4], [-0.04, 0.6, -0.44], [0.12, 0.28, -0.02], [-0.12, 0.33, -0.03]]) m.ball(x, y, z, 0.016, P);
        gaze(m, 0.08, 0.549, 0.207, 0.058, { iris: 16761418, g: 0.9, turn: 14, dk: IK });
        const e = m.prims.length;
        m.on("head").k(0).col(G1, 0.32).ell(0.082, 0.607, 0.202, 0.062, 0.034, 0.048, { mir: true, rot: [0, 18, -14] }).col(9065008).cap(0.026, 0.582, 0.243, 0.078, 0.593, 0.241, 8e-3, 9e-3, M).cap(0.078, 0.593, 0.241, 0.14, 0.562, 0.208, 9e-3, 8e-3, M);
        const f = m.prims.length;
        cheek(m, 0.135, 0.497, 0.17, 0.027, 16751238);
        smile(m, 0.487, 0.222, 0.02, 11034714);
        lit(m);
        keep(m, e, f, 9e-3);
      }, (t, s) => {
        const b = base(t, s, { fly: 1, ba: 0.05, bf: 1.1 }), w = (o) => S(t * 1.4 - o), dz = mx2(0, S(t * 0.45)) * (1 - b.c) * (1 - b.p), op = 1 - dz * 0.25;
        return {
          root: b.root,
          body: { r: [0.05 + w(0) * 0.04 + b.p * 0.35 - b.c * 0.15, S(t * 0.5) * 0.16, w(0.3) * 0.05 + b.z * 0.2], s: 1 + b.c * 0.08 + S(t * 2.2) * 0.01 },
          head: { r: [dz * 0.22 - b.c * 0.3 - b.p * 0.15 + b.z * 0.3 + (s.sleep || 0) * 0.25, 0, w(0.5) * 0.06 + dz * 0.1] },
          eyeL: { s: [1, mx2(0.07, op * blink3(t, 5.3) - b.d - (s.sleep || 0) * 0.93), 1] },
          eyeR: { s: [1, mx2(0.07, op * blink3(t, 5.3) - b.d - (s.sleep || 0) * 0.93), 1] },
          mark: { r: [0, 0, w(0) * 0.1], s: 1 + S(t * 3) * 0.1 + b.c * 0.7 + b.p * 0.5 },
          earL: { r: [0, b.p * 0.5, w(0.6) * 0.08 + b.c * 0.35 - b.p * 0.2] },
          earR: { r: [0, -b.p * 0.5, -w(0.9) * 0.08 - b.c * 0.35 + b.p * 0.2] },
          ear2L: { r: [w(1.1) * 0.1 - b.p * 0.4, 0, w(1.3) * 0.14 + b.c * 0.4] },
          ear2R: { r: [w(1.4) * 0.1 - b.p * 0.4, 0, -w(1.6) * 0.14 - b.c * 0.4] },
          armL: { r: [-b.p * 1.2 - b.c * 0.6, 0, w(0.4) * 0.06 + b.p * 0.6] },
          armR: { r: [-b.p * 1.2 - b.c * 0.6, 0, -w(0.4) * 0.06 - b.p * 0.6] },
          finL: { r: [w(0.8) * 0.25, 0, 0.05] },
          finR: { r: [-w(0.8) * 0.25, 0, -0.05] },
          c1: { r: [w(0.5) * 0.06 - b.p * 0.15, w(0.7) * 0.1, 0] },
          c2: { r: [w(1.1) * 0.08 + b.p * 0.3, w(1.3) * 0.14, w(1.2) * 0.06], s: 1 + b.c * 0.12 },
          c3: { r: [w(1.8) * 0.1 + b.p * 0.3, 0, w(2) * 0.14], s: 1 + b.c * 0.25 },
          orb: { r: [0, t * 0.5 + b.c * t * 2, 0], p: [0, w(1) * 0.03, 0], s: 1 + b.c * 0.2 - b.d * 0.4 }
        };
      });
    }
  });

  // js/models/yori5.js
  var yori5_exports = {};
  var mx3, WH4, PG, PL, INK, IN2, GD, RD2;
  var init_yori5 = __esm({
    "js/models/yori5.js"() {
      init_sdf();
      init_tomo();
      mx3 = Math.max;
      WH4 = 16513262;
      PG = 15327692;
      PL = 13221798;
      INK = 1843254;
      IN2 = 3818096;
      GD = 16767370;
      RD2 = 14239802;
      model("y_yohaku", { res: 84, h: 1.5, fly: 0.5, hit: 1 }, (m) => {
        m.bone("body", [0, 0.5, 0]).bone("head", [0, 1.02, 0.02], "body").boneLR("eye", [0.092, 1.135, 0.19], "head").boneLR("wing", [0.12, 0.86, -0.08], "body").boneLR("arm", [0.17, 0.78, 0.06], "body").bone("hem", [0, 0.42, 0], "body").bone("t1", [0, 0.42, -0.12], "body").bone("t2", [0, 0.34, -0.46], "t1").bone("t3", [0, 0.56, -0.74], "t2").bone("orb", [0, 0.7, 0], "body").bone("crest", [0, 1.36, 0], "head");
        m.on("body").k(0.03).col(WH4).cap(0, 0.92, 0, 0, 0.62, 0.01, 0.1, 0.19).k(0.012).col(PG).cap(0, 0.8, 0.02, 0, 0.52, 0.02, 0.13, 0.215);
        m.on("hem").k(0.01);
        for (let i = 0; i < 9; i++) {
          const a = i / 9 * 6.283 + 0.35, x = S(a), z = C(a);
          m.col(i % 2 ? WH4 : PG).box(x * 0.19, 0.42, z * 0.17, 0.085, 0.16, 0.012, 0.01, { rot: [z * -22, a * 57.3, x * 0] }).col(INK).box(x * 0.235, 0.285, z * 0.21, 0.07, 0.022, 0.013, 6e-3, { rot: [z * -22, a * 57.3, 0] });
        }
        m.on("body").k(4e-3).col(RD2).torus(0, 0.9, 0.01, 0.1, 0.02).col(RD2).ball(0, 0.885, 0.118, 0.034).col(GD, 0.7).ball(0, 0.885, 0.145, 0.018);
        for (const [y, w] of [[0.76, 0.07], [0.7, 0.09], [0.64, 0.06]]) m.col(IN2).cap(-w, y, 0.2 + (0.76 - y) * 0.1, w, y, 0.2 + (0.76 - y) * 0.1, 8e-3, P);
        m.on("head").k(0.03).col(WH4).ell(0, 1.12, 0.02, 0.19, 0.185, 0.175).k(0.02).cap(0, 1.22, -0.04, 0, 1.36, -0.13, 0.13, 0.03).k(6e-3).col(PG).box(0, 1.25, -0.03, 0.15, 0.02, 0.15, 0.01, { rot: [-24, 0, 0] });
        m.k(4e-3).col(PL).cap(-0.17, 1.2, 0.08, 0, 1.285, 0.1, 0.012, 0.014, P).cap(0.17, 1.2, 0.08, 0, 1.285, 0.1, 0.012, 0.014, P);
        for (const q of [1, -1]) m.k(8e-3).col(WH4).cap(q * 0.15, 1.2, -0.02, q * 0.3, 1.36, -0.1, 0.06, 0.014).col(INK).cap(q * 0.275, 1.335, -0.085, q * 0.33, 1.4, -0.125, 0.022, 8e-3);
        const s0 = m.prims.length;
        m.on("eyeL").k(0).col(INK).ell(0.092, 1.135, 0.172, 0.046, 0.058, 0.03, { mir: true, rot: [0, 24, -8] });
        const s1 = m.prims.length;
        m.col(GD, 1).ell(0.092, 1.128, 0.19, 0.028, 0.04, 0.03, { mir: true, paint: true, rot: [0, 24, -8] }).col(INK).ell(0.092, 1.13, 0.2, 0.01, 0.03, 0.03, { mir: true, paint: true }).col(16777215, 0.8).ball(0.08, 1.152, 0.205, 0.011, { paint: true, mir: true });
        keep(m, s0, s1, 8e-3);
        m.on("head").col(RD2).ell(0, 1.225, 0.175, 0.016, 0.03, 0.05, P);
        cheek(m, 0.135, 1.075, 0.15, 0.024, 15769744);
        m.col(INK).cap(-0.018, 1.055, 0.19, 0.018, 1.055, 0.19, 6e-3, P);
        m.on("crest").k(0.02).col(12575999, 1).cap(0, 1.5, -0.06, 0, 1.62, -0.07, 0.06, 0.012).col(16777215, 1.2).ball(0, 1.505, -0.045, 0.042);
        m.on("armL").k(0.012).col(WH4).cap(0.15, 0.8, 0.05, 0.3, 0.62, 0.12, 0.05, 0.085, M).col(INK).cap(0.31, 0.6, 0.125, 0.33, 0.575, 0.135, 0.082, 0.07, M).col(WH4).ball(0.345, 0.555, 0.155, 0.04, M);
        m.on("wingL").k(0);
        for (let i = 0; i < 4; i++) {
          const r = 18 + i * 27, a = r / 57.3, L = 0.42 - i * 0.035, x = 0.12 + S(a) * L, y = 0.9 + C(a) * L;
          m.col(i % 2 ? PG : WH4).box(x, y, -0.1 - i * 0.012, 0.085, L * 0.8, 9e-3, 0.012, { mir: true, rot: [0, 0, -r] });
          m.col(IN2);
          for (let j = 0; j < 4; j++) {
            const u = 0.5 + j * 0.28;
            m.box(0.12 + S(a) * L * u, 0.9 + C(a) * L * u, -0.09 - i * 0.012, 0.055 - j * 6e-3, 6e-3, 0.012, 3e-3, { mir: true, rot: [0, 0, -r] });
          }
          m.col(INK).box(0.12 + S(a) * L * 1.78, 0.9 + C(a) * L * 1.78, -0.1 - i * 0.012, 0.085, 0.018, 0.011, 5e-3, { mir: true, rot: [0, 0, -r] });
        }
        m.on("t1").k(0.03).col(PG).cap(0, 0.46, -0.12, 0, 0.33, -0.42, 0.06, 0.075).on("t2").col(PL).cap(0, 0.33, -0.42, 0, 0.52, -0.72, 0.075, 0.06).k(4e-3).col(RD2).cyl(0, 0.53, -0.735, 0.075, 0.025, 0.01, { rot: [-55, 0, 0] }).on("t3").k(0.02).col(INK).cap(0, 0.56, -0.77, 0, 0.78, -0.88, 0.1, 0.075).cap(0, 0.78, -0.88, 0.02, 1, -0.86, 0.075, 0.012).k(0.01).col(10474751, 0.9).ball(0.02, 1.02, -0.86, 0.035);
        m.on("orb").k(0);
        for (let i = 0; i < 5; i++) {
          const a = i / 5 * 6.283;
          m.col(WH4, 0.25).box(S(a) * 0.58, 0.62 + i % 2 * 0.16, C(a) * 0.58, 0.05, 0.065, 7e-3, 5e-3, { rot: [20 * (i % 2 ? 1 : -1), a * 57.3 + 30, 15] }).col(IN2).box(S(a) * 0.59, 0.62 + i % 2 * 0.16, C(a) * 0.59, 0.03, 6e-3, 7e-3, 2e-3, { rot: [20 * (i % 2 ? 1 : -1), a * 57.3 + 30, 15] });
        }
      }, (t, s) => {
        const b = base(t, s, { fly: 1, ba: 0.06, bf: 1 }), w = (o) => S(t * 1.3 - o), sl = s.sleep || 0, bl = mx3(0.07, (t % 4.7 < 0.13 ? 0.1 : 1) - b.z * 0.55 - b.d - sl * 0.93), f = w(0.4) * 0.12 + b.c * 0.35 - b.p * 0.5;
        return {
          root: b.root,
          body: { r: [w(0) * 0.04 + b.p * 0.3 - b.c * 0.12, S(t * 0.5) * 0.08, b.z * 0.2] },
          head: { r: [-b.c * 0.2 - b.p * 0.15 + b.z * 0.3 + sl * 0.25, w(0.6) * 0.08, w(0.3) * 0.05] },
          eyeL: { s: [1, bl, 1] },
          eyeR: { s: [1, bl, 1] },
          hem: { r: [w(0.5) * 0.06 - b.p * 0.3, w(0.2) * 0.1, 0], s: 1 + w(0.8) * 0.03 },
          crest: { r: [w(1) * 0.12, 0, w(0.7) * 0.12], s: 1 + S(t * 3.1) * 0.09 + b.c * 0.8 },
          wingL: { r: [0, f * 0.8, -f] },
          wingR: { r: [0, -f * 0.8, f] },
          armL: { r: [-b.p * 1.4 - b.c * 0.8 + w(0.4) * 0.06, 0, w(0.4) * 0.08 + b.c * 0.4] },
          armR: { r: [-b.p * 1.4 - b.c * 0.8 + w(0.4) * 0.06, 0, -w(0.4) * 0.08 - b.c * 0.4] },
          t1: { r: [w(0.6) * 0.08, w(0.8) * 0.2, 0] },
          t2: { r: [w(1) * 0.1 - b.p * 0.3, w(1.2) * 0.22, 0] },
          t3: { r: [w(1.5) * 0.14 + b.c * 0.2, w(1.7) * 0.2, 0], s: 1 + b.c * 0.15 },
          orb: { r: [0, t * 0.6 + b.c * t, 0], p: [0, w(1.2) * 0.04, 0], s: 1 + b.c * 0.2 - b.d * 0.4 }
        };
      });
    }
  });

  // js/data/yori-b.js
  var B, K, by, B_ROWS;
  var init_yori_b = __esm({
    "js/data/yori-b.js"() {
      B = [
        // ---- 磯と海 ----
        [33, "ヤドカンテラ", "カンテラ", "iw mi", [48, 58, 78, 48, 50, 34], 190, 1, "ganjou karappo", 0.5, "yadokari", 0.5, 9, "1 butsu;1 kara;6 awa;11 ishinage;16 shiobuki;21 mamoru;26 gansekifuuji;32 teppeki;38 iwanadare;44 oonami", "lv30:34", "難破した船のカンテラを、家にしている。引っこすときも、火はけっして消さない。"],
        [34, "トウダイガニ", "とうだい", "iw mi", [78, 98, 120, 72, 76, 44], 60, 1, "ganjou karappo", 0.5, "y_yado2", 1.7, 128, "<33;30 kirisaku;58 nagitaosu", "", "背中の灯は十里先からも見える。本物の灯台とまちがえて、船があいさつの汽笛を鳴らす。"],
        [35, "カモメサン", "なみのり", "mi kz", [46, 48, 44, 56, 42, 72], 190, 1, "surudoi amefura", 0.5, "kamome", 0.6, 5, "1 tsutsuku;1 hoeru;6 mizuteppo;11 kaze;16 shiobuki;21 tsubasa;27 oikaze;33 bouhu;40 oonami;47 amagoi", "lv28:36", "船の昼飯をねらうが、とられた人にはあとで貝を一つ置いていく。"],
        [36, "オオシケカモメ", "あらし", "mi kz", [74, 72, 72, 94, 70, 96], 60, 1, "surudoi amefura", 0.5, "y_kamome2", 1.6, 27, "<35;1 hayate;60 sorawotobu", "", "嵐の前にかならず現れる。漁師はこの鳥を見ると、文句を言いながら港へもどる。"],
        [37, "フグチョウチン", "ちょうちん", "mi do", [50, 60, 62, 52, 48, 58], 200, 1, "dokutoge suisui", 0.5, "fugu", 0.4, 4, "1 awa;1 dokubari;7 katai;12 mizuteppo;17 makibishi;22 dokukiba;28 shiobuki;34 hedoro;41 teppeki;48 oonami", "lv30:38", "おどろくとふくらんで、中の火が明るくなる。夜店では本物の提灯にまぎれて休む。"],
        [38, "ハリフグダイコ", "たいこ", "mi do", [76, 92, 88, 78, 70, 82], 60, 1, "dokutoge suisui", 0.5, "y_fugu2", 1.2, 41, "<37;1 tataki;56 bakuretsu", "", "腹を打つと、海の底までひびく音がする。祭りの夜は、沖から拍子を合わせてくる。"],
        [39, "スズクラゲ", "びいどろ", "mi hk", [52, 32, 44, 66, 78, 56], 190, 2, "fuyuu kiyome", 0.5, "kurage", 0.8, 6, "1 awa;1 senkou;7 nenriki;13 mizuteppo;18 hikaritate;23 shiobuki;29 ayashii;35 jikosaisei;42 saiko;49 oonami", "lv32:40", "割れた硝子びんが、海の中で長い時をかけて命になった。波がゆれると、すずしい音がする。"],
        [40, "オーロラクラゲ", "きょっこう", "ko hk", [82, 48, 68, 98, 108, 74], 60, 2, "fuyuu kiyome", 0.5, "aurora", 1.6, 22, "<39;1 koorikaze;32 koorikaze;46 reitou;62 fubuki", "", "冬の夜空にのぼり、極光にまぎれて泳ぐ。朝になると、しずくになって海へ帰る。"],
        [41, "カイマル", "まきがい", "mi", [58, 44, 66, 44, 52, 34], 220, 1, "karappo michishio", 0.5, "t_kai", 0.4, 7, "1 butsu;1 kara;5 awa;10 marukunaru;15 korogaru;20 mizuteppo;25 mamoru;31 shiobuki;38 kamu;44 oonami", "lv25:42", "貝に耳をあてると、その日の海の話をしてくれる。だいたいは、昼寝の話。"],
        [42, "マキガイコウ", "とりで", "mi iw", [88, 82, 122, 66, 82, 40], 60, 1, "karappo michishio", 0.5, "y_kai2", 1.5, 152, "<41;1 ishinage;36 gansekifuuji;52 iwanadare", "", "貝のうずには、千年ぶんの潮の満ち引きが刻まれている。嵐の日は小さな生きものを中に入れる。"],
        [43, "シズクサン", "はすのは", "ku mi", [48, 40, 48, 62, 62, 50], 190, 2, "suisui hinata", 0.5, "t_shizuku", 0.4, 3, "1 sui;1 awa;6 happa;11 mizuteppo;16 yadori;21 shibirekona;26 gigasui;32 amagoi;38 hanaarashi;45 oonami", "lv27:44", "葉のかさに雨をためて、かわいた畑へ運ぶ。こぼすと、もう一度くみに行く。"],
        [44, "ハスミコト", "はすのはな", "ku mi", [78, 62, 74, 98, 96, 82], 60, 2, "suisui hinata", 0.5, "y_shizuku2", 1.5, 29, "<43;1 mamoru;50 meisou;58 sorabiimu", "", "水の上を、波も立てずに舞う。この花が開くと、にごった池も朝までに澄む。"],
        [45, "コツボダコ", "たこつぼ", "mi", [44, 60, 48, 40, 42, 54], 190, 2, "nigeashi konjou", 0.5, "y_tako1", 0.4, 5, "1 butsu;1 awa;6 niramu;12 mizuteppo;17 tataki;23 iwakudaki;29 shiobuki;35 kiai;42 nagitaosu;48 takinobori", "lv34:46", "つぼが気に入ると、漁師が引きあげても出てこない。三本の足で上手にじゃんけんをする。"],
        [46, "タコニュウドウ", "おおだこ", "mi kb", [92, 112, 78, 62, 70, 72], 60, 2, "chikara konjou", 0.5, "tako", 2.2, 96, "<45;1 iwakudaki;58 bakuretsu", "", "沈んだ船を帽子がわりにしている。けんかの助太刀をたのまれると、八方から来る。"],
        [47, "コザメ", "しおざめ", "mi ka", [46, 70, 42, 42, 40, 66], 180, 3, "surudoi konjou", 0.5, "y_same1", 0.7, 18, "1 butsu;1 niramu;6 kamu;12 aquajet;18 sunaarashi;24 shiobuki;30 kirisaku;37 takinobori;44 aku;52 sutemi", "lv36:48", "生えたばかりの塩のうろこがかゆくて、いつも岩に背中をこすりつけている。"],
        [48, "シオザメ", "しおざめ", "mi ka", [80, 118, 80, 62, 62, 98], 45, 3, "sugomi konjou", 0.5, "shiozame", 3, 210, "<47;1 kamu;60 hakai", "", "岩塩のよろいをまとう鮫。かたい体で船にぶつかるが、わざとではないらしい。"],
        [49, "コアンコ", "まめでんき", "mi ka", [54, 48, 50, 56, 52, 32], 190, 2, "nemurazu mizunomi", 0.5, "y_ankou1", 0.4, 6, "1 awa;1 senkou;7 kamu;13 mizuteppo;18 ayashii;24 hibana;30 shiobuki;36 warudakumi;43 aku;50 oonami", "lv38:50", "豆電灯がともるまで、三日かかる。ついた日は、うれしくて一晩じゅう泳ぎまわる。"],
        [50, "チョウチンアンコ", "しんかい", "mi ka", [112, 82, 88, 96, 84, 42], 45, 2, "sugomi mizunomi", 0.5, "ankou", 2.4, 188, "<49;1 kamu;60 hondo", "", "海の底の夜会をひらく女主人。真珠の首かざりは、招かれた客からの贈りもの。"],
        // ---- 雷と街 ----
        [51, "マメガイトウ", "がいとう", "ra", [40, 36, 44, 64, 54, 62], 190, 1, "seiden denkigui", 0.5, "y_gaitou1", 0.5, 4, "1 shibire;1 senkou;7 denjiha;13 hibana;18 hikari;23 denkou;29 juuden;35 hikaritate;42 jumanboruto;50 kaminari", "lv30:52", "街灯の根もとに生える若芽。電球が切れそうになると、おとなの街灯がそっと光を分ける。"],
        [52, "ガイトウギンチャク", "がいとう", "ra mi", [74, 54, 76, 102, 88, 68], 60, 1, "seiden denkigui", 0.5, "ginchaku", 2, 60, "<51;1 awa;32 shiobuki;56 oonami", "", "沈んだ街の街灯に根をおろした。灯の下に集まる魚を守るので、海の交番と呼ばれる。"],
        [53, "ゴロダイコ", "かみなり", "ra", [46, 62, 44, 54, 44, 70], 190, 2, "seiden konjou", 0.5, "y_taiko1", 0.5, 8, "1 butsu;1 shibire;6 tataki;11 hoeru;16 hibana;22 hayate;27 denjiha;33 denkou;40 kiai;46 jumanboruto", "lv32:54", "雨雲を見つけると、ばちを持って走り出す。へその上をたたくと、いちばんよい音が出る。"],
        [54, "ライジンダイコ", "らいじん", "ra kb", [80, 104, 74, 90, 68, 94], 45, 2, "seiden konjou", 0.5, "y_taiko2", 1.9, 92, "<53;1 niren;36 iwakudaki;60 kaminari", "", "背の太鼓を全部鳴らすと、雲ひとつない空からも雷が落ちる。ふだんは近所にえんりょして叩かない。"],
        [55, "クルマカゼ", "かざぐるま", "kz ra", [44, 40, 42, 62, 52, 80], 170, 1, "kasoku seiden", 0.5, "t_kaze", 0.4, 2, "1 kaze;1 shibire;7 hayate;13 hibana;19 tsubasa;25 denjiha;31 bouhu;37 denkou;44 oikaze;51 jumanboruto", "item:kaminarinoishi:56", "風を食べて、少しだけ電気にする。風のない日は、くしゃみで自分を回す。"],
        [56, "オオカザグルマ", "おおふうしゃ", "kz ra", [70, 58, 72, 104, 78, 112], 60, 1, "kasoku seiden", 0.5, "y_kaze2", 2.6, 48, "1 kaze;1 hibana;1 denjiha;1 oikaze;31 bouhu;37 denkou;46 jumanboruto;56 kaminari", "", "二重の羽根が別々の向きに回る。一匹いれば、小さな村の灯籠がすべてともる。"],
        [57, "マメコガネ", "こがね", "ms ha", [42, 54, 66, 34, 44, 46], 200, 1, "karappo shirase", 0.5, "y_kogane1", 0.2, 3, "1 butsu;1 katai;6 mushikui;12 metaru;17 tsume;23 kyuuketsu;29 teppeki;36 hagane;43 megahorn", "lv28:58", "丸まると、豆とまちがえられて袋につめられる。畑のおばあさんは、わかっていて入れる。"],
        [58, "コガネムシャ", "こがね", "ms ha", [72, 96, 112, 46, 74, 72], 60, 1, "karappo shirase", 0.5, "kogane", 1.4, 62, "<57;1 metaru;30 tsujigiri;58 dantou", "", "羽は薄い金の板。落ちた一枚を財布に入れておくと、なぜか道に迷わなくなる。"],
        // ---- 火と鉄 ----
        [59, "カマコ", "かまど", "hi tu", [58, 64, 66, 56, 48, 34], 190, 2, "nokoribi hoteri", 0.5, "kamako", 0.7, 34, "1 butsu;1 hinoko;6 dorokake;12 marukunaru;17 uzuhi;23 jinarashi;29 hikyuu;35 korogaru;42 honoo;49 jishin", "lv33:60", "おなかで芋を焼くのが得意。人の家にあがりこんで、台所で寝ていることがある。"],
        [60, "オオカマド", "のぼりがま", "hi tu", [94, 98, 100, 88, 70, 42], 45, 2, "nokoribi hoteri", 0.5, "y_kama2", 2.2, 240, "<59;1 jinarashi;62 daimonji", "", "体の中で焼いた器は、落としても割れない。気に入らない器は、自分でふみつぶす。"],
        [61, "コサソリ", "さそり", "do tu", [44, 62, 58, 32, 40, 58], 190, 1, "dokutoge sunakaki", 0.5, "y_sasori1", 0.3, 4, "1 tsume;1 dokubari;6 suna;12 dorokake;17 dokukiba;23 tsujigiri;29 makibishi;35 jinarashi;42 dokudoku;48 jishin", "lv31:62", "尾の先の灯が小さいので、夜道では自分の影におどろく。砂風呂が大好き。"],
        [62, "アカネサソリ", "さそり", "do tu", [74, 102, 92, 46, 66, 84], 60, 1, "dokutoge sunakaki", 0.5, "sasori", 1.6, 58, "<61;1 kirisaku;56 ryuutsume", "", "尾の灯で、砂に迷った人を井戸までみちびく。お礼に水をかけると、とても怒る。"],
        [63, "コトロッコ", "トロッコ", "iw ha", [50, 66, 80, 28, 40, 26], 190, 2, "ganjou chikara", 0.5, "y_toro1", 0.6, 62, "1 butsu;1 katai;7 ishinage;12 metaru;18 korogaru;24 gansekifuuji;30 teppeki;36 hagane;43 iwanadare;50 jishin", "lv34:64", "坑道に置き去りの手押し車に、石が一つずつ集まった。下り坂でうれしくなる。"],
        [64, "トロッコバン", "トロッコ", "iw ha", [86, 112, 128, 44, 62, 38], 45, 2, "ganjou chikara", 0.5, "torokko", 2, 330, "<63;1 ishinage;60 bakuretsu", "", "落盤のたび、体で坑道をささえてきた。カンナリの坑夫は、いまも弁当を半分わける。"],
        [65, "ノゾキボウ", "とおめがね", "ha hk", [56, 44, 72, 82, 72, 60], 120, 1, "surudoi hedate", -1, "nozoki", 1.2, 21, "1 senkou;1 metaru;8 nenriki;14 hikari;20 kousoku;26 kinzoku;33 rasuta;40 saiko;48 asanagi", "", "星をのぞくうちに、のぞき返されてヨリビになった。気になる人を、つい倍率を上げて見る。"],
        [66, "テンビンサマ", "てんびん", "ha hk", [78, 60, 98, 90, 98, 50], 45, 3, "hedate pressure", -1, "tenbin", 1.8, 96, "1 nenriki;1 metaru;12 hikaritate;19 kinzoku;26 noroi;33 rasuta;41 meisou;48 saiko;56 asanagi", "", "うそと本当の重さをはかる。皿がゆれているうちは、だまって待つのが礼儀。"],
        // ---- 霊と影 ----
        [67, "テカガミン", "かがみ", "re", [40, 32, 48, 66, 62, 52], 190, 1, "fuyuu kagami", 0.5, "y_kagami1", 0.3, 2, "1 odorokasu;1 senkou;7 ayashii;13 yoru;19 nenriki;25 kieru;31 shadow;38 hikaritate;45 michidure", "lv33:68", "持ち主のまねをして、少しだけかわいく映してくれる。ほめると鏡がくもる。"],
        [68, "ウツシミ", "すがたみ", "re ha", [70, 58, 88, 102, 98, 62], 45, 1, "fuyuu kagami", 0.5, "kagami", 1.7, 44, "<67;1 metaru;34 kinzoku;56 rasuta", "", "鏡の中のおばけは、昔の持ち主をいまも待っている。さびしい夜は、となりに座ってやるとよい。"],
        [69, "ヒトダマン", "ひとだま", "re hi", [42, 34, 40, 70, 52, 66], 190, 2, "fuyuu moraibi", 0.5, "y_hito1", 0.4, 1, "1 odorokasu;1 hinoko;7 onibi;13 yoru;19 uzuhi;25 ayashii;31 shadow;37 honoo;44 noroi", "lv36:70", "墓地で迷子の人を見ると、足もとを照らして歩く。こわがられて、いつもしょげている。"],
        [70, "カゲモリ", "はかもり", "re hi", [76, 62, 76, 108, 92, 80], 45, 2, "fuyuu moraibi", 0.5, "kagemori", 1.8, 12, "<69;1 kagekiri;58 daimonji", "", "名前の読めなくなった墓の、名前をぜんぶおぼえている。命日には青い火を一つそなえる。"],
        [71, "オモイデサマ", "おもいで", "re mu", [68, 48, 66, 92, 90, 48], 90, 1, "karappo hedate", 0.8, "omoide", 1.5, 19, "1 odorokasu;1 miwaku;9 nenriki;16 ayashii;23 shadow;30 mamoru;37 jikosaisei;44 saiko;52 michidure", "", "古いこけしに、だれかの思い出がやどった。なくした物の名を言うと、ありかを指さす。"],
        [72, "ハコバケ", "たからばこ", "mu re", [66, 88, 82, 58, 64, 50], 75, 1, "karappo hiroi", -1, "hako", 1, 55, "1 kamu;1 odorokasu;10 kagekiri;17 tataki;24 maeba;31 shadow;39 kirisaku;47 migawari", "", "宝箱のふりをして待つ。開けてくれた人がうれしそうだと、自分もうれしくなって、つい中身をわたす。"],
        [73, "ヤミボウシ", "ぼうし", "ka hk", [60, 44, 58, 96, 78, 74], 90, 1, "nigeashi hedate", 0.5, "kinkage", 1.1, 7, "1 damashi;1 senkou;10 ayashii;17 hikari;24 aku;31 kieru;38 saiko;45 warudakumi;52 asanagi", "", "持ち主のいない魔法使いの帽子。かぶった人は、一晩だけ手品が上手になる。"],
        [74, "イカリバン", "いかり", "mi re", [84, 92, 84, 78, 70, 54], 60, 1, "mizunomi sugomi", 0, "ikari", 1.9, 143, "1 kagekiri;1 awa;12 shiobuki;20 nagitaosu;28 shadow;36 hagane;44 oonami;52 michidure", "", "帰らなかった船の船乗りたちの心がこりかたまった。港に灯がともると、帽子を取っておじぎをする。"],
        [75, "ウツロモグリ", "せんすいふく", "mi ha", [80, 74, 100, 62, 80, 40], 75, 1, "karappo mizunomi", -1, "utsuro", 1.7, 120, "1 metaru;1 awa;10 mizuteppo;18 mamoru;26 shiobuki;33 hagane;41 teppeki;49 takinobori", "", "からっぽの潜水服。丸い窓の奥の光が、行ったことのない海の底をながめている。"],
        // ---- 氷と雪 ----
        [76, "コオニツララ", "こおに", "ko", [46, 66, 48, 40, 42, 56], 180, 1, "kegawa konjou", 0.5, "y_oni1", 0.6, 14, "1 butsu;1 konayuki;7 niramu;13 tsubute;19 niren;25 tsurara;31 kiai;38 iwakudaki;45 reitou", "lv33:77", "つららの金棒は、毎朝いちばんよいものを選んで折る。とけると、泣きながら軒先へもどる。"],
        [77, "ツララオニ", "おに", "ko kb", [78, 110, 78, 62, 64, 78], 45, 1, "kegawa konjou", 0.5, "tsurara", 1.8, 102, "<76;1 niren;56 bakuretsu", "", "節分の夜は山でじっとしている。子どもが忘れたころ、豆のお礼に雪かきをしていく。"],
        [78, "ユキダルマル", "だるま", "ko iw", [58, 60, 68, 40, 46, 28], 180, 2, "ganjou yukifura", 0.5, "y_daruma1", 0.5, 20, "1 butsu;1 konayuki;6 marukunaru;12 korogaru;18 ishinage;24 arare;30 tsurara;37 iwanadare;44 kiai", "lv35:79", "片目は自分で入れた。もう片方は、願いごとがかなった日に入れるつもり。"],
        [79, "ナダレダルマ", "なだれ", "ko iw", [104, 106, 100, 56, 64, 40], 45, 2, "ganjou yukifura", 0.5, "nadare", 2.6, 410, "<78;1 ishinage;60 bakuretsu", "", "ころんでも、かならず起きる。起きるときの地ひびきで、なだれが三つ起こる。"],
        [80, "ロッカサマ", "ゆきのはな", "ko hk", [58, 40, 60, 98, 88, 92], 75, 3, "fuyuu yukifura", -1, "rokka", 0.9, 1, "1 konayuki;1 senkou;10 nenriki;17 arare;24 koorikaze;31 hikaritate;38 reitou;45 saiko;53 fubuki", "", "同じ形のものは二つとない。手のひらにのせると、とける前に名前を教えてくれる。"],
        // ---- 狼・梟・猫・兎 ----
        [81, "コヨルオオカミ", "おおかみ", "mu ka", [44, 60, 42, 44, 42, 66], 160, 1, "nigeashi sugomi", 0.5, "y_okami1", 0.5, 10, "1 butsu;1 hoeru;6 kamu;12 hayate;18 niramu;24 damashi;30 kirisaku;37 aku;44 sutemi", "lv28:82,item:koorinoishi:83", "月が出ると、遠ぼえの練習をする。まだ「きゅう」としか言えない。"],
        [82, "ヨルオオカミ", "おおかみ", "ka", [74, 100, 68, 66, 66, 98], 60, 1, "sugomi surudoi", 0.5, "okami", 1.4, 44, "<81;1 kamu;34 tsujigiri;54 hakai", "", "群れの道しるべに、尾の先を光らせる。迷った旅人が、いつのまにか列に加わっている。"],
        [83, "フブキオオカミ", "ゆきおおかみ", "ko", [74, 74, 70, 98, 74, 96], 60, 1, "yukifura surudoi", 0.5, "fubuki", 1.4, 42, "1 kamu;1 konayuki;1 hayate;28 koorikaze;34 tooboe;40 reitou;47 aku;55 fubuki", "", "足あとが、朝には花の形の氷になる。ふぶきの中心は、いつも静かで風がない。"],
        [84, "ホンノムシ", "ひなどり", "kz hk", [44, 36, 42, 60, 58, 46], 180, 1, "surudoi nemurazu", 0.5, "y_fukuro1", 0.3, 2, "1 tsutsuku;1 senkou;7 kaze;13 nenriki;18 saimin;24 tsubasa;30 hikaritate;36 saiko;43 bouhu;50 meisou", "lv30:85", "字は読めないが、本のにおいが好き。まくらにした本の夢を見るらしい。"],
        [85, "ホンヨミズク", "ものしり", "kz hk", [82, 56, 70, 98, 92, 74], 60, 1, "surudoi nemurazu", 0.5, "fukuro", 1.2, 15, "<84;1 kaze;58 toubyou", "", "読んだ本の中身を、朝になるとぜんぶ忘れる。だから同じ本を何度でも楽しめる。"],
        [86, "サビネコ", "すずねこ", "mu ka", [42, 48, 38, 44, 44, 84], 180, 1, "hiroi nigeashi", 0.6, "cat", 0.4, 4, "1 tsume;1 niramu;7 kamu;13 tataki;18 damashi;24 miwaku;30 kirisaku;37 aku;44 kousoku", "lv28:87", "首の鈴は、鳴らしたいときしか鳴らない。家を三つ持ち、どこでもちがう名で呼ばれる。"],
        [87, "マネキネコマタ", "まねきねこ", "mu ka", [72, 76, 66, 82, 74, 110], 60, 1, "hiroi sugomi", 0.6, "y_neko2", 1.3, 26, "<86;1 onibi;34 shadow;52 tsujigiri", "", "右の尾で客を、左の尾で運を招く。両方いちどにふると、なぜか雨が降る。"],
        [88, "モチツキウサギ", "もちつき", "mu kb", [54, 66, 48, 36, 48, 68], 150, 1, "chikara nigeashi", 0.5, "t_usagi", 0.5, 6, "1 butsu;1 niren;7 hayate;13 kimeru;19 iwakudaki;25 oikaze;32 tsurugi;39 nishiki;46 bakuretsu", "item:tsukinoishi:89", "満月の晩に餅をつく。つきたてを配る相手がいないと、月に向かって投げる。"],
        [89, "ツキミウサギ", "まんげつ", "mu kb", [84, 108, 74, 56, 80, 98], 45, 1, "chikara nigeashi", 0.5, "y_usagi2", 1.4, 36, "1 niren;1 hayate;1 kimeru;1 iwakudaki;32 tsurugi;40 nishiki;48 bakuretsu;56 sutemi", "", "背の輪は、月の満ち欠けに合わせて形を変える。新月の日は、ただの力もちのうさぎ。"],
        // ---- 虫と風 ----
        [90, "コツユグモ", "つゆぐも", "ms mi", [40, 46, 44, 42, 48, 48], 220, 1, "mizunomi shirase", 0.5, "y_kumo1", 0.2, 1, "1 butsu;1 itohaki;5 awa;10 mushikui;15 mizuteppo;20 itomaki;26 shiobuki;32 kyuuketsu;39 amagoi", "lv22:91", "背の露は、朝いちばんのしずく。夕方までこぼさずにいられたら、一人前。"],
        [91, "ツユグモ", "つゆぐも", "ms mi", [66, 74, 72, 70, 84, 66], 90, 1, "mizunomi shirase", 0.5, "tsuyugumo", 1.1, 9, "<90;1 mushikui;46 oonami", "", "蜘蛛の巣に露をならべ、小さな虹をつくる。かかった虫も見とれて、逃げるのを忘れる。"],
        [92, "コムカデ", "むかで", "ms do", [42, 56, 46, 34, 38, 62], 200, 1, "dokutoge fukugan", 0.5, "y_mukade1", 0.3, 2, "1 butsu;1 dokubari;6 mushikui;12 niramu;17 dokukiba;23 kamu;29 tsujigiri;36 dokudoku;43 megahorn", "lv28:93", "足が十本になるまで、右と左をよくまちがえる。頭の行灯は、親にもらった火種。"],
        [93, "アンドンムカデ", "むかで", "ms do", [72, 100, 78, 54, 62, 92], 60, 1, "dokutoge fukugan", 0.5, "mukade", 2.4, 28, "<92;1 kamu;54 hedobakudan", "", "夜の鉱山を見まわる。百本の足をいちどもふみまちがえないのが、ひそかな自慢。"],
        [94, "シラミガニ", "いわむし", "ms iw", [62, 82, 96, 40, 52, 58], 100, 1, "karappo sunakaki", 0.5, "shirami", 1.3, 31, "1 tsume;1 mushikui;10 suna;17 gansekifuuji;24 kyuuketsu;31 tsujigiri;38 iwanadare;46 megahorn", "", "岩の裏で光るこけを育てている。畑をのぞくと、収穫まぢかのものを一つだけくれる。"],
        [95, "コマツムジ", "こま", "kz", [40, 54, 48, 42, 40, 76], 190, 1, "kasoku maipe", 0.5, "y_tsumu1", 0.4, 3, "1 butsu;1 kaze;6 suna;12 hayate;17 korogaru;23 tsubasa;29 sunaarashi;35 bouhu;42 oikaze", "lv32:96", "止まるとたおれるので、寝るときも回っている。目を回さないこつは、教えてくれない。"],
        [96, "ツムジオオカゼ", "たつまき", "kz tu", [76, 88, 82, 78, 66, 98], 60, 1, "kasoku sunaokoshi", 0.5, "tsumuji", 2.8, 20, "<95;1 dorokake;34 jinarashi;55 jishin", "", "ほしてある洗濯物を、となり町まで運ぶ。あとでたたんで返しにくる。"],
        [97, "フウリンコ", "ふうりん", "hk kz", [46, 28, 48, 64, 68, 58], 170, 1, "fuyuu megumi", 0.7, "t_suzu", 0.3, 1, "1 kaze;1 senkou;7 nenriki;13 chouon;18 mamoru;24 hikari;30 ayashii;36 jikosaisei;43 saiko", "lv30:98", "すずしい音で、暑い日を三度だけ下げる。しずかすぎる部屋では、短冊をゆらして返事をまつ。"],
        [98, "オオフウリン", "ふうりん", "hk kz", [80, 42, 78, 98, 106, 78], 60, 1, "fuyuu megumi", 0.7, "y_suzu2", 1.4, 18, "<97;1 hikari;50 asanagi;58 bouhu", "", "短冊には、聞いた人の願いごとが一つずつ浮かぶ。かなうと、ちりんと鳴って白紙にもどる。"],
        [99, "モクズサン", "かいそう", "mi ku", [74, 70, 72, 84, 76, 46], 90, 2, "mizunomi houshi", 0.5, "mokuzu", 1.2, 38, "1 sui;1 awa;9 yadori;15 shiobuki;22 nemurikona;29 gigasui;36 nagitaosu;43 oonami;50 hanaarashi", "", "流れついた物を何でも体にしまう。たずねると、三年前の麦わら帽子も出してくれる。"],
        // ---- 亀・鳥・竜・大きなもの ----
        [100, "トウダイガメ", "とうだい", "mi iw", [60, 50, 78, 54, 60, 28], 100, 2, "michishio karappo", 0.5, "t_kame", 0.5, 22, "1 butsu;1 awa;7 kara;13 senkou;19 mizuteppo;25 ishinage;31 shiobuki;38 mamoru;45 iwanadare", "lv36:101", "背の灯台は、生まれたときから一人ぶん。ねむくなると、灯がゆっくりまたたく。"],
        [101, "ミサキノカメ", "みさき", "mi iw", [108, 82, 120, 86, 92, 34], 45, 2, "michishio karappo", 0.5, "y_kame2", 4.2, 860, "<100;1 mizuteppo;62 hondo", "", "背中に岬をひとつのせている。松の木の枝ぶりは、本人がひそかに気にしているところ。"],
        [102, "アカツキドリ", "あけぼの", "hi kz", [48, 46, 42, 64, 52, 66], 100, 2, "hoteri nokoribi", 0.5, "t_akatsuki", 0.4, 3, "1 tsutsuku;1 hinoko;8 kaze;14 hikari;20 tsubasa;26 uzuhi;33 hikyuu;40 oikaze;47 honoo", "lv38:103", "日の出より先に起きて、朝を呼ぶ。寝ぼうした日は、太陽も少しだけおくれる。"],
        [103, "ヒノデオウ", "ひので", "hi kz", [82, 78, 72, 110, 84, 104], 45, 2, "hoteri hideri", 0.5, "y_aka2", 2.1, 32, "<102;1 hikari;55 hiyori;63 daimonji;72 sorawotobu", "", "尾羽をひらくと、そこだけ朝になる。長い夜のあとほど、羽は明るくかがやくという。"],
        [104, "コリュウ", "りゅうのこ", "ry", [44, 62, 46, 50, 50, 52], 75, 3, "shizen konjou", 0.5, "t_ryu", 1.2, 5, "1 itomaki;1 niramu;8 denjiha;15 oikaze;22 ryuuhado;29 ryuumai;36 takinobori;44 ryuutsume;52 ryuuikari", "lv30:105", "池の底で、いつか滝をのぼる日を夢みている。練習では、まだ噴水までしかのぼれない。"],
        [105, "タキノボリュウ", "たきのぼり", "ry mi", [68, 86, 68, 74, 72, 74], 45, 3, "shizen konjou", 0.5, "y_ryu2", 4, 28, "<104;1 mizuteppo;32 takinobori", "lv50:106", "抱いた珠には、はじめてのぼった滝の水が入っている。のぼりきるまで、けっして振りかえらない。"],
        [106, "ナギリュウ", "なぎのぬし", "ry mi", [98, 118, 96, 106, 100, 84], 30, 3, "shizen pressure", 0.5, "nagiryu", 8.5, 230, "<105;1 oikaze;60 hondo;70 hakai", "", "とぐろの内がわだけ、海が鏡のように静まる。嵐の夜、小舟を一つずつ輪の中に入れて朝を待つ。"],
        [107, "ホシクイ", "ほしぐい", "mu", [150, 104, 68, 60, 104, 28], 30, 3, "kegawa hiroi", 0.5, "hoshikui", 2.3, 420, "1 butsu;1 marukunaru;12 nemuru;20 tataki;28 jikosaisei;36 nishiki;44 kamu;52 hakai;60 jishin", "", "空から落ちた星を食べて、おなかが光る。満腹になると、道のまん中でも十日は起きない。"],
        [108, "ホネワタリ", "こだい", "iw kz", [72, 88, 62, 94, 60, 104], 45, 2, "pressure surudoi", 0.5, "honewatari", 1.9, 42, "1 tsubasa;1 ishinage;14 kaze;22 kamu;30 gansekifuuji;38 bouhu;46 iwanadare;54 ryuuhado;62 hakai", "", "化石からよみがえった渡り鳥。いまは海にしずんだ島へ、いまも毎年帰ろうとする。"],
        [109, "シオビト", "しおのたみ", "iw mi", [98, 78, 98, 84, 78, 44], 45, 2, "ganjou karappo", 0.5, "shiobito", 1.7, 180, "1 ishinage;1 awa;14 dorokake;22 mizuteppo;30 mamoru;38 iwanadare;46 oonami;54 jikosaisei;62 jishin", "", "大昔、塩の町にくらしていたという。つるはしを持つと、なつかしそうに歌をうたう。"],
        [110, "コノエダイ", "このえ", "mi kb", [82, 102, 90, 70, 80, 72], 45, 2, "sugomi konjou", 0.5, "konoe", 1.9, 88, "1 aquajet;1 niren;14 mizuteppo;22 mamoru;30 iwakudaki;38 takinobori;46 tsurugi;54 bakuretsu;62 hondo", "", "海の底の宮を守っていた兵士。守る宮がなくなった今も、朝と夕に門の跡で礼をする。"],
        // ---- 言い伝え ----
        [111, "ナルカミ", "いかずちどり", "ra kz", [86, 100, 82, 114, 86, 112], 3, 3, "pressure", -1, "den_rai", 3.4, 46, "1 shibire;1 tsubasa;15 denkou;25 denjiha;35 bouhu;45 jumanboruto;52 juuden;58 itsutsudaiko;68 kaminari;78 toubyou", "", "背の五つの太鼓をひとつ打つたび、雲がひとつ集まる。五つめが鳴ると、沖に金の柱が立つ。"],
        [112, "ツララヅル", "こおりづる", "ko kz", [96, 76, 96, 114, 112, 86], 3, 3, "yukifura", -1, "den_kori", 3.9, 52, "1 konayuki;1 kaze;15 koorikaze;24 ukigumo;32 bouhu;40 reitou;46 hanemai;50 itedaki;62 fubuki;74 meisou", "", "羽を鳴らすと、つららが鈴の音をたてる。舞いおりた滝は、その冬いちばん美しい形で凍る。"],
        [113, "カガリドリ", "かがりび", "hi kz", [88, 92, 80, 122, 90, 108], 3, 3, "moraibi", -1, "den_hi", 3, 38, "1 hinoko;1 tsubasa;15 uzuhi;25 onibi;35 bouhu;44 honoo;50 chounomai;58 mitsukagari;68 daimonji;78 toubyou", "", "尾の先の三つの篝は、生まれてから一度も消えていない。扇をひらいて舞えば、夜道に火の列ができる。"],
        [114, "ヨルヌシ", "でんせつ", "ka ry", [106, 110, 100, 130, 100, 104], 3, 3, "sugomi", -1, "uro2", 9, 700, "1 aku;1 kieru;20 yoru;35 ryuuhado;45 shadow;55 warudakumi;65 hakai;75 ryuuikari", "", "夜そのものの主。灯をにくむのではなく、星が見えなくなったことを、さびしく思っている。"],
        [115, "アカツキノオウ", "でんせつ", "hi hk", [106, 90, 100, 130, 114, 100], 3, 3, "hideri", -1, "reimei", 3.5, 95, "1 hikari;1 hinoko;20 hiyori;35 saiko;45 honoo;55 jikosaisei;65 asanagi;75 daimonji", "", "朝の主。夜の主とは古い友だちで、一日に二度だけ、空の端であいさつをする。"],
        [116, "ホシノコ", "まぼろし", "hk ko", [100, 80, 90, 110, 100, 100], 45, 2, "megumi", -1, "y_hoshi", 0.5, 1, "1 senkou;1 hikari;15 nenriki;30 koorikaze;40 jikosaisei;50 saiko;60 asanagi;70 hakai", "", "千年に一度、いちばん星の見える島に落ちてくる。願いをきくと、すぐに寝てしまう。"],
        [117, "ヨハク", "まぼろし", "hk ry", [110, 100, 100, 150, 110, 130], 3, 3, "sugomi", -1, "y_yohaku", 1.6, 2, "1 nenriki;1 hikari;20 tsume;40 saiko;55 jikosaisei;70 ryuuikari;85 asanagi;100 hakai", "", "ヨリビ帖の、何も書かれていない余白から生まれた。まだ見ぬヨリビすべての姿を、うちに秘めている。"],
        [118, "ミオツクシ", "うみのまもり", "mi hk", [130, 90, 130, 120, 130, 80], 3, 3, "hedate", -1, "den_umi", 30.5, 9800, "1 mizuteppo;1 hikari;20 shiobuki;35 mamoru;45 oonami;55 saiko;65 jikosaisei;72 miotsukushi;84 hondo;95 asanagi", "", "島ひとつと灯台を背に、空の海を泳ぐ。迷った船は、この灯のあとを追えば、かならず港へ帰れるという。"],
        [119, "アマカケシシ", "そらのまもり", "kz ku", [106, 130, 100, 110, 104, 130], 3, 3, "kegawa", -1, "den_sora", 8.8, 320, "1 tsubasa;1 happa;20 kamu;35 tsubame;45 hanaarashi;55 ryuumai;65 shinryoku;72 amanoshishimai;84 toubyou;95 sorawotobu", "", "唐草の布をひろげ、風鈴を鳴らして空を翔ける。頭をかまれた子は、その年、かぜをひかないといわれる。"]
      ];
      K = ["hp", "atk", "def", "spa", "spd", "spe"];
      by = {};
      B_ROWS = B.map(([no, name, cls, ty, base3, cat, gr, ab, fem, model2, ht, wt, mv, evo, text]) => {
        const bst = base3.reduce((a, b) => a + b, 0), top2 = base3.indexOf(Math.max(...base3)), ev = K[top2] + (bst > 480 ? 3 : bst > 400 ? 2 : 1);
        let moves = mv;
        if (mv[0] === "<") {
          const [h, ...x] = mv.split(";"), p = by[+h.slice(1)], at = +(/lv(\d+)/.exec(p.evo)?.[1] || 20);
          const L = p.moves.split(";").map((q) => {
            const [l, m] = q.split(" ");
            return [+l > at ? Math.round(+l + 2 + (+l - at) * 0.28) : +l, m];
          }), have = new Set(L.map((q) => q[1]));
          for (const q of x) {
            const [l, m] = q.split(" ");
            if (have.has(m) && +l > 1) continue;
            L.push([+l, m]);
          }
          moves = L.sort((a, b) => a[0] - b[0]).map((q) => q.join(" ")).join(";");
        }
        by[no] = { moves, evo };
        return [no, name, cls + "ヨリビ", ty, base3, cat, Math.round((bst - 185) * 0.62), ev, gr, ab, fem, model2, ht, wt, moves, evo, text];
      });
    }
  });

  // js/data/yori.js
  var R, YORI, DEX;
  var init_yori6 = __esm({
    "js/data/yori.js"() {
      init_yori_b();
      R = [
        // ---- 相棒 ----
        [1, "アンドンギツネ", "あんどんヨリビ", "hi", [44, 52, 43, 62, 50, 64], 45, 62, "spe1", 2, "nokoribi moraibi", 0.125, "t_andon", 0.6, 7.2, "1 tsume;1 hoeru;6 hinoko;10 hayate;14 niramu;18 onibi;22 hikyuu;27 uzuhi;33 honoo;40 senkou;46 daimonji", "lv16:2", "尾の行灯の火は、うれしいと大きくゆれる。迷った人を家まで送った話が、どの島にも残る。"],
        [2, "チョウチンギツネ", "ちょうちんヨリビ", "hi", [60, 66, 58, 80, 64, 80], 45, 142, "spe1 spa1", 2, "nokoribi moraibi", 0.125, "y_kitsune2", 1.1, 19, "1 tsume;1 hoeru;1 hinoko;10 hayate;14 niramu;16 hikyuu;20 onibi;25 hikari;30 uzuhi;37 honoo;44 senkou;51 daimonji", "lv36:3", "左右の提灯のつりあいを崩さずに走る。火が片方だけ消えると、歩きかたがぎこちなくなる。"],
        [3, "カンテラダユウ", "まつりヨリビ", "hi hk", [78, 82, 76, 109, 85, 104], 45, 240, "spa3", 2, "nokoribi moraibi", 0.125, "y_kitsune3", 1.9, 88, "1 tsume;1 hikyuu;1 hinoko;1 niramu;16 hikyuu;20 onibi;25 hikari;32 nenriki;36 meisou;42 honoo;50 saiko;59 daimonji", "", "大竿の提灯をひとつも落とさず、山をひと息で越える。この火のもとでは、だれも道に迷わない。"],
        [4, "シズクジラ", "こくじらヨリビ", "mi", [54, 48, 60, 55, 60, 42], 45, 63, "spd1", 2, "michishio suisui", 0.125, "t_kujira", 0.8, 14, "1 butsu;1 shippo;6 awa;10 kara;14 mizuteppo;18 kamu;22 shiobuki;27 ukigumo;33 takinobori;40 amagoi;46 hondo", "lv16:5", "背中に小さな灯をひとつ乗せて浮く。雨の前の日は、いつもより低いところをただよう。"],
        [5, "シマクジラ", "しまのせヨリビ", "mi", [70, 62, 78, 68, 78, 52], 45, 142, "def1 spd1", 2, "michishio suisui", 0.125, "y_kujira2", 1.6, 62, "1 butsu;1 shippo;1 awa;10 kara;14 mizuteppo;16 shiobuki;21 kamu;26 koorikaze;31 ukigumo;38 takinobori;45 amagoi;52 hondo", "lv36:6", "背中の家には、だれも住んでいないのに灯がともる。嵐の夜、流された舟を家の前まで運んだ。"],
        [6, "ミナトクジラ", "みなとヨリビ", "mi kz", [98, 82, 100, 88, 98, 62], 45, 239, "hp1 spd2", 2, "michishio suisui", 0.125, "y_kujira3", 6.5, 410, "1 butsu;1 awa;1 mizuteppo;1 kara;16 shiobuki;21 kamu;26 koorikaze;32 bouhu;36 nishiki;43 oonami;50 hanemai;60 hondo", "", "港町をまるごと背負って空と海を渡る。灯台の光をたよりに、毎晩おなじ道を通るという。"],
        [7, "ワカバジカ", "わかばヨリビ", "ku", [46, 60, 50, 50, 52, 58], 45, 62, "atk1", 2, "wakabane hinata", 0.125, "y_shika1", 0.6, 6.5, "1 butsu;1 shippo;6 tsuru;10 yadori;14 hayate;18 sui;22 shibirekona;27 tsuno;33 kousoku;40 nishiki;46 shinryoku", "lv16:8", "角の芽は、朝の光を浴びた分だけのびる。冬の前に落ちた葉は、巣の布団にする。"],
        [8, "エダヅノジカ", "えだづのヨリビ", "ku", [62, 78, 66, 62, 66, 74], 45, 142, "atk1 spe1", 2, "wakabane hinata", 0.125, "y_shika2", 1.3, 32, "1 butsu;1 shippo;1 tsuru;10 yadori;14 hayate;16 tsuno;20 shibirekona;26 niren;32 kousoku;38 nishiki;45 seichou;52 shinryoku", "lv36:9", "枝の角に小鳥が巣を作ると、春が来るまで頭を下げない。木の実の場所をぜんぶ覚えている。"],
        [9, "モリノヌシジカ", "もりのぬしヨリビ", "ku tu", [88, 110, 88, 74, 84, 90], 45, 240, "atk3", 2, "wakabane hinata", 0.125, "y_shika3", 2.4, 210, "1 butsu;1 tsuru;1 yadori;1 hayate;16 tsuno;20 shibirekona;26 niren;32 jinarashi;36 iwakudaki;43 nishiki;50 jishin;60 shinryoku", "", "歩いたあとに芽が出る。千年の森は、たった一頭のこの足あとから始まったといわれる。"],
        // ---- はじまりの島 ----
        [10, "チュンダコ", "ことりヨリビ", "mu kz", [42, 48, 42, 35, 38, 56], 255, 50, "spe1", 2, "surudoi nigeashi", 0.5, "y_tori1", 0.3, 1.7, "1 butsu;4 suna;8 tsutsuku;12 hayate;17 kaze;23 tsubasa;29 kousoku;36 tsubame", "lv18:11", "頭の札は、生まれたとき風にもらったもの。強い風の日ほど、よろこんで外に出る。"],
        [11, "ヤッコドリ", "たこヨリビ", "mu kz", [62, 66, 56, 48, 50, 76], 120, 113, "spe2", 2, "surudoi nigeashi", 0.5, "y_tori2", 1, 18, "1 butsu;1 suna;1 tsutsuku;12 hayate;17 kaze;20 tsubasa;27 oikaze;34 kousoku;42 tsubame", "lv34:12", "尾のひもで風向きを読む。糸がついていないのは、だれの物でもないしるし。"],
        [12, "オオダコワシ", "おおだこヨリビ", "mu kz", [84, 90, 74, 68, 70, 100], 45, 212, "spe3", 2, "surudoi sugomi", 0.5, "y_tori3", 1.9, 44, "1 butsu;1 suna;1 tsutsuku;1 hayate;17 kaze;20 tsubasa;27 oikaze;36 kousoku;44 tsubame;52 sorawotobu;60 toubyou", "", "大凧のつばさで嵐の目に入り、つぎの日の天気を告げて回る。漁師はこの影を見て舟を出す。"],
        [13, "モチネズ", "もちヨリビ", "mu", [40, 54, 38, 26, 36, 66], 255, 51, "spe1", 1, "nigeashi hiroi", 0.5, "y_nezu1", 0.3, 3.5, "1 butsu;1 shippo;5 hayate;10 kamu;15 tataki;20 hanbun;26 oikaze;32 maeba;40 sutemi", "lv20:14", "つきたての餅のようにやわらかい。蔵の米をかじったあと、代わりにきな粉を置いていく。"],
        [14, "カガミモチネズ", "かがみもちヨリビ", "mu", [72, 82, 70, 40, 66, 76], 120, 145, "atk1 hp1", 1, "konjou hiroi", 0.5, "y_nezu2", 0.9, 24, "1 butsu;1 shippo;1 hayate;10 kamu;15 tataki;20 hanbun;24 marukunaru;30 oikaze;37 maeba;46 sutemi", "", "頭のみかんは一年に一度だけ替える。家に来た年は、戸口に福が残るといって大事にされる。"],
        [15, "クワノコ", "いもむしヨリビ", "ms", [46, 30, 36, 24, 26, 46], 255, 39, "hp1", 1, "shirase", 0.5, "y_imo1", 0.3, 2.9, "1 butsu;1 itohaki;9 mushikui", "lv7:16", "桑の葉の笠が気に入ると、食べずにとっておく。糸は細いのに、大人が引いても切れない。"],
        [16, "マユダマ", "まゆヨリビ", "ms", [52, 22, 58, 26, 30, 28], 120, 72, "def2", 1, "shizen", 0.5, "t_mayu", 0.5, 9.5, "1 butsu;1 itohaki;1 katai;7 katai", "lv10:17", "中で何をしているのか、だれも見たことがない。耳をあてると、機を織る音がする。"],
        [17, "ホムラガ", "ひとりがヨリビ", "ms hi", [62, 48, 52, 84, 76, 74], 45, 176, "spa2 spd1", 1, "fukugan hoteri", 0.5, "hitoriga", 1.4, 28, "1 kaze;10 hinoko;12 nemurikona;14 shibirekona;17 nenriki;22 gin;28 hidama;34 ayashii;40 chounomai;48 honoo", "", "羽の目玉もようは、あたためると燃えるように光る。灯に集まるのではなく、灯を守りに来る。"],
        [18, "ホタルン", "ほたるヨリビ", "ms hk", [48, 34, 42, 58, 52, 52], 190, 58, "spa1", 1, "fukugan nemurazu", 0.5, "t_hotaru", 0.4, 1.9, "1 butsu;1 senkou;6 hikari;11 kyuuketsu;16 hotarubi;21 nenriki;27 ayashii;34 gin;41 saiko", "lv22:19", "点いて消えるまでの間は、家族ごとに決まっている。はぐれても、またたきで見つけ出す。"],
        [19, "ホタルオウ", "あかしヨリビ", "ms hk", [70, 52, 66, 92, 80, 76], 75, 158, "spa2", 1, "fukugan nemurazu", 0.5, "y_hotaru2", 1.3, 25, "1 butsu;1 senkou;1 hikari;11 kyuuketsu;16 hotarubi;21 nenriki;24 itomaki;31 ayashii;39 gin;47 saiko", "", "夜道に立ち、またたきの数で行き先を教える。灯籠師がまだいない時代、道を守っていたのは彼らだった。"],
        [20, "ワタゲン", "わたげヨリビ", "ku", [50, 34, 46, 60, 60, 54], 200, 60, "spd1", 1, "hinata houshi", 0.5, "watage", 0.6, 1.2, "1 sui;1 hoeru;7 dokukona;9 nemurikona;11 shibirekona;17 yadori;23 miwaku;29 gigasui;36 sorabiimu;43 hanaarashi", "item:hinoishi:21", "綿毛をひとつ飛ばすたび、知らない土地の夢を見る。全部飛ばしても、次の朝には元どおり。"],
        [21, "ヨルヒマワリ", "ひまわりヨリビ", "ku hi", [76, 60, 70, 104, 86, 52], 60, 170, "spa3", 1, "hinata houshi", 0.5, "yomawari", 1.6, 14, "1 sui;1 hinoko;1 nemurikona;1 hiyori;34 hidama;42 sorabiimu;50 hanaarashi", "", "日が沈むと自分が日の代わりになろうとする。畑で育てると、夜でも麦がよくのびる。"],
        [22, "アブクン", "あぶくヨリビ", "mi", [52, 38, 46, 54, 54, 50], 200, 58, "spa1", 1, "mizunomi maipe", 0.5, "abuku", 0.4, 0.6, "1 awa;1 shippo;8 mizuteppo;13 ayashii;18 ukigumo;24 shiobuki;30 jikosaisei;38 oonami", "lv24:23", "泡のひとつひとつが、別のことを考えている。ときどき意見が割れて、本当に二つに割れる。"],
        [23, "ナミガシラ", "なみヨリビ", "mi", [82, 70, 74, 92, 78, 68], 75, 164, "spa2", 1, "mizunomi maipe", 0.5, "namigashira", 1.4, 80, "1 awa;1 mizuteppo;13 ayashii;18 ukigumo;24 shiobuki;28 takinobori;34 jikosaisei;42 oonami;50 hondo", "", "沖でいちばん高い波は、たいていこのヨリビ。サーフ板を持った人を見ると、わざと低くなる。"],
        [24, "コケイシ", "こけいしヨリビ", "iw ku", [50, 66, 88, 30, 44, 22], 200, 66, "def1", 2, "ganjou karappo", 0.5, "kokeishi", 0.7, 48, "1 butsu;1 katai;6 ishinage;11 tsuru;15 marukunaru;19 korogaru;24 yadori;30 iwanadare;36 gigasui;43 stone", "lv28:25", "川原でだれかが積んだ石に、苔とこころが生えたもの。崩れると、ゆっくり自分で積み直す。"],
        [25, "ヤマトウロウ", "いしどうろうヨリビ", "iw ku", [84, 100, 124, 54, 72, 34], 60, 178, "def2 atk1", 2, "ganjou karappo", 0.5, "y_kokeishi2", 1.8, 260, "1 butsu;1 katai;1 ishinage;11 tsuru;15 marukunaru;19 korogaru;24 yadori;32 iwanadare;39 jishin;47 stone", "", "参道に並ぶ石灯籠のうち、朝になると向きが変わっているものは、ほんとうは灯籠ではない。"],
        [26, "ツルハシモグ", "もぐらヨリビ", "tu", [44, 74, 46, 28, 38, 62], 190, 61, "atk1", 1, "sunakaki ganjou", 0.5, "mogura", 0.5, 11, "1 tsume;1 suna;7 dorokake;12 ishinage;17 hone;22 ana;28 kirisaku;34 iwanadare;41 jishin", "lv26:27", "帽子の角灯は拾いもの。鉱山の人とは古い付き合いで、昼どきには同じ所で休む。"],
        [27, "ホリゾコオヤカタ", "おやかたヨリビ", "tu ha", [80, 108, 76, 42, 62, 82], 60, 172, "atk2", 1, "sunakaki ganjou", 0.5, "y_mogura2", 1.2, 66, "1 tsume;1 suna;1 dorokake;12 ishinage;17 hone;22 ana;26 metaru;33 iwanadare;41 jishin;49 hagane", "", "落盤の音を半日前に聞きつけ、まわりを外へ追い立てる。怒っているのではなく、心配している。"],
        [28, "ロウコウモリ", "ろうそくヨリビ", "kz hi", [44, 46, 38, 56, 44, 62], 200, 57, "spe1", 1, "nemurazu moraibi", 0.5, "rokomori", 0.6, 3.8, "1 tsutsuku;1 chouon;6 hinoko;11 kaze;15 ayashii;20 kamu;25 onibi;31 bouhu;38 honoo", "lv25:29", "耳の先の火で洞くつの壁を読む。とけた蝋は寝床にかためて、少しずつ家を広げる。"],
        [29, "ショクダイオウ", "しょくだいヨリビ", "kz hi", [74, 68, 66, 92, 74, 88], 75, 170, "spa1 spe1", 1, "nemurazu moraibi", 0.5, "y_komori2", 1.5, 34, "1 tsutsuku;1 chouon;1 hinoko;11 kaze;15 ayashii;20 kamu;25 onibi;30 tsubasa;36 bouhu;45 honoo", "", "つばさを広げると、燭台の列のように火が並ぶ。洞くつの奥の宴に招かれた旅人の話がある。"],
        [30, "キリガサ", "からかさヨリビ", "ku re", [54, 60, 56, 56, 58, 40], 190, 64, "atk1", 1, "houshi amefura", 0.5, "kirigasa", 0.8, 8, "1 odorokasu;1 sui;7 shibirekona;13 kagekiri;18 yadori;24 noroi;30 gigasui;37 shadow", "", "破れた和傘に、森のきのこが宿った。雨の日に傘を忘れた子のうしろを、だまってついて歩く。"],
        [31, "カゲボウシ", "かげヨリビ", "ka", [48, 62, 46, 52, 46, 60], 190, 62, "atk1", 1, "nigeashi surudoi", 0.5, "kagebo", 0.5, 2, "1 odorokasu;1 niramu;8 suna;13 kagekiri;19 damashi;25 sabishii;31 aku;38 tsujigiri", "lv30:32", "夕方の長い影が、持ち主より先に帰ってきたもの。帽子をほめると、一日ついてくる。"],
        [32, "オオカゲボウシ", "おおかげヨリビ", "ka re", [82, 96, 72, 86, 72, 78], 60, 175, "atk2", 1, "sugomi surudoi", 0.5, "ookage", 2.1, 30, "1 odorokasu;1 niramu;1 suna;13 kagekiri;19 damashi;25 sabishii;34 aku;42 tsujigiri;50 michidure", "", "夜がいちばん深くなる時刻に背がのびる。大きな声で笑うが、ひとりになると帽子をつくろっている。"]
      ];
      YORI = {};
      DEX = [];
      for (const a of [...R, ...B_ROWS]) {
        const [no, name, cls, ty, base3, cat, exp, ev, gr, ab, fem, model2, ht, wt, mv, evo, text] = a;
        const evs = [0, 0, 0, 0, 0, 0];
        ev.split(" ").forEach((e) => {
          const m = /([a-z]+)(\d)/.exec(e);
          evs[["hp", "atk", "def", "spa", "spd", "spe"].indexOf(m[1])] = +m[2];
        });
        YORI[no] = { no, name, cls, types: ty.split(" "), base: base3, cat, exp, ev: evs, gr, ab: ab.split(" "), fem, model: model2, ht, wt, moves: mv.split(";").map((q) => {
          const [l, m] = q.trim().split(" ");
          return [+l, m];
        }), evo: evo ? evo.split(",").map((q) => {
          const p = q.split(":");
          return p[0] === "item" ? { item: p[1], to: +p[2] } : p[0] === "friend" ? { friend: 1, to: +p[1] } : { lv: +p[0].slice(2), to: +p[1] };
        }) : [], text };
        DEX.push(no);
      }
    }
  });

  // js/data/types.js
  var TYPES, C6, T;
  var init_types = __esm({
    "js/data/types.js"() {
      TYPES = {
        mu: ["無", "#8d8a80"],
        hi: ["火", "#d9552b"],
        mi: ["水", "#2f78c4"],
        ku: ["草", "#4c9a3f"],
        ra: ["雷", "#c99a12"],
        ko: ["氷", "#4fa9b8"],
        kb: ["拳", "#a5402f"],
        do: ["毒", "#86479b"],
        tu: ["土", "#a87a3a"],
        kz: ["風", "#6f86c9"],
        hk: ["光", "#d0609a"],
        ms: ["虫", "#7f9122"],
        iw: ["岩", "#8c7644"],
        re: ["霊", "#5c4f8f"],
        ry: ["竜", "#4a4fc0"],
        ka: ["影", "#4d4350"],
        ha: ["鋼", "#6d8296"]
      };
      C6 = {
        mu: "s/w iw ha/n re",
        hi: "s ku ko ms ha/w hi mi iw ry/n",
        mi: "s hi tu iw/w mi ku ry/n",
        ku: "s mi tu iw/w hi ku do kz ms ry ha/n",
        ra: "s mi kz/w ku ra ry/n tu",
        ko: "s ku tu kz ry/w hi mi ko ha/n",
        kb: "s mu ko iw ka ha/w do kz hk ms/n re",
        do: "s ku mi/w do tu iw re/n ha",
        tu: "s hi ra do iw ha/w ku ms/n kz",
        kz: "s ku kb ms/w ra iw ha/n",
        hk: "s re ka do/w hk ha ku/n",
        ms: "s ku hk ka/w hi kb do kz re ha/n",
        iw: "s hi ko kz ms/w kb tu ha/n",
        re: "s re hk/w ka/n mu",
        ry: "s ry/w ha/n",
        ka: "s re hk/w kb ka/n",
        ha: "s ko iw/w hi mi ra ha/n"
      };
      T = {};
      for (const a in C6) {
        const [s, w, n] = C6[a].split("/").map((x) => x.slice(1).trim().split(" ").filter(Boolean));
        T[a] = {};
        for (const d of s) T[a][d] = 2;
        for (const d of w) T[a][d] = 0.5;
        for (const d of n) T[a][d] = 0;
      }
    }
  });

  // js/models/yori6.js
  var yori6_exports = {};
  __export(yori6_exports, {
    canKagari: () => canKagari
  });
  var S6, C7, TAU6, hex, num, mix3, canKagari, done;
  var init_yori62 = __esm({
    "js/models/yori6.js"() {
      init_sdf();
      init_yori6();
      init_types();
      init_yori();
      init_yori2();
      init_yori3();
      init_yori4();
      init_yori5();
      S6 = Math.sin;
      C7 = Math.cos;
      TAU6 = 6.2832;
      hex = (h) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
      num = (c) => c.reduce((a, x) => a * 256 + Math.round(Math.max(0, Math.min(1, x)) * 255), 0);
      mix3 = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
      canKagari = (id) => {
        const y = YORI[id];
        return !!y && !y.evo.length && !/でんせつ|まぼろし/.test(y.cls);
      };
      done = /* @__PURE__ */ new Set();
      for (const y of Object.values(YORI)) {
        if (!canKagari(y.no) || done.has(y.model)) continue;
        const d = getModel(y.model);
        if (!d) continue;
        done.add(y.model);
        const T4 = hex(parseInt(TYPES[y.types[0]][1].slice(1), 16)), hot = num(mix3(T4, [1, 0.93, 0.72], 0.72)), mid = num(mix3(T4, [1, 0.62, 0.3], 0.35)), deep = num(mix3(T4, [0.08, 0.06, 0.16], 0.62));
        model("k_" + y.model, { ...d.opt, res: Math.round((d.opt.res || 48) * 1.25) }, (m, v) => {
          d.build(m, v);
          let x0 = 9, x1 = -9, y0 = 9, y1 = -9, z0 = 9, z1 = -9, top2 = null;
          const n = m.prims.length;
          for (const q of m.prims) {
            if (q.op) continue;
            const e = q.t === 2 ? Math.max(q.r1, q.r2) : Math.min(q.ext, Math.max(q.a || 0, q.bb || 0, q.cc || 0)), P5 = q.t === 2 ? [[q.cx + q.ax, q.cy + q.ay, q.cz + q.az], [q.cx + q.bx, q.cy + q.by, q.cz + q.bz]] : [[q.cx, q.cy, q.cz]];
            for (const [x, yy, z] of P5) {
              x0 = Math.min(x0, x - e);
              x1 = Math.max(x1, x + e);
              y0 = Math.min(y0, yy - e);
              z0 = Math.min(z0, z - e);
              z1 = Math.max(z1, z + e);
              if (yy + e > y1) y1 = yy + e;
              if (!top2 || Math.abs(x) < 0.12 && yy + e > top2[1]) top2 = [x, yy + e, z, q.bone];
            }
          }
          for (let i = 0; i < n; i++) {
            const q = m.prims[i], l = q.r * 0.3 + q.g * 0.59 + q.b * 0.11, c = mix3([q.r, q.g, q.b], l > 0.55 ? hex(hot) : hex(deep), l > 0.55 ? 0.26 : 0.4);
            q.r = c[0];
            q.g = c[1];
            q.b = c[2];
            if (q.glow > 0.2) q.glow *= 1.5;
          }
          const H = y1 - Math.max(0, y0), W = x1 - x0, R2 = Math.max(H * 0.5, W * 0.4), cy = Math.max(R2 * 1.02, (y0 + y1) / 2 + H * 0.08), zc = Math.max(z0 + (z1 - z0) * 0.3, z0) - R2 * 0.12, t = R2 * 0.055;
          m.bone("kgr", [0, cy, zc]).bone("kgf", [0, cy, zc]).bone("kgc", [top2[0], top2[1], top2[2]], m.bones[top2[3]]?.name || "root");
          m.on("kgr").k(0).col(deep, 0.1).torus(0, cy, zc, R2, t, { rot: [90, 0, 0] }).col(hot, 1).torus(0, cy, zc + t * 0.5, R2 * 0.9, t * 0.36, { rot: [90, 0, 0] });
          for (let i = 0; i < 8; i++) {
            const a = i / 8 * TAU6 + 0.39, x = S6(a), Y = C7(a), L = i % 2 ? 0.34 : 0.5;
            m.k(t * 0.6).col(mid, 0.8).cap(x * R2, cy + Y * R2, zc, x * R2 * (1 + L * 0.6), cy + Y * R2 * (1 + L * 0.6) + R2 * 0.05, zc, R2 * 0.11, R2 * 0.055).cap(x * R2 * (1 + L * 0.55), cy + Y * R2 * (1 + L * 0.55) + R2 * 0.05, zc, x * R2 * (1 + L * 0.7), cy + Y * R2 * (1 + L) + R2 * 0.16, zc, R2 * 0.06, R2 * 8e-3).k(0).col(hot, 1.2).ball(x * R2 * 1.06, cy + Y * R2 * 1.06, zc + R2 * 0.05, R2 * 0.075);
          }
          m.on("kgf").k(0);
          for (let i = 0; i < 3; i++) {
            const a = i / 3 * TAU6;
            m.col(hot, 1.2).ball(S6(a) * R2 * 1.32, cy + C7(a) * R2 * 1.32, zc, R2 * 0.06).col(mid, 0.8).cap(S6(a - 0.12) * R2 * 1.32, cy + C7(a - 0.12) * R2 * 1.32, zc, S6(a - 0.32) * R2 * 1.32, cy + C7(a - 0.32) * R2 * 1.32, zc, R2 * 0.042, R2 * 6e-3);
          }
          const s = Math.min(H, W) * 0.5;
          m.on("kgc").k(s * 0.02).col(15908938, 0.25);
          for (const [dx, h] of [[-0.17, 0.16], [0, 0.28], [0.17, 0.16]]) m.cap(top2[0] + dx * s, top2[1] - s * 0.03, top2[2], top2[0] + dx * s * 1.35, top2[1] + h * s, top2[2], s * 0.05, s * 0.012);
          m.k(0).col(hot, 1.3).ball(top2[0], top2[1] + s * 0.33, top2[2], s * 0.055).col(num(T4), 0.7).ball(top2[0], top2[1] + s * 0.05, top2[2] + s * 0.06, s * 0.045);
        }, (t, s) => {
          const o = d.anim ? d.anim(t, s) : { root: {} }, c = s.cast || 0;
          return { ...o, kgr: { r: [0, 0, S6(t * 0.7) * 0.1], s: 1 + S6(t * 2.6) * 0.025 + c * 0.12 }, kgf: { r: [0, 0, -t * 1.1 - c * t] }, kgc: { r: [0, 0, 0], s: 1 + S6(t * 3.3) * 0.06 } };
        });
      }
      model("tamago", { res: 72, h: 0.8 }, (m) => {
        const W = 16774364, R2 = 14702138, G = 15908938, A7 = 2832988, P5 = { paint: true };
        m.bone("b", [0, 0, 0]).on("b").k(0.02).col(W).ell(0, 0.42, 0, 0.33, 0.42, 0.33).ell(0, 0.34, 0, 0.345, 0.32, 0.345).k(0);
        for (const [y, r] of [[0.13, 0.285], [0.66, 0.285]]) m.col(R2).torus(0, y, 0, r, 0.032, P5).col(G, 0.2).torus(0, y + 0.045, 0, r + 5e-3, 0.014, P5);
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * 6.283;
          m.col(i % 2 ? A7 : R2).ell(Math.sin(a) * 0.34, 0.4 + i % 2 * 0.06, Math.cos(a) * 0.34, 0.05, 0.065, 0.06, P5);
        }
        m.col(16767370, 0.9).ell(0, 0.4, 0.34, 0.09, 0.11, 0.07, P5).col(16775392, 1.2).ell(0, 0.385, 0.36, 0.04, 0.06, 0.05, P5);
      }, (t) => ({ root: {}, b: { r: [0, 0, S6(t * 2) * 0.05] } }));
    }
  });

  // import("./**/*.js") in js/models/index.js
  var globImport_js;
  var init_ = __esm({
    'import("./**/*.js") in js/models/index.js'() {
      globImport_js = __glob({
        "./den.js": () => Promise.resolve().then(() => (init_den(), den_exports)),
        "./dragon.js": () => Promise.resolve().then(() => (init_dragon(), dragon_exports)),
        "./human.js": () => Promise.resolve().then(() => (init_human(), human_exports)),
        "./index.js": () => Promise.resolve().then(() => (init_models(), models_exports)),
        "./monsters1.js": () => Promise.resolve().then(() => (init_monsters1(), monsters1_exports)),
        "./monsters2.js": () => Promise.resolve().then(() => (init_monsters2(), monsters2_exports)),
        "./monsters3.js": () => Promise.resolve().then(() => (init_monsters3(), monsters3_exports)),
        "./people.js": () => Promise.resolve().then(() => (init_people(), people_exports)),
        "./props1.js": () => Promise.resolve().then(() => (init_props1(), props1_exports)),
        "./props2.js": () => Promise.resolve().then(() => (init_props2(), props2_exports)),
        "./props3.js": () => Promise.resolve().then(() => (init_props3(), props3_exports)),
        "./shops.js": () => Promise.resolve().then(() => (init_shops(), shops_exports)),
        "./tomo.js": () => Promise.resolve().then(() => (init_tomo(), tomo_exports)),
        "./yori.js": () => Promise.resolve().then(() => (init_yori(), yori_exports)),
        "./yori2.js": () => Promise.resolve().then(() => (init_yori2(), yori2_exports)),
        "./yori3.js": () => Promise.resolve().then(() => (init_yori3(), yori3_exports)),
        "./yori4.js": () => Promise.resolve().then(() => (init_yori4(), yori4_exports)),
        "./yori5.js": () => Promise.resolve().then(() => (init_yori5(), yori5_exports)),
        "./yori6.js": () => Promise.resolve().then(() => (init_yori62(), yori6_exports))
      });
    }
  });

  // js/models/index.js
  var models_exports = {};
  __export(models_exports, {
    ready: () => ready
  });
  var files, ready;
  var init_models = __esm({
    "js/models/index.js"() {
      init_();
      files = ["human", "people", "props1", "props2", "props3", "shops", "monsters1", "monsters2", "monsters3", "tomo", "dragon", "yori", "yori2", "yori3", "yori4", "yori5", "yori6", "den"];
      ready = Promise.all(files.map((f) => globImport_js(`./${f}.js`).catch((e) => console.warn("造形を読めない: " + f, e.message))));
    }
  });

  // js/engine/bake-worker.js
  init_sdf();
  init_models();
  onmessage = async (e) => {
    await ready;
    const { n, id, res, variant } = e.data;
    try {
      const m = bake(id, res, variant), o = { v: m.v, n: m.n, c: m.c, b: m.b, idx: m.idx, bones: m.bones, min: m.min, max: m.max, count: m.count, verts: m.verts };
      postMessage({ n, m: o });
    } catch (x) {
      postMessage({ n, err: x.message });
    }
  };
})();
