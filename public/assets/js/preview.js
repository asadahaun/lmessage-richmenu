// メニュー画像の描画。スマホプレビューとテンプレートのサムネイルで同じものを使う。
// HTML を文字列で組み立てず、index.html の <template> を複製して、属性と textContent だけを書き換える（docs/07）。
// 大きさは CSS のコンテナ単位（cqi）で決まるので、置く場所の幅に合わせて文字もアイコンも縮む。
export const SPRITE = '../assets/icons/sprite.svg';
const areaTemplate = document.getElementById('tpl-menu-area');

// 色を要素に当てる（ログ #102）。color はメニュー用の12色の名前（tokens.css の --menu-color-*）か、自由に選んだ '#rrggbb'。
// 12色は data-color で CSS から当てる。自由な色は前もって CSS に書いておけないので、ここだけは CSS の変数 --menu-color を
// JS で入れる。docs/07 の4-1 の例外で、使ってよいのはこの関数だけ（利用者が作るメニュー画像の色に限る）
export const isCustomColor = (color) => color.startsWith('#');
export function paintColor(el, color) {
  if (isCustomColor(color)) {
    delete el.dataset.color;
    el.style.setProperty('--menu-color', color); // 4-1 の例外（ログ #102）
  } else {
    el.style.removeProperty('--menu-color'); // 4-1 の例外（ログ #102）
    el.dataset.color = color;
  }
}

// root は <span class="p-menu"><span class="p-menu__grid"></span></span>
// selected：選んでいる部品（S2 は 'buttons'（すべてのボタン）か 'bg' か areas の番号、S4 は areas の番号）。S2 はほかを薄く暗くし、S4 は枠で示す
// taps：S4 のタップエリアの表示。エリアに番号と設定状況（data-number、data-status）を付ける
export function renderMenu(root, menu, { selected = null, taps = false } = {}) {
  root.dataset.layout = menu.layout;
  paintColor(root, menu.bg);
  root.toggleAttribute('data-selected', selected === 'bg');
  root.toggleAttribute('data-has-selection', selected !== null); // S2 は、選んでいる部品のほかを薄く暗くする（ログ #99）

  const areas = menu.areas.map((area, index) => {
    const node = areaTemplate.content.firstElementChild.cloneNode(true);
    node.dataset.index = index;
    node.dataset.kind = area.kind;
    paintColor(node, area.colors.bg);
    node.dataset.border = area.border ? 'on' : 'off';
    node.dataset.borderWidth = String(area.borderWidth ?? 2); // 1〜5（ログ #105）
    node.dataset.radius = String(area.radius ?? 0); // 0〜10（ログ #105）
    paintColor(node.querySelector('.p-menu__border'), area.colors.border ?? area.colors.fg);
    node.toggleAttribute('data-selected', selected === index || (selected === 'buttons' && area.kind === 'button'));
    if (taps) {
      node.dataset.number = String(index + 1);
      node.dataset.status = area.action ? 'set' : 'unset';
    }
    paintColor(node.querySelector('.p-menu__fg'), area.colors.fg);
    paintColor(node.querySelector('.p-menu__icon'), area.colors.icon ?? area.colors.fg); // アイコンだけ別の色にできる（ログ #99）

    // 自分の画像（看板のロゴ、ボタンのアイコン）があれば、アイコンの代わりに出す
    const icon = node.querySelector('.p-menu__icon');
    const image = node.querySelector('.p-menu__img');
    if (area.icon) icon.querySelector('use').setAttribute('href', `${SPRITE}#${area.icon}`);
    icon.toggleAttribute('hidden', Boolean(area.image) || !area.icon); // 看板のアイコンは外せる
    image.hidden = !area.image;
    if (area.image) image.src = area.image;

    node.querySelector('.p-menu__label').textContent = area.label;
    const sub = node.querySelector('.p-menu__sub');
    sub.textContent = area.sub ?? '';
    sub.hidden = !area.sub;
    return node;
  });

  root.querySelector('.p-menu__grid').replaceChildren(...areas);
}
