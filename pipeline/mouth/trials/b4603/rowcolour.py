#!/usr/bin/env python3
"""rowcolour.py <fitted glb> <glb whose normals name the faces> [label]: B4636: what makes a line between two lower teeth when every normal
of the row is one (VT74 film): the row's stored colour, or something of the draw (a cast shade)? Printed for the lower row (part 2) in the
front 12 mm of the row: the stored colour's Lum (COLOR_0, 0.2126 R + 0.7152 G + 0.0722 B of the file's own numbers) of the points by the
way their face looked before the turn (the second file's normals): front faces (nz over 0.6), side faces (|nx| over 0.6), tops (ny over
0.6), the rest; least, median, greatest of each; and by 2 mm steps across the row (x) the median stored Lum of front faces and of side
faces. No file is written; the print is the record."""
import sys, numpy as np
sys.path.insert(0, 'pipeline/mouth'); import glbio
def rd(p): g, b = glbio.load(p); return glbio.read_draw(g, b, 'head')
A = rd(sys.argv[1]); B = rd(sys.argv[2]); label = sys.argv[3] if len(sys.argv) > 3 else ""
part = np.round(A['attrs']['_PART'][:, 0]).astype(int); m = part == 2
P = A['attrs']['POSITION'][m].astype(float) * 1000; n = B['attrs']['NORMAL'][m].astype(float); c = np.asarray(A['attrs']['COLOR_0'])[m].astype(float)
if c.max() > 1.5: c = c / (65535.0 if c.max() > 255 else 255.0)
L = 0.2126 * c[:, 0] + 0.7152 * c[:, 1] + 0.0722 * c[:, 2]
front = P[:, 2] > P[:, 2].max() - 12
kinds = {"front faces": n[:, 2] > 0.6, "side faces": np.abs(n[:, 0]) > 0.6, "tops": n[:, 1] > 0.6}
rest = np.ones(len(n), bool)
for k in kinds.values(): rest &= ~k
kinds["the rest"] = rest
print(f"{label}: lower row points {int(m.sum())}, in the front 12 mm {int(front.sum())}; stored colour's Lum of all of the row: least {L.min():.3f}, median {np.median(L):.3f}, greatest {L.max():.3f}")
for k, s in kinds.items():
    s = s & front
    if s.any(): print(f"{label}: {k}: {int(s.sum())} points, stored Lum least {L[s].min():.3f}, median {np.median(L[s]):.3f}, greatest {L[s].max():.3f}")
x0 = np.floor(P[front, 0].min() / 2) * 2
for a in np.arange(x0, P[front, 0].max(), 2.0):
    s = front & (P[:, 0] >= a) & (P[:, 0] < a + 2)
    f = s & kinds["front faces"]; d = s & kinds["side faces"]
    print(f"{label}: x {a:6.1f} to {a + 2:6.1f} mm: points {int(s.sum()):3d}; front faces {int(f.sum()):3d} median stored Lum {np.median(L[f]) if f.any() else float('nan'):.3f}; side faces {int(d.sum()):3d} median {np.median(L[d]) if d.any() else float('nan'):.3f}, least {L[d].min() if d.any() else float('nan'):.3f}")
