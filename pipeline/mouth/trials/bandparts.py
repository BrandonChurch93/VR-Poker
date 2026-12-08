#!/usr/bin/env python3
"""bandparts.py <name> <tree> <plain.png> <mask.png>: B3395 (2), by parts: whose px make the dark band over the upper teeth's tops. In each column where the
upper row shows in the part mask, the band is read from 14 px over the row's top line down to the row's middle; the plain still's px there with Lum under 60
(0.299 R + 0.587 G + 0.114 B) are counted by the mask's colour at the same px: the upper row itself (red: teeth in shade), gums (magenta), hollow (white), the
head's skin seen from its front (grey: the lip) and from behind (cyan: the lip's underside), lower row, tongue. Printed: px by part with the median colour, the
band's height by column (median, least, most), over the row's mid height, and for the row's own dark px how far under the row's top line they reach."""
import sys, numpy as np
from PIL import Image
name, tree, pf, mf = sys.argv[1:5]; P = np.array(Image.open(pf).convert('RGB')).astype(float); M = np.array(Image.open(mf).convert('RGB')).astype(int)
L = P @ np.array([.299, .587, .114]); box = np.zeros(L.shape, bool); box[400:620, 420:800] = True
cls = {'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gums': (246, 31, 228), 'hollow': (239, 219, 219), 'skin from its front': (208, 191, 191)}
lab = np.full(L.shape, 'other', dtype=object)
for k, c in cls.items(): lab[np.abs(M - np.array(c)).sum(2) < 40] = k
lab[(M[..., 0] < 60) & (M[..., 1] > 190) & (M[..., 2] > 190)] = 'skin from behind'
up = (lab == 'upper row') & box; cols = np.nonzero(up.any(0))[0]; band = np.zeros(L.shape, bool); hts = []; mids = []; reach = []
for x in cols:
    ys = np.nonzero(up[:, x])[0]; t, b = ys.min(), ys.max(); mid = (t + b) // 2; band[max(0, t - 14):mid + 1, x] = True
    d = np.nonzero(L[max(0, t - 14):mid + 1, x] < 60)[0]; hts.append(len(d)); mids.append(b - t + 1); du = np.nonzero((L[t:mid + 1, x] < 60))[0]; reach.append(len(du))
dark = band & (L < 60); n = int(dark.sum()); hts = np.array(hts); mids = np.array(mids); reach = np.array(reach)
print(f"BANDPARTS {name}, read under {tree}: the upper row x {cols.min()}-{cols.max()} ({len(cols)} columns, its height by column median {np.median(mids):.0f} px); px with Lum under 60 from 14 px over the row's top to its middle: {n}; by column median {np.median(hts):.0f} (least {hts.min()}, most {hts.max()}), {np.median(hts) / np.median(mids):.2f} of the row's height; columns with 3 or more {int((hts >= 3).sum())}")
for k in list(cls) + ['skin from behind', 'other']:
    m = dark & (lab == k); c = int(m.sum())
    if c: print(f"  {k}: {c} px ({100 * c / max(1, n):.0f} percent), median colour {tuple(int(v) for v in np.median(P[m], 0))}, Lum {np.median(L[m]):.0f}")
print(f"  of the upper row's own px, dark ones reach by column median {np.median(reach):.0f} px under the row's top line (most {reach.max()}); columns where the row's own top 3 px are all dark {int((reach >= 3).sum())} of {len(cols)}")
