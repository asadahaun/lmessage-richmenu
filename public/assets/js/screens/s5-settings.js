// S5 詳細設定（docs/04）。
// 既存の STEP④ の項目（メニューバーのテキスト、トーク画面の初期表示、表示する友だち）はそのまま残し、
// 下にルールによるチェック結果を出す。「保存して友だちに表示する」で、ここで公開まで終える（課題3）。
import { needsConfirm, publish, publishChecks } from '../publish.js';
import { renderMenu } from '../preview.js';
import { subscribe, update } from '../state.js';

export function initSettingsScreen() {
  const screen = document.getElementById('screen-s5');
  const preview = screen.querySelector('[data-publish-menu]');
  const barInput = screen.querySelector('[data-bar-text]');
  const audience = screen.querySelector('[data-audience]');
  const unsetNotice = screen.querySelector('[data-check="unset"]');
  const okNotice = screen.querySelector('[data-check="ok"]');
  const okText = screen.querySelector('[data-check-ok-text]');

  // ---------- 操作 ----------
  barInput.addEventListener('input', () => update(({ settings }) => {
    settings.barText = barInput.value;
  }));
  const openRadios = screen.querySelectorAll('input[name="s5-open"]');
  for (const radio of openRadios) {
    radio.addEventListener('change', () => update(({ settings }) => {
      settings.openByDefault = radio.value === 'show';
    }));
  }
  audience.addEventListener('change', () => update(({ settings }) => {
    settings.audience = audience.value;
  }));

  // 確認することが何もなければ、S6 を出さずにそのまま表示して S7 へ（docs/04）
  screen.querySelector('[data-publish]').addEventListener('click', (event) => {
    if (needsConfirm()) return; // リンクのとおり #s6 を開く
    event.preventDefault();
    publish();
    location.hash = '#s7';
  });

  // ---------- 描画 ----------
  subscribe(({ menu, settings }) => {
    // メニューバーのテキストは、どの画面のスマホプレビューにも反映する
    for (const bar of document.querySelectorAll('.c-phone__bar')) {
      bar.textContent = `◀ ${settings.barText} ▲`;
    }
    if (barInput.value !== settings.barText) barInput.value = settings.barText;
    for (const radio of openRadios) {
      radio.checked = (radio.value === 'show') === settings.openByDefault;
    }
    audience.value = settings.audience;
    screen.querySelector('[data-bar-count]').textContent = String(settings.barText.length);

    if (!menu) return;
    renderMenu(preview, menu);

    const { unset, unsetLabel, templates } = publishChecks();
    unsetNotice.hidden = unset.length === 0;
    screen.querySelector('[data-check-unset-title]').textContent = `アクションが未設定のエリアが${unset.length}件あります`;
    screen.querySelector('[data-check-unset-text]').textContent = `${unsetLabel}：タップしても何も起きません`;

    // 問題のないことは1つの通知にまとめる（ログ #63）。未設定が残っているときは、確かめられた送信先のことだけを書く
    const allSet = unset.length === 0;
    const templatesOk = templates > 0 ? `送信先のテンプレート${templates}件はすべて存在します` : '';
    okNotice.hidden = !allSet && !templatesOk;
    screen.querySelector('[data-check-ok-title]').textContent = allSet ? 'すべてのエリアにアクションが設定されています' : templatesOk;
    okText.textContent = templatesOk;
    okText.hidden = !allSet || !templatesOk;
  });
}
