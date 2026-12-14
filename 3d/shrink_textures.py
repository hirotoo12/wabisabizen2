# scene.glb の中のテクスチャだけを軽くする(形状のDraco圧縮と2つ目のUVには触れない)。要 Pillow
#   python3 3d/shrink_textures.py wabisabizen-site/public/scene.glb
import io, json, struct, sys
from PIL import Image

path = sys.argv[1]
raw = open(path, "rb").read()
n = struct.unpack("<I", raw[12:16])[0]
doc = json.loads(raw[20:20 + n]); blob = raw[28 + n:]
images = {i["bufferView"]: i.get("name", "") for i in doc["images"]}
out = bytearray()
for k, v in enumerate(doc["bufferViews"]):
    start = v.get("byteOffset", 0); data = blob[start:start + v["byteLength"]]
    if k in images and len(data) > 40000:
        im = Image.open(io.BytesIO(data)); im.load()
        flat = images[k].endswith(("_nor", "_rgh"))
        if flat: im = im.resize([min(x, 768) for x in im.size], Image.LANCZOS)
        buf = io.BytesIO(); im.save(buf, "WEBP", quality=66 if flat else 70, method=6)
        if buf.tell() < len(data): data = buf.getvalue()
    while len(out) % 4: out.append(0)
    v["byteOffset"] = len(out); v["byteLength"] = len(data); out += data
while len(out) % 4: out.append(0)
doc["buffers"][0]["byteLength"] = len(out)
j = json.dumps(doc, separators=(",", ":"), ensure_ascii=False).encode(); j += b" " * (-len(j) % 4)
with open(path, "wb") as f:
    f.write(struct.pack("<4sII", b"glTF", 2, 28 + len(j) + len(out)) + struct.pack("<I4s", len(j), b"JSON") + j + struct.pack("<I4s", len(out), b"BIN\0") + out)
print(len(raw), "->", 28 + len(j) + len(out))
