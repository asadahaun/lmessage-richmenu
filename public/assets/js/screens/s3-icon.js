// S3 アイコンを選ぶ（モーダル。docs/04）。
// 候補はボタンの文言から日本語の言い換え辞書で出す（ルール。ログ #12）。
// 「このアイコンにする」で確定、キャンセルでは何も変えない。アイコンの色は S2 の部品ごとの「アイコンの色」で変える（ログ #99）。
import { ICONS, INDUSTRY_ICONS, iconName, searchIcons, suggestIcons } from '../icons.js';
import { HAS_OWN_CONTENT, INDUSTRY_NAMES, partName } from '../templates.js';
import { SPRITE } from '../preview.js';
import { getState, update } from '../state.js';
import { iconTargetIndex } from './s2-edit.js';

export function initIconDialog() {
  const dialog = document.getElementById('screen-s3');
  const grid = dialog.querySelector('[data-icon-grid]');
  const legend = grid.querySelector('legend');
  const optionTemplate = document.getElementById('tpl-icon-option');
  const tabs = [...dialog.querySelectorAll('[data-tab]')];
  const visibleTabs = () => tabs.filter((tab) => !tab.hidden);
  const panel = dialog.querySelector('[data-icon-panel]');
  const status = dialog.querySelector('[data-icon-status]');
  const query = dialog.querySelector('[data-icon-query]');
  const drop = dialog.querySelector('[data-icon-drop]'); // アップロードのタブで、まだ画像が無いときのドロップ枠
  const addTile = document.getElementById('tpl-icon-add').content.firstElementChild.cloneNode(true); // 画像があるときの先頭の「＋ 追加」

  // モーダルの中だけの下書き。「このアイコンにする」を押すまでメニューには当てない
  const draft = { target: 0, choice: null, tab: 'suggest' };
  let uploadError = ''; // 入れられない形式のファイルを入れたときの知らせ

  window.addEventListener('routechange', (event) => {
    if (event.detail.id !== 's3') return;
    const { menu, industry } = getState();
    draft.target = iconTargetIndex();
    const area = menu.areas[draft.target];
    draft.choice = area.image ? uploadIdOf(area.image) : area.icon;
    const isHead = area.kind === 'head';
    draft.tab = isHead ? 'industry' : 'suggest';
    uploadError = '';
    query.value = '';

    const name = partName(menu, draft.target);
    const words = area.sub || name;
    dialog.querySelector('[data-icon-heading]').textContent = isHead ? 'アイコン・ロゴを選ぶ' : 'アイコンを選ぶ'; // 看板はロゴも入れる（ログ #108）
    dialog.querySelector('[data-icon-target]').textContent = isHead ? `${name}「${area.label}」` : `「${name}${area.sub ? `（${area.sub}）` : ''}」`;
    tabs[0].textContent = `「${words}」に合うもの`;
    tabs[0].hidden = isHead; // 看板の文言は店名なので、言葉からは候補を出せない
    tabs[1].textContent = `${HAS_OWN_CONTENT.has(industry) ? INDUSTRY_NAMES[industry] : 'お店'}でよく使う`;
    dialog.querySelector('[data-icon-color-note]').textContent = `色：${isHead ? '看板' : 'ボタン'}のアイコンの色に自動で合わせます`;
    render();
  });

  // ---------- 一覧に出すアイコン ----------
  function currentIds() {
    const { menu, industry, uploads } = getState();
    if (query.value.trim()) return searchIcons(query.value);
    const area = menu.areas[draft.target];
    switch (draft.tab) {
      case 'suggest': {
        const ids = suggestIcons(`${area.label} ${area.sub}`);
        return ids.includes(area.icon) ? ids : [area.icon, ...ids]; // 今のアイコンも候補に入れる
      }
      case 'industry': return INDUSTRY_ICONS[HAS_OWN_CONTENT.has(industry) ? industry : 'common'];
      case 'uploads': return uploads.map((upload) => upload.id);
      default: return ICONS.map((icon) => icon.id);
    }
  }

  function render() {
    const { menu, uploads } = getState();
    const searching = Boolean(query.value.trim());
    for (const tab of tabs) {
      const selected = !searching && tab.dataset.tab === draft.tab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected || (searching && tab === visibleTabs()[0]) ? 0 : -1;
    }
    panel.setAttribute('aria-labelledby', tabs.find((tab) => tab.dataset.tab === draft.tab).id);

    const ids = currentIds();
    const options = ids.map((id) => {
      const option = optionTemplate.content.firstElementChild.cloneNode(true);
      const input = option.querySelector('input');
      const upload = uploads.find((item) => item.id === id);
      input.value = id;
      input.checked = id === draft.choice;
      input.setAttribute('aria-label', upload ? `自分の画像：${upload.name}` : iconName(id));
      option.title = upload ? upload.name : iconName(id);
      if (upload) {
        option.querySelector('svg').toggleAttribute('hidden', true);
        const img = option.querySelector('img');
        img.hidden = false;
        img.src = upload.url;
      } else {
        option.querySelector('use').setAttribute('href', `${SPRITE}#${id}`);
      }
      return option;
    });
    // アップロードのタブ：まだ無いときは一覧の場所いっぱいのドロップ枠、あるときは先頭に「＋ 追加」（ログ #108）
    const isUploads = draft.tab === 'uploads' && !searching;
    drop.hidden = !isUploads || ids.length > 0;
    grid.hidden = !drop.hidden;
    grid.replaceChildren(legend, ...(isUploads ? [addTile] : []), ...options);

    if (searching) {
      status.textContent = ids.length ? `「${query.value.trim()}」の検索結果：${ids.length}件` : `「${query.value.trim()}」に合うアイコンはありません。別の言葉で探すか、「すべて」から選んでください`;
    } else if (uploadError) {
      status.textContent = uploadError;
    } else {
      status.textContent = '';
    }
  }

  // ---------- 操作 ----------
  // 一覧の選択肢（ラジオ）だけを受ける。先頭の「＋ 追加」のファイルの入力欄の change も一覧を通るため（ログ #108）
  grid.addEventListener('change', (event) => {
    if (event.target.type === 'radio') draft.choice = event.target.value;
  });

  // 検索：日本語の変換中（「こ」→「クーポン」の途中）は探さない。決まったとき（compositionend）に探す（ログ #106）
  query.addEventListener('input', (event) => {
    if (!event.isComposing) render();
  });
  query.addEventListener('compositionend', render);

  // タブ：クリックと左右の矢印キーで切り替える（WAI-ARIA のタブの作法）
  const selectTab = (tab) => {
    draft.tab = tab.dataset.tab;
    uploadError = '';
    query.value = '';
    render();
    tab.focus();
  };
  for (const tab of tabs) {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const shown = visibleTabs();
      selectTab(shown[(shown.indexOf(tab) + step + shown.length) % shown.length]);
    });
  }

  // 自分の画像：アップロードに足して、最後に入れたものを選んだ状態にする。ドロップ枠・「＋ 追加」・一覧の場所へのドロップのどれからでも入る（ログ #108）
  const TYPES = new Set(['image/png', 'image/jpeg', 'image/svg+xml']);
  function addUploads(files) {
    const images = [...files].filter((file) => TYPES.has(file.type));
    uploadError = images.length === files.length ? '' : '入れられるのは .png .jpg .svg の画像です';
    if (images.length) {
      const added = images.map((file, index) => ({ id: `upload-${Date.now()}-${index}`, url: URL.createObjectURL(file), name: file.name }));
      update((state) => {
        state.uploads.push(...added);
      });
      draft.choice = added.at(-1).id;
    }
    draft.tab = 'uploads';
    query.value = '';
    render();
  }
  for (const input of [drop, addTile].map((el) => el.querySelector('[data-icon-upload]'))) {
    input.addEventListener('change', () => {
      if (input.files.length) addUploads(input.files);
      input.value = '';
    });
  }

  // 一覧の場所のどこにドロップしても入れる（アップロードのタブのとき）。ドラッグ中は枠を緑にする。
  // ファイルの入力欄の上に落としたときは、ブラウザがその欄に入れる（change で受ける）ので、ここでは何もしない
  const isUploadTab = () => draft.tab === 'uploads' && !query.value.trim();
  panel.addEventListener('dragover', (event) => {
    if (!isUploadTab()) return;
    event.preventDefault();
    panel.setAttribute('data-dragging', '');
  });
  panel.addEventListener('dragleave', (event) => {
    if (!panel.contains(event.relatedTarget)) panel.removeAttribute('data-dragging');
  });
  panel.addEventListener('drop', (event) => {
    panel.removeAttribute('data-dragging');
    if (!isUploadTab() || event.target.matches('input[type="file"]')) return;
    event.preventDefault();
    addUploads(event.dataTransfer.files);
  });

  // 確定：対象の部品にアイコンを当てる
  dialog.querySelector('[data-icon-apply]').addEventListener('click', () => {
    update(({ menu, uploads }) => {
      const area = menu.areas[draft.target];
      const upload = uploads.find((item) => item.id === draft.choice);
      if (upload) {
        area.image = upload.url;
      } else if (draft.choice) {
        area.icon = draft.choice;
        area.image = null;
      }
    });
  });

  function uploadIdOf(url) {
    return getState().uploads.find((item) => item.url === url)?.id ?? null;
  }
}
