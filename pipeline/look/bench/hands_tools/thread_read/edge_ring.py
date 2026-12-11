# edge_ring.py: arithmetic on HELD files, nothing run on a page, no picture opened. Which ring of the cloth does the hem's found line lie on?
# The found line's points (lines400.txt: the standing still at rest, frame 400, three stretches a cuff) against the seen place of each ring of
# the standing tree's corners (proj.mjs's corners.json): the distance in px from each point to the ring's seen line (the nearest place on the
# line through its corners that face the eye, in order round the arm), unsigned. Least, median, greatest a stretch.
import json, numpy as np
T = '/tmp/wp/thr2'
L4 = dict(l.strip().split('|') for l in open(T + '/lines400.txt') if '|' in l)
def dist(p, poly):
    best = (1e9, None)
    for a, b in zip(poly[:-1], poly[1:]):
        ab = b - a; t = np.clip(((p - a) * ab).sum() / ((ab * ab).sum() + 1e-12), 0, 1); c = a + t * ab; d = np.linalg.norm(p - c)
        if d < best[0]: best = (d, c)
    return best
for tier, keys in (('rough', (('right', 'right_hand'), ('left', 'left_hand'))), ('film', (('right', 'right_denim_cuff'), ('left', 'left_denim_cuff')))):
    C = json.load(open(T + '/op_%s/corners.json' % tier))['meshes']; A = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier))
    for side, key in keys:
        R = np.array(C[key]['rows']); u = R[:, 1]; vf = R[:, 2]; X = R[:, 3:5]; face = R[:, 6]
        cloth = np.ones(len(R), bool) if not A[key].get('part') else np.array(A[key]['part']['v']).round() == 1
        vs = (1 - vf) if tier == 'film' else (0.9798 - vf) / 0.67; vr = vs.round(4)
        ring = lambda v: np.where(cloth & (np.abs(vr - v) < 0.00015))[0]
        rv = [v for v in sorted(np.unique(vr[cloth])) if len(ring(v)) >= 20 and 0.15 < v < 0.206]
        for st in ('first', 'middle', 'last'):
            pts = np.array([[float(z) for z in p.split(',')] for p in L4['%s, %s' % (side, st)].split(';')]); out = []
            for v in rv:
                q = ring(v); q = q[np.argsort(u[q])]; q = q[face[q] > 0]; poly = X[q]; ds = [dist(p, poly)[0] for p in pts]
                out.append('v %.4f: %.1f, %.1f, %.1f' % (v, min(ds), np.median(ds), max(ds)))
            print('%s %s, %s (%d points): %s' % (tier, side, st, len(pts), ' | '.join(out)))
