# CLAUDE.md — Claude Code への常設の指示

## このリポジトリは何か
株式会社ミショナ UI/UXデザイナー適性テストの提出物です。L Message（LINE公式アカウントの拡張ツール）の「リッチメニュー作成」を改善する提案で、以下の2つでできています。
1. **動くプロトタイプ**：`public/prototype/`
2. **提案ドキュメント**：`public/index.html`。①テーマ選定 ②課題分析 ③提案内容 ④AI活用プロセス を書き、プロトタイプへの入口を置きます。

公開は Cloudflare Pages で、`public/` をそのまま配信します（ビルドなし）。

## 正とする資料（実装前に必ず読む）
| 資料 | 内容 |
|---|---|
| `docs/04_spec-screens.md` | 画面一覧、遷移、動かす操作、文言 |
| `docs/05_design-system.md` | 色・文字・余白・部品・レスポンシブ方針 |
| `docs/07_coding-guidelines.md` | HTML / CSS / JS の書き方（命名、入れ子、短縮形、画面幅の合わせ方） |
| `public/assets/css/tokens.css` | デザイントークン。**値はここにしか書かない** |
| `docs/wireframe/index.html` | 合意済みのワイヤー。見た目と文言の基準（1280px固定で描いた参考図。実装は流体レイアウト）。**コードは写さない**（インラインスタイルや13pxの文字が入っている） |

仕様とワイヤーが食い違う場合は、`04_spec-screens.md` を優先します。判断できないときは実装を止めて質問してください。

## 技術の制約
- HTML / CSS / 素のJavaScript（ES Modules）だけで書きます。フレームワーク、npmの依存、ビルド手順は入れません。
- フォントは Google Fonts の Noto Sans JP（400/500/600）を使います。
- アイコンは Lucide の SVG を `public/assets/icons/` に置いて使います。外部CDNからは読み込みません。
- 画面幅は固定しません。上部バー・サイドメニュー・フッターは画面に固定して追従させ、コンテンツ領域は横幅いっぱいに伸び縮みさせます。基準幅は1280px、最小幅は1024pxです（それ未満は横スクロール）。1280px未満ではサイドメニューを自動で折りたたみます。詳しくは `docs/05_design-system.md` の8章を見てください。提案ドキュメントのページは最大幅760pxで、スマホでも読めるようにします。
- 状態はJSのオブジェクトで持ちます。保存はしません。画面の切り替えは `#s1`〜`#s7`、`#e0`、`#e1` のハッシュで行い、直接開けるようにします。

## 書き方のルール
詳しくは `docs/07_coding-guidelines.md`。特に次は必ず守ります。
- **インラインスタイルは禁止です。** HTMLに `style="…"` を書かず、JSでも `element.style` や `style.setProperty()` を使いません。見た目はクラスか属性の付け替えで変えます。例外は、利用者が自由に選んだメニュー画像の色を `preview.js` の `paintColor()` で CSS の変数に入れるときだけです（`docs/07_coding-guidelines.md` の4-1、意思決定ログ #102）。
- **`!important` は禁止です。** 上書きの順番は `@layer tokens, base, layout, components, page` で決まります。CSSはすべてどれかのレイヤーの中に書きます。
- 入れ子は3階層までです（ファイルを囲む `@layer` は数えない）。
- `margin` / `padding` は短縮形で書きます。ほかの辺を変えたくないときは `padding-inline` / `padding-block`。兄弟の間隔は親の `gap` で取り、いらないプロパティは書きません。
- クラス名は FLOCSS＋BEM（`l-` 枠／`c-` 部品／`p-` 画面固有、要素は `__`、型は `--`）。状態は ARIA 属性（`aria-selected` など）か `data-status` で表します。
- 色・フォントサイズ・余白・角丸・線の太さは `var(--…)` だけを使います。HEX値やpxの直書きは、tokens.css 以外では禁止です（レイアウトの幅と、`@media` のブレイクポイントは例外）。
- メディアクエリは範囲の書き方（`width < 1280px`）、要素の幅は `width` / `min-width` / `max-width` を使います。
- **JS で `var` は使いません。** `const` を基本にし、値を入れ直すときだけ `let`。比較は `===` / `!==`。`innerHTML` などで HTML を文字列から組み立てず、HTML に書いた要素の `hidden`・属性・`textContent` を書き換えます。`eval` とイベント属性（`onclick="…"`）は使いません。
- 文字は12px以上にします。プレビュー内のメニュー画像だけは例外です。
- 太さは400/500/600だけを使います。
- 状態を色だけで示しません。必ず文字やアイコンを添えます。
- ボタンは `<button type="button">`、リンクは `<a>` にします。モーダルは `<dialog>` を `showModal()` で開きます（役割とEscで閉じる動きはブラウザが持つ）。フォーカスを中に閉じ込め、閉じたら開いたボタンに戻します。
- 文言はワイヤーと仕様のとおりにします。勝手に言い換えた場合は、セッションの記録に理由を書きます。
- CSSは `tokens.css`（変数）→ `base.css`（リセット・文字）→ `layout.css`（管理画面の枠）→ `components.css`（部品）→ `prototype.css` / `proposal.css`（画面ごと）の順に読み込みます。

## ディレクトリ
```
public/                    Cloudflare Pages の公開ディレクトリ
  index.html               提案ドキュメント＋プロトタイプへの入口
  prototype/index.html     プロトタイプ本体
  prototype/components.html 部品一覧（部品と状態ごとの見た目の確認用）
  assets/css/              tokens / base / layout / components / prototype / proposal
  assets/js/               main.js（ルーター）, sidebar.js（サイドメニューの開閉）, state.js, preview.js, screens/〈画面ID〉-〈内容〉.js
  assets/icons/            sprite.svg（使う Lucide をまとめたもの）と LICENSES.md
  assets/img/before/       現状のスクリーンショット（氏名はぼかし済み）
  assets/img/brand/        上部バーのロゴ（L Message。提案先の運営会社のもの）
docs/                      仕様・デザイン仕様・プロセスの記録（GitHub で読まれる）
  process/                 意思決定ログ・プロンプト・セッション記録
```

## 進め方
1. 1回のセッションでは、1つの画面（または1つの部品群）だけを作ります。
2. 作ったら、`docs/07_coding-guidelines.md` の8章の grep（インラインスタイル、`!important`、`var`、`==`、`innerHTML` など）がすべて0件であることを確かめます。
3. 幅1024／1280／1440／1920でスクリーンショットを撮ります。1280はワイヤーと見比べ、ほかの幅では枠が追従しているか、中身が崩れずに伸び縮みしているかを確かめます。食い違いがあれば直してから報告します。
4. コミットは1つの意図につき1つにします。メッセージは日本語で、「何を」と「なぜ」を書きます（`docs/process/README.md` の例に従う）。
5. セッションの最後に、`docs/process/sessions/NN_〈内容〉.md` を `_template.md` から作り、次の4つを書きます。
   - 受けた指示（原文）
   - 作ったもの
   - 人に直された点
   - 自分で判断した点
6. 新しく判断したことがあれば、`docs/process/decision-log.md` の表の最後の行の下に1行追記します（表の外に書くと表示が切れる）。

## やらないこと
- AIによる画像解析やアクションの自動提案を実装する。不採用にした案です（意思決定ログ #6）。
- STEP②のアクション設定UI（タブとタイル）を作り直す。既存のまま残すと決めています（#11）。
- 送信先テンプレートを自動で決めたり、おすすめとして出したりする。何をおすすめにするかの根拠（履歴やデータ）が無いため、出さないことにしました（#13・#109）。
- 実在の人名、メールアドレス、APIキーをリポジトリに入れる。
