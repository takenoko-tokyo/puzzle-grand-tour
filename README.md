# PUZZLE GRAND TOUR

家族で競う8種目・800点満点のGRAND TOUR ORIGINAL。単種目とカスタムではSUDOKU BLOCKも楽しめます。詳細はアプリ内のルールをご覧ください。

ローカル起動：`node server.mjs`（Windowsは「起動.vbs」）。開発検証：`node --test`。配布生成：`node build.mjs`（output/site）。

GitHub PagesではSettings → Pages → SourceをGitHub Actionsに設定します。デプロイ対象はoutput/siteのみです。

プレイ記録はブラウザに保存。端末移行前にプレイヤー管理画面でバックアップしてください。

正式利用開始時に旧開発記録をバックアップして、新しい成績領域へ一度だけ移行します。設定の「初期化前の記録バックアップを保存」から旧記録をJSONへ書き出せます。同期は既存の専用Firebaseを使用します。
