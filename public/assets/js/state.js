// 状態（CLAUDE.md：JSのオブジェクトで持ち、保存しない。リロードで初期状態に戻る）。
// 画面は subscribe() で変更を受け取り、状態を読んで属性とテキストだけを書き換える。
import { applyEdits, buildTemplate, collectEdits, unsetAreas } from './templates.js';

// 新しく作るときの初期値。「新規作成」でもここに戻す（library.js）
export const newDraft = () => ({
  editingId: null, // 一覧のどのメニューを編集しているか。まだ保存していなければ null
  name: '', // 管理名
  layout: 'natural', // テンプレートの型（S1）
  menu: null, // 編集中のメニュー（S2 以降）。templates.js の buildTemplate() の形
  edits: { fields: {}, actions: {} }, // テンプレートを替えても引き継ぐ編集（templates.js）
  reachedStep: 1, // いちばん先まで開いたステップ。左のステップ表示から行き来できる範囲（main.js）
  selectedPart: null, // S2 で編集中の部品：'bg' か areas の番号
  selectedArea: null, // S4 でアクションを設定中のエリア：areas の番号
  // S5 の詳細設定（既存の STEP④ の項目）
  settings: { barText: 'お問合せ／メニュー', openByDefault: true },
  savedSnapshot: null, // 最後に保存したとき（か、作り始めたとき）の中身。変えたかどうかを比べる
});

const state = {
  ...newDraft(),
  name: 'メインメニュー',
  industry: 'salon', // 業種（S1）
  uploads: [], // S3 でアップロードした画像 { id, url, name }
  // リッチメニューの一覧（S7）。下の2つはサンプルで、中身（content）は用意していない
  library: [
    { id: 'autumn', name: '秋のキャンペーン', updated: '2026/10/01', isDraft: false, content: null },
    { id: 'summer', name: '夏のキャンペーン', updated: '2026/07/01', isDraft: false, content: null },
  ],
  publishedId: 'autumn', // いま友だちに表示中のメニュー
  notice: null, // S7 に来たときに出すトースト { text, undoTo }
};

const listeners = new Set();

function notify() {
  for (const listener of listeners) {
    listener(state);
  }
}

export function getState() {
  return state;
}

export function setState(patch) {
  Object.assign(state, patch);
  notify();
}

// 入れ子の値（menu の中など）を書き換えるとき
export function update(change) {
  change(state);
  notify();
}

export function subscribe(listener) {
  listeners.add(listener);
  listener(state);
}

// S1 で選んでいるテンプレートのメニュー。編集中のものと同じならそれを、
// 違うテンプレートなら、編集した文言・ロゴ・アクションを引き継いだものを返す（S1 のプレビューにもこれを出す）
export function selectedMenu() {
  const { menu, industry, layout, edits } = state;
  if (!menu) return buildTemplate(industry, layout);
  if (menu.source.industry === industry && menu.source.layout === layout) return menu;
  return applyEdits(buildTemplate(industry, layout), collectEdits(menu, edits));
}

// 保存していない変更があるかを比べるための、編集中の中身
export function snapshot() {
  const { name, menu, settings } = state;
  return JSON.stringify({ name, menu, settings });
}

// S2 以降に入ったとき、S1 で選んだテンプレートから編集中のメニューを用意する
export function ensureMenu() {
  const { menu, edits } = state;
  const next = selectedMenu();
  if (next === menu) return;

  setState({
    edits: menu ? collectEdits(menu, edits) : edits,
    menu: next,
    selectedPart: 0,
    selectedArea: unsetAreas(next)[0] ?? 0, // S4 は最初の未設定のエリアから始める（どこから手を付ければよいかが分かる）
  });
  if (!menu) state.savedSnapshot = snapshot(); // 作り始めの状態。何も変えずに離れたら下書きを作らない
}
