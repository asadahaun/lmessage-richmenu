// S3 アイコンを選ぶ（モーダル。docs/04）。
// 候補はボタンの文言から日本語の言い換え辞書で出す（ルール。ログ #12）。
// 「線／塗り」「線の太さ」はメニューのすべてのボタンにそろえて当てる。「このアイコンにする」で確定、キャンセルでは何も変えない。
import { ICONS, INDUSTRY_ICONS, iconName, searchIcons, suggestIcons } from '../icons.js';
import { HAS_OWN_CONTENT, INDUSTRY_NAMES, PALETTES, partName } from '../templates.js';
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
  const optionGroups = dialog.querySelectorAll('[data-icon-option]');

  // モーダルの中だけの下書き。「このアイコンにする」を押すまでメニューには当てない
  const draft = { target: 0, choice: null, tab: 'suggest', iconStyle: 'line', iconStroke: 'normal' };

  window.addEventListener('routechange', (event) => {
    if (event.detail.id !== 's3') return;
    const { menu, industry } = getState();
    draft.target = iconTargetIndex();
    const area = menu.areas[draft.target];
    draft.choice = area.image ? uploadIdOf(area.image) : area.icon;
    const isHead = area.kind === 'head';
    draft.tab = isHead ? 'industry' : 'suggest';
    draft.iconStyle = menu.iconStyle;
    draft.iconStroke = menu.iconStroke;
    query.value = '';

    const name = partName(menu, draft.target);
    const words = area.sub || name;
    dialog.querySelector('[data-icon-target]').textContent = isHead ? `${name}「${area.label}」` : `「${name}${area.sub ? `（${area.sub}）` : ''}」`;
    tabs[0].textContent = `「${words}」に合うもの`;
    tabs[0].hidden = isHead; // 看板の文言は店名なので、言葉からは候補を出せない
    tabs[1].textContent = `${HAS_OWN_CONTENT.has(industry) ? INDUSTRY_NAMES[industry] : 'お店'}でよく使う`;
    const palette = PALETTES.find((item) => item.id === menu.palette);
    dialog.querySelector('[data-icon-color-note]').textContent = palette
      ? `色：配色「${palette.name}」に自動で合わせます（${isHead ? '看板' : 'ボタン'}の文字色と同じ）`
      : `色：${isHead ? '看板' : 'ボタン'}の文字色に自動で合わせます`;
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
    const { uploads } = getState();
    const searching = Boolean(query.value.trim());
    for (const tab of tabs) {
      const selected = !searching && tab.dataset.tab === draft.tab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected || (searching && tab === visibleTabs()[0]) ? 0 : -1;
    }
    panel.setAttribute('aria-labelledby', tabs.find((tab) => tab.dataset.tab === draft.tab).id);

    grid.dataset.iconStyle = draft.iconStyle;
    grid.dataset.iconStroke = draft.iconStroke;
    for (const group of optionGroups) {
      for (const item of group.children) {
        item.setAttribute('aria-pressed', String(item.dataset.value === draft[group.dataset.iconOption]));
      }
    }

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
    grid.replaceChildren(legend, ...options);

    if (searching) {
      status.textContent = ids.length ? `「${query.value.trim()}」の検索結果：${ids.length}件` : `「${query.value.trim()}」に合うアイコンはありません。別の言葉で探すか、「すべて」から選んでください`;
    } else if (draft.tab === 'uploads' && !ids.length) {
      status.textContent = 'まだありません。「自分の画像をアップロード」から追加できます（SVG・PNG）';
    } else {
      status.textContent = '';
    }
  }

  // ---------- 操作 ----------
  grid.addEventListener('change', (event) => {
    draft.choice = event.target.value;
  });

  query.addEventListener('input', render);

  for (const group of optionGroups) {
    group.addEventListener('click', (event) => {
      const item = event.target.closest('[data-value]');
      if (!item) return;
      draft[group.dataset.iconOption] = item.dataset.value;
      render();
    });
  }

  // タブ：クリックと左右の矢印キーで切り替える（WAI-ARIA のタブの作法）
  const selectTab = (tab) => {
    draft.tab = tab.dataset.tab;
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

  // 自分の画像：アップロード済みに足して、そのまま選んだ状態にする
  dialog.querySelector('[data-icon-upload]').addEventListener('change', (event) => {
    const [file] = event.target.files;
    if (!file) return;
    const upload = { id: `upload-${Date.now()}`, url: URL.createObjectURL(file), name: file.name };
    update((state) => {
      state.uploads.push(upload);
    });
    draft.choice = upload.id;
    draft.tab = 'uploads';
    query.value = '';
    event.target.value = '';
    render();
  });

  // 確定：対象のボタンにアイコンを当て、スタイルと線の太さはメニュー全体にそろえる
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
      menu.iconStyle = draft.iconStyle;
      menu.iconStroke = draft.iconStroke;
    });
  });

  function uploadIdOf(url) {
    return getState().uploads.find((item) => item.url === url)?.id ?? null;
  }
}
