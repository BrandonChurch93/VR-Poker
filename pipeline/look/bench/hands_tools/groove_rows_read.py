# the cloth's normal picture on film at the groove under the hem: green by row (a read; no file written into the tree)
import sys, json, struct, io, numpy as np
from PIL import Image
def glb(p):
    raw = open(p, "rb").read(); n = struct.unpack("<I", raw[12:16])[0]; return json.loads(raw[20:20 + n]), raw[20 + n + 8:]
def pic(j, b, name):
    im = next(i for i in j["images"] if i["name"] == name); v = j["bufferViews"][im["bufferView"]]; o = v.get("byteOffset", 0); return Image.open(io.BytesIO(b[o:o + v["byteLength"]]))
D = sys.argv[1] if len(sys.argv) > 1 else "/home/user/workspace/VR-Poker/public/models/hands"
for side in ("left", "right"):
    j, b = glb(f"{D}/{side}-hand.film.glb"); im = pic(j, b, "denim_normal"); a = np.asarray(im.convert("RGB")).astype(float); h = a.shape[0]
    print(f"{side} film denim_normal: {im.size}, mode {im.mode}")
    for v in (0.170, 0.176, 0.180, 0.184, 0.186, 0.188, 0.190, 0.192, 0.194, 0.196, 0.198, 0.200, 0.202, 0.204, 0.208, 0.214):
        y = int(round((1 - v) * h - 0.5)); g = a[y, :, 1]; r = a[y, :, 0]
        print(f"   v {v:.3f} row {y}: green middle {np.median(g):.1f}, mean {g.mean():.1f}, 10th {np.percentile(g, 10):.0f}, 90th {np.percentile(g, 90):.0f}; share at 136 or more {np.mean(g >= 136):.2f}; red middle {np.median(r):.1f}")
