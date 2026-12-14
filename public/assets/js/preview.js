// メニュー画像の描画。スマホプレビューとテンプレートのサムネイルで同じものを使う。
// HTML を文字列で組み立てず、index.html の <template> を複製して、属性と textContent だけを書き換える（docs/07）。
// 大きさは CSS のコンテナ単位（cqi）で決まるので、置く場所の幅に合わせて文字もアイコンも縮む。

const SPRITE = '../assets/icons/sprite.svg';
const areaTemplate = document.getElementById('tpl-menu-area');

// root は <span class="p-menu"><span class="p-menu__grid"></span></span>
export function renderMenu(root, template) {
  root.dataset.layout = template.layout;
  root.dataset.color = template.bg;

  const areas = template.areas.map((area) => {
    const node = areaTemplate.content.firstElementChild.cloneNode(true);
    node.dataset.kind = area.kind;
    node.dataset.color = area.colors.bg;
    node.querySelector('.p-menu__fg').dataset.color = area.colors.fg;
    node.querySelector('use').setAttribute('href', `${SPRITE}#${area.icon}`);
    node.querySelector('.p-menu__label').textContent = area.label;

    const sub = node.querySelector('.p-menu__sub');
    sub.textContent = area.sub ?? '';
    sub.hidden = !area.sub;
    return node;
  });

  root.querySelector('.p-menu__grid').replaceChildren(...areas);
}
