// S4 タップエリアとアクション（docs/04）。
// アクションの選び方（タブとタイル）は既存のUIのまま残し（ログ #11）、変えるのは3点だけ。
// 1. プレビューに暗い膜をかけず、細い枠と小さな番号で示す
// 2. エリアの設定状況を上に一列で並べる
// 3. 未設定のエリアに、おすすめを出す（送るテンプレートも予約ページのURLも、ユーザーが決める。ログ #13・#56）
import { areaName, LAYOUT_NAMES, suggestedTemplate } from '../templates.js';
import { renderMenu, SPRITE } from '../preview.js';
import { setState, subscribe, update } from '../state.js';

export function initAreaScreen() {
  const screen = document.getElementById('screen-s4');
  const preview = screen.querySelector('[data-tap-menu]');
  const statusRoot = screen.querySelector('[data-area-status]');
  const statusTemplate = document.getElementById('tpl-area-status');
  const tabs = [...screen.querySelectorAll('[data-action-tabs] [role="tab"]')];
  const panel = screen.querySelector('[data-action-panel]');
  const current = screen.querySelector('[data-action-current]');
  const suggest = screen.querySelector('[data-action-suggest="template"]');
  const urlForm = screen.querySelector('[data-action-suggest="url"]');
  const urlInput = screen.querySelector('[data-url-input]');
  const urlError = screen.querySelector('[data-url-error]');

  // 既存のアクション（タイルと LINE URLスキーム）は、押しても無反応にせず、用意していないことを伝える（ログ #62）
  const unavailableNote = screen.querySelector('[data-unavailable-note]');
  for (const button of screen.querySelectorAll('[data-unavailable]')) {
    button.addEventListener('click', () => {
      unavailableNote.hidden = false;
    });
  }

  // ---------- 操作 ----------
  const selectArea = (index) => {
    unavailableNote.hidden = true;
    setState({ selectedArea: index });
  };
  const editSelected = (change) => update(({ menu, selectedArea }) => change(menu.areas[selectedArea]));

  preview.addEventListener('click', (event) => {
    const area = event.target.closest('.p-menu__area');
    if (area) selectArea(Number(area.dataset.index));
  });

  statusRoot.addEventListener('click', (event) => {
    const item = event.target.closest('[data-index]');
    if (item) selectArea(Number(item.dataset.index));
  });

  // おすすめの「テンプレートを選ぶ」。本来はアカウントのテンプレートの一覧から選ぶが、
  // このプロトタイプでは選んだ結果だけを再現する（おすすめの名前のテンプレートを選んだことにする）
  // 押したボタンは表示が切り替わって隠れるので、フォーカスを入れ替わった側のボタンに移す
  const applyButton = screen.querySelector('[data-suggest-apply]');
  const clearButton = screen.querySelector('[data-action-clear]');
  applyButton.addEventListener('click', () => {
    editSelected((area) => {
      area.action = { type: 'template', template: suggestedTemplate(area) };
    });
    clearButton.focus();
  });

  // 予約ページのURL：形を確かめてから設定する。「設定する」でも Enter でもよい
  const setUrlError = (shown) => {
    urlError.hidden = !shown;
    urlInput.setAttribute('aria-invalid', String(shown));
  };
  urlForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const url = urlInput.value.trim();
    if (!isWebUrl(url)) {
      setUrlError(true);
      urlInput.focus();
      return;
    }
    editSelected((area) => {
      area.action = { type: 'url', url };
    });
    clearButton.focus();
  });
  urlInput.addEventListener('input', () => setUrlError(false));

  // 外したあとは、入れてあったURLを残しておく（1文字だけ直したいときに打ち直さなくてよい）
  clearButton.addEventListener('click', () => {
    editSelected((area) => {
      area.action = null;
    });
    (urlForm.hidden ? applyButton : urlInput).focus();
  });

  // タブ：クリックと左右の矢印キーで切り替える（WAI-ARIA のタブの作法）
  const selectTab = (tab) => {
    for (const other of tabs) {
      const selected = other === tab;
      other.setAttribute('aria-selected', String(selected));
      other.tabIndex = selected ? 0 : -1;
    }
    panel.setAttribute('aria-labelledby', tab.id);
    unavailableNote.hidden = true;
    for (const content of panel.querySelectorAll('[data-tab-content]')) {
      content.hidden = (content.dataset.tabContent === 'elme') !== (tab.dataset.tab === 'elme');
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

  // ---------- 描画 ----------
  let renderedStatusFor = null;
  let renderedArea = null;

  subscribe(({ menu, selectedArea }) => {
    if (!menu || selectedArea === null) return;
    renderMenu(preview, menu, { selected: selectedArea, taps: true });

    // 設定状況のカード（テンプレートが変わったときだけ作り直し、中身は毎回書き換える）
    if (renderedStatusFor !== menu) {
      statusRoot.replaceChildren(...menu.areas.map((area, index) => {
        const item = statusTemplate.content.firstElementChild.cloneNode(true);
        item.querySelector('button').dataset.index = String(index);
        return item;
      }));
      statusRoot.dataset.layout = menu.layout;
      renderedStatusFor = menu;
    }
    for (const button of statusRoot.querySelectorAll('[data-index]')) {
      const index = Number(button.dataset.index);
      const set = Boolean(menu.areas[index].action);
      button.dataset.status = set ? 'set' : 'unset';
      button.setAttribute('aria-pressed', String(index === selectedArea));
      button.querySelector('.p-area-status__number').textContent = String(index + 1);
      button.querySelector('[data-name]').textContent = areaName(menu, index);
      button.querySelector('use').setAttribute('href', `${SPRITE}#${set ? 'circle-check' : 'circle-exclamation-point'}`);
      button.querySelector('[data-state]').textContent = set ? '設定済み' : '未設定';
    }

    // 選んだエリアの見出しと、今のアクション（設定済み）かおすすめ（未設定）
    const area = menu.areas[selectedArea];
    screen.querySelector('[data-area-number]').textContent = String(selectedArea + 1);
    screen.querySelector('[data-area-name]').textContent = areaName(menu, selectedArea);

    current.hidden = !area.action;
    suggest.hidden = Boolean(area.action) || area.initial === 'url';
    urlForm.hidden = Boolean(area.action) || area.initial !== 'url';
    if (area !== renderedArea) {
      urlInput.value = area.action?.url ?? '';
      setUrlError(false);
      renderedArea = area;
    }
    if (area.action) {
      const isUrl = area.action.type === 'url';
      screen.querySelector('[data-action-title]').textContent = isUrl ? '予約ページを開く' : `テンプレート「${area.action.template}」を送信する`;
      screen.querySelector('[data-action-detail]').textContent = isUrl ? area.action.url : 'タップすると、このテンプレートがトークに届きます';
    } else {
      screen.querySelector('[data-suggest-name]').textContent = suggestedTemplate(area);
      screen.querySelector('[data-template-name]').textContent = LAYOUT_NAMES[menu.layout];
      screen.querySelector('[data-suggest-label]').textContent = areaName(menu, selectedArea);
    }
  });
}

// 「https://」か「http://」から始まる、開けるURLか
function isWebUrl(text) {
  return /^https?:\/\//.test(text) && URL.canParse(text);
}
