// S2 文字・色・ロゴを編集（docs/04）。
// 部品（看板・背景・ボタン）をチップで選び、右のパネルで編集する。左のプレビューは見るためのもので、押しても何も起きない。
// 選んでいる部品のほかは、プレビューで薄く暗くして示す（ログ #99）。変更はその場でプレビューに反映する（1文字ごと）。
// 色は「色を選ぶボタン」から一覧を開き、使っている色・おすすめの12色・自由に選んだ色にする（ログ #102・#103）。一覧は1つだけで、押したボタンの色を変える
import { partName } from '../templates.js';
import { iconName } from '../icons.js';
import { isCustomColor, paintColor, renderMenu, setAttr, setText, SPRITE } from '../preview.js';
import { ensureMenu, getState, setState, subscribe, update } from '../state.js';

const EDIT_ROUTES = new Set(['s2', 's3', 's4', 's5', 's6']);
// 「すべてのボタン」の色：すべてのボタンの、どの色をそろえて変えるか（看板は含めない。ログ #104）
const ALL_FIELDS = { 'all-bg': 'bg', 'all-fg': 'fg', 'all-icon': 'icon' };
const GROUP_PARTS = new Set(['buttons', 'bg']); // 1つのエリアではない部品
const buttonsOf = (menu) => menu.areas.filter((area) => area.kind === 'button');

export function initEditScreen() {
  const screen = document.getElementById('screen-s2');
  const preview = screen.querySelector('[data-preview-menu]');
  const chipsRoot = screen.querySelector('[data-part-chips]');
  const chipTemplate = document.getElementById('tpl-part-chip');
  const panels = screen.querySelectorAll('[data-part-panel]');
  const pickers = screen.querySelectorAll('[data-color-field]');
  const popover = screen.querySelector('[data-color-popover]');
  const presets = popover.querySelectorAll('.c-color-swatch[data-value]'); // おすすめの12色

  // S2 以降を直接開いたときは、編集中のメニューを用意する（state.js）。
  // 「新規作成」から来たときは、S2 でテンプレートを選んだときに用意される（s2-template.js）
  window.addEventListener('routechange', (event) => {
    const { id } = event.detail;
    if (!EDIT_ROUTES.has(id)) return;
    const isFirst = !getState().menu;
    ensureMenu({ isFirstStep: id === 's2' });
    // #s3 を直接開いたときは、文言からアイコンの候補が出るボタンを対象にする
    if (id === 's3' && isFirst) setState({ selectedPart: firstButtonIndex() });
  });

  // ---------- 操作 ----------
  const selectPart = (part) => setState({ selectedPart: part });
  const editArea = (change) => update(({ menu, selectedPart }) => change(menu.areas[selectedPart], menu));

  chipsRoot.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-part]');
    if (chip) selectPart(GROUP_PARTS.has(chip.dataset.part) ? chip.dataset.part : Number(chip.dataset.part));
  });

  // ---------- 色を選ぶ ----------
  // 一覧は上から、このメニューで使っている色、おすすめの12色（先頭の虹色の＋でブラウザの色の選択画面）、カラーコード（ログ #103）
  const usedRoot = popover.querySelector('[data-color-used]');
  const swatchTemplate = document.getElementById('tpl-color-swatch');
  const nativeInput = popover.querySelector('[data-color-native]');
  const codeInput = popover.querySelector('[data-color-code-input]');
  const codeError = popover.querySelector('[data-color-error]');
  const rootStyle = getComputedStyle(document.documentElement);
  // 色コード：12色は tokens.css の --menu-color-* から読む（12色の値はそこにしか書かない）。自由な色はそのまま
  const hex = (color) => (isCustomColor(color) ? color : rootStyle.getPropertyValue(`--menu-color-${color}`).trim());
  // 色の名前（読み上げとホバー）：12色はおすすめの丸の名前、自由な色は色コード
  const presetNames = new Map([...presets].map((preset) => [preset.dataset.value, preset.getAttribute('aria-label')]));
  const colorName = (color) => presetNames.get(color) ?? color;

  let activePicker = null; // 一覧を開いたボタン
  for (const picker of pickers) {
    picker.addEventListener('click', () => { activePicker = picker; }); // 一覧が開くより先に呼ばれる
  }

  function setColor(value) {
    const field = activePicker.dataset.colorField;
    update(({ menu, selectedPart }) => {
      if (field in ALL_FIELDS) {
        for (const area of buttonsOf(menu)) area.colors[ALL_FIELDS[field]] = value;
      } else if (field === 'menu-bg') {
        menu.bg = value;
      } else {
        menu.areas[selectedPart].colors[field] = value;
      }
    });
  }

  function showCodeError(isError) {
    codeInput.setAttribute('aria-invalid', String(isError));
    codeError.hidden = !isError;
  }

  // このメニューで使っている色の丸を作る（開くたび。色を足したり変えたりしているため）
  function renderUsed(menu) {
    usedRoot.replaceChildren(...usedColors(menu).map((color) => {
      const swatch = swatchTemplate.content.firstElementChild.cloneNode(true);
      swatch.dataset.value = color;
      paintColor(swatch, color);
      swatch.setAttribute('aria-label', colorName(color));
      swatch.title = colorName(color);
      return swatch;
    }));
  }

  // 開くとき：見出しを押したボタンの項目名にし、使っている色を並べ、今の色に印を付け、カラーコードに今の色を入れる
  popover.addEventListener('beforetoggle', (event) => {
    const isOpen = event.newState === 'open';
    for (const picker of pickers) {
      picker.setAttribute('aria-expanded', String(isOpen && picker === activePicker));
    }
    if (!isOpen) return;
    const { menu, selectedPart } = getState();
    const labelId = activePicker.getAttribute('aria-labelledby').split(' ')[0];
    popover.querySelector('[data-color-popover-title]').textContent = document.getElementById(labelId).textContent;
    renderUsed(menu);
    const { colors } = colorOf(activePicker.dataset.colorField, menu, selectedPart);
    for (const swatch of popover.querySelectorAll('.c-color-swatch')) {
      swatch.setAttribute('aria-pressed', String(colors.length === 1 && swatch.dataset.value === colors[0])); // 色が混ざっているときは印を付けない
    }
    nativeInput.value = hex(colors[0]);
    codeInput.value = hex(colors[0]);
    showCodeError(false);
  });
  // 開いたら今の色（なければ使っている色の先頭）にフォーカス。Esc や外のクリックで閉じたら、行き場の無いフォーカスをボタンに戻す
  popover.addEventListener('toggle', (event) => {
    if (event.newState === 'open') {
      (popover.querySelector('.c-color-swatch[aria-pressed="true"]') ?? popover.querySelector('.c-color-swatch')).focus();
    } else if (document.activeElement === document.body || popover.contains(document.activeElement)) {
      activePicker.focus();
    }
  });

  // 色の丸（使っている色・おすすめの色）：選ぶと閉じて、ボタンに戻る
  popover.addEventListener('click', (event) => {
    const swatch = event.target.closest('.c-color-swatch');
    if (!swatch) return;
    setColor(swatch.dataset.value);
    popover.hidePopover();
    activePicker.focus();
  });

  // 虹色の＋（ブラウザの色の選択画面）：動かしている間もプレビューに映す。一覧は開いたまま
  nativeInput.addEventListener('input', () => {
    codeInput.value = nativeInput.value;
    showCodeError(false);
    setColor(nativeInput.value);
  });
  // カラーコード：6桁の色コードになったら映す（「#」は省いてもよい）。決めたとき（Enter・フォーカスを外したとき）に正しくなければ知らせる
  const parseCode = (text) => {
    const match = /^#?([0-9a-f]{6})$/i.exec(text.trim());
    return match ? `#${match[1].toLowerCase()}` : null;
  };
  codeInput.addEventListener('input', () => {
    const color = parseCode(codeInput.value);
    if (!color) return;
    showCodeError(false);
    nativeInput.value = color;
    setColor(color);
  });
  codeInput.addEventListener('change', () => {
    showCodeError(!parseCode(codeInput.value));
  });

  // 枠線：なし／あり。「あり」のときだけ、線の色と太さの欄を出す（ログ #105）
  for (const group of screen.querySelectorAll('.c-segment[data-field="border"]')) {
    group.addEventListener('click', (event) => {
      const item = event.target.closest('[data-value]');
      if (item) editArea((area) => { area.border = item.dataset.value === 'on'; });
    });
  }

  // 角丸（0〜10）と枠線の太さ（1〜5）：スライダーを動かしている間もプレビューに映す
  for (const range of screen.querySelectorAll('input[data-range]')) {
    range.addEventListener('input', () => editArea((area) => {
      area[range.dataset.range] = Number(range.value);
    }));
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

  // アイコンの「×」：アイコンを外す（看板は店名だけ、ボタンは文字だけになる。ボタンは自分の画像も外す。ログ #105）。
  // 押した「×」は消えるので、アイコンの欄に戻す
  for (const remove of screen.querySelectorAll('[data-icon-remove]')) {
    remove.addEventListener('click', () => {
      editArea((area) => {
        area.icon = null;
        if (area.kind === 'button') area.image = null;
      });
      remove.closest('.p-icon-tile').querySelector('[data-icon-current]').focus();
    });
  }

  // ---------- 描画 ----------
  let renderedChipsFor = null;
  // チップと見出しの名前は、メインテキストを打ち終わって欄を離れたとき（change）だけ変える。
  // 1文字ごとに変えると、チップの幅が伸び縮みして並びが動くため（ログ #105）。プレビューは1文字ごとに変える
  let isNamesStale = true;
  for (const input of screen.querySelectorAll('input[data-text="label"]')) {
    input.addEventListener('change', () => {
      isNamesStale = true;
      update(() => {});
    });
  }

  subscribe(({ menu, selectedPart }) => {
    if (!menu || selectedPart === null) return;
    renderMenu(preview, menu, { selected: selectedPart });

    // 部品のチップ（テンプレートが変わったときだけ作り直す）
    if (renderedChipsFor !== menu) {
      const parts = [...menu.areas.keys()];
      parts.splice(menu.layout === 'natural' ? 1 : 0, 0, 'bg'); // 看板の次（ナチュラル）か先頭に「背景」
      parts.unshift('buttons'); // いちばん先頭に「すべてのボタン」（ログ #104）
      chipsRoot.replaceChildren(...parts.map((part) => {
        const chip = chipTemplate.content.firstElementChild.cloneNode(true);
        chip.dataset.part = part;
        return chip;
      }));
      renderedChipsFor = menu;
      isNamesStale = true;
    }
    for (const chip of chipsRoot.children) {
      const { part } = chip.dataset;
      if (isNamesStale) chip.textContent = partName(menu, GROUP_PARTS.has(part) ? part : Number(part));
      chip.setAttribute('aria-pressed', String(String(selectedPart) === chip.dataset.part));
    }
    isNamesStale = false;

    // 選んだ部品のパネルだけを出し、今の値を入れる
    const area = GROUP_PARTS.has(selectedPart) ? null : menu.areas[selectedPart];

    // 色を選ぶボタン：今の色の丸と色コード。「すべてのボタン」でボタンごとに色が違うときは、使っている色の丸を重ねて「N色」と書く（ログ #103・#104）
    for (const picker of pickers) {
      const { colorField } = picker.dataset;
      if (!area && !(colorField in ALL_FIELDS) && colorField !== 'menu-bg') continue; // 隠れている部品の欄（1つのエリアの色）
      const { colors } = colorOf(colorField, menu, selectedPart);
      picker.querySelectorAll('[data-color-dots] > *').forEach((dot, index) => {
        dot.hidden = index >= colors.length;
        if (!dot.hidden) paintColor(dot, colors[index]);
      });
      setText(picker.querySelector('[data-color-code]'), colors.length === 1 ? hex(colors[0]) : `${colors.length}色`);
    }
    const kind = area ? area.kind : selectedPart; // 'buttons' か 'bg'
    for (const panel of panels) {
      panel.hidden = panel.dataset.partPanel !== kind;
    }
    const panel = screen.querySelector(`[data-part-panel="${kind}"]`);
    const chip = chipsRoot.querySelector(`[data-part="${selectedPart}"]`);
    fillPanel(panel, menu, area, chip.textContent); // 見出しはチップと同じ名前（打ち終わったときに変わる）
  });
}

// 色を選ぶボタンの今の色。colors：使っている色を、多くのボタンが使っている順に（「すべてのボタン」以外は1つ）。
// ボタンに重ねる丸は3つまでなので、4色以上のときは多い順の3つを出し、数は全部を数える
function colorOf(field, menu, selectedPart) {
  if (field in ALL_FIELDS) {
    const counts = new Map();
    for (const area of buttonsOf(menu)) {
      const color = area.colors[ALL_FIELDS[field]];
      counts.set(color, (counts.get(color) ?? 0) + 1);
    }
    return { colors: [...counts].sort((a, b) => b[1] - a[1]).map(([color]) => color) };
  }
  if (field === 'menu-bg') return { colors: [menu.bg] };
  const { colors } = menu.areas[selectedPart];
  return { colors: [colors[field] ?? colors.fg] }; // アイコンと枠線の色が無ければ、文字と同じ色
}

// このメニューで使っている色（下段の地、看板とボタンの地・文字・アイコン・引いている枠線）。出てきた順に、重ねずに
function usedColors(menu) {
  return [...new Set([menu.bg, ...menu.areas.flatMap((area) => [
    area.colors.bg, area.colors.fg, area.colors.icon ?? area.colors.fg, ...(area.border ? [area.colors.border ?? area.colors.fg] : []),
  ])])];
}

function fillPanel(panel, menu, area, title) {
  if (panel.dataset.partPanel === 'buttons') return; // 色の欄だけ（上の描画で入れる）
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
    setText(count, String((area[count.dataset.count] ?? '').length));
  }

  // 枠線と角丸
  for (const item of panel.querySelectorAll('.c-segment[data-field="border"] [data-value]')) {
    item.setAttribute('aria-pressed', String(item.dataset.value === (area.border ? 'on' : 'off')));
  }
  const detail = panel.querySelector('[data-border-detail]');
  if (detail) detail.hidden = !area.border;
  for (const range of panel.querySelectorAll('input[data-range]')) {
    const value = String(area[range.dataset.range] ?? range.min);
    if (range.value !== value) range.value = value;
    setText(panel.querySelector(`[data-range-value="${range.dataset.range}"]`), value);
  }

  if (area.kind === 'head') {
    const img = panel.querySelector('[data-logo-img]');
    img.hidden = !area.image;
    if (area.image) img.src = area.image;
    panel.querySelector('[data-logo-empty]').hidden = Boolean(area.image);
    panel.querySelector('[data-logo-remove]').hidden = !area.image;
    panel.querySelector('[data-icon-row]').hidden = Boolean(area.image);
  } else {
    setText(panel.querySelector('[data-button-title]'), title);
  }
  // アイコンの色は、アイコンを出しているときだけ（ロゴや自分の画像は色を変えられない）
  panel.querySelector('[data-icon-color-row]').hidden = Boolean(area.image) || !area.icon;

  // アイコンの欄：今のアイコン（看板とボタンで共通）。押すと S3、無いときは「＋」（ログ #105）
  // 看板の画像はロゴなので、アイコンの欄には出さない（ロゴがあるときは欄ごと隠す）
  const ownImage = area.kind === 'head' ? null : area.image;
  const hasIcon = Boolean(ownImage) || Boolean(area.icon);
  const current = panel.querySelector('[data-icon-current]');
  const svg = current.querySelector('.p-icon-tile__icon');
  if (area.icon) setAttr(svg.querySelector('use'), 'href', `${SPRITE}#${area.icon}`); // 同じ値なら書き直さない（チカチカするため）
  svg.toggleAttribute('hidden', Boolean(ownImage) || !area.icon);
  const img = current.querySelector('img');
  img.hidden = !ownImage;
  if (ownImage) setAttr(img, 'src', ownImage);
  current.querySelector('.p-icon-tile__add').toggleAttribute('hidden', hasIcon);
  current.dataset.empty = String(!hasIcon);
  current.setAttribute('aria-label', hasIcon ? `アイコンを変える（今は${iconLabel(ownImage, area.icon)}）` : 'アイコンを選ぶ');
  panel.querySelector('[data-icon-remove]').hidden = !hasIcon;
}

function iconLabel(image, icon) {
  return image ? '自分の画像' : iconName(icon);
}

const firstButtonIndex = () => getState().menu.areas.findIndex((area) => area.kind === 'button');

// S3 から使う：アイコンを変える部品（看板かボタン。すべてのボタンか背景を選んでいるときは最初のボタン）
export function iconTargetIndex() {
  const { selectedPart } = getState();
  return GROUP_PARTS.has(selectedPart) ? firstButtonIndex() : selectedPart;
}
