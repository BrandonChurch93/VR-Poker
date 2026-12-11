#!/usr/bin/env python3
"""SCRATCH open41.py: see next41.words.txt, RUN 2. Reads the copy in /tmp; the moves are laid on in memory; nothing is written. No bar."""
import sys, numpy as np; sys.path.insert(0, '/tmp/t2d/gl'); import glbio
D = glbio.read_draw(*glbio.load('/tmp/l11/trialR.film.glb'), 'head'); P = D['attrs']['POSITION'].astype(float).reshape(-1, 3) * 1000.0; part = D['attrs']['_PART'].reshape(-1).round().astype(int)
skin = P[part == 0]; sk = np.nonzero(part == 0)[0]; cp = list(range(12418, 12499)); L = len(cp); assert (part[cp] == 5).all()
near = [int(np.linalg.norm(skin - P[i], axis=1).argmin()) for i in cp]; off0 = np.array([np.linalg.norm(skin[j] - P[i]) for i, j in zip(cp, near)]); own = {}
for k in range(L):
    if off0[k] > 1e-3:
        q = P[cp[k]] + np.array([0, 0, 2.0]); near[k] = int(np.linalg.norm(skin - q, axis=1).argmin()); own[cp[k]] = round(float(np.linalg.norm(skin[near[k]] - q)), 3)
print('no move: off copies, mm from their own skin point with 2.0 mm in z given back:', own)
q = .7071
SETS = {'no move': [], 'V1 inward (0.75, 1.00, 0.25 mm)': [([12492, 12493, 12494, 12495, 12496], (1, 0, 0), .75), ([12418, 12498], (1, 0, 0), 1.0), ([12454, 12177], (-1, 0, 0), .25)],
        'V2 as V1, the three rows on a skin point stay': [([12493, 12494, 12495, 12496], (1, 0, 0), .75), ([12498], (1, 0, 0), 1.0), ([12177], (-1, 0, 0), .25)],
        'V3 back (3.25, 3.00, 0.75 mm)': [([12492, 12493, 12494, 12495, 12496], (0, 0, -1), 3.25), ([12418, 12498], (0, 0, -1), 3.0), ([12454, 12177], (0, 0, -1), .75)],
        'V4 back with inward (1.25, 1.00, 0.25 mm)': [([12492, 12493, 12494, 12495, 12496], (q, 0, -q), 1.25), ([12418, 12498], (q, 0, -q), 1.0), ([12454, 12177], (-q, 0, -q), .25)]}
for nm, MOVES in SETS.items():
    Q = P.copy()
    for rows_, d_, mm_ in MOVES: Q[rows_] += np.array(d_, float) * mm_
    off = np.array([np.linalg.norm(skin[near[k]] - Q[cp[k]]) for k in range(L)]); op = [(k, (k + 1) % L) for k in range(L) if off[k] > 1e-3 or off[(k + 1) % L] > 1e-3]
    ln = [float(np.linalg.norm(skin[near[a]] - skin[near[b]])) for a, b in op]
    print('%s: off the skin %d copies (rows %s; mm off %s); open loop edges %d, along the skin\'s edge %.2f mm in all (%s)' % (nm, int((off > 1e-3).sum()), [cp[k] for k in range(L) if off[k] > 1e-3], np.round(off[off > 1e-3], 2).tolist(), len(op), sum(ln), ' '.join('%.2f' % v for v in ln)))
