// S6 表示前の確認（docs/04。モーダル、S5 の上に開く）。表示する前に毎回出す（ログ #114）。
// これから表示するメニューの絵と、管理名・表示先・すぐ切り替わることをいつも出し、
// アクションが未設定のエリアがあれば件数を赤枠で足す（ログ #115・#117）。
// 未設定があるときは、緑の主ボタンを「STEP③に戻って設定する」にし、「このまま表示する」を白に下げる。
// いま表示中のメニューとの入れ替わりは書かない（すぐ切り替わることで伝わる。ログ #115）
// 中身は開く前（routechange）に入れるので、showModal() の時点でそろっている。
import { menuName } from '../library.js';
import { publish, publishChecks } from '../publish.js';
import { renderMenu } from '../preview.js';
import { getState } from '../state.js';

export function initConfirmDialog() {
  const dialog = document.getElementById('screen-s6');
  const unsetItem = dialog.querySelector('[data-confirm="unset"]');
  const publishLink = dialog.querySelector('[data-publish-confirm]');
  const menuPreview = dialog.querySelector('[data-confirm-menu]');
  const backLink = dialog.querySelector('[data-go-unset]');
  const cancelForm = dialog.querySelector('[data-confirm-cancel]');

  window.addEventListener('routechange', (event) => {
    if (event.detail.id !== 's6') return;
    const { unset } = publishChecks();
    const hasUnset = unset.length > 0;
    dialog.querySelector('[data-confirm-name]').textContent = menuName();
    const { menu } = getState();
    if (menu) renderMenu(menuPreview, menu);

    unsetItem.hidden = unset.length === 0;
    dialog.querySelector('[data-confirm-unset-title]').textContent = `アクションが未設定のエリアが${unset.length}件あります`;

    // 未設定があれば：「このまま表示する」（白）と「STEP③に戻って設定する」（緑）。なければ：「キャンセル」と「表示する」（緑）
    backLink.hidden = !hasUnset;
    cancelForm.hidden = hasUnset;
    publishLink.textContent = hasUnset ? 'このまま表示する' : '表示する';
    publishLink.classList.toggle('c-button--primary', !hasUnset);
  });

  // 確認を開いた履歴を、行き先で置きかえる。進んだあとにブラウザで戻っても、確認がまた開かず STEP④ に戻る（ログ #68）
  for (const link of dialog.querySelectorAll('.c-modal__footer a')) {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      if (link.matches('[data-publish-confirm]')) publish();
      location.replace(link.hash);
    });
  }
}
