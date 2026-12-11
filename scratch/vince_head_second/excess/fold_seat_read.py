"""fold_seat_read.py -- Vince's head, ROUGH, line 9 of my NOT MET table (row A: one side of the band over 90 degrees at the laugh, 167.0 between
triangles 4022 and 4023 of the placed rough): A READ BY KEPT STILLS AND KEPT PRINTS ALONE. No make, no draw, no build, no head file opened or
written; it rules nothing, HAS NO BAR and offers none (every mark here is read before any bar); nothing placed, named or laid.
Usage: fold_seat_read.py <placed rough's six stills> <the make "rough fold point"'s six stills> <rough_fold_swap.px.print.txt>
       (under ulimit -v 3000000, python3 -B). The stills: vince_rough_<close|seat>_<rest|laugh|speak_t14>.png, 1280 x 720.
WHAT IS HELD: the placed rough's six stills and the six of the unplaced make "rough fold point" (closed on its own bar A9 (c), 10 against 6);
the four points' px on each still, as rough_fold_swap.px.print.txt prints them (the page's own mesh and camera, STATED by that print).
THE WORDS ARE rough_fold_normal_px.py's, unchanged: Lum is Rec. 709 of 255; a px is in a triangle when its middle is; the placed triangles are
4022 [1689, 1776, 1767] and 4023 [1689, 1767, 1870]; the made ones [1776, 1767, 1870] and [1776, 1870, 1689]; the four = the px in any of them.
PART 1, THE PLACED STILL ALONE (what line 9 holds from each view; a count, no bar): px in 4022, in 4023, in BOTH (the fold lying over itself),
   in the four; 1776's height over the side 1689 - 1767 in px (under the side = the triangle 4022 turned over); and Lum of three sets in the
   placed still: the px in both, the px of the four that are not in both, and the surround (px outside the four whose middle lies within 3.0 px
   of the four's sides): how many, least, mean, greatest.
PART 2, WHERE THE PX LIE THAT DIFFER BETWEEN THE PLACED STILL AND THE MAKE'S (the make's print left this UNKNOWN: "WHY the 10 lie beside the
   triangles is UNKNOWN"): for every px that differs and lies BESIDE the four: the distance of its middle to the nearest side of the four, in
   px; counted within 0.5, within 0.71 (half a px's diagonal), within 1.0, within 1.5 and further; the same for the px darker by more than
   3.0 Lum beside the four (A9 (c)'s set at the close rest); each of those px is printed with its place, its distance and its Lum in both.
   A px whose middle lies within 0.71 px of a side has a part of its own square on the other side of that side. Whether the page's draw
   blends the two sides in such a px is NOT read here (UNKNOWN by this tool); the distances are the measure, the reason is not ruled.
No line is cut. No word is said on how a still reads to the eye."""
import hashlib, json, re, sys, resource
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
sp, sm, pxprint = sys.argv[1:4]; OLD = ([1689, 1776, 1767], [1689, 1767, 1870]); NEW = ([1776, 1767, 1870], [1776, 1870, 1689]); N = 3.0
PX = {}
for l in open(pxprint):
    m = re.match(r"\s+(\w+) (\{.*\}) camera", l)
    if m: PX[m.group(1)] = {int(k): v for k, v in json.loads(m.group(2)).items()}
def inside(tr, px, X, Y):
    a, b, c = [np.array(px[i]) for i in tr]; den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
    u = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / den; v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den; return (u >= 0) & (v >= 0) & (u + v <= 1)
def seg(px, i, j, X, Y):
    a = np.array(px[i], float); b = np.array(px[j], float); d = b - a; t = np.clip(((X - a[0]) * d[0] + (Y - a[1]) * d[1]) / (d @ d), 0, 1); return np.hypot(X - (a[0] + t * d[0]), Y - (a[1] + t * d[1]))
lum = lambda a: 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
box = lambda m: (lambda ys, xs: "x %d..%d y %d..%d" % (xs.min(), xs.max(), ys.min(), ys.max()) if len(xs) else "none")(*np.nonzero(m))
st = lambda v: "%d px, Lum least %.1f, mean %.1f, greatest %.1f" % (len(v), v.min(), v.mean(), v.max()) if len(v) else "0 px"
def within(d): return "%d px: within 0.5 px of a side %d, within 0.71 %d, within 1.0 %d, within 1.5 %d, further %d; the greatest distance %s" % (len(d), (d <= 0.5).sum(), (d <= 0.71).sum(), (d <= 1.0).sum(), (d <= 1.5).sum(), (d > 1.5).sum(), ("%.2f" % d.max()) if len(d) else "none")
print("fold_seat_read.py: placed stills %s | the make's stills %s | the four points' px from %s" % (sp, sm, pxprint)); SIDE = []
for nm in ("close_rest", "close_laugh", "close_speak_t14", "seat_rest", "seat_laugh", "seat_speak_t14"):
    fa, fb = "%s/vince_rough_%s.png" % (sp, nm), "%s/vince_rough_%s.png" % (sm, nm); A = np.asarray(Image.open(fa).convert("RGB")).astype(float); B = np.asarray(Image.open(fb).convert("RGB")).astype(float)
    assert A.shape == B.shape == (720, 1280, 3); df = np.abs(A - B).max(2); LA = lum(A); LB = lum(B); dl = LB - LA; Y, X = np.mgrid[0:720, 0:1280]; X = X + 0.5; Y = Y + 0.5; px = PX[nm]
    oA, oB, nA, nB = inside(OLD[0], px, X, Y), inside(OLD[1], px, X, Y), inside(NEW[0], px, X, Y), inside(NEW[1], px, X, Y); four = oA | oB | nA | nB; both = oA & oB
    sides = sorted({tuple(sorted((t[i], t[(i + 1) % 3]))) for t in OLD + NEW for i in range(3)}); D = np.min([seg(px, i, j, X, Y) for i, j in sides], 0)
    a, b, c = [np.array(px[i], float) for i in (1767, 1689, 1776)]; e = b - a; h = ((c[0] - a[0]) * e[1] - (c[1] - a[1]) * e[0]) / np.hypot(*e)   # 1776 above the side 1767 -> 1689 (to the picture's top) is positive
    sur = ~four & (D <= 3.0)
    print("%s   placed sha256 %s | made %s" % (nm, sha(fa), sha(fb)))
    print("   PART 1, the placed still: the four points' px %s; 1776 stands %.2f px %s the side 1689 - 1767 (the side is %.2f px long)" % (json.dumps({k: px[k] for k in sorted(px)}), abs(h), "over" if h > 0 else "UNDER", np.hypot(*e)))
    print("      px in 4022: %d; in 4023: %d; in BOTH: %d (%s); in the four: %d (%s)" % (oA.sum(), oB.sum(), both.sum(), box(both), four.sum(), box(four)))
    print("      the px in both: %s | the four's px not in both: %s | the surround: %s" % (st(LA[both]), st(LA[four & ~both]), st(LA[sur])))
    if both.sum(): print("      the px in both, each: %s" % "; ".join("x %d y %d Lum %.1f" % (x, y, LA[y, x]) for y, x in zip(*np.nonzero(both))))
    dif = df > 0; bes = dif & ~four; dk = (dl < -N) & ~four; pl = (dl > N) & ~four
    print("   PART 2, placed against the make: px that differ %d (%s), greatest %d levels; in the four %d; beside the four %d" % (dif.sum(), box(dif), df.max(), (dif & four).sum(), bes.sum()))
    print("      beside the four, that differ at all: %s" % within(D[bes]))
    print("      beside the four, darker in the make by more than %.1f Lum: %s" % (N, within(D[dk])))
    for y, x in zip(*np.nonzero(dk)): print("         x %d y %d: %.2f px from the nearest side; Lum placed %.1f, made %.1f (%+.1f)" % (x, y, D[y, x], LA[y, x], LB[y, x], dl[y, x]))
    print("      beside the four, paler in the make by more than %.1f Lum: %s" % (N, within(D[pl])))
    for y, x in zip(*np.nonzero(pl)): print("         x %d y %d: %.2f px from the nearest side; Lum placed %.1f, made %.1f (%+.1f)" % (x, y, D[y, x], LA[y, x], LB[y, x], dl[y, x]))
    SIDE.append((nm, h, int(oA.sum()), int(oB.sum()), int(both.sum()), int(four.sum()), LA[both].mean() if both.sum() else float("nan"), LA[four & ~both].mean() if (four & ~both).sum() else float("nan"), LA[sur].mean(), int(dif.sum()), int(bes.sum()), int((D[bes] <= 0.71).sum()), int((D[bes] <= 1.0).sum()), D[bes].max() if bes.sum() else float("nan"), int(dk.sum()), int((D[dk] <= 0.71).sum()), int((D[dk] <= 1.0).sum())))
print("===== SIDE BY SIDE (no bar): the still | 1776 over (+) or under (-) the side 1689 - 1767, px | px in 4022, 4023, both, the four | mean Lum in the placed still: both, the four's rest, the surround | px that differ placed against the make; beside the four; of them within 0.71 px of a side, within 1.0; the greatest distance | beside and darker by over 3.0 Lum; within 0.71; within 1.0")
for r in SIDE: print("   %-16s | %+.2f | %d, %d, %d, %d | %.1f, %.1f, %.1f | %d; %d; %d, %d; %.2f | %d; %d; %d" % r)
print("ended; peak memory %d MB" % (resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
