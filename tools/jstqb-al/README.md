# JSTQB・ISTQB 学習アプリの教材と道具（一式）
`/home/claude/work` に展開し、リポジトリは `/home/claude/ma-garin.github.io` に置く（道具はこの場所で動く）。

| 場所 | 中身 |
|---|---|
| `c/<試験>/*.json` | 教材の元（1つの学習目的＝1件）。`meta.json` は章と用語のまとまり |
| `old.json` `old_terms.json` `old_web.json` `c/mv_*.json` `c/ex_*.json` | ALTA・ALTM の教材の元 |
| `SPECX.md` `SPECR.md` `SPECB.md` | 教材の形／校閲のやり方／答えを伏せて解き直す検査のやり方 |
| `chkx.py` `trunc.py` `copyck.py` | 教材の検査（形、図の中で切れた語、原文に近い文） |
| `buildx.py` `mkfont.py` `new/cards2.mjs` `new/css.sh` `pub.py` | 公開用のファイル作り |
| `new/figck.mjs` `new/flow2.mjs` `new/shots.mjs` | 図のはみ出し、通しの操作、画面の写真 |
| `vo/` | 声の台本作り（`jobs.py`）、合成（`mk.py` `tts.py`）、読みの確認（`kana.py`）、読みの辞書（`yomi.json`） |
| `au/<試験>/*.json` | 声の長さと、字幕の時刻。音そのものは `jstqb-al/a/` から `au/<試験>/` に写す |

要る物：Python 3、Node、Playwright、fonttools、brotli、ffmpeg、VOICEVOX Engine 0.27.0、npm の `@expo-google-fonts/zen-kaku-gothic-new` と `@expo-google-fonts/inter`（`fontsrc/` に入れる）。
シラバスの本文は入れていない（ISTQB・JSTQB の公式サイトから取る）。
