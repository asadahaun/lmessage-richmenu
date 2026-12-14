// 状態（CLAUDE.md：JSのオブジェクトで持ち、保存しない。リロードで初期状態に戻る）。
// 画面は subscribe() で変更を受け取り、状態を読んで属性とテキストだけを書き換える。

const state = {
  industry: 'salon', // 業種（templates.js の INDUSTRIES の id）
  layout: 'natural', // テンプレートの型（templates.js の LAYOUTS の id）
};

const listeners = new Set();

export function getState() {
  return state;
}

export function setState(patch) {
  Object.assign(state, patch);
  for (const listener of listeners) {
    listener(state);
  }
}

export function subscribe(listener) {
  listeners.add(listener);
  listener(state);
}
