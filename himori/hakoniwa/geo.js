/* ハコニワギア : 面取りモデリング。
   すべての形状を「頂点色＋金属/粗さ/発光/エッジ」属性つきで1メッシュに結合する。 */
(function (g) {
  'use strict';
  const HG = g.HG, T = g.THREE, V3 = T.Vector3;
  T.ColorManagement.legacyMode = false;
  const UVS = 1 / 1.7;

  /* 仕上げ: 金属度, 粗さ, 発光, 塗装(1=欠けると地金), パネル模様の強さ */
  HG.FINISH = {
    paint: [0.3, 0.34, 0, 1, 1], satin: [0.1, 0.52, 0, 1, 0.9], frame: [0.82, 0.44, 0, 0, 0.9], metal: [1, 0.24, 0, 0, 0.45],
    gold: [1, 0.22, 0, 0, 0.5], rubber: [0, 0.86, 0, 0, 0.25], plastic: [0, 0.4, 0, 0, 0.15], matte: [0, 0.8, 0, 0, 0.35],
    glass: [0.2, 0.06, 0, 0, 0], glow: [0, 0.4, 2.6, 0, 0], lamp: [0, 0.4, 4.5, 0, 0], cloth: [0, 0.95, 0, 0, 0], wood: [0, 0.6, 0, 0, 0.1]
  };

  const _e = new T.Euler(), _q = new T.Quaternion(), ONE = new V3(1, 1, 1);
  function mat(p, r) {
    const m = new T.Matrix4();
    _e.set(r ? r[0] : 0, r ? r[1] : 0, r ? r[2] : 0);
    m.compose(new V3(p[0], p[1], p[2]), _q.setFromEuler(_e), ONE);
    return m;
  }
  const AX = { x: mat([0, 0, 0], [0, 0, -Math.PI / 2]), z: mat([0, 0, 0], [Math.PI / 2, 0, 0]) };

  class Part {
    constructor(pal) {
      this.pal = pal;
      this.P = []; this.N = []; this.U = []; this.C = []; this.M = []; this.E = []; this.I = [];
      this.m = new T.Matrix4();
      this.k = 0;
    }
    at(p, r, fn) { const old = this.m; this.m = old.clone().multiply(mat(p, r)); fn(this); this.m = old; return this; }
    both(fn) { fn(1); fn(-1); return this; }

    look(c, o) {
      const e = this.pal[c];
      if (!e) throw new Error('palette ' + c);
      const f = HG.FINISH[e.f], col = e.lin || (e.lin = new T.Color(e.c));
      this.k++;
      return { r: col.r, g: col.g, b: col.b, me: f[0], ro: o && o.ro !== undefined ? o.ro : f[1], gl: o && o.g !== undefined ? o.g * 0.55 : f[2], pt: f[3], de: o && o.d !== undefined ? o.d : f[4], ou: (this.k * 0.618) % 1, ov: (this.k * 0.383) % 1 };
    }
    vert(p, n, u, v, L, edge) {
      const i = this.P.length / 3;
      this.P.push(p.x, p.y, p.z); this.N.push(n.x, n.y, n.z); this.U.push(u, v);
      this.C.push(L.r, L.g, L.b); this.M.push(L.me, L.ro, L.gl, edge); this.E.push(edge ? 0 : L.de, L.pt);
      return i;
    }
    local(x, y, z, o) {
      const m = this.m.clone().multiply(mat([x || 0, y || 0, z || 0], o && o.r));
      if (o && o.ax) m.multiply(AX[o.ax]);
      return m;
    }

    /* 閉じた多面体を面取りして追加。面は法線を保ち、面取り部だけ法線が補間される */
    poly(V, F, bevel, L, M) {
      let min = 1e9;
      const vs = V.map(v => new V3(v[0], v[1], v[2]));
      F.forEach(f => f.forEach((a, i) => { min = Math.min(min, vs[a].distanceTo(vs[f[(i + 1) % f.length]])); }));
      const b = Math.min(bevel, min * 0.42), rot = new T.Matrix3().setFromMatrix4(M);
      const edges = new Map(), around = new Map();
      const e1 = new V3(), e2 = new V3(), cr = new V3();
      F.forEach((f, fi) => {
        const n = new V3(), m = f.length;
        for (let i = 0; i < m; i++) { const a = vs[f[i]], c = vs[f[(i + 1) % m]]; n.x += (a.y - c.y) * (a.z + c.z); n.y += (a.z - c.z) * (a.x + c.x); n.z += (a.x - c.x) * (a.y + c.y); }
        n.normalize();
        const ax = Math.abs(n.x) > Math.abs(n.y) ? (Math.abs(n.x) > Math.abs(n.z) ? 0 : 2) : (Math.abs(n.y) > Math.abs(n.z) ? 1 : 2);
        const wn = n.clone().applyMatrix3(rot), pts = [], flat = [], bev = [];
        let reflex = false;
        for (let i = 0; i < m; i++) {
          const v = vs[f[i]];
          e1.copy(vs[f[(i + m - 1) % m]]).sub(v).normalize();
          e2.copy(vs[f[(i + 1) % m]]).sub(v).normalize();
          const s = cr.crossVectors(e2, e1).dot(n);
          if (s < -0.01) reflex = true;
          const q = v.clone().addScaledVector(e1.add(e2), (b / Math.max(0.12, Math.abs(s))) * (s < 0 ? -1 : 1));
          pts.push(q);
          const u = (ax === 0 ? q.z : q.x) * UVS + L.ou, w = (ax === 1 ? q.z : q.y) * UVS + L.ov;
          const wp = q.clone().applyMatrix4(M);
          flat.push(this.vert(wp, wn, u, w, L, 0));
          if (b > 0) { const k = this.vert(wp, wn, u, w, L, 1); bev.push(k); if (!around.has(f[i])) around.set(f[i], []); around.get(f[i]).push({ fi, k, next: f[(i + 1) % m], prev: f[(i + m - 1) % m], p: wp, n: wn }); }
        }
        if (reflex) {
          const a = ax === 0 ? 'y' : ax === 1 ? 'z' : 'x', c = ax === 0 ? 'z' : ax === 1 ? 'x' : 'y', sg = ax === 0 ? n.x : ax === 1 ? n.y : n.z;
          const two = pts.map(p => new T.Vector2(p[a], sg > 0 ? p[c] : -p[c]));
          T.ShapeUtils.triangulateShape(two, []).forEach(t => this.I.push(flat[t[0]], flat[t[1]], flat[t[2]]));
        } else for (let i = 1; i < m - 1; i++) this.I.push(flat[0], flat[i], flat[i + 1]);
        if (b > 0) for (let i = 0; i < m; i++) edges.set(f[i] + '_' + f[(i + 1) % m], [bev[i], bev[(i + 1) % m]]);
      });
      if (b <= 0) return this;
      edges.forEach((v, key) => {
        const [a, c] = key.split('_').map(Number);
        const t = edges.get(c + '_' + a);
        if (!t || a > c) return;
        this.I.push(v[0], t[1], t[0], v[0], t[0], v[1]);
      });
      around.forEach(list => {
        if (list.length < 3) return;
        const order = [list[0]];
        while (order.length < list.length) {
          const cur = order[order.length - 1], nx = list.find(q => q.prev === cur.next && !order.includes(q));
          if (!nx) break;
          order.push(nx);
        }
        if (order.length < 3) return;
        const sum = new V3(); order.forEach(q => sum.add(q.n));
        const c = new V3().crossVectors(order[1].p.clone().sub(order[0].p), order[2].p.clone().sub(order[0].p));
        const flip = c.dot(sum) < 0;
        for (let i = 1; i < order.length - 1; i++) flip ? this.I.push(order[0].k, order[i + 1].k, order[i].k) : this.I.push(order[0].k, order[i].k, order[i + 1].k);
      });
      return this;
    }

    /* o.t=[上面の倍率x,z,ずらしx,z]  o.f=[前面の倍率x,y,ずらしx,y] */
    box(c, w, h, d, x, y, z, o) {
      o = o || {};
      const V = [];
      for (const sy of [-1, 1]) for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        let px = (sx * w) / 2, py = (sy * h) / 2, pz = (sz * d) / 2;
        if (o.t && sy > 0) { px = px * o.t[0] + (o.t[2] || 0); pz = pz * o.t[1] + (o.t[3] || 0); }
        if (o.f && sz > 0) { px = px * o.f[0] + (o.f[2] || 0); py = py * o.f[1] + (o.f[3] || 0); }
        V.push([px, py, pz]);
      }
      const F = [[0, 1, 2, 3], [4, 7, 6, 5], [3, 2, 6, 7], [1, 0, 4, 5], [2, 1, 5, 6], [0, 3, 7, 4]];
      return this.poly(V, F, o.b === undefined ? 0.03 : o.b, this.look(c, o), this.local(x, y, z, o));
    }

    /* XYの輪郭をZ方向に押し出す。o.f=前面の倍率/ずらし, o.k=背面の倍率/ずらし */
    prism(c, pts, d, x, y, z, o) {
      o = o || {};
      let area = 0;
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
      if (area < 0) pts = pts.slice().reverse();
      const n = pts.length, f = o.f || [1, 1, 0, 0], k = o.k || [1, 1, 0, 0];
      const V = pts.map(p => [p[0] * k[0] + (k[2] || 0), p[1] * k[1] + (k[3] || 0), -d / 2]).concat(pts.map(p => [p[0] * f[0] + (f[2] || 0), p[1] * f[1] + (f[3] || 0), d / 2]));
      const F = [pts.map((_, i) => n + i), pts.map((_, i) => n - 1 - i)];
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; F.push([i, j, n + j, n + i]); }
      return this.poly(V, F, o.b === undefined ? 0.03 : o.b, this.look(c, o), this.local(x, y, z, o));
    }

    /* 輪郭 [[半径,高さ],...] をY軸まわりに回転。角は自動で面取り */
    lathe(c, prof, x, y, z, o) {
      o = o || {};
      const L = this.look(c, o), M = this.local(x, y, z, o), rot = new T.Matrix3().setFromMatrix4(M), S = o.s || 18;
      const b0 = o.b === undefined ? 0.02 : o.b, R = Math.max(...prof.map(p => p[0])), wrap = Math.max(1, Math.round(6.283 * R * UVS));
      const rings = [];
      let len = 0;
      for (let i = 0; i < prof.length - 1; i++) {
        const a = prof[i], q = prof[i + 1], dr = q[0] - a[0], dy = q[1] - a[1], l = Math.hypot(dr, dy);
        if (l < 1e-5) continue;
        const b = Math.min(b0, l * 0.42), nr = dy / l, ny = -dr / l;
        const s = a[0] < 1e-4 ? 0 : b, e = q[0] < 1e-4 ? 0 : b;
        rings.push([a[0] + (dr / l) * s, a[1] + (dy / l) * s, nr, ny, len + s], [q[0] - (dr / l) * e, q[1] - (dy / l) * e, nr, ny, len + l - e]);
        len += l;
      }
      const add = (r, edge) => {
        const out = [];
        for (let j = 0; j <= S; j++) {
          const t = (j / S) * Math.PI * 2, cs = Math.cos(t), sn = Math.sin(t);
          out.push(this.vert(new V3(r[0] * cs, r[1], r[0] * sn).applyMatrix4(M), new V3(r[2] * cs, r[3], r[2] * sn).applyMatrix3(rot), (j / S) * wrap + L.ou, r[4] * UVS + L.ov, L, edge));
        }
        return out;
      };
      const strip = (p, q) => { for (let j = 0; j < S; j++) this.I.push(p[j], q[j], q[j + 1], p[j], q[j + 1], p[j + 1]); };
      for (let i = 0; i < rings.length; i += 2) {
        strip(add(rings[i], 0), add(rings[i + 1], 0));
        if (i + 2 < rings.length) strip(add(rings[i + 1], 1), add(rings[i + 2], 1));
      }
      return this;
    }
    cyl(c, r0, r1, h, x, y, z, o) { return this.lathe(c, [[0, -h / 2], [r0, -h / 2], [r1, h / 2], [0, h / 2]], x, y, z, o); }
    /* 中空の筒(ノズル・銃口) */
    ring(c, r, ri, h, x, y, z, o) { return this.lathe(c, [[ri, -h / 2], [r, -h / 2], [r, h / 2], [ri, h / 2], [ri * 0.96, -h * 0.2], [0, -h * 0.2]], x, y, z, o); }

    geo(c, geo, sx, sy, sz, x, y, z, o) {
      const L = this.look(c, o), M = this.local(x, y, z, o), rot = new T.Matrix3().setFromMatrix4(M);
      const p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv, base = this.P.length / 3;
      for (let i = 0; i < p.count; i++) {
        this.vert(new V3(p.getX(i) * sx, p.getY(i) * sy, p.getZ(i) * sz).applyMatrix4(M), new V3(n.getX(i) / sx, n.getY(i) / sy, n.getZ(i) / sz).normalize().applyMatrix3(rot), u.getX(i) * 2 + L.ou, u.getY(i) + L.ov, L, 0);
      }
      for (let i = 0; i < geo.index.count; i++) this.I.push(base + geo.index.getX(i));
      return this;
    }
    sph(c, rx, ry, rz, x, y, z, o) { return this.geo(c, Part.SPH, rx, ry, rz, x, y, z, o); }
    tor(c, R, r, x, y, z, o) { const G = new T.TorusGeometry(R, r, 8, (o && o.s) || 28); return this.geo(c, G, 1, 1, 1, x, y, z, o && o.ax ? Object.assign({}, o, { ax: null, r: o.ax === 'y' ? [Math.PI / 2, 0, 0] : [0, Math.PI / 2, 0] }) : o); }
    tube(c, pts, r, o) {
      const cv = new T.CatmullRomCurve3(pts.map(p => new V3(p[0], p[1], p[2])));
      return this.geo(c, new T.TubeGeometry(cv, (o && o.n) || pts.length * 5, r, (o && o.s) || 7, false), 1, 1, 1, 0, 0, 0, o);
    }

    build() {
      const G = new T.BufferGeometry(), F = (a, n) => new T.Float32BufferAttribute(a, n);
      G.setAttribute('position', F(this.P, 3)); G.setAttribute('normal', F(this.N, 3)); G.setAttribute('uv', F(this.U, 2));
      G.setAttribute('color', F(this.C, 3)); G.setAttribute('aMat', F(this.M, 4)); G.setAttribute('aExt', F(this.E, 2));
      G.setIndex(this.P.length / 3 > 65535 ? new T.Uint32BufferAttribute(this.I, 1) : new T.Uint16BufferAttribute(this.I, 1));
      G.computeBoundingSphere();
      return G;
    }
    get empty() { return !this.P.length; }
  }
  Part.SPH = new T.SphereGeometry(1, 20, 14);
  HG.Part = Part;
})(window);
