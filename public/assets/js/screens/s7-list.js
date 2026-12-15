// S7 リッチメニュー一覧（docs/04）。表示中・下書きを状態の列に出す。
// 公開や下書き保存のあとにここへ戻り、下部のトーストで結果を伝える。トーストは5秒で消え、公開のあとは「元に戻す」で表示を戻せる。
import { AUDIENCE_NAMES } from '../publish.js';
import { hasUnsavedChanges, openMenu, saveDraft, startNew } from '../library.js';
import { getState, setState, subscribe } from '../state.js';

const TOAST_MS = 5000;

export function initListScreen() {
  const screen = document.getElementById('screen-s7');
  const rowsRoot = screen.querySelector('[data-menu-rows]');
  const rowTemplate = document.getElementById('tpl-menu-row');
  const toast = screen.querySelector('[data-toast]');
  const toastText = screen.querySelector('[data-toast-text]');
  const undoButton = screen.querySelector('[data-toast-undo]');

  // ---------- トースト ----------
  let timer = null;
  let undoTo = null;
  const hideToast = () => {
    toast.hidden = true;
    clearTimeout(timer);
  };
  const startTimer = () => {
    clearTimeout(timer);
    timer = setTimeout(hideToast, TOAST_MS);
  };
  const showToast = (notice) => {
    toastText.textContent = notice.text;
    undoTo = notice.undoTo;
    undoButton.hidden = !undoTo;
    toast.hidden = false;
    startTimer();
  };

  // 読んでいる途中や「元に戻す」を押そうとしている間は消さない（WCAG 2.2.1）
  toast.addEventListener('mouseenter', () => clearTimeout(timer));
  toast.addEventListener('focusin', () => clearTimeout(timer));
  toast.addEventListener('mouseleave', () => {
    if (!toast.contains(document.activeElement)) startTimer();
  });
  toast.addEventListener('focusout', (event) => {
    if (!toast.contains(event.relatedTarget)) startTimer();
  });

  undoButton.addEventListener('click', () => {
    setState({ publishedId: undoTo });
    const { name } = getState().library.find((item) => item.id === undoTo);
    // 押したボタンは消えるので、フォーカスは一覧の見出しに移す
    screen.querySelector('#s7-title').focus();
    showToast({ text: `表示を元に戻しました（「${name}」を表示中）`, undoTo: null });
  });

  window.addEventListener('routechange', (event) => {
    if (event.detail.id !== 's7') {
      hideToast();
      return;
    }
    // サイドメニューなどで編集の途中に離れたときも、消さずに下書きにする（ログ #59）
    if (hasUnsavedChanges()) saveDraft();
    const { notice } = getState();
    if (notice) {
      setState({ notice: null });
      showToast(notice);
    }
  });

  // ---------- 一覧 ----------
  // リンク（#s1・#s2）で画面が切り替わる前に、編集する中身を用意する
  screen.querySelector('[data-menu-new]').addEventListener('click', startNew);
  rowsRoot.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-id]');
    if (link) openMenu(link.dataset.id);
  });

  let renderedLibrary = null;
  let renderedPublishedId = null;

  subscribe(({ library, publishedId }) => {
    if (library === renderedLibrary && publishedId === renderedPublishedId) return;
    rowsRoot.replaceChildren(...library.map((item) => {
      const row = rowTemplate.content.firstElementChild.cloneNode(true);
      const link = row.querySelector('[data-name]');
      link.textContent = item.name;
      if (item.content) {
        link.href = '#s2';
        link.dataset.id = item.id;
      } else {
        link.title = 'このプロトタイプでは用意していません';
      }
      const shown = item.id === publishedId;
      const status = row.querySelector('[data-status-label]');
      status.dataset.status = shown ? 'on' : 'off';
      status.textContent = shown ? '表示中' : item.isDraft ? '下書き' : '非表示';
      row.querySelector('[data-pending]').hidden = !(shown && item.isDraft);
      row.querySelector('[data-audience-label]').textContent = AUDIENCE_NAMES[item.audience];
      row.querySelector('[data-updated]').textContent = item.updated;
      return row;
    }));
    renderedLibrary = library;
    renderedPublishedId = publishedId;
  });
}
