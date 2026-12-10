#!/usr/bin/env python3
"""SCRATCH t2_three.py <glbio dir> <fitted film glb> <label=head's own film glb>...: line 3 by files at rest: the loop copies that stand
at one place at his left corner in the fitted film file (the band's two triangles of no height hang on them), found again as points of
the head's own film files: which rows, how many of the head's skin points stand within 0.1 mm there at rest, and how far those points
part in each of the head's shapes (the five that part them most, at weight 1). Nothing is written; no head file is changed."""
import sys, numpy as np
sys.path.insert(0, sys.argv[1]); import glbio
D = glbio.read_draw(*glbio.load(sys.argv[2]), 'head'); P = D['attrs']['POSITION'].astype(float); part = D['attrs']['_PART'].reshape(-1).astype(int)
sc = 1000.0 if np.abs(P).max() < 2.0 else 1.0; P = P * sc; p5 = np.nonzero(part == 5)[0]
# the copies: the trailing run of part-5 rows whose nearest earlier part-5 neighbour... taken by the caller's count: argv has it after ':'
L = 81; cp = p5[-L:]; Q = P[cp]
grp = [k for k in range(L) if (np.linalg.norm(Q - Q[k], axis=1) < 0.1).sum() >= 2]
print('fitted %s: loop copies standing within 0.1 mm of another copy at rest: %s (rows %s) at %s' % (sys.argv[2], grp, [int(cp[k]) for k in grp], [np.round(Q[k], 2).tolist() for k in grp]))
for kv in sys.argv[3:]:
    n, p = kv.split('=', 1); H = glbio.read_draw(*glbio.load(p), 'head'); HP = H['attrs']['POSITION'].astype(float) * (1000.0 if np.abs(H['attrs']['POSITION']).max() < 2.0 else 1.0)
    names = H['names']; tg = H['targets']
    seen = set()
    for k in grp:
        rows = np.nonzero(np.linalg.norm(HP - Q[k], axis=1) < 0.1)[0]
        if len(rows) == 0: rows = np.nonzero(np.linalg.norm(HP - (Q[k] + np.array([0, 0, 2.0])), axis=1) < 0.1)[0]   # a copy the fit's edgeBack stood 2.0 mm back
        key = tuple(int(r) for r in rows)
        if key in seen or len(rows) == 0: 
            if len(rows) == 0: print('%s: no point of the head within 0.1 mm of copy (nor with 2.0 mm in z given back) %d; the nearest %.3f mm' % (n, k, float(np.linalg.norm(HP - Q[k], axis=1).min())))
            continue
        seen.add(key)
        out = []
        for i, nm in enumerate(names):
            d = np.asarray(tg[i]['POSITION'] if isinstance(tg[i], dict) else tg[i], dtype=float)[rows] * (1000.0 if np.abs(H['attrs']['POSITION']).max() < 2.0 else 1.0)
            apart = max(float(np.linalg.norm(d[a] - d[b])) for a in range(len(rows)) for b in range(len(rows)))
            out.append((apart, nm))
        out.sort(reverse=True)
        print('%s: head points within 0.1 mm of the place %s: %d (rows %s); they part most in: %s; shapes that part them over 0.5 mm: %d of %d' % (n, np.round(Q[k], 2).tolist(), len(rows), list(key), '; '.join('%s %.2f mm' % (nm, a) for a, nm in out[:5]), sum(1 for a, _ in out if a > 0.5), len(names)))
