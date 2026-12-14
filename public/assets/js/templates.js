// 業種別テンプレートのデータ（docs/04 の S1・S2）。
// 色は tokens.css の --menu-color-* の名前（data-color の値）で持つ。インラインスタイルは使わない。
// initial：そのエリアの初期設定。'url' は「予約ページを開く（URLを入れるだけ）」、'suggest' は「STEP②でおすすめを表示」。
// 送信先のテンプレートは決めない（新しいアカウントには送るものがまだないため。意思決定ログ #13）。
// 業種と型の並びとラベルは index.html の S1 に書いてある。

export const LAYOUT_NAMES = { natural: 'ナチュラル', basic: 'ベーシック', reserve: '予約重視' };
export const INDUSTRY_NAMES = {
  salon: '美容室・サロン', restaurant: '飲食店', school: 'スクール・教室', clinic: '整体・クリニック', other: 'その他',
};

// 「全体の配色」（S2）。light：明るい地、dark：濃い地と文字、headFg：看板の文字（省略時は dark）
export const PALETTES = [
  { id: 'kinari-blue', name: 'キナリ×ブルー', light: 'kinari', dark: 'blue', headFg: 'dusty-blue' },
  { id: 'white-black', name: 'ホワイト×ブラック', light: 'white', dark: 'black' },
  { id: 'beige-brown', name: 'ベージュ×ブラウン', light: 'beige', dark: 'brown' },
  { id: 'mint-green', name: 'ミント×グリーン', light: 'mint', dark: 'green' },
];

// 型ごとの初期の配色。予約重視だけは配色の組み合わせに無い色（チャコール×ゴールド）で始まる
const DEFAULT_PALETTE = { natural: 'kinari-blue', basic: 'beige-brown', reserve: null };
const RESERVE_COLORS = { bg: 'charcoal', button: { bg: 'white', fg: 'ink' }, primary: { bg: 'gold', fg: 'charcoal' } };

// 業種ごとの中身。スクール・整体・その他は、このプロトタイプでは共通の中身を使う（ログ #31）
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

// 予約ページのURLはサンプル（予約用に確保されたドメイン example.com を使う）
const RESERVE_ACTION = { type: 'url', url: 'https://example.com/reserve' };

export const HAS_OWN_CONTENT = new Set(['salon', 'restaurant']);

// 業種と型から、編集できるメニューを作る。
// areas の1つ目は、natural なら看板、basic と reserve なら目立たせるボタン（初期設定は予約ページ）
export function buildTemplate(industryId, layoutId) {
  const content = CONTENT[HAS_OWN_CONTENT.has(industryId) ? industryId : 'common'];

  const buttons = content[layoutId].map(([label, sub, icon], index) => ({
    kind: 'button',
    primary: layoutId !== 'natural' && index === 0,
    label,
    sub,
    icon,
    image: null, // 自分の画像（S3 でアップロード）
    colors: { bg: 'white', fg: 'ink' },
    border: false,
    radius: 'none',
    initial: layoutId !== 'natural' && index === 0 ? 'url' : 'suggest',
  }));

  // タップしたときのアクション（S4）。予約ページのエリアだけ設定済みで始まり、ほかは未設定（null）
  for (const area of buttons) {
    area.action = area.initial === 'url' ? { ...RESERVE_ACTION } : null;
  }

  const areas = layoutId === 'natural'
    ? [{ kind: 'head', label: content.shopName, sub: '', icon: content.headIcon, image: null, colors: { bg: 'white', fg: 'ink' }, border: false, radius: 'none', initial: 'url', action: { ...RESERVE_ACTION } }, ...buttons]
    : buttons;

  const menu = {
    source: { industry: industryId, layout: layoutId },
    layout: layoutId,
    name: LAYOUT_NAMES[layoutId],
    bg: 'white',
    palette: null,
    iconStyle: 'line', // 'line' | 'fill'（S3。メニュー全体でそろえる）
    iconStroke: 'normal', // 'thin' | 'normal' | 'bold'
    areas,
  };

  if (DEFAULT_PALETTE[layoutId]) {
    applyPalette(menu, DEFAULT_PALETTE[layoutId]);
  } else {
    menu.bg = RESERVE_COLORS.bg;
    for (const area of menu.areas) {
      area.colors = { ...(area.primary ? RESERVE_COLORS.primary : RESERVE_COLORS.button) };
    }
  }
  return menu;
}

// 「全体の配色」を当てる。看板・下段・ボタンの色をまとめて変える（docs/04 の S2）
export function applyPalette(menu, paletteId) {
  const { light, dark, headFg = dark } = PALETTES.find((palette) => palette.id === paletteId);
  menu.palette = paletteId;

  // ナチュラルと予約重視は濃い地にボタンを白く浮かせる。ベーシックは明るい地に白いボタン
  menu.bg = menu.layout === 'basic' ? light : dark;
  const plainBg = menu.layout === 'basic' && light === 'white' ? 'kinari' : 'white'; // 地とボタンが同じ白にならないように

  for (const area of menu.areas) {
    if (area.kind === 'head') {
      area.colors = { bg: light, fg: headFg };
    } else if (area.primary) {
      area.colors = menu.layout === 'reserve' ? { bg: light, fg: dark } : { bg: dark, fg: 'white' };
    } else {
      area.colors = { bg: plainBg, fg: dark };
    }
  }
}

// 部品の名前（S2 のチップ、プレビューの枠のラベル）
export function partName(menu, part) {
  if (part === 'bg') return menu.layout === 'natural' ? '下段の背景' : '背景';
  const area = menu.areas[part];
  if (area.kind === 'head') return '看板';
  return `ボタン${buttonNumber(menu, part)}`;
}

export function buttonNumber(menu, index) {
  return menu.areas.slice(0, index + 1).filter((area) => area.kind === 'button').length;
}

// S4 のエリアの名前：看板は「看板」、ボタンはメインテキスト（空なら「ボタンN」）
export function areaName(menu, index) {
  const area = menu.areas[index];
  if (area.kind === 'head') return '看板';
  return area.label || `ボタン${buttonNumber(menu, index)}`;
}

// おすすめで送るテンプレートの名前。サブテキスト（「お店の紹介」など）があればそれ、なければメインテキスト
export function suggestedTemplate(area) {
  return area.sub || area.label;
}

// アクションが未設定のエリアの番号の一覧（S4 の初期の選択、S5・S6 のチェックで使う）
export function unsetAreas(menu) {
  return [...menu.areas.keys()].filter((index) => !menu.areas[index].action);
}
