// 一覧（S7）に最初から並べておくサンプルのメニュー。
// 表示・停止や入れ替わりの確認を試せるように、表示中のものと、停止したものを1つずつ用意する。
import { applyPalette, buildTemplate, suggestedTemplate } from './templates.js';

const INDUSTRY = 'salon';

export const SAMPLE_FOLDERS = [
  { id: 'none', name: '未分類' },
  { id: 'past', name: '過去のメニュー' },
];

// draft：新規作成の初期値（state.js の newDraft()）。サンプルの中身も、作ったメニューと同じ形でそろえる
export function sampleMenus(newDraft) {
  return [
    sampleMenu({ id: 'autumn', name: '秋のキャンペーン', folderId: 'none', date: '2026.10.01', layout: 'basic', palette: 'beige-brown' }, newDraft()),
    sampleMenu({ id: 'summer', name: '夏のキャンペーン', folderId: 'past', date: '2026.07.01', layout: 'basic', palette: 'mint-green' }, newDraft()),
  ];
}

function sampleMenu({ id, name, folderId, date, layout, palette }, { edits, settings }) {
  const menu = buildTemplate(INDUSTRY, layout);
  applyPalette(menu, palette);
  for (const area of menu.areas) {
    area.action = area.initial === 'url'
      ? { type: 'url', url: 'https://example.com/reserve' }
      : { type: 'template', template: suggestedTemplate(area) };
  }
  return {
    id, name, folderId, created: date, updated: date, isDraft: false,
    content: { industry: INDUSTRY, layout, name, menu, edits, settings, reachedStep: 3 },
  };
}
