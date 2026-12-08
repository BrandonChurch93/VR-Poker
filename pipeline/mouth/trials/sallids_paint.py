#!/usr/bin/env python3
"""sallids_paint.py <out.png> <A.glb> <B.glb>: a picture of sallids.py's print for the film's left eye: the lids' points seen from the front, coloured by how far up
(mm) mouthSmileLeft and cheekSquintLeft together carry each at weight 1, in A and in B, and B less A. No draw of the game."""
import sys, numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
sys.path.insert(0, '/tmp/mi'); sys.path.insert(0, 'pipeline/mouth/trials')
from sallids import load
A, B = load(sys.argv[2]), load(sys.argv[3]); ec = A[3]['eyeball_L']; p = A[0]
sel = (A[1] == 0) & (np.abs(p[:, 0] - ec[0]) < 0.022) & (np.abs(p[:, 1] - ec[1]) < 0.016) & (p[:, 2] > ec[2] - 0.015)
ya = (A[2]['mouthSmileLeft'][sel, 1] + A[2]['cheekSquintLeft'][sel, 1]) * 1000; yb = (B[2]['mouthSmileLeft'][sel, 1] + B[2]['cheekSquintLeft'][sel, 1]) * 1000
fig, ax = plt.subplots(1, 3, figsize=(15, 4.2))
for a, v, t, cm, lim in ((ax[0], ya, 'the pair before (fit of 5e7c5e7b2)', 'viridis', (0, 10)), (ax[1], yb, "e07e3969's pair (fit of 8739fea96)", 'viridis', (0, 10)), (ax[2], yb - ya, 'now less before', 'coolwarm', (-6, 6))):
    s = a.scatter(p[sel, 0] * 1000, p[sel, 1] * 1000, c=v, s=9, cmap=cm, vmin=lim[0], vmax=lim[1]); a.set_aspect('equal'); a.set_title(f"{t}\ngreatest {v.max():.2f}, least {v.min():.2f} mm", fontsize=9); fig.colorbar(s, ax=a, shrink=0.8); a.set_xlabel('across, mm'); a.set_ylabel('up, mm')
fig.suptitle(f"Sal, film, left eye's lids ({int(sel.sum())} skin points, rest places of the first file): mm upward by mouthSmileLeft + cheekSquintLeft at weight 1", fontsize=10); fig.tight_layout(); fig.savefig(sys.argv[1], dpi=90)
