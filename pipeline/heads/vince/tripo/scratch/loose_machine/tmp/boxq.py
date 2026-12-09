import json, sys, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, ".")
import lip_teeth_row as LT, at_still as A
W, H = 1280, 720
C = np.array([0.0, -0.102, 0.010]); R = np.array([0.036, 0.012, 0.018])
for tier, cx, cy in (("film", 588, 599), ("rough", 593, 599)):
    g = LT.load("/dev/shm/vh/pairs/x/vince-head.%s.glb" % tier); d = json.load(open("/dev/shm/vh/pw/t/laugh.%s.json" % tier)); pt = A.parts(g); part, tri = g["part"], g["tri"]; show = (part == 0) & ~pt["sb"]
    S = A.proj(A.lay(g, d["shapes"]), d["world"], d["cam"], W, H); X, Y, Z = S[:, 0], S[:, 1], S[:, 2]; P = g["P"]
    print(tier, "P y range", P[:, 1].min(), P[:, 1].max(), "lower lips' line y", P[pt["loLine"]][:, 1].min(), P[pt["loLine"]][:, 1].max(), "z", P[pt["loLine"]][:, 2].min(), P[pt["loLine"]][:, 2].max(), "x", P[pt["line"]][:, 0].min(), P[pt["line"]][:, 0].max())
    ts = np.nonzero(show[tri].all(1))[0]
    for y in range(cy - 14, cy + 15):
        best = None
        for t in ts:
            a, b, c = tri[t]
            if not (min(X[a], X[b], X[c]) <= cx + 0.5 <= max(X[a], X[b], X[c]) and min(Y[a], Y[b], Y[c]) <= y + 0.5 <= max(Y[a], Y[b], Y[c])): continue
            den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])
            if abs(den) < 1e-12: continue
            la = ((Y[b] - Y[c]) * (cx + .5 - X[c]) + (X[c] - X[b]) * (y + .5 - Y[c])) / den; lb = ((Y[c] - Y[a]) * (cx + .5 - X[c]) + (X[a] - X[c]) * (y + .5 - Y[c])) / den; lc = 1 - la - lb
            if min(la, lb, lc) < -1e-9: continue
            z = la * Z[a] + lb * Z[b] + lc * Z[c]
            if best is None or z < best[0]: best = (z, la * P[a] + lb * P[b] + lc * P[c])
        if best is None: print(y, "-"); continue
        p = best[1]; L = np.linalg.norm((p - C) / R); out = np.clip((L - 0.75) / 0.4, 0, 1); out = out * out * (3 - 2 * out)
        print(y, "rest mm %.1f %.1f %.1f" % tuple(p * 1000), "box length %.3f out %.3f" % (L, out))
