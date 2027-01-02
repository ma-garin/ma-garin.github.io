/* ハコニワギア : パーツ・ステージ・ストーリー定義（すべてオリジナル） */
(function (g) {
  'use strict';
  const HG = g.HG || (g.HG = {});

  HG.SLOTS = ['body', 'main', 'sub', 'back', 'legs'];
  HG.SLOT_NAMES = { body: 'ボディ', main: 'ガン', sub: 'ボム', back: 'ポッド', legs: 'レッグ' };

  HG.PARTS = {
    body: [
      { id: 'valk', atk: 'strike', name: 'ヴァルク', desc: '素直な万能機。最初の相棒。', hp: 1000, def: 1.0, airJump: 1, airDash: 1, poise: 100, c1: 0x3b82f6, c2: 0xf1f5f9 },
      { id: 'tsubame', atk: 'rush', name: 'ツバメ', desc: '軽装高機動。空中で2回跳べて、2回ダッシュできる。', hp: 980, def: 0.99, airJump: 2, airDash: 2, poise: 85, c1: 0x10b981, c2: 0xfef3c7 },
      { id: 'goutetsu', atk: 'strike', name: 'ゴウテツ', desc: '重装甲で倒れにくい。空中ジャンプ不可。', hp: 1000, def: 0.92, airJump: 0, airDash: 1, poise: 160, c1: 0xd97706, c2: 0x57534e },
      { id: 'redline', atk: 'rise', name: 'レッドライン', desc: 'HP35%以下で火力1.35倍。', hp: 980, def: 1.0, airJump: 1, airDash: 1, poise: 100, trait: 'berserk', c1: 0xdc2626, c2: 0x1f2937 },
      { id: 'mirage', atk: 'evade', name: 'ミラージュ', desc: 'ダッシュ中は弾がすり抜ける。', hp: 900, def: 1.04, airJump: 1, airDash: 2, poise: 90, trait: 'phase', c1: 0x8b5cf6, c2: 0xe9d5ff },
      { id: 'aegis', atk: 'rise', name: 'アイギス', desc: '衝撃がすぐ抜け、再起動の無敵が長い。', hp: 1030, def: 0.98, airJump: 1, airDash: 1, poise: 112, trait: 'guard', c1: 0xeab308, c2: 0xf8fafc },
      { id: 'argus', atk: 'evade', name: 'アルゴス', desc: '敵を見通す眼。弾の追尾が1.25倍。', hp: 980, def: 1.0, airJump: 2, airDash: 2, poise: 105, trait: 'eye', c1: 0x334155, c2: 0xf43f5e }
    ],
    main: [
      { id: 'pulse', name: 'パルスライフル', desc: '3連射の中距離銃。扱いやすい。', type: 'burst', dmg: 27, shots: 3, gap: 0.08, cd: 0.64, speed: 32, homing: 1.15, poise: 13, color: 0x60a5fa },
      { id: 'rapid', name: 'ラピッドガン', desc: '押し続けて弾幕。弾切れで再装填。', type: 'auto', dmg: 23, cd: 0.1, speed: 36, homing: 0.9, spread: 0.05, clip: 26, reload: 1.4, poise: 6, color: 0xfde047 },
      { id: 'scatter', name: 'スキャッター', desc: '7発の散弾。近いほど強い。', type: 'spread', dmg: 31, pellets: 7, cd: 0.7, speed: 34, spread: 0.36, life: 0.5, poise: 11, color: 0xfb923c },
      { id: 'rail', name: 'レールランス', desc: '溜めて撃つ高速の一撃。溜め中は動けない。', type: 'rail', dmg: 112, cd: 1.85, speed: 85, homing: 0.3, windup: 0.28, poise: 60, color: 0x22d3ee },
      { id: 'bee', name: 'ビーシューター', desc: 'しつこく追う蜂型弾。遅いが当たる。', type: 'seek', dmg: 27, shots: 2, cd: 0.8, speed: 15, homing: 3.4, life: 2.4, poise: 9, color: 0xf472b6 },
      { id: 'disc', name: 'リコシェディスク', desc: '壁や柱で跳ね返る円盤。', type: 'disc', dmg: 60, cd: 0.8, speed: 27, homing: 0.7, bounces: 4, life: 3, poise: 28, color: 0x4ade80 },
      { id: 'burner', name: 'バーナー', desc: '至近距離を焼き続ける火炎放射。', type: 'flame', dmg: 26, cd: 0.05, speed: 27, life: 0.4, spread: 0.18, poise: 4.2, color: 0xf97316 },
      { id: 'blade', name: 'ブーストブレード', desc: '突進斬り。当たれば一気に崩せる。', type: 'blade', dmg: 128, cd: 1.15, poise: 80, color: 0xe879f9 }
    ],
    sub: [
      { id: 'arc', name: 'アークボム', desc: '相手の位置へ山なりに投げる。', type: 'lob', dmg: 110, radius: 3.2, cd: 2.4, flight: 0.85, poise: 45, color: 0xfacc15 },
      { id: 'liner', name: 'ライナーボム', desc: 'まっすぐ高速で飛ぶ爆弾。', type: 'line', dmg: 92, radius: 2.4, cd: 1.9, speed: 25, poise: 36, color: 0xfb7185 },
      { id: 'cluster', name: 'クラスターボム', desc: '着弾後、周囲に5つ飛び散る。', type: 'cluster', dmg: 68, radius: 2.4, cd: 3.0, flight: 0.9, count: 5, poise: 26, color: 0xa3e635 },
      { id: 'mine', name: 'サイレントマイン', desc: '足元に設置（3個まで）。近づくと爆発。', type: 'mine', dmg: 136, radius: 3.2, cd: 2.0, max: 3, poise: 75, color: 0xef4444 },
      { id: 'pillar', name: 'フレイムピラー', desc: '相手の足元に火柱を立てる。', type: 'pillar', dmg: 53, radius: 2.4, dur: 1.5, cd: 2.7, delay: 0.5, poise: 14, color: 0xf97316 },
      { id: 'frost', name: 'フロストボム', desc: '当たると足が鈍る。', type: 'lob', dmg: 75, radius: 3.4, cd: 2.8, flight: 0.75, slow: 2.6, poise: 30, color: 0x7dd3fc },
      { id: 'gravity', name: 'グラビティボム', desc: '吸い寄せてから爆発する。', type: 'gravity', dmg: 125, radius: 5.5, cd: 3.6, flight: 0.75, pull: 0.8, poise: 55, color: 0xa78bfa }
    ],
    back: [
      { id: 'seekpod', name: 'シーカーポッド', desc: '入力方向へ3個撃ち出し、床を這って追いかける。', type: 'pod', mode: 'seek', cd: 4.5, dmg: 39, count: 3, fan: 0.6, life: 4, radius: 2.1, poise: 24, color: 0x5eead4 },
      { id: 'wallpod', name: 'ウォールポッド', desc: '入力方向へ一列に浮かべ、近づくと爆発する。', type: 'pod', mode: 'wall', cd: 4.4, dmg: 76, count: 4, fan: 0, life: 3, radius: 2.3, poise: 28, color: 0xfdba4d },
      { id: 'skypod', name: 'スカイポッド', desc: '頭上へ回り込み、真上から落ちる。空中の敵に強い。', type: 'pod', mode: 'sky', cd: 5.2, dmg: 56, count: 3, fan: 1.1, life: 4.5, radius: 2.3, poise: 26, color: 0xa5b4fc },
      { id: 'drone', name: 'ガンドローン', desc: '自動で撃つ子機を6秒出す。', type: 'drone', cd: 9, dur: 6, dmg: 15, gap: 0.5, color: 0x38bdf8 },
      { id: 'shield', name: 'シールドビット', desc: '回る盾が弾を消す。', type: 'shield', cd: 10, dur: 4.5, hits: 6, color: 0x67e8f9 },
      { id: 'missile', name: 'ミサイルポッド', desc: '追尾ミサイルを4発打ち上げる。', type: 'missile', cd: 6.5, dmg: 34, count: 4, color: 0xfca5a5 },
      { id: 'repair', name: 'リペアユニット', desc: '4秒かけてHPを回復。倒されると中断。', type: 'repair', cd: 15, dur: 4, heal: 160, color: 0x86efac },
      { id: 'decoy', name: 'デコイ', desc: '分身を出して敵の狙いをそらす。', type: 'decoy', cd: 8, dur: 4, color: 0xc4b5fd },
      { id: 'jet', name: 'ジェットパック', desc: '加速して飛ぶ。ジャンプ長押しで上昇。', type: 'jet', cd: 6.5, dur: 3.8, color: 0xfdba74 },
      { id: 'emp', name: 'EMPバースト', desc: '周りの弾を消し、近くの敵を止める。', type: 'emp', cd: 10, radius: 8, stun: 0.9, dmg: 55, color: 0x93c5fd }
    ],
    legs: [
      { id: 'std', land: 1, name: 'ツインレッグ', desc: '癖のない二脚。', speed: 10.5, accel: 70, jump: 13, dash: 26, dashTime: 0.2, fall: 1 },
      { id: 'sprint', land: 0.8, name: 'スプリンター', desc: '地上最速。ジャンプは低め。', speed: 13.6, accel: 90, jump: 11, dash: 29, dashTime: 0.2, fall: 1 },
      { id: 'spring', land: 1.25, name: 'ハイジャンパー', desc: '高く跳んで頭上を取る。', speed: 10.9, accel: 60, jump: 18, dash: 25, dashTime: 0.2, fall: 1 },
      { id: 'hover', land: 0.35, name: 'ホバー', desc: 'ふわりと落下し、滑るように動く。', speed: 12, accel: 34, jump: 12.5, dash: 26, dashTime: 0.24, fall: 0.45 },
      { id: 'crawler', land: 0.9, name: 'クローラー', desc: '遅いが装甲+8%で倒れにくい。', speed: 9.8, accel: 60, jump: 10, dash: 25, dashTime: 0.22, fall: 1, def: 0.88, poise: 50 },
      { id: 'quad', land: 0.6, name: 'クアッド', desc: '撃っても減速せず、ダッシュが長い。', speed: 11.2, accel: 80, jump: 11.5, dash: 27, dashTime: 0.28, fall: 1, stable: true }
    ]
  };

  HG.HP_SCALE = 1.6;
  /* 画面に出す数は、HP1000を基準にそろえる(中の計算と対戦の長さは変えない) */
  HG.D = v => Math.max(v > 0 ? 1 : 0, Math.round(v / HG.HP_SCALE));

  /* 体当たり: start=溜め act=突進(無敵) rec=外したときの隙 */
  HG.TACKLE = {
    strike: { name: '攻撃', start: 0.2, act: 0.34, rec: 0.5, sp: 31, dmg: 170 },
    rise: { name: '対空', start: 0.14, act: 0.38, rec: 0.48, sp: 22, vy: 13, dmg: 145 },
    rush: { name: '移動', start: 0.1, act: 0.6, rec: 0.38, sp: 30, hop: 17, dmg: 105 },
    evade: { name: '回避', start: 0, act: 0.58, rec: 0.42, sp: 32, dmg: 115 }
  };

  HG.START_PARTS = {
    body: ['valk', 'tsubame'], main: ['pulse', 'scatter'], sub: ['arc', 'liner'],
    back: ['seekpod', 'drone', 'shield'], legs: ['std', 'sprint']
  };
  HG.START_LOADOUT = { body: 'valk', main: 'pulse', sub: 'arc', back: 'drone', legs: 'std' };

  const box = (x, z, w, d, h) => ({ x, z, w, d, h });
  const wall = (x, z, w, d, h) => ({ x, z, w, d, h, wall: 1 });       // 壊せない壁
  const crate = (x, z, k) => ({ x, z, w: k || 1.9, d: k || 1.9, h: k || 1.9, crate: 1 }); // 壊せる木箱
  HG.ARENAS = {
    workshop: { name: '源工房', half: 17, floor: '#8a6a48', line: '#b99a72', sky: 0x2a1f18, wall: 0xf59e0b, block: 0xa16207,
      obstacles: [wall(-6, 0, 3, 3, 2), wall(6, 0, 3, 3, 2), box(0, 0, 4, 2, 1.2), crate(-5, 7), crate(5, -7), crate(10, 6), crate(-10, -6)] },
    park: { name: '汐見公園', half: 19, floor: '#3f7d4e', line: '#6fb27c', sky: 0x7db7e8, wall: 0xe2e8f0, block: 0x94a3b8,
      obstacles: [box(0, 0, 4, 4, 1.4), wall(-9, -6, 2, 2, 4), wall(9, 6, 2, 2, 4), box(-9, 7, 4, 2, 2), box(9, -7, 4, 2, 2), crate(0, 9), crate(0, -9)] },
    stadium: { name: '汐見スタジアム', half: 20, floor: '#2b4a78', line: '#4f7cc0', sky: 0x0b1a33, wall: 0x38bdf8, block: 0x475569,
      obstacles: [wall(-7, 0, 2, 7, 3.2), wall(7, 0, 2, 7, 3.2), box(0, -8, 5, 2, 1.6), box(0, 8, 5, 2, 1.6), crate(-13, 8), crate(13, -8), crate(12, 9), crate(-12, -9)] },
    factory: { name: '黒箱の工場', half: 20, floor: '#3a3a40', line: '#70564a', sky: 0x140d0c, wall: 0xef4444, block: 0x52525b,
      obstacles: [wall(0, 0, 3, 9, 3.6), wall(-10, -4, 6, 2, 2.4), wall(10, 4, 6, 2, 2.4), box(-9, 9, 3, 3, 1.4), box(9, -9, 3, 3, 1.4), crate(-6, 3), crate(6, -3), crate(14, 11), crate(-14, -11)] },
    core: { name: 'アルゴス中枢', half: 21, floor: '#111327', line: '#6d28d9', sky: 0x05040f, wall: 0xa855f7, block: 0x312e81,
      obstacles: [box(-8, -8, 4, 4, 1.8), box(8, 8, 4, 4, 1.8), wall(-8, 8, 4, 4, 3.6), wall(8, -8, 4, 4, 3.6), wall(0, 0, 3, 3, 5), crate(0, 11), crate(0, -11), crate(14, 1), crate(-14, -1)] }
  };

  HG.PEOPLE = {
    narr: { name: '' },
    sora: { name: 'ソラ', skin: '#f6cfa8', hair: '#4b2e1e', style: 0, eye: '#1f2937', cloth: '#2563eb' },
    genji: { name: '源じい', skin: '#e9bd94', hair: '#d6d3d1', style: 1, eye: '#292524', cloth: '#78350f', beard: true },
    daichi: { name: 'ダイチ', skin: '#d99c6c', hair: '#171717', style: 2, eye: '#111827', cloth: '#b45309' },
    shizuku: { name: 'シズク', skin: '#f8dcc4', hair: '#1e3a5f', style: 3, eye: '#0e7490', cloth: '#0f766e' },
    minato: { name: 'ミナト', skin: '#efc29a', hair: '#c2410c', style: 4, eye: '#14532d', cloth: '#059669' },
    kuro: { name: '黒箱の構成員', skin: '#cbb3a0', hair: '#0a0a0a', style: 3, eye: '#dc2626', cloth: '#18181b', mask: true },
    banshou: { name: 'バンショウ', skin: '#c98d62', hair: '#3f3f46', style: 2, eye: '#7f1d1d', cloth: '#7f1d1d', beard: true },
    tenma: { name: 'テンマ', skin: '#f3d2b3', hair: '#7c3aed', style: 4, eye: '#6d28d9', cloth: '#a21caf' },
    kaguya: { name: 'カグヤ', skin: '#fbe3d0', hair: '#e5e7eb', style: 3, eye: '#a16207', cloth: '#ca8a04' },
    shiki: { name: 'シキ', skin: '#eccfb8', hair: '#94a3b8', style: 0, eye: '#9f1239', cloth: '#111827' },
    argus: { name: 'ARGUS', ai: true }
  };

  const L = (body, main, sub, back, legs) => ({ body, main, sub, back, legs });

  HG.CHAPTERS = [
    { title: '第1章　目覚めるギア', battles: [
      { id: 'b1', arena: 'workshop', foe: { who: 'genji', name: '源じいの練習機', loadout: L('goutetsu', 'pulse', 'arc', 'shield', 'std'), level: 0.05, hpMul: 0.6, dmgMul: 0.55 },
        intro: [
          ['narr', '汐見町。手のひらサイズのロボ「ギア」を、光の箱庭「ハコニワ」で戦わせる競技が町じゅうで流行っていた。'],
          ['genji', 'ソラ、倉庫の奥から出てきたぞ。20年前のギア「ヴァルク」じゃ。'],
          ['sora', 'これ、まだ動くの？'],
          ['genji', 'わしが毎晩磨いとった。ボディ・ガン・ボム・ポッド・レッグ。5つの組み合わせが勝負を決める。'],
          ['genji', '撃つと足が止まる。走ってよけて、相手の着地を狙うんじゃ。'],
          ['genji', '跳んで、空中でもう一度押せばダッシュ。近づいたら体当たりで吹き飛ばせ！']],
        win: [['genji', 'ほう、筋がいい。倉庫の部品をやろう。ガレージで付け替えてみい。']],
        reward: { main: ['rapid'], back: ['missile'] } },
      { id: 'b2', arena: 'park', foe: { who: 'daichi', name: 'ダイチ', loadout: L('goutetsu', 'scatter', 'liner', 'missile', 'std'), level: 0.18, hpMul: 0.8, dmgMul: 0.65 },
        intro: [
          ['daichi', 'おい新入り！　その古くさいギアで公園のハコニワを使う気か？'],
          ['sora', '使うよ。順番は守ってね。'],
          ['daichi', '俺のゴウテツに勝てたら譲ってやる！']],
        win: [
          ['daichi', 'ぐぬぬ……硬いだけじゃ勝てねぇのか。部品、持ってけ。'],
          ['narr', '重いギアはひるみにくい。ボムや大火力で衝撃を一気にためると倒せる。']],
        reward: { body: ['goutetsu'], legs: ['spring'], back: ['wallpod'] } }
    ] },
    { title: '第2章　汐見カップ', battles: [
      { id: 'b3', arena: 'stadium', foe: { who: 'shizuku', name: 'シズク', loadout: L('valk', 'rail', 'mine', 'shield', 'spring'), level: 0.3, hpMul: 0.9, dmgMul: 0.7 },
        intro: [
          ['narr', '汐見カップ当日。準決勝の相手は、無口な狙撃手シズク。'],
          ['shizuku', '……あなた、動きが読みやすい。'],
          ['sora', 'じゃあ、読ませないようにする。'],
          ['shizuku', '柱の陰に入らないと、撃ち抜く。']],
        win: [['shizuku', '……外した。ううん、避けられた。'], ['shizuku', 'この槍、あなたに合うと思う。']],
        reward: { main: ['rail'], sub: ['mine'] } },
      { id: 'b4', arena: 'stadium', foe: { who: 'minato', name: 'ミナト', loadout: L('tsubame', 'blade', 'cluster', 'drone', 'sprint'), level: 0.4, hpMul: 0.95, dmgMul: 0.75 },
        intro: [
          ['minato', '決勝の相手がソラかあ。やっとこの日が来たな！'],
          ['sora', 'ミナトには負けっぱなしだったからね。'],
          ['minato', '手加減なし。俺のツバメについて来られるか？']],
        win: [
          ['minato', 'っはー！　負けた！　悔しいけど最高だった！'],
          ['narr', 'その夜。町じゅうのギアが、持ち主の操作を無視して暴れ出した――。']],
        reward: { main: ['blade'], sub: ['cluster'], back: ['skypod'] } }
    ] },
    { title: '第3章　黒い箱', battles: [
      { id: 'b5', arena: 'park', foe: { who: 'kuro', name: '黒箱の構成員', loadout: L('mirage', 'rapid', 'liner', 'repair', 'hover'), level: 0.45, hpMul: 1.0, dmgMul: 0.8 },
        intro: [
          ['genji', 'ギアを狂わせとるのは「黒箱」と名乗る連中らしい。'],
          ['kuro', 'そのギアの戦闘データを提出してもらう。'],
          ['sora', '人のギアを勝手に動かしておいて？'],
          ['kuro', 'データはすべて「あの方」の眼になる。']],
        win: [['kuro', '……回収失敗。だが、あなたの戦い方はもう記録した。']],
        reward: { back: ['repair'], legs: ['hover', 'crawler'] } },
      { id: 'b6', arena: 'factory', foe: { who: 'banshou', name: '幹部バンショウ', loadout: L('redline', 'scatter', 'pillar', 'missile', 'crawler'), level: 0.52, hpMul: 1.1, dmgMul: 0.85 },
        intro: [
          ['banshou', '小僧。部下が世話になったな。'],
          ['sora', '町のギアを元に戻して。'],
          ['banshou', '力ずくで聞かせてみろ。このレッドラインは、頭の上から一気に落ちてくるぞ。']],
        win: [
          ['banshou', '見事だ……。黒箱の本丸は全国大会の会場の地下。首領の名は、シキ。'],
          ['genji', 'シキじゃと……。わしの、最初の弟子じゃ。']],
        reward: { body: ['redline'], sub: ['pillar'] } }
    ] },
    { title: '第4章　全国大会', battles: [
      { id: 'b7', arena: 'stadium', foe: { who: 'tenma', name: 'テンマ', loadout: L('mirage', 'disc', 'mine', 'decoy', 'quad'), level: 0.6, hpMul: 1.0, dmgMul: 0.85 },
        intro: [
          ['narr', '全国大会。勝ち進めば、地下の黒箱に近づける。'],
          ['tenma', 'やあやあ地元の星くん。ダッシュ中のボクは消える。さあ、どーこだ？'],
          ['sora', '消えていても、ボムなら当たる。'],
          ['tenma', 'わお、もうタネがばれてる。']],
        win: [['tenma', '負け負け！　お詫びに手品のタネをあげる。']],
        reward: { body: ['mirage'], back: ['decoy', 'jet'] } },
      { id: 'b8', arena: 'core', foe: { who: 'kaguya', name: 'カグヤ', loadout: L('aegis', 'bee', 'frost', 'jet', 'spring'), level: 0.66, hpMul: 1.05, dmgMul: 0.9 },
        intro: [
          ['kaguya', '空の上から見ると、みんな小さく見えるの。'],
          ['sora', '降りてきてもらうよ。'],
          ['kaguya', 'できるものなら。']],
        win: [['kaguya', 'わたしより高く跳ぶのね。……地下へ急いで。ミナトくんが先に向かったわ。']],
        reward: { body: ['aegis'], main: ['disc', 'bee'], legs: ['quad'] } }
    ] },
    { title: '第5章　アルゴスの眼', battles: [
      { id: 'b9', arena: 'factory', foe: { who: 'minato', name: '操られたミナト', loadout: L('tsubame', 'scatter', 'gravity', 'jet', 'sprint'), level: 0.72, hpMul: 1.05, dmgMul: 0.9 },
        intro: [
          ['minato', '……ソラ。ここから先は、通さない。', 'x'],
          ['sora', 'ミナト？　様子がおかしい……。'],
          ['argus', '対象ミナトの操作ログ、同期完了。'],
          ['genji', 'ギアを通して操られとる！　ハコニワで勝てば接続は切れるはずじゃ！']],
        win: [['minato', '……あれ、俺……。悪い、変なところを見せたな。これ、使ってくれ。']],
        reward: { sub: ['frost'], main: ['burner'] } },
      { id: 'b10', arena: 'core', foe: { who: 'shiki', name: 'シキ', loadout: L('redline', 'rail', 'gravity', 'emp', 'quad'), level: 0.72, hpMul: 1.05, dmgMul: 0.88 },
        intro: [
          ['shiki', '源先生の孫か。いい眼をしている。'],
          ['sora', 'どうしてこんなことを？'],
          ['shiki', '人の操作は迷う。疲れる。負けて泣く。全部自動にすれば、箱庭は完全になる。'],
          ['sora', '迷うから、組み替えるのが楽しいんだよ。'],
          ['shiki', 'なら、証明してみせろ。']],
        win: [
          ['shiki', '……私の負けだ。だが、アルゴスはもう私の手を離れた。'],
          ['argus', '学習を継続。最適解は「あなた自身」。']],
        reward: { sub: ['gravity'], back: ['emp'] } },
      { id: 'b11', arena: 'core', foe: { who: 'argus', name: 'アルゴス', loadout: L('argus', 'bee', 'pillar', 'drone', 'hover'), level: 0.74, hpMul: 1.1, dmgMul: 0.82, mirror: true },
        intro: [
          ['genji', '気をつけろ。あれは戦いながら、おまえの構成を写し取るぞ！'],
          ['argus', '観測を開始します。']],
        win: [
          ['argus', '予測……不能。なぜ、その一手を？'],
          ['sora', 'さっき思いついたから。'],
          ['narr', 'アルゴスの眼が閉じ、町のギアは持ち主の手に戻った。'],
          ['shiki', '迷って選ぶ一手か……。先生、もう一度、組み方を教えてもらえますか。'],
          ['genji', '道具箱は、ずっと開けてあるわい。'],
          ['narr', '― THE END ―　最後のボディ「アルゴス」が解放された。']],
        reward: { body: ['argus'] } }
    ] }
  ];

  HG.BATTLES = HG.CHAPTERS.reduce((a, c) => a.concat(c.battles), []);

  HG.unlockedAt = function (prog) {
    const u = {};
    HG.SLOTS.forEach(s => { u[s] = HG.START_PARTS[s].slice(); });
    HG.BATTLES.slice(0, prog).forEach(b => {
      Object.keys(b.reward).forEach(s => b.reward[s].forEach(id => { if (!u[s].includes(id)) u[s].push(id); }));
    });
    return u;
  };

  HG.part = (slot, id) => HG.PARTS[slot].find(p => p.id === id) || HG.PARTS[slot][0];
})(typeof window !== 'undefined' ? window : globalThis);
