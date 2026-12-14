// メニュー画像の描画。スマホプレビューとテンプレートのサムネイルで同じものを使う。
// HTML を文字列で組み立てず、index.html の <template> を複製して、属性と textContent だけを書き換える（docs/07）。
// 大きさは CSS のコンテナ単位（cqi）で決まるので、置く場所の幅に合わせて文字もアイコンも縮む。
import { partName } from './templates.js';

export const SPRITE = '../assets/icons/sprite.svg';
const areaTemplate = document.getElementById('tpl-menu-area');

// root は <span class="p-menu"><span class="p-menu__grid"></span></span>
// selected：S2 で編集中の部品（'bg' か areas の番号）。枠と名前のラベルで示す
export function renderMenu(root, menu, { selected = null } = {}) {
  root.dataset.layout = menu.layout;
  root.dataset.color = menu.bg;
  root.dataset.iconStyle = menu.iconStyle ?? 'line';
  root.dataset.iconStroke = menu.iconStroke ?? 'normal';
  root.toggleAttribute('data-selected', selected === 'bg');
  root.dataset.partName = partName(menu, 'bg');

  const areas = menu.areas.map((area, index) => {
    const node = areaTemplate.content.firstElementChild.cloneNode(true);
    node.dataset.index = index;
    node.dataset.kind = area.kind;
    node.dataset.color = area.colors.bg;
    node.dataset.border = area.border ? 'on' : 'off';
    node.dataset.radius = area.radius;
    node.dataset.partName = partName(menu, index);
    node.toggleAttribute('data-selected', selected === index);
    node.querySelector('.p-menu__fg').dataset.color = area.colors.fg;

    // 自分の画像（看板のロゴ、ボタンのアイコン）があれば、アイコンの代わりに出す
    const icon = node.querySelector('.p-menu__icon');
    const image = node.querySelector('.p-menu__img');
    icon.querySelector('use').setAttribute('href', `${SPRITE}#${area.icon}`);
    icon.toggleAttribute('hidden', Boolean(area.image));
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
