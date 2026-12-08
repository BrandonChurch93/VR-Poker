# where.py tier face view : which triangles of the piece are met outside the lips' outline, and where they are
import sys, json, numpy as np
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/mouth')
import glbio, look as L
from matplotlib.path import Path
tier, face, view = sys.argv[1:4]
fit = json.load(open('/home/user/workspace/VR-Poker/pipeline/mouth/fit/sal.json'))
if "seat" in fit: L.DIST = fit["seat"]["distanceM"]; L.VIEWS["seat"] = (fit["seat"]["yawDegrees"], fit["seat"]["upM"], 3.0)
g, b = glbio.load(sys.argv[4] if len(sys.argv) > 4 else f'/home/user/workspace/VR-Poker/public/assets/men/sal-head.{tier}.glb'); d = glbio.read_draw(g, b, 'head')
part = np.round(d['attrs']['_PART'][:, 0]).astype(int); F = d['idx'].astype(np.int64)
n = d['mesh']['extras']['mouthInside']['loopPoints']; N = len(part); loop = np.arange(N - n, N)
P = L.posed(d, fit['faces'].get(face, {}))
ids, depth, front, (sx, sy, zc, mm) = L.raster(P, F, P[loop].mean(0), view)
H, W = ids.shape
ys, xs = np.mgrid[0:H, 0:W]
inside = Path(np.stack([sx[loop], sy[loop]], -1)).contains_points(np.stack([xs.ravel() + .5, ys.ravel() + .5], -1)).reshape(H, W)
tp = part[F].max(1); seen = np.where(ids >= 0, tp[np.clip(ids, 0, None)], -1)
out = ~inside & (seen >= 1) & front
print(tier, face, view, 'px', int(out.sum()), 'window', W, H, 'loop box px', sx[loop].min().round(1), sx[loop].max().round(1), sy[loop].min().round(1), sy[loop].max().round(1))
first_piece = N - d['mesh']['extras']['mouthInside']['points']
for t in np.unique(ids[out]):
    m = out & (ids == t); yy, xx = np.nonzero(m)
    c = P[F[t]].mean(0) * 1000
    print(' tri', int(t), 'part', int(tp[t]), 'px', int(m.sum()), 'at px x %d..%d y %d..%d' % (xx.min(), xx.max(), yy.min(), yy.max()), 'mm (%.1f, %.1f, %.1f)' % tuple(c),
          'rows in piece', [int(v - first_piece) for v in F[t]], 'loop pts', [int(v - (N - n)) for v in F[t] if v >= N - n])
# what lies in front of those pixels when nothing is culled
ids2, depth2, front2, _ = L.raster(P, F, P[loop].mean(0), view, cull=False)
yy, xx = np.nonzero(out)
skin_back = (tp[ids2[yy, xx]] == 0) & ~front2[yy, xx]
skin_front = (tp[ids2[yy, xx]] == 0) & front2[yy, xx]
print(' with no culling, nearest at those px: skin turned away', int(skin_back.sum()), ', skin facing', int(skin_front.sum()), ', the piece itself', int((tp[ids2[yy, xx]] >= 1).sum()))
for t in np.unique(ids2[yy, xx][skin_back])[:6]:
    print('  skin tri', int(t), 'rows', F[t].tolist(), 'mm (%.1f, %.1f, %.1f)' % tuple(P[F[t]].mean(0) * 1000), 'px', int((ids2[yy, xx] == t).sum()))
