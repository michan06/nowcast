---
paths:
  - "amedas.html"
---

# amedas.html の注意点

## アメダスAPI
- **最新観測時刻**: `https://www.jma.go.jp/bosai/amedas/data/latest_time.txt`（例: `2026-12-08T11:00:00+09:00`）
- **地点データ**: `https://www.jma.go.jp/bosai/amedas/data/point/{地点番号}/{YYYYMMDD}_{HH}.json`
  - HHは日本時間の3時間区切り（00, 03, …, 21）。`_09` には 09:00〜11:50 の10分ごとのデータが入る
  - キーは `YYYYMMDDHHmmss`（日本時間）、値は `[値, 品質フラグ]`。品質フラグが null の項目はその地点で観測していない
  - 注意: `maxTempTime` / `minTempTime` / `gustTime` の時刻はUTC
- **地点一覧**: `https://www.jma.go.jp/bosai/amedas/const/amedastable.json`

## 表示の仕組み
- 時刻は日本時間のまま扱う。`Date.UTC()` に日本時間を入れて「UTCとみなす」ことで、端末のタイムゾーンに左右されないようにしている（表示も `getUTCHours()` 等で取り出す）
- 表: `latest_time.txt` の時刻から3時間ファイルを決めて各地点の最新値を取得（ファイルがまだなければ1つ前のファイル）。5分ごとに自動更新
- グラフ: 3時間ファイルを9個まとめて、最新から24時間分を表示。カーソル時刻は日付付き、横軸の0時には日付を表示。開いた直後やマウスが外れたときは最新データを選んだ状態（縦線と丸印）にする
- グラフのデータは地点ごとに覚えておき、最新観測時刻が変わるか5分たったら取り直す
- 表を更新したとき、グラフを開いていればグラフも描き直す（データが変わっていなければ描き直さない）
- 選んだ地点は localStorage（キー `amedas.stations.v1`）に保存
