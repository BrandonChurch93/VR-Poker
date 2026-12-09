# SCRATCH six.py (the head's builder's find of 4:02 PM; a READ, no build): on the fitted film 1b847a62 the skin's loop points round the mouth that carry no point of the piece at rest:
# which they are (index in the fitted file, index in the raw head ecafd11e), where they stand at rest in the raw and in the fitted file, the nearest point of the piece and how far,
# whether a piece point stands on the skin point's RAW place, and the same gap in each shape of the laugh, the hold and the spoken mouth. Then the same count on the older line's film db9ba1f1.
import sys, json, numpy as np
from scipy.spatial import cKDTree
src = open('/tmp/s100/forecast.py').read()
exec(src.split("idx = np.array([rep[w] for w in chain])")[0].split("\n", 6)[6])
idx = np.array([rep[w] for w in chain]); off = [k for k, w in enumerate(chain) if w not in lw]
print("loop points with no piece point at rest:", len(off), "of", len(chain), "at loop places", off)
tp = cKDTree(P1[new]); t0 = cKDTree(P0)
names = sorted(T1.keys())
for k in off:
    i = idx[k]; r = match[i]; d, j = tp.query(P1[i]); pj = new[j]
    dr, jr = tp.query(P0[r])       # a piece point on the skin point's raw place?
    same = [q for q in np.nonzero(m)[0] if wid[q] == wid[i]]
    big = sorted(((float(np.linalg.norm(T1[n][i] - T1[n][pj])), n) for n in names), reverse=True)[:3]
    print(f" loop place {k}: fitted index {i} (welded with {same}), raw index {r}; raw rest {P0[r].round(2).tolist()}, fitted rest {P1[i].round(2).tolist()}, moved by the fit {np.linalg.norm(P1[i]-P0[r]):.3f} mm {(P1[i]-P0[r]).round(3).tolist()};"
          f" nearest piece point {pj} at {P1[pj].round(2).tolist()}, {d:.3f} mm away {(P1[pj]-P1[i]).round(3).tolist()}; nearest piece point to the RAW place {dr:.3f} mm; shapes in which the two part most: {[(n, round(v, 3)) for v, n in big]}")
# neighbours on the loop: are they moved by the fit too?
print("the loop round them (place, x, y at rest fitted, moved by the fit mm, piece point within 0.001 mm):")
for k in range(min(off) - 3, max(off) + 4):
    k %= len(chain); i = idx[k]; r = match[i]; d, _ = tp.query(P1[i]); print(f"  {k}: x {P1[i][0]:.2f} y {P1[i][1]:.2f} z {P1[i][2]:.2f} moved {np.linalg.norm(P1[i]-P0[r]):.3f} piece at {d:.3f}")
# piece points near the corner that sit on no skin point
ts = cKDTree(P1[np.nonzero(m)[0]]); dn, _ = ts.query(P1[new]); c = P1[idx[off]].mean(axis=0); near = np.nonzero(np.linalg.norm(P1[new] - c, axis=1) < 4)[0]
print(f"piece points within 4 mm of the six's middle {c.round(2).tolist()}: {len(near)}; of them on a skin point (0.001 mm): {(dn[near] < 1e-3).sum()}; the others' distance to the nearest skin point: {np.sort(dn[near][dn[near] >= 1e-3]).round(3).tolist()[:20]}")
