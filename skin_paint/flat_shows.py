"""Which surface is nearest the eye round the mouth of a built head, cell by cell, in three faces (reads; changes no file).
  python3 flat_shows.py <vince-head.TIER.glb>
As tests/faces.head.vince.test.ts line 996's read draws it (flat, the nearest surface a cell, from the front and from the
proofs' eye ACROSS (0.947, 0, 0.322), UP (-0.011, 0.999, 0.034)), but: cells of 0.1 mm; the box is x -60..60, y -190..-60 mm
of the head's own frame (the teeth stand at y -141..-75); every triangle is drawn; the stick is not drawn. A skin cell is
FLAT when its triangle's paint (texel at its middle times its points' mean COLOR_0) is within 3 levels of (157, 52, 44).
'behind' = a point of the triangle is in the head node's extras.skinBehindTheLips. Faces: no weight; the laugh's top
(src/faces/live.ts LAUGH_MIX_BY_MAN.Vince, hold and pulse whole, as the test file's rows take it); the widest speech as the
first mouth reads it (viseme_aa 1, jawOpen 0.749)."""
import sys, io, numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
from PIL import Image
glb = sys.argv[1]; g = M.load(glb); h = g["head"]; j = g["json"]
raw = open(glb, "rb").read(); n = int.from_bytes(raw[12:16], "little"); b = raw[20 + n + 8:]
m = j["meshes"][h["node"]["mesh"]]; pr = m["primitives"][0]; at = pr["attributes"]
tex = j["textures"][j["materials"][pr["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]
iv = j["bufferViews"][j["images"][tex["source"]]["bufferView"]]
img = np.asarray(Image.open(io.BytesIO(b[iv.get("byteOffset", 0):iv.get("byteOffset", 0) + iv["byteLength"]])).convert("RGB")).astype(float)
H, W = img.shape[:2]
UV = g["acc"](at["TEXCOORD_0"]).astype(float); C = g["acc"](at["COLOR_0"]).astype(float); part = h["part"]; T = h["T"]
if C.max() > 1.5: C = C / (65535.0 if C.max() > 255 else 255.0)
ex = h["node"]["extras"]; num = ex["partNumbers"]; behind = np.zeros(len(part), bool); behind[ex["skinBehindTheLips"]] = True
mid = UV[T].mean(1); col = img[np.clip((mid[:, 1] * H).astype(int), 0, H - 1), np.clip((mid[:, 0] * W).astype(int), 0, W - 1)] * C[T][:, :, :3].mean(1)
skinT = (part[T] == num["skin"]).all(1); flatT = skinT & (np.abs(col - np.array([157, 52, 44])) <= 3).all(1); behT = behind[T].any(1)
NAMES = ["nothing", "showing skin, its own paint", "showing skin, FLAT paint", "skin behind the lips, its own paint", "skin behind the lips, FLAT paint", "upper teeth", "lower teeth", "gums", "tongue", "lining", "another part"]
kind = np.full(len(T), 10); p0 = part[T[:, 0]]
kind[skinT & ~behT & ~flatT] = 1; kind[skinT & ~behT & flatT] = 2; kind[skinT & behT & ~flatT] = 3; kind[skinT & behT & flatT] = 4
for nm, k in (("teeth_upper", 5), ("teeth_lower", 6), ("gums", 7), ("tongue", 8), ("mouth_interior", 9)): kind[~skinT & (p0 == num[nm])] = k
lr = lambda d: {(k + s if (k + s) in h["names"] else k): v for k, v in d.items() for s in (("Left", "Right") if (k + "Left") in h["names"] else ("",))}
hold = {"mouthSmile": 1.00, "mouthStretch": 0.45, "eyeSquint": 0.37, "cheekSquint": 0.32, "browInnerUp": 0.90, "noseSneer": 0.11}
pulse = {"jawOpen": 0.36, "mouthLowerDown": 0.20, "mouthUpperUp": 0.14, "eyeSquint": 0.20, "cheekSquint": 0.18}
top = {k: hold.get(k, 0) + pulse.get(k, 0) for k in set(hold) | set(pulse)}
faces = {"no weight": {}, "the laugh's top": lr(top), "the widest speech": {"viseme_aa": 1.0, "jawOpen": 0.749}}
print(f"{glb}: skin triangles {int(skinT.sum())}; FLAT {int(flatT.sum())}; with a point behind the lips {int((skinT & behT).sum())}, of them FLAT {int((skinT & behT & flatT).sum())}; FLAT and not behind the lips {int((flatT & ~behT).sum())}; points behind the lips {int(behind.sum())}")
CELL = 0.0001; BX = (-0.060, 0.060); BY = (-0.190, -0.060)
for fname, w in faces.items():
    P = M.posed(g, w)
    for view, A, U in (("the front", [1, 0, 0], [0, 1, 0]), ("the proofs' eye", [0.947, 0, 0.322], [-0.011, 0.999, 0.034])):
        A = np.array(A, float); U = np.array(U, float); D = np.cross(A, U)
        X = (P @ A - BX[0]) / CELL; Y = (BY[1] - P @ U) / CELL; Z = P @ D
        wd = int((BX[1] - BX[0]) / CELL); ht = int((BY[1] - BY[0]) / CELL)
        depth = np.full((ht, wd), -1e9); shows = np.zeros((ht, wd), np.uint8)
        tx = X[T]; ty = Y[T]; keep = (tx.max(1) >= 0) & (tx.min(1) <= wd) & (ty.max(1) >= 0) & (ty.min(1) <= ht)
        for t in np.where(keep)[0]:
            a, bb, c = T[t]
            x0 = max(int(np.floor(tx[t].min())), 0); x1 = min(int(np.ceil(tx[t].max())), wd - 1); y0 = max(int(np.floor(ty[t].min())), 0); y1 = min(int(np.ceil(ty[t].max())), ht - 1)
            if x0 > x1 or y0 > y1: continue
            den = (Y[bb] - Y[c]) * (X[a] - X[c]) + (X[c] - X[bb]) * (Y[a] - Y[c])
            if abs(den) < 1e-12: continue
            px, py = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
            la = ((Y[bb] - Y[c]) * (px - X[c]) + (X[c] - X[bb]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
            z = la * Z[a] + lb * Z[bb] + lc * Z[c]; sub = depth[y0:y1 + 1, x0:x1 + 1]; ok = (la >= 0) & (lb >= 0) & (lc >= 0) & (z > sub)
            sub[ok] = z[ok]; shows[y0:y1 + 1, x0:x1 + 1][ok] = kind[t]
        cnt = np.bincount(shows.ravel(), minlength=len(NAMES))
        said = "; ".join(f"{NAMES[k]} {cnt[k]}" for k in range(1, len(NAMES)) if cnt[k])
        fl = np.argwhere((shows == 2) | (shows == 4))
        where = "" if not len(fl) else f" | FLAT cells stand in x {BX[0]*1000 + fl[:,1].min()*0.1:.1f}..{BX[0]*1000 + fl[:,1].max()*0.1:.1f}, y {BY[1]*1000 - fl[:,0].max()*0.1:.1f}..{BY[1]*1000 - fl[:,0].min()*0.1:.1f} mm of the view; {(cnt[2] + cnt[4]) * 0.01:.1f} mm2"
        print(f"  {fname}, from {view} (cells of 0.01 mm2): {said}{where}")
