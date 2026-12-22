// S1 新規作成（docs/04）。一覧の上に開くモーダルで、管理名・フォルダと、画像の作り方を選ぶ。
// テンプレートは S2 で選ぶ（ログ #83）。開け閉めとフォーカスの戻しは main.js が行う。
// カードの絵の動きは CSS だけで付ける（prototype.css）。ここでは絵の中のメニュー画像を描く
import { startNew } from '../library.js';
import { renderMenu } from '../preview.js';
import { setState, subscribe } from '../state.js';
import { buildTemplate, templatesOf } from '../templates.js';

// ここから戻ってきたときは、入れた中身を残す（ブラウザの「戻る」で作成ページから戻ったとき）
const BACK_FROM = new Set(['s2', 'e0', 'e1']);

// 絵の中のメニュー画像。data-new-thumb が数字なら、その業種の何番目のテンプレート、ほかはテンプレートの id（アップロードの絵は業種によらない）。
// data-demo-recolor があれば、ボタンをその色にする（「色が変わる」の絵）
function demoMenu(industry, { newThumb, demoRecolor }) {
  const id = /^\d$/.test(newThumb) ? templatesOf(industry)[Number(newThumb)].id : newThumb;
  const menu = buildTemplate(id);
  if (demoRecolor) {
    for (const area of menu.areas) {
      if (area.kind === 'button') area.colors = { bg: demoRecolor, fg: 'white', icon: 'white', border: 'white' };
    }
  }
  return menu;
}

export function initNewDialog() {
  const dialog = document.getElementById('screen-s1');
  const nameInput = dialog.querySelector('[data-new-name]');
  const nameCount = dialog.querySelector('[data-new-name-count]');
  const folderSelect = dialog.querySelector('[data-new-folder]');
  const topCheck = dialog.querySelector('[data-new-top]');
  const thumbs = dialog.querySelectorAll('[data-new-thumb]');

  // 「新規作成」で開いたら、前のメニューの管理名や編集を残さず、初めから作る（ログ #58）。
  // routechange はモーダルを開く前に届くので、開いたときには中身が初めの状態になっている
  let previousId = null;
  window.addEventListener('routechange', (event) => {
    const { id } = event.detail;
    if (id === 's1' && !BACK_FROM.has(previousId)) startNew();
    previousId = id;
  });

  // 管理名・フォルダは、編集画面の上の欄と同じ値を書き換える（editor.js）
  nameInput.addEventListener('input', () => setState({ name: nameInput.value }));
  folderSelect.addEventListener('change', () => setState({ folderId: folderSelect.value }));
  topCheck.addEventListener('change', () => setState({ addToTop: topCheck.checked }));

  let renderedFolders = null;
  let renderedIndustry = null;
  subscribe(({ name, folders, folderId, addToTop, industry }) => {
    if (nameInput.value !== name) nameInput.value = name;
    nameCount.textContent = String(name.length);
    if (folders !== renderedFolders) {
      folderSelect.replaceChildren(...folders.map((folder) => new Option(folder.name, folder.id)));
      renderedFolders = folders;
    }
    folderSelect.value = folderId;
    topCheck.checked = addToTop;

    // 絵の中のメニュー画像は、選んでいる業種のもの（業種が変わったときだけ描き直す）
    if (industry !== renderedIndustry) {
      for (const thumb of thumbs) {
        renderMenu(thumb, demoMenu(industry, thumb.dataset));
      }
      renderedIndustry = industry;
    }
  });
}
