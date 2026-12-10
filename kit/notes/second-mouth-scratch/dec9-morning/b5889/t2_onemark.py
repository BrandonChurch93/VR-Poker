# B5929 (3)(a), a read by files, no bar: does the mark _PART of the one draw named teeth carry the two rows that the two draws teeth_upper and teeth_lower hold?
# usage: python3 -B t2_onemark.py <dir of glbio.py> <one-draw head.glb> <two-draw head.glb>
import sys, numpy as np; sys.path.insert(0, sys.argv[1]); import glbio
g, b = glbio.load(sys.argv[2]); D = glbio.read_draw(g, b, 'teeth'); pt = np.round(D['attrs']['_PART'][:, 0]).astype(int); I = np.asarray(D['idx']).reshape(-1, 3); tp = pt[I]
g2, b2 = glbio.load(sys.argv[3]); U = glbio.read_draw(g2, b2, 'teeth_upper'); L = glbio.read_draw(g2, b2, 'teeth_lower')
T = {n: x.reshape(-1, 3) for n, x in zip(D['names'], D['targets'])}; P = D['attrs']['POSITION']
print('%s against %s' % (sys.argv[2].split('/')[-1], sys.argv[3].split('/')[-1]))
print('   the one draw: %d points, marked 1: %d, marked 2: %d, any other mark: %d; the two draws: upper %d points, lower %d' % (len(pt), (pt == 1).sum(), (pt == 2).sum(), ((pt != 1) & (pt != 2)).sum(), len(U['attrs']['POSITION']), len(L['attrs']['POSITION'])))
print('   triangles %d; all three corners of one mark: %d (mark 1: %d, mark 2: %d); the two draws: upper %d, lower %d' % (len(I), (tp.min(1) == tp.max(1)).sum(), (tp == 1).all(1).sum(), (tp == 2).all(1).sum(), np.asarray(U['idx']).size // 3, np.asarray(L['idx']).size // 3))
print('   rest points, the marked part against the draw of the two, largest difference: upper %.6f mm, lower %.6f mm' % (np.abs(P[pt == 1] - U['attrs']['POSITION']).max() * 1000, np.abs(P[pt == 2] - L['attrs']['POSITION']).max() * 1000))
print('   shapes: the one draw %d, the upper draw %d, the lower draw %d; steps of the shapes each draw holds, the marked part against it, largest difference: upper %.6f mm, lower %.6f mm' % (len(T), len(U['names']), len(L['names']),
      max(np.abs(T[n][pt == 1] - x.reshape(-1, 3)).max() for n, x in zip(U['names'], U['targets'])) * 1000, max(np.abs(T[n][pt == 2] - x.reshape(-1, 3)).max() * 1000 for n, x in zip(L['names'], L['targets']))))
print('   on the points marked 1, the largest step of a shape the upper draw does not hold: %.6f mm; on the points marked 2, of a shape the lower draw does not hold: %.6f mm' % (
      max([np.abs(T[n][pt == 1]).max() for n in T if n not in U['names']] or [0]) * 1000, max([np.abs(T[n][pt == 2]).max() for n in T if n not in L['names']] or [0]) * 1000))
