#!/usr/bin/env python3
"""slatrow.py copy | <name> <tree and light> <plain still> <part mask's still>: B3214 (5)(a)'s row, red first: "three or four narrow grey slats with black
slots" at the upper row's picture-left end. Along the row's middle line (in each column the middle of the row's px: the mask's red 255, 15, 19 for ours, at 13.3
degrees in the box x 420-800, y 400-620; for the copy F2 the crop's px with Lum over 90 and saturation under 0.35 in y 40-100, x 60-230), over the left third
of the row's columns, the Lum (mean of 3 px up and down) is read and a 3-column median taken. Printed: the line's median Lum, its darkest, the share of the
third's row px under Lum 90, and the SLOTS: the dips of the line that stand 40 Lum or more under the highest point on both sides of them. GREEN when the
slots are no more than the copy's and the share under Lum 90 is no more than the copy's + 10 points; RED otherwise (the widths are this builder's own)."""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import median_filter
def read(A, m):
    L = A @ np.array([.299, .587, .114]); cols = np.where(m.sum(0) >= 4)[0]; third = cols[:max(len(cols) // 3, 3)]
    line = np.array([L[int(np.median(np.where(m[:, x])[0])) - 1:int(np.median(np.where(m[:, x])[0])) + 2, x].mean() for x in third]); line = median_filter(line, 3, mode='nearest')
    slots, i = 0, 1
    while i < len(line) - 1:
        if line[i] <= line[i - 1] and line[i] <= line[i + 1] and line[:i].max() - line[i] >= 40 and line[i:].max() - line[i] >= 40:
            slots += 1; j = i
            while j < len(line) - 1 and line[j] - line[i] < 40: j += 1
            i = j
        i += 1
    mm = m.copy(); mm[:, :third[0]] = False; mm[:, third[-1] + 1:] = False
    return len(third), float(np.median(line)), float(line.min()), 100 * float((L[mm] < 90).mean()), slots, int(mm.sum())
C = np.array(Image.open('/tmp/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 648))).astype(float); LC = C @ np.array([.299, .587, .114]); sat = (C.max(2) - C.min(2)) / np.maximum(C.max(2), 1)
mc = (LC > 90) & (sat < 0.35); mc[:40] = False; mc[100:] = False; mc[:, :60] = False; mc[:, 230:] = False; c = read(C, mc)
print(f"SLATROW copy F2: left third {c[0]} columns, {c[5]} px; line's median Lum {c[1]:.0f}, darkest {c[2]:.0f}; under Lum 90 {c[3]:.0f} %; slots {c[4]}")
if sys.argv[1] != 'copy':
    name, tree = sys.argv[1:3]; A, M = [np.array(Image.open(f).convert('RGB')).astype(float) for f in sys.argv[3:5]]
    m = np.linalg.norm(M - np.array([255, 15, 19.]), axis=2) < 14; m[:400] = False; m[620:] = False; m[:, :420] = False; m[:, 800:] = False; r = read(A, m); ok = r[4] <= c[4] and r[3] <= c[3] + 10
    print(f"SLATROW {name}, read under {tree}: left third {r[0]} columns, {r[5]} px; line's median Lum {r[1]:.0f}, darkest {r[2]:.0f}; under Lum 90 {r[3]:.0f} % (copy {c[3]:.0f} %, + 10); slots {r[4]} (copy {c[4]}): {'GREEN' if ok else 'RED'}")
    sys.exit(0 if ok else 1)
