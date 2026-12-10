#!/usr/bin/env python3
"""r6depth.py (b5758/WORDS_r6.md, pushed before this tool): the carried rough ad91a0d7 at the widest speech close (13.3 degrees): for the cells of the lower
teeth apart from the row, how far behind them along the eye's ray the gums and the skin behind the lips lie, and which gums' rows those are.
b5711/p6depth.py with the file, the pose's two files (rough for film) and the two boxes changed, nothing else. No draw, no build, no bar; no file changed."""
import sys, os, math, numpy as np
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__)); P2 = f"{HERE}/../b5700"; src = open(f"{P2}/pale2.py").read().replace('os.path.dirname(os.path.abspath(__file__))', repr(P2)); exec(src[:src.index("STILLS = (")])
V101 = "/dev/shm/mi/vt95/ctl/vince-head.rough.glb"; import hashlib; assert hashlib.sha256(open(V101, "rb").read()).hexdigest().startswith("ad91a0d7"), "not the carried rough"; S = 4; CE = np.array([((i + 0.5) / S, (j + 0.5) / S) for j in range(S) for i in range(S)]); E8 = np.ones((3, 3), bool)
def pose(p):
    n = {}; sys.argv = ["bar4s.py", "x", V101, f"{VH}/page_weights.{'laugh' if p == 'laugh' else 'rest'}.rough.placed.json", f"{LIT}/shares_cull/{p}.rough.fitted.npz"] + (["asthestill"] if p == "laugh" else []); exec(HEAD, n); return n
print("r6depth.py (b5758/WORDS_r6.md): the carried rough ad91a0d7, close 13.3 degrees; 16 cells a px; no bar")
for p in ("wide", "laugh"):
    n = pose(p); T, kind, Z, v, r, u = n["T"], n["kind"], n["Z"], n["v"], n["r"], n["u"]; t = math.tan(math.radians(13.3 / 2)); X = (v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280; Y = (1 - v @ u / Z / t) / 2 * 720; TA, KA = T, kind
    x0, y0, x1, y1 = 300, 330, 980, 719; W, H = x1 - x0 + 1, y1 - y0 + 1; tid, zf = lay(X, Y, x0, y0, W, H, CE); K = np.where(tid >= 0, KA[np.where(tid >= 0, tid, 0)], -1); low = (K == 3).any(0); lab, ng = ndi.label(low, structure=E8); sz = np.bincount(lab.ravel())[1:]
    main = 1 + int(sz.argmax()) if ng else 0; stray = low & (lab != main); print(f"==== {p}: px with a cell of the lower teeth {int(low.sum())} in {ng} groups; the row {int(sz.max()) if ng else 0} px; px apart from the row {int(stray.sum())}")
    if p == "laugh" or not stray.any(): continue
    res = {}
    for q, nm in ((4, "gums"), (2, "skin behind the lips")):
        T = TA[KA == q]; ids = np.where(KA == q)[0]; tq, zq = lay(X, Y, x0, y0, W, H, CE); res[q] = (np.where(tq >= 0, ids[np.where(tq >= 0, tq, 0)], -1), zq); T = TA
    for bx, nm in (((718, 540, 741, 556), "patch 1's box x 718..741, y 540..556"), ((568, 539, 585, 558), "patch 2's box x 568..585, y 539..558")):
        sl = (slice(None), slice(bx[1] - y0, bx[3] - y0 + 1), slice(bx[0] - x0, bx[2] - x0 + 1)); cm = (K[sl] == 3) & stray[sl[1:]][None]; print(f"   {nm}: px apart from the row {int(stray[sl[1:]].sum())}; their cells of the lower teeth {int(cm.sum())} ({cm.sum() / 16:.1f} px in area); the teeth's triangles there {sorted(set(int(q) for q in tid[sl][cm]))}")
        for q, nm2 in ((4, "gums"), (2, "skin behind the lips")):
            tq, zq = res[q]; has = cm & (tq[sl] >= 0); gap = (zq[sl] - zf[sl])[has] * 1000
            if not has.any(): print(f"      {nm2}: behind none of those cells"); continue
            tr = np.unique(tq[sl][has]); rows = np.unique(TA[tr]); seen = np.unique(tid[K == q]); seenrows = np.unique(TA[seen]); print(f"      {nm2}: behind {int(has.sum())} of the {int(cm.sum())} cells; how far behind along the ray: least {gap.min():.2f}, middle {np.median(gap):.2f}, greatest {gap.max():.2f} mm; cells within 0.5 mm {int((gap <= 0.5).sum())}, within 1 mm {int((gap <= 1).sum())}, within 2 mm {int((gap <= 2).sum())}; its triangles there {len(tr)}, their rows {len(rows)}: {rows.tolist()[:40]}; of those rows, rows of a {nm2} triangle seen in the still's box {int(np.isin(rows, seenrows).sum())}")
print("r6depth.py: done")
