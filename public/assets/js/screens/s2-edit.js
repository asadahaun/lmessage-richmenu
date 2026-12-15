// S2 文字・色・ロゴを編集（docs/04）。
// 部品（看板・背景・ボタン）を、左のプレビューを直接クリックするかチップで選び、右のパネルで編集する。
// 変更はその場でプレビューに反映する（1文字ごと）。
import { applyPalette, LAYOUT_NAMES, partName } from '../templates.js';
import { iconName } from '../icons.js';
import { renderMenu, SPRITE } from '../preview.js';
import { ensureMenu, getState, setState, subscribe, update } from '../state.js';

const EDIT_ROUTES = new Set(['s2', 's3', 's4', 's5', 's6']);

export function initEditScreen() {
  const screen = document.getElementById('screen-s2');
  const preview = screen.querySelector('[data-preview-menu]');
  const chipsRoot = screen.querySelector('[data-part-chips]');
  const chipTemplate = document.getElementById('tpl-part-chip');
  const palettes = screen.querySelectorAll('[data-palette]');
  const panels = screen.querySelectorAll('[data-part-panel]');

  // S2 以降に入ったら、S1 で選んだテンプレートから編集中のメニューを用意する
  window.addEventListener('routechange', (event) => {
    const { id } = event.detail;
    if (!EDIT_ROUTES.has(id)) return;
    const isFirst = !getState().menu;
    ensureMenu();
    // #s3 を直接開いたときは、文言からアイコンの候補が出るボタンを対象にする
    if (id === 's3' && isFirst) setState({ selectedPart: firstButtonIndex() });
  });

  // ---------- 操作 ----------
  const selectPart = (part) => setState({ selectedPart: part });
  const editArea = (change) => update(({ menu, selectedPart }) => change(menu.areas[selectedPart], menu));

  // プレビューを直接クリック：エリアならその部品、エリアの外（下段の地）なら背景
  preview.addEventListener('click', (event) => {
    const area = event.target.closest('.p-menu__area');
    selectPart(area ? Number(area.dataset.index) : 'bg');
  });

  chipsRoot.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-part]');
    if (chip) selectPart(chip.dataset.part === 'bg' ? 'bg' : Number(chip.dataset.part));
  });

  for (const button of palettes) {
    button.addEventListener('click', () => update(({ menu }) => applyPalette(menu, button.dataset.palette)));
  }

  // 色見本：看板・ボタンの背景色と文字色、下段の背景色。自分で色を変えたら「全体の配色」の選択は外す
  for (const group of screen.querySelectorAll('.c-swatch-group[data-field]')) {
    group.addEventListener('click', (event) => {
      const swatch = event.target.closest('[data-value]');
      if (!swatch) return;
      const { field } = group.dataset;
      update(({ menu, selectedPart }) => {
        if (field === 'menu-bg') menu.bg = swatch.dataset.value;
        else menu.areas[selectedPart].colors[field] = swatch.dataset.value;
        menu.palette = null;
      });
    });
  }

  // アイコンの線／塗りと線の太さ：すべてのアイコンにそろえて当てる
  const menuFields = screen.querySelectorAll('[data-menu-field]');
  for (const group of menuFields) {
    group.addEventListener('click', (event) => {
      const item = event.target.closest('[data-value]');
      if (item) update(({ menu }) => { menu[group.dataset.menuField] = item.dataset.value; });
    });
  }

  // 枠線・角丸
  for (const group of screen.querySelectorAll('.c-segment[data-field]')) {
    group.addEventListener('click', (event) => {
      const item = event.target.closest('[data-value]');
      if (!item) return;
      const { field } = group.dataset;
      editArea((area) => {
        area[field] = field === 'border' ? item.dataset.value === 'on' : item.dataset.value;
      });
    });
  }

  // 文字：1文字ごとにプレビューへ反映する
  for (const input of screen.querySelectorAll('input[data-text]')) {
    input.addEventListener('input', () => editArea((area) => {
      area[input.dataset.text] = input.value;
    }));
  }

  // ロゴ：選んだ画像をその場で看板に出す（保存はしない）
  screen.querySelector('[data-logo-input]').addEventListener('change', (event) => {
    const [file] = event.target.files;
    if (!file) return;
    editArea((area) => {
      area.image = URL.createObjectURL(file);
    });
    event.target.value = '';
  });
  screen.querySelector('[data-logo-remove]').addEventListener('click', () => editArea((area) => {
    area.image = null;
  }));

  // 看板のアイコンは外せる（店名だけの看板にしたいとき）
  screen.querySelector('[data-icon-remove]').addEventListener('click', () => {
    editArea((area) => {
      area.icon = null;
    });
    screen.querySelector('[data-part-panel="head"] a[href="#s3"]').focus(); // 押したボタンは消えるため
  });

  // ---------- 描画 ----------
  let renderedChipsFor = null;

  subscribe(({ menu, selectedPart }) => {
    if (!menu || selectedPart === null) return;
    renderMenu(preview, menu, { selected: selectedPart });
    screen.querySelector('[data-template-name]').textContent = LAYOUT_NAMES[menu.layout];

    // 部品のチップ（テンプレートが変わったときだけ作り直す）
    if (renderedChipsFor !== menu) {
      const parts = [...menu.areas.keys()];
      parts.splice(menu.layout === 'natural' ? 1 : 0, 0, 'bg'); // 看板の次（ナチュラル）か先頭に「背景」
      chipsRoot.replaceChildren(...parts.map((part) => {
        const chip = chipTemplate.content.firstElementChild.cloneNode(true);
        chip.dataset.part = part;
        return chip;
      }));
      renderedChipsFor = menu;
    }
    for (const chip of chipsRoot.children) {
      const { part } = chip.dataset;
      chip.textContent = partName(menu, part === 'bg' ? part : Number(part)); // 文言を変えたら、チップの名前も変わる
      chip.setAttribute('aria-pressed', String(String(selectedPart) === chip.dataset.part));
    }

    for (const button of palettes) {
      button.setAttribute('aria-pressed', String(button.dataset.palette === menu.palette));
    }

    for (const group of menuFields) {
      for (const item of group.children) {
        item.setAttribute('aria-pressed', String(item.dataset.value === menu[group.dataset.menuField]));
      }
    }

    // 選んだ部品のパネルだけを出し、今の値を入れる
    const area = selectedPart === 'bg' ? null : menu.areas[selectedPart];
    const kind = area ? area.kind : 'bg';
    for (const panel of panels) {
      panel.hidden = panel.dataset.partPanel !== kind;
    }
    const panel = screen.querySelector(`[data-part-panel="${kind}"]`);
    fillPanel(panel, menu, area, selectedPart);
  });
}

function fillPanel(panel, menu, area, selectedPart) {
  for (const group of panel.querySelectorAll('.c-swatch-group[data-field]')) {
    const value = group.dataset.field === 'menu-bg' ? menu.bg : area.colors[group.dataset.field];
    for (const swatch of group.children) {
      swatch.setAttribute('aria-pressed', String(swatch.dataset.value === value));
    }
  }

  if (!area) {
    panel.querySelector('[data-bg-title]').textContent = partName(menu, 'bg');
    return;
  }

  // 入力中の欄は書き換えない（カーソルが末尾に飛ぶのを防ぐ）
  for (const input of panel.querySelectorAll('input[data-text]')) {
    const value = area[input.dataset.text] ?? '';
    if (input.value !== value) input.value = value;
  }
  for (const count of panel.querySelectorAll('[data-count]')) {
    count.textContent = String((area[count.dataset.count] ?? '').length);
  }

  for (const group of panel.querySelectorAll('.c-segment[data-field]')) {
    const value = group.dataset.field === 'border' ? (area.border ? 'on' : 'off') : area.radius;
    for (const item of group.children) {
      item.setAttribute('aria-pressed', String(item.dataset.value === value));
    }
  }

  if (area.kind === 'head') {
    const img = panel.querySelector('[data-logo-img]');
    img.hidden = !area.image;
    if (area.image) img.src = area.image;
    panel.querySelector('[data-logo-empty]').hidden = Boolean(area.image);
    panel.querySelector('[data-logo-remove]').hidden = !area.image;
    panel.querySelector('[data-icon-row]').hidden = Boolean(area.image);
    panel.querySelector('[data-icon-remove]').hidden = !area.icon;
  } else {
    panel.querySelector('[data-button-title]').textContent = partName(menu, selectedPart);
  }

  // 今のアイコン（看板とボタンで共通）
  const current = panel.querySelector('[data-icon-current]');
  if (area.icon) current.querySelector('use').setAttribute('href', `${SPRITE}#${area.icon}`);
  current.querySelector('svg').toggleAttribute('hidden', Boolean(area.image) || !area.icon);
  const img = current.querySelector('img');
  img.hidden = !area.image;
  if (area.image) img.src = area.image;
  panel.querySelector('[data-icon-name]').textContent = iconLabel(area);
}

function iconLabel({ image, icon }) {
  if (image) return '自分の画像';
  return icon ? iconName(icon) : 'なし';
}

const firstButtonIndex = () => getState().menu.areas.findIndex((area) => area.kind === 'button');

// S3 から使う：アイコンを変える部品（看板かボタン。背景を選んでいるときは最初のボタン）
export function iconTargetIndex() {
  const { selectedPart } = getState();
  return selectedPart === 'bg' ? firstButtonIndex() : selectedPart;
}
