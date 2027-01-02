// つぼみパズル（tsubomi/）といろガラス（iro-glass/）を、puzzle-box/src の1つの作りから書き出す。
// 公開前に実行する：node puzzle-box/build.mjs → node tools/guard.mjs → node puzzle-box/build.mjs（guard が「書きこんだ」と出たときは、もう一度）
import fs from 'fs'; import crypto from 'crypto';
const R = new URL('../', import.meta.url).pathname, SRC = R + 'puzzle-box/src/', sha = b => crypto.createHash('sha256').update(b).digest('hex'), JS = ['drop.js', 'slide.js', 'cpu.js', 'stages.js', 'art.js', 'audio.js', 'app.js'];
const G = [
  { KIND: 'bud', DIR: 'tsubomi', NAME: 'つぼみパズル', BG: '#12262f', DESC: '2つ組のつぶを落とし、同じ色を4つ並べてつぼみを咲かせるパズルゲーム' },
  { KIND: 'glass', DIR: 'iro-glass', NAME: 'いろガラス', BG: '#16142f', DESC: '段や列を回し、1列を同じガラスでそろえて消すパズルゲーム' }];
for (const g of G) {
  const D = R + g.DIR + '/', rd = f => fs.readFileSync(D + f), fill = s => s.replace(/%(KIND|DIR|NAME|BG|DESC)%/g, (_, k) => g[k]), old = fs.existsSync(D + 'index.html') ? rd('index.html').toString() : '', guard = (old.match(/<script>\/\*@back\*\/[\s\S]*?\/\*back@\*\/<\/script>/) || ['<!--guard-->'])[0];
  for (const f of JS) fs.copyFileSync(SRC + f, D + f);
  const [a, b] = fill(fs.readFileSync(SRC + 'shell.html', 'utf8')).split('<!--guard-->'); fs.writeFileSync(D + 'index.html', a + (guard === '<!--guard-->' ? '' : guard) + b);
  fs.writeFileSync(D + 'manifest.webmanifest', JSON.stringify({ name: g.NAME + '（仮）', short_name: g.NAME, lang: 'ja', start_url: './', scope: './', display: 'standalone', orientation: 'portrait', background_color: g.BG, theme_color: g.BG, icons: [192, 512].map(n => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) }));
  const L = ['index.html', ...JS, 'card.webp', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'], sw = fill(fs.readFileSync(SRC + 'sw.js', 'utf8')), v = sha(L.map(f => sha(rd(f))).join() + sw).slice(0, 8), t = new Date(Date.now() + 9 * 36e5), p = n => String(n).padStart(2, '0');
  if (!(fs.existsSync(D + 'ver.js') && rd('ver.js').toString().includes(`'${v}'`))) fs.writeFileSync(D + 'ver.js', `window.VER = { v: '${v}', t: '${t.getUTCFullYear()}/${t.getUTCMonth() + 1}/${t.getUTCDate()} ${p(t.getUTCHours())}:${p(t.getUTCMinutes())}' };\n`);
  const F = ['ver.js', ...L].map(f => `'${f === 'index.html' ? './' : f}': '${sha(rd(f)).slice(0, 12)}'`).join(', ');
  fs.writeFileSync(D + 'sw.js', sw.replace("const C = ''", `const C = '${g.DIR}-${v}'`).replace('const F = {}', `const F = { ${F} }`)); console.log(g.NAME, rd('ver.js').toString().trim());
}
