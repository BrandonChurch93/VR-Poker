#!/usr/bin/env python3
"""samepoints.py <glb A> <glb B> [label]: B4603 (A), bar (c): two fitted heads, the draw `head`, row by row: do they hold the same points?
Printed: the count of rows, whether the triangles are the same, for every attribute the count of rows that differ and the greatest
difference, the same for every shape's deltas (place) together, and the rows whose normals differ by part with the greatest turn in
degrees. No file is written; the print is the record."""
import sys, numpy as np
sys.path.insert(0, 'pipeline/mouth'); import glbio
def rd(p): g, b = glbio.load(p); return glbio.read_draw(g, b, 'head')
A = rd(sys.argv[1]); B = rd(sys.argv[2]); label = sys.argv[3] if len(sys.argv) > 3 else ""
na = len(A['attrs']['POSITION']); nb = len(B['attrs']['POSITION']); print(f"{label}: rows {na} and {nb}; keys of the draw {sorted(A.keys())}")
assert na == nb
part = np.round(A['attrs']['_PART'][:, 0]).astype(int)
for k in sorted(A['attrs']):
    a = np.asarray(A['attrs'][k]).astype(float); b = np.asarray(B['attrs'][k]).astype(float); d = np.abs(a - b).reshape(na, -1).max(1)
    print(f"{label}: {k}: rows that differ {(d > 0).sum()}, greatest difference {d.max():.6g}" + (f"; by part {dict((int(p), int(((d > 0) & (part == p)).sum())) for p in np.unique(part[d > 0]))}" if (d > 0).any() else ""))
for k in A:
    if k in ('attrs', 'targets', 'names'): continue
    try: same = np.array_equal(np.asarray(A[k]), np.asarray(B[k]))
    except Exception: same = A[k] == B[k]
    print(f"{label}: {k}: {'the same' if same else 'DIFFERS'}")
assert A['names'] == B['names']; worst = 0.0; rows = 0; which = []
for i, n in enumerate(A['names']):
    d = np.abs(np.asarray(A['targets'][i]).astype(float) - np.asarray(B['targets'][i]).astype(float)).max()
    if d > 0: which.append(n); worst = max(worst, float(d))
print(f"{label}: shapes {len(A['names'])}; shapes whose place deltas differ {len(which)} {which[:6]}, greatest difference {worst:.6g} m")
a = np.asarray(A['attrs']['NORMAL']).astype(float); b = np.asarray(B['attrs']['NORMAL']).astype(float)
ang = np.degrees(np.arccos(np.clip((a * b).sum(1) / np.maximum(np.linalg.norm(a, axis=1) * np.linalg.norm(b, axis=1), 1e-12), -1, 1))); m = np.abs(a - b).max(1) > 0
for p in np.unique(part[m]): print(f"{label}: normals turned on part {int(p)}: {int((m & (part == p)).sum())} of {int((part == p).sum())} rows, greatest turn {ang[m & (part == p)].max():.1f} degrees, median {np.median(ang[m & (part == p)]):.1f}")
