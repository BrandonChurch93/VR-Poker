# the occlusion road's probe files, never in the tree: the standing film files with clay_shade times (1 - d (n + 1) / 2)
import sys, io, numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/blender/hands")
from swap_sheets import read, view_bytes, write
from skin_shade import png
from PIL import Image
from scipy import ndimage
rng = np.random.default_rng(1987); n = ndimage.gaussian_filter(rng.standard_normal((1024, 1024)), 0.8, mode="wrap"); n = np.clip(n / n.std(), -1, 1)
for name, d in (("stipA", 0.10), ("stipB", 0.20)):
    for side in ("left", "right"):
        src = f"/tmp/wp/nail/old/{side}-hand.film.glb"; j, b = read(src); views = [view_bytes(j, b, i) for i in range(len(j["bufferViews"]))]
        im = next(i for i in j["images"] if i["name"] == "clay_shade"); old = views[im["bufferView"]]; p = Image.open(io.BytesIO(old)); a = np.asarray(p).astype(float)
        new = np.round(a * (1 - d * (n + 1) / 2)).astype(np.uint8); raw = png(new); assert Image.open(io.BytesIO(raw)).mode == p.mode and np.array_equal(np.asarray(Image.open(io.BytesIO(raw))), new)
        r = new / np.maximum(a, 1) ; m = a >= 200; v = r[m]; g = 1.4826 * np.median(np.abs(v - np.median(v)))
        import os; stand = os.path.getsize(src); forecast = stand - len(old) + len(raw); views[im["bufferView"]] = raw; got = write(f"/tmp/wp/grain/{name}/{side}-hand.film.glb", j, views)
        print(f"{name} d {d} {side}: the picture's packed bytes {len(old)} to {len(raw)}; the file stands {stand}; the sum {forecast}; as written {os.path.getsize(f'/tmp/wp/grain/{name}/{side}-hand.film.glb')}; under 10485760: {forecast <= 10485760}; the picture's own grain {g:.4f}, its middle over the standing one {np.median(v):.4f}")
