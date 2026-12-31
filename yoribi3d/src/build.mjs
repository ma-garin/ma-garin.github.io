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
    this.P = { skin, inst, terr, skinS: skin, instS: inst, terrS: terr, terrF: terr, dskin: program(gl, mvs, DEPTH_FS), dinst: program(gl, mvs, DEPTH_FS, "#define INST\\n"), dterr: program(gl, TERR3_VS, DEPTH_FS), light, lightF: light, fol: program(gl, FOL_VS, FOL_FS), dfol: program(gl, FOL_VS, FOLD_FS), comp: program(gl, FULL_VS, COMP3_FS), part: program(gl, PART_VS, PART3_FS), beam: program(gl, BEAM_VS, BEAM3_FS), pic: program(gl, PIC_VS, PIC_FS), bright: program(gl, FULL_VS, BRIGHT_FS), blur: program(gl, FULL_VS, BLUR_FS), final: program(gl, FULL_VS, FINAL3_FS) };
` + js.slice(P1);
js = rep(js, '.set("uFine", this.fine ? 1 : 0)', '.set("uFine", 1).set("uExpo", post2.expo ?? 0.92)');
js = rep(js, 'this.R.fine = !!s?.fine;', 'this.R.fine = true;');
js = rep(js, '\n// js/engine/renderer.js\n', '\n' + rd(HERE + 'foliage.js') + rd(HERE + 'shaders3.js') + '\n// js/engine/renderer.js\n');
js = rep(js, 'var TILT = -0.3;', 'var TILT = 0;\nvar HRES = 1.5;');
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
      if (out && inside6(x, y) && (ch === "." || ch === '"' || ch === "," || ch === "T" || ch === "t") && reg !== "salt" && reg !== "suna") for (let k = 0; k < (ch === "T" || ch === "t" ? 1 : 3); k++) { const px = x + (k * 0.33 + r(70 + k) * 0.36), pz = y + r(74 + k), s = 0.85 + r(78 + k) * 0.5; put("lawn", px, gy(px, pz) - 0.01, pz, r(82 + k) * 6.28, s, s * (0.7 + 0.8 * vnoise(px * 0.5, pz * 0.5, 4)), 1, r(86 + k)); }
`);
js = rep(js, 'for (let k = 0; k < 2; k++) {\n          const px = x + 0.5 + (k ? 0.22 : -0.2) + (r(30 + k) - 0.5) * 0.12, pz = y + 0.3 + k * 0.42', 'for (let k = 0; k < 4; k++) {\n          const px = x + 0.5 + (k % 2 ? 0.24 : -0.24) + (r(30 + k) - 0.5) * 0.2, pz = y + 0.25 + (k >> 1) * 0.5');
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
