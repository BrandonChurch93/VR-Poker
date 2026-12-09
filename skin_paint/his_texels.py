"""What Brandon's file as it came holds where the built head carries the build's fill (reads; changes no file).
  python3 his_texels.py <his file, a copy outside the tree> <vince-head.TIER.glb>
The fill: skin points whose COLOR_0 byte is under full (the build's fit_head.py line 2635: a hidden point with no place in the
pictures). Each built skin point's rest place is laid into his file's frame by tripo.json's frame (his = place / metresAUnit +
(middleX, eyeLineY, irisFrontZ - eyeballRadiusM / metresAUnit)); the nearest of his 2,531,473 points is found; printed: how
far it is (mm) and his own base colour texel there (sRGB levels), for the fill by its byte and by place (round the eyes y
-40..40 mm, at the mouth y -125..-95 mm), and, as the control, for the skin points that are NOT fill (the build's own
paint there beside his texel)."""
import sys, io, json, numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
from PIL import Image
from scipy.spatial import cKDTree
Image.MAX_IMAGE_PIXELS = None
his, glb = sys.argv[1:3]
f = open(his, "rb"); hd = f.read(20); n = int.from_bytes(hd[12:16], "little"); hj = json.loads(f.read(n)); f.read(8); base = f.tell()
def hacc(i):
    a = hj["accessors"][i]; v = hj["bufferViews"][a["bufferView"]]; k = {"VEC3": 3, "VEC2": 2, "SCALAR": 1}[a["type"]]; dt = {5126: "<f4", 5125: "<u4", 5123: "<u2"}[a["componentType"]]
    f.seek(base + v.get("byteOffset", 0) + a.get("byteOffset", 0)); return np.frombuffer(f.read(a["count"] * k * np.dtype(dt).itemsize), dt).reshape(-1, k)
hp = hj["meshes"][0]["primitives"][0]; HP = hacc(hp["attributes"]["POSITION"]).astype(float); HUV = hacc(hp["attributes"]["TEXCOORD_0"]).astype(float)
iv = hj["bufferViews"][hj["images"][hj["textures"][hj["materials"][0]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]["bufferView"]]
f.seek(base + iv.get("byteOffset", 0)); himg = np.asarray(Image.open(io.BytesIO(f.read(iv["byteLength"]))).convert("RGB")); HH, HW = himg.shape[:2]
F = json.load(open("/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/tripo.json"))["frame"]; s = F["metresAUnit"]; origin = np.array([F["middleX"], F["eyeLineY"], F["irisFrontZ"] - F["eyeballRadiusM"] / s])
g = M.load(glb); h = g["head"]; j = g["json"]; raw = open(glb, "rb").read(); n2 = int.from_bytes(raw[12:16], "little"); b = raw[20 + n2 + 8:]
pr = j["meshes"][h["node"]["mesh"]]["primitives"][0]; at = pr["attributes"]
tex = j["textures"][j["materials"][pr["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]; v = j["bufferViews"][j["images"][tex["source"]]["bufferView"]]
img = np.asarray(Image.open(io.BytesIO(b[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]])).convert("RGB")); H, W = img.shape[:2]
UV = g["acc"](at["TEXCOORD_0"]).astype(float); C = g["acc"](at["COLOR_0"])[:, :3]; P = h["P"]; part = h["part"]; ex = h["node"]["extras"]; skin = part == ex["partNumbers"]["skin"]
behind = np.zeros(len(P), bool); behind[ex["skinBehindTheLips"]] = True
print(f"his file: {len(HP)} points, picture {HW} x {HH}; frame: {s} m a unit, origin {[round(float(x), 5) for x in origin]}; {glb}: {int(skin.sum())} skin points")
tree = cKDTree(HP); d, nn = tree.query(P / s + origin); d = d * s * 1000
htx = himg[np.clip((HUV[nn][:, 1] * HH).astype(int), 0, HH - 1), np.clip((HUV[nn][:, 0] * HW).astype(int), 0, HW - 1)].astype(float)
own = img[np.clip((UV[:, 1] * H).astype(int), 0, H - 1), np.clip((UV[:, 0] * W).astype(int), 0, W - 1)].astype(float)
toL = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4); toS = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
drawn = toS(toL(own / 255) * (C / 255.0)) * 255; y = P[:, 1] * 1000
def row(name, m):
    if not m.sum(): print(f"  {name}: 0 points"); return
    q = np.percentile(d[m], [50, 90, 100]); t = htx[m]; lum = t @ np.array([0.2126, 0.7152, 0.0722])
    print(f"  {name}: {int(m.sum())} points; his nearest point stands {q[0]:.2f} mm off (middle), {q[1]:.2f} (9 in 10), {q[2]:.2f} (most); within 0.5 mm of his surface: {int((d[m] <= 0.5).sum())}; his texel there, middle ({np.median(t[:,0]):.0f}, {np.median(t[:,1]):.0f}, {np.median(t[:,2]):.0f}), luminance 1 in 10 to 9 in 10: {np.percentile(lum, 10):.0f}..{np.percentile(lum, 90):.0f}; the built paint as drawn, middle ({np.median(drawn[m][:,0]):.0f}, {np.median(drawn[m][:,1]):.0f}, {np.median(drawn[m][:,2]):.0f}); built less his, middle of the greatest channel difference: {np.median(np.abs(drawn[m] - t).max(1)):.0f}")
full = (C == 255).all(1)
row("CONTROL, skin not fill (COLOR_0 full), whole head", skin & full)
row("CONTROL, skin not fill, round the eyes (y -40..40)", skin & full & (y > -40) & (y < 40))
row("CONTROL, skin not fill, at the mouth (y -125..-95), not behind the lips", skin & full & (y > -125) & (y < -95) & ~behind)
row("skin not fill, behind the lips", skin & full & behind)
for byte in np.unique(C[skin & ~full], axis=0):
    m = skin & (C == byte).all(1); nm = f"FILL byte ({byte[0]}, {byte[1]}, {byte[2]})"
    row(nm + ", all", m); row(nm + ", round the eyes (y -40..40)", m & (y > -40) & (y < 40)); row(nm + ", at the mouth (y -125..-95)", m & (y > -125) & (y < -95)); row(nm + ", elsewhere", m & ~((y > -40) & (y < 40)) & ~((y > -125) & (y < -95)))
    row(nm + ", in the list skinBehindTheLips", m & behind)
