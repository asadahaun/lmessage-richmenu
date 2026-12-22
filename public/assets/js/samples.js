// 一覧（S7）に最初から並べておくサンプルのメニュー。
// 表示・停止や入れ替わりの確認を試せるように、表示中のものと、停止したものを1つずつ用意する。
import { emptyAction } from './actions.js';
import { buildTemplate, suggestedTemplate } from './templates.js';

export const SAMPLE_FOLDERS = [
  { id: 'none', name: '未分類' },
  { id: 'past', name: '過去のメニュー' },
];

// draft：新規作成の初期値（state.js の newDraft()）。サンプルの中身も、作ったメニューと同じ形でそろえる
export function sampleMenus(newDraft) {
  return [
    sampleMenu({ id: 'autumn', name: '秋のキャンペーン', folderId: 'none', date: '2026.10.01', template: 'autumn' }, newDraft()),
    sampleMenu({ id: 'summer', name: '夏のキャンペーン', folderId: 'past', date: '2026.07.01', template: 'pop' }, newDraft()),
  ];
}

function sampleMenu({ id, name, folderId, date, template }, { edits, settings }) {
  const menu = buildTemplate(template);
  for (const area of menu.areas) {
    // 予約のエリアは予約ページ（友だちアクション）、ほかはテンプレートを送る（エルメアクション）。ログ #109 の形
    area.action = area.initial === 'url'
      ? { ...emptyAction(), friend: { type: 'page', value: 'https://example.com/reserve' } }
      : { ...emptyAction(), elme: [{ type: 'template', template: suggestedTemplate(area) }] };
  }
  return {
    id, name, folderId, created: date, updated: date, isDraft: false,
    content: { industry: menu.source.industry, template, name, menu, edits, settings, reachedStep: 4 },
  };
}
