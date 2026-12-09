"""Where a built head's skin (part 0) carries one flat paint (reads; changes no file).
  python3 flat_read.py <vince-head.TIER.glb> R G B
A skin triangle is counted when the base colour texture's texel at its middle, times the mean of its points' COLOR_0, stands
within 3 levels of (R, G, B) on each channel. Printed: count, area, the box they stand in (mm; +x his left, +y up, +z forward),
the teeth's box beside it, by boxes of 10 mm, and how they stand at rest and at the widest speech (viseme_aa 1, jawOpen 0.749)."""
import sys, io, numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
from PIL import Image
glb = sys.argv[1]; want = np.array([float(x) for x in sys.argv[2:5]]); g = M.load(glb); h = g["head"]; j = g["json"]
raw = open(glb, "rb").read(); n = int.from_bytes(raw[12:16], "little"); b = raw[20 + n + 8:]
m = j["meshes"][h["node"]["mesh"]]; pr = m["primitives"][0]; at = pr["attributes"]
tex = j["textures"][j["materials"][pr["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]
iv = j["bufferViews"][j["images"][tex["source"]]["bufferView"]]
img = np.asarray(Image.open(io.BytesIO(b[iv.get("byteOffset", 0):iv.get("byteOffset", 0) + iv["byteLength"]])).convert("RGB")).astype(float)
H, W = img.shape[:2]
P = h["P"]; UV = g["acc"](at["TEXCOORD_0"]).astype(float); C = g["acc"](at["COLOR_0"]).astype(float); part = h["part"]; T = h["T"]
if C.max() > 1.5: C = C / (65535.0 if C.max() > 255 else 255.0)
print(glb, "parts:", m.get("extras", {}).get("parts") or m.get("extras", {}).get("partNames") or sorted(set(part.tolist())))
st = (part[T] == 0).all(1); mid = UV[T].mean(1)
col = img[np.clip((mid[:, 1] * H).astype(int), 0, H - 1), np.clip((mid[:, 0] * W).astype(int), 0, W - 1)] * C[T][:, :, :3].mean(1)
flat = st & (np.abs(col - want) <= 3).all(1)
area = lambda Q, tri: 0.5 * np.linalg.norm(np.cross(Q[tri[:, 1]] - Q[tri[:, 0]], Q[tri[:, 2]] - Q[tri[:, 0]]), axis=1).sum() * 1e6
print(f"  skin triangles {int(st.sum())}, area {area(P, T[st]):.0f} mm2; of them at the flat paint {tuple(int(x) for x in want)} within 3 levels: {int(flat.sum())}, area {area(P, T[flat]):.0f} mm2")
Cc = P[T].mean(1) * 1000
teeth = np.isin(part, [p for p in set(part.tolist()) if p != 0])
for nm, sel in (("the flat-painted skin", Cc[flat]),):
    print(f"  {nm} stands in x {sel[:,0].min():.0f}..{sel[:,0].max():.0f}, y {sel[:,1].min():.0f}..{sel[:,1].max():.0f}, z {sel[:,2].min():.0f}..{sel[:,2].max():.0f} mm")
for p in sorted(set(part.tolist())):
    Q = P[part == p] * 1000; print(f"  part {p}: {len(Q)} points, x {Q[:,0].min():.0f}..{Q[:,0].max():.0f}, y {Q[:,1].min():.0f}..{Q[:,1].max():.0f}, z {Q[:,2].min():.0f}..{Q[:,2].max():.0f} mm")
box = {}
for c, t in zip(Cc[flat], np.where(flat)[0]): box.setdefault((int(np.floor(c[1] / 20) * 20)), []).append(t)
print("  by bands of 20 mm of y: triangles, area mm2, x range, z range")
for k in sorted(box): 
    q = Cc[box[k]]; print(f"    y {k}..{k+20}: {len(q)}, {area(P, T[box[k]]):.0f}, x {q[:,0].min():.0f}..{q[:,0].max():.0f}, z {q[:,2].min():.0f}..{q[:,2].max():.0f}")
w = {"viseme_aa": 1.0, "jawOpen": 0.749}; Q = M.posed(g, w)
print(f"  at the widest speech (viseme_aa 1, jawOpen 0.749): the flat-painted skin's area {area(Q, T[flat]):.0f} mm2 (at rest {area(P, T[flat]):.0f})")
