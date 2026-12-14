# render_turntable.py
# ドリンクCGの「回転連番」レンダラー（Blender Cycles）。
# 対象オブジェクト/コレクションを原点Z周りに360°回し、透過PNG連番を書き出す。
# これをWebでスクロールに合わせてコマ送り再生する（Apple製品ページ方式）。
#
# 使い方（ヘッドレス・ドリンク1つの .blend ごと）:
#   blender -b 3d/drinks/matcha-soda.blend -P 3d/render_turntable.py -- \
#       --target Drink --out public/drinks/matcha-soda --frames 36 --res 1000 1250
#
# Blenderのスクリプトタブで回す場合は下のCONFIGを直接書き換える。
# レンダ後は必ずWebP化して軽くする（README参照）。

import bpy, sys, os, math

def _argv():
    a = sys.argv
    return a[a.index("--") + 1:] if "--" in a else []

def arg(flag, default=None, n=1):
    a = _argv()
    if flag in a:
        i = a.index(flag)
        v = a[i + 1:i + 1 + n]
        return v[0] if n == 1 else v
    return default

# ---- CONFIG（CLIが優先） ----
TARGET  = arg("--target", "Drink")             # 回すオブジェクト名 or コレクション名
OUT_DIR = arg("--out", "//turntable")          # 出力先（// は .blend のあるフォルダ）
FRAMES  = int(arg("--frames", "36"))           # 36=10°刻み。スクラブなら36で十分滑らか。48でより滑らか
_r      = arg("--res", ["1000", "1250"], n=2)  # 縦長(4:5)。背の高いソーダグラス向け
RES_X, RES_Y = int(_r[0]), int(_r[1])
SAMPLES = int(arg("--samples", "256"))
# -----------------------------

scene = bpy.context.scene

# Cycles + 透過フィルム（ページに合成するためアルファ必須）
scene.render.engine = "CYCLES"
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.get_devices()
    for dt in ("OPTIX", "CUDA", "METAL", "HIP", "ONEAPI"):
        try:
            prefs.compute_device_type = dt
            for d in prefs.devices:
                d.use = True
            scene.cycles.device = "GPU"
            print(f"[turntable] GPU: {dt}")
            break
        except Exception:
            continue
except Exception:
    print("[turntable] GPU設定スキップ（CPUで続行）")

scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x = RES_X
scene.render.resolution_y = RES_Y
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.compression = 15

# 回す対象を解決：コレクション→その全オブジェクト / 単体オブジェクト / 無ければ全メッシュ
if TARGET in bpy.data.collections:
    objs = list(bpy.data.collections[TARGET].all_objects)
elif TARGET in bpy.data.objects:
    objs = [bpy.data.objects[TARGET]]
else:
    objs = [o for o in scene.objects if o.type in ("MESH", "CURVE", "SURFACE")]
    print(f"[turntable] '{TARGET}' 未発見。全メッシュ {len(objs)} 個を回す")

# 原点Zに空(エンプティ)のピボットを立て、ルートだけを「動かさずに」親子付け
pivot = bpy.data.objects.new("TT_Pivot", None)
scene.collection.objects.link(pivot)
pivot.location = (0, 0, 0)
for o in objs:
    if o.parent is None:        # 既に親がある子メッシュは親に従うので触らない
        o.parent = pivot
        o.matrix_parent_inverse = pivot.matrix_world.inverted()

out = bpy.path.abspath(OUT_DIR)
os.makedirs(out, exist_ok=True)

for f in range(FRAMES):
    pivot.rotation_euler[2] = math.radians(360.0 * f / FRAMES)
    scene.render.filepath = os.path.join(out, f"{f:04d}.png")
    bpy.ops.render.render(write_still=True)
    print(f"[turntable] {f + 1}/{FRAMES} -> {scene.render.filepath}")

print(f"[turntable] 完了: {FRAMES}枚 @ {RES_X}x{RES_Y} -> {out}")
