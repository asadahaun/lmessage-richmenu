// ルーター：URL のハッシュ（#s1〜#s7、#e0、#e1）で画面を切り替える。
// 見た目は変えず、hidden・href・aria-current・data-status の付け外しだけを行う（docs/07 の4-1）。
import { initSidebar } from './sidebar.js';

// screen：表示する <section>、step：左のステップ表示の現在地（編集画面以外は null）、dialog：上に開くモーダル
const ROUTES = {
  s1: { screen: 's1', step: 1 },
  s2: { screen: 's2', step: 1 },
  s3: { screen: 's2', step: 1, dialog: 's3' },
  s4: { screen: 's4', step: 2 },
  s5: { screen: 's5', step: 3 },
  s6: { screen: 's5', step: 3, dialog: 's6' },
  s7: { screen: 's7', step: null },
  e0: { screen: 'e0', step: 1 },
  e1: { screen: 'e1', step: 1 },
};
const DEFAULT_ROUTE = 's1';
const APP_TITLE = 'リッチメニュー 編集 | L Message 改善案プロトタイプ';

const editorView = document.getElementById('editor-view');
const screens = document.querySelectorAll('section[data-screen]');
const steps = document.querySelectorAll('.c-stepper__item');
const dialogs = document.querySelectorAll('dialog[data-screen]');

const currentId = () => location.hash.slice(1);

function render({ moveFocus }) {
  const id = currentId();
  const route = ROUTES[id];
  if (!route) {
    // 不明なハッシュやハッシュなしは S1 にする（履歴は増やさない）
    location.replace(`#${DEFAULT_ROUTE}`);
    return;
  }

  for (const screen of screens) {
    screen.hidden = screen.id !== route.screen;
  }
  editorView.hidden = route.step === null;
  updateStepper(route.step);
  updateDialogs(route.dialog);

  const page = document.getElementById(route.dialog ?? route.screen);
  document.title = `${page.dataset.screen} | ${APP_TITLE}`;

  // 画面が切り替わったことを読み上げで伝えるため、見出しにフォーカスを移す。
  // モーダルは showModal() が中にフォーカスを移すので何もしない
  if (moveFocus && !route.dialog) {
    page.querySelector('[tabindex="-1"]')?.focus();
  }
}

// 現在のステップに aria-current、完了済みのステップだけをクリックできるようにする（docs/04）
function updateStepper(current) {
  for (const item of steps) {
    const step = Number(item.dataset.step);
    const link = item.querySelector('.c-stepper__link');
    const done = current !== null && step < current;

    if (step === current) {
      link.setAttribute('aria-current', 'step');
    } else {
      link.removeAttribute('aria-current');
    }
    if (done) {
      link.setAttribute('href', link.dataset.target);
    } else {
      link.removeAttribute('href');
    }
    item.dataset.status = step === current ? 'current' : done ? 'done' : 'todo';
  }
}

function updateDialogs(openId) {
  for (const dialog of dialogs) {
    if (dialog.id === openId && !dialog.open) {
      dialog.showModal();
    } else if (dialog.id !== openId && dialog.open) {
      dialog.close();
    }
  }
}

// Esc や「キャンセル」でモーダルが閉じたら、下の画面のハッシュに戻す
for (const dialog of dialogs) {
  dialog.addEventListener('close', () => {
    if (currentId() === dialog.id) {
      location.replace(`#${ROUTES[dialog.id].screen}`);
    }
  });
}

window.addEventListener('hashchange', () => render({ moveFocus: true }));
render({ moveFocus: false });
initSidebar();
