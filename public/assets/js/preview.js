// メニュー画像の描画。スマホプレビューとテンプレートのサムネイルで同じものを使う。
// HTML を文字列で組み立てず、index.html の <template> を複製して、属性と textContent だけを書き換える（docs/07）。
// 大きさは CSS のコンテナ単位（cqi）で決まるので、置く場所の幅に合わせて文字もアイコンも縮む。
import { isActionSet } from './actions.js';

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

// 値が変わったときだけ属性を書き換える。<use href> や <img src> は、同じ値でも書き直すと絵を読み直し、
// 一瞬消えてチカチカする（スライダーを動かしている間など。ログ #107）
export function setAttr(el, name, value) {
  if (el.getAttribute(name) !== value) el.setAttribute(name, value);
}

// data-* を、値があれば付け、無ければ外す（変わったときだけ）
function setData(el, key, value) {
  if (value === null || value === undefined) delete el.dataset[key];
  else if (el.dataset[key] !== value) el.dataset[key] = value;
}

// 文字も、変わったときだけ書き換える
export function setText(el, text) {
  if (el.textContent !== text) el.textContent = text;
}

// root は <span class="p-menu"><span class="p-menu__grid"></span></span>
// selected：選んでいる部品（S2 は 'buttons'（すべてのボタン）か 'bg' か areas の番号、S4 は areas の番号）。S2 はほかを薄く暗くし、S4 は枠で示す
// taps：S4 のタップエリアの表示。エリアに番号と設定状況（data-number、data-status）を付ける
// エリアの数が同じなら、前に作った要素をそのまま使い、属性と文字だけを書き換える（作り直すと絵がチカチカする。ログ #107）
export function renderMenu(root, menu, { selected = null, taps = false } = {}) {
  root.dataset.layout = menu.layout;
  // テンプレートの見た目：背景の絵、写真の上の看板の出し方と位置、文字の形、飾り（templates.js の TEMPLATES）
  setData(root, 'photo', menu.photo);
  setData(root, 'headStyle', menu.headStyle);
  setData(root, 'headPlace', menu.headPlace);
  setData(root, 'fontHead', menu.font.head);
  setData(root, 'fontLabel', menu.font.label);
  setData(root, 'deco', menu.deco);
  paintColor(root, menu.bg);
  root.toggleAttribute('data-selected', selected === 'bg');
  root.toggleAttribute('data-has-selection', selected !== null); // S2 は、選んでいる部品のほかを薄く暗くする（ログ #99）

  const grid = root.querySelector('.p-menu__grid');
  let nodes = [...grid.children];
  if (nodes.length !== menu.areas.length) {
    nodes = menu.areas.map(() => areaTemplate.content.firstElementChild.cloneNode(true));
    grid.replaceChildren(...nodes);
  }

  menu.areas.forEach((area, index) => {
    const node = nodes[index];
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
      node.dataset.status = isActionSet(area.action) ? 'set' : 'unset';
    }
    paintColor(node.querySelector('.p-menu__fg'), area.colors.fg);
    paintColor(node.querySelector('.p-menu__icon'), area.colors.icon ?? area.colors.fg); // アイコンだけ別の色にできる（ログ #99）

    // 自分の画像（看板のロゴ、ボタンのアイコン）があれば、アイコンの代わりに出す
    const icon = node.querySelector('.p-menu__icon');
    const image = node.querySelector('.p-menu__img');
    if (area.icon) setAttr(icon.querySelector('use'), 'href', `${SPRITE}#${area.icon}`);
    icon.toggleAttribute('hidden', Boolean(area.image) || !area.icon); // 看板のアイコンは外せる
    image.hidden = !area.image;
    if (area.image) setAttr(image, 'src', area.image);

    setText(node.querySelector('.p-menu__label'), area.label);
    const sub = node.querySelector('.p-menu__sub');
    setText(sub, area.sub ?? '');
    sub.hidden = !area.sub;
  });
}
