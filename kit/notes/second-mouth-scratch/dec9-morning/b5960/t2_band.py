#!/usr/bin/env python3
"""SCRATCH t2_band.py <glbio dir> <piece npz> <label=fitted glb>...: B5960 (5), line 4 by files, whose cut the slivers of part 5 are.
A read by files at rest; nothing is written. In a fitted head file the piece's part 5 holds (a) the hollow's own triangles, as
the piece's model wrote them (make_piece.py), and (b) the band my fit sews between its copies of the lip loop's points and the
hollow's first ring (fit_mouth.py, step 5). A copy of a loop point stands on a skin point (0.000 mm at rest, unless a crack's tip
or a zig drew it in). So: a part-5 triangle with one or two corners on copies is the band's; with none, the hollow's own.
A sliver here: height under 0.08 of a longest edge over 10 mm (the same count as t2_part5.py)."""
import sys, numpy as np
sys.path.insert(0, sys.argv[1]); import glbio

def sliv(P, T):
    A, B, C = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
    e = np.stack([np.linalg.norm(B - A, axis=1), np.linalg.norm(C - B, axis=1), np.linalg.norm(A - C, axis=1)], 1)
    lo = e.max(1); h = np.linalg.norm(np.cross(B - A, C - A), axis=1) / np.maximum(lo, 1e-12)
    return lo, h, (h / np.maximum(lo, 1e-12) < 0.08) & (lo > 10.0)

z = np.load(sys.argv[2], allow_pickle=True); v = z['v'].astype(float); f = z['f']; pp = z['part']; ring = z['ring']
T5 = f[(pp[f] == 5).all(1)]
print('the piece before any fit (%s): points %d, triangles %d; part 5: points %d, triangles %d; its first ring %d points; span of v %s' % (sys.argv[2], len(v), len(f), int((pp == 5).sum()), len(T5), int((ring == 1).sum()), np.round(v.max(0) - v.min(0), 3).tolist()))
unit = 1000.0 if (v.max(0) - v.min(0)).max() < 1.0 else 1.0
lo, h, s = sliv(v * unit, T5)
print('   its part-5 triangles as the model wrote them, in the piece\'s own size (x %g to mm): slivers %d of %d; the least height over the longest edge %.3f; longest edge %.1f to %.1f mm' % (unit, int(s.sum()), len(T5), float((h / lo).min()), lo.min(), lo.max()))

for kv in sys.argv[3:]:
    n, p = kv.split('=', 1); D = glbio.read_draw(*glbio.load(p), 'head'); P = D['attrs']['POSITION'].astype(float); part = D['attrs']['_PART'].reshape(-1).astype(int); T = D['idx'].reshape(-1, 3)
    if np.abs(P).max() < 2.0: P = P * 1000.0
    is5 = (part[T] == 5).all(1); t5 = np.nonzero(is5)[0]; skin = P[part == 0]
    p5 = np.nonzero(part == 5)[0]
    d = np.array([np.linalg.norm(skin - P[i], axis=1).min() for i in p5]); copy = np.zeros(len(P), bool); copy[p5[d < 1e-3]] = True
    # the second rule (film, where a knob can draw a copy off the skin's edge): the fit writes its copies last, so the copies
    # are the last L part-5 rows, L = the file's part-5 points less the model's
    Lc = len(p5) - int((pp == 5).sum()); last = p5[-Lc:]; off = d[-Lc:]
    print('%s: by rows: the last %d part-5 rows (%d to %d, one run: %s) are the loop\'s copies; on a skin point %d; off it %d (%s mm off, rows %s)' % (n, Lc, last.min(), last.max(), bool((np.diff(last) == 1).all()), int((off < 1e-3).sum()), int((off >= 1e-3).sum()), np.round(off[off >= 1e-3], 2).tolist(), last[off >= 1e-3].tolist()))
    copy[:] = False; copy[last] = True
    nc = copy[T[t5]].sum(1); lo, h, s = sliv(P, T[t5])
    print('%s: part 5: points %d, of them on a skin point (under 0.001 mm; the loop\'s copies) %d, the others %d; triangles %d: with 0 copies %d, 1 copy %d, 2 copies %d, 3 copies %d' % (n, len(p5), int(copy[p5].sum()), int((~copy[p5]).sum()), len(t5), *[int((nc == k).sum()) for k in range(4)]))
    print('   slivers %d: in the band (1 or 2 copies) %d, in the hollow\'s own (0 copies) %d, all copies %d' % (int(s.sum()), int((s & (nc >= 1) & (nc <= 2)).sum()), int((s & (nc == 0)).sum()), int((s & (nc == 3)).sum())))
    for k in np.nonzero(s)[0]:
        q = T[t5[k]]; c = copy[q]; cp = P[q[c]]; ot = P[q[~c]]
        gap = float(np.linalg.norm(cp[0] - cp[1])) if len(cp) == 2 else (float(np.linalg.norm(ot[0] - ot[1])) if len(ot) == 2 else -1)
        print('      triangle %d: copies %d; longest edge %.2f mm, height %.3f mm; its short edge %.3f mm lies between two %s; depth z of its copies %s, of its other points %s head-file mm' % (int(t5[k]), int(c.sum()), lo[k], h[k], gap, 'copies (two loop points side by side)' if len(cp) == 2 else 'ring points', np.round(cp[:, 2], 1).tolist(), np.round(ot[:, 2], 1).tolist()))
    thin = h < 0.05
    for k in np.nonzero(thin)[0]:
        q = T[t5[k]]; print('      of no height (under 0.05 mm) triangle %d: copies %d; longest edge %.2f mm, height %.4f mm; its points x %s, y %s, z %s' % (int(t5[k]), int(copy[q].sum()), lo[k], h[k], np.round(P[q][:, 0], 1).tolist(), np.round(P[q][:, 1], 1).tolist(), np.round(P[q][:, 2], 1).tolist()))
    band = (nc >= 1) & (nc <= 2)
    print('   the band whole: %d triangles, longest edge %.1f to %.1f mm (median %.1f); the hollow\'s own: %d triangles, slivers %d' % (int(band.sum()), lo[band].min(), lo[band].max(), float(np.median(lo[band])), int((nc == 0).sum()), int((s & (nc == 0)).sum())))
