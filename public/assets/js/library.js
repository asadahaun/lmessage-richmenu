// 一覧（S7）に並ぶメニューの、新規作成・呼び出し・保存。保存先はページの中だけで、リロードすると消える。
import { getState, newDraft, setState, snapshot } from './state.js';
import { unsetAreas } from './templates.js';

// 管理名が空のまま保存したときの名前
const UNTITLED = '名称未設定';
export const menuName = () => getState().name.trim() || UNTITLED;

// 「新規作成」：前のメニューの管理名や編集を残さず、初めの状態から作る（業種は同じ店なので残す）
export function startNew() {
  setState(newDraft());
}

// 一覧のメニューを開く。複製してから編集するので、保存するまで一覧の中身は変わらない
export function openMenu(id) {
  const content = structuredClone(getState().library.find((entry) => entry.id === id).content);
  setState({ ...newDraft(), ...content, editingId: id, selectedPart: 0, selectedArea: unsetAreas(content.menu)[0] ?? 0 });
  getState().savedSnapshot = snapshot();
}

export function hasUnsavedChanges() {
  const { menu, savedSnapshot } = getState();
  return menu !== null && snapshot() !== savedSnapshot;
}

// 編集中の中身を一覧に入れる。isDraft：友だちにはまだ表示していない変更があるか
export function saveMenu({ isDraft }) {
  const { editingId, industry, layout, name, menu, edits, settings, library } = getState();
  const id = editingId ?? `menu-${Date.now()}`;
  const item = {
    id,
    name: menuName(),
    audience: settings.audience,
    updated: today(),
    isDraft,
    content: structuredClone({ industry, layout, name, menu, edits, settings }),
  };
  setState({ editingId: id, library: [item, ...library.filter((entry) => entry.id !== id)] });
  getState().savedSnapshot = snapshot();
  return id;
}

// 「下書き保存」：一覧に戻って、保存したことと、友だちへの見え方を伝える
export function saveDraft() {
  const id = saveMenu({ isDraft: true });
  const effect = id === getState().publishedId ? '友だちへの表示はそのままです' : '友だちにはまだ見えません';
  setState({ notice: { text: `「${menuName()}」を下書き保存しました（${effect}）`, undoTo: null } });
}

function today() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('/');
}
