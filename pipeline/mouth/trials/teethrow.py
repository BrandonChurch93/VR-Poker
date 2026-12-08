#!/usr/bin/env python3
"""teethrow.py <name> <tree and light> <plain still> <part mask's still>: B3205 (4)'s first row, red first: Vince's teeth at the laugh's peak (the mask's upper row
255, 15, 19 and lower row 156, 221, 86; 13.3 degrees) against the copy F2's upper teeth as this builder reads them (crop 1650, 480, 1940, 648; px with Lum over
120 and saturation under 0.30 in y 40 to 100, x 60 to 230: 1,677 px, median 185, 164, 150, Lum 168). GREEN when the upper row's median Lum is within 10 of 168;
RED otherwise. The width 10 is this builder's own (STATED). The readers' own counts of the copy's upper teeth: 155.5 to 163 (means)."""
import sys, numpy as np
from PIL import Image
name, tree = sys.argv[1:3]; A, M = [np.array(Image.open(f).convert('RGB')).astype(float) for f in sys.argv[3:5]]; L = A @ np.array([.299, .587, .114]); out = []
for nm, c in (('upper', [255, 15, 19]), ('lower', [156, 221, 86])):
    m = np.linalg.norm(M - np.array(c, float), axis=2) < 14; m[:400] = False; m[620:] = False; m[:, :420] = False; m[:, 800:] = False
    out.append((nm, int(m.sum()), np.median(A[m], 0), float(np.median(L[m])), float(L[m].mean())))
ok = abs(out[0][3] - 168) <= 10
print(f"TEETHROW {name}, read under {tree}: " + "; ".join(f"{nm} row {n} px, median {', '.join(str(int(v)) for v in md)}, Lum {l:.0f}, mean Lum {mn:.0f}" for nm, n, md, l, mn in out) + f" (copy's upper 185, 164, 150, Lum 168, within 10): {'GREEN' if ok else 'RED'}")
sys.exit(0 if ok else 1)
