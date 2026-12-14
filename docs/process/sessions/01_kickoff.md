# セッション 01：基盤づくり（base.css・管理画面の枠・ルーター）

- 日時：2026-12-14 hh:mm〜hh:mm
- ツール：Claude Code（モデル名）
- 対象：全画面の共通部分（枠とルーター。部品はセッション02）

## 出した指示（原文）
```
CLAUDE.md、docs/04_spec-screens.md、docs/05_design-system.md、docs/07_coding-guidelines.md を読んでください。
読んだら、実装に入る前に「分からない点・仕様の矛盾」を箇条書きで返してください。

そのあと、今回は次の範囲だけ作ってください。部品（components.css）は次のセッション02で作ります。
1. public/assets/css/base.css（リセット、body の文字、リンク、フォーカスリング）。
2. public/assets/css/layout.css と public/prototype/index.html に管理画面の枠（上部バー、左サイドバー、コンテンツ領域、下部の反映タイミング）。上部バー・サイドバー・フッターは固定して追従、コンテンツは横幅いっぱいに伸縮（docs/05 の8章、docs/07 の5章）。1280px未満ではサイドバーを折りたたむ。
3. public/assets/js/main.js にハッシュ（#s1〜#s7, #e0, #e1）での画面切り替え。各画面は <section hidden> で置き、中身は見出しだけでよい。
4. インラインスタイルと !important が0件であることを grep で確かめる。
5. 幅1024／1280／1440／1920でスクリーンショットを撮る。1280はdocs/wireframe/index.html と見比べ、ほかの幅では枠の追従と中身の伸縮を確認して、違う点を報告する。

コミットは意図ごとに分け、メッセージは docs/process/README.md の書き方に従ってください。
最後にこのファイル（docs/process/sessions/01_kickoff.md）の残りの欄を埋めてください。
```

## AIの出力
-

## 自分の判断・直させたところ
| AIの出力 | 直した内容 | 理由 |
|---|---|---|
| | | |

## 残った課題
-
