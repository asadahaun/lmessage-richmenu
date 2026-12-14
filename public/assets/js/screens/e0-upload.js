// E0 画像をアップロード（空状態）と E1 画像サイズが合わない（エラー）。docs/04。
// 既存の点線のドロップ領域は残し、ヒント欄を Canva の案内から「エルメで作る」への誘導に変える。
// 選んだ画像の大きさをその場で調べ、合わなければ #e1 に切り替えて、理由と直し方を出す。
// E1 は E0 と同じ section にエラーの通知を出した状態（ログ #46）。

const SIZES = [
  { width: 2500, height: 1686, size: 'large' },
  { width: 2500, height: 843, size: 'small' },
];
const ACCEPTED_TYPES = new Set(['image/png', 'image/jpeg']);
const SCREEN_NAMES = { e0: '画像をアップロード', e1: '画像のサイズが合わない' };

// #e1 を直接開いたときに出す例（docs/04 の文言のとおり）
const SAMPLE_ERROR = { name: 'salon_menu.png', type: 'image/png', width: 1080, height: 1080 };

export function initUploadScreen() {
  const screen = document.getElementById('screen-e0');
  const preview = screen.querySelector('[data-upload-preview]');
  const previewImg = screen.querySelector('[data-upload-img]');
  const previewEmpty = screen.querySelector('[data-upload-empty]');
  const errorNotice = screen.querySelector('[data-upload-error]');
  const okNotice = screen.querySelector('[data-upload-ok]');
  const hint = screen.querySelector('[data-upload-hint]');
  const drop = screen.querySelector('[data-upload-drop]');

  let rejected = null; // 合わなかった画像 { name, type, width, height }
  let previousId = null;

  const showError = (file) => {
    const typeOk = ACCEPTED_TYPES.has(file.type);
    screen.querySelector('[data-upload-error-title]').textContent = typeOk
      ? 'この画像はサイズが合わないため使えません'
      : 'このファイルは形式が合わないため使えません';
    screen.querySelector('[data-upload-error-text]').textContent = typeOk
      ? `${file.name} は ${file.width} × ${file.height}px です。2500 × 1686px（大）または 2500 × 843px（小）の画像を選んでください。`
      : `${file.name} は .jpg か .png ではありません。.jpg か .png の画像を選んでください。`;
  };

  // 画面に入るとき：#e1 ならエラーを出す。プレビューは「画像が設定されていません」のまま（docs/04）
  window.addEventListener('routechange', (event) => {
    const { id } = event.detail;
    if (id !== 'e0' && id !== 'e1') {
      previousId = id;
      return;
    }
    screen.dataset.screen = SCREEN_NAMES[id]; // タブのタイトル（main.js がこのあと読む）
    const isError = id === 'e1';
    if (isError) showError(rejected ?? SAMPLE_ERROR);
    errorNotice.hidden = !isError;
    hint.hidden = isError;
    if (isError) {
      okNotice.hidden = true;
      setPreview(null);
    }
    // E0 で画像を選んで E1 になったときは、同じ画面のままなのでルーターはフォーカスを動かさない。
    // 読み上げでもすぐ分かるよう、エラーの通知に移す
    if (isError && previousId === 'e0') errorNotice.focus();
    previousId = id;
  });

  // ---------- 画像を選ぶ（クリック、またはドロップ領域へのドラッグ＆ドロップ） ----------
  for (const input of screen.querySelectorAll('[data-upload-input]')) {
    input.addEventListener('change', async () => {
      const [file] = input.files;
      input.value = '';
      if (file) await check(file);
    });
  }

  async function check(file) {
    const info = { name: file.name, type: file.type, width: 0, height: 0 };
    if (ACCEPTED_TYPES.has(file.type)) {
      const bitmap = await createImageBitmap(file);
      info.width = bitmap.width;
      info.height = bitmap.height;
      bitmap.close();
    }
    const match = SIZES.find((size) => size.width === info.width && size.height === info.height);

    if (!match) {
      rejected = info;
      if (location.hash === '#e1') {
        showError(info); // 別の画像を選び直しても合わなかったとき
        errorNotice.focus();
      } else {
        location.hash = '#e1';
      }
      return;
    }

    rejected = null;
    preview.dataset.size = match.size;
    setPreview(URL.createObjectURL(file));
    screen.querySelector('[data-upload-ok-title]').textContent = `${file.name}（${info.width} × ${info.height}px）を設定しました`;
    okNotice.hidden = false;
    if (location.hash === '#e1') location.hash = '#e0';
    okNotice.focus(); // E1 の「別の画像を選ぶ」から来たときは、押したボタンが隠れるため
  }

  function setPreview(url) {
    previewImg.hidden = !url;
    previewEmpty.hidden = Boolean(url);
    if (url) {
      previewImg.src = url;
    } else {
      preview.removeAttribute('data-size');
    }
  }

  // ドラッグ中はドロップ領域を強調する（ドロップ自体は、重ねた <input type="file"> が受け取る）
  drop.addEventListener('dragenter', () => drop.setAttribute('data-dragging', ''));
  for (const type of ['dragleave', 'drop']) {
    drop.addEventListener(type, () => drop.removeAttribute('data-dragging'));
  }
}
