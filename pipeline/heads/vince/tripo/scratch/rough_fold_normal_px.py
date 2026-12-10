#!/usr/bin/env python3
"""rough_fold_normal_px.py: the px reads of the make "rough fold normal" (bars rough_fold_normal.bars.txt: W5, W6, W7; the lead's B5641 (3):
the 3.0 Lum counts stand beside the make and neither alone decides). Writes nothing.
   python3 -B rough_fold_normal_px.py <placed rough's six stills> <the make's six stills> <rough_fold_swap.px.print.txt (the four points' px)>
Lum is Rec. 709 of 255. A px is in a triangle when its middle is. The fold's own px: px in BOTH placed triangles 4022 [1689, 1776, 1767] and
4023 [1689, 1767, 1870] on that still, and the ring of 1 px round them (the 8 px about each)."""
import hashlib, json, re, sys, numpy as np
from PIL import Image
sp, sm, pxprint = sys.argv[1:4]; OLD = ([1689, 1776, 1767], [1689, 1767, 1870]); NEW = ([1776, 1767, 1870], [1776, 1870, 1689]); N = 3.0
PX = {}
for l in open(pxprint):
    m = re.match(r"\s+(\w+) (\{.*\}) camera", l)
    if m: PX[m.group(1)] = {int(k): v for k, v in json.loads(m.group(2)).items()}
def inside(tr, px, X, Y):
    a, b, c = [np.array(px[i]) for i in tr]; den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
    u = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / den; v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den; return (u >= 0) & (v >= 0) & (u + v <= 1)
def ring(m):
    o = m.copy()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1): o |= np.roll(np.roll(m, dy, 0), dx, 1)
    return o
lum = lambda a: 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
def box(m): ys, xs = np.nonzero(m); return "x %d..%d y %d..%d" % (xs.min(), xs.max(), ys.min(), ys.max()) if len(xs) else "none"
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
for nm in ("close_rest", "close_laugh", "close_speak_t14", "seat_rest", "seat_laugh", "seat_speak_t14"):
    fa, fb = "%s/vince_rough_%s.png" % (sp, nm), "%s/vince_rough_%s.png" % (sm, nm); A = np.asarray(Image.open(fa).convert("RGB")).astype(float); B = np.asarray(Image.open(fb).convert("RGB")).astype(float)
    assert A.shape == B.shape == (720, 1280, 3); df = np.abs(A - B).max(2); dl = lum(B) - lum(A); Y, X = np.mgrid[0:720, 0:1280]; X = X + 0.5; Y = Y + 0.5; px = PX[nm]
    nA, nB, oA, oB = inside(NEW[0], px, X, Y), inside(NEW[1], px, X, Y), inside(OLD[0], px, X, Y), inside(OLD[1], px, X, Y); four = nA | nB | oA | oB; fold = ring(oA & oB); rest = ~fold
    print("%s   placed sha256 %s | made %s" % (nm, sha(fa), sha(fb)))
    print("   px that differ %d (%s), greatest %d levels; in the four triangles' px %d; beside them %d (above the line 1689 - 1776 - 1767 and elsewhere)" % ((df > 0).sum(), box(df > 0), df.max(), ((df > 0) & four).sum(), ((df > 0) & ~four).sum()))
    if nm.startswith("close"):
        print("   the fold's own px with their ring, a row of their own, no bar: %d px (%d in both placed triangles); they differ at %d; made less placed there: greatest paler %+.1f, greatest darker %+.1f" % (fold.sum(), (oA & oB).sum(), ((df > 0) & fold).sum(), dl[fold].max() if fold.any() else 0, dl[fold].min() if fold.any() else 0))
        p = (dl > N) & rest; k = (dl < -N) & rest
        print("   W5, the count beside the make: px paler than the placed's by more than %.1f Lum, the fold's own set apart: %d (%s); the greatest %+.1f; of them in the two made triangles %d, beside them %d" % (N, p.sum(), box(p), dl[rest].max(), (p & (nA | nB)).sum(), (p & ~(nA | nB)).sum()))
        print("   W6, the count beside the make: px darker than the placed's by more than %.1f Lum, the fold's own set apart: %d (%s); the greatest %+.1f; of them in the two made triangles %d, beside them %d" % (N, k.sum(), box(k), dl[rest].min(), (k & (nA | nB)).sum(), (k & ~(nA | nB)).sum()))
        for tag, m in (("made %s" % NEW[0], nA & rest), ("made %s" % NEW[1], nB & rest), ("beside the four triangles", (df > 0) & ~four & rest)):
            print("      %s: %d px; they differ at %d; mean Lum made less placed %+.1f; paler by over 3 at %d, over 8 at %d; darker by over 3 at %d, over 8 at %d" % (tag, m.sum(), ((df > 0) & m).sum(), dl[m].mean() if m.any() else 0, ((dl > 3) & m).sum(), ((dl > 8) & m).sum(), ((dl < -3) & m).sum(), ((dl < -8) & m).sum()))
    else:
        xs = [int(np.floor(v[0])) for v in px.values()]; ys = [int(np.floor(v[1])) for v in px.values()]; bx = np.zeros(df.shape, bool); bx[min(ys) - 2:max(ys) + 3, min(xs) - 2:max(xs) + 3] = True
        print("   W7: the box x %d..%d y %d..%d; outside it: %d px differ, %d by more than 8 levels, greatest %d (bar: none by more than 8); inside it, no bar: %d differ, %d by more than 8, greatest %d; Lum made less placed over the still: greatest paler %+.1f, greatest darker %+.1f" % (min(xs) - 2, max(xs) + 2, min(ys) - 2, max(ys) + 2, ((df > 0) & ~bx).sum(), ((df > 8) & ~bx).sum(), df[~bx].max(), ((df > 0) & bx).sum(), ((df > 8) & bx).sum(), df[bx].max(), dl.max(), dl.min()))
