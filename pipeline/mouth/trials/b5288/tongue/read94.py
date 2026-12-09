#!/usr/bin/env python3
# read94.py: BARS_u.md's reads (u1) to (u5) and the numbers printed beside: the made film file against e681627e by bytes, then the four stills.
import numpy as np, json, struct, hashlib, os
from PIL import Image
W = np.array([0.2126, 0.7152, 0.0722]); LIT = "/dev/shm/mi/lit"; A_ = "/dev/shm/mi/v79/VT90Rp/vince-head.film.glb"; B_ = "/dev/shm/mi/vt94/made/vince-head.film.glb"
s = open(A_, "rb").read(); t = open(B_, "rb").read(); n = struct.unpack("<I", s[12:16])[0]; j = json.loads(s[20:20 + n]); bin0 = 20 + n + 8
node = [x for x in j["nodes"] if x.get("name") == "head"][0]; pr = j["meshes"][node["mesh"]]["primitives"][0]; a = j["accessors"][pr["attributes"]["COLOR_0"]]; bv = j["bufferViews"][a["bufferView"]]
o = bin0 + bv.get("byteOffset", 0) + a.get("byteOffset", 0); st = bv.get("byteStride", 0) or 4; ok = len(s) == len(t)
if ok:
    d = np.where(np.frombuffer(s, "u1") != np.frombuffer(t, "u1"))[0]; rows = np.unique((d - o) // st) if len(d) else np.array([], int)
    inside = len(d) > 0 and d.min() >= o and d.max() < o + a["count"] * st; tongue = inside and rows.min() >= 24087 and rows.max() <= 24208
    ca = np.frombuffer(s, "u1", a["count"] * 4, o).reshape(-1, 4).astype(float); cb = np.frombuffer(t, "u1", a["count"] * 4, o).reshape(-1, 4).astype(float)
    print(f"(u1) {'MET' if tongue else 'NOT MET'}: the made file sha256 {hashlib.sha256(t).hexdigest()} {len(t)} B against e681627e's {len(s)} B; bytes that differ {len(d)}; all inside COLOR_0: {bool(inside)}; rows changed {len(rows)}" + (f" ({rows.min()}..{rows.max()}), all the tongue's own (24087..24208): {bool(tongue)}; their red over e681627e's: least {(cb[rows, 0] / np.maximum(ca[rows, 0], 1)).min():.3f}, greatest {(cb[rows, 0] / np.maximum(ca[rows, 0], 1)).max():.3f}; the greatest stored red on the tongue {ca[24087:24209, 0].max():.0f} -> {cb[24087:24209, 0].max():.0f}; alpha changed on {int((ca[rows, 3] != cb[rows, 3]).sum())} rows" if len(rows) else ""))
else: print(f"(u1) NOT MET: sizes {len(t)} against {len(s)}")
def sat(F): return (F.max(-1) - F.min(-1)) / np.maximum(F.max(-1), 1)
def still(d, fn): return np.asarray(Image.open(f"{LIT}/{d}/vince_film_cam_{fn}.png").convert("RGB")).astype(float)
for p, pn, fn in (("wide", "the widest speech", "aaWidest"), ("laugh", "the laugh's peak", "laugh")):
    m = np.load(f"{LIT}/shares_cull/{p}.film.fitted.npz"); x0, y0, x1, y1 = [int(v) for v in m["box"]]; sh = m["share"]
    Fm, Ft, Fw = still("vt94_made", fn), still("vt94_twin", fn), still("fitted", fn); M, T = Fm[y0:y1 + 1, x0:x1 + 1], Ft[y0:y1 + 1, x0:x1 + 1]
    op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; tg = op & (sh[:, :, 7:10].argmax(2) + 7 == 8); ut = sh[:, :, 5] >= 32
    print(f"== film | {pn}: the twin against B5266's still of the same file: px of the whole still that differ by more than 1 level: {int((np.abs(Ft - Fw).max(2) > 1).sum())}")
    for nm, X in (("twin", T), ("made", M)):
        c = np.median(X[tg], 0); print(f"   {nm}: the tongue {int(tg.sum())} px; lit middle colour {tuple(int(v) for v in c)}; middle luma {np.median((X @ W)[tg]):.4f}; the number's middle {np.median(sat(X)[tg]):.4f}; px under 0.25: {int((tg & (sat(X) < 0.25)).sum())}; over the upper teeth's middle luma ({np.median((X @ W)[ut]):.1f}): {np.median((X @ W)[tg]) / np.median((X @ W)[ut]):.4f}")
    dm = np.abs(Fm - Ft).max(2); box = np.zeros(dm.shape, bool); box[y0:y1 + 1, x0:x1 + 1] = True; dbox = dm[y0:y1 + 1, x0:x1 + 1]
    u5 = int((~box & (dm > 1)).sum()); print(f"   (u5) {'MET' if u5 == 0 else 'NOT MET'}: px outside the box that differ from the twin's by more than 1 level: {u5}; inside the box outside the tongue: {int((~tg & (dbox > 1)).sum())} (greatest {dbox[~tg].max():.0f})")
    print(f"   the tongue's px that change by more than 1 level: {int((tg & (dbox > 1)).sum())}; by more than 10 levels a channel: {int((tg & (dbox > 10)).sum())}; the greatest {dbox[tg].max():.0f}")
    if p == "wide":
        k = int((tg & (sat(M) < 0.25)).sum()); print(f"   (u2) {'MET' if k <= 13 else 'NOT MET'}: the tongue's px under 0.25: {k} against the limit 13 (the twin {int((tg & (sat(T) < 0.25)).sum())})")
        q = np.median(sat(M)[tg]); print(f"   (u3) {'MET' if q <= 0.55 else 'NOT MET'}: the number's middle {q:.4f} against the ceiling 0.55")
        for y in range(tg.shape[0]):
            if tg[y].any(): print(f"      y {y0 + y}: twin {tuple(int(v) for v in np.median(T[y][tg[y]], 0))} {np.median(sat(T)[y][tg[y]]):.2f}; made {tuple(int(v) for v in np.median(M[y][tg[y]], 0))} {np.median(sat(M)[y][tg[y]]):.2f}; under 0.25: {int((tg[y] & (sat(M)[y] < 0.25)).sum())}")
    else:
        lt, lm = np.median((T @ W)[tg]), np.median((M @ W)[tg]); q = np.median(sat(M)[tg])
        print(f"   (u4) {'MET' if abs(lm - lt) <= 3.0 and q <= 0.55 else 'NOT MET'}: the tongue's middle luma {lm:.4f} against the twin's {lt:.4f} (apart {abs(lm - lt):.4f}, limit 3.0); the number's middle {q:.4f} against the ceiling 0.55 (the twin {np.median(sat(T)[tg]):.4f})")
