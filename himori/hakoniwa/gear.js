/* ハコニワギア : 機体モデル武器・背中・脚の部品と関節アニメーション */
(function (g) {
  'use strict';
  const HG = g.HG, T = g.THREE, V3 = T.Vector3, PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

  const LOOK = {};
  Object.keys(HG.BODYC).forEach(k => { const q = HG.BODYC[k]; LOOK[k] = { A: q[0], B: q[1], C: q[2], G: q[3], E: q[4] }; }); ['aegis', 'colossa'].forEach(k => { LOOK[k].gold = 1; });
  function palette(body, col) {
    const q = LOOK[body], w = new T.Color(col);
    return {
      A: { c: q.A, f: 'armor' }, B: { c: q.B, f: q.gold ? 'gold' : 'armor' }, C: { c: q.C, f: 'armor' }, F: { c: 0x3b414d, f: 'iron' }, D: { c: 0x1c2028, f: 'dark' },
      M: { c: 0xb9c0cb, f: 'metal' }, K: { c: 0x15171b, f: 'rubber' }, G: { c: q.G, f: 'glow' }, E: { c: q.E, f: 'lamp' },
      W: { c: w.getHex(), lin: w.clone().multiplyScalar(0.62), f: 'armor' }, X: { c: w.getHex(), f: 'glow' }, Y: { c: 0xd8232a, f: 'paint' }
    };
  }
  HG.LOOK = LOOK;

  const R90 = [0, -PI / 2, 0];
  /* 横から見た輪郭 [[前後,上下],...] を左右方向に押し出す */
  const side = (P, c, pts, w, x, y, z, o) => P.prism(c, pts, w, x, y, z, Object.assign({ r: R90 }, o));
  const vents = (P, c, n, w, h, x, y, z, dy, o) => { for (let i = 0; i < n; i++) P.box(c, w, h, 0.05, x, y - i * dy, z, Object.assign({ b: 0.008 }, o)); };
  const bolt = (P, x, y, z, ax) => P.cyl('M', 0.026, 0.026, 0.03, x, y, z, { ax: ax || 'z', s: 6, b: 0.006 });

  const OCT = (() => { const G = new T.OctahedronGeometry(1); G.setIndex([...Array(G.attributes.position.count).keys()]); return G; })();

  /* ---------- 右腕メイン(肘から前方=+Z) ---------- */
  const MAIN = {
    pulse(P) { P.box('W', 0.25, 0.27, 0.72, 0, -0.05, 0.74, { f: [0.78, 0.72], b: 0.045 }); P.box('F', 0.17, 0.11, 0.56, 0, 0.12, 0.7); P.box('X', 0.05, 0.03, 0.44, 0, 0.185, 0.7, { b: 0 }); P.cyl('M', 0.062, 0.052, 0.6, 0, -0.04, 1.3, { ax: 'z', s: 14 }); P.ring('F', 0.1, 0.045, 0.2, 0, -0.04, 1.6, { ax: 'z' }); P.box('F', 0.1, 0.3, 0.17, 0, -0.27, 0.66, { r: [0.25, 0, 0] }); for (let i = 0; i < 3; i++) P.tor('X', 0.085, 0.014, 0, -0.04, 1.16 + i * 0.11, {}); P.both(s => { P.box('B', 0.03, 0.14, 0.4, s * 0.13, -0.05, 0.72, { b: 0.01 }); }); return 1.7; },
    rapid(P, S) { P.cyl('W', 0.2, 0.2, 0.42, 0, -0.03, 0.68, { ax: 'z' }); P.box('F', 0.3, 0.26, 0.34, 0, 0, 0.5, { b: 0.04 }); P.cyl('B', 0.19, 0.19, 0.2, -0.27, -0.12, 0.52, { ax: 'x', s: 20 }); P.cyl('F', 0.1, 0.1, 0.24, -0.27, -0.12, 0.52, { ax: 'x' }); P.tube('M', [[-0.27, 0.06, 0.56], [-0.14, 0.2, 0.62], [0, 0.17, 0.66]], 0.045, { s: 6 }); S.at([0, -0.03, 0], [0, 0, 0], q => { for (let i = 0; i < 6; i++) q.cyl('M', 0.034, 0.034, 0.86, Math.cos(i * PI / 3) * 0.105, Math.sin(i * PI / 3) * 0.105, 1.26, { ax: 'z', s: 9 }); q.cyl('F', 0.155, 0.155, 0.06, 0, 0, 1.0, { ax: 'z' }); q.cyl('F', 0.155, 0.155, 0.06, 0, 0, 1.36, { ax: 'z' }); q.cyl('W', 0.05, 0.05, 0.8, 0, 0, 1.2, { ax: 'z' }); }); S.axis = 'z'; S.py = -0.03; P.box('X', 0.2, 0.02, 0.2, 0, 0.18, 0.66, { b: 0 }); return 1.7; },
    scatter(P) { P.box('W', 0.42, 0.3, 0.62, 0, -0.02, 0.72, { f: [1.1, 1], b: 0.05 }); P.box('F', 0.3, 0.1, 0.5, 0, 0.17, 0.7); [[-0.12, 0.06], [0.12, 0.06], [-0.12, -0.1], [0.12, -0.1]].forEach(q => P.ring('M', 0.092, 0.066, 0.44, q[0], q[1], 1.2, { ax: 'z' })); P.box('F', 0.52, 0.4, 0.13, 0, -0.02, 1.06, { b: 0.035 }); P.both(s => { P.box('X', 0.02, 0.05, 0.3, s * 0.225, 0.02, 0.76, { b: 0 }); P.box('B', 0.08, 0.36, 0.16, s * 0.27, -0.02, 1.2, { b: 0.02 }); }); P.cyl('F', 0.075, 0.075, 0.34, 0, -0.24, 0.86, { ax: 'z' }); return 1.45; },
    rail(P) { P.box('W', 0.3, 0.36, 0.64, 0, -0.01, 0.68, { b: 0.05 }); P.box('F', 0.2, 0.14, 0.5, 0, 0.2, 0.62); P.both(s => P.box('M', 0.075, 0.2, 1.62, s * 0.1, -0.01, 1.72, { f: [0.6, 0.55], b: 0.02 })); P.box('X', 0.05, 0.05, 1.6, 0, -0.01, 1.68, { b: 0, g: 6 }); for (let i = 0; i < 5; i++) P.box(i % 2 ? 'F' : 'W', 0.32 - i * 0.022, 0.32 - i * 0.022, 0.1, 0, -0.01, 1.08 + i * 0.27, { b: 0.03 }); P.cyl('F', 0.07, 0.07, 0.34, 0, 0.32, 0.6, { ax: 'z' }); P.sph('X', 0.045, 0.045, 0.03, 0, 0.32, 0.78); P.tube('K', [[0.16, 0.1, 0.42], [0.26, -0.05, 0.6], [0.16, -0.12, 0.9]], 0.03); return 2.55; },
    bee(P) { const h = (r, a) => [...Array(6).keys()].map(i => [Math.cos(i * PI / 3 + a) * r, Math.sin(i * PI / 3 + a) * r]); P.prism('W', h(0.3, 0), 0.52, 0, -0.02, 0.8, { f: [1.08, 1.08], k: [0.7, 0.7], b: 0.04 }); P.prism('F', h(0.27, 0), 0.06, 0, -0.02, 1.07, { b: 0.02 }); [[0, 0]].concat(h(0.17, PI / 6)).forEach(q => { P.prism('K', h(0.085, 0), 0.06, q[0], q[1] - 0.02, 1.1, { b: 0.012 }); P.prism('X', h(0.05, 0), 0.05, q[0], q[1] - 0.02, 1.12, { b: 0.01, g: 4 }); }); P.both(s => { P.prism('G', [[0, 0], [s * 0.46, 0.22], [s * 0.54, 0.06], [s * 0.16, -0.06]], 0.02, s * 0.12, 0.2, 0.66, { r: [0.5, 0, 0], b: 0.005, g: 1.4 }); }); for (let i = 0; i < 3; i++) P.lathe('K', [[0.2, -0.03], [0.285 - i * 0.03, -0.03], [0.285 - i * 0.03, 0.03], [0.2, 0.03]], 0, -0.02, 0.72 - i * 0.1, { ax: 'z', s: 6, r: [0, 0, PI / 6] }); return 1.2; },
    disc(P, S) { P.box('W', 0.3, 0.2, 0.62, 0, -0.03, 0.62, { b: 0.045 }); P.both(s => { P.box('F', 0.07, 0.12, 0.92, s * 0.25, -0.02, 1.02, { f: [0.6, 0.7], b: 0.02 }); P.box('X', 0.02, 0.03, 0.7, s * 0.29, -0.02, 1.0, { b: 0 }); }); S.at([0, 0.04, 1.06], [0, 0, 0], q => { q.lathe('M', [[0, -0.04], [0.26, -0.03], [0.36, 0], [0.26, 0.03], [0, 0.04]], 0, 0, 0, { s: 28, b: 0.01 }); q.tor('X', 0.3, 0.018, 0, 0.012, 0, { ax: 'y' }); for (let i = 0; i < 8; i++) q.box('M', 0.1, 0.02, 0.12, Math.cos(i * PI / 4) * 0.37, 0, Math.sin(i * PI / 4) * 0.37, { r: [0, -i * PI / 4 + 0.5, 0], b: 0.006 }); q.cyl('W', 0.09, 0.07, 0.07, 0, 0.05, 0, {}); }); S.axis = 'y'; S.c = [0, 0.04, 1.06]; return 1.5; },
    burner(P) { P.both(s => P.lathe('W', [[0, -0.26], [0.08, -0.26], [0.12, -0.2], [0.12, 0.2], [0.08, 0.26], [0, 0.26]], s * 0.14, 0.17, 0.52, { ax: 'z' })); P.box('F', 0.26, 0.24, 0.5, 0, -0.04, 0.66, { b: 0.04 }); P.cyl('M', 0.12, 0.09, 0.42, 0, -0.04, 1.06, { ax: 'z' }); for (let i = 0; i < 4; i++) P.tor('F', 0.125, 0.018, 0, -0.04, 0.96 + i * 0.075, {}); P.ring('F', 0.18, 0.13, 0.24, 0, -0.04, 1.36, { ax: 'z' }); P.sph('X', 0.09, 0.09, 0.04, 0, -0.04, 1.36, { g: 9 }); P.both(s => P.tube('K', [[s * 0.14, 0.17, 0.78], [s * 0.2, 0.08, 0.94], [s * 0.1, -0.02, 1.08]], 0.03)); P.box('Y', 0.1, 0.05, 0.2, 0, 0.3, 0.52, { b: 0.01 }); return 1.5; },
    blade(P, S) { P.box('F', 0.19, 0.2, 0.4, 0, 0, 0.68, { b: 0.035 }); P.prism('W', [[-0.1, -0.26], [0.06, -0.12], [0.06, 0.12], [-0.1, 0.26], [-0.02, 0]], 0.18, 0, 0, 0.9, { r: R90, b: 0.025 }); P.both(s => P.box('W', 0.05, 0.3, 0.22, s * 0.1, 0, 0.84, { f: [1, 0.5], b: 0.015 })); P.box('X', 0.06, 0.08, 0.08, 0, 0, 0.98, { b: 0.01 }); S.at([0, 0, 0.98], [0, 0, 0], q => { side(q, 'X', [[0, -0.09], [0, 0.09], [1.35, 0.1], [1.72, 0]], 0.035, 0, 0, 0, { b: 0.012, g: 3.4 }); }); S.axis = 'blade'; S.c = [0, 0, 0.98]; return 2.3; },
    twin(P) { P.box('W', 0.44, 0.22, 0.56, 0, 0, 0.64, { b: 0.05 }); P.box('F', 0.2, 0.12, 0.46, 0, 0.15, 0.6); P.both(s => { P.box('W', 0.13, 0.17, 0.72, s * 0.17, 0, 1.06, { f: [0.7, 0.7], b: 0.03 }); P.ring('M', 0.075, 0.045, 0.34, s * 0.17, 0, 1.5, { ax: 'z', s: 14 }); P.box('X', 0.02, 0.05, 0.56, s * 0.24, 0, 1.0, { b: 0, g: 4 }); P.prism('F', [[s * 0.2, 0.08], [s * 0.42, 0.24], [s * 0.36, 0.02]], 0.24, 0, 0, 0.7, { b: 0.015 }); }); P.sph('X', 0.05, 0.05, 0.05, 0, 0.02, 0.96, { g: 6 }); return 1.68; },
    orb(P) { P.box('W', 0.3, 0.28, 0.5, 0, 0, 0.6, { b: 0.05 }); P.sph('X', 0.17, 0.17, 0.17, 0, 0, 1.12, { g: 3.4 }); P.tor('M', 0.24, 0.03, 0, 0, 1.12, {}); [0, 1, 2].forEach(i => { const a = i * PI * 2 / 3 + PI / 2; P.box('W', 0.08, 0.1, 0.7, Math.cos(a) * 0.24, Math.sin(a) * 0.24, 1.1, { r: [-Math.sin(a) * 0.12, Math.cos(a) * 0.12, a], b: 0.02 }); P.box('F', 0.06, 0.05, 0.12, Math.cos(a) * 0.2, Math.sin(a) * 0.2, 1.5, { b: 0.012 }); }); P.cyl('F', 0.13, 0.16, 0.16, 0, 0, 0.88, { ax: 'z' }); return 1.6; },
    gaunt(P) { P.box('W', 0.46, 0.42, 0.52, 0, 0, 0.66, { f: [1.12, 1.12], b: 0.08 }); P.box('F', 0.5, 0.12, 0.3, 0, 0.2, 0.66, { b: 0.03 }); [-1.5, -0.5, 0.5, 1.5].forEach(i => { P.box('W', 0.11, 0.17, 0.26, i * 0.125, 0.09, 1.04, { b: 0.035 }); P.box('F', 0.1, 0.16, 0.14, i * 0.125, -0.06, 1.06, { b: 0.03 }); }); P.box('W', 0.13, 0.13, 0.3, -0.29, -0.06, 0.94, { r: [0, 0.35, 0], b: 0.035 }); P.ring('X', 0.12, 0.09, 0.05, 0, 0.27, 0.66, { g: 5 }); P.both(s => P.cyl('M', 0.05, 0.05, 0.4, s * 0.25, -0.12, 0.62, { ax: 'z' })); return 1.25; },
    fang(P) { P.box('F', 0.2, 0.2, 0.5, 0, -0.02, 0.62, { b: 0.04 }); P.prism('W', [[-0.18, -0.04], [-0.24, 0.12], [0, 0.26], [0.24, 0.12], [0.18, -0.04]], 0.66, 0, 0, 0.86, { f: [0.5, 0.5, 0, 0.02], b: 0.04 }); P.prism('W', [[-0.15, -0.08], [0.15, -0.08], [0.1, -0.2], [-0.1, -0.2]], 0.56, 0, 0, 0.84, { f: [0.6, 0.6, 0, 0.02], b: 0.03 }); P.both(s => { P.box('X', 0.05, 0.03, 0.08, s * 0.16, 0.14, 0.94, { r: [0, 0, s * 0.4], b: 0, g: 6 }); [0, 1, 2].forEach(i => P.lathe('M', [[0, -0.1], [0.026, 0], [0, 0]], s * 0.09, 0.0, 0.9 + i * 0.1, { s: 6, b: 0 })); side(P, 'W', [[0, 0], [-0.1, 0.12], [-0.5, 0.26], [-0.3, 0.02]], 0.05, s * 0.16, 0.12, 0.7, { r: [0, -PI / 2 - s * 0.25, 0], b: 0.015 }); }); P.sph('X', 0.07, 0.05, 0.06, 0, -0.03, 1.1, { g: 8 }); return 1.4; }
  };

  const SUB = {
    arc(P) { P.ring('W', 0.21, 0.15, 0.52, 0, 0.1, 0.74, { ax: 'z', r: [-0.3, 0, 0] }); P.lathe('F', [[0.2, -0.05], [0.24, -0.05], [0.24, 0.05], [0.2, 0.05]], 0, 0.14, 0.86, { ax: 'z', r: [-0.3, 0, 0] }); P.sph('X', 0.13, 0.13, 0.13, 0, 0.14, 0.86, { g: 1.6 }); P.box('F', 0.2, 0.16, 0.4, 0, -0.08, 0.6); },
    liner(P) { P.box('W', 0.26, 0.24, 0.6, 0, 0.02, 0.66, { b: 0.045 }); P.ring('M', 0.12, 0.085, 0.6, 0, 0.02, 1.12, { ax: 'z' }); P.cyl('X', 0.07, 0.01, 0.14, 0, 0.02, 1.4, { ax: 'z', g: 2 }); P.both(s => P.box('F', 0.04, 0.18, 0.5, s * 0.14, 0.02, 1.04, { b: 0.012 })); },
    cluster(P) { P.cyl('W', 0.25, 0.27, 0.44, 0, 0.02, 0.72, { ax: 'z', s: 20 }); [0, 1, 2, 3, 4].forEach(i => { const a = i * PI * 0.4 + 0.3; P.ring('F', 0.085, 0.06, 0.14, Math.cos(a) * 0.155, 0.02 + Math.sin(a) * 0.155, 0.96, { ax: 'z', s: 12 }); P.sph('X', 0.055, 0.055, 0.055, Math.cos(a) * 0.155, 0.02 + Math.sin(a) * 0.155, 0.97, { g: 1.8 }); }); P.cyl('M', 0.05, 0.05, 0.1, 0, 0.02, 0.97, { ax: 'z' }); },
    mine(P) { P.box('F', 0.2, 0.2, 0.5, 0, 0, 0.62); [0, 1, 2].forEach(i => { P.lathe('D', [[0, -0.05], [0.2, -0.05], [0.23, 0], [0.18, 0.05], [0, 0.06]], 0.17, 0.0, 0.46 + i * 0.24, { ax: 'x', s: 20 }); P.sph('X', 0.05, 0.05, 0.05, 0.235, 0, 0.46 + i * 0.24, { g: 5 }); }); P.box('W', 0.12, 0.3, 0.78, 0.06, 0, 0.7, { b: 0.03 }); },
    pillar(P) { P.box('W', 0.32, 0.32, 0.44, 0, 0, 0.6, { f: [1.15, 1.15], b: 0.06 }); [0, 1, 2].forEach(i => { const a = i * PI * 2 / 3 + PI / 2; P.box('M', 0.07, 0.07, 0.42, Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.98, { r: [-Math.sin(a) * -0.18, Math.cos(a) * -0.18, a], f: [0.3, 0.3], b: 0.012 }); }); P.sph('X', 0.1, 0.1, 0.1, 0, 0, 0.88, { g: 8 }); P.lathe('F', [[0.12, -0.03], [0.2, -0.03], [0.2, 0.03], [0.12, 0.03]], 0, 0, 0.83, { ax: 'z' }); },
    frost(P) { P.lathe('B', [[0, -0.28], [0.13, -0.28], [0.17, -0.2], [0.17, 0.2], [0.13, 0.28], [0, 0.28]], 0, 0.12, 0.62, { ax: 'z' }); [-1, 0, 1].forEach(i => P.tor('X', 0.175, 0.02, 0, 0.12, 0.62 + i * 0.12, { g: 3 })); P.box('F', 0.18, 0.14, 0.44, 0, -0.06, 0.6); P.ring('M', 0.12, 0.07, 0.24, 0, 0.08, 1.0, { ax: 'z' }); P.both(s => P.geo('X', OCT, 0.04, 0.04, 0.16, s * 0.12, 0.08, 1.06, { g: 1.2 })); },
    gravity(P) { P.box('F', 0.24, 0.24, 0.4, 0, 0, 0.56, { b: 0.04 }); P.tor('W', 0.24, 0.05, 0, 0, 0.94, {}); P.tor('X', 0.24, 0.018, 0, 0, 0.99, { g: 4 }); P.sph('X', 0.1, 0.1, 0.1, 0, 0, 0.94, { g: 5 }); [0, 1, 2].forEach(i => { const a = i * PI * 2 / 3 + PI / 2; P.box('M', 0.06, 0.06, 0.34, Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.78, { b: 0.012 }); }); }
  };

  /* ---------- 背中 (原点=背面の取付部, 後方=-Z) ---------- */
  const podBack = n => P => { P.box('F', 0.42, 0.34, 0.2, 0, 0, -0.1, { b: 0.04 }); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.32; P.at([x, 0.34, -0.26], [-0.5, 0, -x * 0.7], q => { q.cyl('W', 0.15, 0.17, 0.5, 0, 0, 0, { s: 16 }); q.ring('F', 0.175, 0.13, 0.1, 0, 0.25, 0, { s: 16 }); q.sph('X', 0.115, 0.115, 0.115, 0, 0.27, 0, { g: 3 }); }); } };
  const BACK = {
    drone(P) { P.box('F', 0.5, 0.34, 0.2, 0, 0.02, -0.1, { b: 0.04 }); P.both(s => { P.lathe('W', [[0, -0.05], [0.2, -0.04], [0.24, 0], [0.18, 0.06], [0, 0.09]], s * 0.34, 0.26, -0.18, { r: [-0.7, 0, -s * 0.3], s: 20 }); P.sph('X', 0.05, 0.05, 0.05, s * 0.34, 0.31, -0.24, { g: 7 }); P.box('M', 0.06, 0.3, 0.06, s * 0.24, 0.12, -0.14, { r: [0, 0, -s * 0.5] }); }); },
    shield(P) { P.box('F', 0.4, 0.3, 0.2, 0, 0, -0.1, { b: 0.04 }); [-1, 0, 1].forEach(q => { P.prism('W', [[-0.13, -0.3], [0.13, -0.3], [0.19, 0.1], [0, 0.4], [-0.19, 0.1]], 0.07, q * 0.34, 0.14 - Math.abs(q) * 0.06, -0.24, { r: [0.12, 0, -q * 0.42], b: 0.022 }); P.geo('X', OCT, 0.05, 0.12, 0.05, q * 0.34, 0.14 - Math.abs(q) * 0.06, -0.29, { r: [0.12, 0, -q * 0.42], g: 5 }); }); },
    missile(P) { P.box('F', 0.4, 0.3, 0.2, 0, 0, -0.1, { b: 0.04 }); P.both(s => { P.box('M', 0.08, 0.36, 0.1, s * 0.26, 0.26, -0.16, { r: [0, 0, -s * 0.3] }); P.at([s * 0.42, 0.56, -0.1], [-0.35, 0, 0], q => { q.box('W', 0.4, 0.36, 0.5, 0, 0, 0, { b: 0.04 }); q.box('F', 0.42, 0.38, 0.08, 0, 0, 0.2, { b: 0.02 }); [-1, 0, 1].forEach(i => [-1, 1].forEach(j => { q.ring('D', 0.058, 0.045, 0.1, i * 0.12, j * 0.085, 0.24, { ax: 'z', s: 12 }); q.cyl('Y', 0.04, 0.008, 0.09, i * 0.12, j * 0.085, 0.27, { ax: 'z', s: 10 }); })); }); }); },
    repair(P) { P.box('F', 0.46, 0.4, 0.2, 0, 0.02, -0.1, { b: 0.04 }); P.both(s => P.lathe('B', [[0, -0.3], [0.09, -0.3], [0.13, -0.22], [0.13, 0.22], [0.09, 0.3], [0, 0.3]], s * 0.2, 0.08, -0.26, {})); P.box('W', 0.26, 0.3, 0.12, 0, 0.1, -0.32, { b: 0.03 }); P.box('X', 0.17, 0.05, 0.03, 0, 0.1, -0.39, { b: 0.005 }); P.box('X', 0.05, 0.17, 0.03, 0, 0.1, -0.39, { b: 0.005 }); P.both(s => P.tube('M', [[s * 0.2, 0.4, -0.22], [s * 0.42, 0.62, -0.2], [s * 0.5, 0.44, 0.02]], 0.028)); P.both(s => P.sph('X', 0.045, 0.045, 0.045, s * 0.5, 0.42, 0.04)); },
    decoy(P) { P.box('F', 0.36, 0.3, 0.2, 0, 0, -0.1, { b: 0.04 }); P.tor('W', 0.33, 0.045, 0, 0.2, -0.26, {}); P.tor('X', 0.26, 0.014, 0, 0.2, -0.26, { g: 4 }); P.geo('X', OCT, 0.09, 0.18, 0.09, 0, 0.2, -0.26, { g: 3 }); [0, 1, 2, 3].forEach(i => { const a = i * PI / 2 + PI / 4; P.geo('B', OCT, 0.06, 0.13, 0.04, Math.cos(a) * 0.42, 0.2 + Math.sin(a) * 0.42, -0.26, { r: [0, 0, a - PI / 2] }); }); },
    jet(P) { P.box('F', 0.44, 0.4, 0.24, 0, 0.04, -0.1, { b: 0.05 }); P.both(s => { P.lathe('W', [[0, 0.44], [0.1, 0.4], [0.17, 0.24], [0.17, -0.18], [0.12, -0.26], [0, -0.26]].reverse(), s * 0.27, 0.08, -0.3, { s: 20 }); P.ring('M', 0.15, 0.11, 0.2, s * 0.27, -0.28, -0.3, { r: [PI, 0, 0] }); P.lathe('C', [[0.16, -0.03], [0.185, -0.03], [0.185, 0.03], [0.16, 0.03]], s * 0.27, 0.2, -0.3, { s: 20, b: 0.006 }); P.prism('W', [[0, 0], [s * 0.5, 0.06], [s * 0.62, -0.16], [0, -0.26]], 0.05, s * 0.4, 0.16, -0.32, { r: [0, s * 0.3, 0], b: 0.015 }); }); },
    emp(P) { P.box('F', 0.4, 0.32, 0.2, 0, 0, -0.1, { b: 0.04 }); P.cyl('F', 0.09, 0.07, 0.5, 0, 0.36, -0.24, {}); [0, 1, 2].forEach(i => { P.tor('W', 0.24 - i * 0.05, 0.034, 0, 0.26 + i * 0.13, -0.24, { ax: 'y' }); P.tor('X', 0.24 - i * 0.05, 0.012, 0, 0.3 + i * 0.13, -0.24, { ax: 'y', g: 5 }); }); P.sph('X', 0.075, 0.075, 0.075, 0, 0.66, -0.24, { g: 7 }); }
  };

  /* ---------- 脚の部品 : 型の脚に付け足す推進器や車輪。1=すね側 2=足側 ---------- */
  function coil(P, c, r, h, turns, x, y, z) { const a = []; for (let i = 0; i <= turns * 10; i++) { const t = i / 10 * PI * 2; a.push([x + Math.cos(t) * r, y - (i / (turns * 10)) * h, z + Math.sin(t) * r]); } P.tube(c, a, 0.018, { n: turns * 14, s: 6 }); }
  const LMOD = {
    std: [null, null],
    sprint: [null, P => P.both(s => { P.cyl('K', 0.1, 0.1, 0.06, s * 0.13, -0.16, -0.16, { ax: 'x', s: 18, b: 0.016 }); P.cyl('M', 0.055, 0.055, 0.07, s * 0.135, -0.16, -0.16, { ax: 'x', s: 12 }); P.cyl('K', 0.075, 0.075, 0.05, s * 0.13, -0.185, 0.2, { ax: 'x', s: 16, b: 0.014 }); })],
    spring: [P => { P.cyl('M', 0.03, 0.03, 0.44, 0, -0.34, -0.26, { s: 10 }); coil(P, 'C', 0.065, 0.36, 5, 0, -0.16, -0.26); P.box('F', 0.16, 0.06, 0.14, 0, -0.13, -0.22, { b: 0.015 }); P.box('F', 0.16, 0.06, 0.14, 0, -0.55, -0.22, { b: 0.015 }); }, P => P.loft('M', [[-0.05, 0.1, 0.1], [0, 0.13, 0.13], [0.03, 0.1, 0.1]], 0, -0.235, -0.1)],
    crawler: [null, P => P.both(s => { side(P, 'K', [[-0.28, -0.22], [-0.2, -0.26], [0.22, -0.26], [0.32, -0.2], [0.24, -0.1], [-0.2, -0.1]], 0.09, s * 0.16, 0, 0, { b: 0.02 }); [-0.16, 0.02, 0.2].forEach(z => P.cyl('M', 0.045, 0.045, 0.1, s * 0.165, -0.18, z, { ax: 'x', s: 12 })); })],
    quad: [null, P => [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => { P.loft('M', [[0, 0.03, 0.03], [0.14, 0.035, 0.03], [0.26, 0.015, 0.02]], a * 0.08, -0.14, b * 0.08, { ax: 'z', r: [0.5 * b > 0 ? 0.45 : PI - 0.45, a * b * 0.6, 0], s: 8 }); })],
    quick: [P => P.both(s => { side(P, 'C', [[0.04, -0.6], [-0.06, -0.48], [-0.34, -0.34], [-0.24, -0.56], [-0.06, -0.66]], 0.025, s * 0.15, 0, 0, { r: [0, -PI / 2 - s * 0.5, 0], b: 0.008 }); side(P, 'B', [[0.02, -0.66], [-0.08, -0.56], [-0.26, -0.5], [-0.18, -0.64]], 0.025, s * 0.15, 0, 0, { r: [0, -PI / 2 - s * 0.7, 0], b: 0.008 }); }), null],
    short: [P => P.both(s => { P.cyl('F', 0.055, 0.045, 0.2, s * 0.1, -0.36, -0.19, { s: 12 }); P.ring('M', 0.06, 0.045, 0.07, s * 0.1, -0.48, -0.19, { s: 12, r: [PI, 0, 0] }); P.sph('G', 0.03, 0.02, 0.03, s * 0.1, -0.49, -0.19, { g: 4 }); }), null],
    long: [P => P.both(s => { P.loft('W', [[-0.66, 0.045, 0.045], [-0.5, 0.065, 0.065], [0.0, 0.055, 0.055], [0.12, 0.02, 0.02]], s * 0.1, 0, -0.22, { s: 12 }); P.ring('M', 0.06, 0.045, 0.08, s * 0.1, -0.68, -0.22, { s: 12, r: [PI, 0, 0] }); }), null],
    hover: [P => P.both(s => P.ring('M', 0.05, 0.035, 0.06, s * 0.12, -0.6, -0.12, { s: 12, r: [PI, 0, 0] })), P => { P.loft('B', [[-0.04, 0.2, 0.26], [0.0, 0.25, 0.31], [0.05, 0.2, 0.26]], 0, -0.215, 0.05, { s: 20 }); P.loft('G', [[-0.02, 0.17, 0.22], [0.01, 0.19, 0.24]], 0, -0.265, 0.05, { s: 18, g: 5 }); }],
    wide: [P => P.both(s => P.prism('B', [[0, -0.1], [s * 0.1, -0.06], [s * 0.34, 0.1], [s * 0.26, -0.16], [s * 0.04, -0.3]], 0.03, s * 0.1, -0.1, -0.1, { r: [0, s * 0.5, 0], b: 0.01 })), null],
    boost: [P => { P.loft('W', [[-0.56, 0.085, 0.08], [-0.4, 0.12, 0.11], [-0.16, 0.1, 0.09], [-0.04, 0.04, 0.05]], 0, 0, -0.24, { s: 14 }); P.ring('M', 0.1, 0.08, 0.1, 0, -0.6, -0.24, { s: 16, r: [PI, 0, 0] }); P.sph('G', 0.06, 0.03, 0.06, 0, -0.62, -0.24, { g: 5 }); }, null],
    plus: [P => { P.box('W', 0.05, 0.18, 0.03, 0, -0.3, 0.2, { b: 0.01 }); P.box('W', 0.15, 0.06, 0.03, 0, -0.3, 0.2, { b: 0.01 }); P.loft('M', [[-0.03, 0.17, 0.2], [0, 0.19, 0.22], [0.03, 0.17, 0.2]], 0, -0.56, 0, { s: 18 }); }, null]
  };
  function mount(P) { P.box('F', 0.3, 0.3, 0.14, 0, 0, 0.0, { b: 0.03 }); P.both(s => P.ring('M', 0.075, 0.05, 0.16, s * 0.15, -0.3, -0.12, { r: [PI + 0.45, 0, 0], s: 14 })); }

  const cache = new Map();
  function geom(key, pal, fn) {
    if (!cache.has(key)) { const P = new HG.Part(pal), S = new HG.Part(pal), info = fn(P, S); cache.set(key, { g: P.build(), s: S.empty ? null : S.build(), info, axis: S.axis, c: S.c }); }
    return cache.get(key);
  }

  const CONE = new T.ConeGeometry(1, 1, 16, 4, true); CONE.translate(0, 0.5, 0);
  const _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _x = new V3(), _y = new V3(), _z = new V3(), _m = new T.Matrix4();

  class Gear {
    constructor(lo, opt) {
      opt = opt || {};
      this.lo = Object.assign({}, lo);
      const body = lo.body, bp = HG.part('body', body), B = HG.BODY3[bp.m || body], v = bp.v || 0, K = B.K, al = (k, id) => { const p = HG.part(k, id); return typeof p.m === 'string' ? p.m : id; }, Lg = this.L = Object.assign({ float: lo.legs === 'hover' ? 1 : 0 }, K), lm = LMOD[lo.legs] || LMOD.std;
      this.ua = K.ua || 0.46;
      const mainC = HG.part('main', lo.main).color, subC = HG.part('sub', lo.sub).color, backC = HG.part('back', lo.back).color;
      const pal = palette(body, mainC), pm = palette(body, mainC), ps = palette(body, subC), pb = palette(body, backC);
      this.mat = opt.mat || HG.uber(true);
      this.U = this.mat.userData.U; if (!opt.mat) this.U.tPanel = HG.shared.tArmor;
      this.own = !opt.mat;
      const G = () => new T.Group(), add = (p, geo) => { const m = new T.Mesh(geo, this.mat); m.castShadow = !opt.mat; m.receiveShadow = !opt.mat; p.add(m); return m; };
      this.size = HG.part('body', lo.body).size || 1; const root = this.root = G(), tilt = this.tilt = G(), hips = this.hips = G(), torso = this.torso = G(), head = this.head = G();
      root.add(tilt); tilt.add(hips); hips.add(torso);
      torso.position.y = K.ty || 0.2; head.position.set(0, K.hy, K.hz || 0); torso.add(head);
      add(hips, geom('pelvis' + body, pal, P => B.pelvis(P, v)).g);
      add(torso, geom('chest' + body, pal, P => B.chest(P, v)).g);
      add(head, geom('head' + body, pal, P => { P.cyl('F', 0.06, 0.07, 0.14, 0, 0.0, 0, { s: 12 }); B.head(P, v); }).g);
      this.arm = [-1, 1].map(s => {
        const up = G(), fo = G();
        up.position.set(s * K.sx, K.sy, K.sz || 0); fo.position.set(0, -this.ua, 0); torso.add(up); up.add(fo);
        add(up, geom('up' + s + body, pal, P => { B.up(P, s, v); B.pad(P, s, v); }).g);
        return { up, fo, s };
      });
      const main = geom('main' + lo.main + body, pm, (P, S) => { B.fore(P, -1, v); const k = K.gk || 0.78, c = [0, 0, 0.46]; let r; P.scale(k, c, p => { S.scale(k, c, q => { r = MAIN[al('main', lo.main)](p, q); }); }); if (S.c) S.c = S.c.map((n, i) => c[i] + (n - c[i]) * k); return c[2] + (r - c[2]) * k; });
      add(this.arm[0].fo, main.g);
      this.muzzle = new V3(0, -0.03, main.info);
      if (main.s) { this.spin = add(this.arm[0].fo, main.s); this.spinAxis = main.axis; if (main.axis !== 'z') { const c = main.c; main.s.done || main.s.translate(-c[0], -c[1], -c[2]); main.s.done = true; this.spin.position.set(c[0], c[1], c[2]); } }
      add(this.arm[1].fo, geom('sub' + lo.sub + body, ps, P => { B.fore(P, 1, v); P.scale(K.gk || 0.78, [0, 0, 0.46], p => SUB[al('sub', lo.sub)](p)); }).g);
      const back = this.back = G(); back.position.set(0, K.by || 0.5, K.bz); torso.add(back);
      add(back, geom('back' + lo.back + body, pb, P => P.scale(K.bk || 0.8, [0, 0, 0], p => { mount(p); const bk = HG.part('back', lo.back); (typeof bk.m === 'number' ? podBack(bk.m) : BACK[lo.back])(p); })).g);
      /* 脚 */
      this.legs = [];
      const key = lo.legs + body;
      for (let i = 0; i < 2; i++) {
        const leg = { i, thigh: G(), shin: G(), foot: G(), sx: i ? 1 : -1, sz: 0 }, s = leg.sx, ax = K.ax || 0;
        add(leg.thigh, geom('th' + s + body, pal, P => B.thigh(P, s, v)).g); add(leg.shin, geom('sh' + s + key, pal, P => { B.shin(P, s, v); if (lm[0]) P.scale(K.lk || 1, [0, -0.4, 0], lm[0]); }).g); add(leg.foot, geom('fo' + s + key, pal, P => { B.foot(P, s, v); if (lm[1]) P.scale(K.lk || 1, [0, -0.26, 0], lm[1]); }).g);
        tilt.add(leg.thigh, leg.shin, leg.foot);
        if (K.digi) { leg.meta = G(); add(leg.meta, geom('me' + s + key, pal, P => B.meta(P, s, v)).g); tilt.add(leg.meta); }
        this.legs.push(leg);
      }
      if (B.extra) B.extra(this, P => add(P.to, geom(P.key + body, pal, P.fn).g), v);
      /* 噴射炎 */
      this.jets = [];
      if (!opt.mat) {
        const col = LOOK[body].G, jet = (p, x, y, z, r, l, rx, kind) => { const m = new T.Mesh(CONE, HG.fx.plume(col)); m.position.set(x, y, z); m.rotation.x = rx; m.userData = { r, l, kind, k: 0 }; m.visible = false; p.add(m); this.jets.push(m); };
        [-1, 1].forEach(s => jet(back, s * 0.15, -0.36, -0.15, 0.06, 0.8, PI + 0.45, 'dash'));
        if (lo.back === 'jet') [-1, 1].forEach(s => jet(back, s * 0.27, -0.36, -0.3, 0.13, 1.5, PI, 'jet'));
      }
      this.hipY = Lg.hipY; this.phase = 0; this.t = Math.random() * 9; this.vx = this.vz = 0; this.crouch = 0; this.cv = 0; this.rec = 0; this.thr = 0; this.yaw = 0; this.air = 0; this.fall = 0; this.spinV = 0; this.wasAir = false; this.ax = this.az = 0; this.pose = 0; this.sw = 0; this.landed = false;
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
      const hy = this.hipY + bob + this.crouch - kneel - dash * 0.16 - this.pose * -0.01 + Math.sin(t * 1.9) * 0.012 + (L.float ? 0.1 + Math.sin(t * 2.6) * 0.05 : 0);
      const pit = clamp(this.vz * 0.02 + this.az * 0.0022, -0.42, 0.5) * (1 + dash * 0.6), rol = clamp(-this.vx * 0.018 - this.ax * 0.002, -0.42, 0.42) * (1 + dash * 0.6);
      this.hips.position.set(0, hy, 0); this.hips.rotation.set(pit * 0.6, 0, rol * 0.7);
      this.tk = damp(this.tk || 0, s.tackle || 0, 22, dt); this.hips.rotation.x += this.tk > 0 ? this.tk * 0.62 : this.tk * 0.3; if (s.land > 0) this.crouch = Math.min(this.crouch, -0.26);
      this.tilt.rotation.x = -1.42 * this.fall; this.tilt.position.set(0, 0.28 * this.fall, 0.35 * this.fall);
      /* 上半身 */
      const bl = s.blade > 0 ? 1 - s.blade / 0.34 : -1;
      this.sw = damp(this.sw, bl >= 0 ? (bl < 0.3 ? -0.9 : 1.15) : 0, bl >= 0 ? 26 : 9, dt);
      const st = s.stun > 0 ? Math.sin(t * 60) * 0.05 : 0;
      this.torso.rotation.set(pit * 0.35 + Math.sin(t * 1.9 + 0.6) * 0.012 - this.rec * 0.05 + this.fall * 0.3 + (s.windup > 0 ? 0.08 : 0), this.sw * 0.75 + Math.max(0, this.tk) * 0.75 + Math.sin(this.phase) * 0.12 * am + this.rec * 0.1 - this.thr * 0.35 + st, st);
      this.head.rotation.set(-pit * 0.5 - (s.aim || 0) * 0.3 + this.pose * -0.04, -this.sw * 0.6 - this.torso.rotation.y * 0.8 + Math.sin(t * 0.7) * 0.06 * this.pose, 0);
      const aim = clamp(s.aim || 0, -0.7, 0.7), R = this.arm[0], Lf = this.arm[1], rel = this.pose, f = this.fall;
      const ru = 0.42 - this.sw * 0.5 + this.rec * 0.12 - rel * 0.34 - f * 0.6, rt = -aim - 0.02 + rel * 1.08 + f * 0.7;
      R.up.rotation.set(ru, 0, -0.13 - Math.abs(this.sw) * 0.5 - f * 0.5); R.fo.rotation.set(rt - ru - this.torso.rotation.x - this.hips.rotation.x, this.sw * 0.5 - 0.03, 0); R.fo.position.set(0, -this.ua, -this.rec * 0.16);
      const th = Math.sin(Math.min(1, this.thr * 1.25) * PI), lu = 0.3 - th * 1.35 - rel * 0.16 - f * 0.5, lt = 0.42 - th * 1.0 + rel * 0.72 + f * 0.5;
      Lf.up.rotation.set(lu, 0, 0.15 + f * 0.5 + dash * 0.1); Lf.fo.rotation.set(lt - lu - this.torso.rotation.x - this.hips.rotation.x, -0.12 + th * 0.1, 0);
      if (this.spin) { if (this.spinAxis === 'blade') { const k = s.blade > 0 ? 1.25 : 0.62 + Math.sin(t * 30) * 0.012; this.spin.scale.z = damp(this.spin.scale.z, k, 24, dt); this.spin.scale.y = damp(this.spin.scale.y, s.blade > 0 ? 1.7 : 0.8, 20, dt); } else { this.spinV = Math.max(this.spinAxis === 'y' ? 3 : 0, this.spinV - dt * 30); this.spin.rotation[this.spinAxis] += this.spinV * dt; } }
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
        const wide = L.stance + dash * 0.14 + rel * 0.05, fx = leg.sx * wide + dir[0] * c * 0.55 * am, fz = dir[1] * c * 0.62 * am + (1 - av) * (dash ? sg * 0.34 : (rel ? sg * 0.08 : sg * 0.1)) - pit * 0.2;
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

    dispose() { if (this.root.parent) this.root.parent.remove(this.root); this.jets.forEach(j => j.material.dispose()); if (this.own) this.mat.dispose(); }
  }
  HG.Gear = Gear;
  HG.gearCache = cache;
})(window);
