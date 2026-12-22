// 業種別テンプレートのデータ（docs/04 の S1・S2）。
// テンプレートの色は tokens.css の --menu-color-* の名前（data-color の値）で持つ。利用者が自由に選んだ色は '#rrggbb'（preview.js の paintColor。ログ #102）。
// initial：そのエリアのおすすめ。'url' は「予約ページを開く（STEP③でURLを入れる）」、'suggest' は「STEP③でおすすめを表示」。
// 送信先のテンプレートは決めない（新しいアカウントには送るものがまだないため。意思決定ログ #13）。
// 業種と型の並びとラベルは index.html の S1 に書いてある。

export const LAYOUT_NAMES = { natural: 'ナチュラル', basic: 'ベーシック', reserve: '予約重視' };
export const INDUSTRY_NAMES = {
  salon: '美容室・サロン', restaurant: '飲食店', school: 'スクール・教室', clinic: '整体・クリニック', other: 'その他',
};

// テンプレートの配色（S2 のカードの色違い）。light：明るい地、dark：濃い地と文字、headFg：看板の文字（省略時は dark）
export const PALETTES = [
  { id: 'kinari-blue', name: 'キナリ×ブルー', light: 'kinari', dark: 'blue', headFg: 'dusty-blue' },
  { id: 'white-black', name: 'ホワイト×ブラック', light: 'white', dark: 'black' },
  { id: 'beige-brown', name: 'ベージュ×ブラウン', light: 'beige', dark: 'brown' },
  { id: 'mint-green', name: 'ミント×グリーン', light: 'mint', dark: 'green' },
];

// 型ごとの初期の配色。予約重視だけは配色の組み合わせに無い色（チャコール×ゴールド）で始まる
const DEFAULT_PALETTE = { natural: 'kinari-blue', basic: 'beige-brown', reserve: null };

// 型の説明（S2 のテンプレートのカードと「使っているテンプレート」）
export const LAYOUT_NOTES = { natural: '看板＋ボタン3つ', basic: 'ボタン6つ', reserve: '予約を大きく＋2つ' };

// S2 の「もっと見る」で並べる12種類：3つの型 × 4つの配色（ログ #85。デザインを作り直すまでの仮）。
// 最初の3つは型ごとの初めの配色。palette が null なら初めの配色のまま。colorName はカードの説明に添える配色の名前
const LAYOUTS = ['natural', 'basic', 'reserve'];
// 1列に同じ型が並ぶように、3つずつ（ナチュラル・ベーシック・予約重視の順）並べる。初めの配色と同じものは選ばない
const EXTRA_PALETTES = [
  { natural: 'mint-green', basic: 'mint-green', reserve: 'mint-green' },
  { natural: 'beige-brown', basic: 'kinari-blue', reserve: 'beige-brown' },
  { natural: 'white-black', basic: 'white-black', reserve: 'white-black' },
];
const COLOR_NAMES = { 'kinari-blue': 'ブルー', 'beige-brown': 'ブラウン', 'mint-green': 'グリーン', 'white-black': 'モノトーン' };
export const TEMPLATE_CHOICES = [
  ...LAYOUTS.map((layout) => ({ layout, palette: null, colorName: null })),
  ...EXTRA_PALETTES.flatMap((palette) => LAYOUTS.map((layout) => ({ layout, palette: palette[layout], colorName: COLOR_NAMES[palette[layout]] }))),
];

// カードの型と配色で、メニューを作る。どのカードから作ったかを source.palette に残す
export function buildChoice(industryId, { layout, palette }) {
  const menu = buildTemplate(industryId, layout);
  if (palette) {
    applyPalette(menu, palette);
    menu.source.palette = palette;
  }
  return menu;
}

// 編集中のメニューが、そのカードから作ったものか（S2 で選んでいるカードに印を付ける）。
// 色を自分で変えても、選んだカードの印は外さない（ログ #99）
export function isChoiceOf(menu, { layout, palette }) {
  return menu.source.layout === layout && menu.source.palette === (palette ?? DEFAULT_PALETTE[layout]);
}

// 部品の色：地（bg）・文字（fg）・アイコン（icon）・枠線（border）。アイコンと枠線は初めは文字と同じ色（ログ #99・#105）
const paint = (bg, fg) => ({ bg, fg, icon: fg, border: fg });
const RESERVE_COLORS = { bg: 'charcoal', button: { bg: 'white', fg: 'ink' }, primary: { bg: 'gold', fg: 'charcoal' } };

// 業種ごとの中身。ボタンは [メインテキスト, サブテキスト, アイコン, 役割]。
// 役割は、別のテンプレートに替えたときに、同じ役割のボタンへ編集した内容を引き継ぐために使う（ログ #57）。
// スクール・整体・その他は、このプロトタイプでは共通の中身を使う（ログ #31）
const CONTENT = {
  salon: {
    shopName: 'Hair Salon 7:00',
    headIcon: 'scissors',
    natural: [['ABOUT', 'お店の紹介', 'store', 'about'], ['STYLIST', 'スタイリスト', 'user-round', 'staff'], ['MENU', 'メニュー', 'book-open', 'menu']],
    basic: [['予約する', '', 'calendar-check', 'reserve'], ['メニュー', '', 'book-open', 'menu'], ['スタイル', '', 'scissors', 'style'], ['クーポン', '', 'ticket', 'coupon'], ['アクセス', '', 'map-pin', 'access'], ['お問合せ', '', 'message-circle', 'contact']],
    reserve: [['ご予約はこちら', '', 'calendar-check', 'reserve'], ['メニュー・料金', '', 'book-open', 'menu'], ['アクセス', '', 'map-pin', 'access']],
  },
  restaurant: {
    shopName: 'Kitchen 7:00',
    headIcon: 'utensils',
    natural: [['MENU', 'メニュー', 'book-open', 'menu'], ['TAKEOUT', 'テイクアウト', 'shopping-bag', 'takeout'], ['ACCESS', 'アクセス', 'map-pin', 'access']],
    basic: [['予約する', '', 'calendar-check', 'reserve'], ['メニュー', '', 'utensils', 'menu'], ['テイクアウト', '', 'shopping-bag', 'takeout'], ['クーポン', '', 'ticket', 'coupon'], ['アクセス', '', 'map-pin', 'access'], ['電話する', '', 'phone', 'contact']],
    reserve: [['ご予約はこちら', '', 'calendar-check', 'reserve'], ['メニュー', '', 'utensils', 'menu'], ['アクセス', '', 'map-pin', 'access']],
  },
  common: {
    shopName: 'Shop 7:00',
    headIcon: 'store',
    natural: [['ABOUT', 'ご紹介', 'store', 'about'], ['NEWS', 'お知らせ', 'bell', 'news'], ['ACCESS', 'アクセス', 'map-pin', 'access']],
    basic: [['予約・申込', '', 'calendar-check', 'reserve'], ['サービス', '', 'book-open', 'menu'], ['お知らせ', '', 'bell', 'news'], ['クーポン', '', 'ticket', 'coupon'], ['アクセス', '', 'map-pin', 'access'], ['お問合せ', '', 'message-circle', 'contact']],
    reserve: [['ご予約・お申込み', '', 'calendar-check', 'reserve'], ['サービス・料金', '', 'book-open', 'menu'], ['アクセス', '', 'map-pin', 'access']],
  },
};

export const HAS_OWN_CONTENT = new Set(['salon', 'restaurant']);

// 業種と型から、編集できるメニューを作る。
// areas の1つ目は、natural なら看板、basic と reserve なら目立たせるボタン（おすすめは予約ページ）。
// action（タップしたときの動き。S4）は、どのエリアも未設定（null）で始める（ログ #56）
export function buildTemplate(industryId, layoutId) {
  const content = CONTENT[HAS_OWN_CONTENT.has(industryId) ? industryId : 'common'];

  const buttons = content[layoutId].map(([label, sub, icon, role], index) => ({
    kind: 'button',
    role,
    primary: layoutId !== 'natural' && index === 0,
    label,
    sub,
    icon,
    image: null, // 自分の画像（S3 でアップロード）
    colors: paint('white', 'ink'),
    border: false, // 枠線を引くか
    borderWidth: 2, // 枠線の太さ 1〜5（ログ #105）
    radius: 0, // 角丸 0〜10（ログ #105）
    initial: layoutId !== 'natural' && index === 0 ? 'url' : 'suggest',
    action: null,
  }));

  const areas = layoutId === 'natural'
    ? [{ kind: 'head', role: 'head', label: content.shopName, sub: '', icon: content.headIcon, image: null, colors: paint('white', 'ink'), border: false, borderWidth: 2, radius: 0, initial: 'url', action: null }, ...buttons]
    : buttons;

  const menu = {
    source: { industry: industryId, layout: layoutId, palette: DEFAULT_PALETTE[layoutId] },
    layout: layoutId,
    name: LAYOUT_NAMES[layoutId],
    bg: 'white',
    areas,
  };

  if (DEFAULT_PALETTE[layoutId]) {
    applyPalette(menu, DEFAULT_PALETTE[layoutId]);
  } else {
    menu.bg = RESERVE_COLORS.bg;
    for (const area of menu.areas) {
      const { bg, fg } = area.primary ? RESERVE_COLORS.primary : RESERVE_COLORS.button;
      area.colors = paint(bg, fg);
    }
  }
  return menu;
}

// ---------- テンプレートを替えたときの引き継ぎ（ログ #57） ----------
// 利用者が変えた文言・アイコン・ロゴと、設定したアクションを、役割ごとに覚えておく。
// 色・枠線・角丸は選んだテンプレートのものにする（見た目を替えるために選び直しているため）
const CARRIED_FIELDS = ['label', 'sub', 'icon', 'image'];
// 予約ページは、ナチュラルでは看板、ほかの型では予約のボタンに付くので、どちらも「予約」として覚える
const actionKey = (area) => (area.initial === 'url' ? 'reserve' : area.role);

// menu で変えたところを edits に足して返す。いまの型に無い部品の分（看板の店名など）は、前のまま残す
export function collectEdits(menu, edits) {
  const original = buildTemplate(menu.source.industry, menu.source.layout);
  const fields = { ...edits.fields };
  const actions = { ...edits.actions };
  menu.areas.forEach((area, index) => {
    const changed = { ...fields[area.role] };
    for (const field of CARRIED_FIELDS) {
      if (area[field] !== original.areas[index][field]) changed[field] = area[field];
      else if (changed[field] !== area[field]) delete changed[field]; // もとの文言に戻したとき
    }
    fields[area.role] = changed;
    actions[actionKey(area)] = area.action;
  });
  return { fields, actions };
}

export function applyEdits(menu, { fields, actions }) {
  for (const area of menu.areas) {
    Object.assign(area, fields[area.role]);
    area.action = actions[actionKey(area)] ?? null;
  }
  return menu;
}

// テンプレートの配色を当てる。看板・下段・ボタンの色をまとめて変える（docs/04 の S2）
export function applyPalette(menu, paletteId) {
  const { light, dark, headFg = dark } = PALETTES.find((palette) => palette.id === paletteId);

  // ナチュラルと予約重視は濃い地にボタンを白く浮かせる。ベーシックは明るい地に白いボタン
  menu.bg = menu.layout === 'basic' ? light : dark;
  const plainBg = menu.layout === 'basic' && light === 'white' ? 'kinari' : 'white'; // 地とボタンが同じ白にならないように

  for (const area of menu.areas) {
    if (area.kind === 'head') {
      area.colors = paint(light, headFg);
    } else if (area.primary) {
      area.colors = menu.layout === 'reserve' ? paint(light, dark) : paint(dark, 'white');
    } else {
      area.colors = paint(plainBg, dark);
    }
  }
}

// 部品の名前（S2 のチップとパネルの見出し）。STEP③ のエリアと同じ名前で呼ぶ（ログ #66）
export function partName(menu, part) {
  if (part === 'buttons') return 'すべてのボタン'; // ボタンの色をまとめて変える（ログ #104）
  if (part === 'bg') return menu.layout === 'natural' ? '下段の背景' : '背景';
  return areaName(menu, part);
}

function buttonNumber(menu, index) {
  return menu.areas.slice(0, index + 1).filter((area) => area.kind === 'button').length;
}

// 看板とボタンの名前：看板は「看板」、ボタンはメインテキスト（空なら「ボタンN」）
export function areaName(menu, index) {
  const area = menu.areas[index];
  if (area.kind === 'head') return '看板';
  return area.label || `ボタン${buttonNumber(menu, index)}`;
}

// おすすめで送るテンプレートの名前。サブテキスト（「お店の紹介」など）があればそれ、なければメインテキスト
export function suggestedTemplate(area) {
  return area.sub || area.label;
}

// 設定したアクションの説明（S4 の「設定済み」と、S7 の「設定済みアクション」）
export function describeAction({ action }) {
  return action.type === 'url'
    ? { title: '予約ページを開く', detail: action.url }
    : { title: `テンプレート「${action.template}」を送信する`, detail: 'タップすると、このテンプレートがトークに届きます' };
}

// アクションが未設定のエリアの番号の一覧（S4 の初期の選択、S5・S6 のチェックで使う）
export function unsetAreas(menu) {
  return [...menu.areas.keys()].filter((index) => !menu.areas[index].action);
}
