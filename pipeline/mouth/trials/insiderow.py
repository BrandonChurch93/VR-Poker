#!/usr/bin/env python3
"""insiderow.py <name and tier> <tree and light> <plain still> <part mask's still>: the lead's B3260 (2) bars, a row red first: "for the inside behind the teeth
with teeth and tongue left out: G over R at least 0.30, saturation at most 0.78, mean Lum between 21.8 and 31.8". The inside: the mask's hollow and gums (parts 5
and 4), one px in from their edges, in the box x 420-800, y 400-620 at 13.3 degrees. Mean colour; G over R of the mean; saturation = (greatest - least) over the
greatest of the mean's three channels (the reader tz4's cut may differ: STATED); mean Lum. GREEN when all three bars hold."""
import sys, numpy as np
from PIL import Image
name, tree = sys.argv[1:3]; A, M = [np.array(Image.open(f).convert('RGB')).astype(float) for f in sys.argv[3:5]]; L = A @ np.array([.299, .587, .114])
def near(c): return np.linalg.norm(M - np.array(c, float), axis=2) < 14
def core(a):
    q = a.copy(); q[1:] &= a[:-1]; q[:-1] &= a[1:]; q[:, 1:] &= a[:, :-1]; q[:, :-1] &= a[:, 1:]; return q
q = core(near([239, 219, 219])) | core(near([246, 31, 228]) | near([255, 0, 255])); B = np.zeros(L.shape, bool); B[400:620, 420:800] = True; q &= B
c = A[q].mean(0); g = c[1] / c[0]; s = (c.max() - c.min()) / c.max(); l = L[q].mean(); ok = g >= 0.30 and s <= 0.78 and 21.8 <= l <= 31.8
print(f"INSIDEROW {name}, read under {tree}: inside {int(q.sum())} px, mean colour {c[0]:.0f}, {c[1]:.0f}, {c[2]:.0f}: G over R {g:.2f} (bar at least 0.30), saturation {s:.2f} (at most 0.78), "
      f"mean Lum {l:.1f} (21.8 to 31.8): {'GREEN' if ok else 'RED'}")
