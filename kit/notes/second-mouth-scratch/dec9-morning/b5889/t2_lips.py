"""SCRATCH t2_lips.py (B5905 (6), a read, no bar): the skin of Donnie's lips in three film head files, by files alone: the head's own file that the fit reads (in), the film file on which
clause (c) took 0 px (old) and the base's film file on which it takes 22 px (base). Skin = points of the draw head with _PART 0 (in the head's own file: every point of the draw head that
lies on no triangle of the old inside is not told apart, so there the read is of all points). The box: |x| < 40 mm, y -100 to -78 mm, z > 5 mm (head-file mm).
For each skin point of base in the box: how far the nearest skin point of the other file stands at rest, and with jawOpen at 0.1 and 0.2 (rest + w x the shape's step), in head-file mm.
  python3 -B t2_lips.py <glbio dir> <in.glb> <old.glb> <base.glb>"""
import sys, numpy as np
sys.path.insert(0, sys.argv[1]); import glbio
def load(p):
    g, b = glbio.load(p); D = glbio.read_draw(g, b, 'head'); A = D['attrs']; P = A['POSITION'].astype(float)
    part = np.round(A['_PART'][:, 0]).astype(int) if '_PART' in A else np.zeros(len(P), int)
    j = D['names'].index('jawOpen') if 'jawOpen' in D['names'] else None
    return P, part, (D['targets'][j].reshape(-1, 3) if j is not None else np.zeros_like(P)), len(D['names'])
names = ('in', 'old', 'base'); F = {n: load(p) for n, p in zip(names, sys.argv[2:5])}
box = lambda P: (np.abs(P[:, 0]) < 0.040) & (P[:, 1] > -0.100) & (P[:, 1] < -0.078) & (P[:, 2] > 0.005)
for n in names:
    P, part, J, k = F[n]; s = (part == 0) & box(P); print('%s: %d points in the draw head, %d shapes, skin points in the box %d; parts in the file %s' % (n, len(P), k, int(s.sum()), sorted(set(part.tolist()))))
Pb, pb, Jb, _ = F['base']; sb = (pb == 0) & box(Pb)
for n in ('old', 'in'):
    P, part, J, _ = F[n]; s = (part == 0) & (np.abs(P[:, 0]) < 0.05) & (P[:, 1] > -0.11) & (P[:, 1] < -0.07)
    for w in (0.0, 0.1, 0.2):
        A = Pb[sb] + w * Jb[sb]; B = P[s] + w * J[s]; d = np.sqrt(((A[:, None, :] - B[None, :, :]) ** 2).sum(2)).min(1) * 1000
        print('  base against %s, jawOpen %.1f: of %d skin points of base in the box, the nearest skin point of %s stands 0.000 mm off at %d, over 0.05 mm at %d, over 0.5 mm at %d; median %.3f, most %.3f mm' % (n, w, len(d), n, int((d < 5e-4).sum()), int((d > 0.05).sum()), int((d > 0.5).sum()), float(np.median(d)), float(d.max())))
