#!/usr/bin/env python3
"""finds12s.py (BARS_f12s.md beside this file, pushed before the first run): BARS_f12.md's three kinds of mark from seat 1 at 70 degrees, by bar4s.py's
own lay there (8 x 8 cells a px; its head run as it stands) and B5577's seat stills of both trees. No fit, no draw, no file changed."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
LIT = "/dev/shm/mi/lit"; VH = "/dev/shm/mi/vh2"; S = 8; E8 = np.ones((3, 3))
SRC = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = SRC[:SRC.index('print(f"==== {label}')]
FILES = {"film": "/dev/shm/mi/vt96/made/vince-head.film.glb", "rough": "/dev/shm/mi/vt95/VT95r/vince-head.rough.glb"}
def px(m): return m.reshape(m.shape[0] // S, S, m.shape[1] // S, S).sum((1, 3))
def lay(tier, pose):
    npz = f"{LIT}/shares_cull/{pose}.{tier}.fitted.npz"; box = [int(q) for q in np.load(npz)["box"]]; ns = {}
    sys.argv = ["bar4s.py", "x", FILES[tier], f"{VH}/page_weights.{'laugh' if pose == 'laugh' else 'rest'}.{tier}.placed.json", npz] + (["asthestill"] if pose == "laugh" else [])
    exec(HEAD, ns); return ns["draw"](70, S, box)[0], box
def luma(folder, tier, pose, box):
    F = np.asarray(Image.open(f"{LIT}/{folder}/vince_{tier}_cam_{'laugh' if pose == 'laugh' else 'aaWidest'}.png").convert("RGB")).astype(float)[box[1]:box[3] + 1, box[0]:box[2] + 1]
    return F @ np.array([0.2126, 0.7152, 0.0722])
def where(m, box): ys, xs = np.where(m); return f"x {xs.min() + box[0]}..{xs.max() + box[0]}, y {ys.min() + box[1]}..{ys.max() + box[1]}"
def p3s(K, L, box):
    lin = px(K == 6) == S * S; mark = np.zeros(lin.shape, bool); nj = 0; H, Wd = lin.shape; best = 0.0
    for y, x in zip(*np.where(lin)):
        a, b, c, d = max(y - 3, 0), min(y + 4, H), max(x - 3, 0), min(x + 4, Wd); m = lin[a:b, c:d]
        if m.sum() < 5: nj += 1; continue
        ref = np.median(L[a:b, c:d][m]); best = max(best, L[y, x] / max(ref, 1e-9)); mark[y, x] = L[y, x] >= 1.5 * ref and L[y, x] - ref >= 6
    s = f"all-lining px {int(lin.sum())} (middle luminance {np.median(L[lin]) if lin.any() else float('nan'):.1f}), not judged {nj}; pale px {int(mark.sum())}" + (f" at {where(mark, box)}" if mark.any() else "") + f"; the greatest px over its surround {best:.2f} times"
    return int(mark.sum()), s
def cells(mark, box, L):
    c = px(mark); s = f"{mark.sum() / (S * S):.2f} px in area on {int((c > 0).sum())} px of the still, {int((c >= S * S // 2).sum())} of them by half or more; the greatest share in one px {c.max() / (S * S):.2f}"
    if (c > 0).any(): s += f"; at {where(c > 0, box)}, luminance of those px {L[c > 0].min():.0f}..{L[c > 0].max():.0f}"
    return int((c >= S * S // 2).sum()), s
def p6s(K, L, box):
    low = K == 3; lab, n = ndi.label(low, structure=E8)
    if n == 0: return 0, "no cell of the lower teeth in the box"
    sz = np.bincount(lab.ravel())[1:]; main = 1 + int(sz.argmax()); g, s = cells(low & (lab != main), box, L)
    return g, f"lower teeth {low.sum() / (S * S):.1f} px in area in {n} groups of cells; apart from the row: " + s
def p7s(K, L, box):
    tg = K == 5; ln = K == 6; mark = np.zeros(K.shape, bool)
    for y in range(K.shape[0]):
        x = 1
        while x < K.shape[1] - 1:
            if ln[y, x] and tg[y, x - 1]:
                e = x
                while e + 1 < K.shape[1] and ln[y, e + 1]: e += 1
                if e - x + 1 <= 4 and e + 1 < K.shape[1] and tg[y, e + 1]: mark[y, x:e + 1] = True
                x = e + 1
            else: x += 1
    g, s = cells(mark, box, L); return g, f"tongue {tg.sum() / (S * S):.1f} px in area; lining cells in runs of 1 to 4 between two tongue cells: " + s
print("finds12s.py: BARS_f12s.md's three rules from seat 1 at 70 degrees, the scratch trials VT96f (film) and VT95r (rough)")
for pose, nm in (("wide", "THE WIDEST SPEECH (the bars)"), ("laugh", "THE LAUGH'S PEAK (beside, no bar)")):
    print(f"==== {nm}")
    for tier, t in (("film", "f"), ("rough", "r")):
        K, box = lay(tier, pose); LB = luma(f"lmB_{t}70", tier, pose, box); LA = luma(f"lmA_{t}70", tier, pose, box); bar = pose == "wide"
        print(f"-- {tier}: the box x {box[0]}..{box[2]}, y {box[1]}..{box[3]}; px in area: lower teeth {(K == 3).sum() / 64:.1f}, tongue {(K == 5).sum() / 64:.1f}, lining {(K == 6).sum() / 64:.1f}")
        for tree, L in (("the base tree b581e6db", LB), ("the light's tree 2b6474c1", LA)):
            g, s = p3s(K, L, box); print(f"(P3s) {tier}, {tree}: {s}" + (f": {'MET' if g == 0 else 'NOT MET'} (0 pale px)" if bar else ""))
        g, s = p6s(K, LB, box); print(f"(P6s) {tier}, by the lay (luminance on the base tree): {s}" + (f": {'MET' if g == 0 else 'NOT MET'} (no px by half)" if bar else ""))
        g, s = p7s(K, LB, box); print(f"(P7s) {tier}, by the lay (luminance on the base tree): {s}" + (f": {'MET' if g == 0 else 'NOT MET'} (no px by half)" if bar else ""))
