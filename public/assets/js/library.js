// 一覧（S7）に並ぶメニューの操作：新規作成・呼び出し・保存、表示・停止、複製・削除、フォルダ。
// 保存先はページの中だけで、リロードすると消える。
import { getState, newDraft, setState, snapshot } from './state.js';
import { unsetAreas } from './templates.js';

// このアカウントの友だちの数（サンプル）。絞り込みは用意していないので、表示すると全員に出る
export const FRIEND_COUNT = 3;

// 管理名が空のまま保存したときの名前
const UNTITLED = '名称未設定';
export const menuName = () => getState().name.trim() || UNTITLED;

// 「新規作成」：前のメニューの管理名や編集を残さず、初めの状態から作る（業種は同じ店なので残す）。
// フォルダは、一覧で開いているものを選んでおく
export function startNew() {
  setState({ ...newDraft(), folderId: getState().listFolderId });
}

export function findMenu(id) {
  return getState().library.find((entry) => entry.id === id);
}

// 一覧のメニューを開く。複製してから編集するので、保存するまで一覧の中身は変わらない
export function openMenu(id) {
  const { content: saved, folderId } = findMenu(id);
  const content = structuredClone(saved);
  setState({ ...newDraft(), ...content, folderId, editingId: id, selectedPart: 0, selectedArea: unsetAreas(content.menu)[0] ?? 0 });
  getState().savedSnapshot = snapshot();
}

export function hasUnsavedChanges() {
  const { menu, savedSnapshot } = getState();
  return menu !== null && snapshot() !== savedSnapshot;
}

// 編集中の中身を一覧に入れる。isDraft：友だちにはまだ表示していない変更があるか
export function saveMenu({ isDraft }) {
  const { editingId, industry, template, name, folderId, addToTop, menu, edits, settings, reachedStep, library } = getState();
  const id = editingId ?? `menu-${Date.now()}`;
  const item = {
    id,
    name: menuName(),
    folderId,
    created: findMenu(id)?.created ?? today(),
    updated: today(),
    isDraft,
    content: structuredClone({ industry, template, name, menu, edits, settings, reachedStep }),
  };
  // 初めて保存するときは、S1 の「フォルダ内の一番上に追加する」を外していれば一番下に入れる（ログ #88）
  const others = library.filter((entry) => entry.id !== id);
  const isNew = others.length === library.length;
  // 戻った一覧で保存したメニューが見えるように、そのフォルダを開いておく
  setState({ editingId: id, library: isNew && !addToTop ? [...others, item] : [item, ...others], listFolderId: folderId });
  getState().savedSnapshot = snapshot();
  return id;
}

// 今日の日付。今の管理画面と同じ「2026.12.04」の形
function today() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('.');
}

// 「下書き保存」：一覧に戻って、保存したことと、友だちへの見え方を伝える
export function saveDraft() {
  const id = saveMenu({ isDraft: true });
  const effect = id === getState().publishedId ? '友だちへの表示はそのままです' : '友だちにはまだ見えません';
  setState({ notice: { text: `「${menuName()}」を下書き保存しました（${effect}）`, undo: null } });
}

// ---------- 一覧からの操作 ----------
// 「表示する」：友だち全員に表示する。前に表示していたメニューとは入れ替わる
export function showMenu(id) {
  const { library, publishedId } = getState();
  const { name } = findMenu(id);
  setState({
    publishedId: id,
    library: library.map((item) => (item.id === id ? { ...item, isDraft: false } : item)),
    notice: { text: `「${name}」を友だちに表示しました`, undo: { patch: { library, publishedId }, text: restoredText(publishedId) } },
  });
}

// 「停止する」：どのメニューも表示していない状態にする
export function stopMenu(id) {
  setState({
    publishedId: null,
    notice: { text: `「${findMenu(id).name}」の表示を停止しました`, undo: { patch: { publishedId: id }, text: restoredText(id) } },
  });
}

// 「元に戻す」を押したあとの文。id：戻して表示中になるメニュー（何も表示していなかったときは null）
export function restoredText(id) {
  return id === null ? '表示を停止した状態に戻しました' : `表示を元に戻しました（「${findMenu(id).name}」を表示中）`;
}

export function duplicateMenu(id) {
  const { library } = getState();
  const source = findMenu(id);
  const name = `${source.name} のコピー`;
  const copy = {
    ...source,
    id: `menu-${Date.now()}`,
    name,
    created: today(),
    updated: today(),
    isDraft: true, // まだ一度も友だちに見せていない
    content: { ...structuredClone(source.content), name },
  };
  setState({ library: [copy, ...library], notice: { text: `「${source.name}」を複製しました`, undo: null } });
}

export function removeMenus(ids) {
  const { library, publishedId } = getState();
  setState({
    library: library.filter((item) => !ids.includes(item.id)),
    publishedId: ids.includes(publishedId) ? null : publishedId,
    notice: { text: `${namesText(ids)}を削除しました`, undo: { patch: { library, publishedId }, text: '削除を取り消しました' } },
  });
}

export function moveMenus(ids, folderId) {
  const { library, folders } = getState();
  const folder = folders.find((item) => item.id === folderId);
  setState({
    library: library.map((item) => (ids.includes(item.id) ? { ...item, folderId } : item)),
    notice: { text: `${namesText(ids)}を「${folder.name}」に移しました`, undo: { patch: { library }, text: '元のフォルダに戻しました' } },
  });
}

export function addFolder(name) {
  const folder = { id: `folder-${Date.now()}`, name };
  setState({
    folders: [...getState().folders, folder],
    listFolderId: folder.id,
    notice: { text: `フォルダ「${name}」を追加しました`, undo: null },
  });
}

// 1件なら管理名、2件以上なら件数で呼ぶ
export function namesText(ids) {
  return ids.length === 1 ? `「${findMenu(ids[0]).name}」` : `${ids.length}件のメニュー`;
}
