#!/usr/bin/env python3
"""SCRATCH t2_turns.py <glbio dir> <tool dir> <label=fitted glb>...: B5960 (5), line 4 by files: the place round the mouth
(the tool's own loop_turns: 0 his left corner, 0.25 top middle, 0.5 his right corner, 0.75 bottom) of the loop copies that the
band's slivers stand on. A read by files at rest; nothing is written. The copies are the part-5 points that stand on a skin
point; the fit writes them last and in the loop's order (checked here: one run of rows, each next to the one before).
The turns are read from the fitted file's copies by fit_mouth.loop_turns as it lies (imported, not changed); the tool's own
run is not made again, so a turn here can differ from the run's in the last digit if the lips' closing moved a loop point."""
import sys, numpy as np
sys.path.insert(0, sys.argv[1]); sys.path.insert(0, sys.argv[2]); import glbio, fit_mouth

for kv in sys.argv[3:]:
    n, p = kv.split('=', 1); D = glbio.read_draw(*glbio.load(p), 'head'); P = D['attrs']['POSITION'].astype(float); part = D['attrs']['_PART'].reshape(-1).astype(int); T = D['idx'].reshape(-1, 3)
    if np.abs(P).max() < 2.0: P = P * 1000.0
    skin = P[part == 0]; p5 = np.nonzero(part == 5)[0]
    d = np.array([np.linalg.norm(skin - P[i], axis=1).min() for i in p5]); cp = p5[d < 1e-3]; L = len(cp)
    Q = P[cp]; step = np.linalg.norm(Q - np.roll(Q, -1, axis=0), axis=1)
    turn, rising = fit_mouth.loop_turns(Q)
    print('%s: loop copies %d, rows %d to %d, one run of rows: %s; step to the next copy %.2f to %.2f mm (median %.2f), the loop\'s length %.1f mm; turns rising with the rows: %s' % (n, L, cp.min(), cp.max(), bool((np.diff(cp) == 1).all()), step.min(), step.max(), float(np.median(step)), step.sum(), rising))
    print('   steps under 1.6 mm (between copy k and k+1): ' + '; '.join('%d-%d %.2f mm at turns %.3f, %.3f' % (k, (k + 1) % L, step[k], turn[k], turn[(k + 1) % L]) for k in range(L) if step[k] < 1.6))
    is5 = (part[T] == 5).all(1); t5 = np.nonzero(is5)[0]; A, B, C = (P[T[t5][:, i]] for i in range(3))
    e = np.stack([np.linalg.norm(B - A, axis=1), np.linalg.norm(C - B, axis=1), np.linalg.norm(A - C, axis=1)], 1); lo = e.max(1); h = np.linalg.norm(np.cross(B - A, C - A), axis=1) / lo
    pos = {int(r): k for k, r in enumerate(cp)}
    for k in np.nonzero((h / lo < 0.08) & (lo > 10.0))[0]:
        q = T[t5[k]]; ks = sorted(pos[int(r)] for r in q if int(r) in pos)
        print('   sliver %d: on copies %s, turns %s; x %s, y %s, z %s head-file mm' % (int(t5[k]), ks, [round(float(turn[j]), 3) for j in ks], *[[round(float(Q[j][a]), 1) for j in ks] for a in range(3)]))
    print('   all 35 turns in the rows\' order: ' + ' '.join('%.3f' % t for t in turn))
