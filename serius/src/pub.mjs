// 公開版を作る：設定画と比較画面を入れず、モデルと顔の絵は別ファイルにする。使い方：node web/pub.mjs <出力フォルダ>
import fs from 'fs';import {execSync} from 'child_process';import crypto from 'crypto';
const O=process.argv[2];fs.mkdirSync(O,{recursive:true});
const H=f=>crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0,8);
execSync(`python3 -c "
from PIL import Image
for a,b in (('','n'),('_aim','aim'),('_smile','smile'),('_blink','blink')):Image.open('tex_face%s.png'%a).save('${O}/face_%s.webp'%b,quality=92,method=6)"`);
fs.copyFileSync('Serius.glb',O+'/serius.glb');const F=['serius.glb','face_n.webp','face_aim.webp','face_smile.webp','face_blink.webp'];
let s=fs.readFileSync('web/main.js','utf8');const rep=(a,b)=>{if(!s.includes(a))throw new Error('見つからない: '+a.slice(0,60));s=s.replace(a,()=>b)};
rep(s.match(/^import GLB from.*$/m)[0],'const '+['GLB','fN','fA','fS','fB'].map((n,i)=>`${n}='${F[i]}?${H(O+'/'+F[i])}'`).join(',')+';');
rep('RI.src=r1;RB.src=r2;','');
rep("await put(GLB.buffer?GLB.buffer.slice(GLB.byteOffset,GLB.byteOffset+GLB.byteLength):GLB,'Serius.glb')","await put(await dl(GLB),'')");
rep('const faces={};',"const faces={},dl=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(u);const n=+r.headers.get('content-length')||0,rd=r.body?.getReader();if(!rd||!n)return r.arrayBuffer();const a=[];let c=0;for(;;){const {done,value}=await rd.read();if(done)break;a.push(value);c+=value.length;const l=$('#load');if(l&&c<=n)l.textContent='読み込んでいます '+Math.round(c/n*100)+'%'}const o=new Uint8Array(c);let p=0;for(const v of a){o.set(v,p);p+=v.length}return o.buffer};");
rep("$('#md').onclick=()=>go(mode==='view'?'play':'view');","$('#md').onclick=()=>window.__back?__back.ask():location.assign('../himori/');");
rep("$('#md').textContent=m==='view'?'動かす画面へ':'比べる';",'');
fs.writeFileSync('web/main.pub.js',s);
execSync('npx esbuild web/main.pub.js --bundle --minify --format=iife --target=es2020 --loader:.webp=dataurl --outfile=web/main.pub.o.js --log-level=warning',{stdio:'inherit'});
let h=fs.readFileSync('web/page.html','utf8');const q=(a,b)=>{if(!h.includes(a))throw new Error('見つからない: '+a.slice(0,60));h=h.replace(a,()=>b)};
q('<title>セリウス 単体試作</title>','<title>対戦アクション（仮）</title><meta name="description" content="弓使いセリウスの試作。5つの技を的で試せます"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="theme-color" content="#151a3a">');
q('<button id="md">比べる</button>','<button id="md">一覧へ</button>');q('モデル未搭載','読み込めませんでした。通信を確かめて、開き直してください');q('#no{position:absolute;inset:0;','#no{position:absolute;inset:0;padding:24px;text-align:center;');
q('/*JS*/',"for(const e of ['gesturestart','gesturechange'])document.addEventListener(e,v=>v.preventDefault(),{passive:false});\n"+fs.readFileSync('web/main.pub.o.js','utf8').replace(/<\/script/g,'<\\/script')+"\nif('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));");
// 共通部品（戻るの備えなど）は消さずに引きつぐ
const old=fs.existsSync(O+'/index.html')?fs.readFileSync(O+'/index.html','utf8').match(/<script>\/\*@back\*\/[\s\S]*?\/\*back@\*\/<\/script>\n/):null;if(old)h=h.replace('<meta charset="utf-8">',m=>m+old[0]);
fs.writeFileSync(O+'/index.html',h);
fs.writeFileSync(O+'/manifest.webmanifest',JSON.stringify({name:'対戦アクション（仮）',short_name:'対戦（仮）',lang:'ja',id:'./',start_url:'./',scope:'./',display:'fullscreen',display_override:['fullscreen','standalone'],background_color:'#151a3a',theme_color:'#151a3a',icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}]},null,1));
fs.writeFileSync(O+'/sw.js',`// 通信があれば新しい版を（ブラウザの控えも見直す）、なければ手元の版を出す。モデルと絵は名前に版が付くので、手元を先に使う
const C = 'serius-${crypto.createHash('sha1').update(h+F.map(f=>H(O+'/'+f)).join()).digest('hex').slice(0,12)}', F = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', ${F.map(f=>`'${f}?${H(O+'/'+f)}'`).join(', ')}];
self.addEventListener('install', (e) => e.waitUntil(caches.open(C).then((c) => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('serius-') && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return; if (/\\.(glb|webp)$/.test(u.pathname)) { e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request))); return; } e.respondWith(fetch(e.request.url, { cache: e.request.cache === 'reload' ? 'reload' : 'no-cache' }).then((r) => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then((c) => c.put(e.request.mode === 'navigate' ? './' : e.request, k))); } return r; }).catch(() => caches.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }))); });
`);console.log(fs.statSync(O+'/index.html').size);
