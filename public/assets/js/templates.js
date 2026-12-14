// 業種別テンプレートのデータ（docs/04 の S1）。
// 色は tokens.css の --menu-color-* の名前（data-color の値）で持つ。インラインスタイルは使わない。
// initial：そのエリアの初期設定。'url' は「予約ページを開く（URLを入れるだけ）」、'suggest' は「STEP②でおすすめを表示」。
// 送信先のテンプレートは決めない（新しいアカウントには送るものがまだないため。意思決定ログ #13）。

// 業種（salon / restaurant / school / clinic / other）と、テンプレートの型（natural / basic / reserve）の
// 名前と並びは index.html の S1 に書いてある。ここは中身だけを持つ。

// 型ごとの配色。bg：メニュー全体の地、head：看板、button：ボタンの地と文字、primary：目立たせるボタン
const COLORS = {
  natural: { bg: 'blue', head: { bg: 'kinari', fg: 'dusty-blue' }, button: { bg: 'white', fg: 'blue' } },
  basic: { bg: 'beige', button: { bg: 'white', fg: 'brown' }, primary: { bg: 'brown', fg: 'white' } },
  reserve: { bg: 'charcoal', button: { bg: 'white', fg: 'ink' }, primary: { bg: 'gold', fg: 'charcoal' } },
};

// 業種ごとの中身。スクール・整体・その他は、このプロトタイプでは共通の中身を使う
const CONTENT = {
  salon: {
    shopName: 'Hair Salon 7:00',
    headIcon: 'scissors',
    natural: [['ABOUT', 'お店の紹介', 'store'], ['STYLIST', 'スタイリスト', 'user-round'], ['MENU', 'メニュー', 'book-open']],
    basic: [['予約する', '', 'calendar-check'], ['メニュー', '', 'book-open'], ['スタイル', '', 'scissors'], ['クーポン', '', 'ticket'], ['アクセス', '', 'map-pin'], ['お問合せ', '', 'message-circle']],
    reserve: [['ご予約はこちら', '', 'calendar-check'], ['メニュー・料金', '', 'book-open'], ['アクセス', '', 'map-pin']],
  },
  restaurant: {
    shopName: 'Kitchen 7:00',
    headIcon: 'utensils',
    natural: [['MENU', 'メニュー', 'book-open'], ['TAKEOUT', 'テイクアウト', 'shopping-bag'], ['ACCESS', 'アクセス', 'map-pin']],
    basic: [['予約する', '', 'calendar-check'], ['メニュー', '', 'utensils'], ['テイクアウト', '', 'shopping-bag'], ['クーポン', '', 'ticket'], ['アクセス', '', 'map-pin'], ['電話する', '', 'phone']],
    reserve: [['ご予約はこちら', '', 'calendar-check'], ['メニュー', '', 'utensils'], ['アクセス', '', 'map-pin']],
  },
  common: {
    shopName: 'Shop 7:00',
    headIcon: 'store',
    natural: [['ABOUT', 'ご紹介', 'store'], ['NEWS', 'お知らせ', 'bell'], ['ACCESS', 'アクセス', 'map-pin']],
    basic: [['予約・申込', '', 'calendar-check'], ['サービス', '', 'book-open'], ['お知らせ', '', 'bell'], ['クーポン', '', 'ticket'], ['アクセス', '', 'map-pin'], ['お問合せ', '', 'message-circle']],
    reserve: [['ご予約・お申込み', '', 'calendar-check'], ['サービス・料金', '', 'book-open'], ['アクセス', '', 'map-pin']],
  },
};

export const HAS_OWN_CONTENT = new Set(['salon', 'restaurant']);

// 業種と型から、メニュー画像の組み立て方を返す。
// areas の1つ目は、natural なら看板、basic と reserve なら目立たせるボタン（初期設定は予約ページ）
export function buildTemplate(industryId, layoutId) {
  const content = CONTENT[HAS_OWN_CONTENT.has(industryId) ? industryId : 'common'];
  const colors = COLORS[layoutId];

  const buttons = content[layoutId].map(([label, sub, icon], index) => {
    const isPrimary = layoutId !== 'natural' && index === 0;
    return {
      kind: 'button',
      label,
      sub,
      icon,
      colors: isPrimary ? colors.primary : colors.button,
      initial: isPrimary ? 'url' : 'suggest',
    };
  });

  const areas = layoutId === 'natural'
    ? [{ kind: 'head', label: content.shopName, icon: content.headIcon, colors: colors.head, initial: 'url' }, ...buttons]
    : buttons;

  return { layout: layoutId, bg: colors.bg, areas };
}
