/* ハコニワギア : 武器の定義と弾の動き（地上撃ち／空中撃ち・爆風の形・ポッドの種類） */
(function (g) {
  'use strict';
  const HG = g.HG, U = 2.8; // 射程の1マス
  const mains = [], subs = [], backs = [];
  const fan = (n, w, p) => Array.from({ length: n }, (_, i) => [n > 1 ? (i / (n - 1) - 0.5) * 2 * w : 0, p || 0]);
  const vert = (n, w, b) => Array.from({ length: n }, (_, i) => [0, (b || 0) + (n > 1 ? i / (n - 1) : 0) * w]);

  /* ---------- 右腕: ガン ----------
     rl=リロード(1/60秒) rng=射程(マス, 0=長い) p=1発ぶんの弾 g=地上撃ち a=空中撃ち
     e=[左右角, 上下角, 横ずれ] n=連射回数 gap=間隔 sp=弾速 hom=誘導 dmg=威力 po=衝撃 hs=硬直(1/60秒) */
  function gun(id, name, desc, m, color, rl, rng, p, gnd, air, o) {
    const mk = q => Object.assign({ n: 1, gap: 0.1, e: [[0, 0]], sp: 30, hom: 0, r: 0.25, v: 'shot' }, p, q);
    const G = mk(gnd), A = air ? mk(air) : G, reach = rng ? rng * U : 34, all = q => q.n * q.e.length * ((q.split && q.split[1]) || (q.stop && q.stop[4]) || 1);
    mains.push(Object.assign({ id, name, desc, type: 'arm', m, color, cd: rl / 60, rng: rng ? reach : 0, dmg: G.dmg, cnt: all(G), cntA: all(A), poise: G.po, speed: G.sp, homing: G.hom, g: G, a: A, reach: rng ? reach + 1.2 : 30, ideal: rng ? Math.min(12, Math.max(2.4, reach * 0.72)) : 13 }, o));
  }
  const BL = 0x60a5fa, YE = 0xfde047, OR = 0xfb923c, CY = 0x22d3ee, PK = 0xf472b6, GR = 0x4ade80, RD = 0xf87171, PU = 0xa78bfa, WH = 0xe2e8f0;
  gun('pulse', 'パルスライフル', '3発がまっすぐ飛ぶ、基本の銃。', 'pulse', BL, 80, 0, { n: 3, sp: 37, dmg: 28, po: 14, hs: 7, hom: 0.8 }, {}, { sp: 34 });
  gun('triway', 'トライデント', '横に並んだ3発を3回。遠いほど相手へ寄っていく。', 'scatter', BL, 55, 0, { n: 3, e: [[0, 0, -1.15], [0, 0, 0], [0, 0, 1.15]], dmg: 25, po: 6, hs: 5, hom: 0.55 }, {});
  gun('rapid', 'ラピッドガン', '小さな弾を8連射。長く撃つので隙も大きい。', 'rapid', YE, 77, 0, { n: 8, gap: 0.065, sp: 46, dmg: 13, po: 7, hs: 1, hom: 0.6, r: 0.2 }, {});
  gun('vertical', 'ハイロウガン', '前へ1発、頭上へ1発を2回。上の弾は壁を越え、空中の敵にも当たる。', 'scatter', GR, 62, 0, { n: 2, gap: 0.16, e: [[0, 0], [0, 0, 0, 1]], sp: 44, lob: 0.75, dmg: 21, po: 14, hs: 21, hom: 1.2 }, {}, { over: true });
  gun('rail', 'レールランス', '遠距離を射抜く高速の1発。空中では狙いを定めてから撃つ。', 'rail', CY, 71, 0, { sp: 66, dmg: 93, po: 42, hs: 36, r: 0.4, v: 'laser' }, { wu: 0.27, dmg: 86, hom: 0.3 }, { ideal: 17, manual: true });
  gun('stun', 'スタンショット', '当たると痺れて動きが止まる電撃。射程は短いが連射できる。', 'pulse', YE, 13, 3, { sp: 62, e: [[0, 0, -0.35], [0, 0, 0.35]], dmg: 29, po: 9, hs: 60, r: 0.3, v: 'zap' }, {});
  gun('bee', 'ビーシューター', '広がってから追いかける蜂型弾5発。空中では、より広がる。', 'bee', PK, 71, 13, { e: fan(5, 0.75), sp: 16, hom: 3.1, dmg: 38, po: 23, hs: 21, r: 0.3, v: 'bee', keep: 1, wait: 0.22 }, { e: fan(5, 1.25) });
  gun('burner', 'フレイムバルカン', '炎の弾を6連射。遠くで当てるほど痛い。', 'burner', OR, 62, 7, { n: 6, gap: 0.075, sp: 30, dmg: 16, dr: [0.7, 2], po: 12, hs: 25, r: 0.5, v: 'fire', kb: 'up' }, {});
  gun('dragon', 'ドラグーン', '尾を引く大きな弾が相手を追う。威力は高いが隙も大きい。', 'fang', RD, 84, 0, { sp: 27, hom: 1.5, dmg: 115, po: 42, hs: 21, r: 0.6, v: 'comet' }, { dmg: 104 }, { over: true });
  gun('splash', 'スプラッシュ', '大きな弾を3方向へ。最速の連射で相手を押さえ込む。', 'scatter', WH, 8, 6, { e: fan(3, 0.32), sp: 44, dmg: 11, po: 4, hs: 14, r: 0.6, v: 'ball' }, { r: 0.4, dmg: 9 });
  const arc = s => ({ n: 2, gap: 0.14, e: [[s * 0.95, 0.04]], sp: 42, turn: 0.26, hom: 0.9, dmg: 46, po: 14, hs: 21, r: 0.4, v: 'boom' });
  gun('arcl', 'レフトブーメラン', '地上は左から、空中は右から「く」の字に曲がる2発。壁越しに狙える。', 'twin', GR, 65, 0, arc(1), {}, arc(-1), { over: true });
  gun('arcr', 'ライトブーメラン', '地上は右から、空中は左から「く」の字に曲がる2発。壁越しに狙える。', 'twin', GR, 65, 0, arc(-1), {}, arc(1), { over: true });
  gun('scatter', 'スキャッター', '至近距離の3発。当たれば一気に崩せる。', 'scatter', OR, 59, 3, { e: fan(3, 0.17), sp: 60, dmg: 43, po: 42, hs: 7, r: 0.5, v: 'ball' }, {});
  gun('rayfall', 'レインフォール', '地上は真上へ上がって止まり、頭上から降る4発。空中は直接降らせる。', 'twin', CY, 84, 0, { n: 4, gap: 0.1, dmg: 24, po: 15, hs: 1, hom: 2.2, v: 'laser', r: 0.22 }, { e: [[0, 1.15]], sp: 26, stop: [0.32, 0.6, 27, 2.4] }, { sp: 24, hom: 2.8 }, { over: true });
  gun('bubble', 'バブルシューター', '大きな泡がしつこく追う。地上は2発、空中は1発で射程が長い。', 'orb', CY, 39, 14, { sp: 14, hom: 2.7, dmg: 46, po: 20, hs: 21, r: 0.62, v: 'bubble', keep: 1 }, { e: [[-0.35, 0], [0.35, 0]] }, { r: 0.75, sp: 16 });
  gun('eagle', 'イーグル', '地上は速い鳥型弾。空中では一度止まってから、狙い直して飛ぶ。', 'fang', YE, 43, 0, { dmg: 44, po: 22, hs: 24, r: 0.45, v: 'bird' }, { sp: 48, hom: 0.9 }, { sp: 20, stop: [0.14, 0.5, 40, 2.4] });
  gun('vlaser', 'Vレーザー', '地上はV字の2本、空中は正面の1本。当たれば崩せる太い光線。', 'twin', BL, 47, 0, { sp: 62, dmg: 84, po: 100, hs: 31, r: 0.42, v: 'laser' }, { e: [[-0.16, 0], [0.16, 0]] }, {});
  gun('magnum', 'マグナム', '近距離の一撃必殺。弾の先端は威力が落ちるので、踏み込んで撃つ。', 'rail', RD, 59, 4, { sp: 62, dmg: 140, po: 110, hs: 7, r: 0.6, tip: 0.68, v: 'ball', kb: 'far' }, {});
  gun('needle', 'ニードル', '縦に並ぶ3本の光線。当たると真上へ浮く。', 'rapid', CY, 39, 0, { sp: 46, dmg: 21, po: 20, hs: 5, r: 0.26, v: 'laser', kb: 'up' }, { e: vert(3, 0.19) }, { e: vert(3, 0.12, -0.04) });
  gun('star', 'スターレイ', '地上は縦5発に分かれる。空中は一度止まり、横5発に分かれる。', 'bee', YE, 39, 0, { sp: 40, dmg: 29, po: 9, hs: 21, hom: 0.7, r: 0.28, v: 'star' }, { split: [0.06, 5, 0.2, 'v'] }, { sp: 22, dmg: 32, stop: [0.16, 0.42, 44, 0.8, 5, 0.42] });
  gun('glider', 'グライダー', '地上は少し進んで漂う弾。空中は左右へ大きく回り込んで追う。', 'twin', WH, 54, 0, { dmg: 31, po: 11, hs: 23, r: 0.42, v: 'bird' }, { e: [[-0.16, 0], [0.16, 0]], sp: 30, slow: 2.6, life: 2.4 }, { e: [[-1.25, 0], [1.25, 0]], sp: 18, hom: 3.4, keep: 1, wait: 0.2 });
  gun('multi', 'マルチミサイル', '1発が途中で分かれて追いかける。地上は縦6発、空中は横7発。', 'bee', OR, 62, 0, { sp: 34, dmg: 27, po: 8, hs: 20, r: 0.3, v: 'bee' }, { split: [0.24, 6, 0.42, 'v', 2.4, 24] }, { split: [0.24, 7, 0.95, 'h', 2.4, 24] });
  gun('trap', 'トラップガン', '地上は目の前に7発を浮かべて置く。空中は5発をばらまく。', 'orb', PU, 48, 0, { dmg: 30, po: 13, hs: 20, r: 0.42, v: 'star' }, { e: fan(7, 1), sp: 24, stop: [0.2, 1.9, 0] }, { e: fan(5, 0.42), sp: 24, hom: 0.9 });
  gun('drill', 'ドリルガン', 'ドリル弾を12連射。当てた相手を手前へ引き寄せる。', 'rail', YE, 70, 5, { n: 12, gap: 0.045, sp: 44, dmg: 10, po: 6.5, hs: 5, r: 0.34, hom: 0.4, v: 'drill', kb: 'pull' }, {});
  gun('giant', 'ギガントビーム', '遅いが、とてつもなく大きい弾。盾や道ふさぎに使う。', 'orb', PU, 57, 0, { sp: 10, dmg: 46, po: 36, hs: 20, r: 1.5, v: 'ball', life: 3.2 }, {});
  gun('catch', 'キャッチクロー', '爪が相手をつかんで引き寄せる。地上は山なり、空中はまっすぐ。', 'gaunt', OR, 43, 0, { sp: 30, hom: 3.2, dmg: 21, po: 10, hs: 70, r: 0.45, v: 'claw', kb: 'pull', keep: 1 }, { e: [[0, 0.7]], wait: 0.12, hom: 5 }, { hom: 2.2 }, { over: true });
  gun('knuckle', 'ナックル', '目の前だけに届く巨大な拳。地上は真上へ、空中は遠くへ飛ばす。', 'gaunt', RD, 12, 1, { sp: 60, dmg: 147, po: 110, hs: 0, r: 0.95, v: 'ball' }, { kb: 'up' }, { kb: 'far' });
  gun('accel', 'アクセルガン', 'だんだん速くなる4発。空中撃ちは相手を引き寄せる。', 'rail', GR, 86, 0, { n: 4, gap: 0.12, sp: 11, acc: 62, dmg: 25, po: 14, hs: 42, r: 0.36, hom: 0.8, v: 'comet' }, { kb: 'far' }, { kb: 'pull' });
  gun('sword', 'ソードガン', '剣の形の弾を隙間なく撃ち続ける。相手は追わない。', 'pulse', CY, 8, 0, { sp: 30, dmg: 34, po: 8, hs: 11, r: 0.42, v: 'blade' }, {});
  gun('dust', 'スターダスト', '小さな星を16発ばらまく。離れて当てるほど痛い。', 'rapid', PU, 67, 8, { n: 16, gap: 0.03, jit: 0.3, sp: 44, dmg: 18, dr: [0.5, 1.4], po: 4.5, hs: 20, r: 0.26, hom: 0.4, v: 'star' }, {});
  gun('fang', 'ファング', '牙が5発。地上は急な山なりで壁を越え、空中はまっすぐ連射。', 'fang', WH, 63, 4, { n: 5, gap: 0.055, sp: 42, dmg: 22, hs: 42, r: 0.36, v: 'claw' }, { lob: 0.42, e: [[0, 0, 0, 1]], po: 22 }, { po: 9 }, { over: true });
  gun('gball', 'グラビティ', '黒い球が残り続ける。地上は浮かせ、空中は上で膨らんで叩き落とす。', 'orb', PU, 34, 7, { sp: 34, dmg: 74, po: 26, hs: 26, r: 0.62, v: 'dark', hold: 0.7 }, { kb: 'up' }, { e: [[0, 0.42]], grow: 1.6, dmg: 88, po: 60, kb: 'slam' });
  gun('phoenix', 'フェニックス', '地上は左右へ弧を描く2本の光線。空中は大きな火の鳥1羽。', 'fang', OR, 51, 0, { sp: 44, dmg: 75, po: 14, hs: 33, r: 0.34, hom: 0.2 }, { e: [[0.55, 0.62], [-0.55, 0.62]], turn: 0.2, v: 'laser' }, { r: 0.95, dmg: 62, v: 'comet' }, { over: true });
  gun('fiveway', 'ファイブウェイ', '5方向へ広がる弾を2回。地上は左寄り、空中は右寄り。', 'scatter', PK, 66, 0, { n: 2, gap: 0.16, sp: 32, dmg: 26, po: 12, hs: 10, r: 0.3 }, { e: fan(5, 0.5).map(q => [q[0] + 0.24, 0]) }, { e: fan(5, 0.5).map(q => [q[0] - 0.24, 0]) });
  gun('flare', 'フレアキャノン', '少し進んで炸裂する弾を3発。炸裂する所を当てると痛い。', 'burner', RD, 74, 9, { n: 3, gap: 0.14, sp: 42, dmg: 24, po: 15, hs: 12, r: 0.34, v: 'fire', split: [0.22, 5, 0.5, 'h', 0, 34] }, {});
  gun('swordrain', 'ソードレイン', '剣が6本に分かれて頭上に止まり、時間差で降りそそぐ。', 'twin', PU, 92, 0, { e: fan(6, 0.5, 0.85), sp: 22, dmg: 24, po: 15, hs: 12, r: 0.36, v: 'blade' }, { stop: [0.34, 0.75, 38, 1.4], lag: 0.09 }, { stop: [0.24, 0.5, 38, 1.4], lag: 0.05 }, { over: true });
  gun('chick', 'ぽんこつ銃', '3発まっすぐ。何もかも控えめな、腕試し用。', 'pulse', YE, 80, 0, { n: 3, gap: 0.12, sp: 24, dmg: 20, po: 8, hs: 5, r: 0.22 }, {});

  /* 改造品: クリア後に解放 */
  const mod = (from, id, name, desc, rl, o, og, oa, ow) => { const b = mains.find(q => q.id === from), n = Object.assign({}, b, { id, name, desc: '【改造】' + desc, color: 0xdc2626, mod: true, cd: rl / 60, g: Object.assign({}, b.g, o, og), a: Object.assign({}, b.a, o, oa) }, ow); n.dmg = n.g.dmg; const all = q => q.n * q.e.length * ((q.split && q.split[1]) || (q.stop && q.stop[4]) || 1); n.cnt = all(n.g); n.cntA = all(n.a); mains.push(n); };
  mod('triway', 'xtriway', '剛トライデント', 'トライデントの弾を大きくし、追尾も強めた違法品。', 55, { n: 2, dmg: 37, r: 0.45, hom: 1.5, v: 'ball' });
  mod('rayfall', 'xrayfall', '豪雨レインフォール', '降る弾を6発に増やした違法品。', 117, { n: 6, dmg: 26, hom: 3 });
  mod('dragon', 'xdragon', '業火ドラグーン', 'より大きく、より強く追う竜。当たると遠くへ吹き飛ぶ。弾は遅い。', 89, { dmg: 157, hom: 2.8, po: 110, r: 0.8, sp: 23, kb: 'far' });
  mod('bee', 'xbee', '群蜂ビーシューター', '蜂を6発に増やした違法品。', 81, { dmg: 36, hs: 5 }, { e: fan(6, 0.8) }, { e: fan(6, 1.3) });
  mod('vlaser', 'xvlaser', '極太Vレーザー', '光線を太くし、威力も上げた違法品。', 66, { dmg: 105, r: 0.7 });
  mod('phoenix', 'xphoenix', '天翔フェニックス', '地上の光線が3本。空中は一直線に突き進む。', 56, { dmg: 64, kb: 'far' }, { e: [[0.6, 0.6], [0, 0.85], [-0.6, 0.6]] }, { sp: 60 });
  mod('needle', 'xneedle', '黒針ニードル', '光線を4本に増やし、より高く浮かせる。', 39, { dmg: 31 }, { e: vert(4, 0.34) }, { e: vert(4, 0.18, -0.06) });
  mod('knuckle', 'xknuckle', '伸長ナックル', '拳の射程を2倍に伸ばした違法品。', 12, { dmg: 131 }, null, null, { rng: 2 * U, reach: 2 * U + 1.2, ideal: 3.4 });
  mod('star', 'xstar', '双星スターレイ', '弾を太くし、威力を上げた違法品。', 36, { dmg: 37, r: 0.42, v: 'laser' });
  mod('dust', 'xdust', '光雨スターダスト', '星をレーザーに変えた違法品。空中戦向き。', 62, { dmg: 24, hom: 0.6, v: 'laser' });
  mod('dust', 'xring', '悪夢のリング', '輪の弾を2列で6回。離れて当てると相手が固まる。', 62, { n: 6, gap: 0.07, jit: 0, e: [[0, 0, -0.55], [0, 0, 0.55]], sp: 32, dmg: 6, dr: [1, 1], po: 3, hs: 90, far: 0.5, r: 0.45, v: 'ring' }, null, null, { rng: 6 * U, reach: 6 * U + 1.2, ideal: 10 });

  /* ---------- 爆風の形 ---------- r=半径 h=高さ d=残る時間 kb=飛ぶ方向 */
  const FX = HG.FX = {
    X: { r: 3.2, h: 2.4, d: 0.55, kb: 'diag', t: '斜め上へ飛ばす' }, F: { r: 2.1, h: 7, d: 0.5, kb: 'side', t: '高い柱・横へ飛ばす' }, G: { r: 2.1, h: 7, d: 0.5, kb: 'up', t: '高い柱・真上へ飛ばす' },
    S: { r: 3, h: 2.4, d: 0.5, st: 1.15, t: '動きを止める' }, T: { r: 3, h: 2.4, d: 0.5, kb: 'pull', t: '手前へ引き寄せる' }, D: { r: 3.5, h: 2.6, d: 2.2, kb: 'diag', t: '大きく長く残る' }, P: { r: 2.1, h: 7.5, d: 1.7, kb: 'up', t: '高い柱が長く残る' },
    H: { r: 3.1, h: 2.4, d: 0.6, kb: 'slowside', t: '横へゆっくり飛ばす' }, C: { r: 3.1, h: 2.4, d: 0.6, kb: 'slowup', t: '上へゆっくり浮かす' }, B: { r: 3.3, h: 3.4, d: 1.5, kb: 'diag', t: '丸く大きく残る' },
    V: { r: 1.7, h: 5.5, d: 0.8, kb: 'up', wave: 24, t: '壁を抜けて速く進む' }, Y: { r: 1.8, h: 2.4, d: 0.6, kb: 'side', t: '横へ飛ばす' }, K: { r: 2, h: 7.5, d: 1.4, st: 1.15, t: '高い柱・動きを止める' },
    W: { r: 1.7, h: 5.5, d: 1.1, kb: 'side', wave: 15, t: '壁を抜けて進む' }, Z: { r: 5.4, h: 5, d: 3.4, kb: 'diag', down: 1, t: '巨大・必ずダウン' }, N: { r: 1.8, h: 2.2, d: 0.35, kb: 'diag', t: '小さい' }, J: { r: 1.8, h: 2.2, d: 0.35, kb: 'self', t: '自分を打ち上げる' }
  };

  /* ---------- 左腕: ボム ---------- tr=軌道 fl=飛ぶ時間 */
  const LOB = ['lob', 'side', 'gemini', 'delta', 'twin'];
  function bomb(id, name, desc, m, color, fx, dmg, rl, o) {
    const f = FX[fx], w = Object.assign({ id, name, desc, type: 'arm', m, color, fx, dmg, cd: rl / 60, tr: 'lob', fl: 0.8, n: 1, poise: 60, radius: f.r, ai: [4, 24] }, o); w.aim = LOB.includes(w.tr); subs.push(w);
  }
  bomb('arc', 'アークボム', '山なりに飛ぶ、基本のボム。', 'arc', YE, 'X', 79, 90);
  bomb('arcf', 'アークボム・柱', '山なり。高い火柱で、壁のうしろの相手を横へ追い出す。', 'arc', OR, 'F', 74, 95);
  bomb('arcs', 'アークボム・痺', '山なり。当たると少しの間止まるので、追い撃ちにつなぐ。', 'arc', CY, 'S', 46, 95);
  bomb('wave', 'ウェーブボム', '落ちた所から、壁を抜ける波が前へ進む。', 'arc', GR, 'W', 27, 90);
  bomb('liner', 'ライナーボム', 'まっすぐ速い。当たると真上へ飛ぶ。', 'liner', PK, 'G', 58, 85, { tr: 'line', sp: 34.6, spA: 28 });
  bomb('liners', 'ライナーボム・痺', 'まっすぐ速い。当たると動きが止まる。', 'liner', CY, 'S', 44, 95, { tr: 'line', sp: 26.5, spA: 21.6 });
  bomb('linert', 'ライナーボム・引', 'まっすぐ速い。相手を手前へ引き寄せる。', 'liner', OR, 'T', 56, 90, { tr: 'line', sp: 26.5, spA: 21.6 });
  bomb('rshoot', 'ライトシュート', '地上は右、空中は左から回り込む。', 'liner', BL, 'H', 62, 95, { tr: 'side', side: -1 });
  bomb('lshoot', 'レフトシュート', '地上は左、空中は右から回り込む。', 'liner', BL, 'H', 62, 95, { tr: 'side', side: 1 });
  bomb('rwave', 'ライトウェーブ', '右から回り込み、壁を抜ける波を出す。', 'liner', GR, 'W', 27, 110, { tr: 'side', side: -1, fl: 1.1 });
  bomb('lwave', 'レフトウェーブ', '左から回り込み、壁を抜ける波を出す。', 'liner', GR, 'W', 27, 110, { tr: 'side', side: 1, fl: 1.1 });
  bomb('idled', 'アイドルボム', '落ちてから少し遅れて爆発。爆風が長く残る。', 'cluster', RD, 'D', 78, 130, { fuse: 0.6 });
  bomb('idlep', 'アイドルボム・柱', '少し遅れて爆発。高い柱が長く残る。', 'cluster', RD, 'P', 70, 130, { fuse: 0.6 });
  bomb('frost', 'フロストボム', '当たると凍りつき、しばらく動けない。', 'frost', 0x7dd3fc, 'S', 30, 130, { st: 1.5 });
  bomb('tomab', 'トマホークボム', '高く速い山なり。丸い爆風が残り、空中の敵にも強い。', 'arc', OR, 'B', 76, 100, { fl: 0.85, gr: 62 });
  bomb('tomag', 'トマホーク・柱', '高く速い山なり。高い柱で真上へ飛ばす。', 'arc', OR, 'G', 78, 100, { fl: 0.85, gr: 62 });
  bomb('gemib', 'ジェミニボム', '2発同時。地上は相手の左右、空中は前後をふさぐ。', 'cluster', PU, 'B', 44, 110, { tr: 'gemini', n: 2 });
  bomb('gemip', 'ジェミニボム・柱', '2発同時。高い柱で左右（空中は前後）をふさぐ。', 'cluster', PU, 'P', 40, 115, { tr: 'gemini', n: 2 });
  bomb('subd', 'サブマリンボム', 'まっすぐゆっくり進む。大きな爆風が長く残る。', 'liner', BL, 'D', 80, 130, { tr: 'line', sp: 8.6, spA: 21.6 });
  bomb('subp', 'サブマリンボム・柱', 'まっすぐゆっくり進む。高い柱が長く残る。', 'liner', BL, 'P', 74, 130, { tr: 'line', sp: 8.6, spA: 21.6 });
  bomb('cresp', 'クレセントボム', '地上はゆっくり山なり、空中は高速。第2のガンとして使える。', 'arc', YE, 'P', 73, 90, { fl: 1.25, flA: 0.38 });
  bomb('cresc', 'クレセント・浮', '地上はゆっくり山なり。当たると上へゆっくり浮く。', 'arc', YE, 'C', 66, 95, { fl: 1.25, flA: 0.38 });
  bomb('delay', 'ディレイボム', '時間差で2回、隣り合って爆発する。', 'cluster', RD, 'X', 45, 115, { twice: 0.45 });
  bomb('delayc', 'ディレイボム・浮', '時間差で2回爆発。上へゆっくり浮かせる。', 'cluster', RD, 'C', 42, 115, { twice: 0.45 });
  bomb('acro', 'アクロバットボム', '足元で爆発し、自分を高く打ち上げる。ダメージはない。', 'gravity', WH, 'J', 0, 80, { tr: 'self', ai: [99, 99] });
  bomb('delta', 'デルタボム', '3発が三角形に落ち、逃げ道をふさぐ。', 'cluster', GR, 'F', 36, 110, { tr: 'delta', n: 3, fl: 0.7 });
  bomb('wallb', 'ウォールボム', '相手の手前で爆発し、壁のような爆風で突進を止める。', 'pillar', OR, 'P', 66, 105, { tr: 'line', sp: 34, before: 4.6 });
  bomb('smash', 'スマッシュボム', '頭上ですぐ爆発。飛び込んでくる相手を迎え撃つ。', 'pillar', RD, 'F', 84, 90, { tr: 'up', ai: [0, 4.5] });
  bomb('twinm', 'ツインマイン', '左右へ2発置き、少し遅れて爆発する。', 'mine', RD, 'X', 48, 110, { tr: 'twin', n: 2, fuse: 0.8 });
  bomb('geo', 'ジオボム', '速い山なり。広い爆風がとても長く残る。', 'gravity', PU, 'D', 72, 150, { fl: 0.6 });
  bomb('gigab', 'ギガボム', 'ゆっくり落ちる。巨大な爆風で必ずダウンさせる。', 'gravity', PU, 'Z', 34, 200, { fl: 1.6 });

  bomb('chickb', 'ぽんこつボム', '山なりに飛ぶ。爆風がとても小さく、当てるのが難しい。', 'arc', YE, 'N', 87, 90);
  const RB2 = 0xdc2626, xb = (id, name, desc, m, fx, o) => { bomb(id, name, '【改造】' + desc, m, RB2, fx, 0, 90, o); subs[subs.length - 1].mod = true; };
  xb('xarc', '剛アークボム', 'アークボムの爆風を広げ、横へゆっくり飛ばす違法品。', 'arc', 'H', {});
  xb('xarcf', '剛アーク・柱', '高く速い山なり。火柱で横へ飛ばす違法品。', 'arc', 'F', { fl: 0.7, gr: 62 });
  xb('xliner', '急流ライナー', 'まっすぐ速い。威力を上げ、当たると動きが止まる違法品。', 'liner', 'S', { tr: 'line', sp: 34.6, spA: 28 });
  xb('xcres', '業火クレセント', '地上はゆっくり山なり、空中は高速。威力がとても高い違法品。', 'arc', 'P', { fl: 1.25, flA: 0.38 });
  xb('xgemi', '双星ジェミニ', '2発同時。大きな爆風が長く残り、左右（空中は前後）をふさぐ違法品。', 'cluster', 'B', { tr: 'gemini', n: 2 });
  xb('xwave', '疾風ウェーブ', 'まっすぐ速く飛び、壁を抜ける速い波を出す違法品。', 'liner', 'V', { tr: 'line', sp: 34.6, spA: 28 });
  xb('xtwinm', '重力ツインマイン', '左右へ2発置き、少し遅れて長い爆風を出す違法品。', 'mine', 'X', { tr: 'twin', n: 2, fuse: 0.8 });
  xb('xdelay', '牙ディレイ', '時間差で2回爆発し、相手を手前へ引き寄せる違法品。', 'cluster', 'T', { twice: 0.45 });
  xb('xshoot', '双翼シュート', '左右の両方から同時に回り込む違法品。', 'liner', 'H', { tr: 'side', n: 2 });
  xb('xfrost', '氷柱フロスト', '高い氷の柱。当たると凍りつき、しばらく動けない違法品。', 'frost', 'K', { st: 1.5 });
  xb('xgiga', '終焉ギガボム', 'ゆっくり落ちる。巨大な爆風で、大きなダメージを与える違法品。', 'gravity', 'Z', { fl: 1.6 });

  /* ボムの性能（資料の値）[リロードF, 持続F, 爆風幅, 爆風高さ, 攻撃力, ダウン力] を地上・空中で */
  const BT = {
    arc: [90, 36, 169, 59, 79, 600, 90, 32, 154, 59, 61, 420], arcf: [90, 33, 100, 323, 87, 600, 90, 28, 80, 379, 61, 420], arcs: [90, 32, 112, 59, 68, 600, 90, 29, 88, 59, 54, 420],
    wave: [90, 30, 70, 330, 27, 600, 90, 28, 70, 330, 19, 420], liner: [90, 33, 100, 323, 59, 600, 90, 28, 80, 379, 40, 420], liners: [90, 32, 100, 59, 59, 600, 90, 29, 100, 59, 44, 420],
    linert: [90, 36, 100, 59, 44, 600, 90, 33, 100, 59, 30, 420], rshoot: [90, 32, 140, 59, 70, 600, 90, 29, 110, 59, 49, 420], rwave: [90, 30, 70, 330, 39, 600, 90, 30, 70, 330, 31, 420],
    idled: [80, 150, 130, 55, 98, 600, 90, 140, 110, 55, 61, 420], idlep: [80, 85, 100, 323, 98, 600, 90, 72, 80, 379, 61, 420], frost: [80, 85, 100, 323, 9, 300, 90, 72, 80, 379, 9, 300],
    tomab: [90, 72, 143, 55, 87, 600, 90, 70, 121, 55, 61, 420], tomag: [90, 33, 100, 323, 87, 600, 90, 28, 80, 379, 61, 420],
    gemib: [60, 56, 74, 80, 46, 300, 60, 56, 74, 80, 46, 210], gemip: [60, 75, 40, 769, 46, 300, 60, 67, 38, 902, 46, 210],
    subd: [75, 135, 150, 47, 98, 300, 90, 135, 110, 59, 61, 210], subp: [75, 75, 96, 331, 98, 300, 90, 62, 96, 331, 61, 210],
    cresp: [90, 75, 100, 323, 73, 600, 90, 62, 80, 379, 53, 420], cresc: [90, 72, 122, 55, 58, 600, 90, 70, 103, 55, 40, 420],
    delay: [90, 36, 120, 59, 43, 300, 90, 34, 100, 59, 30, 210], delayc: [90, 36, 120, 59, 37, 300, 90, 34, 100, 59, 29, 210], acro: [72, 36, 154, 59, 0, 350, 72, 32, 140, 59, 0, 350],
    delta: [90, 25, 60, 588, 35, 240, 90, 25, 60, 588, 24, 240], wallb: [80, 48, 100, 300, 87, 600, 80, 48, 100, 300, 61, 420], smash: [90, 36, 169, 50, 87, 600, 90, 32, 154, 50, 87, 420],
    twinm: [80, 36, 116, 59, 35, 100, 80, 32, 116, 59, 35, 100], geo: [90, 85, 189, 60, 84, 600, 90, 69, 168, 100, 84, 600], gigab: [240, 75, 405, 59, 21, 2000, 240, 75, 405, 59, 21, 2000],
    chickb: [90, 41, 90, 59, 87, 600, 90, 41, 90, 59, 61, 420], xarcf: [90, 33, 100, 250, 87, 600, 90, 28, 80, 220, 61, 420], xliner: [90, 36, 112, 59, 71, 600, 90, 33, 88, 59, 50, 420],
    xcres: [90, 105, 100, 223, 105, 300, 90, 102, 80, 200, 87, 210], xgemi: [60, 76, 94, 59, 35, 300, 60, 76, 94, 59, 24, 210], xarc: [90, 36, 154, 59, 87, 600, 90, 32, 140, 59, 61, 420],
    xwave: [90, 30, 70, 198, 23, 600, 90, 28, 70, 198, 16, 420], xtwinm: [80, 66, 116, 59, 40, 100, 80, 62, 116, 59, 40, 100], xdelay: [90, 76, 120, 59, 43, 300, 90, 74, 100, 59, 30, 210],
    xshoot: [90, 32, 140, 59, 52, 600, 90, 29, 110, 59, 49, 420], xfrost: [80, 85, 100, 323, 9, 600, 90, 72, 80, 379, 9, 420], xgiga: [240, 75, 405, 59, 210, 2000, 240, 75, 405, 59, 210, 2000]
  };
  BT.lshoot = BT.rshoot; BT.lwave = BT.rwave;
  const WID = q => Math.max(1.3, q / 52.8), HIG = q => Math.min(7.5, Math.max(2.4, q / 24.6)), RB = (q, i) => ({ cd: q[i] / 60, fd: q[i + 1] / 60, fr: WID(q[i + 2]), h: HIG(q[i + 3]), dmg: q[i + 4], poise: q[i + 5] / 10 });
  subs.forEach(w => { const q = BT[w.id]; if (!q) return; const wave = FX[w.fx].wave; Object.assign(w, RB(q, 0), { A: RB(q, 6) }); w.radius = w.fr; w.cdA = w.A.cd; if (wave) [w, w.A].forEach(e => { e.fd = FX[w.fx].d; e.fr = 1.7; }); });

  /* ---------- 背中: ポッド ---------- 1回に1発（per発）、場に出せるのは max 発まで */
  function pod(id, name, desc, m, color, mode, fx, dmg, max, sp, hot, o) { const f = FX[fx]; backs.push(Object.assign({ id, name, desc, type: 'pod', m, color, mode, fx, dmg, max, per: 1, cd: 0.5, sp, hot, life: 4, poise: 30, radius: Math.min(f.r, 2.3), fr: Math.min(f.r, 2.3) }, o)); }
  pod('stdpod', 'スタンダードポッド', 'まっすぐ進む基本のポッド。射程は短い。', 2, YE, 'run', 'X', 38, 2, 13, 19, { life: 1.1, hom: 1 });
  pod('seekpod', 'シーカーポッド', 'ゆっくり、長い間、床を這って追い続ける。', 3, 0x5eead4, 'seek', 'F', 26, 2, 8.6, 6, { life: 8 });
  pod('seekpodg', 'シーカーポッド・昇', '長い間追い続け、当たると真上へ飛ばす。', 3, 0x5eead4, 'seek', 'G', 26, 2, 8.6, 6, { life: 8 });
  pod('speedpod', 'スピードポッド', 'まっすぐ高速。大きな爆風が長く残る。', 2, RD, 'run', 'D', 35, 2, 34, 34, { life: 0.7 });
  pod('speedpodp', 'スピードポッド・柱', 'まっすぐ高速。高い柱が長く残る。', 2, RD, 'run', 'P', 35, 2, 34, 34, { life: 0.7 });
  pod('dashpod', 'アンブッシュポッド', '普段はゆっくり。相手が近いと急加速する。', 3, OR, 'roach', 'G', 26, 2, 5.8, 27, { life: 6 });
  pod('dashpodh', 'アンブッシュポッド・横', '近づくと急加速し、横へゆっくり飛ばす。', 3, OR, 'roach', 'H', 26, 2, 5.8, 27, { life: 6 });
  pod('hillpod', 'アーチポッド', '山なりに跳ねて飛ぶ。壁のうしろから使える。', 2, GR, 'lob', 'X', 35, 2, 14, 14, { life: 3 });
  pod('hillpodg', 'アーチポッド・昇', '山なりに飛び、高い爆風で真上へ飛ばす。', 2, GR, 'lob', 'G', 35, 2, 14, 14, { life: 3 });
  pod('spider', 'スパイダーポッド', '床で待ち、相手が近づくと襲いかかる。', 4, PU, 'set', 'X', 27, 3, 3, 23, { life: 12, see: 6.5 });
  pod('spiderg', 'スパイダーポッド・昇', '床で待ち伏せ。高い爆風で真上へ飛ばす。', 4, PU, 'set', 'G', 27, 3, 3, 23, { life: 12, see: 6.5 });
  pod('skyfreeze', 'スカイフリーズ', '空中で待ち、近づいた相手に落ちて動きを止める。', 4, CY, 'hang', 'S', 8, 2, 3, 20, { life: 11, see: 7, st: 1.4 });
  pod('gndfreeze', 'グランドフリーズ', '床で待ち、追いついた相手の動きを止める。', 4, CY, 'set', 'S', 8, 2, 3, 26, { life: 11, see: 6, st: 1.4 });
  pod('feint', 'フェイントポッド', '速く迫って手前で止まり、柱の爆風で横へ飛ばす。', 2, PK, 'feint', 'F', 22, 2, 23, 0, { life: 2.6 });
  pod('feintg', 'フェイントポッド・昇', '速く迫って手前で止まり、真上へ飛ばす。', 2, PK, 'feint', 'G', 22, 2, 23, 0, { life: 2.6 });
  pod('floatp', 'フロートポッド', '相手の頭上を回り続け、ジャンプを封じる。', 3, WH, 'float', 'F', 26, 2, 9, 11, { life: 6 });
  pod('hopb', 'ジャンプポッド', '近くで跳び上がり、頭上で爆風が残る。', 3, OR, 'hop', 'B', 31, 2, 11.5, 11, { life: 4 });
  pod('hopg', 'ジャンプポッド・昇', '近くで跳び上がって爆発。真上へ飛ばす。', 3, OR, 'hop', 'G', 26, 2, 11.5, 16, { life: 4 });
  pod('skypod', 'ダイブポッド', '空へ上がり、相手の近くへ急降下する。', 2, 0xa5b4fc, 'dive', 'X', 26, 2, 14, 20, { life: 4 });
  pod('wavepod', 'ウェーブポッド', 'まっすぐ速い。爆風が壁を抜けて進む。', 2, GR, 'run', 'W', 16, 1, 22, 22, { life: 0.5 });
  pod('satel', 'サテライトポッド', '空中で待ち、近づいた相手へ上から襲いかかる。', 4, YE, 'hang', 'X', 35, 3, 3, 18, { life: 11, see: 7.5 });
  pod('satelh', 'サテライトポッド・横', '空中で待ち、横へゆっくり飛ばす。', 4, YE, 'hang', 'H', 35, 3, 3, 18, { life: 11, see: 7.5 });
  pod('beast', 'ビーストポッド', '床で待ち、見つけると跳びかかる。', 4, RD, 'pounce', 'F', 30, 3, 3, 16, { life: 11, see: 7.5 });
  pod('triple', 'トリプルポッド', '撃ってすぐ爆発。目の前をふさぐ。', 3, PU, 'now', 'H', 40, 3, 9, 0, { life: 0.35, cd: 0.4 });
  pod('wallpod', 'ウォールポッド', '3発を横に並べ、高い柱の壁を作る。', 4, 0xfdba4d, 'line', 'P', 37, 3, 20, 0, { per: 3, cd: 2.2, life: 0.55 });
  pod('reflect', 'リフレクトポッド', '3方向へ飛び、壁で跳ね返る。', 3, BL, 'bounce', 'X', 35, 3, 13, 0, { per: 3, cd: 2, life: 3.2 });
  pod('rearc', 'リアポッド・浮', 'うしろへ撃つ。離れる相手や背後を守る。', 2, CY, 'rear', 'C', 35, 2, 9, 13, { life: 1.4 });
  pod('reart', 'リアポッド・引', 'うしろへ撃つ。当たると手前へ引き寄せる。', 2, CY, 'rear', 'T', 35, 2, 9, 13, { life: 1.4 });
  pod('sideway', 'サイドウェイポッド', '左右へ交互に出て、直角に曲がって迫る。', 2, PK, 'side', 'F', 35, 2, 14, 19, { life: 2.4, cd: 0.4 });
  pod('sidewayg', 'サイドウェイポッド・昇', '直角に曲がって迫り、真上へ飛ばす。', 2, PK, 'side', 'G', 35, 2, 14, 19, { life: 2.4, cd: 0.4 });
  pod('umbrella', 'アンブレラポッド', '真上へ横一列に3発。空からの攻撃を迎え撃つ。', 3, WH, 'up', 'X', 35, 3, 15, 0, { per: 3, cd: 2, life: 0.36 });
  pod('throwd', 'スローポッド', '山なりに遠くまで飛ぶ。爆風が長く残る。', 2, GR, 'throw', 'D', 35, 2, 16, 0, { life: 3 });
  pod('throwp', 'スローポッド・柱', '山なりに遠くまで飛ぶ。高い柱が残る。', 2, GR, 'throw', 'P', 35, 2, 16, 0, { life: 3 });
  pod('dwave', 'ダブルウェーブ', '左右に開く2発。爆風が壁を抜けて進む。', 3, GR, 'run', 'W', 15, 2, 22, 22, { per: 2, open: 0.42, cd: 1.4, life: 0.5 });
  pod('gigap', 'ギガポッド', '撃ってすぐ、巨大な爆風が長く残る。', 2, PU, 'now', 'Z', 12, 1, 7, 0, { life: 0.8, fr: 4, radius: 4, cd: 1 });

  pod('chickp', 'ぽんこつポッド', 'まっすぐ飛ぶ。爆風が小さく、力も弱い。', 2, YE, 'run', 'N', 27, 3, 14, 0, { hom: 1, hot: 14 });
  const xp = (id, name, desc, m, mode, fx, max, o) => { pod(id, name, '【改造】' + desc, m, RB2, mode, fx, 0, max, 12, 14, o); backs[backs.length - 1].mod = true; };
  xp('xskypod', '剛ダイブポッド', '空へ上がり、速く追って急降下する。横へ飛ばす違法品。', 2, 'dive', 'Y', 2, { hot: 22 });
  xp('xfloat', '激流フロート', '相手の頭上を速く回り続け、大きな柱で横へ飛ばす違法品。', 3, 'float', 'F', 2, {});
  xp('xbeast', '炎獣ビースト', '床で待ち、見つけると鋭く跳びかかる違法品。', 4, 'pounce', 'F', 3, { see: 7.5 });
  xp('xhopg', '流星ジャンプ', '長く追い続け、近くで跳び上がって真上へ飛ばす違法品。', 3, 'hop', 'G', 2, {});
  xp('xfeint', '影縫フェイント', '速く迫って手前で止まる。3発まで出せる違法品。', 2, 'feint', 'F', 3, { hot: 0 });
  xp('xskyd', '天狗ダイブ', '空から急降下し、大きな爆風がとても長く残る違法品。', 2, 'dive', 'D', 2, { hot: 20 });
  xp('xreflect', '跳弾リフレクト', '3方向の遠くへ山なりに飛ぶ違法品。', 3, 'throw', 'X', 3, { per: 3, open: 0.38, cd: 2 });
  xp('xside', '牙サイドウェイ', '左右とうしろへ順に出て迫り、手前へ引き寄せる違法品。', 2, 'side', 'T', 3, { tri: 1, cd: 0.4 });
  xp('xhopb', '双子ジャンプ', '近くで跳び上がり、大きな爆風が残る。3発まで出せる違法品。', 3, 'hop', 'B', 3, {});
  xp('xdash', '忍アンブッシュ', '近づくと急加速し、高い柱が長く残る違法品。', 3, 'roach', 'P', 2, {});
  xp('xwavepod', '三頭ウェーブ', '少し飛んでから3方向に分かれ、壁を抜ける波で押しよせる違法品。', 2, 'run', 'W', 1, { tri: 1, cd: 1.6 });

  /* ポッドの性能（資料の値）[起爆までのF, 弾速 通常, 弾速 発見, 持続F, 爆風幅, 爆風高さ, 攻撃力] 空欄は 0 */
  const PT = {
    stdpod: [90, 90, 135, 41, 90, 59, 38], seekpod: [480, 60, 0, 24, 85, 344, 26], seekpodg: [480, 60, 0, 24, 85, 344, 26], speedpod: [45, 250, 0, 150, 80, 59, 35], speedpodp: [45, 250, 0, 85, 62, 467, 35],
    dashpod: [110, 40, 200, 24, 85, 344, 26], dashpodh: [110, 40, 200, 41, 90, 59, 26], hillpod: [0, 100, 150, 41, 110, 59, 35], hillpodg: [0, 100, 150, 24, 85, 344, 35],
    spider: [380, 0, 160, 41, 130, 59, 27], spiderg: [380, 0, 160, 24, 85, 344, 27], skyfreeze: [380, 0, 80, 41, 115, 68, 8], gndfreeze: [380, 0, 200, 41, 115, 68, 8],
    feint: [90, 160, 0, 24, 57, 468, 22], feintg: [90, 160, 0, 24, 57, 468, 22], floatp: [360, 40, 80, 24, 30, 800, 26], hopb: [90, 80, 64, 110, 104, 40, 31], hopg: [90, 80, 120, 24, 85, 212, 26],
    skypod: [200, 100, 0, 41, 90, 59, 26], wavepod: [30, 150, 140, 0, 0, 212, 28], satel: [360, 0, 120, 27, 90, 59, 35], satelh: [360, 0, 120, 41, 90, 59, 35], beast: [480, 0, 105, 24, 57, 468, 30],
    triple: [60, 60, 0, 41, 90, 59, 40], wallpod: [15, 5, 0, 80, 62, 357, 37], reflect: [240, 80, 0, 43, 90, 59, 35], rearc: [120, 60, 90, 39, 120, 59, 35], reart: [120, 60, 90, 39, 120, 59, 35],
    sideway: [90, 90, 135, 24, 85, 312, 35], sidewayg: [90, 90, 135, 24, 85, 312, 35], umbrella: [60, 0, 0, 27, 120, 30, 35], throwd: [0, 0, 0, 150, 80, 59, 35], throwp: [0, 0, 0, 85, 62, 515, 35],
    dwave: [30, 150, 150, 0, 0, 250, 28], gigap: [60, 40, 0, 0, 0, 0, 8], chickp: [90, 100, 0, 41, 60, 59, 27],
    xskypod: [120, 200, 0, 41, 90, 59, 35], xfloat: [360, 60, 120, 24, 70, 357, 30], xbeast: [480, 0, 120, 24, 85, 294, 30], xhopg: [300, 100, 150, 24, 85, 294, 35], xfeint: [120, 160, 0, 24, 85, 294, 21],
    xskyd: [140, 150, 0, 200, 90, 59, 35], xreflect: [0, 80, 0, 43, 90, 59, 35], xside: [90, 90, 135, 24, 85, 59, 35], xhopb: [90, 100, 80, 110, 127, 40, 35], xdash: [165, 40, 200, 75, 100, 323, 35], xwavepod: [15, 80, 0, 0, 0, 212, 28]
  };
  backs.forEach(b => { const q = PT[b.id]; if (!q) return; if (q[0]) b.life = q[0] / 60; if (q[1]) b.sp = q[1] * 0.144; if (q[2]) b.hot = q[2] * 0.144; if (q[3]) b.fd = q[3] / 60; if (q[4]) b.radius = b.fr = WID(q[4]); if (q[5]) b.h = HIG(q[5]); b.dmg = q[6]; });

  /* 自動対戦で測って決めた威力の補正（弾の動きは変えない） */
  const TUNE = HG.TUNE = /*T*/{pulse:1.4,triway:0.85,rapid:1.38,vertical:1.32,rail:0.85,stun:0.85,bee:0.89,burner:1.29,dragon:0.85,splash:1.5,arcl:0.93,arcr:0.88,scatter:1.38,rayfall:0.96,bubble:0.85,eagle:0.97,vlaser:0.98,magnum:1.23,needle:1.5,star:1.16,glider:1.5,multi:1.5,trap:1.5,drill:0.98,giant:1.5,catch:1.5,knuckle:1.5,accel:1.1,sword:1.1,dust:1.01,fang:1.5,gball:1.31,phoenix:0.85,fiveway:1.5,flare:1.08,swordrain:0.85,chick:1.5,xtriway:0.85,xrayfall:0.96,xdragon:0.85,xbee:0.85,xvlaser:0.89,xphoenix:0.85,xneedle:1.37,xknuckle:1.23,xstar:0.92,xdust:0.85,xring:1.5}/*T*/;
  HG.tune = q => mains.forEach(p => { const k = q[p.id]; if (!k) return; [p.g, p.a].forEach((x, i) => { if (i && p.a === p.g) return; x.dmg = Math.round(x.dmg * k); }); p.dmg = p.g.dmg; });
  HG.tune(TUNE);

  const old = HG.PARTS, own = (k, ids) => old[k].filter(p => ids.includes(p.id)).map(p => Object.assign(p, { own: true }));
  old.main = mains.filter(p => !p.mod).concat(own('main', ['disc', 'blade']), mains.filter(p => p.mod));
  old.sub = subs.filter(p => !p.mod).concat(own('sub', ['cluster', 'mine', 'pillar', 'gravity']), subs.filter(p => p.mod));
  old.back = backs.filter(p => !p.mod).concat(own('back', ['drone', 'shield', 'missile', 'repair', 'decoy', 'jet', 'emp']), backs.filter(p => p.mod));

  /* 解放の順番 */
  Object.assign(HG.START_PARTS, { main: ['pulse', 'scatter', 'rapid', 'bee', 'chick'], sub: ['arc', 'liner', 'arcs', 'chickb'], back: ['stdpod', 'seekpod', 'spider', 'drone', 'shield', 'chickp'] });
  HG.START_LOADOUT.back = 'seekpod';

  /* ================= 弾の動き ================= */
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  HG.arms = function (Battle, G) {
    const P = Battle.prototype;
    P.fireArm = function (r) {
      const w = r.p.main, p = r.onGround ? w.g : w.a, dur = (p.n - 1) * p.gap;
      r.pat = p; r.burst = p.n; r.burstT = p.wu || 0.05; r.cdMain = Math.max(w.cd, dur + 0.1);
      r.moveSlowT = w.cd < 0.3 ? 0.17 : r.burstT + dur + Math.min(0.3, 0.12 + w.cd * 0.12);
      if (p.wu) this.emit({ t: 'charge', idx: r.idx });
    };
    P.volley = function (r) {
      const w = r.p.main, p = r.pat, i = p.n - r.burst; if (!p) return;
      p.e.forEach((e, j) => this.armShot(r, w, p, e, i, j));
      this.emit({ t: 'shot', idx: r.idx, kind: 'arm', v: p.v, quiet: p.n > 6 && i % 3 > 0 });
      if (p.sp > 60 && w.cd > 1) this.emit({ t: 'rail', idx: r.idx });
    };
    P.armShot = function (r, w, p, e, i, j) {
      const t = this.targetOf(r), f = r.face, fx = Math.sin(f), fz = Math.cos(f), c = r.c, side = e[2] || 0;
      const x = r.x + fx * 0.9 - fz * (0.4 + side * -1), y = r.y + 1.35, z = r.z + fz * 0.9 + fx * (0.4 + side * -1);
      let dx = t.x - x + (side ? -fz * side * -1 * -1 : 0), dy = t.y + 1.1 - y, dz = t.z - z + (side ? fx * side * -1 * -1 : 0);
      if (side) { dx = t.x - r.x; dz = t.z - r.z; }
      let yaw = e[0] + (p.jit ? (this.rand() - 0.5) * 2 * p.jit : 0) + (c && c.err ? (this.rand() - 0.5) * 2 * c.err : 0), pit = e[1] + (p.jit ? (this.rand() - 0.5) * p.jit * 0.7 : 0);
      const h = Math.hypot(dx, dz) || 1, a = Math.atan2(dx, dz) + yaw, b = clamp(Math.atan2(dy, h), -1.3, 1.3) + pit, eye = r.p.body.trait === 'eye' ? 1.25 : 1, hm = eye * (c ? c.homing : 1);
      const s = { id: this.nid++, owner: r.idx, kind: 'arm', v: p.v, w, p, x, y, z, vx: Math.sin(a) * Math.cos(b) * p.sp, vy: Math.sin(b) * p.sp, vz: Math.cos(a) * Math.cos(b) * p.sp, homing: p.hom * hm, hm, homeDelay: p.wait || 0.05, keep: p.keep, dmg: p.dmg, poise: p.po, age: 0, trav: 0, r: p.r, color: w.color, lag: (p.lag || 0) * j };
      if (e[3]) { const q = Math.min(h, w.rng || 26), T = p.lob * (0.6 + q / 24); s.grav = 62; s.vx = Math.sin(a) * q / T; s.vz = Math.cos(a) * q / T; s.vy = (dy + 31 * T * T) / T; s.homing = 0; s.life = T + 0.8; s.over = 1; }
      else s.life = p.life || (p.acc ? 1.5 : w.rng ? w.rng / p.sp : p.hom >= 2 ? 2.6 : Math.min(2.2, 46 / p.sp)) + (p.hold || 0) + (p.stop ? p.stop[1] : 0) + s.lag;
      this.shots.push(s);
    };
    /* 途中で止まる・曲がる・分かれる・加速する */
    P.phase = function (s, dt) {
      const p = s.p, t = this.targetOf(this.robots[s.owner]), sp = Math.hypot(s.vx, s.vy, s.vz), aim = v => { const dx = t.x - s.x, dy = t.y + 1.1 - s.y, dz = t.z - s.z, l = Math.hypot(dx, dy, dz) || 1; s.vx = dx / l * v; s.vy = dy / l * v; s.vz = dz / l * v; };
      if (!s.stp) s.trav += sp * dt;
      if (p.turn && !s.tn && s.age >= p.turn) { s.tn = 1; aim(sp); }
      if (p.stop) {
        if (!s.stp && !s.go && s.age >= p.stop[0]) { s.stp = 1; s.homing = 0; s.dx = s.vx / sp; s.dy = s.vy / sp; s.dz = s.vz / sp; }
        if (s.stp) { const k = 0.3; s.vx = s.dx * k; s.vy = s.dy * k; s.vz = s.dz * k; }
        if (s.stp && s.age >= p.stop[1] + s.lag) { if (!p.stop[2]) { s.dead = true; return; } s.stp = 0; s.go = 1; aim(p.stop[2]); if (p.stop[4]) return this.splitArm(s, p.stop[4], p.stop[5], 'h', p.stop[3], p.stop[2]); s.homing = p.stop[3] * s.hm; s.homeDelay = 0; s.life = Math.max(s.life, 1.6); return; }
      }
      if (p.split && !s.kid && s.age >= p.split[0]) return this.splitArm(s, p.split[1], p.split[2], p.split[3], p.split[4] === undefined ? p.hom : p.split[4], p.split[5] || p.sp);
      const mul = q => { s.vx *= q; s.vy *= q; s.vz *= q; };
      if (p.acc && sp < 70) mul((sp + p.acc * dt) / sp);
      if (p.slow && sp > 1.2) mul(Math.exp(-p.slow * dt));
      if (p.grow) s.r = Math.min(1.8, s.r + p.grow * dt);
      if (p.hold && s.life < p.hold && !s.held) { s.held = 1; mul(0.02); }
      if (s.grav && s.vy < 0 && s.y < 0.3) s.life = 0;
    };
    P.splitArm = function (s, n, w, ax, hom, sp) {
      s.dead = true; const a = Math.atan2(s.vx, s.vz), b = Math.atan2(s.vy, Math.hypot(s.vx, s.vz));
      for (let i = 0; i < n; i++) { const q = (i / (n - 1) - (ax === 'v' ? 0.12 : 0.5)) * 2 * w, A = a + (ax === 'h' ? q : 0), B = b + (ax === 'v' ? q : 0); this.shots.push(Object.assign({}, s, { id: this.nid++, dead: false, kid: 1, go: 1, stp: 0, off: null, age: 0.06, p: Object.assign({}, s.p, { stop: null, split: null }), vx: Math.sin(A) * Math.cos(B) * sp, vy: Math.sin(B) * sp, vz: Math.cos(A) * Math.cos(B) * sp, homing: hom * s.hm, homeDelay: 0.2, life: s.w.rng ? Math.max(0.12, (s.w.rng - s.trav) / sp) : 1.5 })); }
    };
    P.armHit = function (s, e) {
      const p = s.p; let d = s.dmg, po = s.poise, hs = p.hs || 0; const far = Math.min(1, s.trav / (s.w.rng || 24));
      if (p.dr) d *= p.dr[0] + (p.dr[1] - p.dr[0]) * far;
      if (p.tip && far > p.tip) { d *= 0.35; po *= 0.3; }
      if (p.far && far < p.far) hs = 0;
      const me = this.robots[s.owner], was = e.state === 'down';
      if (!this.damage(e, d, po, s.owner, true) || this.over) return;
      if (e.state !== 'down' && hs && !(e.hsImm > 0)) { const q = Math.min(1, hs / 60) * (e.p.body.trait === 'guard' ? 0.6 : 1); if (hs >= 45) e.stunT = Math.max(e.stunT, q * 0.7); else e.hitstun = Math.max(e.hitstun, q * 0.6); e.hsImm = q + 0.55; }
      if (p.kb) this.knock(e, p.kb, me.x, me.z, me, was);
    };
    /* 吹き飛ぶ方向 */
    P.knock = function (e, kb, x, z, me, was) {
      let dx = e.x - x, dz = e.z - z, d = Math.hypot(dx, dz); if (d < 0.3) { dx = e.x - me.x; dz = e.z - me.z; d = Math.hypot(dx, dz) || 1; } dx /= d; dz /= d;
      const tx = me.x - e.x, tz = me.z - e.z, tl = Math.hypot(tx, tz) || 1, set = (h, v, px, pz) => { e.vx = (px === undefined ? dx : px) * h; e.vz = (pz === undefined ? dz : pz) * h; e.vy = v; if (v > 0) e.onGround = false; };
      if (e.state !== 'down') { if (kb === 'pull' && tl > 2.2) { e.vx = tx / tl * 13; e.vz = tz / tl * 13; e.hitstun = Math.max(e.hitstun, 0.1); } return; }
      if (was) { if (e.onGround) return; }
      if (kb === 'up') set(1.5, 17); else if (kb === 'far') set(23, 8); else if (kb === 'side') set(16, 7); else if (kb === 'diag') set(9, 13); else if (kb === 'pull') set(Math.min(15, tl * 1.6), 8, tx / tl, tz / tl); else if (kb === 'slowside') set(9, 6); else if (kb === 'slowup') set(2, 11); else if (kb === 'slam') set(3, -24);
    };

    /* ---------- ボム ---------- */
    P.throwArm = function (r, w, t) {
      const gnd = r.onGround, k = gnd ? 1 : w.A ? Math.min(0.999, w.dmg ? w.A.dmg / w.dmg : 1) : 0.78, sp = !gnd && w.spA ? w.spA : w.sp, sx = r.x + Math.cos(r.face) * 0.6, sy = r.y + 1.5, sz = r.z - Math.sin(r.face) * 0.6, lim = this.arena.half - 0.6, base = { bomb: w, btype: 'arm', color: w.color, k };
      const dx = t.x - r.x, dz = t.z - r.z, d = Math.hypot(dx, dz) || 1, fx = dx / d, fz = dz / d;
      const put = (x, z, y) => ({ x: clamp(x, -lim, lim), z: clamp(z, -lim, lim), y });
      const lob = (x, z, o) => { const q = put(x, z), fl = !gnd && w.flA ? w.flA : w.fl, y = this.floorAt(q.x, q.z, 99) + 0.3; this.throwBomb(r.idx, sx, sy, sz, q.x, y, q.z, fl, Object.assign({}, base, o)); if (w.gr) { const s = this.shots[this.shots.length - 1]; s.grav = w.gr; s.vy = (y - sy + 0.5 * w.gr * fl * fl) / fl; } };
      if (w.tr === 'line') { const dy = t.y + 0.9 - sy, l = Math.hypot(dx, dy, dz) || 1; this.shots.push(Object.assign({ id: this.nid++, owner: r.idx, kind: 'bomb', x: sx, y: sy, z: sz, vx: dx / l * sp, vy: dy / l * sp, vz: dz / l * sp, life: sp < 20 ? 2.6 : 1.4, age: 0, r: 0.45, homing: sp < 20 ? 0.8 : 0.4, dmg: 0, poise: 0 }, base)); }
      else if (w.tr === 'side') (w.side ? [w.side] : [-1, 1]).forEach(sd => { const s = sd * (gnd ? 1 : -1), q = put(t.x, t.z), y = this.floorAt(q.x, q.z, 99) + 0.4, o = Math.min(8, 3 + d * 0.4); this.shots.push(Object.assign({ id: this.nid++, owner: r.idx, kind: 'bomb', x: sx, y: sy, z: sz, vx: 0, vy: 0, vz: 0, life: w.fl + 0.05, age: 0, r: 0.45, homing: 0, dmg: 0, poise: 0, path: { T: w.fl, a: [sx, sy, sz], b: [(sx + q.x) / 2 + fz * s * o * 1.6, 3.4, (sz + q.z) / 2 - fx * s * o * 1.6], c: [q.x, y, q.z] } }, base)); });
      else if (w.tr === 'gemini') [-1, 1].forEach(s => (gnd ? lob(t.x + fz * s * 3, t.z - fx * s * 3) : lob(t.x + fx * s * 3, t.z + fz * s * 3)));
      else if (w.tr === 'twin') [-1, 1].forEach(s => lob(t.x + fz * s * 2.6, t.z - fx * s * 2.6));
      else if (w.tr === 'delta') [0, 1, 2].forEach(i => { const a = Math.atan2(fx, fz) + i * 2.094; lob(t.x + Math.sin(a) * 2.9, t.z + Math.cos(a) * 2.9); });
      else if (w.tr === 'up') this.blast(r.idx, r.x, r.y + 0.6, r.z, w, k, { self: false, h: 7.5, r: 2.8 });
      else if (w.tr === 'self') { this.emit({ t: 'boom', x: r.x, y: r.y + 0.3, z: r.z, radius: 1.8, color: w.color }); r.vy = 23; r.onGround = false; r.cut = false; r.landT = 0; r.moveSlowT = 0; this.refill(r); }
      else lob(t.x, t.z);
    };
    P.blast = function (owner, x, y, z, w, k, o) {
      const f = FX[w.fx], g = k < 1 && w.A ? w.A : w, T = g.fd || w.fd || f.d * (w.long || 1), q = Object.assign({ id: this.nid++, kind: 'blast', owner, x, y: Math.max(0, y - 1), z, radius: g.fr || w.fr || f.r, h: g.h || f.h, t: T, T, delay: 0, dmg: w.dmg * k, po: g !== w ? g.poise : w.poise * (k < 1 ? 0.7 : 1), kb: f.kb, st: w.st || f.st, down: f.down, self: true, color: w.color, hit: [0, 0], wave: 0 }, o);
      if (f.wave) { const me = this.robots[owner], a = o && o.dir !== undefined ? o.dir : Math.atan2(x - me.x, z - me.z); q.wave = 1; q.vx = Math.sin(a) * f.wave; q.vz = Math.cos(a) * f.wave; q.y = 0; }
      if (q.delay <= 0) this.boomAt(q); this.zones.push(q); return q;
    };
    P.boomAt = function (q) {
      this.emit({ t: 'boom', x: q.x, y: q.y + 1, z: q.z, radius: Math.min(3.6, q.radius), color: q.color, col: q.h > 5 });
      for (const b of this.arena.obstacles) if (Math.hypot(Math.max(0, Math.abs(q.x - b.x) - b.w / 2), Math.max(0, Math.abs(q.z - b.z) - b.d / 2)) < q.radius * 0.8) this.hitBox(b, q.dmg * 1.3);
    };
    P.stepBlast = function (z, dt) {
      if (z.delay > 0) { z.delay -= dt; if (z.delay <= 0) this.boomAt(z); return true; }
      z.t -= dt; const lim = this.arena.half;
      if (z.wave) { z.x += z.vx * dt; z.z += z.vz * dt; if (Math.abs(z.x) > lim || Math.abs(z.z) > lim) return false; }
      for (const e of this.robots) {
        const own = e.idx === z.owner; if (e.out || (!own && e.idx % 2 === z.owner % 2)) continue; if (own && (!z.self || z.T - z.t < 0.02)) continue;
        if (z.hit[e.idx] > 0) z.hit[e.idx] -= z.wave ? dt : 0;
        if (z.hit[e.idx] > 0 || Math.hypot(e.x - z.x, e.z - z.z) > z.radius + 0.45 || e.y > z.y + z.h || e.y + 2.2 < z.y - 0.6) continue;
        if (this.invincible(e)) continue;
        z.hit[e.idx] = z.wave ? 0.16 : 9; const was = e.state === 'down', me = this.robots[z.owner];
        if (z.dmg > 0 && this.damage(e, z.dmg * (own ? 0.5 : 1), z.down && !own ? 999 : z.po * (own ? 0.5 : z.wave ? 0.5 : 1), z.owner) && !this.over) {
          if (z.st && !own && e.state !== 'down' && !(e.hsImm > 0)) { e.stunT = z.st; e.hsImm = z.st + 0.6; }
          if (z.kb) this.knock(e, z.kb, z.x, z.z, me, was);
        }
        if (this.over) return true;
      }
      for (const e of this.foes(z.owner)) { const d = e.decoy; if (d && Math.hypot(d.x - z.x, d.z - z.z) < z.radius) d.hp -= z.dmg * dt * 6; }
      return z.t > 0;
    };
    P.burstArm = function (s) {
      const w = s.w && s.kind === 'pod' ? s.w : s.bomb, y = Math.max(0.2, s.y), k = s.k || 1, o = {};
      if (w.fuse) o.delay = w.fuse; if (s.kind === 'pod') { o.dir = Math.atan2(s.vx || s.dx, s.vz || s.dz); o.self = false; }
      this.blast(s.owner, s.x, y, s.z, w, k, o); if (w.tri && s.mode === 'run') [-0.75, 0.75].forEach(q => this.blast(s.owner, s.x, y, s.z, w, k, Object.assign({}, o, { dir: o.dir + q })));
      if (w.twice) { const me = this.robots[s.owner], a = Math.atan2(s.x - me.x, s.z - me.z) + 1.57 * (this.rand() < 0.5 ? 1 : -1); this.blast(s.owner, s.x + Math.sin(a) * 3.4, y, s.z + Math.cos(a) * 3.4, w, k, { delay: w.twice }); }
    };

    /* ---------- ポッド ---------- */
    P.firePod = function (r, b, inp) {
      const live = this.shots.filter(s => s.kind === 'pod' && s.owner === r.idx).length;
      if (live + b.per > b.max) { r.cdBack = 0.12; return false; }
      let x = (inp && inp.x) || 0, z = (inp && inp.z) || 0, l = Math.hypot(x, z); if (l < 0.25 || r.c) { x = Math.sin(r.face); z = Math.cos(r.face); l = 1; } x /= l; z /= l;
      if (b.mode === 'rear') { x = -x; z = -z; }
      for (let i = 0; i < b.per; i++) {
        const u = i - (b.per - 1) / 2; let dx = x, dz = z, ox = 0, oz = 0, w = b.open ? u * 2 * b.open : b.mode === 'bounce' ? u * 0.75 : 0; r.podN = (r.podN || 0) + 1;
        if (b.mode === 'side') w = b.tri ? [3.14, 1.57, -1.57][r.podN % 3] : r.podN % 2 ? 1.57 : -1.57; if (b.mode === 'now') w = ((r.podN % 3) - 1) * 0.6;
        dx = x * Math.cos(w) + z * Math.sin(w); dz = z * Math.cos(w) - x * Math.sin(w);
        if (b.mode === 'line' || b.mode === 'up') { ox = z * u * 3.4; oz = -x * u * 3.4; }
        const s = { id: this.nid++, owner: r.idx, kind: 'pod', w: b, mode: b.mode, x: r.x, y: r.y + 2, z: r.z, dx, dz, vx: dx * b.sp, vy: 3, vz: dz * b.sp, homing: 0, dmg: b.dmg, poise: b.poise, life: b.life, age: 0, r: 0.42, boom: b.fr, bounces: b.mode === 'bounce' ? 9 : b.mode === 'seek' || b.mode === 'roach' ? 3 : 0, color: b.color, ox, oz, st: 0 };
        if (b.mode === 'lob' || b.mode === 'throw') { const t = this.targetOf(r), d = b.mode === 'throw' ? clamp(Math.hypot(t.x - r.x, t.z - r.z), 9, 24) : 10, T = b.mode === 'throw' ? 1.25 : 0.85; s.grav = 34; s.vx = dx * d / T; s.vz = dz * d / T; s.vy = (17 * T * T - r.y - 1.6) / T; s.over = 1; }
        this.shots.push(s);
      }
      return true;
    };
    P.steerArm = function (s, dt) {
      const w = s.w, t = this.targetOf(this.robots[s.owner]), dx = t.x - s.x, dy = t.y + 1.1 - s.y, dz = t.z - s.z, d = Math.hypot(dx, dz) || 1, D = Math.hypot(d, dy), ex = dx / d, ez = dz / d, m = s.mode;
      const go = (x, y, z, k) => { const q = Math.min(1, dt * (k || 4)); s.vx += (x - s.vx) * q; s.vy += (y - s.vy) * Math.min(1, dt * 9); s.vz += (z - s.vz) * q; }, low = (0.65 - s.y) * 6, pop = () => { s.life = 0; };
      const touch = !this.invincible(this.foe(s.owner)) && d < 1.7 && Math.abs(dy) < 2.2;
      if (s.grav) return;
      if (m === 'run') { if (w.hom) go((s.dx * 0.55 + ex * 0.45) * w.hot, low, (s.dz * 0.55 + ez * 0.45) * w.hot, 2); else go(s.dx * w.sp, low, s.dz * w.sp); if (touch) pop(); }
      else if (m === 'seek') { const hot = s.age > 0.6; go(hot ? ex * 8 : s.dx * w.sp, low, hot ? ez * 8 : s.dz * w.sp, 3); if (touch) pop(); }
      else if (m === 'roach') { const hot = d < 7 || s.st; if (d < 7) s.st = 1; go((s.age > 0.4 ? ex : s.dx) * (hot ? w.hot : w.sp), low, (s.age > 0.4 ? ez : s.dz) * (hot ? w.hot : w.sp), hot ? 5 : 3); if (touch) pop(); }
      else if (m === 'set' || m === 'pounce') {
        if (!s.st && s.age > 0.6 && d < w.see) { s.st = 1; s.life = Math.min(s.life, 1.3); if (m === 'pounce') { s.vy = 13; s.t1 = s.age; } }
        if (!s.st) go(s.age < 0.3 ? s.dx * 8 : 0, low, s.age < 0.3 ? s.dz * 8 : 0, 8); else if (m === 'pounce') { s.vx = ex * Math.min(w.hot, d * 5); s.vz = ez * Math.min(w.hot, d * 5); s.vy = 13 - (s.age - s.t1) * 32; if (s.y < 0.7 && s.age - s.t1 > 0.3) pop(); if (d < 1.8 && Math.abs(dy) < 2.6) pop(); } else { go(ex * w.hot, low, ez * w.hot, 7); if (touch) pop(); }
      } else if (m === 'hang') { if (!s.st && s.age > 0.7 && d < w.see) { s.st = 1; s.life = Math.min(s.life, 1.4); } if (!s.st) go(s.age < 0.35 ? s.dx * 7 : 0, (5 - s.y) * 4, s.age < 0.35 ? s.dz * 7 : 0, 8); else { const l = D || 1; go(dx / l * w.hot, dy / l * w.hot, dz / l * w.hot, 8); if (D < 1.9) pop(); } }
      else if (m === 'feint') { if (!s.st && d < 3.4) { s.st = 1; s.life = 0.32; } go(s.st ? 0 : ex * w.sp, low, s.st ? 0 : ez * w.sp, s.st ? 14 : 6); }
      else if (m === 'float') { if (d < 3.4) s.st = 1; const a = s.age * 3 + s.id; go(s.st ? (dx + Math.sin(a) * 1.8) * 4 : ex * w.sp, (5.4 - s.y) * 4, s.st ? (dz + Math.cos(a) * 1.8) * 4 : ez * w.sp, 5); if (d < 2.6 && t.y > 1.6) pop(); }
      else if (m === 'hop') { if (!s.st && d < 3) { s.st = 1; s.life = 0.32; s.vy = 15; } if (s.st) { s.vx = dx * 3; s.vz = dz * 3; } else go(ex * w.sp, low, ez * w.sp, 5); }
      else if (m === 'dive') { if (s.age > 0.5 && d < 2.2) s.st = 1; if (s.st) { s.vx = dx * 2.4; s.vz = dz * 2.4; s.vy = -w.hot; } else go(ex * Math.min(w.sp, d * 4), (7 - s.y) * 4, ez * Math.min(w.sp, d * 4), 4); if (D < 1.8) pop(); }
      else if (m === 'now' || m === 'bounce') { if (m === 'now') go(s.dx * w.sp, low, s.dz * w.sp); else { s.vy = low; } if (touch) pop(); }
      else if (m === 'line') { const k = Math.min(1, s.age * 5); s.vx = s.dx * w.sp + (k < 1 ? s.ox * 5 : 0); s.vz = s.dz * w.sp + (k < 1 ? s.oz * 5 : 0); s.vy = low; }
      else if (m === 'up') { s.vx = s.ox * 2.6; s.vz = s.oz * 2.6; s.vy = w.sp; if (D < 2) pop(); }
      else if (m === 'rear') { go((s.dx + (s.age > 0.6 ? ex : 0) * 1.1) * w.sp, low, (s.dz + (s.age > 0.6 ? ez : 0) * 1.1) * w.sp, 4); if (touch) pop(); }
      else if (m === 'side') { if (!s.st && s.age > 0.36) { s.st = 1; s.vx = ex * w.hot; s.vz = ez * w.hot; } if (s.st) go(ex * w.hot, low, ez * w.hot, 1.6); else { s.vx = s.dx * w.sp; s.vz = s.dz * w.sp; s.vy = low; } if (touch) pop(); }
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
