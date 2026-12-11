"""fold_offset_read.py -- Vince's head, ROUGH, line 9 of my NOT MET table: A SECOND READ BY KEPT STILLS AND KEPT PRINTS ALONE, after
fold_seat_read.print.txt. No make, no draw, no build, no head file opened; it rules nothing, HAS NO BAR and offers none; it rewords no bar:
A9 (c) of the unplaced make "rough fold point" stays NOT MET as it was read with the tool and the px of its own bars.
Usage: fold_offset_read.py <placed rough's six stills> <a make's six stills> <rough_fold_swap.px.print.txt>   (ulimit -v 3000000, python3 -B)
WHY: fold_seat_read.print.txt reads every px that differs beside the four triangles within 0.38 px of a side, on all six stills. Read in the
tree's own files before this tool was written: the rough tier draws ONE sample a px (config/showcase.json, tiers.rough.samples 1), the sampler
puts that one sample at the px's middle (src/core/sampler.ts: "const px = n === 1 ? 0 : ..."; the same for py) and the page's context is made
with antialias false (src/capture/api.ts). So a px whose middle lies outside a triangle is not drawn from it. THE QUESTION: do the four
points' px as rough_fold_swap.px.print.txt prints them (two decimals, STATED by that print as the page's own mesh and camera) stand where the
stills have them?
THE RULE, WRITTEN BEFORE ANY NUMBER IS READ: all four points are moved together by (dx, dy), each from -1.00 to +1.00 px in steps of 0.05
(41 x 41 = 1,681 moves; +dx to the picture's right, +dy down). For each move and each still: the px that differ between the placed still and
the make's and lie BESIDE the four triangles (rough_fold_normal_px.py's words: a px is in a triangle when its middle is). Printed for each
still: that count with no move; the least count over all moves; how many moves reach the least, the box of those moves, and the one of them
nearest to no move; at that move the px in the four and the px that differ in the four. Then FOR ALL SIX STILLS TOGETHER: the moves at which
the count is the least on every still at once (if any), and the one move at which the sum over the six stills is least, with its six counts.
For the close rest also A9 (c)'s set (beside the four and darker in the make by more than 3.0 Lum) with no move and at those moves.
WHAT IT CAN SAY: by how much, if at all, the printed px stand off the stills' own. WHAT IT CANNOT: why (not read). No line is cut.
SIZED (B5935 (1)), THE SECOND FORM: the first form (scratch 97615c6b) tested all 921,600 px of a still for each of 1,681 moves and 4 triangles; I had
not sized it; it was stopped by me after 94 s (5:52:20 to 5:53:54 PM) with nothing printed. This form tests only the px of a window 3 px round the
four points' box (a move is at most 1 px, so no px outside the window can come into the four); the px that differ outside the window are beside
the four at every move and are counted so. The rule of moves and what is printed are unchanged."""
import json, re, sys, resource
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
sp, sm, pxprint = sys.argv[1:4]; TRI = ([1689, 1776, 1767], [1689, 1767, 1870], [1776, 1767, 1870], [1776, 1870, 1689]); N = 3.0
PX = {}
for l in open(pxprint):
    m = re.match(r"\s+(\w+) (\{.*\}) camera", l)
    if m: PX[m.group(1)] = {int(k): v for k, v in json.loads(m.group(2)).items()}
def inside(tr, px, X, Y):
    a, b, c = [np.array(px[i]) for i in tr]; den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
    u = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / den; v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den; return (u >= 0) & (v >= 0) & (u + v <= 1)
lum = lambda a: 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
STEPS = [round(-1.0 + 0.05 * i, 2) for i in range(41)]; NAMES = ("close_rest", "close_laugh", "close_speak_t14", "seat_rest", "seat_laugh", "seat_speak_t14"); ALL = {}
print("fold_offset_read.py: placed stills %s | the make's stills %s | the four points' px from %s | moves %d x %d, %.2f to %+.2f by 0.05" % (sp, sm, pxprint, len(STEPS), len(STEPS), STEPS[0], STEPS[-1]))
for nm in NAMES:
    A = np.asarray(Image.open("%s/vince_rough_%s.png" % (sp, nm)).convert("RGB")).astype(float); B = np.asarray(Image.open("%s/vince_rough_%s.png" % (sm, nm)).convert("RGB")).astype(float)
    assert A.shape == B.shape == (720, 1280, 3); dif = np.abs(A - B).max(2) > 0; dk = (lum(B) - lum(A)) < -N; px = PX[nm]; xs_ = [v[0] for v in px.values()]; ys_ = [v[1] for v in px.values()]
    wx0, wx1, wy0, wy1 = int(np.floor(min(xs_))) - 3, int(np.ceil(max(xs_))) + 3, int(np.floor(min(ys_))) - 3, int(np.ceil(max(ys_))) + 3; difT, dkT = int(dif.sum()), int(dk.sum())
    Y, X = np.mgrid[wy0:wy1 + 1, wx0:wx1 + 1]; X = X + 0.5; Y = Y + 0.5; dif = dif[wy0:wy1 + 1, wx0:wx1 + 1]; dk = dk[wy0:wy1 + 1, wx0:wx1 + 1]; outD, outK = difT - int(dif.sum()), dkT - int(dk.sum())
    def four(dx, dy):
        q = {k: [v[0] + dx, v[1] + dy] for k, v in px.items()}; f = np.zeros(X.shape, bool)
        for t in TRI: f |= inside(t, q, X, Y)
        return f
    C = np.zeros((41, 41), int); K = np.zeros((41, 41), int)
    for iy, dy in enumerate(STEPS):
        for ix, dx in enumerate(STEPS):
            f = four(dx, dy); C[iy, ix] = (dif & ~f).sum() + outD; K[iy, ix] = (dk & ~f).sum() + outK
    ALL[nm] = (C, K); least = C.min(); ys, xs = np.nonzero(C == least); d2 = np.array([STEPS[x] ** 2 + STEPS[y] ** 2 for y, x in zip(ys, xs)]); j = int(d2.argmin()); bx, by = STEPS[xs[j]], STEPS[ys[j]]; f0 = four(0, 0); fb = four(bx, by)
    print("%s: the window x %d..%d y %d..%d, px that differ outside it %d | px that differ %d | beside the four with no move: %d (in the four %d px, of them differ %d) | the least over the moves: %d, reached at %d of 1,681 moves, dx %+.2f..%+.2f, dy %+.2f..%+.2f; the nearest of them to no move: dx %+.2f, dy %+.2f (in the four %d px, of them differ %d)" % (nm, wx0, wx1, wy0, wy1, outD, difT, C[20, 20], f0.sum(), (dif & f0).sum(), least, len(ys), min(STEPS[x] for x in xs), max(STEPS[x] for x in xs), min(STEPS[y] for y in ys), max(STEPS[y] for y in ys), bx, by, fb.sum(), (dif & fb).sum()))
    if nm == "close_rest": print("   close_rest, A9 (c)'s set (beside the four and darker in the make by more than %.1f Lum): with no move %d; at dx %+.2f, dy %+.2f: %d; the least over the moves %d" % (N, K[20, 20], bx, by, K[ys[j], xs[j]], K.min()))
assert STEPS[20] == 0.0
allmin = np.all([ALL[nm][0] == ALL[nm][0].min() for nm in NAMES], 0); ys, xs = np.nonzero(allmin)
print("ALL SIX STILLS TOGETHER: moves at which the count beside the four is the least on every still at once: %d%s" % (len(ys), "" if not len(ys) else " (dx %+.2f..%+.2f, dy %+.2f..%+.2f): %s" % (min(STEPS[x] for x in xs), max(STEPS[x] for x in xs), min(STEPS[y] for y in ys), max(STEPS[y] for y in ys), "; ".join("dx %+.2f dy %+.2f" % (STEPS[x], STEPS[y]) for y, x in zip(ys, xs)))))
S = np.sum([ALL[nm][0] for nm in NAMES], 0); ys, xs = np.nonzero(S == S.min()); d2 = np.array([STEPS[x] ** 2 + STEPS[y] ** 2 for y, x in zip(ys, xs)]); j = int(d2.argmin()); y, x = ys[j], xs[j]
print("the sum over the six stills of the px beside the four: with no move %d (%s); the least %d, at %d moves, the nearest to no move dx %+.2f, dy %+.2f, where the six read %s; A9 (c)'s set at the close rest there: %d" % (S[20, 20], ", ".join(str(ALL[nm][0][20, 20]) for nm in NAMES), S.min(), len(ys), STEPS[x], STEPS[y], ", ".join(str(ALL[nm][0][y, x]) for nm in NAMES), ALL["close_rest"][1][y, x]))
print("the sum over the six stills along dy with dx +0.00: %s" % "; ".join("%+.2f: %d" % (STEPS[i], S[i, 20]) for i in range(41)))
print("the sum over the six stills along dx with dy +0.00: %s" % "; ".join("%+.2f: %d" % (STEPS[i], S[20, i]) for i in range(41)))
print("ended; peak memory %d MB" % (resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
