#!/usr/bin/env python3
"""SCRATCH shape_steps.py <a.glb> <b.glb>: the skin points (the first 11731 of a fitted head) of two fitted heads: rest places apart, and per shape name the farthest step apart in mm and how many points differ over 0.01 mm. A print, no bar."""
import sys; sys.path.insert(0, '/tmp/g1')
import numpy as np, glbfull
A = glbfull.load(sys.argv[1]); B = glbfull.load(sys.argv[2]); n = 11731
d = np.linalg.norm(A['P'][:n] - B['P'][:n], axis=1) * 1000; print(f"rest: skin points apart over 0.01 mm {int((d > .01).sum())}, farthest {d.max():.3f} mm; shapes {len(A['names'])} and {len(B['names'])}")
rows = []
for i, nm in enumerate(A['names']):
    if nm not in B['names']: continue
    j = B['names'].index(nm); d = np.linalg.norm(A['T'][i][:n] - B['T'][j][:n], axis=1) * 1000
    if d.max() > .01: rows.append((float(d.max()), nm, int((d > .01).sum())))
for m, nm, c in sorted(rows, reverse=True): print(f"  {nm}: farthest {m:.3f} mm, {c} points")
print(f"shape names that differ: {len(rows)}")
