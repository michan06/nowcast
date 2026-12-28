---
paths:
  - "index_nowcast_rep.html"
---

# index_nowcast_rep.html の注意点

## Leaflet 2.0移行メモ
- ESM importmapを使用してLeafletをインポート
- ファクトリメソッド廃止: `L.map()` → `new LeafletMap()`, `L.tileLayer()` → `new TileLayer()` 等
- `L.Control.extend({})` → `class extends Control {}` (ES6クラス構文)
- グローバル変数`L`は使用せず、必要なクラスを個別にインポート
- **重要**: Controlのposition設定は`super({ position: 'bottomleft' })`でコンストラクタに渡す（クラスフィールド`options = {}`では効かない）

## 画面復帰時
`visibilitychange` / `pageshow` で `map.invalidateSize()`。30秒以上離れていたら背景地図を `redraw()` し、ナウキャスト・ひまわりも取り直す

## 昼夜自動切替
5時〜18時はトゥルーカラー画像、それ以外は赤外画像に自動切替。
手動でモード切替した場合は自動切替が無効化され、昼夜が切り替わるか🔄ボタンを押すと再有効化。

## ナウキャスト色変換
標準の`TileLayer`を継承した`NowcastCanvasTileLayer`クラスでタイルを描画。
`createTile()`をオーバーライドし、Canvas APIでピクセルを1つずつ走査して色変換を行う。
- 白に近いピクセル（R>220, G>220, B>220, A>10）→ 薄い水色 RGB(200, 240, 248) に変換
- それ以外（水色・黄・橙・赤・紫）はそのまま維持（強い雨の色は変えない）
- 気象庁タイルがCORS非対応の場合は`getImageData()`が失敗するためtry/catchで握りつぶし、変換なしで表示
- ひまわりTrueColor画像（雲が白）との重ね表示で、弱い雨を視覚的に区別しやすくするための機能

## 奇数ズームレベル対応
気象庁のナウキャストタイルは偶数ズームレベル（4, 6, 8, 10）のみ提供。
奇数ズームレベル（5, 7, 9）では`maxNativeZoom`を動的に変更し、1つ下の偶数レベルのタイルを拡大表示。
- `zoomstart`: ズーム開始レベルを記録
- `zoom`: ズームイン時は即座に`maxNativeZoom`を更新（高解像度タイル取得のため）
- `zoomend`: 最終的な`maxNativeZoom`を確定
