// 保存して友だちに表示する流れ（S5 → S6 → S7）で共通に使う、ルールによるチェックと表示の操作。
// 判定はルールだけで、AIは使わない（意思決定ログ #6）。
import { areaName, unsetAreas } from './templates.js';
import { menuName, restoredText, saveMenu } from './library.js';
import { getState, setState } from './state.js';

// 表示前のチェック。
// unset：アクションが未設定のエリアの番号、templates：送信先のテンプレートの件数、
// replaces：入れ替わる、いま表示中のメニューの名前（入れ替わらなければ null）
export function publishChecks() {
  const { menu, editingId, publishedId, library } = getState();
  const unset = menu ? unsetAreas(menu) : [];
  const published = library.find((item) => item.id === publishedId);
  return {
    unset,
    unsetLabel: unset.map((index) => `エリア${index + 1}「${areaName(menu, index)}」`).join('、'),
    templates: menu ? menu.areas.filter((area) => area.action?.type === 'template').length : 0,
    replaces: published && published.id !== editingId ? published.name : null,
  };
}

// S6 を出すか：未設定のエリアがあるか、いま表示中のメニューと入れ替わるとき（docs/04）
export function needsConfirm() {
  const { unset, replaces } = publishChecks();
  return unset.length > 0 || replaces !== null;
}

export function publish() {
  const previousId = getState().publishedId;
  const id = saveMenu({ isDraft: false });
  setState({
    publishedId: id,
    notice: {
      text: `「${menuName()}」を友だちに表示しました`,
      // 同じメニューをもう一度表示したときは、戻す先がないので「元に戻す」を出さない
      undo: previousId === id ? null : { patch: { publishedId: previousId }, text: restoredText(previousId) },
    },
  });
}

// 「STEP②で設定する」「STEP②に戻って設定する」：S4 を最初の未設定のエリアを選んだ状態で開く
export function initGoToUnset() {
  document.addEventListener('click', (event) => {
    if (!event.target.closest('[data-go-unset]')) return;
    const [first] = publishChecks().unset;
    if (first !== undefined) setState({ selectedArea: first });
  });
}
