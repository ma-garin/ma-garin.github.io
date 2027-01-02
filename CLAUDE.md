# このリポジトリで作業するときの決まり

## ゲームを公開し直す前に、必ず実行する

```
node tools/guard.mjs        # 各ゲームの index.html に、下の部品を書きこむ
node yoribi3d/src/build.mjs # ヨリビ3Dを直したとき
node yoribi-colosseum/build.mjs # ヨリビコロシアムを直したとき。このあと guard.mjs も実行する
node panel-puzzle/build.mjs # パネルパズルを直したとき、または guard.mjs が書きこんだとき
node puzzle-box/build.mjs   # つぼみパズル・いろガラスを直したとき（元は puzzle-box/src の1つ）、または guard.mjs が書きこんだとき
node tools/guard.mjs check  # 全部に入っていれば 0 で終わる
```

別の場所で作った index.html で上書きすると、部品が消えて次の不具合がもどる。

| 部品 | 防いでいること |
|---|---|
| `tools/back-guard.js` | スマホの「戻る」（端からのスワイプ）で、ゲームが終わる |
| `tools/bake-guard.js` | 形を作る裏の処理が止まったとき、戦闘の前で暗いまま動かなくなる（くじら・ヨリビ） |
| `tools/save-guard.js` | 記録がこわれたり、保存に失敗したりしても、知らせが出ない |
| `tools/draw-guard.js` | スマホが描画を取り上げたとき、固まった画面のまま何も出ない |
| `tools/offline-guard.js` | 通信がないと、ハコニワギアを始められない |

部品を直すときは `tools/` の中を直し、`guard.mjs` をもう一度実行する。
新しいゲームを足すときは、`tools/guard.mjs` の一覧（`G`）に1行足す。

## index.html に直接入れた直し

次の直しは、できあがった `index.html` に直接入れた。別の場所で作り直すときは、元の側にも入れる。

| ゲーム | 直し |
|---|---|
| 灯守と夜のくじら | 図鑑の「敵」で `T.TOMO` が見つからず、絵と説明が出ない → `TOMO` |
| ヨリビ | 横向きのスマホで、メニューの「とじる」が画面の外に出る → `@media(max-height:430px)` で2列 |
| ヨリビ | 勝負で倒したあと「いれかえる」を選ぶと、「倒れた」と同じ質問がくり返され、経験値も重ねて入る → `swap` に `quiet` を足し、`next` で次の相手が出てから効果と勝ち負けを調べる（`yoribi3d/src/game.js` の `swap`・`next` と同じ形） |

## ヨリビ3Dの元

- `yoribi3d/src/` が元。2027-01-03 に統合版（ヨリビ151種・ヨハクA案・改修01〜11）へ入れ替えた。`field3.js` と `shaders3.js` は、このとき `game.js` の中にまとめた
- ヨリビの形は、画面側（`game.js`）と裏の処理（`worker.js`）の両方に同じものがある。片方だけ直すと、戦闘と連れ歩きで前の姿が出る
- `pics.webp` は統合版の絵。`pics.py` は前の絵の描き方なので、実行すると統合版の絵が消える

## ヨリビコロシアムの元

- `yoribi-colosseum/src/` と `build.mjs` が元。`yoribi3d/src/` を読み、2対2に要る所だけを差しかえて組み立てる。ヨリビ3Dの側は書きかえない
- ヨリビ3Dを直しても、組み立て直すまでコロシアムには入らない。差しこみ口が合わなくなると、`build.mjs` が場所を示して止まる
- 立ち位置は 0・1 が自分、2・3 が相手。「向かい」は `this.op(s)` で求める

## ゲーム一覧の場所

一覧は `games/index.html`（https://ma-garin.github.io/games/）。`himori/index.html` は、そこへ移すだけのページで、一覧を書き戻さない。

- カードを足す・直すとき：`games/index.html`、`games/sw.js` のファイル一覧を直し、`games/index.html` の `V`・`T` と `games/ver.json`、`games/sw.js` の版をそろえて変える
- カードの絵とアイコンは、いまも `himori/` に置いてある
- ゲームから一覧へ戻るリンクは `../himori/` のままでよい（自動で `games/` に移る）
- 一覧の「更新を確認」は、各ゲームの `ver.json`・`ver.js`（対戦アクションは `sw.js` の `C`）を見て、新しい版を知らせる。ゲームを足すときは、`games/index.html` の `K` の `games` に1行足す
