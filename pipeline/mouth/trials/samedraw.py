# samedraw.py <glb a> <glb b>: are two fitted heads the same to the eye of a draw? For the node `head`: every attribute, the triangles and every shape
# compared number by number; attributes that differ are named with their largest difference. Used when a mend touches only what a test reads
# (the piece's tangents, the numbers in extras) to show the draw's own numbers stand as they were.
import sys, numpy as np
sys.path.insert(0, 'pipeline/mouth'); import glbio
a, b = [glbio.read_draw(*glbio.load(p), 'head') for p in sys.argv[1:3]]
print('points', len(a['attrs']['POSITION']), len(b['attrs']['POSITION']), 'triangles', len(a['idx']), len(b['idx']), 'same triangles', a['idx'].shape == b['idx'].shape and bool((a['idx'] == b['idx']).all()))
for k in sorted(set(a['attrs']) | set(b['attrs'])):
    x, y = a['attrs'].get(k), b['attrs'].get(k)
    if x is None or y is None or x.shape != y.shape: print(' ', k, 'not in both or of another size'); continue
    d = np.abs(x - y); print(' ', k, 'same' if d.max() == 0 else 'differs at %d points, most %.4f' % (int((d.max(1) > 0).sum()), d.max()))
print('shapes', len(a['targets']), len(b['targets']), 'same' if len(a['targets']) == len(b['targets']) and all(x.shape == y.shape and (x == y).all() for x, y in zip(a['targets'], b['targets'])) else 'differ')
tn = [(x is None) == (y is None) and (x is None or (x.shape == y.shape and (x == y).all())) for x, y in zip(a['targetNormals'], b['targetNormals'])]
print("shapes' normals", 'same' if all(tn) else 'differ')
ma, mb = a['prim'].get('material'), b['prim'].get('material'); print('material', ma, mb)
