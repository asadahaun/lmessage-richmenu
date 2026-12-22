// 左のステップ表示（docs/04、ログ #101・#130）。一度開いたステップは押して移れる（今の管理画面と同じ。#102 で押せなくしたのを戻した）。
// 1 テンプレートを選ぶ／2 文字・色・アイコンの編集／3 タップエリアとアクション／4 詳細設定。
// 1 と 2 はどちらも S2（#s2）の中の切り替えなので、S2 のどちらを出しているかは s2-template.js から受け取る。
// 画像をアップロードして作るとき（E0・E1）は 2 が無いので隠し、1 の名前を「画像をアップロード」にして番号を詰める。
// 見た目は変えず、href・aria-current・data-status・hidden・textContent の付け外しだけを行う（docs/07 の4-1）
import { getState, setState } from './state.js';

const items = [...document.querySelectorAll('.c-stepper__item')];
let route = null; // 今の画面（main.js の ROUTES の1つ）
let isPicking = true; // S2 でテンプレートの一覧を出しているか

// main.js：画面が切り替わったとき
export function setStepRoute(next) {
  const wasTemplate = route?.screen === 's2';
  route = next;
  // ほかの画面から S2 に入ったときは、一覧か編集の欄かが決まってから描く（s2-template.js が setTemplateView を呼ぶ）。
  // 先に描くと、前に S2 を出したときの状態で、まだ開いていないステップまで開いたことにしてしまう
  if (next.screen === 's2' && !wasTemplate) return;
  render();
}

// s2-template.js：S2 で一覧と編集の欄を切り替えたとき
export function setTemplateView(picking) {
  isPicking = picking;
  if (route?.screen === 's2') render();
}

function currentStep() {
  if (route.step === null) return null;
  if (route.screen === 's2') return isPicking ? 1 : 2;
  return route.step;
}

// 一度開いたステップは押して移れる。現在地より前のものはチェックで「済み」と見せる。いちばん先のステップは、開いただけで終えていないので番号のまま
function render() {
  const current = currentStep();
  if (current > getState().reachedStep) setState({ reachedStep: current });
  const isUpload = Boolean(route.isUpload);
  const reached = isUpload ? current : getState().reachedStep;

  let number = 0;
  for (const item of items) {
    const step = Number(item.dataset.step);
    item.hidden = isUpload && step === 2;
    if (!item.hidden) number += 1;
    item.querySelector('.c-stepper__digit').textContent = String(number);

    const label = item.querySelector('.c-stepper__label');
    if (label.dataset.uploadLabel) {
      label.dataset.templateLabel ??= label.textContent; // はじめの名前を覚えておく
      label.textContent = isUpload ? label.dataset.uploadLabel : label.dataset.templateLabel;
    }

    const link = item.querySelector('.c-stepper__step');
    const isOpen = current !== null && step !== current && step <= reached;
    if (step === current) {
      link.setAttribute('aria-current', 'step');
    } else {
      link.removeAttribute('aria-current');
    }
    if (isOpen) {
      link.setAttribute('href', link.dataset.target);
    } else {
      link.removeAttribute('href');
    }
    const other = step < reached ? 'done' : 'open';
    item.dataset.status = step === current ? 'current' : isOpen ? other : 'todo';
  }
}
