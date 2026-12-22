// 状態（CLAUDE.md：JSのオブジェクトで持ち、保存しない。リロードで初期状態に戻る）。
// 画面は subscribe() で変更を受け取り、状態を読んで属性とテキストだけを書き換える。
import { SAMPLE_FOLDERS, sampleMenus } from './samples.js';
import { applyEdits, buildTemplate, collectEdits, templatesOf, unsetAreas } from './templates.js';

// 新しく作るときの初期値。「新規作成」でもここに戻す（library.js）
export const newDraft = () => ({
  editingId: null, // 一覧のどのメニューを編集しているか。まだ保存していなければ null
  name: '', // 管理名
  folderId: 'none', // 入れるフォルダ
  addToTop: true, // 新しく作ったメニューを、フォルダの一番上に入れるか（S1。ログ #88）
  template: null, // 選んだテンプレートの id（S2）。まだ選んでいなければ null
  menu: null, // 編集中のメニュー（S2 でテンプレートを選んでから）。templates.js の buildTemplate() の形
  edits: { fields: {}, actions: {} }, // テンプレートを替えても引き継ぐ編集（templates.js）
  reachedStep: 1, // いちばん先まで開いたステップ。左のステップ表示から行き来できる範囲（main.js）
  selectedPart: null, // S2 で編集中の部品：'bg' か areas の番号
  selectedArea: null, // S4 でアクションを設定中のエリア：areas の番号
  // S5 の詳細設定（既存の STEP④ の項目）
  settings: { barText: '◀ お問合せ／メニュー ▲', openByDefault: true }, // 「◀ ▲」も文の一部（今の管理画面と同じ。ログ #113）
  savedSnapshot: null, // 最後に保存したとき（か、作り始めたとき）の中身。変えたかどうかを比べる
});

const state = {
  ...newDraft(),
  name: 'メインメニュー',
  template: 'hair-salon', // #s2 などを直接開いたときは、美容室の最初のテンプレートを選んだ状態で始める
  industry: 'salon', // 業種（S2）
  uploads: [], // S3 でアップロードした画像 { id, url, name }
  library: sampleMenus(newDraft), // リッチメニューの一覧（S7）
  folders: SAMPLE_FOLDERS, // 一覧のフォルダ { id, name }
  listFolderId: 'none', // 一覧で開いているフォルダ
  publishedId: 'autumn', // いま友だちに表示中のメニュー。止めているときは null
  notice: null, // 一覧に出すトースト { text, undo }。undo は「元に戻す」で戻す値と、そのときの文 { patch, text }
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

// 保存していない変更があるかを比べるための、編集中の中身
export function snapshot() {
  const { name, folderId, menu, settings } = state;
  return JSON.stringify({ name, folderId, menu, settings });
}

// S2 でテンプレートのカードを選んだとき。編集中のメニューがあれば、
// 編集した文言・ロゴ・アクションを引き継ぎ、色は選んだテンプレートのものにする（ログ #57）
export function chooseTemplate(templateId) {
  const { menu, edits } = state;
  const carried = menu ? collectEdits(menu, edits) : edits;
  const next = applyEdits(buildTemplate(templateId), carried);
  setState({
    template: templateId,
    edits: carried,
    menu: next,
    selectedPart: 0,
    selectedArea: unsetAreas(next)[0] ?? 0, // S4 は最初の未設定のエリアから始める（どこから手を付ければよいかが分かる）
  });
  if (!menu) state.savedSnapshot = snapshot(); // 作り始めの状態。何も変えずに離れたら下書きを作らない
}

// #s2 などを直接開いたとき、選んであるテンプレート（初めは美容室の最初のもの）で編集中のメニューを用意する。
// 「新規作成」から来て、まだテンプレートを選んでいなければ（template が null）、S2 ではテンプレートを選ぶところから始める。
// それより先（#s4 など）を直接開いたときは、中身が無いと画面を組み立てられないので、今の業種の最初のテンプレートで用意する
export function ensureMenu({ isFirstStep }) {
  const { menu, template, industry } = state;
  if (menu) return;
  if (template || !isFirstStep) chooseTemplate(template ?? templatesOf(industry)[0].id);
}
