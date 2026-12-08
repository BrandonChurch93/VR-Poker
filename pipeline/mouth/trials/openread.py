#!/usr/bin/env python3
"""openread.py <name> <plain still> <part mask's still>: B3126 (6): Vince's opening at the laugh's still read as f2open.py reads the copy's: the inside is the
opening less the two rows (mask: tongue 3, gums 4, hollow 5, less each part's 1 px rim); of the inside, by the copy's own rule, "tongue-coloured" = red over 90,
dark = the others; and by part. Prints px, median colour, Lum, the share under Lum 40, shares of the inside."""
import sys, numpy as np
from PIL import Image
name = sys.argv[1]; A, M = [np.array(Image.open(f).convert('RGB')).astype(float) for f in sys.argv[2:4]]; w = np.array([.299, .587, .114]); L = A @ w
def near(c): return np.linalg.norm(M - np.array(c, float), axis=2) < 14
def core(a):
    q = a.copy(); q[1:] &= a[:-1]; q[:-1] &= a[1:]; q[:, 1:] &= a[:, :-1]; q[:, :-1] &= a[:, 1:]; return q
P = {'upper row': core(near([255, 15, 19])), 'lower row': core(near([156, 221, 86])), 'tongue (part 3)': core(near([242, 219, 102])), 'gums (part 4)': core(near([246, 31, 228]) | near([255, 0, 255])), 'hollow (part 5)': core(near([239, 219, 219]))}
import os
if os.environ.get('OPENBOX'):  # x0,y0,x1,y1: only px inside the box count (the mask's colours stray a few px outside the mouth); v36.sh sets 420,400,800,620 at 13.3 degrees
    x0, y0, x1, y1 = [int(v) for v in os.environ['OPENBOX'].split(',')]; B = np.zeros(L.shape, bool); B[y0:y1, x0:x1] = True
    for n in P: P[n] &= B
ins = P['tongue (part 3)'] | P['gums (part 4)'] | P['hollow (part 5)']; R = A[..., 0]
def row(n, a, of=None):
    s = f"OPENREAD {name} {n}: {int(a.sum())} px"
    if a.any(): s += f", median {', '.join(str(int(v)) for v in np.median(A[a], 0))}, Lum {np.median(L[a]):.0f}, under Lum 40 {100 * (L[a] < 40).mean():.0f} %"
    if of is not None and of.any(): s += f", {100 * a.sum() / of.sum():.0f} % of the inside"
    print(s)
row('inside (no teeth)', ins); row('inside, red over 90', ins & (R > 90), ins); row('inside, red 90 or under', ins & (R <= 90), ins)
for n in P: row(n, P[n], ins if 'row' not in n else None)
for n in ('tongue (part 3)', 'gums (part 4)', 'hollow (part 5)'): row(n + ', red over 90', P[n] & (R > 90), ins)
