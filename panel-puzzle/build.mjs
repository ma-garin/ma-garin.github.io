// 公開前に実行する：node panel-puzzle/build.mjs　中身から版番号と確認用の値を作り、ver.js と sw.js に書き込む
import fs from 'fs'; import crypto from 'crypto';
const D = process.argv[2] || new URL('./', import.meta.url).pathname, rd = f => fs.readFileSync(D + f), sha = b => crypto.createHash('sha256').update(b).digest('hex');
const L = ['index.html', 'engine.js', 'ai.js', 'content.js', 'puzzles.js', 'art.js', 'audio.js', 'game.js', 'card.webp', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
let sw = rd('sw.js').toString().replace(/const C = '[^']*'/, "const C = ''").replace(/const F = \{[^}]*\}/, 'const F = {}');
const v = sha(L.map(f => sha(rd(f))).join() + sw).slice(0, 8), t = new Date(Date.now() + 9 * 36e5), p = n => String(n).padStart(2, '0'), old = fs.existsSync(D + 'ver.js') ? rd('ver.js').toString() : '';
if (!old.includes(`'${v}'`)) fs.writeFileSync(D + 'ver.js', `window.VER = { v: '${v}', t: '${t.getUTCFullYear()}/${t.getUTCMonth() + 1}/${t.getUTCDate()} ${p(t.getUTCHours())}:${p(t.getUTCMinutes())}' };\n`);
const F = ['ver.js', ...L].map(f => `'${f === 'index.html' ? './' : f}': '${sha(rd(f)).slice(0, 12)}'`).join(', ');
fs.writeFileSync(D + 'sw.js', sw.replace("const C = ''", `const C = 'panel-puzzle-${v}'`).replace('const F = {}', `const F = { ${F} }`)); console.log('版', rd('ver.js').toString().trim());
