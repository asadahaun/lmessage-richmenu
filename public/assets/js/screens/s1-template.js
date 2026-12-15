// S1 テンプレートを選ぶ（docs/04）。
// 業種のチップを切り替えるとテンプレート3つが業種のものに変わり、テンプレートを選ぶと左のプレビューがすぐ変わる。
import { buildTemplate, HAS_OWN_CONTENT } from '../templates.js';
import { renderMenu } from '../preview.js';
import { selectedMenu, setState, subscribe } from '../state.js';

export function initTemplateScreen() {
  const screen = document.getElementById('screen-s1');
  const chips = screen.querySelectorAll('[data-industry]');
  const radios = screen.querySelectorAll('input[name="template"]');
  const thumbs = screen.querySelectorAll('[data-thumb]');
  const preview = screen.querySelector('[data-preview-menu]');
  const urlAreas = screen.querySelector('[data-defaults="url"]');
  const suggestAreas = screen.querySelector('[data-defaults="suggest"]');
  const sampleNote = screen.querySelector('[data-sample-note]');

  for (const chip of chips) {
    chip.addEventListener('click', () => setState({ industry: chip.dataset.industry }));
  }
  for (const radio of radios) {
    radio.addEventListener('change', () => setState({ layout: radio.value }));
  }

  const carryNote = screen.querySelector('[data-carry-note]');
  let renderedIndustry = null;

  subscribe(({ industry, layout, menu }) => {
    for (const chip of chips) {
      chip.setAttribute('aria-pressed', String(chip.dataset.industry === industry));
    }
    for (const radio of radios) {
      radio.checked = radio.value === layout;
    }

    // サムネイルは業種が変わったときだけ描き直す
    if (industry !== renderedIndustry) {
      for (const thumb of thumbs) {
        renderMenu(thumb, buildTemplate(industry, thumb.dataset.thumb));
      }
      sampleNote.hidden = HAS_OWN_CONTENT.has(industry);
      renderedIndustry = industry;
    }

    // 選び直しているときは、編集した内容を引き継いだ姿を見せる（ログ #57）
    const template = selectedMenu();
    renderMenu(preview, template);
    carryNote.hidden = !menu;

    // 「このテンプレートに入っている初期設定」
    const nameOf = (area) => (area.kind === 'head' ? '看板' : area.label);
    urlAreas.textContent = template.areas.filter((area) => area.initial === 'url').map(nameOf).join('・');
    suggestAreas.textContent = template.areas.filter((area) => area.initial === 'suggest').map(nameOf).join('・');
  });
}
