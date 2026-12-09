#!/usr/bin/env python3
"""salfinds3.py <label=still.png> ...: the lead's B4553 (3): a print by part of three finds of reader rq3 on Sal's laugh (the faces' sheet m345): which of them
is the mouth's piece. No draw, no mend. Read from a lit still and the parts picture beside it (<still>.parts.png, proofP.mjs --parts; lowrow.py's colours and rule):
every px is one of: skin, upper row, lower row, tongue, gum, lining (the piece = the last five), "itself" (a px the parts picture shows as the lit still does: a mesh
without parts, here the cigar), "mix" (an edge px between two flat colours). The opening = the joined patch of the piece's px that holds the upper row; W = its
width in columns, x counted from its left column.
 (1) the lower teeth: in which shares of W the lower row stands, how tall; and in the copy's band (0.40 W to 0.72 W) under the upper row what stands by part.
 (2) the upper teeth: its pieces by the lit still (runs of columns of upper-row px parted by a column whose upper-row px are darker than 0.6 of the row's median
     Lum, or by a column with none), each run's lower edge (the row of its lowest upper-row px, median over the run) and the step to the next; the columns of break
     and what stands in them by part.
 (3) a dark red wedge in the upper teeth: between the upper row's top and bottom px of each column, the px that are not upper row, by part, and of the upper
     row's own px those that are dark red in the lit still (Lum under 60 and R over 1.4 G); the largest joined patch of either, its box and median colour."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gum': (255, 39, 221), 'lining': (239, 219, 219), 'part 6': (245, 192, 61), 'part 7': (217, 0, 221), 'skin from behind': (90, 221, 221)}
NAMES = list(PAL) + ['mix', 'itself']; MOUTH = [NAMES.index(n) for n in ('upper row', 'lower row', 'tongue', 'gum', 'lining')]
def by(k, m): return ", ".join("%s %d" % (NAMES[i], n) for i, n in sorted(zip(*np.unique(k[m], return_counts=True)), key=lambda t: -t[1])) or "nothing"
for a in sys.argv[1:]:
    lab, p = a.split('=', 1); lit = np.asarray(Image.open(p).convert('RGB')).astype(int); pa = np.asarray(Image.open(p[:-4] + '.parts.png').convert('RGB')).astype(int)
    d = np.stack([np.sqrt(((pa - np.array(c)) ** 2).sum(-1)) for c in PAL.values()], -1); k = d.argmin(-1)
    k = np.where(abs(lit - pa).max(-1) <= 12, len(PAL) + 1, np.where(d.min(-1) > 60, len(PAL), k)); lum = 0.2126 * lit[..., 0] + 0.7152 * lit[..., 1] + 0.0722 * lit[..., 2]
    m = np.isin(k, MOUTH) | (k == len(PAL)); lb, n = ndi.label(m); up = k == 1
    op = lb == max(range(1, n + 1), key=lambda i: (up & (lb == i)).sum()); ys, xs = np.nonzero(op); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); W = x1 - x0 + 1
    U = op & (k == 1); Lo = op & (k == 2); fr = lambda c: (c - x0) / float(W)
    print("%s: the opening %d px, x %d to %d (W = %d), y %d to %d; in its box by part: %s" % (lab, op.sum(), x0, x1, W, y0, y1, by(k, np.s_[y0:y1 + 1, x0:x1 + 1])))
    # (1)
    lc = np.nonzero(Lo.any(0))[0]
    if len(lc):
        runs = np.split(lc, np.nonzero(np.diff(lc) > 1)[0] + 1)
        print("  (1) lower row: %d px in %d columns; runs of columns: %s; tallest column %d px, median %.1f" % (Lo.sum(), len(lc), "; ".join("%.2f W to %.2f W (%d cols, up to %d px high)" % (fr(r[0]), fr(r[-1] + 1), len(r), Lo[:, r].sum(0).max()) for r in runs), Lo.sum(0).max(), np.median(Lo.sum(0)[lc])))
    else: print("  (1) lower row: 0 px in the opening")
    b0, b1 = x0 + int(round(0.40 * W)), x0 + int(round(0.72 * W)); band = np.zeros_like(op); ub = np.zeros_like(op)
    for c in range(b0, b1):
        uy = np.nonzero(U[:, c])[0]; top = (uy.max() + 1) if len(uy) else y0; band[top:y1 + 1, c] = True
    print("      the copy's band 0.40 W to 0.72 W (x %d to %d), from under the upper row down to the opening's lowest row: %d px; lower row %d px in %d of %d columns; by part: %s"
          % (b0, b1 - 1, band.sum(), (band & Lo).sum(), (band & Lo).any(0).sum(), b1 - b0, by(k, band)))
    c0, c1 = x0 + int(round(0.68 * W)), x0 + int(round(0.92 * W)); blk = np.zeros_like(op); blk[y0:y1 + 1, c0:c1] = True
    print("      the reader's block 0.68 W to 0.92 W (x %d to %d), the opening's rows: lower row %d px in %d columns, up to %d px high; by part: %s" % (c0, c1 - 1, (blk & Lo).sum(), (blk & Lo).any(0).sum(), (blk & Lo).sum(0).max(), by(k, blk)))
    # (2)
    uc = np.nonzero(U.any(0))[0]; ux0, ux1 = uc.min(), uc.max(); med = np.median(lum[U]); pieces = []; cur = []
    for c in range(ux0, ux1 + 2):
        col = U[:, c] if c <= ux1 else np.zeros(U.shape[0], bool)
        if col.any() and np.median(lum[:, c][col]) >= 0.6 * med: cur.append(c)
        elif cur: pieces.append(cur); cur = []
    low = [float(np.median([np.nonzero(U[:, c])[0].max() for c in q])) for q in pieces]; top = [float(np.median([np.nonzero(U[:, c])[0].min() for c in q])) for q in pieces]
    big = [(q, l, t) for q, l, t in zip(pieces, low, top) if len(q) >= 3]
    print("  (2) upper row: %d px, x %d to %d (%.2f W to %.2f W), Lum median %.0f; runs of 3 columns or more parted by a dark or empty column: %d (and %d shorter)" % (U.sum(), ux0, ux1, fr(ux0), fr(ux1 + 1), med, len(big), len(pieces) - len(big)))
    for i, (q, l, t) in enumerate(big):
        print("      run %d: x %d to %d (%d cols), top row %.0f, lower edge row %.0f, height %.0f, Lum median %.0f%s" % (i + 1, q[0], q[-1], len(q), t, l, l - t + 1, np.median(lum[:, q[0]:q[-1] + 1][U[:, q[0]:q[-1] + 1]]), "" if i + 1 == len(big) else "; step of the lower edge to the next %+.0f px, columns between %d" % (big[i + 1][1] - l, big[i + 1][0][0] - q[-1] - 1)))
    empty = [c for c in range(ux0, ux1 + 1) if not U[:, c].any()]; dark = [c for c in range(ux0, ux1 + 1) if U[:, c].any() and np.median(lum[:, c][U[:, c]]) < 0.6 * med]
    uy0, uy1 = np.nonzero(U.any(1))[0].min(), np.nonzero(U.any(1))[0].max(); em = np.zeros_like(op)
    for c in empty: em[uy0:uy1 + 1, c] = True
    print("      columns of break (no upper-row px) between its ends: %d%s; columns whose upper-row px are darker than 0.6 of the median: %d" % (len(empty), "" if not empty else " at x %s; what stands in them in the row's rows by part: %s" % (",".join(map(str, empty[:30])), by(k, em)), len(dark)))
    # (3)
    hull = np.zeros_like(op)
    for c in uc: yy = np.nonzero(U[:, c])[0]; hull[yy.min():yy.max() + 1, c] = True
    inside = hull & ~U; dred = U & (lum < 60) & (lit[..., 0] > 1.4 * lit[..., 1]); both = inside | dred
    print("  (3) between the upper row's top and bottom px of each column: %d px not of the upper row, by part: %s; of the upper row's own %d px, dark red in the lit still (Lum under 60, R over 1.4 G): %d" % (inside.sum(), by(k, inside), U.sum(), dred.sum()))
    for name, mk in (("not of the upper row", inside), ("the upper row's own dark red", dred)):
        l2, n2 = ndi.label(mk, structure=np.ones((3, 3)))
        if n2:
            sz = ndi.sum(mk, l2, range(1, n2 + 1)); j = int(np.argmax(sz)) + 1; yy, xx = np.nonzero(l2 == j)
            print("      largest joined patch, %s: %d px, x %d to %d (%.2f W to %.2f W), y %d to %d; by part: %s; lit median R, G, B %s, Lum median %.0f; patches of 6 px or more: %d"
                  % (name, sz.max(), xx.min(), xx.max(), fr(xx.min()), fr(xx.max() + 1), yy.min(), yy.max(), by(k, l2 == j), np.median(lit[l2 == j], 0).astype(int).tolist(), np.median(lum[l2 == j]), (sz >= 6).sum()))
