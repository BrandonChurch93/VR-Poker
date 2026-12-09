import json, struct, sys, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, ".")
import lip_teeth_row as LT
tier = sys.argv[1]; g = LT.load("/dev/shm/vh/pairs/x/vince-head.%s.glb" % tier); P, part, tri = g["P"] * 1000, g["part"], g["tri"]
ts = tri[(part[tri] == 0).all(1)]; A, B, C = P[ts[:, 0]], P[ts[:, 1]], P[ts[:, 2]]; nz = np.cross(B - A, C - A)[:, 2]; front = nz > 0; A, B, C = A[front], B[front], C[front]
def zat(x, y):
    den = (B[:, 1] - C[:, 1]) * (A[:, 0] - C[:, 0]) + (C[:, 0] - B[:, 0]) * (A[:, 1] - C[:, 1]); ok = np.abs(den) > 1e-12
    la = np.where(ok, ((B[:, 1] - C[:, 1]) * (x - C[:, 0]) + (C[:, 0] - B[:, 0]) * (y - C[:, 1])) / np.where(ok, den, 1), -1); lb = np.where(ok, ((C[:, 1] - A[:, 1]) * (x - C[:, 0]) + (A[:, 0] - C[:, 0]) * (y - C[:, 1])) / np.where(ok, den, 1), -1); lc = 1 - la - lb
    m = (la >= 0) & (lb >= 0) & (lc >= 0)
    return (la * A[:, 2] + lb * B[:, 2] + lc * C[:, 2])[m].max() if m.any() else np.nan
for ex in (47.8, -52.8):
    print(tier, "eye at x", ex)
    for dx in (-16, -8, 0, 8, 16):
        ys = np.arange(-4, -52, -2.0); print("  x %+5.1f:" % (ex + dx), " ".join("%5.1f" % zat(ex + dx, y) for y in ys))
    print("  y:       ", " ".join("%5.0f" % y for y in np.arange(-4, -52, -2.0)))
