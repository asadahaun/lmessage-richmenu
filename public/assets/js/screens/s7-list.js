// S7 リッチメニュー一覧（docs/04）。項目と並びは今の管理画面のとおり（ログ #73）。
// 公開や下書き保存のあとにここへ戻り、下部のトーストで結果を伝える。トーストは5秒で消え、「元に戻す」で戻せる。
import { duplicateMenu, FRIEND_COUNT, hasUnsavedChanges, openMenu, saveDraft } from '../library.js';
import { renderMenu, SPRITE } from '../preview.js';
import { getState, setState, subscribe } from '../state.js';
import { unsetAreas } from '../templates.js';
import { initListDialogs } from './s7-dialogs.js';

const TOAST_MS = 5000;
// 今の管理画面と同じ、塗った三角（ログ #118）。並べ替えていない：上下、昇順：上だけ、降順：下だけ
const SORT_ICONS = { none: 'chevrons-up-down-filled', ascending: 'chevrons-up-filled', descending: 'chevrons-down-filled' };

export function initListScreen() {
  const screen = document.getElementById('screen-s7');
  const title = screen.querySelector('#s7-title');
  const { showToast, hideToast } = initToast(screen, title);

  // 一覧で何かしたあと：結果をトーストで伝える。押したボタンは描き直しで消えるので、フォーカスは見出しに移す
  const showNotice = () => {
    const { notice } = getState();
    if (!notice) return;
    setState({ notice: null });
    showToast(notice);
  };
  const onDone = () => {
    title.focus();
    showNotice();
  };
  const dialogs = initListDialogs({ onDone });

  window.addEventListener('routechange', (event) => {
    if (event.detail.id !== 's7') {
      hideToast();
      return;
    }
    // サイドメニューなどで編集の途中に離れたときも、消さずに下書きにする（ログ #59）
    if (hasUnsavedChanges()) saveDraft();
    showNotice();
  });

  // 見た目だけ置いたもの。無反応にせず、用意していないことを伝える（ログ #62 と同じ考え方）
  screen.addEventListener('click', (event) => {
    const button = event.target.closest('[data-not-ready]');
    if (button) showToast({ text: `「${button.dataset.notReady}」は、このプロトタイプでは用意していません`, undo: null, icon: 'info' });
  });

  initFolders(screen, dialogs);
  initRows(screen, dialogs, onDone);
}

// ---------- トースト ----------
function initToast(screen, title) {
  const toast = screen.querySelector('[data-toast]');
  const undoButton = screen.querySelector('[data-toast-undo]');
  let timer = null;
  let undo = null;

  const hideToast = () => {
    toast.hidden = true;
    clearTimeout(timer);
  };
  const startTimer = () => {
    clearTimeout(timer);
    timer = setTimeout(hideToast, TOAST_MS);
  };
  const showToast = (notice) => {
    screen.querySelector('[data-toast-text]').textContent = notice.text;
    screen.querySelector('[data-toast-icon]').setAttribute('href', `${SPRITE}#${notice.icon ?? 'circle-check'}`);
    undo = notice.undo;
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
    const { patch, text } = undo;
    setState(patch);
    title.focus(); // 押したボタンは消えるので、一覧の見出しに移す
    showToast({ text, undo: null });
  });

  return { showToast, hideToast };
}

// ---------- フォルダ ----------
function initFolders(screen, { openAddFolder }) {
  const list = screen.querySelector('[data-folder-list]');
  const itemTemplate = document.getElementById('tpl-folder');
  const toggle = screen.querySelector('[data-folder-toggle]');
  const toggleLabel = screen.querySelector('[data-folder-toggle-label]');

  screen.querySelector('[data-folder-add]').addEventListener('click', openAddFolder);
  list.addEventListener('click', (event) => {
    const item = event.target.closest('[data-id]');
    if (!item) return;
    setState({ listFolderId: item.dataset.id });
    list.querySelector('[aria-pressed="true"]').focus(); // 描き直したので、選んだフォルダに戻す
  });

  // 閉じると細い帯になり、その分だけ表が広くなる
  toggle.addEventListener('click', () => {
    const root = screen.querySelector('[data-list]');
    const willOpen = root.dataset.folders === 'closed';
    root.dataset.folders = willOpen ? 'open' : 'closed';
    for (const element of screen.querySelectorAll('[data-folder-detail]')) {
      element.hidden = !willOpen;
    }
    screen.querySelector('[data-folder-mark]').hidden = willOpen;
    toggleLabel.hidden = !willOpen;
    toggle.querySelector('use').setAttribute('href', `${SPRITE}#circle-chevron-${willOpen ? 'left' : 'right'}`);
    toggle.setAttribute('aria-label', willOpen ? 'フォルダを非表示' : 'フォルダを表示');
  });

  subscribeTo(({ folders, library, listFolderId }) => [folders, library, listFolderId], ({ folders, library, listFolderId }) => {
    list.replaceChildren(...folders.map((folder) => {
      const item = itemTemplate.content.firstElementChild.cloneNode(true);
      const button = item.querySelector('button');
      button.dataset.id = folder.id;
      button.setAttribute('aria-pressed', String(folder.id === listFolderId));
      item.querySelector('[data-name]').textContent = folder.name;
      item.querySelector('[data-count]').textContent = `(${library.filter((menu) => menu.folderId === folder.id).length})`;
      return item;
    }));
  });
}

// ---------- 表 ----------
function initRows(screen, { openShow, openActions, openMove, openDelete }, onDone) {
  const rowsRoot = screen.querySelector('[data-menu-rows]');
  const rowTemplate = document.getElementById('tpl-menu-row');
  const empty = screen.querySelector('[data-list-empty]');
  const selectAll = screen.querySelector('[data-select-all]');
  const searchForm = screen.querySelector('[data-list-search]');
  const searchInput = searchForm.querySelector('input');
  const bulkButtons = [...screen.querySelectorAll('[data-bulk]')];

  // この画面だけで使う状態：検索の語、並び順、選んだ行
  const view = { query: '', sortKey: null, sortDirection: 'none', selected: new Set() };

  // ---------- 選択 ----------
  const checkboxes = () => [...rowsRoot.querySelectorAll('[data-select]')];
  const updateSelection = () => {
    const boxes = checkboxes();
    for (const box of boxes) {
      box.checked = view.selected.has(box.value);
      box.closest('tr').toggleAttribute('data-selected', box.checked);
    }
    const { size } = view.selected;
    selectAll.checked = size > 0 && size === boxes.length;
    selectAll.indeterminate = size > 0 && size < boxes.length;
    selectAll.disabled = boxes.length === 0;
    screen.querySelector('[data-selected-note]').hidden = size === 0;
    screen.querySelector('[data-selected-count]').textContent = String(size);
    for (const button of bulkButtons) button.disabled = size === 0;
  };
  selectAll.addEventListener('change', () => {
    view.selected = new Set(selectAll.checked ? checkboxes().map((box) => box.value) : []);
    updateSelection();
  });
  rowsRoot.addEventListener('change', ({ target }) => {
    if (target.checked) view.selected.add(target.value);
    else view.selected.delete(target.value);
    updateSelection();
  });

  // ---------- 描画 ----------
  const render = () => {
    const { library, listFolderId } = getState();
    const menus = library.filter((item) => item.folderId === listFolderId && item.name.includes(view.query));
    if (view.sortKey) {
      const sign = view.sortDirection === 'ascending' ? 1 : -1;
      menus.sort((a, b) => sign * a[view.sortKey].localeCompare(b[view.sortKey], 'ja'));
    }
    rowsRoot.replaceChildren(...menus.map((item) => createRow(rowTemplate, item)));
    empty.hidden = menus.length > 0;
    empty.textContent = view.query
      ? `このフォルダに、管理名に「${view.query}」が入るメニューはありません`
      : 'このフォルダには、まだメニューがありません';
    // 見えなくなった行は、選んだままにしない（知らないうちに一括で消すのを防ぐ）
    const visible = new Set(menus.map((item) => item.id));
    view.selected = new Set([...view.selected].filter((id) => visible.has(id)));
    updateSelection();
  };
  subscribeTo(({ library, publishedId, listFolderId }) => [library, publishedId, listFolderId], render);

  // ---------- 検索・並び順 ----------
  const search = () => {
    view.query = searchInput.value.trim();
    render();
  };
  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    search();
  });
  searchInput.addEventListener('input', () => {
    if (searchInput.value === '') search(); // 空にしたら、すぐ全部に戻す
  });

  const sortButtons = [...screen.querySelectorAll('[data-sort]')];
  for (const button of sortButtons) {
    button.addEventListener('click', () => {
      const isAscending = view.sortKey === button.dataset.sort && view.sortDirection === 'ascending';
      view.sortKey = button.dataset.sort;
      view.sortDirection = isAscending ? 'descending' : 'ascending';
      for (const other of sortButtons) {
        const direction = other === button ? view.sortDirection : 'none';
        other.closest('th').setAttribute('aria-sort', direction);
        other.querySelector('use').setAttribute('href', `${SPRITE}#${SORT_ICONS[direction]}`);
      }
      render();
    });
  }

  // ---------- 行の操作 ----------
  // リンク（#s2）で画面が切り替わる前に、編集する中身を用意する（「新規作成」は s1-new.js）
  const rowActions = {
    // 「…」の一番上（表示を停止する／表示する）：どちらも、表示の設定のポップアップで確かめてから行う。
    // 表示中なら「停止する」、停止中なら「表示する」を選んだ状態で開く（ログ #114・#118・#120）
    toggle: openShow,
    actions: openActions,
    delete: (id) => openDelete([id]),
    duplicate: (id) => {
      duplicateMenu(id);
      onDone();
    },
  };
  rowsRoot.addEventListener('click', (event) => {
    const id = event.target.closest('tr')?.dataset.id;
    if (event.target.closest('[data-open]')) openMenu(id);
    const button = event.target.closest('[data-row]');
    if (!button) return;
    // 「…」のメニューから選んだとき：閉じて、フォーカスを「…」に移しておく（開いたポップアップを
    // キャンセルや Esc で閉じたとき、ブラウザがそこへ戻す。メニューの項目は隠れているので戻れない）
    const menu = button.closest('[popover]');
    if (menu) {
      menu.hidePopover();
      button.closest('tr').querySelector('[data-more]').focus();
    }
    rowActions[button.dataset.row](id);
  });

  // 行のどこを押しても編集画面を開く。リンクは管理名に残し、キーボードと読み上げではそちらを使う（ログ #77）
  let wasMenuOpen = false;
  rowsRoot.addEventListener('pointerdown', () => {
    wasMenuOpen = rowsRoot.querySelector(':popover-open') !== null;
  });
  rowsRoot.addEventListener('click', (event) => {
    if (event.target.closest('a, button, label, input, [popover]')) return; // それぞれの動きを優先する
    if (wasMenuOpen) return; // 「…」のメニューを閉じるために、外を押しただけ
    if (!getSelection().isCollapsed) return; // 日付などの文字を、なぞって選んだだけ
    event.target.closest('tr')?.querySelector('[data-open]').click();
  });

  const bulkActions = { move: openMove, delete: openDelete };
  for (const button of bulkButtons) {
    button.addEventListener('click', () => bulkActions[button.dataset.bulk]([...view.selected]));
  }
}

function createRow(template, item) {
  const row = template.content.firstElementChild.cloneNode(true);
  const find = (selector) => row.querySelector(selector);
  const { menu } = item.content;
  const shown = item.id === getState().publishedId;
  const unsetCount = unsetAreas(menu).length;

  row.dataset.id = item.id;
  find('[data-select]').value = item.id;
  find('[data-select]').setAttribute('aria-label', `「${item.name}」を選ぶ`);
  find('[data-name]').textContent = item.name;
  renderMenu(find('.p-menu'), menu);

  find('[data-draft]').hidden = !item.isDraft;
  find('[data-draft]').textContent = shown ? '未反映の下書きあり' : '下書き';
  find('[data-row="actions"]').textContent = unsetCount === 0 ? 'アクション設定済' : `未設定 ${unsetCount}件`;
  find('[data-created]').textContent = item.created;
  find('[data-updated]').textContent = item.updated;
  find('[data-people-count]').textContent = String(shown ? FRIEND_COUNT : 0);
  find('[data-people]').setAttribute('aria-label', `表示中の友だち ${shown ? FRIEND_COUNT : 0}人を一覧で表示`);
  // ステータス：表示中か停止中かを、色と文字で（ログ #118）
  const badge = find('[data-status-badge]');
  badge.textContent = shown ? '表示中' : '停止中';
  badge.dataset.status = shown ? 'shown' : 'stopped';
  find('[data-toggle-label]').textContent = shown && !item.isDraft ? '表示を停止する' : '表示する';

  find('[data-more]').setAttribute('aria-label', `「${item.name}」のその他の操作`);
  find('[data-more]').popoverTargetElement = find('[data-more-menu]');
  return row;
}

// pick で選んだ値のどれかが変わったときだけ、run を呼ぶ（編集中の1文字ごとに一覧を描き直さないため）
function subscribeTo(pick, run) {
  let before = [];
  subscribe((state) => {
    const after = pick(state);
    if (after.every((value, index) => value === before[index])) return;
    before = after;
    run(state);
  });
}
