# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

気象庁の公開APIを利用した天気可視化Webアプリケーション。GitHub Pagesでホストされる静的HTMLファイル群で構成される。

ファイル別の注意点は `.claude/rules/` にあり、そのファイルを触るときだけ読み込まれる（`index_nowcast_rep.html` → `nowcast-rep.md`、`amedas.html` → `amedas.md`、`osaka_taiki.html` → `osaka-taiki.md`）。

## ファイル構成

| ファイル | 用途 |
|---------|------|
| `index_top.html` | ダッシュボード。各種天気サービスへのリンクボタンとiframeを配置 |
| `index_nowcast.html` | 気象庁ナウキャスト（雨雲レーダー）＋ひまわり赤外画像をLeaflet地図上に重畳表示 |
| `index_nowcast_rep.html` | index_nowcastの改良版。トゥルーカラー画像対応、昼夜自動切替、再生速度切替（1x/2x/4x）機能付き |
| `index_himawari_truecolor.html` | ひまわり衛星の全天トゥルーカラー再現画像のスライドショー表示 |
| `amedas.html` | アメダス最新データの表＋地点ごとの過去24時間グラフ（SVGを自前で描画）。地点の検索・追加・並べ替え機能付き |
| `osaka_taiki.html` | 大阪府の大気測定局（約95局）の気温・湿度・風・PM2.5・Ox など全項目の表＋過去24時間グラフ。GitHub Actions が毎時 `osaka-data` ブランチに置くJSONを読む |
| `index_unitco2.html` | M5AtomS3 + Unit CO2 がGitHubリポジトリに記録したCSVをGitHub API経由で読み、Chart.js 4.4.1でグラフ表示 |
| `index_jma_forecast.html` | 気象庁 MSM/GSM 予報ビューア。プライベートリポジトリ `weather-forecast-jma` の `latest-forecast` ブランチ（Raspberry Pi が1日2回上書き）を、読み取り専用トークンで GitHub API 経由で読む。**元ファイルは `weather-forecast-jma` の `output/index.html`** なので、直すときはそちらを直してからここへコピーする |

## 開発・デプロイ

ビルド不要。HTMLファイルを直接編集し、GitHubにpushするとGitHub Pagesで公開される。

公開URL: `https://michan06.github.io/nowcast/`

## 注意事項

- 気象庁APIは公式ドキュメントが限定的。URLパターンはブラウザの開発者ツールで確認したもの
- APIの仕様変更により動作しなくなる可能性あり
- ナウキャストタイルは偶数ズームレベル（4, 6, 8, 10）のみ提供される
