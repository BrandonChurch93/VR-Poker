#!/usr/bin/env python3
"""rowsnear.py <head.glb> <name=weights> [<name=weights> ...]: the two rows of teeth's nearest approach (point to point, mm of the file)
at each named pose (weights as shape=w,shape=w; `rest` alone for no weight), with the lower row's highest top over the upper row's lowest tip.
Uses lowstrip.py's reader (parts 1 = upper row, 2 = lower row). B3916."""
import sys, numpy as np
sys.argv, argv = sys.argv[:1], sys.argv
from lowstrip import read
src = argv[1]
for a in argv[2:]:
    name, _, w = a.partition(':'); wts = {k: float(v) for k, v in (kv.split('=') for kv in w.split(','))} if w else {}
    R, P, part, F, jaw, miss = read(src, wts); U, L = P[part == 1] * 1000, P[part == 2] * 1000; best = 1e9
    for k in range(0, len(L), 500): best = min(best, float(np.sqrt(((L[k:k + 500, None, :] - U[None, :, :]) ** 2).sum(-1)).min()))
    print(f"  {name}: rows' nearest approach {best:.2f} mm; lower row's highest top over the upper row's lowest tip {L[:, 1].max() - U[:, 1].min():+.2f} mm; shapes the file lacks: {miss or 'none'}")
