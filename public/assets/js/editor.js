// 編集画面（S1〜S5）に共通の部品：上部の管理名・フォルダと、フッターの「下書き保存」。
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

  // フォルダ。選べるものは一覧（S7）と同じ
  const folderSelect = document.getElementById('menu-folder');
  let renderedFolders = null;
  folderSelect.addEventListener('change', () => setState({ folderId: folderSelect.value }));
  subscribe(({ folders, folderId }) => {
    if (folders !== renderedFolders) {
      folderSelect.replaceChildren(...folders.map((folder) => new Option(folder.name, folder.id)));
      renderedFolders = folders;
    }
    folderSelect.value = folderId;
  });

  for (const button of document.querySelectorAll('[data-save-draft]')) {
    button.addEventListener('click', () => {
      saveDraft();
      location.hash = '#s7';
    });
  }
}
