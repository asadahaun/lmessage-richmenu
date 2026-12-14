// S3 アイコンを選ぶ：アイコンの一覧と、日本語の言い換え辞書（docs/04、意思決定ログ #12）。
// 候補はボタンの文言から「ルールで」出す。AI による判定は使わない（ログ #6）。結果は毎回同じになる。
// id は sprite.svg の symbol の id（Lucide の名前）。

export const ICONS = [
  { id: 'store', name: 'お店', words: ['お店', '店舗', '紹介', 'ABOUT', 'ショップ', 'サロン'] },
  { id: 'house', name: '家', words: ['紹介', 'ホーム', 'ABOUT', 'お店', 'トップ'] },
  { id: 'info', name: 'インフォメーション', words: ['紹介', 'ABOUT', '案内', 'インフォ', 'お知らせ'] },
  { id: 'face-slightly-smiling', name: '笑顔', words: ['紹介', 'ABOUT', 'スタッフ', '口コミ', 'お客様'] },
  { id: 'user-round', name: '人', words: ['スタイリスト', 'スタッフ', 'STYLIST', '担当', 'プロフィール'] },
  { id: 'users', name: '人々', words: ['スタッフ', 'STYLIST', 'チーム', 'メンバー', '紹介'] },
  { id: 'scissors', name: 'はさみ', words: ['カット', 'ヘア', 'スタイル', '美容', 'STYLIST', 'スタイリスト'] },
  { id: 'sparkles', name: 'きらめき', words: ['スタイル', 'ヘア', '美容', 'トリートメント', 'おすすめ', '新着'] },
  { id: 'flower-2', name: '花', words: ['スタイル', '美容', 'エステ', 'リラク', 'ネイル'] },
  { id: 'book-open', name: '本', words: ['メニュー', 'MENU', '料金', 'サービス', 'カタログ'] },
  { id: 'tag', name: '値札', words: ['料金', '価格', 'メニュー', 'セール', '割引'] },
  { id: 'utensils', name: 'ナイフとフォーク', words: ['メニュー', 'MENU', '料理', '食事', 'ランチ', 'ディナー', '飲食'] },
  { id: 'coffee', name: 'コーヒー', words: ['メニュー', 'カフェ', 'ドリンク', '飲み物', 'ランチ'] },
  { id: 'shopping-bag', name: '買い物袋', words: ['テイクアウト', 'TAKEOUT', '持ち帰り', '通販', '商品', 'ショップ'] },
  { id: 'calendar-check', name: 'カレンダー（予約）', words: ['予約', 'ご予約', '申込', '予定', 'RESERVE'] },
  { id: 'calendar', name: 'カレンダー', words: ['予約', '予定', 'スケジュール', '営業日', 'イベント'] },
  { id: 'clock', name: '時計', words: ['営業時間', '時間', '予約', '受付'] },
  { id: 'ticket', name: 'チケット', words: ['クーポン', 'チケット', '割引', '特典'] },
  { id: 'percent', name: 'パーセント', words: ['クーポン', '割引', 'セール', 'キャンペーン'] },
  { id: 'gift', name: 'プレゼント', words: ['クーポン', '特典', 'プレゼント', 'キャンペーン', 'ギフト'] },
  { id: 'map-pin', name: '地図のピン', words: ['アクセス', 'ACCESS', '地図', '場所', '店舗', '行き方'] },
  { id: 'car', name: '車', words: ['アクセス', 'ACCESS', '駐車場', '送迎'] },
  { id: 'message-circle', name: 'ふきだし', words: ['お問合せ', '問い合わせ', '相談', 'チャット', 'トーク'] },
  { id: 'mail', name: '封筒', words: ['お問合せ', '問い合わせ', 'メール', '連絡'] },
  { id: 'phone', name: '電話', words: ['電話', 'お問合せ', '問い合わせ', '連絡', 'TEL'] },
  { id: 'bell', name: 'ベル', words: ['お知らせ', 'NEWS', '新着', '通知'] },
  { id: 'newspaper', name: '新聞', words: ['お知らせ', 'NEWS', 'ブログ', 'コラム', '新着'] },
  { id: 'camera', name: 'カメラ', words: ['写真', 'ギャラリー', 'スタイル', 'Instagram', 'インスタ'] },
  { id: 'image', name: '画像', words: ['写真', 'ギャラリー', 'スタイル', 'カタログ'] },
  { id: 'star', name: '星', words: ['口コミ', 'レビュー', 'おすすめ', '人気', 'ランキング'] },
  { id: 'heart', name: 'ハート', words: ['お気に入り', 'おすすめ', '人気', '口コミ'] },
  { id: 'credit-card', name: 'カード', words: ['支払い', '決済', '会員', 'ポイント', '料金'] },
  { id: 'graduation-cap', name: '学帽', words: ['スクール', '教室', 'レッスン', '講座', '学ぶ'] },
  { id: 'stethoscope', name: '聴診器', words: ['診療', 'クリニック', '整体', '施術', '健康'] },
  { id: 'dumbbell', name: 'ダンベル', words: ['トレーニング', 'ジム', 'レッスン', '体験'] },
];

// 「〇〇でよく使う」の並び（業種ごと）
export const INDUSTRY_ICONS = {
  salon: ['scissors', 'sparkles', 'calendar-check', 'user-round', 'book-open', 'ticket', 'camera', 'map-pin', 'flower-2', 'star', 'store', 'message-circle'],
  restaurant: ['utensils', 'coffee', 'shopping-bag', 'calendar-check', 'book-open', 'ticket', 'map-pin', 'phone', 'clock', 'star', 'camera', 'store'],
  common: ['store', 'calendar-check', 'book-open', 'bell', 'ticket', 'map-pin', 'message-circle', 'graduation-cap', 'stethoscope', 'dumbbell', 'star', 'info'],
};

export const iconName = (id) => ICONS.find((icon) => icon.id === id)?.name ?? id;

// ボタンの文言（メイン＋サブ）に含まれる言葉から候補を出す。当てはまる言葉が多い順
export function suggestIcons(text) {
  const normalized = text.toUpperCase();
  return ICONS
    .map((icon) => ({ id: icon.id, score: icon.words.filter((word) => normalized.includes(word.toUpperCase())).length }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.id);
}

// 検索欄：名前・言い換えの言葉・英語の名前のどれかに含まれれば出す
export function searchIcons(query) {
  const q = query.trim().toUpperCase();
  if (!q) return [];
  return ICONS
    .filter((icon) => [icon.name, icon.id, ...icon.words].some((word) => word.toUpperCase().includes(q) || q.includes(word.toUpperCase())))
    .map((icon) => icon.id);
}
