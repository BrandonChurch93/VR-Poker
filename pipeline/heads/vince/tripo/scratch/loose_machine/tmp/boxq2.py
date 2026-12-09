import json, sys, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, ".")
import lip_teeth_row as LT, at_still as A
C = np.array([0.0, -0.102, 0.010]); R = np.array([0.036, 0.012, 0.018])
for name in ("x",):
  for tier in ("film", "rough"):
    g = LT.load("/dev/shm/vh/pairs/%s/vince-head.%s.glb" % (name, tier)); pt = A.parts(g); P, part = g["P"], g["part"]; L = np.linalg.norm((P - C) / R, axis=1)
    print(name, tier, "points", len(P), "inside 1.15:", (L < 1.15).sum(), "inside 0.75:", (L < 0.75).sum(), "by part", {int(k): int(((L < 1.15) & (part == k)).sum()) for k in np.unique(part)})
    for nm in ("line", "upLine", "loLine"):
        q = pt[nm]; print("   ", nm, len(q), "box length least %.2f greatest %.2f; under 1.15: %d" % (L[q].min(), L[q].max(), (L[q] < 1.15).sum()))
    m = (L < 1.15) & (part == 0)
    if m.any(): print("    skin inside: x %.1f..%.1f y %.1f..%.1f z %.1f..%.1f mm" % tuple(v * 1000 for v in (P[m, 0].min(), P[m, 0].max(), P[m, 1].min(), P[m, 1].max(), P[m, 2].min(), P[m, 2].max())))
    print("    keys", [k for k in pt.keys()])
