import fs from 'fs'; import crypto from 'crypto';
// 2D版（himori/torou/index.html）を読み、描画だけを差しかえて3D版を作る。使い方：node yoribi3d/src/build.mjs
const HERE = new URL('./', import.meta.url).pathname, SRC = HERE + '../../himori/torou/', OUT = HERE + '../', rd = (f) => fs.readFileSync(f, 'utf8');
const rep = (s, a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error(`置換 ${c}件（予定${n}）: ${a.slice(0, 90)}`); return s.split(a).join(b); };
const TAGS = [...rd(SRC + 'index.html').matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
let js = TAGS[4][2], wk = Buffer.from(TAGS[1][2], 'base64').toString();
const q3 = (s) => rep(s, 'Math.round(def3.opt.res * resMul)', 'Math.round(def3.opt.res * resMul * 1.3)').replace(/HOUSE\.opt\.res = Math\.round\(/, 'HOUSE.opt.res = Math.round(1.12 * ');
js = q3(js); wk = wk.includes('def3.opt.res * resMul') ? q3(wk) : (() => { throw new Error('worker: ' + (wk.match(/.*opt\.res \* resMul.*/) || [''])[0]); })();
// 画面
js = rep(js, 'float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}', 'float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}');
const P0 = js.indexOf('    this.P = {\n      skin:'), P1 = js.indexOf('    };\n', P0) + 7;
js = js.slice(0, P0) + `    const [mvs, mfs] = model3(MODEL_VS, MODEL_FS), sm = "#define SMOOTH\\n", tf = terr3(TERR_FS), skin = program(gl, mvs, mfs, sm), inst = program(gl, mvs, mfs, "#define INST\\n" + sm), terr = program(gl, TERR3_VS, tf, sm), light = program(gl, FULL_VS, LIGHT3_FS);
    this.P = { skin, inst, terr, skinS: skin, instS: inst, terrS: terr, terrF: terr, dskin: program(gl, mvs, DEPTH_FS), dinst: program(gl, mvs, DEPTH_FS, "#define INST\\n"), dterr: program(gl, TERR3_VS, DEPTH_FS), light, lightF: light, fol: program(gl, FOL_VS, FOL_FS), dfol: program(gl, FOL_VS, FOLD_FS), comp: program(gl, FULL_VS, COMP3_FS), part: program(gl, PART_VS, PART3_FS), beam: program(gl, BEAM_VS, BEAM3_FS), pic: program(gl, PIC_VS, PIC_FS), bright: program(gl, FULL_VS, BRIGHT_FS), blur: program(gl, FULL_VS, BLUR_FS), final: program(gl, FULL_VS, FINAL3_FS), taa: program(gl, FULL_VS, TAA_FS) };
` + js.slice(P1);
js = rep(js, '.set("uFine", this.fine ? 1 : 0)', '.set("uFine", 1).set("uExpo", post2.expo ?? 0.92)');
js = rep(js, 'this.R.fine = !!s?.fine;', 'this.R.fine = true;');
js = rep(js, '\n// js/engine/renderer.js\n', '\n' + rd(HERE + 'foliage.js') + rd(HERE + 'shaders3.js') + '\n// js/engine/renderer.js\n');
js = rep(js, 'var TILT = -0.3;', 'var TILT = 0;\nvar HRES = 2;');
js = rep(js, 'add5(this.look(), 0.8);', 'add5(this.look(), HRES);'); js = rep(js, 'this.hero = new Actor(this.R, id, { res: 0.8, scale: 1.2 });', 'this.hero = new Actor(this.R, id, { res: HRES, scale: 1.2 });');
js = rep(js, 'return getModel(m) ? [m, l.startsWith("m:") ? 0.7 : 0.72] : ["man1", 0.72];', 'return getModel(m) ? [m, l.startsWith("m:") ? 1 : 1.15] : ["man1", 1.15];');
js = rep(js, '[{ id: want, res: 0.8 }]', '[{ id: want, res: 1 }]'); js = rep(js, 'new Actor(this.R, want, { res: 0.8 })', 'new Actor(this.R, want, { res: 1 })');
// 地形
js = rep(js, 'return 0.75 + Math.min(md[', 'return 0.8 + 1.7 * Math.min(md[');
js = rep(js, 'if (!heightWalls) for (let y = Math.max(-1, Z0)', 'if (kind === "interior") walls3(Z0, Z1, X0, X1); else if (!heightWalls) for (let y = Math.max(-1, Z0)');
js = rep(js, '  const walls = (X0, Z0, X1, Z1) => {', `  const walls3 = () => {
    const wd = tiles.map((r) => [...r].filter((c) => c !== "#" && c !== " ").length), fl = (x, y) => inside6(x, y) && wd[y] >= 3 && tiles[y][x] !== "#" && tiles[y][x] !== " ", HW = 1.7, q = 0.2, bx = (a, b, c, d, h) => { const f3 = box(a, b, c, d, 0, h, wm, 37, 0.6); f3(a, d, c, d, 0, 1); f3(c, d, c, b, 1, 0); f3(a, b, a, d, -1, 0); f3(c, b, a, b, 0, -1); };
    for (let y = -1; y <= D7; y++) for (let x = -1; x <= W2; x++) { if (fl(x, y) || inside6(x, y) && tiles[y][x] !== "#" && tiles[y][x] !== " ") continue; const s = fl(x, y + 1), n = fl(x, y - 1), e = fl(x + 1, y), w = fl(x - 1, y);
      if (s) bx(x, y + 1 - q, x + 1, y + 1, n || fl(x, y - 2) ? 0.85 : HW); if (n) bx(x, y, x + 1, y + q, 0.26); if (e) bx(x + 1 - q, y, x + 1, y + 1, HW); if (w) bx(x, y, x + q, y + 1, HW);
      if (!s && !e && fl(x + 1, y + 1)) bx(x + 1 - q, y + 1 - q, x + 1, y + 1, HW); if (!s && !w && fl(x - 1, y + 1)) bx(x, y + 1 - q, x + q, y + 1, HW); if (!n && !e && fl(x + 1, y - 1)) bx(x + 1 - q, y, x + 1, y + q, 0.26); if (!n && !w && fl(x - 1, y - 1)) bx(x, y, x + q, y + q, 0.26); }
  };
  const walls = (X0, Z0, X1, Z1) => {`);
js = rep(js, 'asa: ["tree", "tree"]', 'asa: ["tree", "tree2"]'); js = rep(js, 'kinu: ["tree", "tree"]', 'kinu: ["tree", "tree2"]'); js = rep(js, 'haru: ["tree", "tree"]', 'haru: ["tree", "tree2"]'); js = rep(js, 'aki: ["tree", "pine"], kiri', 'aki: ["aki", "aki2"], kiri');
js = rep(js, '      const gy = (a, b) => Math.max(H4(a, b), -0.02);\n', `      const gy = (a, b) => Math.max(H4(a, b), -0.02);
      { const w9 = vnoise(x * 0.21, y * 0.21, 61); if (out && ch === "." && w9 > 0.6 && reg !== "snow" && reg !== "yuki" && reg !== "hono") for (let k = 0; k < (w9 > 0.7 ? 2 : 1); k++) { const px = x + r(301 + k), pz = y + r(303 + k); put("flower", px, gy(px, pz), pz, r(305 + k) * 6.28, 0.9 + r(307 + k) * 0.4, 0.9 + r(309 + k) * 0.5, 1, clamp(vnoise(x * 0.13, y * 0.13, 63) + r(311 + k) * 0.12, 0, 1)); } }
      if (out && inside6(x, y) && (ch === "." || ch === '"' || ch === "," || ch === "T" || ch === "t") && reg !== "salt" && reg !== "suna" && reg !== "yuki" && reg !== "snow") for (let k = 0; k < (ch === "T" || ch === "t" ? 1 : 7); k++) { const px = x + (k % 3 * 0.33 + r(70 + k) * 0.36), pz = y + r(174 + k), s = 0.85 + r(278 + k) * 0.5; put(k < 3 ? "lawn" : "lawnN", px, gy(px, pz) - 0.01, pz, r(182 + k) * 6.28, s, s * (0.7 + 0.8 * vnoise(px * 0.5, pz * 0.5, 4)), 1, r(286 + k)); }
`);
js = rep(js, 'for (let k = 0; k < 2; k++) {\n          const px = x + 0.5 + (k ? 0.22 : -0.2) + (r(30 + k) - 0.5) * 0.12, pz = y + 0.3 + k * 0.42', 'for (let k = 0; k < 4; k++) {\n          const px = x + 0.5 + (k % 2 ? 0.24 : -0.24) + (r(30 + k) - 0.5) * 0.2, pz = y + 0.25 + (k >> 1) * 0.5');
// 起伏：水・家・段差から離れるほど、なだらかに盛りあがる
js = rep(js, '  let bufs = /* @__PURE__ */ new Map();\n  const buf3', `  const flatD = land ? (() => {
    const M = new Uint8Array(W2 * D7).fill(6), Q = []; const zero = (x, y) => { if (inside6(x, y) && M[y * W2 + x]) { M[y * W2 + x] = 0; Q.push(x, y); } };
    for (let y = 0; y < D7; y++) for (let x = 0; x < W2; x++) if (!'.,"T:t^%R=sn'.includes(tiles[y][x])) zero(x, y);
    for (const o of map.objects || []) { const w = o.w || 1, h = o.h || 1; if (o.t === "house" || w > 1 || h > 1) for (let y = o.y - 1; y <= o.y + h; y++) for (let x = o.x - 1; x <= o.x + w; x++) zero(x, y); }
    for (let i = 0; i < Q.length; i += 2) { const x = Q[i], y = Q[i + 1], d = M[y * W2 + x] + 1; if (d < 6) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (inside6(x + a, y + b) && M[(y + b) * W2 + x + a] > d) { M[(y + b) * W2 + x + a] = d; Q.push(x + a, y + b); } } return M; })() : null;
  const fd = (x, y) => flatD[clamp(y, 0, D7 - 1) * W2 + clamp(x, 0, W2 - 1)], U3 = (x, z) => { if (!flatD) return 0; const a = x - 0.5, b = z - 0.5, i = Math.floor(a), j2 = Math.floor(b), u = a - i, v = b - j2, d = lerp(lerp(fd(i, j2), fd(i + 1, j2), u), lerp(fd(i, j2 + 1), fd(i + 1, j2 + 1), u), v); if (d < 0.6) return 0; const k = smooth(clamp((d - 0.6) / 5, 0, 1)); return k * (1.5 * vnoise(x * 0.085, z * 0.085, 31) + 0.45 * vnoise(x * 0.23, z * 0.23, 33)); }, HU = (x, z) => H4(x, z) + U3(x, z);
  let bufs = /* @__PURE__ */ new Map();
  const buf3`);
js = rep(js, 'hs[(j2 + 1) * (nx + 2) + i + 1] = H4(x0 + i * inv, z0 + j2 * inv);', 'hs[(j2 + 1) * (nx + 2) + i + 1] = HU(x0 + i * inv, z0 + j2 * inv);');
js = rep(js, 'const steep = 1 / l, mat = heightWalls ? h2 > 0.14 ? wm : 0 : h2 > 0.42 && (kind === "world" || land) ? 13 : land && steep < 0.86 && h2 > 0.05', 'const steep = 1 / l, hb = land ? h2 - U3(x, z) : h2, mat = heightWalls ? h2 > 0.14 ? wm : 0 : hb > 0.42 && (kind === "world" || land) ? 13 : land && steep < 0.8 && hb > 0.05');
js = rep(js, 'const gy = (a, b) => Math.max(H4(a, b), -0.02);', 'const gy = (a, b) => Math.max(HU(a, b), -0.02);');
js = rep(js, 'put("bush", x + 0.28 + k * 0.44, 0, y + 0.5', 'put("bush", x + 0.28 + k * 0.44, gy(x + 0.28 + k * 0.44, y + 0.5), y + 0.5');
js = rep(js, 'return heightWalls ? Math.min(h2, 0.1) : Math.max(Math.min(h2, 0.5), -0.24);', 'return heightWalls ? Math.min(h2, 0.1) : Math.max(Math.min(h2, 0.5), -0.24) + U3(x, z);');
js = rep(js, 'plants, water, ground, H: H4, make: make2 };', 'plants, water, ground, H: HU, hT, U3, raw, make: make2 };');
// 回るカメラ：右半分のドラッグ・マウスのドラッグ・Q/E。十字は画面から見た向き
js = rep(js, 'this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), d: null, on: false, dx: 0, dy: 0 };', 'this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), d: null, on: false, dx: 0, dy: 0, look: this.lookOk?.() && (e.pointerType !== "touch" || e.clientX > innerWidth * 0.55) };');
js = rep(js, 'if (l > 14) s.on = true;', 'if (l > 14 || s.look && l > 6) s.on = true;\n      if (s.look) { if (s.on) { this.onLook?.(dx, dy); s.x = e.clientX; s.y = e.clientY; } return; }');
js = rep(js, '    let d = I.dir();', '    let d = this.turn(I.dir());');
js = rep(js, '    this.stream(false);\n    if (this.tn)', '    this.orbit(dt);\n    this.stream(false);\n    if (this.tn)');
js = rep(js, '  input.onTap = (x, y) => {\n', '  input.lookOk = () => view.scene === view.field && !ui.modal; input.onLook = (dx, dy) => view.field.look3(dx, dy); addEventListener("keydown", (e) => { if (input.lookOk() && !/INPUT|TEXTAREA/.test(e.target.tagName) && (e.code === "KeyQ" || e.code === "KeyE")) view.field.look3(e.code === "KeyQ" ? -46 : 46, 0); });\n  input.onTap = (x, y) => {\n');
js = rep(js, 'o.zoom = view.setZoom(z);', 'o.z3 = view.setZoom(z);'); js = rep(js, '`縮尺 ${Math.round(o.zoom / ZOOM0 * 100)}%`', '`近さ ${Math.round(o.z3 * 100)}%`'); js = rep(js, 'this.v.setZoom(o.zoom || ZOOM0);', 'this.v.setZoom(o.z3 || 1);'); js = js.replaceAll('S8.opt.zoom', '(S8.opt.z3 ??= 1)').replace('if (o[0] === "zoom") (S8.opt.z3 ??= 1) =', 'if (o[0] === "zoom") S8.opt.z3 =').replaceAll('find((q) => q > (S8.opt.z3 ??= 1) + 0.01)', 'find((q) => q > S8.opt.z3 + 0.01)');
// 時間方向のアンチエイリアス
js = rep(js, '    s.tx = [s.tC, s.tN,', '    if (lin2) { s.hT = [0, 1].map(() => tex(gl, w, h2, H4, L2)); s.hF = s.hT.map((t) => fbo(gl, [t])); s.hN = 0; s.fresh = true; }\n    s.tx = [...(s.hT || []), s.tC, s.tN,'); js = rep(js, 's.fx = [s.fG,', 's.fx = [...(s.hF || []), s.fG,');
js = rep(js, '    this._shadowCam(sc);\n    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fSh);', `    const taa = !c.ortho && this.hT && this.sets.hi?.hT === this.hT && post2.taa !== false; let vpU = null;
    this.frN = taa ? ((this.frN || 0) + 1) % 16 : 0;
    if (taa) { const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }, jx = (hal(this.frN + 1, 2) - 0.5) * 2 / this.w, jy = (hal(this.frN + 1, 3) - 0.5) * 2 / this.h; vpU = this.vp.slice(); for (let i = 0; i < 4; i++) { this.vp[i * 4] += jx * this.vp[i * 4 + 3]; this.vp[i * 4 + 1] += jy * this.vp[i * 4 + 3]; } invert(this.ivp, this.vp); }
    this._shadowCam(sc);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fSh);`);
js = rep(js, '    const [a1, a2] = this.b1, [c1, c2] = this.b2;', `    let src = this.tO;
    if (taa) { const S = this.sets.hi, n = S.hN ^= 1, reset = S.fresh || this.cut3 || this.lastSc !== sc || !this.pvp; S.fresh = this.cut3 = false; this.lastSc = sc;
      P6.taa.use().set("tL", this.tO).set("tD", this.tD).set("tH", S.hT[n ^ 1]).set("uIVP", this.ivp).set("uPVP", this.pvp || vpU).set("uRes", this.w, this.h).set("uReset", reset ? 1 : 0); full(S.hF[n], this.w, this.h); src = S.hT[n]; this.pvp = vpU; for (let i = 0; i < 16; i++) this.vp[i] = vpU[i]; invert(this.ivp, this.vp); }
    const [a1, a2] = this.b1, [c1, c2] = this.b2;`);
js = rep(js, 'P6.bright.use().set("tL", this.tO)', 'P6.bright.use().set("tL", src)'); js = rep(js, 'P6.blur.use().set("tL", this.tO).set("uD", 1.4', 'P6.blur.use().set("tL", src).set("uD", 1.4'); js = rep(js, 'P6.final.use().set("tL", this.tO)', 'P6.final.use().set("tL", src)');
js = rep(js, 'view(P6.lightF).set("uSh", this.tSh)', 'view(P6.lightF).set("uFr", this.frN).set("uSh", this.tSh)');
js = rep(js, 'this.shSize = 2048;', 'this.shSize = 3072;');
js = rep(js, '.set("uTh", post2.bloomTh ?? 0.82)', '.set("uTh", Math.max(1.9, post2.bloomTh ?? 0))'); js = rep(js, '.set("uBloom", post2.bloom ?? 0.8)', '.set("uBloom", Math.min(0.34, post2.bloom ?? 0.8))');
// 場面の切りかえ
js = rep(js, '\n// js/view/battle.js\ninit_types();', '\n' + rd(HERE + 'field3.js') + '\n// js/view/battle.js\ninit_types();');
js = rep(js, 'if (!boot3) await this.view.fade(1, fade);\n      const F2', 'const seam = !boot3 && this.view.scene === this.view.field && this.view.post.fadeA < 0.05 && this.view.field.canSeam(this.field.id, map);\n      if (seam) this.view.field.seam = 1; else if (!boot3) await this.view.fade(1, fade);\n      const F2');
js = rep(js, 'this.arrived(from, boot3);\n      await this.view.fade(0, fade);', 'this.arrived(from, boot3);\n      if (seam) await this.view.field.seamOpen(); else await this.view.fade(0, fade);');
// 記録：3D版の記録がなければ、2D版の記録を読みこむだけ（書きこみは3D版の場所へ）
js = rep(js, 'var KEY2 = "torou.save";', 'var KEY2 = "yoribi3d.save";'); js = rep(js, 'const t = localStorage.getItem(KEY2);\n', 'const t = localStorage.getItem(KEY2) || localStorage.getItem("torou.save");\n');
if (process.argv[2] === 'dev') js = rep(js, 'window.__game = {', 'window.__maps = MAPS;\n  window.__game = {');
fs.mkdirSync(OUT, { recursive: true });
let h = rd(SRC + 'index.html'); const S = [...h.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
const put = (i, t) => { const m = S[i]; h = rep(h, m[2], t); };
if (js.includes('</script')) throw new Error('script tag'); put(4, js); put(1, Buffer.from(wk).toString('base64'));
const v = crypto.createHash('sha1').update(js + wk).digest('hex').slice(0, 12), t = new Date(Date.now() + 9 * 36e5), T = `${t.getUTCMonth() + 1}/${t.getUTCDate()} ${String(t.getUTCHours()).padStart(2, 0)}:${String(t.getUTCMinutes()).padStart(2, 0)}`;
h = rep(h, "window.__top='../'", "window.__top='../himori/'"); h = rep(h, '<title>ヨリビ</title>', '<title>ヨリビ 3D</title>'); h = rep(h, 'content="ヨリビ">', 'content="ヨリビ 3D">');
h = h.replace(/,V='[0-9a-f]+',T='[^']+'/, `,V='${v}',T='${T}'`); h = rep(h, '["./", "torou-"]', '["./", "yoribi3d-"]');
fs.writeFileSync(OUT + 'index.html', h); fs.writeFileSync(OUT + 'ver.json', JSON.stringify({ v, t: T }));
fs.writeFileSync(OUT + 'sw.js', rd(SRC + 'sw.js').replace(/torou-[0-9a-f]+/, 'yoribi3d-' + v).replaceAll("'torou-'", "'yoribi3d-'"));
fs.writeFileSync(OUT + 'manifest.webmanifest', rd(SRC + 'manifest.webmanifest').replaceAll('"ヨリビ"', '"ヨリビ 3D"')); for (const i of [180, 192, 512]) fs.copyFileSync(SRC + `icon-${i}.png`, OUT + `icon-${i}.png`);
console.log('ok', v, (h.length / 1e6).toFixed(2) + 'MB');
