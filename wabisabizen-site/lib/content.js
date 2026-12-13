// =============================================================
//  侘び寂び禅 — イマーシブ版のコンテンツ
//  人気ドリンク・フード、各シーンの文言をここで管理
// =============================================================

// 人気の品（料金は載せない方針）
// img: public内の画像ファイル名。null は「写真準備中」スロット
// 映えの主役（大きく見せる）
export const heroes = [
  { img: "/food-jelly-nihonkai.jpg", name: "日本海喫茶ゼリー", en: "Nihonkai Kissa Jelly", note: "透きとおる青に、ナタデココが浮かぶ。海をイメージした映えの新定番。" },
  { img: "/food-gold-oreo.jpg", fit: "contain", name: "金箔オレオクッキーミルク", en: "Gold Leaf Oreo Cookie Milk", note: "金箔きらめく、オレオざくざくのご褒美ミルク。" },
  { img: "/food-strawberry.jpg", fit: "contain", name: "ストロベリー抹茶クラウド", en: "Strawberry Matcha Cloud", note: "やわらかな抹茶の香りと甘酸っぱいいちご、ふんわり和のくも。" },
  { img: "/food-jelly-coffee.jpg", name: "コーヒーゼリー", en: "Coffee Jelly", note: "ほろ苦いゼリーにバニラアイスと生クリーム。昭和喫茶の王道。" },
  { img: "/food-pudding-matcha.jpg", name: "抹茶プリン", en: "Matcha Pudding", note: "とろりと濃厚、器まで映える一皿。" },
  { img: "/food-pudding-showa.jpg", name: "昭和プリン", en: "Showa Pudding", note: "固め食感、懐かしさを味わうレトロプリン。" },
];

// 人気の品ギャラリー（料金は載せない）
// img が null は「写真準備中」スロット（写真を public に置けば自動表示）
export const popular = [
  { img: "/drink-matcha.jpg", name: "抹茶ソーダ", en: "Matcha Soda", note: "宇治抹茶の旨みと清涼感。" },
  { img: "/drink-melon.jpg", name: "メロンソーダ", en: "Melon Soda", note: "アイスとチェリー、純喫茶の記憶。" },
  { img: "/drink-melon-cream.jpg", name: "メロンクリームソーダ", en: "Melon Cream Soda", note: "メロンソーダにアイス、金箔で華やかに。" },
  { img: "/drink-soda-float.jpg", name: "ソーダフロート", en: "Soda Float", note: "クリアなソーダにアイスを浮かべて。" },
  { img: "/drink-cola-float.jpg", name: "コーラフロート", en: "Cola Float", note: "コーラにアイスと金箔、贅沢フロート。" },
  { img: "/drink-coffee.jpg", name: "コーヒーフロート", en: "Coffee Float", note: "アイス珈琲にバニラを。" },
  { img: "/drink-oreo.jpg", name: "オレオ", en: "Oreo", note: "ざくざく、ミントを添えて。" },
  { img: "/drink-oreo-milk.jpg", name: "オレオミルク", en: "Oreo Milk", note: "淡いブルーに、オレオの香ばしさ。" },
  { img: "/drink-berry.jpg", name: "ベリーティー", en: "Berry Tea", note: "冷凍ベリーがごろり。" },
  { img: "/drink-orange.jpg", name: "オレンジカルピス", en: "Orange Calpis", note: "やさしい二層グラデ。" },
  { img: "/drink-matchalatte.jpg", name: "抹茶ラテ", en: "Matcha Latte", note: "石臼挽きの抹茶とミルク。" },
  { img: "/drink-biscoff.jpg", name: "ビスコフ抹茶ラテ", en: "Biscoff Matcha Latte", note: "抹茶にキャラメルとザクザクのビスコフ。" },
  { img: "/drink-gold-matcha.jpg", name: "金箔抹茶ミルク", en: "Gold Leaf Matcha Milk", note: "二層の抹茶に金沢金箔をあしらった映えラテ。" },
  { img: "/food-warabimochi.jpg", name: "わらび餅ラテ", en: "Warabimochi Latte", note: "もっちり食感の和風ラテ。" },
  { img: "/food-dango.jpg", name: "抹茶＆こしあん団子", en: "Matcha & Anko Dango", note: "二つの味わいを一度に。香ばしい2本。" },
];

export const scenes = {
  // 1. 外観→入店
  enter: {
    region: "石川県・金沢",
    name: "侘び寂び禅",
    romaji: "WABI・SABI・ZEN",
    concept: "1970s Japan × Timeless Beauty",
    lead: "夕暮れの金沢。格子戸の向こうに、灯りがともる。",
    en: "As dusk settles over Kanazawa, a warm light glows behind the lattice.",
    scrollHint: "スクロールして、中へ",
  },
  // 2. 店内・コンセプト
  inside: {
    title: ["懐かしいのに、", "あたらしい。"],
    body: "築80年以上の町家に、昭和1970年代の空気。昼は抹茶と和菓子の古民家カフェ、夜は昭和歌謡とシーシャのバー。ただ飲食するのではなく、時間そのものを味わう場所。",
    en: "A machiya of over 80 years, filled with the air of 1970s Japan. A café by day, a shisha bar by night — a place to savor time itself.",
  },
  // 3. 人気の品
  showcase: {
    label: "人気の品 / Signatures",
    title: "映えるものを、ひとつずつ。",
    lead: "ゼリー、プリン、純喫茶ソーダ。写真に残したくなる和の一杯を。",
  },
  // 4. 18:00 転換
  turn: {
    big: "18:00",
    title: "ここから、夜。",
    body: "陽が落ちれば、灯りをおとしてバータイム。シーシャOK、昭和歌謡とアナログレコードが流れ出す。",
    en: "After 18:00, the lights dim and the bar opens — shisha, vinyl records, and nostalgic Showa songs.",
  },
  // 5. 夜・シーシャ
  night: {
    label: "夜 / Shisha Bar",
    title: "深く、浸る夜。",
    body: "薄暗い灯りと、ゆっくり流れる時間。70種以上のフレーバー、ニコチンフリーも。20歳以上・18:00以降。",
    en: "Warm low light and slow hours. Over 70 shisha flavors, nicotine-free available. Ages 20+, after 18:00.",
    flavors: ["抹茶", "柚子", "ほうじ茶", "檜と禅", "ほか70種以上"],
  },
};
