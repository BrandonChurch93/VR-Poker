"""seat_counts.py <still> [<still> ...] -- lead's B5912 (5): counts of px in the seat's stills I hold (1280 x 720), no draw, NO BAR,
no look claimed. Every box and level below was written before this tool's first run, from one enlarged look at the four stills.
 luma = 0.2126 R + 0.7152 G + 0.0722 B; q (redness) = 100 (R - G) / (R + G + B). Groups are 8-joined.
 MOUTH box x 600..700 y 350..395: every group of px of luma 180 and more (the stick's lit body, the teeth), its px, its box; the
   nearest distance between the two largest; the OPENING = px with luma under 90 and R over 2.0 G (the mouth's dark red) and px of luma
   under 25, its px and greatest height in a column; SPECKS = px in x 600..690 y 345..395 of luma under 180 that stand 30 levels
   and more over the middle value of the 24 px round them (5 x 5) and that touch no group of luma 180.
 EYES, his right (picture's left) box x 602..636 y 306..326, his left box x 648..684 y 306..326: DISC = px of luma under 45; WHITE = px
   of luma 100 and more with q under 7.0; the opening = the largest group of DISC and WHITE together; printed as a map (D, W, .).
 BROWS, boxes x 594..638 and x 644..692, y 284..306: px of luma under 45: count, and the middle value of their lowest y by column.
"""
import sys, hashlib
import numpy as np
from PIL import Image

def groups(mask):
    lab = np.zeros(mask.shape, int); out = []
    for y, x in zip(*np.nonzero(mask)):
        if lab[y, x]: continue
        k = len(out) + 1; st = [(y, x)]; lab[y, x] = k; px = []
        while st:
            a, b = st.pop(); px.append((a, b))
            for da in (-1, 0, 1):
                for db in (-1, 0, 1):
                    c, d = a + da, b + db
                    if 0 <= c < mask.shape[0] and 0 <= d < mask.shape[1] and mask[c, d] and not lab[c, d]: lab[c, d] = k; st.append((c, d))
        out.append(px)
    return sorted(out, key=len, reverse=True)

def box(px, x0, y0):
    ys = [p[0] + y0 for p in px]; xs = [p[1] + x0 for p in px]
    return "x %d..%d y %d..%d" % (min(xs), max(xs), min(ys), max(ys))

for path in sys.argv[1:]:
    assert "references/approved" not in path
    raw = open(path, "rb").read(); a = np.asarray(Image.open(path).convert("RGB")).astype(float)
    L = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]; q = 100 * (a[..., 0] - a[..., 1]) / np.maximum(a.sum(axis=2), 1)
    print("==", "/".join(path.split("/")[-2:]), "| sha256", hashlib.sha256(raw).hexdigest()[:16])
    x0, x1, y0, y1 = 600, 701, 350, 396
    g = groups(L[y0:y1, x0:x1] >= 180)
    print(" MOUTH: px of luma 180 and more: %d in %d groups:" % (sum(map(len, g)), len(g)), "; ".join("%d px %s" % (len(p), box(p, x0, y0)) for p in g[:6]))
    if len(g) > 1:
        d = min(((p[0] - r[0]) ** 2 + (p[1] - r[1]) ** 2) ** 0.5 for p in g[0] for r in g[1])
        print("   the two largest stand %.1f px apart at their nearest" % d)
    op = ((L < 90) & (a[..., 0] > 2.0 * a[..., 1])) | (L < 25); o = groups(op[y0:y1, x0:x1])
    if o:
        col = {}
        for p in o[0]: col[p[1]] = col.get(p[1], 0) + 1
        print("   OPENING: %d px in %d groups; the largest %d px %s, its greatest height in a column %d px" % (sum(map(len, o)), len(o), len(o[0]), box(o[0], x0, y0), max(col.values())))
    else: print("   OPENING: 0 px")
    sp = []
    for y in range(345, 396):
        for x in range(600, 691):
            if L[y, x] >= 180 or (L[y - 1:y + 2, x - 1:x + 2] >= 180).any(): continue
            ring = np.delete(L[y - 2:y + 3, x - 2:x + 3].ravel(), 12)
            if L[y, x] - np.median(ring) >= 30: sp.append((x, y, int(L[y, x] - np.median(ring))))
    print("   SPECKS: %d px:" % len(sp), " ".join("(%d,%d)+%d" % s for s in sp[:24]))
    for name, ex0, ex1 in (("his right eye", 602, 637), ("his left eye", 648, 685)):
        ey0, ey1 = 306, 327
        D = L[ey0:ey1, ex0:ex1] < 45; W = (L[ey0:ey1, ex0:ex1] >= 100) & (q[ey0:ey1, ex0:ex1] < 7.0); g = groups(D | W)
        if not g: print(" %s: no px of DISC or WHITE" % name); continue
        m = np.zeros(D.shape, bool)
        for p in g[0]: m[p] = True
        nd = int((D & m).sum()); nw = int((W & m).sum()); col = m.sum(axis=0); ys, xs = np.nonzero(m); dy, dx = np.nonzero(D & m)
        print(" %s: the opening %d px (DISC %d, WHITE %d; DISC's share %.3f) %s; greatest height in a column %d px at x %d; %d px wide; other groups %d px" % (name, len(g[0]), nd, nw, nd / len(g[0]), box(g[0], ex0, ey0), col.max(), ex0 + int(col.argmax()), xs.max() - xs.min() + 1, sum(map(len, g[1:]))))
        if nd: print("   DISC's middle x %.1f against the opening's middle x %.1f: %.1f px off; its height in its own tallest column %d px" % (ex0 + dx.mean(), ex0 + (xs.min() + xs.max()) / 2, dx.mean() - (xs.min() + xs.max()) / 2, (D & m).sum(axis=0).max()))
        for r in range(ys.min(), ys.max() + 1): print("   y %d " % (ey0 + r) + "".join("D" if D[r, c] and m[r, c] else "W" if m[r, c] else "." for c in range(m.shape[1])))
    for name, bx0, bx1 in (("his right brow", 594, 639), ("his left brow", 644, 693)):
        B = L[284:307, bx0:bx1] < 45; low = [284 + int(np.nonzero(B[:, c])[0].max()) for c in range(B.shape[1]) if B[:, c].any()]
        print(" %s: %d px of luma under 45 in %d columns; the middle value of their lowest y %s" % (name, int(B.sum()), len(low), ("%.1f" % np.median(low)) if low else "none"))
