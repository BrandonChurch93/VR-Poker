#!/usr/bin/env python3
"""SCRATCH t2_open.py <glbio dir> <model piece npz> <label=film glb[=edgeBack mm]>...: line 9 by files at rest (the loop edges my fit leaves open on film).
Nothing is written. The loop's copies are the last L part-5 rows of the head's draw (L = the file's part-5 points less the model's).
A loop edge is the step from one copy to the next round the loop; it is OPEN when one of its two copies stands off the skin's
point (over 0.001 mm), so that the band no more hangs on the skin's edge there. Printed: the open edges, their length along the
skin's edge (between the two copies' nearest skin points), and the copies' distance off."""
import sys, numpy as np
sys.path.insert(0, sys.argv[1]); import glbio
z = np.load(sys.argv[2], allow_pickle=True); n5 = int((z['part'] == 5).sum())
for kv in sys.argv[3:]:
    n, p, back = (kv.split('=') + ['0'])[:3]; back = float(back); D = glbio.read_draw(*glbio.load(p), 'head'); P = D['attrs']['POSITION'].astype(float); part = D['attrs']['_PART'].reshape(-1).astype(int)
    if np.abs(P).max() < 2.0: P = P * 1000.0
    skin = P[part == 0]; p5 = np.nonzero(part == 5)[0]; L = len(p5) - n5; cp = p5[-L:]
    near = [int(np.linalg.norm(skin - P[i], axis=1).argmin()) for i in cp]; off = np.array([np.linalg.norm(skin[j] - P[i]) for i, j in zip(cp, near)])
    # a copy off the skin: its own skin point is the one nearest to the copy moved `back` mm forward in z (the fit's edgeBack, argv); printed how near
    own = []
    for k in range(L):
        if off[k] > 1e-3:
            q = P[cp[k]] + np.array([0, 0, back]); j = int(np.linalg.norm(skin - q, axis=1).argmin()); near[k] = j; own.append(round(float(np.linalg.norm(skin[j] - q)), 3))
    if own: print('%s: with %.1f mm in z given back, each off copy stands %s mm from its own skin point' % (n, back, own))
    op = [(k, (k + 1) % L) for k in range(L) if off[k] > 1e-3 or off[(k + 1) % L] > 1e-3]
    ln = [float(np.linalg.norm(skin[near[a]] - skin[near[b]])) for a, b in op]
    print('%s: loop copies %d (rows %d to %d); off the skin %d (rows %s; %s mm off; z off %s mm); open loop edges %d, along the skin\'s edge %.2f mm in all (%s)' % (n, L, cp[0], cp[-1], int((off > 1e-3).sum()), [int(cp[k]) for k in range(L) if off[k] > 1e-3], np.round(off[off > 1e-3], 2).tolist(), np.round([P[cp[k]][2] - skin[near[k]][2] for k in range(L) if off[k] > 1e-3], 2).tolist(), len(op), sum(ln), ' '.join('%.2f' % v for v in ln)))
