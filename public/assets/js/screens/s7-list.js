// S7 表示完了（docs/04）。リッチメニュー一覧に戻り、表示中のメニューにバッジを付ける。
// 下部のトースト「『メインメニュー』を友だちに表示しました」は5秒で消え、「元に戻す」で表示を戻せる。
import { AUDIENCE_NAMES, menuName, undoPublish } from '../publish.js';
import { getState, setState, subscribe } from '../state.js';

const TOAST_MS = 5000;

export function initListScreen() {
  const screen = document.getElementById('screen-s7');
  const rows = screen.querySelectorAll('[data-menu-row]');
  const toast = screen.querySelector('[data-toast]');
  const toastText = screen.querySelector('[data-toast-text]');
  const undoButton = screen.querySelector('[data-toast-undo]');

  // ---------- トースト ----------
  let timer = null;
  const hideToast = () => {
    toast.hidden = true;
    clearTimeout(timer);
    setState({ justPublished: null });
  };
  const startTimer = () => {
    clearTimeout(timer);
    timer = setTimeout(hideToast, TOAST_MS);
  };
  const showToast = (text, { undo }) => {
    toastText.textContent = text;
    undoButton.hidden = !undo;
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
    const { previous } = getState().justPublished;
    undoPublish();
    // 押したボタンは消えるので、フォーカスは一覧の見出しに移す
    screen.querySelector('#s7-title').focus();
    showToast(previous ? `表示を元に戻しました（「${previous}」を表示中）` : '表示を元に戻しました', { undo: false });
  });

  // 表示した直後に S7 に来たときだけトーストを出す（#s7 を直接開いたときは出さない）
  window.addEventListener('routechange', (event) => {
    const { justPublished } = getState();
    if (event.detail.id === 's7' && justPublished) {
      showToast(`「${justPublished.name}」を友だちに表示しました`, { undo: true });
    } else if (event.detail.id !== 's7' && !toast.hidden) {
      hideToast();
    }
  });

  // ---------- 一覧 ----------
  subscribe(({ published, settings }) => {
    for (const row of rows) {
      const nameCell = row.querySelector('td');
      if (row.dataset.menuRow === 'menu') {
        nameCell.querySelector('[data-menu-name]').textContent = menuName();
        row.querySelector('[data-audience-label]').textContent = AUDIENCE_NAMES[settings.audience];
      }
      const shown = nameCell.textContent.trim() === published;
      const status = row.querySelector('[data-status-label]');
      status.dataset.status = shown ? 'on' : 'off';
      status.textContent = shown ? '表示中' : '非表示';
    }
  });
}
