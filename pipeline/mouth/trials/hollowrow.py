#!/usr/bin/env python3
"""hollowrow.py <name and tier> <tree and light> <plain still> <part mask's still>: B3183 (4)'s row, red first: the film's inside of Vince's laughing mouth (the opening less
the two rows, by the mask; box x 420-800, y 400-620 at 13.3 degrees) against the copy F2's own inside (f2open.py: median Lum 28, 65 % under Lum 40). The row is
GREEN when the inside's median Lum is within 8 of 28 AND the share under Lum 40 is within 10 points of 65 %; RED otherwise. The bar's two widths are this
builder's own (STATED), not the lead's. The row says which tree's light the still was drawn under, as B3183 (4) asks."""
import sys, numpy as np
from PIL import Image
name, tree = sys.argv[1:3]; A, M = [np.array(Image.open(f).convert('RGB')).astype(float) for f in sys.argv[3:5]]; L = A @ np.array([.299, .587, .114])
def near(c): return np.linalg.norm(M - np.array(c, float), axis=2) < 14
def core(a):
    q = a.copy(); q[1:] &= a[:-1]; q[:-1] &= a[1:]; q[:, 1:] &= a[:, :-1]; q[:, :-1] &= a[:, 1:]; return q
ins = core(near([242, 219, 102])) | core(near([246, 31, 228]) | near([255, 0, 255])) | core(near([239, 219, 219])); B = np.zeros(L.shape, bool); B[400:620, 420:800] = True; ins &= B
lum, sh = float(np.median(L[ins])), 100 * float((L[ins] < 40).mean()); ok = abs(lum - 28) <= 8 and abs(sh - 65) <= 10
print(f"HOLLOWROW {name}, read under {tree}: inside {int(ins.sum())} px, median Lum {lum:.0f} (copy 28, within 8), under Lum 40 {sh:.0f} % (copy 65 %, within 10): {'GREEN' if ok else 'RED'}")
sys.exit(0 if ok else 1)
