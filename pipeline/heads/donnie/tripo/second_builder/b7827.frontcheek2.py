# B7827 5 (iv), second sum: the seen skin that shares his point's x, y in
# the head's rest position (how far his point stands off the skin along
# the head's own forward), and the seen skin's reach. Own files; no start.
# usage: python3 -B b7827.frontcheek2.py <fit.npz> <out.json> hx hy hz
import json, sys
import numpy as np
z = np.load(sys.argv[1]); p = np.array([float(v) for v in sys.argv[3:6]])
X, Y, Z, cnt = z["x"], z["y"], z["z"], z["samples"]; seen = cnt > 0
out = {"hisPointHead_m": [float(v) for v in p], "seenSkinReach_m": {k: [round(float(a[seen].min()), 4), round(float(a[seen].max()), 4)] for k, a in (("x", X), ("y", Y), ("z", Z))}}
for h in (0.004, 0.008):
    m = seen & (np.abs(X - p[0]) <= h) & (np.abs(Y - p[1]) <= h)
    out["skinAtHisXY_within_%g" % h] = {"px": int(m.sum()), "z_m": [round(float(Z[m].min()), 4), round(float(Z[m].mean()), 4), round(float(Z[m].max()), 4)] if m.any() else None,
                                        "hisPointForwardOfIt_m": round(float(p[2] - Z[m].mean()), 4) if m.any() else None}
m = seen & (np.abs(Y - p[1]) <= 0.004)
out["rowAtHisY"] = {"px": int(m.sum()), "x_m": [round(float(X[m].min()), 4), round(float(X[m].max()), 4)], "z_m": [round(float(Z[m].min()), 4), round(float(Z[m].max()), 4)]}
json.dump(out, open(sys.argv[2], "w"), indent=1); print(json.dumps(out))
