# L Message リッチメニュー作成フローの改善提案

株式会社ミショナ UI/UXデザイナー 職種別適性テストの提出物です。

- **プロトタイプと提案ドキュメント**：【Cloudflare Pages のURL】
- **対象の機能**：リッチメニュー（作成・編集）
- **画面**：PC（基準1280px、1024px以上で伸縮）。画面7つ、モーダル2つ、空状態1つ、エラー状態1つ

**想定する利用者**：Canvaのテンプレートから作り始めるけれど、自分の店らしく直す編集が難しい、個人や小さな店のオーナー。

## 3行でいうと
1. L Messageには独自の画像作成機能があるのに、「便利ツール」の中にあって登録の流れとつながっていないため、利用者はCanvaで作って往復しています（筆者も美容室のデモ制作で同じことをしました）。
2. そこで、登録のSTEP①で業種別のテンプレートを選び、スマホのプレビューを見ながら文字・色・ロゴ・アイコンを編集して、そのままタップエリアとアクションの設定に進めるようにしました。
3. 最後は「保存して友だちに表示する」まで1か所で終わります。未設定のエリアや表示中のメニューとの入れ替わりは、ルールによるチェックで表示前に知らせます。

## 読む順番
| 目的 | 場所 |
|---|---|
| 完成形を触る | [https://lmessage-richmenu-proposal.pages.dev/prototype/](https://lmessage-richmenu-proposal.pages.dev/prototype/) |
| 提案の全体（テーマ選定・課題分析・提案内容・AI活用） | [https://lmessage-richmenu-proposal.pages.dev/](https://lmessage-richmenu-proposal.pages.dev/) |
| AIへの指示と判断の経緯（主要プロンプト・意思決定ログ） | [docs/process/](docs/process/) |
| 仕様 | [docs/04_spec-screens.md](docs/04_spec-screens.md) |
| デザイン仕様（色・文字・余白） | [docs/05_design-system.md](docs/05_design-system.md) |
| 区切りごとの要約（決めたこと、確認したこと、スクリーンショット） | [Pull requests（マージ済み）](https://github.com/asadahaun/lmessage-richmenu/pulls?q=is%3Apr+is%3Amerged+sort%3Acreated-asc) |
| 作業の流れ | [コミット履歴](https://github.com/asadahaun/lmessage-richmenu/commits/main)（「Merge pull request #N」が区切り） |

AIとの会話は全文ではなく、判断に関わる部分を `docs/process/prompts.md`（主要な指示）と `docs/process/decision-log.md`（採用・却下の判断）に整理して載せています。

## 使ったツール
- Claude（claude.ai）：調査、課題の整理、ワイヤー、レビュー
- Claude Code：実装（プロトタイプと提案ページ）
- ChatGPT：テンプレートの背景画像の生成
- GitHub、Cloudflare Pages：管理と公開

## ライセンスと出典
- アイコン：Lucide（ISC）。詳細は `public/assets/icons/LICENSES.md`
- 現状の画面のスクリーンショットは、筆者のL Messageアカウントで撮影したものです（2026年12月14日）。個人名はぼかしています。
- このリポジトリは選考課題のための提案です。画面の店舗名・設定内容はサンプルです。
