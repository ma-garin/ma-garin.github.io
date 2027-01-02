/* ハコニワギア : 登場人物の絵(立体で形を作り、線と影で描いたもの)。名前: [表情の位置 左%, 上%, 幅%, 高さ%, 表情の種類] */
(function (g) {
  'use strict';
  const HG = g.HG, T = HG.FIG = {"sora":[23.28,24.88,35.0,31.31,"dbcpe"],"genji":[19.84,24.62,36.8,31.69,"dbce"],"daichi":[22.03,26.25,36.33,36.0,"dbce"],"shizuku":[21.33,28.12,35.23,29.5,"dbce"],"minato":[22.97,24.75,33.98,31.56,"dbcpx"],"kuro":[26.17,30.5,26.48,28.44,"bc"],"banshou":[22.03,25.19,33.28,32.25,"dbcp"],"tenma":[24.77,26.56,30.31,28.31,"dceg"],"kaguya":[22.5,27.12,33.75,27.06,"dbce"],"shiki":[18.59,25.56,48.05,37.0,"dbcpe"],"argus":[20.19,11.74,59.59,48.56,"bcd"],"nana":[12.66,28.81,46.72,29.44,"dbce"],"riku":[23.83,26.56,33.2,29.69,"dbcp"],"gou":[23.12,26.75,35.0,40.19,"dbc"],"yuki":[21.56,26.19,34.92,28.56,"dbce"],"rin":[21.09,27.81,33.83,30.25,"bcd"],"kai":[21.09,27.25,34.3,31.88,"dbcp"],"mei":[22.03,26.31,37.34,28.56,"dbce"],"hakase":[25.55,27.12,32.97,31.94,"dc"],"boy":[24.22,28.75,34.69,25.19,"dc"],"girl":[22.34,25.12,34.06,29.06,"dc"],"girl2":[21.02,28.62,35.62,26.38,"de"],"kid":[23.12,28.44,32.27,33.94,"dc"],"clerk":[20.78,32.5,34.45,26.25,"de"],"mom":[27.19,25.25,25.16,27.06,"de"],"man":[22.27,23.81,32.66,39.31,"db"],"guard":[22.73,26.19,34.61,30.56,"bc"],"old":[21.25,23.31,35.94,32.5,"dc"],"cat":[20.19,8.27,30.07,28.54,"dc"]};
  /* 向き: 受け取った絵はすべて左向き。左に立つ人は右向きにする。右向きの絵(名前_r)があれば使い、なければ反転する */
  const TR = HG.FIGR = {"argus":[20.19,11.74,59.59,48.56,"bcd"],"banshou":[45.62,25.62,33.05,30.5,"dbcp"],"daichi":[45.94,26.25,33.28,29.44,"dbce"],"genji":[43.91,24.75,35.94,38.38,"dbce"],"gou":[44.22,27.38,31.09,31.19,"dbc"],"kaguya":[42.5,27.88,35.47,27.69,"dbce"],"kai":[45.62,27.19,33.59,30.88,"dbcp"],"mei":[46.02,26.88,34.45,27.06,"dbce"],"minato":[41.02,20.69,37.58,42.06,"dbcpx"],"nana":[46.8,29.81,33.59,27.19,"dbce"],"riku":[49.14,26.69,31.02,29.0,"dbcp"],"rin":[47.03,24.44,34.22,35.5,"bcd"],"shiki":[45.55,25.75,32.66,31.44,"dbcpe"],"shizuku":[47.66,28.06,34.22,33.56,"dbce"],"sora":[0,0,0,0,""],"tenma":[23.67,26.06,29.61,28.38,"dceg"],"yuki":[44.61,26.88,33.83,27.94,"dbce"]};
  const V = '?v=18dab848b6', src = n => 'cast/' + n + '.webp' + V, got = {};
  /* 先に読み込んでおく */
  const pre = n => got[n] || (got[n] = new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(); i.src = src(n); }));
  /* 必殺のカットイン。数字は顔の横位置(0〜1)。縦画面でも顔が切れないように寄せる */
  const CUT = HG.CUT = { sora: 0.51, minato: 0.42, shizuku: 0.46, daichi: 0.55, genji: 0.5, shiki: 0.42, banshou: 0.28, tenma: 0.37, kaguya: 0.55, nana: 0.47, riku: 0.35, gou: 0.46, yuki: 0.5, rin: 0.3, kai: 0.46, mei: 0.45, argus: 0.49, kuro: 0.33 };
  HG.cutLoad = who => CUT[who] ? pre(who + '_cutin') : HG.castLoad(who);
  HG.cutImg = (who, w, h) => { const i = document.createElement('img'), v = Math.min(1, (w / h) / (16 / 9)), f = CUT[who] || 0.5; i.alt = ''; i.src = src(CUT[who] ? who + '_cutin' : who); i.style.objectPosition = (v > 0.99 ? 50 : Math.max(0, Math.min(100, (100 * (f - v / 2)) / (1 - v)))).toFixed(1) + '% 24%'; return i; };
  HG.castLoad = who => { const L = (n, F) => F ? [n].concat((F[4] || '').split('').map(q => n + '_' + q)) : []; const R = who !== 'sora' && TR[who]; return Promise.all((R ? L(who + '_r', R) : L(who, T[who])).map(pre)); }; /* 主要な人物は左に立つので、右向きの絵だけを読む */
  /* 小さい絵は1枚にまとめてあり、使うときに切り出す。sheet(絵, 並び, 列, 幅, 高さ)(名前) → 画像の場所 */
  const sheet = (f, L, c, w, h) => { let p = null; const o = {}; return k => o[k] || (o[k] = (p || (p = new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = src(f); }))).then(i => { const q = document.createElement('canvas'), n = Math.max(0, L.indexOf(k)); q.width = w; q.height = h; q.getContext('2d').drawImage(i, (n % c) * w, ((n / c) | 0) * h, w, h, 0, 0, w, h); return q.toDataURL('image/webp', 0.92); }, () => { p = null; delete o[k]; return ''; })); };
  const ico = sheet('icons', Object.keys(T), 6, 192, 192); HG.stagePhoto = sheet('stages', 'athletic caldera conveyor core cubes dojo factory orbit park rift rink snow stadium tide toyrail workshop'.split(' '), 4, 320, 180);
  HG.castIcon = (who, cls) => { const i = document.createElement('img'); i.className = cls || 'chip'; i.alt = ''; ico(T[who] ? who : 'kuro').then(u => { if (u) i.src = u; }); return i; };
  /* せりふから表情を選ぶ: b真剣・怒り c驚く d笑う e困る・沈む p苦悶 (x操られた状態は、せりふ側で指定する) */
  HG.mood = t => {
    if (/！？|？！|えっ|えぇ|まさか|なんだって|なに！|なんだ、|うわ|ひゃ/.test(t)) return 'c';
    if (/ちっ|くっ|ぐっ|ぐぅ|うぐ|負けた|まいった|悔し|くやし|やられた/.test(t) && !/最高|楽し|たのし|ありがと|おもしろ|面白/.test(t)) return 'p';
    if (/すまな|すまん|ごめん|負けた|の負け|まいった|しまった|弱い|怖|こわ|わからな|分からな|奪|盗|泣|さびし|心配|無理|だめ|ダメ|悔し|くやし|やられ|取られ|壊され/.test(t) && !/！$/.test(t)) return 'e';
    if (/はは|ふふ|へへ|えへ|にゃ|ようこそ|ありがと|おめでと|やった|うれし|嬉し|楽し|たのし|さすが|いいね|いい勝負|よかった|よし、|よく来た|よくやった|上手|すごい|最高|みごと|見事|おもしろ|面白|好き|お気に入り|まかせ|任せ/.test(t)) return 'd';
    if (/^……/.test(t)) return 'e';
    if (/！/.test(t)) return 'b';
    return '';
  };
  /* 立ち絵。set(名前, 表情), tick(話しているか), dim(奥に下げる) */
  const ALT = { p: ['e', 'c'], e: ['p'], g: ['d'], x: ['b'] }, pick = (k, E) => [k].concat(ALT[k] || []).find(q => q && (E || '').includes(q)) || '';
  /* 使う絵を決める。右に立つ人は元の絵。左に立つ人は右向きの絵。右向きにその表情がまだなければ、表情つきの元の絵を反転する */
  const art = (w, side, k) => { const R = !side && TR[w], e = pick(k, T[w][4]); return R && (!e || pick(k, R[4])) ? { n: w + '_r', F: R, flip: false } : { n: w, F: T[w], flip: !side }; };
  /* 土台の絵と表情を1枚のキャンバスに合成してから出す(絵を重ねて置くと、描画の重い場面で出遅れて空白になることがある) */
  const CW = 960, CH = 1200, IM = {}, load = n => IM[n] || (IM[n] = new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete IM[n]; ng(n); }; i.src = src(n); }));
  HG.bust = function (side) {
    const b = document.createElement('div'), m = document.createElement('canvas'), c2 = m.getContext('2d'); m.width = CW; m.height = CH; b.className = 'fbu ' + (side ? 'r' : 'l'); b.appendChild(m); let who = null, now = '', tok = 0;
    const draw = (a, base, face) => {
      c2.globalCompositeOperation = 'source-over'; c2.clearRect(0, 0, CW, CH); c2.drawImage(base, 0, 0, CW, CH);
      if (face) { const [x, y, w, h] = a.F; c2.drawImage(face, (x * CW) / 100, (y * CH) / 100, (w * CW) / 100, (h * CH) / 100); }
      const g = c2.createLinearGradient(0, 0, 0, CH); g.addColorStop(0.84, '#000'); g.addColorStop(0.99, 'transparent'); c2.globalCompositeOperation = 'destination-in'; c2.fillStyle = g; c2.fillRect(0, 0, CW, CH); const s = c2.createLinearGradient(0, 0, CW, 0); s.addColorStop(0, 'transparent'); s.addColorStop(0.07, '#000'); s.addColorStop(0.93, '#000'); s.addColorStop(1, 'transparent'); c2.fillStyle = s; c2.fillRect(0, 0, CW, CH); b.classList.toggle('flip', a.flip);
    };
    return { b, has: () => who, dim(v) { b.classList.toggle('dim', v); },
      set(w, k) {
        k = k || ''; const a = art(w, side, k), e = pick(k, a.F[4]), key = a.n + (e && '_' + e), same = w === who; if (same && key === now) return; who = w; now = key; const c = ++tok; if (!same) b.classList.remove('in', 'hit'); HG.castLoad(w);
        Promise.all([load(a.n), e ? load(a.n + '_' + e).catch(() => null) : null]).then(([p, q]) => { if (c !== tok) return; draw(a, p, q); b.dataset.art = key; if (!same) { void b.offsetWidth; b.classList.add('in'); } else if (e) { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); } }).catch(() => { if (c === tok) now = ''; });
      },
      tick(talk) { b.classList.toggle('tk', !!talk); } };
  };
})(window);
