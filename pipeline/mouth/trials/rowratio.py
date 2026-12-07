#!/usr/bin/env python3
"""rowratio.py <part mask's still> [name]: B2483 (3), the lower row's seen height over the upper row's: from the part mask's still (maskhead.py: the upper
row 255, 15, 19; the lower row 156, 221, 86), over the columns where both rows show, the px of each row in the column; a strip's height is the median over
those columns. The copy of F2's laughing mouth reads 0.50 by f2rows.py (14 px and 7 px); the copy of F1's 0.25 by the lead's readers (B2434 (4))."""
import sys, numpy as np
from PIL import Image
m = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float); name = sys.argv[2] if len(sys.argv) > 2 else sys.argv[1]
up = np.linalg.norm(m - np.array([255., 15., 19.]), axis=2) < 14; lo = np.linalg.norm(m - np.array([156., 221., 86.]), axis=2) < 14
cu, cl = up.sum(axis=0), lo.sum(axis=0); both = (cu > 0) & (cl > 0)
hu = float(np.median(cu[both])) if both.any() else 0.0; hl = float(np.median(cl[both])) if both.any() else 0.0
print(f"ROWS {name}: upper row {int(up.sum())} px in {int((cu > 0).sum())} columns, lower row {int(lo.sum())} px in {int((cl > 0).sum())} columns; over the {int(both.sum())} columns where both show: upper {hu:.1f} px, lower {hl:.1f} px (tallest lower column {int(cl.max())} px), LOWER OVER UPPER {hl / hu if hu else float('nan'):.2f}")
