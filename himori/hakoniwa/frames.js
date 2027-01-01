/* ハコニワギア : ボディと脚12種（13の型に、性格のちがう5機ずつ） */
(function (g) {
  'use strict';
  const HG = g.HG;
  /* spd=地上の速さ jmp=跳躍 airDash=空中ダッシュ回数 airJump=多段ジャンプ回数 dsp=ダッシュの速さ dt=長さ(秒) ang=向き(度, +で下) land=着地の隙
     ap=攻撃力 tk=体当たりの威力 mj=多段ジャンプの高さ(横は流れる) fall=落ち方 size=体の大きさ */
  const B = o => Object.assign({ hp: 1000, def: 1, poise: 100, spd: 1, acc: 1, jmp: 1, airDash: 0, airJump: 0, dsp: 28, dt: 0.2, ang: 0, land: 1, ap: 1, tk: 1, mj: 1, fall: 1, size: 1, hit: 1 }, o);
  /* 同じ型の5機の性格。N=標準 S=速さ A=装甲 J=跳躍 P=火力。倍率は型の性能に掛ける */
  const STYLE = {
    N: { name: '標準', note: '型の基本となる1機。' }, S: { name: '速さ', note: '地上が速く、装甲は少し薄い。', spd: 1.12, acc: 1.15, def: 1.05, dsp: 1.03 }, A: { name: '装甲', note: '硬くて倒れにくいが、足は遅い。', def: 0.9, poise: 1.15, spd: 0.88, jmp: 0.97 },
    J: { name: '跳躍', note: '高く跳び、空中の移動も伸びる。装甲は少し薄い。', jmp: 1.1, mj: 1.08, dt: 1.1, def: 1.04 }, P: { name: '火力', note: '武器の威力が高い。足は少し遅く、装甲も少し薄い。', ap: 1.06, tk: 1.06, spd: 0.93, def: 1.03 }
  };
  const T = [];
  /* type(型, 型名, 説明, 性能, [[性格, id, 名前, 体当たり], ...]) 並び順が頭の形の番号になる */
  const type = (m, kind, desc, o, list) => list.forEach(([st, id, name, atk], v) => { const S = STYLE[st], q = B(o); ['spd', 'acc', 'def', 'poise', 'jmp', 'mj', 'dt', 'dsp', 'ap', 'tk'].forEach(k => { if (S[k]) q[k] = +(q[k] * S[k]).toFixed(3); }); T.push(Object.assign(q, { id, name, kind, style: S.name, desc: desc + (st === 'N' ? '' : '標準機と比べて、') + S.note, atk, m, v })); });
  type('valk', '万能型', '何でもこなす。空中で素直に2回ダッシュできる。', { airDash: 2, dsp: 30 }, [['N', 'valk', 'ヴァルク', 'strike'], ['S', 'sigrun', 'シグルン', 'strike'], ['A', 'brynn', 'ブリュン', 'strike'], ['J', 'valk2', 'ヴァルクⅡ', 'strike'], ['P', 'grimm', 'グリム', 'rise']]);
  type('tsubame', '小型・跳躍型', '小さく素早い。空中で3回跳べるが、もろく倒れやすい。', { spd: 1.22, acc: 1.5, def: 1.17, poise: 55, airJump: 3, mj: 0.9, land: 0.7, tk: 0.72, hit: 0.84 }, [['N', 'tsubame', 'ツバメ', 'rush'], ['P', 'uguisu', 'ウグイス', 'rush'], ['A', 'hibari', 'ヒバリ', 'strike'], ['J', 'mejiro', 'メジロ', 'rush'], ['S', 'kogara', 'コガラ', 'rise']]);
  type('goutetsu', '重量型', '硬くて倒れにくく、武器の威力も少し高い。足は遅く、空中ダッシュは長めの1回。', { spd: 0.74, jmp: 0.94, def: 0.88, poise: 165, airDash: 1, dsp: 30, dt: 0.3, ap: 1.05, tk: 1.15, trait: 'guard' }, [['N', 'goutetsu', 'ゴウテツ', 'strike'], ['S', 'ushio', 'ウシオ', 'rise'], ['A', 'iwao', 'イワオ', 'strike'], ['J', 'homura', 'ホムラギ', 'strike'], ['P', 'kiba', 'キバタカ', 'strike']]);
  type('redline', '急降下型', '斜め下へ高速で飛び込む。着地の隙がごく小さい。', { spd: 0.9, def: 0.95, airDash: 2, dsp: 41, dt: 0.2, ang: 20, land: 0.3, tk: 0.93 }, [['N', 'redline', 'レッドライン', 'rush'], ['S', 'hotline', 'ホットライン', 'evade'], ['A', 'deadline', 'デッドライン', 'strike'], ['J', 'skyline', 'スカイライン', 'evade'], ['P', 'frontline', 'フロントライン', 'strike']]);
  type('mirage', '透明型', '空中ダッシュ3回。その間は姿が消え、ガンの弾がすり抜ける。跳躍は最も低い。', { spd: 0.95, jmp: 0.82, airDash: 3, dsp: 28, tk: 0.86, trait: 'phase' }, [['N', 'mirage', 'ミラージュ', 'strike'], ['S', 'phantom', 'ファントム', 'strike'], ['A', 'eclipse', 'エクリプス', 'evade'], ['J', 'aurora', 'オーロラ', 'rush'], ['P', 'nebula', 'ネビュラ', 'strike']]);
  type('sylph', '高空型', '最も高く跳び、斜め下へ短く速いダッシュを4回。上下に揺さぶる。', { spd: 0.88, def: 1.03, jmp: 1.3, airDash: 4, dsp: 25, dt: 0.15, ang: 9, tk: 1.05 }, [['N', 'sylph', 'シルフ', 'strike'], ['S', 'undine', 'ウンディーネ', 'rise'], ['A', 'dryad', 'ドリアード', 'strike'], ['J', 'selene', 'セレーネ', 'strike'], ['P', 'salaman', 'サラマンドラ', 'evade']]);
  type('plume', '空中型', '地上も空中も軽やか。空中で2回、大きく流れるように跳ぶ。', { spd: 1.04, acc: 1.2, def: 1.08, poise: 82, airJump: 2, mj: 1.05, drift: 1.5, land: 0.4, ap: 0.96, tk: 0.86 }, [['N', 'plume', 'プルーム', 'strike'], ['S', 'ribbon', 'リボン', 'strike'], ['A', 'dahlia', 'ダリア', 'rise'], ['J', 'clover', 'クローバー', 'rush'], ['P', 'suzuran', 'スズラン', 'evade']]);
  type('aegis', '浮遊重装型', '硬くて重いのに、空中ではふわふわ漂う。跳ぶたび遠くまで流れる。', { spd: 0.66, def: 0.86, poise: 135, airJump: 2, mj: 1.1, drift: 1.35, fall: 0.62, land: 0.8, hit: 1.1, trait: 'guard' }, [['N', 'aegis', 'アイギス', 'strike'], ['S', 'baron', 'バロン', 'strike'], ['A', 'colossa', 'コロッサ', 'strike'], ['J', 'balloon', 'バルーン', 'evade'], ['P', 'mortar', 'モルタル', 'strike']]);
  type('rokuro', '滞空型', '上へ昇るダッシュを6回。高い所に居座って攻める。地上は最も遅い。', { spd: 0.46, def: 1.12, poise: 82, jmp: 1.1, airDash: 6, dsp: 18, dt: 0.2, ang: -16, land: 0.35, tk: 1.05, hit: 0.92 }, [['N', 'rokuro', 'ロクロ', 'evade'], ['S', 'kanna', 'カンナ', 'strike'], ['P', 'komuso', 'オオツヅラ', 'evade'], ['A', 'irori', 'イロリ', 'strike'], ['J', 'zenmai', 'ゼンマイ', 'strike']]);
  type('fenrir', '獣型', '高く跳び、斜め下へ長いダッシュを1回。消えている間はガンが効かない。', { spd: 0.86, def: 1.03, jmp: 1.18, airDash: 1, dsp: 36, dt: 0.36, ang: 14, land: 0.7, tk: 1.2, trait: 'phase' }, [['N', 'fenrir', 'フェンリル', 'strike'], ['S', 'leon', 'レオン', 'strike'], ['A', 'rhino', 'ライノス', 'strike'], ['J', 'strix', 'ストリクス', 'rush'], ['P', 'gavial', 'ガビアル', 'evade']]);
  type('trick', '瞬発型', '短く鋭い空中ダッシュを3回。地上は鈍い。', { spd: 0.8, airDash: 3, dsp: 42, dt: 0.1, land: 1.1, drift: 1.2 }, [['N', 'trick', 'トリック', 'evade'], ['P', 'spade', 'スペード', 'rush'], ['J', 'luna', 'ミカヅキ', 'strike'], ['S', 'screw', 'スクリュー', 'evade'], ['A', 'circus', 'サーカス', 'evade']]);
  type('koma', '小型・上昇型', '地上は最速級で、当たりにくい小さな体。斜め上へ3回ダッシュ。とてももろい。', { spd: 1.27, acc: 1.3, def: 1.15, poise: 62, airDash: 3, dsp: 23, dt: 0.18, ang: -14, land: 0.8, tk: 0.8, hit: 0.82 }, [['N', 'koma', 'コマ', 'strike'], ['S', 'beedama', 'ビーダマ', 'rise'], ['P', 'menko', 'メンコ', 'rush'], ['J', 'kendama', 'ケンダマ', 'rush'], ['A', 'yoyo', 'ヨーヨー', 'evade']]);
  type('hayate', '飛行型', '空中で1回だけ、長い距離を飛び続ける。倒れやすい。', { spd: 0.95, poise: 74, jmp: 1.08, airDash: 1, dsp: 27, dt: 0.72, land: 0.9, tk: 0.9 }, [['N', 'hayate', 'ハヤテ', 'rush'], ['S', 'inazuma', 'イナズマ', 'strike'], ['J', 'tsumuji', 'ツムジ', 'rise'], ['A', 'arashi', 'アラシ', 'strike'], ['P', 'kogarashi', 'コガラシ', 'dive']]);
  const one = (m, v, id, name, kind, desc, atk, o) => T.push(Object.assign(B(o), { m, v, id, name, kind, style: '', desc, atk }));
  one('argus', 0, 'argus', 'アルゴス', '観測型', '敵を見通す眼。弾の追尾が1.25倍。すべてが高い水準。', 'evade', { hp: 980, spd: 1.08, airDash: 2, airJump: 1, dsp: 32, poise: 105, land: 0.7, trait: 'eye' });
  one('taru', 0, 'taru', 'タルさん', '番外', '樽から作った手作りの機体。とても弱いが、倒せば自慢できる。', 'strike', { def: 1.22, poise: 40, jmp: 1.05, airDash: 1, airJump: 1, dsp: 26, ap: 0.92, tk: 0.7 });
  /* 改造した違法品。強いかわりに、挑戦の章でしか手に入らない */
  one('valk', 3, 'valkx', 'ヴァルク・黒', '改造・万能型', '【改造】地上の速さと空中の動きを限界まで上げた違法品。', 'strike', { spd: 1.34, acc: 1.5, airDash: 3, dsp: 33, poise: 110, land: 0.7 });
  one('sylph', 4, 'sylphx', 'シルフ・紅', '改造・高空型', '【改造】ダッシュが速く、多段ジャンプまでできる違法品。', 'evade', { spd: 0.95, jmp: 1.34, airDash: 4, airJump: 1, dsp: 31, dt: 0.16, ang: 7, tk: 1.1 });
  one('mirage', 2, 'miragex', 'ミラージュ・白', '改造・透明型', '【改造】当たりやすい大きな体のかわりに、速く、消えている時間も長い違法品。', 'strike', { spd: 1.08, jmp: 0.95, airDash: 3, dsp: 33, dt: 0.24, poise: 115, size: 1.1, hit: 1.1, trait: 'phase' });
  one('trick', 3, 'trickx', 'トリック・金', '改造・瞬発型', '【改造】跳躍が高く、ダッシュが5回に増えた違法品。', 'dive', { spd: 0.84, jmp: 1.2, airDash: 5, dsp: 43, dt: 0.1, drift: 1.2 });
  one('ganseki', 2, 'ganseki', 'ガンセキ', '改造・岩石型', '【改造】途方もなく硬く、めったに倒れない。歩みは這うように遅い。', 'evade', { def: 0.62, poise: 900, spd: 0.34, jmp: 0.7, airJump: 1, mj: 0.8, land: 1.4, trait: 'guard' });
  /* 配色 [主, 副, 差し色, 光, 目] */
  const C = HG.BODYC = {
    valk: [0x1b56cf, 0xe8edf5, 0xf0ae18, 0x35c9ff, 0x7df0ff], sigrun: [0xe8a516, 0xf4f1e6, 0x1d2c6b, 0xffe15a, 0x8affd0], brynn: [0x2b3346, 0xaeb7c6, 0xc7372f, 0xff6a3a, 0xffb25a], valk2: [0xd42c34, 0xf2f4f8, 0x1f4fb8, 0x6fe0ff, 0xaaf6ff], grimm: [0x3d1f66, 0xd6cde8, 0x22c08a, 0x7dffb0, 0xc8ff7a],
    tsubame: [0x0c8f66, 0xf3e9c9, 0xff6a1f, 0x6dffa6, 0xffd23f], uguisu: [0x8aa51c, 0xfbf6dd, 0xd94f8a, 0xe8ff6a, 0xff9ad0], hibari: [0xe07a1a, 0xfff3e0, 0x2f6fc0, 0xffc45a, 0x9be7ff], mejiro: [0x3aa7d8, 0xf6fbff, 0xf2c21a, 0x9af0ff, 0xfff08a], kogara: [0xe65a9a, 0xfff2f7, 0x5a3a9a, 0xffa8d8, 0xb8f0ff],
    goutetsu: [0xc56f12, 0x5a5752, 0x24262b, 0xffa033, 0xff7a1a], ushio: [0x1d5f9e, 0xd6dee8, 0xe8b21a, 0x5ad0ff, 0xaaf0ff], iwao: [0x4e6b2e, 0xcfc6a2, 0x3a2c1c, 0xc8ff5a, 0xffe05a], homura: [0xb3201c, 0xe9dccb, 0x2a2c34, 0xff7a2a, 0xffd04a], kiba: [0xe0a81a, 0x23252c, 0xf2f2f2, 0xffe04a, 0xff5a3a],
    redline: [0xb80f17, 0x20232b, 0xe6e8ec, 0xff4d12, 0xffb020], hotline: [0xe0601a, 0x3a2418, 0xffe2a0, 0xffa03a, 0xffe06a], deadline: [0x2a3a2e, 0x12161a, 0xb7a25a, 0x8aff6a, 0xff4a3a], skyline: [0x2a62b8, 0x142448, 0xf0f4fa, 0x6ad0ff, 0xb0f4ff], frontline: [0x6a5a3a, 0x2a261e, 0xd8402a, 0xffc060, 0xffe09a],
    mirage: [0x4d2ac0, 0xcfc0f5, 0x1a1433, 0xb35cff, 0xff8af5], phantom: [0x1f8f86, 0xd2f2ec, 0x10302e, 0x5affe0, 0xb0fff0], eclipse: [0x2a2d38, 0xe0a83a, 0x7a1420, 0xff8a3a, 0xffd04a], aurora: [0x2a86d8, 0xe6fbff, 0x8a3ad8, 0x8affd8, 0xffb0ff], nebula: [0xa81f5a, 0xf5d2e0, 0x24102a, 0xff5aa0, 0xffc06a],
    sylph: [0xc2307a, 0xfbeef5, 0x2a1a3a, 0xff7ac8, 0x9dfcff], undine: [0x1f78c8, 0xf0fafe, 0xe8c04a, 0x6fe0ff, 0xaaffe8], dryad: [0x2f7a3a, 0xf5eeda, 0x7a4a1c, 0x9dff7a, 0xfff07a], selene: [0xe6e2f2, 0x6a5ac0, 0xf0b81a, 0xc8b8ff, 0x9af0ff], salaman: [0xd8381a, 0xffeedd, 0x3a1420, 0xff8a2a, 0xffe05a],
    plume: [0x3fae5a, 0xfdf3ff, 0xe86aa6, 0xb7ff7a, 0xfff27a], ribbon: [0xf07aa8, 0xfffafc, 0xd02a4a, 0xffb8d8, 0xaaf4ff], dahlia: [0x8a1f7a, 0xfbe8f4, 0xf2b21a, 0xff8af0, 0xffe88a], clover: [0xf2e04a, 0xfffdf0, 0x3a9a3a, 0xf8ff8a, 0x9affb0], suzuran: [0xbfe8f5, 0xffffff, 0x2a8a5a, 0xc0ffff, 0xffc0f0],
    aegis: [0xe9edf2, 0xd99a14, 0x1a48a3, 0x7fdcff, 0x9ff2ff], baron: [0x24262e, 0xe8e2d2, 0xb01c2a, 0xffb04a, 0xffe08a], colossa: [0x6a7686, 0xc2a05a, 0x2a303a, 0x9ad8ff, 0xff9a4a], balloon: [0xe8485a, 0xfff4e0, 0x2a7ac8, 0xffc0a0, 0xfff07a], mortar: [0x3f7a52, 0xe8c84a, 0x7a2a1a, 0xffc85a, 0xff7a3a],
    rokuro: [0x1f7fae, 0xf3e6c4, 0x7a3f1c, 0x6fe3ff, 0xffd76a], kanna: [0x9a7a4a, 0xf6eeda, 0xb02a2a, 0xffd88a, 0xffa04a], komuso: [0x2f2a44, 0xe8e0cc, 0xa8843a, 0xb89aff, 0xff5a5a], irori: [0x4a4f58, 0xe2ddd2, 0xe05a1a, 0xff8a3a, 0xffc24a], zenmai: [0x2f8a5a, 0xf7f1dc, 0xd9a01a, 0xa8ffb0, 0x8ae8ff],
    fenrir: [0x55606e, 0xd8dde3, 0xe0641a, 0xff8a2a, 0xffc23f], leon: [0xd89a2a, 0xfbeecb, 0x8a2f14, 0xffd24a, 0x7affc0], rhino: [0x5a6f86, 0xe8e6dc, 0x2f3b4a, 0x8ad8ff, 0xff8a4a], strix: [0x6a4a32, 0xf2e4c8, 0x2a6aa8, 0xffe08a, 0xffd23a], gavial: [0x2f7a4a, 0xe3eab8, 0xc23a22, 0xa8ff5a, 0xffe23a],
    trick: [0x2b2a78, 0xf0a21a, 0xe9ecf5, 0xffc93a, 0x7dffea], spade: [0x17181f, 0xe8e8ee, 0xc01f2e, 0xff5a6a, 0xff3a4a], luna: [0x3a3f8a, 0xf4e9a8, 0xa8b4d8, 0xfff2a0, 0xb0f0ff], screw: [0x8a8f9a, 0xd04a1a, 0x23262e, 0xffa04a, 0x8affd8], circus: [0xd62a5a, 0xfff0d0, 0x1f9ab0, 0xffe05a, 0x9affff],
    koma: [0xd3262c, 0xfbe6a6, 0x20242e, 0xffd23f, 0x8affc1], beedama: [0x1f9ad0, 0xe9fbff, 0xf26a2a, 0x8af4ff, 0xffe06a], menko: [0x2c8a3a, 0xfaf0c8, 0xd02a2a, 0xb0ff6a, 0xffc04a], kendama: [0xc07a2a, 0xfff2da, 0x2a4ab8, 0xffc86a, 0x8ad8ff], yoyo: [0x7a3ac0, 0xf6ecff, 0xf0c01a, 0xd8a0ff, 0xa0ffd0],
    hayate: [0x0f7f9c, 0xeef7fb, 0xf05a28, 0x54e6ff, 0xff9d3a], inazuma: [0xf0c414, 0x2a2e3a, 0xf6f6f2, 0xfff25a, 0x6ae8ff], tsumuji: [0x5ab8e0, 0xffffff, 0x2a3f8a, 0xb0f4ff, 0xffe07a], arashi: [0x39435a, 0xc8d2e0, 0xd0342a, 0x7ab8ff, 0xff8a5a], kogarashi: [0x9a3a1c, 0xf3e2cc, 0x2a2420, 0xff9a4a, 0xffd86a],
    argus: [0x1d2330, 0x3a4357, 0xa80f2b, 0xff1f4b, 0xff3355], taru: [0x9a6a3a, 0xe9dcc0, 0xd03a2a, 0xffd86a, 0x3a2a1a], valkx: [0x14161d, 0x3d4252, 0xd0142c, 0xff2a4a, 0xff5a6a], sylphx: [0x8a0f1e, 0x1d1a22, 0xf0b02a, 0xff3a4a, 0xffd04a], miragex: [0xf2f4f8, 0xb8c0d0, 0x2a50e0, 0x7ad0ff, 0x6ae0ff], trickx: [0xd8a21a, 0x1c1c24, 0xfff0b0, 0xffe26a, 0xff4a3a], ganseki: [0x6e6a62, 0x928c80, 0x3c3a38, 0xff8a2a, 0xffb04a]
  };
  T.forEach(p => { const q = C[p.id]; p.c1 = q[0]; p.c2 = q[1]; });
  HG.PARTS.body = T;
  const L = (id, name, desc, m, o) => Object.assign({ id, name, desc, m, speed: 10.6, accel: 72, jump: 13, dm: 1, tm: 1, fall: 1, land: 1, air: 1 }, o);
  HG.PARTS.legs = [
    L('std', 'ツインレッグ', '癖のない基本の脚。', 'std', {}),
    L('sprint', 'スプリンター', '地上の最高速が大きく上がる。曲がるのは少し苦手。', 'sprint', { speed: 13.4, accel: 60 }),
    L('spring', 'ハイジャンパー', '高く跳べる。着地の隙は少し増える。', 'spring', { jump: 17.2, land: 1.25 }),
    L('crawler', 'クローラー', '跳躍は低いが、すばやく落ち、着地の隙も小さい。', 'crawler', { jump: 10.6, fall: 1.6, accel: 100, land: 0.5 }),
    L('quad', 'クアッド', '地上の加速と曲がりがよくなる。欠点がない。', 'quad', { accel: 135, land: 0.75 }),
    L('quick', 'クイックレッグ', '上がるのも落ちるのも速い。着地の隙が小さい。', 'sprint', { jump: 16, snap: 1.5, fall: 1.15, land: 0.55 }),
    L('short', 'ショートバーニア', '空中の移動が短くなり、着地の隙が大きく減る。', 'std', { tm: 0.62, land: 0.4 }),
    L('long', 'ロングバーニア', '空中の移動が長くなる。着地の隙は増える。', 'spring', { tm: 1.45, land: 1.35 }),
    L('hover', 'ホバー', 'ふわりと落ちて長く浮く。着地の隙も小さい。', 'hover', { jump: 12.5, fall: 0.42, accel: 84, land: 0.4 }),
    L('wide', 'ワイドジャンパー', '高さはそのまま、横へ大きく跳べる。', 'quad', { air: 1.55 }),
    L('boost', 'ブースター', '空中ダッシュが速くなる。', 'hover', { dm: 1.28, land: 0.85, fall: 0.95 }),
    L('plus', 'プラスレッグ', '空中のダッシュや跳躍が1回増える。', 'crawler', { plus: 1 })
  ];
  Object.assign(HG.TACKLE, { dive: { name: '急降下', start: 0.1, act: 0.62, rec: 0.42, sp: 27, dive: 1, dmg: 140 } });
  Object.assign(HG.START_PARTS, { body: ['valk', 'tsubame', 'goutetsu'], legs: ['std', 'sprint', 'spring'] });
})(typeof window !== 'undefined' ? window : globalThis);
