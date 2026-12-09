#!/usr/bin/env python3
"""restdiff.py <label A=rest still.png> <label B=rest still.png>: the lead's B4553 (1), B4554 (2): two rest stills of vparts.sh (film, the seat's eye at 13.3
degrees upright, 1,080 px) laid over each other whole: the px that differ by more than 8 and by more than 2 of 255 in any of R, G, B, their box, the px lighter
and darker on B by more than 40 Lum, and the px of each of the mouth's parts in sight on each (a px within 8 of the part's flat colour in the parts picture
`<still>.parts.png` and not the same in the lit still), restslit.vt70.txt's rule. No draw; no file is written; the print is the record."""
import sys, numpy as np
from PIL import Image
PARTS = {'upper row': (252, 13, 16), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gum': (252, 13, 252), 'lining': (239, 219, 219)}
def rd(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
(la, pa), (lb, pb) = [a.split('=', 1) for a in sys.argv[1:3]]
A, B = rd(pa), rd(pb); assert A.shape == B.shape
for l, p, S in ((la, pa, A), (lb, pb, B)):
    P = rd(p.replace('.png', '.parts.png'))
    print(f"  {l}: " + "; ".join(f"{n} {int(((np.abs(P - np.array(c)).max(2) <= 8) & (np.abs(P - S).max(2) > 0)).sum())} px" for n, c in PARTS.items()))
d = np.abs(A - B).max(2); ys, xs = np.nonzero(d > 2)
print(f"  px that differ between the two lit stills by more than 8 of 255: {int((d > 8).sum())}; by more than 2: {int((d > 2).sum())}; the greatest step {int(d.max())}" + (f"; box x {xs.min()}-{xs.max()} y {ys.min()}-{ys.max()}" if len(xs) else ""))
L = lambda X: 0.2126 * X[..., 0] + 0.7152 * X[..., 1] + 0.0722 * X[..., 2]
e = L(B) - L(A); ys, xs = np.nonzero(e > 40)
print(f"  px lighter on {lb} than on {la} by more than 40 Lum: {len(xs)}" + (f", x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}" if len(xs) else "") + f"; darker by more than 40 Lum: {int((e < -40).sum())}")
m = d > 2
if m.any():
    print(f"  of the px that differ by more than 2: inside the mouth's box (x 440 to 660, y 560 to 640): {int(m[560:640, 440:660].sum())}; outside it: {int(m.sum() - m[560:640, 440:660].sum())}; their Lum on {la} median {np.median(L(A)[m]):.0f}, on {lb} median {np.median(L(B)[m]):.0f}")
