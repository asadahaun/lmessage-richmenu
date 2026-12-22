// 業種別テンプレートのデータ（docs/04 の S1・S2）。業種ごとに6種類（ログ #126）。
// 色は tokens.css の --menu-color-* の名前（data-color の値）で持つ。利用者が自由に選んだ色は '#rrggbb'（preview.js の paintColor。ログ #102）。
// 写真のテンプレートは、背景の絵（public/assets/img/templates/。ログ #124）の上にボタンを並べる。写真は変えられない（ログ #128）。
// initial：そのエリアの役目。'url' は予約ページを開くエリア、'suggest' はそれ以外。テンプレートを替えたときに、同じ役目のエリアへアクションを引き継ぐ目印にだけ使う（おすすめは出さない。ログ #109）。
// 送信先のテンプレートは決めない（新しいアカウントには送るものがまだないため。意思決定ログ #13）。
import { isActionSet } from './actions.js';

export const INDUSTRY_NAMES = {
  salon: '美容室・サロン', restaurant: '飲食店', school: 'スクール・教室', clinic: '整体・クリニック', other: 'その他',
};
// テンプレートを用意している業種（S2 の業種のボタン。ログ #100）
export const HAS_OWN_CONTENT = new Set(['salon', 'restaurant']);

// おすすめの12色に無い、テンプレートだけで使う色の名前（「このメニューで使っている色」の読み上げとホバー）
export const TEMPLATE_COLOR_NAMES = {
  taupe: 'トープ', cocoa: 'ココア', rose: 'ローズ', 'rose-deep': 'ローズ（濃い）', greige: 'グレージュ',
  'dusty-rose': 'ダスティローズ', wine: 'ワイン', maple: 'メープル',
};

// 部品の色：地（bg）・文字（fg）・アイコン（icon）・枠線（border）。アイコンと枠線は、指定が無ければ文字と同じ色（ログ #99・#105）
const look = (bg, fg, { icon = fg, border = null, borderWidth = 2, radius = 0 } = {}) => ({
  colors: { bg, fg, icon, border: border ?? fg }, border: Boolean(border), borderWidth, radius,
});

// ボタン：役割、メインテキスト、サブテキスト、アイコン、見た目。役割は、別のテンプレートに替えたときに、
// 同じ役割のボタンへ編集した内容を引き継ぐために使う（ログ #57）。予約（reserve）のボタンが予約ページを開くエリアになる
const button = (role, label, sub, icon, appearance) => ({ kind: 'button', role, label, sub, icon, ...appearance });
// 看板：店名。予約のボタンが無いテンプレートでは、看板が予約ページを開くエリアになる
const head = (label, sub, icon, appearance) => ({ kind: 'head', role: 'head', label, sub, icon, ...appearance });

// 12種類。layout：エリアの並び（prototype.css の data-layout）。photo：背景の絵（無ければ色だけ）。
// headStyle：写真の上の看板の出し方。plate は文字の下に札（看板の背景色）を敷く、bare は札を敷かず写真の上にじかに置く（背景色は選べない）。
// headPlace：看板の文字の位置。font：看板（head）とボタン（label）の文字の形。serif＝明朝、script＝英字の飾り文字、sans＝ゴシック（ログ #125・#127）。
// deco：テンプレートだけの飾り（inset＝枠線を内側に寄せる、shadow＝ボタンの影、hairline＝細い区切り線）。どれも利用者は変えない
export const TEMPLATES = [
  // ---------- 美容室・サロン ----------
  {
    id: 'hair-salon', industry: 'salon', name: 'ヘアサロン', note: '写真＋ボタン4つ',
    layout: 'feature', photo: 'hair-salon', bg: 'beige', headStyle: 'plate', headPlace: 'bottom-start', font: { head: 'serif', label: 'serif' },
    areas: [
      head('Hair Salon Lien', '', null, look('white', 'cocoa')),
      button('reserve', 'RESERVE', 'ご予約', 'calendar-check', look('cocoa', 'white')),
      button('menu', 'MENU', 'メニュー', 'book-open', look('white', 'cocoa')),
      button('style', 'STYLE', 'スタイル', 'scissors', look('white', 'cocoa')),
      button('access', 'ACCESS', 'アクセス', 'map-pin', look('white', 'cocoa')),
    ],
  },
  {
    id: 'nail-salon', industry: 'salon', name: 'ネイル', note: '写真＋ボタン3つ',
    layout: 'natural', photo: 'nail-salon', bg: 'kinari', headStyle: 'bare', headPlace: 'center', font: { head: 'script', label: 'serif' },
    areas: [
      head('Nail Salon Fleur', 'NAIL & EYELASH', null, look('clear', 'white')),
      button('menu', 'MENU', 'メニュー', 'book-open', look('white', 'rose-deep', { radius: 2 })),
      button('style', 'DESIGN', 'デザイン', 'sparkles', look('white', 'rose-deep', { radius: 2 })),
      button('coupon', 'COUPON', 'クーポン', 'ticket', look('white', 'rose-deep', { radius: 2 })),
    ],
  },
  {
    id: 'arch', industry: 'salon', name: 'アーチ', note: '写真＋ボタン4つ',
    layout: 'arch', photo: 'arch', bg: 'white', headStyle: 'plate', headPlace: 'bottom', font: { head: 'serif', label: 'serif' },
    areas: [
      head('Salon Calme', '', null, look('white', 'cocoa')),
      button('reserve', 'ご予約', '', 'calendar-check', look('taupe', 'white')),
      button('coupon', 'クーポン', '', 'ticket', look('white', 'cocoa')),
      button('menu', 'メニュー', '', 'book-open', look('white', 'cocoa')),
      button('access', 'アクセス', '', 'map-pin', look('taupe', 'white')),
    ],
  },
  {
    id: 'rose', industry: 'salon', name: 'ローズ', note: 'ボタン6つ',
    layout: 'basic', photo: null, bg: 'rose', font: { head: 'sans', label: 'script' },
    areas: [
      button('reserve', 'Reserve', 'ご予約', 'calendar-check', look('white', 'rose-deep', { icon: 'ink', radius: 5 })),
      button('menu', 'Menu', 'メニュー', 'book-open', look('white', 'rose-deep', { icon: 'ink', radius: 5 })),
      button('price', 'Price', '料金', 'tag', look('white', 'rose-deep', { icon: 'ink', radius: 5 })),
      button('coupon', 'Coupon', 'クーポン', 'ticket', look('white', 'rose-deep', { icon: 'ink', radius: 5 })),
      button('access', 'Access', 'アクセス', 'map-pin', look('white', 'rose-deep', { icon: 'ink', radius: 5 })),
      button('contact', 'Contact', 'お問合せ', 'message-circle', look('white', 'rose-deep', { icon: 'ink', radius: 5 })),
    ],
  },
  {
    id: 'atelier', industry: 'salon', name: 'アトリエ', note: '看板＋ボタン4つ',
    layout: 'feature', photo: null, bg: 'beige', deco: 'inset', font: { head: 'script', label: 'serif' },
    areas: [
      head('Atelier Mio', 'BEAUTY SALON', null, look('beige', 'cocoa')),
      button('reserve', 'RESERVE', 'ご予約', 'calendar-check', look('cocoa', 'white', { border: 'white', borderWidth: 1 })),
      button('menu', 'MENU', 'メニュー', 'book-open', look('white', 'cocoa', { border: 'cocoa', borderWidth: 1 })),
      button('coupon', 'COUPON', 'クーポン', 'ticket', look('white', 'cocoa', { border: 'cocoa', borderWidth: 1 })),
      button('staff', 'STYLIST', 'スタイリスト', 'user-round', look('white', 'cocoa', { border: 'cocoa', borderWidth: 1 })),
    ],
  },
  {
    id: 'duo', industry: 'salon', name: 'ツートン', note: 'ボタン6つ',
    layout: 'basic', photo: null, bg: 'white', deco: 'inset', font: { head: 'sans', label: 'sans' },
    areas: [
      button('reserve', 'ご予約', '', 'calendar-check', look('greige', 'white', { border: 'white', borderWidth: 1 })),
      button('menu', 'メニュー', '', 'book-open', look('dusty-rose', 'white', { border: 'white', borderWidth: 1 })),
      button('coupon', 'クーポン', '', 'ticket', look('greige', 'white', { border: 'white', borderWidth: 1 })),
      button('style', 'スタイル', '', 'scissors', look('dusty-rose', 'white', { border: 'white', borderWidth: 1 })),
      button('access', 'アクセス', '', 'map-pin', look('greige', 'white', { border: 'white', borderWidth: 1 })),
      button('contact', 'お問合せ', '', 'message-circle', look('dusty-rose', 'white', { border: 'white', borderWidth: 1 })),
    ],
  },
  // ---------- 飲食店 ----------
  {
    id: 'dessert-cafe', industry: 'restaurant', name: 'スイーツ', note: '写真＋ボタン3つ',
    layout: 'natural', photo: 'dessert-cafe', bg: 'beige', headStyle: 'plate', headPlace: 'bottom-start', font: { head: 'script', label: 'sans' },
    areas: [
      head('Berry Parlor', '', null, look('wine', 'white')),
      button('menu', 'MENU', 'メニュー', 'book-open', look('white', 'wine', { radius: 1 })),
      button('takeout', 'TAKEOUT', 'テイクアウト', 'shopping-bag', look('white', 'wine', { radius: 1 })),
      button('access', 'ACCESS', 'アクセス', 'map-pin', look('white', 'wine', { radius: 1 })),
    ],
  },
  {
    id: 'curry-cafe', industry: 'restaurant', name: 'カレー', note: '写真＋ボタン3つ',
    layout: 'natural', photo: 'curry-cafe', bg: 'white', headStyle: 'bare', headPlace: 'start', font: { head: 'sans', label: 'sans' },
    areas: [
      head('CURRY TABI', 'スパイスカレーのお店', null, look('clear', 'white')),
      button('menu', 'MENU', 'メニュー', 'utensils', look('white', 'ink')),
      button('takeout', 'TAKEOUT', 'テイクアウト', 'shopping-bag', look('white', 'ink')),
      button('coupon', 'COUPON', 'クーポン', 'ticket', look('white', 'ink')),
    ],
  },
  {
    id: 'bakery', industry: 'restaurant', name: 'ベーカリー', note: '写真＋ボタン3つ',
    layout: 'natural', photo: 'bakery', bg: 'white', headStyle: 'plate', headPlace: 'center', font: { head: 'script', label: 'serif' },
    areas: [
      head('Bakery Komugi', '', null, look('white', 'cocoa')),
      button('menu', 'MENU', 'メニュー', 'book-open', look('white', 'cocoa', { border: 'cocoa', borderWidth: 1 })),
      button('news', 'NEWS', 'お知らせ', 'bell', look('white', 'cocoa', { border: 'cocoa', borderWidth: 1 })),
      button('access', 'ACCESS', 'アクセス', 'map-pin', look('white', 'cocoa', { border: 'cocoa', borderWidth: 1 })),
    ],
  },
  {
    id: 'autumn', industry: 'restaurant', name: '秋のおすすめ', note: '写真＋ボタン3つ',
    layout: 'natural', photo: 'autumn', bg: 'kinari', headStyle: 'bare', headPlace: 'start', font: { head: 'script', label: 'sans' },
    areas: [
      head('Hello Autumn', '秋の限定メニュー', null, look('clear', 'maple')),
      button('menu', 'メニュー', 'MENU', 'coffee', look('white', 'maple', { radius: 5 })),
      button('takeout', 'テイクアウト', 'TAKEOUT', 'shopping-bag', look('white', 'maple', { radius: 5 })),
      button('reserve', 'ご予約', 'RESERVE', 'calendar-check', look('white', 'maple', { radius: 5 })),
    ],
  },
  {
    id: 'pop', industry: 'restaurant', name: 'ポップ', note: 'ボタン6つ',
    layout: 'basic', photo: null, bg: 'kinari', deco: 'shadow', font: { head: 'sans', label: 'sans' },
    areas: [
      button('reserve', 'ご予約', '', 'calendar-check', look('white', 'ink', { border: 'ink', borderWidth: 4, radius: 3 })),
      button('menu', 'メニュー', '', 'utensils', look('white', 'ink', { border: 'ink', borderWidth: 4, radius: 3 })),
      button('takeout', 'お持ち帰り', '', 'shopping-bag', look('white', 'ink', { border: 'ink', borderWidth: 4, radius: 3 })),
      button('coupon', 'クーポン', '', 'ticket', look('white', 'ink', { border: 'ink', borderWidth: 4, radius: 3 })),
      button('access', 'アクセス', '', 'map-pin', look('white', 'ink', { border: 'ink', borderWidth: 4, radius: 3 })),
      button('contact', '電話する', '', 'phone', look('white', 'ink', { border: 'ink', borderWidth: 4, radius: 3 })),
    ],
  },
  {
    id: 'line', industry: 'restaurant', name: 'ライン', note: 'ボタン6つ',
    layout: 'basic', photo: null, bg: 'gold', deco: 'hairline', font: { head: 'sans', label: 'sans' },
    areas: [
      button('reserve', 'RESERVE', 'ご予約', 'calendar-check', look('charcoal', 'white', { icon: 'gold' })),
      button('menu', 'MENU', 'メニュー', 'utensils', look('charcoal', 'white', { icon: 'gold' })),
      button('takeout', 'TAKEOUT', 'テイクアウト', 'shopping-bag', look('charcoal', 'white', { icon: 'gold' })),
      button('coupon', 'COUPON', 'クーポン', 'ticket', look('charcoal', 'white', { icon: 'gold' })),
      button('access', 'ACCESS', 'アクセス', 'map-pin', look('charcoal', 'white', { icon: 'gold' })),
      button('contact', 'CALL', '電話する', 'phone', look('charcoal', 'white', { icon: 'gold' })),
    ],
  },
];

const byId = new Map(TEMPLATES.map((template) => [template.id, template]));

// その業種のテンプレート（S2 の一覧の並び順）
export const templatesOf = (industry) => TEMPLATES.filter((template) => template.industry === industry);

// テンプレートから、編集できるメニューを作る。
// action（タップしたときの動き。S4）は、どのエリアも未設定（null）で始める（ログ #56）
export function buildTemplate(templateId) {
  const template = byId.get(templateId);
  const hasReserveButton = template.areas.some((area) => area.role === 'reserve');
  const areas = template.areas.map((area) => ({
    ...area,
    colors: { ...area.colors },
    image: null, // 自分の画像（S3 でアップロード）
    initial: area.role === 'reserve' || (area.kind === 'head' && !hasReserveButton) ? 'url' : 'suggest',
    action: null,
  }));
  return {
    source: { industry: template.industry, template: template.id },
    layout: template.layout,
    photo: template.photo,
    headStyle: template.headStyle ?? null,
    headPlace: template.headPlace ?? 'center',
    font: { ...template.font },
    deco: template.deco ?? null,
    name: template.name,
    bg: template.bg,
    areas,
  };
}

// 編集中のメニューが、そのテンプレートから作ったものか（S2 で選んでいるカードに印を付ける）。
// 色を自分で変えても、選んだカードの印は外さない（ログ #99）
export function isChoiceOf(menu, templateId) {
  return menu.source.template === templateId;
}

// ---------- テンプレートを替えたときの引き継ぎ（ログ #57） ----------
// 利用者が変えた文言・アイコン・ロゴと、設定したアクションを、役割ごとに覚えておく。
// 色・枠線・角丸は選んだテンプレートのものにする（見た目を替えるために選び直しているため）
const CARRIED_FIELDS = ['label', 'sub', 'icon', 'image'];
// 予約ページは、看板か予約のボタンに付くので、どちらも「予約」として覚える
const actionKey = (area) => (area.initial === 'url' ? 'reserve' : area.role);

// menu で変えたところを edits に足して返す。いまのテンプレートに無い部品の分（看板の店名など）は、前のまま残す
export function collectEdits(menu, edits) {
  const original = buildTemplate(menu.source.template);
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

// 写真の上にじかに置いた看板か（背景色が無い。ログ #128）
export const isBareHead = (menu, area) => area.kind === 'head' && menu.headStyle === 'bare';

// 部品の名前（S2 のチップとパネルの見出し）。STEP③ のエリアと同じ名前で呼ぶ（ログ #66）
export function partName(menu, part) {
  if (part === 'buttons') return 'すべてのボタン'; // ボタンの色をまとめて変える（ログ #104）
  if (part === 'bg') return menu.areas[0].kind === 'head' && !menu.photo ? '下段の背景' : '背景';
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

// 見本のメニューで送るテンプレートの名前。日本語の文言（メインテキストが英字なら、サブテキスト）
export function suggestedTemplate(area) {
  return /[ぁ-んァ-ヶ一-龠]/.test(area.label) ? area.label : area.sub || area.label;
}

// アクションが未設定のエリアの番号の一覧（S4 の初期の選択、S5・S6 のチェックで使う）
export function unsetAreas(menu) {
  return [...menu.areas.keys()].filter((index) => !isActionSet(menu.areas[index].action));
}
