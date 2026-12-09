# SCRATCH six3.py (a READ, no build): the piece's points that sit on the six skin points in the older line's film db9ba1f1, and where the points of the same index stand in the fitted newer film 1b847a62.
import sys, json, numpy as np
exec(open('/tmp/s100/lump.py').read().split("raw, fit = sys.argv[1], sys.argv[2]")[0])
Pa, Ua, Ta, Fa, _ = head('/tmp/s100/tip.film.glb'); Pb, Ub, Tb, Fb, _ = head('/tmp/s100/fs1e.film.glb')
six = [1846, 7688, 7689, 2158, 2111, 2227]
print("same faces in both files:", Fa.shape == Fb.shape and bool((Fa == Fb).all()), "| same UV:", bool(np.abs(Ua - Ub).max() < 1e-9), "| skin points 0 to 11730 at rest, greatest distance between the files:", round(float(np.linalg.norm(Pa[:11731] - Pb[:11731], axis=1).max()), 3), "mm; the six:", np.linalg.norm(Pa[six] - Pb[six], axis=1).round(3).tolist())
for s in six:
    on = [int(i) for i in range(11731, len(Pa)) if np.linalg.norm(Pa[i] - Pa[s]) < 1e-3]
    for i in on:
        d = Pb[i] - Pa[i]; big = sorted(((float(np.linalg.norm(Tb[n][i] - Tb[n][s])), n) for n in Tb), reverse=True)[:2]
        print(f" skin {s} at {Pb[s].round(2).tolist()}: piece point {i} sat on it in db9ba1f1; in 1b847a62 it stands at {Pb[i].round(2).tolist()}, {np.linalg.norm(Pb[i]-Pb[s]):.3f} mm off the skin point (moved {d.round(3).tolist()}); its shape steps against the skin point's, greatest: {[(n, round(v,3)) for v, n in big]}")
# all piece-side points of the head mesh that sat on a skin point in db9ba1f1 and do not in 1b847a62
from scipy.spatial import cKDTree
ta = cKDTree(Pa[:11731]); tb = cKDTree(Pb[:11731]); da, _ = ta.query(Pa[11731:]); db, _ = tb.query(Pb[11731:])
print(f"points 11731 on (768): on a skin point at rest in db9ba1f1 {int((da < 1e-3).sum())}, in 1b847a62 {int((db < 1e-3).sum())}; on one in the older and off in the newer: {(np.nonzero((da < 1e-3) & (db >= 1e-3))[0] + 11731).tolist()}; their distance off {db[(da < 1e-3) & (db >= 1e-3)].round(3).tolist()}")
mv = np.linalg.norm(Pb[11731:] - Pa[11731:], axis=1); print(f"points 11731 on, moved at rest between the two files by over 0.01 mm: {int((mv > 0.01).sum())}, greatest {mv.max():.2f} mm")
