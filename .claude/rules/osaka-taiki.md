---
paths:
  - "osaka_taiki.html"
  - "scripts/fetch_osaka_taiki.mjs"
  - ".github/workflows/osaka-taiki.yml"
---

# osaka_taiki.html の注意点

## データの流れ
大阪府のサイトはCORSを許可していないので、ブラウザから直接は読めない。
`osaka-taiki.yml`（毎時20分）→ `fetch_osaka_taiki.mjs` → `osaka-data` ブランチの `osaka_taiki.json`（毎回上書き、履歴なし）→ ページが `raw.githubusercontent.com` から読む。

- 1項目でも取れなければワークフローを失敗させ、前のJSONを残す
- 公開リポジトリでは、60日間動きがないとGitHubが定期実行を止めることがある。止まるとページに「データが古い」と出る。Actions タブから再開する

## 大阪府のダウンロード（download01.php）
- POST。日付は `2026年12月28日` の形のUTF-8で送る。返ってくるCSVは Shift_JIS
- 項目コードは `format.txt` の番号とは別物（例: 気温は 0015）
- `8888`＝データ無し、`9999`＝機器のメンテナンス等。PM2.5・SPM はマイナスの値もありうる
- 風向は 1（北北東）〜16（北）、17＝静穏
- 局番号 0703「吹田市北千里」＝吹田市北消防署
- 市区町村はCSVに無いので、スクリプトの `CITIES` に持っている。新しい局が増えたら足す

## ページ
- グラフ・並べ替えなどは `amedas.html` から写したもの。共通の不具合は両方直す
- JSONの値はサイトの整数のまま。`ITEMS` の `div` で割って単位を合わせる
- 選んだ局は localStorage（キー `osaka_taiki.stations.v1`）に保存。隠した項目は `osaka_taiki.hidden.v1` に保存し、表とグラフの両方に効く
- 日最高・日最低気温はサイトに無いので、その日の1時間値から計算する（瞬間の最高・最低とは少しずれる）
