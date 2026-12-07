# shapediff.py <glb a> <glb b>: which shapes of the node `head` differ between two fitted heads of the same points: per shape the points that differ,
# their parts, and the farthest difference in mm.
import sys, numpy as np
sys.path.insert(0, 'pipeline/mouth'); import glbio
a, b = [glbio.read_draw(*glbio.load(p), 'head') for p in sys.argv[1:3]]
part = np.round(a['attrs']['_PART'][:, 0]).astype(int)
for nm, x, y in zip(a['names'], a['targets'], b['targets']):
    d = np.linalg.norm(x - y, axis=1); m = d > 0
    if m.any(): print('  %s: %d points differ, parts %s, farthest %.2f mm' % (nm, int(m.sum()), dict(zip(*[v.tolist() for v in np.unique(part[m], return_counts=True)])), d.max() * 1000))
