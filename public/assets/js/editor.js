// 編集画面（S1〜S5）に共通の部品：上部の管理名と、フッターの「下書き保存」。
import { saveDraft } from './library.js';
import { setState, subscribe } from './state.js';

export function initEditor() {
  const input = document.getElementById('menu-name');
  const count = document.querySelector('[data-menu-name-count]');

  input.addEventListener('input', () => setState({ name: input.value }));
  subscribe(({ name }) => {
    if (input.value !== name) input.value = name;
    count.textContent = String(name.length);
  });

  for (const button of document.querySelectorAll('[data-save-draft]')) {
    button.addEventListener('click', () => {
      saveDraft();
      location.hash = '#s7';
    });
  }
}
