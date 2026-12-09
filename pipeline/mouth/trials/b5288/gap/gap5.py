#!/usr/bin/env python3
# gap5.py: B5445 (2), ONE read on stills in hand, no build and no draw: between the two tooth rows on the lower row's middle column at the laugh's peak,
# the luma and the tongue's share of the opening there, on three pictures: the copy of F2's laughing mouth (a cut of the copy held in /dev/shm), the
# film tongue trial's close still (VT94f, the made file 30fd4eeb, sheet 13's row 2 B) and its twin's (the carried file e681627e, row 2 A).
# The rows are found as in gap4.py (tooth-like px: G/R at least 0.76, luma at least 80, saturation under S; S 0.32 on the copy, 0.26 on the film
# stills, said there). The opening on a column = the px under that column's lowest upper-row px and over its highest lower-row px.
# The tongue's rule is NOT mine: it is reader m2's on sheet m466 for the laugh rows (Lum 50 to 125 and R over G 1.55 to 2.60), taken as he wrote it,
# before this script saw a px. Given for the one column and for the middle fifth of the lower row's columns.
import math, numpy as np
from PIL import Image
from scipy import ndimage as ndi
def read(name, im, S):
    A = np.asarray(im.convert("RGB")).astype(float); r, g, b = A[..., 0], A[..., 1], A[..., 2]; L = 0.2126 * r + 0.7152 * g + 0.0722 * b
    mx = A.max(2); mn = A.min(2); sat = (mx - mn) / np.maximum(mx, 1); T = (g / np.maximum(r, 1) >= 0.76) & (sat < S) & (L >= 80)
    lab, n = ndi.label(T); sz = np.array(ndi.sum(T, lab, range(1, n + 1)))
    for k in set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]):
        if k: sz[k - 1] = 0
    up = 1 + int(np.argmax(sz)); U = lab == up; uy, ux = np.where(U); umid = float(np.median(uy)); best = None
    for k in range(1, n + 1):
        if k == up or sz[k - 1] == 0: continue
        yy, xx = np.where(lab == k)
        if yy.min() > umid and (best is None or sz[k - 1] > sz[best - 1]): best = k
    Lw = lab == best; ly, lx = np.where(Lw); xm = int(np.median(lx)); tong = (L >= 50) & (L <= 125) & (r / np.maximum(g, 1) >= 1.55) & (r / np.maximum(g, 1) <= 2.60)
    def col(x):
        y0 = np.where(U[:, x])[0].max() + 1 if U[:, x].any() else uy.max() + 1; y1 = np.where(Lw[:, x])[0].min() if Lw[:, x].any() else ly.min(); return y0, y1
    y0, y1 = col(xm); l = L[y0:y1, xm]; t = tong[y0:y1, xm]; c = A[y0:y1, xm]
    print(f"{name}; S {S}: upper row x {ux.min()}..{ux.max()}, lower row x {lx.min()}..{lx.max()}; the lower row's middle column x {xm}: the opening there y {y0}..{y1 - 1} ({y1 - y0} px, {(y1 - y0) / (ux.max() - ux.min() + 1):.3f} of the upper row's width)")
    print(f"   luma {l.min():.1f}..{l.max():.1f}, middle {float(np.median(l)):.1f}, mean {l.mean():.1f}; under 35: {int((l < 35).sum())} ({(l < 35).mean():.3f}), under 70: {int((l < 70).sum())} ({(l < 70).mean():.3f}); the tongue by m2's rule: {int(t.sum())} px, share {t.mean():.3f}" + (f", their middle colour ({', '.join(str(int(v)) for v in np.median(c[t], 0))}), their middle luma {float(np.median(l[t])):.1f}" if t.any() else "") + f"; the px not tongue by the rule: under luma 50: {int((~t & (l < 50)).sum())}, over 125: {int((~t & (l > 125)).sum())}, others: {int((~t & (l >= 50) & (l <= 125)).sum())}")
    xs = sorted(set(lx)); k = len(xs); band = [x for x in xs if lx.min() + 0.4 * (lx.max() - lx.min()) <= x <= lx.min() + 0.6 * (lx.max() - lx.min())]; ll = []; tt = []
    for x in band:
        a_, b_ = col(x); ll.extend(L[a_:b_, x].tolist()); tt.extend(tong[a_:b_, x].tolist())
    ll = np.array(ll); tt = np.array(tt, bool); print(f"   the middle fifth of the lower row's columns (x {band[0]}..{band[-1]}, {len(ll)} px of opening): luma middle {float(np.median(ll)):.1f}, mean {ll.mean():.1f}; under 35: {(ll < 35).mean():.3f}, under 70: {(ll < 70).mean():.3f}; the tongue's share by m2's rule {tt.mean():.3f}")
    print("   the column, top to bottom (luma, T = tongue by the rule): " + " ".join(f"{int(v)}{'T' if q else ''}" for v, q in zip(l[:: max(1, len(l) // 24)], t[:: max(1, len(l) // 24)])))
read("the copy of F2's laughing mouth (its own px; the cut 1720,536..1885,602)", Image.open("/dev/shm/mi/apcopy/F2.png").crop((1720, 536, 1885, 602)), 0.32)
Z = math.tan(math.radians(35)) / math.tan(math.radians(6.65)); x0, x1 = (int(640 + (v - 640) * Z) for v in (604, 662)); y0, y1 = (int(360 + (v - 360) * Z) for v in (358, 386))
for nm, d in (("the film tongue trial VT94f (the made file 30fd4eeb), close still at the laugh", "vt94c_made"), ("its twin (the carried file e681627e), close still at the laugh", "vt94c_twin")):
    read(f"{nm} (13.3 degrees; the cut x {x0}..{x1}, y {y0}..{y1})", Image.open(f"/dev/shm/mi/lit/{d}/vince_film_cam_laugh.png").crop((x0, y0, x1, y1)), 0.26)
