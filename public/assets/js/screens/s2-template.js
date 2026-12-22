// S2 のテンプレートを選ぶ部分（docs/04、ログ #83・#99）。
// カードを押すと選ぶだけ：チェックが付いて左のプレビューに映り、一覧は開いたまま。見比べてから決められる。
// 選ぶまでフッターの「次へ」は押せず、「次へ」で一覧をたたんで編集の欄を出す。
// 編集中にフッターの「戻る」を押すと一覧をまた開き、一覧で押すと新規作成のポップアップ（#s1）に戻る（ログ #98）。
// 一覧はステップの 1、編集の欄はステップの 2（見出しも STEP①・STEP②。ログ #101）。編集の欄そのものは s2-edit.js が描く
import { renderMenu } from '../preview.js';
import { chooseTemplate, getState, setState, subscribe } from '../state.js';
import { setTemplateView } from '../stepper.js';
import { buildTemplate, isChoiceOf, TEMPLATES } from '../templates.js';

const FIRST_COUNT = 3; // 「もっと見る」を押す前に見せる数
const STAY_ROUTES = new Set(['s2', 's3']); // アイコンを選ぶモーダル（S3）は S2 の上に開くので、閉じて戻っても今の欄のまま

export function initTemplatePicker() {
  const screen = document.getElementById('screen-s2');
  const picker = screen.querySelector('[data-template-picker]');
  const editTitle = screen.querySelector('#s2-part-title'); // 選んだあとにフォーカスを移す、編集の欄の最初の見出し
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
  const heads = screen.querySelectorAll('[data-s2-head]');

  // 画面の上だけの状態：一覧を出しているか（まだ選んでいないときは、いつも一覧）、「もっと見る」でその業種の6種類を出しているか
  const view = { isPicking: false, isExpanded: false };
  let lastRoute = null; // 前に開いていた画面。新規作成のポップアップから来たときは一覧から始める
  let pendingView = null; // ほかの画面から左のステップの 1・2 を押したとき、S2 で出す方

  // 12枚のカード（<template> を複製し、文言だけを入れる）。業種ごとに6枚ずつ出す（ログ #126）。絵は一度だけ描く
  const cardTemplate = document.getElementById('tpl-template-card');
  const cards = TEMPLATES.map((template) => {
    const card = cardTemplate.content.firstElementChild.cloneNode(true);
    // 名前と形の説明は絵を見れば分かるので出さない（ログ #130）。読み上げのために名前だけ付ける
    card.setAttribute('aria-label', template.name);
    renderMenu(card.querySelector('.p-menu'), buildTemplate(template.id));
    card.addEventListener('click', () => pick(template.id));
    return card;
  });
  list.replaceChildren(...cards);
  // その業種のカードの中で何番目か（「もっと見る」の前に見せるのは、初めの3つ）
  const orderOf = (index) => TEMPLATES.slice(0, index).filter((template) => template.industry === TEMPLATES[index].industry).length;
  const countOf = (industry) => TEMPLATES.filter((template) => template.industry === industry).length;

  // ---------- 操作 ----------
  const isSelected = (menu, templateId) => Boolean(menu) && isChoiceOf(menu, templateId);
  const selectedIndex = (menu) => TEMPLATES.findIndex((template) => isChoiceOf(menu, template.id));

  // 今のテンプレートをもう一度押しても、選び直さない。選び直すと、変えた色がテンプレートのものに戻ってしまうため
  function pick(templateId) {
    const { menu } = getState();
    if (isSelected(menu, templateId)) return;
    chooseTemplate(templateId);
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
    view.isExpanded = Boolean(menu) && orderOf(selectedIndex(menu)) >= FIRST_COUNT;
  }

  toEdit.addEventListener('click', () => {
    closePicking();
    editTitle.focus(); // 押したボタンは消えるので、編集の欄の最初の見出しに移す
  });

  for (const chip of chips) {
    chip.addEventListener('click', () => setState({ industry: chip.dataset.industry }));
  }

  // 左のステップの 1（一覧）・2（編集の欄）：どちらも #s2 なので、S2 にいるときはハッシュを変えずに切り替える（ログ #130）
  function showView(name) {
    if (name === 'edit' && getState().menu) closePicking();
    else openPicking();
  }
  for (const link of document.querySelectorAll('.c-stepper__step[data-s2-view]')) {
    link.addEventListener('click', (event) => {
      if (!link.hasAttribute('href')) return; // まだ開いていないステップ
      if (location.hash !== '#s2') {
        pendingView = link.dataset.s2View;
        return;
      }
      event.preventDefault();
      showView(link.dataset.s2View);
      render(getState());
      screen.querySelector('#s2-title').focus(); // 画面を切り替えたときと同じく、見出しに移す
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
  function render({ menu, industry }) {
    const isPicking = !menu || view.isPicking;
    picker.hidden = !isPicking;
    editBody.hidden = isPicking;

    // まだ選んでいないときは、プレビューに案内を出し、先に進めないようにする
    preview.hidden = !menu;
    previewEmpty.hidden = Boolean(menu);
    // 一覧を出している間は、選んだ部品のほかを沈めずに、テンプレートそのままの見え方で映す。
    // プレビューは s2-edit.js が編集中の部品を沈めて描くが、それは編集の欄を出しているときだけのもの（こちらが後に呼ばれるので描き直す）
    if (menu && isPicking) renderMenu(preview, menu);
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
    cards.forEach((card, index) => {
      card.hidden = TEMPLATES[index].industry !== industry || (orderOf(index) >= FIRST_COUNT && !view.isExpanded);
      card.setAttribute('aria-pressed', String(isSelected(menu, TEMPLATES[index].id)));
    });
    more.setAttribute('aria-expanded', String(view.isExpanded));
    moreLabel.textContent = view.isExpanded ? '閉じる' : `もっと見る（全${countOf(industry)}種類）`;
  }

  subscribe(render);
}
