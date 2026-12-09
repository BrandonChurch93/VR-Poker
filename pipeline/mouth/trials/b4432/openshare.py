#!/usr/bin/env python3
"""openshare.py <label=still.png | label=picture.png@x0,y0,x1,y1> ...: the share of the mouth's opening under Lum 40 (the lead's B4432: "the share of the opening under
Lum 40 printed with no light and drawn, both tiers, beside the copy's own read"). No draw. Lum = 0.2126 R + 0.7152 G + 0.0722 B of the picture's own 0..255 values.
Two reads, both printed where they can be made:
 (1) BY PARTS (a still with <still>.parts.png beside it, proofP.mjs --parts): the opening = the joined patch of px whose part is one of the mouth's (or a mix at
     an edge) that holds the upper row (vopen.py's rule and colours); its px, the share under Lum 40 of all of them, the same with the teeth left out, the lining's own px and its share under Lum 40.
 (2) BY THE PX RULE, the same on a still and on a copy of the approved sheet (a /tmp copy, a cut named by its box; never the file under references/approved):
     tooth = S under --sat (0.34 if not given, salfinds.py's) and Lum over 90 (S = (max - min) / max); the mouth = the largest joined patch of (Lum under 40 or tooth); the opening = in every column
     of that patch all px from its top px to its lowest; printed: the opening's px, its width W, px over W squared, the share under Lum 40 of all its px and with the
     tooth px left out. What stands before the opening inside those columns (Sal's cigar, a lip's rim) is counted in as it is; the rule knows no part.
A still is cut for (2) to the by-parts opening's box widened by a fifth of its width, so both reads are of the same place."""
import sys, os, numpy as np
SAT = float(sys.argv[sys.argv.index('--sat') + 1]) if '--sat' in sys.argv else 0.34
from PIL import Image
from scipy import ndimage as ndi
for a in sys.argv[1:]:
    if '/references/approved/' in os.path.realpath(a.split('=', 1)[-1].split('@')[0]) + '/': sys.exit('STOPPED: a file under references/approved is named; copy it to /tmp and name the copy')
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gum': (255, 39, 221), 'lining': (239, 219, 219), 'part 6': (245, 192, 61), 'part 7': (217, 0, 221), 'skin from behind': (90, 221, 221)}
NAMES = list(PAL); MOUTH = [NAMES.index(n) for n in ('upper row', 'lower row', 'tongue', 'gum', 'lining')]; W3 = np.array([0.2126, 0.7152, 0.0722])
def rule(A, name):
    L = A @ W3; mx = A.max(2); S = np.where(mx > 0, (mx - A.min(2)) / np.maximum(mx, 1), 0); tooth = (S < SAT) & (L > 90); m = (L < 40) | tooth
    lb, n = ndi.label(m)
    if not n: print("   (2) %s: no patch" % name); return
    g = lb == (np.bincount(lb.ravel())[1:].argmax() + 1); cols = np.nonzero(g.any(0))[0]; op = np.zeros_like(g)
    for x in cols: ys = np.nonzero(g[:, x])[0]; op[ys.min():ys.max() + 1, x] = True
    W = cols.max() - cols.min() + 1; d = op & (L < 40); t = op & tooth
    print("   (2) by the px rule: opening %d px, W %d px, %.3f of W squared; under Lum 40: %d px, %.3f of the opening, %.3f with the %d tooth px left out; the rest (not dark, not tooth) %d px, median R, G, B %s" % (op.sum(), W, op.sum() / W ** 2, d.sum(), d.sum() / op.sum(), d.sum() / max((op & ~tooth).sum(), 1), t.sum(), (op & ~d & ~tooth).sum(), np.round(np.median(A[op & ~d & ~tooth], 0)).astype(int).tolist() if (op & ~d & ~tooth).any() else None))
for a in [a for a in sys.argv[1:] if '=' in a]:
    lab, src = a.split('=', 1)
    if '@' in src:
        f, box = src.split('@'); A = np.asarray(Image.open(f).convert('RGB').crop(tuple(int(v) for v in box.split(',')))).astype(float); print("%s: a cut %s of %s, %d x %d px" % (lab, box, os.path.basename(f), A.shape[1], A.shape[0])); rule(A, lab); continue
    A = np.asarray(Image.open(src).convert('RGB')).astype(float); M = np.asarray(Image.open(src.replace('.png', '.parts.png')).convert('RGB')).astype(float); L = A @ W3
    d = np.stack([np.linalg.norm(M - np.array(c, float), axis=2) for c in PAL.values()], 0); pid = d.argmin(0); pid[d.min(0) > 60] = -2; pid[np.abs(A - M).max(2) <= 12] = -1   # -2 a mix at an edge, -1 not the head (vopen.py's two lines)
    mouth = np.isin(pid, MOUTH) | (pid == -2); lb, n = ndi.label(mouth); op = lb == max(range(1, n + 1), key=lambda i: ((pid == 1) & (lb == i)).sum()); xs = np.nonzero(op.any(0))[0]; ys = np.nonzero(op.any(1))[0]; W = xs.max() - xs.min() + 1
    teeth = op & ((pid == 1) | (pid == 2)); li = op & (pid == 5); dk = op & (L < 40)
    print("%s: %s, %d x %d px" % (lab, os.path.basename(src), A.shape[1], A.shape[0]))
    print("   (1) by parts: opening %d px, W %d px, %.3f of W squared, box x %d-%d, y %d-%d; under Lum 40: %d px, %.3f of the opening, %.3f with the %d teeth px left out; the lining %d px, Lum median %.1f, under Lum 40 %d (%.3f of it), under Lum 10 %d" % (op.sum(), W, op.sum() / W ** 2, xs.min(), xs.max(), ys.min(), ys.max(), dk.sum(), dk.sum() / op.sum(), (dk & ~teeth).sum() / max((op & ~teeth).sum(), 1), teeth.sum(), li.sum(), np.median(L[li]) if li.any() else -1, (li & (L < 40)).sum(), (li & (L < 40)).sum() / max(li.sum(), 1), (li & (L < 10)).sum()))
    m = W // 5; rule(A[max(ys.min() - m, 0):ys.max() + m, max(xs.min() - m, 0):xs.max() + m], lab)
