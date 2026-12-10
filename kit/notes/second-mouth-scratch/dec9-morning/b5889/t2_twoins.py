# B5929 (6), line 3c, a read by files, no bar: the head's own two film files (the fits' inputs), their skin at his right mouth corner: rest and the steps of some shapes.
# usage: python3 -B t2_twoins.py <dir of glbio.py> <older in.glb> <newer in.glb> shape,shape,...   (box in head-file mm: x -45..-27, y -100..-83, z 8..28; points paired by the nearest at rest)
import sys, numpy as np; sys.path.insert(0, sys.argv[1]); import glbio
def big(p):
    g, b = glbio.load(p); best = None
    for n in g['nodes']:
        if 'mesh' not in n: continue
        m = g['meshes'][n['mesh']]; pr = m['primitives'][0]
        if not pr.get('targets'): continue
        c = g['accessors'][pr['attributes']['POSITION']]['count']
        if best is None or c > best[0]: best = (c, n.get('name'))
    D = glbio.read_draw(g, b, best[1]); return best[1], D['attrs']['POSITION'] * 1000, {k: v.reshape(-1, 3) * 1000 for k, v in zip(D['names'], D['targets'])}, D['idx']
na, PA, TA, IA = big(sys.argv[2]); nb, PB, TB, IB = big(sys.argv[3])
print('older %s: draw %s, %d points, %d triangles, %d shapes; newer %s: draw %s, %d points, %d triangles, %d shapes' % (sys.argv[2].split('/')[-1], na, len(PA), len(IA), len(TA), sys.argv[3].split('/')[-1], nb, len(PB), len(IB), len(TB)))
box = np.where((PB[:, 0] > -45) & (PB[:, 0] < -27) & (PB[:, 1] > -100) & (PB[:, 1] < -83) & (PB[:, 2] > 8) & (PB[:, 2] < 28))[0]
near = np.array([np.argmin(((PA - PB[i]) ** 2).sum(1)) for i in box]); dr = np.linalg.norm(PA[near] - PB[box], axis=1)
print('   in the box: %d points of the newer; the nearest point of the older at rest: %d of them at under 0.001 mm, the farthest %.3f mm' % (len(box), (dr < 1e-3).sum(), dr.max()))
same = dr < 1e-3
for n in sys.argv[4].split(','):
    e = np.linalg.norm(TA[n][near] - TB[n][box], axis=1)
    sa = np.linalg.norm(TA[n][near], axis=1); sb = np.linalg.norm(TB[n][box], axis=1)
    print('   the step of %-18s on the %d paired points: differs by over 0.001 mm at %d, the most %.3f mm; the step\'s own largest length there: older %.3f, newer %.3f mm' % (n, same.sum(), (e[same] > 1e-3).sum(), e[same].max() if same.any() else 0, sa[same].max(), sb[same].max()))
