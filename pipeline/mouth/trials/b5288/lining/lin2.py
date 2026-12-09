#!/usr/bin/env python3
# lin2.py: the list's item "the lining's outer side in front of the skin under the lower lip at the laugh", rows first, the second read (reads only:
# no build, no draw, no fit, no bar). b5266's band.py read the lining against the PLACED file's nearest surface. This read is on the carried film file
# ALONE (e681627e), from seat 1 (70 degrees, 1280 x 720), 8 x 8 sub-px a px, in the box x 575..705, y 330..420 (wider than the masks' boxes, so that no pose's mouth is cut): the nearest skin (part 0) and the
# nearest lining (part 5) at each sub-px, each with the side of its triangle the eye sees (the sign of its area on the screen). Where the lining is
# nearer the eye than the file's own skin: how many sub-px, seen from which side, how far in front along the eye's line, and which rows.
# The page draws clay_head one-sided (doubleSided absent in the file), so a triangle seen from its back is not drawn by the page.
import sys, json, math, numpy as np
sys.path.insert(0, "/dev/shm/mi/vh2")
import mouth_read as M, os
TIER = os.environ.get("TIER", "film")   # TIER=rough reads the rough fitted file (ad91a0d7) with the rough page weights
S = 8; BX0, BY0, BX1, BY1 = 575, 330, 705, 420; W = (BX1 - BX0) * S; H = (BY1 - BY0) * S
g = M.load(f"/dev/shm/mi/v79/VT90Rp/vince-head.{TIER}.glb"); h = g["head"]; T = h["T"]; part = h["part"]; R = h["P"] * 1000
eye = np.array([0, 1.25, 0.898]); aim = np.array([-0.859, 1.23, 0.0]); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(70) / 2)
def raster(X, Y, Z, tris):
    depth = np.full((H, W), np.inf); tid = np.full((H, W), -1, np.int64)
    for i, (a, b, c) in enumerate(tris):
        xa, xb, xc = X[a], X[b], X[c]; ya, yb, yc = Y[a], Y[b], Y[c]; x0 = max(0, int(math.floor(min(xa, xb, xc)))); x1 = min(W - 1, int(math.ceil(max(xa, xb, xc)))); y0 = max(0, int(math.floor(min(ya, yb, yc)))); y1 = min(H - 1, int(math.ceil(max(ya, yb, yc))))
        if x1 < x0 or y1 < y0: continue
        den = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc)
        if abs(den) < 1e-12: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5); l1 = ((yb - yc) * (gx - xc) + (xc - xb) * (gy - yc)) / den; l2 = ((yc - ya) * (gx - xc) + (xa - xc) * (gy - yc)) / den; l3 = 1 - l1 - l2
        m = (l1 >= 0) & (l2 >= 0) & (l3 >= 0); z = 1 / (l1 / Z[a] + l2 / Z[b] + l3 / Z[c]); sub = depth[y0:y1 + 1, x0:x1 + 1]; st = tid[y0:y1 + 1, x0:x1 + 1]; m &= z < sub; sub[m] = z[m]; st[m] = i
    return depth, tid
def read(name, w, world):
    P = M.posed(g, w); Mw = np.array(world, float).reshape(4, 4).T; Pw = P @ Mw[:3, :3].T + Mw[:3, 3]; v = Pw - eye; Z = v @ f
    X = ((v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280 - BX0) * S; Y = ((1 - v @ u / Z / t) / 2 * 720 - BY0) * S
    out = {}
    for k, nm in ((0, "skin"), (5, "lining")):
        tr = T[(part[T] == k).all(1)]; tr = tr[((X[tr] > -50) & (X[tr] < W + 50) & (Y[tr] > -50) & (Y[tr] < H + 50)).any(1)]; d_, ti = raster(X, Y, Z, tr)
        a, b, c = tr[:, 0], tr[:, 1], tr[:, 2]; sg = np.sign((X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a])); out[nm] = (d_, ti, tr, sg)
    ds, ts, trs, sgs = out["skin"]; dl, tl, trl, sgl = out["lining"]; both = np.isfinite(ds) & np.isfinite(dl); front = both & (dl < ds); skin_sign = np.sign(np.median(sgs[ts[np.isfinite(ds)]])); fs = sgs[ts[front]] == skin_sign
    back = sgl[tl[front]] != skin_sign; gap = (ds[front] - dl[front]) * 1000
    print(f"== {name}: sub-px in the box with skin {int(np.isfinite(ds).sum())} ({np.isfinite(ds).sum() / 64:.1f} px), with lining {int(np.isfinite(dl).sum())} ({np.isfinite(dl).sum() / 64:.1f} px), with both {int(both.sum())}; the lining nearer the eye than the file's own skin: {int(front.sum())} sub-px ({front.sum() / 64:.1f} px in area)")
    if not front.any(): return
    if len(sys.argv) > 1:   # the picture's mask: per sub-px the mm the lining stands before skin seen from its front, 0 elsewhere
        mm = np.zeros((H, W), np.float32); mm[front] = np.where((sgl[tl[front]] != skin_sign) & fs, gap, 0); np.save(f"{sys.argv[1]}/lin2.{'laugh' if 'laugh' in name else 'wide' if 'widest' in name else 'rest'}.npy", mm)
    ys, xs = np.nonzero(front); print(f"   they lie at x {BX0 + xs.min() // S}..{BX0 + xs.max() // S}, y {BY0 + ys.min() // S}..{BY0 + ys.max() // S}; the lining there seen from its back {int(back.sum())} ({back.mean():.3f}), from its front {int((~back).sum())}; the skin behind it seen from its front {int(fs.sum())} ({fs.mean():.3f}), from its back {int((~fs).sum())}")
    for nm_, m in (("the lining seen from its back, before skin seen from its front (through the skin, not drawn by the page)", back & fs), ("the lining seen from its front, before skin seen from its front (through the skin and drawn)", ~back & fs), ("the lining before skin seen from its back (the opening: the skin's inner fold behind it)", ~fs)):
        if m.any():
            gg = gap[m]; rows_ = np.unique(trl[tl[front][m]]); yy = ys[m]; xx = xs[m]
            if len(sys.argv) > 1 and "laugh" in name and "not drawn" in nm_: np.save(f"{sys.argv[1]}/lin2.laugh.rows.npy", rows_)
            print(f"   {nm_}: {int(m.sum())} sub-px ({m.sum() / 64:.1f} px); in front by least {gg.min():.2f}, middle {float(np.median(gg)):.2f}, greatest {gg.max():.2f} mm; over 1 mm: {(gg > 1).sum() / 64:.1f} px, over 3 mm: {(gg > 3).sum() / 64:.1f} px; x {BX0 + xx.min() // S}..{BX0 + xx.max() // S}, y {BY0 + yy.min() // S}..{BY0 + yy.max() // S}; the lining's rows there: {len(rows_)} ({rows_.min()}..{rows_.max()}), rest y {R[rows_, 1].min():+.1f}..{R[rows_, 1].max():+.1f}, z {R[rows_, 2].min():+.1f}..{R[rows_, 2].max():+.1f}")
            srow = np.unique(trs[ts[front][m]]); print(f"      the skin's rows behind it: {len(srow)} ({srow.min()}..{srow.max()}), rest x {R[srow, 0].min():+.1f}..{R[srow, 0].max():+.1f}, y {R[srow, 1].min():+.1f}..{R[srow, 1].max():+.1f}, z {R[srow, 2].min():+.1f}..{R[srow, 2].max():+.1f}")
d = json.load(open(f"/dev/shm/mi/vh2/page_weights.laugh.{TIER}.placed.json")); d0 = json.load(open(f"/dev/shm/mi/vh2/page_weights.rest.{TIER}.placed.json"))
read("the laugh's peak (the page's weights and placing)", dict(d["shapes"]), d["world"])
read("rest (the page's weights and placing at rest)", dict(d0["shapes"]), d0["world"])
read("the widest speech (viseme_aa 1, jawOpen 0.749; placed as at rest)", {"viseme_aa": 1.0, "jawOpen": 0.749}, d0["world"])
