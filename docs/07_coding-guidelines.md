# コーディングガイドライン（HTML / CSS / JS）

実装を始める前に決めた、書き方の決まりです。値は [05_design-system.md](05_design-system.md) と `public/assets/css/tokens.css`、画面は [04_spec-screens.md](04_spec-screens.md) に従います。この文書は「どう書くか」だけを決めます。

> 状態：**確定（2026-12-14）**。意思決定ログ #18〜#20。

## 1. ディレクトリ構成

```
public/
  index.html                 提案ドキュメント
  prototype/
    index.html               プロトタイプ（S1〜S7、E0、E1 をすべてこの1枚に置く）
  assets/
    css/
      tokens.css             変数だけ（色・文字・余白・角丸・幅）。画面幅による変数の上書きもここ
      base.css               リセット、body の文字、リンク、フォーカスリング
      layout.css             管理画面の枠（上部バー、サイドメニュー、コンテンツ領域、フッター）  ← 追加
      components.css         部品（ボタン、入力欄、チップ、タブ、カード、通知、モーダル、ステップ、スマホプレビュー）
      prototype.css          画面ごとの差分（S1〜S7、E0、E1）
      proposal.css           提案ドキュメントのページ
    js/
      main.js                ルーター（#s1〜#s7、#e0、#e1 で画面を切り替える）
      state.js               状態（JSのオブジェクト。保存しない）
      library.js             一覧に並ぶメニューの新規作成・呼び出し・保存（ページの中だけ）
      publish.js             表示前のチェックと、友だちへの表示
      editor.js              編集画面に共通の管理名と「下書き保存」
      preview.js             スマホプレビューの描画
      screens/
        s1-template.js       画面ごとの処理。ファイル名は「画面ID-内容」
        s2-edit.js
        …
    icons/
      sprite.svg             使う Lucide アイコンを1ファイルにまとめたもの
      LICENSES.md
    img/
      before/                現状画面のスクリーンショット
```

- **`layout.css` を追加します。** 枠は全画面で共通なので、画面ごとの `prototype.css` に混ぜると、どこに何があるか分かりにくくなるためです。
- **HTMLは1枚にまとめます。** 各画面は `<section id="s1" hidden>` のように最初から書いておき、JSは `hidden` を付け外しするだけにします。JSで文字列のHTMLを組み立てないので、HTMLを開けば画面の構造がそのまま読めます。
- **アイコンはスプライト（`sprite.svg`）にまとめます。** `<svg><use href="../assets/icons/sprite.svg#calendar"></use></svg>` で呼び出し、色は `currentColor` で文字色に合わせます。`<img>` で読み込むと色を変えられないためです。

## 2. CSSの読み込み順とカスケードレイヤー

```html
<link rel="stylesheet" href="../assets/css/tokens.css">
<link rel="stylesheet" href="../assets/css/base.css">
<link rel="stylesheet" href="../assets/css/layout.css">
<link rel="stylesheet" href="../assets/css/components.css">
<link rel="stylesheet" href="../assets/css/prototype.css">
```

`tokens.css` の先頭で、レイヤーの順番を宣言します。

```css
@layer tokens, base, layout, components, page, state;
```

各ファイルの中身は `@layer components { … }` のように囲みます（`tokens.css` は `tokens`、`prototype.css` と `proposal.css` は `page`）。`state` は `[hidden] { display: none }` だけを置くレイヤーで、`base.css` の末尾にあります（7章）。**レイヤーの外には何も書きません。** レイヤーの外に書いたものは、どのレイヤーよりも優先されてしまうためです。**後ろのレイヤーほど優先されるので、セレクタの強さ（詳細度）を競わずに、画面ごとの上書きが必ず効きます。** 入れ子にすると詳細度が上がりやすいので、その対策も兼ねます。`!important` は使いません。

## 3. クラスの名前（FLOCSS ＋ BEM）

日本の制作現場で広く使われている FLOCSS の接頭辞で、**クラス名を見ればどのファイルに書いてあるか分かる**ようにします。

| 接頭辞 | 意味 | ファイル | 例 |
|---|---|---|---|
| `l-` | 枠（Layout） | layout.css | `l-app`、`l-topbar`、`l-sidebar`、`l-main`、`l-footer` |
| `c-` | 部品（Component） | components.css | `c-button`、`c-chip`、`c-modal`、`c-stepper`、`c-phone` |
| `p-` | 画面固有（Project） | prototype.css / proposal.css | `p-template-grid`、`p-icon-picker`、`p-area-status` |

- 部品の中の要素は BEM の書き方にします：`c-stepper__item`、`c-notice__title`。
- 種類の違い（見た目の型）は修飾子にします：`c-button--primary`、`c-button--small`。
- **状態はクラスではなく属性で表します。** 意味のある ARIA 属性があればそれを使い、見た目もその属性に合わせます。こうすると「見た目は選択中なのに読み上げでは選択中でない」というずれが起きません。

| 状態 | 書き方 |
|---|---|
| 選択中のタブ | `[aria-selected="true"]` |
| 現在のステップ | `[aria-current="step"]` |
| 押されているチップ・セグメント | `[aria-pressed="true"]` |
| エラーの入力欄 | `[aria-invalid="true"]` |
| ARIA にない状態（未設定のエリアなど） | `[data-status="unset"]` |

**入れ子の中で `&__item` とは書けません。** Sass では書けますが、ブラウザの素のCSSの入れ子では `&` に文字を連結できないためです。要素は `.c-stepper__item` とフルネームで書きます。

## 4. 書き方のルール

### 4-1. インラインスタイルは禁止

- HTML に `style="…"` を書きません。
- JS で `element.style.〜` や `style.setProperty()` を使いません。**見た目を変えたいときは、クラスか属性を付け替えます。**
- プレビューで利用者が選ぶ色のうち、メニュー用の12色は `data-color="black"` のような属性で切り替えます。色の値は `tokens.css` に置きます（6章の1）。
- **例外は1つだけです**（意思決定ログ #102）：利用者が自由に選んだメニュー画像の色（`#rrggbb`）は前もって CSS に書いておけないので、`preview.js` の `paintColor()` の中でだけ、CSS の変数 `--menu-color` を `style.setProperty()` で入れます（外すときは `removeProperty()`）。その行には `// 4-1 の例外（ログ #102）` と書き、8章の grep はこの印の行を除いて数えます。管理画面の見た目には使いません。
- `docs/wireframe/index.html` には `style="…"` が67か所、13px の文字、太さ700 があります。ワイヤーは見た目と文言の参考にだけ使い、**コードは写しません。**

### 4-2. 入れ子は3階層まで

ルートのセレクタを1階層目と数えます。ファイル全体を囲む `@layer` は数えません。

```css
@layer components {
  .c-chip {                                   /* 1 */
    padding: var(--space-1) var(--space-3);
    border: var(--border-w) solid var(--color-border);
    border-radius: var(--radius-sm);

    &:hover {                                 /* 2 */
      background: var(--color-bg-hover);
    }

    &[aria-pressed="true"] {                  /* 2 */
      border-color: var(--color-main);
      background: var(--color-main-weak);
      color: var(--color-main-strong);
      font-weight: var(--font-weight-medium);

      & .c-chip__icon {                       /* 3（ここまで） */
        color: var(--color-main);
      }
    }
  }
}
```

- 入れ子に入れてよいのは、**疑似クラス（`:hover` `:focus-visible`）、状態の属性、修飾子、部品の中の要素、`@media`** です。
- 4階層目が欲しくなったら、部品の分け方を見直す合図です。別の部品か要素のクラスに切り出します。

### 4-3. 短縮形を使う

| 書かない | 書く | 意味 |
|---|---|---|
| `margin-top: 8px; margin-bottom: 8px;` | `margin: var(--space-2) 0;` | 上下だけ |
| `padding-left: 24px; padding-right: 24px;` | `padding: 0 var(--space-6);` | 左右だけ |
| 4辺を別々に | `padding: 上 右 下 左;` | 時計回り。`0 0 0 var(--space-2)` なら左だけ |
| — | `padding: 上 左右 下;` | 3つの値 |
| `top: 0; right: 0; bottom: 0; left: 0;` | `inset: 0;` | 4辺 |
| `border-width` `border-style` `border-color` | `border: var(--border-w) solid var(--color-border);` | |
| `flex-grow: 1; flex-shrink: 1; flex-basis: 0` | `flex: 1;` | |
| `align-items` ＋ `justify-items` | `place-items: center;` | |
| `grid-template-rows` ＋ `-columns` ＋ `-areas` | `grid-template:` | 枠の定義 |

**ほかの辺を変えたくないとき**は `padding-inline`（左右）、`padding-block`（上下）を使います。`padding: 0 var(--space-6)` は上下を0で上書きしますが、`padding-inline: var(--space-6)` は上下に触れません。どちらも短縮形です。上書きの場面かどうかで使い分けます。

### 4-4. いらないプロパティを書かない

- **兄弟同士の間隔は、親の `gap` で取ります。** 子に `margin-top` を付けて回りません。これでほとんどの `margin` が消えます。
- ブラウザの初期値と同じ値は書きません（`div` に `display: block`、ブロック要素に `width: 100%` など）。
- 古いブラウザ向けのベンダープレフィックス（`-webkit-` など）は書きません。
- `float`、`clearfix`、`!important` は使いません。
- 同じ宣言が3か所に出てきたら、部品か変数にまとめます。

### 4-5. 値は変数だけ

- 色・文字サイズ・余白・角丸・線の太さは、すべて `var(--…)` で書きます。
- 例外は2つだけです。
  1. **レイアウトの幅**（CLAUDE.md の例外どおり）
  2. **ブレイクポイントの値**：`@media` の中では CSS 変数が使えないため、`1280px` と `1440px` だけは直接書きます。書く場所は `tokens.css` と `layout.css` に限ります。

## 5. 画面幅への合わせ方

05 の8章の方針（枠は固定、中身は伸縮、基準1280px、最小1024px）を、次の書き方で実現します。

| 場所 | 書き方 | 理由 |
|---|---|---|
| 管理画面の枠 | `.l-app` を CSS Grid にし、`grid-template` で「上部バー／サイドメニュー＋コンテンツ」の領域を定義する | 枠の配置が1か所で読める |
| 上部バー・サイドメニュー | `position: sticky`。サイドメニューの高さは `calc(100dvh - var(--topbar-h))` | `dvh` はブラウザのツールバーの出入りに追従する高さ |
| 最小幅 | `.l-app { min-width: var(--layout-min-width); }` | 1024px未満は横スクロールになる |
| コンテンツの伸び縮み | 列の幅は `minmax(0, 1fr)` | ただの `1fr` だと、長い文字や画像があると列が縮まずはみ出す。現場でよく起きる崩れを防ぐ |
| 編集画面の3列 | ステップ：`var(--stepper-w) minmax(0, 1fr)`、その中のプレビュー：`min(33%, var(--phone-max-w), var(--phone-fit-w)) minmax(0, 1fr)` | ステップは固定、プレビューは幅220で、画面が低いときだけ同じ形のまま縮む。設定パネルが残りを全部使う |
| カード・タイルの並び | `repeat(auto-fill, minmax(〈最小幅〉, 1fr))` | 幅に応じて列数が自動で増減する。ブレイクポイントが要らない |
| 入力欄・説明文 | `max-width: var(--form-max-w)` | 行が長くなりすぎない |
| モーダル | `width: min(var(--modal-w-lg), 100vw - var(--space-6) * 2)` | `width` と `max-width` の2行が1行になる |
| 提案ドキュメント | `width: min(100% - var(--space-8), 760px); margin-inline: auto` | スマホでは左右に余白、PCでは760pxで中央 |
| サイドメニューの自動折りたたみ | `@media (width < 1280px)` で `--sidebar-w` を折りたたみ幅に上書き（tokens.css） | 範囲の書き方にする。`max-width: 1279px` と `min-width: 1280px` の組み合わせは、拡大縮小で幅が 1279.5px のような小数になると、どちらにも当てはまらない隙間ができる |
| 1440px以上の余白 | `@media (width >= 1440px)` で `--content-pad-x` を `--space-8` に上書き（tokens.css） | 部品側は変数を読むだけで、幅を知らなくてよい |

- **書き方の統一**：メディアクエリは範囲の書き方（`width < 1280px`、`width >= 1440px`）にします。要素の幅は `width` / `min-width` / `max-width` を使います（`inline-size` などの論理プロパティは使いません。縦書きや右から左の言語が無いため）。左右・上下の余白だけは `padding-inline` / `margin-inline` を使います（4-3）。
- **コンテナクエリ（`@container`）は使いません。** 部品が「置かれた箱の幅」で形を変える仕組みです。画面の伸び縮みは `auto-fill` / `auto-fit` で足ります。
- **例外として、メニュー画像の中だけはコンテナ単位（`cqi`）を使います。** 同じメニュー画像を、テンプレートのサムネイル（約120〜210px）とスマホプレビュー（160〜204px）で大きさだけ変えて見せるためです。`.p-menu` に `container-type: inline-size` を付け、中の文字・アイコン・余白は「画像の幅の何%」（`--menu-*` のトークン）で決めます。
- **メニュー画像（`container-type` を付けた `.p-menu`）を、グリッドの深い入れ子の中に置きません。** グリッドは外側の幅を決めるために中を何度も計算し直し、そのたびにメニュー画像の中の文字の大きさも計算し直しになります。段が増えるほど回数が掛け算で増え、S2のテンプレートの一覧では、開くのに3秒以上かかりました（ログ #91）。中身を縦に並べるだけの箱は `display: flex; flex-direction: column` にし、グリッドは列や行をそろえたいところだけに使います。
- 画面を切り替える操作を足したら、押してから描かれるまでの時間も測ります。目安は0.2秒以内です。
- 並べる数が決まっている要素は `auto-fit`、数が変わる要素は `auto-fill` にします。`auto-fill` は空の列を残すため、広い画面で3つのカードが小さいまま左に寄ってしまいます。S2のテンプレートは「もっと見る」で3つから12種類に増えるので、どちらも使わず3列に固定します（増えても最初の3つの大きさが変わらないように）。
- 確認する幅は 1024／1280／1440／1920 です（CLAUDE.md）。

## 6. 実装前に決めたこと（トークンの不足）

05 の数値の中に、`tokens.css` に変数が無いもの、4pxのグリッドから外れるものがありました。実装中にその場で生の値を書かないよう、先に決めました。トークンの追加はセッション00で行います。

| # | 不足 | 決めたこと |
|---|---|---|
| 1 | プレビューの中の配色（テンプレートの看板・下段・ボタンの色）の変数が無い | `--menu-…` として tokens.css に追加する。UIの色とは分けて置く |
| 2 | 線の太さ（1px／2px）の変数が無い | `--border-w: 1px`、`--border-w-strong: 2px` を追加（フォーカスリングと選択中の枠にも使う） |
| 3 | 主ボタンの左右の余白が18（グリッド外） | `--space-5`（20）にする |
| 4 | 小ボタンの文字が「12〜13px」 | 12px（`--text-optional-size`）にする。13pxの変数は作らない |
| 5 | プレビューと設定パネルの間が28。4pxのグリッドには乗っているが、余白の段階（24の次が32）に無い | `--space-8`（32）にする。変数を増やさず、プレビューを独立した列に見せる意図も強めに伝わる |
| 6 | 1440px以上の余白32、1280px未満の折りたたみ | tokens.css に `@media` で変数の上書きを書く（5章） |
| 7 | サイドメニューの現在地の色（ワイヤーは #eaf2fd／#2d6fd6） | 既存画面の色。`--color-link-weak` と `--color-link-strong` で代用する |

## 7. HTML と JS

- 見出し・領域はタグで意味を持たせます：`header` `nav` `main` `section` `footer`。
- **モーダルは `<dialog>` 要素を `showModal()` で開きます。** Escキーで閉じる、背面を操作できなくする、という動きをブラウザが標準で持っているため、自前のコードが減ります。フォーカスを中に閉じ込める処理と、閉じたあと元のボタンにフォーカスを戻す処理だけを足します。
- ボタンは `<button type="button">`、画面の移動はハッシュへの `<a href="#s2">` にします。
- **画面の要素の id は、URL のハッシュと同じにしません**（`#s1` に対して `id="screen-s1"`）。同じにすると、ハッシュが変わるたびにブラウザがその要素まで自動でスクロールし、タイトルカードが上に隠れます。
- **`hidden` 属性は、どの部品の `display` よりも強く効きます。** ブラウザ標準の `[hidden] { display: none }` は作者のCSSより弱く、`.c-button { display: inline-flex }` などに負けて、隠したはずの要素が出てしまいます。そこで、いちばん後ろのレイヤー `state` に `[hidden] { display: none }` を置いています（`base.css`）。`!important` を使わずに勝たせるための書き方です。
- **JSが届かなかったときの見え方も、HTMLに書いておきます。** 画面はすべて `hidden` で始め、JSが組み立て終えたものだけを出します。読み込めないときのお知らせはHTMLとCSSだけで出し、組み立て終えたJSが隠します（ログ #72）。
- まだ押せないリンク（完了していないステップなど）は `href` を外します。`a:not([href])` はリンクの見た目にしません（base.css）。
- JSは ES Modules（`<script type="module">`）にし、状態は `state.js` の1つのオブジェクトにまとめます。画面は状態を読んで、属性とテキストだけを書き換えます。

### JS の書き方

| 決まり | 理由 |
|---|---|
| `var` は使わない。変数は `const` を基本にし、値を入れ直すときだけ `let` | `var` は `{ }` の外に漏れ、同じ名前で宣言し直せてしまう。`const` なら「この値は変わらない」と読んだ人に伝わる |
| 比較は `===` / `!==` | `==` は型を変換して比べるため、`0 == ''` が `true` になるなどの思わぬ一致が起きる |
| HTML を文字列で組み立てない（`innerHTML`、`insertAdjacentHTML`、`document.write` を使わない） | HTML に最初から書いた要素の `hidden`・属性・`textContent` を書き換える。HTML を開けば画面の構造が読め、文字列から HTML を作るときの事故（タグの混入）も起きない |
| 数が変わる要素（メニュー画像のエリアなど）は、HTML に書いた `<template>` を複製する | 形は HTML に残したまま、JS は `cloneNode()` した要素の属性と `textContent` だけを書き換える（`preview.js`） |
| `eval`、HTML の `onclick="…"` などのイベント属性を使わない | 処理は JS ファイルの `addEventListener` にまとめる |
| ES Modules（`import` / `export`）で書き、グローバル変数を作らない | ファイル同士の依存が `import` 文で読める |
| 名前つきの処理は `function` 宣言、その場で渡す短い処理はアロー関数（`() =>`） | 関数の一覧が読みやすく、イベントの処理は短く書ける |

## 8. 進め方（セッションの分け方）

1回のセッションで扱うのは、1つの画面か1つの部品群だけです（CLAUDE.md）。`sessions/01_kickoff.md` の指示は4つの作業を1回でやる内容なので、2回に分けます。

| セッション | 作るもの | 確認 |
|---|---|---|
| 00 | 6章のトークンを tokens.css に足す。CLAUDE.md の「書き方のルール」をこの文書に合わせて直す | 変数の一覧が 05 と一致する |
| 01 | `base.css`、`layout.css`、プロトタイプの骨格（枠だけ）、ルーター | 4つの幅で枠が追従する。`#s1`〜`#e1` を直接開ける |
| 02 | `components.css`（ボタン〜スマホプレビュー） | 部品を並べた確認用の画面で、状態ごとの見た目を確かめる |
| 03 | S1 テンプレートを選ぶ | 業種の切り替えとプレビューの反映 |
| 04 | S2 編集、S3 アイコン選択 | 1文字ごとの反映、配色の一括変更 |
| 05 | S4 タップエリアとアクション | 枠と番号、設定状況の一列表示 |
| 06 | S5〜S7（詳細設定、表示前の確認、表示完了） | 未設定あり／なしで S6 が出る・出ない |
| 07 | E0、E1 | 空状態とエラー状態 |
| 08 | 提案ドキュメント（public/index.html） | スマホ幅でも読める |
| 09 | Cloudflare Pages に公開 | 06 のチェックリスト |

各セッションの最後に、インラインスタイルと、JS の古い書き方が無いことを確かめます。

```bash
grep -rnE '(^|[[:space:]])style="|\.style\.|setProperty|!important' public/ | grep -v '4-1 の例外（ログ #102）'   # style 属性（data-icon-style などは拾わない）。4-1 の例外の行は除く
grep -rnE '(^|[^[:alnum:]_$])var[[:space:]]+[[:alpha:]_$]' public/assets/js/   # var 宣言（CSS の var(--…) は拾わない）
grep -rnE '[^=!]==[^=]|!=[^=]|innerHTML|insertAdjacentHTML|document\.write|eval\(| on[a-z]+="' public/
```

どれも0件（終了コード1）であることを確かめます。
