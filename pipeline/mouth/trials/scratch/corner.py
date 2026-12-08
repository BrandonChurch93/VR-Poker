import sys, json, numpy as np
sys.path.insert(0, '.')
import glbio, look as L
from matplotlib.path import Path
tier, face, view, glb = sys.argv[1:5]; lo, hi = int(sys.argv[5]), int(sys.argv[6]); rings = [int(x) for x in sys.argv[7].split(',')]
fit = json.load(open('fit/sal.json'))
if "seat" in fit: L.DIST = fit["seat"]["distanceM"]; L.VIEWS["seat"] = (fit["seat"]["yawDegrees"], fit["seat"]["upM"], 3.0)
g, b = glbio.load(glb); d = glbio.read_draw(g, b, 'head')
part = np.round(d['attrs']['_PART'][:, 0]).astype(int); F = d['idx'].astype(np.int64)
mi = d['mesh']['extras']['mouthInside']; n = mi['loopPoints']; N = len(part); loop = np.arange(N - n, N); first = N - mi['points']
P = L.posed(d, fit['faces'].get(face, {}))
ids, depth, front, (sx, sy, zc, mm) = L.raster(P, F, P[loop].mean(0), view)
poly = Path(np.stack([sx[loop], sy[loop]], -1))
print('px per mm', mm, 'loop points', n)
for k in range(lo, hi + 1):
    i = loop[k % n]; print(' loop %3d px (%.2f, %.2f) depth %.2f  mm (%.1f, %.1f, %.1f)' % (k, sx[i], sy[i], zc[i] * 1000, *(P[i] * 1000)))
for r in rings:
    i = first + r; print(' ring %4d px (%.2f, %.2f) depth %.2f  mm (%.1f, %.1f, %.1f) inside outline %s' % (r, sx[i], sy[i], zc[i] * 1000, *(P[i] * 1000), poly.contains_point((sx[i], sy[i]))))
