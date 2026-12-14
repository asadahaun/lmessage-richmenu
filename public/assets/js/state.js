// 状態（CLAUDE.md：JSのオブジェクトで持ち、保存しない。リロードで初期状態に戻る）。
// 画面は subscribe() で変更を受け取り、状態を読んで属性とテキストだけを書き換える。
import { buildTemplate, unsetAreas } from './templates.js';

const state = {
  industry: 'salon', // 業種（S1）
  layout: 'natural', // テンプレートの型（S1）
  menu: null, // 編集中のメニュー（S2 以降）。templates.js の buildTemplate() の形
  selectedPart: null, // S2 で編集中の部品：'bg' か areas の番号
  selectedArea: null, // S4 でアクションを設定中のエリア：areas の番号
  uploads: [], // S3 でアップロードした画像 { id, url, name }
  // S5 の詳細設定（既存の STEP④ の項目）
  settings: { barText: 'お問合せ／メニュー', openByDefault: true, audience: 'all' },
  published: '秋のキャンペーン', // いま友だちに表示中のメニューの管理名（サンプル）
  justPublished: null, // S7 でトーストを出すための、直前の表示の記録 { name, replaced }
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

// S2 以降に入ったとき、編集中のメニューを用意する。
// S1 で選んだテンプレートが変わっていなければ、それまでの編集を残す
export function ensureMenu() {
  const { menu, industry, layout } = state;
  if (menu && menu.source.industry === industry && menu.source.layout === layout) return;

  const next = buildTemplate(industry, layout);
  // S4 は最初の未設定のエリアから始める（どこから手を付ければよいかが分かる）
  setState({ menu: next, selectedPart: 0, selectedArea: unsetAreas(next)[0] ?? 0 });
}
