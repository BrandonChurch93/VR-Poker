#!/usr/bin/env python3
"""cornerparts.py <name> <tree> <plain.png> <mask.png>: B3269 (2), whose px make the dark between the upper row's end and the lip's corner: on the lines
stagerow.py reads (the row's leftmost 0.08 of its width), the px from the opening's first px at the left to the first upper-row px at Lum 90 or over, counted by the
part mask's colour (upper row, lower row, tongue, gum, hollow, the head's skin, the skin's inside) and each part's mean Lum and mean colour on the plain still."""
import sys, numpy as np
from PIL import Image
name, tree = sys.argv[1:3]; A, M = [np.array(Image.open(f).convert('RGB')).astype(float) for f in sys.argv[3:5]]; L = A @ np.array([.299, .587, .114])
P = {'upper row': (255, 15, 19), 'part green': (156, 221, 86), 'part yellow': (242, 219, 102), 'part magenta': (246, 31, 228), 'hollow': (239, 219, 219)}
cls = {k: np.abs(M - np.array(c, float)).sum(-1) < 40 for k, c in P.items()}
u = cls['upper row'].copy(); B = np.zeros(u.shape, bool); B[400:620, 420:800] = True; u &= B
xs = np.nonzero(u.any(0))[0]; x0, x1 = xs[0], xs[-1]; W = x1 - x0 + 1
sel = u.copy(); sel[:, x0 + max(int(.08 * W), 1):] = False
op = np.zeros(u.shape, bool)
for k in cls: op |= cls[k]
op &= B; run = np.zeros(u.shape, bool)
for y in np.nonzero(sel.any(1))[0]:
    xo = np.nonzero(op[y])[0]
    if not len(xo): continue
    x = xo[0]
    while x < x1 and not (u[y, x] and L[y, x] >= 90): run[y, x] = True; x += 1
tot = int(run.sum()); out = []; rest = run.copy()
for k in cls:
    m = run & cls[k]; rest &= ~cls[k]
    if m.sum(): out.append(f"{k} {int(m.sum())} px ({100 * m.sum() / tot:.0f} %), mean Lum {L[m].mean():.0f}, colour {A[m].mean(0).round().astype(int).tolist()}")
if rest.sum(): out.append(f"none of the piece's parts (the head's skin or its inside) {int(rest.sum())} px ({100 * rest.sum() / tot:.0f} %), mean Lum {L[rest].mean():.0f}, colour {A[rest].mean(0).round().astype(int).tolist()}, mask colour {M[rest].mean(0).round().astype(int).tolist()}")
print(f"CORNERPARTS {name}, read under {tree}: {tot} px on {int(sel.any(1).sum())} lines: " + '; '.join(out))
