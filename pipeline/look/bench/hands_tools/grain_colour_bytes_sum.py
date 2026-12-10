# a sum, nothing written into the tree: what a colour picture on the hand's own layout with a grain by place would weigh
import sys, json, struct, io, zlib, numpy as np
from PIL import Image
from scipy import ndimage
sys.dont_write_bytecode = True; sys.path.insert(0, "/tmp/wp/gr/hands"); from normal_picture import png_bytes
def pil_bytes(a):
    o = io.BytesIO(); Image.fromarray(a).save(o, "PNG", optimize=True); return len(o.getvalue())
for side in ("left", "right"):
    raw = open(f"/home/user/workspace/VR-Poker/public/models/hands/{side}-hand.film.glb", "rb").read(); n = struct.unpack("<I", raw[12:16])[0]; j = json.loads(raw[20:20 + n]); b = raw[20 + n + 8:]
    im = next(i for i in j["images"] if i["name"] == "clay_color"); v = j["bufferViews"][im["bufferView"]]; old = b[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]; col = np.asarray(Image.open(io.BytesIO(old)).convert("RGB")).astype(float)
    z = np.load(f"/tmp/wp/g2/parts/{side}_parts.npz"); hit, near, depth = z["hit"], z["near"], z["depth"]; place = depth / np.median(depth[hit & (z["rise"] < 1.05) & (z["side"] > 0.9)])
    yy, xx = np.mgrid[0:1024, 0:1024]; u = (xx + 0.5) / 1024; vv = (yy + 0.5) / 1024; su = (1.4 * u) % 1.0; sv = (1.4 * vv - 0.4) % 1.0
    flat = col[(sv * 1024).astype(int) % 1024, (su * 1024).astype(int) % 1024]   # the standing colour through the old tiling, nearest texel
    flat = np.where(near[..., None], flat, col.reshape(-1, 3).mean(0)[None, None, :])
    base = np.clip(np.round(flat), 0, 255).astype(np.uint8); out = [f"{side}: clay_color stands {len(old)} B; on the hand's own layout with no grain {min(len(png_bytes(base)), pil_bytes(base))} B; place map, back at the knuckles 1, least {place[hit].min():.2f}, most {place[hit].max():.2f}"]
    rng = np.random.default_rng(1987); g = ndimage.gaussian_filter(rng.standard_normal((1024, 1024)), 1.5, mode="wrap"); g /= g.std()
    for a in (0.015, 0.03, 0.05):
        pic = np.clip(np.round(flat * (1 + a * (place * near * g))[..., None]), 0, 255).astype(np.uint8); nb = min(len(png_bytes(pic)), pil_bytes(pic)); sd = (pic[..., 1].astype(float) - base[..., 1])[hit].std()
        out.append(f"grain {a} of the colour at the knuckles (green moves {sd:.1f} of 255 over the skin): {nb} B, cost {nb - len(old)} B; the file would stand {len(raw) - len(old) + nb} B with the normal as it stands, {len(raw) - len(old) + nb + (325268 if side == 'left' else 285052)} B with d8df3b5a's normal; cap 10485760")
    print("\n   ".join(out))
