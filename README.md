# nowcast

気象庁の公開APIを利用した天気可視化Webアプリケーション（GitHub Pagesで公開している静的HTML）

## 公開URL

| ページ | URL |
|--------|-----|
| ナウキャスト＋ひまわり（メイン） | https://michan06.github.io/nowcast/index_nowcast_rep.html |
| アメダスデータ表示 | https://michan06.github.io/nowcast/amedas.html |
| ひまわり全天トゥルーカラー | https://michan06.github.io/nowcast/index_himawari_truecolor.html |
| CO2 ログビューア | https://michan06.github.io/nowcast/index_unitco2.html |

## 機能

### index_nowcast_rep.html（メイン）
- 気象庁ナウキャスト（雨雲レーダー）とひまわり衛星画像をLeaflet地図上に重ねて表示
- ナウキャストの弱い雨（白）をCanvas処理で薄い水色に変換し、衛星画像の雲と区別しやすく表示
- トゥルーカラー/赤外画像の切替（5時〜18時はトゥルーカラー、それ以外は赤外に自動切替）
- ひまわり非表示時は背景を衛星写真に切替
- 過去データの連続再生（1x/2x/4x速度切替）
- 現在位置表示
- 自動更新（ナウキャスト5分、ひまわり2.5分、現在位置5分）と🔄ボタンでの手動更新
- 半透明ダークテーマUI

### amedas.html
- 選んだ地点のアメダス最新データ（気温、最高/最低気温、湿度、風向・風速、降水量、日照時間、積雪深、気圧）を表で表示
- 5分ごとに自動更新
- 地点の行をタップすると過去24時間のグラフを表示（気温、湿度、風速、風向、降水量、日照、積雪、気圧）
  - グラフ上をなぞるとその時刻の値を表示。日付の変わり目は横軸に日付を表示
  - グラフを開いたままでも、新しいデータを取得したらグラフも更新
- 「地点を選ぶ」から全国のアメダス地点を検索して追加・削除・並べ替え（選んだ地点はブラウザに保存）

### index_himawari_truecolor.html
- ひまわり衛星の全天トゥルーカラー再現画像のスライドショー表示

### index_nowcast.html
- index_nowcast_rep.html の元になった旧版（Leaflet 1.7.1）

### index_unitco2.html
- M5AtomS3 + Unit CO2 で測ってGitHubのリポジトリに記録したCO2濃度・気温・湿度をグラフ表示
- 表示期間の切替（1時間〜30日）、5分ごとの自動更新、CSV保存
- 接続設定（リポジトリ名と読み取り専用トークン）はブラウザの中だけに保存

### index_top.html
- 各種天気サービスや自宅のセンサー表示ページへのリンクを並べたダッシュボード

## 技術スタック

- 純粋なHTML/JavaScript（ビルド不要）
- Leaflet.js 2.0.0-alpha.1（ESMモジュール、index_nowcast_rep.html）/ 1.7.1（index_nowcast.html）
- moment.js 2.29.1
- Chart.js 4.4.1（index_unitco2.html）
- Bootstrap 5.0.2（index_top.html）
- 国土地理院タイル
- 気象庁API（ナウキャスト、ひまわり、アメダス）

## 補足事項

- 気象庁のナウキャストタイルは偶数ズームレベル（4, 6, 8, 10）のみ提供されています
- 奇数ズームレベル（5, 7, 9）では、1つ下の偶数レベルのタイルを拡大表示しています
- 気象庁APIは公式ドキュメントが限られており、仕様変更で動かなくなる可能性があります

## ライセンス

気象庁のデータは[気象庁ホームページについて](https://www.jma.go.jp/jma/kishou/info/coment.html)に基づき利用しています。
