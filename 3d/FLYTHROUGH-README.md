# 3D フライスルー — 仕上げ手順（Claude Code / Blender MCP + Playwright）

前提: components/Flythrough.jsx と app/flythrough/page.js は配置済み（/flythrough でプレビュー）。
ただし public/scene.glb がまだ無いので、3Dは表示されない。まずGLBを書き出す。

## 1. BlenderでGLB書き出し
  blender 3d/kominka-cafe/kominka_cafe.blend --background --python 3d/export_glb.py
  → public/scene.glb ができる（たぶん大きい）。

## 2. GLB最適化（16MB→2〜4MB目標）
  npm i -g @gltf-transform/cli
  gltf-transform optimize public/scene.glb public/scene.glb --texture-compress webp --texture-size 1024 --compress draco

## 3. カメラ合わせ
  Flythrough.jsx の CUTS[] を、GLBの実寸・向きに合わせて調整（1=1m、入口+Z・奥-Z推奨）。

## 4. 黒ずみ・コントラスト（掛け軸/座布団/欄間）
  Blender側: Color Management=AgX/Medium、AO分離ベイク軽め、法線 Recalculate Outside、
  baseColor=sRGB / nor・rgh=Non-Color、客席にフィルライト、掛け軸等は Emissive 少量（名前に light/emis を含める→夜に光る）。

## 5. 確認（必須）
  npm run dev → Playwright で /flythrough を desktop/mobile スクショ → 自分で見て
  黒ずみ・カメラ・テロップ重なり・consoleエラーを直す。問題なければ app/page.js を差し替えて本番へ。

## 6. Bloom（任意・質感UP）
  npm i @react-three/postprocessing  → Flythrough に <EffectComposer><Bloom/></EffectComposer> を追加。
