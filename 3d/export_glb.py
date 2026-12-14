# Blender → Web用GLB書き出し（Claude Codeで実行）
# 使い方: blender 3d/kominka-cafe/kominka_cafe.blend --background --python 3d/export_glb.py
import bpy, os
base = os.path.dirname(bpy.data.filepath)
out = os.path.abspath(os.path.join(base, "..", "..", "wabisabizen-site", "public", "scene.glb"))
os.makedirs(os.path.dirname(out), exist_ok=True)
try:
    bpy.ops.export_scene.gltf(
        filepath=out, export_format='GLB', export_apply=True,
        export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
        export_cameras=False, export_lights=False, export_yup=True,
        export_image_format='WEBP',  # テクスチャをWEBPで軽量化（未対応なら 'AUTO' に）
    )
    print("EXPORTED:", out, os.path.getsize(out)//1024//1024, "MB")
except Exception as e:
    print("EXPORT ERROR:", e)
