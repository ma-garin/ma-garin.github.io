import fs from 'fs'; import crypto from 'crypto';
// ヨリビ 3D の組み立て。このフォルダの中だけで完結する（2D の『ヨリビ』とは別ゲームで、読みも書きもしない）
// pics.webp は一覧・手持ちに出す小さな絵。ヨリビの形を変えたら pics.py で描き直す
// 使い方：node yoribi3d/src/build.mjs（検査用に地図データを外へ出すときは dev を付ける）
const HERE = new URL('./', import.meta.url).pathname, OUT = HERE + '../', rd = (f) => fs.readFileSync(HERE + f, 'utf8');
const put = (s, a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`差しこみ口 ${c}件: ${a}`); return s.replace(a, () => b); };
let js = rd('game.js').replace(/\/\*@include (\S+)\*\/\n/g, (_, f) => rd(f)); const wk = rd('worker.js');
if (process.argv[2] === 'dev') js = put(js, 'window.__game = {', 'window.__maps = MAPS; window.__moves = MOVES; window.__model = getModel;\n  window.__game = {');
if (js.includes('</script')) throw new Error('script tag');
const v = crypto.createHash('sha1').update(js + wk + rd('shell.html')).digest('hex').slice(0, 12), t = new Date(Date.now() + 9 * 36e5), T = `${t.getUTCMonth() + 1}/${t.getUTCDate()} ${String(t.getUTCHours()).padStart(2, 0)}:${String(t.getUTCMinutes()).padStart(2, 0)}`;
const pics = fs.existsSync(HERE + 'pics.webp') ? fs.readFileSync(HERE + 'pics.webp').toString('base64') : '', shape = crypto.createHash('sha1').update(wk).digest('hex').slice(0, 10);
const h = put(put(put(put(put(put(rd('shell.html'), '/*@pics*/', pics), '@shape', shape), "V='@V'", `V='${v}'`), "T='@T'", `T='${T}'`), '/*@worker*/', Buffer.from(wk).toString('base64')), '/*@game*/', js);
fs.writeFileSync(OUT + 'index.html', h); fs.writeFileSync(OUT + 'ver.json', JSON.stringify({ v, t: T })); fs.writeFileSync(OUT + 'sw.js', put(rd('sw.js'), '@V', v));
console.log('ok', v, (h.length / 1e6).toFixed(2) + 'MB');
