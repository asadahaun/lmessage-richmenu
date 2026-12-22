# 公開手順（GitHub → Cloudflare Pages）

## 1. GitHub
1. このフォルダをGitHubに新しいリポジトリとして作り、pushします。読む人が見られるように公開（Public）にします。
2. 最初のコミットには、仕様と記録（`docs/`、`CLAUDE.md`、`README.md`、`tokens.css`）だけを入れます。そのあとの実装は画面ごとにコミットします。こうすると、「仕様を決めてから実装した」流れが履歴に残ります。

## 2. Cloudflare Pages
`public/` を、手元から直接アップロードして公開します（ビルドなし）。GitHub とはつないでいないので、`main` を直したら、もう一度次のコマンドを打ちます。

```bash
npx wrangler pages deploy public --project-name lmessage-richmenu-proposal --branch main
```

公開先：<https://lmessage-richmenu-proposal.pages.dev/>

## 3. 公開前のチェック
- [x] ログアウトした状態（シークレットウィンドウ）でURLを開ける
- [x] `/prototype/#s1` から `#s7` まで、すべての遷移が動く
- [x] モーダルがEscで閉じる
- [x] 幅1024／1280／1440／1920で、枠が追従し、中身が崩れない
- [x] スクリーンショットに氏名が写っていない
- [x] README の【URL】をすべて埋めた
