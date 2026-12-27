# PUZZLE GRAND TOUR 改修履歴

既存報告書と確認できた版情報を再利用して整理した履歴です。実施日が確実に確認できないため日付は記載していません。記載のない版の実施日や内容は推測しません。現在版は1.0.1です。

## 1.0.1 — MINESWEEPERのタッチ誤操作防止

- タップで旗、400ms長押しで開放へ変更し、小さな進捗リングを追加。
- 長押し後の離指・旗付き・開放済み・終了後・移動／キャンセルを保護。タッチ由来の合成クリック／コンテキストメニューを抑止し、マウス入力を維持。
- プレイ画面とルールの説明を更新し、操作モード切替要素を除去。
- 版付き参照・PWAを更新。ゲームルール、採点、ORIGINAL構成、保存世代、既存記録、Firebase同期は維持。
- 70件の自動テスト、23項目のMINESヘッドレス検証、他種目21項目が成功。GitHub Pagesへ反映し、公開版の新入力・PWAオフライン再開も確認。実機の操作感はT-006で確認待ち。
- 根拠：[MINES操作改善報告書](output/MINESWEEPER_TOUCH_OPERATION_IMPROVEMENT_REPORT.md)。

## 管理情報整備（アプリ版変更なし）

- SPEC.md、PROJECT_STATUS.md、TASKS.md、CHANGELOG.mdを整備。
- プロジェクトAGENTS.mdへ作業完了時の管理更新ルールを追加。
- READMEへ入口を設け、output/作業状況.mdの0.8.0記録を保持して現在の進捗文書へ案内。
- ソース・設定・データ・既存配置・アプリ版を変更しない文書作業。ビルド・公開・アプリテストの再実行なし。
- 根拠：[管理情報整備報告書](output/DEVELOPMENT_MANAGEMENT_SETUP_REPORT.md)。

## 1.0.0 — GRAND TOUR ORIGINAL・正式利用開始準備

- ORIGINALを8種目・800点へ変更。SUDOKUは単種目／カスタムで維持。
- 内部管理表示を整理し、現在条件を自動選択する最近／全期間ランキングへ改修。
- 旧記録をバックアップして正式競技世代へ分離する、一度限りの論理初期化を実装。
- 全画面固定、余白スワイプ、MINES長押し、SUDOKUタッチドラッグを追加。
- 既存報告書上、60自動テスト・ヘッドレス検証・公開完了。実機・実記録移行・実端末同期は確認待ち。
- 根拠：[ORIGINAL実装報告書](output/GRAND_TOUR_ORIGINAL_IMPLEMENTATION_REPORT.md)。

## 0.9.0 — GRAND TOUR中心の画面構成

- トップをTOUR開始・再開中心へ再構成し、単種目一覧を別画面へ移動。
- 総合結果、自己ベスト、標準／カスタム／単種目ランキングの区分を改善。
- 当時の標準は9種目・900点。現在の標準構成を示す記述ではない。
- 根拠：[GRAND TOUR UI実装報告書](output/GRAND_TOUR_UI_IMPLEMENTATION_REPORT.md)。

## 0.8.1 — iPad UI・入力・配色

- 9種目のビューポート対応、数字ゲームのスワイプ、THREEとNEXTの配色・視認性を改善。
- 根拠：[iPad UI改善報告書](output/IPAD_UI_IMPROVEMENT_REPORT.md)。

## 0.8.0 — 公開・Firebase同期

- 共通版0.8.0として専用GitHub Pages・PWAを公開。
- ユーザー選択により当初のSupabase案を変更し、専用Firebase認証・Firestore自動同期・競合保持を実装。
- 問題数拡充、TOUR・プレイヤー・ランキング・統計・バックアップを統合。
- 根拠：[Phase 4](output/PHASE_4_IMPLEMENTATION_REPORT.md)、[Phase 5](output/PHASE_5_IMPLEMENTATION_REPORT.md)、[Phase 6](output/PHASE_6_IMPLEMENTATION_REPORT.md)。

## 0.6.0 — TOUR・ローカル競技管理の実装時点

- 9種目TOUR、カスタム／共通方式、採点設定保存、ローカル記録・プレイヤー管理を実装。
- 根拠：[Phase 4報告書](output/PHASE_4_IMPLEMENTATION_REPORT.md)。同報告書では後の共通版0.8.0も扱っている。

## 0.5.0 — 終了演出の実装時点

- 共通の中央終了表示、短い効果音、終了後の盤面維持、復元時の演出再実行抑止を実装。
- 根拠：[Phase 3-E報告書](output/PHASE_3E_IMPLEMENTATION_REPORT.md)。

## 0.4.1 — TENTS表示修正

- 行列の条件達成／超過を数字マス全体の緑／赤背景で表示。記号を除去し、0条件にも対応。
- 総数一致時の未クリア理由と実行版表示、キャッシュ対策を追加。
- 根拠：[TENTS 0.4.1報告書](output/TENTS_041_FIX_REPORT.md)。

## 0.4.0 — RECTANGLE LOGIC・TENTS

- 新規2種目、最終盤面上の終了操作、既存種目品質を改善。BLOCK GRIDを通常一覧から外して保留。
- 根拠：[Phase 3-D報告書](output/PHASE_3D_IMPLEMENTATION_REPORT.md)。当時の問題数・保存方式は後続版で更新されている。

## 0.3.0 — 論理3種目・THREE供給方式

- MINESWEEPER、LOOP LINK、BRIDGE LINKを追加。THREE新規v2を供給袋方式へ変更。
- 根拠：[Phase 3-C報告書](output/実装報告書_Phase3C.md)。

## 0.2.0 — 数字ゲーム等の追加

- BLOCK GRID、NUMBER MERGE、THREE MERGEを追加。SUDOKUの表示、SAMEの消去・落下・左詰め演出を改善。
- 根拠：[Phase 3-B報告書](output/実装報告書_Phase3B.md)。

## 0.1.0 — 初期実装

- SUDOKU BLOCK、SAME GAME、共通画面・ローカル保存を実装。
- 根拠：[Phase 3-A報告書](output/実装報告書.md)。
