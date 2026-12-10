# B5929 (6), film page row 13, a read by files, no bar, no light, no lip hiding the row: at the laugh's peak, level from the front along the head file's z,
# how wide the upper teeth's draw stands against the lip loop's width, and the room at each end. The page counts lit px on a drawn still; this is the draw's own extent.
# usage: python3 -B t2_row13.py <dir of glbio.py> <head.glb> <fit.json>   (the loop: the points of the skin's open edges, _PART 0 triangles alone, in a box about the mouth: |x| < 45, y -105 to -78, z > 5 mm at rest)
import sys, json, numpy as np; sys.path.insert(0, sys.argv[1]); import glbio
g, b = glbio.load(sys.argv[2]); H = glbio.read_draw(g, b, 'head'); U = glbio.read_draw(g, b, 'teeth_upper')
w = json.load(open(sys.argv[3]))['faces']['laugh']
def posed(D, w): 
    P = D['attrs']['POSITION'].astype(float) * 1000
    for n, t in zip(D['names'], D['targets']):
        if n in w: P = P + w[n] * t.reshape(-1, 3) * 1000
    return P
pt = np.round(H['attrs']['_PART'][:, 0]).astype(int); tp = pt[H['idx']]
S = H['idx'][(tp == 0).all(1)]; R = H['attrs']['POSITION'] * 1000
E_ = np.sort(np.concatenate([S[:, [0, 1]], S[:, [1, 2]], S[:, [2, 0]]]), axis=1); ue, cnt = np.unique(E_, axis=0, return_counts=True)
band = ue[cnt == 1]; inb = lambda i: (abs(R[i, 0]) < 45) & (R[i, 1] > -105) & (R[i, 1] < -78) & (R[i, 2] > 5)
band = band[inb(band[:, 0]) & inb(band[:, 1])]
par = {}
def find(x):
    while par.setdefault(x, x) != x: par[x] = par[par[x]]; x = par[x]
    return x
for u, v in band: par[find(int(u))] = find(int(v))
roots = np.array([find(int(u)) for u in band[:, 0]]); big = max(set(roots), key=lambda r: (roots == r).sum())
allp = len(np.unique(band)); band = band[roots == big]; loop = np.unique(band)
print('   open edges of the skin in the box: %d points in %d chains; the longest chain is taken as the lip loop: %d points, at rest x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f mm (the fit\'s report: 81 points, box -36.5 -92.1 16.6 to 37.4 -87.7 32.4)' % (allp, len(set(roots)), len(loop), R[loop, 0].min(), R[loop, 0].max(), R[loop, 1].min(), R[loop, 1].max(), R[loop, 2].min(), R[loop, 2].max()))
print('%s, laugh %s' % (sys.argv[2].split('/')[-1], json.dumps(w)))
print('   open edges of the skin in the box %d; their points %d; the upper teeth\'s draw: %d points, shapes %s' % (len(band), len(loop), len(U['attrs']['POSITION']), U['names']))
for name, ww in (('at rest', {}), ('at the laugh\'s peak', w)):
    L = posed(H, ww)[loop]; T = posed(U, ww)
    l0, l1 = L[:, 0].min(), L[:, 0].max(); t0, t1 = T[:, 0].min(), T[:, 0].max(); W = l1 - l0
    print('   %s: the loop x %.2f to %.2f mm (width %.2f); the upper row x %.2f to %.2f (width %.2f, %.3f of the loop\'s); room at his right end %.2f mm (%.3f), at his left end %.2f mm (%.3f)' % (name, l0, l1, W, t0, t1, t1 - t0, (t1 - t0) / W, t0 - l0, (t0 - l0) / W, l1 - t1, (l1 - t1) / W))
