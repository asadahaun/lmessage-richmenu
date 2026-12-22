// タップしたときのアクション（S4。docs/04、ログ #109）。今の L Message の作りに合わせる。
// area.action は null（未設定）か、次の形。どれか1つでも決まっていれば「設定済み」
// {
//   mode: 'normal' | 'scheme',  // LINE URLスキームにしているか（スキームはほかと同時に使えない）
//   elme: [{ type, ... }],      // エルメアクション（複数を重ねられる。アクションのポップアップで決める）
//   friend: { type, value, raw, page?, kind? } | null, // 友だちアクション（1つ）。page：予約・継続商品のどのページか、kind：単品か継続か
//   switch: { mode: 'show' | 'stop', menuId } | null, // リッチメニュー切り替え
//   scheme: { type, value } | null,          // LINE URLスキーム（1つ）
// }
// このプロトタイプでは送ったり付けたりはしない。選んだ内容だけを覚える

export const emptyAction = () => ({ mode: 'normal', elme: [], friend: null, switch: null, scheme: null });

// 見本の選択肢（本来はアカウントに登録してあるもの）
export const SAMPLES = {
  templates: ['お店の紹介', 'スタイリスト紹介', 'メニュー紹介', 'クーポン', '予約の案内', 'アクセス'],
  steps: ['初回来店後のフォロー', '誕生月のご案内'],
  reminds: ['予約前日のリマインド', '来店3日後のお礼'],
  tags: ['新規', 'リピーター', 'VIP'],
  infos: ['登録情報を削除', '来店回数に1を足す'],
  statuses: ['未対応', '対応中', '対応済み'],
  forms: ['来店前アンケート', 'ご意見フォーム'],
  salon: ['カット・カラーの予約'],
  lesson: ['ヘアセット講座の予約'],
  events: ['周年イベントの予約'],
  shopSingle: ['ヘアオイル', 'シャンプーとトリートメントのセット'],
  shopSubscription: ['ヘアケアの定期便'],
  conversions: ['予約完了ページ'],
};

// エルメアクションの種類（アクションのポップアップの左の一覧の順）。adConversion はリッチメニューでは使えない
export const ELME_TYPES = [
  { id: 'step', name: 'ステップ' },
  { id: 'template', name: 'テンプレート' },
  { id: 'text', name: 'テキスト' },
  { id: 'remind', name: 'リマインド' },
  { id: 'tag', name: 'タグ' },
  { id: 'bookmark', name: 'ブックマーク' },
  { id: 'info', name: '友だち情報' },
  { id: 'status', name: '対応ステータス' },
  { id: 'block', name: 'ブロック' },
];
export const elmeTypeName = (type) => ELME_TYPES.find((item) => item.id === type).name;

// 追加したときの初めの値
export function newElme(type) {
  const defaults = {
    step: { op: 'start', step: '' },
    template: { template: '' },
    text: { text: '' },
    remind: { op: 'start', remind: '', endDate: '', endTime: '' },
    tag: { tag: '', op: 'add' },
    bookmark: { op: 'add' },
    info: { info: '' },
    status: { op: 'add', status: '' },
    block: { op: 'block' },
  };
  return { type, ...defaults[type] };
}

// 畳んだ行に出す要約。value が空なら「未設定」（ログ #109：今の画面の「タグ　をつける」のような抜けを出さない）
export function summarizeElme(item) {
  const quote = (text) => (text ? `「${text}」` : '');
  switch (item.type) {
    case 'step': return item.step ? `${quote(item.step)}を${item.op === 'start' ? '開始' : '停止'}` : '';
    case 'template': return item.template ? quote(item.template) : '';
    case 'text': return item.text ? quote(item.text.length > 20 ? `${item.text.slice(0, 20)}…` : item.text) : '';
    case 'remind': return item.remind ? `${quote(item.remind)}を${item.op === 'start' ? '開始' : '停止'}` : '';
    case 'tag': return item.tag ? `${quote(item.tag)}を${item.op === 'add' ? 'つける' : '外す'}` : '';
    case 'bookmark': return item.op === 'add' ? 'ブックマークする' : 'ブックマークを外す';
    case 'info': return item.info;
    case 'status': return item.status ? `${quote(item.status)}を${item.op === 'add' ? 'つける' : '外す'}` : '';
    case 'block': return { block: 'ブロックする', unblock: 'ブロック解除', show: '表示', hide: '非表示' }[item.op];
    default: return '';
  }
}

// 友だちアクション（タイルの順）。今の管理画面と同じく、種類ごとに下に出す欄が違う。
// input：url・tel・email は1行の入力、text は複数行の入力、それ以外は SAMPLES の見本から選ぶ（shop は kind で見本を替える）。
// label・placeholder は今の管理画面の文言。pages：予約ページか予約履歴・キャンセルページかを選ぶ。
// after：外部のページに移るもの（「ページ表示後に」の案内を出す）
export const FRIEND_TYPES = [
  { id: 'page', name: '指定ページをひらく', icon: 'monitor', input: 'url', label: '指定ページのURL', placeholder: '指定ページのURLを入力してください', after: true },
  { id: 'form', name: '回答フォームをひらく', icon: 'clipboard-list', input: 'forms', label: '回答フォームをひらく', placeholder: '回答フォームを選択してください' },
  { id: 'salon', name: 'サロン予約をひらく', icon: 'calendar-heart', input: 'salon', label: 'サロン・面談予約をひらく', placeholder: 'サロン・面談予約を選択してください', pages: true, after: true },
  { id: 'lesson', name: 'レッスン予約をひらく', icon: 'calendar-check', input: 'lesson', label: 'レッスン予約をひらく', placeholder: 'レッスン予約を選択してください', pages: true, after: true },
  { id: 'event', name: 'イベント予約をひらく', icon: 'flag', input: 'events', label: 'イベント予約をひらく', placeholder: 'イベント予約を選択してください', after: true },
  { id: 'shop', name: '商品販売ページをひらく', icon: 'store', input: 'shop', label: '商品販売ページをひらく', placeholder: '商品を選択してください', after: true },
  { id: 'conversion', name: 'コンバージョン登録ページをひらく', icon: 'waypoints', input: 'conversions', label: 'コンバージョン登録ページをひらく', placeholder: 'コンバージョンを選択してください', after: true },
  { id: 'tel', name: '電話をかけさせる', icon: 'phone', input: 'tel', label: '電話番号を入力', placeholder: '電話番号を入力してください　例）08012345678' },
  { id: 'say', name: 'テキストを送らせる', icon: 'message-circle-more', input: 'text', label: 'テキストを送らせる', placeholder: '送信させたいテキストを入力してください' },
  { id: 'mail', name: 'メールを送らせる', icon: 'mail', input: 'email', label: 'メールを送らせる', placeholder: '送信先のメールアドレスを入力してください' },
];

// 友だちアクションで選べる見本。商品販売ページは、単品商品か継続商品かで替わる
export const friendSamples = (friend) => (friend.type === 'shop'
  ? SAMPLES[friend.kind === 'subscription' ? 'shopSubscription' : 'shopSingle']
  : SAMPLES[FRIEND_TYPES.find((item) => item.id === friend.type).input]);

// 初めの形。見本から選ぶものも、今の管理画面と同じく「選択してください」から始める（選ぶまで未設定）。
// 商品販売ページの page は、継続商品のときだけ使う（販売ページ／決済カード変更ページ／解約ページ）
export function newFriend(type) {
  const { pages } = FRIEND_TYPES.find((item) => item.id === type);
  return { type, value: '', raw: '', ...(pages && { page: 'reserve' }), ...(type === 'shop' && { kind: 'single', page: 'sale' }) };
}

// LINE URLスキーム（タイルの順）。input が null のものは、選ぶだけで決まる
export const SCHEME_TYPES = [
  { id: 'share', name: 'LINE公式アカウントをシェアする', icon: 'share-2', input: 'text', label: 'シェアしたいLINE公式アカウントのLINE IDを入力', placeholder: '例）@281qduvu' },
  { id: 'shareText', name: '友だちにテキストをシェアする', icon: 'message-circle-more', input: 'text', label: 'シェアするテキスト', placeholder: '' },
  { id: 'camera', name: 'カメラを起動させる', icon: 'camera', input: null },
  { id: 'cameraRoll', name: 'カメラロールを開かせる', icon: 'image', input: null },
  { id: 'location', name: '位置情報を送らせる', icon: 'map-pin', input: null },
  { id: 'profile', name: '他LINE公式アカウントのプロフィール画面を開く', icon: 'smartphone', input: 'text', label: '開くLINE公式アカウントのLINE IDを入力', placeholder: '例）@281qduvu' },
  { id: 'custom', name: 'カスタム設定（上級者向け）', icon: 'wrench', input: 'url', label: 'LINE URLスキーム', placeholder: 'https://line.me/R/…' },
];

const findType = (list, id) => list.find((item) => item.id === id);
const hasValue = (types, choice) => Boolean(choice) && (!findType(types, choice.type).input || Boolean(choice.value));

// アクションのどれかが決まっているか（エリアの「設定済み」）
export function isActionSet(action) {
  if (!action) return false;
  if (action.mode === 'scheme') return hasValue(SCHEME_TYPES, action.scheme);
  return action.elme.some((item) => summarizeElme(item))
    || hasValue(FRIEND_TYPES, action.friend)
    || (action.switch?.mode === 'stop' || Boolean(action.switch?.menuId));
}

// 友だちアクションの説明。予約は履歴のページを選んだときだけ添え、商品は継続商品のときだけ、どのページかを添える
const FRIEND_PAGE_NAMES = { history: '予約履歴・キャンセルページ', card: '決済カード変更ページ', cancel: '解約ページ' };
function describeFriend(friend) {
  const extras = friend.kind === 'subscription' ? ['継続商品'] : [];
  if (friend.type !== 'shop' || friend.kind === 'subscription') extras.push(FRIEND_PAGE_NAMES[friend.page]);
  const extra = extras.filter(Boolean).map((text) => `・${text}`).join('');
  return `${findType(FRIEND_TYPES, friend.type).name}（${friend.value}${extra}）`;
}

// 設定したアクションの説明（S7 の「設定済みアクション」）。title：最初の1つ、detail：残り
export function describeAction({ action }, menuNameOf = () => '') {
  const parts = [];
  if (action.mode === 'scheme') {
    const type = findType(SCHEME_TYPES, action.scheme.type);
    parts.push(action.scheme.value ? `${type.name}（${action.scheme.value}）` : type.name);
  } else {
    for (const item of action.elme) {
      const summary = summarizeElme(item);
      if (summary) parts.push(`${elmeTypeName(item.type)} ${summary}`);
    }
    if (hasValue(FRIEND_TYPES, action.friend)) parts.push(describeFriend(action.friend));
    if (action.switch?.mode === 'stop') parts.push('リッチメニューの表示を停止する');
    else if (action.switch?.menuId) parts.push(`リッチメニュー「${menuNameOf(action.switch.menuId)}」に切り替える`);
  }
  const [title = '', ...rest] = parts;
  return { title, detail: rest.join('、') };
}

// 送信先のテンプレートの件数（S5 のチェック）
export const templateCount = (menu) => menu.areas.reduce((sum, area) => sum + (area.action?.mode === 'normal' ? area.action.elme.filter((item) => item.type === 'template' && item.template).length : 0), 0);
