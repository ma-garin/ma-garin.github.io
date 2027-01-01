/* 面・相手・お手本の内容 */
(function (root) {
  'use strict';
  // ステージクリア：6ラウンド×5面。3ラウンド目のあとに特別面、最後に最終面
  const STAGES = [];
  for (let r = 0; r < 6; r++) {
    for (let s = 0; s < 5; s++) STAGES.push({ name: `${r + 1}-${s + 1}`, mode: 'stage', theme: r, diff: r >> 1, speed: 1 + r * 5 + s, line: 3 + s + r });
    if (r === 2) STAGES.push({ name: '特別面', mode: 'boss', theme: 9, diff: 1, speed: 14, hp: 26 });
    if (r === 5) STAGES.push({ name: '最終面', mode: 'boss', theme: 11, diff: 2, speed: 22, hp: 60 });
  }
  // 勝ち抜き：難しさごとの人数と、相手の強さの始まりと終わり
  const LADDER = [{ name: 'やさしい', n: 9, from: -4, to: -1.2, diff: 0 }, { name: 'ふつう', n: 10, from: 0, to: 6.5, diff: 1 }, { name: 'むずかしい', n: 11, from: 4.5, to: 10, diff: 2 }, { name: '最強', n: 11, from: 8, to: 11, diff: 2 }];
  const rival = (d, i) => { const L = LADDER[d]; return { lv: L.from + (L.to - L.from) * i / (L.n - 1), speed: [1 + Math.round(i * .6), 7 + i, 21 + i][L.diff], theme: i === L.n - 1 ? 11 : i % 11, boss: i >= 8 }; };
  // お手本。to：枠の移動　swap：入れ替え　wait：待つコマ数　settle：動きが止まるまで待つ
  const LESSONS = [
    { title: '入れ替えて消す', rows: ['4.....', '324143', '001032'], steps: [{ say: '白い枠の中の2枚を、左右に入れ替えます。' }, { to: [0, 2] }, { wait: 40 }, { say: '同じ絵柄が横か縦に3枚並ぶと消えます。上のパネルは下へ落ちます。' }, { swap: 1 }, { settle: 1 }, { wait: 90 }], expect: { chain: 1, combo: 3 } },
    { title: 'まとめて消す', rows: ['.0....', '00.002'], steps: [{ say: '4枚以上を一度に消すと、せり上がりがしばらく止まります。対戦では相手への攻撃になります。' }, { to: [1, 1] }, { wait: 70 }, { say: '1枚を穴に落として、5枚まとめて消します。' }, { swap: 1 }, { settle: 1 }, { wait: 100 }], expect: { chain: 1, combo: 5 } },
    { title: '連鎖', rows: ['..1...', '.03...', '.40...', '430112', '243243'], steps: [{ say: '消えたあとに落ちたパネルがまたそろうと、連鎖です。' }, { to: [3, 1] }, { wait: 70 }, { say: '縦に3枚を消すと、上の1枚が落ちて横にそろいます。' }, { swap: 1 }, { settle: 1 }, { wait: 100 }], expect: { chain: 2, combo: 3 } },
    { title: 'アクティブ連鎖', rows: ['..1...', '.03...', '.40...', '430121', '243243'], steps: [{ say: '消えている間も、ほかのパネルを動かせます。先に準備していなくても連鎖を作れます。' }, { to: [3, 1] }, { wait: 90 }, { say: 'まず縦に3枚を消します。右下には、まだ2枚しか並んでいません。' }, { swap: 1 }, { wait: 10 }, { say: '落ちてくる前に、横へ1枚差し込みます。' }, { to: [1, 4] }, { swap: 1 }, { settle: 1 }, { wait: 110 }], expect: { chain: 2, combo: 3 } },
    { title: 'おじゃまパネル', rows: ['010012'], gar: [[1, 0, 6, 2]], steps: [{ say: '対戦では、同時消しや連鎖で相手におじゃまパネルを送ります。' }, { to: [0, 0] }, { wait: 90 }, { say: 'おじゃまに接したパネルを消すと、下の1段が普通のパネルに変わって落ちてきます。' }, { swap: 1 }, { wait: 1 }, { settle: 1 }, { wait: 120 }], expect: { chain: 1, combo: 3 } }
  ];
  root.Content = { STAGES, LADDER, rival, LESSONS };
  if (typeof module !== 'undefined') module.exports = root.Content;
})(typeof window !== 'undefined' ? window : globalThis);
