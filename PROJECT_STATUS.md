# PUZZLE GRAND TOUR 現在の開発状況

## 現在の基準

|項目|状況・根拠|
|---|---|
|アプリ名|PUZZLE GRAND TOUR|
|最新ローカル版|1.0.1。MINES入力改善と版付き参照・PWAを更新。|
|主競技|GRAND TOUR ORIGINAL、8種目・800点満点。|
|開発段階|1.0.1のMINES入力改善・ヘッドレス検証・公開URL確認が完了。iPad実機と実端末同期は確認待ち。|
|最新の公開記録|アプリ改修コミット8621833dcd012d9be26939116da8b74ed80f4796、Actions 52110603285 success。公開URLで1.0.1の入力・PWAオフライン再開を確認。管理文書の反映は別コミット。|
|同期|専用Firebase Authentication／Cloud Firestore。Supabase案からの変更は既存報告書・ユーザー指示で確定済み。|
|今回の作業|MINESのタッチ操作を改善。版を1.0.1へ更新し、記録・ルール・保存世代・同期を維持。|

公開URL：[PUZZLE GRAND TOUR](https://takenoko-tokyo.github.io/puzzle-grand-tour/)

## 実装済み

- ORIGINALの8種目、単種目9種目、カスタム・共通TOUR。SUDOKUは単種目／カスタムで継続、BLOCK GRIDは保留。
- TOUR開始・中断・再開、手動の次種目進行、終了盤面維持、総合成績、プレイヤー、ベスト・統計・ランキング。
- 現在有効なORIGINALの比較条件自動選択と最近／全期間の2タブ。最近リセットで全期間を残す。
- iPadの画面固定、盤面外スワイプ、MINESタップ旗／長押し開放、SUDOKUタッチドラッグ、THREE配色とNEXT。
- 正式競技世代への一度限りの旧記録移行、バックアップ、旧端末の記録再流入防止。
- Firebase自動同期、競合時の両方保持、PWA・オフライン起動・更新導線。

## 1.0.1の検証

- Node自動テスト70件成功。400ms直前の短押し・長押し成立・キャンセル・無効マス等10件を追加。
- MINESヘッドレス23項目成功。タップ／長押し・連続操作・初回安全・PCマウス・TOUR保存再開・既存記録保持・同期データ形式・5表示サイズを確認。
- [実装報告書](output/MINESWEEPER_TOUCH_OPERATION_IMPROVEMENT_REPORT.md)、[自動テスト](output/mines-touch-unit-tests.txt)、[ブラウザ結果](output/mines-touch-browser-results.json)。
- 他種目のタッチ21項目も成功。公開版で新入力・初回安全・説明・既存記録保持・PWA更新とオフライン再開を確認。[公開検証結果](output/public-mines-touch-results.json)。
- iPad実機と認証済みの実端末間同期は未確認。以前の未確認事項を自動的に完了扱いにしない。

## 既存の検証証跡

以下は1.0.0開発時の報告・保存結果であり、今回再実行したテストではありません。

|内容|記録上の結果・証跡|
|---|---|
|Node自動テスト|60件成功。[original-unit-tests.txt](output/original-unit-tests.txt)|
|8種目完走|8件の記録・終了時間停止・手動遷移・復元・連打ガード成功。[original-tour-completion.json](output/original-tour-completion.json)。終了直前盤面とギブアップを使う試験で、人間の全問解答ではない。|
|初期化・ランキング|13条件成功。[original-competition-results.json](output/original-competition-results.json)|
|表示|横向き等216条件、縦iPad54条件成功。[ipad-layout-results.json](output/ipad-layout-results.json)、[original-portrait-results.json](output/original-portrait-results.json)|
|入力|新操作41項目、従来21項目、PC・安全余白・配色22項目成功。[original-touch-results.json](output/original-touch-results.json)、[ipad-touch-results.json](output/ipad-touch-results.json)、[ipad-extra-results.json](output/ipad-extra-results.json)|
|公開サイト|1.0.0、8種目順・800点、再開、2タブ、バックアップ導線、PWAオフライン復元をヘッドレス確認済み。[public-original-results.json](output/public-original-results.json)|

## 確認待ち・未確認

- **T-006／T-001：** 1.0.0のMINESでタップ誤判定による地雷開放があったとのユーザー報告を受けて1.0.1を改修。新しいタップ旗／400ms長押し開放と進捗表示は実機確認待ち。他種目の継続評価も残す。
- **T-002：** 各ユーザー端末での初回バックアップ・旧記録初期化・保持対象の維持。ユーザーが実行済みかは未確認。実成績JSONをoutputへ取得した証拠はなく、original-reset-test-backup.jsonは架空の検証資料。
- **T-003：** 現行版の認証済みPC／iPad間の実同期、正式記録・ランキング共有、旧端末の未同期データと競合の実環境確認。過去のPC「自動同期済み」報告だけでは実端末間確認完了としない。
- **T-004：** 現行版のSafari／PWA実表示、アドレスバー・OSジェスチャー、更新後のキャッシュ。WebKitは過去版に検証記録があるが、1.0.1では再検証未実施。
- **T-005：** 人間の採点バランス、問題の難易度・面白さ、長時間利用・低速端末の性能、音の実聴。完了判断の材料は未取得。
- 狭いスマートフォン縦画面は直近の検証対象外。具体的な不具合として確定したものではない。

## 次の作業

次は実装追加ではなく、ユーザーによる1.0.1の確認を優先する。詳細・完了条件は[TASKS.md](TASKS.md)。

1. PC・iPadをオンラインで1.0.1へ更新する。記録・サイトデータは削除せず、再初期化しない。
2. MINESのタップ旗／400ms長押し開放とリング、旗付き・開放済み・終了後の保護、移動キャンセルを実機評価する（T-006）。
3. PC既存操作と、家族用認証による実同期・記録保持を継続確認する（T-001／T-003／T-004）。旧初回移行の実施状況はT-002で未確認のまま管理し、今回再実行するものではない。
4. 得られた再現条件を基に改修を判断する。採点・問題調整や追加機能の仕様・着手時期は未確定（T-005／保留事項）。

## 管理文書の参照先

- 仕様：[SPEC.md](SPEC.md)
- 未対応・保留：[TASKS.md](TASKS.md)
- 履歴：[CHANGELOG.md](CHANGELOG.md)
- 開発時の更新ルール：[AGENTS.md](AGENTS.md)
- 最新実装の詳細：[MINES操作改善報告書](output/MINESWEEPER_TOUCH_OPERATION_IMPROVEMENT_REPORT.md)。基盤は[ORIGINAL報告書](output/GRAND_TOUR_ORIGINAL_IMPLEMENTATION_REPORT.md)。
- 旧作業状況：[作業状況.md](output/作業状況.md)（0.8.0時点の履歴として保持）

前回の管理情報整備では、既存資料と関連ソースの読み取り・管理文書の整合確認のみを行った。管理情報整備時にはビルド、アプリ起動、ブラウザ検証、データ移行、公開は実行していない。

前回の管理文書整備の確認結果：ローカル参照50件にリンク切れなし。アプリ関連の非Markdownファイル85件は編集前後で同一、版は1.0.0のまま。[整備報告書](output/DEVELOPMENT_MANAGEMENT_SETUP_REPORT.md)を参照。
