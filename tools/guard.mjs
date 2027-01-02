// 「戻る」でゲームが終わらないようにする部品（back-guard.js）、形作りの見はり（bake-guard.js）、記録の見はり（save-guard.js）、描画の見はり（draw-guard.js）、通信なしの備え（offline-guard.js。sw: true のゲームだけ）を、各ゲームの index.html に書きこむ。
// 使い方：node tools/guard.mjs ／ 入っているかだけ確かめる：node tools/guard.mjs check
// ゲームを作り直して index.html が新しくなったときは、公開の前に必ず実行する（実行しないと「戻る」で終わるようになる）
import fs from 'fs'; import crypto from 'crypto';
const R = new URL('../', import.meta.url).pathname, rd = (f) => fs.readFileSync(R + f, 'utf8'), wr = (f, s) => fs.writeFileSync(R + f, s), chk = process.argv[2] === 'check';
const RPG = { win: '.layer', title: '.layer.title' };
const G = {
  'yoribi3d/src/shell.html': { ...RPG, keys: [] }, 'himori/torou/index.html': { ...RPG, bake: 'torou.shape', keys: ['torou.save'] }, 'himori/kujira/index.html': { ...RPG, bake: 'himori.shape', keys: ['himori.save'] },
  'himori/hakoniwa/index.html': { win: '#ui .modal,#ui .btn.back', title: '#app.m-title', live: '#app.m-battle,#app.m-field', app: '#app', top: '../', keys: ['hakoniwa-gear-v1', 'hakoniwa-gear-v1-2', 'hakoniwa-gear-v1-3'], sw: true },
  'yoribi-colosseum/index.html': { ...RPG, top: '../games/', note: 'この勝負は、途中からは始められません。', keys: ['yoribi-colosseum.save'] },
  'panel-puzzle/index.html': { title: 'body', top: '../himori/', note: '遊んでいた盤面は、少し前の状態で残ります。', keys: ['panel-puzzle.game', 'panel-puzzle.prog', 'panel-puzzle.rec'] },
  'serius/index.html': { title: 'body', top: '../himori/', note: '試作のため、記録は残りません。' },
  'tsubomi/index.html': { win: '.ov:not([hidden]) .sub', title: '.ov:not([hidden]) .home', top: '../games/', note: '遊んでいた盤面は、少し前の状態で残ります。', keys: ['tsubomi.game', 'tsubomi.prog', 'tsubomi.rec'] },
  'iro-glass/index.html': { win: '.ov:not([hidden]) .sub', title: '.ov:not([hidden]) .home', top: '../games/', note: '遊んでいた盤面は、少し前の状態で残ります。', keys: ['iro-glass.game', 'iro-glass.prog', 'iro-glass.rec'] },
  'jstqb-al/index.html': { title: 'body', top: '../games/#study', note: '学習の記録は残ります。', keys: ['jstqb-al.save'] },
  'english/index.html': { title: 'body', top: '../himori/#study', note: '学習の記録は残ります。', keys: ['eigo-v1'] },
};
const min = (f) => rd(f).replace(/^\s*\/\/.*\n/gm, '').replace(/ \/\/ [^\n]*$/gm, '').replace(/\n\s*/g, '\n').trim(), src = min('tools/back-guard.js'), bk = min('tools/bake-guard.js'), sv = min('tools/save-guard.js'), dg = min('tools/draw-guard.js'), og = min('tools/offline-guard.js'), A = '<script>/*@back*/', Z = '/*back@*/</script>';
const now = new Date(Date.now() + 9 * 36e5), T = `${now.getUTCMonth() + 1}/${now.getUTCDate()} ${String(now.getUTCHours()).padStart(2, 0)}:${String(now.getUTCMinutes()).padStart(2, 0)}`;
let bad = 0;
for (const [f, { bake, keys, sw, ...o }] of Object.entries(G)) {
  const s = rd(f), b = A + src.replace('/*@opt*/{}', () => JSON.stringify(o)) + (bake ? '\n' + bk.replace("/*@name*/'shape'", () => `'${bake}'`) : '') + (keys ? '\n' + sv.replace('/*@keys*/[]', () => JSON.stringify(keys)) : '') + '\n' + dg + (sw ? '\n' + og : '') + Z, i = s.indexOf(A), j = s.indexOf(Z);
  let t = i >= 0 ? s.slice(0, i) + b + s.slice(j + Z.length) : s.replace(/(<meta charset="?utf-8"?>\n?)/i, (m) => m + b + '\n');
  if (t === s && i >= 0) { console.log('入っている', f); continue; }
  if (!t.includes(b)) throw new Error('書きこむ場所がない: ' + f);
  if (chk) { console.log('入っていない・古い', f); bad++; continue; }
  // 更新のボタンが新しい版に気づくよう、版の印も変える（himori の3本）
  const d = f.match(/^himori\/\w+\//)?.[0], v0 = d && t.match(/V='([0-9a-f]{12})'/)?.[1];
  if (v0) {
    const v = crypto.createHash('sha1').update(t).digest('hex').slice(0, 12); t = t.replace(`V='${v0}'`, `V='${v}'`).replace(/T='[^']*'/, `T='${T}'`);
    wr(d + 'ver.json', JSON.stringify({ v, t: T })); if (fs.existsSync(R + d + 'sw.js') && !sw) wr(d + 'sw.js', rd(d + 'sw.js').replace(/(const C = '[a-z]+-)[0-9a-f]{12}'/, `$1${v}'`));
  }
  // 学習ゲームは、index.html の ?v= と sw.js の版をそろえて上げる決まり（新しく書きこむときだけ）
  const n0 = i < 0 && f.startsWith('jstqb-al/') && +t.match(/\?v=(\d+)/)?.[1];
  if (n0) { t = t.replaceAll('?v=' + n0, '?v=' + (n0 + 1)); wr('jstqb-al/sw.js', rd('jstqb-al/sw.js').replace(`'jstqb-al-${n0}'`, `'jstqb-al-${n0 + 1}'`)); }
  wr(f, t); console.log('書きこんだ', f);
}
if (!chk) console.log('このあと：node yoribi3d/src/build.mjs と node panel-puzzle/build.mjs を実行する');
process.exit(bad ? 1 : 0);
