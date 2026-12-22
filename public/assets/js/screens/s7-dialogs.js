// 一覧（S7）から開くモーダル：表示・停止、設定済みアクション、フォルダの追加、一括フォルダ変更、削除の確認。
// 決定のボタン（value="done"）で閉じたときだけ実行し、終わったら onDone() を呼ぶ。
import { addFolder, findMenu, FRIEND_COUNT, moveMenus, namesText, removeMenus, showMenu, stopMenu } from '../library.js';
import { renderMenu } from '../preview.js';
import { describeAction, isActionSet } from '../actions.js';
import { getState } from '../state.js';
import { areaName, unsetAreas } from '../templates.js';

export function initListDialogs({ onDone }) {
  const dialogs = [];

  // run：決定のボタンで閉じたときにすること
  const setup = (id, run) => {
    const dialog = document.getElementById(id);
    dialog.querySelector('[data-dialog-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      if (dialog.returnValue !== 'done') return;
      run();
      onDone();
    });
    dialogs.push(dialog);
    return dialog;
  };
  const open = (dialog) => {
    dialog.returnValue = ''; // 前に開いたときの結果を残さない
    dialog.showModal();
  };

  // 開いたままブラウザの「戻る」で別の画面に移ったときは、何もせずに閉じる
  window.addEventListener('routechange', () => {
    for (const dialog of dialogs) {
      if (dialog.open) dialog.close('');
    }
  });

  return {
    openShow: initShow(setup, open),
    openActions: initActions(setup, open),
    openAddFolder: initAddFolder(setup, open),
    openMove: initMove(setup, open),
    openDelete: initDelete(setup, open),
  };
}

// ---------- 表示・停止 ----------
function initShow(setup, open) {
  let target = null;
  let mode = 'show';
  const dialog = setup('list-show', () => (mode === 'show' ? showMenu : stopMenu)(target.id));
  const find = (name) => dialog.querySelector(`[data-show-${name}]`);

  const render = () => {
    const { publishedId, library } = getState();
    const shown = target.id === publishedId;
    const isShow = mode === 'show';
    const current = library.find((item) => item.id === publishedId);
    const { menu } = target.content;
    const unset = unsetAreas(menu);
    // すでにその状態なら、押しても変わらないので止めておき、理由を文で出す
    const isDone = isShow ? shown && !target.isDraft : !shown;

    for (const button of dialog.querySelectorAll('[data-show-mode]')) {
      button.setAttribute('aria-pressed', String(button.dataset.showMode === mode));
    }
    // 「すでに友だち全員に表示しています」の左のチェック（ログ #121）。SVG には .hidden が無いので、属性を付け外しする
    find('done').toggleAttribute('hidden', !(isDone && isShow));
    if (isDone) {
      find('target').textContent = isShow ? 'すでに友だち全員に表示しています' : 'このメニューは、どの友だちにも表示していません';
    } else {
      find('target').textContent = isShow
        ? `現在エルメ上に表示されている友だち全員（${FRIEND_COUNT}人）に、すぐに表示します`
        : `このリッチメニューが表示されている全員（${FRIEND_COUNT}人）への表示を、すぐに停止します`;
    }

    find('replace').hidden = isDone || !isShow || shown || !current;
    find('current').textContent = current?.name ?? '';
    find('unset').hidden = isDone || !isShow || unset.length === 0;
    // どのエリアかは書かず、件数だけ（STEP④・表示前の確認と同じ。ログ #115・#121）
    find('unset-text').textContent = `アクションが未設定のエリアが${unset.length}件あります`;
    find('stop').hidden = isDone || isShow;
    find('notes').hidden = [find('replace'), find('unset'), find('stop')].every((item) => item.hidden);

    find('run').textContent = isShow ? '表示する' : '停止する';
    find('run').disabled = isDone;
  };

  for (const button of dialog.querySelectorAll('[data-show-mode]')) {
    button.addEventListener('click', () => {
      mode = button.dataset.showMode;
      render();
    });
  }

  return (id) => {
    target = findMenu(id);
    const shown = id === getState().publishedId;
    mode = shown && !target.isDraft ? 'stop' : 'show'; // いまできるほうを選んでおく
    renderMenu(find('menu'), target.content.menu);
    find('name').textContent = target.name;
    find('people').textContent = String(shown ? FRIEND_COUNT : 0);
    render();
    open(dialog);
  };
}

// ---------- 設定済みアクション（見るだけ） ----------
const menuNameOf = (id) => findMenu(id)?.name ?? ''; // リッチメニュー切り替えの行き先の名前
function initActions(setup, open) {
  const dialog = setup('list-actions', () => {});
  const itemTemplate = document.getElementById('tpl-set-action');

  return (id) => {
    const { name, content: { menu } } = findMenu(id);
    dialog.querySelector('[data-actions-menu]').textContent = name;
    dialog.querySelector('[data-actions-list]').replaceChildren(...menu.areas.map((area, index) => {
      const item = itemTemplate.content.firstElementChild.cloneNode(true);
      const set = isActionSet(area.action);
      const { title, detail } = set ? describeAction(area, menuNameOf) : { title: '未設定', detail: 'タップしても何も起きません' };
      item.dataset.status = set ? 'set' : 'unset';
      item.querySelector('[data-number]').textContent = String(index + 1);
      item.querySelector('[data-name]').textContent = areaName(menu, index);
      item.querySelector('[data-title]').textContent = title;
      item.querySelector('[data-detail]').textContent = detail;
      return item;
    }));
    open(dialog);
  };
}

// ---------- フォルダの追加 ----------
function initAddFolder(setup, open) {
  const input = document.getElementById('list-folder-name');
  const error = document.getElementById('list-folder-error');
  const dialog = setup('list-folder', () => addFolder(input.value.trim()));

  const setError = (text) => {
    error.hidden = !text;
    error.querySelector('[data-folder-error]').textContent = text;
    input.setAttribute('aria-invalid', String(text !== ''));
  };
  input.addEventListener('input', () => setError(''));
  input.closest('form').addEventListener('submit', (event) => {
    const name = input.value.trim();
    const isTaken = getState().folders.some((folder) => folder.name === name);
    if (name && !isTaken) return;
    event.preventDefault();
    setError(name ? '同じ名前のフォルダがあります' : 'フォルダ名を入力してください');
    input.focus();
  });

  return () => {
    input.value = '';
    setError('');
    open(dialog);
    input.focus();
  };
}

// ---------- 一括フォルダ変更 ----------
function initMove(setup, open) {
  let targets = [];
  const select = document.getElementById('list-move-folder');
  const dialog = setup('list-move', () => moveMenus(targets, select.value));

  return (ids) => {
    const { folders, listFolderId } = getState();
    targets = ids;
    dialog.querySelector('[data-move-target]').textContent = namesText(ids);
    select.replaceChildren(...folders.map((folder) => new Option(folder.name, folder.id)));
    select.value = listFolderId;
    open(dialog);
  };
}

// ---------- 削除の確認 ----------
function initDelete(setup, open) {
  let targets = [];
  const dialog = setup('list-delete', () => removeMenus(targets));

  return (ids) => {
    targets = ids;
    dialog.querySelector('[data-delete-target]').textContent = namesText(ids);
    dialog.querySelector('[data-delete-shown]').hidden = !ids.includes(getState().publishedId);
    open(dialog);
  };
}
