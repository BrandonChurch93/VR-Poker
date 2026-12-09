"""Seams of the skin's paint on a built head (reads; changes no file).
  python3 seam_read.py <vince-head.TIER.glb>
A place where two or more skin points (part 0) stand at one rest place is a seam of the paint (their texture places differ).
For each such place: the paint on each side = the mean of the base colour texture's texels at the middles of the triangles
that use that side's point, times that point's COLOR_0 IN THE SPACE THE PAGE MULTIPLIES IN (the texel sRGB to linear, times COLOR_0 which the
file stores linear, back to sRGB levels; seam_read.py multiplied the sRGB texel by the linear byte, which is no colour the page
draws); luminance = 0.2126 R + 0.7152 G + 0.0722 B of the 8-bit levels
(no light, no tone map). Printed: how many places step by over 6, 12, 24 levels across the seam, and where (mm; +x his
left, +y up, +z forward), in boxes of 10 mm."""
import sys, io, json, numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
from PIL import Image
glb = sys.argv[1]; g = M.load(glb); h = g["head"]; j = g["json"]
raw = open(glb, "rb").read(); n = int.from_bytes(raw[12:16], "little"); b = raw[20 + n + 8:]
pr = j["meshes"][h["node"]["mesh"]]["primitives"][0]; at = pr["attributes"]
mat = j["materials"][pr["material"]]; tex = j["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]
iv = j["bufferViews"][j["images"][tex["source"]]["bufferView"]]
img = np.asarray(Image.open(io.BytesIO(b[iv.get("byteOffset", 0):iv.get("byteOffset", 0) + iv["byteLength"]])).convert("RGB")).astype(float)
H, W = img.shape[:2]
P = h["P"]; UV = g["acc"](at["TEXCOORD_0"]).astype(float); C = g["acc"](at["COLOR_0"]).astype(float); part = h["part"]; T = h["T"]
if C.max() > 1.5: C = C / (65535.0 if C.max() > 255 else 255.0)
skin = part == 0
mid = UV[T].mean(1); px = np.clip((mid[:, 0] * W).astype(int), 0, W - 1); py = np.clip((mid[:, 1] * H).astype(int), 0, H - 1); tcol = img[py, px]
toL = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4); toS = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055)
FLAT = toS(np.array([157, 52, 44]) / 255) * 255
lum = lambda c: 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]
of = {}
for t, tri in enumerate(T):
    for v in tri: of.setdefault(int(v), []).append(t)
place = {}
for i in np.where(skin)[0]: place.setdefault(P[i].tobytes(), []).append(int(i))
rows = []
for v in place.values():
    if len(v) < 2: continue
    side = [toS(toL(tcol[of[i]] / 255).mean(0) * C[i][:3]) * 255 for i in v if i in of]
    if len(side) < 2: continue
    L = [lum(s) for s in side]; a, bb = int(np.argmax(L)), int(np.argmin(L))
    rows.append((*(P[v[0]] * 1000), L[a] - L[bb], *side[a], *side[bb], np.abs(C[v[a]][:3] - C[v[bb]][:3]).max()))
R = np.array(rows)
print(f"{glb}: texture {W}x{H}; skin points {int(skin.sum())}; seam places {len(R)}; COLOR_0 differs across a seam (over 0.004) at {int((R[:,10]>0.004).sum())}")
for th in (6, 12, 24): print(f"  places stepping by over {th} levels of luminance across the seam: {int((R[:,3]>th).sum())}")
front = R[(R[:, 2] > 0)]
print(f"  on the face's front half (z over 0): {len(front)} seam places; over 6: {int((front[:,3]>6).sum())}, over 12: {int((front[:,3]>12).sum())}, over 24: {int((front[:,3]>24).sum())}")
big = R[R[:, 3] > 12]
box = {}
for r in big: box.setdefault((int(np.floor(r[0] / 10) * 10), int(np.floor(r[1] / 10) * 10), int(np.floor(r[2] / 10) * 10)), []).append(r)
print("  boxes of 10 mm (x, y, z from) holding places over 12 levels: count, greatest step, mean brighter side RGB, mean darker side RGB")
for k in sorted(box, key=lambda k: -len(box[k]))[:40]:
    a = np.array(box[k]); print(f"    {k}: {len(a)}, {a[:,3].max():.1f}, ({a[:,4].mean():.0f}, {a[:,5].mean():.0f}, {a[:,6].mean():.0f}), ({a[:,7].mean():.0f}, {a[:,8].mean():.0f}, {a[:,9].mean():.0f})")
ck = R[(R[:, 1] > -150) & (R[:, 1] < -50) & (np.abs(R[:, 0]) > 55) & (R[:, 2] > -20)]
print(f"  on the cheeks beside the mouth (y -150..-50, x over 55 either side, past the teeth's ends, z over -20 mm): {len(ck)} seam places; stepping by over 6 levels: {int((ck[:,3]>6).sum())}, over 12: {int((ck[:,3]>12).sum())}" + ("" if not len(ck) else f"; the greatest {ck[:,3].max():.1f}; they stand in x {ck[:,0].min():.0f}..{ck[:,0].max():.0f}, y {ck[:,1].min():.0f}..{ck[:,1].max():.0f}, z {ck[:,2].min():.0f}..{ck[:,2].max():.0f}"))
mo = R[(R[:, 1] > -125) & (R[:, 1] < -95) & (np.abs(R[:, 0]) < 50) & (R[:, 2] > 20)]
print(f"  at the mouth (y -125..-95, x -50..50, z over 20 mm): {len(mo)} seam places; stepping by over 12 levels: {int((mo[:,3]>12).sum())}; of those with the darker side within 3 levels of the fill as drawn ({FLAT[0]:.0f}, {FLAT[1]:.0f}, {FLAT[2]:.0f}): {int(((mo[:,3]>12) & (np.abs(mo[:,7:10]-np.array([157,52,44]))<=3).all(1)).sum())}")
isf = lambda q: (np.abs(q - FLAT) <= 3).all(1)
print(f"    at the mouth: places with the fill on one side or both: {int((isf(mo[:,4:7]) | isf(mo[:,7:10])).sum())}; with the fill the BRIGHTER side: {int(isf(mo[:,4:7]).sum())}, the DARKER side: {int(isf(mo[:,7:10]).sum())}; over 12 levels with the fill brighter: {int(((mo[:,3]>12) & isf(mo[:,4:7])).sum())}, with the fill darker: {int(((mo[:,3]>12) & isf(mo[:,7:10])).sum())}, with no fill on either side: {int(((mo[:,3]>12) & ~isf(mo[:,4:7]) & ~isf(mo[:,7:10])).sum())}; the greatest step {mo[:,3].max():.1f}; over 6: {int((mo[:,3]>6).sum())}, over 24: {int((mo[:,3]>24).sum())}")
flatdark = (np.abs(ck[:, 7:10] - FLAT) <= 3).all(1) if len(ck) else np.array([])
print(f"    of the cheeks' places over 12 levels, with the darker side within 3 levels of the fill as drawn ({FLAT[0]:.0f}, {FLAT[1]:.0f}, {FLAT[2]:.0f}): {int(((ck[:,3]>12) & flatdark).sum()) if len(ck) else 0}")
for r in ck[ck[:, 3] > 12][:12] if len(ck) else []: print(f"    at ({r[0]:.0f}, {r[1]:.0f}, {r[2]:.0f}) mm: step {r[3]:.1f}; brighter side ({r[4]:.0f}, {r[5]:.0f}, {r[6]:.0f}), darker side ({r[7]:.0f}, {r[8]:.0f}, {r[9]:.0f})")
