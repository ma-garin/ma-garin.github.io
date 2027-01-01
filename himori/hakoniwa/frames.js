/* ハコニワギア : ボディ14種と脚12種（機体の型ごとの性能差） */
(function (g) {
  'use strict';
  const HG = g.HG;
  /* spd=地上の速さ jmp=跳躍 airDash=空中ダッシュ回数 airJump=多段ジャンプ回数 dsp=ダッシュの速さ dt=長さ(秒) ang=向き(度, +で下) land=着地の隙
     ap=攻撃力 tk=体当たりの威力 mj=多段ジャンプの高さ(横は流れる) fall=落ち方 size=体の大きさ */
  const B = (id, name, kind, desc, atk, o, c1, c2) => Object.assign({ id, name, kind, desc, atk, hp: 1000, def: 1, poise: 100, spd: 1, jmp: 1, airDash: 0, airJump: 0, dsp: 28, dt: 0.2, ang: 0, land: 1, ap: 1, tk: 1, mj: 1, fall: 1, size: 1, c1, c2 }, o);
  HG.PARTS.body = [
    B('valk', 'ヴァルク', '万能型', '何でもこなす標準機。空中で素直に2回ダッシュできる。', 'strike', { airDash: 2, dsp: 30 }, 0x3b82f6, 0xf1f5f9),
    B('tsubame', 'ツバメ', '小型・跳躍型', '小さく素早い。空中で3回跳べるが、もろく倒れやすい。', 'rush', { spd: 1.22, acc: 1.5, def: 1.17, poise: 55, airJump: 3, mj: 0.9, land: 0.7, tk: 0.72, size: 0.86 }, 0x10b981, 0xfef3c7),
    B('goutetsu', 'ゴウテツ', '重量型', '硬くて倒れにくく、武器の威力も少し高い。足は遅く、空中ダッシュは長めの1回。', 'strike', { spd: 0.74, jmp: 0.94, def: 0.88, poise: 165, airDash: 1, dsp: 30, dt: 0.3, ap: 1.05, tk: 1.15, trait: 'guard' }, 0xd97706, 0x57534e),
    B('redline', 'レッドライン', '急降下型', '斜め下へ高速で飛び込む。着地の隙がごく小さい。', 'strike', { spd: 0.9, def: 0.95, airDash: 2, dsp: 41, dt: 0.2, ang: 20, land: 0.3, tk: 0.93 }, 0xdc2626, 0x1f2937),
    B('mirage', 'ミラージュ', '透明型', '空中ダッシュ3回。その間は姿が消え、ガンの弾がすり抜ける。跳躍は最も低い。', 'evade', { spd: 0.95, jmp: 0.82, airDash: 3, dsp: 28, tk: 0.86, trait: 'phase' }, 0x8b5cf6, 0xe9d5ff),
    B('sylph', 'シルフ', '高空型', '最も高く跳び、斜め下へ短く速いダッシュを4回。上下に揺さぶる。', 'rise', { spd: 0.88, def: 1.03, jmp: 1.3, airDash: 4, dsp: 25, dt: 0.15, ang: 9, tk: 1.05 }, 0xec4899, 0xfdf2f8),
    B('plume', 'プルーム', '空中型', '地上も空中も軽やか。空中で2回、大きく流れるように跳ぶ。', 'rise', { spd: 1.04, acc: 1.2, def: 1.08, poise: 82, airJump: 2, mj: 1.05, drift: 1.5, land: 0.4, ap: 0.96, tk: 0.86 }, 0x22c55e, 0xfae8ff),
    B('aegis', 'アイギス', '浮遊重装型', '硬くて重いのに、空中ではふわふわ漂う。跳ぶたび遠くまで流れる。', 'rise', { spd: 0.66, def: 0.86, poise: 135, airJump: 2, mj: 1.1, drift: 1.35, fall: 0.62, land: 0.8, trait: 'guard' }, 0xeab308, 0xf8fafc),
    B('rokuro', 'ロクロ', '滞空型', '上へ昇るダッシュを6回。高い所に居座って攻める。地上は最も遅い。', 'evade', { spd: 0.46, def: 1.12, poise: 82, jmp: 1.1, airDash: 6, dsp: 18, dt: 0.2, ang: -16, land: 0.35, tk: 1.05, size: 0.92 }, 0x0ea5e9, 0xfef9c3),
    B('fenrir', 'フェンリル', '獣型', '高く跳び、斜め下へ長いダッシュを1回。消えている間はガンが効かない。', 'rush', { spd: 0.86, def: 0.97, jmp: 1.18, airDash: 1, dsp: 36, dt: 0.36, ang: 14, land: 0.7, tk: 1.2, trait: 'phase' }, 0x64748b, 0xf97316),
    B('trick', 'トリック', '瞬発型', '短く鋭い空中ダッシュを3回。地上は鈍い。', 'dive', { spd: 0.8, airDash: 3, dsp: 42, dt: 0.1, land: 1.1, drift: 1.2 }, 0xf59e0b, 0x312e81),
    B('koma', 'コマ', '小型・上昇型', '地上は最速級で、当たりにくい小さな体。斜め上へ3回ダッシュ。とてももろい。', 'evade', { spd: 1.27, acc: 1.3, def: 1.15, poise: 62, airDash: 3, dsp: 23, dt: 0.18, ang: -14, land: 0.8, tk: 0.8, size: 0.84 }, 0xef4444, 0xfde68a),
    B('hayate', 'ハヤテ', '飛行型', '空中で1回だけ、長い距離を飛び続ける。倒れやすい。', 'rush', { spd: 0.95, poise: 74, jmp: 1.08, airDash: 1, dsp: 27, dt: 0.72, land: 0.9, tk: 0.9 }, 0x0891b2, 0xe0f2fe),
    B('argus', 'アルゴス', '観測型', '敵を見通す眼。弾の追尾が1.25倍。すべてが高い水準。', 'evade', { hp: 980, spd: 1.08, airDash: 2, airJump: 1, dsp: 32, poise: 105, land: 0.7, trait: 'eye' }, 0x334155, 0xf43f5e)
  ];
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
