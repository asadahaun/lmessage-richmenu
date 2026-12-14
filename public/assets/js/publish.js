// 保存して友だちに表示する流れ（S5 → S6 → S7）で共通に使う、ルールによるチェックと表示の操作。
// 判定はルールだけで、AIは使わない（意思決定ログ #6）。
import { areaName, unsetAreas } from './templates.js';
import { getState, setState } from './state.js';

export const AUDIENCE_NAMES = { all: 'すべての友だち', tag: 'タグで絞り込んだ友だち' };

// 上部の「管理名」。空のときは初期値の名前で扱う
export function menuName() {
  return document.getElementById('menu-name').value.trim() || 'メインメニュー';
}

// 表示前のチェック。
// unset：アクションが未設定のエリアの番号、templates：送信先のテンプレートの件数、
// replaces：入れ替わる、いま表示中のメニューの名前（入れ替わらなければ null）
export function publishChecks() {
  const { menu, published } = getState();
  const unset = menu ? unsetAreas(menu) : [];
  const name = menuName();
  return {
    unset,
    unsetLabel: unset.map((index) => `エリア${index + 1}「${areaName(menu, index)}」`).join('、'),
    templates: menu ? menu.areas.filter((area) => area.action?.type === 'template').length : 0,
    replaces: published && published !== name ? published : null,
  };
}

// S6 を出すか：未設定のエリアがあるか、いま表示中のメニューと入れ替わるとき（docs/04）
export function needsConfirm() {
  const { unset, replaces } = publishChecks();
  return unset.length > 0 || replaces !== null;
}

export function publish() {
  const name = menuName();
  setState({ published: name, justPublished: { name, previous: getState().published } });
}

export function undoPublish() {
  const { justPublished } = getState();
  if (justPublished) setState({ published: justPublished.previous, justPublished: null });
}

// 「STEP②で設定する」「STEP②に戻って設定する」：S4 を最初の未設定のエリアを選んだ状態で開く
export function initGoToUnset() {
  document.addEventListener('click', (event) => {
    if (!event.target.closest('[data-go-unset]')) return;
    const [first] = publishChecks().unset;
    if (first !== undefined) setState({ selectedArea: first });
  });
}
