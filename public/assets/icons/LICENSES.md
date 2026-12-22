# アイコンの出典とライセンス

## Lucide

- 出典：https://github.com/lucide-icons/lucide （タグ `1.91.0`、2026-12-14 取得）
- 一覧画面（S7）用の13個（`arrow-down-up`、`ban`、`chevron-up`、`chevrons-up-down`、`circle-chevron-left`、`circle-chevron-right`、`circle-plus`、`copy`、`folder`、`folder-plus`、`list`、`smartphone`、`trash-2`）は、同じ Lucide の `1.24.0` から取った（2026-12-16）
- 上部バーの▼に使う `triangle` は、`1.91.0` から取った（2026-12-22）。塗りつぶして使うので、ほかと違い `fill="none"` を外し、CSS で下向きに回している
- 色の一覧の虹色の＋に使う `plus` は、`1.91.0` から取った（2026-12-22）
- 画像のアップロード（E0）の雲と矢印に使う `cloud-upload` と、ヒントの電球に使う `lightbulb` は、`1.91.0` から取った（2026-12-22）
- 左のステップ表示に乗せたときの編集のアイコン `square-pen` は、`1.91.0` から取った（2026-12-22）
- STEP③のタイルに使う6個（`calendar-heart`、`clipboard-list`、`flag`、`monitor`、`share-2`、`waypoints`）は、`1.91.0` から取った（2026-12-22）
- ライセンス：ISC。Feather 由来の一部のアイコン（check、chevron-*、database、info、search、upload、x など）は MIT。どちらも商用利用でき、著作権表示と許諾表示を残せばよい（全文は下）
- 使い方：`sprite.svg` に必要な分だけをまとめ、`<svg><use href="…/sprite.svg#bell"></use></svg>` で呼び出す。線の太さはファイルから外し、CSS（`stroke-width`）で決めている。UIは 1.75（docs/05 の7章）、メニュー画像は 1.75 の1段階（太さは選べない。ログ #99）
- 収録しているアイコン：
  - `arrow-down-up`
  - `arrow-left-right`
  - `ban`
  - `bell`
  - `book-open`
  - `calendar`
  - `calendar-check`
  - `calendar-heart`
  - `camera`
  - `car`
  - `chart-column`
  - `check`
  - `chevron-down`
  - `chevron-left`
  - `chevron-right`
  - `chevron-up`
  - `chevrons-up-down`
  - `chevrons-up-down-filled`（`chevrons-up-down` の2本の線を閉じて中を塗ったもの。形は同じ。一覧の並べ替え用）
  - `chevrons-up-filled`・`chevrons-down-filled`（上の片方ずつ。並べ替えたあとの向き）
  - `circle-check`
  - `circle-chevron-left`
  - `circle-chevron-right`
  - `circle-exclamation-point`
  - `circle-plus`
  - `circle-question-mark`
  - `circle-x`
  - `clipboard-list`
  - `clock`
  - `clock-arrow-up`
  - `coffee`
  - `copy`
  - `credit-card`
  - `dumbbell`
  - `ellipsis`
  - `face-slightly-smiling`
  - `file-text`
  - `flag`
  - `flower-2`
  - `folder`
  - `folder-plus`
  - `gift`
  - `graduation-cap`
  - `heart`
  - `house`
  - `image`
  - `info`
  - `list`
  - `log-out`
  - `mail`
  - `map-pin`
  - `message-circle`
  - `message-circle-more`
  - `messages-square`
  - `monitor`
  - `network`
  - `newspaper`
  - `notepad-text`
  - `percent`
  - `phone`
  - `plus`
  - `qr-code`
  - `scissors`
  - `search`
  - `send`
  - `share-2`
  - `shopping-bag`
  - `smartphone`
  - `sparkles`
  - `square-menu`
  - `star`
  - `stethoscope`
  - `store`
  - `table`
  - `tag`
  - `ticket`
  - `trash-2`
  - `triangle`
  - `triangle-exclamation-point`
  - `upload`
  - `user-round`
  - `user-round-plus`
  - `users`
  - `utensils`
  - `volume-1`
  - `wallet`
  - `waypoints`
  - `wrench`
  - `x`

### ライセンス全文

```
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
