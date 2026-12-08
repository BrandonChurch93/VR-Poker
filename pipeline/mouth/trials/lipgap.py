#!/usr/bin/env python3
"""lipgap.py <label>=<dir of sal-head.<tier>.glb> ... [--list out.json]: B3056 (2): the gap under the lifted lip at sal_laughUpperLip 1, both tiers. In each file:
the points of _PART 1..5 that the target moves (count, by part, farthest mm, and their indexes in the mesh's primitive to the list file); the seam, every
_PART 1..5 point that stands on a skin point (_PART 0) at rest (under 0.01 mm apart); and for the seam's pairs whose skin point the target moves, the distance
between the two points with the target at 1 (the gap, mm): largest, median, and how many pairs stand over 0.05 mm apart. Reads only; writes the list file alone."""
import sys, json, numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/mouth'); import glbio
args = sys.argv[1:]; lst = None
if '--list' in args: i = args.index('--list'); lst = args[i + 1]; del args[i:i + 2]
out = {}
for a in args:
    lab, d = a.split('=')
    for t in ('rough', 'film'):
        g, b = glbio.load(f'{d}/sal-head.{t}.glb')
        for mi, m in enumerate(g['meshes']):
            names = m.get('extras', {}).get('targetNames', [])
            if 'sal_laughUpperLip' not in names: continue
            for pi, p in enumerate(m['primitives']):
                P = glbio.acc(g, b, p['attributes']['POSITION']).astype(float) * 1000; D = glbio.acc(g, b, p['targets'][names.index('sal_laughUpperLip')]['POSITION']).astype(float) * 1000
                part = glbio.acc(g, b, p['attributes']['_PART']).reshape(-1).astype(int); n = np.linalg.norm(D, axis=1)
                mp = (part > 0) & (n > 1e-3); skin = np.nonzero(part == 0)[0]; inner = np.nonzero(part > 0)[0]
                tr = cKDTree(P[skin]); dist, j = tr.query(P[inner]); seam = dist < 0.01; si = skin[j[seam]]; ii = inner[seam]
                mvd = n[si] > 1e-3; gap = np.linalg.norm((P[si] + D[si]) - (P[ii] + D[ii]), axis=1)[mvd]
                line = f"{lab} {t}: _PART 1..5 points moved by the target {int(mp.sum())} (by part {({int(k): int((mp & (part == k)).sum()) for k in np.unique(part[mp])})}), farthest {n[mp].max() if mp.any() else 0:.3f} mm; seam pairs (a _PART point on a skin point at rest) {int(seam.sum())}, of them with the skin point moved by the target {int(mvd.sum())}"
                line += (f"; gap at the target 1: largest {gap.max():.3f} mm, median {np.median(gap):.3f} mm, pairs over 0.05 mm apart {int((gap > 0.05).sum())}" if len(gap) else '; no such pair')
                print(line)
                out[f'{lab} {t}'] = {'mesh': mi, 'primitive': pi, 'points': len(P), 'movedPartPoints': [{'index': int(i), 'part': int(part[i]), 'moveMm': round(float(n[i]), 4)} for i in np.nonzero(mp)[0]]}
if lst: json.dump(out, open(lst, 'w'), indent=0); print(lst)
