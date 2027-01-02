// ヨリビコロシアムの組み立て。ヨリビ3D の元（yoribi3d/src）を読んで、2対2の勝負だけのゲームにする
// ヨリビ3D の側は、読むだけで書きかえない。使い方：node yoribi-colosseum/build.mjs → node tools/guard.mjs
// 差しこみ口が見つからないとき（ヨリビ3D の中身が変わったとき）は、できあがりを書かずに止まる
import fs from 'fs'; import crypto from 'crypto';
const OUT = new URL('./', import.meta.url).pathname, SRC = OUT + 'src/', Y = OUT + '../yoribi3d/src/', rd = (f) => fs.readFileSync(f, 'utf8');
const put = (s, a, b, n = 1) => { const c = s.split(a).length - 1; if (n ? c !== n : !c) throw new Error(`差しこみ口 ${c}件: ${a.slice(0, 80)}`); return s.split(a).join(b); };
// 名前つきの区切り（// js/….js）の間だけを直す
const within = (s, a, z, f) => { const i = s.indexOf(a), j = s.indexOf(z, i); if (i < 0 || j < 0) throw new Error('区切りがない: ' + a); return s.slice(0, i) + f(s.slice(i, j)) + s.slice(j); };
let js = rd(Y + 'game.js').replace(/\/\*@include (\S+)\*\/\n/g, (_, f) => rd(Y + f)), wk = rd(Y + 'worker.js');
// 会話の顔絵（8MB）は、ここでは使わない
js = js.replace(/^window\.yoribiArt=\{.*$/m, 'window.yoribiArt={};');
js = within(js, '\n// js/core/battle.js', '\n// js/core/state.js', (s) => {
  s = put(s, '1 - s', 'this.op(s)', 0);
  s = put(s, '  mon(s) {\n', '  op(s) { return 1 - s; }\n  far(s) { return !!s; }\n  order() { return this.spd(0) >= this.spd(1) ? [0, 1] : [1, 0]; }\n  sides() { return [0, 1]; }\n  mon(s) {\n');
  s = put(s, 'const O = this.spd(0) >= this.spd(1) ? [0, 1] : [1, 0];', 'const O = this.order();');
  s = put(s, 'for (const s of [0, 1]) for (const [k, n] of [["rf"', 'for (const s of this.sides()) for (const [k, n] of [["rf"');
  s = put(s, 's ? "相手" : "味方"', 'this.far(s) ? "相手" : "味方"', 2);
  s = put(s, 't ? "相手" : "味方"', 'this.far(t) ? "相手" : "味方"');
  // ふきとばしで出てくるのは、場にいないものだけ
  s = put(s, 'i2 !== this.sd[t].i && alive(this.sd[t].p[i2])', '(this.rest ? this.rest(t).includes(i2) : i2 !== this.sd[t].i && alive(this.sd[t].p[i2]))');
  // 2体めより後に当てるときは、ねむり・混乱・PP などの判定をくり返さない
  s = put(s, '    v.bond = false;\n    if (v.re) return;\n', '    v.bond = false;\n    if (v.re && !o.again) return;\n    if (!o.again) {\n');
  s = put(s, '    this.say(`${this.nm(s)}の${M5.name}！`, { q: 1, mv: 1 });\n', '    this.say(`${this.nm(s)}の${M5.name}！`, { q: 1, mv: 1 });\n    this.did = k;\n    }\n');
  return s;
});
{
  const i = js.indexOf('var BattleScene = class'), j = js.indexOf('\n// js/view/title.js', i); let s = js.slice(i, j);
  s = put(s, '1 - e.s', 'this.tgOf(e)', 0); s = put(s, '  get K() {', '  tgOf(e) { return 1 - e.s; }\n  get K() {');
  js = js.slice(0, i) + s + js.slice(j);
}
js = put(js, 'this.battleS = new BattleScene(this)', 'this.battleS = new Coli(this)');
js = put(js, 'view.bui = new BattleUI(ui);', 'view.bui = new DuoUI(ui);');
js = put(js, `  await view.titleS.load();
  view.setScene(view.titleS);
  $2("boot").classList.add("out");
  view.fade(0, 900);
  await title({ view, ui, input, game, show });`, '  await colosseum({ view, ui, input, game });');
js = put(js, '\nstart2().catch(', '\n' + ['duo-core.js', 'duo-view.js', 'duo-ui.js', 'main.js'].map((f) => rd(SRC + f)).join('\n') + '\nstart2().catch(');
js = put(js, 'yoribi3d.', 'yoribi-colosseum.', 0); wk = put(wk, 'yoribi3d.', 'yoribi-colosseum.', 0);
if (js.includes('</script')) throw new Error('script tag');
let sh = rd(Y + 'shell.html');
sh = put(sh, '<title>ヨリビ 3D</title>', '<title>ヨリビコロシアム</title>'); sh = put(sh, 'content="ヨリビ 3D"', 'content="ヨリビコロシアム"');
sh = put(sh, "window.__top='../himori/'", "window.__top='../games/'"); sh = put(sh, '"yoribi3d-"', '"yoribi-colosseum-"');
sh = sh.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="灯に寄ってくる生きもの「ヨリビ」を2体ずつ出して戦う、闘技場の2対2。ブラウザで遊べます。">');
const e = sh.indexOf('</head>'); sh = sh.slice(0, e) + '<style>' + rd(SRC + 'duo.css') + '</style>\n' + sh.slice(e);
const v = crypto.createHash('sha1').update(js + wk + sh).digest('hex').slice(0, 12), t = new Date(Date.now() + 9 * 36e5), T = `${t.getUTCMonth() + 1}/${t.getUTCDate()} ${String(t.getUTCHours()).padStart(2, 0)}:${String(t.getUTCMinutes()).padStart(2, 0)}`;
const H = put(put(put(put(put(put(sh, '/*@pics*/', fs.readFileSync(Y + 'pics.webp').toString('base64')), '@shape', crypto.createHash('sha1').update(wk).digest('hex').slice(0, 10)), "V='@V'", `V='${v}'`), "T='@T'", `T='${T}'`), '/*@worker*/', Buffer.from(wk).toString('base64')), '/*@game*/', js);
fs.writeFileSync(OUT + 'index.html', H); fs.writeFileSync(OUT + 'ver.json', JSON.stringify({ v, t: T }));
fs.writeFileSync(OUT + 'sw.js', put(put(rd(Y + 'sw.js'), 'yoribi3d-', 'yoribi-colosseum-', 0), '@V', v));
fs.writeFileSync(OUT + 'manifest.webmanifest', JSON.stringify({ name: 'ヨリビコロシアム', short_name: 'ヨリビコロシアム', start_url: './', scope: './', display: 'fullscreen', orientation: 'any', background_color: '#1c1a2e', theme_color: '#1c1a2e', lang: 'ja', icons: [192, 512].map((n) => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose: 'any' })) }));
console.log('ok', v, (H.length / 1e6).toFixed(2) + 'MB', 'このあと：node tools/guard.mjs');
