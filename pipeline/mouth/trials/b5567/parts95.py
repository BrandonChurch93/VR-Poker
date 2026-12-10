#!/usr/bin/env python3
# parts95.py (B5567 (3)): ONE read by parts, on scratch, no mend, no draw: which draw the 4 darker px below the lump on VT95r's close laugh still
# belong to (x 754, y 380..382 and x 753, y 384). The rough trial VT95r (27ea6640) and the carried rough file (ad91a0d7) are laid at the laugh's
# peak as the page lays it (page_weights.laugh.rough.placed.json), close (13.3 degrees), 8 x 8 cells a px, by wallsum.py's own lay (its source, word
# for word, up to `def read`; bar4s.py's camera and names) for the head's mesh, and the toothpick's mesh is laid the same way with the page's own
# place for it (both sides of its triangles). The file's draws: the head's mesh is ONE primitive of ONE material (clay_head) that holds the skin and
# every part of the mouth (parts told apart by _PART); the toothpick is a second mesh and material (clay_toothpick); the eyeballs a third (clay_eye,
# not laid here: they are not at the mouth). For each px and each file: the cells by what is nearest (the head's part, or the toothpick), the
# triangles nearest, and the lit stills' values there.
#   python3 parts95.py
import sys, json, numpy as np
from PIL import Image
W = "/home/user/workspace/VR-Poker/pipeline/mouth/trials/b5545/wall/wallsum.py"; src = open(W).read().split("def read(P, say):")[0]
A_ = "/dev/shm/mi/vt95/VT95r/vince-head.rough.glb"; B_ = "/dev/shm/mi/v79/VT90Rp/vince-head.rough.glb"
sys.argv = ["wallsum.py", A_, "/dev/shm/mi/vh2/page_weights.laugh.rough.placed.json", "asthestill", "viseme_aa"]; exec(src)
gb = M.load(B_); assert (gb["head"]["T"] == T).all() and (gb["head"]["part"] == part).all()
print("draws of the file: " + "; ".join(f"mesh {m['name']}: {len(m['primitives'])} primitive, material {g['json']['materials'][m['primitives'][0]['material']]['name']}" for m in g["json"]["meshes"]))
NAME = {-1: "nothing of the head", 0: "skin that shows", 1: "skin behind the lips", 2: "upper teeth", 3: "lower teeth", 4: "gums", 5: "tongue", 6: "lining", 7: "hair or brow", 9: "TOOTHPICK"}
S = 8; fov = 13.3; box = (746, 374, 761, 389); Mt = np.array(d["toothpick"]["world"], float).reshape(4, 4).T
def pick(gg):
    P = gg["toothpick"]["P"]; Tt = gg["toothpick"]["T"]; Pw = P @ Mt[:3, :3].T + Mt[:3, 3]; v = Pw - eye; Z = v @ f; t = math.tan(math.radians(fov) / 2); x0, y0, x1, y1 = box
    X = (v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280 * S - x0 * S; Y = (1 - v @ u / Z / t) / 2 * 720 * S - y0 * S; Hb, Wb = (y1 - y0 + 1) * S, (x1 - x0 + 1) * S; zt = np.full((Hb, Wb), 1e9)
    py, px = np.mgrid[0:Hb, 0:Wb]; px = px + 0.5; py = py + 0.5
    for a, b, c in Tt:
        den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])
        if abs(den) < 1e-12: continue
        la = ((Y[b] - Y[c]) * (px - X[c]) + (X[c] - X[b]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
        ins = (la >= 0) & (lb >= 0) & (lc >= 0); z = 1.0 / np.where(ins, la / Z[a] + lb / Z[b] + lc / Z[c], 1.0); ok = ins & (z < zt); zt[ok] = z[ok]
    return zt, (X.min() / S + x0, X.max() / S + x0, Y.min() / S + y0, Y.max() / S + y0)
L = {}
for tag, gg in (("VT95r", g), ("carried", gb)):
    K, tid, zf, zs, zb = lay(M.posed(gg, w), fov, S, box); zt, ext = pick(gg); K = K.astype(int).copy(); tp = zt < zf; K[tp] = 9; tid = tid.copy(); tid[tp] = -9; L[tag] = (K, tid, zf, zs, zt)
    print(f"{tag}: the toothpick's mesh lies on the close still within x {ext[0]:.0f}..{ext[1]:.0f}, y {ext[2]:.0f}..{ext[3]:.0f}; cells of the laid box (x {box[0]}..{box[2]}, y {box[1]}..{box[3]}) on which it is nearest: {int(tp.sum())}")
ST = {t: np.asarray(Image.open(f"/dev/shm/mi/lit/{p}/vince_rough_cam_laugh.png").convert("RGB")).astype(int) for t, p in (("VT95r", "vt95_3020"), ("carried", "vt95_3021"))}; Wl = np.array([0.2126, 0.7152, 0.0722])
dk = (ST["VT95r"] @ Wl) - (ST["carried"] @ Wl); ys, xs = np.nonzero(dk[box[1]:box[3] + 1, box[0]:box[2] + 1] < -2); print("px of the laid box darker on VT95r's still by more than 2 in luma: " + ", ".join(f"(x {x + box[0]}, y {y + box[1]}: {dk[y + box[1], x + box[0]]:.1f})" for y, x in zip(ys, xs)))
for x, y in ((754, 380), (754, 381), (754, 382), (753, 384)):
    print(f"px x {x}, y {y}: the lit stills read VT95r {ST['VT95r'][y, x].tolist()}, carried {ST['carried'][y, x].tolist()} (luma {dk[y, x]:+.1f})")
    for tag in ("VT95r", "carried"):
        K, tid, zf, zs, zt = L[tag]; sl = (slice((y - box[1]) * S, (y - box[1] + 1) * S), slice((x - box[0]) * S, (x - box[0] + 1) * S)); k = K[sl].ravel(); t = tid[sl].ravel()
        print(f"   {tag}: of {S * S} cells, nearest: " + ", ".join(f"{NAME[int(q)]} {int((k == q).sum())}" for q in np.unique(k)) + "; triangles: " + ", ".join(f"{int(q)} ({NAME[int(kind[q])]}, rows {T[q].tolist()}) {int((t == q).sum())}" for q in np.unique(t) if q >= 0))
    ch = (L["VT95r"][0][sl] != L["carried"][0][sl]) | (L["VT95r"][1][sl] != L["carried"][1][sl]); dz = np.abs(L["VT95r"][2][sl] - L["carried"][2][sl]); dz = dz[dz < 1e6]
    print(f"   cells whose nearest part or triangle differs between the two files: {int(ch.sum())} of {S * S}; greatest change of the nearest depth {dz.max() * 1000 if len(dz) else 0:.3f} mm")
A = L["VT95r"]; B = L["carried"]; ch = (A[1] != B[1]) | (np.abs(A[2] - B[2]) > 1e-7); C = ch.reshape(ch.shape[0] // S, S, ch.shape[1] // S, S).sum((1, 3)); ys, xs = np.nonzero(C > 0)
print(f"px of the laid box with any cell whose nearest triangle or depth differs between the two files: {len(xs)}" + (": " + ", ".join(f"(x {x + box[0]}, y {y + box[1]}: {C[y, x]} cells)" for y, x in zip(ys, xs)) if len(xs) else ""))
