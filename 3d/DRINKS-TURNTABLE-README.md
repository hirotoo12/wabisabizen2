# ドリンク＆フードCG 作り直し — Cycles回転レンダ方式（Claude Code向け手順）

## 結論・方針
- **旧 `components/Drink3D.jsx`（R3Fでグラス/液体/クリームをその場生成）は捨てる。** 店内は実写級なのにドリンクだけ安っぽい＝ゲーム臭い原因はこれ。
- **ドリンクもフードも店内と同じ Blender Cycles で作る。** 各品を360°回してアルファ付き連番でレンダ → Webでスクロールに合わせてコマ送り（＝Apple製品ページ方式）。
- リアルタイムWebGLのガラス屈折・クリームのプラ感を全部回避できる。回転もする。
- 店内の「外→中へ入るCG飛び込み」（`Flythrough.jsx` / `scene.glb`）はそのまま。**触らない。**
- 再生コンポーネント `components/DrinkTurntable.jsx` は汎用。ドリンクもフードも同じものを使い回す（propsに名前・一言・画像パスを渡すだけ）。

## 成果物（コミット済み）
- `3d/render_turntable.py` … Cycles回転レンダ（透過PNG連番）。GPU自動、36コマ。
- `components/DrinkTurntable.jsx` … スクロールでコマ送りする再生コンポーネント（canvas描画・プリロード付き）。
- このREADME。

## 品目一覧（スラッグ・器・色・特徴）
写真は `public/drink-*.jpg` / `public/food-*.jpg` と `3d/reference/` にある。**必ず実物写真に合わせる**（色・層の比率・トッピング位置）。

### ドリンク（6品）
| # | slug | 名前 | 器 | 主な色 | トッピング |
|---|------|------|----|--------|-----------|
| 1 | `matcha-soda` | 抹茶ソーダ | 脚付きソーダグラス | 抹茶 #8bbf3a | チェリー・炭酸泡 |
| 2 | `melon-soda` | メロンソーダ | 脚付きソーダグラス | メロン #35c34a | バニラアイス・チェリー・炭酸泡 |
| 3 | `cola-float` | コーラフロート | 脚付きソーダグラス | コーラ褐色 #3a1e12 | バニラアイス・チェリー・金箔・炭酸泡 |
| 4 | `nihonkai-jelly` | 日本海喫茶ゼリー | 銀の脚付き皿(クープ) | 青 #2aa7e0 | クリーム・ナタデココ・チェリー・金箔 |
| 5 | `gold-matcha-milk` | 金箔抹茶ミルク | ロックグラス | 2層 抹茶#7fae3a / ミルク#f2ead6 | 金沢金箔 |
| 6 | `strawberry-matcha` | ストロベリー抹茶クラウド | ロックグラス | 抹茶#9fc55a / クリーム#f4dcdc / いちご#c81f3a | ふんわり泡 |

### フード（4品・今回追加）
| # | slug | 名前 | 器 | 特徴 |
|---|------|------|----|------|
| 7 | `coffee-jelly` | コーヒーゼリー | パフェグラス | 角切りコーヒーゼリー＋ミルク/生クリーム。ぷるんとした屈折感、底にゼリーの層 |
| 8 | `showa-pudding` | 昭和プリン | ガラスの器/皿 | 純喫茶の硬めプリン＋カラメル＋ホイップ＋さくらんぼ。角のしっかり立った台形 |
| 9 | `warabimochi-latte` | わらび餅ラテ | グラス | わらび餅＋ラテ＋きなこ＋黒蜜。もちの半透明＆きなこのマット感 |
| 10 | `dango` | 団子セット（2本） | 和皿 | 串団子2本（みたらし＆あん/きなこ等）。串・団子の艶、たれのとろみ。※2本500円 |

参考写真: `public/food-jelly-*.jpg`, `public/food-pudding-*.jpg`, `public/food-dango.jpg`, `public/food-strawberry.jpg`, `public/food-gold-oreo.jpg` ほか。

## 手順

### 1. 1品ずつ Blender でモデリング（実写級）
店内と同じ作り込み基準。1品＝1 .blend 推奨：`3d/items/<slug>.blend`。原点＝器の底が (0,0,0)、Z上向き。回すもの全部を1コレクション `Drink` に入れる（名前はそのままでOK、フードも同じ）。

**ガラス/器**
- 実体のある厚み（単一面にしない。Solidify か内外2面）。Principled: Transmission=1.0, Roughness≈0.02, IOR=1.45〜1.5。
- Cyclesで `Light Paths > Max Transmission` を 12+。薄い接触影を残す。和皿・ガラス皿は実物の艶と厚み。

**中身（液体/ゼリー/プリン/もち）**
- 器の内側形状に沿った別メッシュ。
- ゼリー＝角切りの半固体＋屈折。プリン＝角の立った台形＋カラメルの透明な層。わらび餅＝半透明＋きなこのマット表面。炭酸系ドリンクは縁に微細な気泡。

**クリーム/アイス/トッピング**
- 球の重ねでなく、ディッシャーの掬い跡 or 絞りの螺旋（Screwモディファイア）。サブサーフェスでミルク感、てからせすぎない。
- 金箔＝小さな金色平面を数枚ランダム。チェリー＝艶のある赤球＋枝。団子＝艶球＋串、たれはとろみのある半透明コート。

**ライティング（背景透過・合成前提）**
- ソフト3点 or HDRI、純喫茶の少し暖色。カメラは正面やや上、品がフレーム中央で上下に余白。**全品でカメラ画角・距離を揃える**（並べたとき大きさが揃う）。

### 2. 回転レンダ（1品ずつ）
```bash
blender -b 3d/items/coffee-jelly.blend -P 3d/render_turntable.py -- \
  --target Drink --out public/drinks/coffee-jelly --frames 36 --res 1000 1250
```
- `--frames 36`＝10°刻み（スクラブなら十分滑らか）。もっと滑らかにしたい品だけ 48。
- 器の縦横比に応じて `--res` を調整可（ただし最終表示サイズ感は全品で揃える）。
- 出力は `public/drinks/<slug>/0000.png 〜`（フードも同じ `public/drinks/` 配下でOK。分けたいなら `public/items/`）。

### 3. WebP化して軽くする（必須）
```bash
for d in public/drinks/*/; do
  for f in "$d"*.png; do
    cwebp -q 82 -resize 900 0 "$f" -o "${f%.png}.webp" >/dev/null 2>&1
  done
  rm -f "$d"*.png
done
```
目安：1フレーム40〜80KB、36枚で2〜3MB/品。`cwebp` 無ければ `magick`/`sips` でも可。

### 4. ページに組み込み（`Drink3D` を置換、フードも同じ列に積む）
```jsx
import DrinkTurntable from "@/components/DrinkTurntable";

const ITEMS = [
  // --- ドリンク ---
  { name: "抹茶ソーダ", en: "Matcha Soda", note: "宇治抹茶の旨みと清涼感。", slug: "matcha-soda" },
  { name: "メロンソーダ", en: "Melon Soda", note: "アイスとチェリー、純喫茶の記憶。", slug: "melon-soda" },
  { name: "コーラフロート", en: "Cola Float", note: "コーラにアイスと金箔、贅沢フロート。", slug: "cola-float" },
  { name: "日本海喫茶ゼリー", en: "Nihonkai Kissa Jelly", note: "透きとおる青に、ナタデココが浮かぶ。", slug: "nihonkai-jelly" },
  { name: "金箔抹茶ミルク", en: "Gold Leaf Matcha Milk", note: "二層の抹茶に、金沢金箔をあしらって。", slug: "gold-matcha-milk" },
  { name: "ストロベリー抹茶クラウド", en: "Strawberry Matcha Cloud", note: "抹茶の香りと甘酸っぱいいちご、ふんわり和のくも。", slug: "strawberry-matcha" },
  // --- フード ---
  { name: "コーヒーゼリー", en: "Coffee Jelly", note: "ぷるんと香る、大人の喫茶。", slug: "coffee-jelly" },
  { name: "昭和プリン", en: "Showa Pudding", note: "硬めで懐かしい、純喫茶のプリン。", slug: "showa-pudding" },
  { name: "わらび餅ラテ", en: "Warabimochi Latte", note: "もちっと、きなこと黒蜜で和に。", slug: "warabimochi-latte" },
  { name: "団子セット", en: "Dango Set", note: "香ばしい二本、ほっとする甘さ。", slug: "dango" },
];

export default function Showcase() {
  return (
    <>
      {ITEMS.map((d) => (
        <DrinkTurntable key={d.slug} name={d.name} en={d.en} note={d.note}
          base={`/drinks/${d.slug}`} count={36} />
      ))}
    </>
  );
}
```
- `@react-three/fiber` / `drei` / `Drink3D.jsx` のドリンク用importは不要になる（Flythroughでは引き続き使う）。
- 文字色・背景はサイトのトーンに合わせて `DrinkTurntable` の style を調整可。ドリンク→フードの切れ目に小さな見出し（Drink / Food）を入れてもよい。

### 5. 検証（Playwright）
- `/`（該当ページ）をロード→各セクションをスクロールし、**フレームが切り替わって回転して見えるか**、途中でチラつき/空白が出ないか、desktop幅とmobile幅(375px)で確認。
- 初回ロードで数枚だけ先に出てフェードインするか（プリロード挙動）。10品分の読み込みが重すぎないか（必要ならセクションが近づいてからプリロード開始に変更）。

## 合否基準（かっこいい/ダサい）
- グラス・器が本物に見える（屈折・ふち・接地の重さ）。クリーム/プリン/もちがプラに見えない。
- 店内CG（実写級）と並べて浮かない。スクロールで気持ちよく回る。
- これを満たすまでは4以降に進まず、1〜3のモデリング/マテリアルをやり直す。
- 進める順番：**ドリンク6品を先に立ち上げて質感を固める → 同じ基準でフード4品**。
