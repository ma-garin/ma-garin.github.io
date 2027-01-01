/* ハコニワギア : 登場人物の絵(立体で形を作り、線と影で描いたもの)。名前: [表情の位置 左%, 上%, 幅%, 高さ%, 表情の種類] */
(function (g) {
  'use strict';
  const HG = g.HG, T = HG.FIG = {"sora":[29.0,21.6,34.0,26.4,"bcdekt"],"genji":[38.0,24.8,33.0,13.6,"c"],"daichi":[37.0,21.6,35.0,26.4,"bcdekt"],"shizuku":[36.0,22.4,35.0,25.6,"bcdekt"],"minato":[37.0,22.4,34.0,25.6,"bcdekt"],"kuro":[0,0,0,0,""],"banshou":[38.0,26.4,32.0,23.2,"bcdekt"],"tenma":[38.0,27.2,32.0,24.8,"bcdekt"],"kaguya":[37.0,25.6,33.0,24.8,"bcdekt"],"shiki":[37.0,22.4,34.0,25.6,"bcdekt"],"argus":[0,0,0,0,""],"nana":[36.0,22.4,35.0,25.6,"bcdekt"],"riku":[37.0,22.4,34.0,25.6,"bcdekt"],"gou":[39.0,27.2,31.0,24.0,"bcdekt"],"yuki":[36.0,23.2,35.0,24.8,"bcdekt"],"rin":[38.0,28.8,32.0,24.8,"bcdekt"],"kai":[37.0,29.6,33.0,24.8,"bcdekt"],"mei":[36.0,25.6,35.0,25.6,"bcdekt"],"hakase":[47.0,40.0,17.0,13.6,"bcdet"],"boy":[35.0,21.6,37.0,26.4,"bcdekt"],"girl":[35.0,22.4,36.0,25.6,"bcdekt"],"girl2":[35.0,22.4,36.0,25.6,"bcdekt"],"kid":[33.0,30.4,39.0,27.2,"bcdekt"],"clerk":[36.0,23.2,35.0,24.8,"bcdekt"],"mom":[36.0,23.2,35.0,24.8,"bcdekt"],"man":[38.0,25.6,32.0,24.8,"bcdekt"],"guard":[37.0,25.6,33.0,24.8,"bcdekt"],"old":[38.0,24.8,33.0,23.2,"bcdet"],"cat":[0,0,0,0,""]};
  const V = '?v=54a97d83cd', src = n => 'cast/' + n + '.webp' + V, got = {};
  /* 先に読み込んでおく */
  const pre = n => got[n] || (got[n] = new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(); i.src = src(n); }));
  HG.castLoad = who => T[who] ? Promise.all([who].concat((T[who][4] || '').split('').map(q => who + '_' + q)).map(pre)) : Promise.resolve();
  /* 小さい絵は1枚にまとめてあり、使うときに切り出す。sheet(絵, 並び, 列, 幅, 高さ)(名前) → 画像の場所 */
  const sheet = (f, L, c, w, h) => { let p = null; const o = {}; return k => o[k] || (o[k] = (p || (p = new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = src(f); }))).then(i => { const q = document.createElement('canvas'), n = Math.max(0, L.indexOf(k)); q.width = w; q.height = h; q.getContext('2d').drawImage(i, (n % c) * w, ((n / c) | 0) * h, w, h, 0, 0, w, h); return q.toDataURL('image/webp', 0.92); }, () => { p = null; delete o[k]; return ''; })); };
  const ico = sheet('icons', Object.keys(T), 6, 192, 192); HG.stagePhoto = sheet('stages', 'athletic caldera conveyor core cubes dojo factory orbit park rift rink snow stadium tide toyrail workshop'.split(' '), 4, 320, 180);
  HG.castIcon = (who, cls) => { const i = document.createElement('img'); i.className = cls || 'chip'; i.alt = ''; ico(T[who] ? who : 'kuro').then(u => { if (u) i.src = u; }); return i; };
  /* せりふから表情を選ぶ: b強く言う c驚く d笑う e困る・沈む */
  HG.mood = t => {
    if (/！？|？！|えっ|えぇ|まさか|なんだって|なに！|なんだ、|うわ|ひゃ/.test(t)) return 'c';
    if (/ちっ|くっ|ぐっ|すまな|すまん|ごめん|負けた|の負け|まいった|しまった|弱い|怖|こわ|わからな|分からな|奪|盗|泣|さびし|心配|無理|だめ|ダメ|悔し|くやし|やられ|取られ|壊され/.test(t) && !/！$/.test(t)) return 'e';
    if (/はは|ふふ|へへ|えへ|にゃ|ようこそ|ありがと|おめでと|やった|うれし|嬉し|楽し|たのし|さすが|いいね|いい勝負|よかった|よし、|よく来た|よくやった|上手|すごい|最高|みごと|見事|おもしろ|面白|好き|お気に入り|まかせ|任せ/.test(t)) return 'd';
    if (/^……/.test(t)) return 'e';
    if (/！/.test(t)) return 'b';
    return '';
  };
  /* 立ち絵。set(名前, 表情), tick(話しているか), dim(奥に下げる) */
  HG.bust = function (side) {
    const b = document.createElement('div'), m = document.createElement('img'); b.className = 'fbu ' + (side ? 'r' : 'l'); m.alt = ''; b.appendChild(m); let who = null, n = (Math.random() * 60) | 0, P = {}, tok = 0, ex = '';
    const show = k => { for (const s in P) P[s].style.visibility = s === k ? 'visible' : 'hidden'; };
    const mood = (k, t) => { const e = P[k] ? k : ''; if (e && t) { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); } ex = e; show(ex); };
    return { b, has: () => who, dim(v) { b.classList.toggle('dim', v); },
      set(w, k) { k = k || ''; if (w === who) return mood(k, k !== ex); who = w; ex = ''; const c = ++tok; b.classList.remove('in', 'hit'); HG.castLoad(w).then(() => { if (c !== tok) return; m.src = src(w); Object.keys(P).forEach(q => P[q].remove()); P = {}; const [x, y, ww, h, E] = T[w]; (E || '').split('').forEach(s => { const i = document.createElement('img'); i.alt = ''; i.src = src(w + '_' + s); i.style.cssText = 'left:' + x + '%;top:' + y + '%;width:' + ww + '%;height:' + h + '%;visibility:hidden'; i.className = 'fp'; b.appendChild(i); P[s] = i; }); mood(k); void b.offsetWidth; b.classList.add('in'); }); this.nx = k; },
      tick(talk) { n++; if (ex) return; show(talk && ((n >> 2) & 1) ? 't' : !talk && n % 78 < 4 ? 'k' : ''); } };
  };
})(window);
