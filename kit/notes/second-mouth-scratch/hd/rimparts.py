#!/usr/bin/env python3
"""rimparts.py <plain still> <mask still> <x0,y0,x1,y1> <c0,c1> <r0,r1> <name>: row by row of the cell, in the band of columns c0..c1, the plain
still's median colour and lum beside what the mask still (maskhead.py: skin grey, tongue yellow, gums magenta, hollow white, skin seen from
behind cyan; the teeth's own draws keep their lit paint) shows there, as px counts by kind. A reader; it judges nothing."""
import sys, numpy as np
from PIL import Image
p, m, box, cols, rows, name = sys.argv[1:7]; b = tuple(int(v) for v in box.split(',')); c0, c1 = (int(v) for v in cols.split(',')); r0, r1 = (int(v) for v in rows.split(','))
P = np.asarray(Image.open(p).convert('RGB').crop(b)).astype(float)[:, c0:c1 + 1]; M = np.asarray(Image.open(m).convert('RGB').crop(b)).astype(float)[:, c0:c1 + 1]
def kind(px):
    r, g, bl = px; mx, mn = max(px), min(px)
    if mx < 30: return 'black'
    if mx - mn < 18: return 'white' if mn > 215 else 'grey'
    if r > 180 and bl > 180 and g < 110: return 'magenta'
    if r > 180 and g > 180 and bl < 110: return 'yellow'
    if g > 180 and bl > 180 and r < 110: return 'cyan'
    if r > 180 and g < 110 and bl < 110: return 'red'
    if g > 180 and r < 110 and bl < 110: return 'green'
    return 'lit'
print(name)
for y in range(r0, r1 + 1):
    med = np.median(P[y], axis=0); lum = med @ np.array([0.2126, 0.7152, 0.0722]); ks = {}
    for px in M[y]: k = kind(px); ks[k] = ks.get(k, 0) + 1
    print(f"  row {y}: plain {[int(v) for v in med]} lum {lum:.1f} | mask " + ', '.join(f"{k} {n}" for k, n in sorted(ks.items(), key=lambda t: -t[1])))
