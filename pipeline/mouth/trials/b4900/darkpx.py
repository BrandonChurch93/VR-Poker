#!/usr/bin/env python3
"""darkpx.py <label=lit still> ...: B4900 (3), a trace, no mend: dark px on Vince's lower teeth in a lit still and what part draws them, by the parts still
beside it (<name>.parts.png, proofP.mjs --parts: flat part colours). A px is printed when its lit colour is dark (red under 80 and green under 30) and
at least 5 of its 8 neighbours carry the lower row's paint (156, 221, 86, within 14) in the parts still, OR when it carries the lower row's paint itself
and is dark. For each: x, y, the lit colour, the part named by the parts still's colour at that px, how many of the 8 neighbours are the lower row's, and
the lit colours' median of those neighbours. Also: the lower row's px, its box, the count of its px by lit red (under 80, 80 to 150, over 150)."""
import sys, numpy as np
from PIL import Image
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gums': (255, 39, 221), 'hollow': (239, 219, 219)}
def part(c):
    for n, p in PAL.items():
        if max(abs(int(a) - b) for a, b in zip(c, p)) < 14: return n
    return 'mixed ' + str(tuple(int(v) for v in c))
for a in sys.argv[1:]:
    lab, p = a.split('=', 1); L = np.array(Image.open(p).convert('RGB')).astype(int); M = np.array(Image.open(p[:-4] + '.parts.png').convert('RGB')).astype(int)
    low = np.abs(M - np.array(PAL['lower row'])).max(2) < 14; ys, xs = np.nonzero(low)
    r = L[..., 0]; print(f"{lab}: lower row px {int(low.sum())}, x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; of them lit red under 80: {int((low & (r < 80)).sum())}, 80 to 150: {int((low & (r >= 80) & (r <= 150)).sum())}, over 150: {int((low & (r > 150)).sum())}")
    nb = np.zeros(low.shape, int)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dy or dx: nb += np.roll(np.roll(low, dy, 0), dx, 1)
    dark = (L[..., 0] < 80) & (L[..., 1] < 30); hit = dark & ((nb >= 5) | low); hy, hx = np.nonzero(hit); print(f"   dark px on or within the lower row: {len(hy)}")
    for y, x in sorted(zip(hy, hx), key=lambda t: (t[1], t[0])):
        ns = [(y + dy, x + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dy or dx) and low[y + dy, x + dx]]
        med = [int(v) for v in np.median(np.array([L[q] for q in ns]), 0)] if ns else None
        print(f"   x {x}, y {y}: lit {tuple(int(v) for v in L[y, x])}, part: {part(M[y, x])}, neighbours of the lower row {nb[y, x]} of 8 (their lit median {med})")
