#!/usr/bin/env python3
"""finds12.py (BARS_f12.md beside this file, pushed before the first run): three rules for three of the earlier readers' finds, on the scratch trials
VT96f (film) and VT95r (rough), close (13.3 degrees), by bar4s.py's own lay (its head run as it stands) and, for (P3), B5577's lit stills of both
trees. No fit, no draw, no file changed. Kinds of the lay: 3 lower teeth, 5 tongue, 6 lining; 16 cells a px."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
LIT = "/dev/shm/mi/lit"; VH = "/dev/shm/mi/vh2"; box = (300, 330, 980, 719); S = 4; E8 = np.ones((3, 3))
SRC = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = SRC[:SRC.index('print(f"==== {label}')]
FILES = {"film": "/dev/shm/mi/vt96/made/vince-head.film.glb", "rough": "/dev/shm/mi/vt95/VT95r/vince-head.rough.glb"}
def lay(tier, pose):
    ns = {}; sys.argv = ["bar4s.py", "x", FILES[tier], f"{VH}/page_weights.{'laugh' if pose == 'laugh' else 'rest'}.{tier}.placed.json", f"{LIT}/shares_cull/{pose}.{tier}.fitted.npz"] + (["asthestill"] if pose == "laugh" else [])
    exec(HEAD, ns); K = ns["draw"](13.3, S, box)[0]
    return np.stack([(K == k).reshape(K.shape[0] // S, S, K.shape[1] // S, S).sum((1, 3)) for k in range(8)], 2)
def luma(folder, tier, pose):
    F = np.asarray(Image.open(f"{LIT}/{folder}/vince_{tier}_cam_{'laugh' if pose == 'laugh' else 'aaWidest'}.png").convert("RGB")).astype(float)[box[1]:box[3] + 1, box[0]:box[2] + 1]
    return F @ np.array([0.2126, 0.7152, 0.0722])
def where(m): ys, xs = np.where(m); return f"x {xs.min() + box[0]}..{xs.max() + box[0]}, y {ys.min() + box[1]}..{ys.max() + box[1]}"
def p3(sh, L):
    lin = sh[:, :, 6] == 16; mark = np.zeros(lin.shape, bool); nj = 0; H, Wd = lin.shape; best = 0.0
    for y, x in zip(*np.where(lin)):
        a, b, c, d = max(y - 20, 0), min(y + 21, H), max(x - 20, 0), min(x + 21, Wd); m = lin[a:b, c:d]
        if m.sum() < 100: nj += 1; continue
        ref = np.median(L[a:b, c:d][m]); best = max(best, L[y, x] / max(ref, 1e-9)); mark[y, x] = L[y, x] >= 1.5 * ref and L[y, x] - ref >= 6
    lab, n = ndi.label(mark, structure=E8); sz = np.bincount(lab.ravel())[1:] if n else np.array([0]); g = int(sz.max()) if n else 0
    s = f"all-lining px {int(lin.sum())} (middle luminance {np.median(L[lin]) if lin.any() else float('nan'):.1f}), not judged {nj}; pale px {int(mark.sum())} in {n} groups; the greatest group {g} px"
    if n: s += f" at {where(lab == 1 + int(sz.argmax()))}"
    return g, s + f"; the greatest px over its surround {best:.2f} times"
def p6(sh, L):
    low = sh[:, :, 3] >= 1; lab, n = ndi.label(low, structure=E8)
    if n == 0: return 0, "no px of the lower teeth in the box"
    sz = np.bincount(lab.ravel())[1:]; main = 1 + int(sz.argmax()); oth = low & (lab != main); s = f"px with a cell of the lower teeth {int(low.sum())} in {n} groups; the row {int(sz.max())} px; px in other groups {int(oth.sum())} ({sh[:, :, 3][oth].sum() / 16:.1f} px in area)"
    for k in [q for q in np.argsort(-sz) + 1 if q != main][:6]:
        m = lab == k; s += f"; [{int(m.sum())} px, {sh[:, :, 3][m].sum() / 16:.2f} in area, {where(m)}, luminance {L[m].min():.0f}..{L[m].max():.0f}]"
    return int(oth.sum()), s
def p7(sh, L):
    tg = sh[:, :, 5] >= 8; ln = sh[:, :, 6] >= 8; mark = np.zeros(tg.shape, bool)
    for y in range(tg.shape[0]):
        x = 1
        while x < tg.shape[1] - 1:
            if ln[y, x] and tg[y, x - 1]:
                e = x
                while e + 1 < tg.shape[1] and ln[y, e + 1]: e += 1
                if e - x + 1 <= 3 and e + 1 < tg.shape[1] and tg[y, e + 1]: mark[y, x:e + 1] = True
                x = e + 1
            else: x += 1
    lab, n = ndi.label(mark, structure=E8); s = f"px tongue by half or more {int(tg.sum())}; px in runs of 1 to 3 lining px between two tongue px {int(mark.sum())} in {n} groups"
    for k in range(1, min(n, 6) + 1): m = lab == k; s += f"; [{int(m.sum())} px, {where(m)}, luminance {L[m].min():.0f}..{L[m].max():.0f}]"
    return int(mark.sum()), s
print("finds12.py: three rules on the scratch trials VT96f (film) and VT95r (rough), close 13.3 degrees, still px x 300..980, y 330..719 (BARS_f12.md)")
res = {}
for pose, nm in (("wide", "THE WIDEST SPEECH (the bars)"), ("laugh", "THE LAUGH'S PEAK (beside, no bar)")):
    print(f"==== {nm}")
    for tier, t in (("film", "f"), ("rough", "r")):
        sh = lay(tier, pose); LB = luma(f"lmB_{t}13", tier, pose); LA = luma(f"lmA_{t}13", tier, pose)
        print(f"-- {tier}: px by half or more: lower teeth {int((sh[:, :, 3] >= 8).sum())}, tongue {int((sh[:, :, 5] >= 8).sum())}, lining {int((sh[:, :, 6] >= 8).sum())}")
        for tree, L in (("the base tree b581e6db", LB), ("the light's tree 2b6474c1", LA)):
            g, s = p3(sh, L); res[(pose, "P3", tier, tree)] = g; print(f"(P3) {tier}, {tree}: {s}" + (f": {'MET' if g < 30 else 'NOT MET'} (under 30)" if pose == "wide" else ""))
        g, s = p6(sh, LB); res[(pose, "P6", tier)] = g; print(f"(P6) {tier}, by the lay (luminance on the base tree): {s}" + (f": {'MET' if g == 0 else 'NOT MET'} (0)" if pose == "wide" else ""))
        g, s = p7(sh, LB); res[(pose, "P7", tier)] = g; print(f"(P7) {tier}, by the lay (luminance on the base tree): {s}" + (f": {'MET' if g == 0 else 'NOT MET'} (0)" if pose == "wide" else ""))
