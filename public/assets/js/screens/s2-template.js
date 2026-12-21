// S2 のテンプレートを選ぶ部分（docs/04、ログ #83）。
// 選ぶとすぐ左のプレビューに映り、一覧をたたんで「使っているテンプレート」の1行と編集の欄を出す。
// 「変更する」で一覧をまた開く。今のテンプレートのカードを押せば、替えずに編集へ戻る（ログ #96）。編集の欄そのものは s2-edit.js が描く
import { renderMenu } from '../preview.js';
import { chooseTemplate, getState, setState, subscribe } from '../state.js';
import { buildChoice, HAS_OWN_CONTENT, isChoiceOf, LAYOUT_NAMES, LAYOUT_NOTES, TEMPLATE_CHOICES } from '../templates.js';

const FIRST_COUNT = 3; // 「もっと見る」を押す前に見せる数
const STAY_ROUTES = new Set(['s2', 's3']); // アイコンを選ぶモーダル（S3）は S2 の上に開くので、開いている途中の一覧をそのまま残す

export function initTemplatePicker() {
  const screen = document.getElementById('screen-s2');
  const picker = screen.querySelector('[data-template-picker]');
  const current = screen.querySelector('[data-template-current]');
  const currentTitle = current.querySelector('h3');
  const currentThumb = screen.querySelector('[data-template-current-thumb]');
  const editBody = screen.querySelector('[data-edit-body]');
  const list = screen.querySelector('[data-template-list]');
  const more = screen.querySelector('[data-template-more]');
  const moreLabel = screen.querySelector('[data-template-more-label]');
  const change = screen.querySelector('[data-template-change]');
  const chips = screen.querySelectorAll('[data-industry]');
  const preview = screen.querySelector('[data-preview-menu]');
  const previewEmpty = screen.querySelector('[data-preview-empty]');
  const next = screen.querySelector('[data-s2-next]');
  const saveDraft = screen.querySelector('[data-save-draft]');

  // 画面の上だけの状態：「変更する」で一覧を開き直しているか、「もっと見る」で12種類を出しているか
  const view = { isChanging: false, isExpanded: false };

  // 12枚のカード（<template> を複製し、文言だけを入れる）
  const cardTemplate = document.getElementById('tpl-template-card');
  const cards = TEMPLATE_CHOICES.map((choice) => {
    const card = cardTemplate.content.firstElementChild.cloneNode(true);
    card.querySelector('.c-option-card__title').textContent = LAYOUT_NAMES[choice.layout];
    const note = LAYOUT_NOTES[choice.layout];
    card.querySelector('.c-option-card__note').textContent = choice.colorName ? `${choice.colorName}・${note}` : note;
    card.addEventListener('click', () => pick(choice));
    return card;
  });
  list.replaceChildren(...cards);

  // ---------- 操作 ----------
  function pick(choice) {
    // 今のテンプレートをもう一度押したときは、選び直さずに編集へ戻る。選び直すと配色がテンプレートのものに戻ってしまうため
    const { menu, industry } = getState();
    if (menu && menu.source.industry === industry && isChoiceOf(menu, choice)) {
      closeChanging();
      currentTitle.focus();
      return;
    }
    view.isChanging = false;
    view.isExpanded = false;
    chooseTemplate(choice);
    currentTitle.focus(); // 押したカードは一覧ごとたたまれて消えるので、選んだテンプレートの見出しに移す
  }

  function closeChanging() {
    view.isChanging = false;
    view.isExpanded = false;
    const { menu } = getState();
    setState({ industry: menu.source.industry }); // 一覧で業種だけ切り替えていたら、編集中のメニューの業種に戻す
  }

  for (const chip of chips) {
    chip.addEventListener('click', () => setState({ industry: chip.dataset.industry }));
  }

  more.addEventListener('click', () => {
    view.isExpanded = !view.isExpanded;
    render(getState());
  });

  change.addEventListener('click', () => {
    view.isChanging = true;
    const { menu } = getState();
    const selected = TEMPLATE_CHOICES.findIndex((choice) => isChoiceOf(menu, choice));
    view.isExpanded = selected >= FIRST_COUNT; // 選んでいるカードが隠れないように
    render(getState());
    (cards[selected] ?? cards[0]).focus();
  });

  // 一覧を開いたまま別の画面に移ったら、戻ったときはたたんだ状態から始める
  window.addEventListener('routechange', (event) => {
    if (STAY_ROUTES.has(event.detail.id) || !view.isChanging) return;
    closeChanging();
  });

  // ---------- 描画 ----------
  let renderedIndustry = null;

  function render({ menu, industry }) {
    const isPicking = !menu || view.isChanging;
    picker.hidden = !isPicking;
    current.hidden = isPicking;
    editBody.hidden = isPicking;
    screen.querySelector('[data-template-wait]').hidden = Boolean(menu);

    // まだ選んでいないときは、プレビューに案内を出し、先に進めないようにする
    preview.hidden = !menu;
    previewEmpty.hidden = Boolean(menu);
    saveDraft.hidden = !menu; // 保存するものがまだ無い（ログ #59）
    if (menu) {
      next.setAttribute('href', '#s4');
      next.removeAttribute('aria-disabled');
    } else {
      next.removeAttribute('href');
      next.setAttribute('aria-disabled', 'true');
    }

    for (const chip of chips) {
      chip.setAttribute('aria-pressed', String(chip.dataset.industry === industry));
    }
    if (industry !== renderedIndustry) {
      cards.forEach((card, index) => renderMenu(card.querySelector('.p-menu'), buildChoice(industry, TEMPLATE_CHOICES[index])));
      screen.querySelector('[data-sample-note]').hidden = HAS_OWN_CONTENT.has(industry);
      renderedIndustry = industry;
    }

    cards.forEach((card, index) => {
      card.hidden = index >= FIRST_COUNT && !view.isExpanded;
      const isSelected = Boolean(menu) && menu.source.industry === industry && isChoiceOf(menu, TEMPLATE_CHOICES[index]);
      card.setAttribute('aria-pressed', String(isSelected));
    });
    more.setAttribute('aria-expanded', String(view.isExpanded));
    moreLabel.textContent = view.isExpanded ? '閉じる' : `もっと見る（全${TEMPLATE_CHOICES.length}種類）`;

    if (!menu) return;
    renderMenu(currentThumb, menu);
    screen.querySelector('[data-template-name]').textContent = LAYOUT_NAMES[menu.layout];
    screen.querySelector('[data-template-note]').textContent = LAYOUT_NOTES[menu.layout];
    // このテンプレートに入っている初期設定（送信先のテンプレートは決めない。ログ #13）
    const nameOf = (area) => (area.kind === 'head' ? '看板' : area.label);
    screen.querySelector('[data-defaults="url"]').textContent = menu.areas.filter((area) => area.initial === 'url').map(nameOf).join('・');
    screen.querySelector('[data-defaults="suggest"]').textContent = menu.areas.filter((area) => area.initial === 'suggest').map(nameOf).join('・');
  }

  subscribe(render);
}
