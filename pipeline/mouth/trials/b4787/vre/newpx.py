#!/usr/bin/env python3
"""newpx.py <label> <lit a> <parts a> <lit b> <parts b> [<picture out> x0 x1 y0 y1]: the px that are the skin's paint in a's parts still and the hollow's or
the tongue's in b's: their lit colour before and after; and the opening's lowest line by column in the two parts stills. No draw."""
import sys, numpy as np
from PIL import Image
L = lambda f: np.array(Image.open(f).convert('RGB')).astype(int)
lab = sys.argv[1]; A, MA, B, MB = (L(f) for f in sys.argv[2:6])
near = lambda m, c: np.abs(m - np.array(c)).max(axis=2) < 14
k = near(MB, (239, 219, 219)) & near(MA, (208, 191, 191)); t = near(MB, (242, 219, 102)) & near(MA, (208, 191, 191))
print(f"{lab}: the {int(k.sum())} px that are the skin's in the base's parts still and the hollow's in the other: lit median before {[int(v) for v in np.median(A[k], 0)]}, after {[int(v) for v in np.median(B[k], 0)]}; after: red over 70 in {int((B[k][:, 0] > 70).sum())}, Lum (0.2126 R + 0.7152 G + 0.0722 B) median {np.median(B[k] @ np.array([.2126, .7152, .0722])):.1f}; the {int(t.sum())} tongue px: lit median after {[int(v) for v in np.median(B[t], 0)] if t.any() else []}")
def low(M):
    mo = near(M, (239, 219, 219)) | near(M, (242, 219, 102)) | near(M, (156, 221, 86)) | near(M, (255, 15, 19)); H = M.shape[0]
    return np.where(mo.any(axis=0), H - 1 - np.argmax(mo[::-1], axis=0), -1)
ya, yb = low(MA), low(MB); both = (ya >= 0) & (yb >= 0); dd = (yb - ya)[both]; xs = np.nonzero(both)[0]
print(f"   the lowest px of the mouth's paints by column: columns where it moves {int((dd != 0).sum())}" + (f" (x {xs[dd != 0].min()}..{xs[dd != 0].max()}), down at most {int(dd.max())} px, up at most {int(-dd.min())} px" if (dd != 0).any() else '') + f"; columns holding a mouth's paint {int((ya >= 0).sum())} and {int((yb >= 0).sum())}")
if len(sys.argv) > 6:
    x0, x1, y0, y1 = map(int, sys.argv[7:11]); sl = (slice(y0, y1), slice(x0, x1))
    im = np.vstack([A[sl], np.full((6, x1 - x0, 3), 255), B[sl]]).astype(np.uint8); Image.fromarray(im).resize((im.shape[1] * 3, im.shape[0] * 3), Image.NEAREST).save(sys.argv[6])
