// サイドメニューの開閉（docs/05 の8章）。
// 1280px以上：初期は開いている。ボタンで折りたたむと data-sidebar="collapsed"。
// 1280px未満：初期は折りたたみ（tokens.css の @media）。ボタンで開くと data-sidebar="open" で中身の上に重ねる。
// 幅が1280pxをまたいだら、その幅の初期状態に戻す。
const WIDE = matchMedia('(width >= 1280px)');

export function initSidebar() {
  const app = document.querySelector('.l-app');
  const toggle = document.querySelector('.l-sidebar__toggle');

  const isExpanded = () =>
    WIDE.matches ? app.dataset.sidebar !== 'collapsed' : app.dataset.sidebar === 'open';

  const sync = () => toggle.setAttribute('aria-expanded', String(isExpanded()));

  const reset = () => {
    delete app.dataset.sidebar;
    sync();
  };

  toggle.addEventListener('click', () => {
    if (isExpanded()) {
      if (WIDE.matches) app.dataset.sidebar = 'collapsed';
      else delete app.dataset.sidebar;
    } else if (WIDE.matches) {
      delete app.dataset.sidebar;
    } else {
      app.dataset.sidebar = 'open';
    }
    sync();
  });

  // 1280px未満で重ねて開いているときは、Esc で閉じる
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !WIDE.matches && app.dataset.sidebar === 'open') {
      reset();
      toggle.focus();
    }
  });

  WIDE.addEventListener('change', reset);
  sync();
}
