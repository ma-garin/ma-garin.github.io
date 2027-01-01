/* ハコニワギア : 物語の追加戦と、クリア後の「挑戦の章」（物語・人物はすべてオリジナル） */
(function (g) {
  'use strict';
  const HG = g.HG, P = HG.PEOPLE;
  Object.assign(P, {
    nana: { name: 'ナナ', skin: '#f8d9bd', hair: '#f59e0b', style: 3, eye: '#7c2d12', cloth: '#ec4899' },
    riku: { name: 'リク', skin: '#c98f63', hair: '#1f2937', style: 4, eye: '#1e3a8a', cloth: '#65a30d' },
    gou: { name: '黒箱のゴウ', skin: '#b98762', hair: '#7f1d1d', style: 2, eye: '#fbbf24', cloth: '#27272a' },
    yuki: { name: 'ユキ', skin: '#fdeee4', hair: '#bae6fd', style: 3, eye: '#0369a1', cloth: '#38bdf8' },
    rin: { name: 'リン', skin: '#f0c8a0', hair: '#111827', style: 0, eye: '#059669', cloth: '#4338ca' },
    kai: { name: 'カイ', skin: '#e2b48c', hair: '#e11d48', style: 4, eye: '#111827', cloth: '#facc15' },
    hakase: { name: '測る博士', skin: '#ecd0b4', hair: '#f8fafc', style: 1, eye: '#475569', cloth: '#e2e8f0', beard: true },
    mei: { name: 'メイ', skin: '#fbe0cc', hair: '#065f46', style: 3, eye: '#be123c', cloth: '#a3e635' }
  });
  const L = (body, main, sub, back, legs) => ({ body, main, sub, back, legs });
  const add = {
    nana: { id: 'c1', arena: 'toyrail', foe: { who: 'nana', name: 'ナナ', loadout: L('plume', 'triway', 'rshoot', 'hillpod', 'std'), hpMul: 0.85 },
      intro: [['nana', '線路のハコニワへようこそ！　汽車は止まってくれないから、気をつけてね。'], ['sora', '動く壁ってことか……。'], ['nana', '乗ってもいいし、隠れてもいい。荷台なら壊せるよ！']],
      win: [['nana', '汽車の動きまで使うなんて！　じゃあこれ、わたしのお気に入り。'], ['narr', '動く壁の陰にいれば、ガンはほとんど防げる。ボムとポッドで追い出そう。']] },
    riku: { id: 'c2', arena: 'athletic', foe: { who: 'riku', name: 'リク', loadout: L('sylph', 'vertical', 'tomag', 'speedpod', 'spring'), hpMul: 0.9 },
      intro: [['narr', '汐見カップ予選。勝てば準決勝へ進める。'], ['riku', '橋の上を取った方が勝つ。それがここの決まりだ。'], ['sora', '下からも撃てるけど？'], ['riku', 'なら、やってみせてくれ。']],
      win: [['riku', '……まいった。上ばかり見てたのは、俺のほうだったな。']] },
    gou: { id: 'c3', arena: 'conveyor', foe: { who: 'gou', name: '黒箱のゴウ', loadout: L('fenrir', 'drill', 'linert', 'dashpod', 'quick'), hpMul: 1 },
      intro: [['gou', 'ここは集めたギアの仕分け場だ。おまえのも、箱に詰めてやる。'], ['sora', 'ダイチたちのギアも、この先にあるんだね。'], ['gou', '床は待ってくれないぜ？']],
      win: [['gou', 'ちっ……鍵なら持っていけ。奥の工場で、バンショウさんが待ってる。']] },
    yuki: { id: 'c4', arena: 'rink', foe: { who: 'yuki', name: 'ユキ', loadout: L('hayate', 'star', 'frost', 'skyfreeze', 'quad'), hpMul: 1 },
      intro: [['narr', '全国大会、一回戦。会場は、床一面の氷。'], ['yuki', '止まれない場所では、止まらない人が強いの。'], ['sora', 'すべるなら、跳べばいい。'], ['yuki', 'ふふ。着地も、すべるのよ。']],
      win: [['yuki', '上手にすべったわね。次の相手は、もっとくせ者よ。']] },
    rin: { id: 'c5', arena: 'orbit', foe: { who: 'rin', name: 'リン', loadout: L('trick', 'arcr', 'gemip', 'satel', 'boost'), hpMul: 1 },
      intro: [['rin', '準々決勝まで無敗か。記録は見せてもらった。'], ['sora', 'そっちも無敗だって聞いたよ。'], ['rin', '回る壁を読め。読めないほうが負ける。']],
      win: [['rin', '……読まれていたのは私か。次も、勝て。'], ['narr', '曲がる弾は、壁のうしろの相手にも届く。壁に頼りすぎないこと。']] },
    ban: { id: 'c6', arena: 'caldera', foe: { who: 'banshou', name: 'バンショウ', loadout: L('redline', 'flare', 'geo', 'beast', 'short'), hpMul: 1.05 },
      intro: [['banshou', '待っていたぞ、ソラ。この先へ行くなら、まず俺を越えていけ。'], ['sora', '敵……じゃないの？'], ['banshou', '敵だ。だが、おまえが負けるところは見たくない。溶岩に落ちるなよ！']],
      win: [['banshou', 'よし、その腕なら届く。シキを……止めてやってくれ。']] }
  };
  const C = HG.CHAPTERS; add.ban.who = 'banshou';
  C[0].battles.push(add.nana); C[1].battles.unshift(add.riku); C[2].battles.splice(1, 0, add.gou); C[3].battles.unshift(add.yuki); C[3].battles.splice(2, 0, add.rin); C[4].battles.unshift(add.ban);
  C[3].battles.find(b => b.id === 'b7').arena = 'cubes'; C[3].battles.find(b => b.id === 'b8').arena = 'orbit'; C[3].battles.find(b => b.id === 'c5').arena = 'rift'; C[4].battles.find(b => b.id === 'b9').arena = 'factory';
  const old = ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'b9', 'b10', 'b11'];
  HG.BATTLES = C.reduce((a, c) => a.concat(c.battles), []);
  /* 旧セーブの進み具合を、増えた対戦数に合わせて読み替える */
  HG.migrate = p => (p <= 0 ? 0 : p >= 11 ? HG.BATTLES.length : HG.BATTLES.findIndex(b => b.id === old[p]) - (HG.BATTLES[HG.BATTLES.findIndex(b => b.id === old[p]) - 1].id[0] === 'c' ? 1 : 0));

  /* 相手の構成。武器の種類が少しずつ増えていく */
  const F = { b1: L('valk', 'pulse', 'arc', 'stdpod', 'std'), b2: L('goutetsu', 'scatter', 'arcf', 'hillpod', 'std'), b3: L('valk', 'rail', 'gemib', 'satel', 'spring'), b4: L('tsubame', 'blade', 'linert', 'dashpod', 'sprint'), b5: L('mirage', 'stun', 'liner', 'spider', 'quick'), b6: L('redline', 'burner', 'wallb', 'wallpod', 'crawler'), b7: L('mirage', 'arcl', 'twinm', 'feint', 'quad'), b8: L('aegis', 'bee', 'cresp', 'floatp', 'hover'), b9: L('tsubame', 'multi', 'delta', 'sidewayg', 'sprint'), b10: L('goutetsu', 'magnum', 'idlep', 'speedpod', 'long'), b11: L('argus', 'rayfall', 'tomab', 'seekpod', 'hover') };
  HG.BATTLES.forEach(b => { if (F[b.id]) b.foe.loadout = F[b.id]; });

  /* 勝つと手に入るパーツ */
  const R = {
    b1: { body: ['brynn', 'taru'], main: ['triway'], sub: ['arcf'], back: ['hillpod', 'speedpod'] },
    b2: { body: ['sigrun', 'ushio', 'uguisu'], main: ['stun', 'vertical'], sub: ['lshoot', 'rshoot'], back: ['wallpod', 'skypod'], legs: ['crawler'] },
    c1: { body: ['plume', 'ribbon', 'kogara', 'clover'], main: ['sword'], sub: ['liners'], back: ['seekpodg', 'missile'] },
    c2: { body: ['sylph', 'undine', 'hibari'], main: ['eagle'], sub: ['tomag', 'wave'], back: ['reflect', 'umbrella'] },
    b3: { body: ['skyline', 'iwao', 'valk2'], main: ['rail', 'arcl'], sub: ['mine', 'gemib'], back: ['satel', 'spiderg'], legs: ['quad'] },
    b4: { body: ['mejiro', 'hotline', 'selene'], main: ['blade', 'splash'], sub: ['cluster', 'linert'], back: ['dashpod', 'sideway'] },
    b5: { body: ['mirage', 'phantom', 'frontline'], main: ['needle', 'arcr'], sub: ['idled', 'delay'], back: ['repair', 'rearc'], legs: ['quick'] },
    c3: { body: ['fenrir', 'kiba', 'rhino'], main: ['drill', 'dust'], sub: ['twinm', 'smash'], back: ['wavepod', 'hopg'] },
    b6: { body: ['redline', 'deadline', 'salaman', 'homura'], main: ['burner', 'bubble'], sub: ['pillar', 'wallb'], back: ['beast', 'throwd'], legs: ['short'] },
    c4: { body: ['hayate', 'tsumuji', 'suzuran'], main: ['star', 'trap'], sub: ['frost', 'subd'], back: ['skyfreeze', 'gndfreeze'], legs: ['hover'] },
    b7: { body: ['leon', 'inazuma', 'dryad'], main: ['disc', 'catch', 'accel'], sub: ['acro', 'tomab'], back: ['feint', 'decoy', 'jet'] },
    c5: { body: ['trick', 'spade', 'aurora', 'arashi'], main: ['multi', 'fang'], sub: ['gemip', 'rwave', 'lwave'], back: ['satelh', 'dwave'], legs: ['boost'] },
    b8: { body: ['aegis', 'balloon', 'dahlia', 'luna'], main: ['glider', 'fiveway'], sub: ['cresp', 'cresc'], back: ['floatp', 'hillpodg'], legs: ['long'] },
    c6: { body: ['koma', 'menko', 'colossa', 'strix'], main: ['flare', 'magnum'], sub: ['geo', 'delta'], back: ['hopb', 'triple'], legs: ['wide'] },
    b9: { body: ['rokuro', 'kendama', 'nebula', 'screw'], main: ['dragon', 'gball'], sub: ['idlep', 'delayc'], back: ['sidewayg', 'feintg', 'reart'] },
    b10: { body: ['grimm', 'eclipse', 'baron', 'mortar', 'gavial', 'beedama'], main: ['vlaser', 'phoenix', 'knuckle'], sub: ['gravity', 'subp'], back: ['emp', 'speedpodp', 'dashpodh'], legs: ['plus'] },
    b11: { body: ['argus', 'circus', 'yoyo', 'kogarashi', 'kanna', 'irori', 'zenmai', 'komuso'], main: ['rayfall', 'giant', 'swordrain'], sub: ['gigab'], back: ['gigap', 'throwp'] }
  };
  HG.BATTLES.forEach(b => { b.reward = R[b.id]; });
  const last = HG.BATTLES[HG.BATTLES.length - 1]; last.win = last.win.filter(q => !/THE END/.test(q[1])).concat([['narr', '― 本編 おわり ―'], ['genji', 'ソラ、全国から挑戦状が届いとるぞ。「挑戦の章」の始まりじゃ！']]);

  /* ---------- 挑戦の章 ----------
     rule: normal=自由 / once=一度勝った構成のパーツは以後使えない（脚は何度でも） / rent=支給品だけで戦う */
  const E = (who, name, lo, arena, o) => Object.assign({ who, name, loadout: lo, arena }, o);
  HG.CUPS = [
    { id: 'k1', name: '汐見の五人抜き', host: 'daichi', rule: 'normal', arena: 'park', intro: [['daichi', '全国帰りのソラに挑戦だ！　町の五人、全員と戦ってもらうぜ！'], ['sora', 'いいよ。順番にね。']], win: [['daichi', '五人とも負けか……。やっぱりソラはすげえや。']], reward: { main: ['xtriway'], sub: ['xarc'], back: ['xskypod'] },
      foes: [E('daichi', 'ダイチ', L('goutetsu', 'knuckle', 'arcf', 'wallpod', 'crawler'), 'park'), E('nana', 'ナナ', L('plume', 'multi', 'lshoot', 'hillpodg', 'wide'), 'toyrail'), E('riku', 'リク', L('sylph', 'phoenix', 'tomab', 'skypod', 'spring'), 'athletic'), E('shizuku', 'シズク', L('valk', 'rail', 'gemip', 'satelh', 'quad'), 'stadium'), E('minato', 'ミナト', L('tsubame', 'splash', 'linert', 'dashpod', 'sprint'), 'workshop')] },
    { id: 'k2', name: '一度きりの戦い', host: 'nana', rule: 'once', arena: 'toyrail', intro: [['nana', '一度勝ったパーツは、もう使えないよ。脚だけは何度でもオッケー！'], ['sora', 'いろんな武器を覚えておいて、よかった……。']], win: [['nana', 'ぜんぶ使いこなしてる！　かっこいい！']], reward: { main: ['xneedle'], sub: ['xgemi'], back: ['xhopg'] },
      foes: [E('nana', 'ナナ', L('plume', 'bubble', 'delta', 'floatp', 'hover'), 'toyrail'), E('mei', 'メイ', L('koma', 'trap', 'twinm', 'spiderg', 'quick'), 'conveyor'), E('kai', 'カイ', L('trick', 'accel', 'wallb', 'feint', 'boost'), 'athletic'), E('rin', 'リン', L('trick', 'arcl', 'cresp', 'reflect', 'boost'), 'rift'), E('nana', 'ナナ（本気）', L('plume', 'glider', 'idled', 'dwave', 'plus'), 'toyrail', { hpMul: 1.1 })] },
    { id: 'k3', name: '支給品バトル・遠距離', host: 'shizuku', rule: 'rent', arena: 'stadium', rent: { main: ['rail', 'dragon', 'arcl', 'arcr', 'rayfall', 'vlaser', 'glider', 'phoenix'] }, intro: [['shizuku', '使える銃は、私が用意した遠距離用だけ。……ほかのパーツは自由。でも、使えるのは一度ずつ。']], win: [['shizuku', '……悪くない狙い。']], reward: { body: ['miragex'], main: ['xvlaser'], sub: ['xliner'], back: ['xfeint'] },
      foes: [E('shizuku', 'シズク', L('valk', 'rail', 'cresp', 'satel', 'spring'), 'stadium'), E('kai', 'カイ', L('hayate', 'fiveway', 'liners', 'speedpod', 'long'), 'orbit'), E('yuki', 'ユキ', L('hayate', 'star', 'frost', 'skyfreeze', 'quad'), 'rink'), E('riku', 'リク', L('sylph', 'vertical', 'tomag', 'umbrella', 'spring'), 'athletic'), E('shizuku', 'シズク（本気）', L('mirage', 'rayfall', 'gemib', 'satelh', 'plus'), 'stadium', { hpMul: 1.1 })] },
    { id: 'k4', name: '氷と炎の連戦', host: 'yuki', rule: 'normal', arena: 'rink', intro: [['yuki', '氷、雪、溶岩。足もとを見ない人から、負けていくわ。']], win: [['yuki', '足もとも、相手も、ちゃんと見えているのね。']], reward: { body: ['sylphx'], main: ['xrayfall', 'xbee'], sub: ['xcres', 'xfrost'], back: ['xfloat'] },
      foes: [E('yuki', 'ユキ', L('hayate', 'needle', 'frost', 'gndfreeze', 'quad'), 'rink'), E('mei', 'メイ', L('plume', 'stun', 'arcs', 'skyfreeze', 'hover'), 'snow'), E('gou', 'ゴウ', L('fenrir', 'drill', 'geo', 'beast', 'quick'), 'conveyor'), E('banshou', 'バンショウ', L('redline', 'flare', 'pillar', 'wallpod', 'short'), 'caldera'), E('yuki', 'ユキ（本気）', L('sylph', 'swordrain', 'subd', 'skyfreeze', 'plus'), 'tide', { hpMul: 1.1 })] },
    { id: 'k5', name: '測る博士の課題', host: 'hakase', rule: 'rent', arena: 'dojo', rent: { body: ['valk', 'goutetsu', 'redline', 'plume', 'rokuro', 'mirage', 'trick'], main: ['pulse', 'stun', 'burner', 'fang', 'gball', 'catch', 'accel'], sub: ['arcs', 'wave', 'idled', 'delta', 'wallb', 'cresc', 'twinm'], back: ['stdpod', 'spider', 'hopb', 'rearc', 'umbrella', 'throwd', 'sideway'] }, intro: [['hakase', 'わしの用意したパーツだけで戦ってもらう。一度使ったら、おしまいじゃ。'], ['sora', '使ったことのない組み合わせばかりだ……。'], ['hakase', 'だから課題なんじゃよ。']], win: [['hakase', '満点じゃ！　数字だけでは測れんもんがあるのう。']], reward: { body: ['trickx'], main: ['xstar', 'xphoenix'], sub: ['xtwinm'], back: ['xreflect'] },
      foes: [E('hakase', '博士の試作1号', L('valk', 'triway', 'arc', 'seekpod', 'std'), 'dojo'), E('hakase', '博士の試作2号', L('aegis', 'giant', 'idlep', 'gigap', 'hover'), 'cubes'), E('mei', 'メイ', L('koma', 'sword', 'lwave', 'dashpodh', 'sprint'), 'snow'), E('kai', 'カイ', L('trick', 'magnum', 'smash', 'feintg', 'boost'), 'rift'), E('hakase', '博士の最高傑作', L('argus', 'multi', 'gemip', 'floatp', 'plus'), 'cubes', { hpMul: 1.1 })] },
    { id: 'k6', name: '改造品の夜', host: 'gou', rule: 'normal', arena: 'factory', intro: [['gou', '今夜の相手は、全員が改造品を持っている。それでもやるか？'], ['sora', '受けて立つよ。']], win: [['gou', '改造品にも頼らず勝っちまうとはな……。これは預けておく。変な使い方をするなよ。']], reward: { body: ['ganseki'], main: ['xdust', 'xknuckle', 'xring'], sub: ['xdelay', 'xarcf', 'xwave'], back: ['xbeast', 'xside', 'xdash'] },
      foes: [E('kuro', '元・黒箱の一人', L('mirage', 'xtriway', 'xliner', 'xfeint', 'quick'), 'factory'), E('gou', 'ゴウ', L('fenrir', 'xknuckle', 'xdelay', 'xdash', 'quick'), 'conveyor'), E('kai', 'カイ', L('trick', 'xneedle', 'xtwinm', 'xskypod', 'boost'), 'orbit'), E('tenma', 'テンマ', L('mirage', 'xring', 'xshoot', 'xside', 'quad'), 'cubes'), E('banshou', 'バンショウ', L('goutetsu', 'xdragon', 'xcres', 'xbeast', 'crawler'), 'caldera', { hpMul: 1.1 })] },
    { id: 'k7', name: '使い切り十人抜き', host: 'rin', rule: 'once', arena: 'rift', intro: [['rin', '十戦。勝つたびに、使った体と武器は封じられる。最後に何が残る？'], ['sora', '最後まで、考えて組むよ。']], win: [['rin', '……十通りの戦い方か。私の負けだ。']], reward: { body: ['valkx'], main: ['xdragon'], sub: ['xshoot'], back: ['xhopb'] },
      foes: [E('daichi', 'ダイチ', L('goutetsu', 'scatter', 'arc', 'hillpod', 'std'), 'park'), E('mei', 'メイ', L('koma', 'rapid', 'lshoot', 'spider', 'quick'), 'workshop'), E('riku', 'リク', L('sylph', 'eagle', 'tomag', 'skypod', 'spring'), 'athletic'), E('nana', 'ナナ', L('plume', 'dust', 'wave', 'dwave', 'wide'), 'toyrail'), E('gou', 'ゴウ', L('fenrir', 'drill', 'linert', 'dashpod', 'quick'), 'conveyor'), E('shizuku', 'シズク', L('valk', 'vlaser', 'gemip', 'satel', 'long'), 'stadium'), E('kaguya', 'カグヤ', L('aegis', 'bee', 'cresp', 'floatp', 'hover'), 'orbit'), E('tenma', 'テンマ', L('mirage', 'arcr', 'delayc', 'decoy', 'quad'), 'cubes'), E('minato', 'ミナト', L('tsubame', 'burner', 'delta', 'sideway', 'sprint'), 'tide'), E('rin', 'リン', L('trick', 'swordrain', 'gemib', 'reflect', 'boost'), 'rift', { hpMul: 1.15 })] },
    { id: 'k8', name: '箱庭の頂点', host: 'shiki', rule: 'normal', arena: 'core', intro: [['shiki', '先生のもとで、もう一度組み直した。私の全力と……アルゴスの新しい姿を見てほしい。'], ['argus', '再学習、完了。今度は、楽しむために。']], win: [['argus', '敗北を記録。……とても、楽しい。'], ['genji', 'よくやった、ソラ。もう教えることは何もないわい。'], ['narr', '― 挑戦の章 おわり ―　でも、組み合わせはまだまだ終わらない。']], reward: { sub: ['xgiga'], back: ['xwavepod', 'xskyd'] },
      foes: [E('kaguya', 'カグヤ', L('aegis', 'xbee', 'xgemi', 'xfloat', 'plus'), 'orbit'), E('tenma', 'テンマ', L('mirage', 'xstar', 'xwave', 'xhopg', 'boost'), 'cubes'), E('banshou', 'バンショウ', L('redline', 'xphoenix', 'wallb', 'wallpod', 'short'), 'tide'), E('genji', '源じい', L('valk', 'xvlaser', 'arcf', 'seekpodg', 'plus'), 'workshop', { hpMul: 1.05 }), E('shiki', 'シキ', L('goutetsu', 'xdragon', 'xgiga', 'xwavepod', 'long'), 'core', { hpMul: 1.1 }), E('argus', 'アルゴス・改', L('argus', 'xrayfall', 'xarcf', 'xskyd', 'plus'), 'core', { hpMul: 1.2, mirror: true })] }
  ];
  /* 得点: 勝利1000 + 残りHP + 残り時間。相手が強いほど倍率が上がる */
  HG.cupScore = (hp, time, lv) => Math.round((1000 + Math.round(hp * 1000) + Math.round(time * 10)) * (0.7 + 0.06 * lv));
  HG.medal = avg => (avg >= 2050 ? 3 : avg >= 1650 ? 2 : 1);
  const un0 = HG.unlockedAt;
  HG.unlockedAt = (prog, cups) => { const u = un0(prog); HG.CUPS.forEach(c => { if (cups && cups[c.id]) Object.keys(c.reward).forEach(s => c.reward[s].forEach(id => { if (!u[s].includes(id)) u[s].push(id); })); }); return u; };
})(typeof window !== 'undefined' ? window : globalThis);
