# B5929 (6), line 8, a read by files: the step in y of four shapes on the upper lip's middle in the head's own two film files (box at rest, head-file mm: x -13.5 to 13.1, y -86 to -79, z over 34; paired at rest under 0.001 mm).
# usage: python3 -B t2_lipstep.py <dir of glbio.py> <older in> <newer in>
import sys, numpy as np; sys.path.insert(0, sys.argv[1]); import glbio
def rd(p):
    D = glbio.read_draw(*glbio.load(p), 'head'); return D['attrs']['POSITION'].astype(float) * 1000, {n: t.reshape(-1, 3) * 1000 for n, t in zip(D['names'], D['targets'])}
IA, UA = rd(sys.argv[2]); IB, UB = rd(sys.argv[3])
box = np.where((IB[:, 0] > -13.5) & (IB[:, 0] < 13.1) & (IB[:, 1] > -86) & (IB[:, 1] < -79) & (IB[:, 2] > 34))[0]
ia = np.array([np.argmin(((IA - p) ** 2).sum(1)) for p in IB[box]]); ok = np.linalg.norm(IA[ia] - IB[box], axis=1) < 1e-3
print('older %s, newer %s: points in the box %d, paired at rest %d' % (sys.argv[2].split('/')[-1], sys.argv[3].split('/')[-1], len(box), ok.sum()))
for n in ('mouthLowerDownLeft', 'mouthLowerDownRight', 'jawOpen', 'mouthSmileLeft'):
    a = UA[n][ia[ok]][:, 1]; b = UB[n][box[ok]][:, 1]
    print('   %s: the step in y, the older file %.2f mm in the mean (%.2f to %.2f); the newer file %.2f mm in the mean (%.2f to %.2f)' % (n, a.mean(), a.min(), a.max(), b.mean(), b.min(), b.max()))
