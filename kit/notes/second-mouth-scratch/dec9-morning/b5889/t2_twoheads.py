# B5929 (6), line 3c, a read by files, no bar: what differs in the draw "head" between two film files of Donnie, in all and in a box at his right mouth corner.
# usage: python3 -B t2_twoheads.py <dir of glbio.py> <older.glb> <newer.glb>   (box in head-file mm: x -45..-27, y -100..-83, z 8..28)
import sys, numpy as np; sys.path.insert(0, sys.argv[1]); import glbio
A = glbio.read_draw(*glbio.load(sys.argv[2]), 'head'); B = glbio.read_draw(*glbio.load(sys.argv[3]), 'head')
PA = A['attrs']['POSITION'] * 1000; PB = B['attrs']['POSITION'] * 1000
print('%s against %s, the draw head' % (sys.argv[2].split('/')[-1] + ' (older)', sys.argv[3].split('/')[-1] + ' (newer)'))
print('   points %d and %d; triangles %d and %d; the same triangle list: %s; attributes %s | %s' % (len(PA), len(PB), len(A['idx']), len(B['idx']), A['idx'].shape == B['idx'].shape and bool((A['idx'] == B['idx']).all()), sorted(A['attrs']), sorted(B['attrs'])))
box = (PB[:, 0] > -45) & (PB[:, 0] < -27) & (PB[:, 1] > -100) & (PB[:, 1] < -83) & (PB[:, 2] > 8) & (PB[:, 2] < 28)
d = np.linalg.norm(PA - PB, axis=1)
print('   rest: points that differ by over 0.001 mm: %d of %d, the most %.3f mm; in the box (%d points): %d, the most %.3f mm' % ((d > 1e-3).sum(), len(d), d.max(), box.sum(), (d[box] > 1e-3).sum(), d[box].max() if box.any() else 0))
for k in sorted(set(A['attrs']) & set(B['attrs'])):
    if k == 'POSITION' or A['attrs'][k].shape != B['attrs'][k].shape: continue
    e = np.abs(A['attrs'][k] - B['attrs'][k]).reshape(len(PA), -1).max(1)
    print('   attribute %s: points that differ: %d, in the box %d, the most %.4f' % (k, (e > 1e-6).sum(), (e[box] > 1e-6).sum(), e.max()))
TA = dict(zip(A['names'], A['targets'])); TB = dict(zip(B['names'], B['targets']))
print('   shapes %d and %d; names only in the older %s; only in the newer %s' % (len(TA), len(TB), sorted(set(TA) - set(TB)), sorted(set(TB) - set(TA))))
rows = []
for n in TB:
    if n not in TA: continue
    e = np.linalg.norm((TA[n].reshape(-1, 3) - TB[n].reshape(-1, 3)) * 1000, axis=1)
    if (e > 1e-3).any(): rows.append((e[box].max() if box.any() else 0, n, (e > 1e-3).sum(), e.max(), (e[box] > 1e-3).sum()))
print('   shapes whose step differs at a point by over 0.001 mm: %d of %d' % (len(rows), len(TB)))
for bm, n, c, m, cb in sorted(rows, reverse=True)[:14]: print('      %-22s points %5d, the most %.3f mm; in the box %4d, the most %.3f mm' % (n, c, m, cb, bm))
if len(sys.argv) > 4:
    w = dict(x.split('=') for x in sys.argv[4].split(',')); QA = PA.copy(); QB = PB.copy()
    for n, v in w.items(): QA += float(v) * TA[n].reshape(-1, 3) * 1000; QB += float(v) * TB[n].reshape(-1, 3) * 1000
    e = np.linalg.norm(QA - QB, axis=1); i = np.where(box)[0][np.argsort(-e[box])[:6]]
    print('   posed by %s alone: points that differ by over 0.001 mm: %d, in the box %d, the most in the box %.3f mm' % (sys.argv[4], (e > 1e-3).sum(), (e[box] > 1e-3).sum(), e[box].max()))
    for j in i: print('      point %5d at rest %7.2f %7.2f %7.2f mm: older to newer moves %+.3f %+.3f %+.3f mm' % (j, PB[j, 0], PB[j, 1], PB[j, 2], *(QB[j] - QA[j])))
pt = np.round(B['attrs']['_PART'][:, 0]).astype(int)
print('   by the mark _PART (5 is the mouth\'s piece), rest: ' + '; '.join('part %d: %d of %d points differ, the most %.3f mm' % (k, (d[pt == k] > 1e-3).sum(), (pt == k).sum(), d[pt == k].max()) for k in sorted(set(pt))))
if len(sys.argv) > 4:
    print('   by the mark, posed as above, in the box: ' + '; '.join('part %d: %d of %d points differ, the most %.3f mm' % (k, (e[box & (pt == k)] > 1e-3).sum(), (box & (pt == k)).sum(), e[box & (pt == k)].max()) for k in sorted(set(pt[box]))))
    for n in w:
        s = np.linalg.norm((TA[n].reshape(-1, 3) - TB[n].reshape(-1, 3)) * 1000, axis=1)
        print('   the step of %s: ' % n + '; '.join('part %d: %d points differ, the most %.3f mm' % (k, (s[pt == k] > 1e-3).sum(), s[pt == k].max()) for k in sorted(set(pt)) if (s[pt == k] > 1e-3).any()))
