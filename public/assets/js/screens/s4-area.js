// S4 タップエリアとアクション（docs/04、ログ #109）。
// タップエリアはテンプレートで決まっているので、ここでは「どのエリアに何を当てるか」だけを決める。
// 今の管理画面の作りをできるだけそのまま使う：大きなエリアの絵で選び、タブ（エルメアクション／友だちアクション／
// リッチメニュー切り替え）と「LINE URLスキーム」でアクションを決める（タブとタイルは既存のまま。ログ #11）。
// 変えたのは、エリアの名前と「未設定」を出すこと、アクションのポップアップの保存を下の端に置くこと、
// 畳んだ行に中身の要約（無ければ「未設定」）を出すこと。おすすめは出さない（何をおすすめにするかの根拠が無いため。ログ #109）
// 友だちアクションの種類ごとの欄と、切り替え先を選ぶポップアップも、今の管理画面と同じ作りにする（ログ #111）
import { FRIEND_TYPES, SAMPLES, SCHEME_TYPES, elmeTypeName, emptyAction, friendSamples, isActionSet, newElme, newFriend, summarizeElme } from '../actions.js';
import { areaName } from '../templates.js';
import { renderMenu, setAttr, setText } from '../preview.js';
import { getState, setState, subscribe, update } from '../state.js';

const PLACEHOLDER = '選んでください';

export function initAreaScreen() {
  const screen = document.getElementById('screen-s4');
  const map = screen.querySelector('[data-tap-menu]');
  const tabs = [...screen.querySelectorAll('[data-action-tabs] [role="tab"]')];
  const panels = [...screen.querySelectorAll('[data-tab-panel]')];
  const modes = [...screen.querySelectorAll('[data-action-mode]')];

  const selectArea = (index) => setState({ selectedArea: index });
  // 選んでいるエリアのアクションを書き換える。まだ無ければ空の形を作る
  const editAction = (change) => update(({ menu, selectedArea }) => {
    const area = menu.areas[selectedArea];
    area.action ??= emptyAction();
    change(area.action);
  });
  const currentAction = () => {
    const { menu, selectedArea } = getState();
    return menu.areas[selectedArea].action ?? emptyAction();
  };

  // ---------- エリアの絵：押すか、Enter・スペースで選ぶ ----------
  map.addEventListener('click', (event) => {
    const area = event.target.closest('.p-menu__area');
    if (area) selectArea(Number(area.dataset.index));
  });
  map.addEventListener('keydown', (event) => {
    const area = event.target.closest('.p-menu__area');
    if (!area || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    selectArea(Number(area.dataset.index));
  });

  // ---------- タブ：クリックと左右の矢印キーで切り替える（WAI-ARIA のタブの作法） ----------
  const selectTab = (tab) => {
    for (const other of tabs) {
      const selected = other === tab;
      other.setAttribute('aria-selected', String(selected));
      other.tabIndex = selected ? 0 : -1;
    }
    for (const panel of panels) {
      panel.hidden = panel.dataset.tabPanel !== tab.dataset.tab;
    }
  };
  for (const tab of tabs) {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      const next = tabs[(tabs.indexOf(tab) + step + tabs.length) % tabs.length];
      selectTab(next);
      next.focus();
    });
  }

  // LINE URLスキームとエルメ・友だちアクションの入れ替え。押したボタンは隠れるので、入れ替わった側のボタンに移す
  for (const button of screen.querySelectorAll('[data-action-mode-to]')) {
    button.addEventListener('click', () => {
      const to = button.dataset.actionModeTo;
      editAction((action) => { action.mode = to; });
      screen.querySelector(`[data-action-mode="${to}"] [data-action-mode-to]`).focus();
    });
  }

  // ---------- 友だちアクション：タイルを押すとチェックが付く（1つだけ）。下に出す欄は種類ごとに違う（今の管理画面と同じ） ----------
  const friendInput = screen.querySelector('[data-friend-input]');
  const friendText = screen.querySelector('[data-friend-text]');
  const friendSelect = screen.querySelector('[data-friend-select]');
  const friendError = screen.querySelector('[data-friend-error]');
  const friendCheck = {
    url: { test: (v) => /^https?:\/\//.test(v) && URL.canParse(v), message: '「https://」から始まるURLを入れてください' },
    tel: { test: (v) => /^[0-9+\-() ]{8,}$/.test(v), message: '電話番号を数字で入れてください（例：08012345678）' },
    email: { test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), message: 'メールアドレスの形で入れてください' },
  };
  const friendTypeOf = (friend) => FRIEND_TYPES.find((item) => item.id === friend.type);
  // 種類ごとに使う欄：1行の入力、複数行の入力（テキストを送らせる）、選ぶ欄
  const friendControl = ({ input }) => {
    if (friendCheck[input]) return friendInput;
    return input === 'text' ? friendText : friendSelect;
  };
  const showFriendError = (message) => {
    friendError.hidden = !message;
    friendInput.setAttribute('aria-invalid', String(Boolean(message)));
    if (message) setText(screen.querySelector('[data-friend-error-text]'), message);
  };
  for (const tile of screen.querySelectorAll('[data-friend]')) {
    tile.addEventListener('click', () => {
      const type = FRIEND_TYPES.find((item) => item.id === tile.dataset.friend);
      editAction((action) => {
        if (action.friend?.type !== type.id) action.friend = newFriend(type.id);
      });
      showFriendError('');
      friendControl(type).focus();
    });
  }
  // 1行の入力：正しい形になったら決まる。決めたとき（change）に正しくなければ知らせる
  friendInput.addEventListener('input', () => editAction((action) => {
    const raw = friendInput.value.trim();
    action.friend.raw = friendInput.value;
    action.friend.value = friendCheck[friendTypeOf(action.friend).input].test(raw) ? raw : '';
    if (action.friend.value) showFriendError('');
  }));
  friendInput.addEventListener('change', () => {
    const { friend } = currentAction();
    showFriendError(friend.value || !friendInput.value.trim() ? '' : friendCheck[friendTypeOf(friend).input].message);
  });
  // テキストを送らせる：入れれば決まる。右上に文字数（900字まで）
  friendText.addEventListener('input', () => editAction((action) => {
    action.friend.raw = friendText.value;
    action.friend.value = friendText.value.trim() ? friendText.value : '';
  }));
  // 作成済みのものを選ぶ欄：押すと下にポップアップ（左にフォルダ、右に中身）が開き、1つ押すと決まって閉じる（今の管理画面と同じ）
  const picker = screen.querySelector('[data-friend-picker]');
  const pickerItems = picker.querySelector('[data-picker-items]');
  const pickerItemTemplate = document.getElementById('tpl-picker-item');
  picker.addEventListener('beforetoggle', (event) => {
    const isOpen = event.newState === 'open';
    friendSelect.setAttribute('aria-expanded', String(isOpen));
    if (!isOpen) return;
    const { friend } = currentAction();
    pickerItems.replaceChildren(...friendSamples(friend).map((name) => {
      const item = pickerItemTemplate.content.firstElementChild.cloneNode(true);
      const button = item.querySelector('button');
      button.textContent = name;
      button.dataset.value = name;
      button.setAttribute('aria-pressed', String(name === friend.value));
      return item;
    }));
  });
  // 開いたら選んであるもの（なければ先頭）にフォーカス。Esc や外のクリックで閉じたら、行き場の無いフォーカスを欄に戻す
  picker.addEventListener('toggle', (event) => {
    if (event.newState === 'open') {
      (pickerItems.querySelector('[aria-pressed="true"]') ?? pickerItems.querySelector('button')).focus();
    } else if (document.activeElement === document.body || picker.contains(document.activeElement)) {
      friendSelect.focus();
    }
  });
  pickerItems.addEventListener('click', (event) => {
    const item = event.target.closest('[data-value]');
    if (!item) return;
    editAction((action) => { action.friend.value = item.dataset.value; });
    picker.hidePopover();
  });
  // 予約：予約ページか、予約履歴・キャンセルページか。継続商品：販売ページ／決済カード変更ページ／解約ページ
  for (const radio of screen.querySelectorAll('[data-friend-page]')) {
    radio.addEventListener('change', () => editAction((action) => { action.friend.page = radio.value; }));
  }
  // 商品販売ページ：単品商品か継続商品か。選べる商品が替わるので、選んだ商品は外す
  screen.querySelector('[data-friend-kind]').addEventListener('click', (event) => {
    const item = event.target.closest('[data-value]');
    if (!item) return;
    editAction((action) => {
      if (action.friend.kind === item.dataset.value) return;
      action.friend.kind = item.dataset.value;
      action.friend.value = '';
      action.friend.page = 'sale';
    });
  });
  screen.querySelector('[data-friend-clear]').addEventListener('click', () => {
    editAction((action) => { action.friend = null; });
    showFriendError('');
    screen.querySelector('[data-friend]').focus(); // 押したボタンは消えるので、最初のタイルに移す
  });

  // ---------- リッチメニュー切り替え：表示する／停止する。表示するメニューはポップアップで選ぶ ----------
  screen.querySelector('[data-switch-mode]').addEventListener('click', (event) => {
    const item = event.target.closest('[data-value]');
    if (!item) return;
    editAction((action) => {
      action.switch = item.dataset.value === 'stop' ? { mode: 'stop' } : { mode: 'show', menuId: action.switch?.menuId ?? '' };
    });
  });
  const menuPick = initMenuPickDialog(editAction, currentAction);
  const switchOpen = screen.querySelector('[data-switch-open]');
  switchOpen.addEventListener('click', () => menuPick.open(switchOpen));

  // ---------- LINE URLスキーム：タイルを押すとチェックが付く（1つだけ） ----------
  const schemeInput = screen.querySelector('[data-scheme-input]');
  for (const tile of screen.querySelectorAll('[data-scheme]')) {
    tile.addEventListener('click', () => {
      const type = SCHEME_TYPES.find((item) => item.id === tile.dataset.scheme);
      editAction((action) => {
        if (action.scheme?.type !== type.id) action.scheme = { type: type.id, value: '', raw: '' };
      });
      if (type.input) schemeInput.focus();
    });
  }
  schemeInput.addEventListener('input', () => editAction((action) => {
    const raw = schemeInput.value.trim();
    action.scheme.raw = schemeInput.value;
    action.scheme.value = action.scheme.type !== 'custom' || /^(https?|line):\/\//.test(raw) ? raw : '';
  }));
  screen.querySelector('[data-scheme-clear]').addEventListener('click', () => {
    editAction((action) => { action.scheme = null; });
    screen.querySelector('[data-scheme]').focus();
  });

  // ---------- エルメアクション：タイルを押すと、その種類を選んだ状態でポップアップを開く ----------
  const elme = initElmeDialog(editAction, currentAction);
  for (const tile of screen.querySelectorAll('[data-elme-open]')) {
    tile.addEventListener('click', () => elme.open(tile.dataset.elmeOpen || null, tile)); // 「全てのアクションをみる」は何も選ばずに開く
  }
  const elmeList = screen.querySelector('[data-elme-list]');
  const rowTemplate = document.getElementById('tpl-elme-row');
  elmeList.addEventListener('click', (event) => {
    const row = event.target.closest('[data-elme-row]');
    if (row) elme.open(row.dataset.elmeRow, row);
  });

  // ---------- アクションのコピー ----------
  const copy = initCopyDialog();
  const copyButton = screen.querySelector('[data-action-copy]');
  copyButton.addEventListener('click', () => copy.open(copyButton));

  // ---------- 描画 ----------
  let renderedFor = null; // 入力欄の値を入れ直す目印（エリアか種類が替わったときだけ。入力中にカーソルが飛ばないように）

  subscribe(({ menu, selectedArea, library }) => {
    if (!menu || selectedArea === null) return;
    if (selectedArea >= menu.areas.length) {
      setState({ selectedArea: 0 });
      return;
    }
    renderMenu(map, menu, { selected: selectedArea, taps: true });
    [...map.querySelector('.p-menu__grid').children].forEach((node, index) => {
      const set = isActionSet(menu.areas[index].action);
      const state = set ? '設定済み' : '未設定';
      setAttr(node, 'role', 'button');
      setAttr(node, 'tabindex', '0');
      setAttr(node, 'aria-pressed', String(index === selectedArea));
      setAttr(node, 'aria-label', `エリア${index + 1} ${areaName(menu, index)}（${state}）`);
      // 文字を添えるのは未設定のときだけ。選んでいるエリアと設定済みのエリアは番号だけ（膜の色と「未設定」の文字の有無で分かる。ログ #130）
      setAttr(node, 'data-label', index === selectedArea || set ? '' : state);
    });

    const area = menu.areas[selectedArea];
    const action = area.action ?? emptyAction();
    setText(screen.querySelector('[data-area-number]'), String(selectedArea + 1));
    setText(screen.querySelector('[data-area-name]'), areaName(menu, selectedArea));
    for (const mode of modes) {
      mode.hidden = mode.dataset.actionMode !== action.mode;
    }

    // エルメアクション：決めたものの要約を並べる
    const elmeSet = action.elme.some((item) => summarizeElme(item));
    elmeList.replaceChildren(...action.elme.map((item) => {
      const row = rowTemplate.content.firstElementChild.cloneNode(true);
      const button = row.querySelector('button');
      button.dataset.elmeRow = item.type;
      button.querySelector('.p-action__row-name').textContent = elmeTypeName(item.type);
      const summary = summarizeElme(item);
      const summaryEl = button.querySelector('.p-action__row-summary');
      summaryEl.textContent = summary || '未設定';
      summaryEl.toggleAttribute('data-unset', !summary);
      return row;
    }));
    screen.querySelector('[data-elme-empty]').hidden = action.elme.length > 0;

    // 友だちアクション：選んだ種類の欄だけを出す
    const friend = action.friend;
    const friendType = friend && friendTypeOf(friend);
    for (const tile of screen.querySelectorAll('[data-friend]')) {
      tile.setAttribute('aria-pressed', String(tile.dataset.friend === friend?.type));
    }
    screen.querySelector('[data-friend-tools]').hidden = !friend;
    screen.querySelector('[data-friend-detail]').hidden = !friend;
    screen.querySelector('[data-friend-empty]').hidden = Boolean(friend);
    screen.querySelector('[data-friend-after]').hidden = !friendType?.after;
    const friendSet = Boolean(friend?.value);
    screen.querySelector('[data-friend-warn]').hidden = !friend || elmeSet;
    if (friend) {
      const control = friendControl(friendType);
      for (const field of [friendInput, friendText, friendSelect]) {
        field.hidden = field !== control;
      }
      const label = screen.querySelector('[data-friend-label]');
      setText(label, friendType.label);
      setAttr(label, 'for', control.id); // 見えている欄に名前を付ける
      screen.querySelector('[data-friend-count]').hidden = control !== friendText;
      setText(screen.querySelector('[data-friend-count-value]'), String(friendText.value.length));
      screen.querySelector('[data-friend-pages]').hidden = !friendType.pages;
      screen.querySelector('[data-friend-shop-pages]').hidden = friend.kind !== 'subscription';
      for (const radio of screen.querySelectorAll('[data-friend-page]')) {
        radio.checked = radio.value === friend.page;
      }
      screen.querySelector('[data-friend-kind]').hidden = friend.type !== 'shop';
      for (const item of screen.querySelectorAll('[data-friend-kind] [data-value]')) {
        item.setAttribute('aria-pressed', String(item.dataset.value === friend.kind));
      }
      const key = `${selectedArea}:${friend.type}:${friend.kind ?? ''}`;
      if (renderedFor?.friend !== key && control !== friendSelect) {
        control.placeholder = friendType.placeholder;
        if (control === friendInput) friendInput.type = { url: 'url', tel: 'tel', email: 'email' }[friendType.input];
        control.value = friend.raw || friend.value;
        setText(screen.querySelector('[data-friend-count-value]'), String(friendText.value.length));
      }
      // 選ぶ欄：選んだものの名前。まだなら「〜を選択してください」を薄い色で
      setText(screen.querySelector('[data-picker-value]'), friend.value || friendType.placeholder);
      friendSelect.toggleAttribute('data-empty', !friend.value);
    }

    // リッチメニュー切り替え：行き先は一覧のほかのメニュー（ポップアップで選ぶ）
    const sw = action.switch;
    const mode = sw?.mode ?? 'show';
    for (const item of screen.querySelectorAll('[data-switch-mode] [data-value]')) {
      item.setAttribute('aria-pressed', String(item.dataset.value === mode));
    }
    screen.querySelector('[data-switch-show]').hidden = mode !== 'show';
    screen.querySelector('[data-switch-stop]').hidden = mode !== 'stop';
    const chosen = mode === 'show' && sw?.menuId ? library.find((item) => item.id === sw.menuId) : null;
    const switchSet = mode === 'stop' || Boolean(chosen);
    screen.querySelector('[data-switch-empty]').hidden = switchSet;
    screen.querySelector('[data-switch-chosen]').hidden = !chosen;
    if (chosen) setText(screen.querySelector('[data-switch-name]'), chosen.name);

    // タブの緑の点：そのタブに決まったアクションがある
    const dots = { elme: elmeSet, friend: friendSet, switch: Boolean(sw) && switchSet };
    for (const tab of tabs) {
      tab.querySelector('[data-tab-dot]').hidden = !dots[tab.dataset.tab];
    }

    // LINE URLスキーム
    const scheme = action.scheme;
    const schemeType = scheme && SCHEME_TYPES.find((item) => item.id === scheme.type);
    for (const tile of screen.querySelectorAll('[data-scheme]')) {
      tile.setAttribute('aria-pressed', String(tile.dataset.scheme === scheme?.type));
    }
    screen.querySelector('[data-scheme-tools]').hidden = !scheme;
    screen.querySelector('[data-scheme-empty]').hidden = Boolean(scheme);
    screen.querySelector('[data-scheme-dot]').hidden = !isActionSet({ ...action, mode: 'scheme' });
    const schemeDetail = screen.querySelector('[data-scheme-detail]');
    schemeDetail.hidden = !schemeType?.input;
    if (schemeType?.input) {
      setText(screen.querySelector('[data-scheme-label]'), schemeType.label);
      schemeInput.placeholder = schemeType.placeholder;
      const key = `${selectedArea}:${scheme.type}`;
      if (renderedFor?.scheme !== key) schemeInput.value = scheme.raw || scheme.value;
    }

    renderedFor = { friend: friend && `${selectedArea}:${friend.type}:${friend.kind ?? ''}`, scheme: scheme && `${selectedArea}:${scheme.type}` };
  });
}

// ---------- エルメアクションのポップアップ ----------
// 左で種類を足し、右に足した種類を積み重ねる。開いている1つだけを広げ、ほかは要約の1行に畳む。
// 「保存」で選んでいるエリアに当て、「キャンセル」と Esc では何も変えない（下書きはポップアップの中だけ）
function initElmeDialog(editAction, currentAction) {
  const dialog = document.getElementById('s4-elme-dialog');
  const cardsRoot = dialog.querySelector('[data-elme-cards]');
  const cards = new Map([...dialog.querySelectorAll('[data-elme-card]')].map((card) => [card.dataset.elmeCard, card]));
  const menuItems = new Map([...dialog.querySelectorAll('[data-elme-add]')].map((item) => [item.dataset.elmeAdd, item]));
  const choiceTemplate = document.getElementById('tpl-elme-choice');
  const state = { draft: [], open: null, opener: null };

  // 見本の選択肢を入れておく（ラジオの一覧と、選ぶ欄）
  for (const list of dialog.querySelectorAll('[data-elme-choices]')) {
    const field = list.dataset.elmeFieldName;
    list.replaceChildren(...SAMPLES[list.dataset.elmeChoices].map((name) => {
      const choice = choiceTemplate.content.firstElementChild.cloneNode(true);
      const input = choice.querySelector('input');
      input.name = `s4e-${field}`;
      input.value = name;
      input.dataset.elmeField = field;
      choice.querySelector('span').textContent = name;
      return choice;
    }));
  }
  for (const select of dialog.querySelectorAll('[data-elme-options]')) {
    select.replaceChildren(new Option(PLACEHOLDER, ''), ...SAMPLES[select.dataset.elmeOptions].map((name) => new Option(name, name)));
  }
  for (const [type, card] of cards) {
    card.dataset.type = type;
  }

  const itemOf = (type) => state.draft.find((item) => item.type === type);

  // 広げた種類の欄に、下書きの値を入れる
  function fill(type) {
    const item = itemOf(type);
    const card = cards.get(type);
    for (const field of card.querySelectorAll('[data-elme-field]')) {
      const value = item[field.dataset.elmeField] ?? '';
      if (field.type === 'radio') field.checked = field.value === value;
      else if (field.value !== value) field.value = value;
    }
    const count = card.querySelector('[data-elme-count]');
    if (count) setText(count, (item.text ?? '').length.toLocaleString());
  }

  function render() {
    for (const [type, card] of cards) {
      const item = itemOf(type);
      card.hidden = !item;
      menuItems.get(type).setAttribute('aria-pressed', String(Boolean(item)));
      if (!item) continue;
      const isOpen = state.open === type;
      card.toggleAttribute('data-open', isOpen);
      card.querySelector('[data-elme-toggle]').setAttribute('aria-expanded', String(isOpen));
      card.querySelector('[data-elme-body]').hidden = !isOpen;
      const name = card.querySelector('.p-elme-card__name');
      setText(name, isOpen ? name.dataset.openName : name.dataset.closedName);
      const summary = card.querySelector('[data-elme-summary]');
      const text = summarizeElme(item);
      setText(summary, isOpen ? '' : text || '未設定');
      summary.toggleAttribute('data-unset', !text);
    }
    // 足した順に積み重ねる（要素を並べ替えるだけ）
    for (const item of state.draft) {
      cardsRoot.append(cards.get(item.type));
    }
    dialog.querySelector('[data-elme-cards-empty]').hidden = state.draft.length > 0;
  }

  function openCard(type) {
    if (!itemOf(type)) state.draft.push(newElme(type));
    state.open = type;
    render();
    fill(type);
  }

  // 左の一覧：足す（足してあれば広げる）
  for (const [type, item] of menuItems) {
    item.addEventListener('click', () => {
      openCard(type);
      cards.get(type).querySelector('input, select, textarea')?.focus();
    });
  }

  cardsRoot.addEventListener('click', (event) => {
    const card = event.target.closest('[data-elme-card]');
    if (!card) return;
    const { type } = card.dataset;
    if (event.target.closest('[data-elme-toggle]')) {
      if (state.open === type) {
        state.open = null;
        render();
      } else {
        openCard(type);
      }
      return;
    }
    if (event.target.closest('[data-elme-remove]')) {
      state.draft = state.draft.filter((item) => item.type !== type);
      if (state.open === type) state.open = null;
      render();
      menuItems.get(type).focus(); // 押したボタンは消えるので、左の一覧の同じ種類に移す
      return;
    }
    const insert = event.target.closest('[data-elme-insert]');
    if (insert) {
      const textarea = card.querySelector('textarea');
      const at = textarea.selectionStart ?? textarea.value.length;
      textarea.setRangeText(insert.dataset.elmeInsert, at, textarea.selectionEnd ?? at, 'end');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      textarea.focus();
    }
  });

  // 欄の値を下書きに入れる。要約は畳んだときに出すので、ここでは文字数だけ
  const onField = (event) => {
    const field = event.target.closest('[data-elme-field]');
    if (!field) return;
    const item = itemOf(field.closest('[data-elme-card]').dataset.type);
    if (field.type === 'radio' && !field.checked) return;
    item[field.dataset.elmeField] = field.value;
    const count = field.closest('[data-elme-card]').querySelector('[data-elme-count]');
    if (count) setText(count, (item.text ?? '').length.toLocaleString());
  };
  cardsRoot.addEventListener('input', onField);
  cardsRoot.addEventListener('change', onField);

  dialog.querySelector('[data-elme-save]').addEventListener('click', () => {
    const draft = state.draft;
    editAction((action) => { action.elme = draft; });
    dialog.close();
  });
  dialog.querySelector('[data-elme-cancel]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    // 開いたボタンに戻す。保存したあとは要約の行が作り直されるので、同じ種類の行かタイルに戻す
    const { opener } = state;
    const row = opener?.dataset.elmeRow && document.querySelector(`[data-elme-row="${opener.dataset.elmeRow}"]`);
    (row ?? (opener?.isConnected ? opener : null))?.focus();
  });

  return {
    open(type, opener) {
      state.draft = structuredClone(currentAction().elme);
      state.open = null;
      state.opener = opener;
      render();
      dialog.showModal();
      if (type) {
        openCard(type);
        cards.get(type).querySelector('input, select, textarea')?.focus();
      } else {
        dialog.querySelector('[data-elme-add]').focus();
      }
    },
  };
}

// ---------- リッチメニュー選択のポップアップ（切り替え先を選ぶ） ----------
// 今の管理画面と同じく、左でフォルダを選び、右でそのフォルダのメニューを1つ選ぶ。選んだ行は緑になる。
// 「決定」で選んでいるエリアに当て、「閉じる」と Esc では何も変えない
function initMenuPickDialog(editAction, currentAction) {
  const dialog = document.getElementById('s4-menu-dialog');
  const folderList = dialog.querySelector('[data-pick-folders]');
  const menuList = dialog.querySelector('[data-pick-menus]');
  const folderTemplate = document.getElementById('tpl-pick-folder');
  const menuTemplate = document.getElementById('tpl-pick-menu');
  const state = { folderId: null, menuId: '', opener: null };

  // 行き先にできるのは、いま作っているメニューのほか
  const targets = () => {
    const { library, editingId } = getState();
    return library.filter((item) => item.id !== editingId);
  };

  function render() {
    const { folders } = getState();
    folderList.replaceChildren(...folders.map((folder) => {
      const item = folderTemplate.content.firstElementChild.cloneNode(true);
      const button = item.querySelector('button');
      button.textContent = folder.name;
      button.dataset.folder = folder.id;
      button.setAttribute('aria-pressed', String(folder.id === state.folderId));
      return item;
    }));
    const menus = targets().filter((item) => item.folderId === state.folderId);
    menuList.replaceChildren(...menus.map((menu) => {
      const item = menuTemplate.content.firstElementChild.cloneNode(true);
      const input = item.querySelector('input');
      input.value = menu.id;
      input.checked = menu.id === state.menuId;
      item.querySelector('span').textContent = menu.name;
      return item;
    }));
    dialog.querySelector('[data-pick-empty]').hidden = menus.length > 0;
  }

  folderList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-folder]');
    if (!button) return;
    state.folderId = button.dataset.folder;
    render();
    folderList.querySelector(`[data-folder="${state.folderId}"]`).focus(); // 作り直したボタンにフォーカスを戻す
  });
  menuList.addEventListener('change', (event) => {
    state.menuId = event.target.value;
  });

  dialog.querySelector('[data-pick-apply]').addEventListener('click', () => {
    if (state.menuId) editAction((action) => { action.switch = { mode: 'show', menuId: state.menuId }; });
    dialog.close();
  });
  dialog.querySelector('[data-pick-cancel]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => state.opener?.focus());

  return {
    open(opener) {
      state.opener = opener;
      state.menuId = currentAction().switch?.menuId ?? '';
      // 選んであるメニューのフォルダから開く。まだなら最初のフォルダ
      const current = targets().find((item) => item.id === state.menuId);
      state.folderId = current?.folderId ?? getState().folders[0].id;
      render();
      dialog.showModal();
      (menuList.querySelector('input:checked') ?? folderList.querySelector('[aria-pressed="true"]')).focus();
    },
  };
}

// ---------- アクションのコピー：選んだエリアに、今のエリアのアクションを写す ----------
function initCopyDialog() {
  const dialog = document.getElementById('s4-copy-dialog');
  const list = dialog.querySelector('[data-copy-list]');
  const itemTemplate = document.getElementById('tpl-copy-area');
  let opener = null;

  dialog.querySelector('[data-copy-apply]').addEventListener('click', () => {
    const targets = [...list.querySelectorAll('input:checked')].map((input) => Number(input.value));
    update(({ menu, selectedArea }) => {
      for (const index of targets) {
        menu.areas[index].action = structuredClone(menu.areas[selectedArea].action);
      }
    });
    dialog.close();
  });
  dialog.querySelector('[data-copy-cancel]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => opener?.focus());

  return {
    open(button) {
      opener = button;
      const { menu, selectedArea } = getState();
      setText(dialog.querySelector('[data-copy-from]'), `${selectedArea + 1}（${areaName(menu, selectedArea)}）`);
      list.replaceChildren(...menu.areas.flatMap((area, index) => {
        if (index === selectedArea) return [];
        const item = itemTemplate.content.firstElementChild.cloneNode(true);
        const input = item.querySelector('input');
        input.value = String(index);
        item.querySelector('.p-copy-list__name').textContent = `エリア${index + 1}（${areaName(menu, index)}）`;
        item.querySelector('.p-copy-list__state').textContent = isActionSet(area.action) ? '設定済み' : '未設定';
        return [item];
      }));
      dialog.showModal();
      list.querySelector('input')?.focus();
    },
  };
}
