#!/usr/bin/env python3
"""topstrip.py <name> <tree> <plain.png> <mask.png>: B3299 (6), whose px make the orange-red strip over the upper row's top: in the band from 8 px over the
upper row's top line to that line, across the row's columns, the plain still's px that are bright orange-red (R at least 140, G at most 0.45 R, B at most
0.40 R), counted by the part mask's colour at the same px: the piece's parts (upper row red, lower row green, tongue yellow, gums magenta, hollow white), the
head's skin seen from its front (grey) and the head's skin seen from behind (cyan). Each class's px, median colour and box."""
import sys, numpy as np
from PIL import Image
name, tree = sys.argv[1:3]; A, M = [np.array(Image.open(f).convert('RGB')).astype(float) for f in sys.argv[3:5]]
P = {'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gums': (246, 31, 228), 'hollow': (239, 219, 219)}
cls = {k: np.abs(M - np.array(c, float)).sum(-1) < 40 for k, c in P.items()}
r, g, b = M[..., 0], M[..., 1], M[..., 2]
cls["the head's skin seen from behind (cyan)"] = (g > 150) & (b > 150) & (r < 120)
cls["the head's skin seen from its front (grey)"] = np.abs(M - np.array([208, 191, 191.])).sum(-1) < 40
u = cls['upper row'].copy(); B = np.zeros(u.shape, bool); B[400:620, 420:800] = True; u &= B
xs = np.nonzero(u.any(0))[0]; x0, x1 = xs[0], xs[-1]
band = np.zeros(u.shape, bool)
for x in range(x0, x1 + 1):
    if u[:, x].any():
        t = np.nonzero(u[:, x])[0].min(); band[max(t - 8, 0):t, x] = True
R, G, Bl = A[..., 0], A[..., 1], A[..., 2]; red = band & (R >= 140) & (G <= 0.45 * R) & (Bl <= 0.40 * R)
tot = int(red.sum()); out = []; rest = red.copy()
for k, m in cls.items():
    mm = red & m & rest; rest &= ~m
    if mm.sum():
        ys, xx = np.nonzero(mm); out.append(f"{k} {int(mm.sum())} px ({100 * mm.sum() / max(tot, 1):.0f} %), median {np.median(A[mm], 0).astype(int).tolist()}, x {xx.min()}-{xx.max()}, y {ys.min()}-{ys.max()}")
if rest.sum(): out.append(f"no class {int(rest.sum())} px, mask's median {np.median(M[rest], 0).astype(int).tolist()}")
print(f"TOPSTRIP {name}, read under {tree}: row x {x0}-{x1}; bright orange-red px in the band over the row's top {tot}: " + ('; '.join(out) if out else 'none'))
