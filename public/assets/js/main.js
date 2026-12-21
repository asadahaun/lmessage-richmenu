// ルーター：URL のハッシュ（#s1〜#s7、#e0、#e1）で画面を切り替える。
// 見た目は変えず、hidden・href・aria-current・data-status の付け外しだけを行う（docs/07 の4-1）。
import { initEditor } from './editor.js';
import { initSidebar } from './sidebar.js';
import { initNewDialog } from './screens/s1-new.js';
import { initEditScreen } from './screens/s2-edit.js';
import { initTemplatePicker } from './screens/s2-template.js';
import { initIconDialog } from './screens/s3-icon.js';
import { initAreaScreen } from './screens/s4-area.js';
import { initSettingsScreen } from './screens/s5-settings.js';
import { initConfirmDialog } from './screens/s6-confirm.js';
import { initListScreen } from './screens/s7-list.js';
import { initUploadScreen } from './screens/e0-upload.js';
import { initGoToUnset } from './publish.js';
import { getState, setState } from './state.js';

// screen：表示する <section>、step：左のステップ表示の現在地（編集画面以外は null）、dialog：上に開くモーダル
const ROUTES = {
  s1: { screen: 's7', step: null, dialog: 's1' }, // 新規作成は一覧の上に開く（ログ #84）
  s2: { screen: 's2', step: 1 },
  s3: { screen: 's2', step: 1, dialog: 's3' },
  s4: { screen: 's4', step: 2 },
  s5: { screen: 's5', step: 3 },
  s6: { screen: 's5', step: 3, dialog: 's6' },
  s7: { screen: 's7', step: null },
  // アップロードした画像で先に進む流れは無いので、先のステップには進めない（ログ #47）
  e0: { screen: 'e0', step: 1, isUpload: true },
  e1: { screen: 'e0', step: 1, isUpload: true }, // E0 の画面にエラーの通知を出した状態（ログ #46）
};
const DEFAULT_ROUTE = 's7'; // 今の管理画面と同じく、一覧から始める（ログ #75）
const APP_TITLE = 'リッチメニュー 編集 | L Message 改善案プロトタイプ';

const loadNotice = document.querySelector('[data-load-notice]');
const editorView = document.getElementById('editor-view');
const screens = document.querySelectorAll('section[data-screen]');
const steps = document.querySelectorAll('.c-stepper__item');
const dialogs = document.querySelectorAll('dialog[data-screen]');

const currentId = () => location.hash.slice(1);
// 画面の要素の id は「screen-〈ハッシュ〉」。ハッシュと同じ id にするとブラウザがその要素まで自動でスクロールするため
const screenEl = (routeId) => document.getElementById(`screen-${routeId}`);
const routeIdOf = (el) => el.id.replace('screen-', '');
let previousRoute = null;
const openers = new WeakMap(); // モーダルごとに、それを開いた要素
let pendingOpener = null;

function render({ moveFocus }) {
  const id = currentId();
  const route = ROUTES[id];
  if (!route) {
    // 不明なハッシュやハッシュなしは一覧にする（履歴は増やさない）
    location.replace(`#${DEFAULT_ROUTE}`);
    return;
  }

  for (const screen of screens) {
    screen.hidden = routeIdOf(screen) !== route.screen;
  }
  editorView.hidden = route.step === null;
  updateStepper(route);

  // 画面ごとの準備（S2 で編集中のメニューを用意する、S3 で対象のボタンを決める など）。
  // モーダルを開く前に知らせるので、開いたときには中身がそろっている
  window.dispatchEvent(new CustomEvent('routechange', { detail: { id, route } }));
  updateDialogs(route.dialog);

  const page = screenEl(route.dialog ?? route.screen);
  document.title = `${page.dataset.screen} | ${APP_TITLE}`;

  // フォーカスの移し先（モーダルを開いたときは showModal() が中に移すので何もしない）
  // - モーダルを閉じて同じ画面に戻ったとき：モーダルを開いた要素に戻す
  // - 別の画面に切り替わったとき：読み上げで切り替えが伝わるよう、その画面の見出しに移す
  // ハッシュの書き換えでブラウザが #s2 などの要素へ移動するとフォーカスが外れるため、
  // 書き換えが終わったあとのここで移す
  // 最初に開いたときは、まだ切り替えではないので移さない（見出しに枠が付いて見えるため）
  if (moveFocus && previousRoute && !route.dialog) {
    const closedDialog = previousRoute.screen === route.screen ? previousRoute.dialog : null;
    if (closedDialog) {
      openers.get(screenEl(closedDialog))?.focus();
    } else if (previousRoute.screen !== route.screen) {
      window.scrollTo({ top: 0 }); // 前の画面の下のほうから、新しい画面の先頭に戻す
      page.querySelector('[tabindex="-1"]')?.focus({ preventScroll: true });
    }
  }
  previousRoute = route;
  loadNotice.hidden = true; // 最後まで画面を組み立てられたときだけ、読み込めないときのお知らせを隠す
}

// 現在のステップに aria-current を付け、一度開いたステップはクリックで行き来できるようにする（docs/04、ログ #67）
function updateStepper({ step: current, isUpload }) {
  if (current > getState().reachedStep) setState({ reachedStep: current });
  const reached = isUpload ? current : getState().reachedStep;

  for (const item of steps) {
    const step = Number(item.dataset.step);
    const link = item.querySelector('.c-stepper__link');
    const isOpen = current !== null && step !== current && step <= reached;

    if (step === current) {
      link.setAttribute('aria-current', 'step');
    } else {
      link.removeAttribute('aria-current');
    }
    if (isOpen) {
      link.setAttribute('href', link.dataset.target);
    } else {
      link.removeAttribute('href');
    }
    // いちばん先のステップは、開いただけで終えていないので、チェックではなく番号のまま見せる
    const other = step < reached ? 'done' : 'open';
    item.dataset.status = step === current ? 'current' : isOpen ? other : 'todo';
  }
}

function updateDialogs(openId) {
  for (const dialog of dialogs) {
    const id = routeIdOf(dialog);
    if (id === openId && !dialog.open) {
      openers.set(dialog, pendingOpener ?? document.activeElement);
      pendingOpener = null;
      dialog.showModal();
    } else if (id !== openId && dialog.open) {
      dialog.close();
    }
  }
}

// Esc や「キャンセル」でモーダルが閉じたら、下の画面のハッシュに戻す。
// 開いた要素へのフォーカスの戻しは、ハッシュが変わったあとの render() で行う
for (const dialog of dialogs) {
  dialog.addEventListener('close', () => {
    const id = routeIdOf(dialog);
    if (currentId() === id) {
      location.replace(`#${ROUTES[id].screen}`);
    }
  });
}

// モーダルを開くリンクが押されたら、その要素を覚えておく。
// ハッシュが変わるとブラウザがフォーカスを外すため、showModal() の時点ではもう分からない
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link && ROUTES[link.hash.slice(1)]?.dialog) {
    pendingOpener = link;
  }
});

window.addEventListener('hashchange', () => render({ moveFocus: true }));
initEditor();
initNewDialog();
initEditScreen();
initTemplatePicker();
initIconDialog();
initAreaScreen();
initSettingsScreen();
initConfirmDialog();
initListScreen();
initUploadScreen();
initGoToUnset();
render({ moveFocus: false });
initSidebar();
