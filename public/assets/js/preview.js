// メニュー画像の描画。スマホプレビューとテンプレートのサムネイルで同じものを使う。
// HTML を文字列で組み立てず、index.html の <template> を複製して、属性と textContent だけを書き換える（docs/07）。
// 大きさは CSS のコンテナ単位（cqi）で決まるので、置く場所の幅に合わせて文字もアイコンも縮む。
export const SPRITE = '../assets/icons/sprite.svg';
const areaTemplate = document.getElementById('tpl-menu-area');

// root は <span class="p-menu"><span class="p-menu__grid"></span></span>
// selected：選んでいる部品（S2 は 'bg' か areas の番号、S4 は areas の番号）。S2 はほかを薄く暗くし、S4 は枠で示す
// taps：S4 のタップエリアの表示。エリアに番号と設定状況（data-number、data-status）を付ける
export function renderMenu(root, menu, { selected = null, taps = false } = {}) {
  root.dataset.layout = menu.layout;
  root.dataset.color = menu.bg;
  root.toggleAttribute('data-selected', selected === 'bg');
  root.toggleAttribute('data-has-selection', selected !== null); // S2 は、選んでいる部品のほかを薄く暗くする（ログ #99）

  const areas = menu.areas.map((area, index) => {
    const node = areaTemplate.content.firstElementChild.cloneNode(true);
    node.dataset.index = index;
    node.dataset.kind = area.kind;
    node.dataset.color = area.colors.bg;
    node.dataset.border = area.border ? 'on' : 'off';
    node.dataset.radius = area.radius;
    node.toggleAttribute('data-selected', selected === index);
    if (taps) {
      node.dataset.number = String(index + 1);
      node.dataset.status = area.action ? 'set' : 'unset';
    }
    node.querySelector('.p-menu__fg').dataset.color = area.colors.fg;
    node.querySelector('.p-menu__icon').dataset.color = area.colors.icon ?? area.colors.fg; // アイコンだけ別の色にできる（ログ #99）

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
