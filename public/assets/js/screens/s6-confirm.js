// S6 表示前の確認（docs/04。モーダル、S5 の上に開く）。
// 当てはまるものだけを出す：いま表示中のメニューとの入れ替わり、アクションが未設定のエリア。
// 中身は開く前（routechange）に入れるので、showModal() の時点でそろっている。
import { AUDIENCE_NAMES, publish, publishChecks } from '../publish.js';
import { getState } from '../state.js';

export function initConfirmDialog() {
  const dialog = document.getElementById('screen-s6');
  const replaceItem = dialog.querySelector('[data-confirm="replace"]');
  const unsetItem = dialog.querySelector('[data-confirm="unset"]');
  const backLink = dialog.querySelector('[data-go-unset]');
  const cancelForm = dialog.querySelector('[data-confirm-cancel]');

  window.addEventListener('routechange', (event) => {
    if (event.detail.id !== 's6') return;
    const { unset, unsetLabel, replaces } = publishChecks();

    replaceItem.hidden = replaces === null;
    dialog.querySelector('[data-confirm-current]').textContent = replaces ?? '';
    dialog.querySelector('[data-confirm-audience]').textContent = AUDIENCE_NAMES[getState().settings.audience];

    unsetItem.hidden = unset.length === 0;
    unsetItem.textContent = `${unsetLabel}はアクションが未設定です。タップしても何も起きません。`;

    // 未設定があれば STEP② に戻れるようにし、なければ「キャンセル」だけにする
    backLink.hidden = unset.length === 0;
    cancelForm.hidden = unset.length > 0;
  });

  dialog.querySelector('[data-publish-confirm]').addEventListener('click', () => publish());
}
