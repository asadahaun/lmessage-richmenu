// S2 のテンプレートを選ぶ部分（docs/04、ログ #83・#99）。
// カードを押すと選ぶだけ：チェックが付いて左のプレビューに映り、一覧は開いたまま。見比べてから決められる。
// 選ぶまでフッターの「次へ」は押せず、「次へ」で一覧をたたんで編集の欄を出す。
// 編集中にフッターの「戻る」を押すと一覧をまた開き、一覧で押すと新規作成のポップアップ（#s1）に戻る（ログ #98）。
// 一覧はステップの 1、編集の欄はステップの 2（見出しも STEP①・STEP②。ログ #101）。編集の欄そのものは s2-edit.js が描く
import { renderMenu } from '../preview.js';
import { chooseTemplate, getState, setState, subscribe } from '../state.js';
import { setTemplateView } from '../stepper.js';
import { buildChoice, isChoiceOf, LAYOUT_NAMES, LAYOUT_NOTES, TEMPLATE_CHOICES } from '../templates.js';

const FIRST_COUNT = 3; // 「もっと見る」を押す前に見せる数
const STAY_ROUTES = new Set(['s2', 's3']); // アイコンを選ぶモーダル（S3）は S2 の上に開くので、閉じて戻っても今の欄のまま

export function initTemplatePicker() {
  const screen = document.getElementById('screen-s2');
  const picker = screen.querySelector('[data-template-picker]');
  const editTitle = screen.querySelector('#s2-palette-title'); // 選んだあとにフォーカスを移す、編集の欄の最初の見出し
  const editBody = screen.querySelector('[data-edit-body]');
  const list = screen.querySelector('[data-template-list]');
  const more = screen.querySelector('[data-template-more]');
  const moreLabel = screen.querySelector('[data-template-more-label]');
  const back = screen.querySelector('[data-s2-back]');
  const chips = screen.querySelectorAll('[data-industry]');
  const preview = screen.querySelector('[data-preview-menu]');
  const previewEmpty = screen.querySelector('[data-preview-empty]');
  const next = screen.querySelector('[data-s2-next]'); // 編集の欄から STEP③ へ
  const toEdit = screen.querySelector('[data-s2-to-edit]'); // 一覧から編集の欄へ
  const saveDraft = screen.querySelector('[data-save-draft]');
  const title = screen.querySelector('#s2-title');
  const heads = screen.querySelectorAll('[data-s2-head]');

  // 画面の上だけの状態：一覧を出しているか（まだ選んでいないときは、いつも一覧）、「もっと見る」で12種類を出しているか
  const view = { isPicking: false, isExpanded: false };
  let lastRoute = null; // 前に開いていた画面。新規作成のポップアップから来たときは一覧から始める
  let pendingView = null; // ほかの画面から左のステップの 1・2 を押したとき、S2 で出す方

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
  const isSelected = (menu, industry, choice) => Boolean(menu) && menu.source.industry === industry && isChoiceOf(menu, choice);
  const selectedIndex = (menu) => TEMPLATE_CHOICES.findIndex((choice) => isChoiceOf(menu, choice));

  // 今のテンプレートをもう一度押しても、選び直さない。選び直すと、変えた色がテンプレートのものに戻ってしまうため
  function pick(choice) {
    const { menu, industry } = getState();
    if (isSelected(menu, industry, choice)) return;
    chooseTemplate(choice);
  }

  // 編集の欄へ。一覧で業種だけ切り替えていたら、編集中のメニューの業種に戻す
  function closePicking() {
    view.isPicking = false;
    view.isExpanded = false;
    const { menu } = getState();
    setState({ industry: menu.source.industry });
  }

  // 一覧を開く。選んでいるカードが「もっと見る」の中に隠れないようにする
  function openPicking() {
    view.isPicking = true;
    const { menu } = getState();
    view.isExpanded = Boolean(menu) && selectedIndex(menu) >= FIRST_COUNT;
  }

  toEdit.addEventListener('click', () => {
    closePicking();
    editTitle.focus(); // 押したボタンは消えるので、編集の欄の最初の見出しに移す
  });

  for (const chip of chips) {
    chip.addEventListener('click', () => setState({ industry: chip.dataset.industry }));
  }

  // 左のステップの 1（一覧）・2（編集の欄）：どちらも #s2 なので、S2 にいるときはハッシュを変えずに切り替える
  function showView(name) {
    if (name === 'edit' && getState().menu) closePicking();
    else openPicking();
  }
  for (const link of document.querySelectorAll('.c-stepper__link[data-s2-view]')) {
    link.addEventListener('click', (event) => {
      if (!link.hasAttribute('href')) return; // まだ開いていないステップ
      if (location.hash !== '#s2') {
        pendingView = link.dataset.s2View;
        return;
      }
      event.preventDefault();
      showView(link.dataset.s2View);
      render(getState());
      title.focus(); // 画面を切り替えたときと同じく、見出しに移す
    });
  }

  more.addEventListener('click', () => {
    view.isExpanded = !view.isExpanded;
    render(getState());
  });

  // フッターの「戻る」：編集中ならテンプレートの一覧を開き直す。一覧を出しているときは、作り方を選ぶポップアップに戻る
  back.addEventListener('click', () => {
    const { menu } = getState();
    if (!menu || view.isPicking) {
      location.hash = '#s1';
      return;
    }
    openPicking();
    render(getState());
    (cards[selectedIndex(menu)] ?? cards[0]).focus();
  });

  // S2 に入ったとき：新規作成のポップアップから来たなら一覧、ほかの画面（STEP③ や、#s2 を直接開いたとき）からなら編集の欄
  window.addEventListener('routechange', (event) => {
    const { id } = event.detail;
    const from = lastRoute;
    lastRoute = id;
    if (id !== 's2' || STAY_ROUTES.has(from)) return;
    if (pendingView) {
      showView(pendingView);
      pendingView = null;
    } else if (from === 's1') {
      openPicking();
    } else {
      view.isPicking = false;
      view.isExpanded = false;
      const { menu } = getState();
      if (menu) setState({ industry: menu.source.industry });
    }
    render(getState());
  });

  // ---------- 描画 ----------
  let renderedIndustry = null;

  function render({ menu, industry }) {
    const isPicking = !menu || view.isPicking;
    picker.hidden = !isPicking;
    editBody.hidden = isPicking;

    // まだ選んでいないときは、プレビューに案内を出し、先に進めないようにする
    preview.hidden = !menu;
    previewEmpty.hidden = Boolean(menu);
    saveDraft.hidden = !menu; // 保存するものがまだ無い（ログ #59）
    toEdit.hidden = !isPicking;
    toEdit.disabled = !menu; // 選ぶまでは押せない
    next.hidden = isPicking;
    for (const head of heads) {
      head.hidden = (head.dataset.s2Head === 'pick') !== isPicking;
    }
    setTemplateView(isPicking);

    for (const chip of chips) {
      chip.setAttribute('aria-pressed', String(chip.dataset.industry === industry));
    }
    if (industry !== renderedIndustry) {
      cards.forEach((card, index) => renderMenu(card.querySelector('.p-menu'), buildChoice(industry, TEMPLATE_CHOICES[index])));
      renderedIndustry = industry;
    }

    cards.forEach((card, index) => {
      card.hidden = index >= FIRST_COUNT && !view.isExpanded;
      card.setAttribute('aria-pressed', String(isSelected(menu, industry, TEMPLATE_CHOICES[index])));
    });
    more.setAttribute('aria-expanded', String(view.isExpanded));
    moreLabel.textContent = view.isExpanded ? '閉じる' : `もっと見る（全${TEMPLATE_CHOICES.length}種類）`;
  }

  subscribe(render);
}
