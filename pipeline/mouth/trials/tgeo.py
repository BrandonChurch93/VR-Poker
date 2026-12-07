# tgeo.py <fitted glb> <fit json> <face> [yaw degrees, default 46.27]: B2676 (2), the tongue across, read from the file (no draw). With the face on: the
# tongue's and the lower row's reach in the head's x (the man's left is +), in z (forward is +) and y, and their reach on the picture's level axis of an eye
# standing <yaw> degrees to the man's right (picture x = x cos yaw + z sin yaw, mm): how far the lower row's far end stands past the tongue's far end.
import sys, json, math, numpy as np
sys.path.insert(0, 'pipeline/mouth'); import glbio
g, b = glbio.load(sys.argv[1]); d = glbio.read_draw(g, b, 'head'); A = d['attrs']; P = A['POSITION'].astype(float).copy()
fit = json.load(open(sys.argv[2])); face = fit['faces'][sys.argv[3]]; yaw = math.radians(float(sys.argv[4]) if len(sys.argv) > 4 else 46.27)
for k, v in face.items():
    if k in d['names']: P += v * d['targets'][d['names'].index(k)]
part = np.round(A['_PART'][:, 0]).astype(int); P *= 1000; px = P[:, 0] * math.cos(yaw) + P[:, 2] * math.sin(yaw)
def r(m, a): return '%.1f to %.1f' % (a[m].min(), a[m].max())
t, l = part == 3, part == 2; top = t & (P[:, 1] > np.percentile(P[t, 1], 60))
print('TGEO %s %s: tongue x %s, z %s, y %s (%d points); lower row x %s, z %s, y %s; lower row tops front middle z %.1f; on the eye\'s level axis: tongue %s (its top points %s), lower row %s: the row stands %.1f mm past the tongue at the far end, the tongue %.1f mm past the row at the near end'
      % (sys.argv[1].split('/')[-2], sys.argv[3], r(t, P[:, 0]), r(t, P[:, 2]), r(t, P[:, 1]), t.sum(), r(l, P[:, 0]), r(l, P[:, 2]), r(l, P[:, 1]), P[l & (np.abs(P[:, 0]) < 6), 2].max(), r(t, px), r(top, px), r(l, px), px[l].max() - px[t].max(), px[l].min() - px[t].min()))
# the tongue by slices of z: half width and top
zs = np.linspace(P[t, 2].min(), P[t, 2].max(), 7)
for a_, b_ in zip(zs[:-1], zs[1:]):
    m = t & (P[:, 2] >= a_) & (P[:, 2] <= b_)
    ll = l & (P[:, 2] >= a_) & (P[:, 2] <= b_)
    print('   z %.1f to %.1f: tongue x %s, top y %.1f; lower row inner |x| least %s' % (a_, b_, r(m, P[:, 0]), P[m, 1].max(), ('%.1f' % np.abs(P[ll, 0]).min()) if ll.any() else 'none here'))
