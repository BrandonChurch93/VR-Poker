#!/usr/bin/env python3
"""vedge.py <plain still> <part mask's still> [name]: B2483 (1), whether the tongue's front edge can be told from the hollow: the step in lum across the
tongue's upper edge. Per column of the picture where the tongue (mask 242, 219, 102) has the hollow (239, 219, 219) straight above it: the mean lum of the
3 px of tongue from 2 to 4 px under the edge, less the mean lum of the 3 px of hollow from 2 to 4 px over it (the px next to the edge are left out: the
game's smoothing mixes them). One line: the columns, the median step, its 10th and 90th hundredths, and the two sides' mean lum."""
import sys, numpy as np
from PIL import Image
p = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float) @ np.array([.299, .587, .114]); m = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(float); name = sys.argv[3] if len(sys.argv) > 3 else sys.argv[1]
tg = np.linalg.norm(m - np.array([242., 219., 102.]), axis=2) < 14; ho = np.linalg.norm(m - np.array([239., 219., 219.]), axis=2) < 14
st, a, b = [], [], []
for x in range(tg.shape[1]):
    ys = np.nonzero(tg[:, x])[0]
    if len(ys) < 6: continue
    y = ys[0]
    if y < 5 or not ho[y - 4:y - 1, x].all() or not tg[y + 2:y + 5, x].all(): continue
    t, h = p[y + 2:y + 5, x].mean(), p[y - 4:y - 1, x].mean(); st.append(t - h); a.append(t); b.append(h)
st = np.array(st)
print(f"EDGE {name}: {len(st)} columns; step in lum across the tongue's upper edge median {np.median(st):.1f} (10th {np.percentile(st, 10):.1f}, 90th {np.percentile(st, 90):.1f}); tongue under the edge {np.mean(a):.1f}, hollow over it {np.mean(b):.1f}")
